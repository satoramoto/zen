// InsertSlot's model: its props, the tree both renderers draw from them (the power key, the name,
// the remove key), and what each press asks for. No framework: `InsertSlot.tsx` (React) and
// `InsertSlot.svelte` (Svelte) both pass `insertSlotView` and `insertSlotHandlers` to their `Tree`.
import type { HueSlot } from '../../../components/hue';
import { focusRing } from '../../../primitives/Ring/Ring';
import { textView } from '../../../primitives/Text/Text.model';
import { h, wire, type Handlers, type Node } from '../../../foundation/view/Tree.model';

/** What the slot holds as drawn: nothing, a running insert, a bypassed one, or one that failed to load. */
export type InsertSlotState = 'empty' | 'on' | 'bypassed' | 'failed';

/** How a press on the name was made: Shift (replace), and ⌘ or ⌥ (bypass, as in Pro Tools). */
export interface InsertOpenKeys {
  shift: boolean;
}

export interface InsertSlotModelProps {
  /** The slot's letter, a to e: it starts every spoken name ("Insert a: Reverb"). */
  slot: string;
  /** The insert's name; none for an empty slot. */
  name?: string;
  /** Who made it ("Apple"), spoken and in the tooltip after the name. */
  vendor?: string;
  /** Bypassed: the power key is off and the name steps back. Controlled. */
  bypass?: boolean;
  /** Why it couldn't load: drawn in the warning colour, spoken and in the tooltip. */
  failed?: string;
  /** `plugin` a third-party plug-in (a tinted plate, its name in ink), `builtin` one of the app's own (its name in `hue`). Default `plugin`. */
  kind?: 'plugin' | 'builtin';
  /** The strip's colour slot, worn by a built-in's name and by every lit power key. Default: the accent. */
  hue?: HueSlot;
  /** What pressing the name does, for its spoken name ("Opens its editor"). Default "Opens it" (filled) or "Adds an effect" (empty). */
  action?: string;
  /** Pressed the name (or the empty slot): open the insert, or the picker. Shift asks to replace. */
  onOpen?: (keys: InsertOpenKeys) => void;
  /** Asked for the bypass state (`!bypass`): the power key, or ⌘/⌥ with the name. */
  onBypass?: (bypass: boolean) => void;
  /** Asked to take the insert out: the remove key, or Delete / Backspace on the name. */
  onRemove?: () => void;
}

/** The state drawn from the props. */
export function insertSlotState({ name, bypass = false, failed }: Pick<InsertSlotModelProps, 'name' | 'bypass' | 'failed'>): InsertSlotState {
  if (!name) return 'empty';
  if (failed) return 'failed';
  return bypass ? 'bypassed' : 'on';
}

/** The tooltip: "A: Reverb · Apple (bypassed) — couldn't load", or "Insert A: add an effect". */
export function insertSlotTitle({ slot, name, vendor, bypass, failed }: InsertSlotModelProps): string {
  const s = slot.toUpperCase();
  if (!name) return `Insert ${s}: add an effect`;
  return `${s}: ${name}${vendor ? ` · ${vendor}` : ''}${bypass ? ' (bypassed)' : ''}${failed ? ` — ${failed}` : ''}`;
}

const svg = (cls: string, d: string): Node =>
  h('svg', { class: cls, viewBox: '0 0 12 12', 'aria-hidden': 'true', focusable: 'false' }, h('path', { d }));

/** IEC power: a ring broken at the top, a stroke through the gap. */
const POWER = 'M4 3.2A3.8 3.8 0 1 0 8 3.2M6 1.5V6';
/** A cross. */
const CROSS = 'M3 3l6 6M9 3l-6 6';

/**
 * The tree InsertSlot draws: a group holding, when filled, the power key (`bypass`), the name
 * (`open`, `keys`) and the remove key (`remove`); when empty, only the name, which adds one.
 */
export function insertSlotView(props: InsertSlotModelProps): Node {
  const { slot, name, vendor, bypass = false, failed, kind = 'plugin', hue, action } = props;
  const state = insertSlotState(props);
  const title = insertSlotTitle(props);
  const who = name ? `${name}${vendor ? ` by ${vendor}` : ''}` : 'empty';
  const label = textView({ role: 'caption', truncate: true, className: `yh-insert__name ${focusRing}` });
  const nameKey = wire(
    h(
      'button',
      {
        class: label.className,
        ...label.attrs,
        type: 'button',
        'data-part': 'name',
        'aria-label': name
          ? `Insert ${slot}: ${who}${bypass ? ', bypassed' : ''}${failed ? `, ${failed}` : ''}. ${action ?? 'Opens it'}`
          : `Insert ${slot}: empty. ${action ?? 'Adds an effect'}`,
      },
      name ?? '·',
    ),
    { on: { click: 'open', keydown: 'keys' } },
  );
  return h(
    'span',
    {
      class: 'yh-insert',
      role: 'group',
      'aria-label': `Insert ${slot}`,
      title,
      'data-state': state,
      'data-kind': name ? kind : undefined,
      'data-hue': hue === undefined ? undefined : String(hue),
    },
    name
      ? wire(
          h(
            'button',
            {
              class: `yh-insert__power ${focusRing}`,
              type: 'button',
              'data-part': 'power',
              'aria-pressed': String(!bypass),
              'aria-label': `Insert ${slot}: ${name} on`,
            },
            svg('yh-insert__glyph', POWER),
          ),
          { on: { click: 'bypass' } },
        )
      : null,
    nameKey,
    name
      ? wire(
          h(
            'button',
            { class: `yh-insert__remove ${focusRing}`, type: 'button', 'data-part': 'remove', 'aria-label': `Remove ${name} from insert ${slot}` },
            svg('yh-insert__glyph', CROSS),
          ),
          { on: { click: 'remove' } },
        )
      : null,
  );
}

/** The callbacks `insertSlotView`'s tree names. */
export function insertSlotHandlers(props: InsertSlotModelProps): Handlers {
  const filled = !!props.name;
  const flip = () => props.onBypass?.(!(props.bypass ?? false));
  return {
    bypass: flip,
    remove: () => props.onRemove?.(),
    open: (event: MouseEvent) => {
      if (filled && (event.metaKey || event.altKey)) return flip();
      props.onOpen?.({ shift: event.shiftKey });
    },
    keys: (event: KeyboardEvent) => {
      if (!filled || (event.key !== 'Delete' && event.key !== 'Backspace')) return;
      event.preventDefault();
      props.onRemove?.();
    },
  };
}
