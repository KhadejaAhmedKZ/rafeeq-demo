import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Card, Icon, T, styles as ui } from '../../components/ui';
import { Chip, FieldLabel, Notice, ScreenHeader, Segmented } from '../../components/diary';
import { DayField, Input, TimeField } from '../../components/forms';
import { BEFORE_OPTIONS, KIND_INFO, ReminderKind, Repeat, WEEKDAYS, reminders, remindersStore } from '../../data/reminders';
import { dateKey } from '../../data/store';
import { notificationsSupported } from '../../lib/notify';

const KINDS: ReminderKind[] = ['medication', 'appointment', 'refill', 'other'];
const OTHER_IDEAS = ['Bedtime routine', 'Fill in daily journal', 'Charge the monitoring phone', 'Pack rescue medicine for school'];

const DEFAULTS: Record<ReminderKind, { title: string; detail: string }> = {
  medication: { title: 'Levetiracetam', detail: '250 mg' },
  appointment: { title: 'Dr. Aisha Hassan', detail: 'Neurology clinic' },
  refill: { title: 'Levetiracetam refill', detail: '' },
  other: { title: '', detail: '' },
};

export default function ReminderEditor() {
  const params = useLocalSearchParams<{ id?: string; kind?: ReminderKind; title?: string }>();
  const existing = params.id ? remindersStore.get().find((r) => r.id === params.id) : undefined;
  const startKind = existing?.kind ?? params.kind;

  const [kind, setKind] = useState<ReminderKind | undefined>(startKind);
  const [title, setTitle] = useState(existing?.title ?? params.title ?? (startKind ? DEFAULTS[startKind].title : ''));
  const [detail, setDetail] = useState(existing?.detail ?? (startKind ? DEFAULTS[startKind].detail : ''));
  const [times, setTimes] = useState(existing?.times ?? (startKind === 'medication' ? [{ h: 8, m: 0 }, { h: 20, m: 0 }] : [{ h: 9, m: 0 }]));
  const [repeat, setRepeat] = useState<Repeat>(existing?.repeat ?? (startKind === 'appointment' || startKind === 'refill' ? 'once' : 'daily'));
  const [days, setDays] = useState<number[]>(existing?.days ?? [1, 2, 3, 4, 5]);
  const [day, setDay] = useState(existing?.date ? dateKey(new Date(existing.date)) : dateKey(new Date(Date.now() + 86400000)));
  const [before, setBefore] = useState<number[]>(existing?.remindBefore ?? [1440, 60]);
  const [saving, setSaving] = useState(false);

  const chooseKind = (k: ReminderKind) => {
    setKind(k);
    setTitle(params.title ?? DEFAULTS[k].title);
    setDetail(DEFAULTS[k].detail);
    setTimes(k === 'medication' ? [{ h: 8, m: 0 }, { h: 20, m: 0 }] : k === 'appointment' ? [{ h: 10, m: 0 }] : [{ h: 9, m: 0 }]);
    setRepeat(k === 'appointment' || k === 'refill' ? 'once' : 'daily');
  };

  const isOnce = kind === 'appointment' || kind === 'refill' || repeat === 'once';
  const dateIso = () => {
    const [y, mo, d] = day.split('-').map(Number);
    return new Date(y, mo - 1, d, times[0].h, times[0].m).toISOString();
  };
  const inPast = isOnce && new Date(dateIso()).getTime() < Date.now();
  const valid = !!kind && title.trim().length > 0 && times.length > 0 && !(repeat === 'days' && !isOnce && days.length === 0) && !inPast;

  const save = async () => {
    if (!valid || !kind) return;
    setSaving(true);
    await reminders.save({
      id: existing?.id, kind, title: title.trim(), detail: detail.trim(),
      times: isOnce ? [times[0]] : times,
      repeat: isOnce ? 'once' : repeat, days,
      date: isOnce ? dateIso() : undefined,
      remindBefore: kind === 'appointment' ? before : [],
      enabled: existing?.enabled ?? true,
    });
    router.back();
  };

  const titleLabel = kind === 'medication' ? 'Medicine' : kind === 'appointment' ? 'Appointment with' : kind === 'refill' ? 'Medicine to refill' : 'What to remind you about';
  const detailLabel = kind === 'medication' ? 'Dose' : kind === 'appointment' ? 'Where / what for' : 'Note (optional)';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title={existing ? 'Edit reminder' : 'New reminder'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Card>
            <FieldLabel title="What kind of reminder?" required />
            <View style={s.kindGrid}>
              {KINDS.map((k) => {
                const info = KIND_INFO[k];
                const on = kind === k;
                return (
                  <Pressable key={k} disabled={!!existing} onPress={() => chooseKind(k)} style={[s.kindTile, on && { borderColor: colors.plum, backgroundColor: colors.lav2 }, existing && !on && { opacity: 0.4 }]}>
                    <View style={[s.kindIcon, { backgroundColor: info.bg }]}><Icon spec={{ set: info.set, name: info.icon }} size={22} color={info.color} /></View>
                    <Text style={s.kindText}>{info.label}</Text>
                    {on ? <View style={s.check}><Feather name="check" size={12} color={colors.white} /></View> : null}
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {kind && (
            <>
              <Card style={{ gap: 12 }}>
                <View>
                  <FieldLabel title={titleLabel} required />
                  <Input value={title} onChangeText={setTitle} placeholder={kind === 'other' ? 'e.g. Bedtime routine' : ''} />
                </View>
                {kind === 'other' && !existing ? (
                  <View style={s.wrap}>{OTHER_IDEAS.map((t) => <Chip key={t} label={t} selected={title === t} onPress={() => setTitle(t)} />)}</View>
                ) : null}
                <View>
                  <FieldLabel title={detailLabel} />
                  <Input value={detail} onChangeText={setDetail} placeholder={kind === 'medication' ? 'e.g. 250 mg' : ''} />
                </View>
              </Card>

              {kind === 'other' && (
                <Card>
                  <FieldLabel title="How often?" required />
                  <Segmented options={[{ key: 'once' as Repeat, label: 'Once' }, { key: 'daily' as Repeat, label: 'Every day' }, { key: 'days' as Repeat, label: 'Some days' }]} value={repeat} onChange={setRepeat} />
                </Card>
              )}
              {kind === 'medication' && (
                <Card>
                  <FieldLabel title="How often?" required />
                  <Segmented options={[{ key: 'daily' as Repeat, label: 'Every day' }, { key: 'days' as Repeat, label: 'Some days' }]} value={repeat} onChange={setRepeat} />
                </Card>
              )}

              {!isOnce && repeat === 'days' && (
                <Card>
                  <FieldLabel title="On which days?" required />
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {WEEKDAYS.map((w, i) => {
                      const on = days.includes(i);
                      return (
                        <Pressable key={w} onPress={() => setDays(on ? days.filter((x) => x !== i) : [...days, i].sort())} style={[s.dayBtn, on && { backgroundColor: colors.plum, borderColor: colors.plum }]}>
                          <Text style={[s.dayText, on && { color: colors.white }]}>{w.slice(0, 2)}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </Card>
              )}

              {isOnce && (
                <Card>
                  <FieldLabel title={kind === 'appointment' ? 'Appointment day' : kind === 'refill' ? 'Remind me on' : 'Day'} required />
                  <DayField value={day} onChange={setDay} days={60} />
                </Card>
              )}

              <Card style={{ gap: 10 }}>
                <FieldLabel title={kind === 'appointment' ? 'Appointment time' : isOnce ? 'Time' : times.length > 1 ? 'Times' : 'Time'} required />
                {(isOnce ? times.slice(0, 1) : times).map((t, i) => (
                  <TimeField key={i} value={t} onChange={(v) => setTimes(times.map((x, j) => (j === i ? v : x)))}
                    onRemove={!isOnce && times.length > 1 ? () => setTimes(times.filter((_, j) => j !== i)) : undefined} />
                ))}
                {!isOnce && (
                  <Pressable onPress={() => setTimes([...times, { h: 12, m: 0 }])} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 }}>
                    <Feather name="plus-circle" size={18} color={colors.purple} />
                    <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.purple }}>Add another time</Text>
                  </Pressable>
                )}
                {inPast ? <Notice tone="danger" icon="alert-circle" text="That time has already passed. Pick a later day or time." /> : null}
              </Card>

              {kind === 'appointment' && (
                <Card>
                  <FieldLabel title="Remind me" hint="You can pick more than one" />
                  <View style={s.wrap}>
                    {BEFORE_OPTIONS.map((o) => <Chip key={o.key} label={o.label} selected={before.includes(o.key)} onPress={() => setBefore(before.includes(o.key) ? before.filter((x) => x !== o.key) : [...before, o.key])} />)}
                  </View>
                </Card>
              )}

              {!notificationsSupported ? <Notice tone="info" icon="smartphone" text="On the phone app this sends a notification at the chosen time." /> : null}

              {existing && (
                <Pressable onPress={async () => { await reminders.remove(existing.id); router.back(); }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46 }}>
                  <Feather name="trash-2" size={16} color={colors.red} />
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.red }}>Delete reminder</Text>
                </Pressable>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={s.footer}>
        {!valid ? <T variant="small" style={{ textAlign: 'center', marginBottom: 8 }}>Answer the questions marked <Text style={{ color: colors.red }}>*</Text> to save</T> : null}
        <Pressable onPress={save} disabled={!valid || saving} style={({ pressed }) => [s.saveBtn, (!valid || saving) && { backgroundColor: colors.lavDark }, pressed && ui.pressed]}>
          <Feather name="check" size={18} color={colors.white} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>{existing ? 'Save changes' : 'Save reminder'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  kindGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kindTile: { width: '47%', flexGrow: 1, borderRadius: 18, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.bg, padding: 14, gap: 8 },
  kindIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  kindText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  check: { position: 'absolute', top: 10, right: 10, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayBtn: { flex: 1, height: 42, borderRadius: 12, borderWidth: 1, borderColor: colors.lavDark, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  saveBtn: { height: 52, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
