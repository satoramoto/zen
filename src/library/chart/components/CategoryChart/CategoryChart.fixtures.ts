// CategoryChart's stories as plain props: CategoryChart.stories.tsx draws them with any renderer,
// the tree snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { CategoryChartModelProps } from './CategoryChart.model';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
const pools = ['KRX', 'PRL', 'RDX', 'FSH', 'ETC'];
const earned = [320, 410, 380, 520, 470, 610, 580, 690];
const spent = [210, 260, 300, 280, 330, 360, 340, 400];
const power = [140, 180, 150, 210, 190, 240, 220, 260];

export const categoryChartStories = defineFixtures<CategoryChartModelProps>()({
  /** One series of columns, five categories. */
  Columns: { args: { label: 'Yield by pool', categories: pools, series: [{ name: 'Yield', values: [420, 310, 520, 180, 260] }] } },
  /** Two series side by side with their values, the legend on top. */
  Grouped: {
    args: { label: 'Earned and spent by month', categories: months, legend: 'top', values: true, series: [{ name: 'Earned', values: earned }, { name: 'Spent', values: spent }] },
  },
  /** Three series stacked into one column each. */
  Stacked: {
    args: {
      label: 'Spend by kind',
      categories: months,
      stacked: true,
      legend: 'right',
      series: [{ name: 'Rent', values: spent }, { name: 'Power', values: power }, { name: 'Fees', values: [40, 52, 48, 61, 58, 70, 66, 74] }],
    },
  },
  /** Bars running sideways with their values. */
  Horizontal: { args: { label: 'Yield by pool', orientation: 'horizontal', values: true, categories: pools, series: [{ name: 'Yield', values: [420, 310, 520, 180, 260] }] } },
  /** Two series stacked sideways. */
  HorizontalStacked: {
    args: { label: 'Share by pool', orientation: 'horizontal', stacked: true, categories: pools, series: [{ name: 'Mine', values: [220, 150, 300, 90, 120] }, { name: 'Pool', values: [200, 160, 220, 90, 140] }] },
  },
  /** Two series facing each other from the centre, names between them. */
  Diverging: {
    args: { label: 'Bids and asks by pool', diverging: 'middle', categories: pools, series: [{ name: 'Bids', values: [42, 31, 52, 18, 26] }, { name: 'Asks', values: [38, 36, 44, 22, 30] }] },
  },
  /** The same, names on the left and the two meeting on one axis. */
  DivergingLeft: {
    args: { label: 'Bids and asks by pool', diverging: 'left', values: true, categories: pools, series: [{ name: 'Bids', values: [42, 31, 52, 18, 26] }, { name: 'Asks', values: [38, 36, 44, 22, 30] }] },
  },
  /** Three smooth lines with dots. */
  Lines: {
    args: {
      label: 'Hashrate by month',
      categories: months,
      smooth: true,
      dots: true,
      series: [
        { name: 'KRX', kind: 'line', values: earned },
        { name: 'PRL', kind: 'line', values: spent },
        { name: 'RDX', kind: 'line', values: power },
      ],
    },
  },
  /** One smooth line with the area under it and its values. */
  Area: { args: { label: 'Earned by month', categories: months, smooth: true, values: true, series: [{ name: 'Earned', kind: 'area', values: earned }] } },
  /** Columns with a share over them on a second axis. */
  BarAndLine: {
    args: {
      label: 'Earned, spent and margin',
      categories: months,
      dots: true,
      secondUnit: '%',
      series: [
        { name: 'Earned', values: earned },
        { name: 'Spent', values: spent },
        { name: 'Margin', kind: 'line', axis: 'second', values: earned.map((e, i) => Math.round(((e - spent[i]) / e) * 100)) },
      ],
    },
  },
  /** Gains and losses either side of zero, the axis on the right. */
  Negative: { args: { label: 'Net by month', categories: months, axis: 'right', values: true, series: [{ name: 'Net', values: [120, -40, 80, 160, -90, 210, 60, -20] }] } },
  /** Long names turned to fit. */
  Slanted: {
    args: { label: 'Yield by algorithm', categories: ['KeryxHashH6', 'Pearl', 'RandomX', 'FishHash', 'Autolykos', 'KawPow'], slant: 45, series: [{ name: 'Yield', values: [264, 132, 101, 40, 88, 57] }] },
  },
});
