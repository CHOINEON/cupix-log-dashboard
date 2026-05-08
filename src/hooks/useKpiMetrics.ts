import { useMemo } from 'react';
import { useLogStore } from '@/store/logStore';

export interface KpiMetrics {
  total: number;
  info: number;
  warn: number;
  error: number;
  unknown: number;
}

export function useKpiMetrics(filteredIndexes: number[]): KpiMetrics {
  const logs = useLogStore((s) => s.logs);
  return useMemo(() => {
    const c: KpiMetrics = { total: 0, info: 0, warn: 0, error: 0, unknown: 0 };
    for (const i of filteredIndexes) {
      const lvl = logs[i].level;
      c.total++;
      if (lvl === 'INFO') c.info++;
      else if (lvl === 'WARN') c.warn++;
      else if (lvl === 'ERROR') c.error++;
      else c.unknown++;
    }
    return c;
  }, [logs, filteredIndexes]);
}
