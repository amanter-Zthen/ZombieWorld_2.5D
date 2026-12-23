"""Offline extraction adapters. Read only the pinned local subset, never an installed skill."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def verify_sources():
    lock = json.loads((ROOT / 'sources.lock.json').read_text(encoding='utf-8'))
    for project, spec in lock['repositories'].items():
        for name, expected in spec['selected'].items():
            if digest(ROOT / 'vendor' / project / name) != expected:
                raise ValueError(f'Vendor mismatch: {project}/{name}')
    return lock

LOCK = verify_sources()
sys.path[:0] = [str(ROOT / "vendor" / p) for p in [
    "agent-sprite-forge/shared", "nb3-pixel-character-craft/tools",
    "pixelbanana-skills/pixelbanana/lab", "dotomata/src/dotomata"
]]
import forge_pixelgrid as forge
import extract_nb3_strip as nb3
from pxlab import palette, canvas
import checks

def measure(src):
    with Image.open(src) as im:
        if im.width != im.height or im.width < 512 or im.width > 4096:
            raise ValueError("Expected a square full-resolution Flow image")
        rgb = np.array(im.convert("RGB"))
    key = forge.measure_key(rgb)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:,0], rgb[:,-1]]).astype(float)
    if np.linalg.norm(key - [255,0,255]) > 30 or np.mean(np.linalg.norm(border - key, axis=1) > 50) > 0.01:
        raise ValueError("Invalid magenta field or subject cut off")
    return rgb, key

def clean(key, out, spec):
    # This character has no violet accents. Flag only key-contaminated clusters.
    info = forge.drop_key_mixed(out, key)
    info["dust"] = forge.remove_islands(out, 4)
    mask = out[...,3] > 0
    if not mask.any():
        raise ValueError("Empty subject")
    r,g,b = out[...,:3].astype(int).transpose(2,0,1)
    spill = mask & (np.minimum(r,b)-g > spec["spill_threshold"]) & (b >= r-8)
    info["neutralized"] = int(spill.sum())
    if spill.any():
        out[spill,:3] = spec["outline_rgb"]
    box = forge.crop_to_figure(out)
    height, width = box.shape[:2]
    size, floor = spec["cell"], spec["baseline"]
    left = spec["axis"] - spec["figure_axis"]
    top = floor - height + 1
    if min(top, left, size-left-width, size-floor-1) < 1:
        raise ValueError("Review crop and anchor. No clipping or rescaling allowed")
    frame = np.zeros((size,size,4),dtype=np.uint8)
    frame[top:top+height, left:left+width] = box
    info["bounds_xywh"] = [left,top,width,height]
    return frame, info

def extract(src, spec):
    rgb, key = measure(src)
    grid = spec['sample_grid']
    data, mix, score = nb3.sample_virtual_grid(src, grid, grid)
    isolated = nb3.remove_magenta_and_defringe(data)
    if any(edge.any() for edge in (isolated[0,:,3], isolated[-1,:,3], isolated[:,0,3], isolated[:,-1,3])):
        raise ValueError("Subject touches the sampled edge")
    frame, log = clean(key, isolated, spec)
    pal, idx = palette.reduce_colors(frame[...,:3],frame[...,3]>0,max_colors=spec['palette_cap'],
                                      merge_de=1.7,protect_de=0,seed=0)
    output = palette.render_indexed(idx, pal)
    log.update(background=key.astype(int).tolist(), source_px=list(rgb.shape[:2][::-1]),
               pitch=canvas.cell_px(grid, rgb.shape[1]), mixed_cell_percent=round(mix,4),
               phase_score=round(score,4), palette_count=len(pal))
    return output, log
