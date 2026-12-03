import { Tree } from '../../../foundation/view/Tree';
import { amountView, type AmountModelProps } from './Amount.model';
import '../../../primitives/Text/Text.css';
import './Amount.css';

// The props and the tree are framework-free, in the model; this file, `Amount.svelte` and
// `Amount.dom.ts` only hand the model's tree to their `Tree`.
export type { AmountModelProps } from './Amount.model';

export type AmountProps = AmountModelProps;

/**
 * **Job.** A sum of money as a figure: earnings, a balance, a payout, a price. The amount in its
 * currency in the numeral face (thousands as `k` when `compact`), a price's unit after it, a
 * caption above and a signed change beside it in the gain or loss ink.
 *
 * **Parts.** `root` (`data-size`, `data-direction`), `value`, `per`, `change`.
 */
export function Amount(props: AmountProps) {
  return <Tree tree={amountView(props)} />;
}

export default Amount;
