/**
 * A rounded surface.
 *
 *   <Card>…</Card>
 *   <Card tone="mint" onPress={…}>…</Card>   // pressable tile
 *
 * tone: surface | primary | mint | sky | lavender
 */
import { Pressable, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

const TONES = {
  surface: colors.surface,
  primary: colors.primary,
  mint: colors.mint,
  sky: colors.sky,
  lavender: colors.lavenderSoft,
};

export function Card({ tone = 'surface', radius = radii.lg, padding = spacing.lg, onPress, accessibilityLabel, style, children }) {
  const cardStyle = [{ backgroundColor: TONES[tone] ?? tone, borderRadius: radius, padding }, style];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [cardStyle, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}
