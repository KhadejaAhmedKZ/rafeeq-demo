import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { T } from './ui';
import { ScreenHeader } from './diary';
import { Toggle } from './forms';

export function SettingsScreen({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title={title} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 18, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Section({ title, hint, children }: { title?: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      {title ? <Text style={s.sectionTitle}>{title}</Text> : null}
      <View style={s.card}>{children}</View>
      {hint ? <T variant="small" style={{ paddingHorizontal: 4 }}>{hint}</T> : null}
    </View>
  );
}

export function Row({ icon, label, sub, value, onPress, toggle, onToggle, danger, last, right }: {
  icon?: string; label: string; sub?: string; value?: string; onPress?: () => void;
  toggle?: boolean; onToggle?: (v: boolean) => void; danger?: boolean; last?: boolean; right?: React.ReactNode;
}) {
  const body = (
    <>
      {icon ? <View style={[s.icon, danger && { backgroundColor: colors.redBg }]}><Feather name={icon as never} size={18} color={danger ? colors.red : colors.purple} /></View> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[s.label, danger && { color: colors.red }]}>{label}</Text>
        {sub ? <T variant="small">{sub}</T> : null}
      </View>
      {right}
      {value ? <T variant="small">{value}</T> : null}
      {toggle !== undefined && onToggle ? <Toggle value={toggle} onChange={onToggle} label={label} /> : null}
      {onPress && toggle === undefined ? <Feather name="chevron-right" size={18} color={colors.muted} /> : null}
    </>
  );
  const style = [s.row, !last && s.border];
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => [...style, pressed && { opacity: 0.6 }]}>{body}</Pressable> : <View style={style}>{body}</View>;
}

export function Radio<K extends string>({ options, value, onChange }: { options: { key: K; label: string; sub?: string }[]; value: K; onChange: (k: K) => void }) {
  return (
    <>
      {options.map((o, i) => {
        const on = value === o.key;
        return (
          <Pressable key={o.key} onPress={() => onChange(o.key)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[s.row, i < options.length - 1 && s.border]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.label}>{o.label}</Text>
              {o.sub ? <T variant="small">{o.sub}</T> : null}
            </View>
            <View style={[s.radio, on && { borderColor: colors.plum }]}>{on ? <View style={s.radioDot} /> : null}</View>
          </Pressable>
        );
      })}
    </>
  );
}

export function SaveButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [s.save, disabled && { backgroundColor: colors.lavDark }, pressed && { opacity: 0.85 }]}>
      <Feather name="check" size={18} color={colors.white} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.white }}>{label}</Text>
    </Pressable>
  );
}

export function FieldTitle({ children }: { children: React.ReactNode }) {
  return <Text style={s.fieldTitle}>{children}</Text>;
}

export const settingsStyles = StyleSheet.create({
  pad: { padding: 14, gap: 10 },
});

const s = StyleSheet.create({
  sectionTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink, paddingHorizontal: 4 },
  card: { backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, minHeight: 56 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.plum },
  save: { height: 52, borderRadius: 999, backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  fieldTitle: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted, marginBottom: 6 },
});
