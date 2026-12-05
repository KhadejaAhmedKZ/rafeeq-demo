import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { T } from '../../components/ui';
import { EntrySummary, Notice, ScreenHeader, VideoPreview } from '../../components/diary';
import { diary, formatDateTime, typeInfo, useDiary } from '../../data/diary';

export default function DiaryEntryScreen() {
  const { id, saved } = useLocalSearchParams<{ id: string; saved?: string }>();
  const entries = useDiary();
  const entry = entries.find((e) => e.id === String(id));
  const toDiary = () => router.replace('/seizure-diary' as never);

  if (!entry) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
        <ScreenHeader title="Diary entry" onBack={toDiary} />
        <View style={{ padding: 20 }}><T>This entry was deleted.</T></View>
      </SafeAreaView>
    );
  }

  const when = formatDateTime(entry.startedAt);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Diary entry" onBack={saved ? toDiary : undefined} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: 40 }}>
        {saved ? <Notice tone="good" icon="check-circle" text="Saved to Lina's seizure diary. Dr. Aisha will see it in her next review." /> : null}
        <View style={{ gap: 2 }}>
          <Text style={s.h1}>{typeInfo(entry.type).clinical} seizure</Text>
          <T variant="small">{when.full}</T>
        </View>
        {entry.video ? <VideoPreview uri={entry.video.uri} height={210} /> : null}
        <EntrySummary entry={entry} />
        <Pressable onPress={() => router.push(`/contact-doctor?share=${entry.id}` as never)} style={({ pressed }) => [s.send, pressed && { opacity: 0.85 }]}>
          <Feather name="send" size={17} color={colors.white} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>Send to Dr. Aisha</Text>
        </Pressable>
        <Pressable onPress={() => { diary.remove(entry.id); toDiary(); }} style={({ pressed }) => [s.delete, pressed && { opacity: 0.7 }]}>
          <Feather name="trash-2" size={16} color={colors.red} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.red }}>Delete entry</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: fonts.heading, fontSize: 24, color: colors.ink },
  send: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 999, backgroundColor: colors.plum },
  delete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48 },
});
