import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { ScatterChart } from './ScatterChart';
import ScatterChartSvelte from './ScatterChart.svelte';
import { scatterChartStories as s } from './ScatterChart.fixtures';

// Every story is built from ScatterChart.fixtures.ts, which the tree snapshot shares; the
// toolbar's Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/ScatterChart',
  component: ScatterChart,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-drawn-charts', change: 'chart-starter-kit', purpose: 'Points on two value axes, or bubbles sized by a third value, in the pack they are drawn in.' },
  },
} satisfies Meta<typeof ScatterChart>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(ScatterChart, ScatterChartSvelte);

export const Bubbles: Story = scenario(
  {
    name: 'Bubbles sized by a third value',
    requirement: 'Points on two axes',
    shall: 'A ScatterChart SHALL draw each point at its two values in its series hue, and when a point has a third value, size its area in proportion to it.',
    when: 'a ScatterChart has bubbles of sizes 900 and 160',
    then: 'the 900 bubble is the largest, about 2.4 times the radius of the 160 one',
    check: async ({ canvasElement }) => {
      const radius = (key: string) => Number(canvasElement.querySelector(`.lib-plot__point[data-key="${key}"]`)!.getAttribute('r'));
      await expect(radius('1-0')).toBe(18);
      await expect(radius('1-0') / radius('2-0')).toBeCloseTo(Math.sqrt(900 / 160), 1);
    },
  },
  story(s.Bubbles),
);

export const Points: Story = story(s.Points);
export const TwoSets: Story = story(s.TwoSets);
export const BubblesOneHue: Story = story(s.BubblesOneHue);
