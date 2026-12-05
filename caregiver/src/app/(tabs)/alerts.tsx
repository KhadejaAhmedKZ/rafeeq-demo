import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, fonts, BOTTOM_SPACE } from '../../theme';
import { Icon, T, go } from '../../components/ui';
import { ALERT_SOURCE, ALERT_STYLE, ALERT_TABS, AlertTab, AppAlert, URGENCY, alerts, alertsStore, inTab, unreadCount } from '../../data/alerts';

function when(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const mins = Math.round((now.getTime() - d.getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const y = new Date(); y.setDate(now.getDate() - 1);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return time;
  if (d.toDateString() === y.toDateString()) return `Yesterday`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function AlertsScreen() {
  const list = alertsStore.use();
  const unread = unreadCount(list);
  const [tab, setTab] = useState<AlertTab>(() => (list.some((x) => x.needsAction) ? 'todo' : 'all'));
  const shown = list.filter((x) => inTab(x, tab)).sort((x, y) =>
    Number(y.needsAction) - Number(x.needsAction)
    || (x.needsAction ? (URGENCY[x.kind] ?? 3) - (URGENCY[y.kind] ?? 3) : 0)
    || y.at.localeCompare(x.at));
  const badge = (t: AlertTab) => (t === 'todo' ? list.filter((x) => x.needsAction).length : list.filter((x) => !x.read && inTab(x, t)).length);

  const open = (a: AlertProps['a']) => {
    alerts.markRead(a.id);
    if (a.href && !a.needsAction) go(a.href);
    else go(`/alert/${a.id}`);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: BOTTOM_SPACE, gap: 10 }} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.navigate('/messages' as never))} accessibilityLabel="Back" hitSlop={8} style={{ width: 36, height: 44, justifyContent: 'center' }}>
              <Feather name="chevron-left" size={28} color={colors.plum} />
            </Pressable>
            <T variant="h1">Alerts</T>
          </View>
          {unread > 0 ? <Pressable onPress={alerts.markAllRead} hitSlop={8}><Text style={s.link}>Mark all read</Text></Pressable> : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tabs} style={{ marginHorizontal: -20 }}>
          {ALERT_TABS.map((t) => {
            const on = tab === t.key;
            const n = t.key === 'all' ? 0 : badge(t.key);
            return (
              <Pressable key={t.key} onPress={() => setTab(t.key)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[s.tab, on && s.tabOn]}>
                <Text style={[s.tabText, on && { color: colors.white }]}>{t.label}</Text>
                {n > 0 ? <View style={[s.count, on && { backgroundColor: colors.white }]}><Text style={[s.countText, on && { color: colors.plum }]}>{n}</Text></View> : null}
              </Pressable>
            );
          })}
        </ScrollView>

        {shown.length === 0 ? (
          <View style={s.clear}>
            <Feather name="check-circle" size={20} color={colors.green} />
            <Text style={s.clearText}>{tab === 'todo' ? 'Nothing to do right now' : 'No alerts here'}</Text>
          </View>
        ) : shown.map((a) => <Row key={a.id} a={a} onPress={() => open(a)} strong={a.needsAction} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

type AlertProps = { a: AppAlert; onPress: () => void; strong?: boolean };

function Row({ a, onPress, strong }: AlertProps) {
  const st = ALERT_STYLE[a.kind];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${a.title}. ${a.body}`}
      style={({ pressed }) => [s.row, strong && { borderLeftWidth: 4, borderLeftColor: st.color }, pressed && { opacity: 0.7 }]}>
      <View style={[s.icon, { backgroundColor: st.bg }]}><Icon spec={{ set: st.set, name: st.icon }} size={19} color={st.color} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[s.title, !a.read && { fontFamily: fonts.bold }]} numberOfLines={1}>{a.title}</Text>
          {!a.read ? <View style={s.dot} /> : null}
        </View>
        <Text style={s.body} numberOfLines={1}>{a.resolved ?? a.body}</Text>
        <Text style={s.meta}>{ALERT_SOURCE[a.kind]} · {when(a.at)}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.purple },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingBottom: 4 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 16, borderRadius: 999, backgroundColor: colors.lav },
  tabOn: { backgroundColor: colors.plum },
  tabText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum },
  count: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  countText: { fontFamily: fonts.bold, fontSize: 11, color: colors.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, paddingVertical: 12, paddingHorizontal: 12 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { flexShrink: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  body: { fontFamily: fonts.body, fontSize: 13.5, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  clear: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.greenBg, borderRadius: 16, padding: 14 },
  clearText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.green },
});
