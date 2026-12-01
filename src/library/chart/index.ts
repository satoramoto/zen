// The chart area's entry: TimeChart (a time-series chart on Lightweight Charts, in the pack's
// colours) and the series model it reads, and the drawn SVG charts (CategoryChart, PieChart, RadarChart, ScatterChart, ProgressBar) with the plot
// helpers they share. The package root and `svelte.ts` re-export it.
export { TimeChart, type TimeChartProps, type TimeChartModelProps, type TimeChartState } from './components/TimeChart/TimeChart';
export { timeChartView, timeChartHandlers } from './components/TimeChart/TimeChart.model';
export {
  DEFAULT_SPANS,
  formatValue,
  formatChange,
  formatTime,
  rebase,
  valueAt as seriesValueAt,
  lastChange,
  type ChartSeries,
  type ChartLine,
  type ChartMarker,
  type ChartSpan,
  type ChartTone,
  type Point,
  type SeriesKind,
  type ValueFormat,
} from './model/series';
export { CategoryChart, type CategoryChartProps, type CategoryChartModelProps, type CategorySeries } from './components/CategoryChart/CategoryChart';
export { categoryChartView } from './components/CategoryChart/CategoryChart.model';
export { PieChart, type PieChartProps, type PieChartModelProps, type PieSlice } from './components/PieChart/PieChart';
export { pieChartView } from './components/PieChart/PieChart.model';
export { RadarChart, type RadarChartProps, type RadarChartModelProps, type RadarSeries } from './components/RadarChart/RadarChart';
export { radarChartView } from './components/RadarChart/RadarChart.model';
export { ScatterChart, type ScatterChartProps, type ScatterChartModelProps, type ScatterSeries, type ScatterPoint } from './components/ScatterChart/ScatterChart';
export { scatterChartView } from './components/ScatterChart/ScatterChart.model';
export { ProgressBar, type ProgressBarProps, type ProgressBarModelProps } from './components/ProgressBar/ProgressBar';
export { progressBarView } from './components/ProgressBar/ProgressBar.model';
export { niceTicks, formatNumber, type LegendPlace, type LegendItem } from './model/plot';
