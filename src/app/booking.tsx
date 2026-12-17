import { useState, useEffect } from 'react';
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
import { formatTimeInput, isValidTime } from '@/utils/formatTime';

const STEPS = ['Ism', 'Filial', 'Vaqt'];

function getDateChips() {
  const days = ['Yak', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sha'];
  const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      key: d.toISOString().split('T')[0],
      day: days[d.getDay()],
      date: d.getDate(),
      month: months[d.getMonth()],
      isToday: i === 0,
    };
  });
}

const DATE_CHIPS = getDateChips();

// In-session name cache — avoids re-fetching on every navigation
let sessionName = '';

export default function BookingScreen() {
  const { serviceTitle, serviceIcon, duration } =
    useLocalSearchParams<{
      serviceId: string;
      serviceTitle: string;
      serviceIcon: string;
      duration: string;
    }>();

  const [customerName, setCustomerName] = useState(sessionName);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(DATE_CHIPS[0].key);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [customTime, setCustomTime] = useState('');
  const [showCustomTime, setShowCustomTime] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  // Auto-fill name from user_metadata on first open
  useEffect(() => {
    if (sessionName) return; // already have it in session
    supabase.auth.getUser().then(({ data: { user } }) => {
      const saved = user?.user_metadata?.full_name as string | undefined;
      if (saved) {
        setCustomerName(saved);
        sessionName = saved;
      }
    });
  }, []);

  const effectiveSlot = showCustomTime ? customTime.trim() : selectedSlot;
  const stepsDone = [
    customerName.trim().length > 0,
    selectedBranch !== null,
    showCustomTime ? isValidTime(customTime) : selectedSlot !== null,
  ];
  const isValid = stepsDone.every(Boolean) && !submitted;

  const handleConfirm = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    setSubmitted(true);
    setErrorMsg(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg('Foydalanuvchi topilmadi. Iltimos qayta kiring.');
      setLoading(false);
      setSubmitted(false);
      return;
    }

    const name = customerName.trim();
    sessionName = name;

    // Save name to user_metadata for next session
    supabase.auth.updateUser({ data: { full_name: name } });

    const queueNumber = 'A-' + Math.floor(100 + Math.random() * 900);
    const { error } = await supabase.from('bookings').insert({
      user_id: user.id,
      service_title: serviceTitle,
      branch: selectedBranch,
      time_slot: `${selectedDate} ${effectiveSlot}`,
      queue_number: queueNumber,
      customer_name: name,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      setSubmitted(false);
      return;
    }

    router.replace({
      pathname: '/ticket',
      params: {
        queueNumber,
        customerName: name,
        serviceTitle,
        branch: selectedBranch!,
        timeSlot: `${selectedDate} ${effectiveSlot}`,
      },
    });
  };

  const selectedDateChip = DATE_CHIPS.find(d => d.key === selectedDate);

  return (
    <SafeAreaView style={s.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Service pill */}
        <View style={s.servicePill}>
          <View style={s.servicePillIcon}>
            <Ionicons name={(serviceIcon as any) || 'briefcase-outline'} size={18} color="#0056D2" />
          </View>
          <Text style={s.servicePillText} numberOfLines={1}>{serviceTitle}</Text>
          <View style={s.durationTag}>
            <Text style={s.durationTagText}>{duration} daq</Text>
          </View>
        </View>

        {/* Step tracker */}
        <View style={s.stepTrack}>
          {STEPS.map((label, i) => (
            <View key={label} style={s.stepItem}>
              <View style={[s.stepCircle, stepsDone[i] && s.stepCircleDone]}>
                {stepsDone[i]
                  ? <Ionicons name="checkmark" size={16} color="#fff" />
                  : <Text style={s.stepNum}>{i + 1}</Text>}
              </View>
              <Text style={[s.stepLabel, stepsDone[i] && s.stepLabelDone]}>{label}</Text>
              {i < STEPS.length - 1 && (
                <View style={[s.stepConnector, stepsDone[i] && s.stepConnectorDone]} />
              )}
            </View>
          ))}
        </View>

        {/* 1. Name */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>1. </Text>
          {"To'liq ismingiz"}
        </Text>
        <View style={s.inputBox}>
          <Ionicons name="person-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
          <TextInput
            style={s.input}
            placeholder="Ism va familiya"
            placeholderTextColor="#B0B7C3"
            value={customerName}
            onChangeText={v => { setCustomerName(v); sessionName = v; }}
            autoCapitalize="words"
            editable={!loading && !submitted}
            returnKeyType="done"
            blurOnSubmit
          />
          {customerName.trim().length > 0 && (
            <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
          )}
        </View>

        {/* 2. Branch */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>2. </Text>
          Filial tanlang
        </Text>
        {BRANCHES.map((branch) => {
          const sel = selectedBranch === branch;
          return (
            <TouchableOpacity
              key={branch}
              style={[s.optionRow, sel && s.optionRowSel]}
              onPress={() => !submitted && setSelectedBranch(branch)}
              disabled={loading || submitted}
              activeOpacity={0.7}
            >
              <View style={[s.optionIconBox, sel && s.optionIconBoxSel]}>
                <Ionicons name="location" size={15} color={sel ? '#fff' : '#9CA3AF'} />
              </View>
              <Text style={[s.optionText, sel && s.optionTextSel]} numberOfLines={2}>
                {branch}
              </Text>
              <View style={s.checkWrap}>
                {sel && <Ionicons name="checkmark-circle" size={20} color="#0056D2" />}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* 3. Date chips */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>3. </Text>
          Sana tanlang
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.dateRow}
        >
          {DATE_CHIPS.map((chip) => {
            const sel = selectedDate === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                style={[s.dateChip, sel && s.dateChipSel]}
                onPress={() => !submitted && setSelectedDate(chip.key)}
                disabled={loading || submitted}
                activeOpacity={0.75}
              >
                <Text style={[s.dateDayText, sel && s.dateTextSel]}>
                  {chip.isToday ? 'Bugun' : chip.day}
                </Text>
                <Text style={[s.dateDateText, sel && s.dateTextSel]}>{chip.date}</Text>
                <Text style={[s.dateMonthText, sel && s.dateTextSelSoft]}>{chip.month}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 4. Time */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>4. </Text>
          Vaqt tanlang
        </Text>
        <View style={s.slotGrid}>
          {TIME_SLOTS.map((slot) => {
            const sel = !showCustomTime && selectedSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                style={[s.slot, sel && s.slotSel]}
                onPress={() => { if (!submitted) { setShowCustomTime(false); setSelectedSlot(slot); } }}
                disabled={loading || submitted}
                activeOpacity={0.75}
              >
                <Ionicons name="time-outline" size={13} color={sel ? '#fff' : '#9CA3AF'} />
                <Text style={[s.slotText, sel && s.slotTextSel]}>{slot}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[s.slot, showCustomTime && s.slotSel]}
            onPress={() => { if (!submitted) { setShowCustomTime(true); setSelectedSlot(null); } }}
            disabled={loading || submitted}
            activeOpacity={0.75}
          >
            <Ionicons name="create-outline" size={13} color={showCustomTime ? '#fff' : '#9CA3AF'} />
            <Text style={[s.slotText, showCustomTime && s.slotTextSel]}>Boshqa</Text>
          </TouchableOpacity>
        </View>

        {showCustomTime && (
          <View style={[s.inputBox, { marginTop: 10 }]}>
            <Ionicons name="time-outline" size={18} color="#9CA3AF" style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="09:30"
              placeholderTextColor="#B0B7C3"
              value={customTime}
              onChangeText={v => setCustomTime(formatTimeInput(v))}
              keyboardType="number-pad"
              maxLength={5}
              editable={!loading && !submitted}
              returnKeyType="done"
              blurOnSubmit
            />
            {isValidTime(customTime) && (
              <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
            )}
          </View>
        )}

        {selectedDateChip && effectiveSlot && selectedBranch && (
          <View style={s.summaryBox}>
            <Ionicons name="calendar-outline" size={15} color={BRAND} />
            <Text style={s.summaryText}>
              {`${selectedDateChip.date} ${selectedDateChip.month}, ${effectiveSlot} — ${selectedBranch.split(' —')[0]}`}
            </Text>
          </View>
        )}

        {errorMsg && (
          <View style={s.errorRow}>
            <Ionicons name="alert-circle-outline" size={15} color="#EF4444" />
            <Text style={s.errorText}>{errorMsg}</Text>
          </View>
        )}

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
    width: 38, height: 38, borderRadius: 12,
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
    borderRadius: 14, paddingVertical: 18, paddingHorizontal: 20,
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center',
  },
  stepCircleDone: { backgroundColor: '#22C55E' },
  stepNum: { fontFamily: Fonts.bold, fontSize: 14, color: '#9CA3AF' },
  stepLabel: { fontFamily: Fonts.medium, fontSize: 12, color: '#9CA3AF', marginLeft: 6 },
  stepLabelDone: { color: '#22C55E' },
  stepConnector: { width: 36, height: 2, backgroundColor: '#E5E7EB', marginHorizontal: 8 },
  stepConnectorDone: { backgroundColor: '#22C55E' },

  sectionHead: {
    fontFamily: Fonts.bold, fontSize: 15, color: '#111827',
    marginHorizontal: 16, marginTop: 22, marginBottom: 10,
  },
  sectionNum: { color: BRAND },

  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 14, paddingHorizontal: 14, marginHorizontal: 16, minHeight: 52,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 15, fontFamily: Fonts.regular, color: '#111827' },

  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: '#E5E7EB',
    gap: 10, minHeight: 60,
  },
  optionRowSel: { borderColor: BRAND, backgroundColor: '#F0F5FF' },
  optionIconBox: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },
  optionIconBoxSel: { backgroundColor: BRAND },
  optionText: { flex: 1, fontFamily: Fonts.regular, fontSize: 13, color: '#374151', lineHeight: 18 },
  optionTextSel: { fontFamily: Fonts.semibold, color: BRAND },
  checkWrap: { width: 24, alignItems: 'center' },

  dateRow: { paddingHorizontal: 16, gap: 8 },
  dateChip: {
    alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 14, borderWidth: 1.5, borderColor: '#E5E7EB',
    backgroundColor: '#fff', minWidth: 60,
  },
  dateChipSel: { backgroundColor: BRAND, borderColor: BRAND },
  dateDayText: { fontFamily: Fonts.medium, fontSize: 11, color: '#9CA3AF' },
  dateDateText: { fontFamily: Fonts.extrabold, fontSize: 18, color: '#111827', marginVertical: 2 },
  dateMonthText: { fontFamily: Fonts.regular, fontSize: 11, color: '#9CA3AF' },
  dateTextSel: { color: '#fff' },
  dateTextSelSoft: { color: 'rgba(255,255,255,0.75)' },

  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 8 },
  slot: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#fff',
  },
  slotSel: { backgroundColor: BRAND, borderColor: BRAND },
  slotText: { fontFamily: Fonts.semibold, fontSize: 14, color: '#374151' },
  slotTextSel: { color: '#fff' },

  summaryBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EEF4FF', borderRadius: 12,
    padding: 12, marginHorizontal: 16, marginTop: 14,
  },
  summaryText: { fontFamily: Fonts.medium, fontSize: 13, color: BRAND, flex: 1 },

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
