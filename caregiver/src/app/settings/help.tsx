import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { router } from 'expo-router';
import { colors, fonts } from '../../theme';
import { T } from '../../components/ui';
import { Input } from '../../components/forms';
import { Row, Section, SettingsScreen } from '../../components/settings';

const FAQ = [
  { q: 'How do I log a seizure?', a: 'Tap Log Seizure on the Home screen. If a seizure is happening now, start the timer first. You can add a video, what you saw, how long it lasted and how Lina recovered. Everything goes to Dr. Aisha.' },
  { q: 'How does the phone detect seizures?', a: 'The phone in Lina’s room watches for seizure-like movement and breathing changes using its camera and microphone. If it detects something, you get an alert and can confirm whether it was a seizure.' },
  { q: 'Why did I get an alert when nothing happened?', a: 'Detection can sometimes be triggered by big movements in sleep. Tap “No, it wasn’t” on the alert. If it happens often, choose “Fewer alerts” in Monitoring.' },
  { q: 'How do I set medicine reminders?', a: 'Go to Add Reminders on the Home screen, choose Medication, and pick the times. You can tick each dose as given from the Reminders screen or the alert.' },
  { q: 'Who can see Lina’s information?', a: 'Only the people in Child & care team, with the access you give them. You can change this any time in Consent & privacy.' },
  { q: 'Can other family members use the app?', a: 'Yes. Invite them from Child & care team. They can get alerts only, view records, or have full access.' },
];

export default function HelpScreen() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | null>(0);
  const q = query.trim().toLowerCase();
  const items = FAQ.map((f, i) => ({ ...f, i })).filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));

  return (
    <SettingsScreen title="Help & support">
      <Pressable onPress={() => Linking.openURL('tel:998').catch(() => {})} style={s.emergency}>
        <Feather name="phone-call" size={18} color={colors.white} />
        <Text style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.white }}>Medical emergency? Call 998</Text>
      </Pressable>

      <Input value={query} onChangeText={setQuery} placeholder="Search help" />

      <Section title="Common questions">
        {items.length === 0 ? (
          <View style={{ paddingVertical: 14, gap: 8 }}>
            <T>No matches. Try Ask Rafeeq for questions about Lina's care.</T>
          </View>
        ) : items.map((f, idx) => (
          <View key={f.i} style={[s.faq, idx < items.length - 1 && s.border]}>
            <Pressable onPress={() => setOpen(open === f.i ? null : f.i)} style={s.faqHead} accessibilityRole="button" accessibilityState={{ expanded: open === f.i }}>
              <Text style={s.faqQ}>{f.q}</Text>
              <Feather name={open === f.i || q ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </Pressable>
            {open === f.i || q ? <Text style={s.faqA}>{f.a}</Text> : null}
          </View>
        ))}
      </Section>

      <Section title="Get in touch">
        <Row icon="message-circle" label="Ask Rafeeq" sub="Questions about seizures, medicine and care" onPress={() => router.push('/ask' as never)} />
        <Row icon="mail" label="Email support" sub="support@rafeeq.app · reply within 1 working day" onPress={() => Linking.openURL('mailto:support@rafeeq.app?subject=Rafeeq%20help').catch(() => {})} />
        <Row icon="heart" label="Medical questions" sub="Message Dr. Aisha" onPress={() => router.push('/contact-doctor' as never)} last />
      </Section>

      <T variant="small" style={{ textAlign: 'center' }}>Rafeeq caregiver app · version 1.0.0 (prototype)</T>
    </SettingsScreen>
  );
}

const s = StyleSheet.create({
  emergency: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.red, borderRadius: 16, padding: 14 },
  faq: { paddingVertical: 4 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  faqQ: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  faqA: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.ink, paddingBottom: 12 },
});
