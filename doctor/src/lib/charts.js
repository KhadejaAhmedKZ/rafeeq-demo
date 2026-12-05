/**
 * Chart.js setup shared by every chart (SW-02). Register only the parts we
 * use, so the bundle stays small.
 */
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";

ChartJS.register(
  BarController,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

ChartJS.defaults.font.family = "Inter, 'IBM Plex Sans Arabic', system-ui, sans-serif";
ChartJS.defaults.font.size = 11;
ChartJS.defaults.color = "#5A6178";
ChartJS.defaults.maintainAspectRatio = false;

/** Same colours as src/styles/global.css. */
export const chartColors = {
  primary: "#5B4B9A",
  primaryDark: "#3E3478",
  mint: "#4E9C82",
  star: "#C38A22",
  starSoft: "rgba(232, 176, 75, 0.18)",
  danger: "#B4443C",
  dangerSoft: "rgba(180, 68, 60, 0.12)",
  grid: "#EFEBF3",
};

/**
 * Shades ranges behind the data, e.g. weeks with missed doses or the minutes
 * of a seizure. options.plugins.bands = { ranges: [[from, to]], color }.
 * On a category axis, from/to are bar indexes; on a linear axis, axis values.
 */
export const bandsPlugin = {
  id: "bands",
  beforeDatasetsDraw(chart, _args, options) {
    const ranges = options?.ranges ?? [];
    if (!ranges.length) return;
    const { ctx, chartArea, scales } = chart;
    const x = scales.x;
    const half = x.type === "category" ? x.width / Math.max(1, chart.data.labels.length) / 2 : 0;
    ctx.save();
    ctx.fillStyle = options.color ?? chartColors.starSoft;
    for (const [from, to] of ranges) {
      const left = x.getPixelForValue(from) - half;
      const right = x.getPixelForValue(to) + half;
      ctx.fillRect(left, chartArea.top, right - left, chartArea.bottom - chartArea.top);
    }
    ctx.restore();
  },
};
