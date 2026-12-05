import React, { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { Card, T, styles as ui } from '../components/ui';
import { Chip, ScreenHeader } from '../components/diary';
import { Input } from '../components/forms';
import { Message, TOPICS, careTeam, markMessagesSeen, messages, messagesStore, pendingCount } from '../data/messages';
import { diary, formatDateTime, formatDuration, typeInfo, useDiary } from '../data/diary';
import { nextAppointment, remindersStore } from '../data/reminders';

const PREFILL: Record<string, string> = {
  refill: 'Hi Dr. Aisha, Lina has about 9 days of Levetiracetam left. Could you send a new prescription to the pharmacy?',
};

function call(number: string) {
  Linking.openURL(`tel:${number}`).catch(() => {});
}

export default function ContactDoctor() {
  const params = useLocalSearchParams<{ topic?: string; share?: string }>();
  const list = messagesStore.use();
  const entries = useDiary();
  const appt = nextAppointment(remindersStore.use());
  const scroll = useRef<any>(null);

  const [text, setText] = useState(params.topic && PREFILL[params.topic] ? PREFILL[params.topic] : '');
  const [topic, setTopic] = useState<string | undefined>(params.topic === 'refill' ? 'medication' : params.share ? 'seizure' : undefined);
  const [attach, setAttach] = useState<string | undefined>(params.share);
  const [picking, setPicking] = useState(false);

  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: false }), 50); }, []);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80); markMessagesSeen(); }, [list.length]);

  const canSend = text.trim().length > 0 || !!attach;
  const send = () => {
    if (!canSend) return;
    const e = attach ? diary.get(attach) : undefined;
    messages.send({
      text: text.trim() || (e ? `Sharing Lina's seizure from ${formatDateTime(e.startedAt).full}.` : ''),
      topic, diaryId: attach,
    });
    setText(''); setAttach(undefined); setTopic(undefined); setPicking(false);
  };

  const pending = pendingCount(list);
  let lastDay = '';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Contact doctor" right={
        <Pressable onPress={() => call(careTeam.clinic.phone)} accessibilityLabel="Call the clinic" hitSlop={8}><Feather name="phone" size={22} color={colors.plum} /></Pressable>
      } />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 12 }} keyboardShouldPersistTaps="handled">
          {/* Doctor */}
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Image source={require('../../assets/images/doctor.png')} style={{ width: 58, height: 58, borderRadius: 29 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.name}>{careTeam.doctor.name}</Text>
                <T variant="small">{careTeam.doctor.role}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Feather name="clock" size={12} color={colors.green} />
                  <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.green }}>Usually replies {careTeam.replyTime}</Text>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Action icon="phone" label="Call clinic" onPress={() => call(careTeam.clinic.phone)} />
              <Action icon="paperclip" label="Share seizure" onPress={() => setPicking(true)} />
            </View>
            <T variant="small" style={{ textAlign: 'center' }}>{careTeam.clinic.name} · {careTeam.clinic.hours}</T>
          </Card>

          {/* Emergency */}
          <Pressable onPress={() => call('998')} style={({ pressed }) => [s.emergency, pressed && ui.pressed]}>
            <View style={s.sos}><Feather name="phone-call" size={18} color={colors.white} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.red }}>Emergency? Call 998</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.redSoft }}>Seizure over 5 minutes, breathing trouble or injury. Don't wait for a message.</Text>
            </View>
          </Pressable>

          {/* Appointment */}
          {appt ? (
            <Card onPress={() => router.push(`/reminders/new?id=${appt.id}` as never)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={[s.iconTile, { backgroundColor: colors.greenBg }]}><Feather name="calendar" size={20} color={colors.green} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.cardTitle}>Next visit · {new Date(appt.date!).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, {new Date(appt.date!).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</Text>
                <T variant="small">Booked by the clinic · call the clinic to change it</T>
              </View>
              <Feather name="chevron-right" size={20} color={colors.muted} />
            </Card>
          ) : null}

          {/* Thread */}
          <Text style={s.threadTitle}>Messages{pending ? ` · ${pending} waiting for a reply` : ''}</Text>
          {list.map((m) => {
            const day = new Date(m.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
            const sep = day !== lastDay ? (lastDay = day) : null;
            return (
              <View key={m.id} style={{ gap: 8 }}>
                {sep ? <Text style={s.daySep}>{sep}</Text> : null}
                <Bubble m={m} />
              </View>
            );
          })}
        </ScrollView>

        {/* Diary picker */}
        {picking && (
          <View style={s.sheet}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={s.cardTitle}>Share a seizure from the diary</Text>
              <Pressable onPress={() => setPicking(false)} hitSlop={8}><Feather name="x" size={20} color={colors.muted} /></Pressable>
            </View>
            <ScrollView style={{ maxHeight: 220 }} contentContainerStyle={{ gap: 8 }}>
              {entries.slice(0, 6).map((e) => (
                <Pressable key={e.id} onPress={() => { setAttach(e.id); setTopic('seizure'); setPicking(false); }} style={[s.pickRow, attach === e.id && { borderColor: colors.plum }]}>
                  <Feather name="activity" size={16} color={colors.plum} />
                  <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.ink }}>{formatDateTime(e.startedAt).full}</Text>
                  <T variant="small">{formatDuration(e.durationSec)}</T>
                  {e.video ? <Feather name="video" size={14} color={colors.plum} /> : null}
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => router.push('/seizure-diary/new' as never)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Feather name="plus" size={16} color={colors.purple} /><Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.purple }}>Log a new seizure first</Text>
            </Pressable>
          </View>
        )}

        {/* Composer */}
        <View style={s.composer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
            {TOPICS.map((t) => <Chip key={t.key} label={t.label} icon={t.icon} selected={topic === t.key} onPress={() => setTopic(topic === t.key ? undefined : t.key)} />)}
          </ScrollView>
          {attach && diary.get(attach) ? (
            <View style={s.attached}>
              <Feather name="activity" size={15} color={colors.plum} />
              <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.ink }} numberOfLines={1}>Seizure · {formatDateTime(diary.get(attach)!.startedAt).full}</Text>
              <Pressable onPress={() => setAttach(undefined)} hitSlop={8}><Feather name="x" size={16} color={colors.muted} /></Pressable>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <Pressable onPress={() => setPicking(!picking)} accessibilityLabel="Attach a seizure from the diary" style={s.roundBtn}>
              <Feather name="paperclip" size={19} color={colors.plum} />
            </Pressable>
            <Input value={text} onChangeText={setText} placeholder={`Write to ${careTeam.doctor.short}…`} multiline style={{ flex: 1, minHeight: 46, maxHeight: 120, paddingVertical: 11 }} />
            <Pressable onPress={send} disabled={!canSend} accessibilityLabel="Send message" style={[s.sendBtn, !canSend && { backgroundColor: colors.lavDark }]}>
              <Feather name="send" size={18} color={colors.white} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Action({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.action, pressed && ui.pressed]} accessibilityRole="button">
      <Feather name={icon as never} size={18} color={colors.plum} />
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  );
}

function Bubble({ m }: { m: Message }) {
  const mine = m.from === 'me';
  const e = m.diaryId ? diary.get(m.diaryId) : undefined;
  const topic = TOPICS.find((t) => t.key === m.topic);
  const who = m.from === 'doctor' ? careTeam.doctor.short : m.from === 'nurse' ? careTeam.nurse.short : null;
  return (
    <View style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
      {who ? <Text style={s.who}>{who}</Text> : null}
      <View style={[s.bubble, mine ? s.mine : s.theirs]}>
        {m.via === 'ask' ? <Text style={[s.topicTag, mine && { color: colors.lav }]}>FORWARDED FROM ASK RAFEEQ</Text>
          : topic ? <Text style={[s.topicTag, mine && { color: colors.lav }]}>{topic.label.toUpperCase()}</Text> : null}
        {e ? (
          <Pressable onPress={() => router.push(`/seizure-diary/${e.id}` as never)} style={s.diaryCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Feather name="activity" size={14} color={colors.plum} />
              <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.ink }}>{typeInfo(e.type).clinical} seizure</Text>
            </View>
            <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.muted }}>{formatDateTime(e.startedAt).full} · {formatDuration(e.durationSec)}{e.video ? ' · video' : ''}</Text>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.purple }}>Open diary entry ›</Text>
          </Pressable>
        ) : null}
        {m.text ? <Text style={[s.msgText, mine && { color: colors.white }]}>{m.text}</Text> : null}
      </View>
      <Text style={s.meta}>
        {new Date(m.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        {mine ? (m.status === 'read' ? ' · Seen' : ' · Sent') : ''}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  name: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  cardTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  action: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.lav },
  actionText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.plum },
  emergency: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.redBg, borderRadius: 16, padding: 12 },
  sos: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  iconTile: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  threadTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink, marginTop: 6 },
  daySep: { alignSelf: 'center', fontFamily: fonts.medium, fontSize: 12, color: colors.muted, backgroundColor: colors.lav2, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  who: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted, marginBottom: 3, marginLeft: 4 },
  bubble: { maxWidth: '84%', borderRadius: 18, padding: 12, gap: 6 },
  mine: { backgroundColor: colors.plum, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6 },
  topicTag: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.6, color: colors.purple },
  msgText: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 20, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: 11, color: colors.muted, marginTop: 3, marginHorizontal: 4 },
  diaryCard: { backgroundColor: colors.lav2, borderRadius: 12, padding: 10, gap: 3 },
  sheet: { marginHorizontal: 12, marginBottom: 8, padding: 14, gap: 10, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bg },
  composer: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  attached: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.lav2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 8 },
  roundBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
});
