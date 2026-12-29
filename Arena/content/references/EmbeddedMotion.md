# Embedded attack motion

Start with [错步连环击 · vault](vault-motion.md) for a single strike or run the [inventory](../../../tools/motion-use.cjs) to find every playable cut touched by a motion change. From the project root in a trusted Node 24 checkout, run any of these read-only commands.

```sh
node tools/motion-use.cjs
node tools/motion-use.cjs vault --json
node tools/motion-use.cjs M-0006
node tools/motion-use.cjs pending kick
node tools/motion-use.cjs metal --json
node tools/motion-use-test.cjs
```

Terms match together across IDs, owner paths, titles, elements, modes, status, codes and roles. JSON is a flat array. For a script, pass the full headless page to `require('./tools/motion-use.cjs').inventory(A)`. The [guide loader](../../../tools/guide.cjs) supplies it through `loadArena()`. The command uses local files and prints to standard output.

## Coverage and evidence

On 2026-12-29 the [approval register](../library/approved.js), [street library](../skill-library.js) and [pending trials](../../core/trials.js) resolve to the following snapshot. Regenerate from the checkout after any admission or script change.

| Status | Families | Additional branches | Playable entries | Authored | Mixed | Variant |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Approved | 27 | 16 | 43 | 30 | 7 | 6 |
| Pending | 30 | 0 | 30 | 16 | 14 | 0 |
| Total | 57 | 16 | 73 | 46 | 21 | 6 |

Each playable ID has one record. A family row has `parent === id`. Every linked single and shorter combo has its own row and input path. A borrowed single keeps its original family. Revision previews stay under their approved target until a decision changes the registry. The scope is built-in skill studies. The [native catalog](../../samples/catalog.js), desktop route extensions and unplayable proposals have their own registries.

The audit runs the trusted [page scripts](../../index.html) in order in a separate, headless context. It observes which file registers each study, then traces calls while [performance.js](../../samples/performance.js) compiles the base, alternate and indexed pose builders. The supplied Arena keeps its original functions. The report covers source keys and composition. Test resolved movement, hits and the camera on the street.

| Field | What to inspect |
| --- | --- |
| `source`, `poseSource`, `studyId`, `start` | The registered owner, body track file, source study and entry tick. The older `rising`, `falling`, `drive` and `orb` tracks live in performance.js. Their timing lives in [sequence.js](../../core/sequence.js). The standalone `quake` enters `falling` at tick 60 and `windpunch` enters `drive` at 32. |
| `mode` | `variant` takes priority when indexed builders exist. `native` requires every returned key to use a sampled body vector. `mixed` combines authored keys with native sampling or another study's pose builder. `authored` covers the other verified custom tracks, including the four legacy tracks. `unknown` is reserved for unresolved evidence. This audit fails on missing or inconsistent registrations. |
| `slots`, `roles`, `slotUses` | Sorted M-codes and their matching catalog roles. Each use records its reason, scope and count. An `input` comes from the [binding inspector](../art-library.js), a `join` from [guided joins](../../samples/joins.js), a `strike` from the study's outcome and a `blow` from the [vault adapter](../../core/vault-motion.js). A `motionSample` call reads travel or elevation during a pose build. |
| `directSlots`, `comparisonSlots` | Direct means a pose builder actually calls `Arena.nativePose` or `MannequinPoses.sampleBody` for that code. It may blend or adjust the result. Remaining candidates are for comparison. A code with both kinds of evidence appears under direct and retains both reasons in `slotUses`. An empty list leaves the association open. |
| `scriptCurves`, `imports` | Curve reads during registration apply to the file. A file such as [cinder.js](../../samples/cinder.js) owns several branches. Check which one uses a given curve before changing it. Imports identify calls to another registered pose builder. |
| `poseKeys`, `variants`, `variantIndices`, `trialPose`, `strideCount` | Key counts per compiled builder, populated variant count and zero-based indices, separate `trialPoses` override, and alternative root track count. Legacy key counts are null. A default and index 0 may share a performance. |
| `join`, `contact`, `release`, `end`, `state`, `layers` | Default source ticks, granted equipment or possession state and registered effect IDs. A setup can have contact −1. Overrides, collision, airborne exits, hit stop and detached effects can change the visible timing. |
| `zoneCount`, `hitGroups`, `zoneVariants` | Base plan zone count, group envelopes and alternate zone layouts. A group spans its earliest to latest window. Inspect the original zones for gaps, widths, reach and response. Skills using another delivery handler may have zero explicit zones. Confirm actual hits in play. |

