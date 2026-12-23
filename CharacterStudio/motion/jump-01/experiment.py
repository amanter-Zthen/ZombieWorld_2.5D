"""Controlled drawing comparison. Both tracks share keyframes and vertical travel."""
from prepare import HERE,Image,np,load,json,palette_source,palette,forge,digest
import hashlib

OUT=HERE/'output'
PINS=json.loads((HERE/'anchors.json').read_text())
poses=load()
PALETTE=forge.palette_of(palette_source())
CELL=(192,256)
GROUND=231

def sample_mid(f):
    a=np.asarray(Image.open(f).convert('RGB'))
    # Each model pixel was expanded by 2. Recover one color and one coverage per native cell.
    r,g,b=a.astype(float).transpose(2,0,1)
    alpha=np.clip(1-(np.minimum(r,b)-g-8)/236,0,1)
    recovered=np.clip((a-(1-alpha[...,None])*[255,0,255])/np.maximum(.04,alpha[...,None]),0,255)
    weight=alpha.reshape(192,2,192,2).sum(axis=(1,3))
    native=(recovered*alpha[...,None]).reshape(192,2,192,2,3).sum(axis=(1,3))/np.maximum(.05,weight[...,None])
    native=np.rint(native).clip(0,255).astype(np.uint8)
    idx=palette.map_to_palette(native,PALETTE,weight>=2.0)
    m=palette.render_indexed(idx,PALETTE)
    forge.remove_islands(m,3)
    ys,xs=np.where(m[...,3]>0)
    return forge.crop_to_figure(m),[96-int(xs.min()),96-int(ys.min())]

def stamp(name,belt=None,floor=None):
    figure=poses[name];h,w=figure.shape[:2];ax,ay=PINS[name]
    # Keep the original asymmetric stance pixel-exact, independent of the interpolation pivot.
    x=50 if name=='guard' else 96-ax
    y=(floor+1-h if floor is not None else int(round(belt))-ay)
    if min(x,y,192-x-w,256-y-h)<1:raise ValueError((name,x,y,w,h))
    frame=np.zeros((256,192,4),np.uint8)
    frame[y:y+h,x:x+w]=figure
    return frame

def atlas(frames,cols):
    rows=(len(frames)+cols-1)//cols
    sheet=np.zeros((rows*256,cols*192,4),dtype=np.uint8)
    for i,frame in enumerate(frames):
        y,x=divmod(i,cols)
        sheet[y*256:y*256+256,x*192:x*192+192]=frame
    return sheet

def cells(sheet,count,cols):
    return [sheet[row*256:row*256+256,col*192:col*192+192] for row,col in
            [divmod(i,cols) for i in range(count)]]

def report(frame):
    y,x=np.where(frame[...,3]>0)
    return {'bounds':[int(x.min()),int(y.min()),int(x.max()),int(y.max())],
            'bottom':int(y.max()),'clusters':len(forge.components(frame[...,3]>0)),
            'sha256':hashlib.sha256(frame.tobytes()).hexdigest()}

def make(track):
    frames=[];events=[]
    def put(name,ticks,floor=None,belt=None):
        frame=stamp(name,belt,floor)
        assert not any((frame[0,:,3].any(),frame[-1,:,3].any(),frame[:,0,3].any(),frame[:,-1,3].any()))
        assert set(np.unique(frame[...,3]))=={0,255}
        frames.append(frame)
        events.append(dict(name=name,ticks=ticks,**report(frame)))
    def between(i):
        return ('half'+str(i+1)) if track=='rife' else 'mid'+str(i)
    put('guard',18,GROUND)
    put('key0',9,GROUND)
    put(between(0),4,GROUND)
    # Authored world-space path. The body is redrawn only when a drawing changes.
    # Half the air time is 28 simulation ticks. Squash and lift live in the drawings.
    for t in range(0,56,2):
        s=t/56
        y=168-4*80*s*(1-s)
        name='key1' if t<10 else between(1) if t<20 else 'key2' if t<36 else between(2)
        put(name,2,belt=y)
    put('key3',8,GROUND);put(between(3),7,GROUND);put('guard',18,GROUND)
    data=dict(cell=[192,256],columns=6,floor=GROUND,hz=120,frames=events,total_ticks=sum(e['ticks'] for e in events))
    im=atlas(frames,6)
    file=OUT/(track+'.png')
    Image.fromarray(im).save(file)
    assert np.array_equal(im,np.asarray(Image.open(file)))
    data['hash']=digest(file)
    (OUT/(track+'.json')).write_text(json.dumps(data,indent=2)+'\n')
    assert np.array_equal(frames[0],frames[-1])
    assert np.array_equal(frames[0][108:236,32:160],palette_source())
    return frames,data

def run():
    inp=HERE/'raw/rife'
    for i,run in enumerate(json.loads((inp/'receipt.json').read_text())['comparisons']):
        file=inp/run['out']
        if digest(file)!=run['hash']: raise ValueError('Changed interpolation result')
        poses['half'+str(i)],PINS['half'+str(i)]=sample_mid(file)
    checks={}
    aa,a=make('rife')
    bb,b=make('banana')
    assert a['total_ticks']==b['total_ticks']
    keys=0
    for fi,(p,q) in enumerate(zip(a['frames'],b['frames'])):
        assert p['ticks']==q['ticks']
        if p['name'].startswith('key') or p['name']=='guard':
            assert np.array_equal(aa[fi],bb[fi])
            keys+=1
    plate=[]
    for source in ['key','half','mid']:
        row=[]
        for i in range(4):
            n=source+str(i+(1 if source=='half' else 0))
            frame=stamp(n,belt=126)
            row.append(frame[50:194,32:160])
        plate.append(np.hstack(row))
    Image.fromarray(forge.enlarge(np.vstack(plate),2,(214,223,228))).save(HERE/'review/compare.png')
    checks.update(hz=120,total_ticks=a['total_ticks'],shared_drawings=['guard','key0','key1','key2','key3'],
                  identical_key_exposures=keys,interpolated_intervals=4,gate='review_only',
                  focus='Normal speed first. Check placement, not pixel-perfect intermediate anatomy.',
                  files={p.relative_to(HERE).as_posix():digest(p) for p in
                         [HERE/'raw/jump.jpeg',HERE/'raw/jumpbridge.jpeg',HERE/'anchors.json',
                          HERE/'input/keys.txt',HERE/'input/breakdowns.txt',HERE/'raw/rife/receipt.json',
                          HERE/'prepare.py',HERE/'rife_test.py',HERE/'experiment.py',OUT/'rife.png',OUT/'banana.png']})
    (OUT/'checks.json').write_text(json.dumps(checks,indent=2)+'\n')
    print('Matched total ticks',a['total_ticks'],'identical key exposures',keys)
    for title,item in [('rife',a),('banana',b)]:
        print(title,[(frm['name'],frm['bottom']) for frm in item['frames'][::4]])
if __name__=='__main__':run()
