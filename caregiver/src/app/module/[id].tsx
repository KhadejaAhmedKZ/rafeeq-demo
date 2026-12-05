import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { colors, fonts, shadow } from '../../theme';
import { T, go, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { DOCK_SPACE, TrainingDock } from '../../components/TrainingDock';
import {
  ACTIVITY_TITLES, AR_TITLES, PASS_MARK, learnLang, moduleInfo, moduleOrgs, moduleSteps, progressStore, quizBank, scenarioById, sourceName,
} from '../../data/training';
import { lessonMedia } from '../../data/lessons';

function Row({ icon, title, sub, done, locked, onPress }: { icon: string; title: string; sub?: string; done?: boolean; locked?: boolean; onPress?: () => void }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => [s.row, pressed && ui.pressed]} accessibilityRole={onPress ? 'button' : undefined}>
      <View style={[s.rowIcon, done && { backgroundColor: colors.green }]}>
        <Feather name={(done ? 'check' : locked ? 'clock' : icon) as never} size={18} color={done ? colors.white : locked ? colors.muted : colors.plum} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[s.rowTitle, locked && { color: colors.muted }]}>{title}</Text>
        {sub ? <T variant="small">{sub}</T> : null}
      </View>
      {onPress ? <Feather name="chevron-right" size={20} color={colors.muted} /> : null}
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={[s.card, shadow]}>
      <Text style={s.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const info = moduleInfo(String(id));
  const all = progressStore.use();
  const lang = learnLang.use();
  const [showPassages, setShowPassages] = useState(false);

  if (!info) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Module" />
        <T style={{ padding: 20 }}>This module could not be found.</T>
      </SafeAreaView>
    );
  }

  const p = all[info.id];
  const c = info.content;
  const steps = moduleSteps(info.id, p);
  const complete = steps.total > 0 && steps.done === steps.total;
  const chunkIds = c ? Array.from(new Set(c.keyPoints.flatMap((k) => k.src))) : [];
  const title = lang === 'ar' ? AR_TITLES[info.id] ?? info.title : info.title;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title={info.required ? `Module ${info.num}` : 'Optional module'} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: DOCK_SPACE + 20 }}>
        <View style={{ gap: 6 }}>
          <Text style={[s.title, lang === 'ar' && { textAlign: 'right', writingDirection: 'rtl' }]}>{title}</Text>
          <View style={s.metaRow}>
            <Feather name="clock" size={15} color={colors.muted} />
            <T variant="small">{info.minutes} min · {info.required ? 'Required' : 'Optional'}</T>
            {complete ? <View style={s.pill}><Feather name="check" size={13} color={colors.green} /><Text style={s.pillText}>Completed</Text></View> : null}
            {p?.quiz ? <View style={[s.pill, { backgroundColor: colors.lav2 }]}><Text style={[s.pillText, { color: colors.plum }]}>Best quiz {Math.round(p.quiz.best * 100)}%</Text></View> : null}
          </View>
          {c ? (
            <View style={s.bar}><View style={[s.barFill, { width: `${steps.total ? (steps.done / steps.total) * 100 : 0}%` }]} /></View>
          ) : null}
        </View>

        {!c ? (
          <View style={[s.card, shadow, { gap: 10 }]}>
            <View style={s.reviewIcon}><Feather name="file-text" size={22} color={colors.amber} /></View>
            <Text style={s.cardTitle}>Content in preparation</Text>
            <T>This module is generated only from the knowledge-base topics below, and is published once the reviewing neurologist has approved its lessons, activities and quiz.</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {info.kb.map((k) => <View key={k} style={s.chip}><Text style={s.chipText}>{k.replace(/_/g, ' ')}</Text></View>)}
            </View>
          </View>
        ) : (
          <>
            <Section title="What you will learn">
              {c.objectives.map((o) => (
                <View key={o} style={{ flexDirection: 'row', gap: 10, paddingTop: 8 }}>
                  <Feather name="target" size={16} color={colors.purple} style={{ marginTop: 3 }} />
                  <Text style={s.point}>{o}</Text>
                </View>
              ))}
            </Section>

            <Section title={`Lessons · ${c.lessons.length}`}>
              {c.lessons.map((l) => {
                const media = lessonMedia[l.id];
                const live = l.status === 'published';
                return (
                  <Row key={l.id} icon="play" title={l.title} done={p?.lessonsDone.includes(l.id)} locked={!live}
                    sub={live ? `${l.minutes} min video · captions EN/AR${media ? ` · ${media.questions.length} quick checks` : ''}` : `${l.minutes} min · awaiting neurologist approval`}
                    onPress={live ? () => go(`/lesson/${l.id}`) : undefined} />
                );
              })}
            </Section>

            {c.activityIds.length ? (
              <Section title="Activities">
                {c.activityIds.map((a) => (
                  <Row key={a} icon={ACTIVITY_TITLES[a].icon} title={ACTIVITY_TITLES[a].title} sub={ACTIVITY_TITLES[a].sub} done={p?.activitiesDone?.includes(a)} onPress={() => go(`/activity/${a}`)} />
                ))}
              </Section>
            ) : null}

            {c.scenarioIds.length ? (
              <Section title="Scenario practice">
                {c.scenarioIds.map((sid) => {
                  const sc = scenarioById(sid)!;
                  return <Row key={sid} icon="book-open" title={sc.title} sub={`${sc.place} · ${sc.steps.length} decisions`} done={p?.scenariosPassed.includes(sid)} onPress={() => go(`/scenario/${sid}`)} />;
                })}
              </Section>
            ) : null}

            {c.quizId ? (
              <Section title="Module quiz">
                <Row icon="award" title="Take the quiz" done={!!p?.quiz?.passed} onPress={() => go(`/quiz/${c.quizId}`)}
                  sub={p?.quiz ? `Best ${Math.round(p.quiz.best * 100)}% · ${p.quiz.attempts} attempt${p.quiz.attempts > 1 ? 's' : ''} · pass mark ${PASS_MARK * 100}%` : `5 questions from a bank of ${quizBank[c.quizId].length} · pass mark ${PASS_MARK * 100}%`} />
              </Section>
            ) : null}

            <Section title="Key points">
              {c.keyPoints.map((k, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 10, paddingTop: 8 }}>
                  <View style={s.bullet} />
                  <Text style={s.point}>{k.text}</Text>
                </View>
              ))}
            </Section>

            <Section title="Where this content comes from">
              {moduleOrgs(info.id).map((o) => (
                <View key={o} style={{ flexDirection: 'row', gap: 10, paddingTop: 8, alignItems: 'center' }}>
                  <Feather name="shield" size={16} color={colors.green} />
                  <Text style={s.point}>{o}</Text>
                </View>
              ))}
              <Pressable onPress={() => setShowPassages((v) => !v)} style={s.linkRow}>
                <Text style={s.link}>{showPassages ? 'Hide passages' : `Show the ${chunkIds.length} source passages`}</Text>
              </Pressable>
              {showPassages ? chunkIds.map((ch) => <T key={ch} variant="small">{sourceName(ch)} · {ch}</T>) : null}
              <T variant="small" style={{ color: colors.green, marginTop: 6 }}>Approved by the reviewing neurologist</T>
            </Section>
          </>
        )}
      </ScrollView>
      <TrainingDock />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 31, color: colors.ink },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.greenBg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginLeft: 4 },
  pillText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.green },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.lav, overflow: 'hidden', marginTop: 4 },
  barFill: { height: 8, borderRadius: 4, backgroundColor: colors.purple },
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink, marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: colors.ink },
  bullet: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.purple, marginTop: 8 },
  point: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  linkRow: { paddingTop: 10 },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.purple },
  reviewIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.amberBg, alignItems: 'center', justifyContent: 'center' },
  chip: { backgroundColor: colors.lav2, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum },
});
