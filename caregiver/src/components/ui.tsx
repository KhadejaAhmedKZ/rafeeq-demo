import React from 'react';
import { Pressable, StyleSheet, TextProps, View, ViewStyle, StyleProp } from 'react-native';
import { Text } from '../lib/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Feather } from '../lib/icons';
import Svg, { Circle } from 'react-native-svg';
import { router } from 'expo-router';
import { colors, fonts, shadow } from '../theme';

export function go(href: string) {
  router.push(href as never);
}

type IconSpec = { set: 'feather' | 'mci'; name: string };

export function Icon({ spec, size = 22, color = colors.plum }: { spec: IconSpec; size?: number; color?: string }) {
  if (spec.set === 'mci') {
    return <MaterialCommunityIcons name={spec.name as never} size={size} color={color} />;
  }
  return <Feather name={spec.name as never} size={size} color={color} />;
}

export function FIcon({ name, size = 20, color = colors.plum }: { name: string; size?: number; color?: string }) {
  return <Feather name={name as never} size={size} color={color} />;
}

type TProps = TextProps & { variant?: 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'label' | 'big'; color?: string };

export function T({ variant = 'body', color, style, ...rest }: TProps) {
  return <Text {...rest} style={[styles[variant], color ? { color } : null, style]} />;
}

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Pill({ text, color = colors.green, bg = colors.greenBg, dot = false }: { text: string; color?: string; bg?: string; dot?: boolean }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {dot && <View style={[styles.dot, { backgroundColor: color }]} />}
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </View>
  );
}

export function Ring({ percent, size = 110, stroke = 12, label, sub, color = colors.plum, track = colors.lav }: {
  percent: number; size?: number; stroke?: number; label?: string; sub?: string; color?: string; track?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${(c * percent) / 100} ${c}`} strokeLinecap="round"
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        {label ? <Text style={{ fontFamily: fonts.headingBold, fontSize: size * 0.22, color: colors.ink }}>{label}</Text> : null}
        {sub ? <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.muted }}>{sub}</Text> : null}
      </View>
    </View>
  );
}

/** Concentric half-circle decoration in light purple, anchored to the top-right corner of its parent. */
export function HalfCircle({ size = 300, flip = false, top = 0 }: { size?: number; flip?: boolean; top?: number }) {
  const r = size / 2;
  return (
    <Svg width={r} height={size} style={[{ position: 'absolute', top }, flip ? { left: 0, transform: [{ scaleX: -1 }] } : { right: 0 }]} pointerEvents="none">
      <Circle cx={r} cy={r} r={r * 0.95} fill="#EFE3F8" />
      <Circle cx={r} cy={r} r={r * 0.7} fill="#E6D4F4" />
      <Circle cx={r} cy={r} r={r * 0.45} fill="#DAC3EE" />
    </Svg>
  );
}

export function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="h2">{title}</T>
        {sub ? <T variant="small">{sub}</T> : null}
      </View>
      {right}
    </View>
  );
}

export function LinkText({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }, pressed && styles.pressed]}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.purple }}>{text}</Text>
      <Feather name="arrow-right" size={17} color={colors.purple} />
    </Pressable>
  );
}

export function PrimaryButton({ title, onPress, icon }: { title: string; onPress: () => void; icon?: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
      <Text style={styles.primaryBtnText}>{title}</Text>
      {icon ? <Feather name={icon as never} size={18} color={colors.white} /> : null}
    </Pressable>
  );
}

export function Avatar({ initial, size = 44, bg = colors.plum, color = colors.white }: { initial: string; size?: number; bg?: string; color?: string }) {
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={{ fontFamily: fonts.heading, fontSize: size * 0.4, color }}>{initial}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  h1: { fontFamily: fonts.heading, fontSize: 27, lineHeight: 34, color: colors.ink },
  h2: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 26, color: colors.ink },
  h3: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.ink },
  big: { fontFamily: fonts.headingBold, fontSize: 32, lineHeight: 38, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum },
  card: {
    backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16, ...shadow,
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  pill: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontFamily: fonts.semibold, fontSize: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  center: { alignItems: 'center', justifyContent: 'center' },
  primaryBtn: {
    height: 52, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  primaryBtnText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.white },
});

/** Shared, crisp vector icons for medication and insights (used on every screen). */
export const MED_ICON: IconSpec = { set: 'mci', name: 'pill' };
export const INSIGHT_ICON: IconSpec = { set: 'mci', name: 'lightbulb-on-outline' };

export function IconTile({ spec, size = 52, bg = colors.plum, color = colors.white }: { spec: IconSpec; size?: number; bg?: string; color?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon spec={spec} size={Math.round(size * 0.52)} color={color} />
    </View>
  );
}
