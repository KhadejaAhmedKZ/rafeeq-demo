/**
 * Add a patient with the share code the caregiver created in their app.
 * The doctor never searches for children: access starts with the family.
 */
import { useState } from "react";
import { useNavigate } from "react-router";

import { Card } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { useDemoStore } from "@/lib/demo-store";

export function AddPatientForm({ onDone }) {
  const { t } = useLanguage();
  const { addPatientByCode } = useDemoStore();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);

  const submit = (e) => {
    e.preventDefault();
    const result = addPatientByCode(code);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onDone();
    navigate(`/patients/${result.patientId}`);
  };

  return (
    <Card title={t("add.title")}>
      <form
        onSubmit={submit}
        style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 520 }}
      >
        <p className="muted">{t("add.body")}</p>
        <div className="field">
          <label htmlFor="share-code">{t("add.code")}</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              id="share-code"
              className="input num"
              dir="ltr"
              placeholder="RFQ-0000"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError(null);
              }}
              autoFocus
            />
            <button type="submit" className="btn primary" disabled={!code.trim()}>
              {t("add.submit")}
            </button>
            <button type="button" className="btn" onClick={onDone}>
              {t("common.cancel")}
            </button>
          </div>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {t(error)}
          </p>
        )}
        <p className="muted" style={{ fontSize: 12.5 }}>
          {t("add.demoHint")}
        </p>
      </form>
    </Card>
  );
}
