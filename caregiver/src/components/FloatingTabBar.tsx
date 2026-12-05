import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { Feather } from '../lib/icons';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OrbButton } from './RafeeqOrb';
import { colors, fonts } from '../theme';
import { messagesSeenStore, messagesStore, unreadMessages } from '../data/messages';

const TABS = [
  { key: 'home', label: 'Home', path: '/', icon: (c: string) => <Feather name="home" size={22} color={c} /> },
  { key: 'insights', label: 'Insights', path: '/insights', icon: (c: string) => <Feather name="trending-up" size={22} color={c} /> },
  { key: 'learn', label: 'Learn', path: '/learn', icon: (c: string) => <Ionicons name="school-outline" size={23} color={c} /> },
  { key: 'messages', label: 'Messages', path: '/messages', icon: (c: string) => <Feather name="message-square" size={22} color={c} /> },
  { key: 'more', label: 'More', path: '/more', icon: (c: string) => <Feather name="more-horizontal" size={22} color={c} /> },
];

export const TAB_BAR_HEIGHT = 68;

export function FloatingTabBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 12);
  const unread = unreadMessages(messagesStore.use(), messagesSeenStore.use());

  return (
    <View style={[styles.bar, { bottom }]} accessibilityRole="tablist">
      {TABS.map((t) => {
        const active = t.path === '/' ? pathname === '/' : pathname.startsWith(t.path);
        const color = active ? colors.white : colors.muted;
        return (
          <Pressable
            key={t.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={t.label}
            onPress={() => router.navigate(t.path as never)}
            style={[styles.item, active && styles.itemActive]}
          >
            {t.icon(color)}
            <Text style={[styles.label, { color }]}>{t.label}</Text>
            {t.key === 'messages' && unread > 0 ? (
              <View style={[styles.badge, { borderColor: active ? colors.plum : colors.card }]}>
                <Text style={styles.badgeText}>{unread}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Floating "Ask Rafeeq" button: the Rafeeq companion orb. */
export function AskFab() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 12) + TAB_BAR_HEIGHT + 4;
  return <OrbButton onPress={() => router.push('/ask' as never)} size={68} style={[styles.fab, { bottom }]} />;
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', left: 16, right: 16, height: TAB_BAR_HEIGHT, borderRadius: 34,
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7, gap: 2,
    shadowColor: colors.plum, shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  item: { flex: 1, height: 54, borderRadius: 22, alignItems: 'center', justifyContent: 'center', gap: 3 },
  itemActive: { backgroundColor: colors.plum },
  label: { fontFamily: fonts.semibold, fontSize: 11 },
  badge: {
    position: 'absolute', top: 4, right: 10, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4,
    backgroundColor: colors.red, borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontFamily: fonts.bold, fontSize: 10 },
  fab: { position: 'absolute', right: 16 },
});
