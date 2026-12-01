// A static SVG of a TimeChart fixture's plot in a pack's colours, for Figma: the plot is canvas in
// code, so Figma gets vectors drawn from the same fixture data, whose colours bind to Zen variables.
//   npx tsx scripts/figma/time-chart-svg.ts <Fixture> <width> <height> <out.svg> [tokens.json]
import { timeChartStories } from '../../src/library/chart/components/TimeChart/TimeChart.fixtures';
import fs from 'fs';
const vars = JSON.parse(fs.readFileSync(process.argv[6] ?? 'tokens.json', 'utf8')).linear.dark;
const [name, W, H, out] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]];
const a: any = (timeChartStories as any)[name].args;
const AXIS = 56, XAX = 24, pw = W - AXIS, ph = H - XAX;
let series = a.series.map((s: any, i: number) => {
  const first = s.points[0][1];
  return { ...s, hue: vars[`--hue-${i + 1}`], pts: s.points.map(([t, v]: any) => [t, a.rebase ? (v / first - 1) * 100 : v]) };
});
const all = series.flatMap((s: any) => s.pts);
const t0 = Math.min(...all.map((p: any) => p[0])), t1 = Math.max(...all.map((p: any) => p[0]));
let v0 = Math.min(...all.map((p: any) => p[1])), v1 = Math.max(...all.map((p: any) => p[1]));
if (series.some((s: any) => s.kind === 'histogram')) v0 = Math.min(0, v0);
const pad = (v1 - v0) * 0.1; v0 -= pad; v1 += pad;
const X = (t: number) => ((t - t0) / (t1 - t0)) * (pw - 8) + 4, Y = (v: number) => ph - ((v - v0) / (v1 - v0)) * ph;
const step = Math.pow(10, Math.floor(Math.log10((v1 - v0) / 3))); const ticks: number[] = [];
for (let v = Math.ceil(v0 / step) * step; v <= v1; v += step) ticks.push(v);
const grid = vars['--border'], ink = vars['--text-3'];
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
for (const v of ticks) svg += `<line x1="0" x2="${pw}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${grid}" stroke-width="1"/><text x="${pw + 8}" y="${(Y(v) + 4).toFixed(1)}" font-family="Inter" font-size="11" fill="${ink}">${a.rebase ? (v > 0 ? '+' : '') + v.toFixed(0) + '%' : +v.toPrecision(3)}</text>`;
svg += `<line x1="0" x2="${pw}" y1="${ph}" y2="${ph}" stroke="${vars['--border-strong']}" stroke-width="1"/>`;
const days = 3 * 86400000; for (let t = t0; t <= t1; t += days) { const d = new Date(t); svg += `<text x="${X(t).toFixed(1)}" y="${H - 6}" font-family="Inter" font-size="11" fill="${ink}">${d.getUTCDate() === 1 ? d.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) : d.getUTCDate()}</text>`; }
for (const s of series) {
  if (s.kind === 'histogram') { const bw = Math.max(2, (pw / s.pts.length) * 0.7); for (const [t, v] of s.pts) svg += `<rect x="${(X(t) - bw / 2).toFixed(1)}" y="${Y(Math.max(v, 0)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.abs(Y(v) - Y(0)).toFixed(1)}" fill="${s.hue}"/>`; continue; }
  const d = s.pts.map(([t, v]: any, i: number) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  if (s.kind === 'area') svg += `<path d="${d} L${X(s.pts.at(-1)[0]).toFixed(1)} ${ph} L${X(s.pts[0][0]).toFixed(1)} ${ph} Z" fill="${s.hue}" fill-opacity="0.15"/>`;
  svg += `<path d="${d}" fill="none" stroke="${s.hue}" stroke-width="2" stroke-linejoin="round"/>`;
}
for (const m of a.markers ?? []) { const s = series[m.series ?? 0]; const p = s.pts.reduce((b: any, q: any) => Math.abs(q[0] - m.time) < Math.abs(b[0] - m.time) ? q : b); svg += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="4" fill="${vars['--success']}"/><text x="${(X(p[0]) - 20).toFixed(1)}" y="${(Y(p[1]) - 10).toFixed(1)}" font-family="Inter" font-size="11" fill="${vars['--success']}">${m.label}</text>`; }
svg += '</svg>'; fs.writeFileSync(out, svg); console.log(name, svg.length);
