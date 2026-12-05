import { createStore } from './store';

export const RANGES = [
  { key: '7d', label: 'Last 7 days' },
  { key: '4w', label: 'Last 4 weeks' },
  { key: '3m', label: 'Last 3 months' },
  { key: '6m', label: 'Last 6 months' },
] as const;

export type RangeKey = (typeof RANGES)[number]['key'];
export const rangeStore = createStore<RangeKey>('4w');
export const rangeLabel = (k: RangeKey) => RANGES.find((r) => r.key === k)?.label ?? '';
