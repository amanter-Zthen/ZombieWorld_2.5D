# Project handoff · Updated 2026-12-25 · Skill development

**Gameplay entry.** Start with [Skills](../Skills/README.md) for the file tree, contributors, actions, effects, assembly and version recovery. [Kinetics](../Kinetics/runtime.cjs) is the independent runtime for the familiar [street](../Kinetics/index.html). The desktop window scans the project read-only and starts in play mode. The creator's three commands are dash, attack and jump. F9 captures feedback. Follow [the latest direction](Dispatch.md). Story ownership remains separate. [Combat.md](Combat.md) describes the retained original fire trial.

**Active production order.** Use the mannequin to exercise skills and get the playable game loop working first. The hooded character is provisional. Character production remains paused until the game works end to end. [Current direction and preserved feedback](Dispatch.md) · [Current combat rules](Combat.md). No ongoing art, skeleton transfer or cloth task is assigned.

**Dispatch settings** — Use High for ordinary testing, simple fixes and short iterations. Use XHigh for cross-module integration. Reserve Max for deliberate long-term architecture, deep analysis and adversarial review. The primary conversation remains the coordinator. Avoid starting additional agents for routine debugging.

**Working entry** — The [read-only desktop](../Skills/Open.cmd) and [offline street](../Kinetics/index.html) are the current gameplay entries. Use the [task manifest](../workspaces.json) and [workspace instructions](../CONTRIBUTING.md#workspaces). The [optional local workbench](../Workbench/README.md) retains the original trial and [historical catalog](../Workbench/library/catalog.json). Reuse existing builds, recorded inputs and unchanged assets. Keep the original baseline and test identifiers. The current pilot prioritizes a mature production engine, with Godot 4 as the first desktop candidate and Cocos Creator as a JavaScript and WeChat alternative. The creator has not approved a migration. The web host remains the immediate test surface.

**Current priority** — Steam is the primary release target. Preserve a portable core so additional hosts, including WeChat Mini Games, can use focused adapters. Treat mobile distribution budgets from the [original engineering memo](../Sources/WeChat_MiniGame_Research_Directions.md) as port-specific research. Judge the PC experience on its own merits. The [earlier feasibility study](../Tech/PortableCore-01.md) is background. The production engine remains open.

## Creative direction

The [current delivery index](../Story/00_导航与协作规范.md) routes ongoing work. The [story rules](../Story/03_创作与游戏铁律.md) and the latest creator decisions supersede early estimates in the [original seed](../Sources/剧情起头：2.5D僵尸世界游戏制作大纲.txt). The world baseline and six regional chronicles in [Story/World](../Story/World/00_全球时钟与共同事件.md) are in place. [Part 1](../Story/StorySkeleton/01A_第1部核心骨架.md) and [Part 2](../Story/StorySkeleton/01B_第2部宏观骨架.md) skeletons establish the broad path. Develop part of the combat and growth system before filling the protagonist's detailed journey. There is no fixed story length.

The creator works directly with Neon. Keep routine workshop exchanges within the writing conversation. Involve the coordinator for requested work or a specific cross-team decision. The adversarial reviewer participates when invited. Maintain one current set of files in place. Keep proposed details distinct from approved canon.

## Active technical scope

**Routine handoff** — Use one consolidated acceptance pass. Reuse the automatic gate and the implementer's results. Recheck only the part affected by an observed failure. The parent loads the delivered passing build into the shared workspace for the creator, preserving active recordings. Keep the handoff short.

The original [combat tuning assignment](Combat.md) covers the retained fire trial. The dedicated mannequin collaborator works in an isolated copy. Before each handoff, capture a recoverable baseline, define the permitted files and compare the actual contents afterward. Review the diff and run the relevant regression cases before integrating. The coordinator owns the playable kernel and integration.

* One dedicated scene builder investigates mature 2D projects first, then supplies the [editable city street](../Lab/stage.js). See the [source review](../Tech/StageResearch.md).
* The [original PC test area](../Lab/index.html) starts with a low-cost replaceable mannequin, fixed reproducible city layout, movable obstacles, target, live tuning and reset. WASD controls direction. Left, Down and Right arrow keys trigger action slots 1, 2 and 3 in that order. They do not steer. [Lab contracts and checks](../Lab/README.md) identify the dependencies. Formal workflow automation comes later.
* The street name, gestures, test timings and two example sequences are temporary experiments outside story canon. The creator decides what survives playtesting.

## Combat direction to retain

The prototype currently binds three replaceable actions. RULE-15 in the [creative rules](../Story/03_创作与游戏铁律.md) classifies techniques independently of these live inputs. Preserve meaningful individual moves and player-authored sequences. Each accepted press starts a movement, attack or effect of its own, including incomplete sequences. Let one beginning lead to several different finishes. Keep base actions available during a finish's internal cooldown. Make readiness visible during ordinary play.

Ability points constrain a build alongside acquired elements. Players should be able to combine physical actions and element preparation, set a finite active set before a stage and adjust it during a stage. Prototype the trade-offs between active capacity, resource cost and recovery before fixing numbers. The three keyboard actions in the first sandbox are a specific test configuration. The full build editor, elemental economy and progression remain open.

Use RULE-04/05 for coupled attributes and tier mapping, RULE-06 for resistance and purity, RULE-10 for scarce spatial powers and return costs, RULE-11 for platform power distinct from personal power, and RULE-13 for differences in elemental affinity. Keep short-term action effort separate from campaign return costs during trials. OPEN-05 remains under development. Preserve the ordinary-person opening, the helicopter departure and subsequent realm entry, early limits on the rift and the shared endgame resolution.

## Ownership

Neon owns Story/. The invited reviewer owns Review/. The coordinator maintains Coordination/ and integration. Stage code, mannequin rendering, simulation and the browser input adapter remain replaceable independently. Treat original sources as immutable inputs.
