# refined.png review

Hand-placed pixel edits on base.png. No resampling, scaling or generation. Inputs unchanged.

## Ground contact (zero-based)

| Boot | Contact row | Support span | Base.png |
| --- | --- | --- | --- |
| Screen-left | y=123 | x=33-41, 9 px continuous | y=123, x=34-41 |
| Screen-right | y=122 | heel x=83-87 (5 px) and ball x=90-98 (9 px), 2 px arch gap | y=117, x=92-98 only |

The 1 px difference is deliberate: it suggests slight depth on the oblique lane. The whole-sprite pixel centroid is x=63.1, between the boots.

## Changes

- Right leg: redrawn from the thigh down. Lower bent knee, lit shin, diagonal calf folds, gathered cuff, laced shaft, separate heel and ball. The hips and body were not moved or stretched.
- Left leg: knee pushed forward up to 3 px with a crease behind it. Pocket flap and body, cuff, laces and toe cap redrawn.
- Face: nose tip, 3 px mouth, chin and jaw clarified. Eyes stay in hood shadow.
- Hands: finger gaps are now tapered lines. Pose kept.
- Cloth: continuous hood, front-edge and hem trim. Restrained planes on shoulder, forearms, coat tail, thighs and knees.
- Purple and magenta edge spill removed.

## Checks

- 128x128, alpha 0/255 only, transparent border, one connected figure.
- 37 colours, all from base.png. Height 120 px, y=4-123.
- Silhouette unchanged above y=64. Legs stay open: 25 px apart at y=92, 39 px at y=110.
- Viewed at 1x, enlarged, and about 45 px high on three blue-gray test tones, with area and nearest reduction.

## Limits

- At 45 px the stance, face, hands, shirt and hem read. The mouth, laces and individual fingers do not.
- Nearest reduction breaks the thin trim into dots; area reduction is cleaner.
- The left boot faces the viewer more than the right, as in the concept, so its support span is shorter.
- The asphalt tones were my own approximations. Not tested in the real scene.
