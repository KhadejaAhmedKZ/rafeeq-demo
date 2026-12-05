/**
 * Admin: verify neurologist accounts before they can see any patient.
 * A verified neurologist still needs a caregiver's share code for each child.
 */
import { useState } from "react";

import { TopBar } from "@/components/layout";
import { Avatar, Card, EmptyState, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { useDemoStore } from "@/lib/demo-store";

const TONE = { pending: "warning", verified: "success", rejected: "danger" };
const TABS = ["pending", "verified", "rejected"];

function initialsOf(name) {
  return name
    .replace("Dr. ", "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}

export function VerificationPage() {
  const { t, pick, fmt } = useLanguage();
  const { applications, decideApplication } = useDemoStore();
  const [tab, setTab] = useState("pending");
  const [confirming, setConfirming] = useState(null); // { id, status }

  const rows = applications.filter((a) => a.status === tab);

  return (
    <>
      <TopBar crumbs={<b>{t("nav.verification")}</b>} />
      <div>
        <h1 className="page-title">{t("verify.title")}</h1>
        <p className="page-intro">{t("verify.intro")}</p>
      </div>
      <Card
        bodyClass={null}
        actions={
          <div className="chips" role="group" aria-label={t("verify.filter")}>
            {TABS.map((s) => (
              <button
                key={s}
                type="button"
                className="chip"
                aria-pressed={tab === s}
                onClick={() => setTab(s)}
              >
                {t(`verify.status.${s}`)} ({applications.filter((a) => a.status === s).length})
              </button>
            ))}
          </div>
        }
        title={t("verify.applications")}
      >
        {rows.length === 0 ? (
          <EmptyState>{t("verify.empty")}</EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("verify.col.doctor")}</th>
                  <th>{t("verify.col.license")}</th>
                  <th>{t("verify.col.submitted")}</th>
                  <th>{t("verify.col.status")}</th>
                  <th>
                    <span className="visually-hidden">{t("verify.col.actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="cell-person">
                        <Avatar initials={initialsOf(a.name.en)} />
                        <div>
                          <b>{pick(a.name)}</b>
                          <small>{pick(a.workplace)}</small>
                        </div>
                      </div>
                    </td>
                    <td className="num" dir="ltr" style={{ textAlign: "start" }}>
                      {a.license}
                    </td>
                    <td className="num">{fmt.dateTime(a.submittedAt)}</td>
                    <td>
                      <Pill tone={TONE[a.status]} dot>
                        {t(`verify.status.${a.status}`)}
                      </Pill>
                    </td>
                    <td style={{ textAlign: "end" }}>
                      {a.status === "pending" &&
                        (confirming?.id === a.id ? (
                          <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                            <span className="muted" style={{ fontSize: 12.5 }}>
                              {t(
                                confirming.status === "verified"
                                  ? "verify.confirmApprove"
                                  : "verify.confirmReject",
                              )}
                            </span>
                            <button
                              type="button"
                              className={`btn small ${confirming.status === "verified" ? "primary" : "danger"}`}
                              onClick={() => {
                                decideApplication(a.id, confirming.status);
                                setConfirming(null);
                              }}
                            >
                              {t("common.yes")}
                            </button>
                            <button
                              type="button"
                              className="btn small"
                              onClick={() => setConfirming(null)}
                            >
                              {t("common.cancel")}
                            </button>
                          </span>
                        ) : (
                          <span style={{ display: "inline-flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn small primary"
                              onClick={() => setConfirming({ id: a.id, status: "verified" })}
                            >
                              {t("verify.approve")}
                            </button>
                            <button
                              type="button"
                              className="btn small danger"
                              onClick={() => setConfirming({ id: a.id, status: "rejected" })}
                            >
                              {t("verify.reject")}
                            </button>
                          </span>
                        ))}
                      {a.decidedAt && (
                        <small className="muted num">
                          {t("verify.decided", { date: fmt.date(a.decidedAt) })}
                        </small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="muted" style={{ fontSize: 12.5 }}>
        {t("verify.checkNote")}
      </p>
    </>
  );
}
