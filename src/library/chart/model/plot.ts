// What the drawn charts share, framework-free: round ticks over a range, a value's place on a
// scale, numbers as they read on an axis, a smooth line through points, a ring's slice, the hue a
// series takes, and the legend under or beside a chart. CategoryChart, PieChart, RadarChart and
// ScatterChart draw their SVG from these, so every chart rounds, formats and colours the same way.
import { each, h, isNode, styleText, type Child, type Node } from '../../foundation/view/Tree.model';
import { textNode, type TextModelProps } from '../../primitives/Text/Text.model';
import type { HueSlot } from '../../components/hue';

/** Two decimals, enough for a path and stable in a snapshot. */
export const r2 = (n: number) => Number(n.toFixed(2));

/** Round ticks covering `min`–`max`, about `count` of them, on steps of 1, 2, 2.5 or 5 × 10ⁿ. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) {
    if (min === 0) return [0, 1];
    [min, max] = min > 0 ? [0, min] : [min, 0];
  }
  const raw = (max - min) / Math.max(count - 1, 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw * 0.999) ?? 10 * power;
  const first = Math.floor(min / step + 1e-9) * step;
  const last = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = first; v <= last + step / 2; v += step) ticks.push(Number(v.toPrecision(12)));
  return ticks;
}

/** A linear map from a domain onto a range. */
export function scale([d0, d1]: readonly [number, number], [r0, r1]: readonly [number, number]): (v: number) => number {
  const span = d1 - d0 || 1;
  return (v) => r0 + ((v - d0) / span) * (r1 - r0);
}

/** A number as an axis or label reads it: thousands as `k`, millions as `M`, then the unit. */
export function formatNumber(v: number, unit = ''): string {
  const abs = Math.abs(v);
  const short = (n: number, suffix: string) => `${Number(n.toFixed(n < 10 ? 1 : 0))}${suffix}`;
  const text = abs >= 1e6 ? short(v / 1e6, 'M') : abs >= 1e4 ? short(v / 1e3, 'k') : String(Number(v.toFixed(abs < 10 ? 2 : abs < 100 ? 1 : 0)));
  return `${text}${unit}`;
}

/** The width a caption takes, roughly: for leaving room beside an axis. */
export const textWidth = (text: string) => Math.ceil(text.length * 6.4);

