<!--
  CategoryChart: the model's tree (`categoryChartView`, CategoryChart.model.ts) drawn by the Svelte `Tree`, as `CategoryChart.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { categoryChartView, type CategoryChartModelProps } from './CategoryChart.model';
  import '../../../primitives/Text/Text.css';
  import '../../chart.css';

  let props: CategoryChartModelProps = $props();
</script>

<Tree tree={categoryChartView(props)} />
