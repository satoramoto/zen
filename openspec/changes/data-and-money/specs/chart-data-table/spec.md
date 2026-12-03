# chart-data-table Spec Delta

## Purpose

A table of typed rows for dashboards: machines, payouts and markets, with figures that line up and
heads that sort.

## ADDED Requirements

### Requirement: Sortable typed columns

A DataTable SHALL sort its rows when a sortable head is pressed: figures descending first, text
ascending first, a second press reversing the order, empty cells always last.

#### Scenario: Sorting by a head
- **WHEN** the Machine head is pressed twice
- **THEN** the rows are in descending order of machine name and the head reports `aria-sort="descending"`

### Requirement: Totals

A DataTable with a total label SHALL add a footer row that sums each number and money column.

#### Scenario: A total row
- **WHEN** the payouts table has a total label
- **THEN** the footer shows 5,221 hours and $1,326.07

### Requirement: Empty state

A DataTable with no rows SHALL keep its heads and show its empty message in one cell across them.

#### Scenario: Empty
- **WHEN** a DataTable has no rows
- **THEN** its empty message is shown under the heads
