import { useRef, useEffect, useMemo, useState } from 'react';
import { Table, Input, Button, Space, Tag } from 'antd';
import type { ColumnsType, FilterDropdownProps } from 'antd/es/table/interface';
import type { FilterValue } from 'antd/es/table/interface';
import { useLogStore } from '@/store/logStore';
import { highlightMessage } from '@/lib/highlightMessage';
import type { NormalizedLog, LogLevel } from '@/types/log.types';
import type { NormalizationStats } from '@/lib/normalizeLog';

interface Props {
  filteredIndexes: number[];
  onRowClick: (rowKey: string) => void;
  selectedRowKey: string | null;
  stats?: NormalizationStats | null;
}

const LEVELS: LogLevel[] = ['INFO', 'WARN', 'ERROR', 'UNKNOWN'];

const LEVEL_COLORS: Record<LogLevel, string> = {
  INFO: '#1a7a4a',
  WARN: '#e6c800',
  ERROR: '#d63a3a',
  UNKNOWN: '#8a93a0',
};

const LEVEL_BG: Record<LogLevel, string> = {
  INFO: 'rgba(26, 122, 74, 0.10)',
  WARN: 'rgba(230, 200, 0, 0.15)',
  ERROR: 'rgba(214, 58, 58, 0.10)',
  UNKNOWN: 'rgba(138, 147, 160, 0.10)',
};

const SearchIcon = ({ active }: { active: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    width="13"
    height="13"
    fill="none"
    stroke={active ? 'var(--brand)' : 'var(--text-2)'}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    role="img"
    aria-label="검색 필터"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

function makeColumnSearch(
  key: 'id' | 'message',
  placeholder: string,
  onSearch: (val: string) => void,
) {
  return {
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }: FilterDropdownProps) => (
      <div style={{ padding: 10 }} onKeyDown={(e) => e.stopPropagation()}>
        <Input
          autoFocus
          placeholder={placeholder}
          value={selectedKeys[0] as string}
          onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => {
            confirm();
            onSearch(String(selectedKeys[0] ?? ''));
          }}
          style={{ marginBottom: 8, display: 'block', width: 220 }}
        />
        <Space>
          <Button
            type="primary"
            size="small"
            style={{ width: 72 }}
            onClick={() => {
              confirm();
              onSearch(String(selectedKeys[0] ?? ''));
            }}
          >
            검색
          </Button>
          <Button
            size="small"
            style={{ width: 72 }}
            onClick={() => {
              clearFilters?.();
              confirm();
              onSearch('');
            }}
          >
            초기화
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered: boolean) => <SearchIcon active={filtered} />,
    onFilter: (value: unknown, record: NormalizedLog) =>
      String(record[key]).toLowerCase().includes(String(value).toLowerCase()),
  };
}

