/**
 * "Tell Rafeeq", from the template: the child writes a worry (or picks one),
 * and Rafeeq turns it into a story where they are the hero.
 */
import { useRouter } from 'expo-router';
import { ArrowRight, Mic } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { DriftImage } from '@/components/child/drift-image';
import { STORY_COVERS } from '@/components/child/story-cover';
import { AppText, Button, Card, Chip, Screen, ScreenHeader, TextField } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { colors, radii, spacing } from '@/theme';

import { guessTopic, needsGrownUp, TOPICS } from './mock';
import { useStories } from './stories-context';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function TellScreen() {
  const { t, isRtl } = useLanguage();
  const router = useRouter();
  const { addStory } = useStories();
  const [worry, setWorry] = useState('');
  const [picked, setPicked] = useState(null);
  const [note, setNote] = useState(null);
  const [writing, setWriting] = useState(false);
  const row = isRtl ? 'row-reverse' : 'row';

  const pick = (topic) => {
    setPicked(topic);
    setWorry(t(`tell.example.${topic}`));
    setNote(null);
  };

  const make = async () => {
    return; // STATIC IN THE WEB DEMO: no story is written.
    // eslint-disable-next-line no-unreachable
    const text = worry.trim();
    if (!text) {
      setNote(t('tell.empty'));
      return;
    }
    // MOCK safety check: the real one runs on the server before any AI call.
    if (needsGrownUp(text)) {
      setWorry('');
      setPicked(null);
      router.push('/child/stories/safety');
      return;
    }
    setWriting(true);
    await wait(1500); // pretend the AI is writing
    const story = addStory(picked ?? guessTopic(text));
    setWriting(false);
    setWorry('');
    setPicked(null);
    router.push(`/child/stories/${story.id}`);
  };

  if (writing) {
    return (
      <Screen>
        <View style={styles.writing}>
          <StarBuddy size={120} mood="calm" />
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="heading" color={colors.primaryDark} align="center">
            {t('tell.writing')}
          </AppText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <ScreenHeader title={t('tell.title')} />

      <View style={styles.banner}>
        <DriftImage source={STORY_COVERS.general} />
      </View>

      <View style={[styles.bubbleRow, { flexDirection: row }]}>
        <Card style={[styles.bubble, isRtl ? styles.bubbleRtl : styles.bubbleLtr]}>
          <AppText variant="body" color={colors.text}>
            {t('tell.bubble')}
          </AppText>
        </Card>
      </View>

      <TextField
        label={t('tell.label')}
        value={worry}
        onChangeText={(v) => {
          setWorry(v);
          setPicked(null);
          setNote(null);
        }}
        placeholder={t('tell.placeholder')}
        multiline
        minHeight={140}
        maxLength={500}
        error={note}
      />

      <View style={styles.pickWrap}>
        <AppText variant="label" color={colors.primaryDark}>
          {t('tell.pick')}
        </AppText>
        <View style={[styles.chips, { flexDirection: row }]}>
          {TOPICS.map((topic) => (
            <Chip key={topic} label={t(`tell.chip.${topic}`)} selected={picked === topic} onPress={() => pick(topic)} />
          ))}
        </View>
      </View>

      <Button label={t('tell.voice')} icon={Mic} variant="mint" onPress={() => setNote(t('tell.voiceSoon'))} />
      <Button label={t('tell.make')} icon={ArrowRight} size="lg" onPress={make} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  writing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  banner: {
    width: '100%',
    aspectRatio: 16 / 9,
    maxHeight: 280,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.lavender,
    boxShadow: '0 18px 36px -24px rgba(43, 45, 110, 0.5)',
  },
  bubbleRow: { alignItems: 'flex-start', gap: spacing.md },
  bubble: { flex: 1 },
  bubbleLtr: { borderTopLeftRadius: 6 },
  bubbleRtl: { borderTopRightRadius: 6 },
  pickWrap: { gap: spacing.sm },
  chips: { flexWrap: 'wrap', gap: spacing.sm },
});
