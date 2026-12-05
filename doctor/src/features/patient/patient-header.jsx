/**
 * Who the patient is. First line: age, diagnosis, medication and monitoring.
 * Second, smaller line: caregiver and last night's monitoring.
 */
import { Avatar, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";

export function PatientHeader({ patient }) {
  const { t, pick, fmt } = useLanguage();
  const m = patient.monitoring;
  return (
    <section className="card patient-head">
      <Avatar initials={patient.initials} size="large" />
      <div className="patient-id">
        <h1 className="patient-name">{pick(patient.name)}</h1>
        <ul className="patient-facts">
          <li>
            {t("patient.age", { n: patient.age })} · {t(`sex.${patient.sex}`)}
          </li>
          <li>
            {t(`diagnosis.${patient.diagnosis}`)} (
            {t("patient.since", { year: patient.diagnosedYear })})
          </li>
          {patient.medications.map((med) => (
            <li key={med.id}>
              <bdi>{`${med.name} ${med.dosage}`}</bdi> ·{" "}
              {t("patient.timesDaily", { n: med.doses.length })}
            </li>
          ))}
          <li>
            {m.active ? (
              <Pill tone="success" dot>
                {t("monitoring.active")}
              </Pill>
            ) : (
              <Pill tone="muted" dot>
                {t("monitoring.paused")}
              </Pill>
            )}
          </li>
        </ul>
        <ul className="patient-sub">
          <li>
            {t("patient.caregiverLine", {
              name: pick(patient.caregiver.name),
              relation: t(`relation.${patient.caregiver.relation}`),
            })}
          </li>
          <li>
            {m.active
              ? t("patient.lastNightLine", {
                  hours: m.lastNightHours,
                  signal: t(`signal.${m.signal}`),
                })
              : t("patient.pausedSince", { date: fmt.date(m.pausedSince) })}
          </li>
        </ul>
      </div>
    </section>
  );
}