export function LogTable({ filteredIndexes, onRowClick, selectedRowKey, stats }: Props) {
  const logs = useLogStore((s) => s.logs);

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(400);
  const [columnFilters, setColumnFilters] = useState<Record<string, FilterValue | null>>({});
  const [messageSearch, setMessageSearch] = useState('');
  const [idSearch, setIdSearch] = useState('');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const calc = () => {
      const top = el.getBoundingClientRect().top;
      // viewport 하단까지 - title(34) - toolbar(42) - antd header(39) - 여백(10)
      setScrollY(Math.max(200, window.innerHeight - top - 125));
    };
    const ro = new ResizeObserver(calc);
    ro.observe(document.documentElement);
    window.addEventListener('resize', calc);
    calc();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', calc);
    };
  }, []);

  const data = useMemo(() => filteredIndexes.map((i) => logs[i]), [filteredIndexes, logs]);

  const errorCount = useMemo(() => data.filter((l) => l.level === 'ERROR').length, [data]);

  const columns: ColumnsType<NormalizedLog> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 140,
      ellipsis: true,
      ...makeColumnSearch('id', 'ID 검색', setIdSearch),
      render: (id: string) => (
        <span
          style={{
            fontFamily: 'ui-monospace,"SF Mono",monospace',
            fontSize: 13,
            color: 'var(--text-1)',
          }}
        >
          {idSearch ? highlightMessage(id, idSearch) : id}
        </span>
      ),
    },
    {
      title: 'Timestamp',
      dataIndex: 'timestampDisplay',
      width: 190,
      sorter: (a: NormalizedLog, b: NormalizedLog) => a.timestamp - b.timestamp,
      render: (display: string) => (
        <span
          style={{
            fontFamily: 'ui-monospace,"SF Mono",monospace',
            fontSize: 13,
            color: 'var(--text-1)',
          }}
        >
          {display}
        </span>
      ),
    },
    {
      title: 'Level',
      dataIndex: 'level',
      width: 120,
      filters: LEVELS.map((l) => ({ text: l, value: l })),
      filterSearch: true,
      onFilter: (value: unknown, record: NormalizedLog) => record.level === value,
      render: (level: LogLevel) => (
        <Tag
          style={{
            background: LEVEL_BG[level],
            borderColor: LEVEL_COLORS[level],
            color: '#1a1a1a',
            fontWeight: 700,
            fontSize: 11.5,
            letterSpacing: 0.3,
          }}
        >
          {level}
        </Tag>
      ),
    },
    {
      title: 'Message',
      dataIndex: 'message',
      width: 650,
      ellipsis: true,
      ...makeColumnSearch('message', '메시지 검색', setMessageSearch),
      render: (message: string) => (
        <span style={{ fontSize: 14, color: 'var(--text-0)' }}>
          {messageSearch ? highlightMessage(message, messageSearch) : message}
        </span>
      ),
    },
  ];

  return (
    <div ref={containerRef} className="log-table log-table-antd">
      <div className="log-section-title">이벤트 로그</div>
      <div className="log-toolbar">
        <span className="count">
          <strong>{data.length.toLocaleString()}</strong> events
          {errorCount > 0 && (
            <span>
              {' · '}
              <strong className="errcount">{errorCount.toLocaleString()}</strong> errors
            </span>
          )}
          {stats && (
            <>
              <span className="toolbar-sep" />
              <span className="toolbar-stat">
                중복 ID <strong>{stats.duplicateIds.toLocaleString()}</strong>
              </span>
              <span className="toolbar-sep" />
              <span className="toolbar-stat">
                레벨 누락 (UNKNOWN) <strong>{stats.missingLevel.toLocaleString()}</strong>
              </span>
              {stats.rejectedNoId + stats.rejectedBadTimestamp > 0 && (
                <>
                  <span className="toolbar-sep" />
                  <span className="toolbar-stat">
                    폐기{' '}
                    <strong>
                      {(stats.rejectedNoId + stats.rejectedBadTimestamp).toLocaleString()}
                    </strong>
                  </span>
                </>
              )}
            </>
          )}
        </span>
        <div className="right">
          <button
            type="button"
            onClick={() => {
              const rows = data.map(
                (l) => `${l.id}\t${l.timestampDisplay}\t${l.level}\t${l.message}`,
              );
              const blob = new Blob([rows.join('\n')], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'logs.tsv';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="11"
              height="11"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="m7 10 5 5 5-5" />
              <path d="M12 15V3" />
            </svg>
            Export
          </button>
        </div>
      </div>

      <Table<NormalizedLog>
        virtual
        size="small"
        dataSource={data}
        columns={columns}
        rowKey="rowKey"
        scroll={{ x: 1100, y: scrollY }}
        pagination={false}
        rowClassName={(record) => {
          const cls: string[] = [];
          if (record.level === 'ERROR') cls.push('row-error');
          if (record.rowKey === selectedRowKey) cls.push('row-selected');
          return cls.join(' ');
        }}
        onRow={(record) => ({
          onClick: () => onRowClick(record.rowKey),
        })}
        onChange={(_p, filters) => {
          setColumnFilters(filters as Record<string, FilterValue | null>);
          void _p;
          void columnFilters;
        }}
        locale={{ emptyText: '조건에 맞는 로그가 없습니다' }}
      />
    </div>
  );
}
