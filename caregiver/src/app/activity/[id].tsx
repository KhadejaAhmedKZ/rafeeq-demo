import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, fonts, shadow } from '../../theme';
import { T, styles as ui } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { DOCK_SPACE, TrainingDock } from '../../components/TrainingDock';
import { ACTIVITY_TITLES, markActivityDone, sourceName } from '../../data/training';
import { fmtClock } from '../../data/lessons';
import { DraggableList } from '../../components/DraggableList';

const shuffle = <X,>(a: X[]) => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
};

function Result({ ok, title, text, onRetry }: { ok: boolean; title: string; text: string; onRetry: () => void }) {
  return (
    <View style={{ gap: 14 }}>
      <View style={[s.card, shadow, { alignItems: 'center', gap: 8, paddingVertical: 24 }]}>
        <View style={[s.resIcon, { backgroundColor: ok ? colors.greenBg : colors.redBg }]}>
          <Feather name={ok ? 'check' : 'rotate-ccw'} size={30} color={ok ? colors.green : colors.red} />
        </View>
        <Text style={s.resTitle}>{title}</Text>
        <T style={{ textAlign: 'center' }}>{text}</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable onPress={onRetry} style={({ pressed }) => [s.secondary, pressed && ui.pressed]}><Text style={s.secondaryText}>Try again</Text></Pressable>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [ui.primaryBtn, { flex: 1 }, pressed && ui.pressed]}><Text style={ui.primaryBtnText}>Done</Text></Pressable>
      </View>
    </View>
  );
}

// ---------- 1. Sequencing ----------
const SEQ = [
  'Note the time the seizure started',
  'Clear away hard or sharp objects and cushion the head',
  'Turn your child gently onto one side',
  'Stay with them, without holding them down',
  'If it lasts more than 5 minutes, call 998',
  'When it is over, stay until they are fully alert, then comfort them',
];

function Sequence({ setScroll }: { setScroll: (v: boolean) => void }) {
  const fresh = () => {
    let o = shuffle(SEQ.map((_, i) => i));
    while (o.every((x, i) => x === i)) o = shuffle(o);
    return o;
  };
  const [order, setOrder] = useState<number[]>(fresh);
  const [checked, setChecked] = useState(false);
  // Clearing the space and turning onto the side may happen in either order.
  const okAt = (pos: number) => {
    const it = order[pos];
    if (it === pos) return true;
    return (pos === 1 && it === 2 && order[2] === 1) || (pos === 2 && it === 1 && order[1] === 2);
  };
  const allRight = order.every((_, pos) => okAt(pos));
  const reset = () => { setOrder(fresh()); setChecked(false); };

  useEffect(() => { if (checked && allRight) markActivityDone('sequence'); }, [checked, allRight]);

  if (checked && allRight) return <Result ok title="All in the right order" text="You know the first-aid steps in order. Source: CDC – First Aid for Seizures." onRetry={reset} />;

  return (
    <View style={{ gap: 14 }}>
      <View style={s.hint}><Feather name="move" size={16} color={colors.plum} /><T style={{ flex: 1 }}>Drag the steps into the order you would do them during a convulsive seizure.</T></View>
      <DraggableList
        order={order}
        onChange={(o) => { setOrder(o); setChecked(false); }}
        rowHeight={72}
        onDragState={(d) => setScroll(!d)}
        renderRow={(it, pos, dragging) => {
          const good = checked && okAt(pos);
          const bad = checked && !good;
          return (
            <View style={[s.dragRow, dragging && s.dragRowOn, good && s.good, bad && s.bad]}>
              <View style={[s.seqNum, good && { backgroundColor: colors.green }, bad && { backgroundColor: colors.red }]}>
                <Text style={[s.seqNumText, (good || bad) && { color: colors.white }]}>{pos + 1}</Text>
              </View>
              <Text style={s.seqText} numberOfLines={3} selectable={false}>{SEQ[it]}</Text>
              <Feather name="menu" size={20} color={colors.muted} />
            </View>
          );
        }}
      />
      {checked && !allRight ? (
        <View style={[s.feedback, { backgroundColor: colors.redBg }]}>
          <Text style={[s.fbTitle, { color: colors.red }]}>Not quite. Drag the red steps to fix them</Text>
          <T>Think: time it, make it safe, side, stay without holding, 998 after 5 minutes, then stay until fully alert.</T>
          <T variant="small" style={{ color: colors.muted }}>Source: CDC – First Aid for Seizures</T>
        </View>
      ) : null}
      <Pressable onPress={() => setChecked(true)} style={({ pressed }) => [ui.primaryBtn, pressed && ui.pressed]}>
        <Text style={ui.primaryBtnText}>Check my order</Text>
      </Pressable>
    </View>
  );
}

