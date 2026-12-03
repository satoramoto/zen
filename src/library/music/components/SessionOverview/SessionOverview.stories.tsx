import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { withLibraryTheme } from '../../../storybook';
import { fixtureStories, withRenderer } from '../../../foundation/stories/story';
import { SessionOverview, type SessionOverviewProps } from './SessionOverview';
import SessionOverviewSvelte from './SessionOverview.svelte';
import { sessionOverviewArgTypes, sessionOverviewStories as s } from './SessionOverview.fixtures';

const meta = {
  title: 'Music/Components/SessionOverview',
  component: SessionOverview,
  decorators: [withRenderer, withLibraryTheme],
  parameters: { layout: 'padded' },
  args: { duration: 0, position: 0, onScrub: fn(), onHover: fn(), onSeek: fn() },
  argTypes: sessionOverviewArgTypes,
} satisfies Meta<typeof SessionOverview>;

export default meta;
type Story = StoryObj<typeof meta>;
const story = fixtureStories<Story>(SessionOverview, SessionOverviewSvelte);

// Every story is built from SessionOverview.fixtures.ts (`story(s.Name)`), which the tree snapshot
// shares; the toolbar's Renderer draws it with React's or Svelte's `Tree`.

/** A two-hour show: five songs found in it, two markers, the playhead in the second song. */
export const Songs: Story = {
  ...story(s.Songs),
  play: async ({ canvasElement, args }) => {
    const slider = within(canvasElement).getByRole('slider', { name: 'Position in the session' });
    await expect(slider).toHaveAttribute('aria-valuetext', '40:12, region 2');
    slider.focus();
    await userEvent.keyboard('{PageDown}');
    await expect(args.onSeek).toHaveBeenLastCalledWith(s.Songs.args!.regions![2].start);
  },
};

/** The pointer over the fourth song (named): a hairline, the time and the song's name. */
export const Hovering: Story = story(s.Hovering);

/** Dragging: the playhead drawn where it's held, the time beside it. */
export const Scrubbing: Story = story(s.Scrubbing);

/** No levels yet: a centre line while the session is read. */
export const Reading: Story = story(s.Reading);

/** No session: nothing to go to. */
export const Disabled: Story = story(s.Disabled);

/** As a host wires it: hover and scrub held in state, the seek made on release. */
export const Live: Story = {
  args: s.Songs.args!,
  render: function Render(args: SessionOverviewProps) {
    const [position, setPosition] = useState(args.position);
    const [scrub, setScrub] = useState<number | null>(null);
    const [hover, setHover] = useState<number | null>(null);
    return (
      <SessionOverview {...args} position={position} scrub={scrub} hover={hover} onHover={setHover} onSeek={setPosition}
        onScrub={(t, phase) => { if (phase === 'end') { setPosition(t); setScrub(null); } else setScrub(t); }} />
    );
  },
};
