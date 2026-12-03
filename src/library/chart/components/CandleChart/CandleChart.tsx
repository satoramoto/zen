import { Tree } from '../../../foundation/view/Tree';
import { candleChartView, type CandleChartModelProps } from './CandleChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

// The props and the tree are framework-free, in the model; this file, `CandleChart.svelte` and
// `CandleChart.dom.ts` only hand the model's tree to their `Tree`.
export type { CandleChartModelProps, Candle } from './CandleChart.model';

export type CandleChartProps = CandleChartModelProps;

/**
 * **Job.** A market's price over time as candles: each period's open, high, low and close as a body
 * and wick, up in the gain ink and down in the loss ink, volume along the foot, the price scale on
 * the right and the last close tagged.
 *
 * **Parts.** `root`, `plot` (the SVG; each candle `data-direction`).
 */
export function CandleChart(props: CandleChartProps) {
  return <Tree tree={candleChartView(props)} />;
}

export default CandleChart;
