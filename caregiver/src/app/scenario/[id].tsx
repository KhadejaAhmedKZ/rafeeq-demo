import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, fonts, shadow } from '../../theme';
import { T, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { DOCK_SPACE, TrainingDock } from '../../components/TrainingDock';
import { Beat, Effect, Line, MOOD_EMOJI, PRACTICE_IMAGES, practiceById, practiceStore } from '../../data/practice';
import { sourceName } from '../../data/training';

const SPEAKER_COLOR: Record<string, string> = { Salem: '#C2410C', You: colors.plum };

/** The scene picture, with the mood effects: shaking during a seizure, a red heartbeat pulse, or night. */
function SceneImage({ img, effect, time, beatKey }: { img: string; effect?: Effect; time?: string; beatKey: string }) {
  const shake = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    if (effect === 'shake') {
      shake.setValue(0);
      Animated.sequence(
        Array.from({ length: 10 }, (_, i) => Animated.timing(shake, { toValue: i % 2 ? -1 : 1, duration: 60, useNativeDriver: true })).concat(
          Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
        ),
      ).start();
    }
    let loop: Animated.CompositeAnimation | null = null;
    if (effect === 'pulse' || effect === 'shake') {
      loop = Animated.loop(Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 520, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]));
      loop.start();
    } else pulse.setValue(0);
    return () => loop?.stop();
  }, [beatKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[s.imgWrap, { opacity: fade, transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) }] }]}>
      <Image source={PRACTICE_IMAGES[img]} style={s.img} resizeMode="cover" />
      {effect === 'night' ? <View pointerEvents="none" style={[s.overlay, { backgroundColor: 'rgba(10,15,50,0.28)' }]} /> : null}
      <Animated.View pointerEvents="none" style={[s.overlay, s.vignette, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }]} />
      {time ? <View style={s.timeChip}><Feather name="clock" size={12} color={colors.white} /><Text style={s.timeText}>{time}</Text></View> : null}
    </Animated.View>
  );
}

