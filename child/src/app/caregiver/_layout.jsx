import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/lib/session';

// Caregiver area: only after password AND MFA (report GUR-01).
export default function CaregiverLayout() {
  const { session } = useSession();
  if (session?.role !== 'caregiver' || !session.mfa) return <Redirect href="/auth/welcome" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
