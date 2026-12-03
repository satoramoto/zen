// RadarChart's model: several measures of a few things on spokes from one centre, drawn as SVG,
// framework-free. Each spoke is a measure on the same scale; each series is a shape joining its
// values, shaded in its hue. Rings (polygons or circles) mark round steps of the scale.
import { h, type Node } from '../../../foundation/view/Tree.model';
import type { HueSlot } from '../../../components/hue';
import { chartFrame, plotCanvas, formatNumber, hueOf, legendView, niceTicks, polar, r2, textWidth, type LegendPlace } from '../../model/plot';

export interface RadarSeries {
  name: string;
  /** One per spoke, in order. */
  values: readonly number[];
  hue?: HueSlot;
}

export interface RadarChartModelProps {
  /** The spokes' names, clockwise from the top. */
  axes: readonly string[];
  series: readonly RadarSeries[];
  /** Its accessible name. */
  label: string;
  /** The outer ring's value. Default the round tick above the largest value. */
  max?: number;
  /** Rings as polygons (default) or circles. */
  grid?: 'polygon' | 'circle';
  /** The scale's values along the first spoke. */
  scaleLabels?: boolean;
  /** A dot at each value. */
  dots?: boolean;
  /** Default `bottom`; `none` when there is one series. */
  legend?: LegendPlace;
  /** The drawing's width in px (its height follows). Default 320. */
  size?: number;
}

export function radarChartView({ axes, series, label, max, grid = 'polygon', scaleLabels = true, dots = false, legend, size = 320 }: RadarChartModelProps): Node {
  const place: LegendPlace = legend ?? (series.length > 1 ? 'bottom' : 'none');
  const ticks = niceTicks(0, max ?? Math.max(0, ...series.flatMap((s) => s.values)), 5).filter((t) => t > 0);
  const top = max ?? ticks[ticks.length - 1] ?? 1;
  const n = Math.max(axes.length, 3);
  const nameRoom = Math.max(...axes.map(textWidth), 0);
  const c = size / 2;
  const radius = Math.max(c - Math.min(nameRoom, size / 4) - 10, 20);
  const width = size;
  const height = r2(radius * 2 + 44);
  const cy = height / 2;
  const at = (value: number, spoke: number) => polar(c, cy, (Math.max(value, 0) / (top || 1)) * radius, spoke / n);
  const rings = ticks.map((t) =>
    grid === 'circle'
      ? h('circle', { class: 'lib-plot__ring', cx: String(c), cy: String(cy), r: String(r2((t / top) * radius)) })
      : h('polygon', { class: 'lib-plot__ring', points: Array.from({ length: n }, (_, k) => at(t, k).join(',')).join(' ') }),
  );
  const spokes = Array.from({ length: n }, (_, k) => {
    const [x, y] = polar(c, cy, radius, k / n);
    return h('line', { class: 'lib-plot__spoke', x1: String(c), y1: String(cy), x2: String(x), y2: String(y) });
  });
  const names = axes.map((name, k) => {
    const turn = k / n;
    const [x, y] = polar(c, cy, radius + 10, turn);
    const side = Math.sin(turn * Math.PI * 2);
    const anchor = Math.abs(side) < 0.2 ? 'middle' : side > 0 ? 'start' : 'end';
    const dy = Math.cos(turn * Math.PI * 2) > 0.7 ? -4 : Math.cos(turn * Math.PI * 2) < -0.7 ? 10 : 4;
    return h('text', { class: 'lib-plot__title', x: String(x), y: String(r2(y + dy)), 'text-anchor': anchor }, name);
  });
  const scaleText = scaleLabels
    ? ticks.slice(0, -1).map((t) => {
        const [x, y] = polar(c, cy, (t / top) * radius, 0);
        return h('text', { class: 'lib-plot__tick', x: String(r2(x + 4)), y: String(r2(y + 4)), 'text-anchor': 'start' }, formatNumber(t));
      })
    : [];
  const shapes = series.flatMap((s, i) => {
    const hue = String(hueOf(s.hue, i));
    const points = Array.from({ length: n }, (_, k) => at(s.values[k] ?? 0, k));
    return [
      h('polygon', { class: 'lib-plot__shape', 'data-hue': hue, 'data-key': String(i), points: points.map((p) => p.join(',')).join(' ') }),
      ...(dots ? points.map(([x, y], k) => h('circle', { class: 'lib-plot__dot', 'data-hue': hue, 'data-key': `${i}-${k}`, cx: String(x), cy: String(y), r: '3' })) : []),
    ];
  });
  const key = place === 'none' ? null : legendView(series.map((s, i) => ({ name: s.name, hue: hueOf(s.hue, i) })), place);
  const drawing = h(
    'svg',
    { class: 'lib-plot__svg', 'data-part': 'plot', viewBox: `0 0 ${width} ${height}`, width: String(width), height: String(height), role: 'img', 'aria-label': `${label}: ${series.map((s) => s.name).join(', ')} on ${axes.join(', ')}` },
    h('g', { class: 'lib-plot__axes' }, ...rings, ...spokes, ...names),
    h('g', { class: 'lib-plot__marks' }, ...shapes),
    h('g', { class: 'lib-plot__axes' }, ...scaleText),
  );
  return chartFrame('lib-radar', label, key, place, plotCanvas(drawing, width, height));
}
