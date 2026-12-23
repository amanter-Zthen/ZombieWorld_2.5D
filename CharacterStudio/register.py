"""Register a manually downloaded, single-reference Flow still without network access."""
import argparse
from pathlib import Path
import shutil
from datetime import date
from PIL import Image
from studio import ROOT, local_name, digest, read, save, measure

def register(name, reference, source, prompt, profile, parent, asset, session_date):
    root=ROOT/'runs'/local_name(name)
    if root.exists():
        raise ValueError('Revision already exists')
    s=read(ROOT/'profiles'/(local_name(profile)+'.json'))
    if s['id']!=profile or s['stage']!='static-review':
        raise ValueError('Wrong profile')
    if parent:
        previous=ROOT/'runs'/local_name(parent)
        record=read(previous/'receipt.json')
        actual=previous/'source'/local_name(record['source'])
        if digest(actual)!=record['source_sha256'] or digest(reference)!=record['source_sha256']:
            raise ValueError('The selected reference is not the recorded parent master')
    if not asset.startswith("https://flow.google.com/project/") or '?' in asset or '#' in asset:
        raise ValueError('Give only a Flow project or asset link, without query or fragment')
    text=prompt.read_text(encoding='utf-8').strip()
    if not text:
        raise ValueError('A saved prompt is required')
    def extension(path):
        with Image.open(path) as image:
            suffix={'PNG':'.png','JPEG':'.jpeg','WEBP':'.webp'}[image.format]
            image.verify()
            return suffix
    ref='concept'+extension(reference)
    master='flow'+extension(source)
    rgb,_=measure(source)
    if rgb.shape[0]!=1024 or s['resolution']!='1K':
        raise ValueError('This profile expects an original 1024-square source')
    job=dict(revision=name,profile=profile,reference=ref,source=master,
             reference_sha256=digest(reference),source_sha256=digest(source),
             generation=dict(date=date.fromisoformat(session_date).isoformat(),
                             route='Google Flow in T3 browser',model=s['model'],mode='image',
                             ratio=s['aspect'],resolution=s['resolution'],count=s['count'],job=asset))
    if parent:
        job['parent']=parent
    root.mkdir()
    for folder in ['input','source','review']:
        (root/folder).mkdir()
    shutil.copyfile(reference,root/'input'/ref)
    shutil.copyfile(source,root/'source'/master)
    shutil.copyfile(prompt,root/'input/prompt.txt')
    save(root/'receipt.json',job)
    return root

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('name')
    for opt in ['reference','source','prompt']:
        p.add_argument('--'+opt,type=Path,required=True)
    p.add_argument('--profile',default='hood-v1')
    p.add_argument('--parent')
    p.add_argument('--asset',required=True)
    p.add_argument('--session-date',default=date.today().isoformat())
    args=p.parse_args()
    print(register(**vars(args)))
