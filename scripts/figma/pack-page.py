# Storybook -> Figma, step 2c: pack a whole reduced page (an app screen) small enough for one
# use_figma call. Frames become arrays, wrappers with nothing to draw fold into their child, names
# and icons go into tables, and the app's sidebar is left out (the page draws an instance of it).
#   python3 scripts/figma/pack-page.py specs/<page>.json [--keep-nav] [--max-h=1400] [--deflate] > packed.json
# --max-h drops what starts below that line (a long table's later rows), so the page is a screenful or two.
# Frame:  [name index, x, y, w, h, fill, stroke, radius, layout, children]
# Text:   [x, y, w, text, size*10 + style, colour index, tracking, line height, font]   (style 0..3 = R M S B)
# Icon:   ['i', svg index, x, y, w, h]
# Paints are indexes into P ("variable@alpha" or "#hex@alpha"); layouts into L ("dir gap pad ai jc wrap hug").
# A table keeps its first 6 rows.
import json, re, sys, hashlib
STY = {'Regular': 0, 'Medium': 1, 'Semi Bold': 2, 'Bold': 3}
AI = {'center': 'c', 'flex-end': 'e', 'end': 'e', 'baseline': 'b'}
JC = {'center': 'c', 'space-between': 'x', 'flex-end': 'e', 'end': 'e'}
ROWS = 6
def r(v): return int(round(v)) if isinstance(v, (int, float)) else v
class Packer:
    def __init__(self, max_h=None): self.names, self.paints, self.svgs, self.lays, self.max_h = [], [], [], [], max_h
    def idx(self, table, v):
        if v not in table: table.append(v)
        return table.index(v)
    def paint(self, c):
        if not c: return 0
        key = f"{c.get('v') or c.get('hex')}@{round(c.get('a', 1), 2):g}"
        return self.idx(self.paints, key) + 1
    def svg(self, text):
        for junk in (' opacity="1"', ' fill-opacity="1"', ' stroke-opacity="1"', ' stroke-dasharray="none"', ' aria-hidden="true"', ' stroke-width="1px"', ' stroke="none"'):
            text = text.replace(junk, '')
        text = re.sub(r' (class|focusable)="[^"]*"', '', text)
        text = re.sub(r'^<svg([^>]*?) (width|height)="[^"]*"', r'<svg\1', text)
        text = re.sub(r'^<svg([^>]*?) (width|height)="[^"]*"', r'<svg\1', text)
        text = re.sub(r'(\d)\.(\d*?)0+(?=\D)', lambda m: m.group(1) + ('.' + m.group(2) if m.group(2) else ''), text)
        text = text.replace(' stroke-width="1.4px"', ' stroke-width="1.4"')
        text = re.sub(r' (role|aria-label|preserveAspectRatio)="[^"]*"', '', text)
        text = re.sub(r'(\d+\.\d{2})\d+', r'\1', text)
        text = re.sub(r'stroke-width="([\d.]+)px"', r'stroke-width="\1"', text)
        text = text.replace(' fill="rgb(0, 0, 0)" stroke=', ' stroke=') if '<line' in text else text
        return self.idx(self.svgs, text)
    def empty(self, n):
        return not n.get('clip') and not n.get('fill') and not (n.get('stroke') or {}).get('c') and not any(n.get('r') or []) and not n.get('fx') and n.get('o') in (None, 1)
    def pk(self, n):
        if n['k'] == 't':
            if self.max_h and n['y'] > self.max_h: return None
            c = n.get('color') or {}
            return [r(n['x']), r(n['y']), r(n['w']), n['text'], n['size'] * 10 + STY.get(n['style'], 0), self.paint(c), round(n.get('tracking', 0), 1), r(n.get('lh') or 0), 1 if 'Mono' in n.get('font', '') else 0]
        if 'svg' in n:
            if self.max_h and n['y'] > self.max_h: return None
            return ['i', self.svg(n['svg']), r(n['x']), r(n['y']), r(n['w']), r(n['h'])]
        if n['k'] == 'i':   # a canvas chart: a placeholder the size of the plot
            return [self.idx(self.names, 'Chart (canvas, drawn in code)'), r(n['x']), r(n['y']), r(n['w']), r(n['h']), self.paint({'v': 'color/surface/2', 'a': 0.5}), 0, 6, 0, []]
        kids = [k for k in n.get('c', []) if k.get('o') != 0 and not (self.max_h and k['y'] > self.max_h)]
        rows = [k for k in kids if k['k'] == 'f' and 'row' in str(k.get('n', ''))]
        if len(rows) > ROWS: kids = [k for k in kids if k not in rows[ROWS:]]   # a long table: its first rows
        al = n.get('al')
        pad = al and any(al.get('pad', [0])) 
        if len(kids) == 1 and self.empty(n) and not pad: return self.pk(kids[0])
        if len(kids) == 1 and kids[0]['k'] == 'f' and 'svg' not in kids[0] and not kids[0].get('fill') and not (kids[0].get('stroke') or {}).get('c') and not any(kids[0].get('r') or []) \
                and all(abs(n[k] - kids[0][k]) <= 1 for k in ('x', 'y', 'w', 'h')) and not pad:
            # A wrapper the same size as its one child (a grid cell around its content): one frame.
            merged = dict(kids[0]); merged.update({k: n[k] for k in ('fill', 'stroke', 'r', 'fx', 'o') if n.get(k)}); merged['n'] = n.get('n', merged.get('n'))
            return self.pk(merged)
        if len(kids) == 0 and self.empty(n): return None
        st = n.get('stroke') or {}
        stroke = f"{self.paint(st['c'])}:{','.join(str(r(x)) for x in st['w'])}" if st.get('c') else 0
        rad = n.get('r') or 0
        if rad: rad = r(rad[0]) if len(set(rad)) == 1 else ','.join(str(r(x)) for x in rad)
        lay = 0
        if al:
            lay = f"{al['dir']} {r(al.get('gap', 0))} {','.join(str(r(x)) for x in al['pad'])} {AI.get(al.get('ai'), 's')}{JC.get(al.get('jc'), 's')}{'w' if al.get('wrap') else ''}{'h' if al.get('hug') else ''}"
        if lay: lay = self.idx(self.lays, lay) + 1
        out = [self.idx(self.names, n.get('n', '')), r(n['x']), r(n['y']), r(n['w']), r(n['h']), self.paint(n.get('fill')), stroke, rad, lay, [c for c in (self.pk(k) for k in kids) if c is not None]]
        out.append(round(n['o'], 2) if n.get('o') not in (None, 1) else 1)
        if n.get('clip'): out.append(1)
        if out[-1] == 1 and len(out) == 11: out.pop()
        return out
def pack(spec, keep_nav=False, max_h=None):
    p = Packer(max_h)
    root = spec
    if not keep_nav:
        root = dict(spec); root['c'] = [c for c in spec.get('c', []) if c.get('n') != 'nav']
    tree = p.pk(root)
    return {'N': p.names, 'P': p.paints, 'S': p.svgs, 'L': p.lays, 'T': tree}
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))['spec']
    mh = next((int(a.split('=')[1]) for a in sys.argv if a.startswith('--max-h=')), None)
    text = json.dumps(pack(spec, '--keep-nav' in sys.argv, mh), separators=(',', ':'), ensure_ascii=False)
    if '--deflate' in sys.argv:   # base64 of raw deflate: a third of the size, read by figma-inflate.js's unpack
        import zlib, base64
        z = zlib.compressobj(9, zlib.DEFLATED, -15); text = base64.b64encode(z.compress(text.encode()) + z.flush()).decode()
    print(text)
