# Storybook -> Figma, step 2: reduce a captured story (capture-story.mjs) to a compact build spec for
# figma-builder.js, every colour resolved back to the Zen token that drew it.
#   npx tsx scripts/figma/tokens.ts > tokens.json
#   python3 scripts/figma/reduce-capture.py <capture.json> <pack> <mode> <spec.json> [tokens.json]
import json, re, sys, base64, os
vars_ = json.load(open(sys.argv[5] if len(sys.argv) > 5 else 'tokens.json'))
def tokmap(pack, mode):
    v = vars_[pack][mode]; out = {}
    for k, val in v.items():
        if isinstance(val, str) and re.fullmatch(r'#[0-9a-f]{6}', val): out.setdefault(val, []).append(k[2:])
    return out
PREF = {
 'fill': ['surface-0','surface-1','surface-2','surface-3','selected','action','accent','success','warning','danger','hue-1','hue-2','hue-3','hue-4','hue-5','role-1','role-2','text-1','text-3'],
 'text': ['text-1','text-2','text-3','text-4','action-text','selected-text','on-hue','success','danger','warning','accent','hue-1','hue-2','hue-3','hue-4','hue-5','success-text','danger-text'],
 'stroke': ['border','border-strong','accent','action','success','danger','warning','hue-1','hue-2','hue-3','hue-4','hue-5','text-3','text-1'],
}
def name(k):
    m = re.match(r'(surface|text|hue|role|space|size|radius|font)-(.*)', k)
    return 'color/' + (f'{m.group(1)}/{m.group(2)}' if m else k)
def parse(c):
    m = re.match(r'rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)', c or '')
    if not m: return None
    r, g, b = (int(float(x)) for x in m.groups()[:3]); a = float(m.group(4) or 1)
    return '#%02x%02x%02x' % (r, g, b), a
def color(c, use, tm):
    p = parse(c)
    if not p or p[1] == 0: return None
    hx, a = p; cands = tm.get(hx, [])
    for pref in PREF[use]:
        if pref in cands: return {'v': name(pref), 'a': round(a, 3)}
    if cands: return {'v': name(cands[0]), 'a': round(a, 3)} if cands[0] in sum(PREF.values(), []) else {'hex': hx, 'a': round(a, 3)}
    return {'hex': hx, 'a': round(a, 3)}
WEIGHT = {400: 'Regular', 455: 'Medium', 500: 'Medium', 510: 'Medium', 590: 'Semi Bold', 600: 'Semi Bold', 700: 'Bold'}
def fam(f):
    f = f.split(',')[0].strip('"\' ')
    return f if f in ('Inter', 'IBM Plex Mono', 'Archivo') else 'Inter'
def px(v):
    try: return float(str(v).replace('px', ''))
    except: return None
