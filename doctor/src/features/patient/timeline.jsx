/**
 * The patient's continuous timeline (CDFR-01) with filters by event type
 * (CDFR-05). Shows 10 days at a time.
 */
import { BookOpen, Moon, Pill as PillIcon, Smartphone, Sparkles, UserRound, Zap } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Card, EmptyState, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { needsReview, TIMELINE_FILTERS, timeline } from "@/lib/clinic";

const PAGE_DAYS = 10;

/** Who recorded a seizure, as a small icon with a tooltip. */
function SourceIcon({ source }) {
  const { t } = useLanguage();
  const Icon = source === "detected" ? Smartphone : UserRound;
  const label = t(`source.${source}`);
  return (
    <span className="tl-source" title={label} role="img" aria-label={label}>
      <Icon size={13} aria-hidden />
    </span>
  );
}

function EventRow({ patient, event }) {
  const { t, fmt } = useLanguage();
  const review = needsReview(event);
  const title =
    event.status === "dismissed"
      ? t("event.title.dismissed")
      : event.status === "suspected"
        ? t("event.title.suspected")
        : t("event.title.seizure");
  const status = review ? (
    <Pill tone="warning">
      {event.status === "suspected" ? t("review.noResponse") : t("review.needsType")}
    </Pill>
  ) : event.status === "dismissed" ? (
    <Pill tone="muted">{t("event.dismissed")}</Pill>
  ) : (
    <Pill tone="neutral">{t(`seizureType.${event.seizureType}`)}</Pill>
  );
  return (
    <Link
      to={`/patients/${patient.id}/events/${event.id}`}
      className={`tl-row ${review ? "highlight" : ""}`}
    >
      <span className="tl-time num">{fmt.time(event.startedAt)}</span>
      <span className="tl-icon icon-seizure">
        <Zap size={15} aria-hidden />
      </span>
      <span className="tl-text">
        <b>
          {title} · <span className="num">{fmt.duration(event.durationSec)}</span>
        </b>
        <SourceIcon source={event.source} />
      </span>
      {status}
    </Link>
  );
}

function Row({ time, iconClass, icon: Icon, title, detail, pill }) {
  return (
    <div className="tl-row">
      <span className="tl-time num">{time}</span>
      <span className={`tl-icon ${iconClass}`}>
        <Icon size={15} aria-hidden />
      </span>
      <span className="tl-text">
        <b>{title}</b>
        {detail && <small>{detail}</small>}
      </span>
      {pill}
    </div>
  );
}

function Item({ patient, item }) {
  const { t, fmt } = useLanguage();
  switch (item.kind) {
    case "seizures":
      return <EventRow patient={patient} event={item.event} />;
    case "aura":
      return (
        <Row
          time={fmt.time(item.at)}
          iconClass="icon-aura"
          icon={Sparkles}
          title={t("timeline.aura")}
          detail={`“${t(`feeling.${item.aura.feeling}`)}”${item.aura.breathingCompleted ? ` · ${t("timeline.breathingDone")}` : ""}`}
        />
      );
    case "medication": {
      const missed = item.missed.length > 0;
      return (
        <Row
          time={missed ? fmt.time(item.at) : ""}
          iconClass={missed ? "icon-med-missed" : "icon-med"}
          icon={PillIcon}
          title={<bdi>{`${item.medication.name} ${item.medication.dosage}`}</bdi>}
          detail={
            missed
              ? t("timeline.missedDose", { time: item.missed.map((l) => l.dose).join(", ") })
              : t("timeline.dosesTaken", { taken: item.logs.length, total: item.logs.length })
          }
          pill={missed ? <Pill tone="danger">{t("timeline.missed")}</Pill> : null}
        />
      );
    }
    case "sleep":
      return (
        <Row
          time=""
          iconClass="icon-sleep"
          icon={Moon}
          title={t("timeline.sleep", { hours: item.log.hours })}
          detail={t(`sleepQuality.${item.log.quality}`)}
          pill={item.log.hours < 7 ? <Pill tone="warning">{t("timeline.shortNight")}</Pill> : null}
        />
      );
    case "diary":
      return (
        <Row
          time={fmt.time(item.at)}
          iconClass="icon-diary"
          icon={BookOpen}
          title={t(`diary.${item.entry.entryType}`)}
          detail={<bdi>{item.entry.notes}</bdi>}
        />
      );
    default:
      return null;
  }
}

export function Timeline({ patient, days }) {
  const { t, fmt } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [shownDays, setShownDays] = useState(PAGE_DAYS);
  const groups = timeline(patient, days, filter);

  return (
    <Card
      className="timeline"
      actions={
        <div className="chips" role="group" aria-label={t("timeline.filter")}>
          {TIMELINE_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className="chip"
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                setShownDays(PAGE_DAYS);
              }}
            >
              {t(`filter.${f}`)}
            </button>
          ))}
        </div>
      }
    >
      {groups.length === 0 && <EmptyState>{t("timeline.empty")}</EmptyState>}
      {groups.slice(0, shownDays).map((group) => (
        <div key={group.day}>
          <div className="day-label">{fmt.dayHeader(group.day)}</div>
          {group.items.map((item, i) => (
            <Item key={`${item.kind}-${item.at}-${i}`} patient={patient} item={item} />
          ))}
        </div>
      ))}
      {groups.length > shownDays && (
        <div style={{ textAlign: "center", paddingTop: 12 }}>
          <button type="button" className="btn" onClick={() => setShownDays((n) => n + PAGE_DAYS)}>
            {t("timeline.more", { n: groups.length - shownDays })}
          </button>
        </div>
      )}
    </Card>
  );
}
