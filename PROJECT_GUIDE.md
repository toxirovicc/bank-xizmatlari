# Bank Xizmatlari — Loyiha Qo'llanmasi

> **Versiya:** 1.0.0 · **Platforma:** Android · **Til:** Uzbek

Navbat olish va bank xizmatlarini bron qilish uchun zamonaviy mobil ilova.

---

## Mundarija

1. [Loyiha haqida](#1-loyiha-haqida)
2. [Texnologiyalar steki](#2-texnologiyalar-steki)
3. [Papkalar tuzilmasi](#3-papkalar-tuzilmasi)
4. [Qanday qurilganini tushuntirish](#4-qanday-qurilganini-tushuntirish)
   - [4.1 Expo va paketlar](#41-expo-va-paketlar)
   - [4.2 Inter shrift](#42-inter-shrift)
   - [4.3 NativeWind uslublash tizimi](#43-nativewind-uslublash-tizimi)
   - [4.4 TypeScript tiplari](#44-typescript-tiplari)
   - [4.5 Supabase backend](#45-supabase-backend)
   - [4.6 Navigatsiya va session guard](#46-navigatsiya-va-session-guard)
   - [4.7 Autentifikatsiya ekrani](#47-autentifikatsiya-ekrani)
   - [4.8 Xizmatlar ekrani](#48-xizmatlar-ekrani)
   - [4.9 Buyurtma shakli](#49-buyurtma-shakli)
   - [4.10 QR chipta ekrani](#410-qr-chipta-ekrani)
   - [4.11 Profil va tarix ekrani](#411-profil-va-tarix-ekrani)
   - [4.12 App icon va splash screen](#412-app-icon-va-splash-screen)
5. [Arxitektura va ma'lumotlar oqimi](#5-arxitektura-va-malumotlar-oqimi)
6. [Ma'lumotlar bazasi](#6-malumotlar-bazasi)
7. [Ekranlar va funksiyalar](#7-ekranlar-va-funksiyalar)
8. [Loyihani lokal ishga tushirish](#8-loyihani-lokal-ishga-tushirish)
9. [GitHub — versiya boshqaruvi](#9-github--versiya-boshqaruvi)
10. [EAS Build — APK yaratish va tarqatish](#10-eas-build--apk-yaratish-va-tarqatish)
11. [Autentifikatsiya oqimi](#11-autentifikatsiya-oqimi)
12. [Muhim texnik qarorlar](#12-muhim-texnik-qarorlar)

---

## 1. Loyiha haqida

**Bank Xizmatlari** — foydalanuvchilar bank filiallarida navbat olish va xizmatlarni oldindan bron qilish imkonini beruvchi mobil ilova.

**Asosiy oqim:**
1. Foydalanuvchi email va parol bilan ro'yxatdan o'tadi yoki kiradi
2. Bank xizmatlari ro'yxatidan birini tanlaydi
3. Filial va qulay vaqtni belgilaydi
4. Tasdiqlaydi → Supabase ga saqlanadi → QR kodli raqamli chipta oladi
5. Profil tabida barcha buyurtmalar tarixi ko'rinadi

**Talaba loyihasi maqsadi:** real autentifikatsiya (Supabase Auth), real ma'lumotlar bazasi (PostgreSQL + RLS), zamonaviy mobil UI (Inter shrift, NativeWind), to'liq CRUD oqimi, va bulutli APK build (EAS) bilan amaliy dasturlash ko'nikmalarini namoyish etish.

---

## 2. Texnologiyalar steki

| Texnologiya | Versiya | Maqsad |
|---|---|---|
| **Expo** | SDK 58 | React Native framework — build toolchain, native modullar |
| **Expo Router** | v3 | File-based navigation — har bir fayl = bitta ekran |
| **React Native** | 0.88 | Mobil UI primitives |
| **TypeScript** | 6.0 | Strict type safety — kompilyatsiyada xatolarni aniqlash |
| **Supabase** | latest | Auth + PostgreSQL + Row Level Security |
| **NativeWind** | v4 | Tailwind CSS → React Native StyleSheet |
| **Inter** | via @expo-google-fonts | Zamonaviy sans-serif shrift, 5 og'irlik |
| **react-native-qrcode-svg** | latest | QR kod generatsiyasi (SVG asosida) |
| **react-native-svg** | latest | SVG render support |
| **expo-sqlite** | SDK 58 | Supabase session ni qurilmada saqlash |
| **@expo/vector-icons** | latest | Ionicons icon to'plami |
| **EAS Build** | latest | Bulutda APK build — Android Studio shart emas |
| **@resvg/resvg-js** | dev | SVG → PNG konvertatsiya (asset generatsiya uchun) |

---

## 3. Papkalar tuzilmasi

```
bank-xizmatlari/
│
├── src/
│   ├── app/                        # Expo Router marshrutlari
│   │   ├── _layout.tsx             # Root Stack + session guard + font yuklovchi
│   │   ├── auth.tsx                # Kirish / Ro'yxatdan o'tish ekrani
│   │   ├── booking.tsx             # Buyurtma shakli ekrani
│   │   ├── ticket.tsx              # QR chipta ekrani
│   │   └── (tabs)/                 # Tab guruh — URL da ko'rinmaydi
│   │       ├── _layout.tsx         # Bottom tab navigator
│   │       ├── index.tsx           # Xizmatlar ro'yxati (Tab 1)
│   │       └── profile.tsx         # Profil + buyurtmalar tarixi (Tab 2)
│   │
│   ├── constants/
│   │   ├── theme.ts                # Expo template rang konstantlari
│   │   └── typography.ts           # Inter shrift tokenlar (Fonts.bold va h.k.)
│   │
│   ├── data/
│   │   └── mockData.ts             # Statik ma'lumotlar: xizmatlar, filiallar, vaqtlar
│   │
│   ├── hooks/
│   │   └── use-app-fonts.ts        # Inter fontlarini yuklash hook i
│   │
│   ├── lib/
│   │   └── supabase.ts             # Supabase client, supabaseReady flag, AppState
│   │
│   ├── types/
│   │   └── index.ts                # Service, Booking interfeyslari
│   │
│   └── global.css                  # Tailwind direktivlari (@tailwind base/components/utilities)
│
├── assets/
│   └── images/
│       ├── icon.png                # App icon 1024×1024 (bank binosi, ko'k fon)
│       ├── splash-icon.png         # Splash logo 200×200
│       ├── android-icon-foreground.png  # Adaptive icon foreground
│       ├── android-icon-background.png  # Adaptive icon background (gradient)
│       ├── android-icon-monochrome.png  # Bildirishnoma ikonasi
│       └── favicon.png             # Web favicon 48×48
│
├── scripts/
│   └── generate-assets.mjs        # Node skript: SVG → PNG asset generatsiya
│
├── app.json                        # Expo konfiguratsiyasi (nom, icon, splash, plugins)
├── babel.config.js                 # NativeWind Babel preset
├── metro.config.js                 # NativeWind Metro + .wasm fayl qo'llab-quvvatlash
├── tailwind.config.js              # Tailwind: brand/#0056D2, surface/#F4F7FC tokenlar
├── nativewind-env.d.ts             # className prop TypeScript type deklaratsiyasi
├── eas.json                        # EAS Build profillari (preview → APK)
├── tsconfig.json                   # TypeScript: strict, @/* → src/* alias
├── .env.local                      # Supabase kalitlari (gitignore da)
├── .env.local.example              # Kalitlar shabloni
├── .gitignore                      # node_modules, .env.local, .expo/ va h.k.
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

Bu Expo Router ga `src/app/` papkasini avtomatik marshrutlar sifatida qayta ishlashni aytadi — qo'lda `NavigationContainer` yoki `Stack.Navigator` yozish shart emas.

Barcha paketlar `npx expo install` orqali o'rnatildi — oddiy `npm install` emas. Sababi: `npx expo install` har bir paketning joriy Expo SDK versiyasi bilan mos keladigan variantini avtomatik tanlaydi:

```bash
npx expo install react-native-svg react-native-qrcode-svg \
  @supabase/supabase-js expo-sqlite nativewind tailwindcss \
  @expo/vector-icons @expo-google-fonts/inter expo-font
```

---

### 4.2 Inter shrift

Standart tizim shriftlari (Roboto/SF Pro) o'rniga **Inter** ishlatildi — zamonaviy, o'qilishi oson, banking ilovalar uchun mos.

`src/constants/typography.ts` — markaziy token fayli:

```typescript
export const Fonts = {
  regular:   'Inter_400Regular',
  medium:    'Inter_500Medium',
  semibold:  'Inter_600SemiBold',
  bold:      'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;
```

`src/app/_layout.tsx` da barcha fontlar va Ionicons ilova ochilishidan oldin yuklanadi:

```typescript
const [fontsLoaded, fontError] = useFonts({
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  ...Ionicons.font, // Ionicons ni ham oldindan yuklash — birinchi ochilishda
                    // ko'rinmas ikonalar muammosini oldini olish
});

// Fontlar va sessiya yuklanguncha splash screen ko'rsatiladi
if ((!fontsLoaded && !fontError) || !sessionLoaded) return null;
```

Ekranlarda ishlatish:

```typescript
import { Fonts } from '@/constants/typography';

StyleSheet.create({
  title: { fontFamily: Fonts.bold, fontSize: 20, color: '#111827' },
  body:  { fontFamily: Fonts.regular, fontSize: 15 },
})
```

---

### 4.3 NativeWind uslublash tizimi

NativeWind React Native da Tailwind CSS class nomlarini ishlatish imkonini beradi. Uchta konfiguratsiya fayli talab etildi:

**`tailwind.config.js`** — brend ranglar va qaysi fayllarni skanerlash:

```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand:   '#0056D2', // Royal Blue — asosiy brend rangi
        surface: '#F4F7FC', // Fon rangi
      },
    },
  },
};
```

**`babel.config.js`** — `className` prop ni kompilyatsiya vaqtida `style` ga aylantiradi:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
```

**`metro.config.js`** — CSS fayl va `.wasm` (expo-sqlite uchun) ni bundling qilish:

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('wasm'); // expo-sqlite web bundling
module.exports = withNativeWind(config, { input: './src/global.css' });
```

**Nima uchun NativeWind + StyleSheet birga ishlatildi?**

NativeWind layout, masofa va rang uchun qulay. Lekin `shadowOffset`, `elevation`, `borderStyle: 'dashed'` kabi xususiyatlar faqat `StyleSheet` orqali ishlaydi. Shuning uchun ikkalasi birgalikda ishlatildi.

---

### 4.4 TypeScript tiplari

`src/types/index.ts` — ikkita asosiy interface:

```typescript
export interface Service {
  id: string;
  title: string;
  description: string;
  duration: number; // daqiqalarda
  icon: string;     // Ionicons icon nomi
}

export interface Booking {
  id: string;
  service_title: string;
  branch: string;
  time_slot: string;
  queue_number: string;
  created_at: string;
}
```

`tsconfig.json` da `"strict": true` va path alias:

```json
{
  "compilerOptions": {
    "strict": true,
    "paths": { "@/*": ["./src/*"] }
  }
}
```

`@/` alias `src/` papkasini ko'rsatadi. Masalan: `import { Fonts } from '@/constants/typography'`

Statik ma'lumotlar `src/data/mockData.ts` da — xizmatlar o'zgarmaydi, shuning uchun Supabase ga saqlash shart emas:

```typescript
export const SERVICES: Service[] = [ /* 5 ta xizmat */ ];
export const BRANCHES: string[]  = [ /* 3 ta filial */ ];
export const TIME_SLOTS: string[] = ["09:30", "10:20", ..., "15:30"];
```

---

### 4.5 Supabase backend

**Nima uchun Supabase?**
Bepul tier: 500 MB PostgreSQL, 50,000 oylik faol foydalanuvchi, built-in auth, Row Level Security. Firebase ga o'xshash lekin SQL asosida va ochiq manbali.

**Ma'lumotlar bazasi jadvali:**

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
```

**Row Level Security (RLS)** — xavfsizlik database darajasida:

```sql
alter table public.bookings enable row level security;

create policy "Users can insert own bookings"
  on public.bookings for insert
  with check (auth.uid() = user_id);

create policy "Users can read own bookings"
  on public.bookings for select
  using (auth.uid() = user_id);

grant select, insert on public.bookings to authenticated;
```

`auth.uid()` joriy kirgan foydalanuvchi ID sini qaytaradi. Frontend kodda `.eq('user_id', id)` filtri yozmasdan ham faqat o'z ma'lumotlari ko'rinadi — xavfsizlik server tomonida kafolatlangan.

**`src/lib/supabase.ts`** — client, session saqlash, va kalitlar tekshiruvi:

```typescript
import 'expo-sqlite/localStorage/install'; // Sessiyani qurilmada saqlash

export const supabaseReady =
  supabaseUrl.startsWith('https://') && supabaseKey.length > 20;
// Kalitlar kiritilmagan bo'lsa auth ekranida sariq banner ko'rsatiladi,
// ilova crash bo'lmaydi

export const supabase = createClient(url, key, {
  auth: {
    storage: localStorage,     // expo-sqlite orqali persistent storage
    autoRefreshToken: true,    // Token muddati o'tganda avtomatik yangilash
    persistSession: true,      // Ilova yopilganda ham sessiyani saqlash
    detectSessionInUrl: false, // Mobil ilovada URL yo'q
  },
});

// Fonda bo'lganda token yangilashni to'xtatish — batareya tejash
AppState.addEventListener('change', state => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
```

**Muhit o'zgaruvchilari** `.env.local` faylida, `.gitignore` da — GitHub ga hech qachon yuklanmaydi:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJ...
```

`EXPO_PUBLIC_` prefiksi muhim — Expo faqat shu prefiksli o'zgaruvchilarni frontend bundl ga kiritadi.

---

### 4.6 Navigatsiya va session guard

**`src/app/_layout.tsx`** — ilovaning "darvozaboni". Ikkita vazifa: fontlarni yuklash va sessiyani tekshirish.

```typescript
export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, ... });

  useEffect(() => {
    // expo-sqlite dan saqlangan sessiyani o'qish
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setSessionLoaded(true);
    });

    // Login/logout hodisalarini real vaqtda kuzatish
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => setSession(s)
    );
    return () => subscription.unsubscribe();
  }, []);

  // Fontlar va sessiya tayyor bo'lgach splash screen yashiriladi
  useEffect(() => {
    if ((fontsLoaded || fontError) && sessionLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError, sessionLoaded]);

  // Sessiyaga qarab yo'naltirish
  useEffect(() => {
    if (!sessionLoaded || (!fontsLoaded && !fontError)) return;
    router.replace(session ? '/(tabs)' : '/auth');
  }, [session, sessionLoaded, fontsLoaded, fontError]);

  if ((!fontsLoaded && !fontError) || !sessionLoaded) return null;
  // ...
}
```

**Bu pattern ning afzalligi:** `onAuthStateChange` listener mavjud bo'lgani uchun har qanday ekrandan `supabase.auth.signOut()` chaqirilsa, `_layout.tsx` bu hodisani ushlaydi va avtomatik `/auth` ga yo'naltiradi. Alohida logout navigatsiyasi yozish shart emas.

---

### 4.7 Autentifikatsiya ekrani

**`src/app/auth.tsx`** — login va ro'yxatdan o'tish bitta ekranda, toggle orqali almashiladi.

```typescript
// Inputlarni reusable helper funksiya orqali render qilish
const field = (id, label, icon, props) => (
  <View style={[s.fieldBox, focused === id && s.fieldBoxFocused]}>
    <Ionicons color={focused === id ? '#0056D2' : '#9CA3AF'} />
    <TextInput
      onFocus={() => setFocused(id)}
      onBlur={() => setFocused(null)}
      {...props}
    />
  </View>
);
```

Focus holati — input tanlanganda ko'k chegara va glow effekti:

```typescript
fieldBoxFocused: {
  borderColor: '#0056D2',
  shadowColor: '#0056D2',
  shadowOpacity: 0.12,
  shadowRadius: 6,
  elevation: 2,
}
```

Muvaffaqiyatli login/register dan so'ng `router.push` kerak emas — `_layout.tsx` dagi `onAuthStateChange` avtomatik yo'naltiradi.

---

### 4.8 Xizmatlar ekrani

**`src/app/(tabs)/index.tsx`** — `FlatList` va real vaqtda qidiruv.

**Nima uchun `FlatList`, `ScrollView` emas?**

`FlatList` virtualizatsiya qiladi — faqat ekranda ko'rinadigan elementlarni render qiladi. `ScrollView` esa barcha elementlarni bir vaqtda render qiladi. Katta ro'yxatlarda `FlatList` ancha tezroq.

```typescript
const data = SERVICES.filter(s =>
  s.title.toLowerCase().includes(q.toLowerCase())
);
// filter() yangi massiv qaytaradi — asl SERVICES o'zgarmaydi
```

Ekranlar orasida ma'lumot uzatish `router.push` params orqali:

```typescript
router.push({
  pathname: '/booking',
  params: {
    serviceId: item.id,
    serviceTitle: item.title,
    duration: String(item.duration), // params faqat string qabul qiladi
  },
});
```

---

### 4.9 Buyurtma shakli

**`src/app/booking.tsx`** — 3 bosqichli progress tracker, filial va vaqt tanlash, Supabase ga yozish.

Parametrlarni oldingi ekrandan qabul qilish:

```typescript
const { serviceTitle, duration } =
  useLocalSearchParams<{ serviceId: string; serviceTitle: string; duration: string }>();
```

Supabase ga ma'lumot yozish:

```typescript
const handleConfirm = async () => {
  const { data: { user } } = await supabase.auth.getUser();

  const queueNumber = 'A-' + Math.floor(100 + Math.random() * 900);
  // A-100 dan A-999 gacha random navbat raqami

  const { error } = await supabase.from('bookings').insert({
    user_id: user.id,
    service_title: serviceTitle,
    branch: selectedBranch,
    time_slot: selectedSlot,
    queue_number: queueNumber,
  });

  if (!error) router.push({ pathname: '/ticket', params: { queueNumber, ... } });
};
```

Tugma holati — hammasi to'ldirilganda faol:

```typescript
const isValid = customerName.trim().length > 0
  && selectedBranch !== null
  && selectedSlot !== null;

<TouchableOpacity disabled={!isValid || loading} style={[
  s.confirmBtn,
  (!isValid || loading) && s.confirmBtnOff
]}>
```

---

### 4.10 QR chipta ekrani

**`src/app/ticket.tsx`** — boarding-pass uslubidagi dizayn.

QR kod barcha buyurtma ma'lumotlarini JSON sifatida kodlaydi:

```typescript
const qrValue = JSON.stringify({
  queueNumber, customerName, serviceTitle, branch, timeSlot
});

<QRCode value={qrValue} size={148} color="#0056D2" backgroundColor="#fff" />
```

**Boarding-pass notch effekti** — CSS yo'q, faqat `borderRadius` va `position: absolute`:

```typescript
// Ko'k hero va oq tafsilot qismi orasida yarim doira kesib chiqarilgan ko'rinish
notchL: {
  position: 'absolute', bottom: -18, left: -18,
  width: 36, height: 36, borderRadius: 18,
  backgroundColor: '#F4F7FC', // Fon rangi bilan bir xil → kesib chiqarilgan effekt
},
```

---

### 4.11 Profil va tarix ekrani

**`src/app/(tabs)/profile.tsx`** — Supabase dan foydalanuvchi buyurtmalarini yuklash.

```typescript
useEffect(() => {
  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setEmail(user?.email ?? '');

    const { data } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false }); // Yangilardan eskisiga

    setBookings((data as Booking[]) ?? []);
  };
  load();
}, []);
```

`.select('*')` da `.eq('user_id', id)` filtri yo'q, lekin faqat joriy foydalanuvchi ma'lumotlari keladi — RLS server tomonida avtomatik filtr qo'shadi.

Bu oygi statistika:

```typescript
const thisMonth = bookings.filter(b => {
  const d = new Date(b.created_at), now = new Date();
  return d.getMonth() === now.getMonth()
      && d.getFullYear() === now.getFullYear();
}).length;
```

Chiqish — bitta qator, `_layout.tsx` qolganini qiladi:

```typescript
<TouchableOpacity onPress={() => supabase.auth.signOut()}>
  <Text>Chiqish</Text>
</TouchableOpacity>
// signOut() → onAuthStateChange → router.replace('/auth')
```

---

### 4.12 App icon va splash screen

Barcha ikonalar `scripts/generate-assets.mjs` skripti orqali SVG dan PNG ga konvertatsiya qilindi (`@resvg/resvg-js` paketi yordamida):

```bash
node scripts/generate-assets.mjs
```

Natijalar:

| Fayl | O'lcham | Maqsad |
|---|---|---|
| `icon.png` | 1024×1024 | Uy ekranidagi ilova ikonasi |
| `splash-icon.png` | 200×200 | Splash ekranning markaziy logosi |
| `android-icon-foreground.png` | 1024×1024 | Adaptive icon — bank binosi (oq) |
| `android-icon-background.png` | 1024×1024 | Adaptive icon — ko'k gradient fon |
| `android-icon-monochrome.png` | 1024×1024 | Android 13+ bildirishnoma ikonasi |
| `favicon.png` | 48×48 | Brauzer tab ikonasi |

**Dizayn:** Royal Blue (`#0056D2`) gradient fon, ustida klassik bank binosi (ustunlar, peshtoq, poydevor) oq rangda. Ilova UI si bilan bir xil rang sxemasi.

`app.json` da splash sozlamalari:

```json
{
  "expo": {
    "name": "Bank Xizmatlari",
    "plugins": [
      ["expo-splash-screen", {
        "backgroundColor": "#0056D2",
        "image": "./assets/images/splash-icon.png",
        "imageWidth": 160
      }]
    ]
  }
}
```

`backgroundColor: "#0056D2"` — splash screen to'liq ko'k bo'ladi, ilova UI si bilan muammosiz o'tish ta'minlanadi.

---

## 5. Arxitektura va ma'lumotlar oqimi

```
┌─────────────────────────────────────────────────────┐
│              Expo Router (Stack Navigator)          │
│                                                     │
│  _layout.tsx ── Font loader + Session Guard         │
│       │                                             │
│   ┌───┴───┐                                         │
│   ▼       ▼                                         │
│ /auth   /(tabs)                                     │
│           │                                         │
│      ┌────┴────┐                                    │
│      ▼         ▼                                    │
│  index.tsx  profile.tsx                             │
│  Xizmatlar  Profil + Tarix                          │
│      │                                              │
│      ▼                                              │
│  booking.tsx ──► supabase.insert()                  │
│      │                                              │
│      ▼                                              │
│  ticket.tsx ── QRCode(JSON)                         │
└─────────────────────────────────────────────────────┘
```

**Ma'lumotlar oqimi:**

```
index.tsx
  router.push('/booking', { serviceId, serviceTitle, duration })
        │
        ▼
booking.tsx
  supabase.from('bookings').insert({ user_id, service_title, branch, ... })
  router.push('/ticket', { queueNumber, customerName, ... })
        │
        ▼
ticket.tsx
  QRCode(JSON.stringify(bookingData))
  router.replace('/(tabs)')
        │
        ▼
profile.tsx
  supabase.from('bookings').select('*').order('created_at', desc)
  → faqat joriy foydalanuvchi ma'lumotlari (RLS)
```

---

## 6. Ma'lumotlar bazasi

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

**Foydalanuvchilar jadvali:** Supabase Auth avtomatik boshqaradi — `auth.users` jadvalida saqlangan, to'g'ridan-to'g'ri murojaat shart emas.

---

## 7. Ekranlar va funksiyalar

### Autentifikatsiya (`auth.tsx`)
- Email + parol bilan kirish va ro'yxatdan o'tish
- Segmented toggle — rejimlar o'rtasida almashish
- Focus holati — faol inputda ko'k chegara va glow
- Ko'rsatish/yashirish tugmasi — parol maydoni
- Supabase kalitlari yo'q bo'lsa sariq ogohlantirish banneri
- Xato xabarlari inline, qizil banner

### Xizmatlar (`(tabs)/index.tsx`)
- Ko'k gradient header, dekorativ aylana elementlar
- Real vaqtda qidiruv filtri
- Har bir karta: rang-barang kvadrat ikonka, nomi, tavsifi, davomiyligi
- Chevron o'qi — tappable ko'rsatkichi

### Buyurtma shakli (`booking.tsx`)
- Xizmat pill — sarlavha va vaqt badge
- 3 bosqichli progress tracker (yashil check ✓ bo'lganda)
- Focus holati bilan matn kiritish maydoni
- Filial tanlash — to'ldirilgan ikonka + ko'k chegara
- Vaqt chip grid — 8 ta variant
- Confirm tugmasi — faqat hammasi to'ldirilganda faol (ko'k), aks holda kulrang

### Raqamli chipta (`ticket.tsx`)
- Ko'k hero qism — yirik navbat raqami, "Tasdiqlandi" badge
- Boarding-pass notch effekti — yarim doira kesiq
- Piktogram qatorlar — Mijoz, Xizmat, Filial, Vaqt
- QR kod — 148px, ko'k rangda
- Ikkita tugma — "Bosh sahifaga" va "Yangi buyurtma"

### Profil (`(tabs)/profile.tsx`)
- Ko'k hero — avatar, foydalanuvchi nomi, email
- Statistika qatori — Jami, Bu oy, Faol holat
- Buyurtmalar tarixi — real vaqtda Supabase dan
- Har bir karta — rangli chap chiziq, navbat badge, meta qatorlar
- Chiqish tugmasi — qizil chegara

---

## 8. Loyihani lokal ishga tushirish

### Talablar
- Node.js 18+
- npm
- Android qurilma yoki emulator

> ⚠️ **Expo Go ishlamaydi** — `expo-sqlite` va `react-native-svg` native kod talab qiladi. Development build kerak.

### Qadamlar

```bash
# 1. Klonlash
git clone https://github.com/toxirovicc/bank-xizmatlari.git
cd bank-xizmatlari

# 2. Paketlarni o'rnatish
npm install

# 3. Muhit o'zgaruvchilarini sozlash
cp .env.local.example .env.local
# .env.local ni matn muharririda oching va Supabase kalitlarini kiriting

# 4. Supabase sozlash
# SUPABASE_SETUP.md faylini o'qing

# 5. Metro serverini ishga tushirish
npx expo start --clear
```

### Qurilmada ishga tushirish

```bash
# EAS cloud build — Android Studio shart emas
npx eas-cli build --profile preview --platform android

# Yoki lokal build — Android Studio kerak
npx expo run:android
```

---

## 9. GitHub — versiya boshqaruvi

Loyiha GitHub da saqlanadi: `https://github.com/toxirovicc/bank-xizmatlari`

**Muhim `.gitignore` qoidalari:**

```
node_modules/    # 500MB+ — hech qachon commit qilinmaydi
.env*.local      # Supabase kalitlari — maxfiy, hech qachon GitHub ga yuklanmaydi
.expo/           # Build cache
ios/ android/    # CNG — avtomatik generatsiya qilinadi, qo'lda saqlanmaydi
```

**Asosiy git workflow:**

```bash
git add .
git commit -m "feat: yangi funksiya qo'shildi"
git push
```

**Kalitlar xavfsizligi:** `.env.local` `.gitignore` da ro'yxatda. Supabase Publishable (anon) kaliti frontend da ko'rinadigan bo'lsa ham xavfsiz — Row Level Security hamma narsani himoyalaydi. Secret kaliti hech qachon koda kiritilmagan.

---

## 10. EAS Build — APK yaratish va tarqatish

### Nima uchun EAS?
- Bepul tier — oyiga 30 build
- Android Studio shart emas — bulutda build qilinadi
- Keystore (imzolash sertifikati) avtomatik yaratiladi va EAS serverida saqlanadi
- Tayyor APK — to'g'ridan-to'g'ri o'rnatish mumkin

### `eas.json` konfiguratsiyasi

```json
{
  "cli": { "version": ">= 16.0.0" },
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

`buildType: "apk"` — Play Store dan tashqarida o'rnatish uchun mos format.

### Build jarayoni

```bash
# EAS ga kirish
npx eas-cli login

# Build boshlash
npx eas-cli build --profile preview --platform android
```

**Jarayon ketma-ketligi:**
1. EAS kalitlarni tekshiradi
2. Keystore (Android imzolash sertifikati) bulutda yaratiladi
3. Loyiha fayllari siqiladi va EAS serveriga yuklanadi (717 KB)
4. Bulutda kompilyatsiya — ~8–12 daqiqa
5. Tayyor `.apk` fayl yuklab olish havolasi va QR kodi beriladi

**Aktiv build:**
`https://expo.dev/accounts/toxirovicc/projects/bank-xizmatlari/builds/6bbc1130-f4f1-4cca-8cb6-85c08c8408d7`

### Tarqatish — sinfdoshlar uchun

1. Build havolasini yoki QR kodni ulashing
2. Android qurilmada havolani oching → APK yuklab oling
3. Android: **Sozlamalar → Noma'lum manbalardan o'rnatish → Ruxsat bering**
4. O'rnatilgan faylni oching → O'rnatish

Barcha foydalanuvchilar bir xil Supabase backend ga ulanadi — har kim o'z buyurtmalarini ko'radi (RLS tufayli).

---

## 11. Autentifikatsiya oqimi

```
Ilova ishga tushadi
       │
       ▼
_layout.tsx
├── Inter fontlarini yuklash
└── supabase.auth.getSession() ← expo-sqlite dan saqlangan sessiya

       │
   ┌───┴──────────┐
   │              │
Sessiya yo'q   Sessiya bor
   │              │
   ▼              ▼
/auth          /(tabs)
   │
   ├── Kirish: signInWithPassword()
   └── Ro'yxat: signUp()
          │
          ▼
   onAuthStateChange → /(tabs)
          │
     [Foydalanuvchi chiqmoqchi]
          │
   supabase.auth.signOut()
          │
   onAuthStateChange → /auth
```

Sessiya `expo-sqlite` orqali qurilmada doimiy saqlanadi — ilova yopilganda ham foydalanuvchi kirish holatida qoladi. Keyingi ochilishda `getSession()` saqlangan sessiyani o'qiydi va to'g'ridan-to'g'ri `/(tabs)` ga o'tadi.

---

## 12. Muhim texnik qarorlar

| Qaror | Tanlov | Sabab |
|---|---|---|
| **Framework** | Expo SDK 58 | CNG, managed workflow, EAS integratsiyasi |
| **Navigation** | Expo Router v3 | File-based, typed routes, deep linking bepul |
| **Backend** | Supabase | Bepul PostgreSQL, Auth, RLS — Firebase dan farqli SQL asosida |
| **Styling** | NativeWind v4 + StyleSheet | NativeWind layout uchun; StyleSheet shadow/platform-specific uchun |
| **Shrift** | Inter (Google Fonts) | Zamonaviy, o'qilishi oson, banking uchun professional ko'rinish |
| **Session** | expo-sqlite localStorage | Supabase tavsiya etgan yo'l — persistent, xavfsiz |
| **Auth** | Email + parol | Oddiy, ishonchli — SMS OTP narxi yo'q |
| **Ma'lumotlar** | Statik + Supabase | Xizmatlar o'zgarmaydi → statik fayl; buyurtmalar → real DB |
| **QR format** | JSON.stringify | Tuzilgan ma'lumot — har qanday skaner o'qiy oladi |
| **Navbat raqami** | Random A-100..999 | Demo uchun yetarli; real tizimda DB `sequence` ishlatiladi |
| **Xavfsizlik** | RLS server tomonida | Frontend da filtr yozmasdan DB darajasida himoya |
| **Build** | EAS cloud APK | Android Studio shart emas, bepul, QR orqali tarqatish |
| **Icons** | @resvg/resvg-js skript | SVG → PNG konvertatsiya — Figma yoki Photoshop shart emas |
| **Versiya** | Git + GitHub | Kod tarixi, sinfdoshlar klonlay oladi |