def red(n, ox, oy, tm, imgs, outdir):
    global src
    if n['tag'] == '#text':
        lh = px(n['lh'])
        return {'k': 't', 'text': n['text'].upper() if n.get('transform') == 'uppercase' else n['text'], 'x': round(n['x'] - ox, 1), 'y': round(n['y'] - oy, 1), 'w': round(n['w'], 1), 'h': round(n['h'], 1),
                'font': fam(n['font']), 'size': n['size'], 'style': WEIGHT.get(int(n['weight']), 'Regular'), 'color': color(n['color'], 'text', tm),
                'tracking': round(px(n['tracking']) or 0, 2), 'lh': lh}
    if n.get('pseudo'):
        return None
    out = {'k': 'f', 'n': n['name'], 'x': round(n['x'] - ox, 1), 'y': round(n['y'] - oy, 1), 'w': round(n['w'], 1), 'h': round(n['h'], 1)}
    if any(v in (n.get('overflow') or '') for v in ('hidden', 'auto', 'scroll', 'clip')): out['clip'] = 1
    f = color(n['bg'], 'fill', tm)
    if f: out['fill'] = f
    b = n.get('border', {})
    if any(b.get(s) for s in 'trbl'):
        side = next(s for s in 'trbl' if b.get(s)); out['stroke'] = {'c': color(b.get('c' + ('' if side == 't' else side), b['c']), 'stroke', tm), 'w': [b['t'], b['r'], b['b'], b['l']]}
    if any(n.get('radius', [0])): out['r'] = [min(x, 9999) for x in n['radius']]
    if n.get('opacity') not in (None, '1'): out['o'] = float(n['opacity'])
    a = {k: v for k, v in n.get('attrs', {}).items() if k.startswith('data-') and k not in ('data-part',)}
    if a: out['data'] = a
    if n.get('svg'):
        out['k'] = 's'; out['svg'] = re.sub(r'\s+', ' ', n['svg']); return out
    if n.get('plot'):
        fn = src.replace('.json', f'.plot{len(imgs)}.png'); imgs.append(fn); out['k'] = 'i'; out['img'] = len(imgs) - 1; return out
    sh = n.get('shadow') or ''
    for part in re.split(r',\s*(?![^()]*\))', sh):
        m = re.match(r'(rgba?\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px( inset)?', part.strip())
        if not m: continue
        if m.group(6) and float(m.group(2)) == 0 and float(m.group(3)) == 0 and float(m.group(5)) > 0 and 'stroke' not in out:
            out['stroke'] = {'c': color(m.group(1), 'stroke', tm), 'w': [float(m.group(5))] * 4, 'inset': True}
        elif not m.group(6):
            p = parse(m.group(1))
            if p and p[1] > 0: out.setdefault('fx', []).append({'hex': p[0], 'a': p[1], 'x': float(m.group(2)), 'y': float(m.group(3)), 'blur': float(m.group(4)), 'spread': float(m.group(5))})
    if n.get('png'):
        fn = f"{outdir}/img{len(imgs)}.png"; open(fn, 'wb').write(base64.b64decode(n['png'].split(',')[1])); imgs.append(fn); out['k'] = 'i'; out['img'] = len(imgs) - 1; return out
    if n.get('display') in ('flex', 'inline-flex') and n.get('children'):
        out['al'] = {'dir': 'V' if (n.get('dir') or 'row').startswith('column') else 'H', 'gap': n['gap'][0] if (n.get('dir') or '').startswith('column') else n['gap'][1],
                     'pad': n['pad'], 'ai': n.get('ai'), 'jc': n.get('jc'), 'wrap': n.get('wrap') == 'wrap', 'hug': n['tag'] in ('button', 'span', 'a') or n.get('display') == 'inline-flex'}
    out['c'] = [x for x in (red(c, ox, oy, tm, imgs, outdir) for c in n.get('children', [])) if x]
    # A bare wrapper around one text run is the text itself.
    if len(out['c']) == 1 and out['c'][0]['k'] == 't' and not any(k in out for k in ('fill', 'stroke', 'al', 'fx', 'o')):
        t = out['c'][0]; t['x'], t['y'] = out['x'], out['y']; return t
    out.pop('data', None) if not any(k in (out.get('data') or {}) for k in ('data-direction', 'data-variant')) else None
    return out
if __name__ == '__main__':
    src, pack, mode, dst = sys.argv[1:5]
    t = json.load(open(src)); tm = tokmap(pack, mode)
    root = t['children'][0] if t.get('name') == 'lib-scope' and len(t['children']) == 1 else t
    if t.get('name') == 'lib-scope' and len(t['children']) > 1:
        root = dict(t, bg='rgba(0, 0, 0, 0)')
    imgs = []; outdir = os.path.dirname(dst) or '.'
    spec = red(root, root['x'], root['y'], tm, imgs, outdir)
    spec['x'] = spec['y'] = 0
    json.dump({'spec': spec, 'imgs': imgs}, open(dst, 'w'), separators=(',', ':'))
    print(dst, len(json.dumps(spec)), 'bytes', len(imgs), 'imgs')
