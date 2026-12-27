# Experimental route samples · arena-route/1

Use this directory for desktop recipes built from existing actions and outcomes. For an original move with a new visual study, a live **待审核** entry or a new delivery mechanic, start with [the skill authoring guide](../../content/library/README.md#classify-the-move).

Before writing a route, follow the [input and timing checklist](../../content/library/README.md#before-authoring). The shared clock keeps two-input recipes at 1×. Only the pending third action of a valid three-input recipe can receive bullet time.

Place one route or a flat array of routes in a UTF-8 `.json` file directly in `Arena/samples/routes/`. Choose a short, stable filename for one change or a related family. All entries appear as [experimental samples](../README.md), including those usable in **规则模式**. The creator decides approval.

The desktop reads up to **2,048 optional recipes**, **2,048 files** and **4 MiB total** (4,194,304 bytes including whitespace). All three [limits](../../content/routes.js) apply together. The nine built-in recipes use none of that allowance. The project ships with zero optional recipes. Direct HTML play uses the built-ins.

The desktop checks route and Field changes about every three seconds. Finish recording or replaying before confirming **重新载入**. An invalid edit leaves the running attempt intact. Correct the named file and recheck the whole batch. A fresh page with invalid files falls back to the built-ins.

For a reversible check, save the object below as `trial-counter.json` in this folder. From the project root run `node tools/check-project.cjs studio` with Node 24. Reload the desktop, find `trial-counter` under **样板** and check **定义文件**. With the default keys in **创造模式**, press **3 → 2 → 1** (jump → attack → dash) for the existing airborne ram. Replay the take. Move just this file out of the folder, rerun the check and reload to restore the previous bindings. Keep the matching catalog for later replay.

```json
{
  "schema": "arena-route/1",
  "id": "trial-counter",
  "name": "反身飞撞（试验）",
  "description": "复用飞撞动作的训练输入。",
  "path": ["jump", "attack", "dash"],
  "outcome": "ram",
  "trial": true,
  "requirements": {
    "tier": 0, "awakened": false, "story": false,
    "fire": false, "proficiency": 0, "mastery": 0
  }
}
```

* Choose a unique lowercase ASCII ID starting with a letter and containing letters, digits or hyphens. Use short Chinese names and descriptions. Specify each field exactly once. Select IDs from the [catalog](../catalog.js).
* Trial recipes use three distinct equipped skills, with all progression gates false or zero. Growth extensions use two distinct skills at K2–5, or three presses at K3–5. Both story and awakening gates are required for growth. In 创造模式 any recipe may be enabled explicitly, including a growth extension. In 规则模式 the projected equipment and qualified nontrial routes are selected automatically. Three-press growth recipes may repeat a non-jump input. Each press still launches one cue. A jump can appear once, and a jump earlier in the recipe must be pending or airborne at commitment. A prefix with `jump` must remain airborne for a guided offer, so it cannot use the ground-only `jump` outcome.
* A qualified two-press route fires immediately. If it matches the first two presses of a longer recipe, the longer recipe's gate names the blocking route. In 创造模式, switch off the conflicting short route and any enabled lower version to select the three-press route. In 规则模式, the game selects short routes automatically. Author the three-press route as a default recipe whose first two presses have no eligible short route in the intended build. A suffix cannot reuse the last press of a completed route.
* Thresholds for proficiency and mastery range from 0 to 100. The elemental IDs in the input path must match the outcome. Growth checks actual acquisition of each and tests the mastery threshold for each separately. Reserve mastery for elemental paths. Optional `requirements.elements` must match the input elements. The historical `requirements.fire` field can be omitted. When present it must agree with the fire acquisition requirement.
* Each input order, mode and tier admits one default recipe. To offer extra choices, add `"alternative": true` at the top level of each additional record. Each has its own ID and starts switched off. Enabling one switches off the other choices for that same group. Selecting a different binding to an existing outcome adds a recipe, with no new drawing implied.
* For an existing growth path, the highest qualified enabled tier wins. Use a different outcome for an evolution and verify that the movement, contact geometry or response actually changes in play. A shared binding alone never creates new art or a new effect. For `dash → attack`, both the archived `drive` and the guided `punch` already belong to the K1 recipe. Pick another result for a higher tier.
* [Validation](../../content/routes.js) resolves the entire batch before publishing it to the catalog. [Simulation checks](../../core-test.cjs) exercise route loading and qualification. A recording needs the same action catalog during playback.
* This format binds existing actions only. To add physical movement, a new impact, or a new pose, author and test those dependencies in their owning modules first. All trials are local and grant no campaign progress.
