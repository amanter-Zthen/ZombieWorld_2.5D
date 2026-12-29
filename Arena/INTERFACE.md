# Arena browser and Node contract · 1

Use classic scripts from index.html in this order. For Node, require in the same order. No DOM is needed to run the simulation.

```
../Lab/stage.js
../Lab/figure.js
../Kinetics/poses.js
[optional host window.ARENA_FIELD = {maps:[...],enemies:[...],encounters:[...],sources:{...}}]
[optional host window.ARENA_ROUTES = [raw route records]]
[optional host window.ARENA_ROUTE_SOURCES = [project-relative path per record]]
content/tags.js
samples/catalog.js
samples/tiers.js
samples/builds.js
samples/presets.js
samples/absorption.js
content/routes.js
content/field.js
content/shelf.js
samples/joins.js
samples/designs.js
samples/lift.js
samples/dive.js
samples/punch.js
samples/accents.js
core/logic.js
core/world.js
core/game.js
core/stride.js
core/body-motion.js
core/view.js
content/library/approved.js
content/art-library.js
content/intent.js
samples/windstep.js
samples/strata.js
samples/metal.js
samples/briar.js
samples/thunder.js
samples/tide.js
samples/fire.js
samples/cinder.js
samples/reed.js
samples/lance.js
samples/edgecall.js
samples/wake.js
samples/stormorb.js
samples/pulse.js
samples/thorn.js
samples/kiln.js
samples/fault.js
samples/crag.js
samples/vault.js
samples/updraft.js
samples/emberstock.js
samples/emberwheel.js
samples/geyser.js
samples/rootrun.js
samples/breaker.js
samples/sunfall.js
samples/seedwake.js
samples/stormline.js
samples/heelrift.js
samples/forgepalm.js
samples/backwash.js
samples/giltfall.js
samples/rime.js
samples/spark.js
samples/budtrap.js
samples/bramble.js
samples/vinehook.js
samples/heartwood.js
samples/undertow.js
samples/floe.js
samples/sluice.js
samples/fountain.js
samples/scree.js
samples/keystone.js
samples/outcrop.js
samples/drumrock.js
samples/relay.js
samples/fulgur.js
samples/flashpoint.js
samples/firebrand.js
samples/firedance.js
samples/emberwake.js
samples/rivet.js
samples/glint.js
samples/performance.js
samples/wind.js
core/direction.js
core/sequence.js
core/authoring.js
content/skill-library.js
core/practice.js
core/trial-delivery.js
core/trials.js
core/revisions.js
core/vault-motion.js
core/references.js
[UI]
```

## BODY-001 motion handoff

Look up a slot or affected move in the [reference archive](content/references/README.md) with `node tools/guide.cjs refs M-0006`. [Direct body calls and comparisons](content/references/EmbeddedMotion.md) have different impact. [Vault](content/references/vault-motion.md) is an example of four authored variants sharing timing with a basic input. The inspector and offline research drawer read the catalog on demand. Simulation and replay never read their data.

Judge the unarmed basics as one continuous performance. Between inputs, let the shoulders settle and the arms hang comfortably, with quiet breathing and a natural arm swing in motion. Keep any guard or preparation within the move that needs it. Carry the outgoing weight and limb path into the next accepted action. Use a walking entry, a straight punch into a front kick and sweep, repeated punches, a dash into a punch, and a full stop to check the rhythm on both sides. Check a buffered follow-up as well as a late press. The player should reach the relaxed idle when the string ends, with no stance selection or extra input.

The 24 catalog slots share the [body solver](../Kinetics/poses.js). Keep pose channels in body space. `MannequinPoses.solveBody(q,native)` resolves shoulders, elbows, palms, hips, knees, ankles, heels and toes before projection. The native painter and scripted socket queries use the same limb lengths and bend directions. On a grounded plant the hip can rotate independently of the sole. Check both heel and toe over consecutive samples. An isolated low ankle is weak evidence of support.

During free travel the visual heading compensates for foreshortening, with the adjustment spread over several ticks. Simulation aim stays authoritative. Full speed uses a 48-tick jogging cycle. Approach-assisted ground strikes declare `support` in their motion data so the contact foot can catch up with the resolved extra travel. A jump's grounded recovery can already be moving. The live leg track takes over at touchdown while the landing keys still lower the torso. Test blocked motion, a turn during the landing, a target at maximum reach, and an immediate change of action.

Use `Arena.previewTicks(m)` for the isolated preview duration. The walk and reversal loops use the actual step cadence. Combat and tape clocks still use the catalog duration. `Arena.previewHandoff(id)` seeks a disposable street with the native branch or the original recipe. Test any separately authored skill performance on the live street as well. A shared slot is one component of that performance.

The [street step](core/game.js) sends actual post-collision travel to [the visual track](core/body-motion.js) once per changed world tick. [Stride](core/stride.js) handles free ground steps. Idle, flight, authored poses, strike timing and accepted cancels keep their sources. The visual track retains at most one outgoing pose and one current pose for a live player. Its lifetime follows the state. Pause, hit stop, repeated paints and input-only focus clocks consume no stride. Replaying the input stream reconstructs the track.

Treat `Arena.bodyMotion.read(state)?.pose` as a borrowed current view, for display or diagnostics only. The renderer gives the body and currently held equipment that same sample. Use `Arena.performance.grip(p,q)` or `joints(p,q)` with the actual paint arguments. Detached FX, historical echoes and scrubbed times have independent anchors. A pose is never a command, a collision transform or a tape field. Isolated authoring and historical snapshots without a live track retain the stateless sample.

Choose footwork against the **resolved** path before drawing. Record support side, takeoff or pass, replant, hand contact and interrupted exit. Compare both the distance to first contact and the travel to release. A planted turn cannot silently replace a translating step. Adapt the lower body, use another source, or review a deliberate gameplay change separately. Leave the existing pivot, landing and held-state bridges intact. Run `node Arena/body-motion-test.cjs`, `node Arena/joins-test.cjs` and `node Arena/tail-view-test.cjs` with the movement in its real slot.

## Current player and art review

The player opens both profiles with `guided:true` and shared `focus` preference. The left and right selectors use the same live `game.config.tier`. Apply `Arena.guidedRoute(route,config)` to the catalog, then `game.gate(id)` for actual availability. K0 uses singles. From K1, guided `drive` uses `motion.punch` in both modes as a practice control. This bypasses the story and awakening flags for that drill alone. The campaign still requires both flags. Creative includes `rising` and `falling`. The archived route descriptions below apply to unguided use. Optional recipes keep their own gates.

`game.offer()` returns null or `{keys,left,total,rate}` with zero-based eligible inputs. The clock runs at 120 Hz. An offer is an input hint. All singles, two-action paths and first-to-second hints run at `rate:1`. Only two accepted adjacent actions in a valid three-input path can open a slowed decision for the third. The button number is immaterial. If the third input is already accepted, the decision is closed. When focus is on, an eligible final cue can stretch up to 12 world ticks over the default 72 input ticks. When off, the physical span stays unchanged. Changing tier invalidates the old prefix.

The street renderer uses only offers with `rate < 1` for a player-centered vignette and up to 4% zoom. Reduced motion suppresses the zoom. Committing or missing an input releases the effect. Pause, reset, focus-off and inspection clear it. Camera transforms stay in the renderer and never enter hit tests or recordings. See [camera checks](camera-test.cjs).

### Normal street skills and saved practice takes

[Registry rows](content/library/approved.js) describe each `path` in technique IDs. The [input validator](content/art-library.js) checks sources and the [skill catalog](content/skill-library.js) resolves each single and combination after the study scripts load. Keep each `abilities` definition with its owner, even when multiple paths reuse it. See the [admission contract](content/library/README.md).

`Arena.skillLibrary.ability(id)` and `.combo(id)` retrieve the registered records. For a guided creative game, `game.configure({tier:5,slots:['thunderfall','dash','thunderseed']})` gives **紫霄雷庭** on buttons **3 → 2 → 1**. Check `game.gate('skill.thunder')`, `Arena.learnedCombos(game.config)` and `game.offer()?.keys` for the live route and its next button. `game.configure({learnedRoutes:{thunder:false}})` turns off this combination while keeping the two lightning skills. The street uses `config.slots` throughout. `state.practiceId` stays empty.

