// Storybook -> Figma, step 1: render a Zen story in Chromium and serialise its drawn DOM (boxes, flex
// layout, text runs, SVG with computed paint, chart plots as images) to JSON.
//   node scripts/figma/capture-story.mjs <story-id> [pack] [mode] <out.json>   (Storybook on :6022)
import { chromium } from 'playwright';
import fs from 'fs';
const [,, id, theme='linear', mode='dark', out] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
await p.goto(`http://localhost:6022/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}`);
await p.waitForSelector('#storybook-root > *', { timeout: 30000 }); await p.waitForTimeout(1500);
const tree = await p.evaluate(() => {
  const root = document.querySelector('#storybook-root');
  let start = root; while (start.getBoundingClientRect().width === 0 || getComputedStyle(start).display === 'contents' || start === root) { if (start !== root && start.children.length !== 1) break; start = start.firstElementChild; }
  const R = start.getBoundingClientRect();
  const px = (v) => parseFloat(v) || 0;
  function walk(el, depth) {
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || (cs.position === 'absolute' && cs.clip && cs.clip.startsWith('rect(0')) || (cs.clipPath && cs.clipPath.includes('inset(50%'))) return null;
    if (r.width <= 1 && r.height <= 1 && el.tagName !== 'svg' && el.children.length === 0) return null;
    if (r.width === 0 && r.height === 0 && el.tagName !== 'svg') { const kids = [...el.children].map((c) => walk(c, depth + 1)).filter(Boolean); return kids.length === 1 ? kids[0] : kids.length ? { flatten: kids } : null; }
    const n = { tag: el.tagName.toLowerCase(), name: el.getAttribute('data-part') || (el.className && el.className.baseVal === undefined ? String(el.className).split(' ')[0] : el.tagName.toLowerCase()),
      x: r.x - R.x, y: r.y - R.y, w: r.width, h: r.height, bg: cs.backgroundColor, opacity: cs.opacity,
      radius: [px(cs.borderTopLeftRadius), px(cs.borderTopRightRadius), px(cs.borderBottomRightRadius), px(cs.borderBottomLeftRadius)],
      border: { t: px(cs.borderTopWidth), r: px(cs.borderRightWidth), b: px(cs.borderBottomWidth), l: px(cs.borderLeftWidth), c: cs.borderTopColor, cr: cs.borderRightColor, cb: cs.borderBottomColor, cl: cs.borderLeftColor },
      shadow: cs.boxShadow !== 'none' ? cs.boxShadow : null, display: cs.display, dir: cs.flexDirection, gap: [px(cs.rowGap), px(cs.columnGap)], wrap: cs.flexWrap, ai: cs.alignItems, jc: cs.justifyContent,
      pad: [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)], pos: cs.position, wcss: el.style.width || '', overflow: cs.overflow, attrs: {} , children: [] };
    for (const a of el.attributes) if (a.name.startsWith('data-') || a.name.startsWith('aria-')) n.attrs[a.name] = a.value;
    if (el.tagName === 'svg' || el instanceof SVGSVGElement) {
      const c = el.cloneNode(true); const src = el.querySelectorAll('*'); const dst = c.querySelectorAll('*');
      src.forEach((s, i) => { const k = getComputedStyle(s); for (const prop of ['fill','stroke','stroke-width','opacity','fill-opacity','stroke-opacity','stroke-dasharray']) dst[i].setAttribute(prop, k.getPropertyValue(prop)); dst[i].removeAttribute('class'); dst[i].removeAttribute('vector-effect'); });
      c.setAttribute('width', r.width); c.setAttribute('height', r.height); c.setAttribute('xmlns','http://www.w3.org/2000/svg');
      n.svg = c.outerHTML; return n;
    }
    if (el.getAttribute('data-part') === 'plot' && el.querySelector('canvas')) { n.plot = true; return n; }
    if (el.tagName === 'CANVAS') { try { n.png = el.toDataURL('image/png'); } catch { } return n; }
    for (const ch of el.childNodes) {
      if (ch.nodeType === 3 && ch.textContent.trim()) {
        const rg = document.createRange(); rg.selectNodeContents(ch); const tr = rg.getBoundingClientRect();
        n.children.push({ tag: '#text', text: ch.textContent.replace(/\s+/g, ' ').trim(), x: tr.x - R.x, y: tr.y - R.y, w: tr.width, h: tr.height,
          font: cs.fontFamily, size: px(cs.fontSize), weight: cs.fontWeight, color: cs.color, tracking: cs.letterSpacing, lh: cs.lineHeight, transform: cs.textTransform, align: cs.textAlign });
      } else if (ch.nodeType === 1) { const c = walk(ch, depth + 1); if (c) n.children.push(...(c.flatten || [c])); }
    }
    for (const pseudo of ['::before', '::after']) {
      const k = getComputedStyle(el, pseudo); if (k.content && k.content !== 'none' && k.content !== 'normal' && (k.backgroundColor !== 'rgba(0, 0, 0, 0)' || k.borderTopWidth !== '0px'))
        n.children.push({ tag: 'pseudo', name: pseudo.slice(2), pseudo: true, bg: k.backgroundColor, w: px(k.width), h: px(k.height), left: k.left, top: k.top, bottom: k.bottom, right: k.right, position: k.position, radius: [px(k.borderTopLeftRadius)], children: [], attrs: {} });
    }
    return n;
  }
  return walk(start, 0);
});
const plots = await p.locator('[data-part="plot"]').all();
for (let i = 0; i < plots.length; i++) await plots[i].screenshot({ path: out.replace('.json', `.plot${i}.png`) });
fs.writeFileSync(out, JSON.stringify(tree));
await p.screenshot({ path: out.replace('.json', '.png'), clip: { x: 0, y: 0, width: Math.min(1200, tree.w + 40), height: Math.min(900, tree.h + 40) } });
console.log(id, tree.w, tree.h);
await b.close();