A real native opener can run before a wholly authored follow-up. [Practice](../../core/practice.js) owns that live transfer. A motion used only by the opener, an impact shape or an effect gives no evidence of copying its pose. For example, [heartwood](../../samples/heartwood.js) takes the punch clock while [wake](../../samples/wake.js) samples the punch body.

## First migration pass

1. **Separate vault by blow.** Keep the existing [four strides and four pose variants](../../samples/vault.js) paired by index. The native dash and punch lead to commitment at 38. Seven follow-up groups occupy eight windows. The opening forearm at 39–44 and fist at 45–48 share one hit per target. The last window closes at 168, control returns at 171 and the effect track ends at 223. Compare the straight punches, kicks and uppercuts against M-0006, M-0007 and M-0011. Keep the hook and overhand unassigned. Check all 28 variant and group combinations using the [socket table](vault-motion.md#seven-contacts-on-four-tracks).
2. **Review direct consumers before changing a shared pose.** The table below covers every direct consumer in this snapshot. Identify each sampled span and its last planted foot. Check the next authored key against both facings, a short approach, a blocked approach and the first free step. Preserve [BODY-001 handoff](../../INTERFACE.md#body-001-motion-handoff), takeoff, aiming and actual world travel.
3. **Check shared performances and attack effects.** [pulse](../../samples/pulse.js) calls `thunderseed.poses`. [sunfall](../../samples/sunfall.js) takes sections from `kiln`, `emberwheel` and `geyser`. Check their standalone versions first. Review each legacy finisher together with its parent. For `drive`, inspect the projected glove in [punch.js](../../samples/punch.js), hand light in [accents.js](../../samples/accents.js) and pressure in [wind.js](../../samples/wind.js). [view.js](../../core/view.js) suppresses a duplicate native strike when the authored material owns it. Check attack trails, flashes, whiffs and late effects independently.
4. **Preserve branch-specific exits and state.** [windstepbase](../../samples/windstep.js) has only index 1 for the second spring. [updraft](../../samples/updraft.js) has index 0 for the short airborne fallback. [tide](../../samples/tide.js) has a separate accepted ride override. [metalform](../../samples/metal.js) uses index 3 to dismiss the saber and `metalstrike` cycles through 0, 1 and 2. Preserve the rigid blade grip, guard, tip, held entry, break and expiry. Repeat with `metal` and `metalcut`. [emberstock](../../samples/emberstock.js) has an initial and a return cut. Keep one spend per eligible later cast. Check the coat on a walking or attacking body and after the phoenix releases. [Trial delivery](../../core/trial-delivery.js) owns these state changes.
5. **Compare the remaining authored cuts one at a time.** Use the motion and element [reference selection procedure](../library/README.md#choose-a-motion-reference). Carry over only the portions that preserve support, hand or foot contact and release. Keep collision, response, group identity, controls and replay unchanged for a motion-only revision. Review an independent [revision](../../core/revisions.js) before replacing an approved performance.

| Direct body sample | Consumers observed in the pose builders |
| --- | --- |
| M-0004 rush | `cinderdash`, `breaker`, `seedwake`, `undertow`, `sluice`, `scree`, `outcrop`, `emberwake` |
| M-0005 slide | `tide`, `tidecall` |
| M-0006 punch | `wake` |
| M-0008 sweep | `cinderstrike` |
| M-0009 jump | `updraft`, `heelrift`, `backwash`, `budtrap`, `drumrock`, `flashpoint`, `firedance`, `glint` |

Run the [inventory regression](../../../tools/motion-use-test.cjs) after registration changes. For a pose change, also run the [vault](../../vault-motion-test.cjs), [body handoff](../../body-motion-test.cjs), [effects](../../live-vfx-test.cjs), [hit zones](../../zones-test.cjs), [release](../../recovery-test.cjs) and [replay](../../admission-replay-test.cjs) checks that exercise the affected paths. Compare hit and miss, omitted and late inputs, remapped keys, held states and the first free action in the [street review](../library/README.md#hands-on-review).
