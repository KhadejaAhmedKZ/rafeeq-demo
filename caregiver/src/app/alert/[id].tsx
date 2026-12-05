import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Icon, T, go, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { ALERT_SOURCE, ALERT_STYLE, alerts, alertsStore } from '../../data/alerts';
import { doseKey, doseStore, remindersStore } from '../../data/reminders';

const TIPS = [
  'Pick a calm moment and ask open questions, like “How are things with your friends?”',
  'Listen first, and tell her it’s okay to feel sad.',
  'If it sounds like bullying, talk to her teacher or school nurse.',
];

export default function AlertDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = alertsStore.use().find((x) => x.id === String(id));
  const [confirmAllow, setConfirmAllow] = useState(false);
  const [tips, setTips] = useState(false);

  if (!a) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
        <ScreenHeader title="Alert" />
        <View style={{ padding: 20 }}><T>This alert is no longer available.</T></View>
      </SafeAreaView>
    );
  }

  const st = ALERT_STYLE[a.kind];
  const done = (msg: string) => { alerts.resolve(a.id, msg); router.back(); };
  const time = new Date(a.at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

  const markDose = (v: 'taken' | 'skipped') => {
    const med = remindersStore.get().find((r) => r.kind === 'medication');
    if (med) doseStore.set((m) => ({ ...m, [doseKey(med.id, new Date(a.at), med.times[med.times.length - 1])]: v }));
    done(v === 'taken' ? 'Marked as given' : 'Marked as missed');
  };

  let facts: [string, string][] = [];
  let actions: React.ReactNode = null;

  if (a.kind === 'detected') {
    facts = [['Lasted about', `${a.estSeconds} seconds`], ['Confidence', a.confidence === 'high' ? 'High' : a.confidence === 'low' ? 'Low' : 'Medium']];
    actions = (
      <>
        <Text style={s.q}>Was this a seizure?</Text>
        <Buttons
          secondary={['No, it wasn’t', () => done('Marked as not a seizure')]}
          primary={['Yes, log it', () => { alerts.markRead(a.id); router.replace(`/seizure-diary/new?at=${encodeURIComponent(a.at)}&dur=${a.estSeconds ?? 0}&from=${a.id}` as never); }]} />
      </>
    );
  } else if (a.kind === 'video') {
    facts = [['Video', `${a.videoTitle} (${a.videoSource})`], ['Flashing', a.flashRate ?? ''], ['When', a.segments ?? '']];
    actions = confirmAllow ? (
      <>
        <View style={s.warn}>
          <Feather name="alert-triangle" size={15} color={colors.red} />
          <Text style={s.warnText}>Only allow it if Dr. Aisha has said Lina isn’t sensitive to flashing light.</Text>
        </View>
        <Buttons secondary={['Go back', () => setConfirmAllow(false)]} primary={['Allow anyway', () => done('Allowed for Lina')]} danger />
      </>
    ) : (
      <Buttons secondary={['Allow it', () => setConfirmAllow(true)]} primary={['Keep blocked', () => done('Kept blocked')]} />
    );
  } else if (a.kind === 'story') {
    facts = [['Why', a.concern ?? ''], ['Story Companion', a.companionReply ?? '']];
    actions = (
      <>
        <Buttons secondary={[tips ? 'Hide tips' : 'How to talk to her', () => setTips(!tips)]} primary={['Mark reviewed', () => done('Reviewed')]} />
        <Pressable onPress={() => go('/contact-doctor')} hitSlop={6}><Text style={s.link}>Worried? Message Dr. Aisha</Text></Pressable>
      </>
    );
  } else if (a.kind === 'dose') {
    actions = <Buttons secondary={['Missed it', () => markDose('skipped')]} primary={['Given', () => markDose('taken')]} />;
  } else if (a.href) {
    actions = <Buttons primary={['Open', () => go(a.href!)]} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title={ALERT_SOURCE[a.kind]} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <View style={[s.icon, { backgroundColor: st.bg }]}><Icon spec={{ set: st.set, name: st.icon }} size={28} color={st.color} /></View>
          <Text style={s.title}>{a.title}</Text>
          <T variant="small">{time}</T>
        </View>

        {a.childSaid ? (
          <View style={s.quote}><Text style={s.quoteText}>“{a.childSaid}”</Text><Text style={s.quoteBy}>Lina, to the Story Companion</Text></View>
        ) : (
          <Text style={s.body}>{a.more ?? a.body}</Text>
        )}

        {facts.length ? (
          <View style={s.facts}>
            {facts.map(([k, v], i) => (
              <View key={k} style={[s.fact, i < facts.length - 1 && s.factBorder]}>
                <Text style={s.factKey}>{k}</Text>
                <Text style={s.factVal}>{v}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {tips ? (
          <View style={s.tips}>
            {TIPS.map((t) => <View key={t} style={{ flexDirection: 'row', gap: 8 }}><View style={s.bullet} /><Text style={s.tipText}>{t}</Text></View>)}
          </View>
        ) : null}

        {a.resolved ? (
          <View style={s.resolved}><Feather name="check-circle" size={16} color={colors.green} /><Text style={s.resolvedText}>{a.resolved}</Text></View>
        ) : actions ? <View style={{ gap: 10 }}>{actions}</View> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Buttons({ primary, secondary, danger }: { primary: [string, () => void]; secondary?: [string, () => void]; danger?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {secondary ? <Pressable onPress={secondary[1]} style={({ pressed }) => [s.btn, s.btnOutline, pressed && ui.pressed]}><Text style={s.btnOutlineText}>{secondary[0]}</Text></Pressable> : null}
      <Pressable onPress={primary[1]} style={({ pressed }) => [s.btn, { backgroundColor: danger ? colors.red : colors.plum }, pressed && ui.pressed]}><Text style={s.btnText}>{primary[0]}</Text></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.heading, fontSize: 21, color: colors.ink, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink, textAlign: 'center' },
  quote: { backgroundColor: '#F1EAFB', borderRadius: 16, padding: 16, gap: 6 },
  quoteText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: colors.ink },
  quoteBy: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted },
  facts: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 },
  fact: { flexDirection: 'row', gap: 12, paddingVertical: 12 },
  factBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  factKey: { width: 110, fontFamily: fonts.semibold, fontSize: 13.5, color: colors.muted },
  factVal: { flex: 1, fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.ink },
  q: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink, textAlign: 'center' },
  warn: { flexDirection: 'row', gap: 8, backgroundColor: colors.redBg, borderRadius: 12, padding: 12 },
  warnText: { flex: 1, fontFamily: fonts.medium, fontSize: 13.5, lineHeight: 19, color: colors.red },
  tips: { backgroundColor: colors.lav2, borderRadius: 16, padding: 14, gap: 10 },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.plum, marginTop: 7 },
  tipText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.ink },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.purple, textAlign: 'center' },
  resolved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.greenBg, borderRadius: 14, padding: 12 },
  resolvedText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.green },
  btn: { flex: 1, height: 50, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  btnOutline: { borderWidth: 1.5, borderColor: colors.plum },
  btnOutlineText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
  btnText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.white },
});
