// Ticker's model: one market's price at a glance, framework-free. The symbol and its name, a
// sparkline of the recent prices, the price in its currency and the change in the gain or loss
// ink. A `row` sits in a list; a `card` stands alone on a dashboard.
import { h, when, type Node } from '../../../foundation/view/Tree.model';
import { textNode } from '../../../primitives/Text/Text.model';
import { sparklineView } from '../../../components/Sparkline/Sparkline.model';
import { changeTone, directionOf, formatSignedPercent, formatMoney, perUnit, seriesChange } from '../../model/money';

export interface TickerModelProps {
  /** The short name (`RTX4090`, `KRX`). */
  symbol: string;
  /** What it is (`RTX 4090 · per hour`). */
  name?: string;
  price: number;
  /** ISO 4217 code. Default `USD`. */
  currency?: string;
  /** A price's unit (`hr`). */
  per?: string;
  decimals?: number;
  /** The change in percent. Default from `values`, first to last. */
  change?: number;
  /** The change's period. Default `24h`. */
  changeLabel?: string;
  /** Recent prices, drawn as a sparkline. */
  values?: readonly number[];
  /** Default `row`. */
  layout?: 'row' | 'card';
}

export function tickerView({ symbol, name, price, currency, per, decimals, change, changeLabel = '24h', values, layout = 'row' }: TickerModelProps): Node {
  const moved = change ?? (values ? seriesChange(values) : 0);
  const money = perUnit(formatMoney(price, { currency, decimals }), per);
  return h(
    'div',
    { class: 'lib-ticker', 'data-part': 'root', 'data-layout': layout, 'data-direction': directionOf(moved), role: 'group', 'aria-label': `${symbol}${name ? `, ${name}` : ''}: ${money}, ${formatSignedPercent(moved)} ${changeLabel}` },
    h(
      'div',
      { class: 'lib-ticker__id' },
      textNode({ role: 'label', weight: 'strong', leading: 'tight' }, { 'data-part': 'symbol' }, symbol),
      when(!!name, () => textNode({ role: 'body', size: 'caption', tone: 'muted', truncate: true, leading: 'tight' }, {}, name!)),
    ),
    when(!!values && values.length > 1, () => h('div', { class: 'lib-ticker__spark' }, sparklineView({ values: values!, label: `${symbol}, ${changeLabel}`, area: layout === 'card' }))),
    h(
      'div',
      { class: 'lib-ticker__figures' },
      textNode({ role: 'numeral', size: layout === 'card' ? 'heading' : 'label', tabular: true, leading: 'tight' }, { 'data-part': 'price' }, money),
      h(
        'span',
        { class: 'lib-ticker__change' },
        textNode({ role: 'body', size: 'caption', weight: 'strong', tone: changeTone(moved), tabular: true, leading: 'tight' }, { 'data-part': 'change' }, formatSignedPercent(moved)),
        when(layout === 'card', () => textNode({ role: 'body', size: 'caption', tone: 'muted', leading: 'tight' }, {}, changeLabel)),
      ),
    ),
  );
}
