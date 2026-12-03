// CandleChart as the DOM renderer draws it: the same tree as `CandleChart.tsx` and `CandleChart.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { candleChartView, type CandleChartModelProps } from './CandleChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

export const CandleChartDom = domPart<CandleChartModelProps>({}, (props) => ({ tree: candleChartView(props) }));
