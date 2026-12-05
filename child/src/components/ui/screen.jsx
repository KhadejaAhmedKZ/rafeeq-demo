/**
 * The frame every screen sits in: safe area (notch), cream background,
 * standard side padding, optional scrolling.
 *
 *   <Screen scroll>…</Screen>
 *   <Screen background={colors.night}>…</Screen>
 */
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

export function Screen({ scroll = false, background = colors.background, padded = true, style, children }) {
  const inner = [styles.inner, padded && styles.padded, style];
  return (
    // Bottom edge is left to the tab bar.
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: background }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  inner: { gap: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  padded: { paddingHorizontal: spacing.screen },
});
