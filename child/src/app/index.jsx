import { Redirect } from 'expo-router';

import { useSession } from '@/lib/session';

// Send each person to their area. (Mock sign-in for now.)
export default function Index() {
  const { session } = useSession();
  if (session?.role === 'child') return <Redirect href="/child" />;
  if (session?.role === 'caregiver' && session.mfa) return <Redirect href="/caregiver" />;
  return <Redirect href="/auth/welcome" />;
}
