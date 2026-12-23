# Character Studio · dependency decisions · r1 · 2026-12-23

[Studio](../README.md) · [Source lock](../sources.lock.json) · [Measured trials](../runs/hood-001/review/trials.json) · [Run receipt](../runs/hood-001/receipt.json)

## Where work happens

| Boundary | Responsible party | Input and result |
| --- | --- | --- |
| Character brief | Creator | The supplied concept sheet is the visual authority. The single large pose is the geometry and costume target. |
| Source image | Coordinator, Google Flow sidebar | Attach only the designated reference. Save one unmodified frame, settings, prompt, receipt and file digests in a new run. Credentials and browser automation stay out of the build. |
| Native extraction | Coordinator, local offline tools | Sample RGB cells, key the background once, handle edge spill, align to a measured pivot, reduce colors once and validate. Preserve the first clean base. |
| Pixel finish | Opus, separate study directory | Read the reference, generated source and verified native base. Edit a bounded set of pixel clusters. Review the face, hands, hood, jacket panels and footwear on both light and dark grounds. Deliver a separate candidate. |
| Review and reproducibility | Coordinator | Validate candidate, bind an XY edit list to exact base pixels and reapply it on rebuild. Offer the native frame, magnification and differences for review. |
| Release | Creator | Visual approval is pending. Keep the game, studio inputs and generated review board separate. Only approved artwork and pivot data may later pass into a game adapter. |

The existing city workbench has its own allowlisted game registry, replay gate and module history. Its renderer draws a mannequin and the game uses a ground footprint. The proposed pivot below belongs to a static sprite cell and does not change that footprint. Studio code, Python libraries, Flow and model services add zero dependencies to that game. No production engine was selected.

## Source inspection and reuse

The six Git trees were read through the GitHub API. Seventy-two selected files were fetched from commit URLs, their Git blob identities checked, and their SHA-256 values saved under `reviewed_files`. These are scoped source reviews. Only the files in each `selected` map are shipped as vendor code or notices. The initial trial uses seven Python files plus four notices. The roles below describe the selected subset, not a claim that the complete applications were installed or tested.

