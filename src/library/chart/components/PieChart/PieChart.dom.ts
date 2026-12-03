// PieChart as the DOM renderer draws it: the same tree as `PieChart.tsx` and `PieChart.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { pieChartView, type PieChartModelProps } from './PieChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

export const PieChartDom = domPart<PieChartModelProps>({}, (props) => ({ tree: pieChartView(props) }));
