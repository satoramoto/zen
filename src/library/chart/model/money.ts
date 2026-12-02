// Money as zen writes it, framework-free: an amount in its currency (`$1,240.50`, `$12.4k`), a
// price per unit of time (`$0.42 / hr`) and a signed change (`+4.7%`), with the tone a change takes.
// Amount, Ticker, PriceBand, CandleChart and DataTable's money columns all read these, so a figure
// rounds and signs the same way wherever it appears.

export interface MoneyFormat {
  /** ISO 4217 code. Default `USD`. */
  currency?: string;
  /** Digits after the point. Default 2, or 0 for whole amounts of 1,000 or more, or more for sub-cent prices. */
  decimals?: number;
  /** Thousands as `k`, millions as `M`. */
  compact?: boolean;
  /** A `+` before a gain. */
  sign?: boolean;
}

/** The digits a price needs: two, or under ten cents as few as show it exactly, at most its first two significant digits. */
export function moneyDecimals(value: number): number {
  const abs = Math.abs(value);
  if (abs === 0 || abs >= 0.1) return abs >= 1000 && Number.isInteger(value) ? 0 : 2;
  const most = Math.min(8, 1 - Math.floor(Math.log10(abs)));
  for (let digits = 2; digits < most; digits++) if (Number(abs.toFixed(digits)) === abs) return digits;
  return most;
}

/** An amount in its currency: `$1,240.50`, `−$3.20`, `$12.4k` (compact), `$0.00011`. */
export function formatMoney(value: number, { currency = 'USD', decimals, compact = false, sign = false }: MoneyFormat = {}): string {
  const abs = Math.abs(value);
  const symbol = currencySymbol(currency);
  let body: string;
  if (compact && abs >= 1e3) {
    const [n, suffix] = abs >= 1e9 ? [abs / 1e9, 'B'] : abs >= 1e6 ? [abs / 1e6, 'M'] : [abs / 1e3, 'k'];
    body = `${Number(n.toFixed(decimals ?? (n < 100 ? 1 : 0)))}${suffix}`;
  } else {
    const digits = decimals ?? moneyDecimals(value);
    body = abs.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }
  const lead = value < 0 ? '−' : sign && value > 0 ? '+' : '';
  return `${lead}${symbol}${body}`;
}

/** The sign a currency is written with; an unknown code is written before the amount with a space. */
export function currencySymbol(currency: string): string {
  const known: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', BTC: '₿', ETH: 'Ξ' };
  return known[currency] ?? `${currency} `;
}

/** A price per unit of time or of anything: `$0.42 / hr`. */
export const perUnit = (amount: string, per?: string) => (per ? `${amount} / ${per}` : amount);

/** A change in percent, signed: `+4.7%`, `−2.1%`, `0.0%`. */
export function formatSignedPercent(percent: number, decimals = 1): string {
  const text = Math.abs(percent).toFixed(decimals);
  return `${percent > 0 ? '+' : percent < 0 ? '−' : ''}${text}%`;
}

/** Which way a change went. */
export type Direction = 'up' | 'down' | 'flat';
export const directionOf = (change: number): Direction => (change > 0 ? 'up' : change < 0 ? 'down' : 'flat');

/** The ink a change reads in: gains success, losses danger, nothing muted. */
export const changeTone = (change: number) => (change > 0 ? 'success' : change < 0 ? 'danger' : 'muted') as 'success' | 'danger' | 'muted';

/** The change from the first to the last of a series, in percent. */
export function seriesChange(values: readonly number[]): number {
  if (values.length < 2 || values[0] === 0) return 0;
  return ((values[values.length - 1] - values[0]) / Math.abs(values[0])) * 100;
}
