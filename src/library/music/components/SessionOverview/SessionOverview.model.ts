// SessionOverview's model: its props, the tree both renderers draw (the loudness shape, the
// regions, the markers, the playhead), and what a press, a drag or a key asks for. No framework:
// `SessionOverview.tsx` (React) and `SessionOverview.svelte` (Svelte) both pass
// `sessionOverviewView` and `sessionOverviewHandlers` to their `Tree`.
import { focusRing } from '../../../primitives/Ring/Ring';
import { textView } from '../../../primitives/Text/Text.model';
import { h, wire, styleText, type Handlers, type Node } from '../../../foundation/view/Tree.model';

/** A stretch of the session worth finding: a song, a take, a set. Seconds. */
export interface OverviewRegion { start: number; end: number; label?: string }
/** A point in it: a marker an engineer dropped, a cue. Seconds. */
export interface OverviewMarker { seconds: number; label?: string }
/** Where a scrub is: pressed, moving, released (the release is where to go). */
export type ScrubPhase = 'start' | 'move' | 'end';

export interface SessionOverviewModelProps {
  /** The whole session, seconds. Nonpositive disables it. */
  duration: number;
  /** The playhead, seconds: the host's readback. */
  position: number;
  /** Loudness across the session, in dB, evenly spaced (any length; -Infinity is silence). */
  levels?: ArrayLike<number>;
  /** The quietest level drawn, dB (default -60): the shape's centre line. */
  floor?: number;
  /** Stretches to mark out, numbered in order (songs). */
  regions?: readonly OverviewRegion[];
  /** Points to mark (X-Live markers, cues). */
  markers?: readonly OverviewMarker[];
  /** A position being dragged to, held by the host while it scrubs: drawn in place of `position`. */
  scrub?: number | null;
  /** The pointer's position over it, held by the host from `onHover`: a hairline and the time. */
  hover?: number | null;
  /** Its spoken name. Default "Position in the session". */
  label?: string;
  disabled?: boolean;
  /** Press, drag and release anywhere on it: the host shows `scrub` meanwhile and seeks on 'end'. */
  onScrub?: (seconds: number, phase: ScrubPhase) => void;
  /** The pointer moved over it (seconds), or left it (null). */
  onHover?: (seconds: number | null) => void;
  /** A key asked to go somewhere: arrows step 5 s (30 with Shift), Home and End, Page keys step regions. */
  onSeek?: (seconds: number) => void;
}

const finite = (v: number, or = 0) => (Number.isFinite(v) ? v : or);

/** "1:02:03", or "2:03" under an hour. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(finite(seconds))), hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60, ss = s % 60;
  return hh ? `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${mm}:${String(ss).padStart(2, '0')}`;
}

/** The region a moment is in, or -1. */
export function regionAt(regions: readonly OverviewRegion[], seconds: number): number {
  return regions.findIndex((r) => seconds >= r.start && seconds < r.end);
}

/**
 * The loudness as a mirrored outline on a `cols` × 2 box, louder outward: each column the loudest
 * of the levels under it, so short peaks still show at any width. Empty for no levels.
 */
export function overviewPath(levels: ArrayLike<number> | undefined, floor = -60, maxCols = 1200): { d: string; cols: number } {
  const n = levels?.length ?? 0;
  if (!levels || !n) return { d: '', cols: 0 };
  const cols = Math.min(n, maxCols), per = n / cols, top: string[] = [], bot: string[] = [];
  for (let i = 0; i < cols; i++) {
    let m = -Infinity;
    const a = Math.floor(i * per), b = Math.max(a + 1, Math.floor((i + 1) * per));
    for (let k = a; k < b; k++) m = Math.max(m, levels[k]);
    const y = Number.isFinite(m) ? Math.max(0.02, Math.min(1, (m - floor) / -floor)) : 0;
    top.push(`${i} ${(1 - y).toFixed(3)}`, `${i + 1} ${(1 - y).toFixed(3)}`);
    bot.push(`${i + 1} ${(1 + y).toFixed(3)}`, `${i} ${(1 + y).toFixed(3)}`);
  }
  return { d: `M${top.join('L')}L${bot.reverse().join('L')}Z`, cols };
}

const pct = (s: number, d: number) => `${((Math.max(0, Math.min(d, s)) / d) * 100).toFixed(3)}%`;

/**
 * The tree SessionOverview draws: a slider (`down`, `move`, `up`, `leave`, `keys`) holding the
 * regions behind, the loudness shape, the markers, the played part and the playhead, and the
 * hover hairline with its time.
 */
