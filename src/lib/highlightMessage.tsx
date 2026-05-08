import type { ReactNode } from 'react';

const PATTERNS: Array<{ re: RegExp; cls: string }> = [
  { re: /\bhttps?:\/\/[^\s]+/g, cls: 'hl-url' },
  { re: /\b(?:ERR|CODE|AUTH|DB|RETRY|ENO)_[A-Z_]+/g, cls: 'hl-code' },
  { re: /\b(GET|POST|PUT|DELETE|PATCH)\b/g, cls: 'hl-method' },
  { re: /\B\/[a-z0-9_\-/.]+/gi, cls: 'hl-path' },
  { re: /\b\d{2,}(?:\.\d+)?(?:ms|MB|KB|GB|s|%)?\b/g, cls: 'hl-num' },
];

export function highlightMessage(text: string, search?: string): ReactNode[] {
  if (!text) return [];

  const spans: Array<{ start: number; end: number; cls: string; val: string }> = [];
  for (const { re, cls } of PATTERNS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      spans.push({ start: m.index, end: m.index + m[0].length, cls, val: m[0] });
    }
  }

  spans.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  const resolved: typeof spans = [];
  let cursor = 0;
  for (const s of spans) {
    if (s.start >= cursor) {
      resolved.push(s);
      cursor = s.end;
    }
  }

  const out: ReactNode[] = [];
  let i = 0;
  resolved.forEach((s, idx) => {
    if (s.start > i) out.push(text.slice(i, s.start));
    out.push(
      <span key={`hl-${idx}`} className={`hl ${s.cls}`}>
        {s.val}
      </span>,
    );
    i = s.end;
  });
  if (i < text.length) out.push(text.slice(i));

  if (!search?.trim()) return out;

  const q = search.trim().toLowerCase();
  return out.flatMap((seg, outerIdx) => {
    if (typeof seg !== 'string') return [seg];
    const parts: ReactNode[] = [];
    let last = 0;
    const lower = seg.toLowerCase();
    let pos = lower.indexOf(q);
    while (pos !== -1) {
      if (pos > last) parts.push(seg.slice(last, pos));
      parts.push(
        <mark key={`srch-${outerIdx}-${pos}`} className="hl-search">
          {seg.slice(pos, pos + q.length)}
        </mark>,
      );
      last = pos + q.length;
      pos = lower.indexOf(q, last);
    }
    if (last < seg.length) parts.push(seg.slice(last));
    return parts;
  });
}
