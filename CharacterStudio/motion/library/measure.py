"""Measure the two public JefeGom jump previews. Store observations, never source art."""
from hashlib import sha256
from pathlib import Path
from PIL import Image, ImageSequence
import json,sys
import numpy as np

ROOT=Path(__file__).resolve().parent
clips=[
('https://img.itch.zone/aW1nLzMxODIzODY5LmdpZg==/original/Ti%2F1Y8.gif',
 '43b20c0ce63b07f139c8cc93a523d519c7a4a4da68bf79765e58b6246f598802',[22,176,51]),
('https://img.itch.zone/aW1nLzMxODIzOTc4LmdpZg==/original/v9%2FfTL.gif',
 '105b84ab2b7b68a9b97f2d0bb2f5e69ffb0166615cd81b616a77a038baa22478',[20,160,46])]
def measure(path,config):
    url,sha,dark=config
    assert sha256(path.read_bytes()).hexdigest()==sha
    with Image.open(path) as im:
        feet=[];head=[];exposure=[]
        for f in ImageSequence.Iterator(im):
            a=np.asarray(f.convert('RGB'))
            def rows(color):
                return np.nonzero(np.all(a==color,axis=2))[0]
            feet.append(int(max(rows([156,219,67]).max(),rows(dark).max())))
            head.append(int(round(rows([250,106,10]).mean())))
            exposure.append(f.info['duration'])
    heights=[feet[0]-y for y in feet]
    lift=next(i for i,v in enumerate(heights) if v>0)
    land=next(i for i in range(lift+1,len(heights)) if heights[i]==heights[-1])
    return dict(url=url,sha256=sha,count=len(feet),exposure_ms=exposure,
                head_up=[head[0]-y for y in head],sole_up=heights,
                air_start=lift,apex=int(np.argmax(heights)),contact=land,
                air_ms=sum(exposure[lift:land]))
if __name__=='__main__':
    records=[measure(Path(src),config) for src,config in zip(sys.argv[1:],clips,strict=True)]
    assert records[0]['sole_up'][-1]==0 and records[1]['sole_up'][-1]<0
    (ROOT/'timing.json').write_text(json.dumps(records,indent=2)+'\n')
    for record in records:print(record['count'],record['air_start'],record['apex'],record['contact'],record['air_ms'])
