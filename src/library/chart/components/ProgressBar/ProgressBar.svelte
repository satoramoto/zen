<!--
  ProgressBar: the model's tree (`progressBarView`, ProgressBar.model.ts) drawn by the Svelte `Tree`, as `ProgressBar.tsx` draws it with the React one.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { progressBarView, type ProgressBarModelProps } from './ProgressBar.model';
  import '../../../primitives/Text/Text.css';
  import '../../chart.css';
import './ProgressBar.css';

  let props: ProgressBarModelProps = $props();
</script>

<Tree tree={progressBarView(props)} />
