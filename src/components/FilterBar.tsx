import { useCallback, useEffect, useRef, useState } from 'react';
import { DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useFilterStore } from '@/store/filterStore';

const QUICK_RANGES = [
  { id: '1h', label: '1H', ms: 60 * 60 * 1000 },
  { id: '6h', label: '6H', ms: 6 * 60 * 60 * 1000 },
  { id: '24h', label: '24H', ms: 24 * 60 * 60 * 1000 },
  { id: '7d', label: '7D', ms: 7 * 24 * 60 * 60 * 1000 },
] as const;


interface Props {
  loading?: boolean;
}

export function FilterBar({ loading }: Props) {
  const keyword = useFilterStore((s) => s.keyword);
  const dateFrom = useFilterStore((s) => s.dateFrom);
  const dateTo = useFilterStore((s) => s.dateTo);
  const setKeyword = useFilterStore((s) => s.setKeyword);
  const setDateRange = useFilterStore((s) => s.setDateRange);
  const reset = useFilterStore((s) => s.reset);

  const [inputValue, setInputValue] = useState(keyword);
  const [quickRange, setQuickRange] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleKeyword = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => setKeyword(val), 300);
    },
    [setKeyword],
  );

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  const applyQuickRange = (id: string, ms: number) => {
    const to = Date.now(); // eslint-disable-line react-hooks/purity
    setQuickRange(id);
    setDateRange(to - ms, to);
  };

  const handleReset = () => {
    setInputValue('');
    setQuickRange(null);
    reset();
  };

  if (loading) {
    return (
      <div className="filter-bar">
        <div className="skeleton skeleton-filter-input" style={{ maxWidth: 400 }} />
        <span className="filter-divider" />
        <div style={{ display: 'flex', gap: 4 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ width: 36, height: 28, borderRadius: 6 }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, marginLeft: 'auto', alignItems: 'center' }}>
          <div className="skeleton skeleton-filter-input" style={{ width: 168, flex: 'none' }} />
          <div className="skeleton skeleton-label" style={{ width: 10, height: 10 }} />
          <div className="skeleton skeleton-filter-input" style={{ width: 168, flex: 'none' }} />
          <div className="skeleton skeleton-filter-btn" />
        </div>
      </div>
    );
  }

  return (
    <div className="filter-bar">
      <div className="search">
        <svg
          className="search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="search"
          placeholder="메시지 검색..."
          value={inputValue}
          onChange={handleKeyword}
          aria-label="키워드 검색"
        />
      </div>

      <span className="filter-divider" />

      <div className="quick-ranges" role="group" aria-label="빠른 시간 범위">
        {QUICK_RANGES.map((q) => (
          <button
            key={q.id}
            type="button"
            className={quickRange === q.id ? 'on' : ''}
            onClick={() => applyQuickRange(q.id, q.ms)}
          >
            {q.label}
          </button>
        ))}
      </div>

      <div className="dates">
        <DatePicker
          showTime={{ format: 'HH:mm' }}
          format="YYYY-MM-DD HH:mm"
          value={dateFrom ? dayjs(dateFrom) : null}
          onChange={(d: Dayjs | null) => {
            setQuickRange(null);
            setDateRange(d ? d.valueOf() : null, dateTo);
          }}
          placeholder="시작 시간"
          allowClear
          size="small"
          aria-label="시작 시간"
        />
        <span className="date-sep">~</span>
        <DatePicker
          showTime={{ format: 'HH:mm' }}
          format="YYYY-MM-DD HH:mm"
          value={dateTo ? dayjs(dateTo) : null}
          onChange={(d: Dayjs | null) => {
            setQuickRange(null);
            setDateRange(dateFrom, d ? d.valueOf() : null);
          }}
          placeholder="종료 시간"
          allowClear
          size="small"
          aria-label="종료 시간"
        />
        <button type="button" className="reset" onClick={handleReset}>
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          초기화
        </button>
      </div>
    </div>
  );
}
