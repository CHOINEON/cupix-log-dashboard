import { describe, it, expect } from 'vitest';
import { normalizeLogs } from '@/lib/normalizeLog';

describe('normalizeLogs', () => {
  it('empty / non-array input returns empty result', () => {
    const r = normalizeLogs(null);
    expect(r.logs).toHaveLength(0);
    expect(r.metadataMap.size).toBe(0);
    expect(r.stats.total).toBe(0);
  });

  it('drops entries without id', () => {
    const r = normalizeLogs([
      { timestamp: '2026-05-04T00:00:00Z', message: 'm' },
      { id: '   ', timestamp: '2026-05-04T00:00:00Z', message: 'm' },
    ]);
    expect(r.logs).toHaveLength(0);
    expect(r.stats.rejectedNoId).toBe(2);
  });

  it('drops entries with unparseable timestamp', () => {
    const r = normalizeLogs([{ id: 'X', timestamp: 'not-a-date', message: 'm' }]);
    expect(r.logs).toHaveLength(0);
    expect(r.stats.rejectedBadTimestamp).toBe(1);
  });

  it('preserves duplicate ids with unique rowKeys', () => {
    const r = normalizeLogs([
      {
        id: 'A',
        timestamp: '2026-05-04T00:00:00Z',
        level: 'INFO',
        message: 'm1',
      },
      {
        id: 'A',
        timestamp: '2026-05-04T00:00:01Z',
        level: 'WARN',
        message: 'm2',
      },
    ]);
    expect(r.logs).toHaveLength(2);
    expect(new Set(r.logs.map((l) => l.rowKey)).size).toBe(2);
    expect(r.stats.duplicateIds).toBe(1);
  });

  it('coerces missing/invalid level to UNKNOWN and counts it', () => {
    const r = normalizeLogs([
      { id: 'A', timestamp: '2026-05-04T00:00:00Z', message: 'm' },
      {
        id: 'B',
        timestamp: '2026-05-04T00:00:01Z',
        level: 'invalid',
        message: 'm',
      },
      {
        id: 'C',
        timestamp: '2026-05-04T00:00:02Z',
        level: 'info',
        message: 'm',
      },
    ]);
    expect(r.logs[0].level).toBe('UNKNOWN');
    expect(r.logs[1].level).toBe('UNKNOWN');
    expect(r.logs[2].level).toBe('INFO');
    expect(r.stats.missingLevel).toBe(2);
  });

  it('separates raw_metadata into Map and excludes from logs', () => {
    const r = normalizeLogs([
      {
        id: 'A',
        timestamp: '2026-05-04T00:00:00Z',
        level: 'INFO',
        message: 'm',
        raw_metadata: 'BIG_DATA',
      },
    ]);
    expect(r.logs[0].hasMetadata).toBe(true);
    expect((r.logs[0] as unknown as Record<string, unknown>).raw_metadata).toBeUndefined();
    expect(r.metadataMap.get(r.logs[0].rowKey)).toBe('BIG_DATA');
  });

  it('handles negative-id outlier (LOG--1)', () => {
    const r = normalizeLogs([
      {
        id: 'LOG--1',
        timestamp: '2026-05-04T00:00:00Z',
        level: 'INFO',
        message: 'm',
      },
    ]);
    expect(r.logs).toHaveLength(1);
    expect(r.logs[0].id).toBe('LOG--1');
  });

  it('parses timestamp into epoch ms for O(1) range comparison', () => {
    const r = normalizeLogs([
      {
        id: 'A',
        timestamp: '2026-05-04T00:00:00Z',
        level: 'INFO',
        message: 'm',
      },
    ]);
    expect(r.logs[0].timestamp).toBe(Date.parse('2026-05-04T00:00:00Z'));
    expect(r.logs[0].timestampDisplay).toBe('2026-05-04T00:00:00Z');
  });

  it('aggregate stats integrity on mixed input', () => {
    const r = normalizeLogs([
      { id: '1', timestamp: '2026-05-04T00:00:00Z', level: 'INFO', message: '' },
      { id: '2', timestamp: '2026-05-04T00:00:00Z', message: '' }, // missing level
      { id: '1', timestamp: '2026-05-04T00:00:01Z', level: 'WARN', message: '' }, // dup
      { timestamp: '2026-05-04T00:00:02Z' }, // no id
      { id: '3', timestamp: 'bad', message: '' }, // bad ts
    ]);
    expect(r.stats.total).toBe(5);
    expect(r.stats.accepted).toBe(3);
    expect(r.stats.rejectedNoId).toBe(1);
    expect(r.stats.rejectedBadTimestamp).toBe(1);
    expect(r.stats.duplicateIds).toBe(1);
    expect(r.stats.missingLevel).toBe(1);
  });
});
