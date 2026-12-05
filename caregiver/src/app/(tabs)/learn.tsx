import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts, shadow, BOTTOM_SPACE } from '../../theme';
import { HalfCircle, LinkText, Ring, T, go, styles as ui } from '../../components/ui';
import { moreTopics, requiredModules, ModuleState } from '../../data/mock';
import { AR_TITLES, lastActivity, learnLang, moduleSteps, progressStore } from '../../data/training';
import { PRACTICE_IMAGES, practiceStore, practices } from '../../data/practice';
import { fmtClock } from '../../data/lessons';
import { SeizureNowBanner } from '../../components/TrainingDock';

import { ClipboardArt, TopicArt } from '../../components/illustrations';

function Status({ state, progress = 0 }: { state: ModuleState; progress?: number }) {
  if (state === 'done') {
    return (
      <View style={s.done} accessibilityLabel="Completed">
        <Feather name="check" size={20} color={colors.white} />
      </View>
    );
  }
  const r = 15, c = 2 * Math.PI * r;
  return (
    <Svg width={38} height={38} style={{ transform: [{ rotate: '-90deg' }] }} accessibilityLabel="In progress">
      <Circle cx={19} cy={19} r={r} stroke={colors.lavDark} strokeWidth={5} fill="none" />
      <Circle cx={19} cy={19} r={r} stroke={colors.purple} strokeWidth={5} fill="none" strokeDasharray={`${c * progress} ${c}`} strokeLinecap="round" />
    </Svg>
  );
}

