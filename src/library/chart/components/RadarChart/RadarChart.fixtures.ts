// RadarChart's stories as plain props: RadarChart.stories.tsx draws them with any renderer, the
// tree snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { RadarChartModelProps } from './RadarChart.model';

const measures = ['Yield', 'Uptime', 'Efficiency', 'Price', 'Liquidity', 'Support'];

export const radarChartStories = defineFixtures<RadarChartModelProps>()({
  /** One rig on six measures. */
  One: { args: { label: 'Rig score', axes: measures, max: 100, series: [{ name: 'Rig A', values: [82, 95, 64, 70, 58, 76] }] } },
  /** Two rigs compared, with dots. */
  Two: {
    args: { label: 'Rigs compared', axes: measures, max: 100, dots: true, series: [{ name: 'Rig A', values: [82, 95, 64, 70, 58, 76] }, { name: 'Rig B', values: [64, 72, 88, 56, 80, 62] }] },
  },
  /** Three on five measures, circular rings. */
  Circles: {
    args: {
      label: 'Pools compared',
      axes: measures.slice(0, 5),
      max: 100,
      grid: 'circle',
      legend: 'right',
      series: [
        { name: 'KRX', values: [90, 70, 60, 80, 50] },
        { name: 'PRL', values: [60, 85, 75, 55, 70] },
        { name: 'RDX', values: [45, 60, 90, 65, 85] },
      ],
    },
  },
  /** A triangle: three measures, no scale. */
  Three: { args: { label: 'Balance', axes: ['Cost', 'Speed', 'Risk'], max: 10, scaleLabels: false, series: [{ name: 'Plan', values: [7, 5, 3] }] } },
});
