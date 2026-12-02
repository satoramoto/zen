# Proposal

## Why

Satoshi asked for the Zen Library's Charts page in Figma to become a Data page with a data table
and all of the financial widgets. Substrate prices compute by the hour and buyers set a price limit
per hour, so operator and buyer screens need money, prices against a limit, tickers and candles as
first-class parts. The chart-starter-kit change left the kit's data table without a Zen part.

## What Changes

- **Money helpers** (`chart/model/money.ts`): `formatMoney` (currency symbols, true minus sign,
  compact k/M/B, enough decimals for sub-cent prices), `perUnit`, `formatSignedPercent`,
  `directionOf`, `changeTone` and `seriesChange`.
- **Five parts in the chart area**, each with a model, React, Svelte and DOM bindings, fixtures,
  stories and a tree snapshot:
  - **DataTable**: typed columns (text, number, money, percent, change, spark, status, share),
    sortable heads, totals, density, stripes, row heads, a selected row, an empty state.
  - **Amount**: one money figure with its label, unit and change.
  - **Ticker**: a symbol, its price per unit, its change and a sparkline, as a row or a card.
  - **PriceBand**: the current price on its range with the buyer's limit and a verdict.
  - **CandleChart**: open, high, low and close candles with volume and the last price tagged.
- **Figma**: the Zen Library's `Charts` page renamed `Data`, laid out as figures and money, tables
  and charts, with a variant set per new part.
