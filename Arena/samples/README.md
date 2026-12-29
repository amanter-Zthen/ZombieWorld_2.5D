# 智能体实验样板 · Agent experiments

Start from the [source archive](../content/references/README.md). Run `node tools/guide.cjs refs fire` or substitute the intended element, skill or slot. Preserve the original URLs and clips, credit the work and file the transferable observation with the move.

Before choosing a study, [watch the candidate inputs in play](../content/library/README.md#watch-the-components-before-choosing). Identify the strongest single and the visual payoff the combo will add. Find the source with `node tools/guide.cjs moves <id>` from the project root. Use [classification and worked examples](../content/library/README.md#classify-the-move), [hands-on review](../content/library/README.md#hands-on-review) and [the effect production order](#effect-production-order).

Open **样板** in [Arena](../README.md). Filter by category or search a name, ID or source filename. **详情** shows the defining file, upstream references and direct dependencies. Follow a dependency to inspect it, then use **返回上项**. A preview, a passed test or selection in **规则模式** confers no approval.

## Routing creator feedback

Use **招式 → 元素印象** or `node tools/guide.cjs intent common` followed by `node tools/guide.cjs intent water`. Use `intent state` for a held weapon or active enhancement. The [shared board](../content/intent.js) supplies the game and the CLI. Read it for art, motion and contact work even when nobody is claiming a wish.

When the creator speaks in passing, the coordinator files the idea once, where another author would look for it. Split mixed feedback by meaning. Preserve a short exact excerpt in `quote` when it helps. Keep summaries and tentative wishes distinct from quotes. A later clarification replaces a superseded reading.

| Scope | Destination | Example |
| --- | --- | --- |
| Cross-element feel | `common` | The leading mass of an effect should reach the same people as the hit. |
| Element or shared technique | The matching row’s `lead`, `feel` or `compare` | Sword light carries momentum past small wrist vibrations. Most wood actions show living growth. |
| An image for a future challenge | A short `wishes` entry on that row | Flood the map and send sharks through the current. Keep the scene intact and let its author propose the tier and inputs. |
| One cut, a specific distance or a bug | Current assignment, test or PR | Adjust a single recovery tick. Keep the general lesson above only if it transfers. |

**Claiming a wish.** Check [Dispatch](../../Coordination/Dispatch.md) and the latest shared board before taking an open entry. Agree on the assignment, set its `state` to `claimed` with the public `owner` handle and link the work in the PR. A local edit is a proposed claim until shared. A paused row or reserved idea waits for the creator. Claims leave the original description and all gear, unlocks and admission decisions intact.

## Creator skill candidates

Look up future directions with `node tools/guide.cjs intent`. The board includes the reserved metal challenge 万磁王之戏, the active enhancement family, the water and wood environments and a local stone transformation passive. The passive entry also appears under 被动 as a read-only idea. A wish carries no slot, numeric effect or automatic approval.

For an active enhancement pitch, describe what the passive contributes, what pressing the active changes, what persists over the next actions and what ends when the state expires. The K4 minimum applies to this family. It does not alter the availability of existing elemental actions. Keep the proposed 烈焰焚身 distinct from the current 火焰附身 rehearsal.

## Art direction pass

**Footwork before effects.** Watch the proposed body at game scale on both ground axes. Compare actual travel to the first hit and the first free input against the supporting foot in the source. A planted low turn and a passing step can share an arm accent and require different hips and legs. Mark the exit for an interrupted chain. Use the [shared BODY-001 track](../INTERFACE.md#body-001-motion-handoff) for free steps and handoffs. Check the drawn hand, hilt and tip on immediate and delayed re-entry. A source frame, game tick and paint frame can represent different instants.

For a new effect or revision, follow the [effect production order](#effect-production-order) before the playback checks. The [visual library](../content/art-library.js) reads [creator approvals](../content/library/approved.js). See [Dispatch](../../Coordination/Dispatch.md) for current decisions and what to preserve.

Start with **招式 → 待审核** for hands-on testing. Play the single and the full move, skip the last key, then try moving or starting another action as soon as the strike commits. Use **退出试招** to compare an existing approval under **按阶选招**. Open **招式 → 招式监制** to inspect an individual layer or pose. Rehearsal uses a scripted dummy and accepts the sequence at any pace. Test the actual [input window](../INTERFACE.md) on the street.

See the [approved visual library](../README.md#approved-visual-library) for inputs, source files and shared dependencies. The [registry](../content/library/approved.js) sets the order and defines the singles and combinations for normal street play. The table below covers the first three studies. Follow the [admission contract](../content/library/README.md) when the creator approves a new study.

| Study | First decision | Local files | Viewing references |
| --- | --- | --- | --- |
| A · 上勾气冲 | **1 位移 → 2 掌中孕风 → 3 跳跃**. Do both sides brace before the palm gathers wind? Watch the twisting current follow the uppercut and roll upward past the target. | [Wind](wind.js) · [Lift](lift.js) | [Wriothesley](https://www.youtube.com/watch?v=lZqHPOPA-T0) · [Vi move list](https://2xko.riotgames.com/en-us/champions/vi/) |
| B · 坠地震击 | **1 跳跃 → 2 前扑 → 3 震地**. Follow one arc from the crouch through the tucked apex. Do muted rock planes lift only once the body hits the ground? | [Dive](dive.js) | [Gaming](https://www.youtube.com/watch?v=QQpPDeqUxrg) · [Supercell artist on cloud separation](https://realtimevfx.com/t/very-cartoonic-vfx-for-brawl-stars-made-with-flash/11032) |
| C · 位移接直拳 | **1 位移 → 2 风拳**. Can you see the foot plant and shoulder coil before the short horizontal punch? Watch air curl off the fist through the follow-through. | [Punch](punch.js) · [Wind](wind.js) | [Final Fantasy XVI combat](https://www.youtube.com/watch?v=g1hzHVPHjog) · [DFO Neo Striker](https://www.youtube.com/watch?v=r-orcnMjDWw) |

**掌中孕风** (`orb`) is an approved single available from K3. Equip it on any key or as the middle action in K4 上勾气冲. In rehearsal the sphere leaves the palm at frame 86 and strikes the dummy at frame 108. In the street the shot can miss or finish after another command. Test the longer flight under **按阶选招 → 风 → 掌中孕风**.

### Choosing element references

For **water**, start with [引潮 and 踏浪翻踢](tide.js). Follow `pools` into `wave`, then check the moving edge, the partially visible ground in `wet` and the later `wash`. Compare a hit with a miss. A faster branch can trade reach for width while retaining the same source, clarity and staggered front.

For **lightning**, study [贯星雷梭, 凌霄引雷 and 紫霄雷庭](thunder.js) at charge, discharge and one fixed strike after the caster moves. Keep the bright core, uneven branches, reflected contrast and stable body. Reduce the number or spread of strikes before reducing material detail.

The creator chooses the reference for each element after playing it. An approved move can supply a particular beat without setting the style for every tier. Record the chosen move, the moment to preserve and what can be simplified at a lower tier in the existing [decision notes](../../Coordination/Dispatch.md).

| Element | Compare on the street | Detail to judge |
| --- | --- | --- |
| 金 | 凝刃, 持刀斜劈, 横冲长斩, 孤锋凝刃 | Follow the grip and leading edge through a walking start, a second attack and a dropped finish. |
| 木 | 缠藤, 游藤绞缚 | Read the vine from the hand to the target, then move while the bind continues. |
| 水 | 引潮, 踏浪翻踢 | Watch the feet meet the crest, the foam overlap and the wet trail after a turn. |
| 火 | 火焰附身, 焰凰掠地 | Compare moving flame with ignition on an actual target. Repeat on an empty lane. |
| 土 | 浮岩, 撼地, 崩岳裂地 | Check the weight of the incoming stones, compact enclosure and the direction of the ground break. |
| 风 | 掌中孕风, 上勾气冲, 踏风, 踏风折返 | Compare small currents with a wider field, the direction of pull and the outward release. |
| 雷 | 贯星雷梭, 凌霄引雷, 紫霄雷庭 | Move during late strikes. Distinguish the moving front from each fixed impact and the earlier caster position. |

[Sequence](../core/sequence.js) owns rehearsal timing, travel and dummy response. [Performance](performance.js) poses `BODY-001` and locates the palm. [Direction](../core/direction.js) controls the visual layers, including [accents](accents.js) and [legacy bindings](joins.js). For broader composition compare [Fu Hua](https://www.youtube.com/watch?v=LY6KUHJaPT0), [Feixiao's cinematic trailer](https://www.youtube.com/watch?v=NYOkcSlmjDE), [Qiuyuan](https://www.youtube.com/watch?v=eBv-3F8GiWk) and [José Estrada's 2XKO effects](https://joseestrada.artstation.com/projects/9EOwYL).

**Viewing only.** Check [PixelFX](https://patch-gg.github.io/pixelfx/) and its [MIT source](https://github.com/patch-gg/pixelfx), the [game-vfx-guide comparison](https://github.com/chaojijunquan/game-vfx-guide#readme) and [GDQuest's final attack](https://www.gdquest.com/library/juicy_attack/videos/final-result.mp4) with its [Godot project](https://github.com/gdquest-demos/godot-4-juicy-attack). GDQuest separates code from art licensing. For later timing work see [Action Director](https://onemorerunguides.com/dev-tools/action-director/) and [its source](https://github.com/juda8020/action-director). Links identify material to review. No third-party game art, models, scripts, packages or new runtime dependencies were imported.

## Fire material

**K4 benchmark candidate · awaiting creator review.** [fire.js](fire.js) owns reusable material behavior. [cinder.js](cinder.js) owns where the fire starts, the pose history, attack beats, phoenix transfer and confirmed targets. Keep the K1 street effect independent. A reference here grants no rights to reuse the artwork or code.

The current study uses overlapping tongues anchored to the body. A broad hot base bends into a darker hooked tip. The next fold starts before the previous one breaks away. The same shape leans into motion and feeds the target after a confirmed hit. In the artist's comparison, the fluid grid narrowed into a column at rest and turbulent sheets read as smoke or cloth in gray. Keep the candidate in **待审核** until the creator judges it in play.

| Authoring decision | Current control |
| --- | --- |
| Feed a moving source | Call `Arena.fire.lick` with the joint position, velocity and fuel at the emission tick. Use `size`, `life`, `beat` and `hold` to control width, duration and overlap. A single burst uses `beat: 0` and finite `from` and `to` ticks. |
| Direct the shape | Use `rise`, `drag`, `sway`, `hook` and `gather` for free motion, or `tongue` for an authored path from root to tip. Check the silhouette before changing `temp`, `cool` or `rim`. |
| Break up the crest | `tear` controls how often smaller tips peel off a tongue and how far the neck narrows. The current K4 trial uses `0.2` on large back flames, `0.07` on thrown bursts and the default `0` on the front of the coat. Keep the face and striking hand clear. Compare at speed against the same cast with `tear: 0`. |
| Finish a pass | `flame` joins the shapes, applies five color steps and clears the working fields. Finish the pass before drawing the bird's separate `strand` and `paint` pass. The live hit list supplies the source for `cinder-break`. |
| Explain the accents | `火光映身` anchors the light on the road and separates the fighter from the flame. `将熄火星` shows spent fuel on the coat or target and flecks from the departing bird. The general hit flash already marks contact. |

### How the player recognizes fire

**Start by deciding what the fire should make a player feel and understand.** For this K4 study, the fighter is holding back a blaze that can surge forward and set something else alight. Show where it burns, what feeds it and where it goes. The [E-04 design proposal](../../Story/Sandbox/技能元素与制作提案.md) suggests ignition, pressure and residue. Depict only interactions the move actually supports. A cooling mark on the road must be distinguishable from a live hazard.

| Player question | Artistic choice for this study | Useful precedent |
| --- | --- | --- |
| Is the fighter still burning? | Keep a broad fold attached while another curls off. Let a bright shape travel through that fold into a narrowing tip. Leave a dark gap at the elbow so the arm still reads. | [Kazunori Ozawa's hand-drawn fire study](https://genkosha.pictures/movie/19091027631) shows how rounded forms, sharp tips and travelling interior shapes work together. |
| Is this fire dangerous or decorative? | Contrast contained heat at rest with a sudden outward push on the beat of the strike. Preserve the wind-up and the hand. Let the outer flame overtake the stopping fist. | [Riot's Annie film study](https://www.leagueoflegends.com/en-us/news/dev/the-art-of-annie-origins/) deliberately made fire feel enchanting. Compare that intent with the force needed here. |
| Did the fire leave the fighter? | On the third press the body's hot shape should thin as the phoenix takes it over. Omit the third press and that heat should stay with the landing fighter. Avoid two competing peaks. | [Riot's Smolder playtests](https://www.leagueoflegends.com/en-gb/news/dev/champion-insights-smolder/) show how easily players misread who supplied the power. |
| What caught fire? | Keep the direction of the blow through the hit. Once the fist or bird passes, the target becomes the source of the rising flame. On a miss, the moving front cools in space. | [Blizzard's combat breakdown](https://news.blizzard.com/en-us/article/23746639/diablo-iv-quarterly-updatedecember-2021) distinguishes elements through the target's response. |

**Test by subtraction.** Replay the same input at the same scale with reflected light and sparks hidden. Briefly desaturate the review copy to inspect the shapes. If the result reads as a wind slash, a lightning flash or a general power-up, revise the main motion first. Restore color and add accents one at a time. Keep each for a distinct contribution, such as showing the direction of force, creating a sense of heat or separating contact from a miss. Record which cue disappears when it is removed. An equally clear, equally forceful simpler version wins. [CyberConnect2's fire tornado exercise](https://gamemakers.jp/article/2023_12_19_57404/) is a useful model for judging the progression, rhythm and material together.

### Street comparison

For the K4 trial, compare near and far hits on one straight route. At t148 the bird leaves the fighter. The final damaging sweep can occur at t240 and the last plumage frame at t256. `flightAt`, `lastHit` and `flightEnd` in [cinder.js](cinder.js) supply the live path and timing. Each confirmed burn has 124 ticks from its own hit, even if the fighter is already moving again. Try a second action while the bird is still crossing the street. Keep a wall stop, a deliberate miss and the K1 spray as controls.

Start with **招式 → 待审核 → 火焰附身** at normal street size. Stand still for two seconds after ignition, run, reverse and stop. Watch the shoulder and fist. Fresh fire should already be rising from the same region as the previous fold rolls off. Watch the motion *inside* the flame as well as the outer silhouette. A thin glowing outline with isolated spikes and a single opaque mass behind the body both failed creator review.

| What to judge | Footage inspected and what to borrow |
| --- | --- |
| Sustained flow | In [Ignitement, reaction to composite](https://cdn.bfldr.com/S5BC9Y64/at/vph68qj6vtp3wqjvn5s3vc/05_Srb_SceneReactionComposite.mp4) at 2.5–6.7 s the narrow hot feed keeps driving wider folds that roll off and cool. Track one fold across frames. The [author's breakdown](https://unity.com/blog/real-time-fluid-simulation-fire-vfx-ignitement-breakdown) separates velocity, temperature and combustion. Apply that distinction locally. |
| Motion and depth | In this [Marvel Rivals character showcase](https://tenor.com/pt-PT/view/firing-up-jonathan-storm-human-torch-marvel-rivals-combusting-gif-1065694665432155768) at 0.97–1.49 s, openings travel through a broad sweep before its thin edges separate. Fire wraps the raised arms while the joints remain legible. Check the front layer with the rear fire hidden. |
| Attack and follow-through | In [Lighter's uppercut](https://act-webstatic.hoyoverse.com/event-static-hoyowiki-admin/2024/11/22/64a6b2df61fd72240b657fd60a9f6752_315154098007773068.gif) at about 1.1–1.8 s the hand leads, the arc stretches and the ground plume lags. In [Fire Walker](https://www-static.warframe.com/images/warframes/abilities/nezha/mp4/fire-walker.mp4) at 3.5–7.2 s the feet move on while the trail stays on the floor. Test these coordinate spaces separately. |
| Reflected light | Compare the first and second halves of [Ignitement, lighting](https://cdn.bfldr.com/S5BC9Y64/at/7ckqk93bnvx5fmb97tvxtk/10_Srb_Lighting.mp4). Nearby surfaces catch the moving front. Limit the brightest highlights to the source, the moving crest and contact. |

Play **附焰横扫**, **附焰冲刺** and **附焰跳跃** separately with 1 → 2. Test both facings and an oblique aim. In **焰凰掠地**, first let the final opportunity expire, then complete 1 → 2 → 3. Dropping the third key keeps the coat. Releasing the bird consumes it. Check one hit and one intentional miss. Isolate `cinder-break` before contact, on contact and during free movement afterwards. Remaining flames follow confirmed targets while the player can act. Check pause, replay and a second cast. Review the full effect at normal speed before reducing secondary sparks, reach and persistence for another tier. Keep the continuous feed and readable action at every tier.

Run `node Arena/live-vfx-test.cjs`, `node Arena/trial-delivery-test.cjs` and `node Arena/seven-test.cjs` at the project root. Record coverage, frame cost and input results separately from the creator's visual decision.

## Effect production order

Before accepting a large finisher, follow [classification](../content/library/README.md#classify-the-move) and check [creator reservations](../../Coordination/Dispatch.md). Show the playable foundations and what the final input adds. Inspect an existing reference with `node tools/guide.cjs plan --example updraft | node tools/guide.cjs plan -`. Match the heading, moment of release and contact geometry to the move's own study. Use the [shared registration checklist](../content/library/README.md#build-a-playable-draft) for a new script.

**Applies to every tier, including single actions.** The coordinator names the approved anchor and the intended change. The author traces the sources, builds the effect and supplies a playable cut. The creator decides which visual enters the library. Keep evidence beside the existing study or in its handoff, with one current entry per technique.

1. **Define the action.** Start with the [input and timing checklist](../content/library/README.md#before-authoring). Decide which actions stand alone, which branches end at two inputs and where a real third input can still be accepted. Only that final decision may slow play. Name the element, tier, actual button sources and the separate outcome of each standalone skill. Describe what moves, in which direction and why. Identify the action, timing or artwork the creator already likes. Preserve those parts across revisions. A slot change belongs in the input sources, rehearsal and matching checks. Decide [when control returns](../content/library/README.md#recovery-and-control) separately from when an effect disappears.
2. **Examine an approved example first.** Play or inspect the closest entry in the [library](../content/library/approved.js). Identify the exact layer, function or beat responsible for its effect. If this element has no approved sample, use a related motion and name the material question still open. Treat other studies as proposals.
3. **Find a stronger source for that question.** Use the references below, then follow an original artist demonstration and a technical breakdown or studio account. Record a useful timestamp, named step or source function and the motion it explains. Label what was actually seen, read or run. A search hit, title or video description supports discovery only. When a clip cannot be viewed, use accessible breakdowns or another source. Keep original assets and new runtime dependencies out of a reference-only pass.
4. **Design the full effect before reducing it.** Map the origin on the body, how energy gathers, the release, moving front, target response and exit. Sketch the richest useful version as beats and separable layers in the same study. Use the actual viewing angle. Show how the leading edge changes direction, what follows late and where mass goes after contact. An individual skill needs a complete action of its own.
5. **Build the continuous main movement first.** In the rehearsal crop returned by `Arena.direction.reviewFrame(id)` (290 × 188 by default), follow one identifiable current, edge or mass from source through release and decay. At a handoff preserve position, direction and momentum. Keep the performer visible. Then add material-specific secondary motion, rim light, environmental response and optional accents. Let nearby motion reveal the shared slow-time choice. Keep target reaction aligned with the arriving front.
6. **Reduce by tier and purpose.** Preserve the decisive silhouette, elemental behavior, directional changes and readable ending. Test removing duplicate trails, peripheral bursts, repeated waves, extra light and lingering coverage in that order as appropriate. For a low tier, narrow the reach or shorten the persistence while retaining a complete life cycle. For higher tiers, add a meaningful interaction or sustained control when the design calls for it. Compare the single and the combo at play speed. If both read as the same burst or a cropped excerpt, revise the buildup or release.
7. **Stage the playable result.** Check the main layer alone, the bare body and the complete action at normal speed, including its transitions. Use [hands-on review](../content/library/README.md#hands-on-review) in the local Linjiang sandbox. Tell the creator which move is ready and how its keys are bound. Reserve inline animations for explicit requests. Technical success and creator approval are separate. Record accepted techniques in the registry or [motion archive](../content/motion-curves.json) as appropriate. Live play, balance and campaign review have their own checks below.

**Author handoff example** — K3 wind · preserve the kick and landing · [updraft](wind.js) leads with a moving tip and delayed tail · [SLYNYRD, Swirls](https://www.slynyrd.com/blog/2021/7/16/pixelblog-33-wind-effects) describes wind through what it moves · carry the same strands through the turn and let nearby dust lag · remove the filled shell and duplicate burst · compare the solo push with the kicked vortex. Replace the example with the actual source, change, cut and observed result. Mark unverified points explicitly.

### Techniques to inspect

| Decision | Inspect here | Practical question |
| --- | --- | --- |
| Gather and release wind | Approved 上勾气冲 and 掌中孕风 in [wind.js](wind.js), especially `seedPass`, `updraft`, `scatter` and `eddies`. Compare [位移接直拳](punch.js) for forward travel. | Can a thin current be followed into the gathering point, around the bend and out into a fading curl in the same plane? |
| Preserve motion while changing material | [Heavy overhead and ground sweep](../content/motion-curves.json), [pixel metal reflections](https://gamedevacademy.org/metallic-pixel-art-tutorial/) | Which part is the rigid silhouette, which is reflected light and when can the trail overtake it? |
| Make the effect fit the action | [Riot on clarity and hierarchy](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/), [Tobias Ahlgren on animated trails](https://80.lv/articles/working-on-animated-vfx-concepts) | Which detail carries direction and which can be removed without weakening the movement? |
| Distinguish water and fire | [Daniele Ellimah on separate layers of water](https://80.lv/articles/making-layered-water-vfx-inspired-by-avatar-the-last-airbender), [VFX Apprentice on wind, taper and flame shapes](https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames) | Does foam travel along the crest? Does fire rise and bend with the carrier before peeling away? |
| Make a heavy impact directional | [Joey Bullock on individually targeted rocks](https://realtimevfx.com/t/joey-bullock-sketch-60-earth-bender/24945), [Shane Cisler on crater depth](https://shanecisler.artstation.com/projects/lDbQlY) | How do stones respond to the hand and then pass their momentum into the surface? |

### Wind tier study

**Production paused by the creator.** Existing wind actions stay playable. When the creator reopens this line, first compare [上勾气冲](wind.js) with its physical origin and with the straight punch. Isolate movement, pull, depth, fragments, tails and hue. Identify which combinations still feel like wind before selecting a benchmark. The exercise below is a hypothesis for that later review.

* **Keep across tiers.** A readable source and travel direction, an uneven mix of small facets and finer filaments, staggered tip and tail movement, clear air between groups, and an exit that continues the incoming motion. Keep the figure readable through gaps. At the native viewing size, follow a fragment from pickup through the turn and release.
* **K3 comparison.** Show a local foot-driven wash in the single. In the combo, follow the second lift, diagonal redirection and traveling breakup. The observer should be able to distinguish the two even with peripheral accents hidden.
* **K2 exercise.** Try a shorter path, one localized turn and a shorter wake. Remove the farthest traveling surge before simplifying the close interaction at the foot.
* **K1 exercise.** Try a single compact push with a clear intake, a brief front and a small tapered exit. Keep variation inside that one current. Compare it at the same zoom and speed as K3. Reject a reduction that leaves only an expanding ring or an unchanging streak.

For each comparison record the retained cue, what was removed, and whether direction and material still read at play speed. Reuse the existing layer controls and one current study source. See the [conditional follow-up](../../Coordination/Dispatch.md) before revising earlier library entries.

## Designing a move family

Write one sentence in the proposal that names the source, the indispensable trait, the input that changes it, and the new use and cost. Check both directions through the tree. Strip a higher-tier action to its smallest useful mechanism, then branch forward. A single pillar can isolate one uplift from 撼地. A wider sequence can use that ground response again. Conjured piercing metal can become a row of detached points without borrowing the held sword.

State whether a higher tier keeps, forks or replaces the foundation, or whether an on-attack trait belongs in the passive list. The palm jet feeds an airborne branch before a possible K4 handoff to 火焰附身. Progression and creative availability remain separate. A proposal alone changes neither.

**What would make a player choose A over C, and can a viewer spot that reason with the sparks off?**

**How studios found variants**

* **Start with a choice.** [Genshin’s Hypostases](https://www.taptap.cn/moment/15222564758490181) share a shell and core but ask players to interrupt revival in different ways. [Riot’s Hwei team](https://www.leagueoflegends.com/en-us/news/dev/champion-insights-hwei/) moved from fixed spell shapes to three categories of intent and gave each spell a situation.
* **Pitch widely, then cut for flow.** For [Hades’ Demeter](https://www.gamedeveloper.com/design/how-supergiant-added-new-goddess-demeter-to-i-hades-i-pantheon), winter and crops suggested different powers. Alice Lai recalled roughly 50 pitches yielding about 15 strong ideas. Freezing enemies while making them resist damage interrupted combat. Those counts describe one process. [Absolum’s team](https://www.pcgamer.com/games/action/absolum-interview-how-the-beat-em-ups-developers-created-four-fabulous-characters/) prototyped before committing to costly redraws.
* **Check what viewers infer.** [Zenless Zone Zero’s artists](https://www.ucg.cn/newsinfo/11003333.html) made dedicated spectators face the performer so players could distinguish them from an equipped companion. [Diablo IV’s Daniel Briggs](https://news.blizzard.com/en-us/article/23746639/diablo-iv-quarterly-updatedecember-2021) varied intensity, density and speed separately from changes in function.

**Design hypotheses** · See **招式监制 → 设计档案** and [designs.js](designs.js). The creator provisionally places wind A (`E-06`) at K4 for both structure and appearance. Its rising vortex splits into fading gusts after the uppercut. Earth B (`E-05`) has a K3 aerial sequence with a K3 impact approaching K4 in weight. Wind C (`E-06`) pairs a K2 short chain with a K3 burst of pressure. These estimates leave slots, unlocks, balance and recordings unchanged.

**Previous physical trial** · The street still uses **位移 → 跳跃 → 攻击** for A, **跳跃 → 位移 → 攻击** for B and **位移 → 攻击** for C. In guided play from K1, A and B are creative trials and C uses the straight punch in both modes. These physical recipes cast no element. Use the physical trial option to check the original input and contact rules. The rehearsal dummy follows a scripted response.

**Try this during visual selection.** Hide the accents and ask a viewer to identify the action and the instant of contact. Record the first misreading. For pure body techniques, keep trails short, air distortion white or transparent and dust the color of the surface. Check B for signs of fire and C for lightning. Use the [move acceptance checks](#move-acceptance) when testing playable recipes.

## Who owns each fact

| Source | Scope |
| --- | --- |
| [Story contracts](../../Story/Contracts/README.md) and [combat design](../../Story/GameSystems/战斗与成长体系.md) | Authoritative references within their stated approval scope. A locked story identity does not approve its experimental implementation. |
| [catalog.js](catalog.js) | Playable examples, outcomes, contact values, motion slots, visuals, transitions and built-in recipes. |
| [tiers.js](tiers.js) and [presets.js](presets.js) | Tier and discipline references, candidate names, trial kits and staged conditions. A candidate without a binding remains unavailable. |
| [builds.js](builds.js) and [absorption.js](absorption.js) | Proposed projections, allocation choices, automatic loadout policy and passive samples. These numbers remain experimental. |
| [routes/](routes/README.md) | The only route JSON drop location. A file owns one recipe or an ordered array. |
| [Shelf](../content/shelf.js) | Read-only index of qualified IDs, sources and dependencies. [Field](../../Field/README.md) owns scene files and [tags.js](../content/tags.js) owns the expandable trait table. |

## Move acceptance

### Physical controls in elemental loadouts

Test in the playable street before describing a skill as ready. Start with the physical kit, then equip the elemental kit on the same map. Use the same heading, obstacles, target positions and input timing. Play without entering the combo, let the prompt expire, commit it, miss it, then move again.

| Physical family | What still has to work | Compare before and after equipping |
| --- | --- | --- |
| 位移 · dash | Travel and reposition on its own, including repeated use with no target | Travel distance, response to direction, recovery and unwanted slowdowns |
| 攻击 · attack | Deliver a useful standalone strike and move or continue after recovery | Reach, wind-up, contact, miss recovery and the next controllable moment |
| 跳跃 · jump | Jump and continue moving forward in the air, steer and land | Apex, airborne travel, steering, landing and the next action |

A combo can take over movement after a deliberate commitment. Preserve normal-speed hints on the first action and every two-action branch. Reserve bullet time, camera pull-in and dimming for the last decision of a valid three-action branch, after the first two inputs have been accepted. Check the same rule after swapping the slots. Use clustered and scattered targets to compare what the effect suggests with actual contact, displacement and control time. Check a distant miss through the end of its visual trail. Test movement and the next action before the tail disappears. Remove idle locks, name any deliberate commitment and give its reason. Include one brief before-and-after observation with the submission.

When both actions work alone, try changing the handoff timing or shared pose first. When the recipe depends on a useless key, reduced movement or a forced interruption, reconsider the input order or the skill itself. Record why the chosen approach preserves the three physical families. The current wind and wood playtests motivate these checks. Their tuning is still pending.

### Tier and interaction checks

Follow [combat design §§1.2 and 6.2](../../Story/GameSystems/战斗与成长体系.md). In the campaign trial, one K1 two-pillar chain requires awakening and story progress. The guided street offers 位移接直拳 as a separate K1 practice control even before either condition is set. K2 allows short branches and a small handoff between compatible elements. K3 introduces order-sensitive three-step chains including aerial branches in the campaign design. True F2 combinations start at K4. Arena's creative trials grant no campaign unlocks. The [fire examples in §§3.3–3.4](../../Story/Sandbox/技能元素与制作提案.md), including a fan wave versus a piercing shot, are proposals.

* Play each element alone. Its silhouette, delivery and target reaction should identify it without the label. Show how the opening movement or contact physically sets up the finish. A new color or a higher stat alone keeps the same move.
* State the intended range, area and target count. Keep them modest for the tier. Compare the visible footprint with actual hits at the center, just inside and just outside the edge. Test a miss, a direction reversal and an input just past the window. A contact-dependent follow-up needs a valid preceding hit within its window.
* Compare input orders in the previous physical trial using A and B above. Keep the same keys, start, target layout and seed. Record the observed path, contacts, recovery and mismatches for review.

## Planning through K5

These are unconfirmed workload scenarios. Count distinct active sequences, actions or contacts once. Exclude passives, key remaps, stat increases and recolors. A focused path might show 20 chains across tiers. The creator adjusts scope after review.

* **More reuse, roughly 250–300.** One illustration gives `20 + 7 × (20 − 4) + 9 × (2 + 3 × 3 + 2) + 2 = 251`. This assumes 20 physical chains, seven elements with four shared entries each, and nine compatible pairs with two short handoffs, three meaningful orders per physical pillar and two upgrades per pair. Two shared mental variants round out the estimate.
* **More rewrites, 413–494.** A fourth order at K3 adds `9 × 3 = 27` chains, raising the base from 251 to 278. Give each order a distinct rewrite at both K4 and K5, beyond the two upgrades per pair. Three orders yield `251 + 9 × 3 × 3 × 2 = 413` and four yield `278 + 9 × 3 × 4 × 2 = 494`. These cumulative estimates set no tier quotas or story requirements.

**Capacity example.** Four candidate drafts for each of 500 hypothetical chains would use 2,000 of the [2,048 optional recipe slots](routes/README.md), leaving 48 if the files fit the 4 MiB total. Several bindings can reuse one outcome. Compare input orders and motion reuse in **样板 → 容量与复用**. Check individual motion slots and drawing estimates in **动作**.

## Change or review one sample

1. Find its ID and source. Check the referenced rules, direct dependencies and affected consumers. Edit one owner at a time. Keep identifiers stable when changing labels.
2. For a competing design, keep the original and use a distinct ID. A same-input alternative follows the [recipe rules](routes/README.md). Resolve duplicate IDs, missing dependencies and incompatible bindings at their source. Preserve any unexpected files in a retired location until reconciled with their owner.
3. Run `node tools/check-project.cjs studio` from the project root with Node 24. Test the changed behavior in both modes, including a blocked case, removal and replay as applicable. State what changed and what remains unverified.
4. Leave every unconfirmed item at `status: 'sample'` and `approved: false`. Only the creator can confirm a specific item and scope. Agents cannot approve their own work. After explicit confirmation, propose a small separate change to the intended owner, update affected references and consumers, rerun the relevant tests and report the result. Dependent samples retain their individual review status.
