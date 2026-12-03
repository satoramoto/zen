import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { InsertSlot } from './InsertSlot';
import InsertSlotSvelte from './InsertSlot.svelte';
import { insertSlotArgTypes, insertSlotStories as s } from './InsertSlot.fixtures';

const meta = {
  title: 'Music/Components/InsertSlot',
  component: InsertSlot,
  decorators: [withRenderer, withLibraryTheme],
  parameters: { layout: 'centered' },
  args: { slot: 'a', onOpen: fn(), onBypass: fn(), onRemove: fn() },
  argTypes: insertSlotArgTypes,
} satisfies Meta<typeof InsertSlot>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(InsertSlot, InsertSlotSvelte);

// Every story is built from InsertSlot.fixtures.ts (`story(s.Name)`), which the tree snapshot
// shares; the toolbar's Renderer draws it with React's or Svelte's `Tree`.

/** A third-party plug-in, running: power lit, its name on an accent plate. Every key is one press. */
export const Plugin: Story = {
  ...story(s.Plugin),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Insert a: AUMatrixReverb on' }));
    await expect(args.onBypass).toHaveBeenLastCalledWith(true);
    await userEvent.click(c.getByRole('button', { name: /^Insert a: AUMatrixReverb by Apple\. Opens its editor$/ }));
    await expect(args.onOpen).toHaveBeenLastCalledWith({ shift: false });
    await userEvent.click(c.getByRole('button', { name: 'Remove AUMatrixReverb from insert a' }));
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
  },
};

/** One of the app's own effects: its name in the strip's hue. */
export const Builtin: Story = story(s.Builtin);

/** Bypassed: the power key unlit, the name stepped back. */
export const Bypassed: Story = {
  ...story(s.Bypassed),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Insert b: AUDelay on' })).toHaveAttribute('aria-pressed', 'false');
  },
};

/** A plug-in that couldn't load wears the warning colour and says why. */
export const Failed: Story = story(s.Failed);

/** An empty slot: one quiet press that adds an effect. */
export const Empty: Story = {
  ...story(s.Empty),
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole('button', { name: /on$/ })).toBeNull();
    await userEvent.click(c.getByRole('button', { name: 'Insert d: empty. Adds an effect' }));
    await expect(args.onOpen).toHaveBeenCalled();
  },
};