The first `game.press(slot)` starts the actor's track on the live map. Enter follow-ups in order before their authored cues or use `game.offer()` during the final 12 world ticks of each decision. Movement uses collision-checked root deltas along the opening heading. `state.practiceCast` tracks commitment and target evidence. `state.sequence.live` identifies the active pose and effects. A completed learned combination emits a `skill.`-prefixed route ID. Its `state.practiceCast.learned` flag distinguishes the ordinary slot path from historical preset recordings. Airborne openings can land without the strike. A gathered orb can leave the palm on its own. Standalone wind punch and ground shock borrow only their respective finishes. The throw and plant commit to one real target at release and recheck cover, height, range and immunity on contact. The plant can hold that target after the player recovers.

In `arena-tape/1`, guided native takes use rules v10 and preset-only [practice](core/practice.js) takes use v11. Learned-slot recordings start at v13 with skill signatures. At K3 or above in guided creative mode a purely physical kit can include the learned vault recipe. Match signatures to the eligible slots and tier even when weights prevent casting. Older v13/v14 takes that lack a newly eligible route can use explicit migration. The catalogs `linjiang-11/1`, `linjiang-19/1`, `linjiang-20/1` and `linjiang-25/1` preserve the sets before the eight approvals, rootrun, the next five approvals and updraft respectively. A take advances to v14 when it needs the new control policy during an active rebind, interrupted flight or duplicate air step. Reordering the equipped inputs preserves the movement in progress. Removing a required action in flight lets the actor descend from the current position. A repeated step leaves the optional kick available. V12 retains the previous learned deliveries. Older recordings retain their original timing when replayed. Continuing the same historical take after `stopReplay()` keeps its original timing. Use `game.reset()` for a new take. The street UI keeps replay separate from live play. Unguided play still uses v3. Check normal controls with `node Arena/slot-test.cjs` and legacy presets with `node Arena/practice-test.cjs`.

### Ground melee and movement inheritance

The [catalog](samples/catalog.js) gives the free grounded attack input one pursuit per press. `A.approachFor(key,branch)` resolves ownership. `A.approachRange(key,playerRadius,targetRadius)` derives a common first-press radius from the family's longest natural strike plus the target radius and one body spacing (the sum of both radii). Current street reach is 73 ground units. Acquisition uses a 48° half-angle with directional input or 52° at neutral. This is an assist envelope. A native sweep can still hit outside it.

At action start, prefer an existing hit. Otherwise choose a visible, hittable opponent with a distance and lateral cost, breaking ties by stable target ID. Anticipate only the ordinary recoil remaining by full extension. The assisted direction belongs to the physical strike. The original input still determines a later authored move's axis. Ease the approach across windup and contact through the common movement solver. When two opponents flank the player's axis, keep the feet near that axis if the limb can cover the angle. Opposing movement, cover, immunity or target loss releases the approach. A new press may choose a new victim. Hit geometry, active ticks and the original recoil still decide contact.

Use the actual resolved root on transfer. A legal second key during the opener's own hit stop is buffered through the ordinary handoff, both at natural reach and after a step. A committed combo segment, an airborne action and an elemental move borrowing a punch keep their own motion. [Planning and regression instructions](content/library/README.md#movement-inheritance) cover the distinction.

Recordings that use pursuit or the melee input buffer use v18 for native actions, v19 for a preset and v20 for learned slots. V15–17 retain the shorter active-frame step. Older versions keep unassisted movement on playback and continuation. A reset starts a current take. Run `node Arena/approach-test.cjs` for geometry, repeated attacks, joins and replay checks.

### Continuing movement and effects

With 灼炎斩 equipped, `street.contact` passes every successful attack to the active reserve. Each distinct cast started after the grant spends one blade on its first confirmed victim. This includes dashes, linked attacks, learned skills and detached attacks. Reuse the original `castId` across a skill's pulses, groups and delivery handoffs. Misses, immune contacts, earlier casts and 灼炎斩 itself keep the reserve intact. Reactivating the skill commits the balance separately.

`Arena.trialDelivery.emberFlight` sets the timing in world ticks from the trigger. The sword arrives at 55, the wake clears at 75 and the fire lasts 96 ticks from impact. The wake ends at the impact point while the newest burn on each victim follows its body. A missing, immune or shielded victim cannot transfer the shot. The six-tick nudge yields to existing control. The impact adds no hit count, mastery, damage over time, hit stop or input lock. The next attack and the return cut can overlap active entries in `s.emberSpends`. Each entry expires after `emberSpendTicks`.

At each input, identify the last independently valid action. Keep its world position, movement and confirmed contacts when another action takes over. The next action may opt into a new movement phase. Only the component with an actual new commitment should change.

- **Air step.** `A.airStepWindow(state,config)` checks the active jump and an equipped `airStep` ability. The second key may buffer before takeoff. In flight, sample the actual XYZ at the press, use that position for the foot plant and rebase the rise and landing. Releasing the direction at the press requests a stationary step. A held direction supports steering. The step works with two keys. The optional attack adds the kick and can buy a decision window only when the full route is eligible.
- **Released water.** An independent 引潮 travels while the slide completes. Omitting the jump leaves this crest active. A jump converts the motion into a ride. Sample the active water, returning front and landing fan with `waterAt`, include crossing targets and preserve a single target ledger. Cover and the outer spray remain distinct from a valid hit. The [water suite](tide-test.cjs) exercises normal movement and replay compatibility.

- **Independent contact after release.** A zoned strike can opt into `plan.contact.detached = true` with solid cover, zero hold, grounded settlement at release and `study.recoverAt === plan.release`. A planted single anchors every disc by release and first hits afterward. An E-03 dash into a water single uses one group of carry lanes anchored at commit, with first contact by release and a later active lane. The remaining strike samples its own world positions, shapes and existing hit groups while the next action owns the player. Check the last live tick, cover, a new target, repeat casts and cleanup in [zones](zones-test.cjs).

- **Takeoff aim.** For the jump into a held jet, `study.hover.aimLock = 'takeoff'` copies the first accepted jump heading into both the short burst and full flight. Backward movement can change travel immediately. The palms, floor mark and contact continue to use the takeoff heading.

- **Held jet.** A jump followed by the palm burst uses the real jump trajectory and an abbreviated `study.airFallback` if the third cue expires. Accepting movement commits the steerable `study.hover` phase. Releasing the stick stops horizontal travel without cancelling the jets. Each active tick has one disc anchored on that tick with zero lateral offset. The default uses one shared hit group. With `study.hover.pulseEvery`, use `group = 1 + Math.floor((at - hover.from) / hover.pulseEvery)`. The engine spaces real contacts per recipient across group boundaries. A late entrant waits the full period before another push. The short burst always ends during group 1. Positive `along` places the disc ahead. For an unobstructed forward mark, the matching `q.corrections` entry stores absolute `strikeX, strikeY` for residue that stays on the ground through turns. See [hover and landing](hover-test.cjs).
- **Physical follow-ups.** For an all-physical E-08 strike with `study.strides` and multiple hit groups, [错步连环击](samples/vault.js) uses `study.pursuit = {gap:24,cap:15}`. At contact, project the target's displacement from the current player root onto the heading (`d`). Skip targets behind the root. Let `step` be the selected stride's travel from this tick to the next distinct group's first tick. Requested push is `max(0, step + clamp(gap - d, -cap, cap))`. The validator accepts a positive finite `gap` up to the longest map diagonal (24 px for this study) and a finite nonnegative `cap`. Terrain can shorten the push. The last group keeps its authored launch.
- **Crowded lanes.** When one lane strikes two vulnerable bodies on the same tick and their lateral spans overlap, [pursuit](core/practice.js) can reserve one extra body depth for the next blow. For forward separation `a > 0` and lateral separation `b`, set `inner = min(gap, player.r + near.r)` and `outer = inner + min(a, sqrt((near.r + far.r)² - b²))`. Use these gaps in the capped push only when `gap < outer <= reach + far.r`. Extra ranks never accumulate. After the first confirmed pursuit hit, [target reactions](core/world.js) step from farthest to nearest along the heading. The roster keeps its order. Bodies still block each other, props and bounds clip travel, and targets behind the hips stay ineligible.
- **Pure elemental continuation.** A three-element strike can combine three independently castable singles. A missed final input hands control to the second single at `study.handback.at`, before that single's contact. Keep the actual world position, heading and preceding pose. A zone anchored at tick zero retains the first press's origin. Record body corrections afresh on the single's clock. Test a last-tick second press with a wall behind the windup, a target in the step and cover ahead. The first single still completes when the second input is omitted. Validate the two-input result on a real target, including its recovery and the absence of a full-combo award.

