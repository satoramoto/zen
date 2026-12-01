// CategoryChart's model: values by category, drawn as SVG, framework-free. One part draws the
// common dashboard charts on named categories: columns side by side or stacked, bars running
// sideways, two series facing each other from a centre line, lines and areas (straight or smooth,
// with dots), and bars with a line over them on a second axis. Every mark takes its series' hue
// slot; ticks, split lines and labels take the contract's quiet inks.
import { h, type Node } from '../../../foundation/view/Tree.model';
import type { HueSlot } from '../../../components/hue';
import { chartFrame, plotCanvas, formatNumber, hueOf, legendView, linePath, niceTicks, r2, scale, textWidth, type LegendPlace } from '../../model/plot';

export interface CategorySeries {
  name: string;
  /** One per category, in order. */
  values: readonly number[];
  /** Default `bar`. A horizontal chart draws every series as bars. */
  kind?: 'bar' | 'line' | 'area';
  /** Read against the second axis, on the other side (a share over counts). */
  axis?: 'main' | 'second';
  /** Default the next of the five in order. */
  hue?: HueSlot;
}

export interface CategoryChartModelProps {
  categories: readonly string[];
  series: readonly CategorySeries[];
  /** Its accessible name: what it shows. */
  label: string;
  /** `vertical` (default): columns rise from the bottom. `horizontal`: bars run from the left. */
  orientation?: 'vertical' | 'horizontal';
  /** Bars of a category stack into one. */
  stacked?: boolean;
  /** Two series face each other (horizontal): the first runs left, the second right. `middle` puts
   *  the category names between them, `left` beside the axis. */
  diverging?: 'left' | 'middle';
  /** Curve lines through their points. */
  smooth?: boolean;
  /** A dot on each line point. */
  dots?: boolean;
  /** Each mark's value written by it. */
  values?: boolean;
  /** Default `bottom`; `none` when there is one series. */
  legend?: LegendPlace;
  /** Which side the main axis's labels sit on. Default `left`; `none` hides them. */
  axis?: 'left' | 'right' | 'none';
  /** Split lines across the plot at each tick. Default true. */
  grid?: boolean;
  /** The baseline drawn solid. Default true. */
  baseline?: boolean;
  /** Turn the category names (vertical): 0 (default) or 45 degrees. */
  slant?: 0 | 45;
  /** A bar's thickness in px; default a share of its band. */
  barSize?: number;
  /** Round the bars' ends. Default true. */
  rounded?: boolean;
  /** After each value on the main and second axes (`%`). */
  unit?: string;
  secondUnit?: string;
  /** The drawing's size in px. Default 480 × 240. */
  width?: number;
  height?: number;
}

type Box = { x: number; y: number; w: number; h: number };
type Mark = Node;

const PAD = 6;
const LINE = 14;

/** The range a set of series covers, stacked or side by side, always including zero. */
export function valueRange(series: readonly CategorySeries[], count: number, stacked: boolean): [number, number] {
  let lo = 0;
  let hi = 0;
  for (let i = 0; i < count; i++) {
    let pos = 0;
    let neg = 0;
    for (const s of series) {
      const v = s.values[i] ?? 0;
      if (stacked && (s.kind ?? 'bar') === 'bar') {
        if (v >= 0) pos += v;
        else neg += v;
      } else {
        hi = Math.max(hi, v);
        lo = Math.min(lo, v);
      }
    }
    hi = Math.max(hi, pos);
    lo = Math.min(lo, neg);
  }
  return [lo, hi];
}

function axisTicks(range: [number, number], unit: string, symmetric = false): { domain: [number, number]; ticks: number[]; labels: string[] } {
  let [lo, hi] = range;
  if (symmetric) {
    const most = Math.max(Math.abs(lo), Math.abs(hi));
    [lo, hi] = [-most, most];
  }
  const ticks = niceTicks(lo, hi, symmetric ? 7 : 5);
  return { domain: [ticks[0], ticks[ticks.length - 1]], ticks, labels: ticks.map((t) => formatNumber(symmetric ? Math.abs(t) : t, unit)) };
}

const tickText = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end', extra: Record<string, string> = {}) =>
  h('text', { class: 'lib-plot__tick', x: String(r2(x)), y: String(r2(y)), 'text-anchor': anchor, ...extra }, text);

function valueText(x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end', inside = false): Mark {
  return h('text', { class: inside ? 'lib-plot__value lib-plot__value--inside' : 'lib-plot__value', x: String(r2(x)), y: String(r2(y)), 'text-anchor': anchor }, text);
}

