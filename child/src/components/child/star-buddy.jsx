/**
 * Rafeeq's smiling star companion, drawn in code so it stays sharp at any size.
 *
 *   <StarBuddy size={120} />
 *   <StarBuddy size={64} mood="calm" />   // closed eyes, for breathing screens
 *
 * When the team has final character artwork, replace the drawing here and
 * every screen updates.
 */
import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useReducedMotion } from '@/lib/use-reduced-motion';

import { useOnHero } from './hero-background';
import { colors } from '@/theme';

function starPoints(cx, cy, outer, inner) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

const STAR = starPoints(50, 54, 44, 21);

/** A slow, gentle float and sway (about 3.6 s per cycle). Off for "calm" and for reduced motion. */
function useFloat(active) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) {
      t.setValue(0);
      return undefined;
    }
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 1800, easing: ease, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 1800, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, t]);
  return {
    transform: [
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
      { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] }) },
    ],
  };
}

export function StarBuddy({ size = 96, mood = 'happy', color = colors.star, accessibilityLabel = 'Rafeeq', float = true }) {
  const reduced = useReducedMotion();
  const onHero = useOnHero();
  const motion = useFloat(float && mood !== 'calm' && !reduced && !onHero);
  // Over the welcome picture the big star is already there: don't show a second one.
  if (onHero) return null;
  return (
    <Animated.View style={motion}>
      <StarDrawing size={size} mood={mood} color={color} accessibilityLabel={accessibilityLabel} />
    </Animated.View>
  );
}

function StarDrawing({ size, mood, color, accessibilityLabel }) {
  const face = colors.primaryDark;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={accessibilityLabel} role="img">
      <Path d={STAR} fill={color} stroke={color} strokeWidth={9} strokeLinejoin="round" />
      {mood === 'calm' ? (
        <>
          <Path d="M36 52 Q40 56 44 52" stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M56 52 Q60 56 64 52" stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Circle cx={40} cy={52} r={3.6} fill={face} />
          <Circle cx={60} cy={52} r={3.6} fill={face} />
        </>
      )}
      <Path d="M41 62 Q50 70 59 62" stroke={face} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <Circle cx={33} cy={60} r={4} fill="#F28C6B" opacity={0.35} />
      <Circle cx={67} cy={60} r={4} fill="#F28C6B" opacity={0.35} />
    </Svg>
  );
}
