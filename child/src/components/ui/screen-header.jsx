/**
 * Back button + title, as on the template's inner screens.
 *
 *   <ScreenHeader title={t('tell.title')} />                 // back = router.back()
 *   <ScreenHeader title="…" onBack={…} right={<LangToggle />} tone="dark" />
 */
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';

export function ScreenHeader({ title, onBack, right, tone = 'light', showBack = true }) {
  const router = useRouter();
  const { isRtl, t } = useLanguage();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/child')));

  return (
    <View style={[styles.row, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
      {showBack ? (
        <IconButton icon={ArrowLeft} mirrorInRtl tone={tone} accessibilityLabel={t('common.back')} onPress={back} />
      ) : null}
      <AppText
        variant="title"
        color={tone === 'dark' ? colors.onPrimary : colors.primaryDark}
        style={{ flex: 1 }}
        numberOfLines={2}
        accessibilityRole="header">
        {title}
      </AppText>
      {right ?? null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', gap: spacing.md },
});
