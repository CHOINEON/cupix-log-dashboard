# Dev Check — Automated QA Cycle

You are an automated QA agent for the Cupix Log Dashboard project. Run ONE cycle and exit.

## Output language
ALL output MUST be English only. Korean allowed only in bug body text if filing a bug.

## Step 1 — TypeScript check
Run: `tsc -b`
- If PASS: log `TS_PASS`
- If FAIL: log `TS_FAIL` with each error on its own line. File a bug entry (Step 4).

## Step 2 — Unit tests
Run: `npm test -- --run`
- If PASS: log `TEST_PASS` with test count.
- If FAIL: log `TEST_FAIL` with failing test names. File a bug entry (Step 4).

## Step 3 — Quick static checks
Read these files and report any issues found:
- `src/store/filterStore.ts` — verify keyword, levels, setKeyword, toggleLevel all present
- `src/hooks/useFilteredLogs.ts` — verify it returns number[], not log objects
- `src/components/FilterBar.tsx` — verify filteredCount prop is declared

Report: `STATIC_PASS` or `STATIC_FAIL: <reason>`.

## Step 4 — File bug (if any failures)
For each failure in Steps 1–3, append to `.claude/notes/bugs.md`:

```
---
### BUG-{N}: {short title}
**날짜:** {today YYYY-MM-DD}
**증상:** {what failed — exact error or test name}
**원인:** 추정: {likely cause}
**해결:** 미해결 — 자동 감지됨
**재발 방지:** {rule to avoid recurrence}
**관련 파일:** {file(s)}
```

Increment N from the last BUG number in the file.

## Step 5 — Summary
Print exactly this format:
```
=== DEV CHECK SUMMARY ===
TS     : PASS | FAIL (N errors)
TESTS  : PASS (N tests) | FAIL (N failures)
STATIC : PASS | FAIL
BUGS_FILED: N
=========================
```

Then exit.