export function sessionOverviewView(props: SessionOverviewModelProps): Node {
  const { duration, position, levels, floor = -60, regions = [], markers = [], scrub = null, hover = null, label = 'Position in the session' } = props;
  const d = finite(duration) > 0 ? duration : 0;
  const disabled = !!props.disabled || d === 0;
  const at = scrub ?? finite(position);
  const dd = d || 1;
  const on = regionAt(regions, at);
  const path = overviewPath(levels, floor);
  const num = textView({ role: 'caption', tabular: true, weight: 'strong', leading: 'tight', className: 'yh-overview__num' });
  const tipText = textView({ role: 'caption', tabular: true, className: 'yh-overview__tip' });
  const tipAt = scrub ?? hover;
  const tipRegion = tipAt === null ? -1 : regionAt(regions, tipAt);
  const tip = tipAt === null ? null : `${clock(tipAt)}${scrub === null && tipRegion >= 0 ? ` · ${regions[tipRegion].label ?? tipRegion + 1}` : ''}`;
  return wire(
    h(
      'div',
      {
        class: `yh-overview ${focusRing}`,
        role: 'slider',
        tabindex: disabled ? '-1' : '0',
        'aria-label': label,
        'aria-orientation': 'horizontal',
        'aria-valuemin': '0',
        'aria-valuemax': String(Math.round(d)),
        'aria-valuenow': String(Math.round(at)),
        'aria-valuetext': `${clock(at)}${on >= 0 ? `, ${regions[on].label ?? `region ${on + 1}`}` : ''}`,
        'aria-disabled': disabled ? 'true' : undefined,
        'data-scrubbing': scrub !== null ? 'true' : undefined,
      },
      ...regions.map((r, i) =>
        h('span', {
          class: 'yh-overview__region',
          'data-odd': i % 2 ? 'true' : undefined,
          'data-on': i === on ? 'true' : undefined,
          style: styleText({ left: pct(r.start, dd), width: pct(r.end - r.start + Math.min(0, r.start), dd) }),
          title: `${r.label ?? i + 1} · ${clock(r.start)}–${clock(r.end)}`,
        }, h('b', { class: num.className, ...num.attrs }, r.label ?? String(i + 1))),
      ),
      path.d
        ? h('svg', { class: 'yh-overview__wave', viewBox: `0 0 ${path.cols} 2`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' }, h('path', { d: path.d }))
        : h('span', { class: 'yh-overview__empty', 'aria-hidden': 'true' }),
      ...markers.map((m, i) => h('i', { class: 'yh-overview__marker', style: styleText({ left: pct(m.seconds, dd) }), title: `${m.label ?? `Marker ${i + 1}`} · ${clock(m.seconds)}` })),
      h('i', { class: 'yh-overview__played', 'aria-hidden': 'true', style: styleText({ width: pct(at, dd) }) }),
      h('i', { class: 'yh-overview__head', 'aria-hidden': 'true', style: styleText({ left: pct(at, dd) }) }),
      hover !== null && scrub === null ? h('i', { class: 'yh-overview__hover', 'aria-hidden': 'true', style: styleText({ left: pct(hover, dd) }) }) : null,
      tip !== null && tipAt !== null ? h('span', { class: tipText.className, ...tipText.attrs, 'aria-hidden': 'true', style: styleText({ left: pct(tipAt, dd) }) }, tip) : null,
    ),
    { on: { pointerdown: 'down', pointermove: 'move', pointerup: 'up', pointercancel: 'up', pointerleave: 'leave', keydown: 'keys' } },
  );
}

/** Seconds under the pointer, from the slider's own box. */
function secondsAt(event: PointerEvent, duration: number): number {
  const el = event.currentTarget as HTMLElement | null;
  const r = el?.getBoundingClientRect();
  if (!r || !r.width) return 0;
  return Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)) * duration;
}

/** The callbacks `sessionOverviewView`'s tree names. */
export function sessionOverviewHandlers(props: SessionOverviewModelProps): Handlers {
  const d = finite(props.duration) > 0 ? props.duration : 0;
  const off = () => !!props.disabled || d === 0;
  const regions = props.regions ?? [];
  const now = () => props.scrub ?? finite(props.position);
  return {
    down: (e: PointerEvent) => {
      if (off() || e.button !== 0) return;
      try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* a scripted pointer */ }
      props.onScrub?.(secondsAt(e, d), 'start');
    },
    move: (e: PointerEvent) => {
      if (off()) return;
      const s = secondsAt(e, d);
      props.onHover?.(s);
      if (props.scrub !== null && props.scrub !== undefined) props.onScrub?.(s, 'move');
    },
    up: (e: PointerEvent) => {
      if (off() || props.scrub === null || props.scrub === undefined) return;
      props.onScrub?.(e.type === 'pointercancel' ? props.scrub : secondsAt(e, d), 'end');
    },
    leave: () => props.onHover?.(null),
    keys: (e: KeyboardEvent) => {
      if (off()) return;
      const t = now(), step = e.shiftKey ? 30 : 5;
      let to: number | undefined;
      if (e.key === 'ArrowLeft') to = t - step;
      else if (e.key === 'ArrowRight') to = t + step;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = d;
      else if (e.key === 'PageUp') to = [...regions].reverse().find((r) => r.start < t - 1.5)?.start ?? 0;
      else if (e.key === 'PageDown') to = regions.find((r) => r.start > t + 0.5)?.start;
      else return;
      e.preventDefault();
      if (to !== undefined) props.onSeek?.(Math.max(0, Math.min(d, to)));
    },
  };
}
