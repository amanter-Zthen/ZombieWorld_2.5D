# Working on ZombieWorld_2.5D

## Route by the contributor's goal

Read [workspaces.json](workspaces.json) and [CONTRIBUTING.md](CONTRIBUTING.md) before selecting files. Treat this checkout as one project with separate workspaces. The contributor may have no programming or Git experience. Speak in their language. First explain the intended result, which files own it, affected dependencies, what they can personally check, and what the project owner will decide. Infer the task from ordinary words. Ask only for missing creative choices or permissions. Do the setup, validation and branch work yourself when authorized.

| Intent | Workspace | First action |
| --- | --- | --- |
| Idea, question, contradiction | Read the relevant sources online | Offer the matching [story](.github/ISSUE_TEMPLATE/story.yml), [skill](.github/ISSUE_TEMPLATE/skill.yml) or [feedback](.github/ISSUE_TEMPLATE/feedback.yml) form. A proposal can remain text. |
| Story, side episode, character, world, map, equipment, or cross-domain work | `full` | Use the complete checkout so upstream and downstream evidence is visible. Follow [the story PR procedure](CONTRIBUTING.md#story-pr). |
| Skill, animation, authored pixels, effect, or playtesting | `studio` | Start with [Arena](Arena/README.md). Use [智能体实验样板](Arena/samples/README.md) for unconfirmed content and [the interface](Arena/INTERFACE.md) for motion bindings and route files. Only the creator can confirm a sample. [Skills](Skills/README.md) documents the archived Kinetics format. |
| Try approved skills or share a playable build | `studio` | Use **创造模式 → 招式 → 按阶选招** and equip the learned basics in normal slots. Verify [slot behavior](Arena/slot-test.cjs) and [the offline sandbox](tools/export-sandbox.cjs). Share a generated file only when authorized. |
| Simulation, contacts, routes, adapter or replay internals | `engine` | Use [Arena's interface](Arena/INTERFACE.md) and [runtime](Arena/runtime.cjs). Expand to studio for archived Workbench regressions, or full when story is affected. |

In a fresh environment follow [workspace setup](CONTRIBUTING.md#workspaces). Keep each checkout's relative paths intact. When an existing working tree contains local edits, preserve it. Read related sources before writing. A full checkout already contains every profile. Use separate topic branches for independent contributions. The website ZIP is suitable for reading and offline testing. Use a Git checkout for a PR.

## Effect work

For new or revised visual effects, start with the [effect production order](Arena/samples/README.md#effect-production-order) and [current creator decisions](Coordination/Dispatch.md). Carry the closest approved local move, the actual source of each borrowed technique, the beats to preserve and the tier-specific cuts into the author brief. Return one compact reference-to-result note with the playable study. The creator judges the visuals.

## Scope and ownership

1. [Story navigation](Story/00_导航与协作规范.md), [the fifteen rules](Story/03_创作与游戏铁律.md), [level & instance loop](Story/GameSystems/关卡结构与副本循环.md), and [engine/episode contracts](Story/Contracts/README.md) govern fiction and campaign contracts. Trace the appropriate volume, characters, clock, Atlas and affected game systems by stable ID. Preserve status fields and the owner's decision boundary. Explain any gaps in required independent review. Keep original inputs and existing approved assets intact.
2. [Current priorities](Coordination/Brief.md) and the latest [creator decisions](Coordination/Dispatch.md) govern the prototype. Its three actions are replaceable. The global three-key ceiling and three live physical pillars (`BP-ATK / BP-DASH / BP-JUMP`) in RULE-02 and RULE-15 are approved canon; specific prototype bindings, trial finishers and tuning remain experimental. Action production focuses on motion and feedback. Damage tuning and full character production remain deferred. The original Lab, archived builds and retained input fixtures provide compatibility evidence.
3. Run the selected profile's checks. For skills and mechanics use [move acceptance](Arena/samples/README.md#move-acceptance) to check movement, transitions, visible contact boundaries, misses and input order. Name the files tested, the result and any missing test or dependency. Keep internal working guidance in English and preserve the original language of story assets and Chinese interface text. When an approved skill changes, use the [shared directory](Arena/content/library/README.md). Run `node Arena/library-test.cjs`, `node Arena/slot-test.cjs`, `node Arena/slot-ui-test.cjs` and `node tools/export-sandbox.cjs --check`. Keep campaign progression independent.
4. Give the contributor a short preview, a scoped diff and a ready-to-use PR description. Follow [submission](CONTRIBUTING.md#submit). Once authorized, push to their topic branch or fork and open a PR to the upstream main branch. Return its actual link. With read-only access, produce a patch and the exact remaining steps. Leave review, canon changes and merging to the creator. Keep credentials, private state and generated trials local.
