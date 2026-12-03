# chart-money Spec Delta

## Purpose

Money, prices and markets drawn the same way everywhere: amounts with their change, prices per
unit, a price against the buyer's limit, and candles.

## ADDED Requirements

### Requirement: Money formatting

Money SHALL be printed with its currency symbol, a true minus sign, grouped thousands, compact
k/M/B when asked, and as many decimals as a sub-cent price needs.

#### Scenario: Formatting
- **WHEN** 1240.5, −3.2, 0.042 and 48200 (compact) dollars are formatted
- **THEN** they read $1,240.50, −$3.20, $0.042 and $48.2k

### Requirement: Money figures

An Amount SHALL show its label, the formatted value and its change, the change in the success tone
when up and the danger tone when down.

#### Scenario: Money with its change
- **WHEN** an Amount has 1240.5 dollars and a change of 12.4
- **THEN** it shows $1,240.50 and +12.4% in the success tone

### Requirement: Tickers

A Ticker SHALL show its symbol, its price per unit and its change, the change defaulting to the
change across its values, which are drawn as a sparkline.

#### Scenario: A price and its move
- **WHEN** a Ticker card prices RTX4090 at 0.62 per hour over rising values
- **THEN** it shows $0.62 / hr and +6.9%

### Requirement: Price against a limit

A PriceBand SHALL draw the range, the current price and the buyer's limit on one scale and say
whether the price is within or over the limit.

#### Scenario: Over your limit
- **WHEN** the price is above the limit
- **THEN** the price mark is right of the limit mark and the verdict reads "Over your limit"

### Requirement: Candles

A CandleChart SHALL draw one candle per period from open to close with a wick from low to high,
rising candles in the success hue and falling in the danger hue, volume bars under them when given,
and the last close tagged on the price axis.

#### Scenario: Candles with volume
- **WHEN** a CandleChart has 14 candles with volume
- **THEN** 14 candles and 14 volume bars are drawn
