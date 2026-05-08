# /notes — 프로젝트 노트 조회 및 검색

`.claude/notes/` 안의 기록을 조회·검색한다.

## 노트 파일 목록
- `bugs.md` — 버그/이슈 기록 (`/bug-note`로 추가)
- `design-decisions.md` — UI/UX 설계 결정 사항

## 실행 절차

`$ARGUMENTS` 값에 따라 동작이 달라진다:

### 인자 없음
두 파일을 모두 읽고 요약을 출력한다:
- 버그: 총 N건, 미해결 X건 목록
- 설계 결정: 최근 5건 제목

### `bugs`
`.claude/notes/bugs.md` 전체를 읽고 표 형식으로 출력:
| # | 제목 | 날짜 | 상태(해결/미해결) |

### `design`
`.claude/notes/design-decisions.md` 전체를 읽고 출력한다.

### 검색어 (예: `notes virtual scroll`)
두 파일에서 해당 키워드를 포함한 항목만 필터링해서 출력한다.

### `add design {내용}`
`.claude/notes/design-decisions.md`에 새 설계 결정 항목을 추가한다:

```
---
### DESIGN-{N}: {제목}
**날짜:** {오늘 날짜}
**결정:** {무엇을 선택했는지}
**이유:** {왜 그 방향을 선택했는지}
**대안:** {검토했다가 기각한 다른 옵션}
```
