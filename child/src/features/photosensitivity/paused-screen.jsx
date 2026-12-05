/**
 * "Video paused", from the template: shown for a video that is waiting for
 * a grown-up's review.
 */
import { Bell, Pause } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { AppText, Button, Card, Screen, ScreenHeader } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useBackToTabStart, useGoHome } from '@/lib/navigation';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, spacing } from '@/theme';

export function PausedScreen() {
  const { t, isRtl } = useLanguage();
  const { caregiverName } = useDemoNames();
  const goHome = useGoHome();
  const backToVideos = useBackToTabStart('/child/videos');

  return (
    <Screen scroll>
      <ScreenHeader title="" onBack={backToVideos} />
      <View style={styles.center}>
        <View style={styles.halo}>
          <StarBuddy size={120} />
          <View style={styles.badge}>
            <Pause size={22} color={colors.primaryDark} fill={colors.primaryDark} />
          </View>
        </View>
        <AppText variant="display" color={colors.primaryDark} align="center">
          {t('paused.title')}
        </AppText>
        <AppText variant="body" color={colors.text} align="center">
          {t('paused.body', { name: caregiverName })}
        </AppText>
      </View>
      <Card style={[styles.sent, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
        <View style={styles.bell}>
          <Bell size={20} color={colors.primaryDark} strokeWidth={2.4} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" color={colors.primaryDark}>
            {t('paused.sent', { name: caregiverName })}
          </AppText>
          <AppText variant="label" color={colors.textMuted}>
            {t('paused.waiting')}
          </AppText>
        </View>
      </Card>
      <Button label={t('paused.another')} size="lg" onPress={backToVideos} />
      <Button label={t('paused.home')} variant="secondary" onPress={goHome} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.md },
  halo: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: 14,
    bottom: 18,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sent: { alignItems: 'center', gap: spacing.md },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.star,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
