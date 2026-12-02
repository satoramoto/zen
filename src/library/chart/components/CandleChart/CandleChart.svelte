<!--
  CandleChart: the model's tree (`candleChartView`, CandleChart.model.ts) drawn by the Svelte `Tree`, as `CandleChart.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { candleChartView, type CandleChartModelProps } from './CandleChart.model';
  import '../../../primitives/Text/Text.css';
  import '../../chart.css';

  let props: CandleChartModelProps = $props();
</script>

<Tree tree={candleChartView(props)} />
