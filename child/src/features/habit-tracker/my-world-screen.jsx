/**
 * "My world" habit tracker, from the template. The picture grows as the
 * caregiver confirms medicine and sleep; the child picks the theme.
 */
import { Check, Moon, Pill } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Chip, Screen, StatusPill } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useWide } from '@/lib/use-wide';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, radii, spacing } from '@/theme';

import { mockWorld } from './mock';
import { WorldScene } from './world-scene';

const THEMES = [
  { id: 'plant', labelKey: 'world.flower' },
  { id: 'car', labelKey: 'world.car' },
  { id: 'dinosaur', labelKey: 'world.dinosaur' },
];

export function MyWorldScreen() {
  const { t, isRtl } = useLanguage();
  const { caregiverName } = useDemoNames();
  const [theme, setTheme] = useState(mockWorld.theme);
  const sceneHeight = useWide() ? 320 : 240;
  const row = isRtl ? 'row-reverse' : 'row';
  const days = t('world.days').split(',');

  const tasks = [
    { id: 'medicine', icon: Pill, label: t('world.medicine'), status: mockWorld.today.medicine },
    { id: 'sleep', icon: Moon, label: t('world.sleep'), status: mockWorld.today.sleep },
  ];

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="title" color={colors.primaryDark} accessibilityRole="header">
          {t('world.title')}
        </AppText>
        <AppText variant="label" color={colors.textMuted}>
          {t('world.subtitle')}
        </AppText>
      </View>

      <View style={[styles.sceneCard, { height: sceneHeight }]}>
        <WorldScene theme={theme} stage={mockWorld.stage} width="100%" height={sceneHeight} />
        <View style={[styles.dayPill, isRtl ? { right: spacing.md } : { left: spacing.md }]}>
          <AppText variant="label" color={colors.primaryDark}>
            {t('world.day', { n: mockWorld.day })}
          </AppText>
        </View>
        <View style={[styles.stagePill, isRtl ? { left: spacing.md } : { right: spacing.md }]}>
          <AppText variant="label" color={colors.primaryDark}>
            {t('world.stage', { n: mockWorld.stage })}
          </AppText>
        </View>
      </View>

      <Card padding={0}>
        {tasks.map((task, i) => (
          <View key={task.id} style={[styles.task, { flexDirection: row }, i > 0 && styles.taskDivider]}>
            <View style={styles.taskIcon}>
              <task.icon size={20} color={colors.primaryDark} strokeWidth={2.4} />
            </View>
            <AppText variant="bodyStrong" color={colors.primaryDark} style={{ flex: 1 }}>
              {task.label}
            </AppText>
            {task.status === 'confirmed' ? (
              <StatusPill label={t('world.confirmed', { name: caregiverName })} tone="success" icon={Check} />
            ) : (
              <StatusPill label={t('world.waiting', { name: caregiverName })} tone="waiting" />
            )}
          </View>
        ))}
      </Card>

      <Card style={styles.weekCard}>
        <AppText variant="label" color={colors.primaryDark}>
          {t('world.week')}
        </AppText>
        <View style={[styles.week, { flexDirection: row }]}>
          {mockWorld.week.map((status, i) => {
            const labelKey =
              status === 'done' ? 'world.dayDone' : status === 'today' ? 'world.dayToday' : 'world.dayLater';
            return (
              <View
                key={i}
                accessible
                accessibilityLabel={t(labelKey, { day: days[i] })}
                style={[
                  styles.day,
                  status === 'done' && styles.dayDone,
                  status === 'today' && styles.dayToday,
                  status === 'later' && styles.dayLater,
                ]}>
                <AppText
                  variant="label"
                  color={status === 'done' ? colors.onPrimary : colors.primaryDark}
                  align="center">
                  {days[i]}
                </AppText>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={styles.themes}>
        <AppText variant="label" color={colors.primaryDark}>
          {t('world.choose')}
        </AppText>
        <View style={[styles.chips, { flexDirection: row }]}>
          {THEMES.map((th) => (
            <Chip key={th.id} label={t(th.labelKey)} selected={theme === th.id} onPress={() => setTheme(th.id)} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2 },
  sceneCard: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.sky,
    boxShadow: '0 18px 36px -24px rgba(43, 45, 110, 0.5)',
  },
  dayPill: {
    position: 'absolute',
    top: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  stagePill: {
    position: 'absolute',
    bottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  task: { alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  taskDivider: { borderTopWidth: 1, borderTopColor: colors.lavenderSoft },
  taskIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekCard: { gap: spacing.md },
  week: { justifyContent: 'space-between' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dayDone: { backgroundColor: colors.primary },
  dayToday: { backgroundColor: colors.star },
  dayLater: { borderWidth: 2, borderColor: colors.border, borderStyle: 'dashed' },
  themes: { gap: spacing.sm },
  chips: { flexWrap: 'wrap', gap: spacing.sm },
});
