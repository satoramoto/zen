// SessionOverview's stories as plain props: SessionOverview.stories.tsx draws them (React or
// Svelte, by the toolbar's Renderer), and the tree snapshot records `sessionOverviewView` for each.
import { defineFixtures } from '../../../fixtures';
import type { SessionOverviewModelProps } from './SessionOverview.model';

/** A made-up show: a quiet room, then songs with short gaps of talk between them. Deterministic. */
function show(points: number, songs: [number, number][]): number[] {
  const out: number[] = [];
  for (let i = 0; i < points; i++) {
    const t = i / points;
    const inSong = songs.some(([a, b]) => t >= a && t < b);
    const wobble = Math.sin(i * 1.7) * 2 + Math.sin(i * 0.31) * 3;
    out.push(inSong ? -14 + wobble : -44 + wobble);
  }
  return out;
}
const SONGS: [number, number][] = [[0.08, 0.2], [0.22, 0.37], [0.4, 0.52], [0.55, 0.71], [0.74, 0.92]];
const D = 2 * 3600 + 14 * 60;

export const sessionOverviewArgTypes = {
  duration: { control: 'number' },
  position: { control: 'number' },
  floor: { control: 'number' },
  disabled: { control: 'boolean' },
  label: { control: 'text' },
} as const;

export const sessionOverviewStories = defineFixtures<SessionOverviewModelProps>()({
  Songs: { args: {
    duration: D, position: D * 0.3, levels: show(160, SONGS),
    regions: SONGS.map(([a, b]) => ({ start: a * D, end: b * D })),
    markers: [{ seconds: D * 0.4 }, { seconds: D * 0.74 }],
  } },
  Hovering: { args: {
    duration: D, position: D * 0.3, levels: show(160, SONGS), hover: D * 0.6,
    regions: SONGS.map(([a, b], i) => ({ start: a * D, end: b * D, label: i === 3 ? 'Encore' : undefined })),
  } },
  Scrubbing: { args: { duration: D, position: D * 0.3, levels: show(160, SONGS), scrub: D * 0.45, regions: SONGS.map(([a, b]) => ({ start: a * D, end: b * D })) } },
  Reading: { args: { duration: D, position: 0 } },
  Disabled: { args: { duration: 0, position: 0, disabled: true } },
});