/** A line through points: straight, or a smooth curve that passes through every point. */
export function linePath(points: readonly (readonly [number, number])[], smooth = false): string {
  if (!points.length) return '';
  const [x0, y0] = points[0];
  if (!smooth || points.length < 3) return points.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(' ');
  let d = `M${r2(x0)} ${r2(y0)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const p3 = points[i + 2] ?? points[i + 1];
    const c1 = [x1 + (x2 - p0[0]) / 6, y1 + (y2 - p0[1]) / 6];
    const c2 = [x2 - (p3[0] - x1) / 6, y2 - (p3[1] - y1) / 6];
    d += ` C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${r2(x2)} ${r2(y2)}`;
  }
  return d;
}

/** A point on a circle, angle in turns from twelve o'clock, clockwise. */
export function polar(cx: number, cy: number, radius: number, turn: number): [number, number] {
  const a = turn * Math.PI * 2 - Math.PI / 2;
  return [r2(cx + radius * Math.cos(a)), r2(cy + radius * Math.sin(a))];
}

/** A slice of a pie (`inner` 0) or a ring, from turn `t0` to `t1`. */
export function slicePath(cx: number, cy: number, outer: number, inner: number, t0: number, t1: number): string {
  if (t1 - t0 >= 0.9999) {
    const ring = (rad: number, sweep: 0 | 1) =>
      `M${r2(cx)} ${r2(cy - rad)} A${rad} ${rad} 0 1 ${sweep} ${r2(cx)} ${r2(cy + rad)} A${rad} ${rad} 0 1 ${sweep} ${r2(cx)} ${r2(cy - rad)} Z`;
    return inner > 0 ? `${ring(outer, 1)} ${ring(inner, 0)}` : ring(outer, 1);
  }
  const large = t1 - t0 > 0.5 ? 1 : 0;
  const [ax, ay] = polar(cx, cy, outer, t0);
  const [bx, by] = polar(cx, cy, outer, t1);
  if (inner <= 0) return `M${r2(cx)} ${r2(cy)} L${ax} ${ay} A${outer} ${outer} 0 ${large} 1 ${bx} ${by} Z`;
  const [cx2, cy2] = polar(cx, cy, inner, t1);
  const [dx, dy] = polar(cx, cy, inner, t0);
  return `M${ax} ${ay} A${outer} ${outer} 0 ${large} 1 ${bx} ${by} L${cx2} ${cy2} A${inner} ${inner} 0 ${large} 0 ${dx} ${dy} Z`;
}

/** The hue a series takes: its own, or the next of the five in order. */
export const hueOf = (hue: HueSlot | undefined, index: number): HueSlot => hue ?? (((index % 5) + 1) as HueSlot);

/** Where a chart's legend sits. */
export type LegendPlace = 'top' | 'bottom' | 'right' | 'none';

export interface LegendItem {
  name: string;
  hue: HueSlot;
  /** How the swatch is drawn: a block (bars, slices), a stroke (lines) or a dot (points). */
  mark?: 'block' | 'line' | 'dot';
  /** Beside the name (`42%`). */
  note?: string;
}

/** The legend: a swatch in each series' hue and its name. */
export function legendView(items: readonly LegendItem[], place: LegendPlace): Node {
  return h(
    'ul',
    { class: 'lib-legend', 'data-part': 'legend', 'data-place': place },
    each(
      items as LegendItem[],
      (item) => item.name,
      (item) =>
        h(
          'li',
          { class: 'lib-legend__key', 'data-hue': String(item.hue) },
          h('span', { class: 'lib-legend__swatch', 'data-mark': item.mark ?? 'block', 'aria-hidden': 'true' }),
          textNode({ role: 'body', size: 'caption', tone: 'muted' }, {}, item.name),
          item.note === undefined ? null : textNode({ role: 'body', size: 'caption', weight: 'strong', tabular: true }, {}, item.note),
        ),
    ),
  );
}

/** A chart's frame: the legend before or after the drawing, by where it sits. */
export function chartFrame(cls: string, label: string, legend: Node | null, place: LegendPlace, drawing: Node, extra: Record<string, string | undefined> = {}): Node {
  const before = place === 'top';
  return h(
    'figure',
    { class: `lib-plot ${cls}`, 'data-part': 'root', 'data-legend': place, 'aria-label': label, ...extra },
    before ? legend : null,
    drawing,
    before ? null : legend,
  );
}

/** How each kind of chart text reads, as a Text role, size and tone. */
const TEXT_KINDS: Record<string, TextModelProps> = {
  'lib-plot__tick': { role: 'body', size: 'caption', tone: 'muted', tabular: true, leading: 'tight' },
  'lib-plot__title': { role: 'body', size: 'caption', tone: 'secondary', leading: 'tight' },
  'lib-plot__value': { role: 'body', size: 'caption', tone: 'secondary', tabular: true, leading: 'tight' },
  'lib-plot__value lib-plot__value--inside': { role: 'body', size: 'caption', tabular: true, leading: 'tight' },
  'lib-plot__centre': { role: 'numeral', size: 'heading', tabular: true, leading: 'tight' },
  'lib-plot__centre-label': { role: 'body', size: 'caption', tone: 'muted', leading: 'tight' },
};

const SHIFT = { start: '0%', middle: '-50%', end: '-100%' } as const;

/** A drawing's text as Text, over the SVG: the models place each label as an SVG `text` (its
 *  baseline at `y`, anchored at `x`), and this lifts it out into a Text element at the same spot,
 *  so chart type comes from the contract's roles like every other word in zen. */
function liftText(children: (Child | null)[], width: number, height: number, out: Node[]): (Child | null)[] {
  return children.map((child) => {
    if (!child || !isNode(child)) return child;
    if (child.tag !== 'text') return child.children ? { ...child, children: liftText(child.children, width, height, out) } : child;
    const a = child.attrs ?? {};
    const x = Number(a.x);
    const y = Number(a.y) - 4;
    const anchor = (a['text-anchor'] ?? 'start') as keyof typeof SHIFT;
    const turn = /rotate\((-?[\d.]+)/.exec(a.transform ?? '')?.[1];
    const transform = `translate(${SHIFT[anchor]}, -50%)${turn ? ` rotate(${turn}deg)` : ''}`;
    out.push(
      textNode(
        { ...(TEXT_KINDS[a.class ?? ''] ?? TEXT_KINDS['lib-plot__tick']), className: `lib-plot__label ${a.class ?? ''}`.trim() },
        { style: styleText({ left: `${r2((x / width) * 100)}%`, top: `${r2((y / height) * 100)}%`, transform, 'transform-origin': turn ? `${anchor === 'end' ? '100%' : anchor === 'middle' ? '50%' : '0%'} 50%` : undefined }) },
        ...(child.children ?? []).filter((c): c is string => typeof c === 'string'),
      ),
    );
    return null;
  });
}

/** A chart's drawing: the SVG at its size (it shrinks with its box) and its text over it. */
export function plotCanvas(svg: Node, width: number, height: number): Node {
  const labels: Node[] = [];
  const drawn = { ...svg, attrs: { ...svg.attrs, width: undefined, height: undefined }, children: liftText(svg.children ?? [], width, height, labels).filter((c) => c !== null) };
  return h('div', { class: 'lib-plot__canvas', style: styleText({ 'inline-size': `${width}px`, 'aspect-ratio': `${width} / ${height}` }) }, drawn, ...labels);
}
