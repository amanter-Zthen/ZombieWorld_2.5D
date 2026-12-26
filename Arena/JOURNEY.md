# K0–K5 walkthrough checklist

Run four fresh paths through the [Book 1 layers](../Story/GameSystems/Campaign/layers.json) in order. Keep separate histories for pure body, fire, wind + thunder, and the metal + thunder comparison. Follow the [campaign contract](../Story/Contracts/README.md) and [combat rules](../Story/GameSystems/战斗与成长体系.md) §§1.2, 3, 5 and 6.2.

**First blocker.** Arena opens a training field. It has no playable `INST-B1-E01`, campaign rewards, persistent absorption ledger or earned mastery. Record the stop there. Use **规则模式** to stage each example with **试验 → 调配** and **战力加点**. Use **创造模式** for independent manual comparisons. Neither mode records campaign clears.

## Trace each path

Use the `B1-` prefix for beats and slots below. In a full checkout, consult the [story anchors](../Story/StorySkeleton/01A_第1部核心骨架.md) and [proposed sources and move names](../Story/Sandbox/技能元素与制作提案.md) §§1, 3 and 5. The last column tracks gaps in the built-in [catalog](samples/catalog.js).

| Tier and story anchor | Pure body | Single element | Mixed path | Missing in Arena |
| --- | --- | --- | --- | --- |
| K0 · E01 → E02 | After the crash, learn 位移 / 攻击 / 跳跃 as singles. | Start without an element. | Same start. | Escape, crash and first 空间隐匿 trigger. |
| K1 · SLOT-1A → E03 boss | Filter clean energy and keep `M_elem = 0`. After awakening try 位移 → 攻击 for 滑步突刺. | The first committed elemental choice locks the primary. Preview 喷焰, 裂隙回风 or 惊电点刺 one at a time. | Equip at most one element alongside two body skills. | Material acquisition, irreversible choice and the K2 boss fought while K1. |
| K2 · E03 after broadcast and core break → early E04 | Same input can replace 滑步突刺 with 腾跃震击. | 火焰 → 攻击 can add 焰弧横扫. | Keep one body skill. Preview 风系 → 雷系 for 风雷折击. | Earned proficiency, separate mastery gains and passive attachment effects. |
| K3 · mid E04 → E05 → SLOT-2B | Check advanced pools and three-step chains. | Check eligible single-element traits. | Check complementary traits, including the metal + thunder case below. | Built-in K3 growth chains and trait resolution. 上勾气冲 remains a 创造模式 trial. |
| K4 · E06 → E07 → E08 / SLOT-3A → E09 | Clear without an elemental requirement. Fight the deacon at K4. | Selected short moves may evolve in place into long-cooldown forms. | Eligible pairs can gain true F2. | Higher-tier forms, fusion and a distinct pure-body progression path. |
| K5 · E10 → E11 → SLOT-4A → E12, then E13 | With all three pillars equipped and zero historical elemental absorption, apply 极意体魄 once. | Check sustained armament and the personal field. | Check eligible F2 upgrades. | Apex bonus, sustained forms, fields and final 空间隐匿 survival check. |

## Repeat after a catalog or gate change

- [ ] Start from the same map, seed and bindings. Record the first unavailable beat or material. Map 1 offers a path choice. Its 焦热尸 fire drop is a proposal. Stable wind and thunder sources are proposed from Map 2. Neither is guaranteed at K1. Optional SLOT-2A after E05 allows sealing or trading its fire resource.
- [ ] Stage each condition independently. Check tier, awakening, story, acquisition, allocation, occupied slots, enabled recipe, 熟练度 and each element’s 精通度. Raising tier alone grants no element. In 创造模式 swap 火焰 for 跳跃 and verify that fire routes disappear while the rule profile stays intact. A loadout cannot prove purity.
- [ ] Test both sides of each trial threshold. At K2 compare 熟练度 39 and 40 for the body chain, then drop to 39 to recover 滑步突刺. For a fresh elemental build give 异能 one choice for fire or two for wind + thunder. Compare 精通度 29 and 30 for fire and each member of the pair separately.
- [ ] Check ★ 风 + 雷 as a K2 bridge. Its proposed F2 names are 疾雷穿空 at K4 and 磁岚绝影 at K5. Check ○ 金 + 雷 as a neutral pairing with a possible K3+ 周身电磁场 passive. Metal remains unbound. Neither pairing awards a fusion by itself.
- [ ] Compare [gate reasons](core/logic.js), actual casts and contacts with the [tier references](samples/tiers.js). Record retained, replaced, blocked, trial-only and unauthored outcomes separately. K3–K5 currently keep eligible earlier outcomes. Count an upgrade only when movement, sequence, contact or recovery changes. Replay with the same [rules](INTERFACE.md) and [route files](samples/routes/README.md).
