// Ticker's stories as plain props: Ticker.stories.tsx draws them with any renderer, the tree
// snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { TickerModelProps } from './Ticker.model';

const up = [0.58, 0.59, 0.585, 0.6, 0.6, 0.61, 0.605, 0.62];
const down = [1.24, 1.23, 1.235, 1.21, 1.2, 1.19, 1.19, 1.18];

export const tickerStories = defineFixtures<TickerModelProps>()({
  /** A list of markets, one row each. */
  Rows: {
    items: [
      { symbol: 'RTX4090', name: 'RTX 4090 · per hour', price: 0.62, per: 'hr', values: up },
      { symbol: 'A100', name: 'A100 80GB · per hour', price: 1.18, per: 'hr', values: down },
      { symbol: 'KRX', name: 'Krex token', price: 0.0421, change: 0 },
    ],
  },
  /** One market as a card. */
  Card: { args: { symbol: 'RTX4090', name: 'RTX 4090 · per hour', price: 0.62, per: 'hr', values: up, layout: 'card' } },
  /** A card, falling. */
  CardDown: { args: { symbol: 'A100', name: 'A100 80GB · per hour', price: 1.18, per: 'hr', values: down, layout: 'card' } },
});
