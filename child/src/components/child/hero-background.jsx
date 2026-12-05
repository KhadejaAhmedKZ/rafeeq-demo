import { createContext, useContext, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import { useReducedMotion } from '@/lib/use-reduced-motion';

const HERO = require('../../../assets/images/welcome-hero.webp');
const HERO_WIDE = require('../../../assets/images/welcome-hero-wide.webp');

/** True inside screens drawn straight on the picture: they skip their own background. */
const OnHero = createContext(false);
export const OnHeroProvider = OnHero.Provider;
export const useOnHero = () => useContext(OnHero);

/** The cartoon world, full-bleed, with a very slow drift (16 s cycle, off for reduced motion). */
export function HeroBackground({ wide = false, mirror = false }) {
  const reduced = useReducedMotion();
  const [drift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return undefined;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 1, duration: 8000, easing: ease, useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: 8000, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [drift, reduced]);
  return (
    <Animated.Image
      source={wide ? HERO_WIDE : HERO}
      style={[
        StyleSheet.absoluteFill,
        {
          width: '100%',
          height: '100%',
          transform: [
            // Arabic: flip the scene so the star stays clear of the buttons (the picture has no text).
            { scaleX: mirror ? -1 : 1 },
            { scale: drift.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.07] }) },
            { translateY: drift.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
          ],
        },
      ]}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
  );
}

