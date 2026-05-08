# /design-push — 컴포넌트 → Figma 디자인 생성

현재 코드베이스의 컴포넌트 또는 전체 페이지를 Figma에 디자인으로 생성한다.
`figma-generate-design` 스킬을 로드해서 디자인 시스템 토큰 기반으로 작업한다.

## 프로젝트 디자인 토큰 (항상 이 값 사용)

```
배경: --bg-0 #ffffff / --bg-1 #ffffff / --bg-2 #f6f7f9 / --bg-3 #eef0f3
보더: --border #ebeef2 / --border-strong #d8dde4
텍스트: --text-0 #1a1a1a / --text-1 #4b5563 / --text-2 #9ca3af
브랜드 주황: #FF9801  ← 버튼 accent, 활성 강조, UI 포인트 컬러 (배경용)
브랜드 주황 대형: --brand-700 #c46e00  ← 30px+ 숫자(대형 텍스트) 전용 (WCAG AA 3.48:1)
브랜드 주황 텍스트: #965d00  ← 소형 텍스트 전용 (WCAG AA 4.96:1)
브랜드 남색: #1E2749  ← 패널 헤더, 선택 행 border, 구조적 강조
폰트: Manrope, Pretendard, -apple-system / 모노: ui-monospace, SF Mono
```

> **⚠️ 텍스트 색상 사용 규칙**: `--text-2 #9ca3af` 는 흰 배경 위 텍스트에 사용 금지 (2.54:1, WCAG 미달).
> 소형 텍스트(≤14px)는 최소 `--text-1 #4b5563` (6.7:1) 이상 사용. 장식/비활성 아이콘 한정 `--text-2` 허용.

---

## Level 디자인 규칙 (level 관련 컴포넌트 작성 시 반드시 준수)

### 색상 팔레트

| Level   | Fill / Border     | Background (soft)              | Text (on white) | CSS var         |
|---------|-------------------|-------------------------------|-----------------|-----------------|
| INFO    | `#1a7a4a`         | `rgba(26, 122, 74, 0.10)`     | `#1a1a1a`       | `--info`        |
| WARN    | `#e6c800`         | `rgba(230, 200, 0, 0.15)`     | `#1a1a1a`       | `--warn` / `--warn-text: #8a6b00` |
| ERROR   | `#d63a3a`         | `rgba(214, 58, 58, 0.10)`     | `#1a1a1a`       | `--error`       |
| UNKNOWN | `#8a93a0`         | `rgba(138, 147, 160, 0.10)`   | `#1a1a1a`       | `--unknown`     |

> WARN은 Fill 색(`#e6c800`)이 밝아 텍스트에는 반드시 `--warn-text: #8a6b00` 사용.

### Badge / Tag 규칙

antd `<Tag>` 사용 시:
```tsx
<Tag style={{
  background: LEVEL_BG[level],   // soft tint
  borderColor: LEVEL_COLORS[level],
  color: '#1a1a1a',              // 항상 검정
  fontWeight: 700,
  fontSize: 11.5,
  letterSpacing: 0.3,
}}>
  {level}
</Tag>
```

### KPI 카드 아이콘

| Level        | antd Icon                    | 색상         |
|--------------|------------------------------|--------------|
| Total        | `PieChartOutlined`           | `#f59100`    |
| INFO         | `CheckCircleOutlined`        | `#1a7a4a`    |
| WARN         | `InfoCircleOutlined`         | `#8a6b00`    |
| ERROR        | `CloseCircleOutlined`        | `#d63a3a`    |
| UNKNOWN      | `QuestionCircleOutlined`     | `#8a93a0`    |
| 데이터 품질  | `SafetyCertificateOutlined`  | `#6366f1`    |

### 차트 Fill

```
INFO: '#1a7a4a' / WARN: '#FFF59D' / ERROR: '#d63a3a' / UNKNOWN: '#8a93a0'
```

### 활성(선택) 상태

카드·칩 활성 시 배경 soft tint + border를 level fill 색으로 강조.
`kpi-active` 클래스 패턴 참고.

## 실행 절차

1. **대상 결정** — `$ARGUMENTS` 값:
   - 없음 또는 `all` → 전체 대시보드 (App.tsx 기준 전체 레이아웃)
   - 컴포넌트명 (예: `KpiCards`, `FilterBar`, `DetailDrawer`) → 해당 컴포넌트만

2. **스킬 로드** — `figma-generate-design` 스킬을 반드시 먼저 로드한다.

3. **코드 읽기** — 대상 컴포넌트 tsx + 해당 CSS 블록을 읽는다.

4. **섹션 분해** — 전체 페이지의 경우 아래 순서로 섹션을 나눠 생성:
   - Header (제목 + meta 통계)
   - FilterBar (검색 + 레벨 칩 + 날짜 범위)
   - Dashboard Row (KPI 카드 6개 + LevelChart)
   - LogTable (헤더 + 가상 스크롤 목록 샘플 5행)
   - DetailDrawer (사이드 패널, 열린 상태)

5. **Figma에 생성** — `use_figma` 호출 전 반드시 `figma-use` 스킬 로드.

6. **완료 후** — Figma 링크와 생성된 노드 ID를 사용자에게 알린다.

## 주의
- Figma MCP 미연결 시 즉시 사용자에게 알리고 중단한다.
- 절대값 위치 지정 대신 Auto Layout을 사용한다.
- 하드코딩 색상 금지 — 반드시 위 토큰 값으로 매핑한다.
