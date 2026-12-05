/**
 * Text with the right font, size and direction for the current language.
 *
 *   <AppText variant="title">Hi, Sara!</AppText>
 *   <AppText variant="body" color={colors.textMuted} align="center">…</AppText>
 *
 * variant: display | title | heading | body | bodyStrong | label | button
 */
import { Text } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, textVariants } from '@/theme';

export function AppText({ variant = 'body', color = colors.text, align, style, children, ...props }) {
  const { isRtl } = useLanguage();
  const v = textVariants[variant] ?? textVariants.body;

  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: isRtl ? v.arabic : v.latin,
          fontSize: v.size,
          // Arabic letters are taller, so give them a little more room.
          lineHeight: isRtl ? v.lineHeight + 4 : v.lineHeight,
          color,
          textAlign: align ?? (isRtl ? 'right' : 'left'),
          writingDirection: isRtl ? 'rtl' : 'ltr',
        },
        style,
      ]}>
      {children}
    </Text>
  );
}
