/** The template's EN / ع switch. */
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, spacing } from '@/theme';

const OPTIONS = [
  { code: 'en', label: 'EN', font: 'Poppins-600', nameKey: 'lang.en' },
  { code: 'ar', label: 'ع', font: 'Baloo-700', nameKey: 'lang.ar' },
];

export function LangToggle() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <View style={styles.row}>
      {OPTIONS.map((o) => {
        const active = language === o.code;
        return (
          <Pressable
            key={o.code}
            onPress={() => setLanguage(o.code)}
            accessibilityRole="button"
            accessibilityLabel={t(o.nameKey)}
            accessibilityState={{ selected: active }}
            hitSlop={4}
            style={[styles.circle, active ? styles.active : styles.inactive]}>
            <Text style={{ fontFamily: o.font, fontSize: 16, color: active ? colors.onPrimary : colors.primaryDark }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  circle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  inactive: { backgroundColor: colors.surface, borderColor: colors.lavender },
});
