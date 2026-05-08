import type React from 'react';
import {
  CheckCircleOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
  QuestionCircleOutlined,
  PieChartOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import type { KpiMetrics } from '@/hooks/useKpiMetrics';
import type { NormalizationStats } from '@/lib/normalizeLog';
import { useFilterStore } from '@/store/filterStore';
import type { LogLevel } from '@/types/log.types';

interface Props {
  metrics: KpiMetrics;
  loading?: boolean;
  stats?: NormalizationStats | null;
}

const CARD_ICONS: Partial<Record<keyof KpiMetrics, React.ReactNode>> = {
  total: <PieChartOutlined style={{ color: '#f59100' }} />,
  info: <CheckCircleOutlined style={{ color: '#1a7a4a' }} />,
  warn: <InfoCircleOutlined style={{ color: '#8a6b00' }} />,
  error: <CloseCircleOutlined style={{ color: '#d63a3a' }} />,
  unknown: <QuestionCircleOutlined style={{ color: '#8a93a0' }} />,
};

const LEVEL_KEYS = new Set<keyof KpiMetrics>(['info', 'warn', 'error', 'unknown']);

const CARDS: Array<{ key: keyof KpiMetrics; label: string; tone: string }> = [
  { key: 'total', label: 'Total', tone: 'total' },
  { key: 'info', label: 'INFO', tone: 'info' },
  { key: 'warn', label: 'WARN', tone: 'warn' },
  { key: 'error', label: 'ERROR', tone: 'error' },
  { key: 'unknown', label: 'UNKNOWN', tone: 'unknown' },
];

export function KpiCards({ metrics, loading, stats }: Props) {
  const total = metrics.total || 1;
  const levels = useFilterStore((s) => s.levels);
  const toggleLevel = useFilterStore((s) => s.toggleLevel);
  const reset = useFilterStore((s) => s.reset);

  if (loading) {
    return (
      <div className="kpi-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="kpi-card skeleton skeleton-card" style={{ gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="skeleton-icon" style={{ background: 'rgba(0,0,0,0.08)' }} />
              <span
                className="skeleton-label"
                style={{ width: 48, background: 'rgba(0,0,0,0.08)' }}
              />
            </div>
            <span className="skeleton-number" style={{ background: 'rgba(0,0,0,0.08)' }} />
            <span
              className="skeleton-label"
              style={{ width: 72, background: 'rgba(0,0,0,0.06)' }}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="kpi-grid">
      {CARDS.map((c) => {
        const value = metrics[c.key];
        const pct = c.key === 'total' ? null : ((value / total) * 100).toFixed(1) + '%';
        const isError = c.key === 'error';
        const icon = CARD_ICONS[c.key];
        const isFilterable = LEVEL_KEYS.has(c.key);
        const isActive = isFilterable && levels.has(c.key.toUpperCase() as LogLevel);

        const handleClick = () => {
          if (c.key === 'total') {
            reset();
          } else if (isFilterable) {
            toggleLevel(c.key.toUpperCase() as LogLevel);
          }
        };

        return (
          <div
            key={c.key}
            className={[
              'kpi-card',
              `kpi-${c.tone}`,
              isError && value > 0 ? 'has-value' : '',
              isActive ? 'kpi-active' : '',
              isFilterable || c.key === 'total' ? 'kpi-clickable' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            tabIndex={0}
            onClick={handleClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleClick();
            }}
            role={isFilterable ? 'checkbox' : 'button'}
            aria-checked={isFilterable ? isActive : undefined}
          >
            <div className="kpi-head">
              <div className="kpi-label">
                {icon ? <span className="kpi-icon">{icon}</span> : <span className="swatch" />}
                {c.label}
              </div>
              {pct !== null && <span className="kpi-pct">{pct}</span>}
            </div>
            <div className="kpi-value">{value.toLocaleString()}</div>
            <div className="kpi-foot">
              {c.key !== 'total' && (
                <span>
                  {value.toLocaleString()} of {metrics.total.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {/* ---- Data Quality card ---- */}
      <div className="kpi-card kpi-quality" style={{ cursor: 'default' }}>
        <div className="kpi-head">
          <div className="kpi-label">
            <span className="kpi-icon">
              <SafetyCertificateOutlined style={{ color: '#6366f1', fontSize: 13 }} />
            </span>
            데이터 품질
          </div>
        </div>
        <div className="kpi-quality-rows">
          <div className="kpi-quality-stat">
            <span className="kpi-quality-stat-label">중복 ID</span>
            <span
              className={`kpi-quality-stat-num ${stats && stats.duplicateIds > 0 ? 'warn' : 'ok'}`}
            >
              {stats ? stats.duplicateIds.toLocaleString() : '—'}
            </span>
          </div>
          <div style={{ height: 1, background: 'var(--border)' }} />
          <div className="kpi-quality-stat">
            <span className="kpi-quality-stat-label" title="레벨 누락 (Unknown)">
              레벨 누락
            </span>
            <span
              className={`kpi-quality-stat-num ${stats && stats.missingLevel > 0 ? 'warn' : 'ok'}`}
            >
              {stats ? stats.missingLevel.toLocaleString() : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
