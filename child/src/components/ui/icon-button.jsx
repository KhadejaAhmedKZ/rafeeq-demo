/**
 * A round icon-only button (back, sound, leave).
 * accessibilityLabel is required: screen readers can't read an icon.
 *
 *   <IconButton icon={ArrowLeft} accessibilityLabel={t('common.back')} onPress={…} />
 *
 * tone: light (white circle) | dark (for night screens)
 */
import { Pressable } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, TOUCH_MIN } from '@/theme';

const TONES = {
  light: { bg: colors.surface, fg: colors.primaryDark },
  dark: { bg: 'rgba(255,255,255,0.14)', fg: colors.onPrimary },
};

export function IconButton({ icon: Icon, onPress, accessibilityLabel, tone = 'light', mirrorInRtl = false }) {
  const { isRtl } = useLanguage();
  const t = TONES[tone] ?? TONES.light;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      style={({ pressed }) => ({
        width: TOUCH_MIN,
        height: TOUCH_MIN,
        borderRadius: TOUCH_MIN / 2,
        backgroundColor: t.bg,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.8 : 1,
      })}>
      <Icon
        size={22}
        color={t.fg}
        strokeWidth={2.4}
        style={mirrorInRtl && isRtl ? { transform: [{ scaleX: -1 }] } : undefined}
      />
    </Pressable>
  );
}
