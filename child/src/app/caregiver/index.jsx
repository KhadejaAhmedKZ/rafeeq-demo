import { useEffect } from 'react';
import { Platform } from 'react-native';

import { CaregiverPlaceholderScreen } from '@/features/caregiver-home/placeholder-screen';

// Web demo: after the grown-up signs in (password + MFA), open the caregiver app (rafeeq-caregiver),
// which is published next to this app (<site>/app/ -> <site>/caregiver/). Elsewhere, the placeholder stays.
const CAREGIVER_APP = `${(process.env.EXPO_BASE_URL ?? '').replace(/\/app$/, '')}/caregiver/`;

export default function CaregiverHome() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.replace(CAREGIVER_APP);
  }, []);
  if (Platform.OS === 'web') return null;
  return <CaregiverPlaceholderScreen />;
}
