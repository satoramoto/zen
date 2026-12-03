import { Tree } from '../../../foundation/view/Tree';
import { categoryChartView, type CategoryChartModelProps } from './CategoryChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

// The props and the tree are framework-free, in the model; this file, `CategoryChart.svelte` and
// `CategoryChart.dom.ts` only hand the model's tree to their `Tree`.
export type { CategoryChartModelProps, CategorySeries } from './CategoryChart.model';

export type CategoryChartProps = CategoryChartModelProps;

export function CategoryChart(props: CategoryChartProps) {
  return <Tree tree={categoryChartView(props)} />;
}

export default CategoryChart;
