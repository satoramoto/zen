// Storybook -> Figma for the drawn charts: the use_figma (Plugin API) helpers that build a chart's
// packed fixtures (scripts/figma/pack-chart.py) into a variant set on the `Charts` page, one variant
// per fixture: the SVG plot imported and recoloured onto the Zen variables, labels as text bound to
// `color/text/*` and `size/caption`, the legend as auto-layout. Prepend to a use_figma script, then:
//   return await sheet(page, 'PieChart', 'One line on what it draws.', <packed JSON>, D('PieChart', 'pieChart'));
// Figma's SVG import drops fill-opacity: after a build, set the translucent fills again (areas and
// radar shapes 0.16, scatter points 0.72), as chart.css draws them.
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const col = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === 'Zen');
const M0 = col.modes[0].modeId; const HEX = {};
const toHex = (c) => '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
for (const v of Object.values(V)) if (v.resolvedType === 'COLOR' && !(toHex(v.valuesByMode[M0]) in HEX)) HEX[toHex(v.valuesByMode[M0])] = v;
const bound = (name, a = 1) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: a }, 'color', V[name]);
for (const s of ['Regular', 'Medium', 'Semi Bold']) await figma.loadFontAsync({ family: 'Inter', style: s });
const STY = { R: 'Regular', M: 'Medium', S: 'Semi Bold' };
const SIZE = { 11: 'size/caption', 13: 'size/label', 22: 'size/heading' };
function text(parent, [str, x, y, w, size, sty, v], free = true) {
  const t = figma.createText(); t.fontName = { family: 'Inter', style: STY[sty] }; t.characters = str; t.fontSize = size;
  if (SIZE[size]) t.setBoundVariable('fontSize', V[SIZE[size]]);
  t.letterSpacing = { unit: 'PIXELS', value: size * -0.01 }; t.lineHeight = { unit: 'PIXELS', value: Math.round(size * 1.4) };
  t.fills = [bound('color/' + v)]; t.name = str.slice(0, 32); parent.appendChild(t); if (free) { const tall = w && w < str.length * 3; const tw = t.width; if (tall) t.rotation = 90; t.x = x; t.y = tall ? y + tw : y; } return t;
}
function bindSvg(n) { for (const v of n.findAll(x => 'strokes' in x)) for (const key of ['fills', 'strokes']) { const ps = v[key]; if (!Array.isArray(ps)) continue; v[key] = ps.map(p => p.type === 'SOLID' && HEX[toHex(p.color)] ? figma.variables.setBoundVariableForPaint(p, 'color', HEX[toHex(p.color)]) : p); } }
function legend(parent, [dir, x, y, rows]) {
  const l = figma.createAutoLayout(dir === 'V' ? 'VERTICAL' : 'HORIZONTAL', { name: 'legend' }); l.fills = []; l.itemSpacing = dir === 'V' ? 4 : 16;
  l.setBoundVariable('itemSpacing', V[dir === 'V' ? 'space/1' : 'space/4']); parent.appendChild(l); l.x = x; l.y = y;
  for (const [hue, name, , note] of rows) {
    const k = figma.createAutoLayout('HORIZONTAL', { name: 'key', itemSpacing: 4 }); k.fills = []; k.counterAxisAlignItems = 'CENTER'; l.appendChild(k);
    const sw = figma.createFrame(); sw.name = 'swatch'; sw.resize(8, 8); sw.cornerRadius = 2; sw.fills = [bound('color/hue/' + hue)]; k.appendChild(sw);
    text(k, [name, 0, 0, 0, 11, 'R', 'text/3'], false); if (note !== undefined) text(k, [note, 0, 0, 0, 11, 'M', 'text/1'], false);
  }
  return l;
}
function chart(name, r) {
  const f = figma.createComponent(); f.name = name; f.resize(r.w, r.h); f.fills = []; f.clipsContent = false;
  for (const [x, y, w, h, svg] of r.svg) { const n = figma.createNodeFromSvg(svg); n.name = 'plot'; f.appendChild(n); n.x = x; n.y = y; n.resize(w, h); bindSvg(n); }
  for (const t of r.t) text(f, t);
  if (r.lg) legend(f, r.lg);
  return f;
}
async function sheet(page, Name, blurb, data, desc) {
  const old = page.findChild(n => n.type === 'COMPONENT_SET' && n.name === Name);
  if (old) { const h = page.findChild(n => n.name === Name + ' heading'); if (h) h.remove(); old.remove(); }
  const bottom = page.children.reduce((m, n) => Math.max(m, n.y + n.height), 0);
  const y0 = page.children.length ? bottom + 160 : 0;
  const head = figma.createAutoLayout('VERTICAL', { name: Name + ' heading', itemSpacing: 8 }); head.fills = []; page.appendChild(head); head.x = 0; head.y = y0;
  const t1 = text(head, [Name, 0, 0, 0, 32, 'S', 'text/1'], false); t1.lineHeight = { unit: 'AUTO' };
  const t2 = text(head, [blurb, 0, 0, 0, 14, 'R', 'text/2'], false); t2.textAutoResize = 'HEIGHT'; t2.resize(900, t2.height);
  const comps = Object.entries(data).map(([k, r]) => chart('story=' + k, r));
  const set = figma.combineAsVariants(comps, page); set.name = Name; set.description = desc; set.x = 0; set.y = y0 + head.height + 24;
  const kids = set.children; const colW = Math.max(...kids.map(c => c.width)) + 56; let rowY = 40, rowH = 0;
  kids.forEach((c, i) => { if (i % 4 === 0 && i) { rowY += rowH + 56; rowH = 0; } c.x = 40 + (i % 4) * colW; c.y = rowY; rowH = Math.max(rowH, c.height); });
  set.resizeWithoutConstraints(40 + Math.min(kids.length, 4) * colW - 16, rowY + rowH + 40);
  set.fills = [bound('color/surface/1')]; set.cornerRadius = 12; set.setExplicitVariableModeForCollection(col, M0);
  return { set: set.id, head: head.id, variants: kids.map(c => [c.id, c.name]) };
}
const page = figma.root.children.find(p => p.name === 'Charts'); if (!page) throw new Error('no Charts page');
await figma.setCurrentPageAsync(page);
const D = (n, l) => `Zen <${n}>. import { ${n} } from '@satoramoto/zen'. Variant "story" = a fixture in src/library/chart/components/${n}/${n}.fixtures.ts (${l}Stories). Generated from Zen's Storybook render, pack Linear, colours bound to the Zen variables.`;
