# /uiux-improve — UI/UX 개선 워크플로우

Chrome DevTools MCP로 현재 화면을 캡처하고, 코드와 함께 분석해서 구체적인 개선안을 제시한다.
Figma MCP가 연결되어 있으면 개선 디자인을 Figma에 푸시하는 옵션을 제공한다.

## 프로젝트 컨텍스트 (항상 참고)
- 스택: React + Vite + TypeScript, 커스텀 CSS (Tailwind 없음)
- 테마: 다크 전용. 메인 토큰: `--bg-0 #050816`, `--accent #38bdf8`, `--error #ef4444`, `--warn #f59e0b`
- 컴포넌트: FilterBar, KpiCards, LevelChart, LogTable, LogRow, DetailDrawer, Badge
- 가상 스크롤: `@tanstack/react-virtual` 사용 중 — DOM 노드 수 제한 있음

## 실행 절차

### 1. 대상 파악
`$ARGUMENTS`가 있으면 해당 컴포넌트를 대상으로 삼는다.
없으면 전체 대시보드를 대상으로 한다.

### 2. 스크린샷 캡처 (Chrome DevTools MCP)
- `list_pages`로 열린 탭 확인 → 대시보드 페이지 선택 (보통 localhost:5173)
- `take_screenshot`으로 현재 상태 캡처
- 콘솔 에러가 있는지 `list_console_messages`로 확인

### 3. 코드 읽기
대상 컴포넌트의 tsx 파일과 관련 CSS 블록을 읽는다.

### 4. 분석 — 아래 기준으로 검토
- **시각적 계층** — 중요도에 따라 크기/색상/여백이 맞는지
- **접근성** — focus-visible 스타일, ARIA 속성, 색상 대비(WCAG AA 4.5:1)
- **인터랙션 피드백** — hover/active/loading 상태 누락 여부
- **정보 밀도** — 너무 빽빽하거나 너무 비어있는 영역
- **일관성** — 동일 역할인데 다른 스타일이 쓰인 곳

### 5. 개선안 제시
- 우선순위 순으로 3~5개 제시 (높음 / 중간 / 낮음)
- 각 항목은 **무엇을 왜** 바꾸는지 한 문장으로
- 코드 변경이 필요한 항목은 바로 diff로 보여준다

### 6. 다음 단계 선택지 제공
```
(a) 코드 직접 수정
(b) Figma에 개선 디자인 생성 후 검토
(c) 둘 다
```

## 주의
- DevTools 연결 실패 시 스크린샷 없이 코드 분석만으로 진행하고 사용자에게 알린다.
- 기존 `.claude/notes/bugs.md`에 관련 이슈가 있으면 분석 시 참고한다.
