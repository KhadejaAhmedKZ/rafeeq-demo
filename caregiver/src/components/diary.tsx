import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { colors, fonts } from '../theme';
import { T } from './ui';
import {
  AFTER_EFFECT_OPTIONS, DiaryEntry, INTERVENTION_OPTIONS, ONSET_OPTIONS, SIDE_OPTIONS, SIGN_GROUPS, TRIGGER_OPTIONS,
  carePlan, formatDateTime, formatDuration, labelFor, typeInfo,
} from '../data/diary';

export function ScreenHeader({ title, right, onBack }: { title: string; right?: React.ReactNode; onBack?: () => void }) {
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/' as never)));
  return (
    <View style={s.header}>
      <Pressable accessibilityLabel="Back" onPress={back} style={[s.headerBtn, { width: 64, alignItems: 'flex-start', paddingLeft: 6 }]} hitSlop={8}>
        <Feather name="chevron-left" size={26} color={colors.ink} />
      </Pressable>
      <Text style={s.headerTitle} numberOfLines={1}>{title}</Text>
      <View style={[s.headerBtn, { width: 64, alignItems: 'flex-end', paddingRight: 6 }]}>{right}</View>
    </View>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: selected }}
      style={({ pressed }) => [s.chip, selected && s.chipOn, pressed && { opacity: 0.8 }]}>
      {selected ? <Feather name="check" size={14} color={colors.white} /> : icon ? <Feather name={icon as never} size={14} color={colors.plum} /> : null}
      <Text style={[s.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<K extends string>({ options, value, onChange }: { options: { key: K; label: string; icon?: string }[]; value: K | undefined; onChange: (k: K) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => <Chip key={o.key} label={o.label} icon={o.icon} selected={value === o.key} onPress={() => onChange(o.key)} />)}
    </View>
  );
}

export function Stepper({ value, onChange, min = 0, max = 999, step = 1, unit }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit: string }) {
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel={`Less ${unit}`} onPress={() => onChange(Math.max(min, value - step))} style={s.stepBtn} hitSlop={6}>
        <Feather name="minus" size={18} color={colors.plum} />
      </Pressable>
      <View style={{ alignItems: 'center', minWidth: 44 }}>
        <Text style={s.stepValue}>{value}</Text>
        <Text style={s.stepUnit}>{unit}</Text>
      </View>
      <Pressable accessibilityLabel={`More ${unit}`} onPress={() => onChange(Math.min(max, value + step))} style={s.stepBtn} hitSlop={6}>
        <Feather name="plus" size={18} color={colors.plum} />
      </Pressable>
    </View>
  );
}

export function FieldLabel({ title, hint, required }: { title: string; hint?: string; required?: boolean }) {
  return (
    <View style={{ gap: 2, marginBottom: 10 }}>
      <Text style={s.fieldTitle}>{title}{required ? <Text style={{ color: colors.red }}> *</Text> : null}</Text>
      {hint ? <T variant="small">{hint}</T> : null}
    </View>
  );
}

export function Notice({ tone, icon, text }: { tone: 'danger' | 'info' | 'good'; icon: string; text: string }) {
  const c = tone === 'danger' ? { bg: colors.redBg, fg: colors.red } : tone === 'good' ? { bg: colors.greenBg, fg: colors.green } : { bg: colors.lav2, fg: colors.plum };
  return (
    <View style={[s.notice, { backgroundColor: c.bg }]}>
      <Feather name={icon as never} size={18} color={c.fg} />
      <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: tone === 'danger' ? c.fg : colors.ink }}>{text}</Text>
    </View>
  );
}

