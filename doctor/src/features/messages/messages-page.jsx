/**
 * Messages between the neurologist and each child's caregivers (one
 * conversation per child, as in the Conversation model). Questions the
 * caregiver assistant could not answer arrive here marked "From assistant".
 * Messaging is not for emergencies; the page says so.
 */
import { Send, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { TopBar } from "@/components/layout";
import { Avatar, Card, EmptyState, Pill } from "@/components/ui";
import { useLanguage } from "@/i18n";
import { unreadCount } from "@/lib/clinic";
import { useDemoStore } from "@/lib/demo-store";

function Thread({ patient }) {
  const { t, pick, fmt } = useLanguage();
  const { sendMessage } = useDemoStore();
  const [draft, setDraft] = useState("");

  const send = (e) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    sendMessage(patient.id, body);
    setDraft("");
  };

  return (
    <div className="thread">
      <div
        className="card-head"
        style={{ borderBottom: "1px solid var(--line)", paddingBottom: 12 }}
      >
        <Avatar initials={patient.initials} />
        <div>
          <h2>{pick(patient.name)}</h2>
          <small className="muted">
            {pick(patient.caregiver.name)} ({t(`relation.${patient.caregiver.relation}`)})
          </small>
        </div>
        <div className="spacer" />
        <Link to={`/patients/${patient.id}`} className="btn small">
          {t("messages.viewPatient")}
        </Link>
      </div>
      <div className="thread-body">
        {patient.messages.length === 0 && <EmptyState>{t("messages.none")}</EmptyState>}
        {patient.messages.map((m) => (
          <div key={m.id} className={`bubble ${m.from === "doctor" ? "mine" : ""}`}>
            {m.forwarded && (
              <div style={{ marginBottom: 4 }}>
                <Pill tone="neutral">{t("messages.forwarded")}</Pill>
              </div>
            )}
            <div dir="auto">{m.body}</div>
            <small>
              {m.from === "doctor" ? t("messages.you") : pick(patient.caregiver.name)} ·{" "}
              <span className="num">{fmt.dateTime(m.sentAt)}</span>
              {m.forwarded && ` · ${t("messages.forwardedWhy")}`}
            </small>
          </div>
        ))}
      </div>
      <form className="composer" onSubmit={send}>
        <div style={{ flex: 1 }}>
          <label htmlFor="reply" className="visually-hidden">
            {t("messages.reply")}
          </label>
          <textarea
            id="reply"
            className="textarea"
            rows={2}
            placeholder={t("messages.placeholder")}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <small
            className="muted"
            style={{ display: "flex", gap: 5, alignItems: "center", marginTop: 4 }}
          >
            <TriangleAlert size={13} aria-hidden />
            {t("messages.notEmergency")}
          </small>
        </div>
        <button type="submit" className="btn primary" disabled={!draft.trim()}>
          <Send size={15} aria-hidden className="flip-rtl" />
          {t("messages.send")}
        </button>
      </form>
    </div>
  );
}

export function MessagesPage() {
  const { childId } = useParams();
  const { t, pick, fmt } = useLanguage();
  const { patients, markRead } = useDemoStore();

  const conversations = patients
    .map((p) => ({ patient: p, last: p.messages.at(-1), unread: unreadCount(p) }))
    .sort((a, b) => (b.last?.sentAt ?? "").localeCompare(a.last?.sentAt ?? ""));
  const active = patients.find((p) => p.id === childId);

  return (
    <>
      <TopBar crumbs={<b>{t("nav.messages")}</b>} />
      <div>
        <h1 className="page-title">{t("messages.title")}</h1>
        <p className="page-intro">{t("messages.intro")}</p>
      </div>
      <Card bodyClass={null}>
        <div className="messages">
          <nav className="conv-list" aria-label={t("messages.conversations")}>
            {conversations.map(({ patient, last, unread }) => (
              <Link
                key={patient.id}
                to={`/messages/${patient.id}`}
                className={`conv ${patient.id === childId ? "active" : ""}`}
                onClick={() => unread && markRead(patient.id)}
              >
                <Avatar initials={patient.initials} />
                <span className="grow">
                  <b>{pick(patient.name)}</b>
                  <small dir="auto">{last ? last.body : t("messages.none")}</small>
                  {last && <small className="num">{fmt.shortDate(last.sentAt)}</small>}
                </span>
                {unread > 0 && <span className="unread-dot" aria-label={t("messages.unread")} />}
              </Link>
            ))}
          </nav>
          {active ? (
            <Thread key={active.id} patient={active} />
          ) : (
            <EmptyState>{t("messages.pick")}</EmptyState>
          )}
        </div>
      </Card>
    </>
  );
}
