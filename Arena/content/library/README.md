# Skill authoring and admission

**A contributor can start with one sentence.** The agent identifies the move, proposes missing classifications, checks dependencies and delivers a playable draft within the requested scope. Keep open decisions in the PR. [Studio setup](../../../CONTRIBUTING.md#skill-studio) · [Creator decisions](../../../Coordination/Dispatch.md) · [Move acceptance](../../samples/README.md#move-acceptance)

## Classify the move

From a trusted checkout run `node tools/guide.cjs moves` with a name, ID or element, for example `node tools/guide.cjs moves E-06`. Compare the ordinary version, review candidates and design proposals. Check [assignments](../../../Coordination/Dispatch.md) before starting another implementation. For an existing skill, first reproduce the issue and follow [tuning](#tuning-an-approved-move).

**Choose the foundation before making assets.** Browse **创造模式 → 招式 → 按阶选招** or run `node tools/guide.cjs bases E-06 K4`. Decide [what to borrow and what to create](#reuse-or-create-a-base). Both starting from an existing foundation and designing a new one are valid.

Use one compact line per playable path in the current task or PR. Include the parent and each independent single, shorter route and state follow-up. This is a planning note, not a new runtime schema.

> ID and title · status · element and tier with reason · ordered ability IDs · result if stopped · target and range · motion IDs and effect layers · first free action

| Decide before production | How to choose |
| --- | --- |
| Discipline | Follow the [combat rules](../../../Story/GameSystems/战斗与成长体系.md) and [element proposals](../../../Story/Sandbox/技能元素与制作提案.md). E-08 covers body mechanics. Identify the actual material, delivery and reaction for 金 E-01, 木 E-02, 水 E-03, 火 E-04, 土石 E-05, 风 E-06, 雷 E-07 or 精神 E-09. Ice belongs under water. Keep 空间 E-10 within its story restrictions. A physical opener plus one element still uses one element. |
| Tier | Use [tier and interaction checks](../../samples/README.md#tier-and-interaction-checks). Explain what changes in control, reach, timing, area or interaction. Distinguish the K1 practice exception, K2 short branches, K3 ordered or airborne chains and K4+ true fusion. A higher tier needs a meaningful change beyond palette or numbers. Separate campaign eligibility, visual ambition and sandbox access. |
| Playable paths | Name each single and its independent use. Each elemental input needs a usable single at or below the combo tier. Count actual presses. Wind-up, impact, landing and lingering effects are beats. A passive has no key. A [stored state](#state-branches) can enable a new branch after control returns. |
| Body and effects | Trace [BODY-001](../../samples/catalog.js) to BP-DASH (rush/slide, M-0004/5), BP-ATK (punch/kick/sweep, M-0006/7/8) or BP-JUMP (jump, M-0009). Identify reusable contacts, poses and joins. Justify new motion slots separately from [effect layers](../../samples/README.md#effect-production-order). Plan [aim](#direction-and-targeting) and [recovery](#recovery-and-control) before making art. |

**Examples from the live data**

| Lookup | What the agent should discover |
| --- | --- |
| [游藤绞缚](../../samples/briar.js) · E-02 K2 | `briarbind` works alone. `dash → briarbind` uses the slide branch M-0005 for a longer catch. Stopping after the first press leaves usable movement. Both paths stay at 1×. |
| [踏浪翻踢](../../samples/tide.js) · E-03 K3 | K2 `tidecall` sends a tide alone. `tidecall → dash → jump` turns the slide into an airborne ride. Only the pending jump can slow play. |
| [火焰附身](../../samples/cinder.js) · E-04 K4 trial | Compare `cindercoat → jump → attack` with activating the coat, moving freely, then pressing jump and attack. The latter is a two-press state branch. Verify when the coat is consumed and when it expires. |

**Choose the smallest implementation that can show the idea**

1. A concept belongs in a proposal. An experimental recipe using existing outcomes can use [one desktop route JSON](../../samples/routes/README.md). A recipe alone does not create a new authored street trial.
2. For a new playable study, follow [the input contract](#before-authoring), [draft registration](#build-a-playable-draft) and [manual trial](#hands-on-review). Check [trial projection](../../core/trials.js) and [live delivery](../../core/trial-delivery.js). Flag a missing mechanic or an unsupported combination of disciplines for engine work. Report the specific gap if the path cannot run.
3. Use **招式 → 待审核** for a candidate and **招式监制** for individual frames. Keep the ordinary version available during review. Only a creator decision leads to [admission](#record-the-decision-and-verify-delivery) in [approved.js](approved.js). A passing test or a merged PR carries no visual approval.

**A playable admission uses the ordinary player controls.** In **创造模式 → 招式 → 按阶选招**, equip a single on any of the three keys. Equipping all required abilities at the right tier enables the combo automatically. For example, at K5 put 凌霄引雷, 位移 and 贯星雷梭 on 1, 2 and 3. Press **3 → 2 → 1** to cast 紫霄雷庭. **招式监制 → 已入库** is the separate visual inspection view.

### Reuse or create a base

Start from the player's intended result. Pick the element and target tier. The [base lookup](../../../CONTRIBUTING.md#find-a-task-or-move) lists eligible source actions and every ordinary combo already using them. Search `moves` separately for pending work. A candidate or proposal is a reference until accepted.

| Situation | What to build | What must survive |
| --- | --- | --- |
| Existing singles already do the right things | Recombine their IDs under a new move ID. Use `ability` for an admitted single and `branch` for a physical input. Build a distinctive new finish. | Each borrowed single, its other combos, and the outcome when the player stops early. |
| The single fits but contact or pose changes at the join | Adjust the transition, timing or effect locally to the new branch. | The independent input, reachable distance, hit cue, steering and useful release. |
| A missing ability would be useful independently | Add a new linked `single` with a tier and its own playable study. Combine it with existing actions. | A complete solo hit and miss, a clear use outside the combo and no change to unrelated bindings. |
| The idea requires a different set of actions | Build a fresh family with a distinct ID per single and branch. Reuse underlying motion slots and contact shapes where they fit. | The three-key limit, useful standalone controls and explicit tests for any new mechanic. |

For example, K4 上勾气冲 uses K3 掌中孕风. A second wind combo can reference `{key:2, ability:'orb', detail:'借掌风起势'}` alongside its own physical inputs. Keep the original orb and uppercut intact. A proposed ground current that must stay in place while the player walks away has a different standalone purpose. Give it its own study if the design calls for that ability. A brief gust visible only during a kick can stay an effect.

Use the same discipline and singles at or below the target tier for ordinary elemental combos. A shared single does not transfer a whole lower-tier combo to a higher tier. Check for an existing ordered path before registering another. If the design relies on an unavailable input, a conflicting path or new cross-element behavior, identify the missing support and coordinate with the engine owner.

In the PR, name the borrowed IDs, new IDs, reason and affected consumers. Test the original solo, an existing consumer and the new branch with the same controls. If a join requires a dead button, weakened traversal or forced recovery, change the join or rethink the order. Choose a new base when the desired standalone behavior genuinely changes.

## Before authoring

**Start with the player's inputs.** In the existing task or PR, write one line for each playable branch before planning key poses, effects or the camera. List the actions in order, what happens if the player stops after each press, and when control returns. Count accepted inputs on that branch. A three-slot loadout can contain a single, a short combination and a longer one.

| Actual path | Ordinary play | Bullet time with the player's switch on |
| --- | --- | --- |
| One press, including a linked single | Use the skill and recover | None |
| Two presses, including a short branch within a larger study | Both actions and their handoff run at 1× | None |
| Three presses | Play the opener and the first handoff at 1× | Only after two valid actions, while a third input is still eligible and pending |

**Example.** For **贯星雷梭 → 位移 → 凌霄引雷**, the first cast stays at 1×. After the dash begins, the eligible final cue may slow the world. Pressing the last key or letting the opportunity expire ends the slowdown. With reversed bindings the sequence is **3 → 2 → 1**, so the pending button is now **1**. **位移 → 缠藤** is a complete two-input path and stays at 1× even with **跳跃** in the spare slot.

- [ ] Preserve each physical action in isolation. Compare travel, attack recovery and aerial steering against the same character without the element. If the action works alone, adjust the handoff. If a recipe needs a dead key or weakens ordinary traversal, reconsider its order or design. See the [street comparison](../../samples/README.md#physical-controls-in-elemental-loadouts).
- [ ] Use the [shared clock](../../INTERFACE.md#shared-world-time). Let the engine decide whether the third input can still be accepted. Keep ordinary prompts independent of the slowdown, countdown, zoom and dimming. Preserve the player's final decision budget. Give a shorter animation a narrower pose span. Author hit stop and manual preview speed separately.
- [ ] Test an early third press, a missed cue, a disabled route, reversed keys and focus on/off. Check both the street and rehearsal. A queued finish that already committed needs no extra wait.

- [ ] Pick a stable ID, Chinese title, tier, discipline, reach, area and target count. Name the closest approved move. Credit borrowed techniques and assets. For effects identify the beat to keep and the cuts for this tier using the [production order](../../samples/README.md#effect-production-order).
- [ ] Identify existing singles and [catalog](../../samples/catalog.js) strikes to reuse. New poses and layers can share a contact mechanic. Flag genuinely new motions, shapes, projectiles, persistent control or input rules for engine work and tests. [Route JSON](../../samples/routes/README.md) covers the separate recipe extension workflow.
- [ ] Plan the **ability IDs in press order**, tier for each single, timing, missed cues and recovery. Trace physical keys to `BP-DASH`, `BP-JUMP` or `BP-ATK`, catalog branch, motion and M-number. Each elemental active needs an independently playable single.

### State branches

Plan **状态派生** under the skill that supplies the state. K3–K4 can support this pattern. The current examples are K3 凝刃 and K4 火焰附身 in **待审核**. A [passive paired with a timed active enhancement](../../samples/README.md#creator-skill-candidates) remains a K4+ proposal. A stored state grants access to a move and contributes zero new presses.

For each branch specify the setup, grant beat, duration or end condition, independent follow-ups, spending beat, whiff, missed input, interruption, removal and reset. List the actual keys after the player has regained control. With the default full kit, a fresh **1 → 2 → 3** may slow while waiting for **3**. After setup returns control, **2 → 3** is a new short path at 1×. A single attack while armed is a single press. Keep the same rule after rebinding.

Compare taking the immediate route with stepping away, repositioning and using the state later. Test expiry just before and just after commitment. Confirm the displayed keys, countdown and retained weapon match the [street behavior](../../INTERFACE.md#state-branches-in-the-street) and that leaving the trial restores the original kit.

### Direction and targeting

**Before drawing**, add one sentence per branch to the same brief. What does the player want to reach (a destination, a person, a lane, a patch of ground or their own body)? Which input can still change that choice, what happens with neutral input, and what visible beat commits it? State when steering is free, which way the body faces and where contact begins. Distinguish a direction held to retreat from a deliberate aim input. See the [move examples and tradeoffs](../../INTERFACE.md#aim-decisions-before-art).

Choose manual, area, one-time selection or continued tracking. Describe any assistance by trigger, eligible targets, angle, distance, height, cover, tie-break, visible cue, manual override and loss of target. Make the independent skill, each continuation and the dropped path understandable on their own. Record design choices in the brief. Existing data files need no extra fields for this checklist.

Test an intended hit **and** an intended miss at 1×. Put a closer enemy beside an aligned one, cross two moving targets, remove the chosen one, turn immediately after release and try both facings beside a wall. For piercing attacks, count every target retained along the chosen lane. Check that steering, contact and the displayed path agree before commissioning [extra directional views](../../INTERFACE.md#architecture-checks).

### Recovery and control

**Default to no extra lock after the useful action.** Plan the earliest safe return of steering and the next attack, dash or jump before drawing recovery poses. A visible follow-through, a changing enemy state and a fading effect can outlast the player's commitment. Keep a lock only when it serves a stated purpose such as completing a committed strike, maintaining a channel or landing safely. Explain what fails if control returns earlier.

Check **singles**, **two-input combinations** and **three-input combinations** separately. Include linked singles, a finisher equipped on its own, short branches inside a longer chain, and the move that plays when a follow-up is skipped. A parent result covers only that path. For revisions, first reproduce the end of each path on the unchanged build. Compare the next attempted input with the first accepted one. Identify what blocks the transition before editing any poses or control rules. Retest with the same inputs afterward.

- [ ] Inspect the pose track itself. Check for a flourish added after the useful motion, a mandatory return to guard, duplicate ready keys and a hold on an already settled body. Compare standing still with steering or starting a next action. Record whether the delay comes from the authored pose, the engine's input lock, waiting for the effect to end, or a combination. A return-to-guard pose can remain visible when idle and yield to the next input when safe.

- [ ] Play a hit and a miss at 1×. Hold a perpendicular direction and try the next actions on separate runs. Mark the last meaningful action, first movement response, first accepted follow-up and final visual beat. Test a dropped branch as well. Report in ticks or milliseconds at 120 Hz.
- [ ] Identify the cause of any delay. Check redundant poses, input rejection, landing and the shared cast lifetime. In the current street adapter, `recoverAt` falls back to `end`. An art-only tail can therefore delay movement. Check ongoing effects and target control separately before moving this boundary.
- [ ] Trim duplicate settling frames. Where an effect still matters, allow it to finish independently. Check collision, hit counts, missed shots, input buffering and replay after edits. Leave one short note with the move explaining the cause, the chosen recovery and the observed change.

### Street release measurements

These are input clocks from an empty street at 120 Hz, with immediate ordered presses, rush selected and focus off. Each pair shows the last release's first free tick and the current one. The preceding tick still belonged to the cast. Steering visibly moves on the following tick. Hit stop, a later input or a wall can change elapsed time. See [boundary tests](../../recovery-test.cjs).

| Path | First free tick, earlier → current | Commitment and remaining work |
| --- | --- | --- |
| 震地 / 风拳 | 99 → 38 / 88 → 50 | A standalone finish starts partway through the parent. Let the impact settle, leave the ground or air effect running. |
| 掌中孕风 | 156 → 97 | Release the hand after throwing. The shot still checks its target and can miss after the next cast. |
| 缠藤 / 游藤绞缚 | 70 → 57 / 110 → 65 | A previous early return still held the arm. Preserve the full native dash, then leave the bind clock on the victim. |
| 贯星雷梭 / 凌霄引雷 | 152 → 72 / 118 → 49 | End the firing gesture or land first. The residual ray and last world-space strikes keep their own anchors. |
| 引潮 | 174 → 74 | The released wave advances and can still make contact. Repeated standing keys no longer block input. |
| 上勾气冲 / 坠地震击 / 位移接直拳 | 188 → 150 / 159 → 98 / 120 → 70 | Keep the rise and landing, palm impact or forward punch. Finish energy and debris independently. |
| 紫霄雷庭 / 踏浪翻踢 | 572 → 507 / 224 → 168 | Preserve the sustained channel or crest ride through landing. Let glow and water recede after control returns. |

The four new families first received real street delivery in this pass. Their rehearsal lengths provide no comparable earlier input clocks. [Delivery tests](../../trial-delivery-test.cjs) check each single, short route and full path. A held saber can survive an attack. A trial fire coat lasts up to 720 world ticks and is consumed on the phoenix branch. These are trial behaviors pending creative review.

## Tuning an approved move

Start from the [admitted ID and linked actions](approved.js). Reproduce the request with the normal tiered loadout in the street. Compare its pending sibling only if one exists. Separate the player's travel, travel of the effect, last possible contact, target response and control release. For example, extending a shot can require a later hit and a longer fade while preserving the first free input.

1. Record the intended change and what should stay the same. Trace the delivery and visual owners, including shared singles. Keep the existing ID, bindings and admission order.
2. Compare the same starting pose and direction on a near target, at both sides of the range boundary, on a miss and against cover. Include a crowd, steering away and dropping the follow-up. Match the visible range to the live contact.
3. Report before and after in street units and ticks, including the next accepted input. Check [targeting](#direction-and-targeting), [recovery](#recovery-and-control) and the affected slot and replay tests. Keep larger changes to the movement rules, art direction or tier separate for review.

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
- [ ] Set a stable Unix completion time in milliseconds on the main and its linked cuts. Check **招式监制**, singles, solo layers and full speed. Try both sides of the hit edge, a reversal, wrong, late and dropped inputs. Verify a miss gives no hit feedback, movement resumes and leaving the trial restores the original kit. Test replay separately with supported ordinary loadouts.

### Hands-on review

Open **招式 → 待审核** for [hands-on trials](../../README.md#pending-review). Follow the [session contract](../../INTERFACE.md#live-candidate-sessions) for each submission. Use **招式监制** for inspecting individual frames.

- Stage each complete move under **待审核**, with linked singles and shorter variants under it. One selection temporarily equips the required actions and returns control to the street. The player presses the keys. Use normal movement, timing, collisions, targets, interruptions and recovery.
- Assign the first action to 1, the next to 2 and the last to 3 when possible. Preserve the action order and stable IDs. Display the real bindings if a constrained input needs another layout. Keep manual remapping available and restore the previous loadout when leaving.
- Test the selected draft itself with live inputs. A missing ability, runtime handler or effect dependency should produce a specific reason in the queue. Keep rehearsal available for author diagnostics. Use a short text notice for the creator.
- Pending access grants no approval. Keep the approved version of a revised skill available until the creator accepts the replacement.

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
node Arena/guided-test.cjs
node Arena/focus-test.cjs
node Arena/camera-test.cjs
node Arena/slot-test.cjs
node Arena/slot-ui-test.cjs
node Arena/trials-test.cjs
node Arena/trial-ui-test.cjs
node Arena/trial-delivery-test.cjs
node Arena/recovery-test.cjs
node Arena/live-vfx-test.cjs
node Arena/tail-view-test.cjs
node Arena/practice-test.cjs
node tools/export-sandbox.cjs --check
node tools/check-project.cjs studio
```

- [ ] Open [Arena/index.html](../../index.html) from a clean extraction with sibling folders intact and no private files. Test each single at its first tier. Swap slots, use keyboard and pointer, then remove a required key. Check [desktop](../../../Skills/Open.cmd) startup and **招式有更新** during play. Verify the running attempt survives until confirmation. For an authorized handout run `node tools/export-sandbox.cjs`. Open `WorkspaceData/Share/Linjiang.html` alone and rebuild after changes. Keep generated files and private recordings local.
