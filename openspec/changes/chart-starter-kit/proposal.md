# Proposal

## Why

Satoshi wants the Zen Library in Figma to be where any screen starts, and wants Zen's charts to
cover at least what Figma's community "Data Visualization Charts" starter kit covers. An audit of
that kit against Zen found TimeChart (time axis only), Sparkline, BarList, Track and FigureStrip,
and no part for columns, stacked or facing bars, lines on categories, bar and line combos, pies and
rings, radar or scatter charts, or a progress bar with a target.

## What Changes

- **Five drawn parts in the chart area**, each with a model, React, Svelte and DOM bindings,
  fixtures, stories and a tree snapshot, drawn as SVG from the contract with their text over the
  drawing as Text:
  - **CategoryChart**: columns side by side or stacked, bars sideways, two series facing from a
    centre line, lines and areas (straight or smooth, dots), bars with a line on a second axis,
    value labels, the legend top, bottom, right or none, the axis left, right or none, split lines,
    slanted names, bar size and rounding.
  - **PieChart**: pie or ring, slices apart, a centre figure, shares on slices and in the legend.
  - **RadarChart**: spokes with polygon or circle rings, one to five series, dots.
  - **ScatterChart**: points in series, bubbles sized by a third value, named axes.
  - **ProgressBar**: a thick bar to a share, a target mark, the share beside or on the fill, the
    current and target figures.
- **Shared plot helpers** (`chart/model/plot.ts`): round ticks, scales, number formatting, smooth
  lines, slices, hue slots and the legend.

Not in this change: a generic data table (the kit's table columns), and icons or units on
FigureStrip's figures.