// ---------- 2. Safe or unsafe (picture story) ----------
const FRAMES: { img: number; text: string; safe: boolean; why: string; src: string[] }[] = [
  { img: require('../../../assets/training/s02b.jpg'), text: 'Salem falls and starts to jerk. A relative rushes over and pushes a spoon between his teeth "so he won\'t bite his tongue".', safe: false, why: 'Never put anything in a child\'s mouth during a seizure. It can hurt their teeth or jaw.', src: ['CDC-003::006'] },
  { img: require('../../../assets/training/s04.jpg'), text: 'Huda kneels beside Salem and checks the clock to time the seizure.', safe: true, why: 'Timing the seizure tells you whether you need emergency help.', src: ['CDC-003::003'] },
  { img: require('../../../assets/training/s05.jpg'), text: 'She moves the coffee table away and puts a cushion under his head.', safe: true, why: 'Clearing the space and cushioning the head prevent injury.', src: ['CDC-003::004'] },
  { img: require('../../../assets/training/s06.jpg'), text: 'Grandma Mariam tries to hold Salem\'s arms down to stop the jerking.', safe: false, why: 'Holding a child down or stopping their movements can injure them.', src: ['CDC-003::006'] },
  { img: require('../../../assets/training/s08.jpg'), text: 'Huda gently turns Salem onto his side, mouth pointing to the floor.', safe: true, why: 'Lying on the side keeps the airway clear.', src: ['CDC-003::004'] },
  { img: require('../../../assets/training/s09.jpg'), text: 'Salem is drowsy. Huda waits until he is fully alert before giving him anything to drink.', safe: true, why: 'Food or water before the child is fully alert could cause choking.', src: ['CDC-003::006'] },
  { img: require('../../../assets/training/s10.jpg'), text: 'Huda keeps the video Grandma recorded to show Salem\'s doctor.', safe: true, why: 'A video of the seizure helps the doctor understand it.', src: ['YE-004::002'] },
];

