// InsertSlot's stories as plain props: InsertSlot.stories.tsx draws them (React or Svelte, by the
// toolbar's Renderer), and the tree snapshot records `insertSlotView` for every instance.
import { defineFixtures } from '../../../fixtures';
import type { InsertSlotModelProps } from './InsertSlot.model';

/** The controls, the same in both Storybooks. */
export const insertSlotArgTypes = {
  slot: { control: 'text' },
  name: { control: 'text' },
  vendor: { control: 'text' },
  bypass: { control: 'boolean' },
  failed: { control: 'text' },
  kind: { control: 'inline-radio', options: ['plugin', 'builtin'] },
  hue: { control: 'select', options: [undefined, 1, 2, 3, 4, 5] },
  action: { control: 'text' },
} as const;

export const insertSlotStories = defineFixtures<InsertSlotModelProps>()({
  Plugin: { args: { slot: 'a', name: 'AUMatrixReverb', vendor: 'Apple', action: 'Opens its editor' } },
  Builtin: { args: { slot: 'a', name: 'Reverb', kind: 'builtin', hue: 3 } },
  Bypassed: { args: { slot: 'b', name: 'AUDelay', vendor: 'Apple', bypass: true } },
  Failed: { args: { slot: 'c', name: 'Valhalla Room', vendor: 'Valhalla DSP', failed: "couldn't load" } },
  Empty: { args: { slot: 'd' } },
});
