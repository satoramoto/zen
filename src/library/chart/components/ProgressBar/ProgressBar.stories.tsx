import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { ProgressBar } from './ProgressBar';
import ProgressBarSvelte from './ProgressBar.svelte';
import { progressBarStories as s } from './ProgressBar.fixtures';

// Every story is built from ProgressBar.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/ProgressBar',
  component: ProgressBar,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-drawn-charts', change: 'chart-starter-kit', purpose: 'How far a value has come towards a whole or a goal, for dashboards.' },
  },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(ProgressBar, ProgressBarSvelte);

export const Target: Story = scenario(
  {
    name: 'Towards a target',
    requirement: 'Progress towards a goal',
    shall: 'A ProgressBar SHALL fill its rail to the value\'s share of the whole, mark a target on the rail when given one, and name its share as a progress value.',
    when: 'a ProgressBar has 3,200 of 6,000 with a target of 5,000',
    then: 'the fill is 53.3% wide, the target sits at 83.3%, and it reads as 53% progress',
    check: async ({ canvasElement }) => {
      const bar = within(canvasElement).getByRole('progressbar', { name: 'Monthly yield goal' });
      await expect(bar).toHaveAttribute('aria-valuenow', '53');
      await expect(canvasElement.querySelector<HTMLElement>('[data-part="fill"]')!.style.width).toBe('53.3%');
      await expect(canvasElement.querySelector<HTMLElement>('[data-part="target"]')!.style.left).toBe('83.3%');
    },
  },
  story(s.Target),
);

export const Right: Story = story(s.Right);
export const Inside: Story = story(s.Inside);
export const Square: Story = story(s.Square);