function barRect(x: number, y: number, w: number, hgt: number, hue: HueSlot, rounded: boolean, key: string): Mark {
  return h('rect', {
    class: 'lib-plot__bar',
    'data-hue': String(hue),
    'data-key': key,
    x: String(r2(x)),
    y: String(r2(y)),
    width: String(r2(Math.max(w, 0))),
    height: String(r2(Math.max(hgt, 0))),
    rx: rounded ? String(r2(Math.min(2, Math.abs(w) / 2, Math.abs(hgt) / 2))) : undefined,
  });
}

/** Columns, lines and areas over categories along the bottom. */
function verticalMarks(p: CategoryChartModelProps, box: Box, main: ReturnType<typeof axisTicks>, second: ReturnType<typeof axisTicks> | null): Mark[] {
  const { categories, series, stacked = false, smooth = false, dots = false, values = false, rounded = true, unit = '', secondUnit = '' } = p;
  const n = Math.max(categories.length, 1);
  const band = box.w / n;
  const y = scale(main.domain, [box.y + box.h, box.y]);
  const y2 = second ? scale(second.domain, [box.y + box.h, box.y]) : y;
  const bars = series.map((s, i) => ({ s, i })).filter(({ s }) => (s.kind ?? 'bar') === 'bar');
  const slots = stacked ? 1 : Math.max(bars.length, 1);
  const group = p.barSize ? Math.min(p.barSize * slots + (slots - 1) * 2, band * 0.9) : band * (slots > 1 ? 0.72 : 0.56);
  const each1 = (group - (slots - 1) * 2) / slots;
  const marks: Mark[] = [];
  const labels: Mark[] = [];
  for (let c = 0; c < categories.length; c++) {
    const left = box.x + c * band + (band - group) / 2;
    let pos = 0;
    let neg = 0;
    bars.forEach(({ s, i }, slot) => {
      const v = s.values[c] ?? 0;
      const at = s.axis === 'second' ? y2 : y;
      const hue = hueOf(s.hue, i);
      if (stacked) {
        const from = v >= 0 ? pos : neg;
        const to = from + v;
        if (v >= 0) pos = to;
        else neg = to;
        const top = Math.min(at(from), at(to));
        marks.push(barRect(left, top, each1, Math.abs(at(to) - at(from)), hue, rounded, `${i}-${c}`));
        if (values && Math.abs(at(to) - at(from)) > LINE) labels.push(valueText(left + each1 / 2, (at(from) + at(to)) / 2 + 4, formatNumber(v, unit), 'middle', true));
      } else {
        const x = left + slot * (each1 + 2);
        const top = Math.min(at(0), at(v));
        marks.push(barRect(x, top, each1, Math.abs(at(v) - at(0)), hue, rounded, `${i}-${c}`));
        if (values) labels.push(v >= 0 || Math.abs(at(v) - at(0)) < LINE ? valueText(x + each1 / 2, v >= 0 ? at(v) - 4 : at(v) + 11, formatNumber(v, s.axis === 'second' ? secondUnit : unit), 'middle') : valueText(x + each1 / 2, at(v) - 4, formatNumber(v, s.axis === 'second' ? secondUnit : unit), 'middle', true));
      }
    });
  }
  series.forEach((s, i) => {
    const kind = s.kind ?? 'bar';
    if (kind === 'bar') return;
    const at = s.axis === 'second' ? y2 : y;
    const hue = hueOf(s.hue, i);
    const points = categories.map((_, c) => [box.x + band * (c + 0.5), at(s.values[c] ?? 0)] as const);
    const d = linePath(points, smooth);
    if (kind === 'area' && points.length > 1) {
      const base = at(Math.max(Math.min(0, (s.axis === 'second' && second ? second : main).domain[1]), (s.axis === 'second' && second ? second : main).domain[0]));
      marks.push(h('path', { class: 'lib-plot__area', 'data-hue': String(hue), d: `${d} L${r2(points[points.length - 1][0])} ${r2(base)} L${r2(points[0][0])} ${r2(base)} Z` }));
    }
    marks.push(h('path', { class: 'lib-plot__line', 'data-hue': String(hue), d }));
    if (dots) points.forEach(([px, py], c) => marks.push(h('circle', { class: 'lib-plot__dot', 'data-hue': String(hue), 'data-key': `${i}-${c}`, cx: String(r2(px)), cy: String(r2(py)), r: '3' })));
    if (values) points.forEach(([px, py], c) => labels.push(valueText(px, py - 7, formatNumber(s.values[c] ?? 0, s.axis === 'second' ? secondUnit : unit), 'middle')));
  });
  return [...marks, ...labels];
}

