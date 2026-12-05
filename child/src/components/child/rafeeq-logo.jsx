/**
 * Rafeeq logo: the brand mark (brain + R with a heart, same as the caregiver
 * app and doctor dashboard) with "Rafeeq / رفيق".
 */
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

const MARK = require('../../../assets/images/rafeeq-logo.png');

export function RafeeqLogo({ size = 120 }) {
  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel="Rafeeq رفيق">
      <Image source={MARK} style={{ width: size, height: size * (492 / 524) }} resizeMode="contain" />
      <Text style={[styles.latin, { fontSize: size * 0.36 }]}>Rafeeq</Text>
      <Text style={[styles.arabic, { fontSize: size * 0.3 }]}>رفيق</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  latin: { fontFamily: 'Baloo-800', color: colors.primaryDark, lineHeight: undefined, marginTop: 6 },
  arabic: { fontFamily: 'Baloo-700', color: colors.primary, marginTop: -6 },
});
