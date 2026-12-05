import React, { useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OrbButton } from './RafeeqOrb';
import { colors, fonts, shadow } from '../theme';
import { go } from './ui';

/** The emergency sheet behind "Seizure now?": open the timer or dial 998, without leaving training. */
export function SeizureNowSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[s.sheet, { paddingBottom: 20 + insets.bottom }]}>
        <View style={s.handle} />
        <Text style={s.sheetTitle}>Seizure happening now?</Text>
        <Text style={s.sheetText}>Stay calm and stay with your child. Time the seizure, clear the space and turn them gently onto their side. Nothing in the mouth.</Text>
        <Pressable onPress={() => { onClose(); go('/seizure-diary/new'); }} style={({ pressed }) => [s.timerBtn, pressed && { opacity: 0.85 }]} accessibilityRole="button">
          <Feather name="clock" size={20} color={colors.white} />
          <Text style={s.btnText}>Open seizure timer</Text>
        </Pressable>
        <Pressable onPress={() => Linking.openURL('tel:998').catch(() => {})} style={({ pressed }) => [s.callBtn, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel="Call 998">
          <Feather name="phone-call" size={20} color={colors.white} />
          <Text style={s.btnText}>Call 998</Text>
        </Pressable>
        <Pressable onPress={() => { onClose(); go('/first-aid'); }} style={s.linkRow}>
          <Text style={s.link}>Open the full first-aid guide</Text>
          <Feather name="chevron-right" size={16} color={colors.purple} />
        </Pressable>
      </View>
    </Modal>
  );
}

/** Red "Seizure now?" banner for the top of the training hub. */
export function SeizureNowBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={({ pressed }) => [s.banner, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel="Seizure now? Open the timer or call 998">
        <Feather name="alert-circle" size={20} color={colors.white} />
        <Text style={s.bannerText}>Seizure now? Timer and 998</Text>
        <Feather name="chevron-right" size={18} color={colors.white} />
      </Pressable>
      <SeizureNowSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Floating bar on every training screen: "Seizure now?" and the Q&A assistant. */
export function TrainingDock() {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  return (
    <>
      <View pointerEvents="box-none" style={[s.dock, { bottom: 14 + insets.bottom }]}>
        <Pressable onPress={() => setOpen(true)} style={({ pressed }) => [s.sos, shadow, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel="Seizure now?">
          <Feather name="alert-circle" size={18} color={colors.white} />
          <Text style={s.sosText}>Seizure now?</Text>
        </Pressable>
        <OrbButton onPress={() => go('/ask')} size={60} label="Ask Rafeeq" />
      </View>
      <SeizureNowSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export const DOCK_SPACE = 96;

const s = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.red, borderRadius: 16, paddingVertical: 13, paddingHorizontal: 14, marginTop: -8 },
  bannerText: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.white },
  dock: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 },
  sos: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.red, borderRadius: 999, height: 50, paddingHorizontal: 18 },
  ask: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.plum, borderRadius: 999, height: 50, paddingHorizontal: 18 },
  sosText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.white },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,10,30,0.45)' },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, gap: 12 },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.lavDark, marginBottom: 4 },
  sheetTitle: { fontFamily: fonts.heading, fontSize: 21, color: colors.ink },
  sheetText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  timerBtn: { height: 56, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  callBtn: { height: 56, borderRadius: 999, backgroundColor: colors.red, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnText: { fontFamily: fonts.heading, fontSize: 17, color: colors.white },
  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6 },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.purple },
});
