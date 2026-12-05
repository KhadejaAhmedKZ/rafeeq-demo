import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, shadow } from '../theme';
import { T, go, styles as ui } from '../components/ui';
import { ScreenHeader } from '../components/diary';
import { TopicArt } from '../components/illustrations';
import { moreTopics } from '../data/mock';

export default function MoreTopics() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="More topics" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12, paddingBottom: 40 }}>
        <T variant="small" style={{ fontSize: 14 }}>Optional modules to learn more about living with epilepsy.</T>
        {moreTopics.map((t) => (
          <Pressable key={t.id} onPress={() => go(`/module/${t.id}`)} accessibilityRole="button" accessibilityLabel={`${t.title}, ${t.minutes} minutes`}
            style={({ pressed }) => [s.row, shadow, pressed && ui.pressed]}>
            <View style={s.thumb}><TopicArt kind={t.image} height={76} /></View>
            <View style={{ flex: 1, gap: 6, paddingVertical: 10 }}>
              <Text style={s.title}>{t.title}</Text>
              <View style={s.meta}><Feather name="clock" size={14} color={colors.muted} /><T variant="small">{t.minutes} min</T></View>
            </View>
            <Feather name="chevron-right" size={20} color={colors.muted} style={{ marginRight: 12 }} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  thumb: { width: 104, height: 76, overflow: 'hidden' },
  title: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: colors.ink },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
