# Arena · 临江街区 · 素体试炼

Open **招式 → 制作资料** to find the [research archive](content/references/README.md), preferred examples, move dependencies and embedded actions. **动作 → 来源与衔接 → 动作原理与重绘出处** shows source clips, adaptation notes and checks for the chosen slot.

Open [Skills/Open.cmd](../Skills/Open.cmd) on Windows with Node 24, or run `node Arena/desktop.cjs` from the project root. The read-only host uses `127.0.0.1:47632`. If no window opens, use the address it prints. For built-in play without Node, open [index.html](index.html) in a browser. Keep the adjacent project folders in place.

**Making or changing a skill?** Start with [classification and worked examples](content/library/README.md#classify-the-move), [creator skill candidates](samples/README.md#creator-skill-candidates) and [current assignments](../Coordination/Dispatch.md). From the project root, use `node tools/guide.cjs moves` to find the source of a move, then check the [manual trial](#pending-review). Reserved concepts stay outside the playable list.

## Play an approved move on the street

**招式 → 元素印象** opens the [creator's direction by category](content/intent.js). Expand the common section and the relevant element to see the feel, reference points and optional wishes. This view leaves the equipped kit and the order of manual trials intact. Contributors can also use `node tools/guide.cjs intent metal` or [claim a wish](samples/README.md#routing-creator-feedback).

Use **创造模式 → 招式 → 按阶选招**. Set the character tier, choose an element and select a single technique or a combination. Use **装配并试招** for the suggested bindings or change the three buttons yourself. Walk with **WASD**, face a target and use **1 / 2 / 3**, **← / ↓ / →** or the on-screen buttons. Read the hints for your current bindings. The sequence follows the techniques even when you move them to other keys.

Try **踏浪翻踢** at K3 with **引潮 → 位移 → 跳跃**. Use **引潮** alone to send a wave. At K5, try **紫霄雷庭** with **贯星雷梭 → 位移 → 凌霄引雷**. Its first and last techniques also work individually at K3 and K4 respectively. The lightning effect includes bright flashes.

Follow the highlighted input in time to continue. Let the window expire to see how the opening finishes alone. **R** restarts the attempt. **子弹时间** only slows the final decision of a three-input combo. After two correct actions, the street draws closer and the edges dim while you decide whether to finish. Two-input combos and earlier hints stay at normal speed. Use the standard physical bindings for the earlier physical drills. The developer loadout and campaign unlocks have separate rules.

For a playable draft, use [**招式 → 待审核**](#pending-review). The following comparison tools are optional for authors.

## First comparison

Open **招式 → 招式监制** for the [current visual pass](samples/README.md#art-direction-pass). **待监制** lists ready main studies awaiting approval in completion order. Use the arrows or select a name directly. New studies join the list when the updated scripts load. The same browser tab remembers the active pending study when session storage is available. Linked techniques appear under their parent. Select one to play it on its own. Repeat its displayed keys in order or choose **整招** to return.

Each new study labels its buttons with the base technique and its family, **体术** or **元素**. Open **按键来源** to see the source and the role of each press in **设计档案**. Each elemental technique has its own one-key performance under the main move. **基础待定** or **待补单招** flags missing or unverified source data in an incomplete bundle. Rehearsing a sequence leaves the street loadout unchanged.

## Approved visual library

The [approval registry](content/library/approved.js) supplies the [normal skill catalog](content/skill-library.js) and **招式 → 招式监制 → 已入库**. The numbers below are the rehearsal cues. On the street, use the buttons assigned to those techniques. Each linked single has its own entry in the loadout. Campaign rewards and final balance remain open.

| Order | Performance | Element and visual tier | Rehearsal inputs | Source and additional dependencies |
| --- | --- | --- | --- | --- |
| 1 | 上勾气冲 `rising` | E-06 风 · K4 | 1 位移 → 2 掌中孕风 → 3 跳跃 | [lift](samples/lift.js) · [wind](samples/wind.js) · [joins](samples/joins.js) · [accents](samples/accents.js) |
| 2 | 坠地震击 `falling` | E-05 土 · K3 | 1 跳跃 → 2 前扑 → 3 震地 | [dive](samples/dive.js) · [joins](samples/joins.js) · [accents](samples/accents.js) |
| 3 | 位移接直拳 `drive` | E-06 风 · K3 | 1 位移 → 2 风拳 | [punch](samples/punch.js) · [wind](samples/wind.js) · [joins](samples/joins.js) · [accents](samples/accents.js) |
| 4 | 掌中孕风 `orb` | E-06 风 · K3–4 | 2 掌中孕风 | [wind](samples/wind.js) |
| 5 | 游藤绞缚 `briar` | E-02 木 · K2 | 1 位移 → 2 缠藤 | [briar](samples/briar.js) · [catalog](samples/catalog.js) |
| 6 | 紫霄雷庭 `thunder` | E-07 雷 · K5 | 1 贯星雷梭 → 2 位移 → 3 凌霄引雷 | [thunder](samples/thunder.js) · [catalog](samples/catalog.js) |
| 7 | 踏浪翻踢 `tide` | E-03 水 · K3 | 1 引潮 → 2 位移 → 3 跳跃 | [tide](samples/tide.js) · [catalog](samples/catalog.js) |
| 8 | 崩岳裂地 `strata` | E-05 土 · K4 | 1 浮岩 → 2 跳跃 → 3 撼地 | [strata](samples/strata.js) · [catalog](samples/catalog.js) |
| 9 | 孤锋凝刃 `metal` | E-01 金 · K3 | 1 凝刃 → 2 跳跃 → 3 攻击 | [metal](samples/metal.js) · [catalog](samples/catalog.js) |
| 10 | 焰凰掠地 `cinder` | E-04 火 · K4 | 1 火焰附身 → 2 跳跃 → 3 攻击 | [cinder](samples/cinder.js) · [fire](samples/fire.js) |
| 11 | 踏风折返 `windstep` | E-06 风 · K3 | 1 跳跃 → 2 踏风 → 3 攻击 | [windstep](samples/windstep.js) · [catalog](samples/catalog.js) |
| 12 | 落籽生棘 `reed` | E-02 木 · K2 | 1 落籽生棘 | [reed](samples/reed.js) |
| 13 | 沉拳掀潮 `wake` | E-03 水 · K2 | 1 攻击 → 2 引潮 | [wake](samples/wake.js) · [tide](samples/tide.js) |
| 14 | 回棘横扫 `thorn` | E-02 木 · K2 | 1 攻击 → 2 缠藤 | [thorn](samples/thorn.js) · [briar](samples/briar.js) |
| 15 | 奔雷聚爆 `pulse` | E-07 雷 · K4 | 1 贯星雷梭 → 2 位移 → 3 凝雷成珠 | [pulse](samples/pulse.js) · [thunder](samples/thunder.js) · [stormorb](samples/stormorb.js) |
| 16 | 轰炉掌 `kiln` | E-04 火 · K2 | 1 轰炉掌 | [kiln](samples/kiln.js) |
| 17 | 踏地起岩 `fault` | E-05 土 · K2 | 1 踏地起岩 | [fault](samples/fault.js) |
| 18 | 撼岳三叠 `crag` | E-05 土 · K4 | 1 位移 → 2 攻击 → 3 震地 | [crag](samples/crag.js) · [dive](samples/dive.js) |
| 19 | 凝雷成珠 `stormorb` | E-07 雷 · K3 | 1 凝雷成珠 | [stormorb](samples/stormorb.js) |
| 20 | 掠地棘篱 `rootrun` | E-02 木 · K3 | 1 位移 → 2 落籽生棘 | [rootrun](samples/rootrun.js) · [reed](samples/reed.js) |
| 21 | 错金穿阵锥 `lance` | E-01 金 · K2 | 1 错金穿阵锥 | [lance](samples/lance.js) |
| 22 | 错步连环击 `vault` | E-08 体术 · K3 | 1 位移 → 2 攻击 → 3 跳跃 | [vault](samples/vault.js) |
| 23 | 流锋过隙 `edgecall` | E-01 金 · K3 | 1 流锋过隙 | [edgecall](samples/edgecall.js) · [lance](samples/lance.js) |
| 24 | 地火连涌 `geyser` | E-04 火 · K3 | 1 地火连涌 | [geyser](samples/geyser.js) · [fire](samples/fire.js) |
| 25 | 掠水卷潮 `breaker` | E-03 水 · K3 | 1 位移 → 2 引潮 | [breaker](samples/breaker.js) · [tide](samples/tide.js) |
| 26 | 双焰凌空 `updraft` | E-04 火 · K3 | 1 跳跃 → 2 轰炉掌 → 3 位移 | [updraft](samples/updraft.js) · [kiln](samples/kiln.js) · [fire](samples/fire.js) |
| 27 | 灼炎斩 `emberstock` | E-04 火 · K3 | 灼炎斩 · 再按回斩 | [emberstock](samples/emberstock.js) · [fire](samples/fire.js) |

**掌中孕风** is both a standalone throw and the second action in **上勾气冲**. Use **缠藤** near a target or add **位移** first for **游藤绞缚**. The close bind and the ranged bind share one approval. While reviewing, select a linked single under its parent and choose **整招** to return.

All entries share [sequence](core/sequence.js), [performance](samples/performance.js), [direction](core/direction.js) and [view](core/view.js). Run `node Arena/slot-test.cjs` for normal bindings and `node Arena/practice-test.cjs` from the project root to check live movement, input, effects, targets, misses and replay. Run `node Arena/review-test.cjs` for isolated playback, linked moves and layer controls. Run `node tools/check-project.cjs studio` for the wider project including drafts.

### Independent actions and follow-ups

Use **创造模式 → 招式 → 按阶选招**. Select a path by tier and element, then follow the displayed bindings. Higher-tier techniques can share a lower-tier action. Each combination has its own switch. At K3, select 错步连环击 to continue 位移 → 攻击 with 跳跃. Select the original two-input punch to end the sequence on the second action. The recipe selector resolves the shared opening in both directions.

| Selection | Try this in the street |
| --- | --- |
| 崩岳裂地 · K4 | Try 浮岩 and 撼地 independently at K3. At K4 compare the full slam with leaving the jump unfinished. |
| 孤锋凝刃 · K3 | Compare the blade at K3, K4 and K5. Hold a direction through the draw, then walk and attack. Press the draw key again once free to try 碎刃, or let the ten-second timer expire. |
| 持刀斜劈 · K3, 横冲长斩 · K4 | Attack repeatedly with the saber, then compare a dash with the full moving sweep. A clear rush travels 78 px. Adding the cut extends it to 156 px. Characters and walls can shorten travel. |
| 双焰凌空 · K3 | Try 跳跃 → 轰炉掌 → 位移. Retreat immediately after jumping. The jet keeps its takeoff heading and pushes targets in the footprint every 24 world ticks. Omit the last key for a single burst and a normal landing. |
| 灼炎斩 · K3 | Bind 灼炎斩, 攻击 and 位移 to 1, 2 and 3. Sweep with **1** to form three blades. A subsequent attack or dash spends one on its first confirmed hit. Watch it turn, accelerate and ignite the moving target. A miss keeps the reserve. Press **1** again within five seconds to commit the balance to a return cut. |
| 焰凰掠地 · K4 | Try 附焰跳跃 with and without the final attack. Select 附焰横扫 or 附焰冲刺 for the other two follow-ups. |
| 上勾气冲 · K4, 游藤绞缚 · K2 | Use distant and off-center targets. Repeat the dash alone and then attach the vines. Compare the independent 掌中孕风 throw with the uppercut. |
| 紫霄雷庭 · K5 | Move as soon as the body is free. Check the last bolt at its original impact point. Lightning contains flashes. |
| 踏浪翻踢 · K3 | Press 引潮 → 位移. Finish the slide while the wave pushes targets ahead. Repeat with 跳跃 to catch it, then check the outer edge of the landing wash. |
| 踏风折返 · K3 | Start a jump, release the direction and use 踏风 at the apex for a vertical second rise. Keep steering for a travelling step. Try it again on the way down. Attack adds the kick. |

With the suggested full kit, press **1**, wait for the setup to finish and reposition. The hint shows the remaining keys. **2 → 3** runs at normal speed. The blade stays after the cut, while releasing the phoenix spends the coat. To compare, press **1 → 2** in one attempt and wait for the third-key cue. See the [state rules](INTERFACE.md#state-branches-in-the-street).

## Pending review

Open **招式 → 待审核 → 第四轮** for the [20 new studies](../Coordination/Dispatch.md#wave-04). The shortcut uses positions 1–20. The same moves occupy 11–30 in **全部**, after the ten previous studies. Hover a title for the move idea. After selecting a study use **[** or **]** or the arrows to step across pages. The trial badge shows the equipped keys. Press **H** to hide the panels. Select **退出试招** to restore the original street.

Use **全部** to see the full queue. Review numbers refer to that order in the delivered build. **第三轮** groups the [eight new studies](../Coordination/Dispatch.md). **投稿改作** opens 赤焰坠轮. **火系合招** opens the K5 combination 坠日燎原. Each filter shows only available submissions. Previous and next follow the group used to start the trial.

- **赤焰坠轮** · K4 single. Aim and press **1** once. A short forward bound gathers curved flames from all directions. Look for the wake only once the wheel moves, then watch falling coals settle at the contact point. The hand leads and the wheel follows, pulling nearby targets toward the landing point before scattering them. Try both directions and a barrier between you and the impact.
- **坠日燎原** · K5 trial. Press **1 轰炉掌 → 2 赤焰坠轮 → 3 地火连涌**. Stop at **1** for the palm strike. Stop at **2** to keep the wheel's local pull and slam. Connecting **3** trades the pull for four successive fronts of ground fire after the impact. Try it down an open street, then with a wall between you and the far target.

Open **招式 → 待审核** for new proposals or explicitly staged revisions. An empty queue means there are no staged moves. The ordinary catalog remains available under **按阶选招**. Click the full move or a linked branch, then use the keys yourself on the current street. The initial assignments follow action order. The street shows the actual order after a rebind. Use the **待审核** badge to switch moves and **退出试招** to return to the previous game. Trials use their own creative loadout and keep recordings, progression and approvals separate.

Each page shows up to ten actions. Open **关联** to inspect related moves. During a trial the arrows **上一招** and **下一招** switch between entries. Read the displayed order after switching. A disabled entry explains what its author needs to fix. See the [batch checks](content/library/README.md#hands-on-review) for the contributor workflow.

The [rehearsal](#first-comparison) keeps its original button layout for frame inspection. The table below applies to that viewer only.

| Main study | 1 | 2 | 3 | Linked performances |
| --- | --- | --- | --- | --- |
| 崩岳裂地 · K4 | 浮岩 | 跳跃 | 撼地 | 1 浮岩 (K3), 3 撼地 (K3) |
| 踏风折返 · K3 | 跳跃 | 踏风 | 攻击 | 2 踏风 (K3) |
| 孤锋凝刃 · K3 | 凝刃 | 跳跃 | 攻击 | 1 凝刃 (K3), 1 → 3 持刀斜劈 (K3), 1 → 2 位移 → 3 横冲长斩 (K4) |
| 焰凰掠地 · K4 | 火焰附身 | 跳跃 | 攻击 | 1 火焰附身, 1 → 2 附焰跳跃, 1 → 3 附焰横扫, 1 → 2 附焰冲刺 (2 位移) |

Under **焰凰掠地**, let **附焰跳跃** land on its own or press **3** to branch into the airborne release. Watch the caster recoil as the phoenix dives and skims through the dummy. **附焰冲刺** uses the alternate slot 2 loadout **位移**. Each preview keeps its own layer selection. The street's **喷焰** remains unchanged.

Under **崩岳裂地**, press **1** in **浮岩** to send the gathered stones forward. The first hit drives the upright dummy halfway into the street. The stones pile into a compact mound with its tilted head peeking out of the upper slope. The mound fractures and the dummy rises back to street level. Press **3** in **撼地** to break the ground around the caster. The full move carries those stones into the jump and drives them down with the palm strike to split the street.

Under **孤锋凝刃**, select **凝刃** and press **1**. The saber forms and remains in the hand without hitting the dummy. While armed, press **3** or choose **接持刀斜劈** to use a diagonal saber cut in place of the unarmed sweep. **持刀斜劈** also plays the short sequence **1 → 3** from the beginning.

Choose **横冲长斩** for the grounded **1 凝刃 → 2 位移 → 3 攻击** combo. The shoulder-led rush carries a low, level sweep into a forward gathering step. Choose **整招** for the airborne **1 凝刃 → 2 跳跃 → 3 攻击** combo. These choices apply only in rehearsal.

## Playback controls

Choose **播放整招** or enter the numbered cues at your own pace. Each performance starts at its first pose after the final input. Three-input cuts share the street’s **子弹时间** preference for the last decision. Singles and short combinations retain ordinary playback timing. The **1×** button changes playback speed independently. Use **只看素体** to inspect movement, **独看** to jump to an effect’s representative frame or **设计档案** for intent, tier and pose notes. Each study keeps one optional local draft of its layers and feedback. Only the creator decides which studies enter the library.

## Street controls and earlier physical trials

The isolated performance uses a staged dummy and authored reactions. **街区试旧版体术** returns to the physical street test with a reversible kit. The street still uses the following keys and timing.

Move with **WASD** or drag the street. Use **1 / 2 / 3** or **← / ↓ / →** for 位移 / 攻击 / 跳跃. **Space** pauses, **R** retries, **Q / E** switch panels and **Esc** dismisses the current dialog or panel. Detailed settings open on demand.

On the live street, start **攻击** about one body spacing outside normal melee reach. Punch, kick and sweep can all close on the first press. Press again after a kick to chase the recoiling opponent without walking. Each press owns one approach. Stop pressing to stop chasing, steer to choose a narrower direction, or pull away during the approach. Try **沉拳掀潮** or **回棘横扫** by pressing the second key as the first hit lands. The game keeps that key through the brief impact freeze.

Select **沉浸** beside pause or press **H** to hide the tools and play across the full street. **返回**, **H** or **Esc** restores the previous drawer and scroll position. Movement, skill inputs, timing prompts and recording controls remain available. The shortcut leaves text entry alone. Selecting a trial, changing loadout, starting a recording or watching a replay keeps the drawer open until you dismiss it.

Arena opens in **创造模式**. Switch at the top left or in **试验**. **规则模式** uses the trial's numerical conditions to assign skills, weights and recipes. Eligible keys can be reordered. **试验 → 调配** edits the rule profile in either mode. It preserves creative bindings and the current mode.

| Setup | Keys | Observe |
| --- | --- | --- |
| 创造模式 · 基础体术 | 1 → 3 → 2 | 上勾气冲 lifts a nearby target. |
| Same setup, reversed opening | 3 → 1 → 2 | 坠地震击 lands and strikes the ground. Compare where the impact begins. |
| Both modes · K1 and higher | 1 → 2 | Practice 位移接直拳 with the existing straight punch. The guided street allows this drill before awakening. The campaign still requires awakening and story progress. |

K0 has basic singles. The left tier and **招式 → 按阶选招** share the current player's selection. For **紫霄雷庭**, **贯星雷梭** plays at normal speed. After **位移**, **子弹时间** can slow the decision to press **凌霄引雷**. **游藤绞缚** stays at full speed throughout. Turning it off leaves the physical opening intact. The guided player keeps older recipe experiments under **样板 → 旧版归档** for reference. [Story v4.1.1](../Story/Contracts/README.md) owns campaign progression, saves and unlocks.

Use [move acceptance](samples/README.md#move-acceptance) for a later implementation pass. The legacy K2 wind and lightning sequence remains available to historical tests and recordings.

The built-in catalog covers the three physical pillars, fire, wind and thunder. The project check prints current totals for moves, recipes and motion slots. Those slots include locomotion and target reactions. The [long-term production estimate](../Coordination/Dispatch.md) counts active techniques separately from motion slots and drawings.

Open **样板** for [智能体实验样板](samples/README.md). Search by name, ID or filename and follow **详情 → 依赖样板** to inspect related items. **定义文件** identifies the implementation. **上游参考** identifies the source material. All unconfirmed implementations, including the numerical rules used in **规则模式**, remain experimental until reviewed by the creator.

**样板 → 容量与复用** separates built-in recipes, loaded extensions and the routes active for this loadout. The nine built-ins leave room for [2,048 optional bindings](samples/routes/README.md). Several recipes can share one motion. In a large catalog, search **招式 → 更多连招** or **缺少技能** by input order or ID. Check **动作 → 全部用途** to see where a shared motion is used.

## Inspect or change one thing

* **招式** lets you swap bindings and adjust timing. Jump or an element takes one slot. In **创造模式**, leave keys empty, set weights and choose recipes. Developer trials start enabled. Switch on other recipes explicitly. A shorter active prefix takes priority.
* **动作** previews the [motion catalog](samples/catalog.js). **全库 24** shows all built-in slots in permanent ID order regardless of tier. **只看动作** hides strike effects and trails. **衔接测试** invokes real movement and keys in an isolated rehearsal, including the openers for a combo and a struck dummy for reaction clips. Watch at 1×, then pause, step, slow down or scrub. The walk loop starts in stride. The turn loop has two reversals. This view leaves unlocks, controls and street recordings intact. Check [BODY-001](INTERFACE.md#body-001-motion-handoff) for travel, contact and return to stance. Procedural previews and mirrors add no hand-drawn cels. Record new turn and transition drawings once. A missing estimate stays unknown.
* **场景** loads a map. Click a target and open **调配标签**. Choose **放置** or **移除** before clicking the street for those operations. **R** and **F8** keep valid temporary placements and tags. **恢复初始** restores the original targets. The desktop checks [Field](../Field/README.md) about every three seconds. **应用新地图** restarts the attempt with the new files. Direct HTML uses the built-in layouts. Define traits in [tags.js](content/tags.js) with `0` or `1` defaults. The archived reader expects shared Field JSON in its original shape.
* **试验** stages speed, hit inspection and progression conditions. **调配 → 吸收试算** previews a [proposed model](../Story/GameSystems/Reference/战斗量化模型.md) for same-element AP. The calculator leaves the playtest untouched.
* **记录** reviews attempts. **F8** restarts from spawn for a new recording and finishes it on the next press. **F9** saves the current attempt and opens a note. Use **导出** to keep a standalone copy before switching builds. Older Arena versions cannot read the compact local history. Import accepts files up to 32 MiB with matching rules and route files. [Kinetics](../Kinetics/index.html) and [Workbench](../Workbench/README.md) are archived. Open their packs, saves and recordings with the corresponding version.

Some v13 and v14 recordings predate the first eight admissions on 28 December. Others predate the later admission of 掠地棘篱 and use 位移 with 落籽生棘 at K3 or above. The next five decisions also affected earlier K3+ recordings containing all three body actions or 位移 with 引潮. The later admission of 双焰凌空 also affects older K3+ combinations of 跳跃, 轰炉掌 and 位移. When **记录** offers **按上一版回放**, choose it only for a take known to predate the relevant admission. This plays a separately validated copy with the earlier catalog and leaves the saved recording or imported file untouched. A newer recording missing a required route can look identical. Keep the original if you are unsure of its date.

## Tier and discipline

Open **招式 → 按阶选招** and choose K0–K5, a discipline and a move. In **规则模式**, use **直接试招** for an eligible move or inspect unmet conditions in **试验 → 调配**. **切到创造模式** opens manual selection.

In **创造模式**, review the proposed keys and **详情**. **返回招式** or **Esc** leaves the loadout intact. **装配并试招** applies the preview and returns input to the street with **按阶选招** still open. Follow the key prompt above the action buttons or click it to dismiss. Choose **撤销** before the next configuration change to restore the prior loadout.

**候选 · 未实装** marks reference-only names. Check **进阶路线** and **本阶还缺什么** for gaps. The [campaign walkthrough checklist](JOURNEY.md) compares physical, single-element and mixed paths.

1. Edit [tiers.js](samples/tiers.js) for design references. `stages` holds tier guidance, `disciplines` groups candidates by story ID and `pairs` lists potential combinations. Keep ice under water (`E-03b` under `E-03`). Unbound candidates carry display text only.
2. For playable content, bind a [catalog](samples/catalog.js) ability to its explicit story ID and register the outcome and motion. Add the recipe with its input order and gates. The [tier browser](ui/tiers.js) reads the resulting skills and growth routes.
3. An upgrade uses the same input with a different authored outcome and a higher eligibility gate. The [archived unguided example](JOURNEY.md#archived-regression-cases) replaces `drive` with `breakthrough`. The guided street keeps its own practice set. Verify the change to movement, contact or follow-through, then check the winner with `game.gate(routeId)`. Stat tuning alone leaves the technique count unchanged.

Add or edit [route JSON](samples/routes/README.md) for recipes using existing outcomes. The desktop checks the approved skills, registered artwork including pending samples, both trial modules, shared runtime scripts and route files alongside Field. Open **招式有更新** to review counts and example files. **暂不载入** keeps playing. Finish recording or replay before choosing **重新载入**. Only the reviewed revision can load. An invalid or superseded edit leaves the attempt intact. A confirmed reload in the same tab carries compatible creative bindings, tier and combination switches into the new attempt. The player reports missing skills. Temporary placements, rule test settings and unsaved previews are cleared. Saved records remain in browser storage, but playback may require the earlier route files.

After a desktop host upgrade, close the earlier training windows and reopen [Skills/Open.cmd](../Skills/Open.cmd) once the host exits. Built-in HTML and offline handouts keep the version they were opened with. Export a new handout after editing the skills.

The desktop can pick up recipe JSON while open. When a confirmed replacement fails to assemble, the previous window stays on the current attempt and reports the failure on its next check. Changes to `content/tags.js`, `samples/catalog.js` or `content/routes.js` require saving the current take and reopening the desktop after all its windows have closed.

## Power and passive previews

Use **战力** or **被动** on the left. In **战力加点**, one choice of 速度, 体质 or 异能 distributes four points across the projected attributes. K0 starts at level 1 with no choices to spend.

* **规则模式** follows the current tier. Tied or unspent allocations favor balanced body skills. A speed lead favors 横冲 and 直拳. A body lead favors 下铲 and 横扫. An energy lead favors acquired elements by mastery when eligible. A compatible pair needs K2 or above and at least two energy choices. These are trial loadout rules. Only current-tier passive examples with confirmed conditions are selected automatically. Expand a status to inspect the evidence.
* In **创造模式**, choose the destination tier under **战力加点**. In **被动样板**, use **样板来源** to mix cards from K0–K5 in the same plan. Use **更换方案** to change the destination. **创造模式 · 免条件** allows pinning an example. Expand it to check the actual conditions. The [projection](samples/builds.js) and [sample cards](ui/builds.js) grant no damage bonuses, passive effects or campaign unlocks.

**记住本阶** stores the current mode and tier's preview in this browser. **重置本阶** clears that preview only. These controls are separate from campaign saves.

## Checks

For engine changes see [the interface](INTERFACE.md), [input and gates](core/logic.js), [movement and contacts](core/world.js), [simulation and replay](core/game.js), [rendering](core/view.js) and [desktop assembly](runtime.cjs). Run `node tools/check-project.cjs engine` from the project root with Node 24. This loads local maps and recipes, then checks the core, tier browser, previews, [route capacity](capacity-test.cjs), [recordings](recording-test.cjs) and desktop without opening a browser. Use [profile checks](../CONTRIBUTING.md#workspaces) for archived regressions and the [current dispatch](../Coordination/Dispatch.md) for production estimates.

For local timings, run `node Arena/capacity-test.cjs --bench`. It measures generated catalogs in memory. The separate 500-action check varies timing and contacts while reusing visuals. Neither test adds content to the project.
