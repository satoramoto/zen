// RadarChart as the DOM renderer draws it: the same tree as `RadarChart.tsx` and `RadarChart.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { radarChartView, type RadarChartModelProps } from './RadarChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

export const RadarChartDom = domPart<RadarChartModelProps>({}, (props) => ({ tree: radarChartView(props) }));
