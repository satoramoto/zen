# Storybook -> Figma for the drawn charts: packs reduced chart specs (reduce-capture.py output) into
# the compact form `figma-chart-sheet.js` builds from: each fixture's size, its SVG plot(s) with
# computed colours, its labels and its legend rows. Prints JSON {Fixture: {w, h, svg, t, lg}}.
#   python3 scripts/figma/pack-chart.py <specs-dir> <comp> <Fixture,Fixture,...>
# where <specs-dir>/<comp>-<Fixture>.json are reduce-capture.py outputs.
import json,re,sys,glob
def rnd(n):
    for k in ('x','y','w','h','lh','tracking'):
        if isinstance(n.get(k),float): n[k]=round(n[k],1)
    for c in n.get('c',[]): rnd(c)
    return n
def clean(n):
    if n.get('k')=='s':
        s=n['svg']
        for pat in [r' opacity="1"',r' fill-opacity="1"',r' stroke-opacity="1"',r' stroke-dasharray="none"',r' data-[a-z-]+="[^"]*"',r' class="[^"]*"',r' role="[^"]*"',r' aria-label="[^"]*"',r' stroke="none"']:
            s=re.sub(pat,'',s)
        s=re.sub(r'(?<!opacity=")(?<![\d.])(\d+\.\d)\d+',r'\1',s)
        s=re.sub(r'rgb\((\d+), (\d+), (\d+)\)',lambda m:'#%02x%02x%02x'%tuple(int(x) for x in m.groups()),s)
        s=re.sub(r'<(line|g)([^>]*?) fill="#000000"',r'<\1\2',s)
        s=s.replace(' stroke-width="1px"','').replace('px"','"').replace('></line>','/>').replace('></rect>','/>').replace('></circle>','/>').replace('></path>','/>').replace('></polygon>','/>')
        s=re.sub(r'<g>(.*)</g>',r'\1',s) if s.count('<g')==1 else s
        n['svg']=s
    for c in n.get('c',[]): clean(c)
    return n

specs_dir=sys.argv[1]
comp=sys.argv[2]; keys=sys.argv[3].split(',')
STY={'Regular':'R','Medium':'M','Semi Bold':'S'}
out={}
for k in keys:
    s=rnd(clean(json.load(open(f'{specs_dir}/{comp}-{k}.json'))['spec']))
    rec={'w':s['w'],'h':s['h'],'svg':[], 't':[], 'lg':None}
    def walk(n, inleg=False):
        if n.get('k')=='s': rec['svg'].append([n['x'],n['y'],n['w'],n['h'],n['svg'].replace(' xmlns="http://www.w3.org/2000/svg"','')]); return
        if n.get('k')=='t' and not inleg:
            rec['t'].append([n['text'],n['x'],n['y'],n['w'],n['size'],STY.get(n['style'],'R'),n['color']['v'].replace('color/','')]); return
        if n.get('n')=='legend':
            rows=[]
            for key in n['c']:
                hue=key['c'][0]['fill']['v'].split('/')[-1]; mark='l' if key['c'][0]['h']<4 else ('d' if key['c'][0].get('r',[0])[0]>4 and key['c'][0]['r'][0]>=9999 else 'b')
                ts=[c for c in key['c'] if c['k']=='t']
                rows.append([int(hue),ts[0]['text'],ts[0]['w']]+([ts[1]['text'],ts[1]['w']] if len(ts)>1 else []))
            rec['lg']=[n['al']['dir'],n['x'],n['y'],rows]; return
        for c in n.get('c',[]): walk(c, inleg)
    walk(s)
    out[k]=rec
print(json.dumps(out,separators=(',',':')))
