/**
 * "Your story", from the template: the generated story, with buttons for a
 * new story or to say "I feel better".
 */
import { useLocalSearchParams } from 'expo-router';
import { Play } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ComingSoon } from '@/components/child';
import { DriftImage } from '@/components/child/drift-image';
import { storyCover } from '@/components/child/story-cover';
import { AppText, Button, Card, LangToggle, Screen, ScreenHeader, StatusPill } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useBackToTabStart, useGoHome } from '@/lib/navigation';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, radii, spacing, TOUCH_MIN } from '@/theme';

import { storyText, useStories } from './stories-context';

export function StoryScreen() {
  const { storyId } = useLocalSearchParams();
  const { t, language, isRtl } = useLanguage();
  const { childName } = useDemoNames();
  const { getStory } = useStories();
  const goHome = useGoHome();
  const backToTell = useBackToTabStart('/child/stories');
  const [audioNote, setAudioNote] = useState(false);
  const row = isRtl ? 'row-reverse' : 'row';

  const story = getStory(String(storyId));
  if (!story) return <ComingSoon titleKey="story.missing" showBack />;
  const { title, paragraphs } = storyText(story, language, childName);

  return (
    <Screen scroll>
      <ScreenHeader title={t('story.title')} onBack={backToTell} right={<LangToggle />} />

      <View style={styles.cover}>
        <View style={styles.coverArt}>
          <DriftImage source={storyCover(story.topic)} />
        </View>
        <View style={styles.coverTitle}>
          <AppText variant="label" color={colors.lavender}>
            {t('story.madeFor')}
          </AppText>
          <AppText variant="title" color={colors.onPrimary}>
            {title}
          </AppText>
        </View>
      </View>

      <Card radius={radii.xl} padding={spacing.xl} style={styles.storyCard}>
        {paragraphs.map((p, i) => (
          <AppText key={i} variant="body" color={colors.text} style={styles.paragraph}>
            {p}
          </AppText>
        ))}
      </Card>

      <Card style={styles.listen}>
        <View style={[styles.listenRow, { flexDirection: row }]}>
          <Pressable
            onPress={() => setAudioNote(true)}
            accessibilityRole="button"
            accessibilityLabel={t('story.listen')}
            style={styles.play}>
            <Play size={22} color={colors.onPrimary} fill={colors.onPrimary} />
          </Pressable>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="bodyStrong" color={colors.primaryDark}>
              {t('story.listen')}
            </AppText>
            {audioNote ? <StatusPill label={t('story.listenSoon')} tone="neutral" /> : <View style={styles.track} />}
          </View>
        </View>
      </Card>

      <View style={[styles.actions, { flexDirection: row }]}>
        <Button label={t('story.new')} variant="secondary" onPress={backToTell} style={{ flex: 1 }} />
        <Button label={t('story.better')} onPress={goHome} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    boxShadow: '0 18px 36px -22px rgba(43, 45, 110, 0.55)',
  },
  // 4:3 on phones; capped on laptops so the story text stays in view.
  coverArt: { width: '100%', aspectRatio: 4 / 3, maxHeight: 340, overflow: 'hidden', backgroundColor: colors.lavender },
  coverTitle: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, gap: 2 },
  storyCard: { gap: spacing.md },
  paragraph: { fontSize: 18, lineHeight: 28 },
  listen: { paddingVertical: spacing.md },
  listenRow: { alignItems: 'center', gap: spacing.md },
  play: {
    width: TOUCH_MIN + 4,
    height: TOUCH_MIN + 4,
    borderRadius: (TOUCH_MIN + 4) / 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.lavenderSoft },
  actions: { gap: spacing.md },
});
