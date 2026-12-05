import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { useReducedMotion } from '@/lib/use-reduced-motion';
import { useWide } from '@/lib/use-wide';
import { colors, radii, spacing } from '@/theme';

const HERO = require('../../../assets/images/welcome-hero.webp');

export default function AuthLayout() {
  const wide = useWide();
  const { isRtl } = useLanguage();
  const reduced = useReducedMotion();
  // A very slow drift-and-zoom so the picture feels alive (16 s cycle, off for reduced motion).
  const [drift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!wide || reduced) return undefined;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 1, duration: 8000, easing: ease, useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: 8000, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [drift, wide, reduced]);
  const stack = <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
  if (!wide) return stack;

  // Laptop: illustration on one side, the sign-in screens in a phone-width column on the other.
  return (
    <View style={[styles.page, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
      <View style={styles.art}>
        <Animated.Image
          source={HERO}
          style={[
            styles.artImage,
            {
              transform: [
                { scale: drift.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.07] }) },
                { translateY: drift.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
              ],
            },
          ]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      </View>
      <View style={styles.side}>
        <View style={styles.column}>{stack}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, padding: spacing.xl, gap: spacing.xl },
  art: {
    flex: 1.1,
    borderRadius: radii.xl + 8,
    overflow: 'hidden',
    backgroundColor: colors.lavender,
    boxShadow: '0 24px 60px -30px rgba(43, 45, 110, 0.45)',
  },
  artImage: { width: '100%', height: '100%' },
  side: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  column: { flex: 1, width: '100%', maxWidth: 480 },
});
