"""Offline transition passes. All source cels are immutable.
RIFE v4.6 generates registered, palette-constrained candidates. Ino blurs selected
fast material on a separate layer. Neither dependency is needed during playback.
"""
import ctypes as ct
from pathlib import Path
import hashlib, io, json, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent))
from process_pixels import digest, forge, palette

def png(im):
    stream=io.BytesIO()
    Image.fromarray(im).save(stream,format='PNG')
    return stream.getvalue()

def array(blob):
    with Image.open(io.BytesIO(blob)) as im:
        return np.array(im.convert('RGBA'))

def bounds(im):
    y,x=np.where(im[...,3]>0)
    if x.size==0: raise ValueError('Empty cel')
    return [int(x.min()),int(y.min()),int(x.max()),int(y.max())]

def translate(im,dx,dy):
    dx,dy=round(dx),round(dy)
    h,w=im.shape[:2]
    l,t,r,b=bounds(im)
    if l+dx<0 or t+dy<0 or r+dx>=w or b+dy>=h:
        raise ValueError(('Clipping on registration',l,t,r,b,dx,dy))
    return np.roll(im,(dy,dx),axis=(0,1))

def blend_landmarks(a,b,q):
    return {s:np.rint((1-q)*np.asarray(a[s])+q*np.asarray(b[s])).astype(int).tolist()
            for s in ['hip','head','feet','hands','hem']}

def shift_landmarks(m,dx,dy):
    return {s:(np.asarray(p)+[dx,dy]).tolist() for s,p in m.items()}

class Rife:
    def __init__(self,folder,pal):
        self.tool=Path(folder).resolve(strict=True)
        # Reuse the studio's existing verified portable release.
        pins=json.loads((ROOT/'jump-01/raw/rife/receipt.json').read_text())['files']
        for f,expected in pins.items():
            if digest(self.tool/f)!=expected:raise ValueError('Unexpected RIFE file '+f)
        self.pal=pal

    def infer(self,first,second,a,b,q,air,floor,contactInset=0):
        # Airborne inputs share a pelvic pivot. On the ground the foot plane
        # stays fixed, including the blank cells below it.
        marks=blend_landmarks(a,b,q)
        h,w=first.shape[:2]
        pad=32
        bg=np.array([0,255,0],dtype=np.uint8)
        def encode(im,anchor):
            rgba=np.pad(im,((pad,pad),(pad,pad),(0,0)))
            if air:
                dx,dy=np.subtract(marks['hip'],anchor['hip'])
                rgba=translate(rgba,int(dx),int(dy))
            rgb=np.where(rgba[...,3,None]>0,rgba[...,:3],bg)
            return Image.fromarray(np.repeat(np.repeat(rgb,2,0),2,1))
        with tempfile.TemporaryDirectory(prefix='cel-') as tmp:
            d=Path(tmp)
            encode(first,a).save(d/'a.png')
            encode(second,b).save(d/'b.png')
            r=subprocess.run([str(self.tool/'rife-ncnn-vulkan.exe'),
              '-0',str(d/'a.png'),'-1',str(d/'b.png'),'-o',str(d/'m.png'),
              '-s',str(q),'-m','rife-v4.6','-g','-1','-j','1:1:1'],
              cwd=self.tool,capture_output=True,timeout=35)
            if r.returncode or not (d/'m.png').is_file():raise RuntimeError(r.stderr[-280:])
            with Image.open(d/'m.png') as im:
                rgb=np.asarray(im.convert('RGB'),dtype=float)
        r,g,b=rgb.transpose(2,0,1)
        # Solve the green matte before averaging subcells and indexing in OKLab.
        alpha=np.clip(1-(g-np.maximum(r,b)-4)/250,0,1)
        unkeyed=rgb-(1-alpha[...,None])*bg
        H,W=h+2*pad,w+2*pad
        area=alpha.reshape(H,2,W,2).sum((1,3))
        rgb=unkeyed.reshape(H,2,W,2,3).sum((1,3))/np.maximum(.1,area[...,None])
        idx=palette.map_to_palette(np.rint(rgb).clip(0,255).astype(np.uint8),self.pal,area>=2.12)
        pic=palette.render_indexed(idx,self.pal)
        forge.remove_islands(pic,6)
        border=np.ones((H,W),bool)
        border[pad:-pad,pad:-pad]=False
        if pic[...,3][border].any():raise ValueError('Interpolated silhouette crosses the cell')
        pic=pic[pad:-pad,pad:-pad].copy()
        if not air:
            # Quantization can add or lose one row. Do not let this turn into a floating foot.
            dy=floor-contactInset-bounds(pic)[3]
            pic=translate(pic,0,dy)
            marks=shift_landmarks(marks,0,dy)
        return pic,marks

class Ino:
    SHA='dd7be91549a52fab7d7e3a7aba1c76a473385c535e3fde017fcca647e5f72a1c'
    def __init__(self,file):
        if digest(Path(file))!=self.SHA:raise ValueError('Unexpected local Ino bridge')
        self.fn=ct.CDLL(str(Path(file).resolve())).paint
        self.fn.argtypes=[ct.c_void_p,ct.c_void_p,ct.c_int,ct.c_int]+4*[ct.c_double]

    def ink(self,im,marks,prev,world_delta,dt,params,floor):
        # Subtract the head region and bottom contact strip before sampling.
        # A velocity threshold makes an extended pose or motionless hold sharp.
        h,w=im.shape[:2]; y,x=np.ogrid[:h,:w]
        head=marks['head']
        exclusion=((x-head[0])**2+(y-head[1])**2<17**2)|(y>=floor-5)
        result=np.zeros_like(im)
        for label,radius in params['zones'].items():
            pos=np.atleast_2d(marks[label])
            prevpos=np.atleast_2d(prev[label])
            for p,last in zip(pos,prevpos):
                dx,dy=(p-last+world_delta)*2/max(dt,2)
                magnitude=np.hypot(dx,dy)
                if magnitude<params['minSpeed']:continue
                length=min(params['maxLength'],magnitude*params['shutter'])
                dx,dy=dx*length/magnitude,dy*length/magnitude
                select=((x-p[0])**2+(y-p[1])**2<=radius**2)&~exclusion
                region=np.zeros_like(im)
                region[select]=im[select]
                src=np.ascontiguousarray(region[:,:,[2,1,0,3]])
                dst=np.zeros_like(src)
                if self.fn(src.ctypes.data,dst.ctypes.data,h,w,dx,dy,1.,1.0):
                    raise RuntimeError('Ino filter error')
                pick=dst[:,:,3]>result[:,:,3]
                result[pick]=dst[...,[2,1,0,3]][pick]
        coverage=result[:,:,3].astype(float)
        result[:,:,:3]=np.rint(result[:,:,:3]*255./np.maximum(1,coverage[...,None])).clip(0,255).astype(np.uint8)
        result[exclusion|(coverage<7)|(im[:,:,3]>0)]=0
        return result
