import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { BRANCHES, TIME_SLOTS } from '@/data/mockData';
import { supabase } from '@/lib/supabase';
import { Fonts } from '@/constants/typography';

const STEPS = ['Ism', 'Filial', 'Vaqt'];

export default function BookingScreen() {
  const { serviceTitle, duration } =
    useLocalSearchParams<{ serviceId: string; serviceTitle: string; duration: string }>();

  const [customerName, setCustomerName] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nameFocused, setNameFocused] = useState(false);
  const insets = useSafeAreaInsets();

  const stepsDone = [
    customerName.trim().length > 0,
    selectedBranch !== null,
    selectedSlot !== null,
  ];
  const isValid = stepsDone.every(Boolean);

  const handleConfirm = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    setErrorMsg(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg('Foydalanuvchi topilmadi. Iltimos qayta kiring.');
      setLoading(false);
      return;
    }
    const queueNumber = 'A-' + Math.floor(100 + Math.random() * 900);
    const { error } = await supabase.from('bookings').insert({
      user_id: user.id,
      service_title: serviceTitle,
      branch: selectedBranch,
      time_slot: selectedSlot,
      queue_number: queueNumber,
    });
    if (error) { setErrorMsg(error.message); setLoading(false); return; }
    router.push({
      pathname: '/ticket',
      params: { queueNumber, customerName: customerName.trim(), serviceTitle, branch: selectedBranch!, timeSlot: selectedSlot! },
    });
    setLoading(false);
  };

  return (
    <SafeAreaView style={s.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* ── Service pill ── */}
        <View style={s.servicePill}>
          <View style={s.servicePillIcon}>
            <Ionicons name="briefcase-outline" size={16} color="#0056D2" />
          </View>
          <Text style={s.servicePillText} numberOfLines={1}>{serviceTitle}</Text>
          <View style={s.durationTag}>
            <Text style={s.durationTagText}>{duration} daq</Text>
          </View>
        </View>

        {/* ── Step tracker ── */}
        <View style={s.stepTrack}>
          {STEPS.map((label, i) => (
            <View key={label} style={s.stepItem}>
              <View style={[s.stepCircle, stepsDone[i] && s.stepCircleDone]}>
                {stepsDone[i]
                  ? <Ionicons name="checkmark" size={13} color="#fff" />
                  : <Text style={s.stepNum}>{i + 1}</Text>}
              </View>
              <Text style={[s.stepLabel, stepsDone[i] && s.stepLabelDone]}>{label}</Text>
              {i < STEPS.length - 1 && (
                <View style={[s.stepConnector, stepsDone[i] && s.stepConnectorDone]} />
              )}
            </View>
          ))}
        </View>

        {/* ── Section: Name ── */}
        <Text style={s.sectionHead}><Text style={s.sectionNum}>1. </Text>{"To'liq ismingiz"}</Text>
        <View style={[s.inputBox, nameFocused && s.inputBoxFocused]}>
          <Ionicons
            name="person-outline"
            size={18}
            color={nameFocused ? '#0056D2' : '#9CA3AF'}
            style={s.inputIcon}
          />
          <TextInput
            style={s.input}
            placeholder="Ism va familiya"
            placeholderTextColor="#B0B7C3"
            value={customerName}
            onChangeText={setCustomerName}
            onFocus={() => setNameFocused(true)}
            onBlur={() => setNameFocused(false)}
            autoCapitalize="words"
            editable={!loading}
            returnKeyType="done"
          />
          {customerName.trim().length > 0 && (
            <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
          )}
        </View>

        {/* ── Section: Branch ── */}
        <Text style={s.sectionHead}><Text style={s.sectionNum}>2. </Text>Filial tanlang</Text>
        {BRANCHES.map((branch) => {
          const sel = selectedBranch === branch;
          return (
            <TouchableOpacity
              key={branch}
              style={[s.optionRow, sel && s.optionRowSel]}
              onPress={() => setSelectedBranch(branch)}
              disabled={loading}
              activeOpacity={0.7}
            >
              <View style={[s.optionIconBox, sel && s.optionIconBoxSel]}>
                <Ionicons name="location" size={15} color={sel ? '#fff' : '#9CA3AF'} />
              </View>
              <Text style={[s.optionText, sel && s.optionTextSel]} numberOfLines={2}>{branch}</Text>
              {sel && <Ionicons name="checkmark-circle" size={20} color="#0056D2" />}
            </TouchableOpacity>
          );
        })}

        {/* ── Section: Time ── */}
        <Text style={s.sectionHead}><Text style={s.sectionNum}>3. </Text>Vaqt tanlang</Text>
        <View style={s.slotGrid}>
          {TIME_SLOTS.map((slot) => {
            const sel = selectedSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                style={[s.slot, sel && s.slotSel]}
                onPress={() => setSelectedSlot(slot)}
                disabled={loading}
                activeOpacity={0.75}
              >
                <Ionicons name="time-outline" size={13} color={sel ? '#fff' : '#9CA3AF'} />
                <Text style={[s.slotText, sel && s.slotTextSel]}>{slot}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {errorMsg && (
          <View style={s.errorRow}>
            <Ionicons name="alert-circle-outline" size={15} color="#EF4444" />
            <Text style={s.errorText}>{errorMsg}</Text>
          </View>
        )}

        {/* ── Confirm ── */}
        <TouchableOpacity
          style={[s.confirmBtn, (!isValid || loading) && s.confirmBtnOff]}
          onPress={handleConfirm}
          disabled={!isValid || loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <>
                <Text style={s.confirmBtnText}>Buyurtmani Tasdiqlash</Text>
                <Ionicons name="arrow-forward-circle" size={20} color="#fff" />
              </>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const BRAND = '#0056D2';
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },
  scroll: { paddingTop: 16 },

  servicePill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16,
    borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14,
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2, gap: 10,
  },
  servicePillIcon: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center',
  },
  servicePillText: { flex: 1, fontFamily: Fonts.semibold, fontSize: 15, color: '#111827' },
  durationTag: {
    backgroundColor: '#EEF4FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  durationTagText: { fontFamily: Fonts.bold, fontSize: 12, color: BRAND },

  stepTrack: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12,
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20,
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepCircle: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center',
  },
  stepCircleDone: { backgroundColor: '#22C55E' },
  stepNum: { fontFamily: Fonts.bold, fontSize: 12, color: '#9CA3AF' },
  stepLabel: { fontFamily: Fonts.medium, fontSize: 11, color: '#9CA3AF', marginLeft: 5 },
  stepLabelDone: { color: '#22C55E' },
  stepConnector: { width: 28, height: 2, backgroundColor: '#E5E7EB', marginHorizontal: 6 },
  stepConnectorDone: { backgroundColor: '#22C55E' },

  sectionHead: { fontFamily: Fonts.bold, fontSize: 15, color: '#111827', marginHorizontal: 16, marginTop: 22, marginBottom: 10 },
  sectionNum: { color: BRAND },

  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 14, paddingHorizontal: 14, marginHorizontal: 16,
    minHeight: 52,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 3, elevation: 1,
  },
  inputBoxFocused: {
    borderColor: BRAND,
    shadowColor: BRAND, shadowOpacity: 0.14, shadowRadius: 6, elevation: 2,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 15, fontFamily: Fonts.regular, color: '#111827' },

  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: '#E5E7EB', gap: 10,
  },
  optionRowSel: { borderColor: BRAND, backgroundColor: '#F0F5FF' },
  optionIconBox: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },
  optionIconBoxSel: { backgroundColor: BRAND },
  optionText: { flex: 1, fontFamily: Fonts.regular, fontSize: 13, color: '#374151', lineHeight: 18 },
  optionTextSel: { fontFamily: Fonts.semibold, color: BRAND },

  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 8 },
  slot: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#fff',
  },
  slotSel: { backgroundColor: BRAND, borderColor: BRAND },
  slotText: { fontFamily: Fonts.semibold, fontSize: 14, color: '#374151' },
  slotTextSel: { color: '#fff' },

  errorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FEF2F2', borderRadius: 10,
    padding: 12, marginHorizontal: 16, marginTop: 10,
  },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: '#DC2626', flex: 1 },

  confirmBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: BRAND, marginHorizontal: 16, marginTop: 24,
    borderRadius: 16, paddingVertical: 17,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  confirmBtnOff: { backgroundColor: '#D1D5DB', shadowOpacity: 0, elevation: 0 },
  confirmBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: '#fff' },
});
