/**
 * Safety: shown instead of a story when the child says something worrying
 * (report CSFR safety escalation). The caregiver is told right away.
 * "A helper" from the template is now just the caregiver, since there is no
 * professional in the loop.
 */
import { Users } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useGoHome } from '@/lib/navigation';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, spacing } from '@/theme';

export function SafetyScreen() {
  const { t, isRtl } = useLanguage();
  const { caregiverName } = useDemoNames();
  const goHome = useGoHome();

  return (
    <Screen>
      <View style={styles.center}>
        <View style={styles.halo}>
          <StarBuddy size={130} />
        </View>
        <AppText variant="display" color={colors.primaryDark} align="center">
          {t('safety.title')}
        </AppText>
        <AppText variant="body" color={colors.text} align="center">
          {t('safety.body')}
        </AppText>
        <Card style={[styles.told, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
          <View style={styles.toldIcon}>
            <Users size={22} color={colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" color={colors.primaryDark}>
              {t('safety.told', { name: caregiverName })}
            </AppText>
            <AppText variant="label" color={colors.textMuted}>
              {t('safety.right')}
            </AppText>
          </View>
        </Card>
      </View>
      <Button label={t('safety.okay')} size="lg" onPress={goHome} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  halo: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.sky,
    alignItems: 'center',
    justifyContent: 'center',
  },
  told: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.md },
  toldIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
