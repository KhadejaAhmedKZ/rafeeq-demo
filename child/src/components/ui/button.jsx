/**
 * The template's chunky button, with a darker bottom edge that "presses down".
 *
 *   <Button label="Tell Rafeeq" icon={ArrowRight} onPress={…} />
 *   <Button label="New story" variant="secondary" />
 *
 * variant: primary | secondary | mint
 * size:    md (52) | lg (60)
 * icon:    a lucide-react-native icon, shown after the label
 *          (arrows are mirrored automatically in Arabic)
 */
import { Pressable, StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

const VARIANTS = {
  primary: { bg: colors.primary, edge: colors.primaryDark, text: colors.onPrimary },
  secondary: { bg: colors.surface, edge: colors.lavender, text: colors.primaryDark },
  mint: { bg: colors.mint, edge: colors.mintDark, text: colors.primaryDark },
};

const EDGE = 4;

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  disabled = false,
  accessibilityLabel,
  style,
}) {
  const { isRtl } = useLanguage();
  const v = VARIANTS[variant] ?? VARIANTS.primary;
  const height = size === 'lg' ? 60 : 52;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={[styles.outer, { opacity: disabled ? 0.5 : 1 }, style]}>
      {({ pressed }) => (
        <View
          style={[
            styles.face,
            {
              height,
              backgroundColor: v.bg,
              borderColor: v.edge,
              borderBottomWidth: pressed ? EDGE / 2 : EDGE,
              marginTop: pressed ? EDGE / 2 : 0,
              flexDirection: isRtl ? 'row-reverse' : 'row',
            },
          ]}>
          <AppText variant="button" color={v.text} align="center">
            {label}
          </AppText>
          {Icon ? (
            <Icon
              size={22}
              color={v.text}
              strokeWidth={2.4}
              style={isRtl ? { transform: [{ scaleX: -1 }] } : undefined}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { alignSelf: 'stretch' },
  face: {
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
});
