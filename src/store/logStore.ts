import { create } from 'zustand';
import type { NormalizedLog } from '@/types/log.types';
import type { NormalizationStats } from '@/lib/normalizeLog';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

interface LogStore {
  status: LoadStatus;
  logs: NormalizedLog[];
  metadata: Map<string, string>;
  stats: NormalizationStats | null;
  error: string | null;
  setLoading: () => void;
  setReady: (
    logs: NormalizedLog[],
    metadata: Map<string, string>,
    stats: NormalizationStats,
  ) => void;
  setError: (msg: string) => void;
  getMetadata: (rowKey: string) => string | undefined;
}

export const useLogStore = create<LogStore>((set, get) => ({
  status: 'idle',
  logs: [],
  metadata: new Map(),
  stats: null,
  error: null,
  setLoading: () => set({ status: 'loading', error: null }),
  setReady: (logs, metadata, stats) => set({ status: 'ready', logs, metadata, stats, error: null }),
  setError: (msg) => set({ status: 'error', error: msg }),
  getMetadata: (rowKey) => get().metadata.get(rowKey),
}));
