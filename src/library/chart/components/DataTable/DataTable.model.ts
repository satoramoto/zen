// DataTable's model: rows of records under typed columns, framework-free. Each column says what its
// values are (words, numbers, money, a percent, a signed change, a sparkline, a status or a share of
// the column's largest) and the model writes and aligns them: words to the start, figures to the end
// in tabular digits, changes in the gain or loss ink. Heads sort (the `sort` handler, kept as view
// state, reported through `onSort`), a total row sums the columns that ask for it, and a long table
// scrolls under a head that stays put.
import { each, h, styleText, when, wire, type Handlers, type Node } from '../../../foundation/view/Tree.model';
import type { ViewState } from '../../../foundation/view/viewState';
import { textNode, type TextTone } from '../../../primitives/Text/Text.model';
import { sparklineView } from '../../../components/Sparkline/Sparkline.model';
import { changeTone, formatSignedPercent, formatMoney, perUnit } from '../../model/money';

/** What a column's values are, and so how they are written and aligned. */
export type DataColumnKind = 'text' | 'number' | 'money' | 'percent' | 'change' | 'spark' | 'status' | 'share';

/** A status cell: a word and the tone of its dot. */
export interface DataStatus {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'accent' | 'muted';
}

export type DataCell = string | number | readonly number[] | DataStatus | null | undefined;

/** A row: a value per column key, and an optional `id` that keys it (else its index). */
export type DataRow = { id?: string } & Record<string, DataCell>;

export interface DataColumn {
  key: string;
  /** The head. */
  label: string;
  /** Default `text`. */
  kind?: DataColumnKind;
  /** Money columns: ISO code. Default `USD`. */
  currency?: string;
  /** Money columns: `$0.42 / hr`. Number columns: written after the figure (`ms`, ` GB`). */
  per?: string;
  unit?: string;
  /** Digits after the point (numbers, percents, changes; money picks its own unless given). */
  decimals?: number;
  /** Money: thousands as `k`. */
  compact?: boolean;
  /** Heads sort unless `false`; sparklines never do. */
  sortable?: boolean;
  /** Sum this column in the total row. */
  total?: boolean;
}

export type SortDirection = 'asc' | 'desc';
export interface DataSort {
  key: string;
  direction: SortDirection;
}

export interface DataTableModelProps {
  columns: readonly DataColumn[];
  rows: readonly DataRow[];
  /** The table's name: its caption, and what a screen reader calls it. */
  label: string;
  /** Show the caption above the table. Default true. */
  caption?: boolean;
  /** The order the rows start in. */
  sort?: DataSort;
  /** A head was picked: the order now asked for. */
  onSort?(sort: DataSort): void;
  /** `compact` rows for dense screens. Default `regular`. */
  density?: 'regular' | 'compact';
  /** Shade every other row. */
  striped?: boolean;
  /** The first column heads its row. Default true. */
  rowHeads?: boolean;
  /** The id (or index) of the row picked out. */
  selected?: string;
  /** The total row's head. Default `Total`. */
  totalLabel?: string;
  /** What stands in for the rows when there are none. Default `No rows.` */
  empty?: string;
  /** A height past which the rows scroll under the head (`20rem`). */
  maxHeight?: string;
}

export interface DataTableState {
  /** The order picked by a head, over `sort`. */
  sort?: DataSort;
}

export const dataTableState = (): DataTableState => ({});

const FIGURES: ReadonlySet<DataColumnKind> = new Set(['number', 'money', 'percent', 'change', 'share']);
const kindOf = (column: DataColumn): DataColumnKind => column.kind ?? 'text';
const isFigure = (column: DataColumn) => FIGURES.has(kindOf(column));
const sortableOf = (column: DataColumn) => kindOf(column) !== 'spark' && column.sortable !== false;

/** A value as the column writes it. */
export function formatCell(column: DataColumn, value: DataCell): string {
  if (value === null || value === undefined) return '—';
  const kind = kindOf(column);
  if (typeof value === 'number') {
    if (kind === 'money') return perUnit(formatMoney(value, { currency: column.currency, decimals: column.decimals, compact: column.compact }), column.per);
    if (kind === 'percent') return `${value.toFixed(column.decimals ?? 1)}%`;
    if (kind === 'change') return formatSignedPercent(value, column.decimals ?? 1);
    const digits = column.decimals ?? (Number.isInteger(value) ? 0 : 2);
    return `${value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}${column.unit ?? ''}`;
  }
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(', ');
  return (value as DataStatus).label;
}

