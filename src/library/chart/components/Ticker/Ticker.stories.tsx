import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { Ticker } from './Ticker';
import TickerSvelte from './Ticker.svelte';
import { tickerStories as s } from './Ticker.fixtures';

// Every story is built from Ticker.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/Ticker',
  component: Ticker,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-money', change: 'data-and-money', purpose: 'The price of one market at a glance, for lists of markets and dashboards.' },
  },
} satisfies Meta<typeof Ticker>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(Ticker, TickerSvelte);

export const Card: Story = scenario(
  {
    name: 'A price and its move',
    requirement: 'Tickers',
    shall: 'A Ticker SHALL show its symbol, its price in its currency and unit, and its change, taken from its recent prices when not given, in the gain or loss ink.',
    when: 'a Ticker card has prices rising from $0.58 to $0.62 an hour',
    then: 'it reads $0.62 / hr and +6.9%, marked as up',
    check: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(canvas.getByText('$0.62 / hr')).toBeInTheDocument();
      await expect(canvas.getByText('+6.9%')).toHaveAttribute('data-tone', 'success');
      await expect(canvasElement.querySelector('.lib-ticker')).toHaveAttribute('data-direction', 'up');
    },
  },
  story(s.Card),
);

export const Rows: Story = story(s.Rows);
export const CardDown: Story = story(s.CardDown);
