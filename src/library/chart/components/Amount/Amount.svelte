<!--
  Amount: the model's tree (`amountView`, Amount.model.ts) drawn by the Svelte `Tree`, as `Amount.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { amountView, type AmountModelProps } from './Amount.model';
  import '../../../primitives/Text/Text.css';
  import './Amount.css';

  let props: AmountModelProps = $props();
</script>

<Tree tree={amountView(props)} />
