# Bank Xizmatlari — Loyiha Qo'llanmasi

Navbat olish va bank xizmatlarini bron qilish uchun mobil ilova.

---

## Mundarija

1. [Loyiha haqida](#loyiha-haqida)
2. [Texnologiyalar](#texnologiyalar)
3. [Loyihani qanday qurilganini tushuntirish](#loyihani-qanday-qurilganini-tushuntirish)
   - [1-qadam: Loyihani sozlash](#1-qadam-loyihani-sozlash)
   - [2-qadam: NativeWind qo'shish](#2-qadam-nativewind-qoshish)
   - [3-qadam: TypeScript tiplari](#3-qadam-typescript-tiplari)
   - [4-qadam: Supabase ulash](#4-qadam-supabase-ulash)
   - [5-qadam: Navigatsiya va session guard](#5-qadam-navigatsiya-va-session-guard)
   - [6-qadam: Autentifikatsiya ekrani](#6-qadam-autentifikatsiya-ekrani)
   - [7-qadam: Xizmatlar ekrani](#7-qadam-xizmatlar-ekrani)
   - [8-qadam: Buyurtma shakli va ma'lumot saqlash](#8-qadam-buyurtma-shakli-va-malumot-saqlash)
   - [9-qadam: QR chipta ekrani](#9-qadam-qr-chipta-ekrani)
   - [10-qadam: Profil va tarix ekrani](#10-qadam-profil-va-tarix-ekrani)
4. [Arxitektura](#arxitektura)
5. [Ma'lumotlar bazasi](#malumotlar-bazasi)
6. [Ekranlar va funksiyalar](#ekranlar-va-funksiyalar)
7. [Loyihani ishga tushirish](#loyihani-ishga-tushirish)
8. [Papkalar tuzilmasi](#papkalar-tuzilmasi)
9. [Autentifikatsiya oqimi](#autentifikatsiya-oqimi)
10. [Muhim qarorlar](#muhim-qarorlar)

---

## Loyiha haqida

**Bank Xizmatlari** — foydalanuvchilar bank filiallarida navbat olish va xizmatlarni oldindan bron qilish imkonini beruvchi mobil ilova. Foydalanuvchi ro'yxatdan o'tib, xizmat tanlaydi, filial va vaqtni belgilaydi, natijada QR kodli raqamli chipta oladi. Barcha buyurtmalar profilida ko'rinadi.

**Talaba loyihasi maqsadi:** real autentifikatsiya, real ma'lumotlar bazasi, zamonaviy mobil UI va to'liq CRUD oqimi bilan amaliy dasturlash ko'nikmalarini namoyish etish.

---

## Texnologiyalar

| Texnologiya | Versiya | Maqsad |
|---|---|---|
| **Expo** | SDK 58 | React Native framework |
| **Expo Router** | v3 | File-based navigation |
| **React Native** | 0.88 | Mobil UI |
| **TypeScript** | 6.0 | Type safety |
| **Supabase** | latest | Auth + PostgreSQL database |
| **NativeWind** | v4 | Tailwind CSS → React Native |
| **react-native-qrcode-svg** | latest | QR kod generatsiyasi |
| **react-native-svg** | latest | SVG support |
| **@expo/vector-icons** | latest | Ionicons ikonalar |

---

## Loyihani qanday qurilganini tushuntirish

Bu bo'lim loyihaning har bir qismini **nima uchun** va **qanday** qurilganini ko'rsatadi. O'qituvchi "buni qanday yozdingiz?" deb so'raganda shu joydan javob topish mumkin.

---

### 1-qadam: Loyihani sozlash

Expo SDK 58 bilan yangi loyiha yaratildi. Expo Router ishlatilgani uchun `main` maydoni `package.json` da shunday ko'rinadi:

```json
{
  "main": "expo-router/entry"
}
```

Bu shuni anglatadiki, ilova `src/app/` papkasidagi fayllarni avtomatik ravishda marshrutlar (routes) sifatida taniydi — har bir fayl bitta ekran bo'ladi. Qo'lda `NavigationContainer` yoki `Stack.Navigator` yozish shart emas.

Kerakli paketlar bitta buyruq bilan o'rnatildi:

```bash
npx expo install react-native-svg react-native-qrcode-svg @supabase/supabase-js expo-sqlite nativewind tailwindcss @expo/vector-icons
```

`npx expo install` oddiy `npm install` dan farqli — u paketning Expo SDK versiyasiga mos keladigan variantini avtomatik tanlaydi, versiyalar orasidagi konfliktlarni oldini oladi.

---

### 2-qadam: NativeWind qo'shish

NativeWind React Native da Tailwind CSS class nomlarini ishlatish imkonini beradi. Uni sozlash uchun uchta fayl yaratildi:

**`tailwind.config.js`** — qaysi fayllarni skanerlashni va brend ranglarni belgilaydi:

```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: '#0056D2',   // Royal Blue
        surface: '#F4F7FC', // Fon rangi
      },
    },
  },
};
```

**`babel.config.js`** — NativeWind ning Babel preset ini qo'shadi. Bu `className` prop ni React Native `style` ga kompilyatsiya vaqtida aylantiradi:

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

**`metro.config.js`** — Metro bundler ga CSS faylni qanday qayta ishlashni aytadi:

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const config = getDefaultConfig(__dirname);
module.exports = withNativeWind(config, { input: './src/global.css' });
```

**Nima uchun NativeWind + StyleSheet birga ishlatildi?**

NativeWind `className` bilan layout, masofa, rang, tipografiya uchun qulay. Lekin React Native da `shadowOffset`, `elevation`, `borderStyle: 'dashed'` kabi xususiyatlar faqat `StyleSheet` orqali ishlaydi. Shuning uchun ikkalasini birlashtirdik.

---

### 3-qadam: TypeScript tiplari

`src/types/index.ts` da ikkita asosiy interface yaratildi:

```typescript
export interface Service {
  id: string;
  title: string;
  description: string;
  duration: number; // daqiqalarda
  icon: string;     // Ionicons nom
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

**Nima uchun bu muhim?**

TypeScript `strict: true` rejimida yozilgan. Bu kompilyator xatolarni dastur ishga tushirishdan oldin tutadi — masalan, `booking.user_id` ni unutsangiz yoki noto'g'ri turdagi qiymat bersangiz. Bu dasturning ishonchliligini oshiradi.

Statik ma'lumotlar `src/data/mockData.ts` da saqlandi:

```typescript
export const SERVICES: Service[] = [
  {
    id: 'service-1',
    title: 'Karta Rasmiylashtirish',
    description: 'Yangi bank kartasini rasmiylashtirish',
    duration: 10,
    icon: 'card-outline',
  },
  // ... 4 ta yana
];

export const BRANCHES: string[] = [
  "Yunusobod filiali — Amir Temur shoh ko'chasi 108",
  // ...
];

export const TIME_SLOTS: string[] = [
  "09:30", "10:20", "11:10", "12:00",
  "13:00", "13:50", "14:40", "15:30",
];
```

Xizmatlar o'zgarmaydi, shuning uchun ularni ma'lumotlar bazasiga qo'yish shart emas — statik fayl yetarli. Bu serverga keraksiz so'rov yubormaslik uchun to'g'ri qaror.

---

### 4-qadam: Supabase ulash

**Nima uchun Supabase?**

Supabase bepul tier taklif etadi: 500 MB PostgreSQL, 50,000 ta oylik faol foydalanuvchi, real-time, va built-in autentifikatsiya. Firebase ga o'xshash, lekin ochiq manbali va SQL asosida.

**Supabase da ma'lumotlar bazasi sozlash:**

Supabase dashboard da SQL Editor orqali jadval yaratildi:

```sql
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  service_title text not null,
  branch text not null,
  time_slot text not null,
  queue_number text not null,
  created_at timestamptz default now()
);
```

`uuid` asosiy kalit sifatida ishlatildi — bu avtomatik noyob identifikator beradi, qo'lda `id` kiritish shart emas.

**Row Level Security (RLS):**

Foydalanuvchilar faqat o'z ma'lumotlarini ko'rishi uchun RLS yoqildi:

```sql
alter table public.bookings enable row level security;

create policy "Users can read own bookings"
  on public.bookings for select
  using (auth.uid() = user_id);

create policy "Users can insert own bookings"
  on public.bookings for insert
  with check (auth.uid() = user_id);
```

`auth.uid()` — Supabase ning joriy kirgan foydalanuvchi ID sini qaytaruvchi funksiyasi. Bu frontend kodda hech qanday qo'shimcha filtrsiz xavfsizlikni ta'minlaydi.

**`src/lib/supabase.ts` — client fayli:**

```typescript
import 'expo-sqlite/localStorage/install'; // Session saqlash uchun

import { AppState } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

// Kalitlar to'g'ri kiritilganini tekshirish
export const supabaseReady =
  supabaseUrl.startsWith('https://') && supabaseKey.length > 20;

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key',
  {
    auth: {
      storage: localStorage,      // expo-sqlite orqali qurilmada saqlash
      autoRefreshToken: true,     // Token muddati o'tganda yangilash
      persistSession: true,       // Ilova yopilganda ham sessiyani saqlash
      detectSessionInUrl: false,  // Mobil ilovada URL yo'q
    },
  }
);

// Ilova fonda bo'lganda token yangilashni to'xtatish (batareya tejash)
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
```

`EXPO_PUBLIC_` prefiksi muhim — Expo faqat shu prefiksli o'zgaruvchilarni frontend kodga uzatadi. Bu xavfsizlik chorasi: backend sirlarini frontend da ko'rsatmaslik.

**Muhit o'zgaruvchilari (`.env.local`):**

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJ...
```

`.gitignore` ga qo'shilgan — bu faylni GitHub ga yuklash xavfli, chunki uning ichida maxfiy kalitlar bo'ladi.

---

### 5-qadam: Navigatsiya va session guard

**`src/app/_layout.tsx`** — bu butun ilovaning asosiy "darvozaboni":

```typescript
export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // 1. Ilova ishga tushganda qurilmadagi sessiyani tekshir
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoaded(true);
      SplashScreen.hideAsync(); // Splash ekranini yashir
    });

    // 2. Login/logout bo'lganda avtomatik kuzat
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => setSession(s)
    );

    return () => subscription.unsubscribe(); // Cleanup
  }, []);

  // 3. Sessiyaga qarab yo'naltir
  useEffect(() => {
    if (!loaded) return;
    if (session) {
      router.replace('/(tabs)'); // Kirgan → asosiy ekran
    } else {
      router.replace('/auth');   // Kirmagan → login
    }
  }, [session, loaded]);

  if (!loaded) return null; // Tekshirilguncha hech narsa ko'rsatma
  // ...
}
```

**Bu pattern qanday ishlaydi:**

1. Ilova ochilganda `getSession()` `expo-sqlite` dan saqlangan sessiyani o'qiydi
2. Sessiya topilsa — foydalanuvchi qayta login qilmaydi, to'g'ri asosiy ekranga o'tadi
3. `onAuthStateChange` esa login/logout hodisalarini real vaqtda kuzatadi
4. Logout bo'lganda bu listener avtomatik `/auth` ga yo'naltiradi — har bir ekranda alohida logout logikasi yozish shart emas

---

### 6-qadam: Autentifikatsiya ekrani

**`src/app/auth.tsx`** — login va ro'yxatdan o'tish bitta ekranda:

```typescript
const handleSubmit = async () => {
  if (mode === 'login') {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) setErrorMsg(error.message);
  } else {
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) setErrorMsg(error.message);
  }
  // Muvaffaqiyatli bo'lsa: _layout.tsx dagi onAuthStateChange
  // avtomatik /(tabs) ga yo'naltiradi — bu yerda router.push kerak emas
};
```

**Dizayn yechimi:** Ko'k gradient hero banner, uning ostida yumaloq burchakli oq karta. Segmented toggle (pill-shaped) login/register o'rtasida almashish uchun. Har bir input oldida mos Ionicons ikonasi.

**Muhim detal:** Supabase `signUp` va `signIn` xato xabarlarini inglizcha qaytaradi. Agar email allaqachon mavjud bo'lsa: `"User already registered"`, noto'g'ri parol: `"Invalid login credentials"`. Bular to'g'ridan-to'g'ri ko'rsatiladi.

---

### 7-qadam: Xizmatlar ekrani

**`src/app/(tabs)/index.tsx`** — `FlatList` va real vaqtda qidiruv:

```typescript
const [searchQuery, setSearchQuery] = useState('');

// Qidiruv: yangi massiv yaratmasdan filter ishlatildi
const filteredServices = SERVICES.filter((s) =>
  s.title.toLowerCase().includes(searchQuery.toLowerCase())
);
```

**Nima uchun `FlatList`, `ScrollView` emas?**

`FlatList` faqat ekranda ko'rinadigan elementlarni render qiladi (virtualizatsiya). `ScrollView` esa barcha elementlarni bir vaqtda render qiladi. 100 ta xizmat bo'lsa `ScrollView` sekin bo'ladi. Yaxshi amaliyot sifatida ro'yxatlar uchun har doim `FlatList` ishlatiladi.

**Ekranga o'tish:**

```typescript
router.push({
  pathname: '/booking',
  params: {
    serviceId: item.id,
    serviceTitle: item.title,
    duration: String(item.duration),
  },
});
```

Expo Router da ekranlar orasida ma'lumot uzatish uchun `params` ishlatiladi — bu URL query string ga o'xshaydi. `duration` ni `String()` ga o'rash kerak, chunki params faqat string qabul qiladi.

---

### 8-qadam: Buyurtma shakli va ma'lumot saqlash

**`src/app/booking.tsx`** — parametrlarni qabul qilish:

```typescript
const { serviceTitle, duration } =
  useLocalSearchParams<{
    serviceId: string;
    serviceTitle: string;
    duration: string;
  }>();
```

`useLocalSearchParams` — Expo Router ning hook i, oldingi ekrandan kelgan parametrlarni o'qiydi.

**Supabase ga ma'lumot saqlash:**

```typescript
const handleConfirm = async () => {
  // 1. Joriy foydalanuvchini olish
  const { data: { user } } = await supabase.auth.getUser();

  // 2. Navbat raqami generatsiyasi
  const queueNumber = 'A-' + Math.floor(100 + Math.random() * 900);
  // Natija: A-100 dan A-999 gacha random raqam

  // 3. Ma'lumotlar bazasiga yozish
  const { error } = await supabase.from('bookings').insert({
    user_id: user.id,       // Kim buyurtma qildi
    service_title: serviceTitle,
    branch: selectedBranch,
    time_slot: selectedSlot,
    queue_number: queueNumber,
  });

  if (error) {
    setErrorMsg(error.message); // Xatoni ekranda ko'rsat
    return;
  }

  // 4. Chipta ekraniga o'tish
  router.push({
    pathname: '/ticket',
    params: { queueNumber, customerName, serviceTitle, ... },
  });
};
```

**Tugma holati boshqaruvi:**

```typescript
const isValid =
  customerName.trim().length > 0 &&
  selectedBranch !== null &&
  selectedSlot !== null;

// Tugma faqat hammasi to'ldirilganda faol
<TouchableOpacity
  disabled={!isValid || loading}
  style={[styles.button, (!isValid || loading) && styles.buttonDisabled]}
>
```

---

### 9-qadam: QR chipta ekrani

**`src/app/ticket.tsx`** — QR kod barcha buyurtma ma'lumotlarini JSON formatida kodlaydi:

```typescript
const qrValue = JSON.stringify({
  queueNumber,
  customerName,
  serviceTitle,
  branch,
  timeSlot,
});

// Komponentda ishlatish:
<QRCode
  value={qrValue}
  size={150}
  color="#0056D2"
  backgroundColor="#FFFFFF"
/>
```

**Nima uchun JSON?** QR kod ichiga istalgan matn kiritish mumkin. JSON formatida saqlash kassir yoki boshqa dastur QR ni skanerlaganida barcha ma'lumotlarni tuzilgan holda o'qiy oladi.

**Boarding-pass effekti:**

Chiptaning yuqori (ko'k) va pastki (oq) qismlari orasidagi notch (yarim doira) effekti CSS emas, balki `position: absolute` va `borderRadius` bilan yaratilgan:

```typescript
// Chap va o'ng tomondan doira kesib chiqariladi
notchLeft: {
  position: 'absolute',
  bottom: -18, left: -18,
  width: 36, height: 36, borderRadius: 18,
  backgroundColor: '#F4F7FC', // Fon rangi bilan bir xil → kesib chiqarilgan ko'rinish
},
```

---

### 10-qadam: Profil va tarix ekrani

**`src/app/(tabs)/profile.tsx`** — Supabase dan foydalanuvchi buyurtmalarini yuklash:

```typescript
useEffect(() => {
  const load = async () => {
    // Foydalanuvchi email ini olish
    const { data: { user } } = await supabase.auth.getUser();
    setEmail(user?.email ?? '');

    // Buyurtmalar tarixini yuklash (yangilardan eskisiga)
    const { data } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    setBookings((data as Booking[]) ?? []);
    setLoading(false);
  };
  load();
}, []); // [] — faqat bir marta, ekran ochilganda
```

**RLS bu yerda qanday ishlaydi?**

`.select('*')` da hech qanday `.eq('user_id', user.id)` filtri yo'q — lekin faqat joriy foydalanuvchining buyurtmalari keladi. Sababi: Supabase serveri so'rovni bajarishdan oldin `auth.uid() = user_id` shartini avtomatik qo'shadi. Xavfsizlik database darajasida ta'minlangan.

**Bu oygi statistika:**

```typescript
const thisMonthCount = bookings.filter(b => {
  const d = new Date(b.created_at);
  const now = new Date();
  return d.getMonth() === now.getMonth() &&
         d.getFullYear() === now.getFullYear();
}).length;
```

**Chiqish:**

```typescript
<TouchableOpacity onPress={() => supabase.auth.signOut()}>
  <Text>Chiqish</Text>
</TouchableOpacity>
```

`signOut()` Supabase sessiyasini o'chiradi → `_layout.tsx` dagi `onAuthStateChange` bu hodisani ushlab oladi → avtomatik `/auth` ga yo'naltiradi. Alohida `router.push('/auth')` yozish shart emas.

---

## Arxitektura

```
┌─────────────────────────────────────────┐
│           Expo Router (Stack)           │
│  ┌──────────────────────────────────┐   │
│  │  _layout.tsx — Session Guard     │   │
│  │  Supabase auth.getSession()      │   │
│  │  onAuthStateChange listener      │   │
│  └──────────────┬───────────────────┘   │
│                 │                        │
│       ┌─────────┴──────────┐            │
│       ▼                    ▼            │
│   auth.tsx           (tabs)/_layout     │
│   Login/Register     Bottom Tabs        │
│                       │        │        │
│                   index.tsx  profile    │
│                   Services   History    │
│                       │                 │
│                   booking.tsx           │
│                   Form + DB insert      │
│                       │                 │
│                   ticket.tsx            │
│                   QR Ticket             │
└─────────────────────────────────────────┘
```

**Ma'lumotlar oqimi:**
```
Services screen
  → router.push('/booking', { serviceId, serviceTitle, duration })

Booking screen
  → supabase.from('bookings').insert(...)
  → router.push('/ticket', { queueNumber, customerName, ... })

Ticket screen
  → QRCode(JSON.stringify(bookingData))
  → router.replace('/(tabs)')

Profile screen
  → supabase.from('bookings').select('*').order('created_at', desc)
```

---

## Ma'lumotlar bazasi

Supabase PostgreSQL da bitta jadval ishlatiladi:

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

**Row Level Security (RLS):** Har bir foydalanuvchi faqat o'z buyurtmalarini ko'ra va qo'sha oladi.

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

---

## Ekranlar va funksiyalar

### 1. Autentifikatsiya ekrani (`auth.tsx`)
- Email va parol bilan kirish / ro'yxatdan o'tish
- Rejim almashish (segmented toggle)
- Parolni ko'rsatish/yashirish tugmasi
- Supabase kalitlari kiritilmagan bo'lsa ogohlantirish banneri
- Xato xabarlari inline ko'rsatiladi

### 2. Xizmatlar ekrani (`(tabs)/index.tsx`)
- 5 ta bank xizmatining kartochkali ro'yxati
- Real vaqtda qidiruv filtri
- Har bir xizmat: rang-barang ikonka, nomi, tavsifi, davomiyligi
- Xizmatga bosib booking ekraniga o'tish

### 3. Buyurtma shakli (`booking.tsx`)
- 3 bosqichli progress ko'rsatkichi (Ism → Filial → Vaqt)
- To'liq ism matn kiritish maydoni
- 3 ta filialdan birini tanlash
- 8 ta vaqt oralig'idan birini tanlash (chip format)
- "Tasdiqlash" tugmasi — faqat hammasi to'ldirilganda faol
- Supabase ga ma'lumot saqlash
- Avtomatik navbat raqami generatsiyasi (A-100 dan A-999 gacha)

### 4. Raqamli chipta (`ticket.tsx`)
- Boarding-pass uslubidagi dizayn
- Yirik oq navbat raqami ko'k fonda
- Yarim doira notch ajratgich effekti
- Mijoz, xizmat, filial, vaqt ma'lumotlari
- QR kod (buyurtma JSON ma'lumotlarini kodlaydi)
- "Bosh sahifaga qaytish" va "Yangi buyurtma" tugmalari

### 5. Profil ekrani (`(tabs)/profile.tsx`)
- Foydalanuvchi avatari (email bosh harfi)
- Statistika: jami buyurtmalar, bu oygi buyurtmalar
- Buyurtmalar tarixi (Supabase dan real vaqtda, RLS bilan himoyalangan)
- Har bir buyurtma: navbat raqami, xizmat, filial, vaqt, sana
- Chiqish tugmasi

---

## Loyihani ishga tushirish

### Talablar
- Node.js 18+
- npm
- Development build (Expo Go ishlamaydi — `expo-sqlite` va `react-native-svg` native kod ishlatadi)

### 1. Paketlarni o'rnatish

```bash
npm install
```

### 2. Supabase sozlash

`SUPABASE_SETUP.md` faylini o'qing:

1. [database.new](https://database.new) da yangi loyiha yarating
2. **Authentication → Sign In / Providers → Email** — "Confirm email" ni o'chiring
3. **SQL Editor** da schema SQL ni ishga tushiring
4. **Project Settings → API Keys** dan URL va anon kalitni nusxalang

### 3. Muhit o'zgaruvchilarini sozlash

```bash
cp .env.local.example .env.local
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJ...
```

### 4. Ilovani ishga tushirish

```bash
npx expo start
```

### 5. Qurilmada tekshirish

```bash
# EAS cloud build (Android Studio shart emas)
npx eas-cli@latest build --profile development --platform android

# Yoki lokal (Android Studio kerak)
npx expo run:android
```

---

## Papkalar tuzilmasi

```
pet-project/
├── src/
│   ├── app/                    # Expo Router sahifalari (har fayl = ekran)
│   │   ├── _layout.tsx         # Root layout, session guard
│   │   ├── auth.tsx            # Login / Register
│   │   ├── booking.tsx         # Buyurtma shakli
│   │   ├── ticket.tsx          # QR chipta
│   │   └── (tabs)/             # (tabs) = guruh, URL da ko'rinmaydi
│   │       ├── _layout.tsx     # Tab navigator
│   │       ├── index.tsx       # Xizmatlar ro'yxati (asosiy tab)
│   │       └── profile.tsx     # Profil + tarix
│   ├── data/
│   │   └── mockData.ts         # Statik ma'lumotlar
│   ├── lib/
│   │   └── supabase.ts         # Supabase client + session
│   └── types/
│       └── index.ts            # TypeScript interfeyslari
├── babel.config.js             # NativeWind Babel sozlamalari
├── metro.config.js             # NativeWind Metro sozlamalari
├── tailwind.config.js          # Tailwind brend ranglar
├── nativewind-env.d.ts         # className TypeScript tiplari
├── .env.local.example          # Muhit o'zgaruvchilari namunasi
├── SUPABASE_SETUP.md           # Supabase sozlash yo'riqnomasi
└── PROJECT_GUIDE.md            # Ushbu fayl
```

---

## Autentifikatsiya oqimi

```
Ilova ishga tushadi
       │
       ▼
_layout.tsx
supabase.auth.getSession()
       │
   ┌───┴───┐
   │       │
Session   Session
  yo'q     bor
   │       │
   ▼       ▼
/auth   /(tabs)
   │
   │  Kirish / Ro'yxatdan o'tish
   │  supabase.auth.signInWithPassword()
   │  supabase.auth.signUp()
   │
   ▼
onAuthStateChange → /(tabs)
                       │
                 supabase.auth.signOut()
                       │
                onAuthStateChange → /auth
```

Sessiya `expo-sqlite` orqali qurilmada saqlanadi — ilova yopilgandan keyin ham foydalanuvchi kirish holatida qoladi.

---

## Muhim qarorlar

| Qaror | Tanlov | Sabab |
|---|---|---|
| Navigation | Expo Router | File-based routing, typed routes, Expo bilan yaxshi integratsiya |
| Backend | Supabase | Bepul tier, PostgreSQL, built-in auth, RLS, dashboard UI |
| Styling | NativeWind + StyleSheet | NativeWind layout uchun qulay; StyleSheet shadow va platform-specific holatlar uchun |
| Session storage | expo-sqlite localStorage | Supabase tavsiya qilgan yo'l, persistent session |
| Auth | Email + password | Oddiy va ishonchli, SMS narxi yo'q |
| Ma'lumotlar | Mock (statik) + Supabase (dynamic) | Xizmatlar o'zgarmaydi → statik; buyurtmalar real → Supabase |
| QR format | JSON.stringify | Barcha ma'lumotlarni bitta skanda olish mumkin |
| Navbat raqami | Random A-100..A-999 | Oddiy demo uchun yetarli; real tizimda DB sequence ishlatiladi |
| RLS filter | Server tomonida | Frontend da `.eq('user_id', id)` yozmasdan xavfsizlik kafolatlangan |
