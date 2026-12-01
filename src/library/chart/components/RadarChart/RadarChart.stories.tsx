import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { RadarChart } from './RadarChart';
import RadarChartSvelte from './RadarChart.svelte';
import { radarChartStories as s } from './RadarChart.fixtures';

// Every story is built from RadarChart.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/RadarChart',
  component: RadarChart,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-drawn-charts', change: 'chart-starter-kit', purpose: 'A few things compared on several measures at once, on spokes from one centre.' },
  },
} satisfies Meta<typeof RadarChart>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(RadarChart, RadarChartSvelte);

export const Two: Story = scenario(
  {
    name: 'Two shapes on six spokes',
    requirement: 'Measures on spokes',
    shall: 'A RadarChart SHALL draw one spoke per measure and one shape per series joining its values, in its hue, over rings at round steps of the scale.',
    when: 'a RadarChart has two series on six measures',
    then: 'six spokes, two shapes of six corners and a two-name legend are drawn',
    check: async ({ canvasElement }) => {
      await expect(canvasElement.querySelectorAll('.lib-plot__spoke')).toHaveLength(6);
      const shapes = [...canvasElement.querySelectorAll('.lib-plot__shape')];
      await expect(shapes).toHaveLength(2);
      await expect(shapes[0].getAttribute('points')!.split(' ')).toHaveLength(6);
      await expect(canvasElement.querySelectorAll('.lib-legend__key')).toHaveLength(2);
    },
  },
  story(s.Two),
);

export const One: Story = story(s.One);
export const Circles: Story = story(s.Circles);
export const Three: Story = story(s.Three);
