/**
 * One seizure event: when, how long, what the sensors and the caregiver saw,
 * and the neurologist's classification (ILAE 2017 types).
 */
import { ArrowLeft, CircleCheck } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { TopBar } from "@/components/layout";
import { Card, EmptyState, Pill } from "@/components/ui";
import { NotFoundPage } from "@/features/not-found-page";
import { useLanguage } from "@/i18n";
import { findEvent, needsReview } from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";
import { SEIZURE_TYPES } from "@/lib/labels";
import { eventVitals } from "@/mocks/demo-clinic";

import { VitalsChart } from "./vitals-chart";

function ClassifyForm({ patient, event }) {
  const { t } = useLanguage();
  const { classifyEvent } = useDemoStore();
  const [type, setType] = useState(
    event.seizureType ?? (event.status === "dismissed" ? "not_epileptic" : ""),
  );
  const [saved, setSaved] = useState(false);

  const save = (e) => {
    e.preventDefault();
    if (!type) return;
    classifyEvent(patient.id, event.id, type, t(`seizureType.${type}`));
    setSaved(true);
  };

  return (
    <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="field">
        <label htmlFor="seizure-type">{t("classify.label")}</label>
        <div style={{ display: "flex", gap: 8 }}>
          <select
            id="seizure-type"
            className="select"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setSaved(false);
            }}
          >
            <option value="" disabled>
              {t("classify.choose")}
            </option>
            {SEIZURE_TYPES.map((k) => (
              <option key={k} value={k}>
                {t(`seizureType.${k}`)}
              </option>
            ))}
          </select>
          <button type="submit" className="btn primary" disabled={!type}>
            {t("common.save")}
          </button>
        </div>
      </div>
      {saved ? (
        <p className="form-success" role="status">
          <CircleCheck size={14} aria-hidden style={{ verticalAlign: -2 }} /> {t("classify.saved")}
        </p>
      ) : (
        <p className="muted" style={{ fontSize: 12.5 }}>
          {t("classify.hint")}
        </p>
      )}
    </form>
  );
}

export function EventPage() {
  const { childId, eventId } = useParams();
  const { t, pick, fmt } = useLanguage();
  const { getPatient } = useDemoStore();
  const patient = getPatient(childId);
  const event = findEvent(patient, eventId);
  if (!patient || !event) return <NotFoundPage />;

  const vitals = eventVitals(event, patient.age);
  const review = needsReview(event);

  return (
    <>
      <TopBar
        crumbs={
          <>
            <Link to="/patients">{t("nav.patients")}</Link>
            <span aria-hidden>/</span>
            <Link to={`/patients/${patient.id}`}>{pick(patient.name)}</Link>
            <span aria-hidden>/</span>
            <b>{fmt.dateTime(event.startedAt)}</b>
          </>
        }
      >
        <Link className="btn" to={`/patients/${patient.id}`}>
          <ArrowLeft size={15} aria-hidden className="flip-rtl" />
          {t("event.back")}
        </Link>
      </TopBar>

      <div className="topbar">
        <h1 className="page-title">
          {event.status === "dismissed"
            ? t("event.title.dismissed")
            : event.status === "suspected"
              ? t("event.title.suspected")
              : t("event.title.seizure")}{" "}
          · <span className="num">{fmt.dateTime(event.startedAt)}</span>
        </h1>
        <Pill tone={event.source === "detected" ? "danger" : "neutral"}>
          {t(`source.${event.source}`)}
        </Pill>
        {event.status === "confirmed" && <Pill tone="success">{t("event.confirmed")}</Pill>}
        {event.status === "dismissed" && <Pill tone="muted">{t("event.dismissed")}</Pill>}
        {event.status === "suspected" && <Pill tone="warning">{t("review.noResponse")}</Pill>}
        {review && event.status !== "suspected" && (
          <Pill tone="warning" dot>
            {t("review.needsType")}
          </Pill>
        )}
      </div>

      <div className="two-col">
        <div className="stack">
          <Card title={t("event.details")}>
            <div className="kv-grid">
              <div className="kv">
                <small>{t("event.duration")}</small>
                <b className="num">{fmt.duration(event.durationSec)}</b>
              </div>
              <div className="kv">
                <small>{t("event.confidence")}</small>
                <b className="num">{event.confidence ?? "—"}</b>
              </div>
              <div className="kv">
                <small>{t("event.signal")}</small>
                <b>{event.signalQuality ? t(`signal.${event.signalQuality}`) : "—"}</b>
              </div>
              <div className="kv">
                <small>{t("event.model")}</small>
                <b style={{ fontSize: 13 }}>
                  {event.source === "detected" ? "sonar-detector v0.3" : "—"}
                </b>
              </div>
            </div>
          </Card>

          <Card
            title={t("vitals.title")}
            actions={
              vitals && (
                <div className="legend" aria-hidden>
                  <span>
                    <i style={{ background: "var(--primary)" }} />
                    {t("vitals.movement")}
                  </span>
                  <span>
                    <i style={{ background: "var(--mint-line)" }} />
                    {t("vitals.breathing")}
                  </span>
                  <span>
                    <i style={{ background: "#C38A22" }} />
                    {t("vitals.heartRate")}
                  </span>
                </div>
              )
            }
          >
            {vitals ? (
              <>
                <VitalsChart points={vitals} durationSec={event.durationSec} />
                <p className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>
                  {t("vitals.note")}
                </p>
              </>
            ) : (
              <EmptyState>{t("vitals.none")}</EmptyState>
            )}
          </Card>
        </div>

        <div className="stack">
          <Card title={t("event.caregiverNote")}>
            {event.note ? (
              <div className="note">
                <small>{pick(patient.caregiver.name)}</small>
                <bdi>“{event.note}”</bdi>
              </div>
            ) : (
              <EmptyState>{t("event.noNote")}</EmptyState>
            )}
          </Card>
          <Card title={t("classify.title")}>
            {/* key resets the form when moving between events */}
            <ClassifyForm key={event.id} patient={patient} event={event} />
          </Card>
        </div>
      </div>
    </>
  );
}
