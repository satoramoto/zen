<!--
  PriceBand: the model's tree (`priceBandView`, PriceBand.model.ts) drawn by the Svelte `Tree`, as `PriceBand.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { priceBandView, type PriceBandModelProps } from './PriceBand.model';
  import '../../../primitives/Text/Text.css';
  import './PriceBand.css';

  let props: PriceBandModelProps = $props();
</script>

<Tree tree={priceBandView(props)} />
