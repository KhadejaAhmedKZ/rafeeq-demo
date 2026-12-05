/** Small building blocks shared by every page. */
import { useLanguage } from "@/i18n";

export function Card({
  title,
  actions,
  children,
  className = "",
  bodyClass = "card-body",
  as: Tag = "section",
}) {
  return (
    <Tag className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-head">
          {title && <h2>{title}</h2>}
          <div className="spacer" />
          {actions}
        </div>
      )}
      {bodyClass ? <div className={bodyClass}>{children}</div> : children}
    </Tag>
  );
}

/** tone: success | warning | danger | neutral | muted */
export function Pill({ tone = "neutral", dot = false, children }) {
  return (
    <span className={`pill tone-${tone}`}>
      {dot && <span className="dot" aria-hidden />}
      {children}
    </span>
  );
}

export function Stat({ label, value, unit, hint, hintTone = "plain" }) {
  return (
    <div className="card stat">
      <small>{label}</small>
      <div className="value num">
        {value}
        {unit && <span>{unit}</span>}
      </div>
      {hint && <div className={`hint ${hintTone}`}>{hint}</div>}
    </div>
  );
}

export function Avatar({ initials, tone, size }) {
  return (
    <span className={`avatar ${tone ?? ""} ${size ?? ""}`} aria-hidden>
      {initials}
    </span>
  );
}

export function EmptyState({ children }) {
  return <p className="empty">{children}</p>;
}

/** A row of toggle buttons where one is selected. */
export function Segmented({ label, options, value, onChange }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Tab buttons. The panel is rendered by the caller with
 * id `${id}-panel-${value}` and aria-labelledby `${id}-tab-${value}`.
 * Arrow keys move between tabs (mirrored in Arabic).
 */
export function Tabs({ id, label, tabs, value, onChange }) {
  const onKeyDown = (event) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const i = tabs.findIndex((tab) => tab.value === value);
    const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (i + step + tabs.length) % tabs.length;
    onChange(tabs[next].value);
    event.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.value}`}
            aria-selected={selected}
            aria-controls={selected ? `${id}-panel-${tab.value}` : undefined}
            tabIndex={selected ? 0 : -1}
            className="tab"
            onClick={() => onChange(tab.value)}
          >
            {tab.label}
            {tab.badge > 0 && <span className="tab-badge num">{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();
  return (
    <Segmented
      label={t("common.language")}
      value={lang}
      onChange={setLang}
      options={[
        { value: "en", label: "EN" },
        { value: "ar", label: "عربي" },
        { value: "ur", label: "اردو" },
      ]}
    />
  );
}

export function PageHeader({ title, intro, actions }) {
  return (
    <div className="topbar">
      <div>
        <h1 className="page-title">{title}</h1>
        {intro && <p className="page-intro">{intro}</p>}
      </div>
      <div className="spacer" />
      {actions}
    </div>
  );
}