/** Dialogue lines appear one after another. */
function Lines({ lines, beatKey }: { lines: Line[]; beatKey: string }) {
  const anims = useRef<Animated.Value[]>([]).current;
  while (anims.length < lines.length) anims.push(new Animated.Value(0));
  useEffect(() => {
    anims.forEach((a) => a.setValue(0));
    Animated.stagger(550, lines.map((_, i) => Animated.timing(anims[i], { toValue: 1, duration: 380, useNativeDriver: true }))).start();
  }, [beatKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={{ gap: 10 }}>
      {lines.map((l, i) => {
        const me = l.who === 'You';
        return (
          <Animated.View key={i} style={{ opacity: anims[i], transform: [{ translateY: anims[i].interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }], alignItems: me ? 'flex-end' : 'flex-start' }}>
            <Text style={[s.who, { color: SPEAKER_COLOR[l.who] ?? colors.purple }]}>
              {l.who}{l.mood ? <Text style={s.mood}>  ·  {MOOD_EMOJI[l.mood]}</Text> : null}
            </Text>
            <View style={[s.bubble, me ? s.bubbleMe : s.bubbleThem]}>
              <Text style={[s.bubbleText, me && { color: colors.white }]}>{l.text}</Text>
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

export default function ScenarioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = practiceById(String(id));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState<number[]>([]); // beat indexes with a wrong first choice
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const scroll = useRef<any>(null);

  if (!p) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Practice" />
        <T style={{ padding: 20 }}>This practice could not be found.</T>
      </SafeAreaView>
    );
  }

  const beat: Beat = p.beats[i];
  const key = `${i}-${tries}`;
  const next = () => {
    setPicked(null);
    setTries(0);
    if (i < p.beats.length - 1) { setI(i + 1); scroll.current?.scrollTo({ y: 0, animated: true }); }
    else {
      const critical = mistakes.filter((b) => (p.beats[b] as any).critical).length;
      practiceStore.set((all) => ({ ...all, [p.id]: { passed: critical === 0, mistakes: mistakes.length, at: new Date().toISOString() } }));
      setDone(true);
    }
  };
  const choose = (k: number) => {
    if (beat.kind !== 'choice' || picked !== null) return;
    setPicked(k);
    if (!beat.choices[k].correct && tries === 0 && !mistakes.includes(i)) setMistakes([...mistakes, i]);
  };
  const retry = () => { setPicked(null); setTries(tries + 1); };
  const restart = () => { setI(0); setPicked(null); setMistakes([]); setTries(0); setDone(false); };

  if (done) {
    const choiceCount = p.beats.filter((b) => b.kind === 'choice').length;
    const right = choiceCount - mistakes.length;
    const passed = mistakes.every((b) => !(p.beats[b] as any).critical);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
        <ScreenHeader title={p.place} />
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: DOCK_SPACE + 20 }}>
          <Image source={PRACTICE_IMAGES[p.beats[p.beats.length - 1].img]} style={[s.img, { borderRadius: 22 }]} resizeMode="cover" />
          <View style={[s.card, shadow, { alignItems: 'center', gap: 6 }]}>
            <Text style={s.endTitle}>{passed ? 'You kept Salem safe' : 'Salem got through it, with some risky moments'}</Text>
            <T style={{ textAlign: 'center' }}>{right} of {choiceCount} decisions safe on the first try{passed ? '.' : '. Practice again to get every critical step right first time.'}</T>
          </View>
          <View style={[s.card, shadow, { gap: 10 }]}>
            <Text style={s.cardTitle}>Remember</Text>
            {p.takeaways.map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 10 }}>
                <Feather name="check-circle" size={18} color={colors.green} style={{ marginTop: 2 }} />
                <T style={{ flex: 1 }}>{t}</T>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={restart} style={({ pressed }) => [s.secondary, pressed && ui.pressed]}><Text style={s.secondaryText}>Play again</Text></Pressable>
            <Pressable onPress={() => router.back()} style={({ pressed }) => [ui.primaryBtn, { flex: 1 }, pressed && ui.pressed]}><Text style={ui.primaryBtnText}>Done</Text></Pressable>
          </View>
        </ScrollView>
        <TrainingDock />
      </SafeAreaView>
    );
  }

  const choice = beat.kind === 'choice' && picked !== null ? beat.choices[picked] : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title={p.place} />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, gap: 14, paddingBottom: DOCK_SPACE + 20 }}>
        <View style={s.progress}>{p.beats.map((_, k) => <View key={k} style={[s.seg, k <= i && { backgroundColor: colors.purple }]} />)}</View>
        <SceneImage img={beat.img} effect={beat.effect} time={beat.time} beatKey={`${p.id}-${i}`} />

        {beat.kind === 'scene' ? (
          <>
            {beat.narration ? <Text style={s.narration}>{beat.narration}</Text> : null}
            {beat.lines ? <Lines lines={beat.lines} beatKey={key} /> : null}
            <Pressable onPress={next} style={({ pressed }) => [ui.primaryBtn, pressed && ui.pressed]}>
              <Text style={ui.primaryBtnText}>{i < p.beats.length - 1 ? 'Continue' : 'Finish'}</Text>
              <Feather name="arrow-right" size={16} color={colors.white} />
            </Pressable>
          </>
        ) : (
          <>
            {beat.lines ? <Lines lines={beat.lines} beatKey={key} /> : null}
            <View style={s.promptBox}>
              <Text style={s.promptTag}>{beat.critical ? 'CRITICAL MOMENT' : 'YOUR MOVE'}</Text>
              <Text style={s.prompt}>{beat.prompt}</Text>
            </View>
            {picked === null ? (
              <View style={{ gap: 10 }}>
                {beat.choices.map((c, k) => (
                  <Pressable key={`${tries}-${k}`} onPress={() => choose(k)} style={({ pressed }) => [s.choice, pressed && ui.pressed]}>
                    <Text style={s.choiceText}>{c.text}</Text>
                    <Feather name="chevron-right" size={18} color={colors.purple} />
                  </Pressable>
                ))}
              </View>
            ) : choice ? (
              <View style={{ gap: 12 }}>
                <View style={[s.outcome, { backgroundColor: choice.correct ? colors.greenBg : colors.redBg, borderColor: choice.correct ? '#B9DCC2' : '#F3C9C3' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Feather name={choice.correct ? 'check-circle' : 'alert-triangle'} size={18} color={choice.correct ? colors.green : colors.red} />
                    <Text style={[s.outcomeTitle, { color: choice.correct ? colors.green : colors.red }]}>{choice.correct ? 'Safe choice' : 'What would happen'}</Text>
                  </View>
                  <Text style={s.choiceMade}>You: “{choice.text}”</Text>
                  <T>{choice.outcome}</T>
                  <T variant="small" style={{ color: colors.muted }}>Source: {Array.from(new Set(choice.src.map(sourceName))).join('; ')}</T>
                </View>
                {choice.correct && choice.lines ? <Lines lines={choice.lines} beatKey={`${key}-o`} /> : null}
                {choice.correct ? (
                  <Pressable onPress={next} style={({ pressed }) => [ui.primaryBtn, pressed && ui.pressed]}>
                    <Text style={ui.primaryBtnText}>{i < p.beats.length - 1 ? 'Continue' : 'Finish'}</Text>
                    <Feather name="arrow-right" size={16} color={colors.white} />
                  </Pressable>
                ) : (
                  <Pressable onPress={retry} style={({ pressed }) => [ui.primaryBtn, { backgroundColor: colors.red }, pressed && ui.pressed]}>
                    <Feather name="rotate-ccw" size={16} color={colors.white} />
                    <Text style={ui.primaryBtnText}>Try that moment again</Text>
                  </Pressable>
                )}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
      <TrainingDock />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  progress: { flexDirection: 'row', gap: 5 },
  seg: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.lavDark },
  imgWrap: { borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' },
  img: { width: '100%', aspectRatio: 16 / 10 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  vignette: { borderWidth: 26, borderColor: 'rgba(200,20,20,0.55)', borderRadius: 22 },
  timeChip: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(20,10,30,0.65)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  timeText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.white },
  narration: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: colors.ink, fontStyle: 'italic' },
  who: { fontFamily: fonts.bold, fontSize: 13, marginBottom: 4, marginHorizontal: 6 },
  mood: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, fontStyle: 'italic' },
  bubble: { maxWidth: '88%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleThem: { backgroundColor: colors.white, borderTopLeftRadius: 6, borderWidth: 1, borderColor: colors.border },
  bubbleMe: { backgroundColor: colors.plum, borderTopRightRadius: 6 },
  bubbleText: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink },
  promptBox: { backgroundColor: colors.lav2, borderRadius: 18, padding: 14, gap: 4 },
  promptTag: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 0.8, color: colors.purple },
  prompt: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 24, color: colors.ink },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: colors.lavDark, backgroundColor: colors.white, borderRadius: 16, padding: 14 },
  choiceText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink },
  outcome: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 6 },
  outcomeTitle: { fontFamily: fonts.bold, fontSize: 15 },
  choiceMade: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  endTitle: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 27, color: colors.ink, textAlign: 'center' },
  secondary: { height: 52, paddingHorizontal: 20, borderRadius: 999, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
});
