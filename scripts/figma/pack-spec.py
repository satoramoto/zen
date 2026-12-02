# Storybook -> Figma, step 2b: shrink a reduced spec so a large part fits one use_figma call. Text
# nodes become arrays [x, y, w, text, size, style initial, colour variable or hex, alpha, tracking,
# line height, font index]; numbers keep one decimal. figma-builder.js's `U` reads them back.
#   python3 scripts/figma/pack-spec.py specs/<id>.json > packed.json
import json, re, sys
F={'Inter':0,'IBM Plex Mono':1}
def r(v): return round(v,1) if isinstance(v,float) else v
def svg(text):
    for junk in (' opacity="1"', ' fill-opacity="1"', ' stroke-opacity="1"', ' stroke-dasharray="none"', ' aria-hidden="true"'):
        text = text.replace(junk, '')
    return re.sub(r' class="[^"]*"', '', text)
def pk(n):
    if n['k']=='t':
        c=n.get('color') or {}
        return [r(n['x']),r(n['y']),r(n['w']),n['text'],n['size'],n['style'][0],c.get('v',c.get('hex')),r(c.get('a',1)),r(n.get('tracking',0)),r(n.get('lh') or 0),F.get(n['font'],0)]
    o={k:(r(v) if not isinstance(v,(list,dict)) else v) for k,v in n.items() if k not in ('c','data')}
    for k in ('x','y','w','h'): o[k]=r(n[k])
    if 'svg' in o: o['svg']=svg(o['svg'])
    if n.get('c'): o['c']=[pk(c) for c in n['c'] if c.get('o') != 0]
    return o
def load(path): return pk(json.load(open(path))['spec'])

if __name__ == '__main__':
    print(json.dumps(load(sys.argv[1]), separators=(',', ':')))
