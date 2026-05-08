# Cupix Log Dashboard

25,000행 로그 데이터 분석 대시보드. Cupix R&D Frontend Technical Assessment 제출용.

> **Stack** React 18 · Vite 5 · TypeScript strict · Zustand · antd · Recharts · Vitest

---

## Quickstart

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest 단위 테스트 (9건)
npm run build    # 프로덕션 번들
```

`logs.json` → `public/logs.json` 위치, `/logs.json`으로 fetch.

---

## 구현 기능 전체 목록

### 1. 데이터 정규화 · 방어 로직

> 명세 Engineering Priority: **"비정형 데이터에 대한 방어 로직 구축"**

`src/lib/normalizeLog.ts` — 로드 시 1회 실행, 이후 불변.

| 케이스 | 처리 |
|---|---|
| 중복 ID (249건) | `rowKey = id__tsMs__index` 합성키로 보존. 폐기하지 않음 |
| `level` 누락 (1,252건, 5%) | `UNKNOWN` 버킷 분류 |
| `LOG--1` 음수 ID | 정상 처리 (id 형식 제약 없음) |
| `timestamp` 파싱 실패 | **명시 폐기** + `stats.rejectedBadTimestamp` 카운트 |
| `id` 누락 | **명시 폐기** + `stats.rejectedNoId` 카운트 |

- 폐기된 행은 fallback 값으로 살리지 않고 stats에 기록 → UI 상단 노출
- Vitest 단위 테스트 9건: 위 모든 경로 커버

---

### 2. 데이터 품질 KPI 카드

> 명세 Engineering Priority: **"데이터 안정성 — 중복·누락·이상치 방어"** 시각화

- 대시보드 KPI 행에 **"데이터 품질"** 전용 카드 배치
- 중복 ID / 레벨 누락 건수를 색상 코드(정상 = 초록 / 비정상 = 빨강)로 즉시 인지
- 로딩 중엔 동일 위치에 Skeleton 카드 표시

---

### 3. Skeleton UI — 비동기 로딩 상태

> 명세 Engineering Priority: **"Skeleton UI 활용, 높은 시각적 안정성"**

3,000ms 강제 지연 동안 빈 화면 없음. 영역별 개별 Skeleton:

| 영역 | Skeleton |
|---|---|
| KPI 카드 6장 | 아이콘·숫자·퍼센트 플레이스홀더 |
| 로그 테이블 | 14행 행 플레이스홀더 |
| 차트 | 전체 영역 Skeleton 블록 |

---

### 4. 필터링 — 3종 복합 필터

| 필터 | 구현 |
|---|---|
| 키워드 검색 | 300ms debounce + `useDeferredValue` → 입력 응답성 유지 |
| 레벨 필터 | KPI 카드 클릭 (INFO/WARN/ERROR/UNKNOWN 다중 선택 가능) |
| 날짜 범위 | `datetime-local` 입력 → epoch ms 범위 비교 |

- 필터 결과 = `number[]` 인덱스만 반환. 행 객체 복제 없음
- 키워드 매칭 시 테이블 내 **하이라이트** 강조

---

### 5. KPI 카드 인터랙션

- INFO · WARN · ERROR · UNKNOWN 카드 클릭 → 해당 레벨만 필터 (다중 선택)
- Total 카드 클릭 → 전체 필터 초기화
- 활성 카드 시각 강조 (`kpi-active` 클래스)

---

### 6. 차트 — 2가지 뷰 모드

**레벨 분포 모드**
- Bar 차트 / Pie 차트 서브 토글
- 각 바 gradient fill, 커스텀 툴팁 (건수 + %)
- Pie: 커스텀 Legend (레벨명 + 퍼센트)

**시간대별 모드 (Stacked Bar)**
- 데이터 시간 범위에 따라 자동 bucket 선택 (9단계)

  | 범위 | 버킷 |
  |---|---|
  | ≤ 10분 | 1분 |
  | ≤ 30분 | 2분 |
  | ≤ 1시간 | 5분 |
  | ≤ 3시간 | 10분 |
  | ≤ 6시간 | 15분 |
  | ≤ 12시간 | 30분 |
  | ≤ 1일 | 1시간 |
  | ≤ 7일 | 6시간 |
  | 그 이상 | 1일 |

- 최대 50 버킷 캡 (오버플로 방지)
- **자정 경계 자동 감지**: 동일 일(日)이면 `HH:mm`, 날짜 넘으면 `M/D HH:mm`
- 툴팁: 레벨별 건수 + 합계, 버킷 시각 전체 표시

---

### 7. 로그 테이블

- antd Table + Pagination (기본 20행/페이지, sizeChanger)
- ResizeObserver로 `scroll.y` 동적 계산 (toolbar 42 + 헤더 39 + pagination 58 = 139px 차감)
- 행 클릭 → 상세 Drawer 오픈
- 선택 행 강조 (box-shadow 테두리)
- 얼룩말 줄무늬 (홀수 `#ffffff` / 짝수 `#f8f9fb`)
- Level 컬럼: antd `Tag` (soft tint 배경, level 색 테두리)

