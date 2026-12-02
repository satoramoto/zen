<!--
  DataTable: the model's tree (`dataTableView`, DataTable.model.ts) drawn by the Svelte `Tree`, as
  `DataTable.tsx` draws it with the React one; see DataTable.tsx for the job and the parts. The order
  a head picked is view state here (`foundation/view/viewState.ts`).
-->
<script lang="ts">
  import { fromStore } from 'svelte/store';
  import Tree from '../../../foundation/view/Tree.svelte';
  import { viewState } from '../../../foundation/view/viewState';
  import { dataTableHandlers, dataTableState, dataTableView, type DataTableModelProps } from './DataTable.model';
  import '../../../primitives/Text/Text.css';
  import '../../../components/Sparkline/Sparkline.css';
  import './DataTable.css';

  let props: DataTableModelProps = $props();
  const own = viewState(dataTableState());
  const state = fromStore(own);
</script>

<Tree tree={dataTableView(props, state.current)} handlers={dataTableHandlers(props, own)} />
