import { Link } from "react-router";

import { Card } from "@/components/ui";
import { useLanguage } from "@/i18n";

/** Also shown for patients this doctor cannot see, so the page never reveals that a child exists. */
export function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <Card title={t("notFound.title")}>
      <p className="muted" style={{ marginBottom: 12 }}>
        {t("notFound.body")}
      </p>
      <Link to="/" className="btn">
        {t("notFound.home")}
      </Link>
    </Card>
  );
}
