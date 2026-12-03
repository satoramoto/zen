import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { scenario } from 'story-spec';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { DataTable } from './DataTable';
import DataTableSvelte from './DataTable.svelte';
import { dataTableStories as s } from './DataTable.fixtures';

// Every story is built from DataTable.fixtures.ts, which the tree snapshot shares; the toolbar's
// Renderer draws it with React's, Svelte's or the DOM renderer's `Tree`.
const meta = {
  title: 'Chart/Components/DataTable',
  component: DataTable,
  decorators: [withRenderer, withLibraryTheme],
  parameters: {
    layout: 'centered',
    spec: { capability: 'chart-data-table', change: 'data-and-money', purpose: 'Rows of records under typed columns, sortable, for dashboards and ledgers.' },
  },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(DataTable, DataTableSvelte);

const firstColumn = (root: HTMLElement) => [...root.querySelectorAll('tbody th')].map((cell) => cell.textContent);

export const Sorting: Story = scenario(
  {
    name: 'Sorting by a head',
    requirement: 'Sortable typed columns',
    shall: 'A DataTable SHALL write each value as its column kind says, start in the given order, and sort by a column when its head is picked, flipping on a second pick.',
    when: 'the machines table, ordered by earnings, has its Machine head picked twice',
    then: 'the rows read A to Z, then Z to A, and the head says which way',
    check: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await expect(firstColumn(canvasElement)[0]).toBe('RTX 4090 rig');
      await expect(canvas.getByText('$0.62 / hr')).toBeInTheDocument();
      const head = canvas.getByRole('button', { name: 'Machine' });
      await userEvent.click(head);
      await expect(firstColumn(canvasElement)).toEqual(['Mac mini M2', 'Pixel 8', 'PlayStation 5', 'RTX 4090 rig', 'Steam Deck']);
      await expect(head.closest('th')).toHaveAttribute('aria-sort', 'ascending');
      await userEvent.click(head);
      await expect(firstColumn(canvasElement)[0]).toBe('Steam Deck');
      await expect(head.closest('th')).toHaveAttribute('aria-sort', 'descending');
    },
  },
  story(s.Machines),
);

export const Payouts: Story = scenario(
  {
    name: 'A total row',
    requirement: 'Totals',
    shall: 'A DataTable SHALL sum each column marked as a total in a footer row, written in that column\'s kind.',
    when: 'the payouts table totals jobs and amounts',
    then: 'the footer reads 5,221 jobs and $1,326.07',
    check: async ({ canvasElement }) => {
      const foot = canvasElement.querySelector('tfoot')!;
      await expect(foot.textContent).toContain('5,221');
      await expect(foot.textContent).toContain('$1,326.07');
    },
  },
  story(s.Payouts),
);

export const Machines: Story = story(s.Machines);
export const Markets: Story = story(s.Markets);
export const Empty: Story = story(s.Empty);
