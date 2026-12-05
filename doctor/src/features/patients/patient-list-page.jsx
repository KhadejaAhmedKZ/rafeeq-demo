/**
 * "My patients": only the children whose caregivers have shared them with
 * this neurologist (CDFR-04). New patients are added with a share code.
 */
import { Search, UserPlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { TopBar } from "@/components/layout";
import { Avatar, Card, EmptyState, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { patientSummary, today } from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";

import { AddPatientForm } from "./add-patient-form";

export function PatientListPage() {
  const { t, pick, fmt } = useLanguage();
  const { patients } = useDemoStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [onlyReview, setOnlyReview] = useState(false);
  const [adding, setAdding] = useState(false);

  const rows = patients
    .map((p) => ({ patient: p, summary: patientSummary(p, 90) }))
    .filter(({ patient }) => {
      const q = query.trim().toLowerCase();
      return !q || patient.name.en.toLowerCase().includes(q) || patient.name.ar.includes(q);
    })
    .filter(({ summary }) => !onlyReview || summary.toReview > 0)
    .sort(
      (a, b) =>
        b.summary.toReview - a.summary.toReview ||
        a.patient.name.en.localeCompare(b.patient.name.en),
    );

  return (
    <>
      <TopBar crumbs={<b>{t("nav.patients")}</b>}>
        <button type="button" className="btn primary" onClick={() => setAdding((v) => !v)}>
          <UserPlus size={15} aria-hidden />
          {t("patients.add")}
        </button>
      </TopBar>

      <div>
        <h1 className="page-title">{t("patients.title")}</h1>
        <p className="page-intro">{t("patients.intro")}</p>
      </div>

      {adding && <AddPatientForm onDone={() => setAdding(false)} />}

      <Card
        bodyClass={null}
        title={t("patients.count", { n: patients.length })}
        actions={
          <>
            <label
              className="chip"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <input
                type="checkbox"
                checked={onlyReview}
                onChange={(e) => setOnlyReview(e.target.checked)}
              />
              {t("patients.onlyReview")}
            </label>
            <div style={{ position: "relative", width: 240 }}>
              <Search
                size={15}
                aria-hidden
                style={{
                  position: "absolute",
                  insetInlineStart: 11,
                  top: 11,
                  color: "var(--muted)",
                }}
              />
              <input
                className="input"
                style={{ paddingInlineStart: 32 }}
                placeholder={t("patients.search")}
                aria-label={t("patients.search")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </>
        }
      >
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>{t("patients.col.patient")}</th>
                <th>{t("patients.col.lastSeizure")}</th>
                <th>{t("patients.col.seizures")}</th>
                <th>{t("patients.col.adherence")}</th>
                <th>{t("patients.col.monitoring")}</th>
                <th>{t("patients.col.review")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ patient: p, summary: s }) => (
                <tr
                  key={p.id}
                  className="clickable"
                  onClick={() => navigate(`/patients/${p.id}`)}
                  onKeyDown={(e) => e.key === "Enter" && navigate(`/patients/${p.id}`)}
                  tabIndex={0}
                >
                  <td>
                    <div className="cell-person">
                      <Avatar initials={p.initials} />
                      <div>
                        <b>{pick(p.name)}</b>
                        <small>
                          {t("patient.age", { n: p.age })} · {t(`diagnosis.${p.diagnosis}`)}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    {s.lastSeizure ? (
                      <>
                        {fmt.shortDate(s.lastSeizure.startedAt)}{" "}
                        <span className="muted">
                          ({fmt.daysAgo(s.lastSeizure.startedAt, today())})
                        </span>
                      </>
                    ) : (
                      <span className="muted">{t("patients.none90")}</span>
                    )}
                  </td>
                  <td className="num">
                    {s.seizures}{" "}
                    {s.seizures > s.previous && (
                      <span className="hint up" style={{ fontSize: 12 }}>
                        ▲
                      </span>
                    )}
                  </td>
                  <td className="num">
                    <Pill
                      tone={
                        s.adherence >= 95 ? "success" : s.adherence >= 85 ? "warning" : "danger"
                      }
                    >
                      {s.adherence}%
                    </Pill>
                  </td>
                  <td>
                    {p.monitoring.active ? (
                      <Pill tone="success" dot>
                        {t("monitoring.active")}
                      </Pill>
                    ) : (
                      <Pill tone="muted" dot>
                        {t("monitoring.paused")}
                      </Pill>
                    )}
                  </td>
                  <td>
                    {s.toReview > 0 ? (
                      <Pill tone="warning">{t("patients.toReview", { n: s.toReview })}</Pill>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState>{t("patients.empty")}</EmptyState>}
        </div>
      </Card>
    </>
  );
}
