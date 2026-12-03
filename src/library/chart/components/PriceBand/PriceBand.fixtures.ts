// PriceBand's stories as plain props: PriceBand.stories.tsx draws them with any renderer, the tree
// snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { PriceBandModelProps } from './PriceBand.model';

export const priceBandStories = defineFixtures<PriceBandModelProps>()({
  /** The price is under your limit: the work runs. */
  Within: { args: { label: 'RTX 4090', low: 0.48, high: 0.74, price: 0.62, limit: 0.7, min: 0.4, max: 0.8 } },
  /** The price is over your limit: the work waits. */
  Over: { args: { label: 'A100 80GB', low: 1.02, high: 1.41, price: 1.18, limit: 1.1, min: 0.9, max: 1.5 } },
  /** No limit set: the market alone. */
  Market: { args: { label: 'Apple M2', low: 0.12, high: 0.16, price: 0.14, period: '7d' } },
});
