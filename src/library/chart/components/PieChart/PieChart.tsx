import { Tree } from '../../../foundation/view/Tree';
import { pieChartView, type PieChartModelProps } from './PieChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

// The props and the tree are framework-free, in the model; this file, `PieChart.svelte` and
// `PieChart.dom.ts` only hand the model's tree to their `Tree`.
export type { PieChartModelProps, PieSlice } from './PieChart.model';

export type PieChartProps = PieChartModelProps;

export function PieChart(props: PieChartProps) {
  return <Tree tree={pieChartView(props)} />;
}

export default PieChart;
