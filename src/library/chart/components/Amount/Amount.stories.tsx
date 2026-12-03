import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { Amount } from './Amount';
import AmountSvelte from './Amount.svelte';
import { amountStories as s } from './Amount.fixtures';

// Every story is built from Amount.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/Amount',
  component: Amount,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-money', change: 'data-and-money', purpose: 'A sum of money as a figure, with its change, for dashboards and ledgers.' },
  },
} satisfies Meta<typeof Amount>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(Amount, AmountSvelte);

export const Earned: Story = scenario(
  {
    name: 'Money with its change',
    requirement: 'Money figures',
    shall: 'An Amount SHALL write its value in its currency with grouped digits, the unit of a price after it, and a signed change in the gain or loss ink.',
    when: 'an Amount of 1,240.5 dollars is up 12.4% on last week',
    then: 'it reads $1,240.50 and +12.4% in the success ink',
    check: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText('$1,240.50')).toBeInTheDocument();
      await expect(canvas.getByText('+12.4%')).toHaveAttribute('data-tone', 'success');
    },
  },
  story(s.Earned),
);

export const Balance: Story = story(s.Balance);
export const Price: Story = story(s.Price);
export const Credit: Story = story(s.Credit);
