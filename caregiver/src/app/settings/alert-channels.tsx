import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { colors, fonts } from '../../theme';
import { T } from '../../components/ui';
import { Chip, Notice } from '../../components/diary';
import { Row, Section, SettingsScreen, settingsStyles } from '../../components/settings';
import { settingsStore, teamStore, updateSettings } from '../../data/settings';

export default function AlertChannelsScreen() {
  const st = settingsStore.use();
  const team = teamStore.use();
  const people = team.filter((m) => m.access === 'full' || m.access === 'alerts');
  const onCount = [st.push, st.sms, st.call].filter(Boolean).length;

  // Keep at least one way of being reached switched on.
  const setChannel = (k: 'push' | 'sms' | 'call', v: boolean) => { if (!v && onCount === 1) return; updateSettings({ [k]: v }); };

  const move = (id: string, dir: -1 | 1) => teamStore.set((l) => {
    const order = l.filter((m) => m.access === 'full' || m.access === 'alerts');
    const i = order.findIndex((m) => m.id === id);
    const j = i + dir;
    if (j < 0 || j >= order.length) return l;
    [order[i], order[j]] = [order[j], order[i]];
    return [...order, ...l.filter((m) => !(m.access === 'full' || m.access === 'alerts'))];
  });

  return (
    <SettingsScreen title="Alert channels">
      <Notice tone="info" icon="bell" text="Seizure alerts always come through, even when your phone is on silent or Do Not Disturb." />

      <Section title="How to reach you" hint={onCount === 1 ? 'At least one channel must stay on so seizure alerts can reach you.' : undefined}>
        <Row icon="bell" label="App notification" sub="Instant alert on this phone" toggle={st.push} onToggle={(v) => setChannel('push', v)} />
        <Row icon="message-square" label="SMS" sub="Text message, works without internet" toggle={st.sms} onToggle={(v) => setChannel('sms', v)} />
        <Row icon="phone-call" label="Phone call" sub="Automated call for possible seizures" toggle={st.call} onToggle={(v) => setChannel('call', v)} last />
      </Section>

      <Section title="If nobody responds">
        <View style={settingsStyles.pad}>
          <T>Alert the next person after</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[1, 2, 5].map((m) => <Chip key={m} label={`${m} min`} selected={st.escalateAfterMin === m} onPress={() => updateSettings({ escalateAfterMin: m })} />)}
          </View>
        </View>
      </Section>

      <Section title="Who gets alerted, in order" hint="Change who is on this list and their access in Child & care team.">
        {people.map((m, i) => (
          <View key={m.id} style={[s.row, i < people.length - 1 && s.border]}>
            <View style={s.num}><Text style={s.numText}>{i + 1}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{m.name}{m.you ? ' (you)' : ''}</Text>
              <T variant="small">{m.role}</T>
            </View>
            <Pressable onPress={() => move(m.id, -1)} disabled={i === 0} hitSlop={6} style={[s.arrow, i === 0 && { opacity: 0.3 }]} accessibilityLabel={`Move ${m.name} up`}>
              <Feather name="chevron-up" size={18} color={colors.plum} />
            </Pressable>
            <Pressable onPress={() => move(m.id, 1)} disabled={i === people.length - 1} hitSlop={6} style={[s.arrow, i === people.length - 1 && { opacity: 0.3 }]} accessibilityLabel={`Move ${m.name} down`}>
              <Feather name="chevron-down" size={18} color={colors.plum} />
            </Pressable>
          </View>
        ))}
      </Section>
    </SettingsScreen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.plum, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  arrow: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center' },
});
