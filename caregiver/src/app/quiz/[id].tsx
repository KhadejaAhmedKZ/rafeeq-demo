import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, fonts, shadow } from '../../theme';
import { T, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { DOCK_SPACE, TrainingDock } from '../../components/TrainingDock';
import { fmtClock } from '../../data/lessons';
import { PASS_MARK, QuizQ, lessonById, moduleInfo, pickQuiz, sourceName, updateProgress } from '../../data/training';

/** Module quiz: random questions from the bank, pass mark 80%, every wrong answer explained. */
export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const info = moduleInfo(String(id));
  const [qs, setQs] = useState<QuizQ[]>(() => pickQuiz(String(id)));
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  if (!info || qs.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Quiz" />
        <T style={{ padding: 20 }}>This quiz is not available yet.</T>
      </SafeAreaView>
    );
  }

  const q = qs[i];
  const picked = answers[i];
  const score = answers.filter((a, k) => a === qs[k].answer).length / qs.length;

  const choose = (k: number) => setAnswers((a) => { const n = [...a]; n[i] = k; return n; });

  const next = () => {
    if (i < qs.length - 1) { setI(i + 1); return; }
    setDone(true);
    const sc = answers.filter((a, k) => a === qs[k].answer).length / qs.length;
    updateProgress(info.id, (p) => ({
      ...p,
      quiz: {
        best: Math.max(p.quiz?.best ?? 0, sc),
        attempts: (p.quiz?.attempts ?? 0) + 1,
        passed: (p.quiz?.passed ?? false) || sc >= PASS_MARK,
        lastAt: new Date().toISOString(),
      },
    }));
  };

  const retry = () => { setQs(pickQuiz(info.id)); setI(0); setAnswers([]); setDone(false); };

  if (done) {
    const passed = score >= PASS_MARK;
    const wrong = qs.map((qq, k) => ({ qq, a: answers[k] })).filter((x) => x.a !== x.qq.answer);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
        <ScreenHeader title="Quiz result" />
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: DOCK_SPACE + 20 }}>
          <View style={[s.card, shadow, { alignItems: 'center', gap: 8, paddingVertical: 26 }]}>
            <Text style={[s.score, { color: passed ? colors.green : colors.red }]}>{Math.round(score * 100)}%</Text>
            <Text style={s.resultTitle}>{passed ? 'Quiz passed' : 'Not passed yet'}</Text>
            <T style={{ textAlign: 'center' }}>{passed ? `You need ${PASS_MARK * 100}% to pass. Well done.` : `You need ${PASS_MARK * 100}% to pass. Review the answers below, revisit the lesson, and try again.`}</T>
          </View>
          {wrong.length ? (
            <View style={[s.card, shadow, { gap: 10 }]}>
              <Text style={s.cardTitle}>What to review</Text>
              {Array.from(new Map(wrong.map(({ qq }) => [qq.topic ?? qq.q, qq])).values()).map((qq) => {
                const l = qq.review?.lessonId ? lessonById(qq.review.lessonId) : null;
                return (
                  <Pressable key={qq.topic ?? qq.q} onPress={() => (l ? router.push(`/lesson/${l.lesson.id}?t=${qq.review?.at ?? 0}` as never) : router.push(`/module/${info.id}` as never))}
                    style={({ pressed }) => [s.reviewRow, pressed && ui.pressed]}>
                    <Feather name="play-circle" size={20} color={colors.purple} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.reviewQ}>{qq.topic ?? qq.q}</Text>
                      <T variant="small">{l ? `Watch “${l.lesson.title}” from ${fmtClock(qq.review?.at ?? 0)}` : 'Review the key points in this module'}</T>
                    </View>
                    <Feather name="chevron-right" size={18} color={colors.muted} />
                  </Pressable>
                );
              })}
            </View>
          ) : null}
          {wrong.length ? (
            <View style={[s.card, shadow, { gap: 14 }]}>
              <Text style={s.cardTitle}>Your answers</Text>
              {wrong.map(({ qq, a }, k) => (
                <View key={k} style={{ gap: 4 }}>
                  <Text style={s.reviewQ}>{qq.q}</Text>
                  <T variant="small" style={{ color: colors.red }}>Your answer: {qq.options[a]}</T>
                  <T variant="small" style={{ color: colors.green }}>Correct answer: {qq.options[qq.answer]}</T>
                  <T variant="small">{qq.why}</T>
                  <T variant="small" style={{ color: colors.muted }}>Source: {sourceName(qq.src[0])}</T>
                </View>
              ))}
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {!passed ? (
              <Pressable onPress={() => router.replace(`/module/${info.id}` as never)} style={({ pressed }) => [s.secondary, pressed && ui.pressed]}>
                <Text style={s.secondaryText}>Back to lesson</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={passed ? () => router.back() : retry} style={({ pressed }) => [ui.primaryBtn, { flex: 1 }, pressed && ui.pressed]}>
              <Text style={ui.primaryBtnText}>{passed ? 'Done' : 'Try again'}</Text>
            </Pressable>
          </View>
        </ScrollView>
        <TrainingDock />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Module quiz" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 16, paddingBottom: DOCK_SPACE + 20 }}>
        <View style={s.progressRow}>
          {qs.map((_, k) => <View key={k} style={[s.seg, k <= i && { backgroundColor: colors.purple }]} />)}
        </View>
        <Text style={s.tag}>QUESTION {i + 1} OF {qs.length}</Text>
        <Text style={s.question}>{q.q}</Text>
        <View style={{ gap: 10 }}>
          {q.options.map((o, k) => {
            const show = picked !== undefined;
            const good = show && k === q.answer;
            const bad = show && k === picked && k !== q.answer;
            return (
              <Pressable key={k} disabled={show} onPress={() => choose(k)} accessibilityRole="button"
                style={({ pressed }) => [s.choice, good && s.good, bad && s.bad, pressed && ui.pressed]}>
                <Text style={s.choiceText}>{o}</Text>
                {good ? <Feather name="check" size={18} color={colors.green} /> : bad ? <Feather name="x" size={18} color={colors.red} /> : null}
              </Pressable>
            );
          })}
        </View>
        {picked !== undefined ? (
          <View style={[s.feedback, { backgroundColor: picked === q.answer ? colors.greenBg : colors.redBg }]}>
            <Text style={[s.feedbackTitle, { color: picked === q.answer ? colors.green : colors.red }]}>{picked === q.answer ? 'Correct' : 'Not quite'}</Text>
            <T>{q.why}</T>
            <T variant="small" style={{ color: colors.muted, marginTop: 2 }}>Source: {sourceName(q.src[0])} · {q.src[0]}</T>
          </View>
        ) : null}
        {picked !== undefined ? (
          <Pressable onPress={next} style={({ pressed }) => [ui.primaryBtn, pressed && ui.pressed]}>
            <Text style={ui.primaryBtnText}>{i < qs.length - 1 ? 'Next question' : 'See result'}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <TrainingDock />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  progressRow: { flexDirection: 'row', gap: 6 },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.lavDark },
  tag: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, color: colors.purple },
  question: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 28, color: colors.ink },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 16, padding: 14 },
  good: { borderColor: colors.green, backgroundColor: colors.greenBg },
  bad: { borderColor: colors.red, backgroundColor: colors.redBg },
  choiceText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink },
  feedback: { borderRadius: 18, padding: 14, gap: 4 },
  feedbackTitle: { fontFamily: fonts.bold, fontSize: 15 },
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  score: { fontFamily: fonts.headingBold, fontSize: 44 },
  resultTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.ink },
  reviewQ: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  reviewRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  secondary: { height: 52, paddingHorizontal: 20, borderRadius: 999, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
});
