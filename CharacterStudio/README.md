# Character Studio · r1 · 23 December 2026

[Open the local comparison board](Studio.html) · [Source decisions](docs/Integration.md) · [Reference and stance](docs/ArtDirection.md) · [Team handoff](docs/Handoff.md) · [Pinned files](sources.lock.json) · [Game coordination](../Coordination/Dispatch.md)

The [recommended sprite](runs/hood-002/output/refined.png) is pending creator review. Compare the [model alternative](runs/hood-003/output/base.png) and [validation record](docs/Validation.md).

**Motion handoff.** [Research and selected methods](motion/README.md) · [Illustrative dash-to-launch plan](motion/intervals.json) · [Compatibility probe](motion/probe-result.json). Judge the whole action at play speed. A split trim line is acceptable. The static two-foot check applies to the guard alone. No automatic motion dependency was activated.

This is a production workspace for one grounded character still. The offline viewer opens directly. It includes a verified stage snapshot, no live data connection and no script from a third-party host. The scene view renders the sprite into a 48-pixel square, approximately 45 pixels of visible height, on a 360 by 100 crop, with optional separate shadows. The PNG art itself contains no ground or marker. Use the two previews to compare versions, inspect both boot edges, switch background and view native pixels.

## Asset lineage

| Revision | Parent → process | Retained evidence |
| --- | --- | --- |
| [001](runs/hood-001/receipt.json) | [Original reference](runs/hood-001/input/57ff2a799585fb63b380df0d7eeb1ff2.jpg) → isolate large fighter and costume | [Prompt](runs/hood-001/input/prompt.txt) · [Generated JPEG](runs/hood-001/source/flow.jpeg) · [Base PNG](runs/hood-001/output/base.png) · [Trial](runs/hood-001/review/trials.json) |
| [002](runs/hood-002/receipt.json) | 001 master → cooler grouped planes and separated clothing for the oblique camera | [Prompt](runs/hood-002/input/prompt.txt) · [Generated JPEG](runs/hood-002/source/flow.jpeg) · [Base PNG](runs/hood-002/output/base.png) · [Trial](runs/hood-002/review/trials.json) |
| [003](runs/hood-003/receipt.json) | 002 master → model redraw of the connected leg chain for a stationary guard | [Prompt](runs/hood-003/input/prompt.txt) · [Generated JPEG](runs/hood-003/source/flow.jpeg) · [Base PNG](runs/hood-003/output/base.png) · [Trial](runs/hood-003/review/trials.json) |
| Opus pixel corrections | 002 base → [1,218 local edits](runs/hood-002/edits/pixels.json) → [37-color native candidate](runs/hood-002/output/refined.png) | [002 proof](runs/hood-002/output/proof.json) · [003 proof](runs/hood-003/output/proof.json) |

The camera pass and the model's foot correction are separate outputs. Changes can be compared without redrawing the original or restarting a service. Current settings are a trial for this guard, not the final actor scale or a motion rig.

## Build and verification

Use the [locked environment](requirements.lock.txt) with CPython 3.11.9. No dependency install was required on the review machine. Run the following in this directory inside the normal disposable task scope. The commands are offline. Verification reconstructs native pixels in memory and checks the saved PNGs and proof.

```text
python -B studio.py compare hood-003
python -B studio.py build hood-003
python -B studio.py verify hood-003
python -B -m unittest discover -s tests -v
python -B make_review.py
```

Each job stores its exact input and original Flow download, the versioned local profile, edits when applicable and a proof of inputs, output file hashes, raw RGBA identity, masks, colors and contact. Generated 6x previews use nearest-neighbor scaling. The reproducible boundary begins with the original download. Sending a prompt again is a new generation.

## Run another experiment

1. Select a pose and define its intended scene, physical problem and identity constraints. Use the [prompt rationale](docs/ArtDirection.md). Start from a verified reference. In the signed-in T3 Flow sidebar, use Image, Nano Banana 3, square, 1K, one output. Test only the selected reference. Save the original download, not a screenshot. No API keys or account details belong in the project.
2. Register the downloaded file and prompt with [register.py](register.py). Use a fresh revision name. Add `--parent hood-002` only if the reference is exactly the saved 002 master. New source material starts another lineage.
3. Compare extraction methods on the same input. Inspect the native frame, edge contamination, palette, pose and actual stage scale. The [sample profile](profiles/hood-v1.json) uses a 128-cell grid, a measured local center offset of 46 and a baseline of 123. Clone and recalibrate the profile for a new frame layout. A magenta costume, airborne pose or multiple figures need another strategy.
4. The coordinator passes only the reference, master and native base into a separate artist folder. Record the approved-for-review pixel candidate once with `record`. This validates against the strict stance check, saves the explicit changed pixels, regenerates the proof and preserves the untouched base. A changed base blocks patch replay. A second correction needs another revision.
5. Run `verify` and preview both variants. The board shows the three reviewed runs and their recorded corrections. Add a chosen revision to the list in [make_review.py](make_review.py) to include another experiment. The review board can reuse its embedded background without the game directory.

```text
python -B register.py hood-004 --reference concept.jpg --source master.jpeg --prompt brief.txt --asset https://flow.google.com/project/PROJECT/edit/ASSET
python -B studio.py compare hood-004
python -B studio.py build hood-004
python -B studio.py record hood-004 --candidate artist/refined.png
python -B studio.py verify hood-004
```

## Boundaries

- [process_pixels.py](process_pixels.py) is the local adapter. [studio.py](studio.py) binds input hashes to the adapters, validation and correction history. The [source audit](sources.lock.json) explicitly separates reviewed files and selected files. Only the selected modules under [vendor](vendor) are used.
- Updating a tool means testing one new source pin against the same sample, comparing the full-resolution native outputs and saving a new recipe revision. Keep the previous lock and enabled modules together for recovery. See the [upgrade procedure](docs/Integration.md).
- The game would consume a reviewed transparent image and pivot information only. No script, dependency, metadata, camera, collision, service, story, workbench or gameplay setting has been added to the game. The board is a composition and review surface. Motion requires separate direction from the creator.
