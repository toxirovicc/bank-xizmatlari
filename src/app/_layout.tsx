import '@/global.css';

import { useEffect, useState, useRef } from 'react';
import { TouchableOpacity } from 'react-native';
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
  const redirected = useRef(false); // prevent double-redirect on mount

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    ...Ionicons.font,
  });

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

  useEffect(() => {
    if ((fontsLoaded || fontError) && sessionLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, sessionLoaded]);

  useEffect(() => {
    if (!sessionLoaded || (!fontsLoaded && !fontError)) return;
    if (redirected.current) return; // only redirect once on initial load
    redirected.current = true;
    if (session) {
      router.replace('/(tabs)');
    } else {
      router.replace('/auth');
    }
  }, [session, sessionLoaded, fontsLoaded, fontError]);

  // Also handle subsequent sign-in / sign-out without blocking initial load
  useEffect(() => {
    if (!redirected.current) return;
    if (session) {
      router.replace('/(tabs)');
    } else {
      router.replace('/auth');
    }
  }, [session]);

  if ((!fontsLoaded && !fontError) || !sessionLoaded) return null;

  const RoundBackButton = () => (
    <TouchableOpacity
      onPress={() => router.back()}
      style={{
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.22)',
        alignItems: 'center', justifyContent: 'center',
        marginLeft: 8,
      }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons name="chevron-back" size={20} color="#fff" />
    </TouchableOpacity>
  );

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0056D2' },
        headerTintColor: '#FFFFFF',
        headerTitleAlign: 'center',
        headerTitleStyle: { fontFamily: 'Inter_700Bold', fontSize: 17 },
        headerLeft: () => <RoundBackButton />,
      }}
    >
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="booking" options={{ title: 'Uchrashuv Belgilash' }} />
      <Stack.Screen name="ticket" options={{ title: 'Sizning Chiptangiz' }} />
      <Stack.Screen name="edit-booking" options={{ title: 'Buyurtmani Tahrirlash' }} />
    </Stack>
  );
}
