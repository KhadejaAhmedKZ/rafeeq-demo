/**
 * Seizures per week (bars) with medication adherence (line), so missed doses
 * and seizure clusters can be compared at a glance (CDFR-02). Weeks with 3 or
 * more missed doses are shaded. On the patient page the axis titles are left
 * out and the legend next to the card title explains the two axes.
 */
import { Chart } from "react-chartjs-2";

import { useLanguage } from "@/i18n";
import { bandsPlugin, chartColors } from "@/lib/charts";

export function TrendChart({ weeks, height = 220, axisTitles = true }) {
  const { t, fmt } = useLanguage();
  const minAdherence = Math.min(...weeks.map((w) => w.adherence ?? 100));
  const maxSeizures = Math.max(...weeks.map((w) => w.seizures));
  const bands = weeks.map((w, i) => (w.missed >= 3 ? [i, i] : null)).filter(Boolean);

  const data = {
    labels: weeks.map((w) => fmt.shortDate(w.start)),
    datasets: [
      {
        type: "bar",
        label: t("chart.seizures"),
        data: weeks.map((w) => w.seizures),
        backgroundColor: chartColors.primary,
        borderRadius: 4,
        maxBarThickness: 22,
        yAxisID: "y",
        order: 2,
      },
      {
        type: "line",
        label: t("chart.adherence"),
        data: weeks.map((w) => w.adherence),
        borderColor: chartColors.mint,
        backgroundColor: "#fff",
        borderWidth: 2.5,
        pointRadius: 3.5,
        pointBorderWidth: 2,
        // Monotone curves never bulge past a point, so the line can't swing
        // above 100% between two full weeks and get clipped.
        cubicInterpolationMode: "monotone",
        spanGaps: true,
        yAxisID: "y1",
        order: 1,
      },
    ],
  };

  const options = {
    animation: false,
    layout: { padding: { top: 6 } },
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      bands: { ranges: bands, color: chartColors.starSoft },
      tooltip: {
        callbacks: {
          title: (items) => t("chart.weekOf", { date: items[0].label }),
          label: (item) =>
            item.dataset.yAxisID === "y1"
              ? ` ${t("chart.adherence")}: ${item.formattedValue}%`
              : ` ${t("chart.seizures")}: ${item.formattedValue}`,
          afterBody: (items) => {
            const week = weeks[items[0].dataIndex];
            return week.missed ? t("chart.missedDoses", { n: week.missed }) : "";
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        // Never rotate the dates: skip some instead, so they stay readable.
        ticks: { maxRotation: 0, minRotation: 0, autoSkip: true, autoSkipPadding: 14, maxTicksLimit: 8 },
      },
      y: {
        position: "left",
        beginAtZero: true,
        suggestedMax: Math.max(3, maxSeizures),
        ticks: { stepSize: 1, precision: 0 },
        grid: { color: chartColors.grid },
        title: { display: axisTitles, text: t("chart.seizures") },
      },
      y1: {
        position: "right",
        min: Math.min(50, Math.floor((minAdherence - 10) / 10) * 10),
        // A little room above 100% so full weeks aren't drawn on the edge;
        // the extra tick is hidden.
        max: 105,
        afterBuildTicks: (axis) => {
          axis.ticks = axis.ticks.filter((tick) => tick.value <= 100);
        },
        ticks: { stepSize: 10, callback: (v) => `${v}%` },
        grid: { display: false },
        title: { display: axisTitles, text: t("chart.adherence") },
      },
    },
  };

  return (
    // Charts read left to right in both languages, like most clinical software.
    <div className="chart-box" dir="ltr" style={{ height }}>
      <Chart
        type="bar"
        data={data}
        options={options}
        plugins={[bandsPlugin]}
        aria-label={t("chart.trendLabel")}
        role="img"
      />
    </div>
  );
}

export function TrendLegend() {
  const { t } = useLanguage();
  return (
    <div className="legend" aria-hidden>
      <span>
        <i style={{ background: "var(--primary)" }} />
        {t("chart.seizures")}
      </span>
      <span>
        <i style={{ background: "var(--mint-line)", height: 3, verticalAlign: 3 }} />
        {t("chart.adherence")}
      </span>
      <span>
        <i style={{ background: "var(--star-soft)", border: "1px dashed var(--star)" }} />
        {t("chart.missedWeeks")}
      </span>
    </div>
  );
}
