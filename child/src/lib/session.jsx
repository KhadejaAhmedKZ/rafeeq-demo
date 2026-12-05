/**
 * MOCK sign-in. Keeps "who is using the app" in memory.
 *
 *   const { session, signInChild, signInGrownUp, verifyMfa, enterChildMode, exitChildMode, signOut } = useSession();
 *
 * session:
 *   null                                     nobody signed in
 *   { role: 'caregiver', mfa: false }        password OK, waiting for MFA code
 *   { role: 'caregiver', mfa: true }         fully signed in
 *   { role: 'child', childId, viaCaregiver } child view (from PIN, or a caregiver's phone)
 *
 * TODO (foundation): replace the checks below with Supabase Auth and the API.
 * The screens only use this hook, so they won't need to change much.
 */
import { createContext, useContext, useMemo, useState } from 'react';

import { DEMO } from '@/mocks/demo-family';

const SessionContext = createContext(null);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function SessionProvider({ children }) {
  // Web demo: keep the sign-in for this browser tab (sessionStorage), so a page refresh doesn't sign out.
  const [session, setSessionState] = useState(() => {
    try { return JSON.parse(globalThis.sessionStorage?.getItem('rafeeq.child.session') ?? 'null'); } catch { return null; }
  });
  const setSession = (next) => {
    try { globalThis.sessionStorage?.setItem('rafeeq.child.session', JSON.stringify(next)); } catch { /* storage blocked */ }
    setSessionState(next);
  };

  const value = useMemo(
    () => ({
      session,

      async signInChild(pin) {
        await wait(300);
        if (pin !== DEMO.child.pin) return false;
        setSession({ role: 'child', childId: DEMO.child.id, viaCaregiver: false });
        return true;
      },

      async signInGrownUp(email, password) {
        await wait(500);
        const ok = email.trim().toLowerCase() === DEMO.caregiver.email && password === DEMO.caregiver.password;
        if (ok) setSession({ role: 'caregiver', mfa: false });
        return ok;
      },

      // Report GUR-01: grown-ups must complete MFA.
      async verifyMfa(code) {
        await wait(400);
        if (code !== DEMO.caregiver.mfaCode) return false;
        setSession({ role: 'caregiver', mfa: true });
        return true;
      },

      enterChildMode(childId = DEMO.child.id) {
        setSession({ role: 'child', childId, viaCaregiver: true });
      },

      /** Back to the caregiver side after child mode on a caregiver's phone. */
      exitChildMode() {
        setSession({ role: 'caregiver', mfa: true });
      },

      /** Leaving child mode needs the grown-up PIN. */
      async checkGrownUpPin(pin) {
        await wait(300);
        return pin === DEMO.caregiver.pin;
      },

      signOut() {
        setSession(null);
      },
    }),
    [session],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside <SessionProvider>');
  return context;
}
