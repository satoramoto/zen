import { Tree } from '../../../foundation/view/Tree';
import { progressBarView, type ProgressBarModelProps } from './ProgressBar.model';
import '../../../primitives/Text/Text.css';
import '../../chart.css';
import './ProgressBar.css';

// The props and the tree are framework-free, in the model; this file, `ProgressBar.svelte` and
// `ProgressBar.dom.ts` only hand the model's tree to their `Tree`.
export type { ProgressBarModelProps } from './ProgressBar.model';

export type ProgressBarProps = ProgressBarModelProps;

export function ProgressBar(props: ProgressBarProps) {
  return <Tree tree={progressBarView(props)} />;
}

export default ProgressBar;
