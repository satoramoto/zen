import { Tree } from '../../../foundation/view/Tree';
import { scatterChartView, type ScatterChartModelProps } from './ScatterChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

// The props and the tree are framework-free, in the model; this file, `ScatterChart.svelte` and
// `ScatterChart.dom.ts` only hand the model's tree to their `Tree`.
export type { ScatterChartModelProps, ScatterSeries, ScatterPoint } from './ScatterChart.model';

export type ScatterChartProps = ScatterChartModelProps;

export function ScatterChart(props: ScatterChartProps) {
  return <Tree tree={scatterChartView(props)} />;
}

export default ScatterChart;
