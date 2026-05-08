# QA 테스트 기록 — Cupix Log Dashboard

> 기준 문서: Cupix R&D Frontend Technical Assessment.pdf (12 pages)
> 최종 갱신: 2026-05-08 (Session 8)

---

## 범례

- ✅ PASS — 명세 완전 충족
- ⚠️ PARTIAL — 기능적으로 동작하나 명세 표현과 차이
- ❌ FAIL — 미구현 또는 오작동
- ➖ N/A — 해당 없음

---

## 1. Engineering Priorities 대조표

| # | 명세 항목 | 구현 내용 | 결과 | 비고 |
|---|---|---|---|---|
| EP-1 | **성능 최적화** — List Virtualization | antd Table `virtual` prop — 25,000행 dataSource, DOM 노드 ~23개만 렌더 | ✅ PASS | Session 8에서 Pagination → Virtual Scroll 복원 |
| EP-2 | **데이터 안정성** — 중복 ID, 필드 누락, 이상치 방어 | `rowKey` 합성 키로 중복 보존, level 누락→UNKNOWN, timestamp 파싱 실패→폐기, LOG--1 음수 ID 보존 | ✅ PASS | `normalizeLog.ts` + Vitest 9 케이스 |
| EP-3 | **메모리 관리** — raw_metadata 브라우저 메모리 누수 없이 처리 | `Map<rowKey, string>` 분리 저장, logStore 외부. 패널 오픈 시 on-demand 접근 | ✅ PASS | ~50MB raw data 메인 store 분리 |
| EP-4 | **UX 일관성** — Async States 동안 Skeleton UI | FilterBar·KpiCards(6장)·LogTable·LevelChart 전 컴포넌트 shimmer 스켈레톤 | ✅ PASS | 3초 로딩 중 레이아웃 안정 확인 |

---

## 2. Technology Stack 대조표

| # | 명세 항목 | 구현 | 결과 |
|---|---|---|---|
| TS-1 | Angular 또는 React, 클린 아키텍처 | React 18 + TypeScript strict, Zustand, 단방향 데이터 흐름 | ✅ PASS |
| TS-2 | fetch/axios, **3,000ms 지연** 반드시 적용 | `fetchLogs.ts` — `new Promise(r => setTimeout(r, 3000))` 후 fetch | ✅ PASS |
| TS-3 | 데이터셋 25,000건, 처리 중 시스템 응답성 유지 | 정규화 ~50ms (메인 스레드), 이후 불변 객체. 필터=인덱스만 | ✅ PASS |

---

## 3. Data Specification 대조표

| 필드 | 명세 요건 | 구현 | 결과 |
|---|---|---|---|
| `id` | 고유 키 처리 (중복·이상치 대응 필수) | `rowKey = id__tsMs__index` 합성 키, stats.duplicateIds 집계 | ✅ PASS |
| `timestamp` | ISO 8601, 기간 필터 기준 | `Date.parse()` → epoch ms, `dateFrom/dateTo` range 비교 | ✅ PASS |
| `level` | INFO/WARN/ERROR, 필드 누락 시 방어 처리 | 누락 → UNKNOWN, stats.missingLevel 집계, KPI 표시 | ✅ PASS |
| `message` | 키워드 검색 대상 | FilterBar debounce 검색 + antd column search | ✅ PASS |
| `raw_metadata` | ~2KB, 저장·메모리 최적화 | `Map<rowKey, string>` 별도 보관, on-demand 접근 | ✅ PASS |

---

## 4. Global Filters 대조표

| # | 명세 항목 | 구현 | 결과 |
|---|---|---|---|
| GF-1 | **키워드 검색** — 실시간, 2.5만 건 검색 중 UI 끊김 없음 | `debounce(300ms)` + `useDeferredValue`, antd column search | ✅ PASS |
| GF-2 | **레벨 필터** — Log Level (INFO/WARN/ERROR) | KPI 카드 클릭 (다중 선택), antd Level 컬럼 필터 | ✅ PASS |
| GF-3 | **기간 필터** — timestamp 기반, 특정 범위 선택 | 빠른 범위 (1H/6H/24H/7D) + datetime-local 직접 입력 | ✅ PASS |

