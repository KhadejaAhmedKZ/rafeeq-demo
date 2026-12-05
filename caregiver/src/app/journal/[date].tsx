import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Feather } from '../../lib/icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Card, T, styles as ui } from '../../components/ui';
import { Chip, FieldLabel, ScreenHeader, Segmented, Stepper } from '../../components/diary';
import { Input, Toggle } from '../../components/forms';
import { ACTIVITY, DAY_TRIGGERS, DoseStatus, JournalEntry, MOODS, SIDE_EFFECTS, blankEntry, journal, journalStore } from '../../data/journal';
import { formatDateTime, formatDuration, useDiary } from '../../data/diary';
import { doseKey, doseStore, remindersStore } from '../../data/reminders';
import { dateKey } from '../../data/store';

const DOSE_OPTIONS: { key: DoseStatus; label: string }[] = [
  { key: 'taken', label: 'Given on time' },
  { key: 'late', label: 'Given late' },
  { key: 'missed', label: 'Missed' },
];

const toggle = (l: string[], k: string) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]);

export default function JournalDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const key = String(date);
  const existing = journalStore.get()[key];
  const isToday = key === dateKey(new Date());

  // Pre-fill today's doses from the Reminders screen, if they were ticked there.
  const prefill = (): JournalEntry => {
    const e = blankEntry(key);
    if (isToday) {
      const med = remindersStore.get().find((r) => r.kind === 'medication');
      const doses = doseStore.get();
      if (med) {
        const am = doses[doseKey(med.id, new Date(), med.times[0])];
        const pm = med.times[1] ? doses[doseKey(med.id, new Date(), med.times[1])] : undefined;
        e.meds = { am: am === 'taken' ? 'taken' : am === 'skipped' ? 'missed' : undefined, pm: pm === 'taken' ? 'taken' : pm === 'skipped' ? 'missed' : undefined };
      }
    }
    return e;
  };

  const [e, setE] = useState<JournalEntry>(existing ?? prefill());
  const set = (patch: Partial<JournalEntry>) => setE((p) => ({ ...p, ...patch }));
  const seizures = useDiary().filter((x) => dateKey(new Date(x.startedAt)) === key);

  const d = new Date(key + 'T12:00:00');
  const dayLabel = isToday ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const valid = e.mood > 0;

  const save = () => {
    if (!valid) return;
    journal.save(e);
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title={dayLabel} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Card>
            <FieldLabel title="How was Lina's mood?" required />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {MOODS.map((m) => {
                const on = e.mood === m.v;
                return (
                  <Pressable key={m.v} onPress={() => set({ mood: m.v })} style={[s.mood, on && { backgroundColor: colors.plum }]} accessibilityLabel={m.label} accessibilityState={{ selected: on }}>
                    <MaterialCommunityIcons name={m.icon as never} size={30} color={on ? colors.white : colors.plum} />
                    <Text style={[s.moodText, on && { color: colors.white }]}>{m.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={{ gap: 12 }}>
            <FieldLabel title="Sleep last night" hint="Lina's goal is 9 hours or more" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Stepper value={e.sleepHours} onChange={(v) => set({ sleepHours: Math.round(v * 2) / 2 })} min={0} max={16} step={0.5} unit="hours" />
              {e.sleepHours < 9 ? <View style={s.warn}><Feather name="alert-circle" size={13} color={colors.amber} /><Text style={s.warnText}>Under 9 h</Text></View> : null}
            </View>
            <Segmented options={[{ key: 'good' as const, label: 'Slept well' }, { key: 'ok' as const, label: 'Okay' }, { key: 'poor' as const, label: 'Slept badly' }]} value={e.sleepQuality} onChange={(v) => set({ sleepQuality: v })} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <T style={{ flex: 1 }}>Woke up during the night</T>
              <Toggle value={e.wokeAtNight} onChange={(v) => set({ wokeAtNight: v })} label="Woke up during the night" />
            </View>
          </Card>

          <Card style={{ gap: 12 }}>
            <FieldLabel title="Medicine" hint="Levetiracetam 250 mg" />
            {(['am', 'pm'] as const).map((slot) => (
              <View key={slot} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Feather name={slot === 'am' ? 'sun' : 'moon'} size={15} color={colors.plum} />
                  <Text style={s.sub}>{slot === 'am' ? 'Morning dose' : 'Evening dose'}</Text>
                </View>
                <Segmented options={DOSE_OPTIONS} value={e.meds[slot]} onChange={(v) => set({ meds: { ...e.meds, [slot]: v } })} />
              </View>
            ))}
          </Card>

          <Card style={{ gap: 10 }}>
            <FieldLabel title="Seizures" hint="From the seizure diary" />
            {seizures.length === 0 ? <T variant="small">No seizures logged for this day.</T> : seizures.map((x) => (
              <Pressable key={x.id} onPress={() => router.push(`/seizure-diary/${x.id}` as never)} style={s.seizureRow}>
                <Feather name="activity" size={15} color={colors.red} />
                <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.ink }}>{formatDateTime(x.startedAt).time} · {formatDuration(x.durationSec)}</Text>
                <Feather name="chevron-right" size={16} color={colors.muted} />
              </Pressable>
            ))}
            <Pressable onPress={() => router.push('/seizure-diary/new' as never)} style={({ pressed }) => [s.outline, pressed && ui.pressed]}>
              <Feather name="plus" size={16} color={colors.plum} /><Text style={s.outlineText}>Log a seizure</Text>
            </Pressable>
          </Card>

          <Card>
            <FieldLabel title="Anything that could affect seizures?" hint="Tick anything that happened today" />
            <View style={s.wrap}>{DAY_TRIGGERS.map((t) => <Chip key={t.key} label={t.label} icon={t.icon} selected={e.triggers.includes(t.key)} onPress={() => set({ triggers: toggle(e.triggers, t.key) })} />)}</View>
          </Card>

          <Card>
            <FieldLabel title="Possible side effects" hint="Helps Dr. Aisha adjust the medicine" />
            <View style={s.wrap}>{SIDE_EFFECTS.map((t) => <Chip key={t.key} label={t.label} selected={e.sideEffects.includes(t.key)} onPress={() => set({ sideEffects: toggle(e.sideEffects, t.key) })} />)}</View>
          </Card>

          <Card>
            <FieldLabel title="Activity" />
            <Segmented options={ACTIVITY} value={e.activity} onChange={(v) => set({ activity: v })} />
          </Card>

          <Card>
            <FieldLabel title="Notes" />
            <Input value={e.notes} onChangeText={(t) => set({ notes: t })} multiline placeholder="e.g. school trip, new food, seemed tired after lunch" />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={s.footer}>
        {!valid ? <T variant="small" style={{ textAlign: 'center', marginBottom: 8 }}>Choose Lina's mood to save</T> : null}
        <Pressable onPress={save} disabled={!valid} style={({ pressed }) => [s.saveBtn, !valid && { backgroundColor: colors.lavDark }, pressed && ui.pressed]}>
          <Feather name="check" size={18} color={colors.white} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>{existing ? 'Save changes' : 'Save journal'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  mood: { width: '19%', alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.lav2 },
  moodText: { fontFamily: fonts.semibold, fontSize: 10.5, color: colors.plum },
  sub: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  warn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.amberBg, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  warnText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.amber },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  seizureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: colors.redBg },
  outline: { height: 44, borderRadius: 999, borderWidth: 1.5, borderColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  outlineText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  saveBtn: { height: 52, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
