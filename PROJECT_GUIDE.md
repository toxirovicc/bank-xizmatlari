# Bank Xizmatlari — Loyiha Qo'llanmasi

> **Versiya:** 1.0.0 · **Platforma:** Android · **Til:** O'zbek

Bank navbati olish va xizmat bron qilish uchun zamonaviy mobil ilova.

---

## Mundarija

1. [Loyiha haqida](#1-loyiha-haqida)
2. [Texnologiyalar steki](#2-texnologiyalar-steki)
3. [Papkalar tuzilmasi](#3-papkalar-tuzilmasi)
4. [Qanday qurilganini tushuntirish](#4-qanday-qurilganini-tushuntirish)
5. [Ekranlar va funksiyalar](#5-ekranlar-va-funksiyalar)
6. [Arxitektura va ma'lumotlar oqimi](#6-arxitektura-va-malumotlar-oqimi)
7. [Ma'lumotlar bazasi](#7-malumotlar-bazasi)
8. [Android muammolari va yechimlar](#8-android-muammolari-va-yechimlar)
9. [Loyihani lokal ishga tushirish](#9-loyihani-lokal-ishga-tushirish)
10. [GitHub — versiya boshqaruvi](#10-github--versiya-boshqaruvi)
11. [EAS Build — APK yaratish](#11-eas-build--apk-yaratish)
12. [EAS Update — tezkor yangilash](#12-eas-update--tezkor-yangilash)
13. [Autentifikatsiya oqimi](#13-autentifikatsiya-oqimi)
14. [Muhim texnik qarorlar](#14-muhim-texnik-qarorlar)

---

## 1. Loyiha haqida

**Bank Xizmatlari** — foydalanuvchilar bank filiallarida navbat olish va xizmatlarni oldindan bron qilish imkonini beruvchi mobil ilova.

**To'liq oqim:**
1. Foydalanuvchi email va parol bilan kiradi yoki ro'yxatdan o'tadi
2. Bank xizmatlari ro'yxatini ko'radi va qidiradi
3. Xizmatni tanlaydi → buyurtma shaklini to'ldiradi (ism, filial, sana, vaqt)
4. Supabase ga saqlanadi → QR kodli raqamli chipta oladi
5. Profil tabida barcha buyurtmalar tarixi ko'rinadi, pull-to-refresh bilan yangilanadi

**Talaba loyihasi maqsadi:** real autentifikatsiya (Supabase Auth), real ma'lumotlar bazasi (PostgreSQL + RLS), zamonaviy mobil UI (Inter shrift, NativeWind), to'liq CRUD oqimi, bulutli APK build (EAS), va over-the-air yangilash (EAS Update).

---

## 2. Texnologiyalar steki

| Texnologiya | Versiya | Maqsad |
|---|---|---|
| **Expo** | SDK 58 | React Native framework — build toolchain, native modullar |
| **Expo Router** | v3 | File-based navigation — har fayl = ekran |
| **React Native** | 0.88 | Mobil UI primitives |
| **TypeScript** | 6.0 | Strict type safety |
| **Supabase** | latest | Auth + PostgreSQL + Row Level Security |
| **NativeWind** | v4 | Tailwind CSS → React Native StyleSheet |
| **Inter** | @expo-google-fonts | Zamonaviy sans-serif shrift, 5 og'irlik |
| **react-native-qrcode-svg** | latest | QR kod generatsiyasi |
| **react-native-svg** | latest | SVG render (QR uchun kerak) |
| **expo-sqlite** | SDK 58 | Supabase session ni qurilmada saqlash |
| **expo-updates** | SDK 58 | Over-the-air yangilash (EAS Update) |
| **@expo/vector-icons** | latest | Ionicons icon to'plami |
| **EAS Build** | latest | Bulutda APK build |
| **@resvg/resvg-js** | dev | SVG → PNG asset generatsiya |

---

## 3. Papkalar tuzilmasi

```
bank-xizmatlari/
│
├── src/
│   ├── app/                        # Expo Router marshrutlari
│   │   ├── _layout.tsx             # Root Stack + session guard + font yuklovchi
│   │   │                           # + yumaloq rangli back tugmasi
│   │   │                           # + headerTitleAlign center
│   │   ├── auth.tsx                # Kirish / Ro'yxatdan o'tish ekrani
│   │   ├── booking.tsx             # Buyurtma shakli ekrani
│   │   │                           # (sana chip, custom vaqt, ism xotirlash)
│   │   ├── ticket.tsx              # QR chipta ekrani (boarding-pass uslub)
│   │   └── (tabs)/                 # Tab guruh — URL da ko'rinmaydi
│   │       ├── _layout.tsx         # Bottom tab navigator
│   │       ├── index.tsx           # Xizmatlar ro'yxati — sticky header
│   │       └── profile.tsx         # Profil + tarix — useFocusEffect reload
│   │
│   ├── constants/
│   │   ├── theme.ts                # Expo template rang konstantlari
│   │   └── typography.ts           # Inter shrift tokenlar
│   │
│   ├── data/
│   │   └── mockData.ts             # Statik: xizmatlar, filiallar, vaqtlar
│   │
│   ├── hooks/
│   │   └── use-app-fonts.ts        # Inter fontlarini yuklash hook i
│   │
│   ├── lib/
│   │   └── supabase.ts             # Supabase client + supabaseReady flag
│   │
│   ├── types/
│   │   └── index.ts                # Service, Booking interfeyslari
│   │
│   ├── global.css                  # Tailwind direktivlari
│   └── global.d.ts                 # CSS module type deklaratsiyasi
│
├── assets/
│   └── images/
│       ├── icon.png                # App icon 1024×1024 (bank binosi)
│       ├── splash-icon.png         # Splash logo 200×200
│       ├── android-icon-foreground.png
│       ├── android-icon-background.png
│       └── android-icon-monochrome.png
│
├── scripts/
│   └── generate-assets.mjs        # SVG → PNG asset generatsiya skripti
│
├── app.json                        # Expo konfiguratsiyasi
├── babel.config.js                 # NativeWind Babel preset
├── metro.config.js                 # NativeWind Metro + .wasm support
├── tailwind.config.js              # brand/#0056D2, surface/#F4F7FC tokenlar
├── nativewind-env.d.ts             # className TypeScript tiplari
├── eas.json                        # EAS Build profillari
├── tsconfig.json                   # TypeScript strict, @/* alias
├── .env.local                      # Supabase kalitlari (gitignore da)
├── .env.local.example              # Kalitlar shabloni
├── SUPABASE_SETUP.md               # Supabase sozlash yo'riqnomasi
└── PROJECT_GUIDE.md                # Ushbu fayl
```

---

## 4. Qanday qurilganini tushuntirish

### 4.1 Expo va paketlar

Expo SDK 58 bilan yangi loyiha yaratildi. `package.json` dagi `main` maydoni:

```json
{ "main": "expo-router/entry" }
```

Bu Expo Router ga `src/app/` papkasini avtomatik marshrutlar sifatida qayta ishlashni aytadi. Qo'lda `NavigationContainer` yozish shart emas — har bir fayl bitta ekran.

Barcha paketlar `npx expo install` orqali o'rnatildi:

```bash
npx expo install react-native-svg react-native-qrcode-svg \
  @supabase/supabase-js expo-sqlite nativewind tailwindcss \
  @expo/vector-icons @expo-google-fonts/inter expo-font expo-updates
```

**Nima uchun `npx expo install`?** Oddiy `npm install` dan farqli — joriy Expo SDK versiyasiga mos keladigan paket versiyasini avtomatik tanlaydi.

---

### 4.2 Inter shrift — optimal yuklash

Barcha 18 ta Inter fayli o'rniga faqat 5 ta ishlatilayotgan og'irlik `app.json` config plugin orqali bundlelanadi:

```json
["expo-font", {
  "fonts": [
    "node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf",
    "node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf",
    "node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf",
    "node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf",
    "node_modules/@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.ttf"
  ]
}]
```

Bu ~4 MB APK hajmini kamaytiradi. `src/constants/typography.ts` markaziy token fayli:

```typescript
export const Fonts = {
  regular:   'Inter_400Regular',
  medium:    'Inter_500Medium',
  semibold:  'Inter_600SemiBold',
  bold:      'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;
```

`_layout.tsx` da fontlar va Ionicons splash screen yashirilishidan oldin yuklanadi:

```typescript
const [fontsLoaded, fontError] = useFonts({
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
  Inter_700Bold, Inter_800ExtraBold,
  ...Ionicons.font, // Ionicons ni oldindan yuklash — birinchi ochilishda ko'rinmas ikonlar muammosini oldini olish
});
if ((!fontsLoaded && !fontError) || !sessionLoaded) return null;
```

---

### 4.3 NativeWind uslublash tizimi

NativeWind React Native da Tailwind CSS class nomlarini ishlatish imkonini beradi.

**`tailwind.config.js`:**
```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: { extend: { colors: { brand: '#0056D2', surface: '#F4F7FC' } } },
};
```

**`babel.config.js`** — `className` propni `style`ga kompilyatsiya vaqtida aylantiradi:
```js
presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel']
```

**`metro.config.js`** — CSS va `.wasm` (expo-sqlite uchun) ni bundling qilish:
```js
config.resolver.assetExts.push('wasm');
module.exports = withNativeWind(config, { input: './src/global.css' });
```

**Nima uchun NativeWind + StyleSheet birga?** NativeWind layout va rang uchun qulay. `shadowOffset`, `elevation`, `borderStyle: 'dashed'` faqat `StyleSheet` orqali ishlaydi.

---

### 4.4 TypeScript tiplari

```typescript
// src/types/index.ts
export interface Service {
  id: string; title: string; description: string;
  duration: number; icon: string;
}

export interface Booking {
  id: string; service_title: string; branch: string;
  time_slot: string; queue_number: string; created_at: string;
}
```

`tsconfig.json` da `"strict": true` va `@/*` → `src/*` alias. Strict mode kompilyatsiyada xatolarni erta aniqlaydi.

---

### 4.5 Supabase backend

**Ma'lumotlar bazasi jadvali:**

```sql
create table public.bookings (
  id            uuid        primary key default gen_random_uuid(),
  user_id       uuid        references auth.users not null,
  service_title text        not null,
  branch        text        not null,
  time_slot     text        not null,  -- "2025-01-15 09:30" formatida
  queue_number  text        not null,
  created_at    timestamptz default now()
);
```

**Row Level Security** — xavfsizlik database darajasida:

```sql
alter table public.bookings enable row level security;
create policy "Users can insert own bookings"
  on public.bookings for insert with check (auth.uid() = user_id);
create policy "Users can read own bookings"
  on public.bookings for select using (auth.uid() = user_id);
grant select, insert on public.bookings to authenticated;
```

`auth.uid()` joriy kirgan foydalanuvchi IDsi. Frontend kodda `.eq('user_id', id)` filtri yozmasdan ham faqat o'z ma'lumotlari keladi.

**`src/lib/supabase.ts`** — kalitlar tekshiruvi yangi format bilan:

```typescript
export const supabaseReady =
  supabaseUrl.startsWith('https://') &&
  supabaseKey.length > 20 &&
  supabaseKey !== 'your-anon-key-here';
// Eski 'eyJ...' va yangi 'sb_publishable_...' formatlarini qabul qiladi
```

---

### 4.6 Navigatsiya va session guard

**`_layout.tsx`** — ikkita muammo hal qilindi:

```typescript
const redirected = useRef(false); // double-redirect muammosini oldini olish

useEffect(() => {
  if (!sessionLoaded || (!fontsLoaded && !fontError)) return;
  if (redirected.current) return; // faqat bir marta yo'naltir
  redirected.current = true;
  router.replace(session ? '/(tabs)' : '/auth');
}, [session, sessionLoaded, fontsLoaded, fontError]);

// Keyingi login/logout hodisalari uchun alohida effect
useEffect(() => {
  if (!redirected.current) return;
  router.replace(session ? '/(tabs)' : '/auth');
}, [session]);
```

**Yumaloq rangli back tugmasi:**

```typescript
const RoundBackButton = () => (
  <TouchableOpacity
    onPress={() => router.back()}
    style={{ width: 36, height: 36, borderRadius: 18,
             backgroundColor: 'rgba(255,255,255,0.22)', ... }}
  >
    <Ionicons name="chevron-back" size={20} color="#fff" />
  </TouchableOpacity>
);

// Stack screenOptions da:
headerLeft: () => <RoundBackButton />,
headerTitleAlign: 'center',
```

---

### 4.7 Xizmatlar ekrani — Sticky header

**`(tabs)/index.tsx`** — header va qidiruv `FlatList` tashqarisida, faqat kartalar aylanadi:

```tsx
return (
  <View style={s.safe}>
    {/* Sticky header — FlatList da EMAS, shuning uchun scroll bilan kelmaydi */}
    <View style={[s.header, { paddingTop: insets.top + 16 }]}>
      <Text style={s.headerTitle}>{'Qanday xizmat\nkerak?'}</Text>
      <View style={s.searchBox}>
        <TextInput placeholder="Xizmat qidiring..." />
      </View>
    </View>

    {/* Faqat kartalar aylanadi */}
    <FlatList data={data} renderItem={renderItem} />
  </View>
);
```

Xizmat kartasini bosganida `serviceIcon` ham params orqali uzatiladi:

```typescript
router.push({
  pathname: '/booking',
  params: { serviceId, serviceTitle, serviceIcon: item.icon, duration },
});
```

---

### 4.8 Buyurtma shakli — barcha yaxshilanishlar

**Sana chip picker** — yangi paket shart emas, sof React Native:

```typescript
function getDateChips() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { key: d.toISOString().split('T')[0], ... };
  });
}
```

**Ism xotirlash** — module-level o'zgaruvchi, re-render keltirib chiqarmaydi:

```typescript
let rememberedName = ''; // modul darajasida — komponent tashqarisida

export default function BookingScreen() {
  const [customerName, setCustomerName] = useState(rememberedName);
  // ...
  // Tasdiqlashda:
  rememberedName = customerName.trim(); // keyingi ochilish uchun saqlash
}
```

**Branch flip muammosi** — fixed width placeholder:

```tsx
<View style={s.checkWrap}>  {/* width: 24 — har doim bir xil joy */}
  {sel && <Ionicons name="checkmark-circle" size={20} color="#0056D2" />}
</View>
```

**`router.replace` vs `router.push`** — back tugmasini bosganida buyurtma ekraniga qaytmaslik:

```typescript
// router.push o'rniga router.replace — back stack dan o'chiradi
router.replace({ pathname: '/ticket', params: { ... } });
```

**Yuborilgandan keyin forma o'chirilishi:**

```typescript
const [submitted, setSubmitted] = useState(false);
// Barcha inputs: editable={!loading && !submitted}
// Barcha chips: disabled={loading || submitted}
```

---

### 4.9 Profil ekrani — avtomatik yangilanish

**`useFocusEffect`** — tab har ochilganda qayta yuklaydi:

```typescript
import { useFocusEffect } from 'expo-router';

useFocusEffect(
  useCallback(() => {
    load(); // Profile tabiga kelgan har safar Supabase dan yuklaydi
  }, [load])
);
```

**Pull-to-refresh:**

```tsx
<FlatList
  refreshControl={
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => load(true)}
      tintColor="#0056D2"
    />
  }
/>
```

**Nima uchun oldin ishlamagan?** `useEffect([], [])` faqat komponent birinchi marta render bo'lganda ishlaydi. Tab navigatsiyasida komponent unmount bo'lmaydi — faqat yashirinadi. `useFocusEffect` esa tab faollashgan har safar ishlaydi.

---

### 4.10 App icon va splash screen

Barcha ikonalar `scripts/generate-assets.mjs` skripti orqali SVG dan PNG ga konvertatsiya qilindi:

```bash
node scripts/generate-assets.mjs
```

| Fayl | O'lcham | Maqsad |
|---|---|---|
| `icon.png` | 1024×1024 | Uy ekranidagi ilova ikonasi |
| `splash-icon.png` | 200×200 | Splash ekran markaziy logosi |
| `android-icon-foreground.png` | 1024×1024 | Adaptive icon — bank binosi |
| `android-icon-background.png` | 1024×1024 | Adaptive icon — ko'k gradient |
| `android-icon-monochrome.png` | 1024×1024 | Android 13+ bildirishnoma |

**Dizayn:** Royal Blue (#0056D2) gradient, ustida klassik bank binosi (ustunlar, peshtoq, poydevor) oq rangda. `imageWidth: 200` — splash ekranda yaxshi ko'rinadi.

---

## 5. Ekranlar va funksiyalar

### Autentifikatsiya (`auth.tsx`)
- Email + parol kirish va ro'yxatdan o'tish bitta ekranda
- Segmented toggle — rejimlar o'rtasida almashish
- `Ionicons business` ikonasi — emoji emas
- Supabase kalitlari yo'q bo'lsa sariq ogohlantirish banneri
- Barcha inputlar yuborilayotganda `editable={false}`
- `KeyboardAvoidingView` yo'q — Android da sonsiz focus loop keltirar edi

### Xizmatlar (`(tabs)/index.tsx`)
- **Sticky header** — ko'k gradient, salomlashish matni
- **Sticky qidiruv** — header pastiga birikkan, scroll bilan kelmaydigan
- Faqat xizmat kartalar aylanadi (`FlatList`)
- 5 ta rang sxemali ikonka badge
- `serviceIcon` parametr sifatida booking ga uzatiladi

### Buyurtma shakli (`booking.tsx`)
- **Toʻgʻri ikonka** — tanlangan xizmatning haqiqiy Ionicons ikonasi ko'rsatiladi
- **Katta progress bar** — 36px circles, 36px connectors
- **Ism xotirlash** — `rememberedName` module-level o'zgaruvchi, sessiya davomida saqlanadi
- **Sana chip picker** — 7 kunlik gorizontal scroll (bugun, ertaga, ...)
- **Vaqt tanlash** — 8 ta standart slot + "Boshqa" chip (custom TextInput)
- **Filial flip yo'q** — `checkWrap` fixed width bilan
- **Submit → o'chiriladi** — `submitted` state barcha elementlarni disable qiladi
- **Back muammosi yo'q** — `router.replace` back stackdan o'chiradi
- **Tanlov xulosasi** — sana + vaqt + filial bitta qatorda ko'rsatiladi

### Raqamli chipta (`ticket.tsx`)
- Boarding-pass uslubidagi dizayn
- Ko'k hero qism — yirik navbat raqami, "Tasdiqlandi" badge
- Dashed tear line ajratgich
- Icon-labelled tafsilot qatorlar
- QR kod — 148px, ko'k rangda
- "Bosh sahifaga qaytish" va "Yangi buyurtma" tugmalari

### Profil (`(tabs)/profile.tsx`)
- **`useFocusEffect`** — tab ochilgan har safar Supabase dan avtomatik yuklaydi
- **Pull-to-refresh** — pastdan tortib yangilash
- Faqat tarix ro'yxati aylanadi (`FlatList`)
- Ko'k hero — avatar, foydalanuvchi nomi, statistika
- Buyurtmalar tarixi — rangli chap chiziq, navbat badge, meta qatorlar
- Chiqish tugmasi

---

## 6. Arxitektura va ma'lumotlar oqimi

```
_layout.tsx
├── Font loader (Inter x5 + Ionicons)
├── supabase.auth.getSession() → session check
├── redirected.current → faqat bir marta yo'naltir
└── onAuthStateChange → keyingi login/logout

       Session yo'q → /auth
       Session bor  → /(tabs)

/(tabs)/index.tsx
  router.push('/booking', {
    serviceId, serviceTitle, serviceIcon, duration
  })
        ↓
booking.tsx
  supabase.from('bookings').insert({...})
  router.replace('/ticket', {...})  ← replace, push emas
        ↓
ticket.tsx
  QRCode(JSON.stringify(bookingData))
  router.replace('/(tabs)')
        ↓
/(tabs)/profile.tsx
  useFocusEffect → supabase.from('bookings').select('*')
  → faqat joriy foydalanuvchi (RLS)
```

---

## 7. Ma'lumotlar bazasi

```sql
create table public.bookings (
  id            uuid        primary key default gen_random_uuid(),
  user_id       uuid        references auth.users not null,
  service_title text        not null,
  branch        text        not null,
  time_slot     text        not null,
  queue_number  text        not null,
  created_at    timestamptz default now()
);

alter table public.bookings enable row level security;

create policy "Users can insert own bookings"
  on public.bookings for insert
  with check (auth.uid() = user_id);

create policy "Users can read own bookings"
  on public.bookings for select
  using (auth.uid() = user_id);

grant select, insert on public.bookings to authenticated;
```

**Foydalanuvchilar:** Supabase Auth `auth.users` jadvalida boshqaradi. Email confirmation o'chirilgan — ro'yxatdan o'tish darhol kirishga ruxsat beradi.

---

## 8. Android muammolari va yechimlar

Bu bo'lim loyiha qurilishi davomida aniqlangan va hal qilingan Android-spesifik muammolarni tushuntiradi.

### Muammo 1: Inputlar bosilmaydi (APK da)
**Sabab:** `app.json` da `"reactCompiler": true` — experimental Babel transform komponentlarni noto'g'ri memoize qilib, `onFocus`/`onBlur` handlerlarni to'xtatdi.
**Yechim:** `reactCompiler: true` ni o'chirish.

### Muammo 2: Sonsiz keyboard focus loop
**Sabab:** `KeyboardAvoidingView behavior="height"` Android da oyna hajmini o'zgartiradi → layout recalculation → `onBlur` + `onFocus` → state o'zgarish → re-render → takrorlanadi.
**Yechim:**
- `KeyboardAvoidingView` ni butunlay olib tashlash — Android keyboard ni o'zi boshqaradi
- `app.json` da `softwareKeyboardLayoutMode: "pan"` qo'shish
- `onFocus`/`onBlur` state tracking ni o'chirish

```json
"android": { "softwareKeyboardLayoutMode": "pan" }
```

### Muammo 3: Ilova ishga tushganda Home → Auth flash
**Sabab:** Session tekshiruvi va font yuklash parallel ishlaydi, lekin `useEffect` ikkala natija tayyor bo'lishini kutmasdan yo'naltirardi.
**Yechim:** `redirected.current` ref — faqat bitta marta yo'naltir, keyingi session o'zgarishlarini alohida effect boshqaradi.

### Muammo 4: Sariq banner (Supabase kalitlari to'g'ri bo'lsa ham)
**Sabab:** `supabaseReady` tekshiruvi faqat `eyJ...` formatdagi eski JWT kalitlarini qabul qilardi. Supabase yangi `sb_publishable_...` formatiga o'tdi.
**Yechim:**
```typescript
export const supabaseReady =
  supabaseUrl.startsWith('https://') &&
  supabaseKey.length > 20 &&
  supabaseKey !== 'your-anon-key-here';
```

### Muammo 5: Profil buyurtmalarni ko'rsatmaydi
**Sabab:** `useEffect([], [])` faqat komponent birinchi marta render bo'lganda ishlaydi. Tab navigatsiyasida komponent unmount bo'lmaydi.
**Yechim:** `useFocusEffect` — tab faollashgan har safar ishlaydi.

### Muammo 6: Filial tanlanganda UI sakrashi
**Sabab:** Checkmark icon paydo bo'lganda `flexRow` ichidagi elementlar qayta joylashadi.
**Yechim:** `checkWrap` — fixed `width: 24` konteyner, icon yo'q bo'lganda ham joy egallaydi.

### Muammo 7: Back → buyurtma ekraniga qaytish
**Sabab:** `router.push` navigation stack ga qo'shadi, back bosilganda oldingi ekran ko'rinadi.
**Yechim:** `router.replace` — joriy ekranni stackdan o'chirib yangi ekran qo'shadi.

---

## 9. Loyihani lokal ishga tushirish

### Talablar
- Node.js 18+, npm
- Android qurilma yoki emulator

> ⚠️ **Expo Go ishlamaydi** — `expo-sqlite` va `react-native-svg` native kod talab qiladi.

### Qadamlar

```bash
# 1. Klonlash
git clone https://github.com/toxirovicc/bank-xizmatlari.git
cd bank-xizmatlari

# 2. Paketlarni o'rnatish
npm install

# 3. Supabase kalitlarini sozlash
cp .env.local.example .env.local
# .env.local ni oching va kalitlarni kiriting

# 4. Metro serverini ishga tushirish
npx expo start --clear

# 5. Development build (bir marta kerak)
npx eas-cli build --profile preview --platform android
```

---

## 10. GitHub — versiya boshqaruvi

**Repository:** `https://github.com/toxirovicc/bank-xizmatlari`

**Muhim `.gitignore` qoidalari:**

```
node_modules/    # Hech qachon commit qilinmaydi
.env*.local      # Supabase kalitlari — maxfiy
.expo/           # Build cache — har qurilmada boshqacha
ios/ android/    # CNG — avtomatik generatsiya, qo'lda saqlanmaydi
```

**Asosiy git workflow:**

```bash
git add .
git commit -m "feat/fix: qisqacha tavsif"
git push
```

**Kalitlar xavfsizligi:** `.env.local` `.gitignore` da. Supabase Publishable key frontend da ko'rinadigan bo'lsa ham xavfsiz — Row Level Security hamma narsani himoyalaydi. Secret key hech qachon koda kiritilmagan.

---

## 11. EAS Build — APK yaratish

### Nima uchun EAS?
- Bepul tier — oyiga 30 build
- Android Studio shart emas — bulutda
- Keystore (imzolash) avtomatik boshqariladi
- Tayyor APK — to'g'ridan-to'g'ri o'rnatish

### `eas.json`

```json
{
  "cli": { "version": ">= 16.0.0", "appVersionSource": "local" },
  "build": {
    "preview": {
      "channel": "preview",
      "android": {
        "buildType": "apk",
        "gradleCommand": ":app:assembleRelease"
      }
    }
  }
}
```

`assembleRelease` — ProGuard R8 shrinking ishlatadi, APK hajmini 20-40% kamaytiradi.

### Build jarayoni

```bash
npx eas-cli login
npx eas-cli build --profile preview --platform android --clear-cache
```

**Jarayon:** EAS env varlarni yuklaydi → keystore tekshiradi → fayllari yuklaydi → bulutda kompilyatsiya (~10 min) → APK havolasi + QR kodi.

### APK hajmi haqida

| Komponent | Hajm | O'zgartirish mumkinmi? |
|---|---|---|
| React Native + Hermes | ~23 MB | ❌ |
| expo-* native modullar | ~20 MB | ✅ Faqat keraklilari |
| react-native-reanimated | ~8 MB | ❌ NativeWind uchun kerak |
| react-native-svg | ~4 MB | ❌ QR uchun kerak |
| Inter fontlar (5 ta) | ~1.7 MB | ✅ Optimallashtirildi |
| JS bundle + assets | ~2 MB | ✅ Kichik |
| **Jami** | **~70-80 MB** | — |

100 MB → ~70-80 MB: 7 ta keraksiz native paket o'chirildi, faqat 5 ta Inter fayli bundlelanadi.

---

## 12. EAS Update — tezkor yangilash

EAS Update — faqat JS/TS o'zgarishlarni 30-60 soniyada barcha qurilmalarga yetkazish.

```bash
npx eas-cli update --branch preview --message "fix: tavsif"
```

**Ishlash tartibi:**
1. Yangilangan JS bundle EAS serverlariga yuklanadi (30 sek)
2. Qurilmadagi ilova keyingi ochilishda tekshiradi
3. Fon da yuklab oladi — foydalanuvchi kutmaydi
4. Keyingi ochilishda yangi kod ishlaydi

### Qachon EAS Update yetarli?

| O'zgarish | EAS Update | Yangi build |
|---|---|---|
| Ekran UI, matn, rang | ✅ 30 sek | — |
| Supabase query logikasi | ✅ 30 sek | — |
| Bug fix (TypeScript) | ✅ 30 sek | — |
| `app.json` o'zgarishi | — | ✅ Kerak |
| Yangi native paket | — | ✅ Kerak |
| `babel.config.js` | — | ✅ Kerak |

### Rollback (xato versiyani bekor qilish)

```bash
npx eas-cli update:list
npx eas-cli update --branch preview --republish --group <id>
```

---

## 13. Autentifikatsiya oqimi

```
Ilova ishga tushadi
       │
       ├── Inter + Ionicons yuklanadi
       └── supabase.auth.getSession() ← expo-sqlite dan saqlangan sessiya
              │
         ┌───┴──────────┐
         │              │
    Sessiya yo'q   Sessiya bor
         │              │
         ▼              ▼
       /auth          /(tabs)
         │
    ┌────┴────────────┐
    │                 │
  Kirish           Ro'yxat
  signIn()         signUp()
    │                 │
    └────────┬────────┘
             │
    onAuthStateChange → /(tabs)
             │
       [Foydalanuvchi "Chiqish" bosadi]
             │
    supabase.auth.signOut()
             │
    onAuthStateChange → /auth
```

Sessiya `expo-sqlite` orqali qurilmada doimiy saqlanadi — ilova yopilganda ham foydalanuvchi kirish holatida qoladi.

---

## 14. Muhim texnik qarorlar

| Qaror | Tanlov | Sabab |
|---|---|---|
| **Framework** | Expo SDK 58 | CNG, managed workflow, EAS integratsiyasi |
| **Navigation** | Expo Router v3 | File-based, typed routes, deep linking |
| **Backend** | Supabase | Bepul PostgreSQL, Auth, RLS |
| **Styling** | NativeWind + StyleSheet | NativeWind layout; StyleSheet shadow/platform |
| **Shrift** | Inter (config plugin) | Faqat 5 og'irlik — kichik APK |
| **Session** | expo-sqlite localStorage | Persistent, Supabase tavsiya |
| **Auth** | Email + parol | Oddiy, SMS narxi yo'q |
| **Ma'lumotlar** | Statik + Supabase | Xizmatlar o'zgarmaydi; buyurtmalar real DB |
| **QR format** | JSON.stringify | Tuzilgan — har qanday skaner o'qiydi |
| **Navbat raqami** | Random A-100..999 | Demo; real tizimda DB sequence |
| **Back stack** | router.replace | Buyurtma ekrani historydan o'chadi |
| **Profile reload** | useFocusEffect | Tab har ochilganda yangilaydi |
| **Keyboard** | softwareKeyboardLayoutMode: pan | KeyboardAvoidingView loop muammosini hal |
| **Focus state** | Yo'q | Android da focus loop keltirar edi |
| **Ism xotirlash** | module-level var | Re-render yo'q, sessiya davomida saqlaydi |
| **Build** | EAS cloud APK | Android Studio shart emas, bepul |
| **Updates** | EAS Update | JS o'zgarishlari 30 sek da barcha qurilmalarga |
| **Icons** | @resvg/resvg-js | SVG → PNG, Figma shart emas |
| **Versiya** | Git + GitHub | Kod tarixi, sinfdoshlar klonlay oladi |
