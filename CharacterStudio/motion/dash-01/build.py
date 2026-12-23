"""Build a two-lane exposure test from whole drawings. No learned local model."""
import json, sys, hashlib
from pathlib import Path
from base64 import b64encode
import numpy as np
from PIL import Image, __version__ as pillow_version
from extract import HERE, ROOT, palette_source, forge, sample, digest

out=HERE/'output'
out.mkdir(exist_ok=True)
plan=json.loads((HERE/'recipe.json').read_text(encoding='utf-8'))
trace=json.loads((HERE/plan['source']).read_text(encoding='utf-8'))
master=palette_source()
pal=forge.palette_of(master)
files=[HERE/'raw'/(s['name']+'.jpeg') for s in plan['drawings']]
raw={p.stem:np.asarray(Image.open(p).convert('RGB')) for p in files}
assert all(im.shape==(1024,1024,3) for im in raw.values())
log=[]
frames=[]
for i,(name,source,q,axis,lift) in enumerate(plan['poses']):
    if source=='reference':
        cut=forge.crop_to_figure(master)
        leak=None
    else:
        x,y=512*(q%2),512*(q//2)
        cut,leak=sample(raw[source],(x,y,x+512,y+512),plan['pitch'],pal)
    h,w=cut.shape[:2]
    n=plan['cell']
    x0=int(np.where(master[...,3]>0)[1].min()) if source=='reference' else (n-w)//2
    top=plan['baseline']+1-lift-h
    if min(top,x0,n-top-h,n-x0-w)<1:
        raise ValueError('Clipped '+name)
    a=np.zeros((n,n,4),dtype=np.uint8)
    a[top:top+h,x0:x0+w]=cut
    assert set(np.unique(a[...,3]))=={0,255}
    assert len(forge.palette_of(a))<=len(pal)
    frames.append(a)
    log.append(dict(name=name,src=source,q=q,index=i,
                    pivot=[x0+axis,plan['baseline']],lift=lift,box=[x0,top,w,h],mixed_cell_percent=leak,
                    groups=len(forge.components(a[...,3]>0)),colors=len(forge.palette_of(a)),
                    rgba_sha256=hashlib.sha256(a.tobytes()).hexdigest()))
assert np.array_equal(master,frames[0]) and len({f['rgba_sha256'] for f in log})==len(frames)
assert all(f['groups']==1 for f in log)
sheet=np.hstack(frames)
atlas=out/'dash.png'
Image.fromarray(sheet).save(atlas)
assert np.array_equal(np.asarray(Image.open(atlas)),sheet)
by_id={f['name']:f for f in log}
select=[by_id[name]['index'] for tick,name in plan['variants']['C']]
review=np.vstack([np.hstack([frames[i] for i in row]) for row in [[0]+select[:4],select[4:]]])
Image.fromarray(forge.enlarge(review,2,(210,220,223))).save(out/'poses.png')
sources=files+[HERE/'input/keys.txt',HERE/'input/breaks.txt',HERE/'input/directed.txt',HERE/'recipe.json',HERE/'extract.py',HERE/'build.py',
               HERE/'city-traces.json',HERE/'capture.cjs',
               ROOT/'runs/hood-002/output/refined.png',ROOT/'runs/hood-002/output/refined@6x.png',
               ROOT/'sources.lock.json',ROOT/'process_pixels.py']
def pose(variant,step):
    if step['kind']!='dash':
        return 'guard' if step['kind'] is None else 'handoff'
    return next(name for tick,name in reversed(plan['variants'][variant]) if tick<=step['age'])
assert trace['hz']==plan['source_hz']==120
assert trace['free'][17]['dx']==trace['action']['stride']==95
assert trace['wall'][17]['dx']==34
checks={}
for variant,anchors in plan['variants'].items():
    assert all(pose(variant,trace['free'][age])==name for age,name in anchors)
    assert all(pose(variant,trace['free'][i])==pose('A',trace['free'][i]) for i in (0,3,7,13))
    assert pose(variant,trace['free'][29])=='guard'
    assert pose(variant,trace['chain'][16])=='handoff'
    frozen=[(a,b) for a,b in zip(trace['target'],trace['target'][1:]) if a['tick']==b['tick']]
    assert len(frozen)==8 and all(pose(variant,a)==pose(variant,b) and a['dx']==b['dx'] for a,b in frozen)
    checks[variant]=dict(poses=len(anchors),unchanged_keys=4,hold_ticks=len(frozen),handoff_age=16,
                         age_sequence=[pose(variant,step) for step in trace['free'][:29]])
data=dict(schema=2,model=plan['provider']['model'],hz=trace['hz'],cell=plan['cell'],floor=plan['baseline'],
          total_ticks=trace['action']['duration'],variants=plan['variants'],tests=checks,frames=log,atlas_sha256=digest(atlas),
          inputs={str(p.relative_to(ROOT).as_posix()):digest(p) for p in sources},
          env=dict(python=sys.version.split()[0],numpy=np.__version__,Pillow=pillow_version))
(out/'dash.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
print('name | canvas bounds | connected groups | color count')
for item in log: print(item['name'],item['box'],item['groups'],item['colors'])
template=HERE/'player.html'
if template.is_file():
    stage=(ROOT/'Studio.html').read_text(encoding='utf-8').split('/*STAGE_START*/',1)[1].split('/*STAGE_END*/',1)[0]
    assert hashlib.sha256(stage.encode()).hexdigest()=='543d884aa5a34ba8100065aa2a1d98de10ea2db783d5aafd5f43e52189f9d52a'
    board=template.read_text(encoding='utf-8').replace('/*STREET*/',stage).replace('/*FRAMES*/[]',json.dumps(log))
    board=board.replace('/*TRACE*/{}',json.dumps(trace)).replace('/*TRACKS*/{}',json.dumps(plan['variants']))
    (HERE/'Dash.html').write_text(board.replace('ATLAS_DATA',b64encode(atlas.read_bytes()).decode()),encoding='utf-8')
