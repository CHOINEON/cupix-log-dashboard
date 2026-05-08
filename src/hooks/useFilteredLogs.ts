import { useDeferredValue, useMemo } from 'react';
import { useLogStore } from '@/store/logStore';
import { useFilterStore } from '@/store/filterStore';

export function useFilteredIndexes(): number[] {
  const logs = useLogStore((s) => s.logs);
  const keyword = useFilterStore((s) => s.keyword);
  const levels = useFilterStore((s) => s.levels);
  const dateFrom = useFilterStore((s) => s.dateFrom);
  const dateTo = useFilterStore((s) => s.dateTo);

  const deferredKeyword = useDeferredValue(keyword);

  return useMemo(() => {
    const kw = deferredKeyword.toLowerCase();
    const filterLevels = levels.size > 0;
    const out: number[] = [];
    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      if (dateFrom !== null && log.timestamp < dateFrom) continue;
      if (dateTo !== null && log.timestamp > dateTo) continue;
      if (filterLevels && !levels.has(log.level)) continue;
      if (kw && !log.message.toLowerCase().includes(kw)) continue;
      out.push(i);
    }
    return out;
  }, [logs, deferredKeyword, levels, dateFrom, dateTo]);
}
