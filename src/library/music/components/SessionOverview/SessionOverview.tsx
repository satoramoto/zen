import { Tree } from '../../../foundation/view/Tree';
import { sessionOverviewHandlers, sessionOverviewView, type SessionOverviewModelProps } from './SessionOverview.model';
import './SessionOverview.css';

// The props and the tree are framework-free, in the model; `SessionOverview.svelte` draws the same tree.
export type { SessionOverviewModelProps, OverviewRegion, OverviewMarker, ScrubPhase } from './SessionOverview.model';
export { clock, overviewPath, regionAt } from './SessionOverview.model';

export type SessionOverviewProps = SessionOverviewModelProps;

/**
 * SessionOverview: a whole recording on one line, after Logic's and Ableton's arrangement
 * overview: its loudness as a mirrored shape, the songs (or any regions) marked out and numbered,
 * the markers, the playhead. Press or drag anywhere to go there.
 *
 * **Job.** Find your place in a long recording (a five-hour live show) and get there in one
 * gesture: see where the songs are, where the quiet gaps are, where the playhead is.
 *
 * **Changed.** *Direct manipulation:* the whole shape is the scrubber, not a thin range input under
 * it; a press jumps, a drag scrubs (the host draws `scrub` and seeks on release), and the hover
 * hairline shows the time and region before you press. *Hierarchy:* regions are soft alternating
 * fills behind the shape, the one under the playhead lit, so the songs read as blocks without
 * hiding the loudness. Markers are small ticks at the foot. *Keyboard:* it is a slider: arrows
 * step 5 s (Shift 30), Home and End, PageUp and PageDown step through the regions.
 *
 * **Kept.** Stateless: `position`, `scrub` and `hover` come from the host; every gesture only asks
 * (`onScrub`, `onHover`, `onSeek`). Levels are any length; the shape draws at most 1200 columns.
 *
 * **Tuning knobs.**
 * - `--yh-overview-h`: its height (default `calc(var(--control-h) * 1.5)`); a bar sets it to fill.
 * - `--yh-overview-ink`: the shape's colour (default the secondary text ink, half strength).
 * - `--yh-overview-region`: the regions' tint (default the accent).
 */
export function SessionOverview(props: SessionOverviewProps) {
  return <Tree tree={sessionOverviewView(props)} handlers={sessionOverviewHandlers(props)} />;
}
