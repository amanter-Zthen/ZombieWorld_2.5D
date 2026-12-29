# Project handoff · Updated 2026-12-28 · Arena

**Contributor entry.** Pick a [role](../AGENTS.md#route-by-the-contributors-goal) and read the [active decisions](Dispatch.md). Use the [skill checklist](../Arena/content/library/README.md#classify-the-move) for playable contributions and the [story procedure](../CONTRIBUTING.md#story-pr) for narrative changes.

**Gameplay entry.** Start with [Arena](../Arena/README.md) and its [interface](../Arena/INTERFACE.md). Test skills with `BODY-001` and stable motion IDs before adding balance. Keep the street, skill controls, motion review, staging and replay in one administrator playtest window. Follow [the latest direction](Dispatch.md). Story ownership remains separate.

**Sample review.** [智能体实验样板](../Arena/samples/README.md) tracks unconfirmed content and its dependencies. Only the creator can confirm an item. Rule-mode use and test results leave its review status unchanged. One creator decision must reach the normal tier and element selectors, editable ability slots, live combo matching, and **招式监制 → 已入库**. Confirm playable street behavior and a clean offline copy before marking integration complete. See the [current acceptance checks](Dispatch.md).

**Active production order.** Use the mannequin to exercise skills and get the playable game loop working first. The hooded character is provisional. Character production remains paused until the game works end to end. [Current direction and preserved feedback](Dispatch.md) · [Combat design](../Story/GameSystems/战斗与成长体系.md). No ongoing art, skeleton transfer or cloth task is assigned.

**Dispatch settings** — The primary conversation coordinates assignments. Default to xhigh unless the creator requests a different effort. Keep parallel ownership narrow and reuse the current author for follow-up work. For skill work, assign production and independent integration checks to separate owners when needed. Keep source investigations with the assignees. The coordinator tracks ownership, current decision, verification and any blocker. Use the [skill intake guide](../Arena/content/library/README.md) before authoring.

**Working entry** — Use the [desktop launcher](../Skills/Open.cmd) or [offline street](../Arena/index.html). Follow the [task manifest](../workspaces.json) and [workspace instructions](../CONTRIBUTING.md#workspaces). [Kinetics](../Kinetics/index.html) and [Workbench](../Workbench/README.md) remain archived with their original formats, builds and regression evidence. Arena has its own simulation and recordings. Evaluate changes by observable behavior.

**Current priority** — Steam is the primary release target. Preserve a portable core so additional hosts, including WeChat Mini Games, can use focused adapters. Treat mobile distribution budgets from the [original engineering memo](../Sources/WeChat_MiniGame_Research_Directions.md) as port-specific research. Judge the PC experience on its own merits. The [earlier feasibility study](../Tech/PortableCore-01.md) is background. The production engine remains open.

## Creative direction

The [current delivery index](../Story/00_导航与协作规范.md) routes ongoing work. The [story rules](../Story/03_创作与游戏铁律.md) and the latest creator decisions supersede early estimates in the [original seed](../Sources/剧情起头：2.5D僵尸世界游戏制作大纲.txt). The world baseline and six regional chronicles in [Story/World](../Story/World/00_全球时钟与共同事件.md) are in place. [Part 1](../Story/StorySkeleton/01A_第1部核心骨架.md) and [Part 2](../Story/StorySkeleton/01B_第2部宏观骨架.md) skeletons establish the broad path. Develop part of the combat and growth system before filling the protagonist's detailed journey. There is no fixed story length.

The creator works directly with Neon. Keep routine workshop exchanges within the writing conversation. Involve the coordinator for requested work or a specific cross-team decision. The adversarial reviewer participates when invited. Maintain one current set of files in place. Keep proposed details distinct from approved canon.

## Active technical scope

**Routine handoff** — Use one consolidated acceptance pass. Reuse the automatic gate and the implementer's results. Recheck only the part affected by an observed failure. The parent loads the delivered passing build into the shared workspace for the creator, preserving active recordings. Keep the handoff short.

The original [combat tuning assignment](Combat.md) covers the retained fire trial. Before each handoff, capture a recoverable baseline, define the permitted files and compare the actual contents afterward. Review the diff and run the relevant regression cases before integrating. The coordinator owns the playable kernel and integration.

* One dedicated scene builder investigates mature 2D projects first, then supplies the [editable city street](../Lab/stage.js). See the [source review](../Tech/StageResearch.md).
* The [original PC test area](../Lab/index.html) starts with a low-cost replaceable mannequin, fixed reproducible city layout, movable obstacles, target, live tuning and reset. WASD controls direction. Left, Down and Right arrow keys trigger action slots 1, 2 and 3 in that order. They do not steer. [Lab contracts and checks](../Lab/README.md) identify the dependencies. Formal workflow automation comes later.
* The street name, gestures, test timings and two example sequences are temporary experiments outside story canon. The creator decides what survives playtesting.

## Combat direction to retain

For every new skill handoff, start with [the input and timing checklist](../Arena/content/library/README.md#before-authoring). Establish each branch and its independent physical actions before assigning effects. Only two accepted actions of a valid three-input path can open bullet time for the last input.

When an engine change adds or changes a move capability, update the matching [study checks](../Arena/core/authoring.js), [contributor examples](../tools/guide.cjs), [runtime interface](../Arena/INTERFACE.md) and [authoring guide](../Arena/content/library/README.md) together. Keep the role file lists in [workspaces.json](../workspaces.json) aligned. Verify both an accepted case and a rejected case, then run the studio check and both live batches. A script registration or a clean replay alone cannot establish visual approval.

The prototype binds up to three replaceable actions. RULE-02 and RULE-15 in the [creative rules](../Story/03_创作与游戏铁律.md) govern the cap and physical pillars. Preserve meaningful individual moves and player-authored sequences. Each accepted press starts a movement, attack or effect of its own, including incomplete sequences. Let one beginning lead to several different finishes. Keep base actions available during a finish's internal cooldown. Make readiness visible during ordinary play.

An equipped element uses one of the three slots. Prototype the trade-offs between active capacity, resource cost and recovery before fixing numbers. The [campaign contract](../Story/Contracts/README.md) owns acquisition, progression and persistence. Arena's controls stage test conditions only.

Use RULE-04/05 for coupled attributes and tier mapping, RULE-06 for resistance and purity, RULE-10 for scarce spatial powers and return costs, RULE-11 for platform power distinct from personal power, and RULE-13 for differences in elemental affinity. Keep short-term action effort separate from campaign return costs during trials. Preserve the ordinary-person opening, the helicopter departure and subsequent realm entry, early limits on the rift and the shared endgame resolution.

## Ownership

Neon owns Story/. The invited reviewer owns Review/. The coordinator maintains Coordination/ and integration. Stage code, mannequin rendering, simulation and the browser input adapter remain replaceable independently. Treat original sources as immutable inputs.