---

### 8. 상세 Drawer

- 선택 행의 `raw_metadata` 온-디맨드 조회 (로딩 시 메인 store에서 완전 분리)
- ← → 네비게이션으로 현재 필터 결과 내 이전·다음 행 이동
- `timestamp` 로컬 타임존 포맷 표시
- JSON pretty-print 메타데이터

---

## 아키텍처

```
┌─ UI ───────────────────────────────────────────────────────────────┐
│  FilterBar │ KpiCards(+품질카드) │ LevelChart │ LogTable │ Drawer  │
└──────┬─────────────────────────────────────────────────────────────┘
       │ props / hooks
┌──────▼─────────────────────────────────────────────────────────────┐
│ Hooks                                                              │
│  · useFilteredIndexes()  → number[]   (useMemo + useDeferredValue)│
│  · useKpiMetrics(idx)    → KpiMetrics (단일 reduce + useMemo)     │
│  · useTimelineData(idx)  → TimelineBucket[] (자동 버킷, useMemo)  │
└──────┬─────────────────────────────────────────────────────────────┘
       │ Zustand selector
┌──────▼─────────────────────────────────────────────────────────────┐
│ Store                                                              │
│  · filterStore — keyword, levels, dateFrom, dateTo                │
│  · logStore    — logs[], metadataMap(분리), stats, status         │
└──────┬─────────────────────────────────────────────────────────────┘
       │
┌──────▼─────────────────────────────────────────────────────────────┐
│ Domain                                                             │
│  · normalizeLogs(raw[]) → { logs, metadataMap, stats }            │
└──────┬─────────────────────────────────────────────────────────────┘
       │
┌──────▼─────────────────────────────────────────────────────────────┐
│ Data — fetchLogs(signal) — 3,000ms 지연 + AbortController         │
└────────────────────────────────────────────────────────────────────┘
```

### 핵심 설계 원칙

| # | 원칙 | 구현 |
|---|---|---|
| 1 | **단방향 흐름** | UI → hook → store → domain. 역방향 없음 |
| 2 | **불변 정규화** | 로드 후 `logs[]` 변경 없음 → useMemo 안전 |
| 3 | **인덱스 기반 필터** | `number[]`만 반환, 행 복제 없음 |
| 4 | **raw_metadata 격리** | `Map<rowKey, string>` 별도 (~50MB 메인 store 제외) |
| 5 | **명시적 폐기** | 이상치 fallback 금지, stats 카운트 + UI 노출 |

---

## 성능 최적화

| 영역 | 기법 | 효과 |
|---|---|---|
| **필터 연산** | `useMemo` + 인덱스 배열 | 25k 1회 선형 순회, 객체 복제 없음 |
| **키워드 입력** | 300ms debounce + `useDeferredValue` | debounce: store 업데이트 감소 / deferred: 입력 즉시 반응 |
| **집계 (KPI)** | 단일 `reduce` + `useMemo` | 차트·카드 동일 indexes 공유, 이중 순회 없음 |
| **메타데이터** | `Map<rowKey, string>` 분리 | ~50MB raw_metadata 메인 store 제외 |
| **타임스탬프** | epoch ms 사전 변환 | 범위 필터 O(1) 정수 비교 |
| **fetch** | `AbortController` | unmount 시 in-flight 요청 즉시 취소 |
| **테이블** | antd Pagination (20행/페이지) | DOM 노드 수 고정, 스크롤 대신 페이지 전환 |

### 측정 결과

| 지표 | 결과 |
|---|---|
| 25k 행 페이지 전환 | 즉시 (DOM 20개 고정) |
| 정규화 시간 | ~50ms |
| Drawer 50회 오픈 | 메모리 누적 없음 |
| 초기 fetch | 3,000ms 지연 정확 |

---

## 비정형 데이터 실측

`logs.json` 25,000행 프로파일링 결과:

