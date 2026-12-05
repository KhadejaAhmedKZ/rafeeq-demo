import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '../../components/ui';
import { Notice } from '../../components/diary';
import { Input } from '../../components/forms';
import { FieldTitle, SaveButton, Section, SettingsScreen, settingsStyles } from '../../components/settings';
import { profileStore } from '../../data/settings';

export default function ProfileScreen() {
  const p = profileStore.use();
  const [form, setForm] = useState(p);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const emailOk = /.+@.+\..+/.test(form.email);
  const valid = form.fullName.trim() && form.name.trim() && emailOk && form.phone.trim().length >= 7;
  const changed = JSON.stringify(form) !== JSON.stringify(p);

  return (
    <SettingsScreen title="Your profile" footer={
      <SaveButton label="Save changes" disabled={!valid || !changed} onPress={() => { profileStore.set({ ...form, name: form.name.trim(), fullName: form.fullName.trim() }); router.back(); }} />
    }>
      <View style={{ alignItems: 'center', paddingVertical: 6 }}>
        <Avatar initial={(form.name || '?')[0].toUpperCase()} size={76} />
      </View>
      <Section>
        <View style={settingsStyles.pad}>
          <View><FieldTitle>Full name</FieldTitle><Input value={form.fullName} onChangeText={set('fullName')} /></View>
          <View><FieldTitle>What should Rafeeq call you?</FieldTitle><Input value={form.name} onChangeText={set('name')} /></View>
          <View><FieldTitle>Relationship to Lina</FieldTitle><Input value={form.relation} onChangeText={set('relation')} /></View>
        </View>
      </Section>
      <Section title="Contact details" hint="Used for seizure alerts by SMS and phone call, and for two-step verification.">
        <View style={settingsStyles.pad}>
          <View><FieldTitle>Mobile number</FieldTitle><Input value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" /></View>
          <View><FieldTitle>Email</FieldTitle><Input value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" /></View>
          {!emailOk ? <Notice tone="danger" icon="alert-circle" text="Enter a valid email address." /> : null}
        </View>
      </Section>
    </SettingsScreen>
  );
}
