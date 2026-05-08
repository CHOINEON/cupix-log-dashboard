# Development Log — Cupix Log Dashboard

> 실시간 업데이트: Claude Code 세션마다 갱신됨.
> 마지막 갱신: 2026-05-08 (Session 9 — 추가)

---

## 총 작업 시간

| 단계 | 소요 시간 | 비율 |
|---|---:|---:|
| **설계 (Design)** | **70분** | **35%** |
| ㄴ PDF 명세 + logs.json 프로파일링 | 15분 | |
| ㄴ Functional Specification 작성 | 30분 | |
| ㄴ 아키텍처 / 데이터 모델 결정 | 25분 | |
| **구현 (Implementation)** | **130분** | **65%** |
| ㄴ 프로젝트 셋업 (Vite 5, TS strict, deps) | 10분 | |
| ㄴ 타입 정의 · 정규화 · Store · Hooks | 30분 | |
| ㄴ 컴포넌트 (FilterBar / KPI / Chart / Table / Drawer) | 50분 | |
| ㄴ 스타일링 (다크 테마, CSS variables) | 25분 | |
| ㄴ Vitest 단위 테스트 | 15분 | |
| **문서화 (Documentation)** | **30분** | — |
| ㄴ README / DEVELOPMENT_LOG / AI_RECORDS | 30분 | |
| **총합** | **≈ 230분 (≈ 3h 50m)** | |

설계:구현 = **35 : 65**. 데이터 프로파일링을 설계 단계에 넣어 정규화 재작업 0회.

---

## 세션 이력

### Session 1 — 설계 (2026-05-07)
- PDF 명세 12페이지 분석.
- `node -e` 스크립트로 logs.json 25,000행 프로파일:
  - 중복 ID: 249건 (1%)
  - level 누락: 1,252건 (5%)
  - LOG--1 음수 ID: 1건
  - 시간 범위: UTC 자정 경계 포함 약 2h 46m
- Functional Specification 작성 (데이터 실측 기반).
- 아키텍처 결정: 단방향 흐름, 인덱스 기반 필터, raw_metadata 분리.

### Session 2 — 구현 (2026-05-07)
- `C:\Users\cupix` 권한 오류 → `C:\Users\DESKTOP\cupix-log-dashboard`로 경로 변경.
- Vite 5 + React 18 + TypeScript strict 셋업.
- `log.types.ts` → `normalizeLog.ts` → `filterStore.ts` → `logStore.ts` 순서로 bottom-up 구현.
- `useFilteredIndexes` — `number[]`만 반환, 행 객체 복제 없음.
- 컴포넌트 단계: FilterBar → KpiCards → LevelChart → LogTable(가상 스크롤) → DetailDrawer.
- `@tanstack/react-virtual` overscan=12, 고정 행 40px.
- Vitest 단위 테스트 9건 (정규화 핵심 경로).

### Session 4 — UI/UX 개선 (2026-05-08)

#### antd 테이블 & 페이지네이션
- `virtual` 스크롤 → antd `Pagination` 컴포넌트로 교체 (기본 20행/페이지, showSizeChanger).
- ResizeObserver 복원: toolbar(42) + 헤더(39) + pagination(58) = 139px 차감해 `scroll.y` 동적 계산.
- Level 컬럼 `LevelBadge` → antd `Tag` (배경 soft tint, 테두리 level 색, 텍스트 검정 통일).
- 테이블 헤더 가독성 강화: `font-size 10.5→11.5px`, `font-weight 700→800`, `color text-2→text-1`, `border-bottom` 2px 강조.
- 행 hover 색: 주황 tint → 중립 회색 `#f0f2f5`.
- ERROR 행 왼쪽 붉은 선 제거.

#### 레이아웃 & 정보 구조
- topbar stats(수집/중복ID/레벨누락) → 테이블 toolbar 한 줄로 이동.
- pagination 위치: 오른쪽 정렬 → 가운데. 하단 여백 추가. 현재 페이지 표시 텍스트 추가.
- 브라우저 탭 제목: "Cupix Log Dashboard" → **"Cupix LogSight"**.
- 파비콘: Cupix C 마크 WEBP(`public/favicon.webp`)로 교체.

#### 색상 시스템 확립
- INFO: `#2b6cb0`(파랑) → `#1a7a4a`(딥 그린).
- WARN: 여러 후보 시도 후 `#FFF59D`(연한 노랑) 확정. 텍스트용 `--warn-text: #8a6b00` 추가.
- WARN 차트 fill: `#FFF59D`, Tag/toolbar: `#e6c800`.
- 선택 행 highlight: 검정 box-shadow 테두리 유지.