/** The value a row sorts by in a column: a number, a word, or a status's word. */
function sortValue(value: DataCell): number | string {
  if (value === null || value === undefined) return Number.NEGATIVE_INFINITY;
  if (typeof value === 'number' || typeof value === 'string') return value;
  if (Array.isArray(value)) return value[value.length - 1] ?? 0;
  return (value as DataStatus).label;
}

/** The rows in order: stable, empty cells last either way. */
export function sortRows(rows: readonly DataRow[], sort: DataSort | undefined): DataRow[] {
  const indexed = rows.map((row, at) => ({ row, at }));
  if (!sort) return rows.slice();
  const sign = sort.direction === 'asc' ? 1 : -1;
  indexed.sort((a, b) => {
    const x = sortValue(a.row[sort.key]);
    const y = sortValue(b.row[sort.key]);
    const xEmpty = x === Number.NEGATIVE_INFINITY;
    const yEmpty = y === Number.NEGATIVE_INFINITY;
    if (xEmpty !== yEmpty) return xEmpty ? 1 : -1;
    const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return order * sign || a.at - b.at;
  });
  return indexed.map(({ row }) => row);
}

/** The order a head asks for: the same head flips it; a new head starts high-first for figures, A–Z for words. */
export function nextSort(columns: readonly DataColumn[], now: DataSort | undefined, key: string): DataSort {
  if (now?.key === key) return { key, direction: now.direction === 'asc' ? 'desc' : 'asc' };
  const column = columns.find((c) => c.key === key);
  return { key, direction: column && isFigure(column) ? 'desc' : 'asc' };
}

