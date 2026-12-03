import { useState, useSyncExternalStore } from 'react';
import { Tree } from '../../../foundation/view/Tree';
import { viewState } from '../../../foundation/view/viewState';
import { dataTableHandlers, dataTableState, dataTableView, type DataTableModelProps } from './DataTable.model';
import '../../../primitives/Text/Text.css';
import '../../../components/Sparkline/Sparkline.css';
import './DataTable.css';

// The props, the tree and the sorting are framework-free, in the model; this file, `DataTable.svelte`
// and `DataTable.dom.ts` only hand its tree to their `Tree`, with the order a head picked as view state.
export type { DataTableModelProps, DataColumn, DataColumnKind, DataRow, DataCell, DataStatus, DataSort, SortDirection } from './DataTable.model';

export type DataTableProps = DataTableModelProps;

/**
 * **Job.** Rows of records under typed columns: pools, payouts, prices, machines. Each column says
 * what its values are and the table writes them: words to the start, figures to the end in tabular
 * digits, money in its currency, changes in the gain or loss ink, a sparkline, a status dot or a
 * bar of the column's largest.
 *
 * **Behaviour.** A head's button sorts by its column (figures high first, words A–Z; again flips);
 * `aria-sort` says which. `sort` is the starting order, `onSort` hears each pick. Columns with
 * `total` are summed in a footer row. With `maxHeight` the rows scroll under a head that stays put;
 * wider than its box, the table scrolls sideways and never widens the page.
 *
 * **Parts.** `root` (`data-density`, `data-striped`), `sort` (each head's button, `data-sorted`).
 */
export function DataTable(props: DataTableProps) {
  const [own] = useState(() => viewState(dataTableState()));
  const state = useSyncExternalStore(own.subscribe, own.get);
  return <Tree tree={dataTableView(props, state)} handlers={dataTableHandlers(props, own)} />;
}

export default DataTable;
