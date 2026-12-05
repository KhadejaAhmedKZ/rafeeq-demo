import React, { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/*
 * Rafeeq companion orb (from the "Rafeeq mascot prototype" artifact): a cream orb with a dark
 * face screen, purple side pods and a halo ring. The face shows what Rafeeq is doing:
 *   idle       calm eyes, slow blink
 *   listening  wider eyes, small open mouth (caregiver typing / speaking)
 *   thinking   eyes up and aside, raised brow, pulsing dots (retrieval running)
 *   answering  smiling eyes
 *   unsure     worried brows, wavy mouth (no verified source: forwarded to the doctor)
 *   urgent     steady serious face, amber glow (emergency guidance)
 */
export type OrbState = 'idle' | 'listening' | 'thinking' | 'answering' | 'unsure' | 'urgent';

const EYE = '#F1E7FF';
const EYE_URGENT = '#FFD59A';
const HALO: Record<OrbState, string> = {
  idle: '#8B6AD8', listening: '#9D7FF0', thinking: '#B79BFF', answering: '#8B6AD8', unsure: '#9A86B8', urgent: '#E39A35',
};

/** Face drawn in a 0..260 x 0..200 box (the artifact's 520x400 canvas at half scale). */
function Face({ state, blink, t }: { state: OrbState; blink: number; t: number }) {
  const c = state === 'urgent' ? EYE_URGENT : EYE;
  const L = 95, R = 165, E = 84, M = 136;
  const cap = (x: number, y: number, w: number, h: number) => {
    const hh = Math.max(h, 4);
    return <Rect key={`${x}-${y}`} x={x - w / 2} y={y - hh / 2} width={w} height={hh} rx={Math.min(w, hh) / 2} fill={c} />;
  };
  const stroke = { stroke: c, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
    const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    return `M${p0[0]} ${p0[1]} A${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`;
  };
  switch (state) {
    case 'listening': {
      const p = 1 + 0.05 * Math.sin(t * 5);
      return <G>{cap(L, E - 3, 22 * p, 42 * p * blink)}{cap(R, E - 3, 22 * p, 42 * p * blink)}<Circle cx={130} cy={M} r={8 + Math.sin(t * 5)} strokeWidth={5} {...stroke} /></G>;
    }
    case 'thinking':
      return (
        <G>
          {cap(L + 6, E - 6, 15, 29)}{cap(R + 6, E - 6, 15, 29)}
          <Line x1={L - 11} y1={E - 33} x2={L + 20} y2={E - 31} strokeWidth={5.5} {...stroke} />
          <Line x1={R - 7} y1={E - 38} x2={R + 19} y2={E - 46} strokeWidth={5.5} {...stroke} />
          <Line x1={98} y1={M + 2} x2={123} y2={M - 3} strokeWidth={5.5} {...stroke} />
          {[0, 1, 2].map((i) => {
            const k = (Math.sin(t * 5 - i * 0.9) + 1) / 2;
            return <Circle key={i} cx={149 + i * 17} cy={M - 1 - k * 5} r={3.5 + k * 1.5} fill={c} />;
          })}
        </G>
      );
    case 'answering':
      return (
        <G>
          <Path d={arc(L, E + 9, 16, Math.PI * 1.12, Math.PI * 1.88)} strokeWidth={6.5} {...stroke} />
          <Path d={arc(R, E + 9, 16, Math.PI * 1.12, Math.PI * 1.88)} strokeWidth={6.5} {...stroke} />
          <Path d={arc(130, M - 25, 29, 0.25 * Math.PI, 0.75 * Math.PI)} strokeWidth={6.5} {...stroke} />
        </G>
      );
    case 'unsure': {
      let d = '';
      for (let x = 103; x <= 157; x += 2) d += `${x === 103 ? 'M' : 'L'}${x} ${M + 3.5 * Math.sin(((x - 103) / 54) * Math.PI * 3)} `;
      return (
        <G>
          {cap(L, E, 16, 31 * blink)}{cap(R, E, 16, 31 * blink)}
          <Line x1={L - 16} y1={E - 28} x2={L + 13} y2={E - 38} strokeWidth={5.5} {...stroke} />
          <Line x1={R - 13} y1={E - 38} x2={R + 16} y2={E - 28} strokeWidth={5.5} {...stroke} />
          <Path d={d} strokeWidth={5.5} {...stroke} />
        </G>
      );
    }
    case 'urgent':
      return (
        <G>
          {cap(L, E, 17, 31)}{cap(R, E, 17, 31)}
          <Line x1={L - 15} y1={E - 30} x2={L + 15} y2={E - 28} strokeWidth={5.5} {...stroke} />
          <Line x1={R - 15} y1={E - 28} x2={R + 15} y2={E - 30} strokeWidth={5.5} {...stroke} />
          <Line x1={111} y1={M} x2={149} y2={M} strokeWidth={5.5} {...stroke} />
        </G>
      );
    default:
      return (
        <G>
          {cap(L, E, 18, 36 * blink)}{cap(R, E, 18, 36 * blink)}
          <Path d={arc(130, M - 23, 27, 0.28 * Math.PI, 0.72 * Math.PI)} strokeWidth={6.5} {...stroke} />
        </G>
      );
  }
}

/** The orb itself. `size` is the width; the drawing includes halo and shadow below the orb. */
export function RafeeqOrb({ size = 72, state = 'idle', animate = true, showBase = true }: {
  size?: number; state?: OrbState; animate?: boolean; showBase?: boolean;
}) {
  const [t, setT] = useState(0);
  // Unique gradient ids per orb: on the web a hidden screen's orb would otherwise own the ids, and
  // gradients inside a hidden element don't paint, which left only the face showing.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gid = (n: string) => `${n}${uid}`;
  const float = useRef(new Animated.Value(0)).current;
  const moving = state === 'thinking' || state === 'listening';

  // Blink and face motion: redraw ~12 times a second only while the face is moving, otherwise ~3.
  useEffect(() => {
    if (!animate) return;
    const start = Date.now();
    const id = setInterval(() => setT((Date.now() - start) / 1000), moving ? 80 : 120);
    return () => clearInterval(id);
  }, [animate, moving]);

  useEffect(() => {
    if (!animate) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(float, { toValue: 0, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [animate]);

  const p = t % 4.3;
  const blink = p < 0.14 ? Math.max(0.1, Math.abs(p - 0.07) / 0.07) : 1;
  const amp = state === 'urgent' ? 1 : 3;
  const h = showBase ? size * 1.18 : size;
  const tilt = state === 'listening' ? 8 : state === 'unsure' ? 3 * Math.sin(t * 2.2) : 0;

  return (
    <View style={{ width: size, height: h, alignItems: 'center' }}>
      {showBase ? (
        <Svg width={size} height={h} style={{ position: 'absolute', top: 0, left: 0 }}>
          <Defs>
            <RadialGradient id={gid('orbShadow')} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#281446" stopOpacity={0.28} />
              <Stop offset="1" stopColor="#281446" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={size / 2} cy={h - size * 0.07} rx={size * 0.42} ry={size * 0.09} fill={`url(#${gid('orbShadow')})`} />
          <Ellipse cx={size / 2} cy={h - size * 0.12} rx={size * 0.3} ry={size * 0.06} stroke={HALO[state]} strokeWidth={Math.max(1.5, size * 0.022)} strokeOpacity={0.8} fill="none" />
        </Svg>
      ) : null}
      <Animated.View style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [amp, -amp] }) }, { rotate: `${tilt}deg` }] }}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Defs>
            <RadialGradient id={gid('orbBody')} cx="38%" cy="32%" r="75%">
              <Stop offset="0" stopColor="#FFFDF8" />
              <Stop offset="0.6" stopColor="#F2EADE" />
              <Stop offset="1" stopColor="#D9CDBE" />
            </RadialGradient>
            <RadialGradient id={gid('orbVisor')} cx="40%" cy="30%" r="80%">
              <Stop offset="0" stopColor={state === 'urgent' ? '#3A2410' : '#2B1D50'} />
              <Stop offset="1" stopColor="#120B22" />
            </RadialGradient>
            <RadialGradient id={gid('orbPod')} cx="35%" cy="30%" r="80%">
              <Stop offset="0" stopColor="#8B6AD8" />
              <Stop offset="1" stopColor="#4F338F" />
            </RadialGradient>
          </Defs>
          {/* side pods */}
          <Rect x={4} y={84} width={18} height={32} rx={8} fill={`url(#${gid('orbPod')})`} />
          <Rect x={178} y={84} width={18} height={32} rx={8} fill={`url(#${gid('orbPod')})`} />
          {/* body */}
          <Circle cx={100} cy={100} r={84} fill={`url(#${gid('orbBody')})`} />
          {/* face screen */}
          <Ellipse cx={100} cy={102} rx={63} ry={49} fill={`url(#${gid('orbVisor')})`} />
          <Ellipse cx={82} cy={78} rx={22} ry={7} fill="#FFFFFF" opacity={0.08} />
          <G transform="translate(32.4 44.8) scale(0.52)">
            <Face state={state} blink={blink} t={t} />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Floating Ask button: the orb on its own, no circle behind it. */
export function OrbButton({ onPress, size = 66, style, label = 'Ask Rafeeq a question' }: {
  onPress: () => void; size?: number; style?: StyleProp<ViewStyle>; label?: string;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}
      style={({ pressed }) => [style, pressed && { transform: [{ scale: 0.93 }] }]}>
      <RafeeqOrb size={size} />
    </Pressable>
  );
}