| Upstream, review revision | Examined and used | Boundary or reason to defer |
| --- | --- | --- |
| [Agent Sprite Forge 0.7.0](https://github.com/0x0funky/agent-sprite-forge/tree/7c9266a681eb78b0061fe3a497274b4576acf71a) · MIT | [forge_pixelgrid.py](https://github.com/0x0funky/agent-sprite-forge/blob/7c9266a681eb78b0061fe3a497274b4576acf71a/shared/forge_pixelgrid.py) measures the key, removes islands, cleans boundary cells and finds connected components. Ran auto, forced lattice and forced walk extraction as controls. | Keep automatic grid estimation diagnostic for this input. Omit generation, motion, head locking, FX and map skills. This NumPy module does not need the full suite or SciPy. |
| [NB3 Pixel Character Craft](https://github.com/cayden970207/nb3-pixel-character-craft/tree/519beae0b306bdc26e19b371b8ad16fd8456d641) · V3 README | [extract_nb3_strip.py](https://github.com/cayden970207/nb3-pixel-character-craft/blob/519beae0b306bdc26e19b371b8ad16fd8456d641/tools/extract_nb3_strip.py) supplies grid phase search, nine inner samples per cell, magenta flood fill and fringe removal. We tested the square single-image lower-level functions. | Tools and docs are MIT. The [asset grant](https://github.com/cayden970207/nb3-pixel-character-craft/blob/519beae0b306bdc26e19b371b8ad16fd8456d641/LICENSE) names mannequins and samples as CC0. No bundled art is used. The supplied strip slots, chibi ratios and rigid head stabilizer do not define this character. |
| [PixelBanana Skills](https://github.com/pkid9212/pixelbanana-skills/tree/ee772464eb9613e5959b90319d8e694ddd91b6a6) · MIT | [pxlab](https://github.com/pkid9212/pixelbanana-skills/tree/ee772464eb9613e5959b90319d8e694ddd91b6a6/pixelbanana/lab/pxlab) supplies cell pitch and deterministic OKLab quantization and remapping. Pillow and NumPy suffice for this subset. | The tested input used one creator reference and a flat key. No browser extension, sample axe, checkerboard upload, video or alternate account flow. Preserve palette mapping as a candidate for later frames. |
| [Dotomata 0.2.0](https://github.com/zeikar/dotomata/tree/4bf5bb62ed41b515979cba0a406d26d1c14da35a) · MIT code | [checks.py](https://github.com/zeikar/dotomata/blob/4bf5bb62ed41b515979cba0a406d26d1c14da35a/src/dotomata/checks.py) is a standalone NumPy module. We call its six grounded checks. The project owns edit replay and four additional checks. | The [whole package](https://github.com/zeikar/dotomata/blob/4bf5bb62ed41b515979cba0a406d26d1c14da35a/pyproject.toml) pins Python 3.12, Pillow 12.3.0 and NumPy 2.5.4. Avoid mixing it into Python 3.11. No optional game artwork or parts rig is imported. |
| [PerfectPixel Studio](https://github.com/gykim80/perfectpixel-studio/tree/a1385cc99eb4b6983c945adb8cca7b2b71f53d0f) · MIT | Reviewed [segmentation, extraction, scoring and export](https://github.com/gykim80/perfectpixel-studio/tree/a1385cc99eb4b6983c945adb8cca7b2b71f53d0f/internal/sprite). Keep ground contact, identity and motion as separate questions for future multi-frame reviews. | Review only. Its scoring function exits for fewer than two frames. The Go 1.25 and Wails stack, generators and exporters offer no required capability in this still. No build or execution. |
| [Sprite Sheet Creator](https://github.com/blendi-remade/sprite-sheet-creator/tree/4e0eeb413fc0ee1b3650957f47eb187dd4bdbf2d) · package 0.1.0 | Inspected the [2 by 2 pose prompts and API routes](https://github.com/blendi-remade/sprite-sheet-creator/blob/4e0eeb413fc0ee1b3650957f47eb187dd4bdbf2d/app/api/generate-sprite-sheet/route.ts) and model dispatch. Four-phase planning is useful for discussing timing. | Review only. No LICENSE or COPYING found in the pinned tree. No code, prompt text, sample images, Next.js stack or fal client carried into this project. No service call. |

## Commercial quality targets

[PixelLab](https://www.pixellab.ai/) and its [Re-pose documentation](https://www.pixellab.ai/docs/tools/re-pose) suggest checking the same face, clothing and proportions across posed views. [Retro Diffusion](https://retrodiffusion.ai/) provides a useful benchmark for actual pixel-grid output, transparency and palette discipline. Only public descriptions and examples were consulted. Neither service generated anything in this study. We have no side-by-side commercial output, motion consistency evidence or claim of equivalent quality.

## Decision from the real input

The 1024-square source is a JPEG with a measured border of RGB (253, 2, 253). A prompt asking for eightfold pixels did not guarantee an eight-pixel lattice. On this same file Forge auto found an 11 by 15 figure, forced lattice 82 by 118 and forced walk 83 by 124. Fixed NB3 reads produced 78 by 113 at grid 120 and 83 by 120 at grid 128. The latter kept the face and boots legible and had lower inner-cell mixing (5.52% versus 7.60%). We selected it after inspecting the alternatives. The 120-pixel height gate was calibrated to this reviewed result. It measures future drift and is not an independent ranking of the algorithms.

At 1x check hood shadow, leg separation, hand shape, white tee and floating hem. At integer zoom inspect mouth, fingers, transparent gaps, buckles and stair steps. The two bottom regions are proxies for the boot positions in this one pose. The frame has depth, so the far boot sits higher. Motion, directional consistency, contact over time and input response remain untested. Change the magenta key and spill rule for designs with violet accents. Change the profile and contact tests for accessories, detached VFX or airborne poses.

## Upgrade path

1. Make a new studio revision before changing selected code. Keep the known-good snapshot including `vendor`, its notices, source lock, requirements, profile, inputs and edits.
2. Review the candidate commit, license and imports. Fetch only the changed files by full commit and compare Git blob identities. Change one stage per trial. Keep the old and candidate source digests in the revision history.
3. Build both from the identical saved master. Run the fixture and negative tests, then compare the native pixels and proof. Record changed colors, bounds, foot rows and modified pixel count. A changed base invalidates the previous patch. Re-author it only after visual review.
4. Promote a new recipe after acceptance. Roll back by selecting the previous snapshot and saved input. Do not retarget an old receipt or reinstall the full upstream tools.
