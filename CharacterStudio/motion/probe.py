"""Compatibility probes only. No artist frames or model inference are produced."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile

import numpy as np
from PIL import Image

HERE=Path(__file__).resolve().parent

def load_tool(source,name):
    file=source/'scripts'/(name+'.py')
    pin=json.loads((HERE/'candidates.lock.json').read_text(encoding='utf-8'))
    expected=pin['repositories']['2dimg2motion']['examined']['scripts/'+file.name]
    if hashlib.sha256(file.read_bytes()).hexdigest()!=expected:
        raise ValueError('Unverified research script')
    spec=importlib.util.spec_from_file_location(name,file)
    module=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

def probe(source):
    std=load_tool(source,'standardize_baseline')
    validate=load_tool(source,'validate_14frame_pattern')
    art=HERE.parent/'runs/hood-002/output/refined.png'
    with tempfile.TemporaryDirectory(dir=HERE) as tmp:
        folder=Path(tmp)
        still=folder/'working.png'
        rep=std.standardize(art,still,subject_max=360,margin_ratio=.65,white_threshold=248)
        a=np.asarray(Image.open(still))
        result={'target':'hood-002/refined.png','native_rgba_size':list(Image.open(art).size),
                'standardized_size':rep['standardCanvasSize'],'non_binary_after_resize':int(((a[:,:,3]>0)&(a[:,:,3]<255)).sum())}
        k=folder/'key'; f=folder/'full'; k.mkdir(); f.mkdir()
        # Use only tiny synthetic opaque rectangles on empty images to isolate the floor rule.
        # There is deliberately no GIF. The probe ignores the missing preview message.
        def mark(i,y):
            fixture=Image.new('RGBA',(20,20))
            fixture.paste((25+i,34,44,255),(5,y,14,y+6))
            fixture.save(f/f'probe_{i:02d}.png')
        for i in range(14):
            mark(i,11)
        (f/'probe_13.png').write_bytes((f/'probe_00.png').read_bytes())
        for i in validate.KEY_INDICES:
            (k/f'probe_{i:02d}.png').write_bytes((f/f'probe_{i:02d}.png').read_bytes())
        def problems():
            return [msg.split(':')[0] for msg in validate.validate_pattern(
                baseline=f/'probe_00.png',keyframes_dir=k,fullframes_dir=f,preview=folder/'unused.gif',prefix='probe')
                if not msg.startswith('missing file:')]
        result['grounded_fixture_errors_excluding_missing_preview']=problems()
        mark(6,7)
        result['lifted_fixture_errors_excluding_missing_preview']=problems()
        result['same_alpha_different_rgb_treated_equal']=bool(validate._pixel_equal(
            Image.new('RGBA',(2,2),(255,0,0,255)),Image.new('RGBA',(2,2),(0,255,0,255))))
        assert result['grounded_fixture_errors_excluding_missing_preview']==[]
        assert result['lifted_fixture_errors_excluding_missing_preview']==['unstable foot baseline']
        assert result['non_binary_after_resize']>0
        return result

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path,help='Read-only, exact upstream 2dimg2motion checkout')
    got=probe(parser.parse_args().source)
    print(json.dumps(got,indent=2))