function SafeUnsafe() {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const f = FRAMES[i];
  const picked = answers[i];
  const done = answers.length === FRAMES.length && i === FRAMES.length;
  const right = answers.filter((a, k) => a === FRAMES[k].safe).length;
  const reset = () => { setI(0); setAnswers([]); };

  useEffect(() => { if (done && right === FRAMES.length) markActivityDone('safe-unsafe'); }, [done, right]);

  if (done) {
    const ok = right === FRAMES.length;
    return <Result ok={ok} title={`${right} of ${FRAMES.length} correct`} text={ok ? 'You spotted every safe and unsafe action.' : 'Some actions were judged wrongly. Try the story again.'} onRetry={reset} />;
  }

  return (
    <View style={{ gap: 12 }}>
      <View style={s.progressRow}>{FRAMES.map((_, k) => <View key={k} style={[s.segBar, k <= i && { backgroundColor: colors.purple }]} />)}</View>
      <Text style={s.tag}>PICTURE {i + 1} OF {FRAMES.length}</Text>
      <Image source={f.img} style={s.storyImg} resizeMode="cover" accessibilityIgnoresInvertColors />
      <Text style={s.storyText}>{f.text}</Text>
      {picked === undefined ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => setAnswers([...answers, true])} style={({ pressed }) => [s.judge, { backgroundColor: colors.greenBg, borderColor: colors.green }, pressed && ui.pressed]}>
            <Feather name="thumbs-up" size={18} color={colors.green} /><Text style={[s.judgeText, { color: colors.green }]}>Safe</Text>
          </Pressable>
          <Pressable onPress={() => setAnswers([...answers, false])} style={({ pressed }) => [s.judge, { backgroundColor: colors.redBg, borderColor: colors.red }, pressed && ui.pressed]}>
            <Feather name="thumbs-down" size={18} color={colors.red} /><Text style={[s.judgeText, { color: colors.red }]}>Unsafe</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={[s.feedback, { backgroundColor: picked === f.safe ? colors.greenBg : colors.redBg }]}>
            <Text style={[s.fbTitle, { color: picked === f.safe ? colors.green : colors.red }]}>{picked === f.safe ? 'Correct' : 'Not quite'}: this is {f.safe ? 'safe' : 'unsafe'}</Text>
            <T>{f.why}</T>
            <T variant="small" style={{ color: colors.muted }}>Source: {sourceName(f.src[0])}</T>
          </View>
          <Pressable onPress={() => setI(i + 1)} style={({ pressed }) => [ui.primaryBtn, pressed && ui.pressed]}>
            <Text style={ui.primaryBtnText}>{i < FRAMES.length - 1 ? 'Next picture' : 'See result'}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

// ---------- 3. Timed drill: a seizure that lasts more than 5 minutes ----------
const SPEED = 10; // 5 simulated minutes pass in 30 seconds
type Act = { key: string; label: string; good: boolean };
const ACTS: Act[] = [
  { key: 'time', label: 'Start timing the seizure', good: true },
  { key: 'space', label: 'Clear the space and cushion his head', good: true },
  { key: 'side', label: 'Turn him gently onto his side', good: true },
  { key: 'hold', label: 'Hold his arms and legs still', good: false },
  { key: 'mouth', label: 'Put something in his mouth', good: false },
  { key: 'call', label: 'Call 998', good: true },
];

function Timed() {
  const [phase, setPhase] = useState<'intro' | 'run' | 'end'>('intro');
  const [sim, setSim] = useState(0);
  const [log, setLog] = useState<{ key: string; at: number }[]>([]);
  const acts = useMemo(() => shuffle(ACTS), []);
  const startRef = useRef(0);

  useEffect(() => {
    if (phase !== 'run') return;
    startRef.current = Date.now();
    const iv = setInterval(() => {
      const t = ((Date.now() - startRef.current) / 1000) * SPEED;
      setSim(t);
      if (t >= 390) { setPhase('end'); clearInterval(iv); } // 6:30 without a call ends the drill
    }, 100);
    return () => clearInterval(iv);
  }, [phase]);

  const did = (k: string) => log.find((l) => l.key === k);
  const act = (k: string) => {
    if (did(k)) return;
    const entry = { key: k, at: sim };
    setLog((l) => [...l, entry]);
    if (k === 'call') setPhase('end');
  };

  const reset = () => { setPhase('intro'); setSim(0); setLog([]); };
  const call = did('call');
  const timed = did('time');
  const bad = log.filter((l) => !ACTS.find((a) => a.key === l.key)!.good);
  const passed = !!call && call.at >= 300 && !!timed && timed.at <= 30 && !!did('space') && !!did('side') && bad.length === 0;

  useEffect(() => { if (phase === 'end' && passed) markActivityDone('timed'); }, [phase, passed]);

  if (phase === 'intro') {
    return (
      <View style={{ gap: 14 }}>
        <Image source={require('../../../assets/training/s04.jpg')} style={s.storyImg} resizeMode="cover" />
        <T>Salem's seizure is starting. Choose your actions as you would in real life. The clock runs 10 times faster than real time, so 5 minutes pass in 30 seconds.</T>
        <Pressable onPress={() => setPhase('run')} style={({ pressed }) => [ui.primaryBtn, pressed && ui.pressed]}>
          <Feather name="play" size={16} color={colors.white} /><Text style={ui.primaryBtnText}>Start the drill</Text>
        </Pressable>
      </View>
    );
  }

  if (phase === 'end') {
    const lines: { ok: boolean; text: string }[] = [
      { ok: !!timed && timed.at <= 30, text: timed ? `You started timing at ${fmtClock(timed.at)}.` : 'You did not time the seizure. Timing tells you when to call 998.' },
      { ok: !!did('space'), text: did('space') ? 'You made the space safe.' : 'You did not clear the space or cushion his head.' },
      { ok: !!did('side'), text: did('side') ? 'You turned him onto his side.' : 'You did not turn him onto his side to keep the airway clear.' },
      ...bad.map((b) => ({ ok: false, text: b.key === 'hold' ? 'You held him still. Holding a child down can injure them.' : 'You put something in his mouth. This can hurt the teeth or jaw.' })),
      { ok: !!call && call.at >= 300, text: !call ? 'The seizure passed 5 minutes and you did not call 998.' : call.at < 300 ? `You called 998 at ${fmtClock(call.at)}. The guidance is to call when a seizure lasts more than 5 minutes; if you are unsure, calling is never wrong.` : `You called 998 at ${fmtClock(call.at)}, once the seizure passed 5 minutes.` },
    ];
    return (
      <View style={{ gap: 12 }}>
        <Result ok={passed} title={passed ? 'Drill passed' : 'Drill not passed'} text={passed ? 'You handled a seizure lasting more than 5 minutes safely.' : 'Review the feedback below and try again.'} onRetry={reset} />
        <View style={[s.card, shadow, { gap: 10 }]}>
          {lines.map((l, k) => (
            <View key={k} style={{ flexDirection: 'row', gap: 10 }}>
              <Feather name={l.ok ? 'check-circle' : 'x-circle'} size={19} color={l.ok ? colors.green : colors.red} style={{ marginTop: 1 }} />
              <T style={{ flex: 1 }}>{l.text}</T>
            </View>
          ))}
          <T variant="small" style={{ color: colors.muted }}>Source: CDC – First Aid for Seizures</T>
        </View>
      </View>
    );
  }

  const over = sim >= 300;
  return (
    <View style={{ gap: 14 }}>
      <View style={[s.clock, over && { backgroundColor: colors.red }]}>
        <Text style={s.clockText}>{fmtClock(sim)}</Text>
        <Text style={s.clockSub}>{over ? 'Over 5 minutes' : 'Seizure in progress'}</Text>
      </View>
      <View style={{ gap: 8 }}>
        {acts.map((a) => {
          const d = did(a.key);
          return (
            <Pressable key={a.key} disabled={!!d} onPress={() => act(a.key)} style={({ pressed }) => [s.poolItem, d && { opacity: 0.5 }, pressed && ui.pressed]}>
              <Feather name={d ? 'check' : 'circle'} size={18} color={colors.purple} />
              <Text style={s.seqText}>{a.label}</Text>
              {d ? <Text style={s.stamp}>{fmtClock(d.at)}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function ActivityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const meta = ACTIVITY_TITLES[String(id)];
  const [scroll, setScroll] = useState(true);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Activity" />
      <ScrollView scrollEnabled={scroll} contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14, paddingBottom: DOCK_SPACE + 20 }}>
        {meta ? <Text style={s.title}>{meta.title}</Text> : null}
        {id === 'sequence' ? <Sequence setScroll={setScroll} /> : id === 'safe-unsafe' ? <SafeUnsafe /> : id === 'timed' ? <Timed /> : <T>This activity could not be found.</T>}
      </ScrollView>
      <TrainingDock />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 29, color: colors.ink },
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink },
  seqItem: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 14, padding: 10 },
  seqNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  seqNumText: { fontFamily: fonts.bold, fontSize: 13, color: colors.plum },
  seqText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.lav2, borderRadius: 14, padding: 12 },
  dragRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white, borderRadius: 16, paddingHorizontal: 12, cursor: 'grab' as any, userSelect: 'none' as any },
  dragRowOn: { borderColor: colors.purple, backgroundColor: colors.lav2 },
  poolItem: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: colors.lavDark, backgroundColor: colors.card, borderRadius: 14, padding: 13 },
  good: { borderColor: colors.green, backgroundColor: colors.greenBg },
  bad: { borderColor: colors.red, backgroundColor: colors.redBg },
  feedback: { borderRadius: 18, padding: 14, gap: 4 },
  fbTitle: { fontFamily: fonts.bold, fontSize: 15 },
  progressRow: { flexDirection: 'row', gap: 6 },
  segBar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.lavDark },
  tag: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, color: colors.purple },
  storyImg: { width: '100%', aspectRatio: 16 / 9, borderRadius: 18 },
  storyText: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 23, color: colors.ink },
  judge: { flex: 1, height: 54, borderRadius: 16, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  judgeText: { fontFamily: fonts.bold, fontSize: 16 },
  clock: { backgroundColor: colors.plum, borderRadius: 22, alignItems: 'center', paddingVertical: 18, gap: 2 },
  clockText: { fontFamily: fonts.headingBold, fontSize: 46, color: colors.white },
  clockSub: { fontFamily: fonts.semibold, fontSize: 14, color: colors.white },
  stamp: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  resIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  resTitle: { fontFamily: fonts.heading, fontSize: 21, color: colors.ink },
  secondary: { height: 52, paddingHorizontal: 20, borderRadius: 999, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
});
