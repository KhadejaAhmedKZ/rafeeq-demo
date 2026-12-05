import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { T, styles as ui } from '../components/ui';
import { Chip, ScreenHeader } from '../components/diary';
import { Input } from '../components/forms';
import { OrbState, RafeeqOrb } from '../components/RafeeqOrb';
import { AskMessage, SUGGESTED, ask, askBusy, askStore } from '../data/ask';
import { settingsStore } from '../data/settings';
import { VoiceLang, errorMessage, speak, startListening, stopSpeaking, voiceInputAvailable } from '../lib/voice';

const spokenText = (m: AskMessage) => m.text.replace(/\[\d+\]/g, '').replace(/^[\s]*[-•]\s*/gm, '').replace(/\s+\n/g, '\n');


export default function AskRafeeq() {
  const list = askStore.use();
  const busy = askBusy.use();
  const [text, setText] = useState('');
  const scroll = useRef<any>(null);

  // ---- voice ----
  const appLang = settingsStore.use().language;
  const [voiceLang, setVoiceLang] = useState<VoiceLang>(appLang === 'ar' ? 'ar-AE' : 'en-US');
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const ctrl = useRef<{ stop: () => void; cancel: () => void } | null>(null);
  const finalText = useRef('');
  const cancelled = useRef(false);
  const readNextAnswer = useRef(false);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60); }, [list.length, busy, listening]);
  useEffect(() => () => { ctrl.current?.cancel(); stopSpeaking(); }, []);

  useEffect(() => {
    if (!listening) { pulse.stopAnimation(); pulse.setValue(0); return; }
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }));
    loop.start();
    return () => loop.stop();
  }, [listening]);

  // Read the answer aloud when the question was asked by voice.
  useEffect(() => {
    const last = list[list.length - 1];
    if (last?.from === 'rafeeq' && readNextAnswer.current) {
      readNextAnswer.current = false;
      listen(last);
    }
  }, [list.length]);

  const listen = (m: AskMessage) => {
    if (speakingId === m.id) { stopSpeaking(); setSpeakingId(null); return; }
    setSpeakingId(m.id);
    const said = spokenText(m);
    speak(said, /[\u0600-\u06FF]/.test(said) ? 'ar-AE' : 'en-US', () => setSpeakingId((cur) => (cur === m.id ? null : cur)));
  };

  const last = list[list.length - 1];
  const orbState: OrbState = busy ? 'thinking'
    : listening || text.trim() ? 'listening'
    : last?.from === 'rafeeq' ? (last.status === 'emergency' ? 'urgent' : last.status === 'forwarded' || last.status === 'error' ? 'unsure' : 'answering')
    : 'idle';

  const send = (q?: string, byVoice = false) => {
    const question = (q ?? text).trim();
    if (!question || busy) return;
    setText('');
    readNextAnswer.current = byVoice;
    ask(question);
  };

  const startVoice = async () => {
    setVoiceNote(null);
    stopSpeaking(); setSpeakingId(null);
    if (!voiceInputAvailable()) {
      setVoiceNote(Platform.OS === 'web'
        ? 'This browser does not support voice input. Try Chrome or Safari, or type your question.'
        : 'Voice questions need the Rafeeq app build (not Expo Go). For now, tap the microphone on your keyboard to speak your question.');
      return;
    }
    finalText.current = ''; cancelled.current = false; setHeard('');
    const c = await startListening(voiceLang, {
      onPartial: (t) => setHeard(t),
      onFinal: (t) => { finalText.current = t; setHeard(t); },
      onEnd: () => {
        setListening(false); ctrl.current = null;
        const q = finalText.current.trim();
        if (!cancelled.current && q) send(q, true);
      },
      onError: (code) => {
        if (code === 'aborted') return;
        const msg = errorMessage(code);
        setVoiceNote(msg === 'unavailable' ? 'Voice input is not available on this device. Type your question instead.' : msg);
      },
    });
    if (c) { ctrl.current = c; setListening(true); }
  };
  const stopVoice = () => ctrl.current?.stop();
  const cancelVoice = () => { cancelled.current = true; ctrl.current?.cancel(); setListening(false); setHeard(''); };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Ask Rafeeq" right={list.length ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <RafeeqOrb size={40} state={orbState} showBase={false} />
          <Pressable onPress={() => askStore.set([])} hitSlop={8} accessibilityLabel="Start a new conversation"><Feather name="refresh-cw" size={20} color={colors.plum} /></Pressable>
        </View>
      ) : undefined} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14 }} keyboardShouldPersistTaps="handled">
          {list.length === 0 && (
            <View style={{ gap: 16 }}>
              <View style={s.hero}>
                <RafeeqOrb size={112} state={orbState} />
                <Text style={s.heroTitle}>Questions about caring for Lina?</Text>
                <T style={{ textAlign: 'center' }}>Ask anything about seizures, medicines, sleep or daily life. Answers come from Rafeeq's caregiver training.</T>
              </View>
              <Pressable onPress={() => Linking.openURL('tel:998').catch(() => {})} style={s.emergency}>
                <Feather name="phone-call" size={16} color={colors.red} />
                <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.red }}>Seizure over 5 minutes or trouble breathing? Call 998 now.</Text>
              </Pressable>
              <Text style={s.label}>Try asking</Text>
              <View style={{ gap: 8 }}>
                {SUGGESTED.map((q) => (
                  <Pressable key={q} onPress={() => send(q)} style={({ pressed }) => [s.suggest, pressed && ui.pressed]}>
                    <Feather name="message-circle" size={16} color={colors.purple} />
                    <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 14.5, color: colors.ink }}>{q}</Text>
                    <Feather name="arrow-up-right" size={16} color={colors.muted} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {list.map((m) => <Bubble key={m.id} m={m} speaking={speakingId === m.id} onListen={() => listen(m)} />)}
          {busy ? (
            <View style={[s.bubble, s.theirs, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
              <RafeeqOrb size={34} state="thinking" showBase={false} />
              <T variant="small">Searching Rafeeq’s verified sources…</T>
            </View>
          ) : null}
        </ScrollView>

        {listening ? (
          <View style={[s.composer, { alignItems: 'center', gap: 12, paddingVertical: 16 }]}>
            <View style={{ width: 84, height: 84, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={[s.ring, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }] }]} />
              <Pressable onPress={stopVoice} style={s.bigMic} accessibilityLabel="Stop listening and ask"><Feather name="mic" size={30} color={colors.white} /></Pressable>
            </View>
            <Text style={s.listenTitle}>{heard ? 'Listening…' : voiceLang === 'ar-AE' ? 'تحدث الآن…' : 'Listening… ask your question'}</Text>
            <Text style={[s.heard, voiceLang === 'ar-AE' && { writingDirection: 'rtl' }]}>{heard || ' '}</Text>
            <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
              <Pressable onPress={cancelVoice} style={[s.voiceBtn, s.voiceBtnOutline]}><Text style={s.voiceBtnOutlineText}>Cancel</Text></Pressable>
              <Pressable onPress={stopVoice} style={[s.voiceBtn, { backgroundColor: colors.plum }]}>
                <Feather name="send" size={16} color={colors.white} /><Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>Done, ask</Text>
              </Pressable>
            </View>
          </View>
        ) : (
        <View style={s.composer}>
          {voiceNote ? (
            <View style={s.note}>
              <Feather name="info" size={15} color={colors.plum} />
              <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 17, color: colors.ink }}>{voiceNote}</Text>
              <Pressable onPress={() => setVoiceNote(null)} hitSlop={8}><Feather name="x" size={15} color={colors.muted} /></Pressable>
            </View>
          ) : null}
          {list.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
              {SUGGESTED.filter((q) => !list.some((m) => m.text === q)).slice(0, 4).map((q) => <Chip key={q} label={q} selected={false} onPress={() => send(q)} />)}
            </ScrollView>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <Pressable onPress={startVoice} accessibilityLabel="Ask by voice" style={s.micBtn}>
              <Feather name="mic" size={19} color={colors.plum} />
            </Pressable>
            <Input value={text} onChangeText={setText} placeholder="Type your question…" multiline onSubmitEditing={() => send()} style={{ flex: 1, minHeight: 46, maxHeight: 120, paddingVertical: 11 }} />
            <Pressable onPress={() => send()} disabled={!text.trim() || busy} accessibilityLabel="Ask" style={[s.sendBtn, (!text.trim() || busy) && { backgroundColor: colors.lavDark }]}>
              <Feather name="send" size={18} color={colors.white} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Text style={s.foot}>Voice:</Text>
            {(['en-US', 'ar-AE'] as VoiceLang[]).map((l) => (
              <Pressable key={l} onPress={() => setVoiceLang(l)} style={[s.langChip, voiceLang === l && s.langChipOn]} accessibilityState={{ selected: voiceLang === l }}>
                <Text style={[s.langText, voiceLang === l && { color: colors.white }]}>{l === 'en-US' ? 'English' : 'العربية'}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={s.foot}>Answers come only from Rafeeq’s verified sources. Not a replacement for Dr. Aisha’s advice.</Text>
        </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Answer text: keeps paragraphs and bullet points, shows [1] citations as small numbers. */
function RichText({ text, rtl, color = colors.ink, bold }: { text: string; rtl?: boolean; color?: string; bold?: boolean }) {
  const dir = rtl ? ({ writingDirection: 'rtl', textAlign: 'right' } as const) : null;
  const inline = (line: string) => line.split(/(\[\d+\])/g).filter(Boolean).map((part, i) =>
    /^\[\d+\]$/.test(part)
      ? <Text key={i} style={s.cite}>{part}</Text>
      : <Text key={i}>{part.replace(/\*\*/g, '')}</Text>);
  return (
    <View style={{ gap: 6 }}>
      {text.split('\n').map((raw) => raw.trimEnd()).filter((l, i, arr) => l || (i > 0 && arr[i - 1])).map((line, i) => {
        const bullet = /^\s*([-•*]|\d+[.)])\s+/.exec(line);
        const body = bullet ? line.slice(bullet[0].length) : line;
        if (!line.trim()) return <View key={i} style={{ height: 2 }} />;
        return bullet ? (
          <View key={i} style={{ flexDirection: rtl ? 'row-reverse' : 'row', gap: 8 }}>
            <View style={[s.dot, { backgroundColor: color }]} />
            <Text style={[s.msg, { flex: 1, color }, bold && { fontFamily: fonts.semibold }, dir]}>{inline(body)}</Text>
          </View>
        ) : (
          <Text key={i} style={[s.msg, { color }, bold && { fontFamily: fonts.semibold }, dir]}>{inline(body)}</Text>
        );
      })}
    </View>
  );
}

function Bubble({ m, speaking, onListen }: { m: AskMessage; speaking: boolean; onListen: () => void }) {
  if (m.from === 'me') {
    return <View style={[s.bubble, s.mine]}><Text style={[s.msg, { color: colors.white }, /[\u0600-\u06FF]/.test(m.text) && { writingDirection: 'rtl' }]}>{m.text}</Text></View>;
  }
  const rtl = m.language === 'ar';
  const emergency = m.status === 'emergency';
  const forwarded = m.status === 'forwarded';
  const error = m.status === 'error';
  return (
    <View style={[s.bubble, s.theirs, emergency && { borderColor: colors.red, backgroundColor: colors.redBg }, forwarded && { borderColor: '#9DB4D8', backgroundColor: '#EEF5FD' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <RafeeqOrb size={26} state={emergency ? 'urgent' : forwarded || error ? 'unsure' : 'answering'} showBase={false} animate={false} />
        <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 12, color: colors.muted }}>
          {emergency ? 'Rafeeq · Emergency guidance' : forwarded ? 'Rafeeq · Sent to Dr. Aisha' : 'Rafeeq'}
        </Text>
        {!error ? (
          <Pressable onPress={onListen} hitSlop={8} style={[s.listenBtn, speaking && { backgroundColor: colors.plum }]} accessibilityLabel={speaking ? 'Stop reading' : 'Read this answer aloud'}>
            <Feather name={speaking ? 'square' : 'volume-2'} size={13} color={speaking ? colors.white : colors.plum} />
            <Text style={[s.listenText, speaking && { color: colors.white }]}>{speaking ? 'Stop' : 'Listen'}</Text>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Feather name="wifi-off" size={16} color={colors.muted} style={{ marginTop: 2 }} />
          <Text style={[s.msg, { flex: 1 }]}>{m.text}</Text>
        </View>
      ) : (
        <RichText text={m.text} rtl={rtl} color={emergency ? colors.red : colors.ink} />
      )}

      {emergency ? (
        <Pressable onPress={() => Linking.openURL('tel:998').catch(() => {})} style={s.callBtn}>
          <Feather name="phone-call" size={16} color={colors.white} /><Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.white }}>Call 998</Text>
        </Pressable>
      ) : null}

      {forwarded ? (
        <Pressable onPress={() => router.push('/contact-doctor' as never)} style={s.askDoc}>
          <Feather name="message-circle" size={14} color={colors.plum} /><Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.plum }}>See it in your chat with Dr. Aisha</Text>
        </Pressable>
      ) : null}

      {error ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {m.question ? (
            <Pressable onPress={() => ask(m.question!)} style={[s.askDoc, { backgroundColor: colors.plum, borderColor: colors.plum }]}>
              <Feather name="refresh-cw" size={13} color={colors.white} /><Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.white }}>Try again</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => router.push('/contact-doctor' as never)} style={s.askDoc}>
            <Feather name="send" size={13} color={colors.plum} /><Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.plum }}>Ask Dr. Aisha instead</Text>
          </Pressable>
        </View>
      ) : null}

      {m.sources?.length ? (
        <View style={s.sources}>
          <Text style={[s.srcLabel, rtl && { textAlign: 'right' }]}>{rtl ? 'المصادر' : 'SOURCES'}</Text>
          {m.sources.map((src) => (
            <Pressable key={`${src.n}-${src.title}`} disabled={!src.url} onPress={() => src.url && Linking.openURL(src.url).catch(() => {})}
              style={[s.srcRow, rtl && { flexDirection: 'row-reverse' }]} accessibilityRole="link">
              <View style={s.srcNum}><Text style={s.srcNumText}>{src.n}</Text></View>
              <Text style={[s.srcText, { flex: 1 }, rtl && { textAlign: 'right' }]} numberOfLines={2}>
                {src.title}{src.org ? <Text style={{ fontFamily: fonts.body, color: colors.muted }}> · {src.org}</Text> : null}
              </Text>
              {src.url ? <Feather name="external-link" size={13} color={colors.muted} /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}

      {m.disclaimer && !error ? <Text style={[s.disclaimer, rtl && { textAlign: 'right', writingDirection: 'rtl' }]}>{m.disclaimer}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, backgroundColor: colors.lav, borderRadius: 22, padding: 20 },
  heroIcon: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontFamily: fonts.heading, fontSize: 19, color: colors.ink, textAlign: 'center' },
  emergency: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.redBg, borderRadius: 14, padding: 12 },
  label: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink },
  suggest: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 14 },
  bubble: { maxWidth: '90%', borderRadius: 18, padding: 13, gap: 8 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.plum, borderBottomRightRadius: 6 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6 },
  avatar: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  msg: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 20, color: colors.ink },
  num: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  numText: { fontFamily: fonts.bold, fontSize: 11, color: colors.plum },
  callBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 44, borderRadius: 999, backgroundColor: colors.red },
  sources: { gap: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  srcRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  srcNum: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  srcNumText: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.plum },
  cite: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.purple },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 8 },
  disclaimer: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.muted },
  srcLabel: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.6, color: colors.muted },
  src: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.lav2, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  srcText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.plum },
  askDoc: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderWidth: 1.5, borderColor: colors.plum, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  composer: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg, gap: 6 },
  micBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 72, height: 72, borderRadius: 36, backgroundColor: colors.plum },
  bigMic: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  listenTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink },
  heard: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.ink, textAlign: 'center', minHeight: 21, paddingHorizontal: 12 },
  voiceBtn: { flex: 1, height: 48, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  voiceBtnOutline: { borderWidth: 1.5, borderColor: colors.plum },
  voiceBtnOutlineText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.lav2, borderRadius: 12, padding: 10, marginBottom: 8 },
  langChip: { borderRadius: 999, borderWidth: 1, borderColor: colors.lavDark, paddingHorizontal: 10, paddingVertical: 3 },
  langChipOn: { backgroundColor: colors.plum, borderColor: colors.plum },
  langText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.plum },
  listenBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.lav2, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  listenText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.plum },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  foot: { fontFamily: fonts.body, fontSize: 11, color: colors.muted, textAlign: 'center' },
});
