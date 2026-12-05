import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInputProps, View } from 'react-native';
import { Text, TextInput } from '../lib/i18n';
import { Feather } from '../lib/icons';
import { colors, fonts } from '../theme';
import { Chip } from './diary';
import { fmtTime } from '../data/store';

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

/** Tappable time value that opens an hour / minute / AM-PM picker. */
export function TimeField({ value, onChange, onRemove }: { value: { h: number; m: number }; onChange: (v: { h: number; m: number }) => void; onRemove?: () => void }) {
  const [open, setOpen] = useState(false);
  const h12 = ((value.h + 11) % 12) + 1;
  const pm = value.h >= 12;
  const set = (nh12: number, nm: number, npm: boolean) => onChange({ h: (nh12 % 12) + (npm ? 12 : 0), m: nm });
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable onPress={() => setOpen(!open)} style={[s.valueBtn, open && { borderColor: colors.plum }]} accessibilityRole="button" accessibilityLabel={`Time ${fmtTime(value.h, value.m)}, tap to change`}>
          <Feather name="clock" size={17} color={colors.plum} />
          <Text style={s.valueText}>{fmtTime(value.h, value.m)}</Text>
          <Text style={s.change}>{open ? 'Done' : 'Change'}</Text>
        </Pressable>
        {onRemove ? (
          <Pressable onPress={onRemove} accessibilityLabel="Remove time" hitSlop={8} style={s.remove}>
            <Feather name="x" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {open && (
        <View style={s.picker}>
          <Text style={s.pickLabel}>Hour</Text>
          <View style={s.grid}>
            {HOURS.map((x) => (
              <Pressable key={x} onPress={() => set(x, value.m, pm)} style={[s.cell, h12 === x && s.cellOn]}>
                <Text style={[s.cellText, h12 === x && { color: colors.white }]}>{x}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={s.pickLabel}>Minutes</Text>
          <View style={s.grid}>
            {MINUTES.map((x) => (
              <Pressable key={x} onPress={() => set(h12, x, pm)} style={[s.cell, value.m === x && s.cellOn]}>
                <Text style={[s.cellText, value.m === x && { color: colors.white }]}>:{String(x).padStart(2, '0')}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[false, true].map((isPm) => (
              <Pressable key={String(isPm)} onPress={() => set(h12, value.m, isPm)} style={[s.ampm, pm === isPm && s.cellOn]}>
                <Text style={[s.cellText, pm === isPm && { color: colors.white }]}>{isPm ? 'PM' : 'AM'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

/** Horizontal list of upcoming (or past) days. value is a YYYY-MM-DD key. */
export function DayField({ value, onChange, days = 30, past = false }: { value: string; onChange: (key: string) => void; days?: number; past?: boolean }) {
  const today = new Date();
  const items = Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + (past ? -i : i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = i === 0 ? 'Today' : i === 1 ? (past ? 'Yesterday' : 'Tomorrow') : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    return { key, label };
  });
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {items.map((it) => <Chip key={it.key} label={it.label} selected={value === it.key} onPress={() => onChange(it.key)} />)}
    </ScrollView>
  );
}

export function Input(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} {...props} style={[s.input, props.multiline && { minHeight: 90, textAlignVertical: 'top' }, props.style]} />;
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <Pressable onPress={() => onChange(!value)} accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={label} hitSlop={8}
      style={[s.track, value && { backgroundColor: colors.plum }]}>
      <View style={[s.knob, value && { transform: [{ translateX: 20 }] }]} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  valueBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.lavDark, backgroundColor: colors.bg },
  valueText: { flex: 1, fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  change: { fontFamily: fonts.semibold, fontSize: 13, color: colors.purple },
  remove: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lav2 },
  picker: { gap: 8, backgroundColor: colors.bg, borderRadius: 16, padding: 12 },
  pickLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.muted, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '14%', flexGrow: 1, height: 40, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.plum, borderColor: colors.plum },
  cellText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum },
  ampm: { flex: 1, height: 42, borderRadius: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: colors.bg, borderRadius: 14, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  track: { width: 50, height: 30, borderRadius: 15, backgroundColor: colors.lavDark, padding: 3 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white },
});