export default function LearnScreen() {
  const lang = learnLang.use();
  const setLang = learnLang.set;
  const progress = progressStore.use();
  const ar = lang === 'ar';
  const title = (id: string, en: string) => (ar ? AR_TITLES[id] ?? en : en);
  const rtl = ar ? ({ textAlign: 'right', writingDirection: 'rtl' } as const) : undefined;

  // Module state: computed from progress for modules with approved content, otherwise the sample state.
  const modules = requiredModules.map((m) => {
    const st = moduleSteps(m.id, progress[m.id]);
    if (st.total === 0) return { ...m, frac: m.state === 'done' ? 1 : m.progress ?? 0 };
    const frac = st.done / st.total;
    return { ...m, state: (frac === 1 ? 'done' : frac > 0 ? 'progress' : 'new') as ModuleState, progress: frac, frac };
  });
  const requiredDone = modules.filter((m) => m.state === 'done').length;
  const percent = Math.round((modules.reduce((a, m) => a + m.frac, 0) / modules.length) * 100);
  const next = modules.find((m) => m.state !== 'done') ?? modules[0];
  const practiceRes = practiceStore.use();
  const last = lastActivity.use();
  const resume = last?.kind === 'lesson' && last.position > 3 && !progress[last.moduleId]?.lessonsDone.includes(last.lessonId) ? last : null;
  const allDone = requiredDone === modules.length;
  const completedAt = allDone
    ? modules.map((m) => progress[m.id]?.quiz?.lastAt).filter(Boolean).sort().pop()
    : undefined;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: BOTTOM_SPACE, gap: 18 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <T variant="h1" style={{ fontSize: 28 }}>{ar ? 'التدريب' : 'Training'}</T>
          <View style={s.langWrap} accessibilityRole="radiogroup" accessibilityLabel="Language">
            <Pressable onPress={() => setLang('en')} style={[s.langBtn, lang === 'en' && s.langActive]} accessibilityRole="radio" accessibilityState={{ selected: lang === 'en' }}>
              <Text style={[s.langText, lang === 'en' && { color: colors.white }]}>EN</Text>
            </Pressable>
            <Pressable onPress={() => setLang('ar')} style={[s.langBtn, lang === 'ar' && s.langActive]} accessibilityRole="radio" accessibilityState={{ selected: lang === 'ar' }}>
              <Text style={[s.langText, lang === 'ar' && { color: colors.white }]}>عربي</Text>
            </Pressable>
          </View>
        </View>

        {/* Emergency access */}
        <SeizureNowBanner />

        {/* Progress */}
        <View style={[s.progressCard, shadow]}>
          <HalfCircle size={220} top={-110} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Ring percent={percent} size={92} stroke={10} label={`${percent}%`} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontFamily: fonts.heading, fontSize: 18, color: colors.ink }}>{percent}% complete</Text>
              <T>Required modules: <Text style={{ fontFamily: fonts.bold }}>{requiredDone} of {modules.length}</Text> done</T>
            </View>
          </View>
          {resume ? <T variant="small" style={{ marginTop: 14 }}>Last time you stopped at {fmtClock(resume.position)} in “{resume.title}”.</T> : null}
          <Pressable onPress={() => go(resume ? `/lesson/${resume.lessonId}?t=${Math.floor(resume.position)}` : `/module/${next.id}`)} style={({ pressed }) => [ui.primaryBtn, { marginTop: resume ? 8 : 16 }, pressed && ui.pressed]}>
            <Text style={ui.primaryBtnText} numberOfLines={1}>{resume ? 'Resume lesson' : `Continue: Module ${next.num}`}</Text>
            <Feather name="play" size={16} color={colors.white} />
          </Pressable>
        </View>

        {allDone ? (
          <View style={[s.certificate, shadow]}>
            <Feather name="award" size={28} color={colors.white} />
            <View style={{ flex: 1 }}>
              <Text style={s.certTitle}>Seizure First-Aid Training complete</Text>
              <Text style={s.certSub}>{completedAt ? `Completed ${new Date(completedAt).toLocaleDateString()}` : 'All required modules completed'} · refresher due in 12 months</Text>
            </View>
          </View>
        ) : null}

        {/* Required modules */}
        <View style={{ gap: 4 }}>
          <T variant="h2" style={[{ fontSize: 22 }, rtl]}>{ar ? 'الوحدات الإلزامية' : 'Required modules'}</T>
          <T variant="small" style={{ fontSize: 14 }}>Complete all six to finish your training</T>
        </View>
        <View style={{ gap: 10, marginTop: -6 }}>
          {modules.map((m) => (
            <Pressable key={m.id} onPress={() => go(`/module/${m.id}`)} style={({ pressed }) => [s.modRow, shadow, pressed && ui.pressed]}
              accessibilityLabel={`${m.title}, ${m.minutes} minutes, ${m.state === 'done' ? 'completed' : 'in progress'}`}>
              <View style={s.num}><Text style={s.numText}>{m.num}</Text></View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[s.modTitle, rtl]}>{title(m.id, m.title)}</Text>
                <View style={s.metaRow}>
                  <Feather name="clock" size={15} color={colors.muted} /><T variant="small" style={{ fontSize: 14 }}>{m.minutes} min</T>
                  <Text style={s.dot}>·</Text>
                  <T variant="small" style={{ fontSize: 14 }}>{m.state === 'done' ? 'Completed' : m.state === 'progress' ? 'In progress' : 'Not started'}</T>
                  {progress[m.id]?.quiz ? <><Text style={s.dot}>·</Text><Text style={s.score}>Quiz {Math.round(progress[m.id].quiz!.best * 100)}%</Text></> : null}
                </View>
              </View>
              <Status state={m.state} progress={m.progress} />
            </Pressable>
          ))}
        </View>

        {/* More topics */}
        <View style={s.rowHead}>
          <T variant="h2" style={{ fontSize: 22 }}>{ar ? 'مواضيع إضافية' : 'More topics'}</T>
          <LinkText text="Explore more topics" onPress={() => go('/topics')} />
        </View>
        <View style={s.grid}>
          {moreTopics.slice(0, 2).map((t) => (
            <Pressable key={t.id} onPress={() => go(`/module/${t.id}`)} style={({ pressed }) => [s.topic, shadow, pressed && ui.pressed]}>
              <View style={s.topicImg}><TopicArt kind={t.image} height={92} /></View>
              <View style={{ padding: 12, gap: 8 }}>
                <Text style={[s.topicTitle, rtl]}>{title(t.id, t.title)}</Text>
                <View style={s.metaRow}><Feather name="clock" size={15} color={colors.muted} /><T variant="small">{t.minutes} min</T></View>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Practice in real life */}
        <View style={s.practice}>
          <View style={s.clip}><ClipboardArt width={150} height={113} /></View>
          <View style={{ maxWidth: 210, gap: 4 }}>
            <Text style={{ fontFamily: fonts.heading, fontSize: 22, lineHeight: 28, color: colors.ink }}>Practice in real life</Text>
            <T>Live through a seizure as a short story, and make the calls.</T>
          </View>
          {practices.map((pr) => {
            const res = practiceRes[pr.id];
            return (
              <Pressable key={pr.id} onPress={() => go(`/scenario/${pr.id}`)} style={({ pressed }) => [s.prCard, pressed && ui.pressed]}
                accessibilityLabel={`${pr.place}: ${pr.title}. ${pr.tagline}`}>
                <Image source={PRACTICE_IMAGES[pr.cover]} style={s.prImg} resizeMode="cover" />
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={s.scenarioTag}>{pr.place.toUpperCase()}</Text>
                    {res ? <Feather name={res.passed ? 'check-circle' : 'rotate-ccw'} size={13} color={res.passed ? colors.green : colors.amber} /> : null}
                  </View>
                  <Text style={s.prTitle}>{pr.title}</Text>
                  <T variant="small" style={{ lineHeight: 18 }}>{pr.tagline}</T>
                  <Text style={s.prMeta}>{res ? (res.passed ? 'Completed · play again' : 'Try again for a clean run') : `${pr.minutes} min · Start practice`}</Text>
                </View>
                <Feather name="chevron-right" size={20} color={colors.purple} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { height: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  langWrap: { flexDirection: 'row', backgroundColor: colors.lav, borderRadius: 999, padding: 3 },
  langBtn: { height: 36, paddingHorizontal: 14, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  langActive: { backgroundColor: colors.plum },
  langText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum },
  now: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.redBg, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, marginTop: -8 },
  nowText: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.redSoft },
  progressCard: { backgroundColor: colors.card, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 18, overflow: 'hidden' },
  modRow: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, paddingVertical: 14, paddingHorizontal: 16 },
  num: { width: 52, height: 48, borderRadius: 14, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.heading, fontSize: 19, color: colors.plum },
  modTitle: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22, color: colors.ink },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  done: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  dot: { color: colors.muted, fontSize: 14 },
  score: { fontFamily: fonts.semibold, fontSize: 14, color: colors.purple },
  certificate: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.green, borderRadius: 22, padding: 16 },
  certTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.white },
  certSub: { fontFamily: fonts.medium, fontSize: 13, color: colors.white, opacity: 0.9, marginTop: 2 },
  rowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: -6 },
  topic: { width: '48%', flexGrow: 1, backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  topicImg: { width: '100%', height: 92, overflow: 'hidden' },
  topicTitle: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: colors.ink, minHeight: 40 },
  practice: { backgroundColor: '#EEDDF3', borderRadius: 26, padding: 18, paddingTop: 20, gap: 14, overflow: 'hidden' },
  clip: { position: 'absolute', right: -6, top: 0, width: 150, height: 113 },
  prCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 20, padding: 10 },
  prImg: { width: 92, height: 92, borderRadius: 14 },
  prTitle: { fontFamily: fonts.heading, fontSize: 16, lineHeight: 21, color: colors.ink },
  prMeta: { fontFamily: fonts.semibold, fontSize: 13, color: colors.purple, marginTop: 2 },
  scenarioCard: { backgroundColor: 'rgba(255,255,255,0.78)', borderRadius: 20, padding: 16, gap: 6 },
  scenarioTag: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, color: colors.purple },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.card },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum },
});
