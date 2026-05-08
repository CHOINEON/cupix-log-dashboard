import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfigProvider } from 'antd';
import { fetchLogs } from '@/lib/fetchLogs';
import { normalizeLogs } from '@/lib/normalizeLog';
import { useLogStore } from '@/store/logStore';
import { FilterBar } from '@/components/FilterBar';
import { KpiCards } from '@/components/KpiCards';
import { LevelChart } from '@/components/LevelChart';
import { LogTable } from '@/components/LogTable';
import { DetailDrawer } from '@/components/DetailDrawer';
import { useFilteredIndexes } from '@/hooks/useFilteredLogs';
import { useKpiMetrics } from '@/hooks/useKpiMetrics';
import { useTimelineData } from '@/hooks/useTimelineData';

export default function App() {
  const status = useLogStore((s) => s.status);
  const error = useLogStore((s) => s.error);
  const stats = useLogStore((s) => s.stats);
  const logs = useLogStore((s) => s.logs);
  const setLoading = useLogStore((s) => s.setLoading);
  const setReady = useLogStore((s) => s.setReady);
  const setError = useLogStore((s) => s.setError);

  const filteredIndexes = useFilteredIndexes();
  const metrics = useKpiMetrics(filteredIndexes);
  const timelineData = useTimelineData(filteredIndexes);
  const loading = status === 'loading' || status === 'idle';

  const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null);

  const selectedPosition = useMemo(() => {
    if (!selectedRowKey) return -1;
    return filteredIndexes.findIndex((i) => logs[i]?.rowKey === selectedRowKey);
  }, [selectedRowKey, filteredIndexes, logs]);

  const handleNavDrawer = useCallback(
    (dir: number) => {
      const next = selectedPosition + dir;
      if (next < 0 || next >= filteredIndexes.length) return;
      setSelectedRowKey(logs[filteredIndexes[next]].rowKey);
    },
    [selectedPosition, filteredIndexes, logs],
  );

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading();
      try {
        const data = await fetchLogs(controller.signal);
        const result = normalizeLogs(data);
        setReady(result.logs, result.metadataMap, result.stats);
        console.info('[logs] normalization stats', result.stats); // eslint-disable-line no-console
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : String(e));
      }
    };
    void load();
    return () => controller.abort();
  }, [setLoading, setReady, setError]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59100',
          colorLink: '#f59100',
          colorLinkHover: '#e07f00',
          colorLinkActive: '#c46e00',
          colorBgContainer: '#ffffff',
          colorBorder: '#ebeef2',
          borderRadius: 6,
          fontFamily:
            "'Manrope','Pretendard',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
          fontSize: 13,
        },
        components: {
          Table: {
            headerBg: '#f6f7f9',
            rowHoverBg: '#f0f2f5',
            headerColor: '#9ca3af',
            borderColor: '#ebeef2',
          },
        },
      }}
    >
      <div className="app">
        {/* ---- Topbar ---- */}
        <header className="topbar">
          <div className="brand">
            <img className="brand-logo" src={`${import.meta.env.BASE_URL}cupix-logo.png`} alt="CUPIX" />
            <span className="brand-divider" />
            <span className="product-name">
              로그 <span className="accent">대시보드</span>
            </span>
          </div>
          <div className="spacer" />
        </header>

        {/* ---- Workspace ---- */}
        <main className="workspace">
          {status === 'error' && (
            <div className="error-banner" role="alert">
              데이터 로드 실패: {error}
              <button type="button" onClick={() => window.location.reload()}>
                다시 시도
              </button>
            </div>
          )}

          <FilterBar loading={loading} />

          <KpiCards metrics={metrics} loading={loading} stats={stats} />

          <div className="body-row">
            {loading ? (
              <div className="log-table-skeleton">
                <div className="skeleton skeleton-row" style={{ height: 38, opacity: 0.7 }} />
                {Array.from({ length: 13 }).map((_, i) => (
                  <div key={i} className="skeleton skeleton-row" />
                ))}
              </div>
            ) : (
              <LogTable
                filteredIndexes={filteredIndexes}
                onRowClick={setSelectedRowKey}
                selectedRowKey={selectedRowKey}
                stats={stats}
              />
            )}
            <LevelChart metrics={metrics} timelineData={timelineData} loading={loading} />
          </div>
        </main>

        <DetailDrawer
          rowKey={selectedRowKey}
          onClose={() => setSelectedRowKey(null)}
          position={selectedPosition}
          total={filteredIndexes.length}
          onNav={handleNavDrawer}
        />
      </div>
    </ConfigProvider>
  );
}
