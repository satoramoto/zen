// PriceBand as the DOM renderer draws it: the same tree as `PriceBand.tsx` and `PriceBand.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { priceBandView, type PriceBandModelProps } from './PriceBand.model';
import '../../../primitives/Text/Text.css';
import './PriceBand.css';

export const PriceBandDom = domPart<PriceBandModelProps>({}, (props) => ({ tree: priceBandView(props) }));
