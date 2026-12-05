/**
 * One patient: who they are, then three tabs. Overview has the numbers that
 * matter, the weekly trend and what needs the doctor's attention; Timeline
 * has every recorded event; Messages has the latest messages.
 */
import { ChevronRight, Download, Zap } from "lucide-react";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";

import { TopBar } from "@/components/layout";
import { Card, EmptyState, Pill, Segmented, Stat, Tabs } from "@/components/ui";
import { NotFoundPage } from "@/features/not-found-page";
import { useLanguage } from "@/i18n";
import {
  needsReview,
  PERIOD_OPTIONS,
  patientSummary,
  unreadCount,
  weeklyTrend,
} from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";

import { PatientHeader } from "./patient-header";
import { Timeline } from "./timeline";
import { TrendChart, TrendLegend } from "./trend-chart";

const TABS = ["overview", "timeline", "messages"];
const LATEST_MESSAGES = 5;

function Overview({ patient, days }) {
  const { t, fmt } = useLanguage();
  const s = patientSummary(patient, days);
  const toReview = patient.events.filter(needsReview);
  const change = s.seizures - s.previous;

  return (
    <>
      <div className="stat-grid">
        <Stat
          label={t("stat.seizures", { n: days })}
          value={s.seizures}
          hint={
            change > 0
              ? t("stat.vsPreviousUp", { n: change })
              : change < 0
                ? t("stat.vsPreviousDown", { n: -change })
                : t("stat.same")
          }
          hintTone={change > 0 ? "up" : change < 0 ? "good" : "plain"}
        />
        <Stat
          label={t("stat.adherence")}
          value={s.adherence}
          unit="%"
          hint={s.missedDoses ? t("stat.missed", { n: s.missedDoses }) : t("stat.noMissed")}
          hintTone={s.missedDoses >= 5 ? "up" : s.missedDoses ? "warn" : "good"}
        />
        <Stat
          label={t("stat.sleep")}
          value={s.avgSleep ?? "–"}
          unit={s.avgSleep != null ? t("stat.hours") : null}
          hint={s.shortNights ? t("stat.shortNights", { n: s.shortNights }) : t("stat.sleepOk")}
          hintTone={s.shortNights >= 5 ? "warn" : "good"}
        />
        <Stat
          label={t("stat.toReview")}
          value={s.toReview}
          hint={s.toReview ? t("stat.toReviewHint") : t("stat.allReviewed")}
          hintTone={s.toReview ? "warn" : "good"}
        />
      </div>

      <Card title={t("chart.trendTitle")} actions={<TrendLegend />} bodyClass={null}>
        <TrendChart weeks={weeklyTrend(patient, days)} height={280} axisTitles={false} />
      </Card>

      <div className="split">
        <Card
          title={t("review.title")}
          actions={
            toReview.length > 0 && (
              <Pill tone="warning" dot>
                {toReview.length}
              </Pill>
            )
          }
        >
          {toReview.length === 0 && <EmptyState>{t("review.empty")}</EmptyState>}
          {toReview.map((e) => (
            <Link key={e.id} to={`/patients/${patient.id}/events/${e.id}`} className="list-item">
              <span className="tl-icon icon-seizure">
                <Zap size={15} aria-hidden />
              </span>
              <span className="grow">
                <b>{fmt.dateTime(e.startedAt)}</b>
                <small className="num">{fmt.duration(e.durationSec)}</small>
              </span>
              <Pill tone="warning">
                {e.status === "suspected" ? t("review.noResponse") : t("review.needsType")}
              </Pill>
              <ChevronRight size={16} aria-hidden className="flip-rtl" />
            </Link>
          ))}
        </Card>

        <Card title={t("patient.medications")}>
          {patient.medications.map((m) => (
            <div key={m.id} className="list-item">
              <span className="grow">
                <b>
                  <bdi>{`${m.name} ${m.dosage}`}</bdi>
                </b>
                <small className="num">
                  {t("patient.doseTimes", { times: m.doses.join(" · ") })}
                </small>
              </span>
              <Pill tone={s.adherence >= 95 ? "success" : "warning"}>{s.adherence}%</Pill>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

function Messages({ patient }) {
  const { t, pick, fmt } = useLanguage();
  const latest = patient.messages.slice(-LATEST_MESSAGES).reverse();
  return (
    <Card
      title={t("messages.latest")}
      actions={
        <Link to={`/messages/${patient.id}`} className="btn small">
          {t("messages.openFull")}
          <ChevronRight size={14} aria-hidden className="flip-rtl" />
        </Link>
      }
    >
      {latest.length === 0 && <EmptyState>{t("messages.none")}</EmptyState>}
      {latest.map((m) => (
        <div key={m.id} className="list-item message-item">
          <span className="grow">
            <span className="message-meta">
              <b>{m.from === "doctor" ? t("messages.you") : pick(patient.caregiver.name)}</b>
              {m.forwarded && <Pill tone="neutral">{t("messages.forwarded")}</Pill>}
              <small>{fmt.dateTime(m.sentAt)}</small>
            </span>
            <span className="message-body" dir="auto">
              {m.body}
            </span>
          </span>
        </div>
      ))}
    </Card>
  );
}

export function PatientPage() {
  const { childId } = useParams();
  const { t, pick } = useLanguage();
  const { getPatient } = useDemoStore();
  const [days, setDays] = useState(90);
  const [params, setParams] = useSearchParams();
  const patient = getPatient(childId);
  if (!patient) return <NotFoundPage />;

  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "overview";
  const setTab = (next) =>
    setParams(next === "overview" ? {} : { tab: next }, { replace: true });
  const toReview = patient.events.filter(needsReview).length;
  const unread = unreadCount(patient);

  return (
    <>
      <TopBar
        crumbs={
          <>
            <Link to="/patients">{t("nav.patients")}</Link>
            <span aria-hidden>/</span>
            <b>{pick(patient.name)}</b>
          </>
        }
      >
        <Segmented
          label={t("period.label")}
          value={days}
          onChange={setDays}
          options={PERIOD_OPTIONS.map((d) => ({ value: d, label: t("period.days", { n: d }) }))}
        />
        <Link className="btn primary" to={`/patients/${patient.id}/report?days=${days}`}>
          <Download size={15} aria-hidden />
          {t("patient.export")}
        </Link>
      </TopBar>

      <PatientHeader patient={patient} />

      <Tabs
        id="patient"
        label={t("patient.tabs")}
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "overview", label: t("patient.tab.overview"), badge: toReview },
          { value: "timeline", label: t("patient.tab.timeline") },
          { value: "messages", label: t("patient.tab.messages"), badge: unread },
        ]}
      />

      <div
        className="tab-panel"
        role="tabpanel"
        id={`patient-panel-${tab}`}
        aria-labelledby={`patient-tab-${tab}`}
      >
        {tab === "overview" && <Overview patient={patient} days={days} />}
        {tab === "timeline" && <Timeline patient={patient} days={days} />}
        {tab === "messages" && <Messages patient={patient} />}
      </div>
    </>
  );
}
