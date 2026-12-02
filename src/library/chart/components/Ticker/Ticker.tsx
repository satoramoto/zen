import { Tree } from '../../../foundation/view/Tree';
import { tickerView, type TickerModelProps } from './Ticker.model';
import '../../../primitives/Text/Text.css';
import '../../../components/Sparkline/Sparkline.css';
import './Ticker.css';

// The props and the tree are framework-free, in the model; this file, `Ticker.svelte` and
// `Ticker.dom.ts` only hand the model's tree to their `Tree`.
export type { TickerModelProps } from './Ticker.model';

export type TickerProps = TickerModelProps;

/**
 * **Job.** One market's price at a glance: its symbol and name, a sparkline of recent prices, the
 * price and its change in the gain or loss ink. A `row` lines up in a list of markets; a `card`
 * stands alone with a wider shaded sparkline.
 *
 * **Parts.** `root` (`data-layout`, `data-direction`), `symbol`, `price`, `change`.
 */
export function Ticker(props: TickerProps) {
  return <Tree tree={tickerView(props)} />;
}

export default Ticker;
