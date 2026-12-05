import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, BOTTOM_SPACE } from '../../theme';
import { Avatar, Card, Icon, SectionTitle, T, go, styles as ui } from '../../components/ui';
import { caregiver, doctor, moreQuickActions, settingsGroups } from '../../data/mock';
import { messagesStore, pendingCount } from '../../data/messages';
import { profileStore, settingsStore, updateSettings } from '../../data/settings';
import { router } from 'expo-router';

function Row({ icon, label, value, onPress, last }: { icon: string; label: string; value?: string; onPress: () => void; last?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.row, !last && s.rowBorder, pressed && { opacity: 0.6 }]} accessibilityRole="button">
      <View style={s.rowIcon}><Feather name={icon as never} size={19} color={colors.purple} /></View>
      <Text style={s.rowLabel}>{label}</Text>
      {value ? <T variant="small">{value}</T> : null}
      <Feather name="chevron-right" size={18} color={colors.muted} />
    </Pressable>
  );
}

export default function MoreScreen() {
  const pending = pendingCount(messagesStore.use());
  const profile = profileStore.use();
  const st = settingsStore.use();
  const liveValue = (key: string, fallback: string) =>
    key === 'monitoring' ? (st.monitoringOn ? 'On' : 'Off')
    : key === 'channels' ? [st.push && 'Push', st.sms && 'SMS', st.call && 'Call'].filter(Boolean).join(', ')
    : key === 'language' ? (st.language === 'ar' ? 'العربية' : 'English')
    : key === 'mfa' ? (st.twoStep ? 'On' : 'Off')
    : fallback;
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: BOTTOM_SPACE, gap: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 64, justifyContent: 'center' }}><T variant="h1">More</T></View>

        <Card onPress={() => go('/settings/profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar initial={profile.name[0]?.toUpperCase() ?? '?'} size={52} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.heading, fontSize: 18, color: colors.ink }}>{profile.fullName}</Text>
            <T variant="small">Caregiver · {profile.relation}</T>
          </View>
          <Feather name="edit-2" size={19} color={colors.plum} />
        </Card>

        <SectionTitle title="Quick actions" />
        <View style={s.grid}>
          {moreQuickActions.map((a) => (
            <Pressable key={a.key} onPress={() => go(a.href)} style={({ pressed }) => [s.tile, pressed && ui.pressed]} accessibilityLabel={a.label}>
              <View style={s.tileIcon}><Icon spec={a.icon} size={24} /></View>
              <Text style={s.tileText}>{a.label}</Text>
            </Pressable>
          ))}
        </View>

        <Card onPress={() => go('/contact-doctor')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 }}>
          <Image source={require('../../../assets/images/doctor.png')} style={{ width: 64, height: 52, borderRadius: 14 }} resizeMode="cover" />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.ink }}>Ask {doctor.name.split(' ').slice(0, 2).join(' ')} a question</Text>
            <T variant="small">{pending ? `${pending} message${pending > 1 ? 's' : ''} waiting for a reply` : 'Send a message or share a seizure'}</T>
          </View>
          <Feather name="chevron-right" size={20} color={colors.muted} />
        </Card>

        {settingsGroups.map((g) => (
          <View key={g.title} style={{ gap: 10 }}>
            <SectionTitle title={g.title} />
            <Card style={{ paddingVertical: 2 }}>
              {g.items.map((it, i) => (
                <Row key={it.key} icon={it.icon} label={it.label} value={liveValue(it.key, it.value)} onPress={() => go(it.href)} last={i === g.items.length - 1} />
              ))}
            </Card>
          </View>
        ))}

        <Pressable onPress={() => { updateSettings({ signedIn: false }); router.replace('/sign-in?out=1' as never); }} style={({ pressed }) => [s.signOut, pressed && ui.pressed]}>
          <Feather name="log-out" size={18} color={colors.plum} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.plum }}>Sign out</Text>
        </Pressable>
        <T variant="small" style={{ textAlign: 'center' }}>Rafeeq · prototype with sample data</T>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '31%', flexGrow: 1, height: 104, borderRadius: 22, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center', gap: 8 },
  tileIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: 56 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  signOut: { height: 52, borderRadius: 999, borderWidth: 1.5, borderColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 4 },
});
