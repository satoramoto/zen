import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { CategoryChart } from './CategoryChart';
import CategoryChartSvelte from './CategoryChart.svelte';
import { categoryChartStories as s } from './CategoryChart.fixtures';

// Every story is built from CategoryChart.fixtures.ts, which the tree snapshot shares; the
// toolbar's Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/CategoryChart',
  component: CategoryChart,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: {
      capability: 'chart-drawn-charts',
      change: 'chart-starter-kit',
      purpose: 'The everyday dashboard charts over named categories, in the pack they are drawn in: columns, stacked and sideways bars, facing bars, lines and areas, and bars with a line on a second axis.',
    },
  },
} satisfies Meta<typeof CategoryChart>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(CategoryChart, CategoryChartSvelte);

const bars = (root: HTMLElement) => [...root.querySelectorAll<SVGRectElement>('.lib-plot__bar')];

export const Columns: Story = scenario(
  {
    name: 'Columns by category',
    requirement: 'Columns over categories',
    shall: 'A CategoryChart SHALL draw one column per category and series, its height proportional to its value on round ticks, in its series hue.',
    when: 'a CategoryChart has one series over five categories',
    then: 'five columns are drawn, the tallest for the largest value, each in the first hue',
    check: async ({ canvasElement }) => {
      const drawn = bars(canvasElement);
      await expect(drawn).toHaveLength(5);
      const heights = drawn.map((b) => Number(b.getAttribute('height')));
      await expect(heights.indexOf(Math.max(...heights))).toBe(2);
      await expect(drawn.every((b) => b.dataset.hue === '1')).toBe(true);
      await expect(within(canvasElement).getByRole('img', { name: /Yield by pool/ })).toBeInTheDocument();
    },
  },
  story(s.Columns),
);

export const Stacked: Story = scenario(
  {
    name: 'Stacked into one',
    requirement: 'Stacked bars',
    shall: 'A stacked CategoryChart SHALL draw each category as one column, its series one on another, and name each series in its legend.',
    when: 'a stacked CategoryChart has three series over eight categories',
    then: 'each category has three segments that touch, and the legend names the three series',
    check: async ({ canvasElement }) => {
      const first = bars(canvasElement).filter((b) => b.dataset.key?.endsWith('-0'));
      await expect(first).toHaveLength(3);
      const [a, b] = first;
      await expect(Number(b.getAttribute('y')) + Number(b.getAttribute('height'))).toBeCloseTo(Number(a.getAttribute('y')), 1);
      await expect(canvasElement.querySelectorAll('.lib-legend__key')).toHaveLength(3);
    },
  },
  story(s.Stacked),
);

export const Diverging: Story = scenario(
  {
    name: 'Facing from the centre',
    requirement: 'Facing bars',
    shall: 'A diverging CategoryChart SHALL draw its first series to the left of the centre and its second to the right, with the category names between them.',
    when: 'a diverging CategoryChart has bids and asks over five pools',
    then: 'every bid ends left of the centre and every ask starts right of it',
    check: async ({ canvasElement }) => {
      const svg = canvasElement.querySelector('svg')!;
      const mid = Number(svg.getAttribute('viewBox')!.split(' ')[2]) / 2;
      const all = bars(canvasElement);
      for (const b of all.filter((x) => x.dataset.key!.startsWith('0-'))) await expect(Number(b.getAttribute('x')) + Number(b.getAttribute('width'))).toBeLessThan(mid);
      for (const b of all.filter((x) => x.dataset.key!.startsWith('1-'))) await expect(Number(b.getAttribute('x'))).toBeGreaterThan(mid);
    },
  },
  story(s.Diverging),
);

export const Grouped: Story = story(s.Grouped);
export const Horizontal: Story = story(s.Horizontal);
export const HorizontalStacked: Story = story(s.HorizontalStacked);
export const DivergingLeft: Story = story(s.DivergingLeft);
export const Lines: Story = story(s.Lines);
export const Area: Story = story(s.Area);
export const BarAndLine: Story = story(s.BarAndLine);
export const Negative: Story = story(s.Negative);
export const Slanted: Story = story(s.Slanted);
