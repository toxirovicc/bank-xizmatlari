import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { Fonts } from '@/constants/typography';

export default function TicketScreen() {
  const { queueNumber, customerName, serviceTitle, branch, timeSlot } =
    useLocalSearchParams<{
      queueNumber: string; customerName: string;
      serviceTitle: string; branch: string; timeSlot: string;
    }>();
  const insets = useSafeAreaInsets();

  const qrValue = JSON.stringify({ queueNumber, customerName, serviceTitle, branch, timeSlot });

  const details = [
    { icon: 'person-outline' as const,    label: 'Mijoz',  value: customerName ?? '' },
    { icon: 'briefcase-outline' as const, label: 'Xizmat', value: serviceTitle ?? '' },
    { icon: 'location-outline' as const,  label: 'Filial', value: branch ?? '' },
    { icon: 'time-outline' as const,      label: 'Vaqt',   value: timeSlot ?? '' },
  ];

  return (
    <SafeAreaView style={s.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Ticket card ── */}
        <View style={s.card}>

          {/* Blue hero */}
          <View style={s.hero}>
            <View style={s.heroDecor1} />
            <View style={s.heroDecor2} />

            <View style={s.confirmedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
              <Text style={s.confirmedText}>Tasdiqlandi</Text>
            </View>

            <Text style={s.queueSup}>NAVBAT RAQAMI</Text>
            <Text style={s.queueNum}>{queueNumber}</Text>

            {/* Notch punch-outs */}
            <View style={s.notchL} />
            <View style={s.notchR} />
          </View>

          {/* Dashed tear line */}
          <View style={s.tearLine}>
            <View style={s.dash} />
          </View>

          {/* Detail rows */}
          <View style={s.details}>
            {details.map((row, i) => (
              <View key={row.label} style={[s.detailRow, i < details.length - 1 && s.detailBorder]}>
                <View style={s.detailIcon}>
                  <Ionicons name={row.icon} size={15} color={BRAND} />
                </View>
                <View style={s.detailContent}>
                  <Text style={s.detailLabel}>{row.label}</Text>
                  <Text style={s.detailValue} numberOfLines={2}>{row.value}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* QR */}
          <View style={s.qrSection}>
            <View style={s.qrFrame}>
              <QRCode value={qrValue} size={148} color={BRAND} backgroundColor="#fff" />
            </View>
            <Text style={s.qrHint}>{"Kassaga kelsangiz QR ni ko'rsating"}</Text>
          </View>
        </View>

        {/* ── Buttons ── */}
        <TouchableOpacity style={s.primaryBtn} onPress={() => router.replace('/(tabs)')} activeOpacity={0.85}>
          <Ionicons name="home-outline" size={18} color="#fff" />
          <Text style={s.primaryBtnText}>Bosh sahifaga qaytish</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.ghostBtn} onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
          <Text style={s.ghostBtnText}>Yangi buyurtma</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const BRAND = '#0056D2';
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },
  scroll: { paddingTop: 16 },

  card: {
    backgroundColor: '#fff', marginHorizontal: 16,
    borderRadius: 20, overflow: 'hidden',
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14, shadowRadius: 20, elevation: 8,
  },

  hero: {
    backgroundColor: BRAND, paddingTop: 28, paddingBottom: 36,
    alignItems: 'center', overflow: 'hidden',
  },
  heroDecor1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -80, right: -60,
  },
  heroDecor2: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.07)', bottom: 0, left: -20,
  },
  confirmedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#DCFCE7', paddingHorizontal: 14, paddingVertical: 5,
    borderRadius: 20, marginBottom: 16,
  },
  confirmedText: { fontFamily: Fonts.bold, fontSize: 13, color: '#16A34A' },
  queueSup: {
    fontFamily: Fonts.bold, fontSize: 10, color: 'rgba(255,255,255,0.6)',
    letterSpacing: 2.5, marginBottom: 4,
  },
  queueNum: { fontFamily: Fonts.extrabold, fontSize: 68, color: '#fff', letterSpacing: -2 },

  notchL: {
    position: 'absolute', bottom: -18, left: -18,
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#F4F7FC',
  },
  notchR: {
    position: 'absolute', bottom: -18, right: -18,
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#F4F7FC',
  },

  tearLine: { paddingHorizontal: 24, paddingVertical: 2, backgroundColor: '#fff' },
  dash: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: '#D1D5DB' },

  details: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  detailBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  detailIcon: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: '#EEF4FF', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  detailContent: { flex: 1 },
  detailLabel: { fontFamily: Fonts.semibold, fontSize: 10, color: '#9CA3AF', marginBottom: 2, letterSpacing: 0.5 },
  detailValue: { fontFamily: Fonts.bold, fontSize: 14, color: '#111827' },

  qrSection: { alignItems: 'center', paddingVertical: 24, backgroundColor: '#FAFAFA' },
  qrFrame: {
    padding: 16, backgroundColor: '#fff', borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  qrHint: { fontFamily: Fonts.regular, fontSize: 12, color: '#9CA3AF', marginTop: 14, textAlign: 'center' },

  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: BRAND, marginHorizontal: 16, marginTop: 20,
    borderRadius: 16, paddingVertical: 16,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 5,
  },
  primaryBtnText: { fontFamily: Fonts.bold, fontSize: 15, color: '#fff' },
  ghostBtn: {
    marginHorizontal: 16, marginTop: 10, borderRadius: 16, paddingVertical: 15,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#fff',
  },
  ghostBtnText: { fontFamily: Fonts.semibold, fontSize: 15, color: '#374151' },
});