export function VideoPreview({ uri, height = 200 }: { uri: string; height?: number }) {
  const player = useVideoPlayer(uri, (p) => { p.loop = false; });
  return (
    <View style={{ borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' }}>
      <VideoView player={player} nativeControls contentFit="contain" style={{ width: '100%', height }} />
    </View>
  );
}

/** Doctor-ready summary of one entry, used on the review step and the entry screen. */
export function EntrySummary({ entry }: { entry: Omit<DiaryEntry, 'id'> }) {
  const when = formatDateTime(entry.startedAt);
  const t = typeInfo(entry.type);
  const seen = SIGN_GROUPS
    .map((g) => {
      const picked = g.items.filter((i) => entry.signs.includes(i.key)).map((i) => i.label.toLowerCase());
      return picked.length ? `${g.title}: ${picked.join(', ')}` : null;
    })
    .filter(Boolean) as string[];
  const interventions = [
    entry.rescue.given
      ? `Rescue medicine: ${entry.rescue.med ?? carePlan.rescueMed}, ${entry.rescue.minutesAfterStart ?? '?'} min after start (${entry.rescue.outcome === 'stopped' ? 'seizure stopped' : entry.rescue.outcome === 'not-stopped' ? 'did not stop it' : 'not sure if it helped'})`
      : 'No rescue medicine',
    ...entry.interventions.map((k) => labelFor(INTERVENTION_OPTIONS, k)),
    entry.called998 ? 'Called 998' : null,
  ].filter(Boolean) as string[];
  const rows: [string, string][] = [
    ['When', `${when.full} · ${labelFor(ONSET_OPTIONS, entry.onset)}`],
    ['Type', `${t.clinical} (${t.label.toLowerCase()})`],
    ['During the seizure', (seen.length ? seen.join('\n') : 'Not recorded')
      + (entry.side && entry.side !== 'unsure' ? `\nSide: ${labelFor(SIDE_OPTIONS, entry.side).toLowerCase()}` : '')
      + `\nFall: ${entry.fall ? 'yes' : 'no'}`],
    ['Length of seizure', formatDuration(entry.durationSec) + (entry.cluster ? ' · more than one seizure in a row' : '')],
    ['Interventions', interventions.join('\n')],
    ['After the seizure', [
      entry.afterEffects.length ? entry.afterEffects.map((k) => labelFor(AFTER_EFFECT_OPTIONS, k)).join(', ') : 'Not recorded',
      `Incontinent: ${entry.incontinent ? 'yes' : 'no'}`,
      `Injury: ${entry.injury.trim() ? entry.injury.trim() : 'no'}`,
    ].join('\n')],
    ['Length of recovery', `${entry.recoveryMin} min until back to normal`],
    ['Possible triggers', entry.triggers.length ? entry.triggers.map((k) => labelFor(TRIGGER_OPTIONS, k)).join(', ') : 'Not recorded'],
    ['Video', entry.video ? `Recorded${entry.video.durationMs ? ` (${formatDuration(Math.round(entry.video.durationMs / 1000))})` : ''}` : 'None'],
    ['Observer', entry.observer.trim() || 'Not recorded'],
  ];
  if (entry.notes.trim()) rows.push(['Notes', entry.notes.trim()]);
  return (
    <View style={s.summary}>
      {rows.map(([k, v], i) => (
        <View key={k} style={[s.summaryRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
          <Text style={s.summaryKey}>{k}</Text>
          <Text style={s.summaryVal}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10 },
  headerBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontFamily: fonts.heading, fontSize: 19, color: colors.ink },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 40, borderRadius: 999, backgroundColor: colors.lav2, borderWidth: 1, borderColor: colors.lavDark },
  chipOn: { backgroundColor: colors.plum, borderColor: colors.plum },
  chipText: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.plum },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.lav2, borderRadius: 16, paddingHorizontal: 6, paddingVertical: 6, alignSelf: 'flex-start' },
  stepBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: fonts.headingBold, fontSize: 22, color: colors.ink },
  stepUnit: { fontFamily: fonts.body, fontSize: 11, color: colors.muted, marginTop: -2 },
  fieldTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 14, padding: 12 },
  summary: { backgroundColor: colors.card, borderRadius: 18, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 },
  summaryRow: { paddingVertical: 11, gap: 3 },
  summaryKey: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.4 },
  summaryVal: { fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 20, color: colors.ink },
});
