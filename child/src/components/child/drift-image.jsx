/**
 * A picture with a very slow drift-and-zoom (14 s cycle) so illustrations feel
 * alive. Still for reduced motion. Fills its parent; give the parent a size.
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import { useReducedMotion } from '@/lib/use-reduced-motion';

export function DriftImage({ source, amount = 0.04 }) {
  const reduced = useReducedMotion();
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return undefined;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 7000, easing: ease, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 7000, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, reduced]);
  return (
    <Animated.Image
      source={source}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
      style={[
        StyleSheet.absoluteFill,
        {
          width: '100%',
          height: '100%',
          transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1.01, 1 + amount] }) }],
        },
      ]}
    />
  );
}
