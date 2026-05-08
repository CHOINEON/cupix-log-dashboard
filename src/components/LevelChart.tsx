import { useState } from 'react';
import type { KpiMetrics } from '@/hooks/useKpiMetrics';
import type { TimelineBucket } from '@/hooks/useTimelineData';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from 'recharts';

const LEVEL_META = [
  { key: 'info', label: 'INFO', fill: '#1a7a4a' },
  { key: 'warn', label: 'WARN', fill: '#FFF59D' },
  { key: 'error', label: 'ERROR', fill: '#d63a3a' },
  { key: 'unknown', label: 'UNKNOWN', fill: '#8a93a0' },
] as const;

interface Props {
  metrics: KpiMetrics;
  timelineData: TimelineBucket[];
  loading?: boolean;
}

interface DataItem {
  level: string;
  count: number;
  fill: string;
  pct: string;
}

function BarIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
      <rect
        x="1"
        y="8"
        width="3"
        height="7"
        rx="1"
        fill={active ? 'var(--brand)' : 'var(--text-3)'}
      />
      <rect
        x="6"
        y="4"
        width="3"
        height="11"
        rx="1"
        fill={active ? 'var(--brand)' : 'var(--text-3)'}
      />
      <rect
        x="11"
        y="6"
        width="3"
        height="9"
        rx="1"
        fill={active ? 'var(--brand)' : 'var(--text-3)'}
      />
    </svg>
  );
}

function PieIcon({ active }: { active: boolean }) {
  const c = active ? 'var(--brand)' : 'var(--text-3)';
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
      <path d="M8 8 L8 1 A7 7 0 0 1 15 8 Z" fill={c} opacity="0.9" />
      <path d="M8 8 L15 8 A7 7 0 1 1 8 1 Z" fill={c} opacity="0.4" />
    </svg>
  );
}

function CustomTooltipDist({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: DataItem }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #ebeef2',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: 12,
        boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
      }}
    >
      <div style={{ fontWeight: 700, color: d.fill, marginBottom: 4 }}>{d.level}</div>
      <div style={{ color: '#1a1a1a', fontVariantNumeric: 'tabular-nums' }}>
        {d.count.toLocaleString()} <span style={{ color: '#9ca3af' }}>({d.pct}%)</span>
      </div>
    </div>
  );
}

function CustomTooltipTimeline({
  active,
  payload,
  label,
}: {
  active?: boolean;
  label?: string;
  payload?: Array<{ name: string; value: number; fill: string; payload: TimelineBucket }>;
}) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + (p.value || 0), 0);
  const bucket = payload[0]?.payload;
  const fullDate = bucket
    ? new Date(bucket.ts).toLocaleString('ko-KR', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : label;
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #ebeef2',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: 12,
        boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
        minWidth: 120,
      }}
    >
      <div
        style={{
          fontWeight: 700,
          color: '#4b5563',
          marginBottom: 6,
          fontFamily: 'ui-monospace,"SF Mono",monospace',
        }}
      >
        {fullDate}
      </div>
      {payload
        .filter((p) => p.value > 0)
        .map((p) => (
          <div
            key={p.name}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              color: '#4b5563',
              marginBottom: 2,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 2,
                  background: p.fill,
                  display: 'inline-block',
                }}
              />
              {p.name}
            </span>
            <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: '#1a1a1a' }}>
              {p.value.toLocaleString()}
            </span>
          </div>
        ))}
      <div
        style={{
          borderTop: '1px solid #ebeef2',
          marginTop: 6,
          paddingTop: 6,
          display: 'flex',
          justifyContent: 'space-between',
          fontWeight: 700,
        }}
      >
        <span style={{ color: '#9ca3af' }}>합계</span>
        <span style={{ color: '#1a1a1a', fontVariantNumeric: 'tabular-nums' }}>
          {total.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function renderLegend(props: {
  payload?: Array<{ value: string; color?: string; payload: DataItem }>;
}) {
  const { payload } = props;
  if (!payload) return null;
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px 14px',
        justifyContent: 'center',
        paddingTop: 4,
      }}
    >
      {payload.map((entry) => (
        <span
          key={entry.value}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 11,
            fontWeight: 700,
            color: '#4b5563',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: entry.color ?? '#ccc',
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          {entry.value}
          <span style={{ color: '#9ca3af', fontFamily: 'ui-monospace,"SF Mono",monospace' }}>
            {entry.payload.pct}%
          </span>
        </span>
      ))}
    </div>
  );
}

