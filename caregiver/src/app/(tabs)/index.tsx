import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, BOTTOM_SPACE } from '../../theme';
import { Avatar, Card, HalfCircle, Icon, MED_ICON, T, go, styles as ui } from '../../components/ui';
import { child, homeQuickActions, homeStats, nextMedication } from '../../data/mock';
import { alertsStore, unreadCount } from '../../data/alerts';
import { profileStore } from '../../data/settings';

type IconSpec = { set: 'feather' | 'mci'; name: string };

function StatCard({ icon, value, label, direction, change }: { icon: IconSpec; value: string; label: string; direction: 'up' | 'down'; change: string }) {
  return (
    <Card style={{ flex: 1, gap: 4 }} onPress={() => go('/insights')}>
      <View style={s.statIcon}><Icon spec={icon} size={24} /></View>
      <T variant="big" style={{ marginTop: 4 }}>{value}</T>
      <T>{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
        <Feather name={direction === 'down' ? 'arrow-down' : 'arrow-up'} size={16} color={colors.green} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.green }}>{change}</Text>
      </View>
    </Card>
  );
}

export default function HomeScreen() {
  const unread = unreadCount(alertsStore.use());
  const profile = profileStore.use();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: BOTTOM_SPACE, gap: 16 }} showsVerticalScrollIndicator={false}>
        <HalfCircle size={300} top={40} />

        {/* Header */}
        <View style={s.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Image source={require('../../../assets/images/logo-clear.png')} style={{ width: 50, height: 47 }} resizeMode="contain" />
            <Text style={s.brand}>Rafeeq</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable accessibilityLabel={`Alerts, ${unread} new`} onPress={() => go('/alerts')} hitSlop={8} style={s.iconBtn}>
              <Feather name="bell" size={24} color={colors.plum} />
              {unread > 0 && <View style={s.bellDot} />}
            </Pressable>
            <Pressable accessibilityLabel="Your profile" onPress={() => go('/more')}>
              <Avatar initial={profile.name[0]?.toUpperCase() ?? '?'} />
            </Pressable>
          </View>
        </View>

        {/* Greeting */}
        <View style={{ gap: 8, paddingTop: 6, paddingBottom: 18, maxWidth: 230 }}>
          <T variant="h1">{greeting},{'\n'}{profile.name}</T>
          <T>Here's how {child.name} is doing today.</T>
        </View>

        {/* Child */}
        <Pressable onPress={() => go('/settings/care-team')} style={({ pressed }) => [s.childRow, pressed && ui.pressed]}>
          <View style={s.avatarRing}>
            <Image source={require('../../../assets/images/new lina.jpg')} style={{ width: 88, height: 88, borderRadius: 44 }} />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={{ fontFamily: fonts.heading, fontSize: 24, color: colors.ink }}>{child.name}</Text>
              <Feather name="chevron-right" size={22} color={colors.ink} />
            </View>
            <T color={colors.muted}>Age: {child.age} years</T>
          </View>
        </Pressable>

        {/* Stats */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <StatCard icon={{ set: 'feather', name: 'activity' }} value={String(homeStats.seizuresThisWeek)} label={'Seizures\nthis week'} direction={homeStats.seizuresChange.direction} change={homeStats.seizuresChange.value} />
            <StatCard icon={MED_ICON} value={`${homeStats.adherence}%`} label={'Medication\nadherence'} direction={homeStats.adherenceChange.direction} change={homeStats.adherenceChange.value} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <StatCard icon={{ set: 'feather', name: 'moon' }} value={`${homeStats.avgSleepHours} h`} label={'Average sleep\nthis week'} direction={homeStats.sleepChange.direction} change={homeStats.sleepChange.value} />
            <StatCard icon={{ set: 'mci', name: 'medical-bag' }} value={String(homeStats.rescueUsesThisWeek)} label={'Rescue meds\nused this week'} direction={homeStats.rescueChange.direction} change={homeStats.rescueChange.value} />
          </View>
        </View>

        {/* Next medication */}
        <Pressable onPress={() => go('/reminders')} style={({ pressed }) => [s.nextMed, pressed && ui.pressed]}>
          <View style={s.calIcon}><Feather name="calendar" size={24} color={colors.plum} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.ink }}>Next medication</Text>
            <T>{nextMedication.time}</T>
          </View>
          <Feather name="chevron-right" size={22} color={colors.plum} />
        </Pressable>

        {/* Quick actions */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {homeQuickActions.map((a) => (
            <Pressable key={a.key} onPress={() => go(a.href)} style={({ pressed }) => [s.quick, pressed && ui.pressed]} accessibilityLabel={a.label.replace('\n', ' ')}>
              <Icon spec={a.icon} size={26} />
              <Text style={s.quickText}>{a.label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.ink },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: 9, right: 10, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.red, borderWidth: 2, borderColor: colors.bg },
  childRow: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingLeft: 6 },
  avatarRing: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.lav, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  statIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center' },
  nextMed: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.lav, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 16 },
  calIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center' },
  quick: { flex: 1, height: 92, borderRadius: 22, backgroundColor: colors.lav, alignItems: 'center', justifyContent: 'center', gap: 6 },
  quickText: { fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 16, color: colors.plum, textAlign: 'center' },
});
