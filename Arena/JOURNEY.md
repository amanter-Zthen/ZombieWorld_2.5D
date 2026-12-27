# K0–K5 walkthrough checklist

Use this checklist to compare the **current player**, the **campaign design** and **archived regressions**. Track separate histories for pure body, fire, wind + thunder and metal + thunder. See the [Book 1 layers](../Story/GameSystems/Campaign/layers.json), [campaign contract](../Story/Contracts/README.md) and [combat rules](../Story/GameSystems/战斗与成长体系.md) §§1.2, 3, 5 and 6.2.

## Current guided player

For a live draft use [**招式 → 待审核**](README.md#pending-review). Pick a complete move, play it once, then move or try another action before the effect vanishes. Compare a missed cue and a deliberate miss. Use **退出试招** before the progression walkthrough. Draft rank, equipment and targets remain local to the trial.

Arena is a training field. Campaign instances starting at `INST-B1-E01`, earned rewards, the persistent absorption ledger and earned mastery remain unimplemented. Keep street tests separate from campaign clears.

1. In **规则模式 → 试验 → 调配**, retain the three physical bindings and select K0. Try each single. Switch to K1 and press **1 → 2** at the hint for 位移接直拳. This practice shortcut works even without awakening and story progress. It cannot verify those campaign gates.
2. In **创造模式** with the same bindings at K1 or above, compare **1 → 3 → 2** and **3 → 1 → 2**. Return to **规则模式** and confirm the built-in three-key trials are unavailable. An installed K3+ growth extension can have its own three-key requirements.
3. Use **战力加点** to change the leading attribute. Stage acquisition, awakening and story separately, then compare the selected element and missing conditions. In **招式 → 招式监制**, compare the visual library and pending cuts without changing street bindings.
4. In **创造模式**, equip **引潮** at K2. Add **位移** and **跳跃** and raise the tier to K3 for **踏浪翻踢**. Swap the first and last bindings and follow the updated prompt. Let the second input expire once to compare the normal finish.
5. Try **贯星雷梭** at K3, **凌霄引雷** at K4 and the complete **紫霄雷庭** at K5 with **位移** between them. Disable the combination and verify the singles still work. Re-enable it and compare focus on and off. Verify the first skill runs at 1×. Only after the second input should focus slow the world and pull in the camera. Check release after the last input and after a missed window. Repeat with reversed slots and check that **游藤绞缚** and **位移接直拳** stay at 1× throughout.

## Campaign design and gaps

Use the `B1-` prefix for beats and slots below. In a full checkout, consult the [story anchors](../Story/StorySkeleton/01A_第1部核心骨架.md) and [proposed sources and move names](../Story/Sandbox/技能元素与制作提案.md) §§1, 3 and 5. The last column tracks gaps in the built-in [catalog](samples/catalog.js).

| Tier and story anchor | Pure body | Single element | Mixed path | Missing in Arena |
| --- | --- | --- | --- | --- |
| K0 · E01 → E02 | After the crash, learn 位移 / 攻击 / 跳跃 as singles. | Start without an element. | Same start. | Escape, crash and first 空间隐匿 trigger. |
| K1 · SLOT-1A → E03 boss | Filter clean energy and keep `M_elem = 0`. One two-pillar chain after awakening and story progress. | The first committed elemental choice locks the primary. Preview 喷焰, 裂隙回风 or 惊电点刺 one at a time. | Equip at most one element alongside two body skills. | Material acquisition, irreversible choice and the K2 boss fought while K1. |
| K2 · E03 after broadcast and core break → early E04 | Short chains can branch as proficiency rises. | Growth can introduce an elemental follow-up. | Keep one body skill. Explore a compatible short pair. | Guided K2 upgrades, earned proficiency, separate mastery gains and passive attachment effects. |
| K3 · mid E04 → E05 → SLOT-2B | Check advanced pools and three-step chains. | Check eligible single-element traits. | Check complementary traits, including the metal + thunder case below. | Built-in K3 growth chains and trait resolution. 上勾气冲 remains a 创造模式 trial. |
| K4 · E06 → E07 → E08 / SLOT-3A → E09 | Clear without an elemental requirement. Fight the deacon at K4. | Selected short moves may evolve in place into long-cooldown forms. | Eligible pairs can gain true F2. | Higher-tier forms, fusion and a distinct pure-body progression path. |
| K5 · E10 → E11 → SLOT-4A → E12, then E13 | With all three pillars equipped and zero historical elemental absorption, apply 极意体魄 once. | Check sustained armament and the personal field. | Check eligible F2 upgrades. | Apex bonus, sustained forms, fields and final 空间隐匿 survival check. |

## Repeat after a catalog or gate change

- [ ] Start from the same map, seed and bindings. Record the first unavailable beat or material. Map 1 offers a path choice. Its 焦热尸 fire drop is a proposal. Stable wind and thunder sources are proposed from Map 2. Neither is guaranteed at K1. Optional SLOT-2A after E05 allows sealing or trading its fire resource.
- [ ] Stage each condition independently. Check tier, awakening, story, acquisition, allocation, occupied slots, enabled recipe, 熟练度 and each element’s 精通度. Raising tier alone grants no element. In 创造模式 replace 火焰 with 跳跃 and verify that the binding changes while the rule profile stays intact. A loadout cannot prove purity.
- [ ] Treat ★ 风 + 雷 as a proposed K2 bridge. Its proposed F2 names are 疾雷穿空 at K4 and 磁岚绝影 at K5. Check ○ 金 + 雷 as a neutral pairing with a possible K3+ 周身电磁场 passive. Metal remains unbound. Neither pairing awards a fusion by itself.
- [ ] Compare [gate reasons](core/logic.js), actual casts and contacts with the [tier references](samples/tiers.js). Record retained, replaced, blocked, trial-only and unauthored outcomes separately. K3–K5 currently keep eligible earlier outcomes. Count an upgrade only when movement, sequence, contact or recovery changes. Replay with the same [rules](INTERFACE.md) and [route files](samples/routes/README.md).

## Archived regression cases

Use the unguided Arena tests (`node Arena/core-test.cjs` and `node Arena/tiers-test.cjs`) for the earlier experiments. These thresholds and techniques are absent from current guided street play.

- K2 body proficiency 39 → 40 → 39 compares 滑步突刺 and 腾跃震击 (`drive` and `breakthrough`).
- K2 mastery 29 → 30 compares 焰弧横扫 (`ember`) and 风雷折击 (`storm`) under their respective acquisition and loadout conditions. Test each member of the pair separately.