---

## 5. List & Detail View 대조표

| # | 명세 항목 | 구현 | 결과 | 비고 |
|---|---|---|---|---|
| LV-1 | **Virtual Scroll List** — ID·시간·등급·메시지 고성능 그리드 | antd Table `virtual` prop, 25,000행 전체 dataSource, DOM ~23노드 | ✅ PASS | Session 8 복원 |
| LV-2 | **Detail Inspector** — 클릭 시 사이드 패널·raw_metadata 표시 | `DetailDrawer` (680px), Details + Raw JSON 탭 | ✅ PASS | |
| LV-3 | **Optimized Disclosure** — 상세 데이터 on-demand만 접근 | `getMetadata(rowKey)` 패널 오픈 시에만 호출 | ✅ PASS | |

---

## 6. KPIs & Visualization 대조표

| # | 명세 항목 | 구현 | 결과 |
|---|---|---|---|
| KV-1 | **실시간 KPI** — 현재 필터 기준 전체·등급별 건수 | TOTAL·INFO·WARN·ERROR·UNKNOWN·데이터 품질 6카드, filteredIndexes 기반 실시간 갱신 | ✅ PASS |
| KV-2 | **시각화 분석** — 필터 결과의 레벨 분포, Pie 또는 Bar | Bar·Pie 토글 + 시간대별 stacked bar (추가 구현) | ✅ PASS |

---

## 7. Submission Checklist 대조표

| # | 항목 | 상태 | 비고 |
|---|---|---|---|
| SC-1 | Project Bundle (ZIP) | ❌ 미생성 | 제출 전 ZIP 패키징 필요 |
| SC-2 | Development Log (Markdown) | ✅ 완료 | `DEVELOPMENT_LOG.md` |
| SC-3 | AI Records (Markdown) | ✅ 완료 | `AI_RECORDS.md` |
| SC-4 | Summary / README (Markdown) | ✅ 완료 | `README.md` |

---

## 8. QA 테스트 실행 결과

### Session 7 초기 테스트 (2026-05-08)

| ID | 테스트 항목 | 방법 | 결과 | 상세 |
|---|---|---|---|---|
| T01 | 초기 로딩 Skeleton UI | Chrome DevTools 스크린샷 | ✅ PASS | FilterBar·KPI 6장·테이블·차트 전 shimmer 확인 |
| T02 | 키워드 검색 "Node 5" | JS input event 주입 | ✅ PASS | 25,000→1,111건, KPI·차트 즉시 갱신 |
| T03 | ERROR 레벨 필터 (KPI 카드 클릭) | JS click | ✅ PASS | 7,795건만 표시, ERROR 카드 active 강조 |
| T04 | 멀티 레벨 필터 (INFO + WARN) | JS click × 2 | ✅ PASS | 15,953건 (7,888+8,065) |
| T05 | 필터 초기화 | reset 버튼 click | ✅ PASS | 25,000건 복원 |
| T06 | 빠른 날짜 범위 1H | JS click | ✅ PASS | 0건 (로그 기간 2026-05-03~04, 정상) |
| T07 | 빠른 날짜 범위 7D | JS click | ✅ PASS | 25,000건 모두 포함 |
| T08 | 행 클릭 → DetailDrawer 열기 | JS click (LOG-2) | ✅ PASS | ERROR 아이콘·태그, 선택 행 주황 테두리 |
| T09 | Raw JSON 탭 전환 | JS click | ✅ PASS | raw_metadata 표시, Copy 버튼 노출 |
| T10 | 키보드 →(다음 항목) | KeyboardEvent | ✅ PASS | LOG-2→LOG-3, 선택 행 동기화 |
| T11 | 키보드 ESC(닫기) | KeyboardEvent | ✅ PASS | drawer 즉시 제거 |
| T12 | Timestamp 컬럼 정렬 | JS click (th) | ✅ PASS | 오름차순 정렬 적용 |
| T13 | 시간대별 차트 전환 | JS click | ✅ PASS | stacked bar, x축 시간 레이블 |
| T14 | Pie 차트 전환 | JS click | ✅ PASS | 도넛 차트, 범례 % 표시 |
| T15 | Export (TSV 다운로드) | JS click + Blob mock | ✅ PASS | TSV Blob 생성 확인 |
| T16 | 데이터 품질 카드 수치 | JS DOM 읽기 | ✅ PASS | 중복 ID: 249, 레벨 누락: 1,252 |
| T17 | Vitest 단위 테스트 | `npm test` | ✅ PASS | 9/9 통과 (844ms) |
| T18 | TypeScript 컴파일 | `tsc -b` | ✅ PASS | 오류 0건 |
| T19 | 콘솔 오류 | DevTools console | ⚠️ 접근성 경고 | `datetime-local` input에 id/name 누락 |

