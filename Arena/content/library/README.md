# Skill authoring and admission

**Before selecting a base**, check the [reference archive](../references/README.md), then follow the move's dependencies both ways. The [motion inventory](../references/EmbeddedMotion.md) separates borrowed poses from timing, contact and visual references. Update the source and comparison records alongside any behavior change.

**A contributor can start with one sentence.** The agent identifies the move, proposes missing classifications, checks dependencies and delivers a playable draft within the requested scope. Keep open decisions in the PR. [Studio setup](../../../CONTRIBUTING.md#skill-studio) · [Creator decisions](../../../Coordination/Dispatch.md) · [Move acceptance](../../samples/README.md#move-acceptance)

## Classify the move

**Research the situation first.** For an open-ended assignment, start from an encounter, such as clearing a landing while surrounded. Survey several games and genres. Compare what players gain, when the move is worth choosing and what it costs. Shortlist relevant singles and the closest playable alternative from the ordinary catalog and pending studies.

### Watch the components before choosing

1. **See the source move.** Use the catalog to shortlist candidates. Before committing to a recipe, play each input on its own, including linked singles, and the closest existing alternative. Watch the actual character and effects at street scale and normal speed from windup through impact and fade. Use **按阶选招** for learned moves and **待审核** for drafts. Inspect a rendered street recording if necessary. Descriptions, code, layer counts and hit logs cannot establish visual impact. If playback is unavailable, name the missing comparison and keep the choice provisional.
2. **Find the strongest moment.** Keep the camera, distance and target formation consistent. Observe the silhouette, visible reach and depth, how long the element dominates the scene, and what happens to the targets and ground. In the existing proposal, name the strongest component, its defining moment and the specific beat where the full combo will exceed it. Compare again in play once the draft works. A tighter strike can feel stronger through compression, release and recoil. Preserve the strength of the original single and keep the visible front aligned with actual hits.
3. **Choose what each input contributes.** Start with the interaction. Consider a second elemental technique, a purely elemental sequence, or physical movement that changes delivery. Two physical inputs followed by one element remain useful when both physical actions earn their place. When an element needs another foundation, design and test it as an independent single first. If the engine cannot yet connect the intended actions, record the missing handoff and keep the foundation playable.
4. **Compare the batch before assigning authors.** Lay out the ordered input types alongside the combat purpose of each proposal. If many use the same opening and merely swap the final element, revisit the selection together. Give missing components their own production slots. The three-key preference describes input length. It leaves the mix of physical and elemental actions open.

### Choose a motion reference

Include NVIDIA research among the first places to look for a motion pipeline. [MotionBricks](https://nvlabs.github.io/motionbricks/) demonstrates generation across pose constraints. Inspect its [steering loop](https://github.com/NVlabs/motionbricks/blob/main/docs/examples/locomotion_loop.py) and [heel and toe output](https://github.com/NVlabs/motionbricks/blob/main/docs/runtime_api.md#foot-contacts). [SOMA Retargeter](https://github.com/NVIDIA/soma-retargeter/blob/main/documentation/foot-contact.md) distinguishes a candidate contact from a stable plant. Check the terms for code, checkpoints, sample clips and rigs separately. For direct pose selection compare the [Quaternius takes](https://quaternius.com/animviewer.html) and [CMU capture index](https://mocap.cs.cmu.edu/). Prefer offline extraction for reusable motion. Keep any new runtime cost measurable on the street.

For a new action or a substantial revision, locate a complete take before keying the mannequin. Use the creator's requested stance and handling as the selection criteria. Watch at normal speed, then step through the feet, pelvis, shoulders, hand and weapon tip. Record the author, link, clip name, usable time range, licence and what you actually watched in the existing handoff. Distinguish visual study from permission to use animation data.

1. **Follow the source closely on the first pass.** Show the weight shift, contact and release on the bare body at game scale. Compare side by side before changing timing or adding trails. If the take lacks the guard, stepping foot or exit, find a second compatible take and state where they meet.
2. **Check both ways out.** From every continuation point, try the next input immediately and after a delay. Also let the chain lapse, start walking, turn, and attack again. A held blade must return to a recognisable armed stance. A recovery clip is visual material, not a reason to extend the control lock.
3. **Resolve real conflicts explicitly.** Compare the distance to impact and release with the actual street root. A planted spin cannot cover an advancing step just by moving the feet. Preserve the shoulder, wrist and cut if they work, select a passing step for the pelvis and feet, and retest the next join. Keep the original take for comparison. Agreement on the reference does not admit the whole move.

For example, Quaternius [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) includes `Sword_Idle` and [Library 2](https://quaternius.com/packs/universalanimationlibrary2.html) includes `Sword_Regular_Combo`, `Sword_Regular_A_Rec` and `Sword_Regular_B_Rec`. The Standard packs use different rigs. Compare the full take and its short exits before retargeting. These are starting points, with grip, guard and silhouette subject to the creator's direction. Run the [shared motion checks](../../INTERFACE.md#body-001-motion-handoff).

### Select a distinct use

**Decide whether to build.** Describe one situation where a player would choose the proposed move over that substitute, then switch them in the same street setup. If the only difference is an extra press or a changed effect, revisit the premise. A useful result can be an improvement to an existing move or an unfilled slot. At K3 the payoff should be legible in the motion, contact and reactions at street scale.

**Research the chosen execution.** Revisit relevant game footage, original concept art and artist breakdowns for the particular movement and material. Record direct references, what was observed and how the original design applies it. Distinguish written descriptions from footage actually inspected. Keep this evidence in the existing pitch or handoff. No extra per-skill metadata is needed.

**Choose the next playable step.** Use the existing three K2 physical chains. Further pure-body studies should first demonstrate a new K3 interaction. Favor three-input combinations at K3. For a shorter branch, compare the same encounter with the original single. State the new tactical choice and the first moment of retreat. For example, a travelling wave can protect a retreat if the actor can leave before the crest hits. If a different pose gives the same result, improve the existing move.

**Check the first two inputs before drawing.** Compare learned moves with the [native route catalog](../../samples/catalog.js). In guided play, `rising`, `falling` and `drive` use dash → jump → attack, jump → dash → attack and dash → attack respectively. A learned move may share a name with a native route. Compare ordered inputs and the active kit. For a short trial, a spare key stays empty if equipping it would start an eligible longer path with the same opening. Test a manual rebind separately.

**Check plans together.** Run `node tools/guide.cjs plan - --json` on an array before assigning authors. Give each new single one owner. Its solo sheet must agree on ID, discipline, tier and delivery. Other authors can borrow an existing action. For an attack-led three-input strike, implement the missing second-action handoff first. Verify the independent movement or hit when the third key is omitted.

Tier and input count are separate decisions. The K4 赤焰坠轮 earns its single button through a timed pull, short airborne commitment and outward strike. A K5 combination can deliver one exceptional release or maintain pressure over time. For an advancing field, keep each contact anchored and light the next patch of ground in sequence. Compare actual impact locations with 紫霄雷庭.

**Before commissioning a large finisher**, show the actual lower-tier actions working on their own. Identify which K3 or K4 techniques provide the setup, what each contributes, what survives a dropped input and which new interaction earns the climax. Describe the strongest frame and its visible effect on the targets. When these pieces are missing, start with the missing foundation or a useful intermediate chain. Designing backwards from a dramatic concept is welcome. Check [creator reservations](../../../Coordination/Dispatch.md) before starting assets. These are production decisions independent of the three-button input limit.

Read [element impressions](../intent.js) before choosing the effect or foundation. Use `node tools/guide.cjs intent common` and the relevant name or discipline ID, for example `node tools/guide.cjs intent E-03`. Apply the [feedback routing rule](../../samples/README.md#routing-creator-feedback) to casual comments as well as formal reviews. A wish describes a desired experience. Check its assignment separately.

From a trusted checkout run `node tools/guide.cjs moves` with a name, ID or element, for example `node tools/guide.cjs moves E-06`. Compare the ordinary version, review candidates and design proposals. Check [assignments](../../../Coordination/Dispatch.md) before starting another implementation. For an existing skill, first reproduce the issue and follow [tuning](#tuning-an-approved-move).

**Choose the foundation before making assets.** Browse **创造模式 → 招式 → 按阶选招** or run `node tools/guide.cjs bases E-06 K4`. Decide [what to borrow and what to create](#reuse-or-create-a-base). Both starting from an existing foundation and designing a new one are valid.

Use one compact line per playable path in the current task or PR. Include the parent and each independent single, shorter route and state follow-up. This is a planning note, not a new runtime schema.

> ID and title · status · element and tier with reason · ordered ability IDs · result if stopped · target and range · motion IDs and effect layers · first free action

| Decide before production | How to choose |
| --- | --- |
| Discipline | Follow the [combat rules](../../../Story/GameSystems/战斗与成长体系.md) and [element proposals](../../../Story/Sandbox/技能元素与制作提案.md). E-08 covers body mechanics. Identify the actual material, delivery and reaction for 金 E-01, 木 E-02, 水 E-03, 火 E-04, 土石 E-05, 风 E-06, 雷 E-07 or 精神 E-09. Ice belongs under water. Keep 空间 E-10 within its story restrictions. A physical opener plus one element still uses one element. |
| Tier | Use [tier and interaction checks](../../samples/README.md#tier-and-interaction-checks). Explain what changes in control, reach, timing, area or interaction. Distinguish the K1 practice exception, K2 short branches, K3 ordered or airborne chains and K4+ true fusion. A higher tier needs a meaningful change beyond palette or numbers. Separate campaign eligibility, visual ambition and sandbox access. |
| Playable paths | Name each single and its independent use. Each elemental input needs a usable single at or below the combo tier. Count actual presses. Wind-up, impact, landing and lingering effects are beats. A passive has no key. A [stored state](#state-branches) can enable a new branch after control returns. |
| Shared opening | Compare the first two actions with the current catalog, including native routes and their suffixes. If they overlap, demonstrate switching in both directions. For example, try the original punch and 错步连环击. Then buffer jump → dash → attack during the rush and try another jump. Keep the one natural landing. Use [prefix checks](../../prefix-test.cjs) and [slot checks](../../slot-ui-test.cjs). |
| Body and effects | Trace [BODY-001](../../samples/catalog.js) to BP-DASH (rush/slide, M-0004/5), BP-ATK (punch/kick/sweep, M-0006/7/8) or BP-JUMP (jump, M-0009). Identify reusable contacts, poses and joins. Justify new motion slots separately from [effect layers](../../samples/README.md#effect-production-order). Plan [aim](#direction-and-targeting) and [recovery](#recovery-and-control) before making art. |

**Examples from the live data**

| Lookup | What the agent should discover |
| --- | --- |
| [游藤绞缚](../../samples/briar.js) · E-02 K2 | `briarbind` works alone. `dash → briarbind` uses the slide branch M-0005 for a longer catch. Stopping after the first press leaves usable movement. Both paths stay at 1×. |
| [踏浪翻踢](../../samples/tide.js) · E-03 K3 | K2 `tidecall` sends a tide alone. Stopping at `tidecall → dash` completes the slide and leaves the wave travelling. Jump catches it. Keep a single contact record across the handoff. |
| [踏风折返](../../samples/windstep.js) · E-06 K3 | A grounded `windstepbase` jumps once. From an ordinary jump the same key plants at the current airborne position. The attack adds a kick. Check this with the third slot empty. |
| [火焰附身](../../samples/cinder.js) · E-04 K4 | Compare `cindercoat → jump → attack` with activating the coat, moving freely, then pressing jump and attack. The latter is a two-press state branch. Verify when the coat is consumed and when it expires. |

**Choose the smallest implementation that can show the idea**

1. A concept belongs in a proposal. An experimental recipe using existing outcomes can use [one desktop route JSON](../../samples/routes/README.md). A recipe alone does not create a new authored street trial.
2. For a new playable study, follow [the input contract](#before-authoring), [draft registration](#build-a-playable-draft) and [manual trial](#hands-on-review). Check [trial projection](../../core/trials.js) and [live delivery](../../core/trial-delivery.js). Flag a missing mechanic or an unsupported combination of disciplines for engine work. Report the specific gap if the path cannot run.
3. Use **招式 → 待审核** for a candidate and **招式监制** for individual frames. Keep the ordinary version available during review. Only a creator decision leads to [admission](#record-the-decision-and-verify-delivery) in [approved.js](approved.js). A passing test or a merged PR carries no visual approval.

**A playable admission uses the ordinary player controls.** In **创造模式 → 招式 → 按阶选招**, equip a single on any of the three keys. Equipping all required abilities at the right tier enables the combo automatically. For example, at K5 put 凌霄引雷, 位移 and 贯星雷梭 on 1, 2 and 3. Press **3 → 2 → 1** to cast 紫霄雷庭. **招式监制 → 已入库** is the separate visual inspection view.

A damaging opener can also grant a held state. Match the grant field and timing in the plan, handler and admission. Grant after contact and no later than release. A setup without a hit grants strictly before release. [灼炎斩](../../samples/emberstock.js) grants at release and keeps its own return cut separate from the next attack. Check [ordinary and trial behavior](../../emberstock-test.cjs) including remapping, spend, expiry, cleanup and replay.

### Reuse or create a base

Name the [core trait and lineage](../../samples/README.md#designing-a-move-family). Inspect both simpler and more advanced relatives. Work backwards from a powerful example when the lower tier is missing, then consider other branches. Explain the input that changes the trait, the gain, the tradeoff and which earlier action stays, evolves or becomes passive.

Start from the player's intended result. Pick the element and target tier. The [base lookup](../../../CONTRIBUTING.md#find-a-task-or-move) lists eligible source actions and every ordinary combo already using them. Search `moves` separately for pending work. In a trial only, list a ready standalone draft explicitly in `art.plan.trialBases` and bind the same ID with `inputSources[].ability`. See [奔雷聚爆](../../samples/pulse.js). Test the imported single, its complete route, remapping and each dropped prefix. Ordinary admission still requires accepted dependencies.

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

**Run the plan before drawing.** The agent translates the player's request into one short plan per playable path. Use the [planning module](../../core/authoring.js) from a trusted checkout. A contributor can describe the idea in plain language. The command accepts a JSON file or standard input, so an experiment needs no permanent file. Start with [movement inheritance](#movement-inheritance) when a path uses a basic action.

```sh
node tools/guide.cjs plan --example | node tools/guide.cjs plan -
node tools/guide.cjs plan --example tide | node tools/guide.cjs plan - --json
node tools/guide.cjs plan --example updraft | node tools/guide.cjs plan -
node tools/guide.cjs plan --example geyser | node tools/guide.cjs plan -
node tools/guide.cjs plan --example windstep
```

The first example checks a proposed dash followed by a punch using 错金穿阵锥. Compare its purpose with any same-order draft reported by the checker. The other commands read actual moves. A ready independent submission with a plan can be inspected through its temporary trial catalog. The report identifies the catalog and highlights study features such as `hover`, `aimLock`, `carry` and detached contact. See the source study for the corresponding motion and renderer. Trial examples grant no ordinary unlocks.

When proposing a new move from an example, remove `mode:"inspect"`, choose a fresh ID and describe the new behavior. For a single, set `path` to its own ID in a one-item array. For a family introducing one new input, include `single:{id,tier}` and check its independent use too.

Before parallel assignments, give `plan - --json` a JSON array of the proposed plans. Both owners of a shared ID or conflicting path see the conflict, and the other plans keep their own results. Each plan resolves its own dependencies against the installed library and its declared single. Reserve one file owner per accepted design.

| Decision | What to resolve up front |
| --- | --- |
| Inputs | Set `element`, `tier`, `path` and `delivery`. The engine checks order, duplicate paths, element, tier and who handles each press. Ordinary strike recipes can borrow compatible singles. A held weapon or an air step needs its own supported handler. A finisher used as an opener can start partway through a track. Check the next cue against that starting tick. |
| Stops | Give `stops` one entry per unfinished prefix. For a simple dash write `["dash"]`. For a continuing effect use an object such as `{actions:["tidecall","dash"],retain:["tidecall"]}`. The caster slides while the original wave keeps moving. For a second jump include `airStep:true` and `steer:true` and keep both when the attack is omitted. |
| Impact and control | Declare `aim`, `contact` and `release` in study ticks. Match damaging reach to the visible active front. Distinguish harmless spray. Give detached shots a launch, last hit and one-hit policy. Explain any commitment that survives contact. Let a harmless tail outlive control release. |

Fix errors before spending art time. For `needsEngine:true`, change the design or agree on an explicit new handler with the engine owner. Discuss warnings in the PR. Save the validated plan as `art.plan` in the move's source for automatic comparison with its actual cues, hit and release at trial and admission. Existing moves can still use the structural checks without a plan. A successful plan establishes declared compatibility. Measure movement, overlap, hits and control against live targets as well.

**Test the second action by itself.** Three-input strike studies with a matching `art.plan` can carry a physical `dash → jump`, `dash → attack` or `jump → attack` into a new finish. Declare the physical branch in `inputSources` and align the visible pose to its native active ticks. Withhold the third key. Check that the punch still contacts a target, or that the jump still turns and lands under the player's control. Then try the last eligible tick and another complete route using the same keys in a different order. The [physical prefix tests](../../prefix-test.cjs) cover these cases.

**Check where a feature lives.** The [engine](../../core/authoring.js) and CLI share `Arena.authoring.studyFeatures`. Put movement and control features on `study`. The planning file uses `release`, and the study uses `recoverAt`. Only `handback.at` is also a plan declaration for a pure three-elemental-action strike. A plan check can validate a proposed path before poses exist. A live trial also checks the authored study against it.

| Mechanic | Rule to settle before animation | Regression |
| --- | --- | --- |
| Grouped zones | Use `plan.contact.zones`. Overlapping ticks share a positive hit group and one response. Each target is hit once per group. A later blow needs its own non-overlapping window. Lane widths and arc angles are half-extents. | [Zones](../../zones-test.cjs) |
| Pull or moving front | `study.gather` pulls toward one fixed disc. A travelling field ignites successive anchored areas. Choose which behavior the branch delivers. Keep the last hit before release and fade unless the [detached rules](#cover-and-movement) apply. | [Zones](../../zones-test.cjs) · [cover](../../cover-policy-test.cjs) |
| Movement | Use `study.intercept` for first contact along a fissure, `carry` for water, `surge` for a rushing press and `strides` with `pursuit` for physical follow-ups. Preserve independent movement and distinguish solid props from map limits. | [Interception](../../intercept-test.cjs) · [terrain](../../terrain-test.cjs) |
| Held or airborne | Pair `study.hover` with `airFallback`. Check deliberate retreat at takeoff and a dropped final input. For a held state, check the grant, expiry and spend rules before reusing the handler. | [Hover](../../hover-test.cjs) · [stored blades](../../emberstock-test.cjs) |
| Trial inputs | Use `plan.trialBases` for complete independent trial singles. Test missing bases, omitted final input and ordinary admission in dependency order. | [Trial imports](../../trial-bases-test.cjs) · [handback](../../handback-test.cjs) |

**Check the material on the street.** Borrowing `study.strike` gives the study its contact timing and shape. Draw the visible material through the study's layers. Test a clean miss as well as a hit. The [live effect checks](../../live-vfx-test.cjs) verify that a borrowed bolt shape can carry a metal effect without a second lightning discharge.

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

### Movement inheritance

Before drawing, trace each input to its movement owner. A free **攻击** opener inherits step-in from the [basic action](../../samples/catalog.js). A later scripted strike keeps its own root. Borrowing a pose, a hit shape or a slot leaves the move's travel unchanged. Keep `aim` for targeting and let the engine derive `approach` from the input. A new movement policy belongs in the shared catalog, simulation, validation and replay contract together.

1. Run `node tools/guide.cjs plan --example wake | node tools/guide.cjs plan - --json` to see the derived policy. Every weighted branch must be able to connect on the first press at the shared reach. Check one body spacing past the longest natural hit, then kick and attack again without walking, both buffered and after release. Define how a player can opt out, turn away and deliberately miss. See [ground melee](../../INTERFACE.md#ground-melee-and-movement-inheritance).
2. Carry the actual collision-resolved position into the next input. Check the natural hit, edge hit, deliberate miss, opposing steering and targets on opposite flanks. Compare the second strike after the first pushes a target. Check what happens when the player stops after one key.
3. Run `node tools/guide.cjs batch --check` or add `--approved` for admitted paths. For every assisted opener the batch places a target just beyond each native branch's reach and presses the next key during hit stop. Check the completed route and immediate movement. If a shared action breaks several paths, repair its owner and add the failing arrangement to [the shared regression](../../approach-test.cjs).

### State branches

Plan **状态派生** under the skill that supplies the state. K3–K4 can support this pattern. Try K3 凝刃 and K4 火焰附身 in **按阶选招**. A [passive paired with a timed active enhancement](../../samples/README.md#creator-skill-candidates) remains a K4+ proposal. A stored state grants access to a move and contributes zero new presses.

For each branch specify the setup, grant beat, duration or end condition, independent follow-ups, spending beat, whiff, missed input, interruption, removal and reset. List the actual keys after the player has regained control. With the default full kit, a fresh **1 → 2 → 3** may slow while waiting for **3**. After setup returns control, **2 → 3** is a new short path at 1×. A single attack while armed is a single press. Keep the same rule after rebinding.

Compare taking the immediate route with stepping away, repositioning and using the state later. Test expiry just before and just after commitment. Confirm the displayed keys, countdown and retained weapon match the [street behavior](../../INTERFACE.md#state-branches-in-the-street) and that leaving the trial restores the original kit.

### Direction and targeting

**Before drawing**, add one sentence per branch to the same brief. What does the player want to reach (a destination, a person, a lane, a patch of ground or their own body)? Which input can still change that choice, what happens with neutral input, and what visible beat commits it? State when steering is free, which way the body faces and where contact begins. Distinguish a direction held to retreat from a deliberate aim input. See the [move examples and tradeoffs](../../INTERFACE.md#aim-decisions-before-art).

Choose manual, area, one-time selection or continued tracking. Describe any assistance by trigger, eligible targets, angle, distance, height, cover, tie-break, visible cue, manual override and loss of target. Make the independent skill, each continuation and the dropped path understandable on their own. Record design choices in the brief. Existing data files need no extra fields for this checklist.

Test an intended hit **and** an intended miss at 1×. Put a closer enemy beside an aligned one, cross two moving targets, remove the chosen one, turn immediately after release and try both facings beside a wall. For piercing attacks, count every target retained along the chosen lane. Check that steering, contact and the displayed path agree before commissioning [extra directional views](../../INTERFACE.md#architecture-checks).

#### Cover and movement

For a zoned `delivery:'strike'`, declare `plan.contact.cover` once across all layouts. Choose `'solid'` for a ground split, `'clear-low'` to pass posts and barriers, or `'through'` to ignore all props. All three respect the map boundary. Omission keeps the older props-only rule. Test an obstacle between the anchor and the zone origin, then between that origin and just one recipient. Even a cast that passes a crate leaves the dash and knockback subject to [body collisions](../../INTERFACE.md#map-edges-and-scene-cover).

- **Physical follow-ups.** [错步连环击](../../samples/vault.js) uses `study.pursuit = {gap:24,cap:15}` with several hit groups and `study.strides`. Check the spacing after a late hit and beside a wall. The last blow keeps its own launch.
- **Crowd check.** On `open-lane`, place dummies 110 and 130 px straight ahead. Try 位移 → 攻击 → 跳跃, then place the far dummy first and repeat. Compare [spacing](../../INTERFACE.md#continuing-movement-and-effects) and hit groups by starting position. Both should take all seven hits without swapping places. Mirror the setup and repeat against a barrier and a map edge. Check that travel shortens and a bystander behind the hips stays untouched.
- **Release and retreat.** [地火连涌](../../samples/geyser.js) and [掠水卷潮](../../samples/breaker.js) use `plan.contact.detached:true`. Set `cover:'solid'`, zero hold and `study.recoverAt` equal to release. Plant all disc anchors by release and erupt later, or commit one group of wave lanes before landing. Check delayed contacts during retreat and the next cast. See [delivery constraints](../../INTERFACE.md#continuing-movement-and-effects).
- **Takeoff direction.** Set `study.hover.aimLock='takeoff'` to preserve the first jump heading for both the short burst and full hover. Try backing up immediately after jumping.
- **Forward hover.** As in [updraft](../../samples/updraft.js), give each active tick one disc with `side:0`. Share one hit group by default. For sustained pressure use `study.hover.pulseEvery`, an integer period of at least two ticks, longer than the short burst and short enough to start a second group. Number the groups from 1 at `hover.from` and advance every period. Verify late entry one tick before a boundary. In 双焰凌空 a first contact at 67 allows the next at 91, while a fresh arrival at 68 is pushed immediately. Use `along:0` underfoot or a positive distance ahead. For forward ground marks, read that tick's `strikeX, strikeY` from `q.corrections` when present. Leave old marks in place through turns. Check the short burst as well as the held flight.

#### Ground split example

Stamp once, run the crack straight ahead and erupt under the first eligible person it reaches. This simplified [踏地起岩](../../samples/fault.js) plan keeps one stamp and one pillar. Check the JSON with `node tools/guide.cjs plan -`.

```json
{
  "id":"split-example", "element":"E-05", "tier":2, "path":["split-example"],
  "delivery":"strike", "aim":"lane", "commit":18, "release":35, "tail":88,
  "contact":{"strike":"slam", "at":18, "cover":"solid", "zones":[
    {"shape":"disc","group":1,"anchor":18,"at":18,"until":18,"along":10,"side":0,"reach":8,
     "response":{"push":7,"span":15,"lift":5.5,"hang":14}},
    {"shape":"disc","group":2,"anchor":18,"at":28,"until":34,"along":56,"side":0,"reach":14,
     "response":{"push":50,"span":38,"lift":31,"hang":38}}
  ]}
}
```

Save the plan as `art.plan`. To enable early eruption, add `study.intercept = {group:2,from:18,width:2}` to the matching study. The [study check](../../core/authoring.js) runs at trial and admission. Use `aim:'lane'`, solid cover and a nonnegative half-width. Set `from` at or after the last input and before the pillar’s first active tick. Anchor the final group at `from`, with a positive forward offset, zero side offset and the same radius and position throughout its consecutive ticks. Use a single layout without hover or gathering.

Draw the split to [the locked point](../../INTERFACE.md#ground-splits-and-fixed-impact-points) in `q.intercept` and start the pillar at its `at` tick. Test two people in line, a closer bystander outside the split and someone crossing into it. Move or remove the first person after the lock. The pillar stays on that patch of ground. On a clear empty lane it erupts 56 px out at tick 28. A blocked endpoint gets no pillar. Test replay with an ordinary equipped skill after admission.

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

[Delivery tests](../../trial-delivery-test.cjs) check singles, short routes and full paths. The saber lasts 1200 world ticks and survives attacks. The coat lasts up to 720 world ticks and is consumed on the phoenix branch. [Water checks](../../tide-test.cjs) cover the independent wave, the slide without a jump and the complete ride.

## Tuning an approved move

Start from the [admitted ID and linked actions](approved.js). Reproduce the request with the normal tiered loadout in the street. Compare its pending sibling only if one exists. Separate the player's travel, travel of the effect, last possible contact, target response and control release. For example, extending a shot can require a later hit and a longer fade while preserving the first free input.

1. Record the intended change and what should stay the same. Trace the delivery and visual owners, including shared singles. Keep the existing ID, bindings and admission order.
2. Compare the same starting pose and direction on a near target, at both sides of the range boundary, on a miss and against cover. Include a crowd, steering away and dropping the follow-up. Match the visible range to the live contact.
3. Report before and after in street units and ticks, including the next accepted input. Check [targeting](#direction-and-targeting), [recovery](#recovery-and-control) and the affected slot and replay tests. Keep larger changes to the movement rules, art direction or tier separate for review.

## Build a playable draft

**Multi-hit studies.** Express contact in `art.plan.contact.zones` when the main force travels or arrives in beats. A lane, disc or arc has its own active ticks and an anchor in corrected street coordinates. Overlapping shapes of one blow share a group. Distinct blows use nonoverlapping groups. Test both flanks, a stationary centre target, moving targets, cover and immunity. A travelling whip can reach the flank before the centre. Use the actual target contact for feedback. See [回棘横扫](../../samples/thorn.js), [撼岳三叠](../../samples/crag.js) and the [zone tests](../../zones-test.cjs).

**Pose and travel alternatives.** Use a pure `variantFor(castId)` with `variantPoses` for cosmetic changes. When each stance needs real travel, use `study.strides` with one track per pose. Track zero matches the rehearsal and every track shares the opening through the join. The engine picks once per cast. Check the actual feet and contacts after a remap, at both map edges and against cover. See [错步连环击](../../samples/vault.js) and [the collision contract](../../INTERFACE.md#map-edges-and-scene-cover).

**Footprints and reactions.** A scattered cast can provide alternative `plan.contact.zoneVariants` alongside its primary zones. Derive growth and impact from the same selected layout. See [落籽生棘](../../samples/reed.js). A gathering centre uses `study.gather` for real pre-impact movement. Keep tremor in the rendering layer. A current uses `study.carry` for lift, travel and settling, with a separate rear scale. Use the [zone suite](../../zones-test.cjs) to check coverage, obstruction and input replay.

**Dropped branches.** Agree on the last playable action before adding effects. For [双焰凌空](../../samples/updraft.js), two inputs give the airborne burst and a natural landing, while the third grants controlled hover. For a three-element strike, declare `handback.at` in the preflight JSON. In the source, set `study.handback.at` to a positive integer before the second single's first hit. Keep the optional copy in `art.plan` identical if present. Test that two inputs give the correct single, hit or miss, and release control on its own clock. See [continuing movement](../../INTERFACE.md#continuing-movement-and-effects) and the [input](../../handback-test.cjs) and [admission](../../handback-data-test.cjs) checks.

- [ ] Register `Arena.arts[id]` with `ready:0` in `Arena/samples/<source>.js`. Use IDs and stems matching `[a-z][a-z0-9-]*`. The integrator lists the source in both `tasks.engine.requires` and `tasks.effect.requires` in [workspaces.json](../../../workspaces.json). Load it once in [index.html](../../index.html) after its dependencies and before [performance.js](../../samples/performance.js). Keep the engine order and the opening script list in [INTERFACE.md](../../INTERFACE.md) identical to the page. Follow the [study interface](../../INTERFACE.md#input-sources-and-linked-studies) for poses and notes. Give each layer a unique ID, name and visible solo frame.
- [ ] On new main records pair each `inputSources` entry with one `study.inputs` triple in **press order**. Use distinct keys from 1 to 3, Chinese labels and increasing 120 Hz ticks starting at 0. Original studies keep their pinned sources.

The [in-memory contribution test](../../library-test.cjs) borrows 引潮 in an isolated catalog. The ordinary 掠水卷潮 already owns this path. Its path is `["dash","tidecall"]`. Rehearsal labels these steps **3 → 1**. A player with `["jump","dash","tidecall"]` presses **2 → 3**.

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

For a **standalone** elemental single, register the main study itself as `kind:'single'` with no parent. For example, a K2 study named `fresh-palm` declares `inputSources:[{key:1,single:'fresh-palm',tier:2,detail:'近身击掌'}]`. Match the study's key, title and tier. This lets an author submit one useful foundation before a combo exists.

- [ ] For supported strikes set `study.strike` to the outcome ID and align `x`, `z`, `beats`, `join`, `contact`, `hold`, `peak`, `fade`, `response` and `end`. The rehearsal dummy is scripted. Test a temporary registration in memory against real [street](../../core/practice.js) targets.
- [ ] Set a stable Unix completion time in milliseconds on the main and its linked cuts. Check **招式监制**, singles, solo layers and full speed. Try both sides of the hit edge, a reversal, wrong, late and dropped inputs. Verify a miss gives no hit feedback, movement resumes and leaving the trial restores the original kit. Test replay separately with supported ordinary loadouts.

### Hands-on review

Open **招式 → 待审核** for [hands-on trials](../../README.md#pending-review). Follow the [session contract](../../INTERFACE.md#live-candidate-sessions) for each submission. Use **招式监制** for inspecting individual frames.

One decision corresponds to one action ID. A shared input appears once. The default order is completion time then ID, ten decisions per page. Resolve numbered feedback against **全部** in the delivered build and save the IDs before editing. The drawer stays open when selecting or switching a trial. **H** toggles immersion. For a selected batch, the integrator can supply an ordered `Arena.reviewOrder` array before UI initialization. Include every intended ID and clear that selection when the batch ends. Missing IDs stay visible with a diagnostic. The [guide](../../../tools/guide.cjs) can test the same order in memory without changing the visible queue.

```sh
node tools/guide.cjs batch --check
node tools/guide.cjs batch --page 0 --check --json
node tools/guide.cjs batch --approved orb rising briarbind stratalift metalform metalcut cindercoat cinderjump tide windstep --check
```

The first command checks every selected page, including a final partial page. The last command exercises ten existing actions for comparison. Each run checks the usual keys, remapping, each incomplete prefix and movement after release. For triples, compare the `opener` run (first key only) with `drop` (first two keys). The first input must stay at normal speed throughout. Keep manual play for judging reach, art and feel. An empty selection means no pending work.

- Stage each complete move under **待审核**, with linked singles and shorter variants under it. One selection temporarily equips the required actions and returns control to the street. The player presses the keys. Use normal movement, timing, collisions, targets, interruptions and recovery.
- Assign the first action to 1, the next to 2 and the last to 3 when possible. Preserve the action order and stable IDs. Display the real bindings if a constrained input needs another layout. Keep manual remapping available and restore the previous loadout when leaving.
- Test the selected draft itself with live inputs. A missing ability, runtime handler or effect dependency should produce a specific reason in the queue. Keep rehearsal available for author diagnostics. Use a short text notice for the creator.
- Pending access grants no approval. Keep the approved version of a revised skill available until the creator accepts the replacement.

## Record the decision and verify delivery

- [ ] After explicit creator approval add **one** JSON row in [approved.js](approved.js) in decision order. Keep the plain assignment and final semicolon. Match `id`, `title`, `tier`, `element` and `kind`. Supply sample stems in `source` and `extras`, and required preview IDs in `linked`. Preserve the decision during repairs. Campaign progression, balance and publication remain separate.
- [ ] Define each new single once in its owner's `abilities` with `id`, `name`, integer `tier` and Chinese `description`. A linked cut uses its own ID. `finish:true` plays the owner's strike ending, as for 风拳. A standalone single uses a one-ID `path`.
- [ ] A combo's `path` contains two or three distinct IDs from `dash`, `attack`, `jump` and learned singles of its discipline at or below its tier. Pure E-08 combinations can use physical IDs alone, such as `["dash","jump"]`. Keep the three `street` entries for legacy compatibility only. The live player uses `config.slots`.
- [ ] For shared authored moves set `delivery:"authored"` and provide the supported simulation handler. Register an additional accepted recipe under `combos` with its own `id`, `title`, `tier` and `path`. Use `linked` for required singles. The K3 metal decision shows how the K4 dash keeps its higher gate. A timed setup declares its matching `state`. Check each actual path with and without the state already active.
- [ ] For a change to one existing performance, stage an [isolated revision](../../INTERFACE.md#live-candidate-sessions) with its own review ID. Use `pendingRevision:true` only for a deliberate family comparison. After creator acceptance, apply the change to the stable source and remove the submission. Set numeric `acceptedRevision` on the changed entry in `abilities` or `combos`. Entries without an override inherit the family value. For a primary change, pin any unaffected descendants to their prior value before changing the inherited version. Verify affected consumers and an unrelated sibling with real inputs and recordings.
- [ ] The [learned catalog](../skill-library.js) defaults to `delivery:"strike"`. The special orb, bind, thunder and tide handlers require their corresponding source tracks. Check `Arena.skillLibrary.errors` and fix any missing sources or unsupported delivery. Confirm `game.gate('skill.'+id)` and `Arena.learnedCombos(game.config)` after equipping. Toggle the combo off via `learnedRoutes` and verify its singles still work.
- [ ] Follow [reference withdrawal and return](../../../Coordination/References/README.md#rework-and-return) when assigning a rework. At acceptance check each projected branch version against its actual method, inputs, outcomes and source. Rebuild the reference drawer after reanalysis and verify the new contribution appears once.
- [ ] Test the preceding catalog's recordings against the changed loadout. For an ambiguous old signature preserve strict validation and offer an explicit historical playback choice. Verify both the saved source and the delivered offline copy, including restoration after leaving a trial.
- [ ] Use Node 24 from the project root. The studio runner checks the complete registered set, including the CLI examples, collision policies, hover, handback, trial dependencies, and admission and replay parity. Both batch checks exercise live inputs. The remaining commands below are useful for isolating a failure.

```sh
node tools/check-project.cjs studio
node tools/guide.cjs batch --check
node tools/guide.cjs batch --approved --check
node Arena/library-test.cjs
node Arena/authoring-test.cjs
node Arena/revisions-test.cjs
node tools/production-test.cjs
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
node Arena/tide-test.cjs
node Arena/recovery-test.cjs
node Arena/live-vfx-test.cjs
node Arena/tail-view-test.cjs
node Arena/practice-test.cjs
node tools/export-sandbox.cjs --check
```

- [ ] Open [Arena/index.html](../../index.html) from a clean extraction with sibling folders intact and no private files. Test each single at its first tier. Swap slots, use keyboard and pointer, then remove a required key. Check [desktop](../../../Skills/Open.cmd) startup and **招式有更新** during play. Verify the running attempt survives until confirmation. For an authorized handout run `node tools/export-sandbox.cjs`. Open `WorkspaceData/Share/Linjiang.html` alone and rebuild after changes. Keep generated files and private recordings local.
