import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { T } from './ui';

export function ComingSoon({ title, showBack = true }: { title: string; showBack?: boolean }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={s.header}>
        {showBack ? (
          <Pressable accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/' as never))} style={s.back} hitSlop={8}>
            <Feather name="chevron-left" size={26} color={colors.ink} />
          </Pressable>
        ) : <View style={s.back} />}
        <Text style={s.title} numberOfLines={1}>{title}</Text>
        <View style={s.back} />
      </View>

      <View style={s.body}>
        <View style={s.art}>
          <Svg width={180} height={180} style={StyleSheet.absoluteFill}>
            <Circle cx={90} cy={90} r={88} fill="#EFE3F8" />
            <Circle cx={90} cy={90} r={64} fill="#E6D4F4" />
            <Circle cx={90} cy={90} r={40} fill="#DAC3EE" />
          </Svg>
          <Feather name="clock" size={40} color={colors.plum} />
        </View>
        <Text style={s.soon}>Coming soon</Text>
        <T style={{ textAlign: 'center', color: colors.muted, maxWidth: 280 }}>
          We're still building the {title} screen. It will be available in the next version of Rafeeq.
        </T>
        {showBack ? (
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/' as never))} style={({ pressed }) => [s.btn, pressed && { opacity: 0.8 }]}>
            <Feather name="arrow-left" size={18} color={colors.white} />
            <Text style={s.btnText}>Go back</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.heading, fontSize: 19, color: colors.ink },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 32, paddingBottom: 120 },
  art: { width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  soon: { fontFamily: fonts.heading, fontSize: 26, color: colors.ink },
  btn: { marginTop: 10, height: 52, paddingHorizontal: 28, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', gap: 10 },
  btnText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.white },
});
