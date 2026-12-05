/**
 * The child tab bar from the template: four tabs plus a raised
 * "Feel funny" button in the middle (Aura Mode).
 *
 * Used by app/child/_layout.jsx with Expo Router's headless tabs:
 *   <TabList asChild><ChildTabBar>…triggers…</ChildTabBar></TabList>
 *   <TabTrigger name="home" href="/child" asChild>
 *     <ChildTabButton icon={House} label="Home" />
 *   </TabTrigger>
 */
import { Heart } from 'lucide-react-native';
import { forwardRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useWide } from '@/lib/use-wide';
import { colors, radii, spacing } from '@/theme';

export function ChildTabBar({ children, style, ...props }) {
  const insets = useSafeAreaInsets();
  const { isRtl } = useLanguage();
  const wide = useWide();
  return (
    <View
      {...props}
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.md), flexDirection: isRtl ? 'row-reverse' : 'row' },
        wide && styles.barWide,
        style,
      ]}>
      {children}
    </View>
  );
}

export const ChildTabButton = forwardRef(function ChildTabButton(
  { icon: Icon, label, isFocused, ...props },
  ref,
) {
  const color = isFocused ? colors.primaryDark : colors.textMuted;
  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      accessibilityLabel={label}
      style={styles.tab}>
      <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
        <Icon size={24} color={color} strokeWidth={2.2} />
      </View>
      <AppText variant="label" color={color} align="center" numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
});

export const ChildFeelButton = forwardRef(function ChildFeelButton({ label, isFocused, ...props }, ref) {
  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      accessibilityLabel={label}
      style={styles.tab}>
      <View style={[styles.feel, isFocused && styles.feelActive]}>
        <Heart size={28} color={colors.primaryDark} strokeWidth={2.4} />
      </View>
      <AppText variant="label" color={colors.primaryDark} align="center" numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  // Laptop: a floating, centered bar instead of a full-width strip.
  barWide: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 720,
    marginBottom: spacing.lg,
    borderRadius: radii.xl,
    boxShadow: '0 18px 40px -22px rgba(43, 45, 110, 0.45)',
  },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 56 },
  iconWrap: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: radii.md },
  iconWrapActive: { backgroundColor: colors.lavender },
  label: { fontSize: 13 },
  feel: {
    width: 60,
    height: 60,
    marginTop: -26,
    borderRadius: 30,
    backgroundColor: colors.star,
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feelActive: { borderColor: colors.lavender },
});
