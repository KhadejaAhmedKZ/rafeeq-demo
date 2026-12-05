import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, fonts, shadow } from '../theme';
import { T, styles as ui } from '../components/ui';
import { ScreenHeader } from '../components/diary';
import { RANGES, rangeStore } from '../data/range';

export default function DateRangeScreen() {
  const current = rangeStore.use();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Date range" />
      <View style={{ padding: 20, paddingTop: 4, gap: 14 }}>
        <T>Choose the period the Insights charts and key insights cover.</T>
        <View style={[s.card, shadow]}>
          {RANGES.map((r, i) => {
            const on = r.key === current;
            return (
              <Pressable key={r.key} onPress={() => { rangeStore.set(r.key); router.back(); }} accessibilityRole="radio" accessibilityState={{ selected: on }}
                style={({ pressed }) => [s.row, i > 0 && s.divider, pressed && ui.pressed]}>
                <Text style={[s.label, on && { color: colors.plum, fontFamily: fonts.bold }]}>{r.label}</Text>
                <View style={[s.radio, on && s.radioOn]}>{on ? <Feather name="check" size={14} color={colors.white} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
        <T variant="small" style={{ color: colors.muted }}>Prototype: the charts use the same sample data for every range.</T>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 58 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  label: { fontFamily: fonts.medium, fontSize: 16, color: colors.ink },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.plum, borderColor: colors.plum },
});
