# Hooded guard · visual decisions · 2026-12-23

## Purpose comes first

For each model revision, explain the scene, what the player needs to read, which visible symptom is failing, why it matters and how the pose should work physically. Then specify the minimum change and the identity cues to preserve. A good prompt distinguishes the motivation from the measurable output. A foot height target alone cannot establish balance.

The character occupies a lane in a shallow, slightly elevated street brawler. The current game draws an approximately 44 to 45 logical pixel actor on an 800 by 450 plane. The idle guard is stationary, with the two boots at nearly the same depth. A strong diagonal costume silhouette can coexist with level feet. The hips settle between two points of support, the knees stay springy, and the long hem trails away from the front leg. Dramatic depth between feet is appropriate for a lunge or step to another lane, which is a different pose. Use separate ground shadows in the scene preview so they never disguise an inaccurate cutout.

## Evidence from the source

All coordinates use the screen's left and right and zero-based rows, increasing downward. The creator's large figure has dark sole edges near rows 1036 and 988 in the 2000 by 1125 sheet. Measurements used the left boot band x=280..414 and right x=690..879, with at least 14 dark pixels under channel maximum 95. Both 1024 by 1024 masters 001 and 002 have their last substantial dark boot rows near 999 and 949 (at least seven dark pixels, maximum channel under 105, split at x=512). The native extractions report 123 and 117, a six-cell gap. At 48/128 display scale the apparent offset is 2.25 logical pixels. No isolated sampling error explains the original height difference.

## Revision history

- 001 establishes the silhouette from the single large figure in the creator's sheet. Native extraction and material cleanup follow.
- 002 repaints 001 for the blue-gray asphalt in the game. Specify cooler, simplified planes, softer shirt highlights, and readable separations under a mildly elevated camera. The model mostly changed the palette. The boot rows stayed the same. Retain as an appearance control.
- 003 asks the model to correct the connected leg chain at the source from 002. The context is a stationary same-depth guard, with a floating screen-right boot. Compare the actual resulting soles before selecting any source.
- A separately recorded pixel pass can fix the 002 base directly. Its patch is specific to that image. Never apply 002 edits blindly to 003. A creator review determines which direction survives.

## Static pose review

A reviewable standing correction needs both silhouettes supported on a common surface, sole contact rows within one cell, a contiguous flat run of at least four pixels on each foot and no single-pixel spur to fool the test. This is a local policy for this static guard. Judge the knee, pelvis, ankle, projected center of mass, overlap and foot orientation visually. A real gait would require a separate contact-phase schedule. No walk or attack frames are approved by these checks.
