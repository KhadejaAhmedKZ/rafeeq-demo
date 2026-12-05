/**
 * Movement, breathing and heart rate from 10 minutes before to 10 minutes
 * after an event, stacked in one chart. The event itself is shaded. Breathing
 * and heart rate have gaps during strong movement, when sonar cannot read them.
 */
import { Line } from "react-chartjs-2";

import { useLanguage } from "@/i18n";
import { bandsPlugin, chartColors } from "@/lib/charts";

export function VitalsChart({ points, durationSec }) {
  const { t } = useLanguage();
  const series = (key) => points.map((p) => ({ x: p.minute, y: p[key] }));

  const data = {
    datasets: [
      {
        label: t("vitals.heartRate"),
        data: series("heartRate"),
        borderColor: chartColors.star,
        borderDash: [5, 3],
        borderWidth: 2,
        pointRadius: 0,
        yAxisID: "yHr",
      },
      {
        label: t("vitals.breathing"),
        data: series("breathingRate"),
        borderColor: chartColors.mint,
        borderWidth: 2,
        pointRadius: 0,
        yAxisID: "yBr",
      },
      {
        label: t("vitals.movement"),
        data: series("movementScore"),
        borderColor: chartColors.primary,
        backgroundColor: "rgba(91, 75, 154, 0.12)",
        fill: "origin",
        borderWidth: 1.8,
        pointRadius: 0,
        yAxisID: "yMove",
      },
    ],
  };

  const axis = (title, min, max) => ({
    type: "linear",
    stack: "vitals",
    stackWeight: 1,
    offset: true,
    min,
    max,
    title: { display: true, text: title },
    grid: { color: chartColors.grid },
    ticks: { maxTicksLimit: 3 },
  });

  const options = {
    animation: false,
    parsing: true,
    spanGaps: false,
    interaction: { mode: "nearest", axis: "x", intersect: false },
    plugins: {
      legend: { display: false },
      bands: { ranges: [[0, durationSec / 60]], color: chartColors.dangerSoft },
      tooltip: {
        callbacks: {
          title: (items) => {
            const m = items[0].parsed.x;
            return t("vitals.minute", { m: `${m > 0 ? "+" : ""}${m}` });
          },
          label: (item) =>
            item.parsed.y === null
              ? ` ${item.dataset.label}: ${t("vitals.noReading")}`
              : ` ${item.dataset.label}: ${item.formattedValue}`,
        },
      },
    },
    scales: {
      x: {
        type: "linear",
        min: -10,
        max: 10,
        ticks: { stepSize: 5, callback: (v) => `${v > 0 ? "+" : ""}${v} min` },
        grid: { color: chartColors.grid },
      },
      yHr: axis(t("vitals.heartRateShort"), 50, 160),
      yBr: axis(t("vitals.breathingShort"), 0, 40),
      yMove: axis(t("vitals.movementShort"), 0, 1),
    },
  };

  return (
    <div className="vitals-box" dir="ltr">
      <Line
        data={data}
        options={options}
        plugins={[bandsPlugin]}
        role="img"
        aria-label={t("vitals.label")}
      />
    </div>
  );
}