#### KPI 카드 인터랙션
- 카드에 antd 아이콘 추가: Total=`PieChartOutlined`, INFO=`CheckCircleOutlined`, WARN=`InfoCircleOutlined`, ERROR=`ExclamationCircleOutlined`, UNKNOWN=`QuestionCircleOutlined`.
- INFO/WARN/ERROR/UNKNOWN 카드 클릭 → 해당 레벨 필터링 (다중 선택 가능). Total 클릭 → 전체 초기화.
- FilterBar 레벨 칩 제거 (KPI 카드와 중복).

#### 버그 수정
- **`useFilteredLogs.ts` keyword·levels 필터 완전 누락** → 세 필터(keyword, levels, dateRange) 모두 복원, `useDeferredValue` 적용.
- **KPI 카드 레벨 필터 불동작**: `c.key`가 소문자(`'info'`)인데 `LogLevel`은 대문자(`'INFO'`) → `.toUpperCase()` 변환 추가.
- **LevelChart `renderLegend` 타입 오류** → `color?: string` + `as never` 캐스트로 수정.

#### 후속 UI polish
- 테이블 행 얼룩말 줄무늬: 홀수 행 `#ffffff`, 짝수 행 `#f8f9fb` (행 구분 강화).
- ERROR KPI 카드 오른쪽 붉은 애니메이션 강조선(`::before` + `@keyframes error-bar`) 제거.
- 앱 제목 "LogSight" → **"로그 현황판"** (탭 제목 + 헤더 동시 변경).
- ERROR KPI 아이콘 `ExclamationCircleOutlined` → `CloseCircleOutlined`.
- `/update-records` 슬래시 커맨드 생성 (`.claude/commands/update-records.md`).
- CronCreate로 30분 자동 이력 업데이트 job 등록 (job ID: `08a6a619`, 세션 한정).

#### 디자인 규칙 문서화
- `.claude/commands/design-push.md`에 Level 디자인 규칙 섹션 추가 (색상 팔레트, Tag 패턴, KPI 아이콘 매핑).
- 메모리 `feedback_level_design_rules.md` 생성.

---

### Session 6 — 상세 패널 리디자인 + 브랜드 색상 확정 (2026-05-08)

#### 브랜드 색상 확정
- **주황 `#FF9801`**: 버튼 accent, 활성 강조, 선택 행 border, UI 포인트 컬러
- **남색 `#1E2749`**: 상세 패널 바디 배경, 구조적 강조
- CSS `--brand: #FF9801` 업데이트, `--navy: #1E2749` 변수 추가
- `design-push.md` + memory `feedback_level_design_rules.md` 에 두 색상 규칙 추가

#### DetailDrawer 전면 리디자인
- `LevelBadge` → antd `Tag` (`LevelTag`) 로 교체 — 헤더·메타 영역 모두 동일 색상 규칙 적용
- 패널 너비 520px → **680px**
- 헤더 배경 `#FF9801` 주황, 바디 배경 `#1E2749` 남색
- 내용 영역(Message / Fields / Raw Metadata)을 각각 흰색 카드(`drawer-card`)로 래핑
- 탭(Details / Raw JSON): 제거 요청 → 다시 복원 (사용자 결정)
- 헤더 버튼(nav/close): 주황 배경 위 네이비 ghost → hover 네이비 solid
- `copy-btn`, 탭 언더라인 accent: `#FF9801`
- 레벨 상단 색상 선(`border-top`) 제거

#### 테이블 선택 행 — Excel 스타일
- navy tint + 외부 box-shadow → `inset` 2px `#FF9801` 사각 테두리 + `rgba(255,152,1,0.09)` 배경
- ERROR 선택 행 별도 스타일 제거 (단일 선택 스타일로 통일)

#### 기타 UI polish
- 메인 topbar 배경: 남색 시도 → 흰색으로 복원 (사용자 결정)
- 검색창 width: 260px → **400px**
- reset 버튼 hover: `#FF9801` 주황 강조

---

### Session 7 — Toolbar 정리 · Pagination 버그 수정 · Skeleton UI + Data Quality 카드 착수 (2026-05-08)

#### Toolbar stats 정리
- 테이블 toolbar의 `수집 25,000` (stats.accepted) 텍스트 제거 — 중복 정보.
- LevelChart 우측 상단 총 건수 표시도 제거.
- "레벨 누락 1,252" → **"레벨 누락 (Unknown) 1,252"** 로 UNKNOWN과의 관계 명시.

#### Pagination overflow 수정 (BUG-3 계열)
- 한 페이지에 25개+ 선택 시 페이지네이션 UI 위로 테이블이 덮이는 현상.
- 원인: ResizeObserver가 테이블 확장 → scrollY 증가 → 다시 확장 (순환).
- 수정: `.log-table-antd { overflow: hidden }` + `Math.min(800, ...)` 하드 캡 (20행 × 40px = 800px).
- `pageSizeOptions`에 20 누락 → `[10, 15, 20, 25, 50, 100]` 추가.

