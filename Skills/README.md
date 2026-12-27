# Archived Kinetics skill format · City 07 · 2026-12-26

**Current work starts in [Arena](../Arena/README.md).** [Open.cmd](Open.cmd) now launches Arena. It uses its own [route format](../Arena/INTERFACE.md) and recordings. The instructions below describe the [archived Kinetics street](../Kinetics/index.html), including `Skills/Packs` and `Skills/Local`.

An empty JSON library is normal. **基础体术** is the default. **火系双连（测试）** is an optional developer trial. Start with the [skill format](#skill-format) or see how to share a [motion](Packs/Actions/README.md) or [hit effect](Packs/Effects/README.md). The reader discovers UTF-8 JSON files under `Packs` and `Local`. Markdown examples stay out of the library.

The archived trial covers tiers 1 and 2 and applies no progression gates. For current production, use [Arena classification and admission](../Arena/content/library/README.md#classify-the-move).

Use [the studio checkout](../CONTRIBUTING.md#workspaces) for skill, animation and effect PRs. [The task manifest](../workspaces.json) lists the editor, renderer, engine and design dependencies. For a story change use the full checkout and [story PR guide](../CONTRIBUTING.md#story-pr).

## Run and inspect

- For a historical comparison, the original entry is [Kinetics/index.html](../Kinetics/index.html). Its archived desktop host [Kinetics/desktop.cjs](../Kinetics/desktop.cjs) and Arena share port 47632. Use one at a time.
- [Offline practice](../Kinetics/index.html) also runs from a checkout without Node. Use **同步** to grant the browser read access to this Skills folder, or **导入文件** to preview one or more JSON files. Browser support determines whether the directory can be reused. The desktop window automatically checks this checkout about every three seconds.
- **技能工程** shows the installed set and incoming changes separately. Open a skill and choose **载入技能**, then **放到第 3 槽** to try it with 3. For a combo, choose **载入并配好这三槽** on its route and follow the displayed key sequence. **当前载入** can show and unload a file even after it has moved. Unloading releases unused effects and leaves the associated key empty.
- When a file changes, the running attempt remains intact. **更新已载入** replaces the validated mounted set and starts from spawn. Errors leave it intact. Finish recording, playback or street editing before replacing content. The independent single-pack editor under **调手感** retains its older format.
- On the left, **已载入** means present in the runtime. **已激活** means reachable by the current slots, weights and combo switch. A short flash marks the actual action or effect trigger. **确认此招** records the creator's local review of that move, its timing, dependencies and effects. GitHub merge decisions remain separate. Author credits for pixel frames are declarations by contributors.
- Under **装配寄存与取回**, choose **取回** to restore a saved build or **下次打开用这套** to recall an eligible build on startup. Personal builds are retained. If a build contains only unmodified files from the retired demos, use **取回** to recover it manually. These builds stay out of startup and quick presets. Earlier replays still work.
- Each build saves the loaded sources and dependencies, slot weights, practice settings and regular street layout. Temporary [Field](../Field/README.md) placements belong to recordings. Identical sources share one SHA-256 entry. Scanning never creates a build. An exported manifest needs the matching source files or saved blobs. Back up important content before clearing browser storage. Browser profiles and origins keep separate local records.

## Daily loadout and tuning

The right panel is the ordinary play surface. Choose a complete kit in **整套预设**, or select any one of the three bindings. File-backed choices run the same validation as the project tree before installation. Choosing a skill already bound to another key swaps the two. **×** clears only that binding. **已载入扩展** lists mounted files, including reserves. Unloading an extension retains its source file. A compatible finisher may be switched off by name without losing its individual moves or other finishers. Selecting a complete preset restores that group's default weights and matching finisher switches.

Choose **调手感** or a move in the right panel. Highlight additional keys under the street to keep multiple tuning cards open. Change a probability to redistribute the rest proportionally. **独用** fixes a single move. **均分** and **恢复** operate on that card. Route switches appear under their final key. Practice timing and scene controls are inside **进阶调试**. Use **寄存这套** to store the current setup in **装配寄存与取回**. F9 records the input trace and a note.

## What to change

| Layer | Location | Contract |
| --- | --- | --- |
| Skill tree | `Skills/Packs/<branch>/<id>.json` | One skill per file. Branches may be nested up to six levels. Use the same lower-case ASCII ID in the filename and JSON. |
| Shared motion | `Skills/Packs/Actions/<branch>/<id>.json` | `action-slot/1` provides one animated pose or credited pixel sequence. A single file can serve multiple skills. |
| Shared effects | `Skills/Packs/Effects/<branch>/<id>.json` | `effect-slot/1` provides one event cue. Multiple skills can use it without sharing gameplay state. |
| Local experiments | `Skills/Local/<branch>/<id>.json` | Ignored by Git. A draft skill replaces the shared ID only when selected. A shared skill can preview a local motion or effect via **预览试做素材**. Check the affected skills shown under the asset, then use **更新已载入**. Selecting **切回共享素材** changes the candidate without replacing the running content. |
| Simulation and adapter | [runtime](../Kinetics/runtime.cjs), [engine](../Kinetics/engine.js), [city port](../Kinetics/city-port.js) | Own the fixed step, contacts, motion, route matching and City 07 compatibility. The gameplay entry works without a document, server, archive or workbench. |
| Integration | [compiler](../Kinetics/assembly.js), [library](../Kinetics/library.js), [disk reader](../tools/skills.cjs) | Resolve typed references, reject broken graphs, test an isolated candidate and migrate valid weights. The active simulation consumes resolved data. |
| Visualization | [poses](../Kinetics/poses.js), [view](../Kinetics/view.js) | Render keyed poses, pixel frames and effects without changing mechanics. |
| Practice and evidence | [studio](../Kinetics/studio.js), [tapes](../Kinetics/tape.js) | Bind the tree, exercise the controls, save explicit records and replay frozen content. |

## One small PR

1. Read the relevant [world rules](../Story/03_创作与游戏铁律.md) and [creator direction](../Coordination/Dispatch.md). Start a topic branch. A change to one shared animation can be a one-file PR. For a new skill, give the [example](#skill-format) unique skill and move IDs and add any required routes or shared assets.
2. Work in `Skills/Local` for private trials. Check with `node tools/skills.cjs --local`. Move the chosen files to the corresponding shared folders when preparing the PR. The reader also picks up edits directly on a topic branch. A folder rename preserves the logical IDs.
3. Run the commands below at the project root. Mention the affected files, inputs, expected movement, which art is new or reused, how to return to a base move, and the tests run. For supplied art include its source and usage rights. Leave the final merge to the creator.
4. Submit the current source files. Git preserves earlier versions. Retrieve one previous file with `git show <commit>:Skills/Packs/<branch>/<id>.json` and save its UTF-8 content in the matching local branch to compare it. Use the corresponding commit for the engine if the recorded contract changed. A joined build manifest names each source and content hash. Keep local trials, browser storage, archives and generated previews out of the PR.

```sh
node tools/skills.cjs
node Kinetics/check.cjs --all
```

## Skill format

This `skill-pack/2` example shows the format only. To check it alongside your other drafts, copy the JSON into `Skills/Local/example_skill.json` and run `node tools/skills.cjs --local` from the project root. It uses the stock punch and a single hit cue. Both slots are inline.

```json
{
  "schema": "skill-pack/2",
  "id": "example_skill",
  "name": "Example",
  "kind": "body",
  "version": "1.0.0",
  "summary": "One move with a hit cue.",
  "actions": [{ "id": "pose", "pose": "punch" }],
  "effects": [{ "id": "cue", "type": "ring", "on": "hit", "color": "#ffffff", "size": 12, "life": 8 }],
  "moves": [{ "id": "example_punch", "name": "Punch", "from": "punch", "action": "pose", "fx": ["cue"], "weight": 100 }],
  "routes": []
}
```

To share either slot, follow the [action](Packs/Actions/README.md) or [effect](Packs/Effects/README.md) example. The move keeps its local slot names.

## Data contract

- `skill-pack/2` requires `id`, `name`, `kind` (`body` or `element`), `version` such as `1.0.0`, `summary`, `actions`, `effects`, `moves` and `routes`. Optional `author` identifies the contributor. Declare other referenced custom families under `requires`. Built-ins are implicit. ID references are independent of folders. A skill may share a prefix with a longer route if its own completion does not consume that route. A matching longer suffix takes precedence. Use one jump at most and set `air` consistently with a prior jump, or omit it for inference.
- Each move uses a built-in motion profile in `from`, one local `action` and an `fx` list. Optional `weight` places it in the base pool. Zero disables it by default. A finisher has a route. Keep a positive base option. The current phase measures contact, timing, recoil, elevation and landing. Numeric damage is excluded. Stock IDs are listed in [catalog.js](../Kinetics/catalog.js).
- An inline action has `id`, `pose`, optional `blend` (1–12 steps) and optional `keys` or `airKeys`. Each key has increasing `at` in the open interval (0,3). Wind-up ends at 1 and active time ends at 2. Set `rh`, `lh`, `rf` or `lf` to offsets [across, along, height] within ±15 logical pixels. `lean` and `turn` are radians within ±0.65. Ground and air tracks are independent. Without overrides they use the stock pose.
- An optional `pixels` block contains `artist`, a `palette` of 1–15 hex colors and 2–24 frames with increasing `at` starting at 0. Each frame's `rows` uses equal-size strings of hex digits. Zero is transparent and 1–f address palette entries. Maximum 128 × 96. The bottom center is the foot anchor. Frames face right and mirror horizontally.
- An effect slot has `id`, `type` (`ring`, `arc`, `rays`, `burst`), `on` (`start`, `active`, `hit`), `color`, `size`, `life` and optional `delay` and `width`. Durations use 120 Hz simulation steps. To share either slot, replace its contents with `{"id":"local_name","ref":"asset_id"}` and put the slot payload without the ID under `value` in the corresponding asset file.
- Keep each source under 128 KiB and the assembled data within 1 MiB. The runtime accepts JSON data only. A new projectile type, motion profile or renderer is a separate engine change with regression coverage.
