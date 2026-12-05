import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { T } from '../components/ui';
import { Notice } from '../components/diary';
import { Input } from '../components/forms';
import { profileStore, updateSettings } from '../data/settings';

export default function SignIn() {
  const { out } = useLocalSearchParams<{ out?: string }>();
  const [email, setEmail] = useState(profileStore.get().email);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const signIn = () => {
    if (!/.+@.+\..+/.test(email) || password.length < 1) { setError('Enter your email and password.'); return; }
    updateSettings({ signedIn: true });
    router.replace('/' as never);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Image source={require('../../assets/images/logo-clear.png')} style={{ width: 96, height: 90 }} resizeMode="contain" />
            <Text style={s.brand}>Rafeeq</Text>
            <T style={{ textAlign: 'center' }}>Sign in to Lina's care</T>
          </View>
          {out ? <Notice tone="good" icon="check-circle" text="You've signed out. Seizure alerts are paused on this phone until you sign in again." /> : null}
          <View style={{ gap: 6 }}>
            <Text style={s.label}>Email</Text>
            <Input value={email} onChangeText={(v) => { setEmail(v); setError(''); }} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={s.label}>Password</Text>
            <Input value={password} onChangeText={(v) => { setPassword(v); setError(''); }} secureTextEntry placeholder="Any password works in the prototype" />
          </View>
          {error ? <Notice tone="danger" icon="alert-circle" text={error} /> : null}
          <Pressable onPress={signIn} style={({ pressed }) => [s.btn, pressed && { opacity: 0.85 }]}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.white }}>Sign in</Text>
          </Pressable>
          <Pressable onPress={() => setError(`We sent a reset link to ${email || 'your email'}.`)}><Text style={s.link}>Forgot password?</Text></Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  brand: { fontFamily: fonts.headingBold, fontSize: 28, color: colors.ink },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  btn: { height: 54, borderRadius: 999, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.purple, textAlign: 'center' },
});
