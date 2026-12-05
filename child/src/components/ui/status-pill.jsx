/**
 * A small status label: "Mama said yes", "Waiting for Mama".
 *
 *   <StatusPill label="Mama said yes" tone="success" icon={Check} />
 *
 * tone: success | waiting | neutral
 */
import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './app-text';

const TONES = {
  success: { bg: colors.mint, text: colors.successText },
  waiting: { bg: colors.star, text: colors.waitingText },
  neutral: { bg: colors.lavenderSoft, text: colors.primaryDark },
};

export function StatusPill({ label, tone = 'neutral', icon: Icon }) {
  const { isRtl } = useLanguage();
  const t = TONES[tone] ?? TONES.neutral;
  return (
    <View style={[styles.pill, { backgroundColor: t.bg, flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
      {Icon ? <Icon size={16} color={t.text} strokeWidth={2.6} /> : null}
      <AppText variant="label" color={t.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
});
