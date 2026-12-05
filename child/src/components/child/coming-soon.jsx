/**
 * Placeholder for a child screen that isn't built yet.
 * Replace it with the real screen from features/<feature-name>/.
 */
import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AppText, IconButton, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { colors, spacing } from '@/theme';

import { StarBuddy } from './star-buddy';

export function ComingSoon({ titleKey, showBack = false }) {
  const { t } = useLanguage();
  const router = useRouter();
  return (
    <Screen>
      {showBack ? (
        <IconButton icon={ArrowLeft} mirrorInRtl accessibilityLabel={t('common.back')} onPress={() => router.back()} />
      ) : null}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
        <StarBuddy size={120} mood="calm" />
        <AppText variant="title" color={colors.primaryDark} align="center">
          {t(titleKey)}
        </AppText>
        <AppText variant="body" color={colors.textMuted} align="center">
          {t('soon.body')}
        </AppText>
      </View>
    </Screen>
  );
}
