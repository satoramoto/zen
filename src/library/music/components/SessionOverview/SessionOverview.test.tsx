import { describe, expect, it } from 'vitest';
import { clock, overviewPath, regionAt, sessionOverviewHandlers } from './SessionOverview.model';

describe('SessionOverview model', () => {
  it('writes times as a clock', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(125.9)).toBe('2:05');
    expect(clock(3723)).toBe('1:02:03');
  });

  it('finds the region a moment is in', () => {
    const r = [{ start: 10, end: 20 }, { start: 30, end: 40 }];
    expect(regionAt(r, 5)).toBe(-1);
    expect(regionAt(r, 10)).toBe(0);
    expect(regionAt(r, 35)).toBe(1);
    expect(regionAt(r, 40)).toBe(-1);
  });

  it('draws the loudest level under each column, centred for silence', () => {
    expect(overviewPath(undefined)).toEqual({ d: '', cols: 0 });
    const p = overviewPath([-60, 0, -Infinity, -30], -60, 2);
    expect(p.cols).toBe(2);
    // Column 0 holds -60 and 0: full height. Column 1 holds silence and -30: half.
    expect(p.d.startsWith('M0 0.000L1 0.000L1 0.500L2 0.500')).toBe(true);
  });

  it('steps by keys, and through regions with the Page keys', () => {
    const seen: number[] = [];
    const keys = sessionOverviewHandlers({ duration: 100, position: 50, regions: [{ start: 20, end: 40 }, { start: 60, end: 90 }], onSeek: (s) => seen.push(s) }).keys!;
    const press = (key: string, shiftKey = false) => keys({ key, shiftKey, preventDefault() {} } as unknown as KeyboardEvent);
    press('ArrowRight'); press('ArrowLeft', true); press('PageDown'); press('PageUp'); press('End'); press('Home');
    expect(seen).toEqual([55, 20, 60, 20, 100, 0]);
  });
});
