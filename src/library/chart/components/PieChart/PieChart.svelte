<!--
  PieChart: the model's tree (`pieChartView`, PieChart.model.ts) drawn by the Svelte `Tree`, as `PieChart.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { pieChartView, type PieChartModelProps } from './PieChart.model';
  import '../../../primitives/Text/Text.css';
  import '../../chart.css';

  let props: PieChartModelProps = $props();
</script>

<Tree tree={pieChartView(props)} />
