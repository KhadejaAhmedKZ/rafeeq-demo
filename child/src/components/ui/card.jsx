/**
 * A rounded surface.
 *
 *   <Card>…</Card>
 *   <Card tone="mint" onPress={…}>…</Card>   // pressable tile
 *
 * tone: surface | primary | mint | sky | lavender
 */
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

const TONES = {
  surface: colors.surface,
  primary: colors.primary,
  mint: colors.mint,
  sky: colors.sky,
  lavender: colors.lavenderSoft,
};

export function Card({ tone = 'surface', radius = radii.lg, padding = spacing.lg, onPress, accessibilityLabel, style, children }) {
  // Soft depth so white cards separate from the cream background.
  const depth = tone === 'surface' ? styles.depth : null;
  const cardStyle = [{ backgroundColor: TONES[tone] ?? tone, borderRadius: radius, padding }, depth, style];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed, hovered }) => [cardStyle, hovered && styles.hover, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  depth: { boxShadow: '0 1px 2px rgba(43, 45, 110, 0.06), 0 12px 28px -18px rgba(43, 45, 110, 0.3)' },
  hover: { transform: [{ translateY: -2 }], boxShadow: '0 2px 4px rgba(43, 45, 110, 0.06), 0 18px 36px -18px rgba(43, 45, 110, 0.38)' },
});
