import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { getLang } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { BlurView } from 'expo-blur';
import { useVideoPlayer, VideoView } from 'expo-video';
import { colors, fonts } from '../theme';
import { InVideoQuestion, LessonMedia, fmtClock } from '../data/lessons';
import { sourceName } from '../data/training';

type CC = 'en' | 'ar' | 'off';
const CC_NEXT: Record<CC, CC> = { en: 'ar', ar: 'off', off: 'en' };

/**
 * Lesson video with custom controls: tap the video to pause/play, scrub the bar, captions (EN/AR/off),
 * mute and fullscreen. At each quick-check point the video pauses by itself, blurs, and shows the question
 * on top. A wrong answer replays the related part, and the question comes back when playback reaches it again.
 */
export function LessonVideo({ source, media, startAt = 0, onPosition, onEnd }: {
  source: number;
  media?: LessonMedia;
  startAt?: number;
  onPosition?: (t: number) => void;
  onEnd?: () => void;
}) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.25;
  });
  const viewRef = useRef<VideoView>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cc, setCc] = useState<CC>(() => getLang());
  const [showControls, setShowControls] = useState(true);
  const [asking, setAsking] = useState<InVideoQuestion | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const [barW, setBarW] = useState(1);
  const passed = useRef<Set<string>>(new Set());
  const prev = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = useRef(new Animated.Value(0)).current;
  const [flashIcon, setFlashIcon] = useState<'play' | 'pause'>('play');

  useEffect(() => { if (startAt > 0) { player.currentTime = startAt; prev.current = startAt; } }, [player, startAt]);

  useEffect(() => {
    const t = player.addListener('timeUpdate', ({ currentTime }) => {
      const before = prev.current;
      prev.current = currentTime;
      setTime(currentTime);
      if (player.duration) setDuration(player.duration);
      onPosition?.(currentTime);
      const q = media?.questions.find((x) => !passed.current.has(x.id) && before < x.at && currentTime >= x.at && currentTime - before < 2);
      if (q) { player.pause(); setPicked(null); setAsking(q); }
    });
    const p = player.addListener('playingChange', ({ isPlaying }) => setPlaying(isPlaying));
    const e = player.addListener('playToEnd', () => { setShowControls(true); onEnd?.(); });
    const s = player.addListener('statusChange', () => { if (player.duration) setDuration(player.duration); });
    return () => { t.remove(); p.remove(); e.remove(); s.remove(); };
  }, [player, media, onPosition, onEnd]);

  // Controls fade away while playing; they stay while paused.
  const poke = () => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 2600);
  };
  useEffect(() => { if (!playing) setShowControls(true); else poke(); }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = () => {
    if (asking) return;
    const willPlay = !playing;
    if (willPlay) player.play(); else player.pause();
    setFlashIcon(willPlay ? 'play' : 'pause');
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 650, useNativeDriver: true }).start();
    poke();
  };

  const seekTo = (t: number) => {
    const d = duration || player.duration || 0;
    const v = Math.max(0, Math.min(d || t, t));
    prev.current = v;
    player.currentTime = v;
    setTime(v);
  };

  const scrub = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => scrubAt(e.nativeEvent.locationX),
      onPanResponderMove: (e) => scrubAt(e.nativeEvent.locationX),
    }),
  ).current;
  const scrubRef = useRef<(x: number) => void>(() => {});
  scrubRef.current = (x: number) => { poke(); seekTo((Math.max(0, Math.min(barW, x)) / barW) * (duration || 0)); };
  function scrubAt(x: number) { scrubRef.current(x); }

  const answer = (k: number) => {
    if (!asking || picked !== null) return;
    setPicked(k);
    if (k === asking.answer) passed.current.add(asking.id);
  };
  const resume = () => {
    if (!asking) return;
    const ok = picked === asking.answer;
    const q = asking;
    setAsking(null);
    setPicked(null);
    if (!ok) seekTo(q.replayFrom);
    player.play();
  };

  const cue = cc !== 'off' ? media?.cues.find((c) => time >= c.start && time <= c.end + 0.3) : undefined;
  const pct = duration ? Math.min(1, time / duration) : 0;
  const videoH = width * (9 / 16);
  const marks = media?.questions.map((q) => q.at) ?? [];

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[s.frame, { direction: 'ltr' }, asking ? { minHeight: videoH } : { aspectRatio: 16 / 9 }]}>
      <VideoView ref={viewRef} player={player} nativeControls={false} contentFit={asking ? 'cover' : 'contain'} style={StyleSheet.absoluteFill} />

      {!asking ? (
        <>
          {/* tap anywhere on the picture to pause / play */}
          <Pressable onPress={toggle} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} />

          <Animated.View pointerEvents="none" style={[s.center, { opacity: flash, transform: [{ scale: flash.interpolate({ inputRange: [0, 1], outputRange: [1.4, 1] }) }] }]}>
            <View style={s.centerBtn}><Feather name={flashIcon} size={30} color={colors.white} /></View>
          </Animated.View>
          {!playing && time < 0.5 ? (
            <View pointerEvents="none" style={s.center}><View style={[s.centerBtn, s.bigPlay]}><Feather name="play" size={34} color={colors.white} style={{ marginLeft: 4 }} /></View></View>
          ) : null}

          {cue ? (
            <View pointerEvents="none" style={[s.captionWrap, { bottom: showControls ? 54 : 14 }]}>
              <Text style={[s.caption, cc === 'ar' && { writingDirection: 'rtl' }]}>{cue[cc as 'en' | 'ar']}</Text>
            </View>
          ) : null}

          {showControls ? (
            <View style={s.controls} pointerEvents="box-none">
              <View {...scrub.panHandlers} onLayout={(e) => setBarW(Math.max(1, e.nativeEvent.layout.width))} style={s.barHit}>
                <View style={s.barTrack}>
                  <View style={[s.barFill, { width: `${pct * 100}%` }]} />
                  {duration ? marks.map((m) => <View key={m} style={[s.mark, { left: `${(m / duration) * 100}%` }]} />) : null}
                  <View style={[s.knob, { left: `${pct * 100}%` }]} />
                </View>
              </View>
              <View style={s.row} pointerEvents="box-none">
                <Pressable onPress={toggle} hitSlop={10} accessibilityLabel={playing ? 'Pause' : 'Play'}>
                  <Feather name={playing ? 'pause' : 'play'} size={20} color={colors.white} />
                </Pressable>
                <View pointerEvents="none" style={{ flex: 1 }}><Text style={[s.time, { writingDirection: 'ltr', textAlign: 'left' }]}>{fmtClock(time)} / {fmtClock(duration)}</Text></View>
                <Pressable onPress={() => { setCc(CC_NEXT[cc]); poke(); }} hitSlop={8} style={[s.ccBtn, cc !== 'off' && s.ccOn]} accessibilityLabel="Captions">
                  <Text style={[s.ccText, cc !== 'off' && { color: colors.plum }]}>{cc === 'ar' ? 'CC ع' : 'CC'}</Text>
                </Pressable>
                <Pressable onPress={() => { player.muted = !muted; setMuted(!muted); poke(); }} hitSlop={10} accessibilityLabel={muted ? 'Unmute' : 'Mute'}>
                  <Feather name={muted ? 'volume-x' : 'volume-2'} size={19} color={colors.white} />
                </Pressable>
                <Pressable onPress={() => viewRef.current?.enterFullscreen()} hitSlop={10} accessibilityLabel="Full screen">
                  <Feather name="maximize" size={18} color={colors.white} />
                </Pressable>
              </View>
            </View>
          ) : null}
        </>
      ) : (
        <>
          <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={s.qWrap}>
            <View style={s.qTag}><Feather name="help-circle" size={14} color={colors.white} /><Text style={s.qTagText}>QUICK CHECK</Text></View>
            <Text style={s.qText}>{asking.q}</Text>
            {asking.options.map((o, k) => {
              const show = picked !== null;
              const good = show && k === asking.answer;
              const bad = show && k === picked && k !== asking.answer;
              return (
                <Pressable key={k} disabled={show} onPress={() => answer(k)}
                  style={({ pressed }) => [s.opt, good && s.good, bad && s.bad, pressed && { opacity: 0.85 }]}>
                  <Text style={[s.optText, (good || bad) && { color: colors.ink }]}>{o}</Text>
                  {good ? <Feather name="check" size={18} color={colors.green} /> : bad ? <Feather name="x" size={18} color={colors.red} /> : null}
                </Pressable>
              );
            })}
            {picked !== null ? (
              <>
                <Text style={s.explain}>{asking.explain}</Text>
                <Text style={s.src}>Source: {sourceName(asking.src[0])}</Text>
                <Pressable onPress={resume} style={({ pressed }) => [s.resume, pressed && { opacity: 0.85 }]}>
                  <Feather name={picked === asking.answer ? 'play' : 'rotate-ccw'} size={16} color={colors.plum} />
                  <Text style={s.resumeText}>{picked === asking.answer ? 'Continue' : `Rewatch that part (${fmtClock(asking.replayFrom)})`}</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  frame: { width: '100%', borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  centerBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(20,10,30,0.55)', alignItems: 'center', justifyContent: 'center' },
  bigPlay: { width: 74, height: 74, borderRadius: 37, backgroundColor: 'rgba(74,38,114,0.85)' },
  captionWrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  caption: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.white, textAlign: 'center', backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, overflow: 'hidden' },
  controls: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingBottom: 8, paddingTop: 18, backgroundColor: 'rgba(0,0,0,0.38)' },
  barHit: { height: 18, justifyContent: 'center' },
  barTrack: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  barFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 2, backgroundColor: '#C9A6F0' },
  mark: { position: 'absolute', top: -2, width: 4, height: 8, marginLeft: -2, borderRadius: 2, backgroundColor: colors.star },
  knob: { position: 'absolute', top: -5, width: 14, height: 14, marginLeft: -7, borderRadius: 7, backgroundColor: colors.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 2 },
  time: { fontFamily: fonts.semibold, fontSize: 12, color: colors.white },
  ccBtn: { borderWidth: 1.5, borderColor: colors.white, borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1 },
  ccOn: { backgroundColor: colors.white },
  ccText: { fontFamily: fonts.bold, fontSize: 11, color: colors.white },
  qWrap: { padding: 16, gap: 9 },
  qTag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qTagText: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.8, color: colors.white },
  qText: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 23, color: colors.white },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 11, paddingHorizontal: 13, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  good: { backgroundColor: colors.greenBg, borderColor: colors.green },
  bad: { backgroundColor: colors.redBg, borderColor: colors.red },
  optText: { flex: 1, fontFamily: fonts.medium, fontSize: 14, lineHeight: 19, color: colors.white },
  explain: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.white },
  src: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  resume: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 16, height: 42, marginTop: 2 },
  resumeText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum },
});
