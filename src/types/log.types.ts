export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'UNKNOWN';

export interface RawLogEntry {
  id?: unknown;
  timestamp?: unknown;
  level?: unknown;
  message?: unknown;
  raw_metadata?: unknown;
}

export interface NormalizedLog {
  readonly rowKey: string;
  readonly id: string;
  readonly timestamp: number;
  readonly timestampDisplay: string;
  readonly level: LogLevel;
  readonly message: string;
  readonly hasMetadata: boolean;
}

export interface FilterState {
  dateFrom: number | null;
  dateTo: number | null;
}
