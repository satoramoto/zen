import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { PriceBand } from './PriceBand';
import PriceBandSvelte from './PriceBand.svelte';
import { priceBandStories as s } from './PriceBand.fixtures';

// Every story is built from PriceBand.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/PriceBand',
  component: PriceBand,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-money', change: 'data-and-money', purpose: 'Where a price stands against the market range and your price limit.' },
  },
} satisfies Meta<typeof PriceBand>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(PriceBand, PriceBandSvelte);

export const Over: Story = scenario(
  {
    name: 'Over your limit',
    requirement: 'Price against a limit',
    shall: 'A PriceBand SHALL place the market range, the price now and your limit on one scale, and say whether the price is within your limit or over it.',
    when: 'an A100 is at $1.18 an hour and your limit is $1.10',
    then: 'it says Over your limit, and the price sits right of the limit on the rail',
    check: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText('Over your limit')).toBeInTheDocument();
      const at = (part: string) => parseFloat(canvasElement.querySelector<HTMLElement>(`[data-part="${part}"]`)!.style.left);
      await expect(at('price')).toBeGreaterThan(at('limit'));
    },
  },
  story(s.Over),
);

export const Within: Story = story(s.Within);
export const Market: Story = story(s.Market);
