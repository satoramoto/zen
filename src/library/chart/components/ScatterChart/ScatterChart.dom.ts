// ScatterChart as the DOM renderer draws it: the same tree as `ScatterChart.tsx` and `ScatterChart.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { scatterChartView, type ScatterChartModelProps } from './ScatterChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

export const ScatterChartDom = domPart<ScatterChartModelProps>({}, (props) => ({ tree: scatterChartView(props) }));
