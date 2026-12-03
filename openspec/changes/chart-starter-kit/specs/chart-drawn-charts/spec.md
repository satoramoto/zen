# chart-drawn-charts Spec Delta

## Purpose

The everyday dashboard charts drawn as SVG in the pack they are drawn in: values over categories, shares of a whole, measures on spokes, points on two axes, and progress towards a goal.

## ADDED Requirements

### Requirement: Columns over categories

A CategoryChart SHALL draw one column per category and series, its height proportional to its value on round ticks, in its series hue.

#### Scenario: Columns by category
- **WHEN** a CategoryChart has one series over five categories
- **THEN** five columns are drawn, the tallest for the largest value, each in the first hue

### Requirement: Stacked bars

A stacked CategoryChart SHALL draw each category as one column, its series one on another, and name each series in its legend.

#### Scenario: Stacked into one
- **WHEN** a stacked CategoryChart has three series over eight categories
- **THEN** each category has three segments that touch, and the legend names the three series

### Requirement: Facing bars

A diverging CategoryChart SHALL draw its first series to the left of the centre and its second to the right, with the category names between them.

#### Scenario: Facing from the centre
- **WHEN** a diverging CategoryChart has bids and asks over five pools
- **THEN** every bid ends left of the centre and every ask starts right of it

### Requirement: Shares as slices

A PieChart SHALL draw one slice per share in its hue, sized to its share of the whole, as a pie or a ring with a figure in its centre, and list each share in its legend.

#### Scenario: A ring with its total
- **WHEN** a ring PieChart has five slices and a centre figure
- **THEN** five slices are drawn, the centre figure is written, and the legend lists five names

### Requirement: Measures on spokes

A RadarChart SHALL draw one spoke per measure and one shape per series joining its values, in its hue, over rings at round steps of the scale.

#### Scenario: Two shapes on six spokes
- **WHEN** a RadarChart has two series on six measures
- **THEN** six spokes, two shapes of six corners and a two-name legend are drawn

### Requirement: Points on two axes

A ScatterChart SHALL draw each point at its two values in its series hue, and when a point has a third value, size its area in proportion to it.

#### Scenario: Bubbles sized by a third value
- **WHEN** a ScatterChart has bubbles of sizes 900 and 160
- **THEN** the 900 bubble is the largest, about 2.4 times the radius of the 160 one

### Requirement: Progress towards a goal

A ProgressBar SHALL fill its rail to the value's share of the whole, mark a target on the rail when given one, and name its share as a progress value.

#### Scenario: Towards a target
- **WHEN** a ProgressBar has 3,200 of 6,000 with a target of 5,000
- **THEN** the fill is 53.3% wide, the target sits at 83.3%, and it reads as 53% progress
