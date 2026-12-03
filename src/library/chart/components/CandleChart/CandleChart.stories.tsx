import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { CandleChart } from './CandleChart';
import CandleChartSvelte from './CandleChart.svelte';
import { candleChartStories as s } from './CandleChart.fixtures';

// Every story is built from CandleChart.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/CandleChart',
  component: CandleChart,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-money', change: 'data-and-money', purpose: 'The price of a market over time as candles with volume.' },
  },
} satisfies Meta<typeof CandleChart>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(CandleChart, CandleChartSvelte);

export const Rising: Story = scenario(
  {
    name: 'Candles with volume',
    requirement: 'Candles',
    shall: 'A CandleChart SHALL draw one candle per period, coloured by whether it closed above or below its open, with volume along the foot when given, and tag the last close.',
    when: 'two weeks of an hourly price with volume',
    then: 'there are 14 candles and 14 volume bars, and the last close is tagged',
    check: async ({ canvasElement }) => {
      await expect(canvasElement.querySelectorAll('.lib-plot__candle')).toHaveLength(14);
      await expect(canvasElement.querySelectorAll('.lib-plot__volume')).toHaveLength(14);
      await expect(canvasElement.querySelector('.lib-plot__tag')).not.toBeNull();
    },
  },
  story(s.Rising),
);

export const Falling: Story = story(s.Falling);
