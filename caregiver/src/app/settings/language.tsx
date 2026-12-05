import React from 'react';
import { Notice } from '../../components/diary';
import { Radio, Section, SettingsScreen } from '../../components/settings';
import { settingsStore, updateSettings } from '../../data/settings';

export default function LanguageScreen() {
  const st = settingsStore.use();
  return (
    <SettingsScreen title="Language">
      <Section title="App language">
        <Radio value={st.language} onChange={(v) => updateSettings({ language: v })} options={[
          { key: 'en', label: 'English' },
          { key: 'ar', label: 'العربية', sub: 'Arabic' },
        ]} />
      </Section>
      {st.language === 'ar' ? (
        <Notice tone="info" icon="globe" text="Saved. The whole app now shows in Arabic." />
      ) : (
        <Notice tone="info" icon="globe" text="Alerts, reminders and training content follow this language." />
      )}
    </SettingsScreen>
  );
}
