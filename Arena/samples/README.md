# 智能体实验样板 · Agent experiments

Open **样板** in [Arena](../README.md). Filter by category or search a name, ID or source filename. **详情** shows the defining file, upstream references and direct dependencies. Follow a dependency to inspect it, then use **返回上项**. A preview, a passed test or selection in **规则模式** confers no approval.

## Creator skill candidates

These are future choices for contributors and agents. A candidate is a planning entry. To take one up in a future skill round, name the candidate and check its current assignment in [Dispatch](../../Coordination/Dispatch.md). A proposal can describe the intended interaction before there is a playable build. Keep candidate names out of loadouts, the review queue and the approval library until implemented and reviewed for the appropriate stage.

| Candidate | Eligibility | Direction from the creator | Still open |
| --- | --- | --- | --- |
| 主动强化 · active enhancement family | **K4 and above**. The current scope is K4–K5. | Pair a passive enhancement with a deliberately activated primary skill that keeps its enhanced state for a limited time. Candidate names include 紫雷灌体, 青雷灌体 and 烈焰焚身. | Each pairing, its trigger, duration, expiration behavior and which actions it changes. |
| 万磁王之戏 · metal variant | E-01 金. Tier undecided. Reserved for a later challenge. | Explore a distinctive metal variant with a possible interaction between active and passive skills. The creator may want to direct it personally. | Mechanic, active/passive split, inputs, tier and ownership. Keep it independent of the saber studies and the K4+ family unless the creator links them. |

For an active enhancement pitch, describe what the passive contributes, what pressing the active changes, what persists over the next actions and what ends when the state expires. The K4 minimum applies to this family. It does not alter the availability of existing elemental actions. Keep the proposed 烈焰焚身 distinct from the current 火焰附身 rehearsal.

## Art direction pass