#### Map edges and scene cover

The [field reader](content/field.js) supplies an absolute playable rectangle (`map.bounds`) and finite rectangular obstacles (`map.props`). All distances below are world pixels. Camera framing has no collision role.

| [Street query](core/world.js) | Result |
| --- | --- |
| `A.street.trace(state, start, end, {cover:'solid'})` | First obstruction of the XY point segment, or `null`. Ignores bodies, radius and elevation. The default is `solid`. Touching a prop counts. The map edge itself is playable. Crossing it blocks, and starting outside reports distance zero. |
| `A.street.blocked(state, start, end)` | Legacy boolean against all props only. A clear segment can end outside the map. |
| `A.street.limit(state, start, {dx,dy}, reach, roundUp=false)` | Legacy delivery range along a unit heading. Samples through `floor(reach)` or, with `true`, `ceil(reach)`. Returns the pixel before the first blocked or out-of-bounds sample, otherwise the original reach. Preserve the caller's rounding for replay. |

A trace hit gives `{kind,id,nx,ny,x,y,distance,remaining}`. A `boundary` has an inward normal and an ID of `left`, `right`, `top` or `bottom`. A `prop` has an outward normal and `propKind`. For a nonzero segment hitting a prop, `exitDistance` measures from the start to the far face along the ray, even beyond the endpoint. `thickness = exitDistance - distance` measures the remaining material along that line. Bounds have no traversable exit. Equal entry times favor the boundary, then prop order. Corner ties use X first.

```js
const A = globalThis.Arena
const state = A.create({mapId:'open-lane'}).state
const start = {x:340,y:147}, end = {x:365,y:147}
const gate = A.street.trace(state,start,end)
// north-gate at x=360, distance 20, remaining 5, exitDistance 100, thickness 80
```

**Dash and knockback.** `A.street.move(state, body, dx, dy, contacts)` resolves a circle in substeps. Read the actual displacement from `body.vx, body.vy`. An optional `contacts` array receives `{kind,id,nx,ny}` plus `propKind` for props, once per corrected surface per call. Merely touching a wall, separating bodies and searching for a landing produce no terrain reports. A player's feet at `z >= 19` clear barriers and posts. Crates and bounds hold at every height. Knocked-back targets remain subject to all props even when airborne. The learned cast's `sequence.corrections` separately records root offsets for [world anchors](core/direction.js).

#### Cover for zoned strikes

On `delivery:'strike'` with `plan.contact.zones`, one `plan.contact.cover` setting applies to all zones and alternative layouts. `solid` stops at all props, `clear-low` passes posts and barriers, and `through` passes all props. Each explicit policy enforces bounds. Omitting the field preserves the older props-only checks, including zones centered off the map that overlap its edge.

[Strike resolution](core/practice.js) checks the corrected anchor root to the zone origin, then that origin to each candidate's center. A blocked first leg suppresses the zone. A blocked second leg shields only that candidate. Gathering uses both checks too. These tests govern the cast. Body travel, gathering displacement and recoil still use the movement solver. Whole-footprint clipping, general flight, material penetration, wall breaking and reflection remain outside this API.

#### Ground splits and fixed impact points

In [踏地起岩](samples/fault.js), `study.intercept = {group:2,from:18,width:2}` sends a split along one fixed heading. The front travels uniformly from the corrected root at `from` to the final disc's `along` at its scheduled `at`. Sampling starts at `from`, which can precede `study.contact`. The front must reach a target’s center ahead of the stamp. The target must be within `width + target.r` of the axis, at `z <= 32` and vulnerable. Check the path down the axis, the direct path to the body and the lateral segment to its feet. Choose the earliest crossing within a world tick, breaking ties by target ID. The side shock skips eligible bodies still ahead of the front.

The live sequence records `q.intercept = {group,at,x,y,along,side,targetId}`. End the split at the person's current ground position. The final group erupts there immediately for its full duration. Near-side ripples can still reach bystanders. The pillar never chases the target, even after a turn or launch. Other bodies can enter its disc. Use `q.hits` for confirmed impacts. Without an interception the original endpoint and timing apply if the path is clear.

