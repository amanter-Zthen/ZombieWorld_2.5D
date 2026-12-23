"""Optional reference experiment. The cached outputs are sufficient for normal playback."""
import argparse, hashlib, json, subprocess, time
from pathlib import Path
from PIL import Image
import numpy as np
from prepare import HERE, load, forge, digest

FILES={
    'rife-ncnn-vulkan.exe':'4b970319db2814c82b15fceed8193151560a676a9eb63f20d4877be77b98f44f',
    'vcomp140.dll':'54fe6b087528b33c2969143d811eb62f1bd49071d37de9db0745fc079764d698',
    'rife-v4.6/flownet.bin':'f334ed2260149ce0188a6dcf049844e8b0cdd912e01cbcfb63553157d2508958',
    'rife-v4.6/flownet.param':'28df14d57a225725ee5386f52eba422488450d37c9f40800ed4f62e8ba846692'
}
def run(tool):
    for fn,pin in FILES.items():
        if digest(tool/fn)!=pin: raise ValueError('RIFE file differs from reviewed release: '+fn)
    out=HERE/'raw/rife'
    out.mkdir(exist_ok=True)
    specs=json.loads((HERE/'anchors.json').read_text())
    poses=load()
    record={'package':'https://github.com/nihui/rife-ncnn-vulkan/releases/tag/20221029',
            'sha256_zip':'d8e4d772d26cd8006ef0ad0bc82eb191b53c68677d1ae2f42506d74cbbbea606',
            'files':FILES, 'network':'rife-v4.6','device':'cpu','fraction':0.5,'comparisons':[]}
    for n in ('guard','key0','key1','key2','key3'):
        p=poses[n];x,y=specs[n]
        a=np.zeros((192,192,4),dtype=np.uint8)
        a[96-y:96-y+p.shape[0],96-x:96-x+p.shape[1]]=p
        Image.fromarray(forge.enlarge(a,2,(255,0,255))).save(out/(n+'.png'))
    for i,(a,b) in enumerate(specs['pairs']):
        dest=out/f'half{i}.png'
        args=[str(tool/'rife-ncnn-vulkan.exe'),'-0',str(out/(a+'.png')),'-1',str(out/(b+'.png')),
              '-m','rife-v4.6','-g','-1','-j','1:1:1','-o',str(dest)]
        start=time.monotonic()
        r=subprocess.run(args,cwd=tool,timeout=30,capture_output=True)
        if r.returncode or not dest.is_file():
            raise RuntimeError((r.returncode,r.stderr[-800:]))
        elapsed=round(time.monotonic()-start,3)
        with Image.open(dest) as im:
            assert im.size==(384,384)
            im.verify()
        print(a,b,elapsed,digest(dest),flush=True)
        record['comparisons'].append({'inputs':[a,b],'time_s':elapsed,'out':dest.name,'hash':digest(dest)})
    (out/'receipt.json').write_text(json.dumps(record,indent=2)+'\n')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('portable_release_directory',type=Path)
    run(p.parse_args().portable_release_directory.resolve())
