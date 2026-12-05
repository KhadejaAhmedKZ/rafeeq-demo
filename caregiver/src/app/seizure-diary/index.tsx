import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Card, MED_ICON, Icon, T, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { formatDateTime, formatDuration, typeInfo, useDiary } from '../../data/diary';

export default function SeizureDiary() {
  const entries = useDiary();
  const withVideo = entries.filter((e) => e.video).length;
  const rescue = entries.filter((e) => e.rescue.given).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Seizure diary" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: 110 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Summary value={String(entries.length)} label="Logged" />
          <Summary value={String(withVideo)} label="With video" />
          <Summary value={String(rescue)} label="Rescue med" />
        </View>

        {entries.length === 0 ? (
          <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 28 }}>
            <Feather name="book-open" size={28} color={colors.plum} />
            <Text style={s.title}>No seizures logged yet</Text>
            <T variant="small" style={{ textAlign: 'center' }}>Each entry you log is shared with Lina's care team.</T>
          </Card>
        ) : entries.map((e) => {
          const when = formatDateTime(e.startedAt);
          return (
            <Card key={e.id} onPress={() => router.push(`/seizure-diary/${e.id}` as never)} style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={s.dateTile}>
                  <Text style={s.dateDay}>{new Date(e.startedAt).getDate()}</Text>
                  <Text style={s.dateMon}>{new Date(e.startedAt).toLocaleDateString('en-GB', { month: 'short' })}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.title}>{typeInfo(e.type).clinical}</Text>
                  <T variant="small">{when.day} · {when.time} · {formatDuration(e.durationSec)}</T>
                </View>
                <Feather name="chevron-right" size={20} color={colors.muted} />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {e.video ? <Tag icon={<Feather name="video" size={12} color={colors.plum} />} text="Video" /> : null}
                {e.rescue.given ? <Tag icon={<Icon spec={MED_ICON} size={12} color={colors.red} />} text="Rescue med" danger /> : null}
                {e.durationSec >= 300 ? <Tag icon={<Feather name="alert-triangle" size={12} color={colors.red} />} text="5 min+" danger /> : null}
                <Tag icon={<Feather name="activity" size={12} color={colors.plum} />} text={`Recovery ${e.recoveryMin} min`} />
                <Tag icon={<Feather name={e.source === 'phone' ? 'smartphone' : 'edit-3'} size={12} color={colors.plum} />} text={e.source === 'phone' ? 'Detected by phone' : 'Logged by you'} />
              </View>
            </Card>
          );
        })}
      </ScrollView>

      <View style={s.fabWrap}>
        <Pressable onPress={() => router.push('/seizure-diary/new' as never)} style={({ pressed }) => [s.fab, pressed && ui.pressed]}>
          <Feather name="plus" size={20} color={colors.white} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>Log a seizure</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Summary({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.summary}>
      <Text style={{ fontFamily: fonts.headingBold, fontSize: 22, color: colors.ink }}>{value}</Text>
      <T variant="small">{label}</T>
    </View>
  );
}

function Tag({ icon, text, danger }: { icon: React.ReactNode; text: string; danger?: boolean }) {
  return (
    <View style={[s.tag, danger && { backgroundColor: colors.redBg }]}>
      {icon}
      <Text style={[s.tagText, danger && { color: colors.red }]}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  summary: { flex: 1, backgroundColor: colors.lav, borderRadius: 16, padding: 12, gap: 2 },
  dateTile: { width: 48, height: 52, borderRadius: 14, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontFamily: fonts.headingBold, fontSize: 18, color: colors.plum, lineHeight: 22 },
  dateMon: { fontFamily: fonts.semibold, fontSize: 11, color: colors.plum },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.lav2, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  tagText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.plum },
  fabWrap: { position: 'absolute', left: 20, right: 20, bottom: 28 },
  fab: { height: 54, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
