// ScatterChart's model: points on two value axes, drawn as SVG, framework-free. Each series is a
// set of points in its hue; a third number per point makes it a bubble, its area proportional to
// that number. Round ticks on both axes, split lines, and each axis's name.
import { h, type Node } from '../../../foundation/view/Tree.model';
import type { HueSlot } from '../../../components/hue';
import { chartFrame, plotCanvas, formatNumber, hueOf, legendView, niceTicks, r2, scale, textWidth, type LegendPlace } from '../../model/plot';

/** A point: x, y and, for a bubble, its size. */
export type ScatterPoint = readonly [number, number] | readonly [number, number, number];

export interface ScatterSeries {
  name: string;
  points: readonly ScatterPoint[];
  hue?: HueSlot;
}

export interface ScatterChartModelProps {
  series: readonly ScatterSeries[];
  /** Its accessible name. */
  label: string;
  /** The axes' names, drawn along them. */
  xLabel?: string;
  yLabel?: string;
  xUnit?: string;
  yUnit?: string;
  /** Split lines at each tick. Default true. */
  grid?: boolean;
  /** Default `bottom`; `none` when there is one series. */
  legend?: LegendPlace;
  /** The largest bubble's radius in px. Default 18. */
  maxRadius?: number;
  /** The drawing's size in px. Default 480 × 280. */
  width?: number;
  height?: number;
}

const PAD = 6;
const LINE = 14;

/** Round ticks covering the values, starting at zero when they are all positive and near it. */
function ticksOver(values: number[]): number[] {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return niceTicks(lo > 0 && lo < hi / 2 ? 0 : lo, hi, 5);
}

export function scatterChartView({ series, label, xLabel, yLabel, xUnit = '', yUnit = '', grid = true, legend, maxRadius = 18, width = 480, height = 280 }: ScatterChartModelProps): Node {
  const place: LegendPlace = legend ?? (series.length > 1 ? 'bottom' : 'none');
  const all = series.flatMap((s) => s.points);
  const xs = ticksOver(all.length ? all.map((p) => p[0]) : [0, 1]);
  const ys = ticksOver(all.length ? all.map((p) => p[1]) : [0, 1]);
  const sizes = all.map((p) => p[2]).filter((v): v is number => v !== undefined);
  const biggest = Math.max(0, ...sizes);
  const yLabels = ys.map((t) => formatNumber(t, yUnit));
  const left = Math.max(...yLabels.map(textWidth)) + PAD + (yLabel ? LINE + 2 : 0);
  const box = { x: left + PAD, y: PAD + LINE / 2, w: width - left - PAD * 2 - textWidth(formatNumber(xs[xs.length - 1], xUnit)) / 2, h: height - PAD - LINE / 2 - LINE - 6 - (xLabel ? LINE + 2 : 0) };
  // Bubbles keep their whole disc inside the plot: the scales stop a largest radius short of its edges.
  const inset = biggest > 0 ? maxRadius : 0;
  const x = scale([xs[0], xs[xs.length - 1]], [box.x + inset, box.x + box.w - inset]);
  const y = scale([ys[0], ys[ys.length - 1]], [box.y + box.h - inset, box.y + inset]);
  const axes: Node[] = [];
  xs.forEach((t) => {
    if (grid || t === xs[0]) axes.push(h('line', { class: 'lib-plot__grid', 'data-zero': t === xs[0] ? 'true' : undefined, x1: String(r2(x(t))), x2: String(r2(x(t))), y1: String(r2(box.y)), y2: String(r2(box.y + box.h)) }));
    axes.push(h('text', { class: 'lib-plot__tick', x: String(r2(x(t))), y: String(r2(box.y + box.h + LINE + 2)), 'text-anchor': 'middle' }, formatNumber(t, xUnit)));
  });
  ys.forEach((t, i) => {
    if (grid || t === ys[0]) axes.push(h('line', { class: 'lib-plot__grid', 'data-zero': t === ys[0] ? 'true' : undefined, x1: String(r2(box.x)), x2: String(r2(box.x + box.w)), y1: String(r2(y(t))), y2: String(r2(y(t))) }));
    axes.push(h('text', { class: 'lib-plot__tick', x: String(r2(box.x - PAD)), y: String(r2(y(t) + 4)), 'text-anchor': 'end' }, yLabels[i]));
  });
  if (xLabel) axes.push(h('text', { class: 'lib-plot__title', x: String(r2(box.x + box.w / 2)), y: String(r2(height - 2)), 'text-anchor': 'middle' }, xLabel));
  if (yLabel) {
    const yx = LINE - 2;
    const yy = box.y + box.h / 2;
    axes.push(h('text', { class: 'lib-plot__title', x: String(yx), y: String(r2(yy)), 'text-anchor': 'middle', transform: `rotate(-90 ${yx} ${r2(yy)})` }, yLabel));
  }
  const points = series.flatMap((s, i) =>
    s.points.map((p, k) =>
      h('circle', {
        class: 'lib-plot__point',
        'data-hue': String(hueOf(s.hue, i)),
        'data-key': `${i}-${k}`,
        cx: String(r2(x(p[0]))),
        cy: String(r2(y(p[1]))),
        r: String(p[2] !== undefined && biggest > 0 ? r2(Math.max(Math.sqrt(p[2] / biggest) * maxRadius, 3)) : 4),
      }),
    ),
  );
  const key = place === 'none' ? null : legendView(series.map((s, i) => ({ name: s.name, hue: hueOf(s.hue, i), mark: 'dot' as const })), place);
  const drawing = h(
    'svg',
    { class: 'lib-plot__svg', 'data-part': 'plot', viewBox: `0 0 ${width} ${height}`, width: String(width), height: String(height), role: 'img', 'aria-label': `${label}: ${series.map((s) => `${s.name}, ${s.points.length} points`).join('; ')}` },
    h('g', { class: 'lib-plot__axes' }, ...axes),
    h('g', { class: 'lib-plot__marks' }, ...points),
  );
  return chartFrame('lib-scatter', label, key, place, plotCanvas(drawing, width, height));
}
