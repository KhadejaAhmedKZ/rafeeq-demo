/**
 * Placeholder caregiver home, so the grown-up sign-in has somewhere to land.
 * Replace with the real caregiver screens.
 */
import { useRouter } from 'expo-router';
import { Baby, LogOut } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { AppText, Button, Card, LangToggle, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useSession } from '@/lib/session';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, radii, spacing } from '@/theme';

export function CaregiverPlaceholderScreen() {
  const { t, isRtl } = useLanguage();
  const { childName, caregiverName } = useDemoNames();
  const { enterChildMode, signOut } = useSession();
  const router = useRouter();

  return (
    <Screen scroll>
      <View style={[styles.top, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
        <AppText variant="title" color={colors.primaryDark} style={{ flex: 1 }}>
          {t('caregiver.title', { name: caregiverName })}
        </AppText>
        <LangToggle />
      </View>
      <Card radius={radii.xl} padding={spacing.xl} style={styles.card}>
        <StarBuddy size={96} mood="calm" />
        <AppText variant="body" color={colors.textMuted} align="center">
          {t('caregiver.soon')}
        </AppText>
      </Card>
      <Button
        label={t('caregiver.childMode', { name: childName })}
        icon={Baby}
        size="lg"
        onPress={() => {
          enterChildMode();
          router.replace('/child');
        }}
      />
      <Button
        label={t('caregiver.signOut')}
        icon={LogOut}
        variant="secondary"
        onPress={() => {
          signOut();
          router.replace('/auth/welcome');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.md },
  card: { alignItems: 'center', gap: spacing.md },
});
