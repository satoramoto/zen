import { describe, expect, it } from 'vitest';
import { formatNumber, linePath, niceTicks, slicePath } from './plot';
import { valueRange } from '../components/CategoryChart/CategoryChart.model';
import { sliceTurns } from '../components/PieChart/PieChart.model';
import { progressShare } from '../components/ProgressBar/ProgressBar.model';
import { formatMoney, formatSignedPercent, seriesChange } from './money';

describe('plot helpers', () => {
  it('rounds ticks to 1, 2, 2.5 or 5 steps', () => {
    expect(niceTicks(0, 690)).toEqual([0, 200, 400, 600, 800]);
    expect(niceTicks(-90, 210)).toEqual([-100, 0, 100, 200, 300]);
    expect(niceTicks(0, 0)).toEqual([0, 1]);
  });
  it('formats thousands and units', () => {
    expect(formatNumber(12500)).toBe('13k');
    expect(formatNumber(1200)).toBe('1200');
    expect(formatNumber(42, '%')).toBe('42%');
    expect(formatNumber(2_400_000)).toBe('2.4M');
  });
  it('draws a smooth line through every point', () => {
    const d = linePath([[0, 0], [10, 10], [20, 0]], true);
    expect(d.startsWith('M0 0 C')).toBe(true);
    expect(d.endsWith('20 0')).toBe(true);
  });
  it('closes a whole ring', () => {
    expect(slicePath(50, 50, 40, 20, 0, 1).match(/Z/g)).toHaveLength(2);
  });
  it('stacks a category range including zero', () => {
    expect(valueRange([{ name: 'a', values: [3, -2] }, { name: 'b', values: [4, -1] }], 2, true)).toEqual([-3, 7]);
    expect(valueRange([{ name: 'a', values: [3] }, { name: 'b', values: [4] }], 1, false)).toEqual([0, 4]);
  });
  it('turns shares into slices', () => {
    expect(sliceTurns([{ name: 'a', value: 1 }, { name: 'b', value: 3 }]).map((t) => t.t1)).toEqual([0.25, 1]);
  });
  it('clamps progress and places its target', () => {
    expect(progressShare({ value: 3200, max: 6000, target: 5000 })).toEqual({ at: 53.3, mark: 83.3 });
    expect(progressShare({ value: 140 }).at).toBe(100);
  });
});

describe('money', () => {
  it('writes amounts in their currency', () => {
    expect(formatMoney(1240.5)).toBe('$1,240.50');
    expect(formatMoney(-3.2)).toBe('−$3.20');
    expect(formatMoney(48210, { compact: true })).toBe('$48.2k');
    expect(formatMoney(0.0421)).toBe('$0.042');
    expect(formatMoney(0.06)).toBe('$0.06');
    expect(formatMoney(0.004)).toBe('$0.004');
    expect(formatMoney(0.00011)).toBe('$0.00011');
    expect(formatMoney(18.9, { currency: 'EUR', sign: true })).toBe('+€18.90');
  });
  it('signs changes', () => {
    expect(formatSignedPercent(4.71)).toBe('+4.7%');
    expect(formatSignedPercent(-2.1)).toBe('−2.1%');
    expect(seriesChange([0.58, 0.62])).toBeCloseTo(6.9, 1);
  });
});
