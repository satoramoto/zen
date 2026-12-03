// DataTable's stories as plain props: DataTable.stories.tsx draws them with any renderer, the tree
// snapshot records every one, and the Figma library has one variant per story.
import { defineFixtures } from '../../../fixtures';
import type { DataTableModelProps } from './DataTable.model';

const ok = { label: 'Online', tone: 'success' } as const;
const busy = { label: 'Busy', tone: 'warning' } as const;
const off = { label: 'Offline', tone: 'muted' } as const;
const paid = { label: 'Paid', tone: 'success' } as const;
const pending = { label: 'Pending', tone: 'warning' } as const;
const failed = { label: 'Failed', tone: 'danger' } as const;

export const dataTableStories = defineFixtures<DataTableModelProps>()({
  /** Machines on the network: price per hour, how full, a week's change and trend, status. */
  Machines: {
    args: {
      label: 'Your machines',
      sort: { key: 'earned', direction: 'desc' },
      columns: [
        { key: 'name', label: 'Machine' },
        { key: 'kind', label: 'Kind' },
        { key: 'price', label: 'Price', kind: 'money', per: 'hr' },
        { key: 'load', label: 'Load', kind: 'share' },
        { key: 'earned', label: 'Earned', kind: 'money', total: true },
        { key: 'week', label: '7d', kind: 'change' },
        { key: 'trend', label: 'Trend', kind: 'spark' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      rows: [
        { id: 'deck', name: 'Steam Deck', kind: 'Handheld', price: 0.06, load: 72, earned: 41.2, week: 12.4, trend: [3, 4, 4, 5, 6, 6, 7], status: ok },
        { id: 'ps5', name: 'PlayStation 5', kind: 'Console', price: 0.21, load: 91, earned: 188.9, week: 4.1, trend: [22, 25, 24, 27, 26, 28, 29], status: busy },
        { id: 'mini', name: 'Mac mini M2', kind: 'Desktop', price: 0.14, load: 38, earned: 96.45, week: -6.8, trend: [16, 15, 15, 14, 13, 14, 13], status: ok },
        { id: 'pixel', name: 'Pixel 8', kind: 'Phone', price: 0.02, load: 12, earned: 7.3, week: 0, trend: [1, 1, 1, 1, 1, 1, 1], status: off },
        { id: '4090', name: 'RTX 4090 rig', kind: 'Desktop', price: 0.62, load: 84, earned: 412.0, week: 18.9, trend: [44, 50, 52, 58, 57, 63, 66], status: ok },
      ],
    },
  },
  /** Payouts: dates, amounts with a total, and where each one is. */
  Payouts: {
    args: {
      label: 'Payouts',
      columns: [
        { key: 'date', label: 'Date' },
        { key: 'to', label: 'To' },
        { key: 'jobs', label: 'Jobs', kind: 'number', total: true },
        { key: 'amount', label: 'Amount', kind: 'money', total: true },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      rows: [
        { id: 'p5', date: 'Dec 1', to: 'Bank ··4821', jobs: 1204, amount: 318.4, status: pending },
        { id: 'p4', date: 'Nov 24', to: 'Bank ··4821', jobs: 1388, amount: 362.15, status: paid },
        { id: 'p3', date: 'Nov 17', to: 'USDC wallet', jobs: 1012, amount: 255.0, status: paid },
        { id: 'p2', date: 'Nov 10', to: 'Bank ··4821', jobs: 640, amount: 149.9, status: failed },
        { id: 'p1', date: 'Nov 3', to: 'Bank ··4821', jobs: 977, amount: 240.62, status: paid },
      ],
    },
  },
  /** Market prices, compact and striped: the live board. */
  Markets: {
    args: {
      label: 'Compute prices',
      density: 'compact',
      striped: true,
      selected: 'a100',
      columns: [
        { key: 'sku', label: 'SKU' },
        { key: 'price', label: 'Price', kind: 'money', per: 'hr' },
        { key: 'day', label: '24h', kind: 'change' },
        { key: 'supply', label: 'Supply', kind: 'number', unit: ' units' },
        { key: 'trend', label: '24h trend', kind: 'spark' },
      ],
      rows: [
        { id: 'a100', sku: 'A100 80GB', price: 1.18, day: -3.2, supply: 412, trend: [1.24, 1.22, 1.23, 1.2, 1.19, 1.18] },
        { id: '4090', sku: 'RTX 4090', price: 0.62, day: 5.4, supply: 1880, trend: [0.58, 0.59, 0.6, 0.6, 0.61, 0.62] },
        { id: 'm2', sku: 'Apple M2', price: 0.14, day: 1.1, supply: 6240, trend: [0.138, 0.139, 0.14, 0.139, 0.14, 0.14] },
        { id: 'ps5', sku: 'PS5 GPU', price: 0.21, day: 0, supply: 3105, trend: [0.21, 0.21, 0.21, 0.21, 0.21, 0.21] },
        { id: 'arm', sku: 'Phone ARM', price: 0.004, day: -0.8, supply: 51200, trend: [0.0041, 0.0041, 0.004, 0.004, 0.004, 0.004] },
      ],
    },
  },
  /** No rows yet. */
  Empty: { args: { label: 'Payouts', empty: 'No payouts yet.', columns: [{ key: 'date', label: 'Date' }, { key: 'amount', label: 'Amount', kind: 'money' }], rows: [] } },
});
