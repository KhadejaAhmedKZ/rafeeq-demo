/**
 * Child screen, from the template's "Video check" screen:
 * paste a link -> Rafeeq checks it -> watch it, or ask a grown-up.
 *
 * Design note: nothing on this screen flashes or blinks. The "checking"
 * indicator is a calm spinner, since this screen is for photosensitive children.
 */
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Link2, Pause, Play, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { DriftImage } from '@/components/child/drift-image';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useDemoNames } from '@/lib/use-child-name';
import { colors, radii, spacing, TOUCH_MIN } from '@/theme';

import { mockVideoCheck } from './mock';
import { useVideoScan } from './use-video-scan';

const GUARDIAN = require('../../../assets/images/video-guardian.webp');

/** "https://www.youtube.com/watch?v=…" -> "youtube.com/watch?v=…" */
function shortUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, '');
}

export function VideoCheckScreen() {
  const { t, isRtl } = useLanguage();
  const [url, setUrl] = useState('');
  const [showEmptyHint, setShowEmptyHint] = useState(false);
  const [history, setHistory] = useState(mockVideoCheck.history);
  const row = isRtl ? 'row-reverse' : 'row';

  // Each finished check goes to the top of "Checked before".
  const { state, start, reset, watch } = useVideoScan(mockVideoCheck.childId, (checkedUrl, result) => {
    setHistory((items) => [
      { id: `${Date.now()}`, title: shortUrl(checkedUrl), url: checkedUrl, verdict: result.verdict },
      ...items.filter((item) => item.url !== checkedUrl),
    ]);
  });

  const onPaste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) {
      setUrl(text.trim());
      setShowEmptyHint(false);
    }
  };

  const onCheck = () => {
    return; // STATIC IN THE WEB DEMO: no video is checked.
    // eslint-disable-next-line no-unreachable
    if (!url.trim()) {
      setShowEmptyHint(true);
      return;
    }
    setShowEmptyHint(false);
    start(url);
  };

  const startOver = () => {
    setUrl('');
    reset();
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="title" color={colors.primaryDark}>
          {t('video.title')}
        </AppText>
        <AppText variant="label" color={colors.textMuted}>
          {t('video.subtitle')}
        </AppText>
      </View>

      {state.phase === 'idle' && (
        <>
          <Card tone="sky" radius={radii.xl} padding={0} style={styles.guardian}>
            <View style={styles.guardianArt}>
              <DriftImage source={GUARDIAN} amount={0.03} />
            </View>
            <AppText variant="bodyStrong" color={colors.primaryDark} align="center" style={styles.guardianText}>
              {t('video.prompt')}
            </AppText>
          </Card>

          <View style={styles.field}>
            <AppText variant="label" color={colors.primaryDark} style={styles.fieldLabel}>
              {t('video.linkLabel')}
            </AppText>
            <View style={[styles.inputRow, { flexDirection: row }]}>
              <Link2 size={20} color={colors.primary} strokeWidth={2.4} />
              <TextInput
                value={url}
                onChangeText={(text) => {
                  setUrl(text);
                  setShowEmptyHint(false);
                }}
                placeholder="https://…"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="go"
                onSubmitEditing={onCheck}
                style={styles.input}
                accessibilityLabel={t('video.linkLabel')}
              />
              <SmallButton label={t('video.paste')} tone="mint" onPress={onPaste} />
            </View>
            {showEmptyHint && (
              <AppText variant="label" color={colors.waitingText}>
                {t('video.emptyUrl')}
              </AppText>
            )}
          </View>

          <Button label={t('video.check')} icon={ShieldCheck} size="lg" onPress={onCheck} />
        </>
      )}

      {state.phase === 'checking' && (
        <Card tone="sky" radius={radii.xl} padding={spacing.xl} style={styles.hero}>
          <StarBuddy size={88} mood="calm" />
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="bodyStrong" color={colors.primaryDark} align="center">
            {t('video.checking')}
          </AppText>
          <AppText variant="label" color={colors.text} align="center">
            {t('video.checkingHint')}
          </AppText>
        </Card>
      )}

      {state.phase === 'safe' && (
        <Card tone="mint" radius={radii.xl} style={styles.result}>
          <AppText variant="heading" color={colors.successText}>
            {t('video.safeTitle')}
          </AppText>
          <SafeVideoPlayer url={state.url} />
          <Button label={t('video.tryAnother')} variant="secondary" onPress={startOver} />
        </Card>
      )}

      {state.phase === 'unsafe' && (
        <Card tone="surface" radius={radii.xl} style={[styles.result, styles.hero]}>
          <StarBuddy size={88} mood="calm" />
          <AppText variant="heading" color={colors.primaryDark} align="center">
            {t('video.unsafeTitle')}
          </AppText>
          <AppText variant="body" color={colors.text} align="center">
            {t('video.unsafeBody')}
          </AppText>
          <Button label={t('video.tryAnother')} onPress={startOver} />
        </Card>
      )}

      {state.phase === 'error' && (
        <Card tone="surface" radius={radii.xl} style={styles.result}>
          <AppText variant="heading" color={colors.primaryDark}>
            {state.timedOut ? t('video.timeout') : t('video.errorTitle')}
          </AppText>
          {/* Server messages are English-only for now. */}
          {state.message && !isRtl ? (
            <AppText variant="label" color={colors.textMuted}>
              {state.message}
            </AppText>
          ) : null}
          <Button label={t('video.tryAnother')} onPress={startOver} />
        </Card>
      )}

      {history.length > 0 && (
        <View style={styles.history}>
          <AppText variant="label" color={colors.primaryDark} style={styles.fieldLabel}>
            {t('video.history')}
          </AppText>
          {history.map((item) => (
            <HistoryRow
              key={item.id}
              item={item}
              onWatch={() => {
                return; // STATIC IN THE WEB DEMO: videos don't play.
                // eslint-disable-next-line no-unreachable
                setUrl(item.url);
                watch(item.url);
              }}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

function HistoryRow({ item, onWatch }) {
  const { t, isRtl } = useLanguage();
  const { caregiverName } = useDemoNames();
  const router = useRouter();
  const safe = item.verdict === 'safe';
  const Icon = safe ? Play : Pause;
  return (
    // Videos waiting for a grown-up open the "Let's ask a grown-up first" screen.
    <Card
      padding={spacing.md}
      onPress={safe ? undefined : () => router.push('/child/videos/paused')}
      accessibilityLabel={item.title}>
      <View style={[styles.historyRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
        <View style={[styles.historyIcon, { backgroundColor: safe ? colors.mint : colors.star }]}>
          <Icon size={18} color={colors.primaryDark} fill={colors.primaryDark} strokeWidth={2.4} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" color={colors.primaryDark} numberOfLines={1}>
            {item.title}
          </AppText>
          <AppText variant="label" color={colors.textMuted}>
            {safe ? t('video.okay') : t('video.waiting', { name: caregiverName })}
          </AppText>
        </View>
        {safe ? <SmallButton label={t('video.watch')} onPress={onWatch} /> : null}
      </View>
    </Card>
  );
}

/** A compact pill button for inside rows: "Paste", "Watch". */
function SmallButton({ label, onPress, tone = 'primary' }) {
  const mint = tone === 'mint';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [
        styles.smallButton,
        { backgroundColor: mint ? colors.mint : colors.primary },
        pressed && { opacity: 0.85 },
      ]}>
      <AppText
        variant="button"
        color={mint ? colors.primaryDark : colors.onPrimary}
        align="center"
        style={styles.smallButtonText}>
        {label}
      </AppText>
    </Pressable>
  );
}

function SafeVideoPlayer({ url }) {
  const player = useVideoPlayer(url, (p) => {
    p.play();
  });
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" />;
}

const styles = StyleSheet.create({
  header: { gap: 2 },
  hero: { alignItems: 'center', gap: spacing.md },
  guardian: { overflow: 'hidden' },
  guardianArt: { width: '100%', aspectRatio: 16 / 9, maxHeight: 280, overflow: 'hidden', backgroundColor: colors.lavender },
  guardianText: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  result: { gap: spacing.md },
  field: { gap: spacing.xs },
  fieldLabel: { fontSize: 15 },
  inputRow: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.lavender,
    borderRadius: radii.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    minHeight: TOUCH_MIN,
    fontFamily: 'Poppins-400',
    fontSize: 16,
    color: colors.text,
  },
  history: { gap: spacing.sm },
  historyRow: { alignItems: 'center', gap: spacing.md },
  historyIcon: {
    width: TOUCH_MIN,
    height: TOUCH_MIN,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButton: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.sm,
    justifyContent: 'center',
  },
  smallButtonText: { fontSize: 16 },
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: radii.md, backgroundColor: '#000' },
});
