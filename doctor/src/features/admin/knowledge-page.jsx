/**
 * Admin: the vetted documents the caregiver assistant (RAG) is allowed to
 * answer from. Only documents reviewed by a clinician are indexed.
 */
import { Upload } from "lucide-react";
import { useState } from "react";

import { TopBar } from "@/components/layout";
import { Card, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { useDemoStore } from "@/lib/demo-store";

export function KnowledgePage() {
  const { t, pick, fmt } = useLanguage();
  const { documents } = useDemoStore();
  const [notice, setNotice] = useState(false);

  return (
    <>
      <TopBar crumbs={<b>{t("nav.knowledge")}</b>}>
        <button type="button" className="btn primary" onClick={() => setNotice(true)}>
          <Upload size={15} aria-hidden />
          {t("knowledge.add")}
        </button>
      </TopBar>
      <div>
        <h1 className="page-title">{t("knowledge.title")}</h1>
        <p className="page-intro">{t("knowledge.intro")}</p>
      </div>
      {notice && (
        <p className="card" role="status" style={{ padding: "12px 16px" }}>
          {t("knowledge.soon")}
        </p>
      )}
      <Card bodyClass={null} title={t("knowledge.count", { n: documents.length })}>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>{t("knowledge.col.title")}</th>
                <th>{t("knowledge.col.language")}</th>
                <th>{t("knowledge.col.chunks")}</th>
                <th>{t("knowledge.col.reviewedBy")}</th>
                <th>{t("knowledge.col.updated")}</th>
                <th>{t("knowledge.col.status")}</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id}>
                  <td>
                    <b>{pick(d.title)}</b>
                  </td>
                  <td>{d.language === "ar" ? "العربية" : "English"}</td>
                  <td className="num">{d.chunks}</td>
                  <td>{d.reviewedBy ?? <span className="muted">—</span>}</td>
                  <td className="num">{fmt.date(d.updatedAt)}</td>
                  <td>
                    <Pill tone={d.status === "indexed" ? "success" : "warning"} dot>
                      {t(`knowledge.status.${d.status}`)}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
