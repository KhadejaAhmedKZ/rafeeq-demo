/**
 * "Breathe with me", from the template. The circle grows for 4 seconds
 * (breathe in) and shrinks for 4 seconds (breathe out). Smooth and slow:
 * nothing on this screen flashes or changes suddenly.
 */
import { Volume2, VolumeX } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { StarBuddy } from '@/components/child';
import { AppText, Button, Chip, IconButton, Screen, ScreenHeader } from '@/components/ui';
import { useLanguage } from '@/lib/language';
import { useGoHome } from '@/lib/navigation';
import { colors, spacing } from '@/theme';

const BREATH_MS = 4000;
const SOUNDS = ['breathe.sea', 'breathe.rain', 'breathe.cat'];

export function BreatheScreen() {
  const { t, isRtl } = useLanguage();
  const goHome = useGoHome();
  const [phase, setPhase] = useState('in');
  const [soundOn, setSoundOn] = useState(true);
  const [sound, setSound] = useState(SOUNDS[0]);
  // Created once; useState keeps the same value across renders.
  const [scale] = useState(() => new Animated.Value(0.8));

  useEffect(() => {
    const grow = (inhale) =>
      Animated.timing(scale, {
        toValue: inhale ? 1.15 : 0.8,
        duration: BREATH_MS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: Platform.OS !== 'web',
      }).start();

    let inhale = true;
    grow(inhale);
    const timer = setInterval(() => {
      inhale = !inhale;
      setPhase(inhale ? 'in' : 'out');
      grow(inhale);
    }, BREATH_MS);
    return () => {
      clearInterval(timer);
      scale.stopAnimation();
    };
  }, [scale]);

  return (
    <Screen background={colors.night}>
      <ScreenHeader
        title={t('breathe.title')}
        tone="dark"
        right={
          // TODO: play the chosen calming sound (mock: toggle only)
          <IconButton
            icon={soundOn ? Volume2 : VolumeX}
            tone="dark"
            accessibilityLabel={soundOn ? t('breathe.soundOn') : t('breathe.soundOff')}
            onPress={() => setSoundOn((s) => !s)}
          />
        }
      />

      <View style={styles.center}>
        <View style={styles.ring}>
          <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
            <StarBuddy size={110} mood="calm" />
          </Animated.View>
        </View>
        <View accessibilityLiveRegion="polite" style={styles.texts}>
          <AppText variant="title" color={colors.onPrimary} align="center">
            {phase === 'in' ? t('breathe.in') : t('breathe.out')}
          </AppText>
          <AppText variant="body" color={colors.lavender} align="center">
            {phase === 'in' ? t('breathe.inHint') : t('breathe.outHint')}
          </AppText>
        </View>
      </View>

      <View style={styles.bottom}>
        <AppText variant="label" color={colors.lavender}>
          {t('breathe.cosy')}
        </AppText>
        <View style={[styles.chips, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
          {SOUNDS.map((key) => (
            <Chip key={key} label={t(key)} selected={sound === key} onPress={() => setSound(key)} />
          ))}
        </View>
        <Button label={t('breathe.better')} variant="mint" size="lg" onPress={goHome} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xxl },
  ring: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(201,184,240,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { gap: spacing.xs, paddingHorizontal: spacing.lg },
  bottom: { gap: spacing.md },
  chips: { flexWrap: 'wrap', gap: spacing.sm },
});
