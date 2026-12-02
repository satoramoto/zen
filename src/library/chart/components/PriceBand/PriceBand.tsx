import { Tree } from '../../../foundation/view/Tree';
import { priceBandView, type PriceBandModelProps } from './PriceBand.model';
import '../../../primitives/Text/Text.css';
import './PriceBand.css';

// The props and the tree are framework-free, in the model; this file, `PriceBand.svelte` and
// `PriceBand.dom.ts` only hand the model's tree to their `Tree`.
export type { PriceBandModelProps } from './PriceBand.model';

export type PriceBandProps = PriceBandModelProps;

/**
 * **Job.** Where a price stands against the market and your limit: the market's range over the
 * period shaded on a rail, the price now as a tick and your limit as a flag, with the three figures
 * under it and, above, whether the price is within your limit (the work runs) or over it (it waits).
 *
 * **Parts.** `root` (`data-within`), `verdict`, `rail`, `range`, `price`, `limit`.
 */
export function PriceBand(props: PriceBandProps) {
  return <Tree tree={priceBandView(props)} />;
}

export default PriceBand;
