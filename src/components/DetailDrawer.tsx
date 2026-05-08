import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Tag } from 'antd';
import {
  CheckCircleOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useLogStore } from '@/store/logStore';
import type { LogLevel } from '@/types/log.types';

const LEVEL_ICONS: Record<LogLevel, React.ReactNode> = {
  INFO: <CheckCircleOutlined style={{ color: '#1a7a4a', fontSize: 18 }} />,
  WARN: <InfoCircleOutlined style={{ color: '#8a6b00', fontSize: 18 }} />,
  ERROR: <CloseCircleOutlined style={{ color: '#d63a3a', fontSize: 18 }} />,
  UNKNOWN: <QuestionCircleOutlined style={{ color: '#8a93a0', fontSize: 18 }} />,
};

const LEVEL_COLORS: Record<LogLevel, string> = {
  INFO: '#1a7a4a',
  WARN: '#e6c800',
  ERROR: '#d63a3a',
  UNKNOWN: '#8a93a0',
};
const LEVEL_TEXT_SOLID: Record<LogLevel, string> = {
  INFO:    '#1a7a4a',
  WARN:    '#92610a',
  ERROR:   '#d63a3a',
  UNKNOWN: '#6b7280',
};

const LEVEL_BG: Record<LogLevel, string> = {
  INFO: 'rgba(26, 122, 74, 0.10)',
  WARN: 'rgba(230, 200, 0, 0.15)',
  ERROR: 'rgba(214, 58, 58, 0.10)',
  UNKNOWN: 'rgba(138, 147, 160, 0.10)',
};

function LevelTag({ level, solid }: { level: LogLevel; solid?: boolean }) {
  return (
    <Tag
      style={{
        background: solid ? 'rgba(255,255,255,0.82)' : LEVEL_BG[level],
        borderColor: LEVEL_COLORS[level],
        borderWidth: solid ? 1.5 : 1,
        color: solid ? LEVEL_TEXT_SOLID[level] : '#1a1a1a',
        fontWeight: 700,
        fontSize: 11.5,
        letterSpacing: 0.3,
        margin: 0,
      }}
    >
      {level}
    </Tag>
  );
}

interface Props {
  rowKey: string | null;
  onClose: () => void;
  position: number;
  total: number;
  onNav: (dir: number) => void;
}