/** Bars running from the left (or facing each other) over categories down the side. */
function horizontalMarks(p: CategoryChartModelProps, box: Box, main: ReturnType<typeof axisTicks>, nameGap: number): Mark[] {
  const { categories, series, stacked = false, values = false, rounded = true, unit = '', diverging } = p;
  const n = Math.max(categories.length, 1);
  const band = box.h / n;
  const slots = stacked || diverging ? 1 : Math.max(series.length, 1);
  const group = p.barSize ? Math.min(p.barSize * slots + (slots - 1) * 2, band * 0.9) : band * (slots > 1 ? 0.72 : 0.56);
  const each1 = (group - (slots - 1) * 2) / slots;
  const marks: Mark[] = [];
  const labels: Mark[] = [];
  const mid = box.x + box.w / 2;
  const half = (box.w - nameGap) / 2;
  const most = main.domain[1];
  for (let c = 0; c < categories.length; c++) {
    const top = box.y + c * band + (band - group) / 2;
    if (diverging) {
      series.slice(0, 2).forEach((s, i) => {
        const v = Math.abs(s.values[c] ?? 0);
        const len = (v / (most || 1)) * half;
        const hue = hueOf(s.hue, i);
        const x = i === 0 ? mid - nameGap / 2 - len : mid + nameGap / 2;
        marks.push(barRect(x, top, len, each1, hue, rounded, `${i}-${c}`));
        if (values) labels.push(valueText(i === 0 ? x - 4 : x + len + 4, top + each1 / 2 + 4, formatNumber(v, unit), i === 0 ? 'end' : 'start'));
      });
      continue;
    }
    const x = scale(main.domain, [box.x, box.x + box.w]);
    let pos = 0;
    series.forEach((s, i) => {
      const v = s.values[c] ?? 0;
      const hue = hueOf(s.hue, i);
      if (stacked) {
        const from = pos;
        pos += v;
        marks.push(barRect(x(from), top, x(pos) - x(from), each1, hue, rounded, `${i}-${c}`));
        if (values && x(pos) - x(from) > textWidth(formatNumber(v, unit)) + 4) labels.push(valueText((x(from) + x(pos)) / 2, top + each1 / 2 + 4, formatNumber(v, unit), 'middle', true));
      } else {
        const y = top + i * (each1 + 2);
        const left = Math.min(x(0), x(v));
        marks.push(barRect(left, y, Math.abs(x(v) - x(0)), each1, hue, rounded, `${i}-${c}`));
        if (values) labels.push(valueText(x(v) + 4, y + each1 / 2 + 4, formatNumber(v, unit), 'start'));
      }
    });
  }
  return [...marks, ...labels];
}

