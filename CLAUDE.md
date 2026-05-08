# Cupix Log Dashboard — Claude Context

Cupix R&D Frontend Technical Assessment. 25,000행 로그 분석 대시보드.

## Rules (매 세션 항상 적용)

### 토큰 절약
- 파일은 태스크에 직접 필요한 것만 읽음. "파악용" 전체 탐색 금지.
- 큰 파일은 필요한 범위만 읽음 (view_range / grep / 라인 참조).
- 이미 컨텍스트에 있는 파일 재읽기 금지.
- 독립적 툴 호출은 병렬로 묶음.
- 응답은 태스크를 완전히 해결하는 최소 길이. 불필요한 요약·마무리 인사 없음.

### 코드 변경 후 의무
- store / component / hook 변경 시 `tsc -b` 실행.
- 타입 오류 발생 시 즉시 `/bug-note` 기록 후 수정.

### 버그 발견 워크플로
1. 버그 발견 → `/bug-note` 슬래시 커맨드로 `.claude/notes/bugs.md`에 `BUG_OPEN` 상태로 기록
2. 수정 완료 → 해당 항목 `BUG_RESOLVED`로 업데이트
3. `grep BUG_OPEN .claude/notes/bugs.md`로 미해결 항목 수시 확인

### 세션 종료 전 의무 (Docs 업데이트)
- `DEVELOPMENT_LOG.md` — 해당 세션 항목 추가 (날짜, 작업 내용, 발생한 버그)
- `AI_RECORDS.md` — 주요 프롬프트·결정 이력 추가

---

## Stack
React 18 · Vite 5 · TypeScript strict · Zustand · @tanstack/react-virtual · Recharts · Vitest

## Commands
```
npm run dev      # http://localhost:5173
npm test         # Vitest (src/lib/__tests__/)
npm run build    # dist/
tsc -b           # 타입 체크 단독 실행
```

## Key constraints
- `normalizeLogs()` — 로드 시 1회, 이후 불변. 재정규화 없음.
- 필터 결과 = `number[]` 인덱스만. 행 객체 복제 금지.
- `raw_metadata` = `Map<rowKey, string>` 별도. logStore에 포함 금지 (~50MB).
- 폐기 정책: id 누락 OR timestamp 파싱 실패만. fallback 0 금지.

## Key files
| 경로 | 역할 |
|---|---|
| `src/types/log.types.ts` | LogLevel, NormalizedLog, FilterState |
| `src/lib/normalizeLog.ts` | 정규화 + 통계 (단위 테스트 대상) |
| `src/store/filterStore.ts` | keyword, levels, dateFrom, dateTo |
| `src/store/logStore.ts` | logs[], metadata Map, stats, status |
| `src/hooks/useFilteredLogs.ts` | → number[] (useMemo + useDeferredValue) |
| `src/hooks/useKpiMetrics.ts` | → KpiMetrics (useMemo) |
| `src/components/FilterBar.tsx` | 검색 + 레벨 칩 + 날짜 (filteredCount prop 필수) |

## Bug tracking
`.claude/notes/bugs.md` — BUG-N 형식. `/bug-note` 슬래시 커맨드로 추가.
새 버그 발견 즉시 기록. `tsc -b` 실패 = 버그 기록 의무.

## Docs (제출용, 세션마다 업데이트)
- `DEVELOPMENT_LOG.md` — 작업 시간, 의사결정, 세션 이력
- `AI_RECORDS.md` — 도구, 환경, 프롬프트 이력
- `README.md` — 아키텍처, 성능 최적화 전략

## Auto-check
`scripts/dev-check.ps1` — headless claude로 tsc + vitest 자동 실행.
수동: `.\scripts\dev-check.ps1`
