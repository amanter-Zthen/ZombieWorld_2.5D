"""Convert selected whole-pose drawings from two model sheets to a shared pixel grid."""
from pathlib import Path
import sys, json
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0,str(ROOT))
from process_pixels import nb3, forge, palette, digest

def measure(sheet):
    im=np.array(Image.open(HERE/'raw'/sheet).convert('RGB'))
    key=forge.measure_key(im)
    r,g,b=im.astype(int).transpose(2,0,1)
    mask=~((r>150)&(b>150)&(g<np.minimum(r,b)-65))
    print(sheet, im.shape, key)
    for y in range(2):
        for x in range(2):
            part=mask[y*512:y*512+512,x*512:x*512+512]
            ys,xs=np.where(part)
            print(y*2+x, (xs.min()+x*512,ys.min()+y*512,xs.max()+x*512,ys.max()+y*512), len(xs),
                  'edge',int(part[0].sum()+part[-1].sum()+part[:,0].sum()+part[:,-1].sum()))
    return im

def sample(arr, bounds, pitch, pal):
    x0,y0,x1,y1=bounds
    crop=arr[y0:y1,x0:x1]
    h,w=crop.shape[:2]
    gw,gh=round(w/pitch),round(h/pitch)
    cells,leak,_=nb3.sample_slot_virtual_grid(crop,w/gw,h/gh,0,gw,0,gh)
    rgba=nb3.remove_magenta_and_defringe(cells)
    key=forge.measure_key(arr)
    forge.drop_key_mixed(rgba,key)
    forge.remove_islands(rgba,6)
    r,g,b=rgba[...,:3].astype(int).transpose(2,0,1)
    spill=(np.minimum(r,b)-g>17)&(b>r-10)&(rgba[...,3]>0)
    rgba[spill,:3]=[15,14,20]
    sprite=forge.crop_to_figure(rgba)
    index=palette.map_to_palette(sprite[...,:3],pal,sprite[...,3]>0)
    return palette.render_indexed(index,pal),round(leak,3)

def palette_source():
    return np.array(Image.open(ROOT/'runs/hood-002/output/refined.png').convert('RGBA'))

if __name__=='__main__':
    for path in sorted((HERE/'raw').glob('*.jpeg')):
        measure(path.name)
