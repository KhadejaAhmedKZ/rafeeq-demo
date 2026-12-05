import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, BOTTOM_SPACE } from '../../theme';
import { Card, Icon, INSIGHT_ICON, MED_ICON, T, go } from '../../components/ui';
import { rangeLabel, rangeStore } from '../../data/range';
import { Bar, DoseGrid, DotRow, DurationDots, SeizureCalendar, SleepBars, SupplyTicks, ThinRing, TimeOfDayBars } from '../../components/charts';
import { Insight, InsightTone, keyInsights, medication, RESCUE_THRESHOLD_SEC, seizureDays, seizureEvents, seizureSummary, seizureTimeOfDay, sleepVsSeizures, sleepWeek, triggers } from '../../data/mock';

type Tab = 'seizures' | 'medication' | 'trends';

const tone: Record<InsightTone, { bg: string; fg: string }> = {
  good: { bg: colors.greenBg, fg: colors.green },
  attention: { bg: colors.amberBg, fg: colors.amber },
  info: { bg: colors.lav2, fg: colors.plum },
};
const TONE_ICON: Record<InsightTone, string> = { good: 'check-circle', attention: 'alert-circle', info: 'info' };

// ---------- Building blocks ----------

function Head({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.cardTitle}>{title}</Text>
        {sub ? <Text style={s.cardSub}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

/** Big number with a unit and optional chip on the right. */
function Hero({ value, unit, right }: { value: string; unit: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
      <Text style={s.heroNum}>{value}</Text>
      <Text style={s.heroUnit}>{unit}</Text>
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

function Delta({ text, good = true, down = true }: { text: string; good?: boolean; down?: boolean }) {
  const t = good ? tone.good : tone.attention;
  return (
    <View style={[s.chip, { backgroundColor: t.bg }]}>
      <Feather name={down ? 'arrow-down-right' : 'arrow-up-right'} size={13} color={t.fg} />
      <Text style={[s.chipText, { color: t.fg }]}>{text}</Text>
    </View>
  );
}

function Chip({ text, t = 'attention' }: { text: string; t?: InsightTone }) {
  return <View style={[s.chip, { backgroundColor: tone[t].bg }]}><Text style={[s.chipText, { color: tone[t].fg }]}>{text}</Text></View>;
}

/** The one-line "so what" under a chart: icon carries the tone, text stays ink. */
function Note({ text, t = 'info' }: { text: string; t?: InsightTone }) {
  return (
    <View style={s.note}>
      <Feather name={TONE_ICON[t] as never} size={15} color={tone[t].fg} style={{ marginTop: 1 }} />
      <Text style={s.noteText}>{text}</Text>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={s.statVal}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function Key({ color, text, outline, dashed }: { color: string; text: string; outline?: boolean; dashed?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: outline || dashed ? 'transparent' : color, borderWidth: outline || dashed ? 1.5 : 0, borderColor: color, borderStyle: dashed ? 'dashed' : 'solid' }} />
      <Text style={s.keyText}>{text}</Text>
    </View>
  );
}

function KeyInsights({ items }: { items: Insight[] }) {
  return (
    <Card style={{ gap: 0, paddingVertical: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 }}>
        <Icon spec={INSIGHT_ICON} size={18} color={colors.plum} />
        <Text style={s.cardTitle}>Key insights</Text>
      </View>
      {items.map((it) => {
        const t = tone[it.tone];
        return (
          <View key={it.id} style={s.insight}>
            <View style={[s.insightIcon, { backgroundColor: t.bg }]}><Feather name={it.icon as never} size={15} color={t.fg} /></View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14.5, color: colors.ink, flexShrink: 1 }}>{it.title}</Text>
                {it.ai ? <Text style={s.aiTag}>AI-assisted</Text> : null}
              </View>
              <Text style={s.insightText}>{it.detail}</Text>
              {it.action ? (
                <Pressable onPress={() => go(it.action!.href)} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 }}>
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.purple }}>{it.action.label}</Text>
                  <Feather name="chevron-right" size={14} color={colors.purple} />
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </Card>
  );
}

// ---------- Screen ----------

export default function InsightsScreen() {
  const [tab, setTab] = useState<Tab>('seizures');
  const range = rangeStore.use();
  const { width } = useWindowDimensions();
  const chartW = Math.min(width, 520) - 40 - 32;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: BOTTOM_SPACE, gap: 14 }} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <T variant="h1">Insights</T>
          <Pressable accessibilityLabel="Choose date range" onPress={() => go('/date-range')} style={s.rangeBtn}>
            <Feather name="calendar" size={15} color={colors.plum} />
            <Text style={s.rangeText}>{rangeLabel(range)}</Text>
            <Feather name="chevron-down" size={15} color={colors.plum} />
          </Pressable>
        </View>

        <View style={s.seg} accessibilityRole="tablist">
          {(['seizures', 'medication', 'trends'] as Tab[]).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: tab === t }}
              style={[s.segItem, tab === t && s.segActive]}>
              <Text style={[s.segText, tab === t && { color: colors.plum }]}>{t[0].toUpperCase() + t.slice(1)}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'seizures' && (() => {
          const fewer = Math.round((1 - seizureSummary.total / seizureSummary.previousPeriodTotal) * 100);
          const longest = Math.max(...seizureEvents.map((e) => e.seconds));
          const peak = [...seizureTimeOfDay].sort((a, b) => b.value - a.value)[0];
          const recMin = Math.min(...seizureEvents.map((e) => e.recoveryMin));
          const recMax = Math.max(...seizureEvents.map((e) => e.recoveryMin));
          const free = seizureDays.filter((d) => d.count === 0).length;
          let gap = 0, longestGap = 0;
          seizureDays.forEach((d) => { gap = d.count === 0 ? gap + 1 : 0; longestGap = Math.max(longestGap, gap); });
          return (
            <>
              <Card style={{ gap: 16 }}>
                <Head title="Seizures" sub={seizureSummary.period} />
                <Hero value={String(seizureSummary.total)} unit={`seizures, down from ${seizureSummary.previousPeriodTotal}`} right={<Delta text={`${fewer}%`} />} />
                <SeizureCalendar days={seizureDays} events={seizureEvents} width={chartW} />
                <View style={s.statRow}>
                  <Stat value={`${free}/${seizureDays.length}`} label="seizure-free days" />
                  <View style={s.vRule} />
                  <Stat value={`${longestGap} days`} label="longest free run" />
                  <View style={s.vRule} />
                  <Stat value="Yesterday" label="last seizure" />
                </View>
                <Note t="good" text="Never more than 1 seizure on the same day." />
              </Card>

              <Card style={{ gap: 16 }}>
                <Head title="Time of day" sub="When seizures happened" />
                <TimeOfDayBars data={seizureTimeOfDay} />
                <Note t="attention" text={`${peak.label} is the riskiest time: ${peak.value} of ${seizureSummary.total} seizures. Keep night monitoring on.`} />
              </Card>

              <Card style={{ gap: 14 }}>
                <Head title="How long each lasted" sub={`Average ${seizureSummary.avgDuration}`} />
                <DurationDots data={seizureEvents} width={chartW} threshold={RESCUE_THRESHOLD_SEC} />
                <Note t="good" text={`All stopped well before 5 minutes (longest ${Math.floor(longest / 60)} min ${longest % 60} s). No rescue medicine needed.`} />
              </Card>

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Card style={{ flex: 1, gap: 8 }}>
                  <Text style={s.tileLabel}>Avg. recovery</Text>
                  <Text style={s.tileVal}>{seizureSummary.avgRecovery}</Text>
                  <Text style={s.tileSub}>{recMin}–{recMax} min to feel like herself again</Text>
                </Card>
                <Card style={{ flex: 1, gap: 8 }}>
                  <Text style={s.tileLabel}>Caught by phone</Text>
                  <Text style={s.tileVal}>{seizureSummary.detectedByPhone}<Text style={s.tileOf}> of {seizureSummary.total}</Text></Text>
                  <Bar value={seizureSummary.detectedByPhone} max={seizureSummary.total} />
                  <Text style={s.tileSub}>detected without you logging them</Text>
                </Card>
              </View>

              <Card onPress={() => go('/alerts')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
                <View style={[s.dot, { backgroundColor: colors.amber }]} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 14.5, color: colors.ink }}>{seizureSummary.pendingReview} event waiting for review</Text>
                  <Text style={s.cardSub}>Confirm it so Dr. Aisha sees the right data</Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.muted} />
              </Card>

              <KeyInsights items={keyInsights.seizures} />
            </>
          );
        })()}

        {tab === 'medication' && (() => {
          const supplyLow = medication.daysLeft / medication.supplyDays < 0.34;
          const weakest = [...medication.byTime].sort((a, b) => a.taken / a.scheduled - b.taken / b.scheduled)[0];
          return (
            <>
              <Card style={{ gap: 18 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={s.medIcon}><Icon spec={MED_ICON} size={18} color={colors.plum} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.semibold, fontSize: 15.5, color: colors.ink }}>{medication.name}</Text>
                    <Text style={s.cardSub}>{medication.dose}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
                  <ThinRing percent={medication.adherence} label={`${medication.adherence}%`} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={s.cardTitle}>Adherence</Text>
                    <Text style={s.cardSub}>{medication.taken} of {medication.scheduled} doses taken this month</Text>
                    <View style={{ flexDirection: 'row' }}><Delta text={`from ${medication.lastMonth}%`} down={false} /></View>
                  </View>
                </View>
                <View style={{ gap: 12 }}>
                  {medication.byTime.map((b) => {
                    const pct = Math.round((b.taken / b.scheduled) * 100);
                    const low = pct < 90;
                    return (
                      <View key={b.label} style={{ gap: 6 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Feather name={b.label === 'Morning' ? 'sun' : 'moon'} size={14} color={colors.muted} />
                          <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 13.5, color: colors.ink }}>{b.label}</Text>
                          <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.muted }}>{b.taken}/{b.scheduled}</Text>
                          <Text style={{ width: 40, textAlign: 'right', fontFamily: fonts.semibold, fontSize: 13.5, color: low ? colors.amber : colors.ink }}>{pct}%</Text>
                        </View>
                        <Bar value={b.taken} max={b.scheduled} color={low ? colors.amber : colors.plum} />
                      </View>
                    );
                  })}
                </View>
                <Note t="attention" text={`${weakest.label} doses are missed most (${weakest.scheduled - weakest.taken} of ${medication.missedThisMonth}). An ${weakest.label.toLowerCase()} reminder would help.`} />
              </Card>

              <Card style={{ gap: 14 }}>
                <Head title="Last 7 days" sub="Morning and evening doses" />
                <DoseGrid week={medication.week} />
                <View style={{ flexDirection: 'row', gap: 16 }}>
                  <Key color={colors.plum} text="Taken" />
                  <Key color={colors.amber} text="Missed" outline />
                  <Key color={colors.lavDark} text="Upcoming" dashed />
                </View>
                <Note t="attention" text="Friday's missed morning dose was followed by a seizure later that day." />
              </Card>

              <Card style={{ gap: 14 }}>
                <Head title="Medicine supply" right={<Chip text={`Refill by ${medication.refillBy}`} />} />
                <Hero value={String(medication.daysLeft)} unit={`of ${medication.supplyDays} days left`} />
                <SupplyTicks total={medication.supplyDays} left={medication.daysLeft} color={supplyLow ? colors.amber : colors.plum} />
                <Note t="attention" text="Pharmacies can take 2–3 days. Ask Dr. Aisha for a new prescription this week." />
              </Card>

              <KeyInsights items={keyInsights.medication} />
            </>
          );
        })()}

        {tab === 'trends' && (() => {
          const shortNights = sleepWeek.filter((n) => n.hours < 9).length;
          const avgSleep = sleepWeek.reduce((a, n) => a + n.hours, 0) / sleepWeek.length;
          const avgH = Math.floor(avgSleep);
          const avgM = Math.round((avgSleep % 1) * 60);
          const { short, full } = sleepVsSeizures;
          const shortRate = Math.round((short.withSeizure / short.nights) * 100);
          const fullRate = Math.round((full.withSeizure / full.nights) * 100);
          const ratio = (short.withSeizure / short.nights) / (full.withSeizure / full.nights);
          const totalTrig = triggers.reduce((a, t) => a + t.count, 0);
          const maxTrig = Math.max(...triggers.map((t) => t.count));
          return (
            <>
              <Card style={{ gap: 14 }}>
                <Head title="Sleep" sub="Last 7 nights" />
                <Hero value={`${avgH}h ${avgM}m`} unit="average" right={<Chip text={`${shortNights} short nights`} />} />
                <SleepBars data={sleepWeek} max={11} goal={9} width={chartW} />
                <Note t="attention" text="Thursday's 8.4 h night was followed by Friday's seizure." />
              </Card>

              <Card style={{ gap: 16 }}>
                <Head title="Sleep and seizures" sub="Chance of a seizure the next day · last 4 weeks" />
                <View style={{ flexDirection: 'row', gap: 14 }}>
                  <View style={{ flex: 1, gap: 8 }}>
                    <Text style={[s.heroNum, { color: colors.amber }]}>{shortRate}%</Text>
                    <Text style={s.compareLabel}>after a night under 9 h</Text>
                    <DotRow total={short.nights} hit={short.withSeizure} color={colors.amber} perRow={8} />
                    <Text style={s.tileSub}>{short.withSeizure} of {short.nights} nights</Text>
                  </View>
                  <View style={s.vRule} />
                  <View style={{ flex: 1, gap: 8 }}>
                    <Text style={s.heroNum}>{fullRate}%</Text>
                    <Text style={s.compareLabel}>after 9 h or more</Text>
                    <DotRow total={full.nights} hit={full.withSeizure} color={colors.plum} perRow={8} />
                    <Text style={s.tileSub}>{full.withSeizure} of {full.nights} nights</Text>
                  </View>
                </View>
                <Note t="attention" text={`Almost ${Math.round(ratio)}× more likely after a short night. Protecting sleep is the biggest thing you can control.`} />
              </Card>

              <Card style={{ gap: 14 }}>
                <Head title="What came before seizures" sub={`Logged triggers · ${totalTrig} seizures`} />
                <View style={{ gap: 14 }}>
                  {triggers.map((t, i) => (
                    <View key={t.label} style={{ gap: 6 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Icon spec={t.icon === 'pill' ? MED_ICON : { set: 'feather', name: t.icon }} size={14} color={i === 0 ? colors.plum : colors.muted} />
                        <Text style={{ flex: 1, fontFamily: i === 0 ? fonts.semibold : fonts.medium, fontSize: 13.5, color: colors.ink }}>{t.label}</Text>
                        <Text style={{ fontFamily: fonts.semibold, fontSize: 13.5, color: colors.ink }}>{t.count}</Text>
                      </View>
                      <Bar value={t.count} max={maxTrig} color={i === 0 ? colors.plum : colors.lavDark} />
                    </View>
                  ))}
                </View>
                <Note text={`Poor sleep came before ${triggers[0].count} of ${totalTrig} seizures, the most common trigger by far.`} />
              </Card>

              <KeyInsights items={keyInsights.trends} />
            </>
          );
        })()}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rangeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: 999, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  rangeText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.plum },
  seg: { flexDirection: 'row', backgroundColor: colors.lav, borderRadius: 14, padding: 4 },
  segItem: { flex: 1, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segActive: { backgroundColor: colors.card, shadowColor: '#4A2672', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  segText: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.muted },
  cardTitle: { fontFamily: fonts.heading, fontSize: 16.5, lineHeight: 22, color: colors.ink },
  cardSub: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17, color: colors.muted },
  heroNum: { fontFamily: fonts.headingBold, fontSize: 34, lineHeight: 38, color: colors.ink, letterSpacing: -0.5 },
  heroUnit: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, marginBottom: 6, flexShrink: 1 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4, alignSelf: 'flex-start' },
  chipText: { fontFamily: fonts.semibold, fontSize: 12 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  noteText: { flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.ink },
  statRow: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  vRule: { width: 1, backgroundColor: colors.border },
  statVal: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink },
  statLabel: { fontFamily: fonts.body, fontSize: 11.5, color: colors.muted },
  tileLabel: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.muted },
  tileVal: { fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 30, color: colors.ink },
  tileOf: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
  tileSub: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted },
  dot: { width: 10, height: 10, borderRadius: 5 },
  medIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  compareLabel: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.ink, marginTop: -4 },
  insight: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  insightIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  insightText: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18, color: colors.muted },
  aiTag: { fontFamily: fonts.semibold, fontSize: 10, color: colors.plum, backgroundColor: colors.lav, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden' },
});