#### KPI 빈 공간 활용 논의
- 5-카드 그리드(`repeat(5, minmax(0, 180px))`) 오른쪽 회색 여백 발견.
- PDF 명세 "데이터 안정성" 항목과 연계 → **Data Quality 카드 추가** 결정.
  - 표시 내용: 중복 ID(249) + 레벨 누락 (Unknown, 1252).
- 추가로 PDF Engineering Priority "Async States 동안 Skeleton UI 시각적 안정성 유지" 항목 반영.
  - **Skeleton UI 전면 개선** 계획 수립 (FilterBar, KpiCards 6장, LevelChart, LogTable).

#### 완료
- KPI 그리드 `repeat(6, 1fr)` + 6번째 Data Quality 카드 (`SafetyCertificateOutlined`).
- FilterBar·KpiCards·LevelChart·LogTable Skeleton UI 전면 적용.
- KpiCards에 `NormalizationStats` prop 추가, 6번째 카드에 중복 ID·레벨 누락 수치 표시.

---

### Session 9 — ESLint · Prettier · axe 프로덕션 품질 통과 (2026-05-08)

#### ESLint 설정 및 수정
- `eslint.config.js` (flat config) + `.prettierrc` 신규 생성.
- `package.json` scripts: `lint`, `lint:fix`, `format`, `format:check` 추가.
- 수정: `DetailDrawer` regex `\[` → `[`, `useEffect(setTab)` → prevRowKey 렌더 중 조정 패턴.
- 수정: `FilterBar` 이벤트 핸들러 `Date.now()` eslint-disable (false positive).
- 결과: **ESLint 0 errors**, Prettier 16개 파일 포맷 완료.

#### axe 접근성 수정 (Lighthouse Accessibility 93 → 96 → 100)
- `App.tsx` workspace `<div>` → `<main>` 랜드마크.
- `index.html` meta description 추가.
- `KpiCards` Total 카드 `aria-checked` 제거 (role=button에 불허 속성).
- `LevelChart` bar/pie 버튼 `aria-label` + `aria-pressed` 추가.
- `LogTable` SearchIcon SVG `role="img" aria-label="검색 필터"`.
- 색상 대비 전면 개선: `.accent` `#ff9801→#965d00` (4.96:1), 총 카드 수치 `→#c46e00` (3.48:1), kpi-label·toolbar 텍스트 `--text-2→--text-1` (6.7:1), 차트 탭 버튼 동일 적용.
- 최종: **Lighthouse Accessibility 100 · Best Practices 100**.

#### 부수 수정
- Vite 캐시 오염 (`?t=` 타임스탬프 고착) → `node_modules/.vite` 삭제 + 파일 touch로 HMR 재처리.

---

### Session 8 — Virtual Scroll 복원 + 접근성 수정 (2026-05-08)

#### ISSUE-1 수정: Virtual Scroll 복원
- Session 4에서 antd `Pagination`으로 교체했던 것을 명세 EP-1·LV-1 기준 원상복원.
- antd `Table` `virtual` prop 활성화, `dataSource={data}` (전체 25,000행), `pagination={false}`.
- `Pagination` 컴포넌트·관련 state(`currentPage`, `pageSize`, `pagedData`) 제거.
- `scrollY` 계산식 수정: `Math.min(800, ...)` 캡 제거, pagination 58px 차감 제거.
- 결과: DOM 렌더 노드 **~23개** (25,000 dataSource 전체 마운트 없음).

#### ISSUE-2 수정: 접근성 경고 해결
- `FilterBar.tsx` `datetime-local` 입력 2개에 `id="date-from" name="date-from"`, `id="date-to" name="date-to"` 추가.

#### 문서 분리
- `DEVELOPMENT_LOG.md`의 QA 섹션(명세 대조표 + 테스트 결과) → `QA.md`로 분리.

---

### Session 5 — 시간대별 차트 추가 (2026-05-08)
- `useTimelineData` hook 신규 작성 — 자동 버킷 (≤1h: 5분, ≤6h: 15분, >6h: 1시간).
- `LevelChart` 탭 UI: `[레벨 분포] [시간대별]` 텍스트 pill 탭 추가, 기존 bar/pie 서브 토글 유지.
- 시간대별 차트: stacked bar, level별 색상 동일, 툴팁에 level별 + 합계 표시.
- `App.tsx` — `useTimelineData(filteredIndexes)` 추가 → `LevelChart timelineData` prop 전달.

---

