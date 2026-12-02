// Amount as the DOM renderer draws it: the same tree as `Amount.tsx` and `Amount.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { amountView, type AmountModelProps } from './Amount.model';
import '../../../primitives/Text/Text.css';
import './Amount.css';

export const AmountDom = domPart<AmountModelProps>({}, (props) => ({ tree: amountView(props) }));
