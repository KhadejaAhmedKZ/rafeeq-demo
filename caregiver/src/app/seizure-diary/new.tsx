import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../../lib/i18n';
import { tr } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router, useLocalSearchParams } from 'expo-router';
import { alerts } from '../../data/alerts';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import { Card, MED_ICON, Icon, T, styles as ui } from '../../components/ui';
import { Chip, EntrySummary, FieldLabel, Notice, ScreenHeader, Segmented, Stepper, VideoPreview } from '../../components/diary';
import {
  AFTER_EFFECT_OPTIONS, DiaryEntry, INTERVENTION_OPTIONS, ONSET_OPTIONS, OnsetState, RescueOutcome, SIDED_SIGNS, SIDE_OPTIONS,
  SIGN_GROUPS, SeizureType, Side, TRIGGER_OPTIONS, TYPE_OPTIONS, carePlan, diary, formatDuration, suggestType, typeInfo,
} from '../../data/diary';
import { caregiver } from '../../data/mock';

const STEPS = ['When & video', 'During the seizure', 'Length & help given', 'After the seizure', 'Review'];
type StartPreset = 'now' | '15' | '30' | '60' | 'earlier';
const START_PRESETS: { key: StartPreset; label: string }[] = [
  { key: 'now', label: 'Just now' },
  { key: '15', label: '15 min ago' },
  { key: '30', label: '30 min ago' },
  { key: '60', label: '1 hour ago' },
  { key: 'earlier', label: 'Earlier' },
];
const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function dayChoices() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label = i === 0 ? 'Today' : i === 1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
    return { key: String(i), label };
  });
}

