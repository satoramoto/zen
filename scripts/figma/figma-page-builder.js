// Storybook -> Figma, step 3b: build a page packed by pack-page.py. Prepend to a use_figma script,
// then: await page(D, 'Opal/Money', screensPage, x, y). Paints bind to the Zen variables; icons become
// instances of components on the Icons page (made once, keyed by their SVG); the sidebar is an
// instance of the Layouts page's `Opal/Sidebar` with the current link marked.
const V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
for (const f of [['Inter','Regular'],['Inter','Medium'],['Inter','Semi Bold'],['Inter','Bold'],['IBM Plex Mono','Regular'],['IBM Plex Mono','Medium']]) await figma.loadFontAsync({ family: f[0], style: f[1] });
const SPACE = { 4: 'space/1', 8: 'space/2', 12: 'space/3', 16: 'space/4', 24: 'space/5', 32: 'space/6' };
const SIZE = { 11: 'size/caption', 13: 'size/label', 14: 'size/body', 22: 'size/heading', 32: 'size/numeral', 44: 'size/display' };
const STY = ['Regular', 'Medium', 'Semi Bold', 'Bold'], AI = { c: 'CENTER', e: 'MAX', b: 'BASELINE', s: 'MIN' }, JC = { c: 'CENTER', e: 'MAX', s: 'MIN', x: 'SPACE_BETWEEN' };
const P = (D, i) => { if (!i) return null; const [k, a] = D.P[i - 1].split('@'); return k.startsWith('#') ? { type: 'SOLID', color: hex(k), opacity: +a } : V[k] ? figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: +a }, 'color', V[k]) : null; };
const pages = {}; for (const p of figma.root.children) pages[p.name] = p;
async function iconPage() { if (!pages.Icons) { pages.Icons = figma.createPage(); pages.Icons.name = 'Icons'; } await pages.Icons.loadAsync(); return pages.Icons; }
const ICONS = {};
async function icon(svg) {
  let h = 0; for (let i = 0; i < svg.length; i++) h = (h * 31 + svg.charCodeAt(i)) | 0; const key = 'icon/' + (h >>> 0).toString(36);
  if (!ICONS[key]) { const ip = await iconPage(); ICONS[key] = ip.findOne(n => n.type === 'COMPONENT' && n.name === key); if (ICONS[key]) for (const ch of ICONS[key].children) ch.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    if (!ICONS[key]) { const v = figma.createNodeFromSvg(svg); const c = figma.createComponent(); c.name = key; c.resize(v.width || 16, v.height || 16); c.fills = []; for (const ch of [...v.children]) { c.appendChild(ch); ch.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; } v.remove(); ip.appendChild(c); const n = ip.children.length - 1; c.x = (n % 16) * 40; c.y = Math.floor(n / 16) * 40; ICONS[key] = c; } }
  return ICONS[key].createInstance();
}
async function node(D, s, parent, px, py) {
  const free = !('layoutMode' in parent) || parent.layoutMode === 'NONE';
  if (s[0] === 'i' && s[4] > 40) { const n = figma.createNodeFromSvg(D.S[s[1]]); n.name = 'drawing'; for (const c of n.children) c.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; parent.appendChild(n); n.resize(s[4], Math.max(s[5], 1)); if (free) { n.x = s[2] - px; n.y = s[3] - py; } return n; }
  if (s[0] === 'i') { const n = await icon(D.S[s[1]]); parent.appendChild(n); n.resize(Math.max(s[4], 1), Math.max(s[5], 1)); if (free) { n.x = s[2] - px; n.y = s[3] - py; } return n; }
  if (typeof s[3] === 'string') {
    const t = figma.createText(), size = Math.floor(s[4] / 10); t.fontName = { family: s[8] ? 'IBM Plex Mono' : 'Inter', style: STY[s[4] % 10] }; t.characters = s[3]; t.fontSize = size;
    if (SIZE[size]) t.setBoundVariable('fontSize', V[SIZE[size]]); if (s[6]) t.letterSpacing = { unit: 'PIXELS', value: s[6] }; if (s[7]) t.lineHeight = { unit: 'PIXELS', value: Math.max(s[7], size) };
    const p = P(D, s[5]) || figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }, 'color', V['color/text/1']); t.fills = [p]; t.name = s[3].slice(0, 32); parent.appendChild(t); if (free) { t.x = s[0] - px; t.y = s[1] - py; } return t;
  }
  const [ni, x, y, w, h, fill, stroke, rad, lay, kids, op, clip] = s;
  const f = figma.createFrame(); f.name = D.N[ni] || 'frame'; f.clipsContent = false; const fp = P(D, fill); f.fills = fp ? [fp] : [];
  parent.appendChild(f); if (free) { f.x = x - px; f.y = y - py; }
  let hug = false;
  if (lay) { const [dir, gap, pad, fl] = (typeof lay === 'number' ? D.L[lay - 1] : lay).split(' '); f.layoutMode = dir === 'V' ? 'VERTICAL' : 'HORIZONTAL'; f.itemSpacing = +gap; const pd = pad.split(',').map(Number); [f.paddingTop, f.paddingRight, f.paddingBottom, f.paddingLeft] = pd;
    for (const [k, val] of [['itemSpacing', +gap], ['paddingTop', pd[0]], ['paddingRight', pd[1]], ['paddingBottom', pd[2]], ['paddingLeft', pd[3]]]) if (SPACE[val] && V[SPACE[val]]) f.setBoundVariable(k, V[SPACE[val]]);
    const a = AI[fl[0]]; f.counterAxisAlignItems = a === 'BASELINE' && f.layoutMode === 'VERTICAL' ? 'MIN' : a; f.primaryAxisAlignItems = JC[fl[1]];
    if (fl.slice(2).includes('w') && f.layoutMode === 'HORIZONTAL') f.layoutWrap = 'WRAP'; hug = fl.slice(2).includes('h'); }
  f.resize(Math.max(w, 0.01), Math.max(h, 0.01));
  if (stroke) { const [pi, ws] = stroke.split(':'); const sw = ws.split(',').map(Number); const sp = P(D, +pi); if (sp) { f.strokes = [sp]; f.strokeAlign = 'INSIDE'; if (sw.every(v => v === sw[0])) f.strokeWeight = sw[0]; else [f.strokeTopWeight, f.strokeRightWeight, f.strokeBottomWeight, f.strokeLeftWeight] = sw; } }
  if (rad) { const rs = String(rad).split(',').map(Number); const r4 = rs.length === 1 ? [rs[0], rs[0], rs[0], rs[0]] : rs; [f.topLeftRadius, f.topRightRadius, f.bottomRightRadius, f.bottomLeftRadius] = r4.map(v => Math.min(v, Math.min(w, h) / 2)); }
  if (op !== undefined && op !== 1) f.opacity = op; if (clip) f.clipsContent = true;
  for (const c of kids || []) await node(D, c, f, x, y);
  if (hug) { if (f.layoutMode === 'HORIZONTAL') f.primaryAxisSizingMode = 'AUTO'; else f.counterAxisSizingMode = 'AUTO'; }
  return f;
}
async function sidebar(active) {
  const lp = pages.Layouts; await lp.loadAsync(); const c = lp.findOne(n => n.type === 'COMPONENT' && n.name === 'Opal/Sidebar');
  const i = c.createInstance(); for (const l of i.findAll(n => n.name === 'pl-shell__link')) l.fills = []; const link = active && i.findOne(n => n.name === 'pl-shell__link' && n.findOne(t => t.type === 'TEXT' && t.characters === active));
  if (link) { link.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V['color/surface/3'])]; }
  return i;
}
async function page(D, name, target, x, y, active) {
  await target.loadAsync(); const T = D.T;
  const fr = figma.createFrame(); fr.name = name; target.appendChild(fr); fr.x = x; fr.y = y; fr.resize(1440, Math.max(Math.min(T[4], 1300), 900)); fr.clipsContent = true;
  fr.fills = [P(D, T[5]) || figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V['color/surface/0'])];
  const sb = await sidebar(active); fr.appendChild(sb); sb.x = 0; sb.y = 0;
  await node(D, T, fr, 0, 0);
  return fr;
}
// Places a page on `Opal · <group>`, replacing a frame of the same name, else to the right of the last.
const out = [];
async function place(D, g, n) {
  let pg = pages['Opal · ' + g]; if (!pg) { pg = figma.createPage(); pg.name = 'Opal · ' + g; pages[pg.name] = pg; } await pg.loadAsync();
  const old = pg.findOne(x => x.name === n && x.parent === pg); const xs = pg.children.filter(x => x.type === 'FRAME' && x !== old).map(x => x.x + x.width); const X = old ? old.x : (xs.length ? Math.max(...xs) + 120 : 0); if (old) old.remove();
  const fr = await page(D, n, pg, X, 0, n); out.push([fr.id, n, pg.id]);
}
