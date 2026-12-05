import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { colors, fonts } from '../../theme';
import { Avatar, T } from '../../components/ui';
import { Chip, Notice } from '../../components/diary';
import { Input } from '../../components/forms';
import { FieldTitle, Row, Section, SettingsScreen, settingsStyles } from '../../components/settings';
import { ACCESS_LABEL, TeamMember, childStore, teamStore } from '../../data/settings';
import { uid } from '../../data/store';

const ACCESS: TeamMember['access'][] = ['full', 'view', 'alerts'];

export default function CareTeamScreen() {
  const child = childStore.use();
  const team = teamStore.use();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(child);
  const [inviting, setInviting] = useState(false);
  const [inv, setInv] = useState({ name: '', role: '', phone: '', access: 'alerts' as TeamMember['access'] });
  const [sent, setSent] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const invite = () => {
    teamStore.set((l) => [...l, { id: uid('t'), name: inv.name.trim(), role: inv.role.trim() || 'Caregiver', phone: inv.phone.trim(), access: inv.access }]);
    setSent(`Invitation sent to ${inv.name.trim()} by SMS.`);
    setInv({ name: '', role: '', phone: '', access: 'alerts' });
    setInviting(false);
  };

  return (
    <SettingsScreen title="Child & care team">
      {/* Child */}
      <View style={s.childHead}>
        <View style={s.ring}><Image source={require('../../../assets/images/new lina.jpg')} style={{ width: 80, height: 80, borderRadius: 40 }} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.childName}>{child.name}</Text>
          <T variant="small">{child.age} years · born {child.dob}</T>
        </View>
        <Pressable onPress={() => { if (editing) childStore.set(draft); else setDraft(child); setEditing(!editing); }} style={s.editBtn}>
          <Feather name={editing ? 'check' : 'edit-2'} size={15} color={colors.plum} />
          <Text style={s.editText}>{editing ? 'Save' : 'Edit'}</Text>
        </Pressable>
      </View>

      <Section title="Health details">
        {editing ? (
          <View style={settingsStyles.pad}>
            <View><FieldTitle>Weight (kg)</FieldTitle><Input value={String(draft.weightKg)} keyboardType="numeric" onChangeText={(v) => setDraft({ ...draft, weightKg: Number(v.replace(/[^0-9.]/g, '')) || 0 })} /></View>
            <View><FieldTitle>Allergies</FieldTitle><Input value={draft.allergies} onChangeText={(v) => setDraft({ ...draft, allergies: v })} /></View>
            <View><FieldTitle>School</FieldTitle><Input value={draft.school} onChangeText={(v) => setDraft({ ...draft, school: v })} /></View>
          </View>
        ) : (
          <>
            <Row icon="clipboard" label="Diagnosis" sub={`${child.diagnosis} · since ${child.diagnosedOn}`} />
            <Row icon="trending-up" label="Weight" sub={`${child.weightKg} kg`} />
            <Row icon="alert-triangle" label="Allergies" sub={child.allergies} />
            <Row icon="book" label="School" sub={child.school} last />
          </>
        )}
      </Section>

      <Section title="Care plan" hint="Set by Dr. Aisha. Ask her to change it from Contact doctor.">
        <Row icon="package" label="Daily medicine" sub={child.dailyMeds} />
        <Row icon="alert-octagon" label="Rescue plan" sub={child.rescuePlan} last />
      </Section>

      {/* Team */}
      <Section title="Care team" hint="People here can see Lina's records or get seizure alerts, depending on their access.">
        {team.map((m, i) => (
          <View key={m.id} style={[s.member, i < team.length - 1 && s.border]}>
            <Pressable onPress={() => setOpenId(openId === m.id ? null : m.id)} disabled={m.you} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar initial={m.name.replace('Dr. ', '').replace('Ms. ', '')[0]} size={40} bg={m.role.includes('Neuro') ? colors.green : colors.plum} />
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={s.memberName}>{m.name}{m.you ? ' (you)' : ''}</Text>
                <T variant="small">{m.role}</T>
              </View>
              <View style={s.access}><Text style={s.accessText}>{ACCESS_LABEL[m.access]}</Text></View>
            </Pressable>
            {openId === m.id && (
              <View style={{ gap: 10, paddingTop: 12 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {ACCESS.map((a) => <Chip key={a} label={ACCESS_LABEL[a]} selected={m.access === a} onPress={() => teamStore.set((l) => l.map((x) => (x.id === m.id ? { ...x, access: a } : x)))} />)}
                </View>
                <Pressable onPress={() => { teamStore.set((l) => l.filter((x) => x.id !== m.id)); setOpenId(null); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Feather name="user-x" size={15} color={colors.red} /><Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.red }}>Remove from care team</Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}
      </Section>

      {sent ? <Notice tone="good" icon="check-circle" text={sent} /> : null}

      {inviting ? (
        <Section title="Invite someone">
          <View style={settingsStyles.pad}>
            <View><FieldTitle>Name</FieldTitle><Input value={inv.name} onChangeText={(v) => setInv({ ...inv, name: v })} placeholder="e.g. Grandma Fatima" /></View>
            <View><FieldTitle>Role</FieldTitle><Input value={inv.role} onChangeText={(v) => setInv({ ...inv, role: v })} placeholder="e.g. Grandmother, babysitter, teacher" /></View>
            <View><FieldTitle>Mobile number</FieldTitle><Input value={inv.phone} onChangeText={(v) => setInv({ ...inv, phone: v })} keyboardType="phone-pad" placeholder="+971" /></View>
            <View>
              <FieldTitle>Access</FieldTitle>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {ACCESS.map((a) => <Chip key={a} label={ACCESS_LABEL[a]} selected={inv.access === a} onPress={() => setInv({ ...inv, access: a })} />)}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setInviting(false)} style={[s.btn, s.btnOutline]}><Text style={s.btnOutlineText}>Cancel</Text></Pressable>
              <Pressable onPress={invite} disabled={!inv.name.trim() || inv.phone.trim().length < 7} style={[s.btn, { backgroundColor: inv.name.trim() && inv.phone.trim().length >= 7 ? colors.plum : colors.lavDark }]}>
                <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.white }}>Send invite</Text>
              </Pressable>
            </View>
          </View>
        </Section>
      ) : (
        <Pressable onPress={() => { setInviting(true); setSent(''); }} style={[s.btn, s.btnOutline, { flex: 0 }]}>
          <Feather name="user-plus" size={17} color={colors.plum} /><Text style={s.btnOutlineText}>Invite a family member or carer</Text>
        </Pressable>
      )}
    </SettingsScreen>
  );
}

const s = StyleSheet.create({
  childHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ring: { width: 90, height: 90, borderRadius: 45, backgroundColor: colors.lav, borderWidth: 1, borderColor: colors.lavDark, alignItems: 'center', justifyContent: 'center' },
  childName: { fontFamily: fonts.heading, fontSize: 24, color: colors.ink },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: colors.plum, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  editText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.plum },
  member: { paddingVertical: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  memberName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  access: { backgroundColor: colors.lav2, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  accessText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.plum },
  btn: { flex: 1, height: 48, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnOutline: { borderWidth: 1.5, borderColor: colors.plum },
  btnOutlineText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum },
});