### Session 7 발견 이슈

| ID | 항목 | 심각도 | 상태 |
|---|---|---|---|
| ISSUE-1 | Virtual Scroll → Pagination 대체 (EP-1, LV-1 명세 불일치) | Medium | **RESOLVED** (Session 8) |
| ISSUE-2 | `datetime-local` input id/name 누락 (접근성 경고) | Low | **RESOLVED** (Session 8) |
| ISSUE-3 | ZIP 번들 미생성 (SC-1) | Low | Open |

---

### Session 8 재테스트 (2026-05-08)

| ID | 테스트 항목 | 결과 | 변경 내용 |
|---|---|---|---|
| R01 | Virtual Scroll — DOM 렌더 노드 수 | ✅ PASS | 25,000 dataSource, DOM row count: **23** (페이지네이션 제거) |
| R02 | Virtual Scroll — 전체 이벤트 카운트 | ✅ PASS | toolbar `25,000 events` 표시 확인 |
| R03 | 페이지네이션 UI 제거 | ✅ PASS | `<Pagination>` 컴포넌트 없음 확인 |
| R04 | Skeleton UI 정상 표시 | ✅ PASS | 리로드 후 3초간 shimmer 전 컴포넌트 표시 |
| R05 | datetime-local id/name 속성 | ✅ PASS | `id="date-from"`, `id="date-to"` 적용 |
| R06 | TypeScript 컴파일 | ✅ PASS | `tsc -b` 오류 0건 |

---

### Session 9 — ESLint · Prettier · axe 통과 (2026-05-08)

#### 도구 설정

| 도구 | 설정 파일 | 버전 |
|---|---|---|
| ESLint | `eslint.config.js` (flat config) | 10.3.0 |
| Prettier | `.prettierrc` | 3.8.3 |
| Lighthouse axe | Chrome DevTools MCP snapshot 모드 | 13.2.0 |

#### ESLint 수정 내역

| # | 파일 | 규칙 | 수정 내용 |
|---|---|---|---|
| E01 | `DetailDrawer.tsx:60` | `no-useless-escape` | regex `\[` → `[` |
| E02 | `DetailDrawer.tsx:121` | `react-hooks/set-state-in-effect` | `useEffect(setTab)` → `prevRowKey` state 비교 (렌더 중 조정 패턴) |
| E03 | `FilterBar.tsx:54` | `react-hooks/purity` | 이벤트 핸들러 내 `Date.now()` — eslint-disable 주석 (false positive) |
| E04 | `App.tsx:50` | unused directive | `// eslint-disable-next-line no-console` 위치 조정 + `no-console: warn` 규칙 추가 |

#### Prettier 포맷 결과

- 16개 파일 자동 포맷 (singleQuote, printWidth: 100, trailingComma: all)
- Vite 캐시 오염(`?t=1778248218982`) 발생 → `node_modules/.vite` 삭제 + 파일 touch 로 HMR 강제 재처리

#### Lighthouse axe 수정 내역

