// DataTable as the DOM renderer draws it: the same tree and handlers as `DataTable.tsx` and `DataTable.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { dataTableHandlers, dataTableState, dataTableView, type DataTableModelProps } from './DataTable.model';
import '../../../primitives/Text/Text.css';
import '../../../components/Sparkline/Sparkline.css';
import './DataTable.css';

export const DataTableDom = domPart<DataTableModelProps>({ events: ['onSort'] }, (props, use) => {
  const own = use.state(dataTableState);
  return { tree: dataTableView(props, own.get()), handlers: dataTableHandlers(props, own) };
});
