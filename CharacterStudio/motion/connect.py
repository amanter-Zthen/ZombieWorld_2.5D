"""Build the review cut. Join measured dash motion and either existing jump on their exact guard cel."""
from pathlib import Path
import json, hashlib, base64
import numpy as np
from PIL import Image
P=Path(__file__).resolve().parent
D=P/'dash-01/output'
J=P/'jump-01'
def read(f):return json.loads(f.read_text(encoding='utf-8'))
def image(f):return base64.b64encode(f.read_bytes()).decode()
dash=read(D/'dash.json')
trace=read(D.parent/'city-traces.json')['free']
guard=np.array(Image.open(D/'dash.png'))[:,:128]
def timeline(variant):
    meta=read(J/variant/'jump.json')
    assert meta['hz']==dash['hz']==120
    atlas=np.array(Image.open(J/variant/'jump.png'))
    steps=[]
    def idle(t,x):
        steps.append([t,'dash',0,x,64,123,0,'守势'])
    idle(0,120)
    for t,r in enumerate(trace[:29]):
        name=next(n for k,n in reversed(dash['variants']['C']) if k<=t)
        f=next(f for f in dash['frames'] if f['name']==name)
        steps.append([42+t,'dash',f['index'],120+round(r['dx']*8/3),*f['pivot'],f['lift'],'冲刺' if t<10 else '制动' if t<17 else '回收'])
    x=steps[-1][3]
    assert x==373
    t=71
    for i,fr in enumerate(meta['frames']):
        a,b=divmod(i,meta['columns'])
        cell=atlas[256*a:256*a+256,192*b:192*b+192]
        if i in (0,len(meta['frames'])-1):assert np.array_equal(cell[108:236,32:160],guard)
        label=next(n for j,n in [(0,'守势'),(1,'蓄力'),(6,'蹬地'),(8,'起跳'),(13,'收膝'),(19,'下落'),(24,'落地'),(29,'回正'),(35,'守势')] [::-1] if i>=j)
        steps.append([t,variant,i,x,96,231,231-int(np.where(cell[:,:,3])[0].max()),label])
        t+=fr['ticks']
    assert len(steps)==66
    return dict(steps=steps,end=t+47)
tracks={v:timeline(v) for v in ['output','artist']}
assert tracks['output']['end']==238 and tracks['artist']['end']==249
stage=(P.parent/'Studio.html').read_text(encoding='utf-8').split('/*STAGE_START*/',1)[1].split('/*STAGE_END*/',1)[0]
assert hashlib.sha256(stage.encode()).hexdigest()=='543d884aa5a34ba8100065aa2a1d98de10ea2db783d5aafd5f43e52189f9d52a'
imgs={'dash':image(D/'dash.png'),**{v:image(J/v/'jump.png') for v in tracks}}
html=(P/'sequence.html').read_text(encoding='utf-8').replace('/*STAGE*/',stage).replace('/*IMGS*/{}',json.dumps(imgs)).replace('/*TRACKS*/{}',json.dumps(tracks,ensure_ascii=False))
(P/'Playback.html').write_text(html,encoding='utf-8')
print('Playback verified: guard matches across both clips, dash 29, jumps 120/131, 120 Hz.')
