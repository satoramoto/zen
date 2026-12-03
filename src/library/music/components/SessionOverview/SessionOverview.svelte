<!--
  SessionOverview: the model's tree (`sessionOverviewView`, SessionOverview.model.ts) drawn by the
  Svelte `Tree`, as `SessionOverview.tsx` draws it with the React one; see SessionOverview.tsx for
  the job and the tuning knobs.
-->
<script lang="ts">
  import Tree from '../../../foundation/view/Tree.svelte';
  import { sessionOverviewHandlers, sessionOverviewView, type SessionOverviewModelProps } from './SessionOverview.model';
  import './SessionOverview.css';

  let props: SessionOverviewModelProps = $props();
</script>

<Tree tree={sessionOverviewView(props)} handlers={sessionOverviewHandlers(props)} />
