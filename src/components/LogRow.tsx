import { memo } from 'react';
import type { NormalizedLog } from '@/types/log.types';
import { LevelBadge } from './Badge';
import { highlightMessage } from '@/lib/highlightMessage';

interface Props {
  log: NormalizedLog;
  selected: boolean;
  onClick: (rowKey: string) => void;
  search: string;
}

function fmtShort(ms: number): string {
  if (!ms) return '—';
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  const ms3 = String(d.getUTCMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms3}`;
}

function fmtFull(ms: number): string {
  if (!ms) return '—';
  return new Date(ms).toISOString().replace('T', ' ').replace('Z', ' UTC');
}

function LogRowImpl({ log, selected, onClick, search }: Props) {
  const lvl = log.level.toLowerCase();
  return (
    <div
      className={`log-row lvl-${lvl} ${selected ? 'selected' : ''}`}
      onClick={() => onClick(log.rowKey)}
      role="row"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick(log.rowKey);
      }}
    >
      <div className="col col-id" title={log.id}>
        {log.id}
      </div>
      <div className="col col-time tooltip-host">
        {fmtShort(log.timestamp)}
        <span className="tooltip">{fmtFull(log.timestamp)}</span>
      </div>
      <div className="col col-level">
        <LevelBadge level={log.level} />
      </div>
      <div className="col col-msg">{highlightMessage(log.message, search)}</div>
      <div className="col col-action">
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </div>
    </div>
  );
}

export const LogRow = memo(
  LogRowImpl,
  (prev, next) =>
    prev.log === next.log &&
    prev.selected === next.selected &&
    prev.onClick === next.onClick &&
    prev.search === next.search,
);
