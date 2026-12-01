// ScatterChart's stories as plain props: ScatterChart.stories.tsx draws them with any renderer, the
// tree snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { ScatterChartModelProps } from './ScatterChart.model';

const rigs: [number, number][] = [
  [120, 0.42], [180, 0.55], [210, 0.48], [260, 0.71], [300, 0.66], [340, 0.82], [380, 0.74], [420, 0.9], [460, 0.86], [520, 1.04], [560, 0.97], [610, 1.12],
];

export const scatterChartStories = defineFixtures<ScatterChartModelProps>()({
  /** One set of points, both axes named. */
  Points: { args: { label: 'Yield against power', xLabel: 'Power (W)', yLabel: 'Yield ($/day)', series: [{ name: 'Rigs', points: rigs }] } },
  /** Two sets in two hues. */
  TwoSets: {
    args: {
      label: 'Yield against power by kind',
      xLabel: 'Power (W)',
      yLabel: 'Yield ($/day)',
      series: [
        { name: 'GPU', points: rigs.slice(0, 7) },
        { name: 'ASIC', points: rigs.slice(5).map(([x, y]) => [x + 60, y * 1.25] as const) },
      ],
    },
  },
  /** Bubbles: a third number sizes each point. */
  Bubbles: {
    args: {
      label: 'Pools by price, yield and size',
      xLabel: 'Price ($)',
      yLabel: 'Yield (%)',
      yUnit: '%',
      series: [
        { name: 'KRX', points: [[12, 8, 400], [18, 11, 220]] },
        { name: 'PRL', points: [[24, 6, 900], [30, 9, 300]] },
        { name: 'RDX', points: [[8, 14, 160], [40, 4, 600]] },
      ],
    },
  },
  /** Bubbles in one hue. */
  BubblesOneHue: {
    args: {
      label: 'Rigs by power, yield and count',
      xLabel: 'Power (W)',
      yLabel: 'Yield ($/day)',
      series: [{ name: 'Rigs', points: rigs.map(([x, y], i) => [x, y, (i % 4) + 1] as const) }],
    },
  },
});