Current learned-slot signatures include declared cover, interception and pursuit settings. Replays recompute the lock from inputs and the map. Changed signatures invalidate affected takes. Trials remain outside public replay. See [terrain](terrain-test.cjs), [policy validation](cover-policy-test.cjs) and the [authoring example](content/library/README.md#ground-split-example).

### Live candidate sessions

Inspect a ready main study with `node tools/guide.cjs plan --example geyser | node tools/guide.cjs plan -`. This uses the same per-submission catalog as the street. Plain `Arena.authoring.template(id)` reads the ordinary catalog. Both prefer the move's own targeting declaration. Read `Arena.authoring.studyFeatures` for the names of study-level controls, such as gathering, pursuit or takeoff lock under `hover`. The manual batch runs each unfinished prefix independently.

[trials.js](core/trials.js) builds the **待审核** list from ready families, linked actions and selected revisions. `Arena.trials.list()` returns groups with the main path first. Inspect `branch.errors` for missing dependencies. Prepare the selected branch again at click time. Each projection has a private library keyed by action ID. An approved record with the same ID keeps its existing behavior in other games.

Use `Arena.trials.batch({order,page})` for the review queue. The result provides `items`, `total`, zero-based `page` and `pages`. A supplied order is an exact selection of branch IDs, with first occurrence winning. The default uses `Arena.reviewOrder` if set, otherwise all submissions in ready order. Missing and invalid selections keep their positions. Use `familyId` and `branchId` for preparation. Read `plan.targetId ?? plan.branchId` for the stable street ID. The lower-level family API also exposes related performances.

```js
const first = Arena.trials.list()[0]
if (first) {
  const plan = Arena.trials.prepare(first.id, first.branches[0].id)
  if (!plan.ok) throw Error(plan.errors.join('，'))
  const session = Arena.createTrial(liveGame, plan)
  const street = session.game
  // Use street.move, street.press, street.step and street.configure as usual.
  // On exit, release this instance and return the UI to liveGame.
  session.dispose()
}
```

The trial copies valid placements, focus settings and weights. The host keeps the original game for restoration. `arena-trial/1` stays outside public replay. The [delivery module](core/trial-delivery.js) handles contact, fallback and persistent equipment in both ordinary and trial sessions. The current session's catalog determines admission. The internal `q.trial` flag also selects pose and effect variants for accepted revisions. Use `art.trialPoses(helpers)` for an override. `helpers.original(id)` returns an independent track.

For one isolated [performance revision](core/revisions.js), register a unique review ID in a trusted source script. Use a fixed positive completion time in milliseconds when the draft is ready. For example, a contributor with a new renderer can use the following shape.

```js
Arena.revisions ??= []
Arena.revisions.push({
  id: 'tide-foam', revises: 'tide', ready: completedAt,
  change(base) { return { draw: drawNewFoam, drawLive: drawNewFoam } }
})
```

Supply synchronous hooks and keep mutable state within the trial. A submission may update visual hooks, supported pose tracks, the study's root motion or response and the matching plan. Preserve layers, binding order, contact timing, state and delivery. A different mechanism needs a new draft or engine work. The trial snapshots that submission and restores the ordinary art table after each call. This is a trusted local authoring API. Review contributed scripts before execution. Legacy performances without an independent art registration need the family workflow. See the [interleaved session tests](revisions-test.cjs).

Treat each committed projectile or field as an independent effect. The current body reads `state.sequence`. Released effects read `state.tails` with their frozen player and `sequence.detached`. A detached pass may draw its own effect and real contacts. Keep body lighting and sockets on the active actor. Stable world anchors come from `Arena.direction.space(player, sequence)` and confirmed impacts. The renderer projects those positions onto the street. Resolve hits once in simulation, even if several layers sample the same tick.

Use [projection](trials-test.cjs), [manual controls](trial-ui-test.cjs), [contacts](trial-delivery-test.cjs), [release boundaries](recovery-test.cjs) and [world-space rendering](tail-view-test.cjs) as separate checks.

### Whole-move rehearsal

The [motion timing archive](content/motion-curves.json) preserves two reusable curves, `heavyOverhead` and `groundSweep`. It separates observations in seconds from the original pre-revision 120 Hz Arena tracks. Reuse the normalized timing, root offsets and weapon angles with a new rig. The archive is an authoring reference and requires no runtime loader.

**招式 → 招式监制** lists ready main studies awaiting approval in ascending readiness order. Linked singles and shorter combinations play independently in the same review box under their parent. The [approval registry](content/library/approved.js) preserves creator decision order. Each frozen `Arena.artLibrary` record has a stable `id`, Chinese `title`, `element`, `tier`, `kind`, project-relative `source`, `dependencies` and `street` slots. `scope:'visual'` records what the creator accepted. Confirm street readiness separately through the resolved skills, inputs and live delivery. Its optional `linked` array lists dependent study IDs. The fifth decision covers `briar` only. Its linked single `briarbind` remains available as **关联单招** and through normal loadout selection under its parent approval. The sample shelf, progression gates, physical routes and recordings keep their own identities and status.

Each new classic script registers `Arena.arts[id]` before [performance.js](samples/performance.js). Set `ready:0` while drafting. After validating the work, record the completion time as a literal Unix timestamp in milliseconds. Keep that value stable across reloads. Filter out drafts, children with a `parent` and library IDs when assembling the main review list. Keep the current selection by ID as work arrives. A creator decision places a performance in the library.

Each record provides `title`, `tier`, `element`, `kind` (`combo` or `single`), `idea`, `scale`, `poseNote`, `study`, `poses(helpers)`, `layers` and `draw(c,p,state,front,on)`. Motion keys span the initial stance through recovery. Root tracks `study.x` and `study.z` use `[frame,value,optionalTangent]` keys. The first X key sets the actual starting mark with zero initial velocity. The first impact drives the isolated dummy response. Leave the street action null.

An authored `study.strike` borrows the catalog attack's timing and contact geometry. Use the study's own layers for the material, direction, release and hit response in both rehearsal and street play. For example, borrowing a bolt footprint for metal leaves the color and silhouette to the metal artist. The physical opener and developer collision guides remain independent.

#### Input sources and linked studies

Use at most three active slots. On each new main record, supply `inputSources` in press order, one per `study.inputs` triple `[oneBasedKey, ChineseBaseLabel, tick]` starting at tick 0. Use `branch` for a physical action, `ability` for a shared single or `single` and `tier` for a new linked single. Follow the [contribution example](content/library/README.md). The [input validator](content/art-library.js) keeps the earlier studies' pinned sources. Keep a step, stance, formation or release cue in `study.beats`. A label alone never creates an ability.

| Main study | Button 1 | Button 2 | Button 3 |
| --- | --- | --- | --- |
| [游藤绞缚](samples/briar.js) | 位移 · slide | 缠藤 · briarbind | — |
| [崩岳裂地](samples/strata.js) | 浮岩 · stratalift | 跳跃 · jump | 撼地 · stratabreak |
| [踏风折返](samples/windstep.js) | 跳跃 · jump | 踏风 · windstepbase (K3) | 攻击 · kick |
| [踏浪翻踢](samples/tide.js) | 引潮 · tidecall | 位移 · slide | 跳跃 · jump |
| [紫霄雷庭](samples/thunder.js) | 贯星雷梭 · thunderseed | 位移 · rush | 凌霄引雷 · thunderfall |
| [孤锋凝刃](samples/metal.js) | 凝刃 · metalform | 跳跃 · jump | 攻击 · sweep |
| [横冲长斩](samples/metal.js) · linked combo | 凝刃 · metalform | 位移 · rush | 攻击 · sweep |
| [焰凰掠地](samples/cinder.js) | 火焰附身 · cindercoat | 跳跃 · jump | 攻击 · sweep |

The K4 fire rehearsal shares a full-body ignition across all five cuts. `cindercoat` is an independent, non-striking active. `cinderjump` (1 → 2) lands normally unless key 3 commits the phoenix at the airborne branch. `cinderstrike` (1 → 3) uses the physical sweep. `cinderdash` (1 → 2) explicitly substitutes `rush` (BP-DASH, M-0004) for the jump at slot 2. The street's K1 喷焰 remains `fire → spray → motion.spray` (M-0010).

1. Resolve a physical slot against [the catalog](samples/catalog.js). Check its pillar (`BP-ATK`, `BP-DASH` or `BP-JUMP`), ability family, outcome, branch, motion and stable M-number together. The branch identifies the physical basis. The study supplies its own choreography, such as the airborne sword cut developed from the arm-sweep family.
2. Give every elemental active its own playable `kind:'single'` record in the parent's module. Set `parent` to the main ID, match its element, button, base label and original readiness timestamp, and register the single's tier. Include its own pose track, focus timing, inspectable layers, release and recovery. Make the common opening recognizable in the combo. For an existing ability such as E-04 喷焰, verify the catalog chain as well as the linked performance. Two independent techniques of the same element occupy two elemental slots.
3. Give linked combinations their own `kind:'combo'` record. They inherit the parent's slot meanings unless a physical variant is declared. The armed `metalstrike` uses 1 → 3 and skips jump. The K3 single `windstepbase` uses 2 with a normal-height M-0009 jump and an outward sweep. In `windstep`, the existing jump feeds the same foot plant directly and 3 directs the wind down through the kick. A non-striking setup such as `metalform` uses `join:0`, `contact:-1`, `hold:0`, `response:null` and a meaningful peak. The setup leaves the dummy stationary. Each child retains separate masks and local notes and stays outside the main queue.
4. Read `Arena.artInputs.inspect(id)` for a fresh check of the loaded records. It returns `{status,rows,issues,counts}`. The rows follow the input triples and provide `{key,kind,label,source,detail,status}`. Counts report resolved `body`, `element` and `total` slots. The UI displays the base label from the binding and describes the specific motion separately. Only `complete` passes the dependency check. A missing, stale, conflicting or malformed source yields `invalid` and a reason. A draft or pending proposal still needs a playable base before review acceptance. A complete binding grants no gameplay unlock or visual approval.
5. Add expected source IDs and any shorter key sequences to [the integration test](seven-test.cjs). Keep the implementation, panel registration and tests in sync. The normal check requires every main and linked performance. During parallel authoring, `node Arena/seven-test.cjs --available` checks installed studies and identifies unresolved dependencies.

#### State branches in the street

The shared handler exposes `Arena.trialDelivery.stateFor(setupId)` for the grant beat, state field, title, optional lifetime and spending route. Follow-ups use the current slots and remaining world time. When two held states share a button, `heldOpener` selects the most recently granted eligible state for that action. The same decision supplies the input hint and the actual cast.

| Setup | After its cast yields | Ends when |
| --- | --- | --- |
| K3 凝刃 (`metalform`) | A single attack cycles three cuts. Jump then attack uses K3 孤锋凝刃. With the dash path equipped, dash then attack uses K4 横冲长斩. Hits, misses and dropped attacks retain the remaining time. | Grants at local t40 for 1200 world ticks (10 seconds at normal speed). Press the same binding again when grounded and free to perform 碎刃. Removal, loss of access and reset clear the weapon. |
| K4 火焰附身 (`cindercoat`) | Coated attacks, jumps and dashes preserve the original expiry. After setup, jump then attack releases the bird. Letting the jump finish preserves the remaining coat. | Expires after 720 world ticks at 120 Hz or is consumed on release at t148, even on a miss. Expiry blocks an uncommitted finish. An accepted finish can resolve after expiry. Removal and reset clear the state. |
| K3 灼炎斩 (`emberstock`) | The opening sweep grants three stored blades at t47. Each subsequent attack other than 灼炎斩 spends one on its first valid hit, including a dash or linked action. Both cuts read the same authored arc from `art.plan.contact`. | The second press commits all remaining blades, including the zero-stock return. The reserve expires after 600 world ticks. Verify dismissal and kit changes with [the trial and ordinary replay test](emberstock-test.cjs). |

`skip` advances the recipe past an existing setup. Only the new input edges belong to `used`. A stored state never extends the previous input window. Keep the setup duration, character commitment, flight and per-target burn on their own clocks. See [live inputs](trial-delivery-test.cjs) and [drawer tests](trial-ui-test.cjs).

**Equipped saber.** Use the same four records at the selected character tier. The draw and the two K3 attack routes can be tried from K3 through K5. The grounded rush starts at K4. Use the same provisional lifetime at all three tiers. Keep the appearance tier with the cast, blade and break event until each ends. No cooldown is assigned to drawing or dismissing the blade.

- **Draw.** Keep the caster planted through the overhead hold and return even with a movement key held. The grant can nudge nearby grounded targets without scoring a weapon hit. Accept an eligible next action as soon as the hand returns at t60. A queued attack shares this opening.
- **Return control.** A second draw input during the opening cannot dismiss the weapon. Once free, the same binding starts a planted stab. At t28 the weapon leaves the hand and a short light effect stays at the world impact point. At t38 movement and the next action are free. Natural expiry keeps control available. A committed slash can finish, while an unfinished jump or rush continues as physical movement without a new weapon attack.
- **Travel.** Compare the K4 sweep with its own dropped prefix on an unobstructed lane. Measure from the planted player to the first free body tick. The completed cut aims for two M-0004 rushes, the dropped one for a single rush. Repeat from an already armed stance. Retain normal collision against walls and measure target contact separately from painted light.

#### Next systems review

**Authoring review · 28 December 2026.** The gameplay and BODY-001 reviewers compared ten mixed actions. The production rules now cover [reuse and new foundations](content/library/README.md#reuse-or-create-a-base), [early planning](core/authoring.js), handler compatibility, [individual revisions](core/revisions.js) and manual review by action ID. A generic strike cannot borrow a held state or a second jump unless its handler supports that transition. A shared input keeps its independent behavior. Keep these questions for new mechanics and an independent contributor pass.

| Reviewer | Question to resolve |
| --- | --- |
| Gameplay architecture | Which parts of an approved single must remain invariant across consumers? When can timing or delivery vary per branch, and how should input collisions, shared states, versioning and replay be handled? |
| BODY-001 and effects | Which differences fit an existing join, effect or contact shape? Which require a new single, motion slot or hand-drawn turn? Compare production cost and independent readability. |
| Independent systems reviewer | Give a fresh contributor the same short brief. Test whether they find usable bases, recognize a poor fit and know when to propose an engine extension. Challenge both unnecessary duplication and forced reuse. |

Compare three small cases at the same tier and controls. Recombine approved singles, add one missing single, then design a fresh family. Include a deliberately bad fit that sacrifices travel or air control. Check hits, misses, dropped branches, control release, downstream regressions and drawing cost. Return examples of accepted and rejected tradeoffs, which decisions agents may make independently, what needs creator review and which checks can be automated. Leave numeric thresholds open until the comparison.

**Creator agenda · 27 December 2026.** Review the whole sequence from summoning through movement, attacks, expiry and the return to normal movement. The table above describes the current trial. The following requests await the next joint review.

- **Summoning while moving.** The creator chose a planted draw for the current saber trial. Compare it with 火焰附身 before generalizing the rule. Check starting, stopping, turning, reversing and reaching a wall during setup. Track foot contact against the ground and the first accepted input after the pose.
- **Movement after summoning.** Define what a held state changes across idle, walk, turn, dash, jump, landing and attack. Compare shared BODY-001 steps with state-specific upper-body motion against a dedicated full pose where the weight or grip requires it. Use a recognizable armed stance and coherent weapon handoffs for 凝刃. Consider individual K4 elemental possession actions as an option. Identify what can be shared, which new motion slots or transition drawings each choice would cost, and which differences can be expressed through effects alone.
- **Temporary weapons and tier changes.** Use the ten-second blade above as a trial case. Compare what each tier changes in silhouette, emission and movement with what can remain shared. Review whether lifetime should differ by tier and whether expiry and deliberate dismissal should start a cooldown. Keep these balance choices open. Check the remaining-time hint, final eligible hit, hand release and next free action together.

**Reproduction.** Linjiang trial `c1d33dd0533d6364`, `city-07`, clear lane, default slots, press the standalone setup once. Compare standing still with holding right from before the press. At local pose ticks 44–59, the moving body advanced 22.5 px. Both projected ankle positions advanced 21.5 px for 凝刃 and 24.5 / 20.5 px for 火焰附身, with unchanged projected height at every sample to 0.01 px. At rest the blade setup had zero net ankle travel over the same interval. These are [joint positions](samples/performance.js) from the simulation. Inspect [setup movement](core/trial-delivery.js), [blade keys](samples/metal.js) and [coat keys](samples/cinder.js) together. Compare foot contact at play speed before choosing a fix.

#### Armed guard and physical variants

`metalform` holds the guard from tick 60 onward. Its rehearsal-only `followUp` connects key 3 to `metalstrike` at the shared guard without repeating formation. The two grounded attacks share this single-handed guard. The aerial cut retains its original opening from tick zero. The aerial `metal` keeps jump on key 2. The grounded `metalcut` explicitly selects `BP-DASH` → `motion.rush` (M-0004) on key 2. Both use `BP-ATK` → `motion.sweep` (M-0008) as their attack source.

Declare a physical change on the linked combo row with `slotOverrides:{2:{branch:'rush',detail:'…'}}` using the one-based key. Keep the parent source valid and validate the alternate branch against the same catalog. Declare the independent expectation `slotOverrides:{2:'rush'}` on the test's child record. Other keys retain strict inheritance. Required openers and prefixes must be available at the parent's tier. A separately equipped alternate with a different physical input may have its own higher gate. The armed stance and branches leave the original street equipment and progression unchanged.

#### Dummy reaction and drawing

An optional `art.react(age,base)` customizes that dummy from contact onward. `age` starts at zero and measures elapsed world ticks, including fractional steps during focus. Use thresholds for timed events and treat `base` as the read-only stationary dummy. Return a plain object of overrides for the current sample of `study.response`. Omitted fields revert to the ordinary response. The clock derives velocity from successive positions. Keep `flash > 0` at contact and finish with a free, settled target.

| Reaction field | Meaning in rehearsal |
| --- | --- |
| `x`, `y`, `z` | Absolute ground coordinates and nonnegative height above the ground, in pixels |
| `roll` | Extra airborne rotation in radians around the dummy's body center |
| `bury` | Downward displacement in pixels, clipped at the unshifted ground line |
| `flash`, `stun`, `recover` | Visual reaction clocks for the sampled pose |
| `control`, `pulse` | A control label or `null`, and an integer count of distinct periodic hit cues. These cues belong only to the visual study and leave gameplay health, damage and recordings unchanged. |

In [游藤绞缚](samples/briar.js), the caster starts 98 pixels from the dummy, slides partway and releases three runners. The grounded bind lasts from frame 62 through 203. The caster returns to guard at 108. At 92, 137 and 182 the `pulse` layer shows the squeeze and `drain` sends brief glints down the stem. The standalone 缠藤 starts 33 pixels from the dummy and reaches it at frame 28 with no dash. Scrubbing reads the current pulse count directly.

Paint in absolute world coordinates behind the actor on `front === false` and above it on `front === true`. Guard each layer with `on(layerId)`. The first layer carries the main silhouette. Give each layer a Chinese name and an `at` frame where it is visible in isolation. Localize canvas state with save and restore. Derive the performance from the current sample so seeking and replaying a held frame produce the same image.

The [project checks](../tools/check-project.cjs) include the complete `node Arena/seven-test.cjs` pass.

[review.js](ui/review.js) exposes `Arena.rehearsal(id,options)` using [`Arena.sequence.cut(id,options)`](core/sequence.js). Each cut uses its own player and dummy on `city-07`. The review accepts one-based rehearsal keys in order. A completed input starts the entire performance at frame 0. The delay between keys never selects a later entry frame. The separate physical trial retains the street's equipped actions, zero-based slot indices, prefix rules and recording format.

| Cut | Proposed rehearsal inputs | Input beats | Join | Contact | Peak | Last frame |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| `rising` · K4 | 1 位移 → 2 掌中孕风 → 3 跳跃 | 0, 36, 68 | 91 | 100 | 105 | 186 |
| `falling` · K3 | 1 跳跃 → 2 前扑 → 3 震地 | 0, 36, 60 | 66 | 82 | 86 | 157 |
| `drive` · K3 | 1 位移 → 2 风拳 | 0, 32 | 60 | 69 | 71 | 118 |
| `orb` · standalone | 2 掌中孕风 · release at 86 | 0 | 0 | 108 | 112 | 154 |

All frame indices are zero-based at 120 Hz. The tiers describe the proposed visual scale. The cut returns `{frames,timeline,join,contact,peak,config,beats,inputs}`. Scrub `frames[t]` directly or play `frames[timeline[i]]` to include decision time and impact holds. Each state supplies `sequence:{id,t,phase,contact,peak,worldTick,worldRate}`. Use `beats` entries `{at,label}` for phase jumps and `inputs` entries `{key,label,at}` for visual cues. The A/B/C strikes start at action age 1 on `join` and reach age `wind + 1` on `contact`.

The standalone orb stays in the palm until release, travels to the stationary dummy at (458,232), then disperses as the dummy reacts. Read `sequence.projectile` for projected coordinates, release frame, phase and trail. Use the real `cut.contact` for the hit. There is no street cast in this study, so `action` stays null and `join` stays 0.

#### Shared world time

Pass `{focus:game.config.focus, window:game.config.window}` to a cut to use the live preference and input budget. Defaults are focus on and the catalog window of 72 ticks. `Arena.focusRate(config,span,total)` is the common ratio. Live offers supply their actual span and budget, including short airborne windows. Live scenery and dummy motion use the simulation's `state.tick`, which the existing rational clock already advances. Input, pause, hit stop and replay keep their existing rules.

The pose track uses `sequence.t`. Scenery, reactions and free effects use `sequence.worldTick`. A contact hold repeats both clocks. Rehearsal accepts the whole input sequence before playback, so its cue times describe the performance. Only live offers govern when the player can commit a follow-up.

For a three-input decision that slows both tracks, set `study.decisionSpan` to two integer pose indices `[start,endExclusive]` with `0 <= start < endExclusive <= study.end`. Keep the span between the second and third cues, ending by contact. With focus on, playback distributes those poses evenly over the configured window. A budget at or below the span length, or focus off, plays each pose once. This mode takes precedence over `study.focus`. The timeline repeats samples at the rational rate `span / total`, so `worldTick === t` and the displayed `worldRate` is that ratio during the span and 1 elsewhere.

K4 earth uses `[64,74]`. At 1× the ten grounded poses take 72 playback ticks (0.6 seconds) by default. Key 3 starts at playback tick 136, first ascent at 138 and dummy contact at 191. With focus off the same events occur at 74, 76 and 129. Find a cue's first playback tick with `cut.timeline.indexOf(t)`. When toggling focus during playback or pause, use `Arena.sequence.remapCursor(oldCut,newCut,cursor)` to retain fractional progress through the current pose or contact hold. Manual preview speed scales timeline consumption independently.

Without a decision span, the actor advances one pose per tick outside holds. The world clock advances by `worldRate` per pose. Only a three-input cut can use `study.focus` to ease the surrounding motion while waiting for the last action. Outside that interval both clocks advance normally. Old timing metadata on singles and two-input cuts grants no slowdown. Test focus independently of manual playback speed, pause and authored contact holds with `node Arena/focus-test.cjs`.

Render with `Arena.draw(canvas,{state:frames[t],config,reviewId:id})`. [Performance](samples/performance.js) supplies the body and projected palm position. [Wind](samples/wind.js) draws behind and in front of the performer. Use `Arena.direction.layers(id)`, `read(id)` and `apply(id,{effects,blend})` to compare layers and `apply(id,null)` to reset them. The review keeps optional local drafts in `zw.arena.review.v1`. Replays record gameplay independently of art preferences. See [art direction](samples/README.md#art-direction-pass) and run `node Arena/review-test.cjs` from the project root.

## 智能体实验样板

[Arena.shelf](content/shelf.js) indexes the [sample sources](samples/README.md) and their dependencies. Use `Arena.shelf.find('route','drive')` or `Arena.shelf.get('route:drive')` for a qualified ID and `Arena.shelf.list('motion')` for one category. Each entry identifies its `owner`, `upstream` references and `dependencies`. Entries carry `status:'sample'` and `approved:false`. Only the creator can confirm an implementation, even when its upstream rule is locked or **规则模式** uses it automatically.

The desktop reads `readRouteBatch(root)` from [runtime.cjs](runtime.cjs). Pass `routes` and the parallel `sources` array together. Field sources have parallel map, enemy and encounter paths. `Arena.shelf.refresh()` validates the replacement index before committing it. Check source conflicts at the named owner. Test a proposed change against [move acceptance](samples/README.md#move-acceptance).

The frozen `Arena.routeLimits` in [routes.js](content/routes.js) is also available as `require('./Arena/runtime.cjs').routeLimits` from the project root. The desktop enforces `maxFiles = 2048`, `maxBytes = 4194304` (4 MiB total) and `maxRoutes = 2048` for [optional recipes](samples/routes/README.md). Before creating sessions, `Arena.loadRoutes(rows, sources)` validates the record limit, bindings and sample dependencies together. It replaces the optional set on success and keeps the previous registry on failure. Pass `[]` for the built-ins alone.

## Commands

* `const game = Arena.create({seed:7, mapId:'city-07', config:{}})` accepts optional parameters.
* `game.step(ticks=1)` runs 120 ticks per second. `game.move(x,y)` holds a vector until changed. Release via (0,0). `game.press(index)` takes a zero-based slot on keydown edge only. `game.pause(bool)` affects both clocks. UI owns keyboard, focus, clock scheduling and storage.
* `game.configure(partial)` merges weights, routes and learnedRoutes by ID, replaces the complete slots array. Re-read `game.config` after every change. For occupied swaps, swap both slot IDs in the passed array. Empty uses null. The slot array always has length 3. All weights zero disables that family. Use one positive weight for a fixed outcome.
* `game.reset({mapId,seed})` takes optional overrides, keeps config and starts a new tape. `game.place(x,y,tags={})` returns entity ID or null for invalid position. `game.remove(entityId)` and `game.tag(entityId,tagId,value)` return boolean. `game.resetTargets()` restores current encounter. Tag keys include the prefix, e.g. `tag:metal`, values are numeric 0 or 1.
* `game.reset({keepTargets:true})` retries the same map with current dummy placements and tags at their original ground positions. A conflict with the starting footprint restores the Field layout and sets `game.state.resetWarning`. An empty layout is valid. Temporary arrangements are session-only unless included in a recording.
* `game.tape()` returns JSON-ready recording from reset through current clock. `game.replay(tape)` starts timed playback from the beginning, advance using step. `game.stopReplay()` leaves playback at the current frame. `game.state.replaying` is false after the last frame. Pause is available while replaying. UI can keep and restore a separate live session by using a second game.
* `Arena.draw(canvas,game,{debug:false})` renders to current canvas. Logical coordinates are 800×450. `Arena.preview(canvas,motionId,phase)` displays a single motion at normalized phase 0–1. Resize by CSS for layout.
* `Arena.loadField(raw)` validates maps, enemies and encounters atomically. It throws on bad input and returns the new map list on success. Use `game.reset({mapId})` to enter a newly loaded field. Invalid startup data uses the local fallback. The desktop watches the approved registry, linked scripts and [sample route files](samples/routes/README.md). When the player confirms the displayed revision, a one-use handoff preserves compatible creative slots, tier and learned-route switches in that tab for up to 30 seconds. A new window starts independently. An invalid edit reports a warning and preserves the running attempt.
* `Arena.validateTape(raw)` validates an `arena-tape/1` object and returns detached data or throws. Records contain rules, seed, map, config, commands and duration. An optional `setup` stores custom starting placements separately from the recorded map. An initial configuration snapshot is followed by sparse changes, including disabled alternatives. Replay supports recordings made against matching rules with up to 200,000 commands. Legacy recording formats stay with their original players. Pause spans consume no recorded ticks.
* Use `game.tape()` for interchange. The [records panel](ui/records.js) uses `game.localTake()` internally to share the rules and mode defaults across local takes. It reads older histories and restores the complete initial switches on export. Reordering keys inside an optional recipe's `requirements` preserves replay compatibility. Changed gates or route order require the matching catalog.

## The two play modes

These are the underlying mode policies. The player additionally applies the guided catalog and tier restrictions above.

* **创造模式** uses `mode:'free'`. It ignores the rule progression checks. `Arena.defaults('free')` enables the trial finishers. Any equipped recipe, including those with higher authored tiers, can be selected explicitly. Weights, route switches, empty keys, prefix priority, airtime and contact rules still apply. The separate creative passive examples stay in the build panel and never award campaign progress.
* **规则模式** uses `mode:'growth'`. The UI projects actual point choices through `Arena.builds.recommend(build,staged)` in [builds.js](samples/builds.js). Body and speed choices can bias different physical variants. Energy-leading choices can select already acquired elements when story and awakening are satisfied. Unallocated points and ties select balanced body actions. These are trial policies.

Use this preflight when entering rule mode, changing the projected build or editing rule conditions. Keep the build tier aligned with the staged config. The result preserves positions of legal selections, replaces unavailable or excess elements, repairs zero-weight slots and reapplies the rule recipe switches. A qualified higher outcome wins on the same path. A locked item cannot change tier, mastery, story, awakening, acquisition or points. The return fields are `config`, `patch`, `slots`, `changed` and Chinese `reasons`.

```js
const staged = Arena.settings(game.config, { ...conditions, mode:'growth' })
const preferences = Arena.builds.recommend(build, staged)
const result = Arena.ruleLoadout(staged, preferences)
game.configure(result.config)
```

`game.applyRules(preferences)` applies the same repair directly to an already staged game. In creative mode it preserves the manual loadout. The lower-level `Arena.settings` and `game.configure` functions also support inspecting deliberately incomplete setups. A mode change uses that mode's default recipe switches, then applies any explicit switches in the patch. Playback restores the resulting settings from the tape without rerunning the point projection.

## Data

Raw recipe examples here describe the historical catalog. Use the guided projection above for the player-facing move list.

Read `Arena.catalog` for array collections. [Arena.catalog.policy](samples/catalog.js) owns trial defaults for slots, weights, timing, seed, input buffering, movement and recovery. Use `Arena.defaults('free')` or `Arena.defaults('growth')` for a fresh configuration with mode-specific route switches. All names and description strings are for Chinese UI. `Arena.maps` is an array of {id,name,bounds,spawn,props,targets}. All records have stable string IDs.

* `Arena.catalog.abilities[]` has {id,name,storyId,kind,outcomes:[outcomeId,...]}. IDs dash, attack, jump, fire (E-04), wind (E-06) and thunder (E-07). Kind body or element. `game.gate(abilityId)` returns the acquisition and loadout gate for each element. `acquired` and `masteries` accept partial edits by element ID. `fire` and `mastery` are aliases for fire acquisition and fire mastery. Treat a config as a read-only snapshot. Use `game.configure(patch)` for live changes and `Arena.settings(current,patch)` for a detached preview.
* The raw element gate requires K1, story and acquisition. Rule-mode automatic selection also checks awakening and allocation. K1 permits one equipped element. K2 and later permit two in this experiment. `spray` is a narrow sustained fire jet, `gust` a short crescent with light push and `bolt` a focused discharge against one target. See the [candidate names](../Story/Sandbox/技能元素与制作提案.md).
* **Archived unguided rules.** K1 `drive` pauses briefly and nudges the target. K2 `breakthrough` lands a localized vault. K2 wind → thunder (`storm`) needs both elements acquired and equipped, mastery 30 in each, story and awakening in rule mode. It can follow up once on a target hit by the preceding gust. A miss, immunity, cover or turning away can prevent contact. Inspect `linked_cast_id` on the resolved hit or `link_missed` when no eligible target remains. Late presses can still cast an ordinary bolt. This short handoff grants no F2 or campaign unlock.
* `Arena.catalog.routes[]` has {id,name,path:[abilityId,...],outcome:outcomeId,trial:boolean,description,requirements:{tier,awakened,story,elements,proficiency,mastery}}. In unguided rule mode K0 starts unpowered. K1 drive requires story and awakening. K2 breakthrough supersedes it for the same dash → attack input at proficiency 40. K2 ember uses fire → attack and requires fire acquisition and mastery 30. All three K2 routes require story and awakening. Higher tier values retain eligible lower routes until a different outcome is authored.
* Proficiency and mastery are trial sliders 0–100. The window spans 1–240 input ticks and cooldown spans 0–1200 ticks. In guided play the window caps the final-key offer. For three-key routes the first two actions must hand off directly with no intervening or claimed input. Use `game.offer()` for the remaining time, which can be shorter with focus off or near landing. Unguided play applies the window to each consecutive input gap. `game.gate(routeId)` returns {ok,reasons:[Chinese strings]} including loadout, checkbox, supersession and progression. `game.activeOutcomes()` lists unique eligible outcome IDs independent of temporary cooldown. `Arena.defaults()` returns a fresh configuration.
* `Arena.catalog.outcomes[]` has {id,name,description,motionId,branchId,...}. `Arena.catalog.motions[]` has {id,name,poseId,visualId,source,drawings,mirrors,bridges:[string,...],duration}. Duration in simulation ticks. `drawings` is a number or null for unestimated. `source` is borrowed, adapted or new. Mirrors count separately from drawings. `Arena.catalog.tags[]` has {id,name,default,description}.
* `game.state` has {clock,tick,paused,replaying,seed,mapId,map,player,targets,action,queue,history,cooldowns,events,hits,stop}. clock counts input ticks, tick counts world ticks. `action` is null or {castId,abilityId,routeId,outcomeId,motionId,age,duration,dx,dy,...}. `queue` contains locked actions with these IDs. `history` is recent input edges {clock,slot,abilityId,outcomeId,...}. `cooldowns` maps route ID to next allowed clock. `events` is bounded chronological records {clock,tick,type,text,...}. `hits` is total confirmed hits. Entities have {id,bodyId:'BODY-001',visualId,x,y,z,fx,fy,r,tags,...}. fx,fy are facing vector. Map positions are continuous logical pixels, y increases towards camera.

## Authoring boundaries

### Order of work

1. **Before artwork**, test input order, native travel and aerial steering, missed cues, first usable next command, collision, target policy and replay on BODY-001. Keep continuous aim independent of the number of drawn views. A different start pose alone does not warrant another motion slot.
2. **After the relevant engine contract passes**, make temporary effects against its real anchors. Hits need confirmed targets, water needs the supporting foot and foam depth, wind needs the release point, lightning needs planted contacts and vines need a victim-owned clock. Saber and flame need guard and equipment lifetimes. Fix the contract first if a branch would otherwise require a fake contact, shortened physical action or forced return to guard.
3. **After hands-on approval**, record the action IDs, reused M-numbers and any proposed new keys. Show the creator what cannot be expressed by existing poses. Commission final hand-drawn turns, contact, cloth, weapon and occlusion frames only after view tests. Use the mannequin until character production resumes.
4. **Before committing an atlas budget**, measure unique cels plus joins, compressed bytes, decoded peak RAM, texture uploads, simultaneous effects and frame times on target devices. Test rapid reversals and kit changes. Reuse cropped regions with pivots intact, retain pages while active and evict unused pages under an explicit budget. The estimates below inform experiments. They set no art quota.

### Architecture checks

Include the [next systems review agenda](#next-systems-review) when comparing state transitions and BODY-001 motion reuse.

Keep stable action IDs and simulation events when changing the drawings. Separate the last committed action, return of control, final hit opportunity and final visible frame. A settled body can respond to the next input while a previously emitted effect finishes at its own position. Track hand, weapon and foot anchors and near/far layer order per view. Verify the handedness and silhouette at a turn. A mirrored endpoint still needs a transition test.

**Aim belongs to the move.** Declare manual, area, release-time selection or continuous tracking in the move brief. Keep steering, facing, launch, collision and the drawing separate. Current rules keep player intent.

| Current case | Lock and follow-up |
| --- | --- |
| 贯星雷梭 | Keep the keydown heading, sample the world origin and available distance at t56, then check a piercing lane at t59. Later steering cannot pull the ray sideways. |
| 掌中孕风 / 缠藤 | Pick the nearest eligible unobstructed target in the aimed lane on release. Recheck that identity at impact. A lost target leaves a miss. |
| 浮岩 | Select the nearest eligible target in the forward lane when the stones launch. Keep the chosen identity and test the arrival point against that target. |
| 焰凰掠地 (trial) | Carry the heading of the input that starts this cast. That is 火焰附身 for a fresh chain, or 跳跃 if the coat is already active and the opening cast has ended. Air steering can move the release point. The bird sweeps along its own lane from that point, can hit multiple bodies once each, and stops at cover. |
| 凌霄引雷 / 紫霄雷庭 | Keep each landed strike at its world coordinate. Successive contacts move the front. |
| Nearby field or sweep | Check actual shape, height and occlusion. An area can hit several victims while using a left or right drawing. |

Keep exact vectors at the simulation boundary and capture them in the same input order for replay. Eight keyboard headings are one input source. An analog stick or touch adapter can supply a continuous vector. A one-time correction trades some manual precision for near misses. Continuous tracking adds steering, target loss, occlusion and replay decisions on later ticks. Require a deliberate per-skill choice of cone, distance, height, deterministic tie-break, lock instant, loss policy and player override before enabling either. Test crossing zero, mirrored aim, a moving target, an intentional miss and a reversal just after release.

**Check when the player can change direction.** Start a fresh cast facing right, steer down on the jump and press the finisher while holding left. Repeat after the opener has returned control. Record the facing, launch origin and flight heading separately. Choosing the player's latest direction on a later input is a manual aiming decision. Selecting an enemy or bending a shot toward one requires its own explicit rule.

#### Aim decisions before art

These are design questions for new moves and revisions. The current behavior is listed [above](#architecture-checks). A successful assist saves the intended hit while preserving deliberate misses, escape routes and the other targets the player lined up.

| What the player is doing | Decision to test first | What to watch in the street |
| --- | --- | --- |
| Escaping, dashing or jumping | Keep travel independent. Assign any target-dependent movement to an explicitly named attack beat. | A nearby enemy should leave the planned escape and air steering intact. |
| Closing for a physical strike | During anticipation, try a small reach adjustment toward a clear frontal target. Taper it toward the sides. Finish it by contact. | Feet, reach and strike meet together. A passerby cannot pull the actor sideways. |
| Picking one victim with 缠藤 or 掌中孕风 | Compare current nearest-in-lane with aim alignment first. Check whether a nearer body should intercept. Indicate the chosen direction before release. | A target lost at contact has an explicit miss or continuation. Make a target switch legible if the move allows one. |
| Sweeping a lane with 贯星雷梭 or 焰凰掠地 | Let the player choose the line at a declared input. Try a small release correction only for a clearly intended, otherwise empty line. Freeze the launch in the world. | Test shooting through a gap, leading a moving target, a close flanker and two opposite edges of the same lane. A correction that loses the second hit costs something. |
| Placing a field | Clamp to a reachable point at confirmation and show the footprint. A self-centered field uses the caster. | Arrival and persistent ground effects respect the chosen anchor even if enemies move. |
| Deliberately hunting a marked enemy | Make acquisition visible. Define turn rate, expiry, break on cover, cancellation and fallback separately. | The player can predict the switch from aiming to pursuit, including a loss of sight or disappearance. |

**Evidence behind these tests.** [Santa Monica's GDC talk, slides 94–112](https://media.gdcvault.com/gdc2019/presentations/Sheth_Mihir_EvolvingCombat.pdf#page=94) describes tuning approach by angle and the contact beat. [Riot's Irelia case](https://wildrift.leagueoflegends.com/en-us/news/dev/dev-irelia-dances-her-way-to-wild-rift/) separates a tap from a directed flick after reset priority sent players away from an intended victim. [Monster Hunter Wilds](https://blog.playstation.com/2024/09/25/monster-hunter-wilds-hands-on-with-the-opening-missions/) gives players a way to adjust heavy attacks in motion. [Diablo II: Resurrected](https://news.blizzard.com/en-gb/article/23722094/bringing-the-original-diablo-ii-experience-to-console) filters by context and limits HUD highlights. [League patch 13.24](https://www.leagueoflegends.com/en-us/news/game-updates/patch-13-24-notes/) makes cast-range clamping optional. [Juno](https://overwatch.blizzard.com/en-gb/heroes/juno/) separates acquiring targets and firing guided shots. These are interaction references only. Use paired street trials and player feedback before tuning assist strength.

#### Earlier measurements

**Evidence from the pre-change BODY-001 build.** The in-memory probes used the same input traces or poses for each comparison. These results guide design and do not establish device limits.

- A rushed dash into vines traveled 17–62 px over seven input timings. Dispatch at the collision-tested handoff produced 62 px every time with the same 16 px withdrawal. Test a wall and an opening hit separately. The palm can extend beyond the reachable endpoint. A separate orb trial restored dash at input tick 97 and kept the hit at 109. Cutting the cast at pose 95 without detaching the shot lost the hit.
- A nearest-view hand anchor had 7.13 px of error at the 95th percentile with eight headings. Interpolation between adjacent anchors reduced this to 1.67 px against the continuous rig. The fixture swept 360 headings over seven moves at contact and five ticks either side. This tests anchors only. A final cel needs an artist to inspect the seam, grip, feet and cloth. Keep the hit lane in world space. Choose additional drawings by segment.
- A software proxy sampled the 25 body tracks every ten ticks plus input, contact, peak and end poses. 587 poses × eight views yielded 4,696 cells. At 96 × 96 RGBA the raw estimate was 165.09 MiB. Trimming with a one-pixel border and deduplicating identical crops gave 3,128 distinct cells and 18.34 MiB including four-pixel alignment. Reconstruction matched each proxy cell. This excludes atlas gaps, mips, GPU uploads, cache churn, VFX and final art. A 63-target, 600-tick thunder trace on Node 24 / Core i9-12900H measured about 0.19 ms per warm simulation tick at p99 over five repeats. It did not time drawing. Profile the target hardware before adopting a spatial index or a memory cap.

**External references.** [tibo.dog](https://tibo.dog/about/) and its [unofficial transcript](https://poteto.fyi/en/prompts/tibo-dog-encoding-constraints-into-file-paths-and-lint/) motivate checking palette reuse and first download separately from decoded memory. [FuturLab's animation breakdown](https://80.lv/articles/the-animation-system-of-velocity-2x) describes combining movement with aimed actions. Test seams before reusing a segment. [Factorio's streaming report](https://www.factorio.com/blog/post/fff-264) discusses expensive allocation churn. Keep a live effect's pages resident through its last draw. [PixiJS spritesheet source](https://github.com/pixijs/pixijs/blob/dev/src/spritesheet/Spritesheet.ts) illustrates preserving source size, trim offsets and anchors. [Aseprite's CLI](https://www.aseprite.org/docs/cli/) documents duplicate merging. These are design references only. No third-party art, code or runtime was added.

Every `motion.code` is a permanent M-number alongside the semantic motion ID. Reordering the list never renumbers a slot. A visual binding references one pose source. `motion.poseKeys` retimes the drawing without changing `Arena.motionSample`, which owns world travel and elevation. A bridge ID identifies an integration task. Shared IDs count once when planning shared work. Directional projection, transitions and existing procedural poses give no reliable estimate of future drawn cels. The slot review field records the work still requiring an artist.

An accepted input locks the current direction and branch. The queue holds five pending actions. A matched recipe retains its prefix cues and replaces only the outcome selected by its last press. Suffixes stop at an already claimed finalizer. An airborne recipe needs its own pending or live jump. Landing closes that opportunity even when the configured window is longer. Hit stop advances the input clock only. Configuration changes keep accepted actions and clear recent matching history on a slot or mode change.

From K3, an [authored growth recipe](samples/routes/README.md) can use three presses, including repeated non-jump skills. An eligible short recipe consumes the first two presses immediately.

* **规则模式** selects recipes automatically. Author a default growth route (`trial:false`, omit `alternative`) with a prefix that stays clear of eligible short routes for the intended loadout. The [K3 fixture](core-test.cjs) uses `attack → attack → dash`. Its first two inputs are free. By contrast, `dash → attack → attack` stops at `drive` or `breakthrough` when qualified. Confirm `game.gate(routeId).ok` after applying the rule loadout and verify an actual cast.
* **创造模式** allows manual switches. Enable the longer route and disable every eligible short version sharing its first two presses. An optional alternative starts inactive. Selecting it replaces the choice for the same recipe type, tier and input order.

Selection uses the loaded catalog's input groups and the equipped skills. For each configuration, dispatch checks only the winning routes ending on the pressed key.

* `Arena.routeById(id)`, `Arena.outcomeById(id)` and `Arena.motionById(id)` return the catalog entry or `undefined`. `Arena.activeRoutes(config)` returns a read-only list of winners in catalog order after resolving short prefixes, independent of temporary cooldowns.
* `Arena.routeEnabled(config, id)` checks the switch alone. Use `game.gate(id)` for eligibility. `Arena.weightTotal(config, abilityId)` sums the weights for one ability.
* `Arena.routeDefaults(mode)` returns read-only switches by ID. `Arena.routeChanges(before, after)` returns changed switches only, using the new mode's defaults when `before` is null or the mode changes. `config.routes[id]` and the public tape retain the complete switch table.

Default target tags, descriptions and zero or one values live in [tags.js](content/tags.js). The training target role sets `tag:training` on spawn. Contact emits per-cast and per-hit event IDs, including immunity checks. `mastery_contribution` indicates eligibility only. In **规则模式** the accepted input must be at least K1 and awakened, including queued inputs. Training and immune targets are ineligible. The experiment contains no persistent campaign ledger, hit points, damage economy or mastery award.
