import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { HeroBackground, OnHeroProvider } from '@/components/child/hero-background';
import { useLanguage } from '@/lib/language';
import { useWide } from '@/lib/use-wide';
import { colors } from '@/theme';

// The navigator paints its own background; make it see-through so the picture shows.
const CLEAR_THEME = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent', card: 'transparent' } };

export default function AuthLayout() {
  const wide = useWide();
  const { isRtl } = useLanguage();
  if (!wide) {
    return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
  }

  // Laptop: the picture fills the screen and the sign-in screens sit straight on its open sky.
  return (
    <View style={[styles.page, { alignItems: isRtl ? 'flex-start' : 'flex-end' }]}>
      <HeroBackground wide mirror={isRtl} />
      <View style={styles.column}>
        <ThemeProvider value={CLEAR_THEME}>
          <OnHeroProvider value>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }} />
          </OnHeroProvider>
        </ThemeProvider>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: colors.lavender },
  column: { flex: 1, width: '100%', maxWidth: 480, marginHorizontal: '7%' },
});
