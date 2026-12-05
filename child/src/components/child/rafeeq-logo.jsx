/**
 * Placeholder logo: the star buddy with "Rafeeq / رفيق".
 * Swap for the real logo artwork when it's ready (assets/images/).
 */
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

import { StarBuddy } from './star-buddy';

export function RafeeqLogo({ size = 120 }) {
  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel="Rafeeq رفيق">
      <StarBuddy size={size} />
      <Text style={[styles.latin, { fontSize: size * 0.36 }]}>Rafeeq</Text>
      <Text style={[styles.arabic, { fontSize: size * 0.3 }]}>رفيق</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  latin: { fontFamily: 'Baloo-800', color: colors.primaryDark, lineHeight: undefined },
  arabic: { fontFamily: 'Baloo-700', color: colors.primary, marginTop: -6 },
});