| # | 감사 항목 | 수정 전 | 수정 내용 |
|---|---|---|---|
| A01 | `landmark-one-main` | workspace `<div>` | `App.tsx` workspace div → `<main>` 랜드마크 |
| A02 | `meta-description` | 없음 | `index.html`에 meta description 추가 |
| A03 | `aria-allowed-attr` | Total 카드 `role="button"` + `aria-checked` | `aria-checked={isFilterable ? isActive : undefined}` |
| A04 | `button-name` | LevelChart bar/pie 아이콘 버튼 | `aria-label="막대 차트"` / `"파이 차트"` + `aria-pressed` 추가 |
| A05 | `aria-command-name` | `SearchIcon` SVG (antd 필터 트리거) | SVG에 `role="img" aria-label="검색 필터"` |
| A06 | `color-contrast` (accent) | `#ff9801` 2.0:1 (소형 텍스트) | `#965d00` **4.96:1** ✅ |
| A07 | `color-contrast` (kpi-total value) | `#ff9801` 2.0:1 (30px 대형) | `--brand-700` `#c46e00` **3.48:1** ✅ |
| A08 | `color-contrast` (kpi-label 외) | `--text-2` `#9ca3af` 2.5:1 | `--text-1` `#4b5563` **6.7:1** ✅ (kpi-label, kpi-pct, kpi-foot, kpi-quality-stat-label, toolbar count, toolbar-stat) |
| A09 | `color-contrast` (chart 탭) | `--text-2` 2.5:1, `--brand` 2.0:1 | 비활성 `--text-1`, 활성 timeline `#965d00` **4.96:1** ✅ |

#### Lighthouse 점수 변화

| 단계 | Accessibility | Best Practices | 비고 |
|---|---|---|---|
| Session 8 이전 | 93 | 100 | 초기 스냅샷 (로드 완료 후) |
| A01~A05 적용 후 | 96 | 100 | ARIA + 랜드마크 수정 |
| A06~A09 적용 후 | **100** | **100** | 색상 대비 전면 개선 |

#### Session 9 테스트 결과

| ID | 테스트 항목 | 결과 |
|---|---|---|
| S01 | ESLint `src/` 전체 | ✅ PASS — 0 errors, 0 warnings |
| S02 | Prettier `src/` 전체 | ✅ PASS — All files use Prettier code style |
| S03 | TypeScript `tsc -b` | ✅ PASS — 0 errors |
| S04 | Vitest 단위 테스트 | ✅ PASS — 9/9 (Session 8 기준 유지) |
| S05 | Lighthouse Accessibility | ✅ **100** |
| S06 | Lighthouse Best Practices | ✅ **100** |
| S07 | 비접근성 잔여 항목 | ➖ `robots-txt`, `llms-txt` — SEO/Agentic 카테고리, 내부 도구 해당 없음 |

---

## 9. 종합 평가 (Session 9 기준)

| 영역 | 항목 수 | PASS | PARTIAL | FAIL |
|---|---|---|---|---|
| Engineering Priorities | 4 | 4 | 0 | 0 |
| Technology Stack | 3 | 3 | 0 | 0 |
| Data Specification | 5 | 5 | 0 | 0 |
| Global Filters | 3 | 3 | 0 | 0 |
| List & Detail View | 3 | 3 | 0 | 0 |
| KPIs & Visualization | 2 | 2 | 0 | 0 |
| Submission Checklist | 4 | 3 | 0 | 1 |
| **합계** | **24** | **23 (95.8%)** | **0** | **1 (4.2%)** |

> **잔여 미흡**: ZIP 번들 미생성 (SC-1) — 제출 전 패키징 필요.
> **추가 구현 (명세 외)**: 시간대별 타임라인 차트, 데이터 품질 KPI 카드, 다중 레벨 필터, 컬럼별 검색, Export TSV.
> **코드 품질 (Session 9 추가)**: ESLint 0 errors, Prettier 포맷 완료, Lighthouse Accessibility 100 / Best Practices 100.
