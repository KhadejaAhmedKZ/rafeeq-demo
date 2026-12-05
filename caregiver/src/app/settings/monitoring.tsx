import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { colors, fonts } from '../../theme';
import { T } from '../../components/ui';
import { Notice } from '../../components/diary';
import { TimeField } from '../../components/forms';
import { FieldTitle, Radio, Row, Section, SettingsScreen, settingsStyles } from '../../components/settings';
import { settingsStore, updateSettings } from '../../data/settings';
import { alertsStore } from '../../data/alerts';
import { uid } from '../../data/store';

export default function MonitoringScreen() {
  const st = settingsStore.use();
  const [tested, setTested] = useState(false);

  const testAlert = () => {
    alertsStore.set((l) => [{
      id: uid('a'), kind: 'monitoring', title: 'Test alert', body: 'This was a test. Real seizure alerts look like this and also come by SMS and phone call if you turned those on.',
      at: new Date().toISOString(), read: false, needsAction: false, href: '/settings/alert-channels',
    }, ...l]);
    setTested(true);
  };

  return (
    <SettingsScreen title="Contactless monitoring">
      <View style={[s.status, !st.monitoringOn && { backgroundColor: colors.lav2 }]}>
        <View style={[s.statusIcon, { backgroundColor: st.monitoringOn ? colors.green : colors.muted }]}>
          <Feather name={st.monitoringOn ? 'radio' : 'pause'} size={22} color={colors.white} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.statusTitle}>{st.monitoringOn ? 'Monitoring is on' : 'Monitoring is paused'}</Text>
          <T variant="small">{st.monitoringOn ? `Bedroom phone · last check 2 min ago · battery 82%` : 'Seizures will not be detected until you turn it back on.'}</T>
        </View>
      </View>

      <Section hint="The phone in Lina's room uses its camera and microphone to watch for seizure-like movement and breathing changes. Nothing is recorded unless a possible seizure is detected.">
        <Row icon="smartphone" label="Seizure monitoring" sub="Bedroom phone" toggle={st.monitoringOn} onToggle={(v) => updateSettings({ monitoringOn: v })} />
        <Row icon="moon" label="Night only" sub={st.nightMode ? 'Runs only during sleep hours' : 'Runs all day and night'} toggle={st.nightMode} onToggle={(v) => updateSettings({ nightMode: v })} last={!st.nightMode} />
        {st.nightMode && (
          <View style={[settingsStyles.pad, { paddingHorizontal: 0 }]}>
            <FieldTitle>Starts at</FieldTitle>
            <TimeField value={st.nightFrom} onChange={(v) => updateSettings({ nightFrom: v })} />
            <FieldTitle>Ends at</FieldTitle>
            <TimeField value={st.nightTo} onChange={(v) => updateSettings({ nightTo: v })} />
          </View>
        )}
      </Section>

      <Section title="Sensitivity">
        <Radio value={st.sensitivity} onChange={(v) => updateSettings({ sensitivity: v })} options={[
          { key: 'fewer', label: 'Fewer alerts', sub: 'Only clear seizure-like events. May miss small seizures.' },
          { key: 'balanced', label: 'Balanced (recommended)', sub: 'A good mix of catching seizures and avoiding false alarms.' },
          { key: 'more', label: 'Catch more', sub: 'Alerts on smaller movements. Expect more false alarms.' },
        ]} />
      </Section>

      <Section title="Setting up the phone">
        {[
          ['maximize', 'Place it 1–2 metres from the bed, with Lina’s whole body in view.'],
          ['battery-charging', 'Keep it plugged in all night.'],
          ['volume-x', 'Turn on Do Not Disturb on that phone. Alerts go to your phone.'],
          ['sun', 'A small night light helps the camera in the dark.'],
        ].map(([icon, text], i, arr) => <Row key={icon} icon={icon} label={text} last={i === arr.length - 1} />)}
      </Section>

      {tested ? <Notice tone="good" icon="check-circle" text="Test alert sent. Check the Alerts tab." /> : null}
      <Pressable onPress={testAlert} style={({ pressed }) => [s.test, pressed && { opacity: 0.8 }]}>
        <Feather name="bell" size={17} color={colors.plum} /><Text style={s.testText}>Send a test alert</Text>
      </Pressable>
    </SettingsScreen>
  );
}

const s = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.greenBg, borderRadius: 20, padding: 16 },
  statusIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  statusTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  test: { height: 50, borderRadius: 999, borderWidth: 1.5, borderColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  testText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.plum },
});
