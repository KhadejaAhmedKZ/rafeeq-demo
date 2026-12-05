import React from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, BOTTOM_SPACE } from '../../theme';
import { T, go } from '../../components/ui';
import { RafeeqOrb } from '../../components/RafeeqOrb';
import { careTeam, messagesSeenStore, messagesStore, pendingCount, unreadMessages } from '../../data/messages';
import { askStore } from '../../data/ask';
import { alertsStore, unreadCount } from '../../data/alerts';

function when(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const mins = Math.round((now.getTime() - d.getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const y = new Date(); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function Thread({ avatar, title, sub, preview, time, unread, onPress }: {
  avatar: React.ReactNode; title: string; sub?: string; preview: string; time?: string; unread?: number; onPress: () => void;
}) {
  const bold = !!unread;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.thread, pressed && { opacity: 0.7 }]}>
      {avatar}
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={s.title} numberOfLines={1}>{title}</Text>
          {time ? <Text style={[s.time, bold && { color: colors.plum, fontFamily: fonts.semibold }]}>{time}</Text> : null}
        </View>
        {sub ? <Text style={s.sub}>{sub}</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={[s.preview, bold && { color: colors.ink, fontFamily: fonts.medium }]} numberOfLines={2}>{preview}</Text>
          {unread ? <View style={s.badge}><Text style={s.badgeText}>{unread}</Text></View> : null}
        </View>
      </View>
    </Pressable>
  );
}

export default function MessagesScreen() {
  const list = messagesStore.use();
  const seen = messagesSeenStore.use();
  const askList = askStore.use();
  const alertList = alertsStore.use();

  const lastMsg = list[list.length - 1];
  const fromName = (f: string) => (f === 'me' ? 'You' : f === 'doctor' ? careTeam.doctor.short : careTeam.nurse.short);
  const unread = unreadMessages(list, seen);
  const waiting = pendingCount(list);

  const lastQ = [...askList].reverse().find((m) => m.from === 'me');

  const newAlerts = unreadCount(alertList);
  const latestAlert = [...alertList].sort((a, b) => b.at.localeCompare(a.at))[0];

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: BOTTOM_SPACE, gap: 14 }} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <T variant="h1">Messages</T>
          <Pressable onPress={() => go('/contact-doctor')} accessibilityLabel="New message to the care team" style={s.newBtn}>
            <Feather name="edit-3" size={18} color={colors.white} />
          </Pressable>
        </View>

        <Text style={s.section}>Care team</Text>
        <View style={s.card}>
          <Thread
            avatar={<Image source={require('../../../assets/images/doctor.png')} style={s.avatar} />}
            title={careTeam.doctor.name}
            sub={`${careTeam.doctor.role} · with ${careTeam.nurse.short}`}
            preview={lastMsg ? `${fromName(lastMsg.from)}: ${lastMsg.text}` : 'Send a message to the care team'}
            time={lastMsg ? when(lastMsg.at) : undefined}
            unread={unread}
            onPress={() => go('/contact-doctor')}
          />
          {waiting > 0 ? (
            <View style={s.waiting}>
              <Feather name="clock" size={13} color={colors.muted} />
              <Text style={s.waitingText}>{waiting} question waiting for a reply · usually {careTeam.replyTime}</Text>
            </View>
          ) : null}
        </View>

        <Text style={s.section}>Rafeeq</Text>
        <View style={s.card}>
          <Thread
            avatar={<View style={[s.avatar, s.orbBg]}><RafeeqOrb size={44} showBase={false} animate={false} /></View>}
            title="Ask Rafeeq"
            sub="Answers from the verified training content"
            preview={lastQ ? `You asked: ${lastQ.text}` : 'Ask about seizures, medicine, sleep or daily life'}
            onPress={() => go('/ask')}
          />
          <View style={s.divider} />
          <Thread
            avatar={<View style={[s.avatar, s.bellBg]}><Feather name="bell" size={22} color={colors.plum} /></View>}
            title="Alerts and updates"
            sub="Seizure alerts, reminders and doctor updates"
            preview={latestAlert ? latestAlert.title : 'No alerts yet'}
            time={latestAlert ? when(latestAlert.at) : undefined}
            unread={newAlerts}
            onPress={() => go('/alerts')}
          />
        </View>

        <View style={s.callRow}>
          <Pressable onPress={() => Linking.openURL(`tel:${careTeam.clinic.phone}`).catch(() => {})} style={[s.call, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="phone" size={16} color={colors.plum} />
            <Text style={[s.callText, { color: colors.plum }]}>Call clinic</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL('tel:998').catch(() => {})} style={[s.call, { backgroundColor: colors.redBg, borderColor: colors.redBg }]}>
            <Feather name="phone-call" size={16} color={colors.red} />
            <Text style={[s.callText, { color: colors.red }]}>Emergency 998</Text>
          </Pressable>
        </View>
        <Text style={s.footnote}>{careTeam.clinic.name} · {careTeam.clinic.hours}. For a seizure over 5 minutes, call 998, don't send a message.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  newBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  section: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted, marginBottom: -6, marginTop: 4 },
  card: { backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 },
  thread: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  orbBg: { backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center' },
  bellBg: { backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: fonts.semibold, fontSize: 15.5, color: colors.ink },
  time: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  preview: { flex: 1, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 19, color: colors.muted, marginTop: 2 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.white },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: 64 },
  waiting: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 10, marginLeft: 64 },
  waitingText: { flex: 1, fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  callRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  call: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  callText: { fontFamily: fonts.semibold, fontSize: 14 },
  footnote: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted, textAlign: 'center', paddingHorizontal: 10 },
});