For a new effect or revision, follow the [effect production order](#effect-production-order) before the playback checks. The [visual library](../content/art-library.js) records creator approval. See [Dispatch](../../Coordination/Dispatch.md) for current decisions and what to preserve.

Open **招式 → 招式监制**. Play the whole move against the rehearsal dummy, then try its numbered inputs. The rehearsal accepts the sequence at any pace. Only the street has an input window. Delay the final press and check that the full buildup, strike and recovery still play. Compare **子弹时间** on and off at the brace and release, keeping the playback speed fixed. See the [timing contract](../INTERFACE.md). Scrub the same beat with all effects, the main effect alone and the bare body. Save a local draft for comparison.

See the [approved visual library](../README.md#approved-visual-library) for inputs, source files and shared dependencies. The [registry](../content/library/approved.js) sets the order and defines the singles and combinations for normal street play. The table below covers the first three studies. Follow the [admission contract](../content/library/README.md) when the creator approves a new study.

| Study | First decision | Local files | Viewing references |
| --- | --- | --- | --- |
| A · 上勾气冲 | **1 位移 → 2 掌中孕风 → 3 跳跃**. Do both sides brace before the palm gathers wind? Watch the twisting current follow the uppercut and roll upward past the target. | [Wind](wind.js) · [Lift](lift.js) | [Wriothesley](https://www.youtube.com/watch?v=lZqHPOPA-T0) · [Vi move list](https://2xko.riotgames.com/en-us/champions/vi/) |
| B · 坠地震击 | **1 跳跃 → 2 前扑 → 3 震地**. Follow one arc from the crouch through the tucked apex. Do muted rock planes lift only once the body hits the ground? | [Dive](dive.js) | [Gaming](https://www.youtube.com/watch?v=QQpPDeqUxrg) · [Supercell artist on cloud separation](https://realtimevfx.com/t/very-cartoonic-vfx-for-brawl-stars-made-with-flash/11032) |
| C · 位移接直拳 | **1 位移 → 2 风拳**. Can you see the foot plant and shoulder coil before the short horizontal punch? Watch air curl off the fist through the follow-through. | [Punch](punch.js) · [Wind](wind.js) | [Final Fantasy XVI combat](https://www.youtube.com/watch?v=g1hzHVPHjog) · [DFO Neo Striker](https://www.youtube.com/watch?v=r-orcnMjDWw) |

**掌中孕风** (`orb`) is a reusable K3–K4 wind study. Rehearse **2** alone. The sphere leaves the palm at frame 86 and travels almost level as the caster takes a short recoil step. At frame 108 it strikes the dummy. The upper sheet rolls over the shoulder, the lower flow skims the ground and smaller eddies drift beyond the target. In A the same gathered air uncoils upward at takeoff. It has no approved gameplay binding.

[Sequence](../core/sequence.js) owns rehearsal timing, travel and dummy response. [Performance](performance.js) poses `BODY-001` and locates the palm. [Direction](../core/direction.js) controls the visual layers, including [accents](accents.js) and [legacy bindings](joins.js). For broader composition compare [Fu Hua](https://www.youtube.com/watch?v=LY6KUHJaPT0), [Feixiao's cinematic trailer](https://www.youtube.com/watch?v=NYOkcSlmjDE), [Qiuyuan](https://www.youtube.com/watch?v=eBv-3F8GiWk) and [José Estrada's 2XKO effects](https://joseestrada.artstation.com/projects/9EOwYL).

**Viewing only.** Check [PixelFX](https://patch-gg.github.io/pixelfx/) and its [MIT source](https://github.com/patch-gg/pixelfx), the [game-vfx-guide comparison](https://github.com/chaojijunquan/game-vfx-guide#readme) and [GDQuest's final attack](https://www.gdquest.com/library/juicy_attack/videos/final-result.mp4) with its [Godot project](https://github.com/gdquest-demos/godot-4-juicy-attack). GDQuest separates code from art licensing. For later timing work see [Action Director](https://onemorerunguides.com/dev-tools/action-director/) and [its source](https://github.com/juda8020/action-director). Links identify material to review. No third-party game art, models, scripts, packages or new runtime dependencies were imported.

## Fire material

The K4 fire set is experimental. [fire.js](fire.js) supplies the material used by [cinder.js](cinder.js). Load the material before the performances. The stream and strand functions accumulate flame shape and heat separately. Adjust the source timing and density for coverage, then the temperature and cooling for color. Paint each pass before moving to the next field.

For target ignition, isolate `cinder-break` in 焰凰掠地. Check the frame before contact, contact itself and the burn after the bird has passed. The fire should follow the target and clear by recovery. Run `node Arena/seven-test.cjs` from the project root to check the timing. Keep the K1 street effect independent.

## Effect production order

**Applies to every tier, including single actions.** The coordinator names the approved anchor and the intended change. The author traces the sources, builds the effect and supplies a playable cut. The creator decides which visual enters the library. Keep evidence beside the existing study or in its handoff, with one current entry per technique.

1. **Define the action.** Name the element, tier, actual button sources and the separate outcome of each standalone skill. Describe what moves, in which direction and why. Identify the action, timing or artwork the creator already likes. Preserve those parts across revisions. A slot change belongs in the input registry, rehearsal and matching checks.
2. **Examine an approved example first.** Play or inspect the closest entry in the [library](../content/library/approved.js). Identify the exact layer, function or beat responsible for its effect. If this element has no approved sample, use a related motion and name the material question still open. Treat other studies as proposals.
3. **Find a stronger source for that question.** Use the references below, then follow an original artist demonstration and a technical breakdown or studio account. Record a useful timestamp, named step or source function and the motion it explains. Label what was actually seen, read or run. A search hit, title or video description supports discovery only. When a clip cannot be viewed, use accessible breakdowns or another source. Keep original assets and new runtime dependencies out of a reference-only pass.
4. **Design the full effect before reducing it.** Map the origin on the body, how energy gathers, the release, moving front, target response and exit. Sketch the richest useful version as beats and separable layers in the same study. Use the actual viewing angle. Show how the leading edge changes direction, what follows late and where mass goes after contact. An individual skill needs a complete action of its own.
5. **Build the continuous main movement first.** In the native 290 × 188 rehearsal, follow one identifiable current, edge or mass from source through release and decay. At a handoff preserve position, direction and momentum. Keep the performer visible. Then add material-specific secondary motion, rim light, environmental response and optional accents. Let nearby motion reveal the shared slow-time choice. Keep target reaction aligned with the arriving front.
6. **Reduce by tier and purpose.** Preserve the decisive silhouette, elemental behavior, directional changes and readable ending. Test removing duplicate trails, peripheral bursts, repeated waves, extra light and lingering coverage in that order as appropriate. For a low tier, narrow the reach or shorten the persistence while retaining a complete life cycle. For higher tiers, add a meaningful interaction or sustained control when the design calls for it. Compare the single and the combo at play speed. If both read as the same burst or a cropped excerpt, revise the buildup or release.
7. **Show the result.** The author checks the main layer alone, the bare body and the complete action at normal speed, plus the cited transition and inputs. Present the current playable build immediately. Keep the creator-facing handoff short. Technical success and creator approval are separate. Record accepted techniques in the existing registry or [motion archive](../content/motion-curves.json) as appropriate. Live play, balance and campaign review have their own checks below.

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

**Provisional, awaiting the creator's comparison.** The K3 踏风 and 踏风折返 pass is a candidate reference. Capture the actual technique when the creator selects the result. Use the [approved uppercut](wind.js) to compare how a front gathers, carries smaller fragments and lets its tails escape. Treat the following as a reduction exercise, separate from progression and hit rules.

* **Keep across tiers.** A readable source and travel direction, an uneven mix of small facets and finer filaments, staggered tip and tail movement, clear air between groups, and an exit that continues the incoming motion. Keep the figure readable through gaps. At the native viewing size, follow a fragment from pickup through the turn and release.
* **K3 comparison.** Show a local foot-driven wash in the single. In the combo, follow the second lift, diagonal redirection and traveling breakup. The observer should be able to distinguish the two even with peripheral accents hidden.
* **K2 exercise.** Try a shorter path, one localized turn and a shorter wake. Remove the farthest traveling surge before simplifying the close interaction at the foot.
* **K1 exercise.** Try a single compact push with a clear intake, a brief front and a small tapered exit. Keep variation inside that one current. Compare it at the same zoom and speed as K3. Reject a reduction that leaves only an expanding ring or an unchanging streak.

For each comparison record the retained cue, what was removed, and whether direction and material still read at play speed. Reuse the existing layer controls and one current study source. See the [conditional follow-up](../../Coordination/Dispatch.md) before revising earlier library entries.

## Designing a move family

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

A combo can take over movement after a deliberate commitment. Check that a short branch keeps the player's decision time without repeatedly interrupting ordinary travel. Use clustered and scattered targets to compare what the effect suggests with actual contact, displacement and control time. Check a distant miss through the end of its visual trail. Include one brief before-and-after observation with the submission.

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