function highlightJSON(jsonStr: string): ReactNode[] {
  let obj: unknown;
  try {
    obj = JSON.parse(jsonStr);
  } catch {
    return [jsonStr];
  }
  const json = JSON.stringify(obj, null, 2);
  return json.split('\n').map((line, lineIdx) => {
    const ws = line.match(/^\s*/)?.[0] ?? '';
    const rest = line.slice(ws.length);
    const tokens: Array<{ type: string; val: string }> = [];
    const re =
      /"([^"\\]*(?:\\.[^"\\]*)*)"(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(true|false)|(null)|([{}[\],])/g;
    let m: RegExpExecArray | null;
    let cur = 0;
    while ((m = re.exec(rest)) !== null) {
      if (m.index > cur) tokens.push({ type: 'plain', val: rest.slice(cur, m.index) });
      if (m[1] !== undefined && m[2]) {
        tokens.push({ type: 'key', val: `"${m[1]}"` });
        tokens.push({ type: 'punc', val: m[2] });
      } else if (m[1] !== undefined) {
        tokens.push({ type: 'str', val: `"${m[1]}"` });
      } else if (m[3] !== undefined) {
        tokens.push({ type: 'num', val: m[3] });
      } else if (m[4] !== undefined) {
        tokens.push({ type: 'bool', val: m[4] });
      } else if (m[5] !== undefined) {
        tokens.push({ type: 'null', val: m[5] });
      } else if (m[6] !== undefined) {
        tokens.push({ type: 'punc', val: m[6] });
      }
      cur = m.index + m[0].length;
    }
    if (cur < rest.length) tokens.push({ type: 'plain', val: rest.slice(cur) });

    const CLS: Record<string, string> = {
      key: 'json-key',
      str: 'json-str',
      num: 'json-num',
      bool: 'json-bool',
      null: 'json-null',
      punc: 'json-punc',
    };
    return (
      <div key={lineIdx}>
        {ws}
        {tokens.map((t, i) =>
          CLS[t.type] ? (
            <span key={i} className={CLS[t.type]}>
              {t.val}
            </span>
          ) : (
            t.val
          ),
        )}
      </div>
    );
  });
}

export function DetailDrawer({ rowKey, onClose, position, total, onNav }: Props) {
  const logs = useLogStore((s) => s.logs);
  const getMetadata = useLogStore((s) => s.getMetadata);
  const [tab, setTab] = useState<'details' | 'raw'>('details');
  const [prevRowKey, setPrevRowKey] = useState(rowKey);
  if (prevRowKey !== rowKey) {
    setPrevRowKey(rowKey);
    setTab('details');
  }

  const log = useMemo(() => {
    if (!rowKey) return null;
    return logs.find((l) => l.rowKey === rowKey) ?? null;
  }, [rowKey, logs]);

  const rawMetadata = useMemo(() => {
    if (!rowKey) return null;
    return getMetadata(rowKey) ?? null;
  }, [rowKey, getMetadata]);

  useEffect(() => {
    if (!rowKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onNav(-1);
      else if (e.key === 'ArrowRight') onNav(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rowKey, onClose, onNav]);

  if (!log) return null;

  const lvl = log.level.toLowerCase();

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className={`drawer lvl-${lvl}`} role="dialog" aria-modal="true" aria-label="로그 상세">
        <header className="drawer-head">
          <div className="drawer-head-row">
            <div className="drawer-id">
              {LEVEL_ICONS[log.level]}
              <LevelTag level={log.level} solid />
              {log.id}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div className="drawer-nav">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onNav(-1)}
                  disabled={position <= 0}
                  aria-label="이전 로그"
                  title="이전 (←)"
                >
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
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
                <span className="pos">
                  {position + 1} / {total}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onNav(1)}
                  disabled={position >= total - 1}
                  aria-label="다음 로그"
                  title="다음 (→)"
                >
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
                </button>
              </div>
              <button type="button" className="drawer-close" onClick={onClose} aria-label="닫기">
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <div className="drawer-tabs">
          <button
            type="button"
            className={`drawer-tab ${tab === 'details' ? 'on' : ''}`}
            onClick={() => setTab('details')}
          >
            Details
          </button>
          <button
            type="button"
            className={`drawer-tab ${tab === 'raw' ? 'on' : ''}`}
            onClick={() => setTab('raw')}
          >
            Raw JSON
          </button>
        </div>

        <div className="drawer-body">
          {tab === 'details' && (
            <>
              <div className="drawer-card">
                <div className="drawer-card-label">Message</div>
                <div className="drawer-msg">{log.message}</div>
              </div>
              <div className="drawer-card">
                <div className="drawer-card-label">Fields</div>
                <dl className="drawer-meta">
                  <dt>Timestamp</dt>
                  <dd>{log.timestampDisplay}</dd>
                  <dt>Level</dt>
                  <dd>
                    <LevelTag level={log.level} />
                  </dd>
                  <dt>ID</dt>
                  <dd>{log.id}</dd>
                </dl>
              </div>
            </>
          )}

          {tab === 'raw' && (
            <div className="drawer-card">
              <div className="drawer-section">
                <span>Raw Metadata</span>
                {rawMetadata && (
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => void navigator.clipboard?.writeText(rawMetadata)}
                  >
                    Copy
                  </button>
                )}
              </div>
              <pre className="drawer-raw">
                {rawMetadata ? highlightJSON(rawMetadata) : '(no metadata)'}
              </pre>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
