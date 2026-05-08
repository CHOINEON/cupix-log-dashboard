import { useMemo } from 'react';
import { useLogStore } from '@/store/logStore';

export interface TimelineBucket {
  label: string;
  ts: number;
  count: number;
  info: number;
  warn: number;
  error: number;
  unknown: number;
}

const MIN = 60_000;
const HR = 3_600_000;
const DAY = 86_400_000;

function bucketSizeMs(rangeMs: number): number {
  if (rangeMs <= 10 * MIN) return MIN; // ≤10min  → 1min
  if (rangeMs <= 30 * MIN) return 2 * MIN; // ≤30min  → 2min
  if (rangeMs <= HR) return 5 * MIN; // ≤1h     → 5min
  if (rangeMs <= 3 * HR) return 10 * MIN; // ≤3h     → 10min
  if (rangeMs <= 6 * HR) return 15 * MIN; // ≤6h     → 15min
  if (rangeMs <= 12 * HR) return 30 * MIN; // ≤12h    → 30min
  if (rangeMs <= DAY) return HR; // ≤1day   → 1hr
  if (rangeMs <= 7 * DAY) return 6 * HR; // ≤7days  → 6hr
  return DAY; // >7days  → 1day
}

const MAX_BUCKETS = 50;

const pad = (n: number) => String(n).padStart(2, '0');

function makeLabel(ts: number, rangeMs: number, crossesMidnight: boolean): string {
  const d = new Date(ts);
  const hhmm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (rangeMs <= DAY && !crossesMidnight) return hhmm;
  if (rangeMs <= 7 * DAY) return `${d.getMonth() + 1}/${d.getDate()} ${hhmm}`;
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function useTimelineData(filteredIndexes: number[]): TimelineBucket[] {
  const logs = useLogStore((s) => s.logs);

  return useMemo(() => {
    if (!filteredIndexes.length) return [];

    let minTs = Infinity;
    let maxTs = -Infinity;
    for (const i of filteredIndexes) {
      const ts = logs[i].timestamp;
      if (ts < minTs) minTs = ts;
      if (ts > maxTs) maxTs = ts;
    }

    const rangeMs = maxTs - minTs;
    let bMs = bucketSizeMs(rangeMs);
    const bucketStart = Math.floor(minTs / bMs) * bMs;
    // clamp to MAX_BUCKETS by enlarging bucket if needed
    const rawCount = Math.ceil((maxTs - bucketStart) / bMs) + 1;
    if (rawCount > MAX_BUCKETS) {
      bMs = Math.ceil((maxTs - bucketStart) / (MAX_BUCKETS - 1));
    }
    const bucketCount = Math.ceil((maxTs - bucketStart) / bMs) + 1;
    const effectiveRange = maxTs - minTs;
    const minDate = new Date(minTs);
    const maxDate = new Date(maxTs);
    const crossesMidnight =
      minDate.getUTCFullYear() !== maxDate.getUTCFullYear() ||
      minDate.getUTCMonth() !== maxDate.getUTCMonth() ||
      minDate.getUTCDate() !== maxDate.getUTCDate();

    const buckets: TimelineBucket[] = Array.from({ length: bucketCount }, (_, idx) => {
      const ts = bucketStart + idx * bMs;
      return {
        label: makeLabel(ts, effectiveRange, crossesMidnight),
        ts,
        count: 0,
        info: 0,
        warn: 0,
        error: 0,
        unknown: 0,
      };
    });

    for (const i of filteredIndexes) {
      const log = logs[i];
      const idx = Math.floor((log.timestamp - bucketStart) / bMs);
      if (idx < 0 || idx >= buckets.length) continue;
      buckets[idx].count++;
      if (log.level === 'INFO') buckets[idx].info++;
      else if (log.level === 'WARN') buckets[idx].warn++;
      else if (log.level === 'ERROR') buckets[idx].error++;
      else buckets[idx].unknown++;
    }

    return buckets;
  }, [logs, filteredIndexes]);
}
