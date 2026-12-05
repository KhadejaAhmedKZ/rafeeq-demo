/**
 * Start screen, from the template: "Who is using Rafeeq?"
 * (The template's "I'm a doctor" link is left out: doctors use the web dashboard.)
 */
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { RafeeqLogo } from '@/components/child';
import { AppText, Button, LangToggle, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { colors, spacing } from '@/theme';

export function WelcomeScreen() {
  const { t, isRtl } = useLanguage();
  const router = useRouter();

  return (
    <Screen>
      <View style={[styles.top, { justifyContent: isRtl ? 'flex-start' : 'flex-end' }]}>
        <LangToggle />
      </View>
      <View style={styles.center}>
        <RafeeqLogo size={150} />
        <AppText variant="body" color={colors.textMuted} align="center">
          {t('auth.tagline')}
        </AppText>
      </View>
      <View style={styles.bottom}>
        <AppText variant="heading" color={colors.primaryDark} align="center">
          {t('auth.who')}
        </AppText>
        <Button label={t('auth.child')} size="lg" onPress={() => router.push('/auth/child-pin')} />
        <Button label={t('auth.grownUp')} size="lg" variant="mint" onPress={() => router.push('/auth/sign-in')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  bottom: { gap: spacing.md },
});
