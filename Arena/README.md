# Arena · 临江街区 · 素体试炼

Open [Skills/Open.cmd](../Skills/Open.cmd) on Windows with Node 24, or run `node Arena/desktop.cjs` from the project root. The read-only host uses `127.0.0.1:47632`. If no window opens, use the address it prints. For built-in play without Node, open [index.html](index.html) in a browser. Keep the adjacent project folders in place.

## First comparison

Move with **WASD** or drag the street. Use **1 / 2 / 3** or **← / ↓ / →** for 位移 / 攻击 / 跳跃. **Space** pauses, **R** retries, **Q / E** switch panels and **Esc** dismisses the current dialog or panel. Detailed settings open on demand.

Arena opens in **创造模式**. Switch at the top left or in **试验**. **规则模式** uses the trial's numerical conditions to assign skills, weights and recipes. Eligible keys can be reordered. **试验 → 调配** edits the rule profile in either mode. It preserves creative bindings and the current mode.

| Setup | Keys | Observe |
| --- | --- | --- |
| 创造模式 · 基础体术 | 1 → 3 → 2 | 上勾气冲 lifts a nearby target. |
| Same setup, reversed opening | 3 → 1 → 2 | 坠地震击 lands and strikes the ground. Compare where the impact begins. |
| 基础体术 · 试验 → 调配 → 一阶觉醒 | 1 → 2 | Check the brief contact pause and light push of 滑步突刺. |
| Same bindings · 试验 → 调配 → 二阶突破 | 1 → 2 | 腾跃震击 vaults and lands with a radial impact. |
| 试验 → 调配 → 二阶控火 · choose 异能 once from a fresh allocation | 火焰 → 攻击 | 焰弧横扫 sweeps a fire arc. Lower 火系精通度 below 30 and check the gate reason. |
| 二阶突破 · acquire only 风系 and 雷系 · set both masteries to 30 or above · choose 异能 twice from a fresh allocation | 风系 → 雷系 | Check how wind sets up a small lightning follow-through in 风雷折击. This trial grants no campaign F2 unlock. |

Use **规则模式** for the four progression examples. Press **Esc** after selecting a preset and check the displayed keys before trying a move. **试验 → 调配** separates tier, awakening, story, acquisition, proficiency and individual mastery. Changing tier alone grants no element. K3–K5 currently retain qualified lower-tier moves. [Story v4.1.1](../Story/Contracts/README.md) owns campaign progression, saves and unlocks.

For [move acceptance](samples/README.md#move-acceptance), compare the three elemental singles on one target. Look for a short wind crescent, a sustained close fire jet and a pointed lightning discharge. In the K2 sequence, aim the follow-through at a target actually hit by wind. Compare a whiff, immunity, turning away and a late press. The sequence should add at most one linked lightning hit.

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
3. An upgrade uses the same input with a different authored outcome and a higher eligibility gate. For example, `drive` becomes `breakthrough` when qualified. Verify the change to movement, contact or follow-through, then check the winner with `game.gate(routeId)`. Stat tuning alone leaves the technique count unchanged.

Add or edit [route JSON](samples/routes/README.md) for recipes using existing outcomes. The desktop checks for changes alongside Field. Open **招式有更新** to review counts and example files. **暂不载入** keeps playing. Finish recording or replay before choosing **重新载入**. Only the reviewed revision can load. An invalid or superseded edit leaves the attempt intact. Reloading starts a new attempt and clears temporary placements, rule settings and unsaved previews. Saved records remain in browser storage, but playback may require the earlier route files.

## Power and passive previews

Use **战力** or **被动** on the left. In **战力加点**, one choice of 速度, 体质 or 异能 distributes four points across the projected attributes. K0 starts at level 1 with no choices to spend.

* **规则模式** follows the current tier. Tied or unspent allocations favor balanced body skills. A speed lead favors 横冲 and 直拳. A body lead favors 下铲 and 横扫. An energy lead favors acquired elements by mastery when eligible. A compatible pair needs K2 or above and at least two energy choices. These are trial loadout rules. Only current-tier passive examples with confirmed conditions are selected automatically. Expand a status to inspect the evidence.
* In **创造模式**, choose the destination tier under **战力加点**. In **被动样板**, use **样板来源** to mix cards from K0–K5 in the same plan. Use **更换方案** to change the destination. **创造模式 · 免条件** allows pinning an example. Expand it to check the actual conditions. The [projection](samples/builds.js) and [sample cards](ui/builds.js) grant no damage bonuses, passive effects or campaign unlocks.

**记住本阶** stores the current mode and tier's preview in this browser. **重置本阶** clears that preview only. These controls are separate from campaign saves.

## Checks

For engine changes see [the interface](INTERFACE.md), [input and gates](core/logic.js), [movement and contacts](core/world.js), [simulation and replay](core/game.js), [rendering](core/view.js) and [desktop assembly](runtime.cjs). Run `node tools/check-project.cjs engine` from the project root with Node 24. This loads local maps and recipes, then checks the core, tier browser, previews, [route capacity](capacity-test.cjs), [recordings](recording-test.cjs) and desktop without opening a browser. Use [profile checks](../CONTRIBUTING.md#workspaces) for archived regressions and the [current dispatch](../Coordination/Dispatch.md) for production estimates.

For local timings, run `node Arena/capacity-test.cjs --bench`. It measures generated catalogs in memory. The separate 500-action check varies timing and contacts while reusing visuals. Neither test adds content to the project.
