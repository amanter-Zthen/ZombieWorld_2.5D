# Reference archive and redraw workflow

Follow the [current project workflow](../../../Coordination/References/README.md) for every discipline. The source index holds research at different evidence levels. The drawer separates current applications from items to revisit. For a later defect use `node tools/reference-review.cjs trace <move, take, file or URL>` to find the affected implementation, the exact lesson, the source and its dependents.

Use **招式 → 制作资料** in [Arena](../../README.md) or run `node tools/guide.cjs refs water` from the project root. Read the [complete candidate](../../../Coordination/References/README.md#choose-from-complete-approaches) before selecting a technique. Look up a specific result with `node tools/guide.cjs refs tidecall`, `node tools/guide.cjs refs vault` or `node tools/guide.cjs refs M-0006`. Add `--all` for details, `--json` for a worker handoff or `--since <stamp>` to compare with the starting reference. Query the [creator's intent](../intent.js) and the [live catalog](../library/README.md) before adopting a reference.

## Sections and ownership

| Section | Start here | Transfer to evaluate |
| --- | --- | --- |
| [Motion](motion.json) | [Per-slot redraw briefs](redraw.json) | Original take and clock, contact mechanics and adjustments made for this rig |
| [Physical attacks](melee.json) | [Seven impacts](vault-motion.md) | Support, weight transfer, follow-through and the next input |
| [Water](water.json) | 引潮 → 踏浪翻踢 | Water source, travelling crest, wet trail, carry and release |
| [Fire](fire.json) | 火焰附身 → 焰凰掠地 | Ignition at the body, directional jet, torn edges and ground spread |
| [Metal](metal.json) | 凝刃 and 错金穿阵锥 | Grip and blade aim for a weapon, release and flight for a projectile |
| [Wood](wood.json) | 缠藤 and 落籽生棘 | Living growth, anchored roots, staggered shoots |
| [Earth](earth.json) | 撼地 and 崩岳裂地 | Contact with ground, displacement and obstruction |
| [Thunder](thunder.json) | 贯星雷梭 and 紫霄雷庭 | Charge, advancing strikes and lingering terrain |
| [Wind](wind.json) | Air mass and fibre studies | Research only while paused. Preserve unsuccessful tests and their limits |
| [Engine](engine.json) | Runtime, targeting, contact and motion research | Evidence, costs, adoption boundaries and technique comparisons |

Use the current board order in the drawer or CLI for priority. The table above identifies study topics. A preferred aspect can come from a single move or one branch. The same move can still have defects elsewhere.

## Following a move

1. Read the preferred examples first. Inspect a skill by stable ID and follow both its inputs and its users. Open the actual branch for a held state. A link to a trial or a comparison leaves admission, tier, timing, replay, pause and reservations unchanged.
2. Open [the embedded-motion inventory](EmbeddedMotion.md). Direct pose samples, imported builders and independently keyed gestures have different owners. Check `node tools/motion-use.cjs M-0006 --json` for exact evidence. A clock, a matching name or an attack button cannot prove pose reuse. [Vault](vault-motion.md) shows why one gesture label can describe different striking limbs.
3. For a redraw, start at the credited original. Watch the entire capture and check the cited zero-based range at its source frequency. Record the support side, shift through the hip and shoulder, contact, inhibition during a miss, recovery and next entry. Use the per-slot mechanism and original to draw the new body. Use the current mannequin for scale and gameplay contact only. Decide anew which compression, mirroring or exaggeration the new anatomy needs. Check both facings and the unclipped real street. A 120 Hz game step and a 30 Hz source frame are different units.
4. For VFX, inspect the original, a strong single, the layered skill and the street without the effect. Preserve the visual cause, actual area of influence and cleanup. The [production guide](../../samples/README.md#effect-production-order) covers selection and comparison. Follow [component notices](../../../THIRD_PARTY.md) before using any asset.

## Review and maintenance

The creator's feedback controls reference priority. If a comment praises the water in a particular skill, resolve it to the exact delivered ID. Record the aspect in the water row of [intent.js](../intent.js), move that `{id,focus}` to the front of `picks` and retain other useful comparisons below. Demote or remove an obsolete suggestion there, preserving the source card and the reason for rejection. Refresh the accompanying `compare` text if its meaning has changed. Route a general observation to the category, a new idea to wishes, and a concrete defect to the affected job. An example without an identified move is guidance, never an automatic promotion. Revisit the upstream sources and downstream users returned by `refs` before changing shared behavior.

**Each addition or change.** The author updates the appropriate section JSON with the live IDs, one topic, a short transfer note and sources. List each branch ID explicitly. A single shared card can cover several IDs for a common principle. Separate materially different branches. Keep historical research under an empty ID list or attach it as an explicitly identified comparison. Record exact titles, authors, versions, rights and source locators as available. File newly discovered evidence in the same change, preserving the original link when it remains meaningful. An unconfirmed lead stays visible until someone verifies or rejects it. Keep downloaded assets, private handoff paths and machine settings outside the public archive.

```json
{
  "ids": ["tidecall"],
  "topic": "Origin of the first pool",
  "recipe": {"id":"tidecall","revision":1,"fit":"原地送出长浪，换取正面的推行距离。","features":["水势从低处汇起"],"steps":["从低手下分开铺水洼","等水洼相接再推起浪面"],"check":"水面仍能透出街道。"},
  "note": "Compare the foot anchor before the visible crest. This local source documents the current result only.",
  "sources": [
    {"url":"Arena/samples/tide.js","title":"Arena · water source","type":"local","evidence":"inspected","at":"pools"}
  ]
}
```

Use **待审核 → 关联 → 入库对照** to compare actual components with an approved example. Each admitted branch needs its own method even when sources are shared. Write `fit` in Chinese with a concrete use and tradeoff, then list the steps and a check against the live result. Follow [rework and return](../../../Coordination/References/README.md#rework-and-return) from the moment a branch goes back for changes.

Source types are `footage`, `art`, `guide`, `code`, `paper`, `data` and `local`. Evidence levels describe the record actually available. Use `frames` with the clip or time range for a sampled performance, `inspected` for material examined directly, `description` for written accounts and `lead` for outstanding checks. Every new motion needs a matching [motion card](motion.json) with a frame locator and a [redraw brief](redraw.json) containing `clips` as [take ID, first frame, last frame] tuples, `principle`, `adaptation` and `check`. The latter three are Chinese drawer copy. Cite any original action and any comparison separately. If a new element arrives, add its section in [the compiler](../../../tools/references.cjs), a source file, and the role manifest. Continue using the stable element mapping. Empty sections must have an explicit research topic.

**Before handing back.** One integrator reviews source changes and current priorities. Investigate each new or moved file, add omitted references, resolve stale IDs and verify new claims against originals. Carry a [reusable finding](../../../Coordination/References/README.md#record-or-revise) with its destination. Ongoing use can be documented without a separate decision. Recheck relevant external links before promoting the material or starting a redraw. Use `--review` for unconfirmed citations and changed source paths. Compiling records never upgrades evidence. The normal checks stay offline. They check URL syntax and archive coverage, without asserting that remote content is available or lawfully reusable.

```sh
node tools/references.cjs --review
node tools/references.cjs --write
node tools/references.cjs --check
node tools/references-test.cjs
node tools/motion-use-test.cjs
node Arena/vault-motion-test.cjs
node tools/check-project.cjs studio
```

Run `node tools/research-paths.cjs` in a full checkout for relative documentation targets, fragments, script mentions and load order. A move or rename must update the source cards, code owners, navigation, workspaces, assembly and tests together. Generated [drawer data](../../ui/reference-data.js) comes from the records and live inventory. Regenerate it after parallel contributors finish, include it with the source change, and resolve conflicts in the source records first. A changed fingerprint is a prompt to review the affected work, never creative approval.
