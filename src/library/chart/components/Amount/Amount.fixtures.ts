// Amount's stories as plain props: Amount.stories.tsx draws them with any renderer, the tree
// snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { AmountModelProps } from './Amount.model';

export const amountStories = defineFixtures<AmountModelProps>()({
  /** Earnings with their change over the week. */
  Earned: { args: { label: 'Earned this week', value: 1240.5, change: 12.4, changeLabel: 'vs last week' } },
  /** A balance, large, thousands as k. */
  Balance: { args: { label: 'Balance', value: 48210, compact: true, size: 'display' } },
  /** A price per hour, falling. */
  Price: { args: { label: 'RTX 4090', value: 0.62, per: 'hr', change: -3.2, changeLabel: '24h', size: 'label' } },
  /** A credit, signed, in euros. */
  Credit: { args: { label: 'Refund', value: 18.9, currency: 'EUR', sign: true } },
});
