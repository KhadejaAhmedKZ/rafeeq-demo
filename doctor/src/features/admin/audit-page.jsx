/** Admin: who did what and when (PGFR-05, security audit). Newest first. */
import { useState } from "react";

import { TopBar } from "@/components/layout";
import { Card, EmptyState } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { useDemoStore } from "@/lib/demo-store";

export function AuditPage() {
  const { t, fmt } = useLanguage();
  const { audit } = useDemoStore();
  const [action, setAction] = useState("all");

  const actions = [...new Set(audit.map((a) => a.action))].sort();
  const rows = [...audit]
    .filter((a) => action === "all" || a.action === action)
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <TopBar crumbs={<b>{t("nav.audit")}</b>} />
      <div>
        <h1 className="page-title">{t("audit.title")}</h1>
        <p className="page-intro">{t("audit.intro")}</p>
      </div>
      <Card
        bodyClass={null}
        title={t("audit.count", { n: rows.length })}
        actions={
          <select
            className="select"
            style={{ width: 240 }}
            aria-label={t("audit.filter")}
            value={action}
            onChange={(e) => setAction(e.target.value)}
          >
            <option value="all">{t("audit.allActions")}</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {t(`audit.action.${a}`)}
              </option>
            ))}
          </select>
        }
      >
        {rows.length === 0 ? (
          <EmptyState>{t("audit.empty")}</EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("audit.col.time")}</th>
                  <th>{t("audit.col.user")}</th>
                  <th>{t("audit.col.action")}</th>
                  <th>{t("audit.col.details")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="num" style={{ whiteSpace: "nowrap" }}>
                      {fmt.dateTime(a.at)}
                    </td>
                    <td>{a.user}</td>
                    <td>{t(`audit.action.${a.action}`)}</td>
                    <td className="muted">{a.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
