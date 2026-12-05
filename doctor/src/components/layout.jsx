/**
 * The signed-in frame: sidebar on the side (start edge, so it moves to the
 * right in Arabic) and the page on the other side. Menus depend on the role.
 */
import {
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  LogOut,
  MessageSquare,
  ScrollText,
  Users,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router";

import { Avatar, LanguageToggle } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { reviewQueue, unreadCount } from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";
import { useSession } from "@/lib/session";

export function RafeeqLogo({ size = 30 }) {
  return <img src={`${import.meta.env.BASE_URL}rafeeq-mark.png`} width={size} height={size} alt="" aria-hidden />;
}

function NavItem({ to, icon: Icon, label, badge }) {
  return (
    <NavLink to={to} className="nav-link">
      <Icon size={17} aria-hidden />
      {label}
      {badge > 0 && (
        <span className="nav-badge num" aria-label={String(badge)}>
          {badge}
        </span>
      )}
    </NavLink>
  );
}

export function AppLayout() {
  const { t, pick } = useLanguage();
  const { user, signOut } = useSession();
  const { patients } = useDemoStore();
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";

  const toReview = isAdmin ? 0 : reviewQueue(patients).length;
  const unread = isAdmin ? 0 : patients.filter((p) => unreadCount(p) > 0).length;

  return (
    <div className="shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-logo">
            <RafeeqLogo />
          </span>
          <span>
            <b>{t("app.name")}</b>
            <small>{isAdmin ? t("app.adminPortal") : t("app.clinicianPortal")}</small>
          </span>
        </NavLink>
        <nav aria-label={t("nav.label")} style={{ display: "contents" }}>
          {isAdmin ? (
            <>
              <NavItem to="/admin/verification" icon={BadgeCheck} label={t("nav.verification")} />
              <NavItem to="/admin/knowledge" icon={BookOpen} label={t("nav.knowledge")} />
              <NavItem to="/admin/audit" icon={ScrollText} label={t("nav.audit")} />
            </>
          ) : (
            <>
              <NavItem to="/patients" icon={Users} label={t("nav.patients")} />
              <NavItem
                to="/review"
                icon={ClipboardCheck}
                label={t("nav.review")}
                badge={toReview}
              />
              <NavItem
                to="/messages"
                icon={MessageSquare}
                label={t("nav.messages")}
                badge={unread}
              />
            </>
          )}
        </nav>
        <div className="sidebar-user">
          <Avatar initials={user.initials} tone="mint" />
          <div>
            <b>{pick(user.name)}</b>
            <small>{t(`role.${user.role}`)}</small>
          </div>
          <button
            type="button"
            className="sign-out"
            title={t("auth.signOut")}
            aria-label={t("auth.signOut")}
            onClick={() => {
              signOut();
              navigate("/sign-in", { replace: true });
            }}
          >
            <LogOut size={17} aria-hidden />
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
        <p className="demo-note">{t("common.demoNote")}</p>
      </main>
    </div>
  );
}

/** The bar at the top of a page: breadcrumbs, then actions, then the language switch. */
export function TopBar({ crumbs, children }) {
  return (
    <div className="topbar">
      <div className="crumbs">{crumbs}</div>
      <div className="spacer" />
      {children}
      <LanguageToggle />
    </div>
  );
}
