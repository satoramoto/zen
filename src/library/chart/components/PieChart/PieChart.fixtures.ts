// PieChart's stories as plain props: PieChart.stories.tsx draws them with any renderer, the tree
// snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { PieChartModelProps } from './PieChart.model';

const spend = [
  { name: 'Rent', value: 2400 },
  { name: 'Power', value: 1600 },
  { name: 'Fees', value: 480 },
  { name: 'Cooling', value: 320 },
  { name: 'Other', value: 200 },
];

export const pieChartStories = defineFixtures<PieChartModelProps>()({
  /** Two slices. */
  Two: { args: { label: 'Mine and pool', slices: [{ name: 'Mine', value: 62 }, { name: 'Pool', value: 38 }] } },
  /** Five slices, each share written on it. */
  Pie: { args: { label: 'Spend by kind', slices: spend, values: 'percent' } },
  /** Five slices apart. */
  PieGap: { args: { label: 'Spend by kind', slices: spend, gap: true } },
  /** A ring with the total in its centre. */
  Donut: { args: { label: 'Spend by kind', slices: spend, donut: true, centre: { value: '$5.0k', label: 'this month' }, legendValues: 'value', unit: '' } },
  /** A ring of three apart, the legend under it. */
  DonutGap: { args: { label: 'Rigs by state', slices: [{ name: 'Running', value: 18 }, { name: 'Idle', value: 4 }, { name: 'Down', value: 2, hue: 5 }], donut: true, gap: true, legend: 'bottom', centre: { value: '24', label: 'rigs' } } },
  /** Eight slices, the legend on top with values. */
  Eight: {
    args: {
      label: 'Hashrate by pool',
      legend: 'top',
      legendValues: 'none',
      donut: true,
      slices: [
        { name: 'KRX', value: 31 },
        { name: 'PRL', value: 22 },
        { name: 'RDX', value: 14 },
        { name: 'FSH', value: 11 },
        { name: 'ETC', value: 8 },
        { name: 'KAS', value: 6 },
        { name: 'ALPH', value: 5 },
        { name: 'ERG', value: 3 },
      ],
    },
  },
});
