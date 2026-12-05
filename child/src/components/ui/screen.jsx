/**
 * The frame every screen sits in: safe area (notch), cream background,
 * standard side padding, optional scrolling.
 *
 *   <Screen scroll>…</Screen>
 *   <Screen background={colors.night}>…</Screen>
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useOnHero } from '@/components/child/hero-background';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { CONTENT_MAX, useWide } from '@/lib/use-wide';
import { colors, spacing } from '@/theme';

export function Screen({ scroll = false, background: bg, padded = true, style, children }) {
  // Screens drawn straight on the welcome picture have no background of their own.
  const onHero = useOnHero();
  const background = bg ?? (onHero ? 'transparent' : colors.background);
  const wide = useWide();
  // Laptop: keep content in a comfortable centered column instead of stretching edge to edge.
  const inner = [styles.inner, padded && styles.padded, wide && styles.wide, style];
  // A soft fade-and-rise when a screen opens (skipped for reduced motion).
  const reduced = useReducedMotion();
  const [enter] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      enter.setValue(1);
      return;
    }
    Animated.timing(enter, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [enter, reduced]);
  const appear = {
    flex: 1,
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  };
  return (
    // Bottom edge is left to the tab bar.
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: background }]}>
      <Animated.View style={appear}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  inner: { gap: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  padded: { paddingHorizontal: spacing.screen },
  wide: { width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center', paddingTop: spacing.xxl },
});
