import { Tree } from '../../../foundation/view/Tree';
import { radarChartView, type RadarChartModelProps } from './RadarChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

// The props and the tree are framework-free, in the model; this file, `RadarChart.svelte` and
// `RadarChart.dom.ts` only hand the model's tree to their `Tree`.
export type { RadarChartModelProps, RadarSeries } from './RadarChart.model';

export type RadarChartProps = RadarChartModelProps;

export function RadarChart(props: RadarChartProps) {
  return <Tree tree={radarChartView(props)} />;
}

export default RadarChart;
