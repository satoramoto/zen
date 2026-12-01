// CategoryChart as the DOM renderer draws it: the same tree as `CategoryChart.tsx` and `CategoryChart.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { categoryChartView, type CategoryChartModelProps } from './CategoryChart.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';

export const CategoryChartDom = domPart<CategoryChartModelProps>({}, (props) => ({ tree: categoryChartView(props) }));
