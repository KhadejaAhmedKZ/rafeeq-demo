/**
 * Aura mode, "How do you feel?", from the template.
 * Opening it tells the caregiver straight away (mock: the banner only).
 * TODO: POST an aura event to the API, which notifies the caregivers.
 */
import { useRouter } from 'expo-router';
import { ArrowRight, Bell } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen, ScreenHeader } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useGoHome } from '@/lib/navigation';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, radii, spacing } from '@/theme';

import { FEELINGS } from './feelings';

export function AuraScreen() {
  const { t, language, isRtl } = useLanguage();
  const { caregiverName } = useDemoNames();
  const router = useRouter();
  const goHome = useGoHome();
  const [selected, setSelected] = useState([]);
  const row = isRtl ? 'row-reverse' : 'row';

  const sentAt = useMemo(
    () => new Date().toLocaleTimeString(language === 'ar' ? 'ar-AE' : 'en-US', { hour: 'numeric', minute: '2-digit' }),
    [language],
  );

  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <Screen scroll>
      <ScreenHeader title={t('aura.title')} onBack={goHome} />

      <Card tone="mint" style={[styles.banner, { flexDirection: row }]}>
        <View style={styles.bell}>
          <Bell size={20} color={colors.primaryDark} strokeWidth={2.4} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" color={colors.primaryDark}>
            {t('aura.told', { name: caregiverName })}
          </AppText>
          <AppText variant="label" color={colors.successText}>
            {t('aura.coming', { time: sentAt })}
          </AppText>
        </View>
      </Card>

      <AppText variant="label" color={colors.primaryDark}>
        {t('aura.tap')}
      </AppText>

      <View style={[styles.grid, { flexDirection: row }]}>
        {FEELINGS.map((f) => {
          const on = selected.includes(f.id);
          return (
            <Pressable
              key={f.id}
              onPress={() => toggle(f.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={t(f.labelKey)}
              style={[styles.tile, on && styles.tileOn]}>
              <f.icon size={30} color={colors.primaryDark} strokeWidth={2.2} />
              <AppText variant="bodyStrong" color={colors.primaryDark} align="center">
                {t(f.labelKey)}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <Button
        label={t('aura.breathe')}
        icon={ArrowRight}
        size="lg"
        onPress={() => router.push('/child/aura/breathe')}
      />
      <Button label={t('aura.okay')} variant="secondary" onPress={goHome} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { alignItems: 'center', gap: spacing.md },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexWrap: 'wrap', gap: spacing.md },
  tile: {
    width: '47%',
    flexGrow: 1,
    minHeight: 110,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  tileOn: { backgroundColor: colors.lavender, borderColor: colors.primary },
});
