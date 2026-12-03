// CandleChart's model: a market's price over time as candles, framework-free. Each period's open,
// high, low and close as a body and a wick (up in the gain ink, down in the loss ink), the volume
// as bars along the foot, the price scale on the right and the last close as a dashed line with its
// price tagged. Drawn with the plot helpers the other drawn charts share.
import { h, type Node } from '../../../foundation/view/Tree.model';
import { chartFrame, niceTicks, plotCanvas, r2, scale, textWidth } from '../../model/plot';
import { formatMoney, formatSignedPercent } from '../../model/money';

export interface Candle {
  /** The period (`Mon`, `09:00`). */
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface CandleChartModelProps {
  candles: readonly Candle[];
  /** Its accessible name (`RTX 4090, price per hour`). */
  label: string;
  /** ISO 4217 code for the scale. Default `USD`. */
  currency?: string;
  /** Volume bars along the foot. Default when any candle has a volume. */
  volume?: boolean;
  /** The last close as a dashed line and a tag. Default true. */
  last?: boolean;
  /** Write every nth period's label. Default so that labels do not crowd. */
  every?: number;
  width?: number;
  height?: number;
}

const PAD = 6;
const LINE = 14;

/** The prices a scale must cover. */
export function candleRange(candles: readonly Candle[]): [number, number] {
  if (!candles.length) return [0, 1];
  return [Math.min(...candles.map((c) => c.low)), Math.max(...candles.map((c) => c.high))];
}

export function candleChartView({ candles, label, currency, volume, last = true, every, width = 480, height = 260 }: CandleChartModelProps): Node {
  const [lo, hi] = candleRange(candles);
  const ticks = niceTicks(lo, hi, 5);
  const money = (v: number) => formatMoney(v, { currency });
  const tickLabels = ticks.map(money);
  const withVolume = volume ?? candles.some((c) => c.volume !== undefined);
  const right = Math.max(...tickLabels.map(textWidth), textWidth(money(candles[candles.length - 1]?.close ?? 0)) + 8) + PAD * 2;
  const box = { x: PAD, y: PAD + LINE / 2, w: width - PAD - right, h: height - PAD - LINE / 2 - LINE - 6 };
  const volH = withVolume ? box.h * 0.2 : 0;
  const priceH = box.h - volH - (withVolume ? PAD : 0);
  const y = scale([ticks[0], ticks[ticks.length - 1]], [box.y + priceH, box.y]);
  const band = candles.length ? box.w / candles.length : box.w;
  const body = Math.max(Math.min(band * 0.62, 18), 2);
  const cx = (i: number) => box.x + band * (i + 0.5);
  const step = every ?? Math.max(1, Math.ceil(candles.length / Math.max(1, Math.floor(box.w / (Math.max(...candles.map((c) => textWidth(c.label)), 1) + 16)))));
  const axes: Node[] = [];
  ticks.forEach((t, i) => {
    axes.push(h('line', { class: 'lib-plot__grid', 'data-zero': i === 0 ? 'true' : undefined, x1: String(r2(box.x)), x2: String(r2(box.x + box.w)), y1: String(r2(y(t))), y2: String(r2(y(t))) }));
    axes.push(h('text', { class: 'lib-plot__tick', x: String(r2(box.x + box.w + PAD)), y: String(r2(y(t) + 4)), 'text-anchor': 'start' }, tickLabels[i]));
  });
  candles.forEach((c, i) => {
    if (i % step === 0) axes.push(h('text', { class: 'lib-plot__tick', x: String(r2(cx(i))), y: String(r2(box.y + box.h + LINE + 2)), 'text-anchor': 'middle' }, c.label));
  });
  const marks: Node[] = [];
  if (withVolume) {
    const most = Math.max(1, ...candles.map((c) => c.volume ?? 0));
    const foot = box.y + box.h;
    candles.forEach((c, i) => {
      const tall = ((c.volume ?? 0) / most) * volH;
      marks.push(h('rect', { class: 'lib-plot__volume', 'data-direction': c.close >= c.open ? 'up' : 'down', x: String(r2(cx(i) - body / 2)), y: String(r2(foot - tall)), width: String(r2(body)), height: String(r2(tall)) }));
    });
  }
  candles.forEach((c, i) => {
    const way = c.close > c.open ? 'up' : c.close < c.open ? 'down' : 'flat';
    const top = y(Math.max(c.open, c.close));
    const bottom = y(Math.min(c.open, c.close));
    marks.push(
      h(
        'g',
        { class: 'lib-plot__candle', 'data-direction': way, 'data-key': String(i) },
        h('line', { class: 'lib-plot__wick', x1: String(r2(cx(i))), x2: String(r2(cx(i))), y1: String(r2(y(c.high))), y2: String(r2(y(c.low))) }),
        h('rect', { class: 'lib-plot__body', x: String(r2(cx(i) - body / 2)), y: String(r2(top)), width: String(r2(body)), height: String(r2(Math.max(bottom - top, 1))) }),
      ),
    );
  });
  const end = candles[candles.length - 1];
  if (last && end) {
    const ly = y(end.close);
    marks.push(h('line', { class: 'lib-plot__last', x1: String(r2(box.x)), x2: String(r2(box.x + box.w)), y1: String(r2(ly)), y2: String(r2(ly)) }));
    marks.push(h('rect', { class: 'lib-plot__tag', 'data-direction': end.close >= candles[0].open ? 'up' : 'down', x: String(r2(box.x + box.w + 2)), y: String(r2(ly - LINE / 2 - 1)), width: String(r2(right - 4)), height: String(LINE + 2), rx: '3' }));
    marks.push(h('text', { class: 'lib-plot__value lib-plot__value--inside', x: String(r2(box.x + box.w + PAD)), y: String(r2(ly + 4)), 'text-anchor': 'start' }, money(end.close)));
  }
  const moved = candles.length ? ((end!.close - candles[0].open) / (candles[0].open || 1)) * 100 : 0;
  const drawing = h(
    'svg',
    { class: 'lib-plot__svg', 'data-part': 'plot', viewBox: `0 0 ${width} ${height}`, width: String(width), height: String(height), role: 'img', 'aria-label': `${label}: ${candles.length} periods, ${money(lo)} to ${money(hi)}${end ? `, last ${money(end.close)}, ${formatSignedPercent(moved)}` : ''}` },
    h('g', { class: 'lib-plot__axes' }, ...axes),
    h('g', { class: 'lib-plot__marks' }, ...marks),
  );
  return chartFrame('lib-candles', label, null, 'none', plotCanvas(drawing, width, height));
}
