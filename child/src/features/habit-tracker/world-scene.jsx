/**
 * The picture at the top of "My world": a flower, car or dinosaur that gets
 * bigger with each stage, standing in the same 3D cartoon world as the welcome
 * screen. It sways gently and gives a small bounce when the child picks
 * another one (no motion when reduced motion is on).
 */
import { useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/lib/use-reduced-motion';
import { colors } from '@/theme';

const BACKDROP = require('../../../assets/images/world-backdrop.webp');

// Each companion with its picture's width / height.
const COMPANIONS = {
  plant: { source: require('../../../assets/images/world-plant.webp'), ratio: 290 / 520 },
  car: { source: require('../../../assets/images/world-car.webp'), ratio: 520 / 362 },
  dinosaur: { source: require('../../../assets/images/world-dino.webp'), ratio: 511 / 520 },
};

// Tallest the companion gets (stage 5), as a share of the scene height.
const MAX_HEIGHT = { plant: 0.8, car: 0.52, dinosaur: 0.72 };

export function WorldScene({ theme = 'plant', stage = 3, width = 300, height = 210 }) {
  const companion = COMPANIONS[theme] ?? COMPANIONS.plant;
  // Grows from 60% at stage 1 to 100% at stage 5, standing on the grass.
  const grow = 0.6 + (Math.min(Math.max(stage, 1), 5) - 1) * 0.1;
  const h = height * (MAX_HEIGHT[theme] ?? 0.75) * grow;
  const w = h * companion.ratio;

  const reduced = useReducedMotion();
  const [sway] = useState(() => new Animated.Value(0));
  const [pop] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduced) return undefined;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, { toValue: 1, duration: 1700, easing: ease, useNativeDriver: true }),
        Animated.timing(sway, { toValue: 0, duration: 1700, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [sway, reduced]);

  useEffect(() => {
    if (reduced) return;
    pop.setValue(0.85);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [theme, pop, reduced]);

  return (
    <View style={[styles.scene, { width, height }]}>
      <Image source={BACKDROP} style={styles.backdrop} resizeMode="cover" accessibilityIgnoresInvertColors />
      <View style={styles.shadow} />
      <Animated.Image
        source={companion.source}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
        style={[
          styles.companion,
          {
            width: w,
            height: h,
            transform: [
              { translateY: sway.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
              { rotate: sway.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] }) },
              { scale: pop },
            ],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { overflow: 'hidden', backgroundColor: colors.sky, alignItems: 'center', justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  companion: { marginBottom: '6%', transformOrigin: 'bottom' },
  shadow: {
    position: 'absolute',
    bottom: '4%',
    width: '22%',
    height: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(43, 45, 110, 0.14)',
  },
});
