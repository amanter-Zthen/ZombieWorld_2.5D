# Working on ZombieWorld_2.5D

**First action for the coordinator, including after resets and context compaction.** Read the [coordinator card](Coordination/References/Handoff.md). This is the single short reminder for recovery, feedback, architect dispatch and live responsibilities.

**All roles start with the [current workflow](Coordination/References/README.md).** Run `node tools/guide.cjs <role>`. For Arena also run `node tools/guide.cjs refs <subject>`. A preferred reference brings the work, original sources, method and test together. When the creator singles out a result, the coordinator updates that whole candidate immediately. Give the next author the candidate and its scope. Say what to reuse, what to change and why. Check for updates before handoff. Keep routine use, direct observations and explicit preferences distinct. Ordinary reuse needs no separate verdict. Preserve the creator's separate authority over release, admission and canon.

## Skill, animation or effect request? Start here

**Open the [reference archive](Arena/content/references/README.md) first.** Run `node tools/guide.cjs refs <element, move ID or motion code>`. Check the original evidence, the live owner of the body track and any earlier failed treatments before implementation. Record additions and corrected paths with the move. Use the [review steps](Arena/content/references/README.md#review-and-maintenance) before handoff.

**Choose a motion reference before posing.** Watch a complete take, including the guard, movement, strike, interrupted exit and next entry. Include NVIDIA's published research and open implementations in the first search for motion technology. Follow the [source selection procedure](Arena/content/library/README.md#choose-a-motion-reference) before inventing poses. Preserve what the creator liked about the performance and evaluate its gameplay fit separately.

**Before picking a combo, watch every proposed component in play.** Use the [street comparison](Arena/content/library/README.md#watch-the-components-before-choosing) to identify the strongest single and where the combination will visibly surpass it. Choose inputs for the interaction they create. If the missing step is an elemental single, make that the next assignment. Compare the proposed input families across the whole batch before reserving files.

Take a one-sentence idea through classification, implementation, street testing and a scoped PR draft. For an idea-only request, stop at the proposal. Handle technical decisions for the contributor and explain the result in their language. Keep tentative choices visible.

**Before designing any move, pose or effect**, read the [creator’s element impressions](Arena/content/intent.js) in **招式 → 元素印象** or run `node tools/guide.cjs intent common` and `node tools/guide.cjs intent metal` with the relevant discipline. Include `intent state` for equipment and possession. Read the desired feel even when there is no open wish. Respect pauses and reservations. [Route feedback here](Arena/samples/README.md#routing-creator-feedback) whenever a specific review reveals a reusable preference.

**Research before selecting a new move.** Look across several released games for different responses to the same combat problem. Compare them with what is playable here. Choose a concept only after identifying the player's new decision and why it deserves the requested tier. Then research specific gameplay footage and art direction for execution. [Use the comparison workflow](Arena/content/library/README.md#classify-the-move).

**Pick the next playable step.** Prioritize full three-input chains at K3. For a short variant show what the player can do with it that the base cannot do alone and how quickly they can withdraw. Before starting a showcase finisher, demonstrate its component moves individually and explain the new interaction and visual climax. Build a missing foundation first. [Creator-led concepts](Coordination/Dispatch.md) stay reserved.

When a review refers to a number, resolve it once against **待审核 → 全部** in the creator's currently delivered offline build. Record the stable ID before changing the order. The current authoring tree and filtered groups can show different numbers.

1. Use the [studio workspace](CONTRIBUTING.md#skill-studio) and [task manifest](workspaces.json). Read the [classification checklist](Arena/content/library/README.md#classify-the-move) first. Check [current decisions](Coordination/Dispatch.md) and [existing moves](Arena/content/library/approved.js) for overlap.
2. Choose the [foundation](Arena/content/library/README.md#reuse-or-create-a-base) in the matching element and tier. Try `node tools/guide.cjs bases E-03 K4`. Identify the core trait, what carries over, what the new input changes and what the player gives up. Check higher-tier relatives too. A complex move can suggest a simpler foundation that branches in several directions. Name affected combos.
3. **Before making assets**, run the [plan check](Arena/content/library/README.md#before-authoring) for each playable branch. Start with `node tools/guide.cjs plan --example`. The agent fills out the plan. Identify surviving actions after every prefix, target and impact geometry, airborne and held-state behavior, control release, motion IDs and effect layers. Resolve unsupported joins before drawing. One author owns each move file. One integrator owns shared registrations.
4. Preserve standalone dash, attack and jump. Identify which input owns each step and which only borrows a pose or hit shape. Read the [movement inheritance check](Arena/content/library/README.md#movement-inheritance) before setting distances. Use the live landing point, including any allowed step-in, to place the follow-up. Only a valid third key still awaited after two accepted inputs can slow play. A retained state contributes zero presses. Check range, misses, steering and the first free action on the street.
5. Deliver the playable draft under **招式 → 待审核** with manual controls. Use `node tools/guide.cjs batch --check` in a trusted checkout. Report exact keys, tests and gaps. Submit only the needed sources, registrations and checks. The creator owns acceptance. Keep an experimental revision separate from the approved version.

## Route by the contributor's goal

Read [workspaces.json](workspaces.json) and [CONTRIBUTING.md](CONTRIBUTING.md) before selecting files. Treat this checkout as one project with separate workspaces. The contributor may have no programming or Git experience. Speak in their language. First explain the intended result, which files own it, affected dependencies, what they can personally check, and what the project owner will decide. Infer the task from ordinary words. Ask only for missing creative choices or permissions. Do the setup, validation and branch work yourself when authorized.

From a trusted checkout use `node tools/guide.cjs` to list roles. Use `node tools/guide.cjs effect` or another task ID for the entry, edit area, dependency paths, handoff and checks. For online-only work use the matching `tasks` entry in [workspaces.json](workspaces.json). The edit area identifies a starting point. Read dependencies as needed and agree on ownership before touching shared files.

| Task ID | Start here | Return to the integrator |
| --- | --- | --- |
| `architect` | [Standing handoff](Coordination/References/Handoff.md) and [production architecture](Coordination/References/Architecture.md) | Current scope, affected roles and inputs, revised routes, migrated evidence and tests. |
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
