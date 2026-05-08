import type { LogLevel, NormalizedLog, RawLogEntry } from '@/types/log.types';

const VALID_LEVELS: ReadonlySet<string> = new Set(['INFO', 'WARN', 'ERROR']);

export interface NormalizationStats {
  total: number;
  accepted: number;
  rejectedNoId: number;
  rejectedBadTimestamp: number;
  duplicateIds: number;
  missingLevel: number;
}

export interface NormalizationResult {
  logs: NormalizedLog[];
  metadataMap: Map<string, string>;
  stats: NormalizationStats;
}

export function normalizeLogs(rawList: unknown): NormalizationResult {
  const stats: NormalizationStats = {
    total: 0,
    accepted: 0,
    rejectedNoId: 0,
    rejectedBadTimestamp: 0,
    duplicateIds: 0,
    missingLevel: 0,
  };
  const logs: NormalizedLog[] = [];
  const metadataMap = new Map<string, string>();
  const seenIds = new Set<string>();

  if (!Array.isArray(rawList)) {
    return { logs, metadataMap, stats };
  }

  for (let i = 0; i < rawList.length; i++) {
    stats.total++;
    const raw = rawList[i] as RawLogEntry | null;

    if (!raw || typeof raw !== 'object') {
      stats.rejectedNoId++;
      continue;
    }

    const idVal = raw.id;
    const id =
      idVal !== null && idVal !== undefined && String(idVal).trim() !== ''
        ? String(idVal).trim()
        : null;
    if (!id) {
      stats.rejectedNoId++;
      continue;
    }

    const tsRaw = typeof raw.timestamp === 'string' ? raw.timestamp : '';
    const tsMs = Date.parse(tsRaw);
    if (Number.isNaN(tsMs)) {
      stats.rejectedBadTimestamp++;
      continue;
    }

    if (seenIds.has(id)) stats.duplicateIds++;
    else seenIds.add(id);

    const lvlRaw = typeof raw.level === 'string' ? raw.level.toUpperCase() : '';
    const level: LogLevel = VALID_LEVELS.has(lvlRaw) ? (lvlRaw as LogLevel) : 'UNKNOWN';
    if (level === 'UNKNOWN') stats.missingLevel++;

    const message = typeof raw.message === 'string' ? raw.message : '';

    const rowKey = `${id}__${tsMs}__${i}`;

    const hasMetadata = typeof raw.raw_metadata === 'string' && raw.raw_metadata.length > 0;
    if (hasMetadata) {
      metadataMap.set(rowKey, raw.raw_metadata as string);
    }

    logs.push({
      rowKey,
      id,
      timestamp: tsMs,
      timestampDisplay: tsRaw,
      level,
      message,
      hasMetadata,
    });
    stats.accepted++;
  }

  return { logs, metadataMap, stats };
}
