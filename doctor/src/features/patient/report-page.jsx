/**
 * Printable patient report (CDFR-03). "Print or save as PDF" uses the
 * browser's print dialog; the sidebar and buttons are hidden when printing.
 * A FHIR export can be added here later.
 */
import { ArrowLeft, Printer } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";

import { TopBar } from "@/components/layout";
import { Card, Pill } from "@/components/ui";
import { NotFoundPage } from "@/features/not-found-page";
import { useLanguage } from "@/i18n";
import {
  isSeizure,
  PERIOD_OPTIONS,
  patientSummary,
  periodStart,
  today,
  weeklyTrend,
} from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";
import { dayKey } from "@/mocks/demo-clinic";

import { TrendChart } from "./trend-chart";

export function ReportPage() {
  const { childId } = useParams();
  const [params] = useSearchParams();
  const { t, pick, fmt } = useLanguage();
  const { getPatient, logAudit } = useDemoStore();
  const patient = getPatient(childId);
  if (!patient) return <NotFoundPage />;

  const days = PERIOD_OPTIONS.includes(Number(params.get("days")))
    ? Number(params.get("days"))
    : 90;
  const s = patientSummary(patient, days);
  const from = periodStart(days);
  const startKey = dayKey(from);
  const events = patient.events
    .filter((e) => e.startedAt.slice(0, 10) >= startKey)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const auras = patient.auras.filter((a) => a.openedAt.slice(0, 10) >= startKey);

  const print = () => {
    logAudit("export_report", `${patient.name.en} · ${days} days`);
    window.print();
  };

  return (
    <>
      <TopBar
        crumbs={
          <>
            <Link to="/patients">{t("nav.patients")}</Link>
            <span aria-hidden>/</span>
            <Link to={`/patients/${patient.id}`}>{pick(patient.name)}</Link>
            <span aria-hidden>/</span>
            <b>{t("report.crumb")}</b>
          </>
        }
      >
        <Link className="btn" to={`/patients/${patient.id}`}>
          <ArrowLeft size={15} aria-hidden className="flip-rtl" />
          {t("event.back")}
        </Link>
        <button type="button" className="btn primary" onClick={print}>
          <Printer size={15} aria-hidden />
          {t("report.print")}
        </button>
      </TopBar>

      <Card className="report" bodyClass={null} as="article">
        <div
          style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}
        >
          <div>
            <h1>{t("report.title", { name: pick(patient.name) })}</h1>
            <p className="muted">
              {t("report.period", { from: fmt.date(from), to: fmt.date(today()), n: days })}
            </p>
          </div>
          <div style={{ textAlign: "end" }}>
            <b>{t("app.name")}</b>
            <p className="muted">{t("report.generated", { date: fmt.date(today()) })}</p>
          </div>
        </div>

        <h2>{t("report.patient")}</h2>
        <p>
          {t("patient.age", { n: patient.age })} · {t(`sex.${patient.sex}`)} ·{" "}
          {t(`diagnosis.${patient.diagnosis}`)} (
          {t("patient.since", { year: patient.diagnosedYear })})
          <br />
          {t("patient.caregiver")}: {pick(patient.caregiver.name)} (
          {t(`relation.${patient.caregiver.relation}`)})
          <br />
          {t("patient.currentMedication")}:{" "}
          {patient.medications
            .map((m) => `${m.name} ${m.dosage} · ${t("patient.timesDaily", { n: m.doses.length })}`)
            .join(", ")}
        </p>

        <div className="report-grid">
          <div className="kv">
            <small>{t("stat.seizures", { n: days })}</small>
            <b className="num">
              {s.seizures}{" "}
              <span className="muted" style={{ fontSize: 12 }}>
                ({t("report.previous", { n: s.previous })})
              </span>
            </b>
          </div>
          <div className="kv">
            <small>{t("stat.adherence")}</small>
            <b className="num">
              {s.adherence}%{" "}
              <span className="muted" style={{ fontSize: 12 }}>
                ({t("stat.missed", { n: s.missedDoses })})
              </span>
            </b>
          </div>
          <div className="kv">
            <small>{t("stat.sleep")}</small>
            <b className="num">
              {s.avgSleep} {t("stat.sleepUnit")}
            </b>
          </div>
          <div className="kv">
            <small>{t("stat.auras")}</small>
            <b className="num">{s.auras}</b>
          </div>
        </div>

        <h2>{t("chart.trendTitle")}</h2>
        <TrendChart weeks={weeklyTrend(patient, days)} height={200} />

        <h2>{t("report.events")}</h2>
        {events.length === 0 ? (
          <p className="muted">{t("report.noEvents")}</p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("report.col.date")}</th>
                  <th>{t("event.duration")}</th>
                  <th>{t("report.col.type")}</th>
                  <th>{t("report.col.source")}</th>
                  <th>{t("report.col.status")}</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id}>
                    <td className="num">{fmt.dateTime(e.startedAt)}</td>
                    <td className="num">{fmt.duration(e.durationSec)}</td>
                    <td>
                      {e.seizureType ? (
                        t(`seizureType.${e.seizureType}`)
                      ) : (
                        <span className="muted">
                          {e.status === "dismissed" ? "—" : t("report.unclassified")}
                        </span>
                      )}
                    </td>
                    <td>{t(`source.${e.source}`)}</td>
                    <td>
                      {isSeizure(e) ? (
                        <Pill tone="danger">{t("report.counted")}</Pill>
                      ) : e.status === "dismissed" ? (
                        <Pill tone="muted">{t("event.dismissed")}</Pill>
                      ) : (
                        <Pill tone="warning">{t("review.noResponse")}</Pill>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h2>{t("report.auras")}</h2>
        {auras.length === 0 ? (
          <p className="muted">{t("stat.noAuras")}</p>
        ) : (
          <ul>
            {auras.map((a) => (
              <li key={a.id}>
                <span className="num">{fmt.dateTime(a.openedAt)}</span> · “
                {t(`feeling.${a.feeling}`)}”
                {a.breathingCompleted && ` · ${t("timeline.breathingDone")}`}
              </li>
            ))}
          </ul>
        )}

        <p className="muted" style={{ marginTop: 24, fontSize: 12 }}>
          {t("report.disclaimer")}
        </p>
      </Card>
    </>
  );
}
