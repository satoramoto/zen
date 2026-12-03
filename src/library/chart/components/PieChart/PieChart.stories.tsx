import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { PieChart } from './PieChart';
import PieChartSvelte from './PieChart.svelte';
import { pieChartStories as s } from './PieChart.fixtures';

// Every story is built from PieChart.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/PieChart',
  component: PieChart,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-drawn-charts', change: 'chart-starter-kit', purpose: 'Shares of a whole as a pie or a ring, in the pack it is drawn in, with a legend that carries each share.' },
  },
} satisfies Meta<typeof PieChart>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(PieChart, PieChartSvelte);

export const Donut: Story = scenario(
  {
    name: 'A ring with its total',
    requirement: 'Shares as slices',
    shall: 'A PieChart SHALL draw one slice per share in its hue, sized to its share of the whole, as a pie or a ring with a figure in its centre, and list each share in its legend.',
    when: 'a ring PieChart has five slices and a centre figure',
    then: 'five slices are drawn, the centre figure is written, and the legend lists five names',
    check: async ({ canvasElement }) => {
      await expect(canvasElement.querySelectorAll('.lib-plot__slice')).toHaveLength(5);
      await expect(canvasElement.querySelector('.lib-plot__centre')).toHaveTextContent('$5.0k');
      await expect(canvasElement.querySelectorAll('.lib-legend__key')).toHaveLength(5);
    },
  },
  story(s.Donut),
);

export const Two: Story = story(s.Two);
export const Pie: Story = story(s.Pie);
export const PieGap: Story = story(s.PieGap);
export const DonutGap: Story = story(s.DonutGap);
export const Eight: Story = story(s.Eight);
