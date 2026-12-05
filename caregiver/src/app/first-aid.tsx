import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, shadow } from '../theme';
import { T, go, styles as ui } from '../components/ui';
import { ScreenHeader } from '../components/diary';
import { carePlan } from '../data/diary';
import { child } from '../data/mock';

// Fixed, approved first-aid steps (CDC-003). Shown without any AI call so they work offline.
const STEPS: { icon: string; title: string; text: string }[] = [
  { icon: 'clock', title: 'Stay calm and time it', text: 'Stay with your child and note when the seizure started.' },
  { icon: 'shield', title: 'Make the space safe', text: 'Move hard or sharp things away. Put something soft and flat under the head. Loosen anything around the neck.' },
  { icon: 'rotate-cw', title: 'Turn onto the side', text: 'Turn your child gently onto one side, with the mouth pointing to the ground, to keep the airway clear.' },
  { icon: 'x-octagon', title: 'Never hold down or put anything in the mouth', text: "Don't stop their movements, give rescue breaths, or give food or water until fully alert." },
  { icon: 'heart', title: 'Stay until fully alert', text: 'Help them rest somewhere safe. Once alert, comfort them and explain what happened.' },
];

const CALL_IF = [
  'The seizure lasts more than 5 minutes',
  'Another seizure starts soon after the first',
  'Trouble breathing or waking up after the seizure',
  'Your child is injured, or the seizure happens in water',
];

export default function FirstAidScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="First-aid guide" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 16, paddingBottom: 40 }}>
        <Pressable onPress={() => Linking.openURL('tel:998').catch(() => {})} style={({ pressed }) => [s.call, pressed && ui.pressed]} accessibilityRole="button" accessibilityLabel="Call 998">
          <Feather name="phone-call" size={22} color={colors.white} />
          <Text style={s.callText}>Call 998</Text>
        </Pressable>

        <Pressable onPress={() => go('/seizure-diary/new')} style={({ pressed }) => [s.timer, pressed && ui.pressed]}>
          <Feather name="clock" size={20} color={colors.redSoft} />
          <Text style={s.timerText}>Start the seizure timer</Text>
          <Feather name="chevron-right" size={18} color={colors.redSoft} />
        </Pressable>

        <View style={[s.card, shadow, { gap: 14 }]}>
          <Text style={s.cardTitle}>During a seizure</Text>
          {STEPS.map((st, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              <View style={s.num}><Text style={s.numText}>{i + 1}</Text></View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.stepTitle}>{st.title}</Text>
                <T>{st.text}</T>
              </View>
            </View>
          ))}
        </View>

        <View style={[s.card, { backgroundColor: colors.redBg, borderColor: '#F3C9C3', gap: 8 }]}>
          <Text style={[s.cardTitle, { color: colors.redSoft }]}>Call 998 if</Text>
          {CALL_IF.map((c) => (
            <View key={c} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <Feather name="alert-circle" size={17} color={colors.red} style={{ marginTop: 2 }} />
              <T style={{ flex: 1 }}>{c}</T>
            </View>
          ))}
        </View>

        <View style={[s.card, shadow, { gap: 8 }]}>
          <Text style={s.cardTitle}>{child.name}'s rescue plan</Text>
          <T>From {child.name}'s care plan, set by her neurologist:</T>
          <View style={s.planRow}><Text style={s.planKey}>Rescue medicine</Text><Text style={s.planVal}>{carePlan.rescueMed}</Text></View>
          <View style={s.planRow}><Text style={s.planKey}>When</Text><Text style={s.planVal}>If a seizure lasts {carePlan.giveAfterMin} minutes</Text></View>
          <T variant="small">Give it exactly as prescribed on the plan, and call 998. Ask the doctor if anything is unclear.</T>
        </View>

        <T variant="small" style={{ color: colors.muted }}>Source: CDC – First Aid for Seizures. Approved by the reviewing neurologist.</T>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  call: { height: 60, borderRadius: 999, backgroundColor: colors.red, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  callText: { fontFamily: fonts.heading, fontSize: 20, color: colors.white },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.redBg, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14 },
  timerText: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.redSoft },
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.bold, fontSize: 14, color: colors.plum },
  stepTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  planRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 4 },
  planKey: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
  planVal: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink, flexShrink: 1, textAlign: 'right' },
});