### Session 3 — 문서화 + 버그 수정 (2026-05-08)
- DEVELOPMENT_LOG / AI_RECORDS / README 전면 업데이트.
- `filterStore.ts` keyword · levels 필드 누락 발견 (useFilteredLogs.ts와 불일치) → BUG-1 기록 후 수정.
  - filterStore에 `keyword`, `levels`, `setKeyword()`, `toggleLevel()` 추가, `reset()` 업데이트.
  - FilterBar에 `filteredCount` prop, 키워드 검색 입력(300ms debounce), 레벨 칩 4개 추가.
- `.claude/notes/bugs.md` 버그 트래킹 파일 생성.
- `claude_scripts` 3개 디렉토리 분석 → 프로젝트에 녹여냄:
  - `.claudeignore` — node_modules/dist/lock 파일 제외 (탐색 토큰 절감)
  - `CLAUDE.md` — 세션 시작 컨텍스트 파일 (2000토큰 이하)
  - `scripts/dev-check.ps1` + `scripts/dev-check-prompt.md` — fe-auto-cycle 패턴 적용, headless claude로 tsc+vitest 자동 검증
  - bugs.md에 `BUG_OPEN/BUG_RESOLVED/BUG_WONTFIX` 상태 마커 추가 (jira-markers 패턴 적용)

---

## 의사결정 로그

### D1. 중복 ID — 폐기 vs 보존
**결정:** 보존 (`rowKey = id__tsMs__index` 합성키)
**근거:** 명세는 "이상치 대응"이지 폐기를 지시하지 않음. 249건은 실 데이터. React key 충돌만 회피.

### D2. timestamp 파싱 실패 — fallback 0 vs 폐기
**결정:** 폐기 (`stats.rejectedBadTimestamp` 카운트)
**근거:** `timestamp = 0`(1970-01-01)은 range 필터 부작용 유발. 명시 폐기 + 통계 노출이 디버깅에 우월.

### D3. raw_metadata 분리 저장
**결정:** `Map<rowKey, string>` 별도 보관, logStore에서 분리
**근거:** 25k × ~2KB ≈ 50MB. 메인 store 포함 시 selector마다 50MB 순회 → OOM 위험.

### D4. axios vs fetch
**결정:** fetch + AbortController
**근거:** 단일 GET, 인터셉터 없음. 번들 ~13KB 절감.

### D5. Web Worker 미도입
**결정:** 메인 스레드 직접 실행
**근거:** 25k 정규화 = ~50ms. 메인 스레드 블로킹 미미. 1M 행 시나리오에서 재검토.

### D6. Tailwind 미도입
**결정:** plain CSS + CSS variables
**근거:** 평가 초점 = 시스템 엔지니어링. 빌드 체인 단순, 다크 테마는 CSS variables로 충분.

### D7. debounce + useDeferredValue 동시 사용
**결정:** 둘 다 적용
**근거:**
- debounce(300ms) → store 업데이트 빈도 감소 (selector 재실행 방지)
- useDeferredValue → 렌더 우선순위 낮춤 (입력 즉시 반응성 보장)
두 기법이 서로 다른 계층 문제 해결.

---

## 막힌 지점 / 우회

| # | 문제 | 우회 |
|---|---|---|
| 1 | `C:\Users\cupix` BUILTIN\Administrators 소유, 사용자 쓰기 불가 | `C:\Users\DESKTOP\cupix-log-dashboard`로 경로 변경 |
| 2 | `logs.json` 이중 폴더 (`Downloads/logs.json/logs.json`) | `public/logs.json`으로 복사 |

---

## 미완성 항목 (Known Gaps)

- URL Query 직렬화 미구현 (필터 상태 브라우저 히스토리 동기화)
- `<input type="datetime-local">` 단순 DateRange (프로덕션은 react-day-picker 권장)
- ResizeObserver 기반 가변 행 높이 미적용 (현재 message 1줄 truncate)
- ~~`filterStore.ts` keyword/levels 필드 누락~~ → Session 4에서 수정 완료

---

## 개선 아이디어

1. URL Query 직렬화 — `filterStore` ↔ `URLSearchParams` 양방향 동기화
2. Web Worker 정규화 오프로드 — 1M 행 대비
3. 가변 행 높이 — `ResizeObserver` + react-virtual 동적 측정
4. E2E 테스트 — Playwright + 25k 가짜 데이터 fixture
5. 다크/라이트 테마 토글

---

## 명세 적합성 평가 및 QA 테스트 결과

> 상세 내용은 [`QA.md`](./QA.md) 참조.
> Session 8 기준 종합: **23/24 PASS (95.8%)**, 잔여 미흡: ZIP 번들 미생성(SC-1).
