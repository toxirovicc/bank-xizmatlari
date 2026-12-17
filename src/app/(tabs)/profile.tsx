import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { Booking } from '@/types/index';
import { Fonts } from '@/constants/typography';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setEmail(user?.email ?? '');
      const { data } = await supabase
        .from('bookings').select('*').order('created_at', { ascending: false });
      setBookings((data as Booking[]) ?? []);
      setLoading(false);
    };
    load();
  }, []);

  const avatarLetter = email ? email[0].toUpperCase() : '?';
  const username = email ? email.split('@')[0] : '';

  const thisMonth = bookings.filter(b => {
    const d = new Date(b.created_at), now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const fmt = (iso: string) => {
    try { return new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return iso; }
  };

  return (
    <View style={s.safe}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View style={[s.hero, { paddingTop: insets.top + 24 }]}>
          <View style={s.heroDecor1} />
          <View style={s.heroDecor2} />

          <View style={s.avatarRing}>
            <View style={s.avatar}>
              <Text style={s.avatarLetter}>{avatarLetter}</Text>
            </View>
          </View>
          <Text style={s.username}>{username}</Text>
          <Text style={s.emailTxt}>{email}</Text>

          {/* Stats */}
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

        {/* ── History ── */}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Buyurtmalar tarixi</Text>
          <View style={s.countBadge}>
            <Text style={s.countBadgeText}>{bookings.length}</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={BRAND} size="large" style={{ marginTop: 40 }} />
        ) : bookings.length === 0 ? (
          <View style={s.empty}>
            <View style={s.emptyIcon}>
              <Ionicons name="calendar-outline" size={36} color="#C4C9D4" />
            </View>
            <Text style={s.emptyTitle}>{"Hali buyurtmalar yo'q"}</Text>
            <Text style={s.emptySub}>{"Xizmatlar bo'limidan buyurtma bering"}</Text>
          </View>
        ) : (
          bookings.map((item) => (
            <View key={item.id} style={s.card}>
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
                    <Text style={s.metaText} numberOfLines={1}>{item.branch.split(' —')[0]}</Text>
                  </View>
                  <View style={s.metaItem}>
                    <Ionicons name="time-outline" size={13} color="#9CA3AF" />
                    <Text style={s.metaText}>{item.time_slot}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))
        )}

        {/* ── Sign out ── */}
        <TouchableOpacity style={s.signOut} onPress={() => supabase.auth.signOut()} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={s.signOutText}>Chiqish</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const BRAND = '#0056D2';
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },
  scroll: {},

  hero: {
    backgroundColor: BRAND, paddingBottom: 28, alignItems: 'center', overflow: 'hidden',
  },
  heroDecor1: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -80, right: -70,
  },
  heroDecor2: {
    position: 'absolute', width: 130, height: 130, borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.07)', bottom: -40, left: -30,
  },
  avatarRing: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatar: {
    width: 78, height: 78, borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontFamily: Fonts.extrabold, fontSize: 32, color: '#fff' },
  username: { fontFamily: Fonts.extrabold, fontSize: 20, color: '#fff' },
  emailTxt: { fontFamily: Fonts.regular, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  statsRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 16, marginTop: 20, marginHorizontal: 24,
    paddingVertical: 14, paddingHorizontal: 10, alignItems: 'center',
  },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statNum: { fontFamily: Fonts.extrabold, fontSize: 20, color: '#fff' },
  statLbl: { fontFamily: Fonts.medium, fontSize: 11, color: 'rgba(255,255,255,0.65)' },
  statDiv: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.22)' },

  sectionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 24, marginBottom: 10,
  },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 17, color: '#111827' },
  countBadge: { backgroundColor: '#EEF4FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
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
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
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

  signOut: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 24,
    borderWidth: 1.5, borderColor: '#FCA5A5',
    borderRadius: 14, paddingVertical: 14, backgroundColor: '#fff',
  },
  signOutText: { fontFamily: Fonts.semibold, fontSize: 15, color: '#EF4444' },
});
