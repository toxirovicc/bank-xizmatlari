import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase, supabaseReady } from '@/lib/supabase';
import { Fonts } from '@/constants/typography';

type Mode = 'login' | 'register';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!supabaseReady) return;
    setLoading(true);
    setErrorMsg(null);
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
    setLoading(false);
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.flex}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hero ── */}
          <View style={s.hero}>
            <View style={s.heroDecor1} />
            <View style={s.heroDecor2} />
            <View style={s.heroDecor3} />
            <View style={s.heroBadge}>
              <Text style={s.heroBadgeEmoji}>🏦</Text>
            </View>
            <Text style={s.heroTitle}>Bank Xizmatlari</Text>
            <Text style={s.heroSub}>Navbat olish va xizmat bron qilish</Text>
          </View>

          {/* ── Card ── */}
          <View style={s.card}>

            {/* Setup warning */}
            {!supabaseReady && (
              <View style={s.warnBanner}>
                <Ionicons name="warning-outline" size={16} color="#92400E" />
                <Text style={s.warnText}>
                  {'Supabase sozlamalari kiritilmagan.'}
                </Text>
              </View>
            )}

            {/* Toggle */}
            <View style={s.toggle}>
              {(['login', 'register'] as Mode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[s.toggleBtn, mode === m && s.toggleBtnActive]}
                  onPress={() => { setMode(m); setErrorMsg(null); }}
                  activeOpacity={0.8}
                >
                  <Text style={[s.toggleText, mode === m && s.toggleTextActive]}>
                    {m === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Full name — register only */}
            {mode === 'register' && (
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>{"To'liq Ism"}</Text>
                <View style={[s.fieldBox, focused === 'name' && s.fieldBoxFocused]}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={focused === 'name' ? '#0056D2' : '#9CA3AF'}
                    style={s.fieldIcon}
                  />
                  <TextInput
                    style={s.fieldInput}
                    placeholder="Ism va familiya"
                    placeholderTextColor="#B0B7C3"
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => setFocused('name')}
                    onBlur={() => setFocused(null)}
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                </View>
              </View>
            )}

            {/* Email */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Email</Text>
              <View style={[s.fieldBox, focused === 'email' && s.fieldBoxFocused]}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={focused === 'email' ? '#0056D2' : '#9CA3AF'}
                  style={s.fieldIcon}
                />
                <TextInput
                  style={s.fieldInput}
                  placeholder="email@misol.com"
                  placeholderTextColor="#B0B7C3"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Parol</Text>
              <View style={[s.fieldBox, focused === 'password' && s.fieldBoxFocused]}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={focused === 'password' ? '#0056D2' : '#9CA3AF'}
                  style={s.fieldIcon}
                />
                <TextInput
                  style={s.fieldInput}
                  placeholder="Kamida 6 ta belgi"
                  placeholderTextColor="#B0B7C3"
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(v => !v)}
                  style={s.eyeBtn}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={18}
                    color={focused === 'password' ? '#0056D2' : '#9CA3AF'}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Error */}
            {errorMsg && (
              <View style={s.errorRow}>
                <Ionicons name="alert-circle-outline" size={15} color="#DC2626" />
                <Text style={s.errorText}>{errorMsg}</Text>
              </View>
            )}

            {/* Submit */}
            <TouchableOpacity
              style={[s.submitBtn, (!supabaseReady || loading) && s.submitBtnOff]}
              onPress={handleSubmit}
              disabled={!supabaseReady || loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={s.submitBtnText}>
                    {mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const BRAND = '#0056D2';
const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: BRAND },
  flex:   { flex: 1 },
  scroll: { flexGrow: 1 },

  hero: {
    backgroundColor: BRAND, paddingTop: 52, paddingBottom: 56,
    paddingHorizontal: 28, alignItems: 'center', overflow: 'hidden',
  },
  heroDecor1: {
    position: 'absolute', width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -80, right: -60,
  },
  heroDecor2: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)', bottom: -20, left: -40,
  },
  heroDecor3: {
    position: 'absolute', width: 70, height: 70, borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.09)', top: 24, left: 24,
  },
  heroBadge: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  heroBadgeEmoji: { fontSize: 40 },
  heroTitle: {
    fontFamily: Fonts.extrabold, fontSize: 28, color: '#fff',
    letterSpacing: -0.5, textAlign: 'center',
  },
  heroSub: {
    fontFamily: Fonts.regular, fontSize: 14,
    color: 'rgba(255,255,255,0.72)', marginTop: 6, textAlign: 'center',
  },

  card: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    flex: 1, paddingHorizontal: 24, paddingTop: 28, paddingBottom: 40, marginTop: -20,
  },

  warnBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A',
    borderRadius: 12, padding: 12, marginBottom: 16,
  },
  warnText: { fontFamily: Fonts.regular, color: '#92400E', fontSize: 12, lineHeight: 18, flex: 1 },

  toggle: {
    flexDirection: 'row', backgroundColor: '#F3F4F6',
    borderRadius: 14, padding: 4, marginBottom: 24,
  },
  toggleBtn:       { flex: 1, paddingVertical: 11, borderRadius: 11, alignItems: 'center' },
  toggleBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  toggleText:       { fontFamily: Fonts.semibold, fontSize: 14, color: '#9CA3AF' },
  toggleTextActive: { color: BRAND },

  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontFamily: Fonts.semibold, fontSize: 13, color: '#374151', marginBottom: 6 },
  fieldBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 14, paddingHorizontal: 14,
    minHeight: 52,
  },
  fieldBoxFocused: {
    backgroundColor: '#fff', borderColor: BRAND,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12, shadowRadius: 6, elevation: 2,
  },
  fieldIcon:  { marginRight: 10 },
  fieldInput: {
    flex: 1, paddingVertical: 15,
    fontSize: 15, fontFamily: Fonts.regular, color: '#111827',
  },
  eyeBtn: { padding: 6 },

  errorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FEF2F2', borderRadius: 10,
    padding: 10, marginBottom: 8,
  },
  errorText: { fontFamily: Fonts.regular, fontSize: 13, color: '#DC2626', flex: 1 },

  submitBtn: {
    backgroundColor: BRAND, borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center', marginTop: 8,
    flexDirection: 'row', gap: 8,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
    minHeight: 54,
  },
  submitBtnOff:  { backgroundColor: '#D1D5DB', shadowOpacity: 0, elevation: 0 },
  submitBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: '#fff' },
});
