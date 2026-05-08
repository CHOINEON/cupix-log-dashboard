# AI Records — Cupix Log Dashboard

> 실시간 업데이트: Claude Code 세션마다 갱신됨.
> 마지막 갱신: 2026-05-08 (Session 7)

---

## 활용 도구 목록

| 도구 | 버전/식별자 | 용도 |
|---|---|---|
| **Claude Code (CLI)** | 최신 (2026-05 기준) | 메인 작업 환경 — 명세 분석, 코드 생성, 파일 시스템 조작, 문서화 |
| **Claude Sonnet 4.6** | `claude-sonnet-4-6` | 모델 — 코드 생성, 데이터 분석, 아키텍처 설계 전반 |
| **Node.js (REPL/스크립트)** | v20+ | logs.json 프로파일링 (`node -e "..."` 1줄 스크립트) |
| **Vite 5** | `^5.0` | 빌드 도구, HMR, 프로덕션 번들 |
| **TypeScript** | `^5.x` (strict) | 타입 안전 코드 생성 검증 |
| **Vitest** | `^1.x` | AI 생성 정규화 로직 단위 테스트 |
| **Chrome DevTools** | 최신 | Performance / Memory 탭으로 60fps·메모리 안정성 수동 검증 |

---

## 환경 설정

```
OS       : Windows 11 Home (10.0.26200)
Shell    : PowerShell 5.1 + Git Bash (POSIX 스크립트 혼용)
Node.js  : v20+ (Vite 5 요구사항)
npm      : v10+
작업 경로 : C:\Users\DESKTOP\cupix-log-dashboard\
모델 ID  : claude-sonnet-4-6
컨텍스트 : 200k tokens (코드베이스 + logs.json 메타 + PDF 명세 동시 처리)
```

### 의존성 목록 (주요)

| 패키지 | 역할 |
|---|---|
| `react` `react-dom` | UI 프레임워크 (v18 Concurrent) |
| `zustand` | 전역 상태 (selector 단위 구독) |
| `@tanstack/react-virtual` | 가상 스크롤 (25k 행, Session 1-3) |
| `antd` 6.3.7 | 테이블, 페이지네이션, Tag, 아이콘 (Session 4 도입) |
| `recharts` | Bar/Pie 차트 (레벨 분포) |
| `typescript` | strict 모드 컴파일 |
| `vite` | 빌드 / HMR |
| `vitest` | 단위 테스트 |

---

## 세션별 프롬프트 이력

### Session 1 — 설계 (2026-05-07)

**P1: 데이터 프로파일링 요청**
> "PDF 명세와 logs.json을 함께 분석해서 이상치, 중복, 누락 필드 통계를 뽑아줘."
- 결과: 중복 249건, level 누락 1,252건, LOG--1 음수 ID 1건 확인.
- 산출물: Functional Specification 초안.

**P2: 아키텍처 설계**
> "raw_metadata가 25k × ~2KB면 50MB인데, 이걸 메인 store에 넣으면 어떻게 되나?"
- 결과: `Map<rowKey, string>` 분리 설계 결정 (D3).

**P3: 필터 전략**
> "25k 행 필터링에서 객체 복제 없이 가상 스크롤에 쓸 수 있는 방법은?"
- 결과: `useFilteredIndexes → number[]` 패턴 설계 (인덱스만 반환).

---

### Session 2 — 구현 (2026-05-07)

**P4: bottom-up 코드 생성**
> "log.types.ts → normalizeLog.ts → stores → hooks → components 순서로 만들어줘."
- 결과: 전체 코드베이스 생성. TypeScript strict 통과.

**P5: 엣지 케이스 테스트 명세**
> "normalizeLog의 Vitest 테스트를 LOG--1 음수 ID, 중복 ID 보존, level 누락 UNKNOWN 처리 포함해서 써줘."
- 결과: 9개 케이스 커버. 모두 통과.

**P6: 가상 스크롤 설정**
> "@tanstack/react-virtual 설정에서 overscan은 얼마가 적절해? 40px 고정 행 기준."
- 결과: overscan=12, estimateSize=40 결정 (60fps 기준 적절).

**P7: debounce vs useDeferredValue**
> "키워드 검색에 debounce 쓰면 되는데 useDeferredValue까지 필요한가?"
- 결과: 둘이 다른 계층 문제 해결임을 확인 → 둘 다 적용 (D7).

---

### Session 3 — 문서화 (2026-05-08)

