// ProgressBar as the DOM renderer draws it: the same tree as `ProgressBar.tsx` and `ProgressBar.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { progressBarView, type ProgressBarModelProps } from './ProgressBar.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';
import './ProgressBar.css';

export const ProgressBarDom = domPart<ProgressBarModelProps>({}, (props) => ({ tree: progressBarView(props) }));
