// PieChart's model: shares of a whole as slices, drawn as SVG, framework-free. A pie or a ring
// (donut), slices apart or touching, a figure in the ring's centre, each slice's share written on
// it, and a legend that can carry each share. Slices take hue slots in order unless given one.
import { h, type Node } from '../../../foundation/view/Tree.model';
import type { HueSlot } from '../../../components/hue';
import { chartFrame, plotCanvas, formatNumber, hueOf, legendView, polar, r2, slicePath, type LegendPlace } from '../../model/plot';

export interface PieSlice {
  name: string;
  value: number;
  /** Default the next of the five in order. */
  hue?: HueSlot;
}

export interface PieChartModelProps {
  slices: readonly PieSlice[];
  /** Its accessible name: what the whole is. */
  label: string;
  /** A ring instead of a pie. */
  donut?: boolean;
  /** Slices drawn apart. */
  gap?: boolean;
  /** In a ring's centre: a figure and what it is. */
  centre?: { value: string; label?: string };
  /** Written on each slice large enough: its share (`percent`), its value, or nothing (default). */
  values?: 'percent' | 'value' | 'none';
  /** Default `right`. */
  legend?: LegendPlace;
  /** Beside each name in the legend: its share (default), its value, or nothing. */
  legendValues?: 'percent' | 'value' | 'none';
  /** After each value (`$`, `h`). */
  unit?: string;
  /** The drawing's width and height in px. Default 200. */
  size?: number;
}

const percent = (share: number) => `${Number((share * 100).toFixed(share < 0.1 ? 1 : 0))}%`;

/** Each slice's start and end, in turns from twelve o'clock, and its share of the whole. */
export function sliceTurns(slices: readonly PieSlice[]): { t0: number; t1: number; share: number }[] {
  const total = slices.reduce((sum, s) => sum + Math.max(s.value, 0), 0);
  let at = 0;
  return slices.map((s) => {
    const share = total > 0 ? Math.max(s.value, 0) / total : 0;
    const t0 = at;
    at += share;
    return { t0, t1: at, share };
  });
}

export function pieChartView({ slices, label, donut = false, gap = false, centre, values = 'none', legend = 'right', legendValues = 'percent', unit = '', size = 200 }: PieChartModelProps): Node {
  const turns = sliceTurns(slices);
  const c = size / 2;
  const outer = c - 2;
  const inner = donut ? outer * 0.62 : 0;
  const pad = gap && slices.length > 1 ? (donut ? 0.004 : 0.003) : 0;
  const marks = slices.map((s, i) => {
    const { t0, t1 } = turns[i];
    const hue = hueOf(s.hue, i);
    return h('path', { class: 'lib-plot__slice', 'data-hue': String(hue), 'data-key': String(i), d: slicePath(c, c, outer, inner, t0 + (t1 - t0 > pad * 2 ? pad : 0), t1 - (t1 - t0 > pad * 2 ? pad : 0)) });
  });
  const written =
    values === 'none'
      ? []
      : slices.flatMap((s, i) => {
          const { t0, t1, share } = turns[i];
          if (share < 0.08) return [];
          const [x, y] = polar(c, c, donut ? (outer + inner) / 2 : outer * 0.64, (t0 + t1) / 2);
          return [h('text', { class: 'lib-plot__value lib-plot__value--inside', x: String(x), y: String(r2(y + 4)), 'text-anchor': 'middle' }, values === 'percent' ? percent(share) : formatNumber(s.value, unit))];
        });
  const middle =
    donut && centre
      ? [
          h('text', { class: 'lib-plot__centre', x: String(c), y: String(r2(centre.label ? c + 2 : c + 8)), 'text-anchor': 'middle' }, centre.value),
          centre.label ? h('text', { class: 'lib-plot__centre-label', x: String(c), y: String(r2(c + 20)), 'text-anchor': 'middle' }, centre.label) : null,
        ]
      : [];
  const key =
    legend === 'none'
      ? null
      : legendView(
          slices.map((s, i) => ({ name: s.name, hue: hueOf(s.hue, i), note: legendValues === 'percent' ? percent(turns[i].share) : legendValues === 'value' ? formatNumber(s.value, unit) : undefined })),
          legend,
        );
  const drawing = h(
    'svg',
    { class: 'lib-plot__svg', 'data-part': 'plot', viewBox: `0 0 ${size} ${size}`, width: String(size), height: String(size), role: 'img', 'aria-label': `${label}: ${slices.map((s, i) => `${s.name} ${percent(turns[i].share)}`).join(', ')}` },
    h('g', { class: 'lib-plot__marks' }, ...marks, ...written, ...middle),
  );
  return chartFrame('lib-pie', label, key, legend, plotCanvas(drawing, size, size));
}
