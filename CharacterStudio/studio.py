"""Offline single-pose build. CLI entry, deterministic receipts and explicit corrections."""
import argparse
import json
import re
import sys
import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, __version__ as pillow_version
from process_pixels import ROOT, LOCK, digest, extract, forge, nb3, measure, checks

def emit(data):
    return json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + "\n"

def save(path, data):
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_text(emit(data), encoding="utf-8")

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def local_name(s):
    if not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9_.-]*', s):
        raise ValueError("Expected one English filename or revision")
    return s

def inputs(name):
    run = ROOT / 'runs' / local_name(name)
    job = read(run/'receipt.json')
    if job['revision'] != name:
        raise ValueError("Run name and receipt disagree")
    profile = ROOT / 'profiles' / (local_name(job['profile'])+'.json')
    spec = read(profile)
    if spec['id'] != job['profile'] or spec['stage'] != 'static-review' or spec['key'] != '#ff00ff':
        raise ValueError('This build requires a static magenta profile')
    src = run/'source'/local_name(job['source'])
    ref = run/'input'/local_name(job['reference'])
    for path, key in [(src,'source_sha256'),(ref,'reference_sha256')]:
        if digest(path) != job[key]:
            raise ValueError(f"Changed {key}. Record a new run for new source art")
    return run, src, ref, spec, profile

def pixels(a):
    return hashlib.sha256(np.ascontiguousarray(a, dtype=np.uint8).tobytes()).hexdigest()

def support(a, s):
    """For a spread stance only. Measure contiguous sole pixels, not a shadow."""
    axis=s['axis']
    contacts=[]
    for offset,half in [(0,a[:,:axis,3]),(axis,a[:,axis:,3])]:
        rows=np.where(half>0)[0]
        if not len(rows):
            return dict(contacts=contacts, both_planted=False, delta=None)
        y=int(rows.max())
        x=np.flatnonzero(half[y])
        runs=np.split(x,np.where(np.diff(x)>1)[0]+1)
        spans=[[int(part[0])+offset,int(part[-1])+offset] for part in runs]
        contacts.append(dict(row=y,spans=spans,width=max(map(len,runs))))
    delta=abs(contacts[0]['row']-contacts[1]['row'])
    return dict(contacts=contacts,delta=delta,
                both_planted=(delta<=1 and min(c['width'] for c in contacts)>=4 and
                              max(c['row'] for c in contacts)==s['baseline']))

def validate(a, s, final=False):
    if a.ndim != 3 or a.shape[-1] != 4 or a.dtype != np.uint8:
        raise ValueError('Expected 8-bit RGBA')
    m = a[...,3] > 0
    if not m.any():
        raise ValueError('Empty sprite')
    size = s['cell']
    ys, xs = np.where(m)
    last = int(ys.max())
    left = m[:, :s['axis']]
    right = m[:, s['axis']:]
    groups = forge.components(m)
    def low(half):
        y = np.where(half)[0]
        return int(y.max()) if len(y) else None
    planted, far = low(left), low(right)
    r,g,b = a[...,:3].astype(int).transpose(2,0,1)
    fringe = int((m & (np.minimum(r,b)-g > s['spill_threshold']) & (b>=r-8)).sum())
    checks_run = [
        checks.no_semi_transparent(a), checks.palette_cap(a, s['palette_cap']),
        checks.transparent_background([a]), checks.equal_cells([a],(size,size)),
        checks.height(int(ys.max()-ys.min()+1), s['height'],1,'static profile','guard'),
        checks.feet_on_baseline([('near_boot_region',0,planted)],s['baseline']),
        ('second_boot_region', far is not None and s['baseline']-15<=far<=s['baseline'], str(far)),
        ('single_silhouette',len(groups)==1,f'{len(groups)} connected components'),
        ('chroma_spill',fringe==0,f'{fringe} suspect pixels'),
        ('bottom_row',last == s['baseline'],str(last)),
    ]
    weight=support(a,s)
    if final:
        checks_run.append(('grounded_guard',weight['both_planted'],str(weight)))
    failures = [k+': '+str(msg) for k,ok,msg in checks_run if not ok]
    if failures:
        raise ValueError(' | '.join(failures))
    return dict(rgba_sha256=pixels(a), opaque=int(m.sum()), colors=len(forge.palette_of(a)),
                bounds_inclusive=[int(xs.min()),int(ys.min()),int(xs.max()),last],
                feet_rows=[planted,far],support=weight,passed={k:str(msg) for k,ok,msg in checks_run})

def corrections(base, revised):
    if base.shape!=revised.shape:
        raise ValueError("Different dimensions")
    ys,xs=np.where(np.any(base!=revised,axis=2))
    if not len(xs):
        raise ValueError("No edits found")
    return dict(format='xy-rgba-v1', input_rgba=pixels(base), result_rgba=pixels(revised),
                edits=[[int(x),int(y),bytes(revised[y,x]).hex()] for y,x in zip(ys,xs)])