export function LevelChart({ metrics, timelineData, loading }: Props) {
  const [mode, setMode] = useState<'distribution' | 'timeline'>('distribution');
  const [subType, setSubType] = useState<'bar' | 'pie'>('bar');

  if (loading) {
    return (
      <div className="chart-wrap">
        <div className="chart-title" style={{ alignItems: 'center' }}>
          <div className="skeleton skeleton-chart-tabs" />
          <span style={{ flex: 1 }} />
        </div>
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 6,
            padding: '8px 16px 4px',
            minHeight: 0,
          }}
        >
          {[55, 80, 40, 65, 90, 50, 75, 45, 70, 60].map((h, i) => (
            <div key={i} className="skeleton skeleton-chart-bar" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '6px 16px 0',
            gap: 8,
          }}
        >
          {[48, 36, 42, 38].map((w, i) => (
            <div key={i} className="skeleton skeleton-label" style={{ width: w, height: 9 }} />
          ))}
        </div>
      </div>
    );
  }

  if (metrics.total === 0) {
    return <div className="chart-wrap chart-empty">표시할 데이터가 없습니다</div>;
  }

  const total = metrics.total || 1;
  const distData: DataItem[] = LEVEL_META.map(({ key, label, fill }) => {
    const count = metrics[key as keyof KpiMetrics] as number;
    return { level: label, count, fill, pct: ((count / total) * 100).toFixed(1) };
  });

  return (
    <div className="chart-wrap">
      {/* ---- Header ---- */}
      <div className="chart-title" style={{ alignItems: 'center' }}>
        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 2,
            background: 'var(--bg-2)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-pill)',
            padding: 2,
          }}
        >
          <button
            onClick={() => setMode('distribution')}
            style={{
              background: mode === 'distribution' ? '#fff' : 'transparent',
              border: mode === 'distribution' ? '1px solid var(--border)' : '1px solid transparent',
              borderRadius: 'var(--radius-pill)',
              padding: '3px 10px',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 700,
              color: mode === 'distribution' ? 'var(--text-0)' : 'var(--text-1)',
              boxShadow: mode === 'distribution' ? 'var(--shadow-card)' : 'none',
              transition: 'all 120ms',
              whiteSpace: 'nowrap',
            }}
          >
            레벨 분포
          </button>
          <button
            onClick={() => setMode('timeline')}
            style={{
              background: mode === 'timeline' ? '#fff' : 'transparent',
              border: mode === 'timeline' ? '1px solid var(--border)' : '1px solid transparent',
              borderRadius: 'var(--radius-pill)',
              padding: '3px 10px',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 700,
              color: mode === 'timeline' ? '#965d00' : 'var(--text-1)',
              boxShadow: mode === 'timeline' ? 'var(--shadow-card)' : 'none',
              transition: 'all 120ms',
              whiteSpace: 'nowrap',
            }}
          >
            시간대별
          </button>
        </div>

        {/* Sub-toggle: bar/pie (distribution mode only) */}
        {mode === 'distribution' && (
          <div style={{ display: 'flex', gap: 2, marginLeft: 6 }}>
            {(['bar', 'pie'] as const).map((t) => (
              <button
                key={t}
                aria-label={t === 'bar' ? '막대 차트' : '파이 차트'}
                aria-pressed={subType === t}
                onClick={() => setSubType(t)}
                style={{
                  background: subType === t ? 'var(--brand-softer)' : 'transparent',
                  border: subType === t ? '1px solid rgba(245,145,0,0.3)' : '1px solid transparent',
                  borderRadius: 5,
                  padding: '3px 6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {t === 'bar' ? (
                  <BarIcon active={subType === 'bar'} />
                ) : (
                  <PieIcon active={subType === 'pie'} />
                )}
              </button>
            ))}
          </div>
        )}

        <span style={{ flex: 1 }} />
      </div>

      {/* ---- Chart body ---- */}
      <div style={{ flex: 1, minHeight: 0, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          {mode === 'timeline' ? (
            <BarChart
              data={timelineData}
              margin={{ top: 8, right: 8, bottom: 4, left: 4 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ebeef2" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{
                  fontSize: 10,
                  fill: '#9ca3af',
                  fontFamily: 'ui-monospace,"SF Mono",monospace',
                }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              />
              <Tooltip
                content={<CustomTooltipTimeline />}
                cursor={{ fill: 'rgba(245,145,0,0.06)' }}
              />
              {LEVEL_META.map(({ key, label, fill }) => (
                <Bar
                  key={key}
                  dataKey={key}
                  name={label}
                  stackId="a"
                  fill={fill}
                  radius={key === 'unknown' ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                  maxBarSize={60}
                />
              ))}
            </BarChart>
          ) : subType === 'bar' ? (
            <BarChart data={distData} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ebeef2" vertical={false} />
              <XAxis
                dataKey="level"
                tick={{
                  fontSize: 11,
                  fontWeight: 700,
                  fill: '#9ca3af',
                  fontFamily: 'ui-monospace,"SF Mono",monospace',
                }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                width={68}
                tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              />
              <Tooltip content={<CustomTooltipDist />} cursor={{ fill: 'rgba(245,145,0,0.06)' }} />
              <defs>
                {distData.map((entry) => (
                  <linearGradient
                    key={entry.level}
                    id={`grad-${entry.level}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={entry.fill} stopOpacity={0.85} />
                    <stop offset="100%" stopColor={entry.fill} stopOpacity={0.15} />
                  </linearGradient>
                ))}
              </defs>
              <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={80}>
                {distData.map((entry) => (
                  <Cell key={entry.level} fill={`url(#grad-${entry.level})`} />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <PieChart>
              <Pie
                data={distData}
                dataKey="count"
                nameKey="level"
                cx="50%"
                cy="45%"
                innerRadius="38%"
                outerRadius="62%"
                paddingAngle={2}
              >
                {distData.map((entry) => (
                  <Cell key={entry.level} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltipDist />} />
              <Legend content={renderLegend as never} />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
