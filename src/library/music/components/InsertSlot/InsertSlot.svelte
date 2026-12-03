<!--
  InsertSlot: the model's tree (`insertSlotView`, InsertSlot.model.ts) drawn by the Svelte `Tree`,
  as `InsertSlot.tsx` draws it with the React one; see InsertSlot.tsx for the job and the tuning knobs.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { insertSlotHandlers, insertSlotView, type InsertSlotModelProps } from './InsertSlot.model';
  import '../../../primitives/Text/Text.css';
  import './InsertSlot.css';

  let props: InsertSlotModelProps = $props();
</script>

<Tree tree={insertSlotView(props)} handlers={insertSlotHandlers(props)} />
