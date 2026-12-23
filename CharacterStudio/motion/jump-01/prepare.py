"""Prepare aligned, original reference poses for the jump comparison."""
from pathlib import Path
import json,sys
from PIL import Image
import numpy as np
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'dash-01'))
from extract import sample, palette_source, forge, digest, palette, nb3

def load():
    pal=forge.palette_of(palette_source())
    figures={'guard':forge.crop_to_figure(palette_source())}
    for n,filename in [('key','jump.jpeg'),('mid','jumpbridge.jpeg')]:
        raw=np.asarray(Image.open(HERE/'raw'/filename).convert('RGB'))
        assert raw.shape==(1024,1024,3)
        for i in range(4):
            x,y=i%2*512,i//2*512
            figures[n+str(i)]=sample(raw,(x,y,x+512,y+512),4,pal)[0]
    return figures

if __name__=='__main__':
    poses=load()
    out=HERE/'review'
    plate=np.zeros((256,512,4),dtype=np.uint8)
    for i in range(8):
        pose=poses[('key' if i<4 else 'mid')+str(i%4)]
        h,w=pose.shape[:2]
        x=i%4*128
        y=(i//4)*128
        plate[y:y+h,x:x+w]=pose
    Image.fromarray(forge.enlarge(plate,2,(206,217,222))).save(out/'source-poses.png')
