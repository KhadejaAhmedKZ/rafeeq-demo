/**
 * Label + input + optional error message.
 *
 *   <TextField label={t('signIn.email')} value={email} onChangeText={setEmail} keyboardType="email-address" />
 *   <TextField label="…" secure />                // password, with show/hide button
 *   <TextField label="…" multiline minHeight={140} />
 */
import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, radii, spacing, TOUCH_MIN } from '@/theme';

import { AppText } from './app-text';

export function TextField({
  label,
  error,
  secure = false,
  multiline = false,
  minHeight,
  icon: Icon,
  style,
  ...inputProps
}) {
  const { isRtl, t } = useLanguage();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrap, style]}>
      {label ? (
        <AppText variant="label" color={colors.primaryDark}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.box,
          { flexDirection: isRtl ? 'row-reverse' : 'row', alignItems: multiline ? 'flex-start' : 'center' },
          focused && styles.boxFocused,
          error && styles.boxError,
        ]}>
        {Icon ? (
          <Icon size={20} color={colors.primary} strokeWidth={2.4} style={multiline ? styles.iconTop : undefined} />
        ) : null}
        <TextInput
          {...inputProps}
          multiline={multiline}
          secureTextEntry={secure && hidden}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[
            styles.input,
            {
              fontFamily: isRtl ? 'Baloo-500' : 'Poppins-400',
              textAlign: isRtl ? 'right' : 'left',
              writingDirection: isRtl ? 'rtl' : 'ltr',
            },
            multiline && { minHeight: minHeight ?? 120, textAlignVertical: 'top', paddingTop: spacing.md },
            // The whole box shows focus (purple border), so hide the browser's own outline.
            Platform.OS === 'web' && { outlineStyle: 'none' },
          ]}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? t('signIn.show') : t('signIn.hide')}
            hitSlop={8}
            style={styles.eye}>
            {hidden ? <Eye size={22} color={colors.primary} /> : <EyeOff size={22} color={colors.primary} />}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="label" color={colors.waitingText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  box: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.lavender,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
  },
  boxFocused: { borderColor: colors.primary },
  boxError: { borderColor: colors.star },
  // minWidth 0 lets the input shrink to make room for the eye button (web).
  input: { flex: 1, minWidth: 0, minHeight: TOUCH_MIN, fontSize: 16, color: colors.text },
  iconTop: { marginTop: spacing.md + 2 },
  eye: { minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
});
