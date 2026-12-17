import { useState } from 'react';
import {
  View, Text, TextInput, FlatList,
  TouchableOpacity, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SERVICES } from '@/data/mockData';
import { Service } from '@/types/index';
import { Fonts } from '@/constants/typography';

const PALETTE = [
  { bg: '#EEF4FF', icon: '#0056D2' },
  { bg: '#FFF7ED', icon: '#EA7000' },
  { bg: '#F0FDF4', icon: '#16A34A' },
  { bg: '#FDF4FF', icon: '#9333EA' },
  { bg: '#FFF1F2', icon: '#E11D48' },
];

export default function ServicesScreen() {
  const [q, setQ] = useState('');
  const insets = useSafeAreaInsets();

  const data = SERVICES.filter(s =>
    s.title.toLowerCase().includes(q.toLowerCase())
  );

  const renderItem = ({ item, index }: { item: Service; index: number }) => {
    const pal = PALETTE[index % PALETTE.length];
    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push({
          pathname: '/booking',
          params: {
            serviceId: item.id,
            serviceTitle: item.title,
            serviceIcon: item.icon,
            duration: String(item.duration),
          },
        })}
        activeOpacity={0.72}
      >
        <View style={[s.iconBox, { backgroundColor: pal.bg }]}>
          <Ionicons name={item.icon as any} size={22} color={pal.icon} />
        </View>
        <View style={s.cardBody}>
          <Text style={s.cardTitle}>{item.title}</Text>
          <Text style={s.cardDesc} numberOfLines={1}>{item.description}</Text>
          <View style={s.durationRow}>
            <Ionicons name="time-outline" size={12} color="#9CA3AF" />
            <Text style={s.durationText}>{item.duration} daqiqa</Text>
          </View>
        </View>
        <View style={s.arrow}>
          <Ionicons name="chevron-forward" size={16} color="#C4C9D4" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.safe}>
      {/* Sticky header with rounded bottom corners */}
      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <View style={s.headerDecor1} />
        <View style={s.headerDecor2} />
        <Text style={s.headerSub}>Assalomu alaykum! 👋</Text>
        <Text style={s.headerTitle}>{'Qanday xizmat\nkerak?'}</Text>
        {/* Search overlapping header bottom edge */}
        <View style={s.searchBox}>
          <Ionicons name="search-outline" size={18} color="#9CA3AF" />
          <TextInput
            style={s.searchInput}
            placeholder="Xizmat qidiring..."
            placeholderTextColor="#9CA3AF"
            value={q}
            onChangeText={setQ}
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {/* Label is fixed — not inside FlatList so it never scrolls */}
      <Text style={s.listLabel}>Barcha xizmatlar</Text>

      <FlatList
        data={data}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[s.listContent, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="search-outline" size={48} color="#E5E7EB" />
            <Text style={s.emptyTitle}>Xizmat topilmadi</Text>
            <Text style={s.emptySub}>{"Boshqa kalit so'z bilan qidiring"}</Text>
          </View>
        }
      />
    </View>
  );
}

const BRAND = '#0056D2';
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4F7FC' },

  header: {
    backgroundColor: BRAND,
    paddingHorizontal: 20,
    paddingBottom: 48,
    // Rounded bottom corners — the key fix
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    // Shadow so the rounded edge looks elevated over the list
    shadowColor: '#0056D2',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
    // No overflow:hidden — that clips the border radius on Android
    zIndex: 10,
  },
  headerDecor1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -80, right: -60,
  },
  headerDecor2: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.07)', bottom: 20, right: 60,
  },
  headerSub: {
    fontFamily: Fonts.regular, fontSize: 14,
    color: 'rgba(255,255,255,0.75)', marginBottom: 4,
  },
  headerTitle: {
    fontFamily: Fonts.extrabold, fontSize: 24,
    color: '#fff', lineHeight: 30, marginBottom: 20,
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 2,
    marginBottom: -26,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 10, elevation: 6,
  },
  searchInput: {
    flex: 1, paddingVertical: 13, marginLeft: 10,
    fontSize: 15, fontFamily: Fonts.regular, color: '#111827',
  },

  listContent: { paddingTop: 4 },
  listLabel: {
    fontFamily: Fonts.bold, fontSize: 11, color: '#6B7280',
    marginHorizontal: 20, marginTop: 16, marginBottom: 10,
    textTransform: 'uppercase', letterSpacing: 0.6,
  },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 5,
    borderRadius: 16, padding: 14,
    shadowColor: '#1A2F5A', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  iconBox: {
    width: 50, height: 50, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  cardBody: { flex: 1 },
  cardTitle: { fontFamily: Fonts.bold, fontSize: 15, color: '#111827' },
  cardDesc: { fontFamily: Fonts.regular, fontSize: 13, color: '#6B7280', marginTop: 2 },
  durationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  durationText: { fontFamily: Fonts.medium, fontSize: 12, color: '#9CA3AF' },
  arrow: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },

  empty: { alignItems: 'center', paddingTop: 60, paddingBottom: 20 },
  emptyTitle: { fontFamily: Fonts.semibold, fontSize: 16, color: '#6B7280', marginTop: 12 },
  emptySub: { fontFamily: Fonts.regular, fontSize: 13, color: '#9CA3AF', marginTop: 4 },
});
