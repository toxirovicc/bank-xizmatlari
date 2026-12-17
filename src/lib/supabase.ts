/*
 * SUPABASE SETUP — run this SQL in your Supabase SQL Editor:
 *
 * create table public.bookings (
 *   id uuid primary key default gen_random_uuid(),
 *   user_id uuid references auth.users not null,
 *   service_title text not null,
 *   branch text not null,
 *   time_slot text not null,
 *   queue_number text not null,
 *   created_at timestamptz default now()
 * );
 * alter table public.bookings enable row level security;
 * create policy "Users can insert own bookings"
 *   on public.bookings for insert with check (auth.uid() = user_id);
 * create policy "Users can read own bookings"
 *   on public.bookings for select using (auth.uid() = user_id);
 * grant select, insert on public.bookings to authenticated;
 *
 * Also disable email confirmation:
 *   Authentication → Providers → Email → uncheck "Confirm email"
 *
 * See SUPABASE_SETUP.md for full instructions.
 */

import 'expo-sqlite/localStorage/install';

import { AppState } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const supabaseReady =
  supabaseUrl.startsWith('https://') &&
  supabaseKey.length > 20 &&
  supabaseKey !== 'your-anon-key-here';

// Use placeholder values so createClient doesn't throw on missing keys.
// All network calls will fail gracefully when keys are missing —
// screens check `supabaseReady` and show a setup banner instead.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-anon-key-replace-me-00000000',
  {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// Pause token refresh when app is in background to save battery / network
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
