import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '../lib/i18n';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Feather } from '../lib/icons';
import { colors, fonts } from '../theme';
import { dayLetters, tr } from '../lib/i18n';

/*
 * Insights charts. One accent hue (plum) carries the data, a pale lavender carries
 * "everything else", and amber/red/green are kept for status only. Grids and axes
 * stay quiet so the marks and a few direct labels do the talking.
 */

const ACCENT = colors.plum;
const SOFT = colors.lavDark;
const TRACK = '#EFE4F6';
const fmtDur = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

// ---------- Seizure calendar ----------

type Day = { date: string; count: number };
type Event = { date: string; seconds: number };

/** 4-week calendar: one square per day, filled on seizure days. Tap a day for details. */
export function SeizureCalendar({ days, events, width }: { days: Day[]; events: Event[]; width: number }) {
  const [sel, setSel] = useState<number>(() => {
    let last = -1;
    days.forEach((d, i) => { if (d.count > 0) last = i; });
    return last;
  });
  const weekW = 34;
  const gap = 6;
  const cell = Math.min(38, Math.floor((width - weekW - gap * 6) / 7));
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, w) => days.slice(w * 7, w * 7 + 7));
  const picked = sel >= 0 ? days[sel] : null;
  const ev = picked ? events.find((e) => picked.date.endsWith(e.date)) : undefined;

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap, paddingRight: weekW }}>
        {dayLetters().map((d, i) => (
          <Text key={i} style={{ width: cell, textAlign: 'center', fontFamily: fonts.medium, fontSize: 11, color: colors.muted }}>{d}</Text>
        ))}
      </View>
      {weeks.map((wk, w) => {
        const total = wk.reduce((a, d) => a + d.count, 0);
        return (
          <View key={w} style={{ flexDirection: 'row', alignItems: 'center', gap }}>
            {wk.map((d, i) => {
              const idx = w * 7 + i;
              const on = d.count > 0;
              const isSel = idx === sel;
              const today = idx === days.length - 1;
              return (
                <Pressable key={i} onPress={() => setSel(idx)} accessibilityLabel={`${d.date}: ${d.count} seizure${d.count === 1 ? '' : 's'}`}
                  style={{
                    width: cell, height: cell, borderRadius: 10,
                    backgroundColor: on ? ACCENT : TRACK,
                    borderWidth: isSel || today ? 2 : 0,
                    borderColor: isSel ? colors.ink : colors.purple,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                  <Text style={{ fontFamily: on ? fonts.semibold : fonts.body, fontSize: 11, color: on ? colors.white : colors.muted }}>
                    {d.date.split(' ').pop()}
                  </Text>
                </Pressable>
              );
            })}
            <Text style={{ width: weekW - gap, textAlign: 'right', fontFamily: fonts.semibold, fontSize: 12, color: total ? colors.ink : colors.muted }}>{total}</Text>
          </View>
        );
      })}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: colors.ink }}>
          {picked ? (picked.count ? (ev ? `${picked.date} · seizure, ${fmtDur(ev.seconds)} min` : `${picked.date} · seizure`) : `${picked.date} · seizure-free`) : 'Tap a day'}
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.muted }}>per week</Text>
      </View>
    </View>
  );
}

// ---------- Time of day ----------

const TOD_ICON: Record<string, string> = { Night: 'moon', Morning: 'sunrise', Afternoon: 'sun', Evening: 'sunset' };

