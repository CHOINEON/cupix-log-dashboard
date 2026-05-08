# Cupix Log Dashboard — 버그 & 이슈 기록

> `/bug-note` 슬래시 커맨드로 항목을 추가한다.
> 같은 문제가 반복되지 않도록, 원인과 재발 방지 규칙을 반드시 기록한다.

## 상태 마커 (grep 가능)
- `BUG_OPEN` — 미해결
- `BUG_RESOLVED` — 해결 완료
- `BUG_WONTFIX` — 수정 불필요 (이유 기재)

각 항목 **해결:** 란에 위 마커 중 하나를 접두사로 붙인다. 예: `BUG_RESOLVED — filterStore 수정 완료`.

---
### BUG-1: filterStore keyword/levels 필드 누락 + FilterBar filteredCount prop 불일치
**날짜:** 2026-05-08
**증상:** `useFilteredLogs.ts`가 `filterStore`에서 존재하지 않는 `s.keyword`, `s.levels`에 접근. `FilterBar`는 `filteredCount` prop 없이 선언됐으나 `App.tsx`에서 전달. TypeScript strict 모드 컴파일 오류. 키워드 검색 입력 UI 및 레벨 필터 칩 UI 통째 누락.
**원인:** `filterStore.ts` 구현 시 `log.types.ts`의 `FilterState` 인터페이스(keyword, levels, dateFrom, dateTo 4개 필드)를 참조하지 않고 날짜 필드만 독립적으로 작성. `FilterBar.tsx` 구현 시 날짜 필터만 완성하고 키워드·레벨 UI 미구현 상태로 커밋. App.tsx에서 전달하는 `filteredCount` prop과 컴포넌트 선언 불일치.
**해결:** BUG_RESOLVED — `filterStore.ts`에 `keyword: string`, `levels: ReadonlySet<LogLevel>`, `setKeyword()`, `toggleLevel()` 추가 및 `reset()` 업데이트. `FilterBar.tsx`에 `filteredCount` prop, 300ms debounce 키워드 입력, 레벨 칩 4개(INFO/WARN/ERROR/UNKNOWN) 추가.
**재발 방지:**
1. Store 구현 시 해당 타입 정의(`FilterState` 등)를 먼저 열고 모든 필드가 구현됐는지 대조 확인.
2. 컴포넌트 작성 후 부모(App.tsx)가 전달하는 props와 선언 일치 여부 `tsc -b`로 즉시 검증.
3. 기능 단위(검색, 레벨 필터, 날짜 필터)별로 구현 완료 체크리스트 작성 후 커밋.
**관련 파일:** `src/store/filterStore.ts`, `src/components/FilterBar.tsx`, `src/hooks/useFilteredLogs.ts`, `src/types/log.types.ts`

---
### BUG-2: App.tsx FilterBar filteredCount prop 미전달
**날짜:** 2026-05-08
**증상:** `TypeError: Cannot read properties of undefined (reading 'toLocaleString')` — `FilterBar.tsx:142`. 화면 전체 크래시.
**원인:** `App.tsx`의 `<FilterBar />` 호출에 `filteredCount` prop 누락. BUG-1 해결 시 `FilterBar.tsx`에 prop 선언은 추가됐으나 `App.tsx` 호출부 업데이트 누락.
**해결:** BUG_RESOLVED — `App.tsx:115` → `<FilterBar filteredCount={filteredIndexes.length} />` 로 수정.
**재발 방지:**
1. 컴포넌트 props 추가 시 모든 사용처(`App.tsx` 등) 동시에 업데이트.
2. `tsc -b` 로 전체 타입 오류 즉시 검증.
**관련 파일:** `src/App.tsx`, `src/components/FilterBar.tsx`

---
