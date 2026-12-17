import { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, TextInput, Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { BRANCHES, TIME_SLOTS } from '@/data/mockData';
import { supabase } from '@/lib/supabase';
import { Fonts } from '@/constants/typography';
import { formatTimeInput, isValidTime } from '@/utils/formatTime';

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

export default function EditBookingScreen() {
  const { bookingId, branch: initBranch, timeSlot: initTimeSlot, serviceTitle } =
    useLocalSearchParams<{
      bookingId: string;
      branch: string;
      timeSlot: string;
      serviceTitle: string;
    }>();

  // Parse stored "YYYY-MM-DD HH:MM" or just "HH:MM"
  const initParts = (initTimeSlot ?? '').split(' ');
  const initDateKey = initParts.length > 1 ? initParts[0] : DATE_CHIPS[0].key;
  const initTime = initParts[initParts.length - 1];
  const isStandardSlot = TIME_SLOTS.includes(initTime);

  const [selectedBranch, setSelectedBranch] = useState(initBranch ?? null);
  const [selectedDate, setSelectedDate] = useState(
    DATE_CHIPS.find(d => d.key === initDateKey)?.key ?? DATE_CHIPS[0].key
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(isStandardSlot ? initTime : null);
  const [showCustomTime, setShowCustomTime] = useState(!isStandardSlot);
  const [customTime, setCustomTime] = useState(isStandardSlot ? '' : initTime);
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const effectiveSlot = showCustomTime ? customTime.trim() : selectedSlot;
  const isValid = !!selectedBranch && (showCustomTime ? isValidTime(customTime) : !!selectedSlot);

  const handleSave = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    const { error } = await supabase
      .from('bookings')
      .update({
        branch: selectedBranch,
        time_slot: `${selectedDate} ${effectiveSlot}`,
      })
      .eq('id', bookingId);

    setLoading(false);
    if (error) {
      Alert.alert('Xato', error.message);
    } else {
      router.back();
    }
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
        <View style={s.pill}>
          <Ionicons name="briefcase-outline" size={16} color={BRAND} />
          <Text style={s.pillText} numberOfLines={1}>{serviceTitle}</Text>
        </View>

        {/* Branch */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>1. </Text>
          Filial tanlang
        </Text>
        {BRANCHES.map((branch) => {
          const sel = selectedBranch === branch;
          return (
            <TouchableOpacity
              key={branch}
              style={[s.optionRow, sel && s.optionRowSel]}
              onPress={() => setSelectedBranch(branch)}
              activeOpacity={0.7}
            >
              <View style={[s.optionIcon, sel && s.optionIconSel]}>
                <Ionicons name="location" size={15} color={sel ? '#fff' : '#9CA3AF'} />
              </View>
              <Text style={[s.optionText, sel && s.optionTextSel]} numberOfLines={2}>
                {branch}
              </Text>
              {/* Fixed width — no layout flip */}
              <View style={s.checkWrap}>
                {sel && <Ionicons name="checkmark-circle" size={20} color={BRAND} />}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Date */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>2. </Text>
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
                onPress={() => setSelectedDate(chip.key)}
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

        {/* Time */}
        <Text style={s.sectionHead}>
          <Text style={s.sectionNum}>3. </Text>
          Vaqt tanlang
        </Text>
        <View style={s.slotGrid}>
          {TIME_SLOTS.map((slot) => {
            const sel = !showCustomTime && selectedSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                style={[s.slot, sel && s.slotSel]}
                onPress={() => { setShowCustomTime(false); setSelectedSlot(slot); }}
                activeOpacity={0.75}
              >
                <Ionicons name="time-outline" size={13} color={sel ? '#fff' : '#9CA3AF'} />
                <Text style={[s.slotText, sel && s.slotTextSel]}>{slot}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[s.slot, showCustomTime && s.slotSel]}
            onPress={() => { setShowCustomTime(true); setSelectedSlot(null); }}
            activeOpacity={0.75}
          >
            <Ionicons name="create-outline" size={13} color={showCustomTime ? '#fff' : '#9CA3AF'} />
            <Text style={[s.slotText, showCustomTime && s.slotTextSel]}>Boshqa</Text>
          </TouchableOpacity>
        </View>

        {showCustomTime && (
          <View style={[s.inputBox, { marginTop: 10 }]}>
            <Ionicons name="time-outline" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
            <TextInput
              style={s.input}
              placeholder="09:30"
              placeholderTextColor="#B0B7C3"
              value={customTime}
              onChangeText={v => setCustomTime(formatTimeInput(v))}
              keyboardType="number-pad"
              maxLength={5}
              returnKeyType="done"
              blurOnSubmit
            />
            {isValidTime(customTime) && (
              <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
            )}
          </View>
        )}

        {/* Summary */}
        {selectedDateChip && effectiveSlot && selectedBranch && (
          <View style={s.summaryBox}>
            <Ionicons name="calendar-outline" size={15} color={BRAND} />
            <Text style={s.summaryText}>
              {`${selectedDateChip.date} ${selectedDateChip.month}, ${effectiveSlot} — ${selectedBranch.split(' —')[0]}`}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[s.saveBtn, (!isValid || loading) && s.saveBtnOff]}
          onPress={handleSave}
          disabled={!isValid || loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <>
                <Text style={s.saveBtnText}>{"O'zgarishlarni saqlash"}</Text>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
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

  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#fff', marginHorizontal: 16,
    borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14,
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  pillText: { flex: 1, fontFamily: Fonts.semibold, fontSize: 15, color: '#111827' },

  sectionHead: {
    fontFamily: Fonts.bold, fontSize: 15, color: '#111827',
    marginHorizontal: 16, marginTop: 22, marginBottom: 10,
  },
  sectionNum: { color: BRAND },

  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8,
    borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: '#E5E7EB',
    gap: 10, minHeight: 60,
  },
  optionRowSel: { borderColor: BRAND, backgroundColor: '#F0F5FF' },
  optionIcon: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },
  optionIconSel: { backgroundColor: BRAND },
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

  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 14, paddingHorizontal: 14, marginHorizontal: 16, minHeight: 52,
  },
  input: { flex: 1, paddingVertical: 15, fontSize: 15, fontFamily: Fonts.regular, color: '#111827' },

  summaryBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#EEF4FF', borderRadius: 12,
    padding: 12, marginHorizontal: 16, marginTop: 14,
  },
  summaryText: { fontFamily: Fonts.medium, fontSize: 13, color: BRAND, flex: 1 },

  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: BRAND, marginHorizontal: 16, marginTop: 24,
    borderRadius: 16, paddingVertical: 17,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  saveBtnOff: { backgroundColor: '#D1D5DB', shadowOpacity: 0, elevation: 0 },
  saveBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: '#fff' },
});
