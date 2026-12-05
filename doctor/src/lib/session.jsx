/**
 * MOCK sign-in for the dashboard: email + password, then a 6-digit MFA code
 * (neurologists and admins must use MFA, SEC-03). The real version calls
 * Supabase Auth and checks the token's aal2 level; the screens stay the same.
 */
import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { DEMO_USERS } from "@/mocks/demo-clinic";

const STORAGE_KEY = "rafeeq.web.session";
const SessionContext = createContext(null);

function publicUser(user) {
  if (!user) return null;
  const { password: _password, mfaCode: _mfaCode, ...rest } = user;
  return rest;
}

function readSavedUser() {
  try {
    const id = sessionStorage.getItem(STORAGE_KEY);
    return publicUser(DEMO_USERS.find((u) => u.id === id));
  } catch {
    return null;
  }
}

function saveUser(id) {
  try {
    if (id) sessionStorage.setItem(STORAGE_KEY, id);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; the session then lasts until the tab reloads.
  }
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);
  const [pending, setPending] = useState(null); // signed in with a password, waiting for MFA

  const signIn = useCallback((email, password) => {
    const match = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!match) return { ok: false, error: "auth.error.credentials" };
    setPending(match);
    return { ok: true };
  }, []);

  const verifyMfa = useCallback(
    (code) => {
      if (!pending || code.trim() !== pending.mfaCode)
        return { ok: false, error: "auth.error.mfa" };
      setUser(publicUser(pending));
      saveUser(pending.id);
      setPending(null);
      return { ok: true, role: pending.role };
    },
    [pending],
  );

  const cancelMfa = useCallback(() => setPending(null), []);

  const signOut = useCallback(() => {
    setUser(null);
    setPending(null);
    saveUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, pendingEmail: pending?.email ?? null, signIn, verifyMfa, cancelMfa, signOut }),
    [user, pending, signIn, verifyMfa, cancelMfa, signOut],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}

/** Where each role lands after signing in. Admins never see patient data. */
export function homeFor(role) {
  return role === "admin" ? "/admin/verification" : "/patients";
}
