"""Re-time the artist's jump with measured spacing and make an offline review board."""
from experiment import HERE, OUT, GROUND, cells, atlas, report, json, digest, Image, np, poses, palette_source, forge
import hashlib,base64

LIB=HERE.parent/'library'
A=HERE/'artist'
read=lambda f:json.loads(f.read_text(encoding='utf-8'))
guides=read(LIB/'guides.json')['clips']
timing=read(LIB/'timing.json')[0]
hero=read(A/'jump.json')
source=np.asarray(Image.open(A/'jump.png').convert('RGBA'))
assert source.shape==(1280,1536,4)
assert hero['hz']==120 and hero['floor']==GROUND and hero['cell']==[192,256] and hero['columns']==8
frames=cells(source,len(hero['frames']),8)
assert len(frames)==36
assert sum(f['ticks'] for f in hero['frames'])==131
assert np.array_equal(frames[0],frames[-1])
assert np.array_equal(frames[0][108:236,32:160],palette_source())
for i in range(4):
    assert np.array_equal(np.asarray(Image.open(A/f'key{i}.png').convert('RGBA')),poses[f'key{i}'])
assert np.array_equal(np.asarray(Image.open(A/'guard.png').convert('RGBA')),palette_source())
assert len(forge.palette_of(source))==37

def check(seq,events):
    foot=[]
    for j,a in enumerate(seq):
        assert set(np.unique(a[:,:,3]))=={0,255}
        x,y,r,b=report(a)['bounds']
        assert 0<x<r<191 and 0<y<b<=GROUND
        if j<8 or j>=24:
            assert b==GROUND
            planted=np.nonzero(a[GROUND,:,3])[0]
            assert list(planted)==list(range(69 if j==7 else 65,74))
        foot.append(GROUND-b)
    assert all(foot[i] for i in range(8,24))
    assert foot[:17]==sorted(foot[:17]) and foot[16:]==sorted(foot[16:],reverse=True)
    return {'air_ticks':sum(x['ticks'] for x in events[8:24]),'height_px':max(foot),
            'sole_clearance_px':foot,'duration':sum(x['ticks'] for x in events)}
orig=check(frames,hero['frames'])
assert orig['air_ticks']==44 and orig['height_px']==87

# A game exposure sheet. Preserve a fast push, let the tuck read and finish recovery early.
# The equal-level 2D reference sends the soles back to the original support plane.
assert timing['sole_up'][-1]==0
track=guides['Jump_Full_Short']
toe=np.array([max(p['toes.r'][1],p['toes.l'][1]) for p in track])
contact=next(i for i in range(int(toe.argmin()),len(toe)) if toe[i]>-.01)
compression=max(range(contact,contact+5),key=lambda i:track[i]['chest'][1])
assert (contact,compression)==(21,22)
# The projected chest hits its lowest station one 30 Hz sample after the toes plant.
lag=(compression-contact)*4
ticks=[8, 2,2,3,3,4,2,2, 2,2,3,3,3,3,4,5,6,5,4,4,3,3,3,3,
       2,lag-2,4,3,3,3,3,3,3,3,3,6]
assert len(ticks)==len(frames) and sum(ticks)==120
path=np.array(timing['sole_up'],float)
apex=timing['apex']
xp=np.cumsum([0]+timing['exposure_ms'][:-1])
t=np.cumsum([0]+ticks[:-1])
# Preserve the original acting. Only integer whole-cel translations are allowed.
seq=[];events=[]
for i,(f,n) in enumerate(zip(frames,ticks)):
    dy=0
    if 8<=i<24:
        target=np.interp(t[i],[t[7],t[16],t[24]],xp[[timing['air_start']-1,apex,timing['contact']]])
        profile=87*np.interp(target,xp,path)/path.max()
        dy=round(.35*(orig['sole_clearance_px'][i]-profile))
    new=np.roll(f,dy,axis=0)
    if dy:assert not (new[:dy] if dy>0 else new[dy:])[...,3].any()
    seq.append(new)
    events.append(dict(name=hero['frames'][i]['name'],artist_cell=i,ticks=n,shift_y=dy,**report(new)))
done=check(seq,events)
assert done['air_ticks']==56 and done['duration']==120
Image.fromarray(atlas(seq,8)).save(OUT/'jump.png')
assert np.array_equal(np.asarray(Image.open(OUT/'jump.png')),atlas(seq,8))
meta=dict(cell=[192,256],columns=8,floor=GROUND,hz=120,frames=events,
          atlas_sha256=digest(OUT/'jump.png'),total_ticks=120,
          first_air_tick=int(t[8]),contact_tick=int(t[24]),compression_delay=lag,
          artist=orig,edit=done,inputs={str(f.relative_to(HERE.parent).as_posix()):digest(f) for f in [
            A/'jump.png',A/'jump.json',LIB/'timing.json',LIB/'guides.json',HERE/'cut.py']})
(OUT/'jump.json').write_text(json.dumps(meta,indent=2)+'\n')
print('Artist',orig,'\nCut',done,'\nShifts',[e['shift_y'] for e in events[8:24]])
def pack(name,path):
    src=read(path/(name+'.json'))
    packed=[]
    for f in cells(np.asarray(Image.open(path/(name+'.png'))),len(src['frames']),src['columns']):
        packed.append(GROUND-report(f)['bottom'])
    return dict(columns=src['columns'],ticks=[x['ticks'] for x in src['frames']],lift=packed,
                png=base64.b64encode((path/(name+'.png')).read_bytes()).decode())
if (HERE/'player.html').exists():
    board=(HERE/'player.html').read_text(encoding='utf-8')
    stage=(HERE.parents[1]/'Studio.html').read_text(encoding='utf-8').split('/*STAGE_START*/',1)[1].split('/*STAGE_END*/',1)[0]
    assert hashlib.sha256(stage.encode()).hexdigest()=='543d884aa5a34ba8100065aa2a1d98de10ea2db783d5aafd5f43e52189f9d52a'
    payload={'mix':pack('jump',OUT),'opus':pack('jump',A),'banana':pack('banana',OUT),'rife':pack('rife',OUT)}
    board=board.replace('/*STREET*/',stage).replace('/*CLIPS*/{}',json.dumps(payload)).replace('/*RIG*/{}',json.dumps(guides,separators=(',',':')))
    (HERE/'Jump.html').write_text(board,encoding='utf-8')
