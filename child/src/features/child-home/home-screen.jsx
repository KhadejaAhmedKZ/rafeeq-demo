/**
 * Child home, from the template's "Child home" screen.
 */
import { useRouter } from 'expo-router';
import { ArrowRight, BookOpen, ChevronRight, LogOut, ShieldCheck, Sprout } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { AppText, Button, Card, IconButton, LangToggle, Screen } from '@/components/ui';
import { storyText, useStories } from '@/features/story-companion/stories-context';
import { useLanguage } from '@/lib/language';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, radii, spacing } from '@/theme';

function greetingKey(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'greeting.morning';
  if (hour < 17) return 'greeting.afternoon';
  return 'greeting.evening';
}

export function HomeScreen() {
  const { t, isRtl, language } = useLanguage();
  const router = useRouter();
  const { childName } = useDemoNames();
  const { latest } = useStories();
  const lastStory = latest ? { id: latest.id, title: storyText(latest, language, childName).title } : null;
  const row = isRtl ? 'row-reverse' : 'row';

  return (
    <Screen scroll>
      {/* Header: avatar + greeting, language, leave child mode */}
      <View style={[styles.header, { flexDirection: row }]}>
        <View style={[styles.headerLeft, { flexDirection: row }]}>
          <View style={styles.avatar}>
            <AppText variant="heading" color={colors.primaryDark} align="center">
              {childName.charAt(0)}
            </AppText>
          </View>
          <View style={{ flexShrink: 1 }}>
            <AppText variant="label" color={colors.textMuted}>
              {t(greetingKey())}
            </AppText>
            <AppText variant="title" color={colors.primaryDark}>
              {t('home.hi', { name: childName })}
            </AppText>
          </View>
        </View>
        <View style={[styles.headerRight, { flexDirection: row }]}>
          <LangToggle />
          {/* Leaving child mode needs the grown-up PIN. */}
          <IconButton
            icon={LogOut}
            mirrorInRtl
            accessibilityLabel={t('home.leave')}
            onPress={() => router.push('/auth/leave')}
          />
        </View>
      </View>

      {/* "How was your day?" card */}
      <Card tone="primary" radius={radii.xl} padding={spacing.xl} style={styles.dayCard}>
        <StarBuddy size={104} />
        <View style={styles.dayInner}>
          <AppText variant="heading" color={colors.primaryDark} align="center">
            {t('home.dayTitle')}
          </AppText>
          <AppText variant="body" color={colors.text} align="center">
            {t('home.dayBody')}
          </AppText>
        </View>
        <Button
          label={t('home.tellRafeeq')}
          icon={ArrowRight}
          variant="secondary"
          size="lg"
          onPress={() => router.push('/child/stories')}
        />
      </Card>

      {/* My world + Video check tiles */}
      <View style={[styles.tiles, { flexDirection: row }]}>
        <Card
          tone="mint"
          style={styles.tile}
          onPress={() => router.push('/child/my-world')}
          accessibilityLabel={t('home.worldTitle')}>
          <View style={styles.tileIcon}>
            <Sprout size={22} color={colors.primaryDark} strokeWidth={2.4} />
          </View>
          <AppText variant="heading" color={colors.primaryDark}>
            {t('home.worldTitle')}
          </AppText>
          <AppText variant="label" color={colors.text}>
            {t('home.worldBody')}
          </AppText>
        </Card>
        <Card
          tone="sky"
          style={styles.tile}
          onPress={() => router.push('/child/videos')}
          accessibilityLabel={t('home.videoTitle')}>
          <View style={styles.tileIcon}>
            <ShieldCheck size={22} color={colors.primaryDark} strokeWidth={2.4} />
          </View>
          <AppText variant="heading" color={colors.primaryDark}>
            {t('home.videoTitle')}
          </AppText>
          <AppText variant="label" color={colors.text}>
            {t('home.videoBody')}
          </AppText>
        </Card>
      </View>

      {/* Last story */}
      {lastStory ? (
        <Card
          onPress={() => router.push(`/child/stories/${lastStory.id}`)}
          accessibilityLabel={`${t('home.lastStory')}: ${lastStory.title}`}>
          <View style={[styles.storyRow, { flexDirection: row }]}>
            <View style={styles.storyIcon}>
              <BookOpen size={22} color={colors.primaryDark} strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="label" color={colors.textMuted}>
                {t('home.lastStory')}
              </AppText>
              <AppText variant="bodyStrong" color={colors.primaryDark}>
                {lastStory.title}
              </AppText>
            </View>
            <ChevronRight
              size={22}
              color={colors.primaryDark}
              style={isRtl ? { transform: [{ scaleX: -1 }] } : undefined}
            />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  headerLeft: { alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  headerRight: { alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.lavender,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCard: { alignItems: 'center', gap: spacing.lg },
  dayInner: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  tiles: { gap: spacing.md },
  tile: { flex: 1, gap: spacing.xs, minHeight: 150 },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  storyRow: { alignItems: 'center', gap: spacing.md },
  storyIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
