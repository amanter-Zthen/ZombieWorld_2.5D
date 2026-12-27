# Arena · 临江街区 · 素体试炼

Open [Skills/Open.cmd](../Skills/Open.cmd) on Windows with Node 24, or run `node Arena/desktop.cjs` from the project root. The read-only host uses `127.0.0.1:47632`. If no window opens, use the address it prints. For built-in play without Node, open [index.html](index.html) in a browser. Keep the adjacent project folders in place.

Choosing a skill to develop? Start with the [creator skill candidates](samples/README.md#creator-skill-candidates) and [current assignments](../Coordination/Dispatch.md). Reserved concepts stay outside the playable list.

## Play an approved move on the street

Use **创造模式 → 招式 → 按阶选招**. Set the character tier, choose an element and select a single technique or a combination. Use **装配并试招** for the suggested bindings or change the three buttons yourself. Walk with **WASD**, face a target and use **1 / 2 / 3**, **← / ↓ / →** or the on-screen buttons. Read the hints for your current bindings. The sequence follows the techniques even when you move them to other keys.

Try **踏浪翻踢** at K3 with **引潮 → 位移 → 跳跃**. Use **引潮** alone to send a wave. At K5, try **紫霄雷庭** with **贯星雷梭 → 位移 → 凌霄引雷**. Its first and last techniques also work individually at K3 and K4 respectively. The lightning effect includes bright flashes.

Follow the highlighted input in time to continue. Let the window expire to see how the opening finishes alone. **R** restarts the attempt. **子弹时间** controls the slowdown and camera emphasis. Use the standard physical bindings for the earlier physical drills. The developer loadout and campaign unlocks have separate rules.

## 火系三重 · 引燃与炎涡（本地试作）

打开[火系对照试玩](index.html#skill=fire)，默认选中 **C 灼炎斩**。在临江 07，正前方有人偶，**1** 位移、**2** 直拳、**3** 火焰。按下列字母或点画面上方的招式即可切换，再用原来的数字键出招。快捷切换保留自定义键位、体术概率、本轮位置和累计伤害，换出灼炎斩会清除护剑与灼烧。缺少火键时可点上方提示重新装配，焰弧横扫还需启用攻击键。**R** 重试可从相同位置比较四招。

| 选择 | 首次出现 | 招式 | 类型 | 专用试玩按键 |
| --- | --- | --- | --- | --- |
| Z | K1 | 喷焰 | 单招 | **3** 朝前喷火 |
| X | K2 | 焰弧横扫 | 连招 | **3 → 2**，默认间隔不超过 0.6 秒 |
| C | K2 | 灼炎斩 | 同键二段 | **3 → 3** 直接齐射，或 **3 → 2 → 2 → 3** 先叠两层灼烧再引燃 |
| V | K3 | 赤焰坠轮 | 范围单招 | **3** 持续吸附，举轮下砸，冲击波震退目标，留下三秒火场 |

**灼炎斩** 首按横斩，命中计 **18**。等三柄小剑在背后列阵，「再斩」亮起，五秒倒计时开始。直接再按 **3**，角色沿这次输入的方向举剑斜劈，落地留痕。二段命中计 **24**，余剑同时飞向首个有效目标，每剑直接命中再计 **12**。三剑全中时二段计 **60**，连首斩共 **78**。齐射只造成直接伤害。

**先叠灼烧** 可在成阵后靠近人偶按 **2**。每次普通攻击首次有效命中引出一剑，直拳、正踢和横扫均可触发，位移时小剑留在背后。追剑命中附加六秒灼烧，每层每秒 **5**，最多两层。等追剑击中、目标头顶出现层数后再斜劈。时间到，余剑消散，下次按 **3** 重新起手。

**引燃** 只对二段分配余剑齐射的那一个目标生效。若该目标已有追剑灼烧，在斜劈命中时按剩余秒数 × 层数 × 5 × 倍率额外结算一次，随后灼烧余时减半。下表用两层灼烧还剩四秒举例。齐射的直接剑伤单独计算。

| 齐射剑数 | 引燃倍率 | 示例额外伤害 | 该目标灼烧余时 |
| --- | --- | --- | --- |
| 0 | 仅下劈 | 0 | 4 秒 |
| 1 | 100% | 40 | 2 秒 |
| 2 | 125% | 50 | 2 秒 |
| 3 | 150% | 60 | 2 秒 |

**赤焰坠轮** 从默认站位面朝右方按 **V → 3**。火轮高速旋转，随上举逐渐扩大，到头顶时最大。上举和下砸期间持续吸附落点附近的目标。落地冲击波对每个命中目标造成 **50** 点伤害并将其震退，原地留下 **3 秒** 火场。圈内每 **0.5 秒** 计 **5** 点，离圈时按实际停留时间补计尾数，重叠火场只计一份。火场独立计伤，灼炎斩只结算追剑附加的灼烧。初始场地正前方可练单靶横斩，坠轮可同时吸附附近四靶，切换时无需重置。

人偶的 **1,000** 点试炼耐久和「累计伤害」统计灼炎斩、飞剑、灼烧、引燃、坠轮冲击和火场。耐久归零后，下次计伤从满额重新计算。专用页可点 **完整特效 / 精简特效** 对照动作和刀轨，宽屏可切换近景与全景。打开 **动作**，可分段预览横斩和斜劈。选择赤焰坠轮时，点 **凝轮与下砸** 查看动作，点 **落地火场** 可拖动进度条，从冲击的瞬间查看到火场熄灭。**空格** 暂停，**R** 重试，**F9** 保存回放。专用试配、试算和回放与普通入口分开保存，旧回放可导出后用原版本查看。时序与结算见[接口说明](INTERFACE.md#blaze)。

[普通入口](index.html) 初始为基础体术。打开 **招式 → 按阶选招**，选 K0 到 K5 中的任一阶与流派，即可查看从 K0 到本阶的已实装招式。K2 火系有前三项，K3 至 K5 可切换全部四项。纯体术、风、雷等沿用同一筛选方式。**创造模式** 可直接试配。**规则模式** 可在 **试验 → 调配** 设置阶位、觉醒、剧情、已获得火系和火精通度，让异能投入高于速度与体质，确认火焰已装配。K2 两招需火精通度 30，K3 赤焰坠轮需 60。可在当前火键上改选达标的低阶招式，具体按键以画面为准。

Baseline [1b230dd](https://github.com/amanter-Zthen/ZombieWorld_2.5D/commit/1b230ddcc0ba73c5e203bb075621b8e2bfe1922a) supplies the regular body and fire presets. Both cuts share `motion.blaze` / `M-0025`. The wheel uses `motion.wheel` / `M-0026`. The trial timings, damage and unlock conditions await creator review.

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

**掌中孕风** is both a standalone throw and the second action in **上勾气冲**. Use **缠藤** near a target or add **位移** first for **游藤绞缚**. The close bind and the ranged bind share one approval. While reviewing, select a linked single under its parent and choose **整招** to return.

All entries share [sequence](core/sequence.js), [performance](samples/performance.js), [direction](core/direction.js) and [view](core/view.js). Run `node Arena/slot-test.cjs` for normal bindings and `node Arena/practice-test.cjs` from the project root to check live movement, input, effects, targets, misses and replay. Run `node Arena/review-test.cjs` for isolated playback, linked moves and layer controls. Run `node tools/check-project.cjs studio` for the wider project including drafts.

## Pending review

These main studies remain in **待监制**. The numbered buttons below are the active slots. Each linked move plays in the same viewer with its own layers, seek points and feedback.

| Main study | 1 | 2 | 3 | Linked performances |
| --- | --- | --- | --- | --- |
| 崩岳裂地 · K4 | 浮岩 | 跳跃 | 撼地 | 1 浮岩 (K3), 3 撼地 (K3) |
| 踏风折返 · K3 | 跳跃 | 踏风 | 攻击 | 2 踏风 (K3) |
| 孤锋凝刃 · K4 | 凝刃 | 跳跃 | 攻击 | 1 凝刃, 1 → 3 持刀斜劈, 1 → 2 位移 → 3 横冲长斩 |
| 焰凰掠地 · K4 | 火焰附身 | 跳跃 | 攻击 | 1 火焰附身, 1 → 2 附焰跳跃, 1 → 3 附焰横扫, 1 → 2 附焰冲刺 (2 位移) |

Under **焰凰掠地**, let **附焰跳跃** land on its own or press **3** to branch into the airborne release. Watch the caster recoil as the phoenix dives and skims through the dummy. **附焰冲刺** uses the alternate slot 2 loadout **位移**. Each preview keeps its own layer selection. The street's **喷焰** remains unchanged.

Under **崩岳裂地**, press **1** in **浮岩** to send the gathered stones forward. The first hit drives the upright dummy halfway into the street. The stones pile into a compact mound with its tilted head peeking out of the upper slope. The mound fractures and the dummy rises back to street level. Press **3** in **撼地** to break the ground around the caster. The full move carries those stones into the jump and drives them down with the palm strike to split the street.

Under **孤锋凝刃**, select **凝刃** and press **1**. The saber forms and remains in the hand without hitting the dummy. While armed, press **3** or choose **接持刀斜劈** to use a diagonal saber cut in place of the unarmed sweep. **持刀斜劈** also plays the short sequence **1 → 3** from the beginning.

Choose **横冲长斩** for the grounded **1 凝刃 → 2 位移 → 3 攻击** combo. The shoulder-led rush carries a low, level sweep into a forward gathering step. Choose **整招** for the airborne **1 凝刃 → 2 跳跃 → 3 攻击** combo. These choices apply only in rehearsal.

## Playback controls

Choose **播放整招** or enter the numbered cues at your own pace. Each performance starts at its first pose after the final input. The **子弹时间** switch shares the street setting and lets you compare the surrounding motion at the same frame. The **1×** button changes playback speed independently. Use **只看素体** to inspect movement, **独看** to jump to an effect’s representative frame or **设计档案** for intent, tier and pose notes. Each study keeps one optional local draft of its layers and feedback. Only the creator decides which studies enter the library.

## Street controls and earlier physical trials

The isolated performance uses a staged dummy and authored reactions. **街区试旧版体术** returns to the physical street test with a reversible kit. The street still uses the following keys and timing.

Move with **WASD** or drag the street. Use **1 / 2 / 3** or **← / ↓ / →** for 位移 / 攻击 / 跳跃. **Space** pauses, **R** retries, **Q / E** switch panels and **Esc** dismisses the current dialog or panel. Detailed settings open on demand.

Arena opens in **创造模式**. Switch at the top left or in **试验**. **规则模式** uses the trial's numerical conditions to assign skills, weights and recipes. Eligible keys can be reordered. **试验 → 调配** edits the rule profile in either mode. It preserves creative bindings and the current mode.

| Setup | Keys | Observe |
| --- | --- | --- |
| 创造模式 · 基础体术 | 1 → 3 → 2 | 上勾气冲 lifts a nearby target. |
| Same setup, reversed opening | 3 → 1 → 2 | 坠地震击 lands and strikes the ground. Compare where the impact begins. |
| Both modes · K1 and higher | 1 → 2 | Practice 位移接直拳 with the existing straight punch. The guided street allows this drill before awakening. The campaign still requires awakening and story progress. |

K0 has basic singles. The left tier and **招式 → 按阶选招** share the current player's selection. **子弹时间** slows eligible windows. Press the highlighted final key during the gauge. Turning it off leaves the physical opening intact. The guided player keeps older recipe experiments under **样板 → 旧版归档** for reference. [Story v4.1.1](../Story/Contracts/README.md) owns campaign progression, saves and unlocks.

Use [move acceptance](samples/README.md#move-acceptance) for a later implementation pass. The legacy K2 wind and lightning sequence remains available to historical tests and recordings.

The built-in catalog covers the three physical pillars, fire, wind and thunder. The project check prints current totals for moves, recipes and motion slots. Those slots include locomotion and target reactions. The [long-term production estimate](../Coordination/Dispatch.md) counts active techniques separately from motion slots and drawings.

Open **样板** for [智能体实验样板](samples/README.md). Search by name, ID or filename and follow **详情 → 依赖样板** to inspect related items. **定义文件** identifies the implementation. **上游参考** identifies the source material. All unconfirmed implementations, including the numerical rules used in **规则模式**, remain experimental until reviewed by the creator.

**样板 → 容量与复用** separates built-in recipes, loaded extensions and the routes active for this loadout. The nine built-ins leave room for [2,048 optional bindings](samples/routes/README.md). Several recipes can share one motion. In a large catalog, search **招式 → 更多连招** or **缺少技能** by input order or ID. Check **动作 → 全部用途** to see where a shared motion is used.

## Inspect or change one thing

* **招式** lets you swap bindings and adjust timing. Jump or an element takes one slot. In **创造模式**, leave keys empty, set weights and choose recipes. Developer trials start enabled. Switch on other recipes explicitly. A shorter active prefix takes priority.
* **动作** previews the [motion catalog](samples/catalog.js). Each stable motion ID has a permanent number, for example `motion.idle` is `M-0001`. Check its visual binding, source pose and joins. Use `BODY-001` to test travel, contact and return to stance. Procedural previews and mirrors add no hand-drawn cels. Record new turn and transition drawings once. A missing estimate stays unknown.
* **场景** loads a map. Click a target and open **调配标签**. Choose **放置** or **移除** before clicking the street for those operations. **R** and **F8** keep valid temporary placements and tags. **恢复初始** restores the original targets. The desktop checks [Field](../Field/README.md) about every three seconds. **应用新地图** restarts the attempt with the new files. Direct HTML uses the built-in layouts. Define traits in [tags.js](content/tags.js) with `0` or `1` defaults. The archived reader expects shared Field JSON in its original shape.
* **试验** stages speed, hit inspection and progression conditions. **调配 → 吸收试算** previews a [proposed model](../Story/GameSystems/Reference/战斗量化模型.md) for same-element AP. The calculator leaves the playtest untouched.
* **记录** reviews attempts. **F8** restarts from spawn for a new recording and finishes it on the next press. **F9** saves the current attempt and opens a note. Use **导出** to keep a standalone copy before switching builds. Older Arena versions cannot read the compact local history. Import accepts files up to 32 MiB with matching rules and route files. [Kinetics](../Kinetics/index.html) and [Workbench](../Workbench/README.md) are archived. Open their packs, saves and recordings with the corresponding version.

## Tier and discipline

Open **招式 → 按阶选招** and choose K0–K5, a discipline and a move. In **规则模式**, use **直接试招** for an eligible move or inspect unmet conditions in **试验 → 调配**. **切到创造模式** opens manual selection.

In **创造模式**, review the proposed keys and **详情**. **返回招式** or **Esc** leaves the loadout intact. **装配并试招** applies the preview and returns to the street. Follow the key prompt above the action buttons or click it to dismiss. Choose **撤销** before the next configuration change to restore the prior loadout.

**候选 · 未实装** marks reference-only names. Check **进阶路线** and **本阶还缺什么** for gaps. The [campaign walkthrough checklist](JOURNEY.md) compares physical, single-element and mixed paths.

1. Edit [tiers.js](samples/tiers.js) for design references. `stages` holds tier guidance, `disciplines` groups candidates by story ID and `pairs` lists potential combinations. Keep ice under water (`E-03b` under `E-03`). Unbound candidates carry display text only.
2. For playable content, bind a [catalog](samples/catalog.js) ability to its explicit story ID and register the outcome and motion. Add the recipe with its input order and gates. The [tier browser](ui/tiers.js) reads the resulting skills and growth routes.
3. An upgrade uses the same input with a different authored outcome and a higher eligibility gate. The [archived unguided example](JOURNEY.md#archived-regression-cases) replaces `drive` with `breakthrough`. The guided street keeps its own practice set. Verify the change to movement, contact or follow-through, then check the winner with `game.gate(routeId)`. Stat tuning alone leaves the technique count unchanged.

Add or edit [route JSON](samples/routes/README.md) for recipes using existing outcomes. The desktop checks the approved skill definitions, linked artwork, shared runtime scripts and route files alongside Field. Open **招式有更新** to review counts and example files. **暂不载入** keeps playing. Finish recording or replay before choosing **重新载入**. Only the reviewed revision can load. An invalid or superseded edit leaves the attempt intact. A confirmed reload in the same tab carries compatible creative bindings, tier and combination switches into the new attempt. The player reports missing skills. Temporary placements, rule test settings and unsaved previews are cleared. Saved records remain in browser storage, but playback may require the earlier route files.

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
