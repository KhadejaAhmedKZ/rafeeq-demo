/**
 * Child PIN sign-in, from the template's "PIN login" screen.
 * Report GUR-02 / SEC-03: children use a PIN linked to their caregiver's
 * account. No username/password and no Face ID for children.
 */
import { Link, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PinPad, StarBuddy } from '@/components/child';
import { AppText, Card, ScreenHeader, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useSession } from '@/lib/session';
import { useDemoNames } from '@/lib/use-child-name';
import { DEMO } from '@/mocks/demo-family';
import { colors, radii, spacing } from '@/theme';

export function ChildPinScreen() {
  const { t } = useLanguage();
  const { childName } = useDemoNames();
  const { signInChild } = useSession();
  const router = useRouter();

  const submit = async (pin) => {
    const ok = await signInChild(pin);
    if (ok) router.replace('/child');
    return ok;
  };

  return (
    <Screen scroll>
      <ScreenHeader title="" />
      <Card tone="lavender" radius={radii.xl} padding={spacing.xl} style={styles.hello}>
        <StarBuddy size={96} />
        <AppText variant="display" color={colors.primaryDark} align="center">
          {t('pin.hi', { name: childName })}
        </AppText>
        <AppText variant="body" color={colors.text} align="center">
          {t('pin.prompt')}
        </AppText>
      </Card>

      <PinPad onSubmit={submit} />

      <View style={styles.footer}>
        <AppText variant="label" color={colors.textMuted} align="center">
          {t('pin.demoHint', { pin: DEMO.child.pin })}
        </AppText>
        <Link href="/auth/sign-in" replace style={styles.link}>
          <AppText variant="bodyStrong" color={colors.primary} align="center">
            {t('pin.grownUpLink')}
          </AppText>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hello: { alignItems: 'center', gap: spacing.xs },
  footer: { alignItems: 'center', gap: spacing.sm },
  link: { padding: spacing.sm },
});
