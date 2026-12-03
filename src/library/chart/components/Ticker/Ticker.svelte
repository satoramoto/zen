<!--
  Ticker: the model's tree (`tickerView`, Ticker.model.ts) drawn by the Svelte `Tree`, as `Ticker.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { tickerView, type TickerModelProps } from './Ticker.model';
  import '../../../primitives/Text/Text.css';
  import '../../../components/Sparkline/Sparkline.css';
  import './Ticker.css';

  let props: TickerModelProps = $props();
</script>

<Tree tree={tickerView(props)} />
