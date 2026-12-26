# 智能体实验样板 · Agent experiments

Open **样板** in [Arena](../README.md). Filter by category or search a name, ID or source filename. **详情** shows the defining file, upstream references and direct dependencies. Follow a dependency to inspect it, then use **返回上项**. A preview, a passed test or selection in **规则模式** confers no approval.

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

Follow [combat design §§1.2 and 6.2](../../Story/GameSystems/战斗与成长体系.md). In this trial K1 has one fixed two-body chain after awakening, with a brief pause and light push. K2 allows short branches and a small handoff between compatible elements. K3 introduces order-sensitive three-step chains including aerial branches in the campaign design. True F2 combinations start at K4. Arena's creative trials grant no campaign unlocks. The [fire examples in §§3.3–3.4](../../Story/Sandbox/技能元素与制作提案.md), including a fan wave versus a piercing shot, are proposals.

* Play each element alone. Its silhouette, delivery and target reaction should identify it without the label. Show how the opening movement or contact physically sets up the finish. A new color or a higher stat alone keeps the same move.
* State the intended range, area and target count. Keep them modest for the tier. Compare the visible footprint with actual hits at the center, just inside and just outside the edge. Test a miss, a direction reversal and an input just past the window. A contact-dependent follow-up needs a valid preceding hit within its window.
* Replay the same setup and compare input orders where applicable. The creator's model is **位移 → 跳跃 → 攻击** (rise and lift) versus **跳跃 → 位移 → 攻击** (descend and strike the ground). Keep the same keys, start, target layout and seed. Record the observed path, contacts, recovery and mismatches for review.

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
