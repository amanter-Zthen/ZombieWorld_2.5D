"""Offline action compiler. Canonical timing, drawing bindings and transitions are separate."""
from argparse import ArgumentParser
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
import base64, io, json, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
from transitions import ROOT,Ino,Rife,array,png,forge,bounds,digest

def read(p):return json.loads(p.read_text(encoding='utf8'))
def compact(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
def inline(blob):return base64.b64encode(blob).decode('ascii')
def loadcell(sheet,i,w,h,columns):
    r,c=divmod(i,columns)
    return sheet[r*h:(r+1)*h,c*w:(c+1)*w]
def atlas(seq,col):
    blank=np.zeros_like(seq[0])
    padded=seq+[blank]*(-len(seq)%col)
    return np.vstack([np.hstack(padded[i:i+col]) for i in range(0,len(padded),col)])

def plan(action,binding):
    keys=[(t,role,binding['slots'][role]) for t,role in action['keys']]
    assert [t for t,_,_ in keys]==sorted(set(t for t,_,_ in keys))
    events=action['events']
    assert keys[0][0]==0 and keys[-1][0]<action['duration']
    assert events['contact'] in [q[0] for q in keys]
    assert (events['takeoff']+events['contact'])/2==events['apex']
    assert action['format']=='character-studio/ballistic-step/1'
    spans=[]
    for (t,s,a),(u,e,b) in zip(keys,keys[1:]):
        for step in binding['bridges'].get(s,[]):
            when,fraction=step
            start=t+round((u-t)*when)
            if not t<start<u or not 0<fraction<1:raise ValueError((s,step))
            spans.append((start,s,a,b,fraction,events['takeoff']<start<events['contact']))
    assert len(set([x[0] for x in keys+spans]))==len(keys)+len(spans)
    return keys,spans

def sample_action(action):
    """Resolve locomotion with no character, drawing, transition or camera input."""
    ev=action['events']
    start,end=ev['takeoff'],ev['contact']
    path=[]
    for t in range(action['duration']):
        u=np.clip((t-start)/(end-start),0.,1.).item()
        arc=action['peakAboveChord']*4*u*(1-u)
        role=next(name for k,name in reversed(action['keys']) if k<=t)
        path.append([u,action['distance']*u,arc,role,start<t<end])
    return dict(hz=action['hz'],units=action['units'],events=ev,
                fields=['progress','forward','aboveChord','pose','airborne'],samples=path)

def motion(action,binding,cels,schedule):
    """Positions are relative to the first foot-plane origin, positive Y down.
    Body travel is continuous even when individual drawings hold for several ticks.
    """
    w,h=binding['cell'];floor=binding['floor'];base=w//2
    event=action['events']
    take,land=event['takeoff'],event['contact']
    ref=binding['height']
    length=round(ref*action['distance'])
    def held(k):return next(r for r in reversed(schedule) if r[0]<=k)
    def ground(i):
        m=cels[i]
        return m['shift'],floor-m['hip'][1]
    def station(t):
        i=held(t)[2]
        adjust,height=ground(i)
        return adjust+cels[i]['hip'][0]-base,height
    start=station(take)
    stop=station(land)
    track=[]
    for t,(u,forward,arc,_,airborne) in enumerate(sample_action(action)['samples']):
        _,role,i=held(t)
        m=cels[i];hx,hy=m['hip']
        if airborne:
            hipX=round((1-u)*start[0]+ref*forward+stop[0]*u)
            hipUp=round(start[1]+(stop[1]-start[1])*u+ref*arc)
            lift=hipUp-(floor-hy)
            x=hipX-hx
            # A reaching foot may be lower than the hip curve near contact.
            # Keep the first air and last air sample clear by one pixel.
            lift=max(lift,m['bbox'][3]-floor+1)
        else:
            x=(length if t>=land else 0)+m['shift']-base
            lift=0
        y=-floor-lift
        # A far-side sole can be one row above the near-side contact plane.
        ground_gap=-(y+m['bbox'][3]+(0 if airborne else m.get('contactInset',0)))
        track.append([i,x,y,x+hx,y+hy,ground_gap,role])
        assert (ground_gap>0)==(take<t<land),(t,ground_gap)
    assert track[0][0]==track[-1][0] and track[-1][1]-track[0][1]==length
    return track

def compose(action,binding,sheet,cache,rife,ino):
    keys,spans=plan(action,binding)
    w,h=binding['cell'];floor=binding['floor']
    col=binding['columns'];n=len(binding['frames'])
    seq=[loadcell(sheet,i,w,h,col) for i in range(n)]
    assert all(im.shape==(h,w,4) for im in seq)
    pal=forge.palette_of(seq[binding['slots']['guard']])
    def cell(frame,pic,shift):
        box=bounds(pic)
        assert 0<box[0] and box[2]<w-1 and 0<box[1] and box[3]<h-1
        assert set(np.unique(pic[...,3]))=={0,255}
        return {**frame,'bbox':box,'shift':int(shift)}
    meta=[cell(m,x,m.get('shift',0)) for m,x in zip(binding['frames'],seq)]
    for j,(m,x) in enumerate(zip(meta,seq)):
        inset=binding.get('contactInsets',{}).get(str(j),0)
        assert inset in (0,1) and m['bbox'][3]+inset==floor,(j,m['bbox'])
        if inset:m['contactInset']=inset
        assert set(map(tuple,forge.palette_of(x)))<=set(map(tuple,pal))
    exposure=keys.copy()
    if cache is not None:
        cached=cache['sheet']
        assert len(cache['cels'])==len(spans)+n
    if rife is not None and spans:runner=Rife(rife,pal)
    for t,role,a,b,q,air in spans:
        i=len(seq)
        if cache is not None:
            im=loadcell(cached,i,w,h,col)
            item=cache['cels'][i]
            assert item['pair']==[a,b] and item['fraction']==q
        else:
            inset=meta[a if q<.5 else b].get('contactInset',0) if not air else 0
            im,m=runner.infer(seq[a],seq[b],meta[a],meta[b],q,air,floor,inset)
            shift=round((1-q)*meta[a]['shift']+q*meta[b]['shift'])
            item=cell(dict(**m,pair=[a,b],fraction=q),im,shift)
            if inset:item['contactInset']=inset
        seq.append(im);meta.append(item);exposure.append((t,role,i))
    exposure.sort()
    track=motion(action,binding,meta,exposure)
    sparse=motion(action,binding,meta,keys)
    trails=[np.zeros_like(pic) for pic in seq]
    if cache is not None and (not cache.get('retimed') or ino is None):
        trails=[loadcell(cache['fx'],i,w,h,col) for i in range(len(seq))]
    elif ino is not None:
        blur=Ino(ino);fx=binding['velocity']
        for (last,_,a),(t,role,b) in zip(exposure,exposure[1:]):
            if role not in fx['active'] or 'pair' in meta[b] and fx.get('keysOnly'):continue
            delta=np.subtract(track[t][1:3],track[last][1:3])
            trails[b]=blur.ink(seq[b],meta[b],meta[a],delta,t-last,fx,floor)
    for c,trail in zip(seq,trails):
        assert not np.logical_and(c[:,:,3]>0,trail[:,:,3]>0).any()
    data=dict(hz=action['hz'],cell=[w,h],columns=col,events=action['events'],distance=round(action['distance']*binding['height']),
              coordinates='Native pixels from start ground origin. X right, Y down. Draw velocity, then opaque cel, at the same top-left position.',
              exposureFields=['tick','role','cel'],overlayDefault=.68,
              peak=round(binding['height']*action['peakAboveChord']),
              atlas='cels.png',overlay='velocity.png',keys=n,cels=meta,exposures=exposure,
              trackFields=['cel','left','top','hipX','hipY','soleGap','phase'],track=track,sparse=sparse)
    return data,seq,trails

def scene(file):
    # Only an offline capture of the street is required. Keep the live city out of the action.
    src=Image.open(file).convert('RGB')
    assert src.size==(800,450)
    return src.crop((278,133,494,235)).resize((576,272),Image.Resampling.NEAREST)

def raster(scene,seq,trails,row,opacity=.68):
    k,x,y,hx,hy,lift,_=row
    im=scene.copy()
    draw=ImageDraw.Draw(im,'RGBA')
    sx,sy=hx+144,244
    width=round(38-min(105,lift)*.136)
    height=round(7-min(105,lift)*.029)
    draw.ellipse((sx-width,sy-height,sx+width,sy+height),fill=(6,17,29,round(132-min(100,lift)*.89)))
    xy=(144+x,244+y)
    if opacity:
        overlay=Image.fromarray(trails[k])
        im.paste(overlay,xy,overlay.getchannel('A').point(lambda a:round(opacity*a)))
    art=Image.fromarray(seq[k])
    im.paste(art,xy,art.getchannel('A'))
    return im

def movie(ffmpeg,dest,bg,seq,trails,data):
    frames=[data['track'][0]]*32+data['track']+[data['track'][-1]]*48
    assert data['hz']==120 and len(frames)%2==0
    native=[raster(bg,seq,trails,r).tobytes() for r in frames[::2]]
    args=[str(ffmpeg),'-v','error','-nostdin','-f','rawvideo','-pix_fmt','rgb24','-s','576x272',
          '-r','60','-i','pipe:0','-an','-vf','scale=1728:816:flags=neighbor','-c:v','libx264',
          '-threads','4','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart','-y',str(dest)]
    subprocess.run(args,input=b''.join(native),timeout=90,check=True)

def transparent_motion(data,seq):
    """Full motion on a clear canvas with integer pixel placement and no review holds."""
    frames=[];durations=[]
    for tick,(i,x,y,*_) in enumerate(data['track'][::2]):
        frame=Image.new('RGBA',(576,272))
        frame.paste(Image.fromarray(seq[i]),(144+x,244+y))
        frames.append(frame)
        durations.append(round((tick+1)*2000/data['hz'])-round(tick*2000/data['hz']))
    result=io.BytesIO()
    frames[0].save(result,format='PNG',save_all=True,append_images=frames[1:],
                   duration=durations,loop=0,disposal=0,blend=0)
    return result.getvalue()

def bundle(file,entries):
    with ZipFile(file,'w',compression=ZIP_DEFLATED) as z:
        for name,value in entries.items():
            info=ZipInfo(name,(2026,12,23,0,0,0))
            z.writestr(info,value,compress_type=ZIP_DEFLATED)

def main():
    p=ArgumentParser(description=__doc__)
    p.add_argument('action',type=Path)
    p.add_argument('binding',type=Path)
    p.add_argument('--stage',type=Path)
    p.add_argument('--rife',type=Path)
    p.add_argument('--ino',type=Path)
    p.add_argument('--out',type=Path,default=ROOT/'review')
    p.add_argument('--ffmpeg',type=Path)
    p.add_argument('--from-pack',type=Path,help='Reuse an existing art pass when retiming a new cut')
    p.add_argument('--refresh',action='store_true',help='Recompute art passes from local tools')
    args=p.parse_args()
    action=read(args.action);b=read(args.binding)
    if action['id']!=b['action']:raise ValueError('Motion and character role binding differ')
    out=args.out
    out.mkdir(exist_ok=True,parents=True)
    name=out/(b['character']+'.'+action['id'])
    package=Path(str(name)+'.zip')
    sheet=args.binding.parent/b['sheet']
    if 'drawingHash' in b and digest(sheet)!=b['drawingHash']:
        raise ValueError('Art changed. Verify landmark registration before refreshing the character binding.')
    deps={'action':digest(args.action),'binding':digest(args.binding),'keys':digest(sheet),
          'transitionPass':digest(ROOT/'transitions.py'),'composer':digest(Path(__file__))}
    cache=None
    original=args.from_pack or package
    if original.is_file() and not args.refresh:
        with ZipFile(original) as z:
            d=json.loads(z.read('track.json'))
            if any(d['inputs'][k]!=deps[k] for k in ['keys','binding','transitionPass']):
                raise ValueError('Art pass changed. Use --refresh with the artist tools.')
            retimed=d['inputs']['action']!=deps['action']
            if retimed:
                old=json.loads(z.read('action.json'))
                if [s for _,s in old['keys']]!=[s for _,s in action['keys']]:
                    raise ValueError('Changed pose order requires a fresh bridge pass')
                if [s[-1] for s in plan(old,b)[1]]!=[s[-1] for s in plan(action,b)[1]]:
                    raise ValueError('Air and ground registration spans changed')
            cache=dict(cels=d['cels'],sheet=array(z.read('cels.png')),fx=array(z.read('velocity.png')),
                       retimed=retimed,velocitySource=d['velocitySource'])
    if cache is None and b['bridges'] and not args.rife:raise ValueError('Supply --rife for a fresh pass')
    if cache is None and b['velocity']['active'] and not args.ino:raise ValueError('Supply --ino for a fresh pass')
    data,seq,trails=compose(action,b,array(sheet.read_bytes()),cache,args.rife,args.ino)
    data['inputs']=deps
    data['velocitySource']=cache['velocitySource'] if cache and not args.ino else deps['action']
    for tr in [data['track'],data['sparse']]:
        for i,x,y,*_ in tr:
            l,t,r,bottom=data['cels'][i]['bbox']
            assert 0<=144+x+l and 144+x+r<576 and 0<=244+y+t and 244+y+bottom<272
    cels=png(atlas(seq,data['columns']));fx=png(atlas(trails,data['columns']))
    items={'action.json':args.action.read_bytes(),'path.json':compact(sample_action(action)),
           'binding.json':args.binding.read_bytes(),
           b['sheet']:sheet.read_bytes(),'cels.png':cels,'velocity.png':fx,'track.json':compact(data),
           'motion.apng':transparent_motion(data,seq)}
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        work=Path(tmp)
        bundle(work/'archive.zip',items)
        if args.ffmpeg and not args.stage:raise ValueError('Supply the captured stage for the review movie')
        if args.stage:
            bg=scene(args.stage)
            preview=(ROOT/'review.template.html').read_text(encoding='utf-8')
            packed=dict(data=data,art=inline(cels),fx=inline(fx),scene=inline(png(np.array(bg))))
            (work/'page.html').write_text(preview.replace('/*DATA*/{}',compact(packed)),encoding='utf-8')
            if args.ffmpeg:movie(args.ffmpeg,work/'movie.mp4',bg,seq,trails,data)
        for f,ext in [('archive.zip','.zip'),('page.html','.html'),('movie.mp4','.mp4')]:
            if (work/f).is_file():(work/f).replace(Path(str(name)+ext))
    print('Built',name,'drawings',len(seq),'samples',len(data['track']),'flight',data['events'])
if __name__=='__main__':main()
