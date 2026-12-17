import '@/global.css';

import { useEffect, useState } from 'react';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Session } from '@supabase/supabase-js';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';

import { supabase } from '@/lib/supabase';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  // Load Inter + preload Ionicons to avoid invisible-icon flash on first render
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    ...Ionicons.font,
  });

  // Check Supabase session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setSessionLoaded(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Hide splash once both fonts and session check are ready
  useEffect(() => {
    if ((fontsLoaded || fontError) && sessionLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, sessionLoaded]);

  // Navigate based on session
  useEffect(() => {
    if (!sessionLoaded || (!fontsLoaded && !fontError)) return;
    if (session) {
      router.replace('/(tabs)');
    } else {
      router.replace('/auth');
    }
  }, [session, sessionLoaded, fontsLoaded, fontError]);

  // Render nothing until everything is ready
  if ((!fontsLoaded && !fontError) || !sessionLoaded) return null;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0056D2' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontFamily: 'Inter_700Bold',
          fontSize: 17,
        },
      }}
    >
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="booking" options={{ title: 'Uchrashuv Belgilash' }} />
      <Stack.Screen name="ticket" options={{ title: 'Sizning Chiptangiz' }} />
    </Stack>
  );
}
