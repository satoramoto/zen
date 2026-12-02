// PriceBand's model: where a price stands against the market and against your limit,
// framework-free. A rail over a price scale, the market's range today shaded on it, the price now
// as a tick and your limit as a flag; under it the three figures, and above it whether the price is
// within your limit (the job runs) or over it (it waits). Substrate's buyers set a price limit per
// hour and the market's range decides when their work runs: this is that picture.
import { h, styleText, when, type Node } from '../../../foundation/view/Tree.model';
import { textNode } from '../../../primitives/Text/Text.model';
import { formatMoney, perUnit } from '../../model/money';

export interface PriceBandModelProps {
  /** What is priced (`RTX 4090`). */
  label: string;
  /** The market's range over the period: its low and its high. */
  low: number;
  high: number;
  /** The price now. */
  price: number;
  /** Your limit: the most you will pay. */
  limit?: number;
  /** The scale's ends. Default a little past the range and the limit. */
  min?: number;
  max?: number;
  /** ISO 4217 code. Default `USD`. */
  currency?: string;
  /** The price's unit. Default `hr`. */
  per?: string;
  /** The range's period, as the figures read it. Default `24h`. */
  period?: string;
}

/** The scale's ends: the given ones, or the range and the limit with a tenth of their span each side. */
export function bandScale({ low, high, price, limit, min, max }: PriceBandModelProps): [number, number] {
  const values = [low, high, price, ...(limit === undefined ? [] : [limit])];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = (hi - lo || hi || 1) * 0.1;
  return [min ?? Math.max(0, lo - pad), max ?? hi + pad];
}

/** A value's place on the scale, 0–100. */
export function bandAt(value: number, [lo, hi]: [number, number]): number {
  return Number((Math.min(Math.max((value - lo) / (hi - lo || 1), 0), 1) * 100).toFixed(2));
}

export function priceBandView(props: PriceBandModelProps): Node {
  const { label, low, high, price, limit, currency, per = 'hr', period = '24h' } = props;
  const scale = bandScale(props);
  const money = (v: number) => formatMoney(v, { currency });
  const within = limit === undefined ? undefined : price <= limit;
  const verdict = within === undefined ? undefined : within ? 'Within your limit' : 'Over your limit';
  return h(
    'div',
    { class: 'lib-priceband', 'data-part': 'root', 'data-within': within === undefined ? undefined : String(within), role: 'group', 'aria-label': `${label}: ${perUnit(money(price), per)}, ${period} range ${money(low)} to ${money(high)}${limit === undefined ? '' : `, your limit ${money(limit)}, ${verdict!.toLowerCase()}`}` },
    h(
      'div',
      { class: 'lib-priceband__head' },
      textNode({ role: 'label', weight: 'strong', leading: 'tight' }, {}, label),
      when(verdict !== undefined, () =>
        h('span', { class: 'lib-priceband__verdict', 'data-part': 'verdict' }, h('span', { class: 'lib-priceband__dot', 'aria-hidden': 'true' }), textNode({ role: 'body', size: 'caption', weight: 'strong', tone: within ? 'success' : 'warning', leading: 'tight' }, {}, verdict!)),
      ),
    ),
    h(
      'div',
      { class: 'lib-priceband__rail', 'data-part': 'rail', 'aria-hidden': 'true' },
      h('span', { class: 'lib-priceband__range', 'data-part': 'range', style: styleText({ left: `${bandAt(low, scale)}%`, width: `${Number((bandAt(high, scale) - bandAt(low, scale)).toFixed(2))}%` }) }),
      when(limit !== undefined, () => h('span', { class: 'lib-priceband__limit', 'data-part': 'limit', style: styleText({ left: `${bandAt(limit!, scale)}%` }) },
        h('svg', { class: 'lib-priceband__flag', viewBox: '0 0 8 8', 'aria-hidden': 'true' }, h('path', { d: 'M0 0 8 4 0 8Z' })),
      )),
      h('span', { class: 'lib-priceband__price', 'data-part': 'price', style: styleText({ left: `${bandAt(price, scale)}%` }) }),
    ),
    h(
      'div',
      { class: 'lib-priceband__scale', 'aria-hidden': 'true' },
      textNode({ role: 'body', size: 'caption', tone: 'faint', tabular: true, leading: 'tight' }, {}, money(scale[0])),
      textNode({ role: 'body', size: 'caption', tone: 'faint', tabular: true, leading: 'tight' }, {}, money(scale[1])),
    ),
    h(
      'dl',
      { class: 'lib-priceband__figures' },
      figure('now', 'Now', perUnit(money(price), per)),
      figure('range', `${period} range`, `${money(low)}–${money(high)}`),
      limit === undefined ? null : figure('limit', 'Your limit', perUnit(money(limit), per)),
    ),
  );
}

function figure(part: string, term: string, value: string): Node {
  return h(
    'div',
    { class: 'lib-priceband__figure', 'data-figure': part },
    h('dt', {}, h('span', { class: 'lib-priceband__key', 'aria-hidden': 'true' }), textNode({ role: 'body', size: 'caption', tone: 'muted', leading: 'tight' }, {}, term)),
    h('dd', {}, textNode({ role: 'body', size: 'label', weight: 'strong', tabular: true, leading: 'tight' }, {}, value)),
  );
}
