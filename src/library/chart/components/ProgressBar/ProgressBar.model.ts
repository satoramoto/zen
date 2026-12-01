// ProgressBar's model: how far a value has come towards a whole, framework-free. A thick bar
// filled to its share, the share written beside it or on the fill, an optional target as an
// upright mark on the rail, and the current and target figures under it. Where Track is a hairline
// for rows of comparisons, this is the dashboard's goal meter.
import { h, styleText, when, type Node } from '../../../foundation/view/Tree.model';
import { textNode } from '../../../primitives/Text/Text.model';
import type { HueSlot } from '../../../components/hue';

export interface ProgressBarModelProps {
  value: number;
  /** The whole. Default 100. */
  max?: number;
  /** A goal on the same scale, drawn as a mark on the rail. */
  target?: number;
  /** Its accessible name, and the caption above the bar. */
  label: string;
  /** Show the label above the bar. Default true. */
  showLabel?: boolean;
  /** The share as written: beside the bar (default `right`), on the fill, or not at all. */
  index?: 'right' | 'inside' | 'none';
  /** The current and target figures as they read under the bar (`$3.2k`, `$5k`). */
  current?: string;
  goal?: string;
  /** Round ends. Default true. */
  rounded?: boolean;
  /** Default 1. */
  hue?: HueSlot;
}

/** The share of the whole, 0–100, and the target's place. */
export function progressShare({ value, max = 100, target }: Pick<ProgressBarModelProps, 'value' | 'max' | 'target'>): { at: number; mark?: number } {
  const whole = max > 0 ? max : 1;
  const clamp = (v: number) => Number((Math.min(Math.max(v / whole, 0), 1) * 100).toFixed(1));
  return { at: clamp(value), mark: target === undefined ? undefined : clamp(target) };
}

export function progressBarView(props: ProgressBarModelProps): Node {
  const { label, showLabel = true, index = 'right', current, goal, rounded = true, hue = 1 } = props;
  const { at, mark } = progressShare(props);
  const share = `${Math.round(at)}%`;
  return h(
    'div',
    { class: 'lib-progress', 'data-part': 'root', 'data-hue': String(hue), 'data-rounded': rounded ? 'true' : undefined },
    when(showLabel, () => textNode({ role: 'body', size: 'label', className: 'lib-progress__label' }, {}, label)),
    h(
      'div',
      { class: 'lib-progress__row' },
      h(
        'span',
        { class: 'lib-progress__rail', 'data-part': 'rail', role: 'progressbar', 'aria-label': label, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(at)), 'aria-valuetext': current ? `${current}${goal ? ` of ${goal}` : ''}` : share },
        h('span', { class: 'lib-progress__fill', 'data-part': 'fill', style: styleText({ width: `${at}%` }) }, when(index === 'inside' && at >= 12, () => textNode({ role: 'body', size: 'caption', tabular: true, leading: 'tight', className: 'lib-progress__inside' }, {}, share))),
        when(mark !== undefined, () => h('span', { class: 'lib-progress__target', 'data-part': 'target', style: styleText({ left: `${mark}%` }) })),
      ),
      when(index === 'right', () => textNode({ role: 'body', size: 'label', weight: 'strong', tabular: true, className: 'lib-progress__share' }, {}, share)),
    ),
    when(current !== undefined || goal !== undefined, () =>
      h(
        'div',
        { class: 'lib-progress__figures' },
        current === undefined ? null : textNode({ role: 'body', size: 'caption', tone: 'muted', tabular: true }, {}, `Current ${current}`),
        goal === undefined ? null : textNode({ role: 'body', size: 'caption', tone: 'muted', tabular: true }, {}, `Target ${goal}`),
      ),
    ),
  );
}
