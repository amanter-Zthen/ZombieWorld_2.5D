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
core/view.js
content/library/approved.js
content/art-library.js
samples/windstep.js
samples/strata.js
samples/metal.js
samples/briar.js
samples/thunder.js
samples/tide.js
samples/fire.js
samples/cinder.js
samples/performance.js
samples/wind.js
core/direction.js
core/sequence.js
content/skill-library.js
core/practice.js
[UI]
```

## Current player and art review

The player opens both profiles with `guided:true` and shared `focus` preference. The left and right selectors use the same live `game.config.tier`. Apply `Arena.guidedRoute(route,config)` to the catalog, then `game.gate(id)` for actual availability. K0 uses singles. From K1, guided `drive` uses `motion.punch` in both modes as a practice control. This bypasses the story and awakening flags for that drill alone. The campaign still requires both flags. Creative includes `rising` and `falling`. The archived route descriptions below apply to unguided use. Optional recipes keep their own gates.

`game.offer()` returns null or `{keys,left,total,rate}` with zero-based eligible inputs. The clock runs at 120 Hz. Focus stretches up to 12 world ticks over the default 72 input ticks. Turning it off keeps the world-frame boundary. Changing tier invalidates the old prefix. An unmodified guided drill can still use rules v4. A normal recording that uses the learned library stores its skill dependencies under rules v6 in `arena-tape/1`. The v3 reader keeps its original behavior.

The street renderer reads the same offer for a player-centered vignette and up to 4% zoom. Reduced motion suppresses the zoom. Committing or missing an input releases the effect. Pause, reset, focus-off and inspection clear it. Camera transforms stay in the renderer and never enter hit tests or recordings. See [camera checks](camera-test.cjs).

### Normal street skills and saved practice takes

[Registry rows](content/library/approved.js) describe each `path` in technique IDs. The [input validator](content/art-library.js) checks sources and the [skill catalog](content/skill-library.js) resolves each single and combination after the study scripts load. Keep each `abilities` definition with its owner, even when multiple paths reuse it. See the [admission contract](content/library/README.md).

`Arena.skillLibrary.ability(id)` and `.combo(id)` retrieve the registered records. For a guided creative game, `game.configure({tier:5,slots:['thunderfall','dash','thunderseed']})` gives **紫霄雷庭** on buttons **3 → 2 → 1**. Check `game.gate('skill.thunder')`, `Arena.learnedCombos(game.config)` and `game.offer()?.keys` for the live route and its next button. `game.configure({learnedRoutes:{thunder:false}})` turns off this combination while keeping the two lightning skills. The street uses `config.slots` throughout. `state.practiceId` stays empty.

The first `game.press(slot)` starts the actor's track on the live map. Enter follow-ups in order before their authored cues or use `game.offer()` during the final 12 world ticks of each decision. Movement uses collision-checked root deltas along the opening heading. `state.practiceCast` tracks commitment and target evidence. `state.sequence.live` identifies the active pose and effects. A completed learned combination emits a `skill.`-prefixed route ID. Its `state.practiceCast.learned` flag distinguishes the ordinary slot path from historical preset recordings. Airborne openings can land without the strike. A gathered orb can leave the palm on its own. Standalone wind punch and ground shock borrow only their respective finishes. The throw and plant commit to one real target at release and recheck cover, height, range and immunity on contact. The plant can hold that target after the player recovers.

For compatibility, [practice](core/practice.js) retains the historical `street` bindings for `game.practice(id)` and v5 takes. The default player uses the normal slot controls. Check these paths separately with `node Arena/slot-test.cjs` and `node Arena/practice-test.cjs`.

### Whole-move rehearsal

The [motion timing archive](content/motion-curves.json) preserves two reusable curves, `heavyOverhead` and `groundSweep`. It separates observations in seconds from the original pre-revision 120 Hz Arena tracks. Reuse the normalized timing, root offsets and weapon angles with a new rig. The archive is an authoring reference and requires no runtime loader.

**招式 → 招式监制** lists ready main studies awaiting approval in ascending readiness order. Linked singles and shorter combinations play independently in the same review box under their parent. The [approval registry](content/library/approved.js) preserves creator decision order. Each frozen `Arena.artLibrary` record has a stable `id`, Chinese `title`, `element`, `tier`, `kind`, project-relative `source`, `dependencies` and `street` slots. `scope:'visual'` records what the creator accepted. Confirm street readiness separately through the resolved skills, inputs and live delivery. Its optional `linked` array lists dependent study IDs. The fifth decision covers `briar` only. Its linked single `briarbind` remains available as **关联单招** and through normal loadout selection under its parent approval. The sample shelf, progression gates, physical routes and recordings keep their own identities and status.

Each new classic script registers `Arena.arts[id]` before [performance.js](samples/performance.js). Set `ready:0` while drafting. After validating the work, record the completion time as a literal Unix timestamp in milliseconds. Keep that value stable across reloads. Filter out drafts, children with a `parent` and library IDs when assembling the main review list. Keep the current selection by ID as work arrives. A creator decision places a performance in the library.

Each record provides `title`, `tier`, `element`, `kind` (`combo` or `single`), `idea`, `scale`, `poseNote`, `study`, `poses(helpers)`, `layers` and `draw(c,p,state,front,on)`. Motion keys span the initial stance through recovery. Root tracks `study.x` and `study.z` use `[frame,value,optionalTangent]` keys. The first X key sets the actual starting mark with zero initial velocity. The first impact drives the isolated dummy response. Leave the street action null.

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

#### Armed guard and physical variants

`metalform` holds the guard from tick 60 onward. Its rehearsal-only `followUp` connects key 3 to `metalstrike` at the shared guard without repeating formation. The two grounded attacks share this single-handed guard. The aerial cut retains its original opening from tick zero. The aerial `metal` keeps jump on key 2. The grounded `metalcut` explicitly selects `BP-DASH` → `motion.rush` (M-0004) on key 2. Both use `BP-ATK` → `motion.sweep` (M-0008) as their attack source.

Declare a physical change on the linked combo row with `slotOverrides:{2:{branch:'rush',detail:'…'}}` using the one-based key. Keep the parent source valid and validate the alternate branch against the same catalog. Declare the independent expectation `slotOverrides:{2:'rush'}` on the test's child record. Other keys retain strict inheritance. The armed stance and branches leave street equipment, progression and combat unchanged.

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

For a decision that slows both tracks, set `study.decisionSpan` to two integer pose indices `[start,endExclusive]` with `0 <= start < endExclusive <= study.end`. End the span by contact. With focus on, playback distributes those poses evenly over the configured window. A budget at or below the span length, or focus off, plays each pose once. This mode takes precedence over `study.focus`. The timeline repeats samples at the rational rate `span / total`, so `worldTick === t` and the displayed `worldRate` is that ratio during the span and 1 elsewhere.

K4 earth uses `[64,74]`. At 1× the ten grounded poses take 72 playback ticks (0.6 seconds) by default. Key 3 starts at playback tick 136, first ascent at 138 and dummy contact at 191. With focus off the same events occur at 74, 76 and 129. Find a cue's first playback tick with `cut.timeline.indexOf(t)`. When toggling focus during playback or pause, use `Arena.sequence.remapCursor(oldCut,newCut,cursor)` to retain fractional progress through the current pose or contact hold. Manual preview speed scales timeline consumption independently.

Without a decision span, the actor advances one pose per tick outside holds. The world clock advances by `worldRate` per pose. Set `study.focus` to `[start,slow,unwind,normal,depth]` for a background slowdown. The rate eases down over the first pair, holds through the windup and eases back to 1 over the last pair. Depth in [0,1] defaults to 1 for the full live slowdown. A move without timing data inherits a gather ahead of release. Focus off or a window of 12 ticks or less gives normal speed in this mode. Use `node Arena/focus-test.cjs` to check both clocks, effect isolation and playback.

Render with `Arena.draw(canvas,{state:frames[t],config,reviewId:id})`. [Performance](samples/performance.js) supplies the body and projected palm position. [Wind](samples/wind.js) draws behind and in front of the performer. Use `Arena.direction.layers(id)`, `read(id)` and `apply(id,{effects,blend})` to compare layers and `apply(id,null)` to reset them. The review keeps optional local drafts in `zw.arena.review.v1`. Replays record gameplay independently of art preferences. See [art direction](samples/README.md#art-direction-pass) and run `node Arena/review-test.cjs` from the project root.

## 智能体实验样板

[Arena.shelf](content/shelf.js) indexes the [sample sources](samples/README.md) and their dependencies. Use `Arena.shelf.find('route','drive')` or `Arena.shelf.get('route:drive')` for a qualified ID and `Arena.shelf.list('motion')` for one category. Each entry identifies its `owner`, `upstream` references and `dependencies`. Entries carry `status:'sample'` and `approved:false`. Only the creator can confirm an implementation, even when its upstream rule is locked or **规则模式** uses it automatically.

The desktop reads `readRouteBatch(root)` from [runtime.cjs](runtime.cjs). Pass `routes` and the parallel `sources` array together. Field sources have parallel map, enemy and encounter paths. `Arena.shelf.refresh()` validates the replacement index before committing it. Check source conflicts at the named owner. Test a proposed change against [move acceptance](samples/README.md#move-acceptance).

The frozen `Arena.routeLimits` in [routes.js](content/routes.js) is also available as `require('./Arena/runtime.cjs').routeLimits` from the project root. The desktop enforces `maxFiles = 2048`, `maxBytes = 4194304` (4 MiB total) and `maxRoutes = 2048` for [optional recipes](samples/routes/README.md). Before creating sessions, `Arena.loadRoutes(rows, sources)` validates the record limit, bindings and sample dependencies together. It replaces the optional set on success and keeps the previous registry on failure. Pass `[]` for the built-ins alone.

## Commands

* `const game = Arena.create({seed:7, mapId:'city-07', config:{}})` accepts optional parameters.
* `game.step(ticks=1)` runs 120 ticks per second. `game.move(x,y)` holds a vector until changed. Release via (0,0). `game.press(index)` takes a zero-based slot on keydown edge only. `game.pause(bool)` affects both clocks. UI owns keyboard, focus, clock scheduling and storage.
* `game.configure(partial)` merges weights, routes and learnedRoutes by ID, replaces the complete slots array. Re-read `game.config` after every change. For occupied swaps, swap both slot IDs in the passed array. Empty uses null. The slot array always has length 3. All weights zero disables that family. Use one positive weight for a fixed outcome in creative mode. For rule-mode fire selection see [Fire trials](#fire-trials).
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

## Fire trials

The existing `fire` slot owns three singles. The `ember` recipe uses the spray opening followed by attack. A blade or wheel edge never supplies the opening of a recipe, so a buffered attack after either move remains a normal attack.

| Trial | Control | Fire input | Eligibility in rule mode |
|---|---|---|---|
| 喷焰 | Z | `spray` | K1 fire |
| 焰弧横扫 | X | `spray` → attack, route `ember` | K2, fire mastery 30, attack equipped |
| 灼炎斩 | C | `blaze` → optional recast | K2, fire mastery 30 |
| 赤焰坠轮 | V | `wheel` | K3, fire mastery 60 |

The comparison controls change the loadout. Combat still uses three slots. The rule-mode upgrades require story, awakening and acquired fire. `Arena.fireReady(config,id)` checks progression. `game.gate(id)` also checks the current weight or route and equipped slots. The inspector can preview a candidate with `Arena.gate(Arena.settings(game.config,{fireChoice:id}),id)`.

* In creative mode `Arena.fireTrial(id,true)` returns a fixed-punch trial patch with the relevant fire weights and recipe switches. `Arena.blazeTrial(true)` remains available. `Arena.equippedFire(config)` returns the selected trial ID, or null for an ambiguous or unequipped pool.
* Guided creative play uses the live tier. Its default fire single is spray. Explicit `ember` enables the gated arc recipe, and a selected wheel falls back to the slash at K2 or spray at K1. The standalone creative study uses `guided:false` and keeps its manually chosen pool.
* In rule mode `game.configure({fireChoice:id})` accepts `auto`, `spray`, `ember`, `blaze` or `wheel`. The default `auto` picks the highest eligible single and follows automatic recipe selection. A selected lower move survives build projection. Losing eligibility temporarily falls back to a legal single and retains the preference for recovery. An explicit `spray` choice (Z) keeps fire → attack as spray followed by a normal attack. Selecting `ember` (X) uses the same opening and permits the fire → attack recipe when its gate and input timing are satisfied.
* A fire selection change clears prior input matching, pending fire moves, the old formation, flights, sword burns and wheel fields. A live swing or wheel keeps its physical impact and recovery. An interrupted formation cannot reappear, and an interrupted wheel stops pulling and cannot leave a new field. Editing the `ember` switch also clears the input prefix. Reordering slots keeps a live guard when fire remains equipped.
* Tape schema `arena-tape/1` keeps public rules v3–6, including practice signatures and the learned-slot `skills` table. Fire trials use v7, or v8 for a take that also uses learned skills or rehearsal. The signature covers volley multipliers, the pull and field data. Standalone v7 tapes with the same catalog recover their original `guided:false` and `focus:true` defaults. Older private fire v4–6 experiments require their own players and remain exportable from local history.

## Blaze

Both cuts share the `blaze` outcome and permanent slot `M-0025`. Durations count world ticks at 120 Hz. Contact intervals include both endpoints.

* Each accepted fire press captures its own direction and `blazeStage`. Read `Arena.blazeMotion(stage)` or `Arena.actionMotion(action)` for the current clip. Pass a fourth argument of `2` to `Arena.preview(canvas,'motion.blaze',phase,2)` for the return cut. The default preview uses stage 1.
* Stage 1 is a horizontal sweep lasting 96 ticks. It deals 18 once per target at ages 42–53. Three swords form at age 88, the earliest transition. A fresh press at ages 76–87 can buffer stage 2. An earlier repeat is rejected. Stage 2 is a downward cut lasting 78 ticks. It deals 24 at ages 38–49, emits a visual `blazeScar` at age 54 and allows transitions from age 64. Each cut expands to a 95-pixel sector with a 40° half angle.
* `state.swords` holds `castId`, `born`, `expires`, ready `slots` and `reserved`. The window includes its first input tick and ends at `born + 600`, even if the ready list is empty. The next fire edge in that window takes priority over a recipe ending in fire and reserves all ready swords. The accepted action survives expiry and cannot seed another recipe. A miss ends the sequence. A late fire press starts a fresh sequence under the normal loadout rules.
* `Arena.blazeBusy(state)` is true while an opening or return cut is pending or active, or the guard is open. During that time extension recipes that would repeat the opening are skipped, so an attack can still trigger a pursuit. A recipe can start the sequence independently, for example after a creative fire press that casts spray.
* A pursuit requires a direct press of the `attack` ability with no recipe and an outcome of `punch`, `kick` or `sweep`. The first confirmed contact sends one sword to that target. Movement collisions, jumps, elements and recipe finishers leave the formation intact, including recipes that reuse a basic attack's motion.
* Each flight reserves a slot for 42 world ticks and deals 12 on impact. Losing a target or hitting cover returns the sword only to its original open formation. Expiry leaves existing flights intact. Stage 2 launches the reserved swords together at its first confirmed target, closest first for same-tick ties. `state.flights[].volley` distinguishes these from ordinary pursuits. A secondary hit grants no mastery and never triggers another pursuit.
* `target.burn` holds the stack count in `stacks`, shared expiration in `expires` and next pulse in `next`. A pursuit impact adds one stack up to two and refreshes 720 input ticks. Damage is 5 per stack every 120 input ticks. An intervening stack change banks the elapsed portion at its previous rate. The final partial pulse pays its exact fraction. Hit stop advances input time, pause freezes both clocks.
* A due pulse runs before contacts. Stage 2 can strike several targets for 24 each. Only the first valid contact is assigned the volley. `action.volleyCount` counts swords that actually launch, excluding earlier pursuits and blocked departures. `action.volleyTargetId` is null when none launch. A late loss of a launched sword can cancel its direct hit.
* If the recipient already has a sword burn, apply `(expires - clock) × stacks × 5 / 120 × multiplier` once at launch and halve its remaining duration. The multiplier comes from `hit.recast.multipliers[volleyCount]`. With zero launches the burn keeps its original duration and normal pulse schedule. Other targets hit by the cut keep their own burns. Each finishing blade deals 12 direct damage with no new burn. Earlier ordinary pursuit blades retain their ability to ignite during the return cut.
* A fresh opening of the same skill preserves old burns. This allows a later three-sword volley to use the full multiplier. `burn_detonated` and its `detonateHit` effect expose `volleyCount` and `multiplier`.

| Swords launched | Multiplier | Extra damage for 4 s at one stack | Extra damage for 4 s at two stacks | Time left |
|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 4 s |
| 1 | 1 | 20 | 40 | 2 s |
| 2 | 1.25 | 25 | 50 | 2 s |
| 3 | 1.5 | 30 | 60 | 2 s |

## Wheel

The `wheel` outcome uses `motion.wheel`, permanent slot `M-0026`. It lasts 132 world ticks and can transition from age 112. From the first world tick the vortex spins and grows, reaching full size overhead at age 64. The disc then drops diagonally to the ground at age 84. Its single impact deals 50 per eligible target, pushes 28 pixels, lifts 14 pixels and causes 8 ticks of hit stop on contact.

* `Arena.wheelTarget(state,edge)` computes `action.wheelTarget` at cast start from the locked input heading. The point lies up to 85 pixels forward. The nearest street edge or obstacle shortens the ray. The 55-pixel impact disc tests each target circle at that point, with a 16-pixel height tolerance, immunity and cover checks.
* From ages 1–83 the pull checks targets within 145 pixels of that point on every world tick. It skips immune, elevated and occluded targets. `action.pullTargets` lists current eligible IDs. The pull slows near an 18-pixel center ring, uses normal collision resolution and preserves the original placement for retry. It grants no hit, burn or mastery.
* `Arena.wheelSample(state,action,age)` returns the moving center `x,y,z`, heading `dx,dy`, ground target `tx,ty,tz`, `charge`, `radius`, `spin` in radians, flight progress `flight` and signed ticks since contact `impact`. A missing age uses the action's current age. Isolated previews can use a player in place of state. The wheel radius reaches 36. Its center rises to 90 pixels above the feet and ends 24 pixels above the ground.
* Ground contact emits `wheel_impact` and creates a 66-world-tick `wheelImpact` even on a miss. Each confirmed target receives its own `wheelHit`. The longer-lived field is stored separately in `state.wheelFields[]` with `castId`, center `x,y,z`, heading `dx,dy`, `reach`, `born` and `expires`.
* Each field lasts 360 input ticks. The landing tick pays the impact only. A target with its foot position inside the 55-pixel circle, within height tolerance and with a clear path to the center, takes 5 damage per 60 ticks. Immunity blocks exposure. The timer includes hit stop and freezes during pause. A full three seconds adds 30 damage.
* `target.wheelExposure` counts occupied ticks independently of `target.burn`. Entry midway through a pulse earns only the fraction spent inside. Exit and expiry settle the remaining fraction. Re-entry follows the field's original clock and deadline. Each landing expires independently. Overlap uses a single exposure clock per target and pays at most once per input tick. Changing fire selection or restoring the encounter clears fields and pending exposure.

## Training damage

`resolved_damage_or_control` carries `damageKind` values `slash`, `sword`, `volley`, `burn`, `detonate`, `wheel` or `wheelField`. Use this event stream alone for damage events. Related `burn_applied`, `burn_tick`, `burn_detonated`, `burn_expired`, `wheel_field_started`, `wheel_field_tick` and `wheel_field_expired` records describe status transitions. Field pulses show a `wheelFieldHit` and grant no mastery or additional hit count. The existing `state.swordDamage` and each target's `swordDamage` include all seven kinds. `swordHp` starts at 1,000 for each training target and refills on the next damaging event after depletion. These values stay in the current attempt.

## Authoring boundaries

Every `motion.code` is a permanent M-number alongside the semantic motion ID. Reordering the list never renumbers a slot. A visual binding references one pose source. `motion.poseKeys` retimes the drawing without changing `Arena.motionSample`, which owns world travel and elevation. A bridge ID identifies an integration task. Shared IDs count once when planning shared work. Directional projection, transitions and existing procedural poses give no reliable estimate of future drawn cels. The slot review field records the work still requiring an artist.

An accepted input locks the current direction and branch. The queue holds five pending actions. A matched recipe retains its prefix cues and replaces only the outcome selected by its last press. Suffixes stop at an already claimed finalizer. An airborne recipe needs its own pending or live jump. Landing closes that opportunity even when the configured window is longer. Hit stop advances the input clock only. Slot and mode changes clear recent matching history. Changing fire selection also discards the previous selection's pending fire moves.

From K3, an [authored growth recipe](samples/routes/README.md) can use three presses, including repeated non-jump skills. An eligible short recipe consumes the first two presses immediately.

* **规则模式** selects recipes automatically. Author a default growth route (`trial:false`, omit `alternative`) with a prefix that stays clear of eligible short routes for the intended loadout. The [K3 fixture](core-test.cjs) uses `attack → attack → dash`. Its first two inputs are free. By contrast, `dash → attack → attack` stops at `drive` or `breakthrough` when qualified. Confirm `game.gate(routeId).ok` after applying the rule loadout and verify an actual cast.
* **创造模式** allows manual switches. Enable the longer route and disable every eligible short version sharing its first two presses. An optional alternative starts inactive. Selecting it replaces the choice for the same recipe type, tier and input order.

Selection uses the loaded catalog's input groups and the equipped skills. For each configuration, dispatch checks only the winning routes ending on the pressed key.

* `Arena.routeById(id)`, `Arena.outcomeById(id)` and `Arena.motionById(id)` return the catalog entry or `undefined`. `Arena.activeRoutes(config)` returns a read-only list of winners in catalog order after resolving short prefixes, independent of temporary cooldowns.
* `Arena.routeEnabled(config, id)` checks the switch alone. Use `game.gate(id)` for eligibility. `Arena.weightTotal(config, abilityId)` sums the weights for one ability.
* `Arena.routeDefaults(mode)` returns read-only switches by ID. `Arena.routeChanges(before, after)` returns changed switches only, using the new mode's defaults when `before` is null or the mode changes. `config.routes[id]` and the public tape retain the complete switch table.

Default target tags, descriptions and zero or one values live in [tags.js](content/tags.js). The training target role sets `tag:training` on spawn. Contact emits per-cast and per-hit event IDs, including immunity checks. `mastery_contribution` indicates eligibility only. In **规则模式** the accepted input must be at least K1 and awakened, including queued inputs. Training and immune targets are ineligible. The experiment contains no persistent campaign ledger, hit points, damage economy or mastery award.
