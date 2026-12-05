import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { colors, fonts } from '../../theme';
import { T } from '../../components/ui';
import { Chip, Notice } from '../../components/diary';
import { Input } from '../../components/forms';
import { Row, Section, SettingsScreen, settingsStyles } from '../../components/settings';
import { profileStore, settingsStore, updateSettings } from '../../data/settings';

export default function ConsentScreen() {
  const st = settingsStore.use();
  const p = profileStore.use();
  const [exported, setExported] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleteRequested, setDeleteRequested] = useState(false);

  return (
    <SettingsScreen title="Consent & privacy">
      <Notice tone="info" icon="lock" text="Lina's records are encrypted and only shared with the people in her care team. You can change these choices at any time." />

      <Section title="What you share">
        <Row icon="users" label="Share records with the care team" sub="Diary, journal and medicine records. Needed for Dr. Aisha to follow Lina's care." toggle={st.shareWithTeam} onToggle={(v) => updateSettings({ shareWithTeam: v })} />
        <Row icon="video" label="Share seizure videos with Dr. Aisha" sub="Only videos you add to the seizure diary" toggle={st.shareVideos} onToggle={(v) => updateSettings({ shareVideos: v })} />
        <Row icon="bar-chart-2" label="Help improve seizure detection" sub="Use anonymised data (no names or faces) to make detection more accurate" toggle={st.researchUse} onToggle={(v) => updateSettings({ researchUse: v })} last />
      </Section>
      {!st.shareWithTeam ? <Notice tone="danger" icon="alert-triangle" text="Dr. Aisha won't see new diary or journal entries while sharing is off." /> : null}

      <Section title="Keep seizure videos for">
        <View style={[settingsStyles.pad, { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }]}>
          {[6, 12, 24].map((m) => <Chip key={m} label={`${m} months`} selected={st.keepVideosMonths === m} onPress={() => updateSettings({ keepVideosMonths: m })} />)}
        </View>
      </Section>

      <Section title="Your data" hint="You agreed to Rafeeq's privacy policy on 2 February 2026.">
        <Row icon="download" label="Download a copy of Lina's data" sub={exported ? `We'll email it to ${p.email} within 24 hours.` : 'Diary, journal, reminders and messages'} onPress={() => setExported(true)} />
        <Row icon="file-text" label="Privacy policy" sub="How Rafeeq stores and protects data" onPress={() => {}} />
        <Row icon="trash-2" label="Delete account and data" danger onPress={() => setDeleting(true)} last />
      </Section>

      {deleteRequested ? (
        <Notice tone="good" icon="check-circle" text="Deletion requested. We'll confirm by email. You can cancel within 14 days by signing in." />
      ) : deleting ? (
        <Section>
          <View style={settingsStyles.pad}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.red }}>This permanently deletes Lina's records</Text>
            <T variant="small">Seizure diary, videos, journal and messages will be removed for everyone in the care team. Type DELETE to confirm.</T>
            <Input value={confirmText} onChangeText={setConfirmText} autoCapitalize="characters" placeholder="DELETE" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => { setDeleting(false); setConfirmText(''); }} style={{ flex: 1, height: 46, borderRadius: 999, borderWidth: 1.5, borderColor: colors.plum, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.plum }}>Cancel</Text>
              </Pressable>
              <Pressable disabled={confirmText !== 'DELETE'} onPress={() => setDeleteRequested(true)} style={{ flex: 1, height: 46, borderRadius: 999, backgroundColor: confirmText === 'DELETE' ? colors.red : colors.lavDark, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.white }}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </Section>
      ) : null}
    </SettingsScreen>
  );
}