| 항목 | 수량 | 처리 |
|---|---:|---|
| 총 항목 | 25,000 | — |
| 중복 ID | 249 (1%) | rowKey 합성키 보존 |
| `level` 누락 | 1,252 (5%) | UNKNOWN 분류, 데이터 품질 카드 노출 |
| `LOG--1` 음수 ID | 1 | 정상 처리 |
| 시간 범위 | ~2h 46m (UTC 자정 경계) | 자정 경계 감지 → 날짜+시간 레이블 |

---

## Folder Structure

```
src/
├── App.tsx                      # 진입 컴포넌트, 데이터 부트스트랩
├── index.css                    # 디자인 시스템 (CSS variables, 다크 테마)
├── types/
│   └── log.types.ts             # LogLevel, NormalizedLog, FilterState
├── lib/
│   ├── normalizeLog.ts          # 정규화 + 이상치 방어 + stats
│   ├── fetchLogs.ts             # fetch + 3,000ms 지연 + AbortController
│   ├── highlightMessage.tsx     # 키워드 하이라이트 (JSX 반환)
│   └── __tests__/normalizeLog.test.ts
├── store/
│   ├── filterStore.ts           # keyword · levels · dateRange (Zustand)
│   └── logStore.ts              # logs[] · metadataMap · stats · status
├── hooks/
│   ├── useFilteredLogs.ts       # → number[] (인덱스만)
│   ├── useKpiMetrics.ts         # → KpiMetrics
│   └── useTimelineData.ts       # → TimelineBucket[] (자동 버킷)
└── components/
    ├── FilterBar.tsx            # 키워드 · 날짜 범위 · 결과 카운트
    ├── KpiCards.tsx             # 레벨 5장 + 데이터 품질 1장
    ├── LevelChart.tsx           # 레벨 분포(Bar/Pie) + 시간대별(Stacked Bar)
    ├── LogTable.tsx             # antd Table + Pagination
    ├── DetailDrawer.tsx         # 상세 패널 + 네비게이션
    └── Badge.tsx                # 레벨 Badge
```

---

## Tech Stack 선택 근거

| 기술 | 선택 이유 |
|---|---|
| **React 18 + Vite 5** | Concurrent 렌더링(`useDeferredValue`), HMR 빠름 |
| **TypeScript strict** | 비정형 데이터 정규화 경계에서 타입 안전 강제 |
| **Zustand** | selector 단위 구독 → 불필요 리렌더 차단, Context보다 단순 |
| **antd** | 페이지네이션·Tag·아이콘 품질, ResizeObserver 기반 scroll.y 연동 |
| **Recharts** | 선언적 React 차트, stacked bar · pie 두 뷰 모드 지원 |
| **fetch + AbortController** | axios 13KB 절약, 단일 GET에 인터셉터 불필요 |

### 선택하지 않은 것

- **Web Worker** — 25k 정규화 ~50ms, 메인 스레드 영향 미미. 1M 행 시나리오에서 재검토.
- **react-window / 순수 가상 스크롤** — 평가 데이터 25k 기준 Pagination이 UX·구현 복잡도 균형 최적.
- **axios** — 단일 GET, 인터셉터 미사용. fetch로 충분.

---

## Acceptance Criteria 검증

| # | 기준 | 검증 방법 |
|---|---|---|
| AC-1 | 25,000행 렌더링 성능 | Pagination 20행 고정, Chrome DevTools Memory |
| AC-2 | 키워드 입력 즉시 반응성 | 300ms debounce + useDeferredValue, 수동 확인 |
| AC-3 | 중복·이상 ID → React key 경고 0건 | Console |
| AC-4 | level 누락 1,252건 → UNKNOWN 정확 집계 | KPI 합계 = stats.accepted |
| AC-5 | 초기 fetch 3,000ms 지연 | Network 탭 |
| AC-6 | Drawer 50회 열기 메모리 누적 없음 | Memory snapshot |
| AC-7 | 비정형 데이터 방어 로직 시각화 | 데이터 품질 KPI 카드 |
| AC-8 | 비동기 로딩 시각적 안정성 | Skeleton UI (카드·테이블·차트) |

---

## 알려진 제약

- URL Query 동기화 미구현 (필터 상태 브라우저 히스토리 반영)
- DateRange: `<input type="datetime-local">` 단순 구현. 프로덕션은 react-day-picker 권장.

---

## 라이선스 / 제출

Cupix R&D Frontend Technical Assessment 제출 전용.
