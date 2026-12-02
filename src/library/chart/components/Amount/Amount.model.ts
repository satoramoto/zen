// Amount's model: a sum of money as a figure, framework-free. The amount in its currency in the
// numeral face, a price's unit after it (`/ hr`), a caption above, and a signed change beside it in
// the gain or loss ink with its period (`+4.7% 24h`). Where FigureStrip lays out a row of figures
// already written, Amount writes one from a number, so money reads the same everywhere.
import { h, when, type Node } from '../../../foundation/view/Tree.model';
import { textNode } from '../../../primitives/Text/Text.model';
import { changeTone, directionOf, formatSignedPercent, formatMoney } from '../../model/money';

export interface AmountModelProps {
  value: number;
  /** The caption above (`Earned this week`). */
  label?: string;
  /** ISO 4217 code. Default `USD`. */
  currency?: string;
  decimals?: number;
  /** Thousands as `k`, millions as `M`. */
  compact?: boolean;
  /** A price's unit: `hr` writes `/ hr` after the amount. */
  per?: string;
  /** A change in percent, written signed beside the amount. */
  change?: number;
  /** The change's period (`24h`, `vs last week`). */
  changeLabel?: string;
  /** How large the figure reads. Default `heading`. */
  size?: 'label' | 'heading' | 'display';
  /** A `+` before a positive amount (a gain, a credit). */
  sign?: boolean;
}

export function amountView({ value, label, currency, decimals, compact, per, change, changeLabel, size = 'heading', sign = false }: AmountModelProps): Node {
  const money = formatMoney(value, { currency, decimals, compact, sign });
  const spoken = `${label ? `${label}: ` : ''}${money}${per ? ` per ${per}` : ''}${change === undefined ? '' : `, ${formatSignedPercent(change)}${changeLabel ? ` ${changeLabel}` : ''}`}`;
  return h(
    'div',
    { class: 'lib-amount', 'data-part': 'root', 'data-size': size, 'data-direction': change === undefined ? undefined : directionOf(change), role: 'group', 'aria-label': spoken },
    when(!!label, () => textNode({ role: 'label', size: 'caption', tone: 'muted', className: 'lib-amount__label' }, {}, label!)),
    h(
      'div',
      { class: 'lib-amount__row' },
      textNode({ role: 'numeral', size: size === 'label' ? 'label' : size === 'display' ? 'display' : 'heading', tabular: true, leading: 'tight', className: 'lib-amount__value' }, { 'data-part': 'value' }, money),
      when(!!per, () => textNode({ role: 'body', size: 'label', tone: 'muted', leading: 'tight' }, { 'data-part': 'per' }, `/ ${per}`)),
      when(change !== undefined, () =>
        h(
          'span',
          { class: 'lib-amount__change', 'data-part': 'change' },
          textNode({ role: 'body', size: 'label', weight: 'strong', tone: changeTone(change!), tabular: true, leading: 'tight' }, {}, formatSignedPercent(change!)),
          when(!!changeLabel, () => textNode({ role: 'body', size: 'caption', tone: 'muted', leading: 'tight' }, {}, changeLabel!)),
        ),
      ),
    ),
  );
}
