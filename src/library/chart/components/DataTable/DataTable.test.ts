import { describe, expect, it } from 'vitest';
import { columnTotal, formatCell, nextSort, sortRows, type DataColumn } from './DataTable.model';

const columns: DataColumn[] = [{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price', kind: 'money', per: 'hr' }];
const rows = [{ name: 'b', price: 2 }, { name: 'a', price: null }, { name: 'c', price: 1 }];

describe('DataTable model', () => {
  it('writes each kind', () => {
    expect(formatCell(columns[1], 0.42)).toBe('$0.42 / hr');
    expect(formatCell({ key: 'c', label: 'C', kind: 'change' }, -2.14)).toBe('−2.1%');
    expect(formatCell({ key: 'n', label: 'N', kind: 'number', unit: ' ms' }, 1204)).toBe('1,204 ms');
    expect(formatCell(columns[0], null)).toBe('—');
  });
  it('sorts with empty cells last either way', () => {
    expect(sortRows(rows, { key: 'price', direction: 'desc' }).map((r) => r.name)).toEqual(['b', 'c', 'a']);
    expect(sortRows(rows, { key: 'price', direction: 'asc' }).map((r) => r.name)).toEqual(['c', 'b', 'a']);
    expect(sortRows(rows, { key: 'name', direction: 'asc' }).map((r) => r.name)).toEqual(['a', 'b', 'c']);
  });
  it('starts figures high first and flips on a second pick', () => {
    expect(nextSort(columns, undefined, 'price')).toEqual({ key: 'price', direction: 'desc' });
    expect(nextSort(columns, undefined, 'name')).toEqual({ key: 'name', direction: 'asc' });
    expect(nextSort(columns, { key: 'price', direction: 'desc' }, 'price')).toEqual({ key: 'price', direction: 'asc' });
  });
  it('totals numbers only', () => {
    expect(columnTotal(rows, 'price')).toBe(3);
  });
});