export function categoryChartView(p: CategoryChartModelProps): Node {
  const { categories, series, label, orientation = 'vertical', stacked = false, diverging, values = false, axis = 'left', grid = true, baseline = true, slant = 0, unit = '', secondUnit = '', width = 480, height = 240 } = p;
  const horizontal = orientation === 'horizontal' || diverging !== undefined;
  const place: LegendPlace = p.legend ?? (series.length > 1 ? 'bottom' : 'none');
  const mainSeries = series.filter((s) => horizontal || s.axis !== 'second');
  const secondSeries = horizontal ? [] : series.filter((s) => s.axis === 'second');
  const main = axisTicks(valueRange(mainSeries, categories.length, stacked), unit, diverging !== undefined);
  if (diverging) main.domain = [0, main.domain[1]];
  const second = secondSeries.length ? axisTicks(valueRange(secondSeries, categories.length, false), secondUnit) : null;

  const ticks: Mark[] = [];
  const lines: Mark[] = [];
  const names: Mark[] = [];
  let box: Box;
  let marks: Mark[];

  if (!horizontal) {
    const mainW = axis === 'none' ? 0 : Math.max(...main.labels.map(textWidth)) + PAD;
    const secondW = second ? Math.max(...second.labels.map(textWidth)) + PAD : 0;
    const nameH = slant ? Math.min(Math.max(...categories.map(textWidth), 0) * 0.72 + LINE, height / 3) : LINE + 4;
    const leftW = axis === 'right' ? secondW : mainW;
    const rightW = axis === 'right' ? mainW : secondW;
    box = { x: leftW + PAD, y: PAD + (values ? LINE : 4), w: width - leftW - rightW - PAD * 2, h: height - nameH - PAD - (values ? LINE : 4) };
    const y = scale(main.domain, [box.y + box.h, box.y]);
    main.ticks.forEach((t, i) => {
      if (grid) lines.push(h('line', { class: 'lib-plot__grid', 'data-zero': t === 0 && baseline ? 'true' : undefined, x1: String(r2(box.x)), x2: String(r2(box.x + box.w)), y1: String(r2(y(t))), y2: String(r2(y(t))) }));
      if (axis !== 'none') ticks.push(tickText(axis === 'right' ? box.x + box.w + PAD : box.x - PAD, y(t) + 4, main.labels[i], axis === 'right' ? 'start' : 'end'));
    });
    if (baseline && !main.ticks.includes(0)) lines.push(h('line', { class: 'lib-plot__grid', 'data-zero': 'true', x1: String(r2(box.x)), x2: String(r2(box.x + box.w)), y1: String(r2(box.y + box.h)), y2: String(r2(box.y + box.h)) }));
    if (!grid && baseline) lines.push(h('line', { class: 'lib-plot__grid', 'data-zero': 'true', x1: String(r2(box.x)), x2: String(r2(box.x + box.w)), y1: String(r2(y(Math.max(main.domain[0], 0)))), y2: String(r2(y(Math.max(main.domain[0], 0)))) }));
    if (second) {
      const y2 = scale(second.domain, [box.y + box.h, box.y]);
      second.ticks.forEach((t, i) => ticks.push(tickText(axis === 'right' ? box.x - PAD : box.x + box.w + PAD, y2(t) + 4, second.labels[i], axis === 'right' ? 'end' : 'start')));
    }
    const band = box.w / Math.max(categories.length, 1);
    categories.forEach((name, c) => {
      const cx = box.x + band * (c + 0.5);
      const cy = box.y + box.h + LINE;
      names.push(slant ? tickText(cx, cy, name, 'end', { transform: `rotate(-45 ${r2(cx)} ${r2(cy)})` }) : tickText(cx, cy, name, 'middle'));
    });
    marks = verticalMarks(p, box, main, second);
  } else {
    const nameW = Math.max(...categories.map(textWidth), 0) + PAD;
    const nameGap = diverging === 'middle' ? nameW + PAD : 0;
    const leftW = diverging === 'middle' ? 0 : nameW;
    const tail = axis === 'none' ? 0 : textWidth(formatNumber(main.domain[1], unit)) / 2;
    box = { x: leftW + PAD + (diverging === 'middle' ? tail : 0), y: PAD, w: width - leftW - PAD * 2 - (diverging === 'middle' ? tail * 2 : 0) - Math.max(values && !diverging ? 28 : 0, tail), h: height - PAD - (axis === 'none' ? 0 : LINE + 4) };
    const band = box.h / Math.max(categories.length, 1);
    const mid = box.x + box.w / 2;
    const half = (box.w - nameGap) / 2;
    const atX = diverging
      ? (t: number, side: 0 | 1) => (side === 0 ? mid - nameGap / 2 - (t / (main.domain[1] || 1)) * half : mid + nameGap / 2 + (t / (main.domain[1] || 1)) * half)
      : (t: number) => scale(main.domain, [box.x, box.x + box.w])(t);
    const sides: (0 | 1)[] = diverging ? [0, 1] : [1];
    sides.forEach((side) => {
      main.ticks.filter((t) => !diverging || t >= 0).forEach((t) => {
        const x = atX(t, side);
        if (grid) lines.push(h('line', { class: 'lib-plot__grid', 'data-zero': t === 0 && baseline ? 'true' : undefined, x1: String(r2(x)), x2: String(r2(x)), y1: String(r2(box.y)), y2: String(r2(box.y + box.h)) }));
        if (axis !== 'none' && !(diverging && side === 0 && t === 0 && diverging === 'left')) ticks.push(tickText(x, box.y + box.h + LINE, formatNumber(Math.abs(t), unit), 'middle'));
      });
    });
    categories.forEach((name, c) => {
      const cy = box.y + band * (c + 0.5) + 4;
      names.push(diverging === 'middle' ? tickText(mid, cy, name, 'middle') : tickText(box.x - PAD, cy, name, 'end'));
    });
    marks = horizontalMarks(p, box, main, nameGap);
  }

  const legend =
    place === 'none'
      ? null
      : legendView(
          series.map((s, i) => ({ name: s.name, hue: hueOf(s.hue, i), mark: horizontal || (s.kind ?? 'bar') === 'bar' ? ('block' as const) : ('line' as const) })),
          place,
        );
  const drawing = h(
    'svg',
    { class: 'lib-plot__svg', 'data-part': 'plot', viewBox: `0 0 ${width} ${height}`, width: String(width), height: String(height), role: 'img', 'aria-label': `${label}: ${series.map((s) => s.name).join(', ')} over ${categories.length} categories` },
    h('g', { class: 'lib-plot__axes' }, ...lines, ...ticks, ...names),
    h('g', { class: 'lib-plot__marks' }, ...marks),
  );
  return chartFrame('lib-cchart', label, legend, place, plotCanvas(drawing, width, height), { 'data-orientation': horizontal ? 'horizontal' : 'vertical' });
}

/** The categories as the summary table reads them, for tests and text alternatives. */
export const categoryRows = ({ categories, series }: Pick<CategoryChartModelProps, 'categories' | 'series'>) =>
  categories.map((name, c) => [name, ...series.map((s) => s.values[c] ?? 0)] as const);