function niceTime(d: Date) {
  const now = new Date();
  const y = new Date(); y.setDate(now.getDate() - 1);
  const day = d.toDateString() === now.toDateString() ? 'Today'
    : d.toDateString() === y.toDateString() ? 'Yesterday'
    : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
  return `${day} at ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
}

function toggle(list: string[], key: string) {
  return list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
}

function say(title: string, msg: string) {
  title = tr(title); msg = tr(msg);
  if (Platform.OS === 'web') { (globalThis as any).alert?.(`${title}\n\n${msg}`); return; }
  Alert.alert(title, msg);
}

export default function NewSeizureLog() {
  const now = new Date();
  // Opened from a phone-detected alert: pre-fill the detected time and length.
  const params = useLocalSearchParams<{ at?: string; dur?: string; from?: string }>();
  const detectedAt = params.at ? new Date(String(params.at)) : null;
  const detectedSec = Number(params.dur ?? 0);
  const fromAlert = params.from ? String(params.from) : undefined;
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const [step, setStep] = useState(0);

  // Step 1 — when & video
  const base = detectedAt ?? now;
  const [preset, setPreset] = useState<StartPreset | undefined>(detectedAt ? 'earlier' : undefined);
  const [presetAt, setPresetAt] = useState(now.getTime()); // when the preset was tapped
  const [dayOffset, setDayOffset] = useState(detectedAt ? Math.round((startOfDay(now) - startOfDay(detectedAt)) / 86400000) : 0);
  const [hour12, setHour12] = useState(((base.getHours() + 11) % 12) + 1);
  const [minute, setMinute] = useState(detectedAt ? detectedAt.getMinutes() : now.getMinutes() - (now.getMinutes() % 5));
  const [pm, setPm] = useState(base.getHours() >= 12);
  const [onset, setOnset] = useState<OnsetState | undefined>(detectedAt && (base.getHours() < 6 || base.getHours() >= 21) ? 'asleep' : undefined);
  const [video, setVideo] = useState<DiaryEntry['video']>(undefined);

  // Live timer (seizure happening now)
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  // Step 2 — during
  const [signs, setSigns] = useState<string[]>([]);
  const [side, setSide] = useState<Side | undefined>(undefined);
  const [fall, setFall] = useState<boolean | undefined>(undefined);
  const [type, setType] = useState<SeizureType | undefined>(undefined);

  // Step 3 — length & help
  const [durMin, setDurMin] = useState(Math.floor(detectedSec / 60));
  const [durSec, setDurSec] = useState(detectedSec % 60);
  const [cluster, setCluster] = useState(false);
  const [rescueGiven, setRescueGiven] = useState<boolean | undefined>(undefined);
  const [rescueAfter, setRescueAfter] = useState(carePlan.giveAfterMin);
  const [rescueOutcome, setRescueOutcome] = useState<RescueOutcome | undefined>(undefined);
  const [interventions, setInterventions] = useState<string[]>([]);
  const [called998, setCalled998] = useState(false);

  // Step 4 — after
  const [afterEffects, setAfterEffects] = useState<string[]>([]);
  const [incontinent, setIncontinent] = useState<boolean | undefined>(undefined);
  const [injured, setInjured] = useState<boolean | undefined>(undefined);
  const [injury, setInjury] = useState('');
  const [recoveryMin, setRecoveryMin] = useState(15);
  const [triggers, setTriggers] = useState<string[]>([]);

  // Step 5 — review
  const [observer, setObserver] = useState(caregiver.name);
  const [notes, setNotes] = useState('');

  useEffect(() => () => { if (tick.current) clearInterval(tick.current); }, []);

  const startTimer = () => {
    const t = Date.now();
    const d = new Date(t);
    setTimerStart(t); setElapsed(0);
    setPreset('now'); setPresetAt(d.getTime());
    tick.current = setInterval(() => setElapsed(Math.floor((Date.now() - t) / 1000)), 500);
  };
  const stopTimer = () => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    const sec = Math.max(1, Math.floor((Date.now() - (timerStart ?? Date.now())) / 1000));
    setDurMin(Math.floor(sec / 60)); setDurSec(sec % 60);
    setTimerStart(null);
  };

  const recordVideo = async () => {
    try {
      // On the web the browser's own file/camera prompt handles access, so only ask on phones.
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { say('Camera access needed', 'Allow camera access in Settings to record seizures for Dr. Aisha, or use Upload video instead.'); return; }
      }
      const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['videos'], videoMaxDuration: 600 });
      if (!res.canceled && res.assets?.[0]) setVideo({ uri: res.assets[0].uri, durationMs: res.assets[0].duration ?? undefined });
    } catch {
      say('Camera not available', 'This device could not open the camera (for example on a simulator). Use Upload video to attach a recording instead.');
    }
  };
  const pickVideo = async () => {
    if (Platform.OS === 'ios') await ImagePicker.requestMediaLibraryPermissionsAsync();
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'] });
    if (!res.canceled && res.assets?.[0]) setVideo({ uri: res.assets[0].uri, durationMs: res.assets[0].duration ?? undefined });
  };

  const toggleSign = (groupSingle: boolean | undefined, groupKeys: string[], key: string) => {
    setSigns((prev) => {
      if (!groupSingle) return toggle(prev, key);
      const without = prev.filter((k) => !groupKeys.includes(k));
      return prev.includes(key) ? without : [...without, key];
    });
  };

  const needsSide = signs.some((k) => SIDED_SIGNS.includes(k));
  const suggestion = useMemo(() => suggestType(signs, side), [signs, side]);
  const durationSec = durMin * 60 + durSec;
  const longSeizure = durationSec >= carePlan.giveAfterMin * 60;

  const startDate = useMemo(() => {
    if (preset && preset !== 'earlier') {
      const mins = preset === 'now' ? 0 : Number(preset);
      return new Date(presetAt - mins * 60000);
    }
    const d = new Date();
    d.setDate(d.getDate() - dayOffset);
    d.setHours((hour12 % 12) + (pm ? 12 : 0), minute, 0, 0);
    return d;
  }, [preset, presetAt, dayOffset, hour12, minute, pm]);
  const startedAt = startDate.toISOString();
  const startInFuture = preset === 'earlier' && startDate.getTime() > Date.now() + 60000;

  const draft: Omit<DiaryEntry, 'id'> = {
    startedAt,
    onset: onset ?? 'awake',
    video,
    signs,
    side: needsSide ? side : undefined,
    type: type ?? suggestion ?? 'unsure',
    durationSec,
    cluster,
    triggers,
    rescue: rescueGiven
      ? { given: true, med: `${carePlan.rescueMed} ${carePlan.rescueDose}`, minutesAfterStart: rescueAfter, outcome: rescueOutcome ?? 'unsure' }
      : { given: false },
    called998,
    interventions,
    recoveryMin,
    afterEffects,
    fall: !!fall,
    incontinent: !!incontinent,
    injury: injured ? (injury.trim() || 'Yes (not described)') : '',
    observer,
    notes,
    source: fromAlert ? 'phone' : 'caregiver',
  };

  // Required questions (marked *) for each step. Next turns on once they're answered.
  const missing: string[] = [];
  if (step === 0 && (!preset || startInFuture)) missing.push('start time');
  if (step === 0 && !onset) missing.push('awake or asleep');
  if (step === 1 && fall === undefined) missing.push('fall');
  if (step === 1 && !type && !suggestion) missing.push('type');
  if (step === 2 && durationSec === 0 && timerStart === null) missing.push('length');
  if (step === 2 && rescueGiven === undefined) missing.push('rescue medicine');
  const canContinue = missing.length === 0;

  const next = () => {
    if (timerStart !== null && step >= 1) stopTimer();
    if (!canContinue) return;
    if (step === 1 && !type && suggestion) setType(suggestion);
    if (step < STEPS.length - 1) setStep(step + 1);
  };
  const back = () => (step === 0 ? (router.canGoBack() ? router.back() : router.replace('/' as never)) : setStep(step - 1));

  const save = () => {
    const id = diary.add(draft);
    if (fromAlert) alerts.resolve(fromAlert, 'Confirmed and added to the seizure diary');
    router.replace(`/seizure-diary/${id}?saved=1` as never);
  };

  const videoCard = (
    <Card style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Video of the seizure</Text>
          <T variant="small">The most useful thing you can give Dr. Aisha</T>
        </View>
        <View style={s.badge}><Text style={s.badgeText}>Recommended</Text></View>
      </View>
      {video ? (
        <>
          <VideoPreview uri={video.uri} height={190} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={pickVideo} style={({ pressed }) => [s.smallBtn, pressed && ui.pressed]}>
              <Feather name="refresh-cw" size={15} color={colors.plum} /><Text style={s.smallBtnText}>Replace</Text>
            </Pressable>
            <Pressable onPress={() => setVideo(undefined)} style={({ pressed }) => [s.smallBtn, { borderColor: colors.red }, pressed && ui.pressed]}>
              <Feather name="trash-2" size={15} color={colors.red} /><Text style={[s.smallBtnText, { color: colors.red }]}>Remove</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={recordVideo} accessibilityRole="button" style={({ pressed }) => [s.videoTile, s.videoTileMain, pressed && ui.pressed]}>
              <View style={[s.videoIcon, { backgroundColor: 'rgba(255,255,255,0.18)' }]}><Feather name="video" size={24} color={colors.white} /></View>
              <Text style={[s.videoTitle, { color: colors.white }]}>Record video</Text>
              <Text style={[s.videoSub, { color: colors.lav }]}>Opens the camera</Text>
            </Pressable>
            <Pressable onPress={pickVideo} accessibilityRole="button" style={({ pressed }) => [s.videoTile, pressed && ui.pressed]}>
              <View style={[s.videoIcon, { backgroundColor: colors.lav }]}><Feather name="upload" size={24} color={colors.plum} /></View>
              <Text style={s.videoTitle}>Upload video</Text>
              <Text style={s.videoSub}>From your phone's gallery</Text>
            </Pressable>
          </View>
          <T variant="small">Tip: film from the start if you can, with her whole body and face in view.</T>
        </>
      )}
    </Card>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Log a seizure" onBack={back}
        right={<Pressable onPress={() => router.push('/seizure-diary' as never)} hitSlop={8}><Text style={s.link}>Diary</Text></Pressable>} />

      {/* Progress */}
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {STEPS.map((_, i) => <View key={i} style={[s.bar, i <= step && { backgroundColor: colors.plum }]} />)}
        </View>
        <Text style={s.stepLabel}>Step {step + 1} of {STEPS.length} · {STEPS[step]}</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {step === 0 && (
            <>
              {fromAlert ? <Notice tone="info" icon="smartphone" text="Filled in from the phone's detection: start time and length. Check them and add what you saw." /> : null}
              {/* Live timer */}
              <Card style={{ gap: 12, backgroundColor: timerStart ? colors.redBg : colors.card, borderColor: timerStart ? colors.red : colors.border }}>
                {timerStart === null ? (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <View style={[s.round, { backgroundColor: colors.redBg }]}><Feather name="clock" size={22} color={colors.red} /></View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.cardTitle}>Seizure happening now?</Text>
                        <T variant="small">Start the timer. Keep Lina safe first, then record if you can.</T>
                      </View>
                    </View>
                    <Pressable onPress={startTimer} style={({ pressed }) => [s.dangerBtn, pressed && ui.pressed]}>
                      <Feather name="play" size={18} color={colors.white} />
                      <Text style={s.btnText}>Start seizure timer</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Text style={[s.cardTitle, { color: colors.red }]}>Timing the seizure</Text>
                    <Text style={s.timer}>{String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}</Text>
                    {elapsed >= carePlan.giveAfterMin * 60 ? (
                      <Notice tone="danger" icon="alert-triangle" text={`Over ${carePlan.giveAfterMin} minutes. Give ${carePlan.rescueMed} ${carePlan.rescueDose} as in Lina's care plan and call 998.`} />
                    ) : (
                      <T variant="small">Turn her on her side, move hard objects away, don't put anything in her mouth.</T>
                    )}
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <Pressable onPress={recordVideo} style={({ pressed }) => [s.outlineBtn, { flex: 1 }, pressed && ui.pressed]}>
                        <Feather name="video" size={17} color={colors.plum} /><Text style={s.outlineText}>Record</Text>
                      </Pressable>
                      <Pressable onPress={stopTimer} style={({ pressed }) => [s.dangerBtn, { flex: 1 }, pressed && ui.pressed]}>
                        <Feather name="square" size={16} color={colors.white} /><Text style={s.btnText}>It stopped</Text>
                      </Pressable>
                    </View>
                  </>
                )}
                {timerStart === null && durationSec > 0 && !fromAlert ? <Notice tone="good" icon="check-circle" text={`Timed: ${formatDuration(durationSec)}. Saved to the length step.`} /> : null}
              </Card>

              <Card style={{ gap: 12 }}>
                <FieldLabel title="When did the seizure start?" required />
                <View style={s.wrap}>
                  {START_PRESETS.map((o) => (
                    <Chip key={o.key} label={o.label} selected={preset === o.key}
                      onPress={() => { setPreset(o.key); setPresetAt(Date.now()); }} />
                  ))}
                </View>
                {preset === 'earlier' && (
                  <View style={s.picker}>
                    <Text style={s.pickLabel}>Day</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                      {dayChoices().map((d) => <Chip key={d.key} label={d.label} selected={String(dayOffset) === d.key} onPress={() => setDayOffset(Number(d.key))} />)}
                    </ScrollView>
                    <Text style={s.pickLabel}>Hour</Text>
                    <View style={s.grid}>
                      {HOURS.map((h) => (
                        <Pressable key={h} onPress={() => setHour12(h)} style={[s.cell, hour12 === h && s.cellOn]}>
                          <Text style={[s.cellText, hour12 === h && { color: colors.white }]}>{h}</Text>
                        </Pressable>
                      ))}
                    </View>
                    <Text style={s.pickLabel}>Minutes</Text>
                    <View style={s.grid}>
                      {MINUTES.map((m) => (
                        <Pressable key={m} onPress={() => setMinute(m)} style={[s.cell, minute === m && s.cellOn]}>
                          <Text style={[s.cellText, minute === m && { color: colors.white }]}>:{String(m).padStart(2, '0')}</Text>
                        </Pressable>
                      ))}
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {[false, true].map((isPm) => (
                        <Pressable key={String(isPm)} onPress={() => setPm(isPm)} style={[s.ampm, pm === isPm && s.cellOn]}>
                          <Text style={[s.cellText, pm === isPm && { color: colors.white }]}>{isPm ? 'PM' : 'AM'}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}
                {preset ? (
                  <View style={[s.startedBox, startInFuture && { backgroundColor: colors.redBg }]}>
                    <Feather name={startInFuture ? 'alert-circle' : 'clock'} size={18} color={startInFuture ? colors.red : colors.plum} />
                    <Text style={[s.startedText, startInFuture && { color: colors.red }]}>
                      {startInFuture ? 'That time is in the future. Pick an earlier time.' : `Started ${niceTime(startDate)}`}
                    </Text>
                  </View>
                ) : null}
              </Card>

              <Card>
                <FieldLabel title="What was Lina doing?" required />
                <Segmented options={ONSET_OPTIONS} value={onset} onChange={setOnset} />
              </Card>

              {videoCard}
            </>
          )}

          {step === 1 && (
            <>
              <Notice tone="info" icon="info" text="Tick anything you remember seeing. You can skip what you didn't notice. Only the questions marked * are needed." />
              {SIGN_GROUPS.map((g) => (
                <Card key={g.title}>
                  <FieldLabel title={g.title} hint={g.single ? 'Choose one' : undefined} />
                  <View style={s.wrap}>
                    {g.items.map((it) => (
                      <Chip key={it.key} label={it.label} selected={signs.includes(it.key)}
                        onPress={() => toggleSign(g.single, g.items.map((i) => i.key), it.key)} />
                    ))}
                  </View>
                </Card>
              ))}
              {needsSide && (
                <Card>
                  <FieldLabel title="Which side of the body?" hint="One-sided signs help the doctor find where it starts" />
                  <Segmented options={SIDE_OPTIONS} value={side} onChange={setSide} />
                </Card>
              )}
              <Card>
                <FieldLabel title="Did she fall?" required />
                <Segmented options={[{ key: 'yes', label: 'Yes' }, { key: 'no', label: 'No' }]} value={fall === undefined ? undefined : fall ? 'yes' : 'no'} onChange={(k) => setFall(k === 'yes')} />
              </Card>
              <Card style={{ gap: 10 }}>
                <FieldLabel title="Which best describes it?" hint="Your best guess is fine. Dr. Aisha will confirm." required />
                {suggestion && !type ? <Notice tone="info" icon="zap" text={`From what you ticked, this looks like: ${typeInfo(suggestion).label.toLowerCase()} (${typeInfo(suggestion).clinical}).`} /> : null}
                {TYPE_OPTIONS.map((o) => {
                  const on = (type ?? suggestion) === o.key;
                  return (
                    <Pressable key={o.key} onPress={() => setType(o.key)} style={[s.option, on && s.optionOn]}>
                      <View style={[s.radio, on && { borderColor: colors.plum }]}>{on ? <View style={s.radioDot} /> : null}</View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.optionTitle}>{o.label}</Text>
                        <T variant="small">{o.clinical}</T>
                      </View>
                    </Pressable>
                  );
                })}
              </Card>
            </>
          )}

          {step === 2 && (
            <>
              <Card style={{ gap: 12 }}>
                <FieldLabel title="Length of seizure" hint="From the first sign until it stopped" required />
                <View style={s.wrap}>
                  {[[0, 30], [1, 0], [2, 0], [3, 0], [5, 0]].map(([m, sec]) => (
                    <Chip key={`${m}-${sec}`} label={m === 0 ? '30 s' : m === 5 ? '5 min+' : `${m} min`} selected={durMin === m && durSec === sec}
                      onPress={() => { setDurMin(m); setDurSec(sec); }} />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Stepper value={durMin} onChange={setDurMin} max={60} unit="min" />
                  <Stepper value={durSec} onChange={setDurSec} max={55} step={5} unit="sec" />
                </View>
                {longSeizure ? <Notice tone="danger" icon="alert-triangle" text={`Seizures of ${carePlan.giveAfterMin} minutes or more are an emergency. If it's still happening: give rescue medicine and call 998.`} /> : null}
                <Pressable onPress={() => setCluster(!cluster)} style={s.checkRow}>
                  <View style={[s.checkbox, cluster && s.checkboxOn]}>{cluster ? <Feather name="check" size={14} color={colors.white} /> : null}</View>
                  <T style={{ flex: 1 }}>More than one seizure in a row (cluster)</T>
                </Pressable>
              </Card>

              <Card style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={[s.round, { backgroundColor: colors.lav }]}><Icon spec={MED_ICON} size={20} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.cardTitle}>Rescue medicine given?</Text>
                    <T variant="small">Care plan: {carePlan.rescueMed} {carePlan.rescueDose} after {carePlan.giveAfterMin} min</T>
                  </View>
                </View>
                <Segmented options={[{ key: 'yes', label: 'Yes' }, { key: 'no', label: 'No' }]} value={rescueGiven === undefined ? undefined : rescueGiven ? 'yes' : 'no'} onChange={(k) => setRescueGiven(k === 'yes')} />
                {rescueGiven && (
                  <>
                    <FieldLabel title="Given how long after it started?" />
                    <Stepper value={rescueAfter} onChange={setRescueAfter} max={60} unit="min" />
                    <FieldLabel title="Did the seizure stop afterwards?" />
                    <Segmented options={[{ key: 'stopped' as RescueOutcome, label: 'Yes, it stopped' }, { key: 'not-stopped' as RescueOutcome, label: 'No' }, { key: 'unsure' as RescueOutcome, label: 'Not sure' }]} value={rescueOutcome} onChange={setRescueOutcome} />
                  </>
                )}
              </Card>

              <Card style={{ gap: 4 }}>
                <FieldLabel title="Anything else done?" />
                <View style={s.wrap}>
                  {INTERVENTION_OPTIONS.map((o) => <Chip key={o.key} label={o.label} selected={interventions.includes(o.key)} onPress={() => setInterventions(toggle(interventions, o.key))} />)}
                  <Chip label="Called 998" icon="phone" selected={called998} onPress={() => setCalled998(!called998)} />
                </View>
              </Card>
            </>
          )}

          {step === 3 && (
            <>
              <Card>
                <FieldLabel title="How was she afterwards?" />
                <View style={s.wrap}>
                  {AFTER_EFFECT_OPTIONS.map((o) => <Chip key={o.key} label={o.label} selected={afterEffects.includes(o.key)} onPress={() => setAfterEffects(toggle(afterEffects, o.key))} />)}
                </View>
              </Card>
              <Card style={{ gap: 12 }}>
                <FieldLabel title="Length of recovery" hint="Until she was back to her usual self" />
                <View style={s.wrap}>
                  {[5, 15, 30, 60].map((m) => <Chip key={m} label={m === 60 ? '1 hour+' : `${m} min`} selected={recoveryMin === m} onPress={() => setRecoveryMin(m)} />)}
                </View>
                <Stepper value={recoveryMin} onChange={setRecoveryMin} max={240} step={5} unit="min" />
              </Card>
              <Card style={{ gap: 12 }}>
                <View>
                  <FieldLabel title="Wet herself (incontinent)?" />
                  <Segmented options={[{ key: 'yes', label: 'Yes' }, { key: 'no', label: 'No' }]} value={incontinent === undefined ? undefined : incontinent ? 'yes' : 'no'} onChange={(k) => setIncontinent(k === 'yes')} />
                </View>
                <View>
                  <FieldLabel title="Any injury?" />
                  <Segmented options={[{ key: 'yes', label: 'Yes' }, { key: 'no', label: 'No' }]} value={injured === undefined ? undefined : injured ? 'yes' : 'no'} onChange={(k) => setInjured(k === 'yes')} />
                </View>
                {injured && <TextInput value={injury} onChangeText={setInjury} placeholder="What kind? e.g. bit tongue, bumped head" placeholderTextColor={colors.muted} style={s.input} />}
              </Card>
              <Card>
                <FieldLabel title="Possible triggers" hint="Anything in the last 24 hours that might have set it off" />
                <View style={s.wrap}>
                  {TRIGGER_OPTIONS.map((o) => (
                    <Chip key={o.key} label={o.label} icon={o.icon} selected={triggers.includes(o.key)}
                      onPress={() => setTriggers(o.key === 'none' ? (triggers.includes('none') ? [] : ['none']) : toggle(triggers.filter((k) => k !== 'none'), o.key))} />
                  ))}
                </View>
              </Card>
            </>
          )}

          {step === 4 && (
            <>
              <Notice tone="info" icon="file-text" text="This is what Dr. Aisha will see. Check it, then save." />
              {videoCard}
              <EntrySummary entry={draft} />
              <Card style={{ gap: 12 }}>
                <View>
                  <FieldLabel title="Who saw the seizure?" />
                  <TextInput value={observer} onChangeText={setObserver} placeholder="Name of observer" placeholderTextColor={colors.muted} style={s.input} />
                </View>
                <View>
                  <FieldLabel title="Anything else to tell the doctor?" />
                  <TextInput value={notes} onChangeText={setNotes} multiline placeholder="e.g. she said her tummy felt funny before it started" placeholderTextColor={colors.muted} style={[s.input, { minHeight: 90, textAlignVertical: 'top' }]} />
                </View>
              </Card>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer */}
      {!canContinue && step < STEPS.length - 1 ? (
        <Text style={s.footHint}>Answer the questions marked <Text style={{ color: colors.red }}>*</Text> to continue</Text>
      ) : null}
      <View style={s.footer}>
        {step > 0 ? (
          <Pressable onPress={back} style={({ pressed }) => [s.outlineBtn, { paddingHorizontal: 22 }, pressed && ui.pressed]}>
            <Text style={s.outlineText}>Back</Text>
          </Pressable>
        ) : null}
        {step < STEPS.length - 1 ? (
          <Pressable onPress={next} disabled={!canContinue} accessibilityState={{ disabled: !canContinue }}
            style={({ pressed }) => [s.primaryBtn, { flex: 1 }, !canContinue && s.btnDisabled, pressed && canContinue && ui.pressed]}>
            <Text style={s.btnText}>Next</Text><Feather name="arrow-right" size={18} color={colors.white} />
          </Pressable>
        ) : (
          <Pressable onPress={save} style={({ pressed }) => [s.primaryBtn, { flex: 1 }, pressed && ui.pressed]}>
            <Feather name="check" size={18} color={colors.white} /><Text style={s.btnText}>Save to diary</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  link: { fontFamily: fonts.semibold, fontSize: 15, color: colors.purple },
  bar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.lavDark },
  stepLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted },
  cardTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  timer: { fontFamily: fonts.headingBold, fontSize: 52, lineHeight: 60, color: colors.red, textAlign: 'center' },
  picker: { gap: 8, backgroundColor: colors.bg, borderRadius: 16, padding: 12 },
  pickLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '14%', flexGrow: 1, height: 40, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.plum, borderColor: colors.plum },
  cellText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum },
  ampm: { flex: 1, height: 42, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  startedBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.lav2, borderRadius: 12, padding: 12 },
  startedText: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  videoTile: { flex: 1, minHeight: 128, borderRadius: 18, borderWidth: 1.5, borderColor: colors.plum, backgroundColor: colors.card, padding: 14, gap: 6, justifyContent: 'center' },
  videoTileMain: { backgroundColor: colors.plum },
  videoIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  videoTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
  videoSub: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  smallBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1.5, borderColor: colors.plum },
  smallBtnText: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.plum },
  btnDisabled: { backgroundColor: colors.lavDark },
  footHint: { textAlign: 'center', fontFamily: fonts.medium, fontSize: 12.5, color: colors.muted, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { backgroundColor: colors.greenBg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.green },
  primaryBtn: { height: 50, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dangerBtn: { height: 50, borderRadius: 999, backgroundColor: colors.red, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  outlineBtn: { height: 50, borderRadius: 999, borderWidth: 1.5, borderColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.white },
  outlineText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bg },
  optionOn: { borderColor: colors.plum, backgroundColor: colors.lav2 },
  optionTitle: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.ink },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.plum },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 4 },
  checkbox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: colors.plum, borderColor: colors.plum },
  input: { backgroundColor: colors.bg, borderRadius: 14, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
});
