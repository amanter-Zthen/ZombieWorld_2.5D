# Skill contributions

[Play and propose](README.md) · [Current priorities](Coordination/Brief.md) · [Combat contract](Coordination/Combat.md) · [World rules](Story/03_核心中轴设定.md)

## Dependencies

| Task | Required | Entry |
| --- | --- | --- |
| Play or tune | Modern browser with Canvas 2D and JavaScript | Open [Lab/index.html](Lab/index.html) with its siblings. No server or package installation. |
| Verify a change | Node.js 24 with built-in SQLite | Run `node --no-warnings tools/check.cjs` from the repository root. The workbench check uses a temporary database. |
| Optional workbench | Same Node runtime, available as `node` | Run `node --no-warnings Workbench/server.cjs` and visit `http://127.0.0.1:47631/`. Close your own instance with `node --no-warnings Workbench/server.cjs stop`. Windows launchers are also available. [Local data rules](Workbench/README.md). |
| Character archive only | Pinned Python tools for selected offline rebuilds | [Versions and sources](CharacterStudio/sources.lock.json) and [packages](CharacterStudio/requirements.lock.txt). Character production is paused. |

The [registry](Workbench/library/catalog.json) lists executable **modules** separately from external **references**. The game runs locally with zero third-party packages. The reference repositories, proposed engines and image models are optional research. For a new dependency, explain its role, version, license, installation and effect on offline play. Update the affected manifest, registry or documentation in the same PR.

## Action slots

A **slot** is a binding. An **action ID** identifies the behavior. A **route** is an ordered sequence of action IDs. Keep these separate when implementing a skill.

| Default slot | Action ID | Action | Test |
| --- | --- | --- | --- |
| 1 or ← | 1 | Dash | Move toward a wall and stop at its footprint. |
| 2 or ↓ | 2 | Physical sweep | Check single-target and adjacent targets. |
| 3 or → | 3 | Directional flame | Check aim, reach, cover and lingering fire. |

Example you can run now. In the Lab assign actions to slots in the order `312`. Press slots `2, 3, 1` to perform action IDs `1, 2, 3` (旋焰横扫). Press `3, 2, 1` for IDs `2, 1, 3` (燕翼冲焰). The two finishers have separate three-second cooldowns by default. Single actions remain available. The last input window is one second. Test at normal pace and with rapid input.

**Adding a new action to the selectable pool** changes which behaviors can be equipped. **Adding a fourth simultaneous slot** also changes input capacity. Specify which one you want in the [skill form](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=skill.yml). Both are proposals until accepted.

1. Describe the input, movement, start, contact, recovery, cancel window, cost, cooldown, hit and miss. List legal prior and next actions. A simple test proposal could equip a sidestep in an existing slot, keep the other two bindings and specify whether a blocked sidestep can lead into a sweep.
2. Trace the change through [core.js](Lab/core.js) (`actions`, `examples`, `routes`, `routeOf`, `enqueue`, `begin`, `step`, contact handling). Specify time in ticks at 120 Hz. Keep simulation independent of drawing and preserve move input during recovery.
3. Connect [index.html](Lab/index.html) and [lab.js](Lab/lab.js) for selection, keyboard aliases, feedback and cooldowns. [layout.js](Lab/layout.js) currently accepts the six permutations of 123. Update its validation and old-save defaults when expanding the set. Check action ID validation and historical profiles in [records.js](Lab/records.js). Preserve old `city-lab/1` and `city-run/1` data. Use [figure.js](Lab/figure.js) for mannequin feedback.
4. Add a deterministic case in [check.js](Lab/check.js). Test remapping, overlapping routes, timeout, an ordinary move during cooldown, collision, hit, miss and replay where applicable. Keep archived [builds](Play/) and [input records](TestRecords/) fixed. The editable Lab is the source for new work.
5. For fiction or balance implications, cite the relevant rule. Check RULE-04/05 for coupled attributes and tiers, RULE-06 for resistance, RULE-10 for spatial limits, RULE-11 for external power, RULE-13 for affinity. OPEN-05 remains under development. Keep prototype tuning distinct from canon.

## Submit

Ideas and bugs can go straight into [Issues](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new/choose). An existing issue is optional for a PR. Use GitHub's branch editor or a local checkout. For example, with write access and an authorized Git client, start from the repository root.

```sh
git switch -c skill/sidestep
# Edit the relevant files, then check the actual changes.
node --no-warnings tools/check.cjs
git status --short
git add Lab/core.js Lab/check.js
git diff --cached
git commit -m "Prototype a mannequin sidestep and test its recovery"
git push -u origin skill/sidestep
```

Stage all files belonging to your change. Open [Compare](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare) and target `main`. If working from a fork, push there and select the upstream base. Include the key sequence, expected result, related issue, rules affected and tests run. Keep the branch focused. For a visual change include a short local recording or screenshot if available. Export a minimal input tape for hard-to-reproduce behavior. The owner reviews and merges. Do not include private paths, secrets, session data or local databases in new submissions.
