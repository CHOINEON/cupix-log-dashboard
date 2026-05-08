import { create } from 'zustand';
import type { LogLevel } from '@/types/log.types';

interface FilterStore {
  keyword: string;
  levels: ReadonlySet<LogLevel>;
  dateFrom: number | null;
  dateTo: number | null;
  setKeyword: (kw: string) => void;
  toggleLevel: (level: LogLevel) => void;
  setDateRange: (from: number | null, to: number | null) => void;
  reset: () => void;
}

const EMPTY_LEVELS: ReadonlySet<LogLevel> = new Set();

export const useFilterStore = create<FilterStore>((set, get) => ({
  keyword: '',
  levels: EMPTY_LEVELS,
  dateFrom: null,
  dateTo: null,
  setKeyword: (kw) => set({ keyword: kw }),
  toggleLevel: (level) => {
    const next = new Set(get().levels);
    if (next.has(level)) next.delete(level);
    else next.add(level);
    set({ levels: next });
  },
  setDateRange: (from, to) => set({ dateFrom: from, dateTo: to }),
  reset: () => set({ keyword: '', levels: EMPTY_LEVELS, dateFrom: null, dateTo: null }),
}));
