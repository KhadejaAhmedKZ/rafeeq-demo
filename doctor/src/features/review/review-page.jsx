/**
 * Review queue: every event, across all of this neurologist's patients, that
 * still needs a seizure type or that the caregiver never answered.
 */
import { useNavigate } from "react-router";

import { TopBar } from "@/components/layout";
import { Avatar, Card, EmptyState, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { reviewQueue, today } from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";

export function ReviewPage() {
  const { t, pick, fmt } = useLanguage();
  const { patients } = useDemoStore();
  const navigate = useNavigate();
  const queue = reviewQueue(patients);

  return (
    <>
      <TopBar crumbs={<b>{t("nav.review")}</b>} />
      <div>
        <h1 className="page-title">{t("reviewPage.title")}</h1>
        <p className="page-intro">{t("reviewPage.intro")}</p>
      </div>
      <Card bodyClass={null}>
        {queue.length === 0 ? (
          <EmptyState>{t("review.emptyAll")}</EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("patients.col.patient")}</th>
                  <th>{t("report.col.date")}</th>
                  <th>{t("event.duration")}</th>
                  <th>{t("report.col.source")}</th>
                  <th>{t("reviewPage.why")}</th>
                </tr>
              </thead>
              <tbody>
                {queue.map(({ patient, event }) => {
                  const href = `/patients/${patient.id}/events/${event.id}`;
                  return (
                    <tr
                      key={event.id}
                      className="clickable"
                      tabIndex={0}
                      onClick={() => navigate(href)}
                      onKeyDown={(e) => e.key === "Enter" && navigate(href)}
                    >
                      <td>
                        <div className="cell-person">
                          <Avatar initials={patient.initials} />
                          <div>
                            <b>{pick(patient.name)}</b>
                            <small>{t(`diagnosis.${patient.diagnosis}`)}</small>
                          </div>
                        </div>
                      </td>
                      <td className="num">
                        {fmt.dateTime(event.startedAt)}{" "}
                        <span className="muted">({fmt.daysAgo(event.startedAt, today())})</span>
                      </td>
                      <td className="num">{fmt.duration(event.durationSec)}</td>
                      <td>{t(`source.${event.source}`)}</td>
                      <td>
                        <Pill tone="warning">
                          {event.status === "suspected"
                            ? t("review.noResponse")
                            : t("review.needsType")}
                        </Pill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