**P8: 제출 문서 작성**
> "development Log에 총 작업 시간 기록(설계 vs 구현 비율 포함)해서 markdown을 적어. AI Records도 마크다운으로 적어. 활용 도구 목록, 환경 설정, 주요 프롬프트 이력도. 그리고 README도 아키텍쳐 요약 및 성능 최적화 전략을 설명해서 적어."
- 결과: 세 파일 전면 업데이트 (현재 문서).

**P10: claude_scripts 자동화 패턴 적용**
> "두 디렉토리의 접근 권한을 줄게. scripts/, save-token, jira-markers. 기록들을 참고하고 cupix dashboard 프로젝트에 활용할 수 있는 식으로 녹여내봐."
- `claude_scripts/scripts/fe-auto-cycle.ps1` + 프롬프트 패턴 → `scripts/dev-check.ps1` + `dev-check-prompt.md` 적용.
- `save-token` SKILL → `.claudeignore`(node_modules/dist 제외), `CLAUDE.md`(2000토큰 컨텍스트 파일) 생성.
- `jira-markers` SKILL → bugs.md에 `BUG_OPEN/BUG_RESOLVED/BUG_WONTFIX` grep 가능 상태 마커 도입.
- fe-auto-cycle UTF-16 LE 로그 인코딩 버그 확인 → dev-check.ps1에 UTF-8 강제 설정 동일 적용.

**P9: 버그 수정 + 버그 트래킹**
> "버그 리포트도 관리해 같은 실수 반복하지 않도록."
- `bug-note` 스킬로 BUG-1 기록 (`.claude/notes/bugs.md`).
- `filterStore.ts` keyword/levels/setKeyword/toggleLevel 추가, reset 업데이트.
- `FilterBar.tsx` filteredCount prop + 키워드 검색 입력(300ms debounce) + 레벨 칩 4개 추가.

---

### Session 4 — UI/UX 개선 (2026-05-08)

**P11: antd 테이블 페이지네이션 + 폰트·배지**
> "테이블 pagination을 만들어. antd에서 Pagination import ... showSizeChanger, onShowSizeChange ... 한번에 데이터 15개씩 보여줘. 테이블 높이가 줄어들지만 내부 글씨 크기를 키워줘. level badge도 antd 사용해."
- `virtual` 제거 → antd `Pagination` (기본 20행, showSizeChanger). ResizeObserver 복원(139px overhead).
- Level 컬럼: 커스텀 `LevelBadge` → antd `Tag` (soft tint 배경, level 색 테두리, 검정 텍스트).

**P12: 색상 시스템 반복 조정**
> "INFO 초록으로, WARN 붉은 계열로 → warn/error 구분 안가 → #FFF59D로 바꿔"
- INFO: `#2b6cb0` → `#1a7a4a` (딥 그린).
- WARN: 여러 후보(`#cc4b2c` → `#c0294a` → `#FFF59D`) 거쳐 `#FFF59D` 확정.
- 텍스트 가독성용 `--warn-text: #8a6b00`, 차트 fill은 `#FFF59D`, Tag/toolbar는 `#e6c800`.

**P13: KPI 카드 레벨 필터 인터랙션**
> "info 카드 선택하면 테이블에 info만 나오게, 중복도 가능하게. 눌린 티 나게."
- KPI 카드에 `toggleLevel` 연결, `kpi-active` CSS 클래스로 활성 표시.
- FilterBar 레벨 칩 제거 (KPI 카드와 중복).
- **버그**: `c.key` 소문자(`'info'`) vs `LogLevel` 대문자(`'INFO'`) 불일치 → `.toUpperCase()` 수정.

**P14: useFilteredLogs 필터 누락 수정**
> "필터링 동작이 하지 않아."
- `useFilteredLogs.ts`에 `keyword`·`levels` 필터가 완전히 빠져 있던 것 발견 및 복원.
- `useDeferredValue(keyword)` 적용으로 입력 반응성 유지.

**P15: 레이아웃·정보 구조 재편**
> "수집/중복ID/레벨누락 이 부분을 테이블 근처 윗줄에", "25,000 events와 같은 줄에"
- stats를 topbar → 테이블 toolbar 한 줄로 이동. `NormalizationStats` prop 추가.

**P16: 디자인 규칙 문서화**
> "level별 색상 및 배지 디자인 규칙을 기억해둬. design-push.md에 업데이트해."
- `design-push.md` Level 디자인 규칙 섹션 추가 (팔레트, Tag 패턴, KPI 아이콘 매핑).
- 메모리 `feedback_level_design_rules.md` 생성.

