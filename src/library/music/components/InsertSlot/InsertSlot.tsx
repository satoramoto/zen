import { Tree } from '../../../foundation/view/Tree';
import { insertSlotHandlers, insertSlotView, type InsertSlotModelProps } from './InsertSlot.model';
import '../../../primitives/Text/Text.css';
import './InsertSlot.css';

// The props and the tree are framework-free, in the model; `InsertSlot.svelte` draws the same tree.
export type { InsertSlotModelProps, InsertSlotState, InsertOpenKeys } from './InsertSlot.model';

export type InsertSlotProps = InsertSlotModelProps;

/**
 * InsertSlot: one insert on a channel strip, after Pro Tools' insert slots a–e: the effect's
 * name on a thin plate, with its power and remove keys on the plate itself.
 *
 * **Job.** Show at a glance what is inserted and whether it is running, and let an engineer
 * bypass it, open it or take it out in one press, without a menu in between.
 *
 * **Changed.** *Direct manipulation:* the slot used to open a menu (or a right-click one) for
 * Bypass, Replace and Remove; now the power key sits at the plate's left and the remove key at its
 * right, so each is one press on the thing it acts on (craft-details.md: no hidden actions behind
 * a context menu). The name opens the insert, Shift-press asks to replace it, and ⌘ or ⌥ with a
 * press bypasses it, as in Pro Tools; Delete or Backspace on a focused name takes it out.
 * *Colour meaning:* the power key is lit in the strip's hue (or the accent) while the insert runs
 * and an unlit outline when bypassed, and the bypassed name steps back to muted ink, so "off"
 * reads without reading. A plug-in sits on an accent-tinted plate; a built-in's name wears the
 * strip's hue. One that failed to load wears the warning colour and its reason. *Hierarchy:* the
 * remove key appears only on hover or keyboard focus, over the end of the name, so a row of five
 * slots reads as five names, not fifteen controls. *Affordance:* every key has a focus ring and
 * its own spoken name ("Insert a: Reverb on", "Remove Reverb from insert a").
 *
 * **Kept.** An empty slot is one quiet press that adds an effect; the tooltip says slot, name,
 * maker, bypass and failure. The component holds no state: `bypass` is controlled, and every
 * press only asks (`onBypass`, `onOpen`, `onRemove`).
 *
 * **Tuning knobs.**
 * - `--yh-insert-h`: the plate's height (default `var(--control-h)`); a console strip sets it small.
 * - `--yh-insert-key`: the power and remove keys' width (default the plate's height).
 */
export function InsertSlot(props: InsertSlotProps) {
  return <Tree tree={insertSlotView(props)} handlers={insertSlotHandlers(props)} />;
}
