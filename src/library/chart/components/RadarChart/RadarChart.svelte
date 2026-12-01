<!--
  RadarChart: the model's tree (`radarChartView`, RadarChart.model.ts) drawn by the Svelte `Tree`, as `RadarChart.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { radarChartView, type RadarChartModelProps } from './RadarChart.model';
  import '../../../primitives/Text/Text.css';
  import '../../chart.css';

  let props: RadarChartModelProps = $props();
</script>

<Tree tree={radarChartView(props)} />
