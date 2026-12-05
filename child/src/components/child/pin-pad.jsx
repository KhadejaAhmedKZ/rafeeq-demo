/**
 * A 4-digit PIN pad: dots on top, number keys below.
 *
 *   <PinPad onSubmit={async (pin) => ok} maxAttempts={5} />
 *
 * onSubmit gets the 4 digits and returns true (correct) or false (wrong).
 * After maxAttempts wrong tries the pad locks (report: protect child PINs
 * from guessing). The real lockout must also happen on the server.
 *
 * Number keys stay in the same order in Arabic, like a phone keypad.
 */
import { Delete } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { colors, radii, spacing } from '@/theme';

const LENGTH = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'];

export function PinPad({ onSubmit, maxAttempts = 5 }) {
  const { t } = useLanguage();
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [busy, setBusy] = useState(false);
  const locked = attempts >= maxAttempts;

  const press = async (key) => {
    if (busy || locked) return;
    setError(null);
    if (key === 'delete') {
      setDigits((d) => d.slice(0, -1));
      return;
    }
    const next = (digits + key).slice(0, LENGTH);
    setDigits(next);
    if (next.length === LENGTH) {
      setBusy(true);
      const ok = await onSubmit(next);
      setBusy(false);
      if (!ok) {
        setAttempts((a) => a + 1);
        setError(attempts + 1 >= maxAttempts ? t('pin.locked') : t('pin.wrong'));
        setDigits('');
      }
    }
  };

  return (
    <View style={styles.wrap}>
      <View
        style={styles.dots}
        accessible
        accessibilityLabel={t('pin.entered', { count: digits.length })}
        accessibilityLiveRegion="polite">
        {Array.from({ length: LENGTH }, (_, i) => (
          <View key={i} style={[styles.dot, i < digits.length && styles.dotFilled]} />
        ))}
      </View>

      <View style={styles.message}>
        {busy ? <ActivityIndicator color={colors.primary} /> : null}
        {error ? (
          <AppText variant="label" color={colors.waitingText} align="center" accessibilityLiveRegion="polite">
            {error}
          </AppText>
        ) : null}
      </View>

      <View style={styles.grid}>
        {KEYS.map((key, i) =>
          key === '' ? (
            <View key={`blank-${i}`} style={styles.key} />
          ) : (
            <Pressable
              key={key}
              onPress={() => press(key)}
              disabled={locked}
              accessibilityRole="button"
              accessibilityLabel={key === 'delete' ? t('pin.delete') : t('pin.digit', { n: key })}
              style={({ pressed }) => [
                styles.key,
                styles.keyFace,
                key === 'delete' && styles.keyDelete,
                pressed && styles.keyPressed,
                locked && { opacity: 0.4 },
              ]}>
              {key === 'delete' ? (
                <Delete size={26} color={colors.primaryDark} strokeWidth={2.2} />
              ) : (
                <AppText variant="title" color={colors.primaryDark} align="center">
                  {key}
                </AppText>
              )}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, alignItems: 'center', alignSelf: 'stretch' },
  dots: { flexDirection: 'row', gap: spacing.lg },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: colors.primary },
  dotFilled: { backgroundColor: colors.primary },
  message: { minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
    maxWidth: 320,
  },
  key: { width: 88, height: 60 },
  keyFace: {
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 4,
    borderColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyDelete: { backgroundColor: colors.lavenderSoft },
  keyPressed: { borderBottomWidth: 2, marginTop: 2 },
});
