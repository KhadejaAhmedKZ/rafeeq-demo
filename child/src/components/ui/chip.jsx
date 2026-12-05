/**
 * A selectable pill: "At school", "Flower", "Calm sea"…
 *
 *   <Chip label="Flower" selected={theme === 'plant'} onPress={…} />
 */
import { Pressable, StyleSheet } from 'react-native';

import { colors, radii, spacing, TOUCH_MIN } from '@/theme';

import { AppText } from './app-text';

export function Chip({ label, selected = false, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.selected : styles.unselected,
        pressed && { opacity: 0.85 },
      ]}>
      <AppText variant="label" color={selected ? colors.onPrimary : colors.primaryDark} align="center">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: TOUCH_MIN,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 2,
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  unselected: { backgroundColor: colors.surface, borderColor: colors.lavender },
});
