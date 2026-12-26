# Approved skill directory

**An idea only needs the input and intended result.** The implementer can cover the checks below in one short PR note. [Creator decisions](../../../Coordination/Dispatch.md) · [Studio setup](../../../CONTRIBUTING.md#workspaces) · [Move acceptance](../../samples/README.md#move-acceptance)

**A playable admission uses the ordinary player controls.** In **创造模式 → 招式 → 按阶选招**, equip a single on any of the three keys. Equipping all required abilities at the right tier enables the combo automatically. For example, at K5 put 凌霄引雷, 位移 and 贯星雷梭 on 1, 2 and 3. Press **3 → 2 → 1** to cast 紫霄雷庭. **招式监制 → 已入库** is the separate visual inspection view.

## Before authoring

- [ ] Name the physical families used and how each action works alone. Follow the [street comparison](../../samples/README.md#physical-controls-in-elemental-loadouts) for movement, attack, airborne control, missed branches and the cost of repeated slowdown. Document the observed difference and any intentional changes after commitment.

- [ ] Pick a stable ID, Chinese title, tier, discipline, reach, area and target count. Name the closest approved move. Credit borrowed techniques and assets. For effects identify the beat to keep and the cuts for this tier using the [production order](../../samples/README.md#effect-production-order).
- [ ] Identify existing singles and [catalog](../../samples/catalog.js) strikes to reuse. New poses and layers can share a contact mechanic. Flag genuinely new motions, shapes, projectiles, persistent control or input rules for engine work and tests. [Route JSON](../../samples/routes/README.md) covers the separate recipe extension workflow.
- [ ] Plan the **ability IDs in press order**, tier for each single, timing, missed cues and recovery. Trace physical keys to `BP-DASH`, `BP-JUMP` or `BP-ATK`, catalog branch, motion and M-number. Each elemental active needs an independently playable single.

## Build a playable draft

- [ ] Register `Arena.arts[id]` with `ready:0` in `Arena/samples/<source>.js`. Use IDs and stems matching `[a-z][a-z0-9-]*`. Add new scripts to `tasks.engine.requires` in [workspaces.json](../../../workspaces.json) and load once in [index.html](../../index.html) between [art-library.js](../art-library.js) and [performance.js](../../samples/performance.js). Follow the [study interface](../../INTERFACE.md#input-sources-and-linked-studies) for poses and notes. Give each layer a unique ID, name and visible solo frame.
- [ ] On new main records pair each `inputSources` entry with one `study.inputs` triple in **press order**. Use distinct keys from 1 to 3, Chinese labels and increasing 120 Hz ticks starting at 0. Original studies keep their pinned sources.

The [in-memory contribution test](../../library-test.cjs) borrows 引潮 from another bundle. Its path is `["dash","tidecall"]`. Rehearsal labels these steps **3 → 1**. A player with `["jump","dash","tidecall"]` presses **2 → 3**.

```js
inputSources: [
  {key:3, branch:'rush', detail:'横冲起步'},
  {key:1, ability:'tidecall', detail:'借潮出拳'}
],
study: {
  inputs:[[3,'位移',0],[1,'引潮',16]],
  // Root, beats, contact, response and recovery follow.
}
```

For a **new** elemental single use `{key:2, single:'seed', tier:2, detail:'近身落种'}`. In the same script give it a separate study and layers, `parent`, matching discipline and timestamp, declared tier and key, and title as base label. Add the branch when borrowing a catalog action such as E-04 `spray`. Check `Arena.artInputs.inspect(id)` on every cut.

- [ ] For supported strikes set `study.strike` to the outcome ID and align `x`, `z`, `beats`, `join`, `contact`, `hold`, `peak`, `fade`, `response` and `end`. The rehearsal dummy is scripted. Test a temporary registration in memory against real [street](../../core/practice.js) targets.
- [ ] Set a stable Unix completion time in milliseconds on the main and its linked cuts. Check **招式 → 招式监制 → 待监制**, singles, solo layers and full speed. Try both sides of the hit edge, a reversal, wrong, late and dropped inputs. Verify a miss gives no hit feedback, movement resumes, unequipping clears the cast and a recording replays.

## Record the decision and verify delivery

- [ ] After explicit creator approval add **one** JSON row in [approved.js](approved.js) in decision order. Keep the plain assignment and final semicolon. Match `id`, `title`, `tier`, `element` and `kind`. Supply sample stems in `source` and `extras`, and required preview IDs in `linked`. Preserve the decision during repairs. Campaign progression, balance and publication remain separate.
- [ ] Define each new single once in its owner's `abilities` with `id`, `name`, integer `tier` and Chinese `description`. A linked cut uses its own ID. `finish:true` plays the owner's strike ending, as for 风拳. A standalone single uses a one-ID `path`.
- [ ] A combo's `path` contains two or three distinct IDs from `dash`, `attack`, `jump` and learned singles of its discipline at or below its tier. Pure E-08 combinations can use physical IDs alone, such as `["dash","jump"]`. Keep the three `street` entries for legacy compatibility only. The live player uses `config.slots`.
- [ ] The [learned catalog](../skill-library.js) defaults to `delivery:"strike"`. The special orb, bind, thunder and tide handlers require their corresponding source tracks. Check `Arena.skillLibrary.errors` and fix any missing sources or unsupported delivery. Confirm `game.gate('skill.'+id)` and `Arena.learnedCombos(game.config)` after equipping. Toggle the combo off via `learnedRoutes` and verify its singles still work.
- [ ] Use Node 24 from the project root. Report results and unverified items.

```sh
node Arena/library-test.cjs
node Arena/seven-test.cjs
node Arena/review-test.cjs
node Arena/slot-test.cjs
node Arena/slot-ui-test.cjs
node Arena/practice-test.cjs
node tools/export-sandbox.cjs --check
node tools/check-project.cjs studio
```

- [ ] Open [Arena/index.html](../../index.html) from a clean extraction with sibling folders intact and no private files. Test each single at its first tier. Swap slots, use keyboard and pointer, then remove a required key. Check [desktop](../../../Skills/Open.cmd) startup and **招式有更新** during play. Verify the running attempt survives until confirmation. For an authorized handout run `node tools/export-sandbox.cjs`. Open `WorkspaceData/Share/Linjiang.html` alone and rebuild after changes. Keep generated files and private recordings local.
