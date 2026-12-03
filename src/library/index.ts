// The public entry of @satoramoto/zen: what apps import. `vite.lib.config.ts` builds it to
// `lib/index.js` (plus every stylesheet it imports in `lib/zen.css`), `tsconfig.lib.json` its types.
// The other entry is `@satoramoto/zen/storybook` (`storybook.tsx`).

// The token contract.
export {
  toCssVars,
  LAYERS,
  type Mode,
  type Scheme,
  type InstrumentScheme,
  instrumentScheme,
  type Palette,
  type Faces,
  type Scale,
  type Material,
  type Materials,
  type LayerName,
  // Renamed: `Layer` is the layout primitive below.
  type Layer as LayerStyle,
  type Facets,
  RANKS,
  SPACE_STEPS,
  type Rank,
  type Density,
  type PackPrinciples,
} from './contract';
export { AMBIENT_REGIONS, AMBIENT_VARS, AMBIENT_FALLBACKS, type AmbientRegion } from './contract';
/** Contract variables built per element by the scope stylesheet (library.css), not by `toCssVars`. */
export { SCOPE_VARS } from './contract';

// The theme: resolving a choice of facets and scoping its variables.
export { ThemeScope, useThemeScope, resolveTheme, useSystemMode, FROM_THEME, type ModeChoice, type ThemeChoice } from './theme';

// The facet lists.
export { packs, type ThemePack } from './foundation/themes/packs';
export { palettes } from './foundation/themes/palettes';
export { faces } from './foundation/themes/faces';
export { scales } from './foundation/themes/scales';
export { materials } from './foundation/themes/materials';

// Primitives: how a thing looks (Text, Surface, Icon, the rings, the spacing steps). See docs/tiers.md.
export * from './primitives';

// Layout: Stack and Group arrange controls, Regions are blocks, a Screen places them.
export * from './layouts';

// Components: core controls any app builds with, and the music ones an instrument shows.
// Renamed in core: ActionButton's `ButtonFace` is `ActionButtonFace` (Button's face type keeps
// `ButtonFace`), and Param's `format` is `formatParam`.
export * from './components';
export * from './music/root';

// The reference-faithful mix[flow] toolkit, as a namespace; the flat music names above are the
// token-drawn parts.
export * as Music from './music';
/** The Ableton Push 3: its surface, display and device over a Set, with the device model (docs/push.md). */
export * as Push from './push';

// The chart: TimeChart, a time-series chart in the pack's colours (Lightweight Charts, loaded on first mount),
// the drawn SVG charts over categories, slices, axes, points and candles, DataTable, and the money parts.
export * from './chart';

// The graph: the node-graph view (Graph, GraphNode, Port, Device, NodeSheet) and the Circuit model it draws.
export * from './graph';

// The shader graph (docs/shader-graph.md): materials authored as Circuits, compiled to GLSL and
// drawn by one shared WebGL2 context (ShaderCanvas, Surface's `shader`).
export * from './shader';

// The theme editor (docs/theme-editor.md): skins (a pack as portable JSON) and their helpers,
// SkinProvider/SkinScope to wear one, ThemePicker, ThemeEditor and ThemeSettings to change it.
export * from './components/theme-editor';
/** A pack's facets laid out for reading: its palette, type, shape and source rules. */
export { ThemeInspector } from './screens/ThemeInspector/ThemeInspector';

// The research report (docs/research-report.md): a plain-JSON market research report and the document that
// renders it (Report, Brief, Summary, Segments, Findings, LeadTable, Sources).
export * from './report';

// Dialog behaviour for an app's own overlays (a help sheet, a settings dialog) that aren't a Modal.
/** Esc closes a dialog unless an open menu inside it takes the key first; `useModal` is the whole dialog behaviour. */
export { closesOnKey, useModal } from './components/Modal/useModal';
/** Tab stays inside a dialog; `isTopTrap` says whether a trap is the topmost one, the one keys are for. */
export { useFocusTrap, isTopTrap } from './components/Modal/focusTrap';

/** The look a cluster asks of its controls: `CONTROL_TOOLBAR` (quiet) in a toolbar, `CONTROL_FIELD` (fields) in a panel that floats out of one. */
export { ControlContext, CONTROL_FIELD, CONTROL_TOOLBAR, useControlContext, type ControlContextValue } from './primitives/Stack/Stack';

/** The design window a Storybook frame draws a view at, or null in an app (`@satoramoto/zen/storybook` provides it). */
export { useFrameRoom, type StoryFrame, type StoryFrameParam } from './frame';

// Generic mathematical presentation and scientific viewports.
export * from "./math";
