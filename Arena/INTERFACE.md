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
core/logic.js
core/world.js
core/game.js
core/view.js
[UI]
```

## 智能体实验样板

[Arena.shelf](content/shelf.js) indexes the [sample sources](samples/README.md) and their dependencies. Use `Arena.shelf.find('route','drive')` or `Arena.shelf.get('route:drive')` for a qualified ID and `Arena.shelf.list('motion')` for one category. Each entry identifies its `owner`, `upstream` references and `dependencies`. Entries carry `status:'sample'` and `approved:false`. Only the creator can confirm an implementation, even when its upstream rule is locked or **规则模式** uses it automatically.

The desktop reads `readRouteBatch(root)` from [runtime.cjs](runtime.cjs). Pass `routes` and the parallel `sources` array together. Field sources have parallel map, enemy and encounter paths. `Arena.shelf.refresh()` validates the replacement index before committing it. Check source conflicts at the named owner. Test a proposed change against [move acceptance](samples/README.md#move-acceptance).

The frozen `Arena.routeLimits` in [routes.js](content/routes.js) is also available as `require('./Arena/runtime.cjs').routeLimits` from the project root. The desktop enforces `maxFiles = 2048`, `maxBytes = 4194304` (4 MiB total) and `maxRoutes = 2048` for [optional recipes](samples/routes/README.md). Before creating sessions, `Arena.loadRoutes(rows, sources)` validates the record limit, bindings and sample dependencies together. It replaces the optional set on success and keeps the previous registry on failure. Pass `[]` for the built-ins alone.

## Commands

* `const game = Arena.create({seed:7, mapId:'city-07', config:{}})` accepts optional parameters.
* `game.step(ticks=1)` runs 120 ticks per second. `game.move(x,y)` holds a vector until changed. Release via (0,0). `game.press(index)` takes a zero-based slot on keydown edge only. `game.pause(bool)` affects both clocks. UI owns keyboard, focus, clock scheduling and storage.
* `game.configure(partial)` merges weights and routes by ID, replaces the complete slots array. Re-read `game.config` after every change. For occupied swaps, swap both slot IDs in the passed array. Empty uses null. The slot array always has length 3. All weights zero disables that family. Use one positive weight for a fixed outcome.
* `game.reset({mapId,seed})` takes optional overrides, keeps config and starts a new tape. `game.place(x,y,tags={})` returns entity ID or null for invalid position. `game.remove(entityId)` and `game.tag(entityId,tagId,value)` return boolean. `game.resetTargets()` restores current encounter. Tag keys include the prefix, e.g. `tag:metal`, values are numeric 0 or 1.
* `game.reset({keepTargets:true})` retries the same map with current dummy placements and tags at their original ground positions. A conflict with the starting footprint restores the Field layout and sets `game.state.resetWarning`. An empty layout is valid. Temporary arrangements are session-only unless included in a recording.
* `game.tape()` returns JSON-ready recording from reset through current clock. `game.replay(tape)` starts timed playback from the beginning, advance using step. `game.stopReplay()` leaves playback at the current frame. `game.state.replaying` is false after the last frame. Pause is available while replaying. UI can keep and restore a separate live session by using a second game.
* `Arena.draw(canvas,game,{debug:false})` renders to current canvas. Logical coordinates are 800×450. `Arena.preview(canvas,motionId,phase)` displays a single motion at normalized phase 0–1. Resize by CSS for layout.
* `Arena.loadField(raw)` validates maps, enemies and encounters atomically. It throws on bad input and returns the new map list on success. Use `game.reset({mapId})` to enter a newly loaded field. Invalid startup data uses the local fallback. The desktop polls [sample route files](samples/routes/README.md) and applies them on page load or confirmed reload. An invalid edit reports a warning and preserves the running attempt.
* `Arena.validateTape(raw)` validates an `arena-tape/1` object and returns detached data or throws. Records contain rules, seed, map, config, commands and duration. An optional `setup` stores custom starting placements separately from the recorded map. An initial configuration snapshot is followed by sparse changes, including disabled alternatives. Replay supports recordings made against matching rules with up to 200,000 commands. Legacy recording formats stay with their original players. Pause spans consume no recorded ticks.
* Use `game.tape()` for interchange. The [records panel](ui/records.js) uses `game.localTake()` internally to share the rules and mode defaults across local takes. It reads older histories and restores the complete initial switches on export. Reordering keys inside an optional recipe's `requirements` preserves replay compatibility. Changed gates or route order require the matching catalog.

## The two play modes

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

Read `Arena.catalog` for array collections. [Arena.catalog.policy](samples/catalog.js) owns trial defaults for slots, weights, timing, seed, input buffering, movement and recovery. Use `Arena.defaults('free')` or `Arena.defaults('growth')` for a fresh configuration with mode-specific route switches. All names and description strings are for Chinese UI. `Arena.maps` is an array of {id,name,bounds,spawn,props,targets}. All records have stable string IDs.

* `Arena.catalog.abilities[]` has {id,name,storyId,kind,outcomes:[outcomeId,...]}. IDs dash, attack, jump, fire (E-04), wind (E-06) and thunder (E-07). Kind body or element. `game.gate(abilityId)` returns the acquisition and loadout gate for each element. `acquired` and `masteries` accept partial edits by element ID. `fire` and `mastery` are aliases for fire acquisition and fire mastery. Treat a config as a read-only snapshot. Use `game.configure(patch)` for live changes and `Arena.settings(current,patch)` for a detached preview.
* The raw element gate requires K1, story and acquisition. Rule-mode automatic selection also checks awakening and allocation. K1 permits one equipped element. K2 and later permit two in this experiment. `spray` is a narrow sustained fire jet, `gust` a short crescent with light push and `bolt` a focused discharge against one target. See the [candidate names](../Story/Sandbox/技能元素与制作提案.md).
* K1 `drive` pauses briefly and nudges the target. K2 `breakthrough` lands a localized vault. K2 wind → thunder (`storm`) needs both elements acquired and equipped, mastery 30 in each, story and awakening in rule mode. It can follow up once on a target hit by the preceding gust. A miss, immunity, cover or turning away can prevent contact. Inspect `linked_cast_id` on the resolved hit or `link_missed` when no eligible target remains. Late presses can still cast an ordinary bolt. This short handoff grants no F2 or campaign unlock.
* `Arena.catalog.routes[]` has {id,name,path:[abilityId,...],outcome:outcomeId,trial:boolean,description,requirements:{tier,awakened,story,elements,proficiency,mastery}}. In rule mode K0 starts unpowered. K1 drive requires story and awakening. K2 breakthrough supersedes it for the same dash → attack input at proficiency 40. K2 ember uses fire → attack and requires fire acquisition and mastery 30. All three K2 routes require story and awakening. Higher tier values retain eligible lower routes until a different outcome is authored.
* Proficiency and mastery are trial sliders 0–100. The window spans 1–240 input ticks per gap and cooldown spans 0–1200 ticks. `game.gate(routeId)` returns {ok,reasons:[Chinese strings]} including loadout, checkbox, supersession and progression. `game.activeOutcomes()` lists unique eligible outcome IDs independent of temporary cooldown. `Arena.defaults()` returns a fresh configuration.
* `Arena.catalog.outcomes[]` has {id,name,description,motionId,branchId,...}. `Arena.catalog.motions[]` has {id,name,poseId,visualId,source,drawings,mirrors,bridges:[string,...],duration}. Duration in simulation ticks. `drawings` is a number or null for unestimated. `source` is borrowed, adapted or new. Mirrors count separately from drawings. `Arena.catalog.tags[]` has {id,name,default,description}.
* `game.state` has {clock,tick,paused,replaying,seed,mapId,map,player,targets,action,queue,history,cooldowns,events,hits,stop}. clock counts input ticks, tick counts world ticks. `action` is null or {castId,abilityId,routeId,outcomeId,motionId,age,duration,dx,dy,...}. `queue` contains locked actions with these IDs. `history` is recent input edges {clock,slot,abilityId,outcomeId,...}. `cooldowns` maps route ID to next allowed clock. `events` is bounded chronological records {clock,tick,type,text,...}. `hits` is total confirmed hits. Entities have {id,bodyId:'BODY-001',visualId,x,y,z,fx,fy,r,tags,...}. fx,fy are facing vector. Map positions are continuous logical pixels, y increases towards camera.

## Authoring boundaries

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
