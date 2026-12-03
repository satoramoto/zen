<!--
  ScatterChart: the model's tree (`scatterChartView`, ScatterChart.model.ts) drawn by the Svelte `Tree`, as `ScatterChart.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { scatterChartView, type ScatterChartModelProps } from './ScatterChart.model';
  import '../../../primitives/Text/Text.css';
  import '../../chart.css';

  let props: ScatterChartModelProps = $props();
</script>

<Tree tree={scatterChartView(props)} />
