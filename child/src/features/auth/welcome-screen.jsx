/**
 * Start screen, from the template: "Who is using Rafeeq?"
 * (The template's "I'm a doctor" link is left out: doctors use the web dashboard.)
 *
 * Phone: the cartoon world fills the screen, the logo sits at the top and the
 * buttons at the bottom, straight on the picture. Laptop: the picture is behind the whole
 * page (app/auth/_layout.jsx) and this screen sits on the floating panel.
 */
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { RafeeqLogo } from '@/components/child';
import { HeroBackground } from '@/components/child/hero-background';
import { AppText, Button, LangToggle, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useWide } from '@/lib/use-wide';
import { colors, spacing } from '@/theme';

export function WelcomeScreen() {
  const { t, isRtl } = useLanguage();
  const router = useRouter();
  const wide = useWide();

  const buttons = (
    <>
      <AppText variant="heading" color={colors.primaryDark} align="center">
        {t('auth.who')}
      </AppText>
      <Button label={t('auth.child')} size="lg" onPress={() => router.push('/auth/child-pin')} />
      <Button label={t('auth.grownUp')} size="lg" variant="mint" onPress={() => router.push('/auth/sign-in')} />
    </>
  );

  if (wide) {
    return (
      <Screen>
        <View style={[styles.top, { justifyContent: isRtl ? 'flex-start' : 'flex-end' }]}>
          <LangToggle />
        </View>
        <View style={styles.center}>
          <RafeeqLogo size={132} />
          <AppText variant="bodyStrong" color={colors.primaryDark} align="center">
            {t('auth.tagline')}
          </AppText>
        </View>
        <View style={styles.bottom}>{buttons}</View>
      </Screen>
    );
  }

  return (
    <View style={styles.full}>
      <HeroBackground />
      <Screen background="transparent">
        <View style={[styles.top, { justifyContent: isRtl ? 'flex-start' : 'flex-end' }]}>
          <LangToggle />
        </View>
        <View style={styles.brand}>
          <RafeeqLogo size={72} />
          <AppText variant="bodyStrong" color={colors.primaryDark} align="center">
            {t('auth.tagline')}
          </AppText>
        </View>
        <View style={{ flex: 1 }} />
        <View style={styles.bottom}>{buttons}</View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, overflow: 'hidden', backgroundColor: colors.lavender },
  top: { flexDirection: 'row' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  bottom: { gap: spacing.md },
  brand: { alignItems: 'center', gap: 2 },
});
