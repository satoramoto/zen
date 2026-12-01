// ProgressBar's stories as plain props: ProgressBar.stories.tsx draws them with any renderer, the
// tree snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { ProgressBarModelProps } from './ProgressBar.model';

export const progressBarStories = defineFixtures<ProgressBarModelProps>()({
  /** The share beside the bar. */
  Right: { args: { label: 'Monthly yield goal', value: 64 } },
  /** The share on the fill. */
  Inside: { args: { label: 'Monthly yield goal', value: 64, index: 'inside', hue: 2 } },
  /** A target on the rail, the current and target figures under it. */
  Target: { args: { label: 'Monthly yield goal', value: 3200, max: 6000, target: 5000, current: '$3.2k', goal: '$5k' } },
  /** Square ends, no share written. */
  Square: { args: { label: 'Disk used', value: 82, rounded: false, index: 'none', hue: 3 } },
});
