/**
 * Leaving child mode needs the grown-up PIN, so a child can't wander into
 * the caregiver side (or sign out) on their own.
 */
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { PinPad } from '@/components/child';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useSession } from '@/lib/session';
import { DEMO } from '@/mocks/demo-family';
import { colors, radii, spacing } from '@/theme';

export function LeaveChildModeScreen() {
  const { t } = useLanguage();
  const { session, checkGrownUpPin, exitChildMode, signOut } = useSession();
  const router = useRouter();

  const submit = async (pin) => {
    const ok = await checkGrownUpPin(pin);
    if (ok) {
      // On a caregiver's phone, go back to the caregiver side; otherwise sign out.
      if (session?.viaCaregiver) {
        exitChildMode();
        router.replace('/caregiver');
      } else {
        signOut();
        router.replace('/auth/welcome');
      }
    }
    return ok;
  };

  return (
    <Screen scroll>
      <Card tone="lavender" radius={radii.xl} padding={spacing.xl} style={styles.hero}>
        <Lock size={48} color={colors.primaryDark} strokeWidth={2} />
        <AppText variant="title" color={colors.primaryDark} align="center">
          {t('leave.title')}
        </AppText>
        <AppText variant="body" color={colors.text} align="center">
          {t('leave.prompt')}
        </AppText>
      </Card>
      <PinPad onSubmit={submit} maxAttempts={5} />
      <View style={styles.footer}>
        <Button label={t('leave.cancel')} variant="secondary" onPress={() => router.replace('/child')} />
        <AppText variant="label" color={colors.textMuted} align="center">
          {t('leave.demoHint', { pin: DEMO.caregiver.pin })}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm },
  footer: { gap: spacing.md },
});
