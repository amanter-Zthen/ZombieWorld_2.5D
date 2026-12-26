# City 07 · Skill development · 2026-12-26

Use the [engine profile](../CONTRIBUTING.md#workspaces) for independent runtime work. Run `node tools/check-project.cjs engine` and `node Kinetics/check.cjs` there. Use the studio or full profile for `--all` and historical comparisons.

**Content goes in [Skills](../Skills/README.md).** Use the [read-only Windows launcher](../Skills/Open.cmd) for the independent window. It starts with the street playable and the project panel collapsed. The desktop window scans both skill roots every three seconds, leaves the running session intact and waits for explicit activation. The renderer and file browser are optional for engine use.

```js
const {simulation, catalog, library, tapes} = require('./Kinetics/runtime.cjs').engine();
const game = simulation.create({catalog, seed: 713});
simulation.step(game, {edges: [{slot: 1}]});
```

The City 07 adapter still depends on the existing street simulation, stage and layout in Lab. The engine entry works independently of the workbench host, its SQLite archive, browser UI and story. [assembly.js](assembly.js) compiles the skill graph, [library.js](library.js) resolves sources and saved builds, and [studio.js](studio.js) connects the tree to the practice page. Shared mechanics use the `skill-engine/1` contract and the mannequin renderer uses `mannequin/1`. Update these identities if compatibility changes.

Open [index.html](index.html) from disk in a current browser. Keep the adjacent [Lab](../Lab/) directory with it. The offline page uses local scripts and works without a package manager or a service. The [workbench](../Workbench/README.md) serves the same page under **技能开发区**. Select **原版** for the original fire trial, archive and disk recordings. The two practice entry points can have different browser storage. Export a JSON file to move a record between them.

**地图与敌人** loads [Field maps, enemy prototypes and starting encounters](../Field/README.md) into the same street. The desktop and workbench discover edits automatically. Offline, select the **Field** folder from that panel. Choose the numbered 07 training fixture or an experimental layout and click **载入地图**. **放置** and **移除** work directly on the street. **恢复初始** restores that load's initial formation. **返回常规街区** leaves the temporary override and re-enables the original layout editor. Every accepted edit restarts the attempt. Record or mark a take before replacing it.

## Play a controlled comparison

Use WASD for movement, 1 / 2 / 3 for physical slots or ← / ↓ / → as aliases. Space and P pause. R resets the scene while retaining the kit. **调手感 → 进阶调试 → 空格跳跃** optionally maps Space to the equipped jump slot. If that slot is replaced, Space in this mode is inactive. P still pauses. The **对比** buttons play an isolated sequence. **返回试跑** resumes the suspended attempt with its timing feedback intact.

| Default keys | Sequence | Observable result |
| --- | --- | --- |
| 1 → 3 | Dash, jump | One ordinary arc and landing. No finisher, no launch and no cooldown. |
| 1 → 3 → 2 | Dash, jump, attack | 上勾气冲 catches targets ahead on the upward scoop. |
| 3 → 1 → 2 | Jump, dash, attack | 坠地震击 redirects the jump downward. A radial wave begins at contact. |
| 2 → 3 → 1 | Attack, jump, dash | 凌空飞撞 drives forward in midair and sends the struck targets away. |
| 1 → 2 → 3 with fire in slot 3 | Dash, attack, fire | 旋焰横扫 uses the City 07 rotating fire wall. |
| 2 → 1 → 3 with fire in slot 3 | Attack, dash, fire | 燕翼冲焰 extends the dash to twice its stride on a clear lane and projects two wings. |

The right panel shows the three bindings, active variants, their probabilities and equipped finishers. Choose a preset, set a single slot, or leave any slots empty. Selecting an equipped skill swaps positions. Selecting a reserve replaces the occupant. The fire preset equips dash, attack and fire. Fire may occupy any slot, but the two stock fire recipes require all three of those skills. Other sets can use their single moves and any registered matching recipes.

Watch the top left for the next key and the remaining time. The top right displays available routes and cooldowns. The result on the street counts distinct targets for that finisher. The lower strip counts all contacts for the session. A missed window displays the delay or landing, and an accepted move can still miss its target.

At 120 Hz the default opener permits 96 ticks. The last edge must arrive within 72 ticks for physical finishers, or 120 for the fire routes. The deadline tick is included. Landing closes the air branch. Each recipe has its own 360-tick cooldown. Earlier or later inputs remain usable as ordinary moves. An accepted release can wait for the preceding animation without losing its timing. Balance values and the third physical recipe are trial choices.

## Adjust timing and capture feedback

**调手感** opens parallel tuning cards for the keys selected below the play area. Each can change its own move probabilities and finishers. **进阶调试** holds the practice switches and physical finishing window. **编辑街区** supports dragging targets and obstacles, undo and layout import or export. Changing the timing rules or applying a map begins a new attempt. Save the current one with F9 first if needed.

- The session defaults are `{focus:false, focusPercent:15, combos:true, cooldown:true, physicalWindow:72}`. The physical window slider covers 24–120 input steps. Fire and custom routes use their own windows.
- **凝时衔接** slows the action when the second move starts and a finisher is still pending. The target rate is 10–50% of normal. The 120 Hz input clock, deadlines and cooldowns keep running. At normal playback speed, step 72 is accepted for a default physical finisher if still airborne, and step 73 is late. **半速** slows both the input clock and the action.
- **记下这次** or F9 saves the current take up to that instant, pauses play and focuses the note field. Press Enter to store a note. The selected take contains the latest result, input times and the kit. **导出记录** includes the note. F8 starts from spawn and a second press ends the recording. F9 also ends an active F8 take.
- **测试记录** retains the latest eight saved takes in browser storage when available. Use **观看** to review, **复算** to compare the terminal state and **导出记录** to share. **回放本轮** leaves the live run in memory. **导出本轮** exports the live session without the saved take's annotation. No automatic upload occurs.

A kit still has exactly three positions. A cleared position is `null` and pressing it consumes no random draw or input edge. Optional `disabledRoutes` stores sorted unique route IDs. Old recordings omit the field. Rebinding clears queued inputs. Switching off one route removes its queued finisher and keeps the current action, other queued moves and cooldowns. `compatible(kit)` gives all matching routes and `available(kit)` gives the enabled subset.

## Legacy single-pack editor

Use [the multi-file contract](../Skills/README.md) for new skills. The instructions here describe the earlier single-pack scratch editor. Unload project skills before applying a standalone scratch experiment.

1. Open **调手感 → 技能试验**. It contains a complete wind-pressure example. Use **独立自测** to force each selectable move once, try each combo and replay each isolated trial. This leaves the running world untouched. The hit count describes contact in the default scene. A miss is a legitimate outcome.
2. Change the numbers or a route. **应用并试跑** validates and runs the probes before replacing the session. The first recipe supplies the initial slots. The example binds wind to slot 3 and offers two base moves and one finisher. A rejected edit leaves the old session available.
3. Use **导出配置** to share one JSON file. **导入配置** loads it into the editor. The active prototype is session-local and is included in exported tapes. One experimental pack can be active at a time. Reloading the page restores the regular kit.
4. Run the checks from the project root with Node 24. Use a local pack path as the last argument to check a collaborator's file. The original suite runs in a separate process with a temporary database.

```sh
node Kinetics/check.cjs
node Kinetics/check.cjs --all
node Kinetics/check.cjs path/to/skill.json
```

### Minimal skill pack

```json
{
  "schema": "skill-pack/1",
  "id": "pulse",
  "name": "推掌",
  "kind": "body",
  "moves": [
    {"id":"palm","from":"punch","name":"推掌","weight":100,"push":32},
    {"id":"pulsewave","from":"sweep","name":"掌风","reach":95,"push":48}
  ],
  "routes": [
    {"id":"pushcombo","path":["dash","attack","pulse"],"move":"pulsewave","window":72,"cooldown":300}
  ]
}
```

The skill key and action IDs are separate from localized labels. Use unique lowercase ASCII IDs. A weight makes a move selectable. Omit it for a finisher-only move. Zero excludes a move. Positive weights are normalized per pool. Cycle mode visits enabled moves in list order. Each pool has its own seeded stream, so using another button never consumes one of its rolls. Changing weights affects new edges. Replacing equipment clears pending inputs and partial routes, preserves in-flight moves and cooldowns, and records the change.

The data format supports a new body or element skill based on tested strike profiles. Templates include `punch`, `kick`, `sweep`, `rush`, `slide` and `ram`. Override range, angle, movement distance, push, lift and hang, color, wind-up, active time, cancel age, duration and contact interval using the field names in [registry.js](registry.js). Distances are logical pixels, angles are half-angles in degrees, and times are ticks. Set `air` on a route to require a preceding jump and airborne release. Recipes accept two through five ordered edges using at most three distinct skills. Shared starts are legal. Duplicate paths and recipes that would immediately consume a longer recipe's entire prefix are rejected.

The legacy JSON format carries data only. Use action slots in the current format for new keyed poses or pixel sequences. A new type of projectile, resource economy or custom targeting needs implementation and a regression case. Keep optional experiments separate from the stable catalog until accepted.

## Code map and compatibility

| File | Owns |
| --- | --- |
| [catalog.js](catalog.js) | Stock moves, three default buttons, fire reserve, finisher definitions and tuning. |
| [registry.js](registry.js) | Definition checks, pack compilation, slot exchange, selection and independent random streams. |
| [engine.js](engine.js) | Fixed-step input, bounded queue, combo matching, separate vertical state, displacement, contacts and launch physics. |
| [city-port.js](city-port.js) | Adapter to City 07 build `4d9ff91dd99b`. This is the only place that prepares the original fire-3 release prefix and dash origin. |
| [poses.js](poses.js) and [view.js](view.js) | Mannequin articulation, scene, camera, indicators, impacts and the original flame renderer. |
| [tape.js](tape.js) | `body-run/1` captures the seed, kit, optional pack, practice settings, imported layout, sparse inputs, mid-run edits and a checkable terminal summary. |
| [arena.js](arena.js) | Browser controls, practice presets, timing feedback, playback and local notes. |
| [street.js](street.js) | City layout editing, drag controls and undo. |
| [field.js](field.js) and [field-files.cjs](field-files.cjs) | Validate and resolve separate, read-only [Field](../Field/) sources into frozen geometry and ordered enemy instances. |
| [field-panel.js](field-panel.js) and [field-sync.js](field-sync.js) | Map and enemy controls, read-only discovery and folder import. |
| [skills.cjs](../Workbench/skills.cjs) | Inlines the same scripts and stylesheet for the workbench route. |
| [check.cjs](check.cjs) and [practice.cjs](practice.cjs) | Regression cases, focus and deadline checks, command-line pack probes. |

Reuse the city map, collision, ground motion, target recoil and stock flame simulation. The new controller owns its input windows. The practice controller stores its own focus settings per take. Older three-slot tapes use the defaults. The original cinematic focus and sound remain in the historical trial. The new fire routes inherit the old effect model while using the new weighted openers and practice speed. Floating targets are test dummies. New runs measure contacts and movement only. Historical counters are computed only to verify earlier recordings.

Import `city-lab/1` layouts or extract a layout from a `city-run/1` record without changing the old skill bindings on disk. Replay old inputs with [CityRecords](../Lab/records.js). A new replay uses its own schema and catalog revision. Bump the revision when changing the semantics of shipped moves. A terminal comparison is a regression aid, not proof of visual identity. An explicit F8 recording saves at ten minutes of input time or 24,000 commands, whichever comes first. Reset to start a fresh history. Idle recording sleeps after five seconds without input.

Field trials pass a `street-scene/1` snapshot as the sixth argument to `tapes.session(kit, seed, layout, pack, practice, scene)` or as `simulation.create({scene})`. The optional `scene` in `body-run/1` freezes the selected map identity, resolved geometry and each initial instance's ID, coordinates and enemy definition. Contacts on these maps identify the instance by its string ID. Existing recordings without a scene retain their original generated formation, numerical event targets and terminal digest.