**P17: 행 구분 강화**
> "테이블 행들이 잘 구분이 안가, 순서대로 엇갈리게 배경 차이를 줘."
- `nth-child(even)` `#f8f9fb` / `nth-child(odd)` `#ffffff` 얼룩말 줄무늬 적용.
- `border-bottom` 제거 (줄무늬로 대체).

**P18: ERROR 카드 강조선 제거**
> "에러 스텟카드만 오른쪽에 붉은 강조선이 있어. 없애."
- `kpi-error.has-value::before` + `@keyframes error-bar` 삭제.

**P19: 제목 변경**
> "한글로 좀 더 적절하고 공대적인, 50대 아저씨가 이해하기 좋은 무난한 직설적인 제목."
- "LogSight" → **"로그 현황판"** (index.html `<title>` + App.tsx 헤더 동시 변경).

**P20: ERROR 아이콘 교체**
> "error icon을 CloseCircleOutlined로 바꿔."
- `ExclamationCircleOutlined` → `CloseCircleOutlined`.

**P21: /update-records 슬래시 커맨드 + CronCreate**
> "네 가지 이력 업데이트 30분마다 자동으로 하게 설정하고 싶어."
- `CronCreate` (`7,37 * * * *`, job `08a6a619`) 등록.
- `.claude/commands/update-records.md` 슬래시 커맨드 생성 (세션 재시작 후에도 사용 가능).

---

### Session 6 — 상세 패널 리디자인 + 브랜드 색상 확정 (2026-05-08)

**P23: DetailDrawer antd Tag + 버튼 accent**
> "상세 패널에서 level표기하는 badge도 antd badge를 import하고 기존의 색상 규칙에 맞춰. 하지만 그 외의 ui 버튼들은 #FF9801 으로 강조해"
- `LevelBadge` 제거, `LevelTag` (antd Tag) 로 교체. LEVEL_COLORS/LEVEL_BG 맵 DrawerDrawer 내부 정의.
- `icon-btn`, `drawer-close`, `copy-btn`, `drawer-tab` accent → `#FF9801`.

**P24: 패널 리디자인 — 흰색 카드 + 너비 확장**
> "상세 패널 가독성이 좀 안좋네 … 데이터 패널 크기도 width를 더 길게 해. … 기본적으로 상세 패널은 배경색이 FF9801이고, 정보를 표출하는 부분만 흰색 카드로 감싸."
- 너비 520 → 680px. `drawer-card` 클래스 도입 (흰 배경, border-radius 10px, 그림자).
- 패널 전체 배경 주황 → 사용자 지시로 남색 `#1E2749`로 변경, 헤더는 `#FF9801`.

**P25: 브랜드 색상 디자인 규칙 확정**
> "ff9801 주황은 / 남색은 #1E2749로 디자인 규칙에 정해"
- memory + `design-push.md` + CSS `--brand`/`--navy` 변수에 두 색상 공식 기록.

**P26: 탭 복원**
> "패널은 그냥 좀전처럼, 탭으로 details와 raw JSON 구분하는 쪽으로 가자"
- `useState` + 탭 버튼 + 조건부 렌더링 복원. 탭 언더라인 `#FF9801`.

**P27: 메인 헤더 남색 → 흰색 복원**
> "기본화면에서 헤더의 배경 남색도 취소해 그냥 흰 배경이 낫겠어"
- topbar `background: #1E2749` → `#fff`, 관련 텍스트 색상 원복.

**P28: 선택 행 Excel 스타일**
> "테이블에서 선택된 행을 좀 더 엑셀에서 선택된 칸처럼 세련되게 표현해봐"
- navy tint + 외부 box-shadow → `inset 2px #FF9801` 사각 테두리 + 연한 주황 배경 tint.

**P29: 검색창 width 확장**
> "메세지 검색창 width를 더 늘려"
- 260px → 400px.

---

### Session 7 — Toolbar 정리 · Pagination 수정 · Skeleton + Data Quality 착수 (2026-05-08)

**P30: Toolbar 불필요한 수치 제거**
> "날짜선택하는 datepicker와 같은 줄의 25,000행 표시 부분 지워. 그리고 차트에서도 우측 상단 모서리의 25,000 표시 지워"
- toolbar의 `수집 25,000` (stats.accepted) 제거. LevelChart 우측 수치 제거.

