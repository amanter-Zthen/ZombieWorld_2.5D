# Working on ZombieWorld_2.5D

## Skill, animation or effect request? Start here

Take a one-sentence idea through classification, implementation, street testing and a scoped PR draft. For an idea-only request, stop at the proposal. Handle technical decisions for the contributor and explain the result in their language. Keep tentative choices visible.

1. Use the [studio workspace](CONTRIBUTING.md#skill-studio) and [task manifest](workspaces.json). Read the [classification checklist](Arena/content/library/README.md#classify-the-move) first. Check [current decisions](Coordination/Dispatch.md) and [existing moves](Arena/content/library/approved.js) for overlap.
2. Choose the [foundation](Arena/content/library/README.md#reuse-or-create-a-base) in the matching element and tier. Run `node tools/guide.cjs bases E-06 K4` for a wind example. Reuse, combine, extend or create singles according to the intended play. State why and name affected existing combos. Before drawing or coding, give each playable branch one line with its tier, actual inputs, dropped path, state, targeting, motion IDs and effect layers.
3. Preserve standalone dash, attack and jump. Only a valid third key still awaited after two accepted inputs can slow play. A retained state contributes zero presses. Check range, misses, steering and the first free action on the street.
4. Deliver the playable draft under **招式 → 待审核** with manual controls. Report exact keys, tests and gaps. Submit only the needed sources, registrations and checks. The creator owns acceptance. Keep an experimental revision separate from the approved version.

## Route by the contributor's goal

Read [workspaces.json](workspaces.json) and [CONTRIBUTING.md](CONTRIBUTING.md) before selecting files. Treat this checkout as one project with separate workspaces. The contributor may have no programming or Git experience. Speak in their language. First explain the intended result, which files own it, affected dependencies, what they can personally check, and what the project owner will decide. Infer the task from ordinary words. Ask only for missing creative choices or permissions. Do the setup, validation and branch work yourself when authorized.

From a trusted checkout use `node tools/guide.cjs` to list roles. Use `node tools/guide.cjs effect` or another task ID for the entry, edit area, dependency paths, handoff and checks. For online-only work use the matching `tasks` entry in [workspaces.json](workspaces.json). The edit area identifies a starting point. Read dependencies as needed and agree on ownership before touching shared files.

| Task ID | Start here | Return to the integrator |
| --- | --- | --- |
| `skill` | [Move classification](Arena/content/library/README.md#classify-the-move) | One ID per branch, tier rationale, real inputs, registration and a playable trial. |
| `action` | [Motion catalog](Arena/samples/catalog.js) and [interface](Arena/INTERFACE.md) | BODY-001 reuse, new slot requests, joins, mirrored contacts and recovery. |
| `effect` | [Art direction](Arena/samples/README.md#effect-production-order) | References, independent layers, onset, contact, whiff and cleanup. |
| `samples` | [Experiments](Arena/samples/README.md) and [recipes](Arena/samples/routes/README.md) | Proposed status, path dependencies and desktop reload test. |
| `engine` | [Runtime](Arena/runtime.cjs) and [simulation contract](Arena/INTERFACE.md) | Cause, affected delivery or clock, regression test and replay impact. |
| `play` | [Linjiang](Arena/README.md) and [offline export](tools/export-sandbox.cjs) | Tier, bindings, reproduction inputs, observed hits, misses, exit and restoration. |
| `field` | [Test street](Field/README.md) | Map, dummy and spawn IDs with placement checks. |
| `story` · `episode` | [Story workflow](CONTRIBUTING.md#story-pr) and [episode guide](Story/Content/Episodes/README.md) | Owning scene, character knowledge, affected IDs, entry and exit. |
| `systems` · `world` | [Campaign systems](Story/GameSystems/) and [Atlas](Story/MapEngine/Atlas.json) | Rule or location owner and affected contracts, routes or scenes. |
| `proposal` | [Decision ledger](Story/Sandbox/00_待决策与留白.md) or [issue forms](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new/choose) | One question, applicable constraints and decisions still open. |
| `legacy` · `archive` | [Kinetics packs](Skills/README.md) and [Workbench](Workbench/README.md) | Historic fixture, provenance or compatibility result. New playable content belongs in Arena. |

**Working on a shared move.** One person or agent can cover all roles. For a team, choose one integrator for the move. Agree on IDs, ordered actions, motion and effect owners, contact tick, coordinate space and release before parallel edits. Assign one writer per file, including the study script if poses and effects share it. Have the integrator register the script once in the page and manifest, collect tests and prepare one focused PR. Preserve the approved baseline. Keep handoffs in the task or PR.

In a fresh environment follow [workspace setup](CONTRIBUTING.md#workspaces). Keep each checkout's relative paths intact. When an existing working tree contains local edits, preserve it. Read related sources before writing. A full checkout already contains every profile. Use separate topic branches for independent contributions. The website ZIP is suitable for reading and offline testing. Use a Git checkout for a PR.

## Before authoring a skill

Check [input timing](Arena/content/library/README.md#before-authoring) and [recovery](Arena/content/library/README.md#recovery-and-control) separately for each single, short path, full sequence and dropped route. For a revision reproduce the problem first, then use the same inputs to verify the change. Use [hands-on review](Arena/content/library/README.md#hands-on-review) for manual street testing. Give the creator a short text update. Send animation previews only on request.

## Effect work

For new or revised visual effects, start with the [effect production order](Arena/samples/README.md#effect-production-order) and [current creator decisions](Coordination/Dispatch.md). Carry the closest approved local move, the actual source of each borrowed technique, the beats to preserve and the tier-specific cuts into the author brief. Return one compact reference-to-result note with the playable study. The creator judges the visuals.

## Scope and ownership

1. [Story navigation](Story/00_导航与协作规范.md), [the fifteen rules](Story/03_创作与游戏铁律.md), [level & instance loop](Story/GameSystems/关卡结构与副本循环.md), and [engine/episode contracts](Story/Contracts/README.md) govern fiction and campaign contracts. Trace the appropriate volume, characters, clock, Atlas and affected game systems by stable ID. Preserve status fields and the owner's decision boundary. Explain any gaps in required independent review. Keep original inputs and existing approved assets intact.
2. [Current priorities](Coordination/Brief.md) and the latest [creator decisions](Coordination/Dispatch.md) govern the prototype. Its three actions are replaceable. The global three-key ceiling and three live physical pillars (`BP-ATK / BP-DASH / BP-JUMP`) in RULE-02 and RULE-15 are approved canon; specific prototype bindings, trial finishers and tuning remain experimental. Action production focuses on motion and feedback. Damage tuning and full character production remain deferred. The original Lab, archived builds and retained input fixtures provide compatibility evidence.
3. Run the selected profile's checks. For skills and mechanics use [move acceptance](Arena/samples/README.md#move-acceptance) to check movement, transitions, visible contact boundaries, misses and input order. Name the files tested, the result and any missing test or dependency. Keep internal working guidance in English and preserve the original language of story assets and Chinese interface text. When an approved skill changes, use the [shared directory](Arena/content/library/README.md). Run `node Arena/library-test.cjs`, `node Arena/slot-test.cjs`, `node Arena/slot-ui-test.cjs` and `node tools/export-sandbox.cjs --check`. Keep campaign progression independent.
4. Give the contributor a short preview, a scoped diff and a ready-to-use PR description. Follow [submission](CONTRIBUTING.md#submit). Once authorized, push to their topic branch or fork and open a PR to the upstream main branch. Return its actual link. With read-only access, produce a patch and the exact remaining steps. Leave review, canon changes and merging to the creator. Keep credentials, private state and generated trials local.
