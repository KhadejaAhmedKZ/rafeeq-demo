import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Card, Icon, T, styles as ui } from '../../components/ui';
import { Notice, ScreenHeader } from '../../components/diary';
import { Toggle } from '../../components/forms';
import { KIND_INFO, Reminder, ReminderKind, describeSchedule, doseKey, doseStore, occursOn, reminders, remindersStore } from '../../data/reminders';
import { fmtTime } from '../../data/store';
import { notificationsAllowed, notificationsSupported } from '../../lib/notify';

const ORDER: ReminderKind[] = ['medication', 'appointment', 'refill', 'other'];

export default function RemindersScreen() {
  const list = remindersStore.use();
  const doses = doseStore.use();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => { notificationsAllowed(false).then(setAllowed); }, []);

  const today = new Date();
  const nowMin = today.getHours() * 60 + today.getMinutes();
  const todayItems = list
    .filter((r) => occursOn(r, today))
    .flatMap((r) => (r.repeat === 'once' && r.date ? [{ r, t: { h: new Date(r.date).getHours(), m: new Date(r.date).getMinutes() } }] : r.times.map((t) => ({ r, t }))))
    .sort((a, b) => a.t.h * 60 + a.t.m - (b.t.h * 60 + b.t.m));

  const mark = (r: Reminder, t: { h: number; m: number }, v?: 'taken' | 'skipped') =>
    doseStore.set((m) => { const k = doseKey(r.id, today, t); const n = { ...m }; if (v) n[k] = v; else delete n[k]; return n; });

  const enable = async () => {
    const ok = await notificationsAllowed(true);
    setAllowed(ok);
    if (ok) await reminders.rescheduleAll();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Reminders" right={
        <Pressable onPress={() => router.push('/reminders/new' as never)} accessibilityLabel="Add reminder" hitSlop={8}><Feather name="plus" size={26} color={colors.plum} /></Pressable>
      } />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: 110 }}>
        {!notificationsSupported ? (
          <Notice tone="info" icon="smartphone" text="On the phone app, these reminders pop up as notifications. In the browser preview they're listed here only." />
        ) : allowed === false ? (
          <Pressable onPress={enable}><Notice tone="danger" icon="bell-off" text="Notifications are off, so reminders can't reach you. Tap to turn them on." /></Pressable>
        ) : null}

        {/* Today */}
        <Card style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={s.h2}>Today</Text>
            <T variant="small">{today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</T>
          </View>
          {todayItems.length === 0 ? <T variant="small">Nothing scheduled today.</T> : todayItems.map(({ r, t }, i) => {
            const k = KIND_INFO[r.kind];
            const status = doses[doseKey(r.id, today, t)];
            const due = t.h * 60 + t.m <= nowMin;
            return (
              <View key={`${r.id}-${i}`} style={[s.todayRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                <Text style={[s.time, due && !status && r.kind === 'medication' && { color: colors.amber }]}>{fmtTime(t.h, t.m)}</Text>
                <View style={[s.kindDot, { backgroundColor: k.bg }]}><Icon spec={{ set: k.set, name: k.icon }} size={16} color={k.color} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.title} numberOfLines={1}>{r.title}</Text>
                  {r.detail ? <T variant="small" numberOfLines={1}>{r.detail}</T> : null}
                </View>
                {r.kind === 'medication' ? (
                  status ? (
                    <Pressable onPress={() => mark(r, t)} style={[s.status, { backgroundColor: status === 'taken' ? colors.greenBg : colors.amberBg }]}>
                      <Feather name={status === 'taken' ? 'check' : 'skip-forward'} size={13} color={status === 'taken' ? colors.green : colors.amber} />
                      <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: status === 'taken' ? colors.green : colors.amber }}>{status === 'taken' ? 'Given' : 'Skipped'}</Text>
                    </Pressable>
                  ) : due ? (
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <Pressable onPress={() => mark(r, t, 'skipped')} style={s.skipBtn}><Text style={s.skipText}>Skip</Text></Pressable>
                      <Pressable onPress={() => mark(r, t, 'taken')} style={s.takeBtn}><Text style={s.takeText}>Given</Text></Pressable>
                    </View>
                  ) : <T variant="small">Upcoming</T>
                ) : <T variant="small">{due ? 'Done' : 'Upcoming'}</T>}
              </View>
            );
          })}
        </Card>

        {ORDER.map((kind) => {
          const items = list.filter((r) => r.kind === kind);
          if (!items.length) return null;
          const k = KIND_INFO[kind];
          return (
            <View key={kind} style={{ gap: 8 }}>
              <Text style={s.section}>{k.label}</Text>
              {items.map((r) => (
                <Card key={r.id} onPress={() => router.push(`/reminders/new?id=${r.id}` as never)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, !r.enabled && { opacity: 0.6 }]}>
                  <View style={[s.kindTile, { backgroundColor: k.bg }]}><Icon spec={{ set: k.set, name: k.icon }} size={20} color={k.color} /></View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={s.title}>{r.title}{r.detail && kind === 'medication' ? ` · ${r.detail}` : ''}</Text>
                    <T variant="small">{describeSchedule(r)}</T>
                  </View>
                  <Toggle value={r.enabled} onChange={() => reminders.toggle(r.id)} label={`${r.title} reminder`} />
                </Card>
              ))}
            </View>
          );
        })}
      </ScrollView>

      <View style={s.fabWrap}>
        <Pressable onPress={() => router.push('/reminders/new' as never)} style={({ pressed }) => [s.fab, pressed && ui.pressed]}>
          <Feather name="plus" size={20} color={colors.white} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>Add reminder</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h2: { fontFamily: fonts.heading, fontSize: 18, color: colors.ink },
  section: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink, marginTop: 4 },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  time: { width: 66, fontFamily: fonts.semibold, fontSize: 13, color: colors.ink },
  kindDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  kindTile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  takeBtn: { backgroundColor: colors.plum, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  takeText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.white },
  skipBtn: { borderWidth: 1.5, borderColor: colors.lavDark, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  skipText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.muted },
  fabWrap: { position: 'absolute', left: 20, right: 20, bottom: 28 },
  fab: { height: 54, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