/** Four columns, the busiest one highlighted. */
export function TimeOfDayBars({ data }: { data: { label: string; sub?: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const peak = Math.max(...data.map((d) => d.value));
  const H = 96;
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {data.map((d) => {
        const isPeak = d.value === peak && peak > 0;
        const h = d.value ? Math.max(10, (d.value / max) * H) : 4;
        return (
          <View key={d.label} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <View style={{ height: H + 22, justifyContent: 'flex-end', alignItems: 'center', alignSelf: 'stretch' }}>
              <Text style={{ fontFamily: fonts.headingBold, fontSize: 16, color: d.value ? colors.ink : colors.muted, marginBottom: 4 }}>{d.value}</Text>
              <View style={{ alignSelf: 'stretch', marginHorizontal: 6, height: h, borderRadius: 8, backgroundColor: isPeak ? ACCENT : d.value ? SOFT : TRACK }} />
            </View>
            <Feather name={(TOD_ICON[d.label] ?? 'clock') as never} size={15} color={isPeak ? ACCENT : colors.muted} />
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.ink }}>{d.label}</Text>
              {d.sub ? <Text style={{ fontFamily: fonts.body, fontSize: 10, color: colors.muted, textAlign: 'center' }}>{d.sub}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ---------- Durations ----------

/** One thin line per seizure on a 0–5 min scale, with the rescue line at 5 min. */
export function DurationDots({ data, width, threshold }: { data: Event[]; width: number; threshold: number }) {
  const labelW = 48, padR = 10;
  const plotW = width - labelW - padR;
  const max = threshold;
  const rowH = 28, top = 20;
  const xOf = (s: number) => labelW + (Math.min(s, max) / max) * plotW;
  const longest = Math.max(...data.map((d) => d.seconds));
  const avg = data.reduce((a, d) => a + d.seconds, 0) / data.length;
  const bottom = top + data.length * rowH;
  const height = bottom + 20;
  const ticks = Array.from({ length: Math.floor(max / 60) + 1 }, (_, i) => i * 60);

  return (
    <Svg width={width} height={height}>
      {ticks.map((t) => (
        <G key={t}>
          <Line x1={xOf(t)} x2={xOf(t)} y1={top - 4} y2={bottom} stroke={colors.border} strokeWidth={1} />
          <SvgText fontFamily={fonts.body} x={xOf(t)} y={height - 4} fontSize={10.5} fill={colors.muted} textAnchor={t === max ? 'end' : 'middle'}>{tr(String(`${t / 60}${t === max ? ' min' : ''}`))}</SvgText>
        </G>
      ))}
      <Line x1={xOf(avg)} x2={xOf(avg)} y1={top - 4} y2={bottom} stroke={colors.muted} strokeWidth={1} strokeDasharray="2 3" />
      <SvgText fontFamily={fonts.body} x={xOf(avg)} y={top - 8} fontSize={10.5} fill={colors.muted} textAnchor="middle">{tr(String(`avg ${fmtDur(Math.round(avg))}`))}</SvgText>
      <Line x1={xOf(max)} x2={xOf(max)} y1={top - 4} y2={bottom} stroke={colors.red} strokeWidth={1.5} strokeDasharray="4 3" />
      <SvgText fontFamily={fonts.body} x={xOf(max)} y={top - 8} fontSize={10.5} fontWeight="600" fill={colors.red} textAnchor="end">{tr('Rescue at 5 min')}</SvgText>
      {data.map((d, i) => {
        const y = top + i * rowH + rowH / 2;
        const isMax = d.seconds === longest;
        const c = isMax ? ACCENT : colors.purple;
        return (
          <G key={d.date}>
            <SvgText fontFamily={fonts.body} x={0} y={y + 4} fontSize={11.5} fill={colors.muted}>{tr(String(d.date))}</SvgText>
            <Line x1={labelW} x2={xOf(d.seconds)} y1={y} y2={y} stroke={c} strokeWidth={isMax ? 3 : 2} strokeLinecap="round" opacity={isMax ? 1 : 0.55} />
            <Circle cx={xOf(d.seconds)} cy={y} r={isMax ? 6 : 5} fill={c} stroke={colors.card} strokeWidth={2} />
            <SvgText fontFamily={fonts.body} x={xOf(d.seconds) + 10} y={y + 4} fontSize={11} fontWeight={isMax ? '700' : '500'} fill={colors.ink}>{tr(String(fmtDur(d.seconds)))}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

// ---------- Sleep ----------

/** Nightly sleep against a goal line. Nights followed by a seizure get a marker. */
export function SleepBars({ data, max, goal, width }: { data: { day: string; hours: number; seizureNext?: boolean }[]; max: number; goal: number; width: number }) {
  const [sel, setSel] = useState<number | null>(null);
  const top = 34, chartH = 112, bottom = top + chartH;
  const height = bottom + 40;
  const padR = 40;
  const slot = (width - padR) / data.length;
  const barW = Math.min(22, slot * 0.46);
  const yOf = (v: number) => bottom - (v / max) * chartH;
  const gy = yOf(goal);
  return (
    <Svg width={width} height={height}>
      <Line x1={0} x2={width - padR + 4} y1={bottom} y2={bottom} stroke={colors.border} strokeWidth={1} />
      <Line x1={0} x2={width - padR + 4} y1={gy} y2={gy} stroke={colors.muted} strokeWidth={1} strokeDasharray="3 4" />
      <SvgText fontFamily={fonts.body} x={width} y={gy + 4} fontSize={10.5} fontWeight="600" fill={colors.muted} textAnchor="end">{tr(String(`${goal} h goal`))}</SvgText>
      {data.map((d, i) => {
        const cx = slot * i + slot / 2;
        const low = d.hours < goal;
        const y = yOf(d.hours);
        const show = low || sel === i;
        return (
          <G key={i} onPress={() => setSel(sel === i ? null : i)}>
            <Rect x={cx - slot / 2} y={top - 20} width={slot} height={height - top + 20} fill="transparent" />
            <Rect x={cx - barW / 2} y={y} width={barW} height={bottom - y} rx={barW / 2} fill={low ? SOFT : ACCENT} />
            {d.seizureNext ? (
              <G>
                <Circle cx={cx} cy={Math.min(y, gy) - 12} r={5} fill={colors.amber} />
                <SvgText fontFamily={fonts.body} x={cx} y={Math.min(y, gy) - 22} fontSize={10} fontWeight="600" fill={colors.amber} textAnchor="middle">{tr('seizure')}</SvgText>
              </G>
            ) : null}
            <SvgText fontFamily={fonts.body} x={cx} y={bottom + 16} fontSize={11.5} fill={colors.muted} textAnchor="middle">{tr(String(dayLetters()[(6 + i) % 7]))}</SvgText>
            <SvgText fontFamily={fonts.body} x={cx} y={bottom + 32} fontSize={11} fontWeight={low ? '700' : '400'} fill={show ? colors.ink : colors.muted} textAnchor="middle">{tr(String(`${d.hours.toFixed(1)}`))}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

// ---------- Small pieces ----------

/** A row of dots, one per night (or dose); `hit` of them highlighted. */
export function DotRow({ total, hit, color, perRow = 11 }: { total: number; hit: number; color: string; perRow?: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, maxWidth: perRow * 15 }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: i < hit ? color : TRACK }} />
      ))}
    </View>
  );
}

/** Thin progress bar. */
export function Bar({ value, max, color = ACCENT, height = 6 }: { value: number; max: number; color?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height, backgroundColor: TRACK, overflow: 'hidden' }}>
      <View style={{ height, borderRadius: height, width: `${Math.min(100, (value / max) * 100)}%`, backgroundColor: color }} />
    </View>
  );
}

/** Supply as one tick per day: remaining days filled. */
export function SupplyTicks({ total, left, color }: { total: number; left: number; color: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3, height: 22, alignItems: 'flex-end' }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ flex: 1, height: i < left ? 22 : 12, borderRadius: 3, backgroundColor: i < left ? color : TRACK }} />
      ))}
    </View>
  );
}

/** Thin ring with a big number inside. */
export function ThinRing({ percent, size = 104, stroke = 9, color = ACCENT, label }: { percent: number; size?: number; stroke?: number; color?: string; label: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={TRACK} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={`${(c * percent) / 100} ${c}`} strokeLinecap="round" />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.headingBold, fontSize: size * 0.24, color: colors.ink }}>{label}</Text>
      </View>
    </View>
  );
}

/** 7-day dose grid: morning and evening rows. */
export function DoseGrid({ week }: { week: { day: string; am: boolean; pm: boolean | null }[] }) {
  const Cell = ({ v }: { v: boolean | null }) => {
    if (v === null) return <View style={{ flex: 1, height: 30, borderRadius: 9, borderWidth: 1.5, borderStyle: 'dashed', borderColor: SOFT }} />;
    if (v) return <View style={{ flex: 1, height: 30, borderRadius: 9, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center' }}><Feather name="check" size={14} color={colors.white} /></View>;
    return <View style={{ flex: 1, height: 30, borderRadius: 9, backgroundColor: colors.amberBg, borderWidth: 1.5, borderColor: colors.amber, alignItems: 'center', justifyContent: 'center' }}><Feather name="x" size={13} color={colors.amber} /></View>;
  };
  return (
    <View style={{ gap: 6 }}>
      {(['am', 'pm'] as const).map((k) => (
        <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 22, alignItems: 'center' }}><Feather name={k === 'am' ? 'sun' : 'moon'} size={14} color={colors.muted} /></View>
          {week.map((d, i) => <Cell key={i} v={d[k]} />)}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <View style={{ width: 22 }} />
        {week.map((d, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: fonts.medium, fontSize: 11, color: colors.muted }}>{dayLetters()[i]}</Text>)}
      </View>
    </View>
  );
}