/** A column's sum over the rows, for the total row. */
export function columnTotal(rows: readonly DataRow[], key: string): number {
  return rows.reduce((sum, row) => sum + (typeof row[key] === 'number' ? (row[key] as number) : 0), 0);
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

function headCell(column: DataColumn, sort: DataSort | undefined): Node {
  const sorted = sort?.key === column.key ? sort.direction : undefined;
  const label = textNode({ role: 'label', size: 'caption', tone: sorted ? 'primary' : 'secondary', leading: 'tight' }, {}, column.label);
  const align = isFigure(column) ? 'end' : 'start';
  return h(
    'th',
    { scope: 'col', class: 'lib-dtable__head', 'data-align': align, 'data-kind': kindOf(column), 'aria-sort': sorted ? ARIA_SORT[sorted] : undefined },
    sortableOf(column)
      ? wire(
          h(
            'button',
            { type: 'button', class: 'lib-dtable__sort', 'data-part': 'sort', 'data-key': column.key, 'data-sorted': sorted },
            label,
            h('svg', { class: 'lib-dtable__arrow', viewBox: '0 0 8 8', 'aria-hidden': 'true' }, h('path', { d: sorted === 'asc' ? 'M1 5.5 4 2.5 7 5.5' : 'M1 2.5 4 5.5 7 2.5' })),
          ),
          { on: { click: 'sort' } },
        )
      : label,
  );
}

function bodyCell(column: DataColumn, row: DataRow, shareMax: Record<string, number>, head: boolean, rowName: string): Node {
  const kind = kindOf(column);
  const value = row[column.key];
  const attrs = { class: `lib-dtable__cell${head ? ' lib-dtable__rowhead' : ''}`, 'data-align': isFigure(column) ? 'end' : 'start', 'data-kind': kind, ...(head ? { scope: 'row' } : {}) };
  const tag = head ? 'th' : 'td';
  if (kind === 'spark' && Array.isArray(value)) return h(tag, attrs, sparklineView({ values: value as number[], label: `${rowName} ${column.label}`, dot: false }));
  if (kind === 'status' && value && typeof value === 'object' && !Array.isArray(value)) {
    const status = value as DataStatus;
    return h(tag, attrs, h('span', { class: 'lib-dtable__status' }, h('span', { class: 'lib-dtable__dot', 'data-tone': status.tone, 'aria-hidden': 'true' }), textNode({ role: 'body', size: 'label', tone: 'secondary', leading: 'tight' }, {}, status.label)));
  }
  const text = formatCell(column, value);
  const tone: TextTone | undefined = kind === 'change' && typeof value === 'number' ? changeTone(value) : value === null || value === undefined ? 'faint' : undefined;
  const words = textNode({ role: 'body', size: 'label', tone: tone ?? (head ? 'primary' : 'secondary'), weight: head ? 'strong' : undefined, tabular: isFigure(column), leading: 'tight' }, {}, text);
  if (kind === 'share' && typeof value === 'number') {
    const share = shareMax[column.key] > 0 ? Number(((Math.max(value, 0) / shareMax[column.key]) * 100).toFixed(1)) : 0;
    return h(tag, attrs, h('span', { class: 'lib-dtable__share' }, h('span', { class: 'lib-dtable__bar', 'aria-hidden': 'true' }, h('span', { class: 'lib-dtable__fill', style: styleText({ width: `${share}%` }) })), words));
  }
  return h(tag, attrs, words);
}

export function dataTableView(props: DataTableModelProps, state: DataTableState = {}): Node {
  const { columns, rows, label, caption = true, density = 'regular', striped = false, rowHeads = true, selected, totalLabel = 'Total', empty = 'No rows.', maxHeight } = props;
  const sort = state.sort ?? props.sort;
  const ordered = sortRows(rows, sort);
  const shareMax = Object.fromEntries(columns.filter((c) => kindOf(c) === 'share').map((c) => [c.key, Math.max(0, ...rows.map((r) => (typeof r[c.key] === 'number' ? (r[c.key] as number) : 0)))]));
  const totals = columns.some((c) => c.total);
  const keyOf = (row: DataRow) => row.id ?? String(rows.indexOf(row));
  return h(
    'div',
    {
      class: 'lib-dtable',
      'data-part': 'root',
      'data-density': density,
      'data-striped': striped ? 'true' : undefined,
      'data-scroll': maxHeight ? 'true' : undefined,
      role: 'region',
      'aria-label': label,
      tabindex: '0',
      style: styleText({ 'max-block-size': maxHeight }),
    },
    h(
      'table',
      { class: 'lib-dtable__table' },
      when(caption, () => h('caption', { class: 'lib-dtable__caption' }, textNode({ role: 'label', size: 'caption', tone: 'muted' }, {}, label))),
      h('thead', {}, h('tr', {}, ...columns.map((column) => headCell(column, sort)))),
      h(
        'tbody',
        {},
        ordered.length
          ? each(
              ordered,
              keyOf,
              (row) =>
                h(
                  'tr',
                  { 'data-selected': selected !== undefined && keyOf(row) === selected ? 'true' : undefined, 'aria-selected': selected !== undefined && keyOf(row) === selected ? 'true' : undefined },
                  ...columns.map((column, at) => bodyCell(column, row, shareMax, rowHeads && at === 0, formatCell(columns[0], row[columns[0].key]))),
                ),
            )
          : [h('tr', {}, h('td', { class: 'lib-dtable__empty', colspan: String(columns.length) }, textNode({ role: 'body', size: 'label', tone: 'muted' }, {}, empty)))],
      ),
      when(totals && ordered.length > 0, () =>
        h(
          'tfoot',
          {},
          h(
            'tr',
            {},
            ...columns.map((column, at) =>
              at === 0
                ? h('th', { scope: 'row', class: 'lib-dtable__cell lib-dtable__total', 'data-align': 'start' }, textNode({ role: 'label', size: 'caption', tone: 'secondary', leading: 'tight' }, {}, totalLabel))
                : h(
                    'td',
                    { class: 'lib-dtable__cell lib-dtable__total', 'data-align': isFigure(column) ? 'end' : 'start' },
                    column.total ? textNode({ role: 'body', size: 'label', weight: 'strong', tabular: true, leading: 'tight' }, {}, formatCell(column, columnTotal(rows, column.key))) : null,
                  ),
            ),
          ),
        ),
      ),
    ),
  );
}

/** The handler DataTable's tree names: `sort` (a head's button) orders by that column, flipping on a second pick. */
export function dataTableHandlers(props: DataTableModelProps, state: ViewState<DataTableState>): Handlers {
  return {
    sort: (event: Event) => {
      const key = (event.currentTarget as HTMLElement).getAttribute('data-key');
      if (!key) return;
      const next = nextSort(props.columns, state.get().sort ?? props.sort, key);
      state.set({ ...state.get(), sort: next });
      props.onSort?.(next);
    },
  };
}
