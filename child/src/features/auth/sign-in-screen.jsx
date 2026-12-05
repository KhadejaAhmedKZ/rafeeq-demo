/**
 * Grown-up sign-in (mock): email + password, then the MFA code.
 * Report GUR-01: caregivers, neurologists and admins must use MFA.
 *
 * TODO (foundation): replace with Supabase Auth:
 *   supabase.auth.signInWithPassword(...)  then
 *   supabase.auth.mfa.challengeAndVerify(...)
 */
import { useRouter } from 'expo-router';
import { KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { AppText, Button, Card, Screen, ScreenHeader, TextField } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useSession } from '@/lib/session';
import { DEMO } from '@/mocks/demo-family';
import { colors, radii, spacing } from '@/theme';

export function SignInScreen() {
  const { t } = useLanguage();
  const { session, signInGrownUp, verifyMfa } = useSession();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const needsMfa = session?.role === 'caregiver' && !session.mfa;

  const submitPassword = async () => {
    if (!email.trim() || !password) {
      setError(t('signIn.missing'));
      return;
    }
    setBusy(true);
    const ok = await signInGrownUp(email, password);
    setBusy(false);
    setError(ok ? null : t('signIn.wrong'));
  };

  const submitCode = async () => {
    setBusy(true);
    const ok = await verifyMfa(code.trim());
    setBusy(false);
    if (ok) router.replace('/caregiver');
    else setError(t('mfa.wrong'));
  };

  return (
    <Screen scroll>
      <ScreenHeader title="" onBack={() => router.replace('/auth/welcome')} />

      <Card tone="mint" radius={radii.xl} padding={spacing.xl} style={styles.hero}>
        {needsMfa ? <ShieldCheck size={56} color={colors.primaryDark} strokeWidth={2} /> : <StarBuddy size={80} />}
        <AppText variant="title" color={colors.primaryDark} align="center">
          {needsMfa ? t('mfa.title') : t('signIn.title')}
        </AppText>
        <AppText variant="body" color={colors.text} align="center">
          {needsMfa ? t('mfa.subtitle') : t('signIn.subtitle')}
        </AppText>
      </Card>

      {needsMfa ? (
        <View style={styles.form}>
          <TextField
            label={t('mfa.code')}
            icon={KeyRound}
            value={code}
            onChangeText={(v) => {
              setCode(v.replace(/\D/g, '').slice(0, 6));
              setError(null);
            }}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
            error={error}
            onSubmitEditing={submitCode}
          />
          <Button label={t('mfa.submit')} size="lg" onPress={submitCode} disabled={busy || code.length !== 6} />
          <AppText variant="label" color={colors.textMuted} align="center">
            {t('mfa.demoHint', { code: DEMO.caregiver.mfaCode })}
          </AppText>
        </View>
      ) : (
        <View style={styles.form}>
          <TextField
            label={t('signIn.email')}
            icon={Mail}
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
          />
          <TextField
            label={t('signIn.password')}
            icon={Lock}
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              setError(null);
            }}
            secure
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            error={error}
            onSubmitEditing={submitPassword}
          />
          <Button label={t('signIn.submit')} size="lg" onPress={submitPassword} disabled={busy} />
          <AppText variant="label" color={colors.textMuted} align="center">
            {t('signIn.demoHint', { email: DEMO.caregiver.email, password: DEMO.caregiver.password })}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm },
  form: { gap: spacing.lg },
});
