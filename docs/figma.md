# Zen in Figma (pilot)

Figma is where a screen is sketched; Zen stays the component library and the code stays the source of
truth for how a part looks. Two paths connect them:

- **Storybook → Figma.** Zen's tokens become Figma variables, and Zen's parts become Figma components
  generated from their Storybook renders, one variant per fixture.
- **Figma → Storybook.** A frame built from those components is read back as a tree of Zen parts and
  written out as a story that draws the same screen with Zen's own React.

Pilot file: [Zen Library (pilot)](https://www.figma.com/design/MV0NEFy2DgoYYfeQ0ygOiF), pages
`Components`, `Sketch`, `Data`, `Layouts`, `Icons` and one `Opal · <group>` page per sidebar group. Pilot story: `Core/Screens/Figma sketch`
(`src/library/screens/FigmaSketch/`).

## Tokens → variables

One collection, `Zen`, made from `toCssVars()` (`scripts/figma/tokens.ts`). Each pack × mode is a
variable mode (pilot: Linear dark, Linear light, Market light, Market dark). Names follow the CSS
variables (`--surface-1` → `color/surface/1`, `--space-3` → `space/3`), each variable's WEB code
syntax is its `var(--…)`, and scopes are set so a fill picker only offers fills. A frame switches
pack by switching the `Zen` mode, charts included.

Facets that are not values (materials' shadows and textures, ambient light, the lit bloom) are not
variables; components carry them as drawn.

## Components from Storybook renders

1. `node scripts/figma/capture-story.mjs <story-id> linear dark caps/<id>.json` renders a story in
   Chromium and records the drawn DOM: boxes, flex layout, text runs, SVG with computed paint.
2. `python3 scripts/figma/reduce-capture.py caps/<id>.json linear dark specs/<id>.json` resolves every
   colour back to the Zen token that drew it and keeps flex containers as auto-layout (gaps and
   padding bound to `space/*`).
3. A `use_figma` script that starts with `scripts/figma/figma-builder.js` builds the specs into a
   variant set: `variantSet('Sparkline', [['story=Up', spec], …], description, x, y, page)`.

Conventions the round trip relies on:

- A component set is named for the Zen export (`Button`, `TimeChart`) and its description starts
  with `Zen <Name>`.
- The variant property `story` names a fixture in `<Name>.fixtures.ts`. Other properties (`variant`,
  `label`) are the component's own prop names.
- Canvas plots (TimeChart's Lightweight Charts) are drawn as vectors from the same fixture data by
  `scripts/figma/time-chart-svg.ts`, so their series colours bind to `color/hue/*` and follow the mode.

A Figma variant is a snapshot at the width it was captured: responsive behaviour (FigureStrip's
columns) is only in code.

## Data

The data parts are on the library file's `Data` page (it was `Charts`), one component set per part
and one variant per fixture, in three sections with a coverage table against Figma's community Data
Visualization starter kit:

- **Figures and money**: FigureStrip, Amount, Ticker, PriceBand, BarList.
- **Tables**: DataTable (sortable heads, totals, density, money, change, spark, status and share cells).
- **Charts**: the drawn charts (`src/library/chart/components/`: CategoryChart, PieChart, RadarChart,
  ScatterChart, ProgressBar, CandleChart) plus Sparkline and TimeChart.

Money formatting is one helper, `chart/model/money.ts` (`formatMoney`, `perUnit`,
`formatSignedPercent`), so every part prints `$0.62 / hr`, `−$3.20` and `+6.9%` the same way.

HTML parts are generated as in "Components from Storybook renders", with one more step:
`python3 scripts/figma/pack-spec.py <spec.json>` packs a reduced spec (text nodes to arrays, numbers
rounded, SVG junk and invisible children dropped) so a set fits in one or two `use_figma` calls;
`figma-builder.js` unpacks it. A story whose play function changes state (DataTable's sort) is
captured after the play runs, so keep the scenario in its own story (`Sorting`) and the fixture
story (`Machines`) plain.

The drawn charts are packed small enough for one `use_figma` call per part:

1. `capture-story.mjs` and `reduce-capture.py` per fixture, as above.
2. `python3 scripts/figma/pack-chart.py <specs-dir> categorychart Columns,Grouped,…` packs each
   fixture's SVG plot, labels and legend.
3. A `use_figma` script that starts with `scripts/figma/figma-chart-sheet.js` calls `sheet(…)` with
   the packed JSON.

Marks drawn only by CSS (a `::before` triangle) are not captured, so a part draws them as an inline
SVG instead (PriceBand's limit flag). Rows that are `display: contents` (BarList's items) are lifted
into their grid by the capture. DataTable's sort arrows show on the `Sorting` variant; the arrows a
head shows only on hover (opacity 0) are dropped.

## Opal screens and layouts

The opal app is recreated screen by screen from its Storybook (`pages-*` stories), so a screen can be
sketched and changed in Figma with the parts it is really made of:

- `Layouts` holds `Opal/Sidebar`, the app shell's navigation as one component. Every screen draws an
  instance of it with its own link marked, so a change to the sidebar reaches every screen.
- `Icons` holds each icon once, as a component keyed `icon/<hash>` of its SVG; screens use instances.
- `Opal · Overview`, `· Deployments`, `· Vast.ai`, `· Salad`, `· GPU.ai`, `· Find` and
  `· Follow and set up` hold the screens of that sidebar group as 1440-wide frames, left to right.

To build or rebuild a screen:

1. `capture-story.mjs` and `reduce-capture.py` the page story, as above (opal's Storybook).
2. `python3 scripts/figma/pack-page.py specs/<page>.json --deflate [--max-h=1200]` packs it: frames
   and text become arrays, names, paints, layouts and icons go into tables, the sidebar is left out,
   long tables keep 6 rows, and the JSON is raw-deflated and base64'd (about a fifth of the size).
3. A `use_figma` script made of `scripts/figma/figma-page-builder.js` and `scripts/figma/figma-inflate.js`,
   then `await place(unpack('<packed>'), '<group>', '<screen>')` per screen and `return out;`. Three
   screens fit in one call. `place` replaces a frame of the same name on that page.

Known gaps: gradients are drawn flat, canvas charts (Lightweight Charts) are left as placeholders on
the screens, and the marked sidebar link is found by its text, so two links with the same label
(the two Autopilots) both match the first.

## Figma → story

Read the frame with `use_figma` into a tree (Zen instances with their properties, auto-layout frames
with their bound `space/*` gap, text with its `size/*` role, and the frame's `Zen` mode), save it as
`<name>.figma.json`, then:

```sh
npx tsx scripts/figma/figma-to-story.ts src/library/screens/FigmaSketch/yieldOverview.figma.json \
  src/library/screens/FigmaSketch/FigmaSketch.stories.tsx "Core/Screens/Figma sketch"
```

Auto-layout becomes `Stack`, a `story` variant spreads that fixture's args, other properties pass
through as props, and the mode becomes the story's `theme` and `mode` globals. Anything in the frame
that is not a Zen instance or auto-layout is left as a comment in the story, so gaps show up.

## Code Connect

Code Connect would make Figma's Dev Mode and `get_design_context` emit Zen JSX directly, but it needs
a Figma Organization or Enterprise plan. On Professional, the component descriptions and the
`story`/prop naming above carry the same mapping, and `figma-to-story.ts` does the translation.