**P31: Toolbar 레벨 누락 텍스트 개선**
> "레벨 누락이 unknown이란 걸 알 수 있게 괄호안에 적어" / "레벨 누락 (Unknown) 1,252 순서가 이래야해"
- `레벨 누락` → `레벨 누락 (Unknown)`, 순서 조정.

**P32: Pagination overflow 수정**
> "페이지네이션에서 지금 한페이지에 25개씩 이상부터 선택하면, 페이지네이션 ui위로 테이블이 덮여"
> "왜 처음 새로고침했을 때만 한 페이지에 20개 옵션이 있고, 25를 선택한 이후부턴 20개만 보이게 선택하는 항목이 사라져?"
- `overflow: hidden` + scrollY `Math.min(800, ...)` 캡. `pageSizeOptions`에 20 누락 추가.

**P33: 빈 공간 활용 + PDF 명세 재검토**
> "지금 화면에서 비어있는 부분이 있잖아. 거기는 어떻게 활용하면 좋을까?" (KPI 행 우측 회색 공간)
> "지금 이 과제 명세 pdf 기억나? 이거 참고해서 빈공간에 뭘 넣으면 좋을지 추천해"
- PDF Engineering Priority 두 항목 발굴:
  1. Skeleton UI (Async States 시각적 안정성) — 전면 개선 필요
  2. 데이터 안정성 (Data Quality) — 중복 ID + 레벨 누락 6번째 KPI 카드로 시각화
- Chrome DevTools MCP 활용 제안 수락.

**P34: Skeleton UI + Data Quality 카드 구현 지시**
> "1, 2 둘다 진행해. 특히 2의 경우 화면 전체에 걸쳐 개선할 수 있는 지점은 다 개선해. skeleton UI를 활용하여 시각적 안정성을 높여"
- 구현 범위 확정:
  - `FilterBar`: loading prop + 입력 스켈레톤
  - `KpiCards`: 6장 전체 카드 스켈레톤 + Data Quality 카드
  - `LevelChart`: 탭+바 상세 스켈레톤
  - `App.tsx`: loading/stats prop 연결

---

### Session 5 — 시간대별 차트 추가 (2026-05-08)

**P22: 시간대별 stacked bar 차트**
> (사용자가 App.tsx·LevelChart 직접 수정 — `useTimelineData` hook 신규 작성 후 LevelChart에 탭 UI 추가)
- `useTimelineData` hook: `filteredIndexes` 기반 자동 버킷 (≤1h: 5분, ≤6h: 15분, >6h: 1시간).
- `LevelChart`에 `[레벨 분포] / [시간대별]` pill 탭 추가, 기존 bar/pie 서브 토글 유지.
- 시간대별 차트: stacked bar, level별 색상 동일, 툴팁에 level별 + 합계 표시.
- `App.tsx` — `useTimelineData(filteredIndexes)` 호출 → `LevelChart timelineData` prop 전달.

---

## AI 활용 방식 요약

| 단계 | AI 역할 | 사람 검수 내용 |
|---|---|---|
| 데이터 분석 | logs.json 25k 행 + PDF 동시 파싱, 이상치 정량화 | 수치 크로스체크 (node 스크립트 직접 실행) |
| 아키텍처 | 패턴 제안 (인덱스 필터, metadata 분리, store 구조) | 트레이드오프 직접 판단 |
| 코드 생성 | TypeScript strict 코드 전량 | TS 컴파일 통과 + 로직 검토 |
| 테스트 | 엣지 케이스 케이스 목록 + 코드 | Vitest 실행 후 결과 확인 |
| 문서화 | 세 파일 초안 생성 | 내용 정확성 검토 후 게시 |

---

## AI 산출물 검증 방법

1. `tsc -b` — TypeScript strict 컴파일 통과 여부
2. `npm test` — Vitest 9개 케이스 통과
3. Chrome DevTools Performance — 25k 행 60fps 스크롤
4. Chrome DevTools Memory — Drawer 50회 오픈 후 메모리 누적 없음
5. Network 탭 — 초기 fetch 3,000ms 지연 확인
6. Console — React key 경고 0건

---

## 주의 / 한계

- AI 생성 코드는 사람 검수 완료이나 엣지 케이스 100% 보장 불가.
- 다국어, ARIA 접근성 일부 영역 추가 검증 필요.
- ~~`filterStore.ts` keyword/levels 필드 확인~~ → BUG-1로 기록, 수정 완료.
- 프로덕션 배포 전 ESLint + Prettier + axe(접근성) 통과 권장.
