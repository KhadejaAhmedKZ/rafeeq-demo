import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { colors, fonts } from '../../theme';
import { Notice } from '../../components/diary';
import { Input } from '../../components/forms';
import { FieldTitle, Radio, Row, Section, SettingsScreen, settingsStyles } from '../../components/settings';
import { profileStore, settingsStore, updateSettings } from '../../data/settings';

export default function SecurityScreen() {
  const st = settingsStore.use();
  const p = profileStore.use();
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwDone, setPwDone] = useState(false);
  const [devices, setDevices] = useState([
    { id: 'd1', name: 'This phone', where: 'Abu Dhabi · active now', current: true },
    { id: 'd2', name: 'iPad', where: 'Abu Dhabi · last used 3 days ago', current: false },
    { id: 'd3', name: "Khalid's phone", where: 'Dubai · last used yesterday', current: false },
  ]);

  const strongEnough = pw.next.length >= 8 && /\d/.test(pw.next) && /[a-zA-Z]/.test(pw.next);
  const pwValid = pw.current.length > 0 && strongEnough && pw.next === pw.confirm;

  return (
    <SettingsScreen title="Two-step verification">
      <Section hint="When you sign in on a new device, Rafeeq asks for a one-time code as well as your password. This protects Lina's health records.">
        <Row icon="shield" label="Two-step verification" sub={st.twoStep ? 'On' : 'Off: your account is less protected'} toggle={st.twoStep} onToggle={(v) => updateSettings({ twoStep: v })} last />
      </Section>
      {!st.twoStep ? <Notice tone="danger" icon="alert-triangle" text="We recommend keeping two-step verification on, because the app holds health records and videos." /> : null}

      {st.twoStep && (
        <Section title="Send my code by">
          <Radio value={st.twoStepMethod} onChange={(v) => updateSettings({ twoStepMethod: v })} options={[
            { key: 'sms', label: 'Text message', sub: `To ${p.phone}` },
            { key: 'app', label: 'Authenticator app', sub: 'Google Authenticator, Microsoft Authenticator or similar' },
          ]} />
        </Section>
      )}

      <Section title="Change password">
        <View style={settingsStyles.pad}>
          {pwDone ? <Notice tone="good" icon="check-circle" text="Password changed." /> : null}
          <View><FieldTitle>Current password</FieldTitle><Input value={pw.current} onChangeText={(v) => { setPw({ ...pw, current: v }); setPwDone(false); }} secureTextEntry /></View>
          <View><FieldTitle>New password</FieldTitle><Input value={pw.next} onChangeText={(v) => setPw({ ...pw, next: v })} secureTextEntry /></View>
          {pw.next && !strongEnough ? <Notice tone="info" icon="info" text="Use at least 8 characters with letters and numbers." /> : null}
          <View><FieldTitle>Confirm new password</FieldTitle><Input value={pw.confirm} onChangeText={(v) => setPw({ ...pw, confirm: v })} secureTextEntry /></View>
          {pw.confirm && pw.confirm !== pw.next ? <Notice tone="danger" icon="alert-circle" text="The passwords don't match." /> : null}
          <Pressable disabled={!pwValid} onPress={() => { setPw({ current: '', next: '', confirm: '' }); setPwDone(true); }}
            style={{ height: 48, borderRadius: 999, backgroundColor: pwValid ? colors.plum : colors.lavDark, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.white }}>Update password</Text>
          </Pressable>
        </View>
      </Section>

      <Section title="Signed-in devices">
        {devices.map((d, i) => (
          <Row key={d.id} icon={d.name === 'iPad' ? 'tablet' : 'smartphone'} label={d.name} sub={d.where} last={i === devices.length - 1}
            right={d.current ? <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.green }}>This device</Text> : (
              <Pressable onPress={() => setDevices(devices.filter((x) => x.id !== d.id))} hitSlop={6}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.red }}>Sign out</Text>
              </Pressable>
            )} />
        ))}
      </Section>
    </SettingsScreen>
  );
}
