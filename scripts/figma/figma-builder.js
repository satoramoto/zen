// Storybook -> Figma, step 3: the use_figma (Plugin API) helpers that build a reduced spec into frames,
// text and vectors bound to the Zen variable collection, and turn fixtures into a variant set.
// Prepend to a use_figma script, then: variantSet('Sparkline', [['story=Up', spec], ...], description, x, y, page).
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const col = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === 'Zen');
const M0 = col.modes[0].modeId; const HEX = {};
const toHex = (c) => '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
for (const v of Object.values(V)) if (v.resolvedType === 'COLOR' && !(toHex(v.valuesByMode[M0]) in HEX)) HEX[toHex(v.valuesByMode[M0])] = v;
const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
function paint(c) { if (!c) return null; if (c.v && V[c.v]) return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: c.a }, 'color', V[c.v]); return { type: 'SOLID', color: hex(c.hex || '#ff00ff'), opacity: c.a }; }
for (const f of [['Inter','Regular'],['Inter','Medium'],['Inter','Semi Bold'],['Inter','Bold'],['IBM Plex Mono','Regular'],['IBM Plex Mono','Medium']]) await figma.loadFontAsync({ family: f[0], style: f[1] });
const SPACE = { 4: 'space/1', 8: 'space/2', 12: 'space/3', 16: 'space/4', 24: 'space/5', 32: 'space/6' };
const SIZE = { 11: 'size/caption', 13: 'size/label', 14: 'size/body', 22: 'size/heading', 32: 'size/numeral', 44: 'size/display' };
const AI = { center: 'CENTER', 'flex-end': 'MAX', end: 'MAX', baseline: 'BASELINE' };
const JC = { center: 'CENTER', 'space-between': 'SPACE_BETWEEN', 'flex-end': 'MAX', end: 'MAX' };
function bindSvg(n) { for (const v of n.findAll(x => 'strokes' in x)) { for (const key of ['fills', 'strokes']) { const ps = v[key]; if (!Array.isArray(ps)) continue; v[key] = ps.map(p => p.type === 'SOLID' && HEX[toHex(p.color)] ? figma.variables.setBoundVariableForPaint(p, 'color', HEX[toHex(p.color)]) : p); } } }
// A text node packed by pack-spec.py, read back into a spec.
const U = (s) => !Array.isArray(s) ? s : { k: 't', x: s[0], y: s[1], w: s[2], text: s[3], size: s[4], style: { R: 'Regular', M: 'Medium', S: 'Semi Bold', B: 'Bold' }[s[5]], color: String(s[6]).startsWith('#') ? { hex: s[6], a: s[7] } : { v: s[6], a: s[7] }, tracking: s[8], lh: s[9], font: ['Inter', 'IBM Plex Mono'][s[10]] };
function build(s, parent, px, py) {
  s = U(s);
  const free = !('layoutMode' in parent) || parent.layoutMode === 'NONE';
  if (s.k === 't') {
    const t = figma.createText(); t.fontName = { family: s.font, style: s.style }; t.characters = s.text; t.fontSize = s.size;
    if (SIZE[s.size]) t.setBoundVariable('fontSize', V[SIZE[s.size]]);
    t.letterSpacing = { unit: 'PIXELS', value: s.tracking }; if (s.lh) t.lineHeight = { unit: 'PIXELS', value: Math.max(s.lh, s.size) };
    const p = paint(s.color); if (p) t.fills = [p]; t.name = s.text.slice(0, 32);
    parent.appendChild(t); if (free) { t.x = s.x - px; t.y = s.y - py; } return t;
  }
  if (s.k === 's') { const n = figma.createNodeFromSvg(s.svg); n.name = s.n; parent.appendChild(n); if (free) { n.x = s.x - px; n.y = s.y - py; } n.resize(Math.max(s.w, 1), Math.max(s.h, 1)); bindSvg(n); return n; }
  const f = figma.createFrame(); f.name = s.n; f.clipsContent = false; f.fills = s.fill ? [paint(s.fill)] : [];
  parent.appendChild(f); if (free) { f.x = s.x - px; f.y = s.y - py; }
  if (s.k === 'i') { f.name = s.n + ' (rendered from Storybook)'; f.fills = [{ type: 'SOLID', color: { r: .5, g: .5, b: .5 }, opacity: .1 }]; }
  if (s.al) {
    f.layoutMode = s.al.dir === 'V' ? 'VERTICAL' : 'HORIZONTAL'; f.itemSpacing = s.al.gap || 0;
    [f.paddingTop, f.paddingRight, f.paddingBottom, f.paddingLeft] = s.al.pad;
    for (const [k, val] of [['itemSpacing', s.al.gap], ['paddingTop', s.al.pad[0]], ['paddingRight', s.al.pad[1]], ['paddingBottom', s.al.pad[2]], ['paddingLeft', s.al.pad[3]]]) if (SPACE[val]) f.setBoundVariable(k, V[SPACE[val]]);
    f.counterAxisAlignItems = AI[s.al.ai] === 'BASELINE' && f.layoutMode === 'VERTICAL' ? 'MIN' : (AI[s.al.ai] || 'MIN'); f.primaryAxisAlignItems = JC[s.al.jc] || 'MIN';
    if (s.al.wrap && f.layoutMode === 'HORIZONTAL') f.layoutWrap = 'WRAP';
  }
  f.resize(Math.max(s.w, 0.01), Math.max(s.h, 0.01));
  if (s.stroke && s.stroke.c) { f.strokes = [paint(s.stroke.c)]; f.strokeAlign = 'INSIDE'; const w = s.stroke.w; if (w.every(x => x === w[0])) { f.strokeWeight = w[0]; if (w[0] === 1) f.setBoundVariable('strokeWeight', V['border-width']); } else [f.strokeTopWeight, f.strokeRightWeight, f.strokeBottomWeight, f.strokeLeftWeight] = w; }
  if (s.r) { [f.topLeftRadius, f.topRightRadius, f.bottomRightRadius, f.bottomLeftRadius] = s.r.map(x => Math.min(x, Math.min(s.w, s.h) / 2)); if (s.r.every(x => x === 6)) for (const k of ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius']) f.setBoundVariable(k, V['radius/control']); }
  if (s.o !== undefined) f.opacity = s.o;
  if (s.clip) f.clipsContent = true;
  if (s.fx) f.effects = s.fx.map(e => ({ type: 'DROP_SHADOW', color: { ...hex(e.hex), a: e.a }, offset: { x: e.x, y: e.y }, radius: e.blur, spread: e.spread, visible: true, blendMode: 'NORMAL' }));
  for (const c of s.c || []) build(c, f, s.x, s.y);
  if (s.al && s.al.hug) { if (f.layoutMode === 'HORIZONTAL') f.primaryAxisSizingMode = 'AUTO'; else f.counterAxisSizingMode = 'AUTO'; }
  return f;
}
function variantSet(name, items, desc, x, y, page) {
  const comps = items.map(([vname, spec]) => { const fr = build(spec, page, 0, 0); const c = figma.createComponentFromNode(fr); c.name = vname; return c; });
  const set = figma.combineAsVariants(comps, page); set.name = name; set.description = desc;
  let cx = 24; for (const c of set.children) { c.x = cx; c.y = 24; cx += c.width + 32; }
  set.resizeWithoutConstraints(cx - 8, Math.max(...set.children.map(c => c.height)) + 48);
  set.fills = [paint({ v: 'color/surface/0', a: 1 })]; set.x = x; set.y = y; return set;
}
