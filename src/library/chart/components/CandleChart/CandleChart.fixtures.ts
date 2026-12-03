// CandleChart's stories as plain props: CandleChart.stories.tsx draws them with any renderer, the
// tree snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { Candle, CandleChartModelProps } from './CandleChart.model';

/** A fortnight of an hourly price, opening where the last closed. */
function walk(labels: readonly string[], start: number, moves: readonly number[], volumes: readonly number[]): Candle[] {
  let open = start;
  return labels.map((label, i) => {
    const close = Number((open * (1 + moves[i])).toFixed(3));
    const high = Number((Math.max(open, close) * 1.025).toFixed(3));
    const low = Number((Math.min(open, close) * 0.975).toFixed(3));
    const candle = { label, open, high, low, close, volume: volumes[i] };
    open = close;
    return candle;
  });
}

const days = ['Nov 18', 'Nov 19', 'Nov 20', 'Nov 21', 'Nov 22', 'Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29', 'Nov 30', 'Dec 1'];
const rising = walk(days, 0.52, [0.03, -0.02, 0.04, 0.01, -0.03, 0.05, 0.02, -0.01, 0.03, -0.04, 0.02, 0.03, -0.01, 0.02], [420, 380, 510, 460, 300, 620, 540, 410, 480, 700, 390, 520, 450, 610]);
const falling = walk(days.slice(0, 10), 1.32, [-0.02, 0.01, -0.03, -0.01, 0.02, -0.04, -0.01, 0.01, -0.02, -0.03], [210, 180, 260, 240, 150, 330, 280, 190, 230, 300]);

export const candleChartStories = defineFixtures<CandleChartModelProps>()({
  /** Two weeks of a rising price, with volume. */
  Rising: { args: { label: 'RTX 4090, price per hour', candles: rising } },
  /** A falling price, no volume. */
  Falling: { args: { label: 'A100 80GB, price per hour', candles: falling, volume: false } },
});