def apply_edits(base, patch):
    if patch["format"]!='xy-rgba-v1' or patch['input_rgba']!=pixels(base):
        raise ValueError('Patch is for a different base. Re-review against this extraction')
    out=base.copy()
    touched=set()
    for x,y,rgba in patch['edits']:
        if not (0<=x<out.shape[1] and 0<=y<out.shape[0] and (x,y) not in touched and re.fullmatch('[0-9a-f]{8}',rgba)):
            raise ValueError("Bad correction")
        touched.add((x,y))
        out[y,x]=list(bytes.fromhex(rgba))
    if pixels(out)!=patch['result_rgba']:
        raise ValueError("Patch result mismatch")
    return out

def compare(src, s):
    rgb,key=measure(src)
    trials={}
    for method in ['auto','lattice','walk']:
        try:
            opt={} if method=='auto' else {'period':rgb.shape[1]/s['sample_grid']}
            d=forge.snap_picture(rgb,method=method,colors=s['palette_cap'],**opt)
            a=d['sprite']
            forge.drop_key_mixed(a,key)
            forge.remove_islands(a,4)
            h,w=forge.crop_to_figure(a).shape[:2]
            trials['forge_'+method]=dict(height=h,width=w,method=d['method'],period=d['period'],
                                        height_in_range=abs(h-s['height'])<=1)
        except ValueError as exc:
            trials['forge_'+method]=dict(error=str(exc))
    for n in sorted({120,s['sample_grid']}):
        data,mix,_=nb3.sample_virtual_grid(src,n,n)
        a=nb3.remove_magenta_and_defringe(data)
        forge.drop_key_mixed(a,key)
        forge.remove_islands(a,4)
        h,w=forge.crop_to_figure(a).shape[:2]
        trials['nb3_'+str(n)]=dict(height=h,width=w,grid=n,mixed_cell_percent=round(mix,4),
                                   height_in_range=abs(h-s['height'])<=1)
    return dict(source_sha256=digest(src),selected='nb3_'+str(s['sample_grid']),trials=trials)

def build(name, verify=False, candidate=None):
    run,src,ref,s,profile=inputs(name)
    env={'python':sys.version.split()[0],'numpy':np.__version__,'Pillow':pillow_version}
    if env!=LOCK['offline_build']:
        raise ValueError(f'Wrong build environment for this lock: {env}')
    work=run/'output'
    base,diag=extract(src,s)
    validation={'base':validate(base,s)}
    images={'base':base}
    patchfile=run/'edits'/'pixels.json'
    incoming=None
    if candidate is not None:
        if patchfile.exists():
            raise ValueError("Revision already has edits. Use a fresh run")
        with Image.open(candidate) as im:
            if im.format!='PNG' or im.size!=(s['cell'],s['cell']):
                raise ValueError('Expected a native PNG candidate')
            revised=np.array(im.convert('RGBA'))
        revised[revised[...,3]==0]=0
        validate(revised,s,final=True)
        incoming=corrections(base,revised)
    patch=incoming or (read(patchfile) if patchfile.exists() else None)
    if patch is not None:
        refined=apply_edits(base,patch)
        validation['refined']=validate(refined,s,final=True)
        images['refined']=refined
    elif (work/'refined.png').exists():
        raise ValueError('Missing correction record for existing refined output')
    if incoming is not None:
        save(patchfile,incoming)
    sources=[src,ref,run/'receipt.json',run/'input/prompt.txt',profile,
             ROOT/'sources.lock.json',ROOT/'requirements.lock.txt',ROOT/'studio.py',ROOT/'process_pixels.py']
    if patch is not None:
        sources.append(patchfile)
    proof=dict(schema=1,run=name,lock=LOCK['revision'],env=env,stage=s['stage'],
               approval='pending', profile=s['id'], pivot=[s['axis'],s['baseline']],
               inputs={str(p.relative_to(ROOT).as_posix()):digest(p) for p in sources}, extraction=diag,
               changed_pixels=len(patch['edits']) if patch else 0,results=validation,files={})
    if not verify:
        work.mkdir(parents=True,exist_ok=True)
    for label,a in images.items():
        native=Image.fromarray(a)
        for suffix,img in [('',native),('@6x',native.resize((s['cell']*6,)*2,Image.Resampling.NEAREST))]:
            path=work/(label+suffix+'.png')
            if not verify:
                img.save(path)
            with Image.open(path) as actual:
                if actual.mode!='RGBA' or not np.array_equal(np.asarray(actual),np.asarray(img)):
                    raise ValueError(f'Saved output differs: {path.name}')
            proof['files'][path.name]=digest(path)
    if verify:
        if proof!=read(work/'proof.json'):
            raise ValueError('Stored proof and rebuild differ')
    else:
        save(work/'proof.json',proof)
    return proof

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('command', choices=['build','compare','record','verify'])
    cli.add_argument('run',nargs='?',default='hood-001')
    cli.add_argument('--candidate',type=Path)
    a=cli.parse_args()
    if (a.command=='record')!=(a.candidate is not None):
        cli.error('Only record takes a required --candidate <native.png>')
    if a.command=='compare':
        run,src,ref,s,_=inputs(a.run)
        report=compare(src,s)
        save(run/'review'/'trials.json',report)
        print(emit(report))
    else:
        d=build(a.run,a.command=='verify',a.candidate)
        print(a.command,a.run,[(key,len(val['passed']),val['colors']) for key,val in d['results'].items()],
              'edited pixels',d['changed_pixels'])

if __name__=='__main__':
    main()
