/**
 * Sign-in for neurologists and admins: email + password, then a 6-digit code
 * from their authenticator app (MFA is required for these roles, SEC-03).
 */
import { KeyRound, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";

import { RafeeqLogo } from "@/components/layout";
import { LanguageToggle } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { homeFor, useSession } from "@/lib/session";
import { DEMO_USERS } from "@/mocks/demo-clinic";

export function SignInPage() {
  const { t } = useLanguage();
  const { user, pendingEmail, signIn, verifyMfa, cancelMfa } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const submitPassword = (e) => {
    e.preventDefault();
    const result = signIn(email, password);
    setError(result.ok ? null : result.error);
  };

  const submitCode = (e) => {
    e.preventDefault();
    const result = verifyMfa(code);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const wanted = location.state?.from;
    const allowed = wanted && (result.role === "admin") === wanted.startsWith("/admin");
    navigate(allowed ? wanted : homeFor(result.role), { replace: true });
  };

  return (
    <div className="auth-page">
      <aside className="auth-side">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-logo">
            <RafeeqLogo />
          </span>
          <span>
            <b>{t("app.name")}</b>
            <small>{t("app.clinicianPortal")}</small>
          </span>
        </div>
        <div>
          <h1>{t("auth.heroTitle")}</h1>
          <p>{t("auth.heroBody")}</p>
        </div>
        <small style={{ color: "#9c99c8" }}>{t("common.demoNote")}</small>
      </aside>

      <main className="auth-main">
        <div style={{ alignSelf: "flex-end" }}>
          <LanguageToggle />
        </div>

        {!pendingEmail ? (
          <form className="auth-form" onSubmit={submitPassword} noValidate>
            <div>
              <h2>{t("auth.title")}</h2>
              <p className="muted">{t("auth.subtitle")}</p>
            </div>
            <div className="field">
              <label htmlFor="email">{t("auth.email")}</label>
              <input
                id="email"
                className="input"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                dir="ltr"
              />
            </div>
            <div className="field">
              <label htmlFor="password">{t("auth.password")}</label>
              <input
                id="password"
                className="input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
              />
            </div>
            {error && (
              <p className="form-error" role="alert">
                {t(error)}
              </p>
            )}
            <button className="btn primary" type="submit" style={{ justifyContent: "center" }}>
              <Lock size={15} aria-hidden />
              {t("auth.continue")}
            </button>

            <div className="demo-box">
              <b>{t("auth.demoTitle")}</b>
              {DEMO_USERS.map((u) => (
                <div className="row" key={u.id}>
                  <span>
                    {t(`role.${u.role}`)} ·{" "}
                    <span dir="ltr" className="muted">
                      {u.email}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="btn small"
                    onClick={() => {
                      setEmail(u.email);
                      setPassword(u.password);
                      setError(null);
                    }}
                  >
                    {t("auth.useDemo")}
                  </button>
                </div>
              ))}
              <p className="muted" style={{ marginTop: 6 }}>
                {t("auth.demoHint", { password: "rafeeq123", code: "123456" })}
              </p>
            </div>
          </form>
        ) : (
          <form className="auth-form" onSubmit={submitCode} noValidate>
            <div>
              <h2>{t("auth.mfaTitle")}</h2>
              <p className="muted">{t("auth.mfaBody")}</p>
            </div>
            <p className="pill tone-neutral" style={{ alignSelf: "flex-start" }}>
              <Mail size={13} aria-hidden />
              <span dir="ltr">{pendingEmail}</span>
            </p>
            <div className="field">
              <label htmlFor="code">{t("auth.code")}</label>
              <input
                id="code"
                className="input num"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                dir="ltr"
                style={{ fontSize: 20, letterSpacing: 6 }}
                autoFocus
              />
            </div>
            {error && (
              <p className="form-error" role="alert">
                {t(error)}
              </p>
            )}
            <button className="btn primary" type="submit" style={{ justifyContent: "center" }}>
              <KeyRound size={15} aria-hidden />
              {t("auth.verify")}
            </button>
            <button
              className="btn"
              type="button"
              style={{ justifyContent: "center" }}
              onClick={() => {
                cancelMfa();
                setCode("");
                setError(null);
              }}
            >
              {t("auth.back")}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
