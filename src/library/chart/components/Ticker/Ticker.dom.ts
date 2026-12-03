// Ticker as the DOM renderer draws it: the same tree as `Ticker.tsx` and `Ticker.svelte`.
import { domPart } from '../../../foundation/view/dom';
import { tickerView, type TickerModelProps } from './Ticker.model';
import '../../../primitives/Text/Text.css';
import '../../../components/Sparkline/Sparkline.css';
import './Ticker.css';

export const TickerDom = domPart<TickerModelProps>({}, (props) => ({ tree: tickerView(props) }));
