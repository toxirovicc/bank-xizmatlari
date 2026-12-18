import { useState, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Modal, TextInput,
  Alert, Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, router } from 'expo-router';
import Constants from 'expo-constants';
import { supabase } from '@/lib/supabase';
import { Booking } from '@/types/index';
import { Fonts } from '@/constants/typography';

const BRAND = '#0056D2';
const APP_VERSION = Constants.expoConfig?.version ?? '1.1.0';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const loadedOnce = useRef(false);
  const lastLoadTime = useRef(0);
  const STALE_MS = 30_000;

  const [credModal, setCredModal] = useState(false);
  const [credTab, setCredTab] = useState<'email' | 'password'>('email');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [credLoading, setCredLoading] = useState(false);
  const [credMsg, setCredMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const load = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && loadedOnce.current && now - lastLoadTime.current < STALE_MS) return;
    if (!loadedOnce.current) setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setEmail(user?.email ?? '');
    const { data } = await supabase
      .from('bookings').select('*').order('created_at', { ascending: false });
    setBookings((data as Booking[]) ?? []);
    setLoading(false);
    setRefreshing(false);
    loadedOnce.current = true;
    lastLoadTime.current = Date.now();
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load(true);
  }, [load]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const avatarLetter = email ? email[0].toUpperCase() : '?';
  const username = email ? email.split('@')[0] : '';
  const thisMonth = bookings.filter(b => {
    const d = new Date(b.created_at), now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const fmt = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('ru-RU', {
        day: '2-digit', month: 'short', year: 'numeric',
      });
    } catch { return iso; }
  };

  const deleteBooking = (item: Booking) => {
    Alert.alert(
      "Buyurtmani o'chirish",
      `"${item.service_title}" buyurtmasini o'chirmoqchimisiz?`,
      [
        { text: 'Bekor', style: 'cancel' },
        {
          text: "O'chirish", style: 'destructive',
          onPress: async () => {
            // Optimistic remove — immediately update UI
            setBookings(prev => prev.filter(b => b.id !== item.id));
            // Push lastLoadTime forward so useFocusEffect doesn't refetch
            // and undo the optimistic delete when Alert dismisses
            lastLoadTime.current = Date.now();

            const { error } = await supabase
              .from('bookings').delete().eq('id', item.id);

            if (error) {
              // Revert on failure
              setBookings(prev => [item, ...prev].sort(
                (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              ));
              Alert.alert('Xato', error.message);
            }
          },
        },
      ]
    );
  };

  const viewTicket = (item: Booking) => {
    router.push({
      pathname: '/ticket',
      params: {
        queueNumber: item.queue_number,
        customerName: item.customer_name ?? username,
        serviceTitle: item.service_title,
        branch: item.branch,
        timeSlot: item.time_slot,
      },
    });
  };

  const openEdit = (item: Booking) => {
    router.push({
      pathname: '/edit-booking',
      params: {
        bookingId: item.id,
        branch: item.branch,
        timeSlot: item.time_slot,
        serviceTitle: item.service_title,
      },
    });
  };

  const saveCred = async () => {
    setCredLoading(true);
    setCredMsg(null);
    if (credTab === 'email') {
      if (!newEmail.trim()) { setCredLoading(false); return; }
      const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
      setCredMsg(error
        ? { text: error.message, ok: false }
        : { text: 'Email yangilandi. Tasdiqlash xabarini tekshiring.', ok: true }
      );
    } else {
      if (newPassword.length < 6) {
        setCredMsg({ text: "Parol kamida 6 ta belgi bo'lishi kerak.", ok: false });
        setCredLoading(false);
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      setCredMsg(error
        ? { text: error.message, ok: false }
        : { text: 'Parol muvaffaqiyatli yangilandi.', ok: true }
      );
    }
    setCredLoading(false);
  };

  const closeCredModal = () => {
    setCredModal(false);
    setCredMsg(null);
    setNewEmail('');
    setNewPassword('');
  };

  const renderBooking = ({ item }: { item: Booking }) => (
    <TouchableOpacity
      style={s.card}
      onPress={() => viewTicket(item)}
      activeOpacity={0.75}
    >
      <View style={s.cardAccent} />
      <View style={s.cardBody}>
        <View style={s.cardTopRow}>
          <View style={s.qBadge}>
            <Ionicons name="ticket-outline" size={12} color={BRAND} />
            <Text style={s.qBadgeText}>{item.queue_number}</Text>
          </View>
          <Text style={s.cardDate}>{fmt(item.created_at)}</Text>
        </View>
        <Text style={s.cardService}>{item.service_title}</Text>
        <View style={s.metaRow}>
          <View style={s.metaItem}>
            <Ionicons name="location-outline" size={13} color="#9CA3AF" />
            <Text style={s.metaText} numberOfLines={1}>
              {item.branch.split(' —')[0]}
            </Text>
          </View>
          <View style={s.metaItem}>
            <Ionicons name="time-outline" size={13} color="#9CA3AF" />
            <Text style={s.metaText}>{item.time_slot}</Text>
          </View>
        </View>
      </View>
      <View style={s.cardActions}>
        <TouchableOpacity
          style={s.cardActionBtn}
          onPress={() => openEdit(item)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="create-outline" size={17} color={BRAND} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.cardActionBtn, { marginTop: 6 }]}
          onPress={() => deleteBooking(item)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="trash-outline" size={17} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={s.safe}>

      {/* ── Sticky top bar ── */}
      <View style={[s.topBar, { paddingTop: insets.top + 16 }]}>
        <View style={s.topBarDecor1} />
        <View style={s.topBarDecor2} />

        <View style={s.topBarActions}>
          <TouchableOpacity
            style={s.topBarBtn}
            onPress={() => setCredModal(true)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="settings-outline" size={18} color="rgba(255,255,255,0.9)" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.topBarBtn, s.signOutBtn]}
            onPress={() => supabase.auth.signOut()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="log-out-outline" size={17} color="#EF4444" />
            <Text style={s.signOutBtnText}>Chiqish</Text>
          </TouchableOpacity>
        </View>

        <View style={s.profileRow}>
          <View style={s.avatarRing}>
            <View style={s.avatar}>
              <Text style={s.avatarLetter}>{avatarLetter}</Text>
            </View>
          </View>
          <View style={s.profileInfo}>
            <Text style={s.username}>{username}</Text>
            <Text style={s.emailTxt}>{email}</Text>
          </View>
        </View>

        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Text style={s.statNum}>{bookings.length}</Text>
            <Text style={s.statLbl}>Jami</Text>
          </View>
          <View style={s.statDiv} />
          <View style={s.statItem}>
            <Text style={s.statNum}>{thisMonth}</Text>
            <Text style={s.statLbl}>Bu oy</Text>
          </View>
          <View style={s.statDiv} />
          <View style={s.statItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4ADE80" />
            <Text style={s.statLbl}>Faol</Text>
          </View>
        </View>
      </View>

      {/* Section heading */}
      <View style={s.sectionRow}>
        <Text style={s.sectionTitle}>Buyurtmalar tarixi</Text>
        <View style={s.countBadge}>
          <Text style={s.countBadgeText}>{bookings.length}</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={BRAND} size="large" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={item => item.id}
          renderItem={renderBooking}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={BRAND}
              colors={[BRAND]}
            />
          }
          ListEmptyComponent={
            <View style={s.empty}>
              <View style={s.emptyIcon}>
                <Ionicons name="calendar-outline" size={36} color="#C4C9D4" />
              </View>
              <Text style={s.emptyTitle}>{"Hali buyurtmalar yo'q"}</Text>
              <Text style={s.emptySub}>{"Xizmatlar bo'limidan buyurtma bering"}</Text>
            </View>
          }
          ListFooterComponent={
            <Text style={s.versionText}>Bank Xizmatlari v{APP_VERSION}</Text>
          }
        />
      )}

      {/* ── Credentials Modal ── */}
      <Modal
        visible={credModal}
        transparent
        animationType="slide"
        onRequestClose={closeCredModal}
        statusBarTranslucent
      >
        {/* Pressable overlay — tapping outside the sheet closes it */}
        <Pressable style={s.overlay} onPress={closeCredModal}>
          {/* Inner Pressable stops tap from bubbling through the sheet */}
          <Pressable style={s.sheet} onPress={() => {}}>

            <View style={s.sheetHandle} />
            <Text style={s.sheetTitle}>Hisob sozlamalari</Text>

            {/* Tab toggle */}
            <View style={s.tabs}>
              {(['email', 'password'] as const).map(t => (
                <TouchableOpacity
                  key={t}
                  style={[s.tab, credTab === t && s.tabActive]}
                  onPress={() => { setCredTab(t); setCredMsg(null); }}
                  activeOpacity={0.8}
                >
                  <Text style={[s.tabText, credTab === t && s.tabTextActive]}>
                    {t === 'email' ? 'Email' : 'Parol'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Email field */}
            {credTab === 'email' && (
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Yangi email</Text>
                <View style={s.fieldRow}>
                  <Ionicons name="mail-outline" size={17} color="#9CA3AF" style={s.fieldIcon} />
                  <TextInput
                    style={s.fieldInput}
                    placeholder="yangi@email.com"
                    placeholderTextColor="#B0B7C3"
                    value={newEmail}
                    onChangeText={setNewEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>
            )}

            {/* Password field */}
            {credTab === 'password' && (
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Yangi parol</Text>
                <View style={s.fieldRow}>
                  <Ionicons name="lock-closed-outline" size={17} color="#9CA3AF" style={s.fieldIcon} />
                  <TextInput
                    style={s.fieldInput}
                    placeholder="Kamida 6 ta belgi"
                    placeholderTextColor="#B0B7C3"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                  />
                </View>
              </View>
            )}

            {/* Result message */}
            {credMsg && (
              <View style={[s.msgBox, credMsg.ok ? s.msgBoxOk : s.msgBoxErr]}>
                <Ionicons
                  name={credMsg.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                  size={15}
                  color={credMsg.ok ? '#16A34A' : '#DC2626'}
                />
                <Text style={[s.msgText, { color: credMsg.ok ? '#16A34A' : '#DC2626' }]}>
                  {credMsg.text}
                </Text>
              </View>
            )}

            {/* Buttons */}
            <View style={s.btnRow}>
              <TouchableOpacity
                style={s.cancelBtn}
                onPress={closeCredModal}
                activeOpacity={0.8}
              >
                <Text style={s.cancelBtnText}>Yopish</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.saveBtn, credLoading && s.saveBtnOff]}
                onPress={saveCred}
                disabled={credLoading}
                activeOpacity={0.85}
              >
                {credLoading
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={s.saveBtnText}>Saqlash</Text>}
              </TouchableOpacity>
            </View>

          </Pressable>
        </Pressable>
      </Modal>

    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },

  topBar: {
    backgroundColor: BRAND, paddingHorizontal: 20, paddingBottom: 20,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    shadowColor: '#0056D2', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25, shadowRadius: 12, elevation: 8, zIndex: 10,
  },
  topBarDecor1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -50,
  },
  topBarDecor2: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.06)', top: 10, left: -20,
  },
  topBarActions: {
    flexDirection: 'row', justifyContent: 'flex-end',
    alignItems: 'center', gap: 8, marginBottom: 16,
  },
  topBarBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center',
    width: undefined, paddingHorizontal: 14, gap: 5,
    backgroundColor: '#fff', borderRadius: 18,
  },
  signOutBtnText: { fontFamily: Fonts.semibold, fontSize: 13, color: '#EF4444' },

  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatarRing: {
    width: 68, height: 68, borderRadius: 34,
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontFamily: Fonts.extrabold, fontSize: 26, color: '#fff' },
  profileInfo: { flex: 1 },
  username: { fontFamily: Fonts.extrabold, fontSize: 18, color: '#fff' },
  emailTxt: { fontFamily: Fonts.regular, fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 14, paddingVertical: 12, paddingHorizontal: 10, alignItems: 'center',
  },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statNum: { fontFamily: Fonts.extrabold, fontSize: 18, color: '#fff' },
  statLbl: { fontFamily: Fonts.medium, fontSize: 11, color: 'rgba(255,255,255,0.65)' },
  statDiv: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.22)' },

  sectionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 20, marginBottom: 12,
  },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 16, color: '#111827' },
  countBadge: {
    backgroundColor: '#EEF4FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20,
  },
  countBadgeText: { fontFamily: Fonts.bold, fontSize: 12, color: BRAND },

  empty: { alignItems: 'center', paddingTop: 32, paddingBottom: 16 },
  emptyIcon: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { fontFamily: Fonts.semibold, fontSize: 16, color: '#374151' },
  emptySub: { fontFamily: Fonts.regular, fontSize: 13, color: '#9CA3AF', marginTop: 4, textAlign: 'center' },

  card: {
    flexDirection: 'row', backgroundColor: '#fff',
    marginHorizontal: 16, marginBottom: 10, borderRadius: 14, overflow: 'hidden',
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardAccent: { width: 4, backgroundColor: BRAND },
  cardBody: { flex: 1, padding: 14 },
  cardTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8,
  },
  qBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#EEF4FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  qBadgeText: { fontFamily: Fonts.bold, fontSize: 12, color: BRAND },
  cardDate: { fontFamily: Fonts.regular, fontSize: 11, color: '#9CA3AF' },
  cardService: { fontFamily: Fonts.bold, fontSize: 15, color: '#111827', marginBottom: 8 },
  metaRow: { flexDirection: 'row', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontFamily: Fonts.regular, fontSize: 12, color: '#6B7280' },
  cardActions: {
    paddingVertical: 12, paddingRight: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  cardActionBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },

  versionText: {
    fontFamily: Fonts.regular, fontSize: 12, color: '#C4C9D4',
    textAlign: 'center', marginVertical: 20,
  },

  // ── Modal ──
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB',
    alignSelf: 'center', marginBottom: 20,
  },
  sheetTitle: {
    fontFamily: Fonts.bold, fontSize: 18, color: '#111827', marginBottom: 20,
  },

  tabs: {
    flexDirection: 'row', backgroundColor: '#F3F4F6',
    borderRadius: 12, padding: 3, marginBottom: 20,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabActive: {
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3, elevation: 2,
  },
  tabText: { fontFamily: Fonts.semibold, fontSize: 14, color: '#9CA3AF' },
  tabTextActive: { color: BRAND },

  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontFamily: Fonts.semibold, fontSize: 13, color: '#374151', marginBottom: 8 },
  fieldRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 14, paddingHorizontal: 14, minHeight: 52,
  },
  fieldIcon: { marginRight: 10 },
  fieldInput: {
    flex: 1, paddingVertical: 14,
    fontSize: 15, fontFamily: Fonts.regular, color: '#111827',
  },

  msgBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 12, padding: 12, marginBottom: 8,
  },
  msgBoxOk: { backgroundColor: '#F0FDF4' },
  msgBoxErr: { backgroundColor: '#FEF2F2' },
  msgText: { fontFamily: Fonts.regular, fontSize: 13, flex: 1, lineHeight: 18 },

  btnRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1, paddingVertical: 15, borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    alignItems: 'center', backgroundColor: '#fff',
  },
  cancelBtnText: { fontFamily: Fonts.semibold, fontSize: 15, color: '#374151' },
  saveBtn: {
    flex: 1, paddingVertical: 15, borderRadius: 14,
    backgroundColor: BRAND, alignItems: 'center',
    shadowColor: BRAND, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  saveBtnOff: { backgroundColor: '#D1D5DB', shadowOpacity: 0, elevation: 0 },
  saveBtnText: { fontFamily: Fonts.bold, fontSize: 15, color: '#fff' },
});
