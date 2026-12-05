import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Feather } from '../../lib/icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Card, T, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { JournalEntry, MOODS, SIDE_EFFECTS, journalStore } from '../../data/journal';
import { useDiary } from '../../data/diary';
import { dateKey } from '../../data/store';

export default function JournalList() {
  const map = journalStore.use();
  const diaryEntries = useDiary();
  const todayKey = dateKey(new Date());
  const today = map[todayKey];
  const days = Object.values(map).filter((e) => e.date !== todayKey).sort((a, b) => b.date.localeCompare(a.date));
  const week = Object.values(map).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const seizuresOn = (key: string) => diaryEntries.filter((e) => dateKey(new Date(e.startedAt)) === key).length;

  const avgSleep = week.length ? week.reduce((a, e) => a + e.sleepHours, 0) / week.length : 0;
  const missed = week.reduce((a, e) => a + (e.meds.am === 'missed' ? 1 : 0) + (e.meds.pm === 'missed' ? 1 : 0), 0);
  const avgMood = week.length ? week.reduce((a, e) => a + e.mood, 0) / week.length : 0;
  const shortNights = week.filter((e) => e.sleepHours < 9).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Daily journal" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: 40 }}>
        {/* Today */}
        <Card onPress={() => router.push(`/journal/${todayKey}` as never)} style={{ gap: 12, backgroundColor: today ? colors.card : colors.plum, borderColor: today ? colors.border : colors.plum }}>
          {today ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <MoodIcon v={today.mood} size={34} />
              <View style={{ flex: 1 }}>
                <Text style={s.title}>Today is filled in</Text>
                <T variant="small">Mood {MOODS.find((m) => m.v === today.mood)?.label.toLowerCase()} · slept {today.sleepHours} h · tap to edit</T>
              </View>
              <Feather name="edit-2" size={18} color={colors.plum} />
            </View>
          ) : (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={s.todayIcon}><Feather name="book-open" size={22} color={colors.plum} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.title, { color: colors.white }]}>How was Lina's day?</Text>
                  <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.lav }}>About 1 minute: mood, sleep, medicine, anything unusual</Text>
                </View>
              </View>
              <View style={s.ctaBtn}><Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.plum }}>Fill in today</Text><Feather name="arrow-right" size={17} color={colors.plum} /></View>
            </>
          )}
        </Card>

        {/* Week summary */}
        <Text style={s.section}>Last 7 days</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Stat icon="moon" value={`${avgSleep.toFixed(1)} h`} label="Avg. sleep" warn={shortNights > 0} sub={shortNights ? `${shortNights} short night${shortNights > 1 ? 's' : ''}` : 'All 9 h+'} />
          <Stat icon="x-circle" value={String(missed)} label="Missed doses" warn={missed > 0} sub={missed ? 'Check reminders' : 'None missed'} />
          <Stat icon="smile" value={avgMood ? (MOODS.find((m) => m.v === Math.round(avgMood))?.label ?? '-') : '-'} label="Usual mood" />
        </View>

        {/* Days */}
        <Text style={s.section}>Past days</Text>
        {days.map((e) => <DayRow key={e.date} e={e} seizures={seizuresOn(e.date)} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

export function MoodIcon({ v, size = 24 }: { v: number; size?: number }) {
  const m = MOODS.find((x) => x.v === v);
  const color = v <= 2 ? colors.amber : v === 3 ? colors.muted : colors.green;
  return <MaterialCommunityIcons name={(m?.icon ?? 'emoticon-neutral-outline') as never} size={size} color={color} />;
}

function Stat({ icon, value, label, sub, warn }: { icon: string; value: string; label: string; sub?: string; warn?: boolean }) {
  return (
    <View style={s.stat}>
      <Feather name={icon as never} size={16} color={warn ? colors.amber : colors.plum} />
      <Text style={s.statValue}>{value}</Text>
      <T variant="small">{label}</T>
      {sub ? <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: warn ? colors.amber : colors.muted }}>{sub}</Text> : null}
    </View>
  );
}

function DayRow({ e, seizures }: { e: JournalEntry; seizures: number }) {
  const d = new Date(e.date + 'T12:00:00');
  const doseColor = (st?: string) => (st === 'taken' ? colors.green : st === 'late' ? colors.amber : st === 'missed' ? colors.red : colors.border);
  return (
    <Pressable onPress={() => router.push(`/journal/${e.date}` as never)} style={({ pressed }) => [s.row, pressed && ui.pressed]}>
      <View style={s.dateTile}>
        <Text style={s.dateDay}>{d.getDate()}</Text>
        <Text style={s.dateMon}>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</Text>
      </View>
      <MoodIcon v={e.mood} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={[s.rowMeta, e.sleepHours < 9 && { color: colors.amber }]}><Feather name="moon" size={12} /> {e.sleepHours} h</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <View style={[s.dose, { backgroundColor: doseColor(e.meds.am) }]} />
            <View style={[s.dose, { backgroundColor: doseColor(e.meds.pm) }]} />
            <Text style={s.rowMeta}> doses</Text>
          </View>
          {seizures ? <View style={s.seizure}><Text style={{ fontFamily: fonts.semibold, fontSize: 11, color: colors.red }}>{seizures} seizure</Text></View> : null}
        </View>
        {e.sideEffects.length ? <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.muted }} numberOfLines={1}>{e.sideEffects.map((k) => SIDE_EFFECTS.find((x) => x.key === k)?.label).join(', ')}</Text> : null}
      </View>
      <Feather name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  section: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink, marginTop: 4 },
  todayIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  ctaBtn: { height: 46, borderRadius: 999, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 12, gap: 2 },
  statValue: { fontFamily: fonts.headingBold, fontSize: 18, color: colors.ink, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 12 },
  dateTile: { width: 44, height: 48, borderRadius: 12, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontFamily: fonts.headingBold, fontSize: 17, color: colors.plum, lineHeight: 20 },
  dateMon: { fontFamily: fonts.semibold, fontSize: 10.5, color: colors.plum },
  rowMeta: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.ink },
  dose: { width: 10, height: 10, borderRadius: 5 },
  seizure: { backgroundColor: colors.redBg, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 2 },
});
