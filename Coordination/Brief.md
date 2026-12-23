# Project handoff · Updated 2026-12-23 · PC movement sandbox

**Active production order.** Use the mannequin to exercise skills and get the playable game loop working first. The hooded character is provisional. Character production remains paused until the game works end to end. [Current direction and preserved feedback](Dispatch.md) · [Current combat rules](Combat.md). No ongoing art, skeleton transfer or cloth task is assigned.

**Dispatch settings** — Use High for ordinary testing, simple fixes and short iterations. Use XHigh for cross-module integration. Reserve Max for deliberate long-term architecture, deep analysis and adversarial review. The primary conversation remains the coordinator. Avoid starting additional agents for routine debugging.

**Working entry** — The [local workbench](../Workbench/README.md) hosts [the running sandbox](http://127.0.0.1:47631/). Read the compact status and [source catalog](../Workbench/library/catalog.json) before inspecting files. Reuse existing builds, recorded inputs and unchanged assets. Keep the original baseline and test identifiers. The current pilot prioritizes a mature production engine, with Godot 4 as the first desktop candidate and Cocos Creator as a JavaScript and WeChat alternative. The creator has not approved a migration. The web host remains the immediate test surface.

**Current priority** — Steam is the primary release target. Preserve a portable core so additional hosts, including WeChat Mini Games, can use focused adapters. Treat mobile distribution budgets from the [original engineering memo](../Sources/WeChat_MiniGame_Research_Directions.md) as port-specific research. Judge the PC experience on its own merits. The [earlier feasibility study](../Tech/PortableCore-01.md) is background. The production engine remains open.

## Creative direction

The [current delivery index](../Story/00_目录与交付索引.md) routes ongoing work. The [story rules](../Story/03_核心中轴设定.md) and the latest creator decisions supersede early estimates in the [original seed](../Sources/剧情起头：2.5D僵尸世界游戏制作大纲.txt). The world baseline and four regional timelines are in place. [Player milestones](../Story/01_主线路径.txt) establish the broad path. Develop part of the combat and growth system before filling the protagonist's detailed journey. There is no fixed story length.

The creator works directly with Neon. Keep routine workshop exchanges within the writing conversation. Involve the coordinator for requested work or a specific cross-team decision. The adversarial reviewer participates when invited. Maintain one current set of files in place. Keep proposed details distinct from approved canon.

## Active technical scope

**Routine handoff** — Use one consolidated acceptance pass. Reuse the automatic gate and the implementer's results. Recheck only the part affected by an observed failure. The parent loads the delivered passing build into the shared workspace for the creator, preserving active recordings. Keep the handoff short.

The creator requested one dedicated [combat tuning agent](Combat.md) for the active experiment. Route implementation and changes to that same agent. The parent coordinates, tracks progress and checks outcomes. The current test is dash → sweep → directional fire with an optional cinematic one-second input window and a separately switchable three-second finisher cooldown.

* One dedicated scene builder investigates mature 2D projects first, then supplies the [editable city street](../Lab/stage.js). See the [source review](../Tech/StageResearch.md).
* The [PC test area](../Lab/index.html) starts with a low-cost replaceable mannequin, fixed reproducible city layout, movable obstacles, target, live tuning and reset. WASD controls direction. Left, Down and Right arrow keys trigger action slots 1, 2 and 3 in that order. They do not steer. [Lab contracts and checks](../Lab/README.md) identify the dependencies. Formal workflow automation comes later.
* The street name, gestures, test timings and two example sequences are temporary experiments outside story canon. The creator decides what survives playtesting.

## Combat direction to retain

A movement vector and one to four action buttons should support meaningful individual actions and player-authored sequences. Each accepted press starts a movement, attack or effect of its own, including incomplete sequences. Let one beginning lead to several different finishes. Keep base actions available during a finish's internal cooldown. Make readiness visible during ordinary play.

Ability points constrain a build alongside acquired elements. Players should be able to combine physical actions and element preparation, set a finite active set before a stage and adjust it during a stage. Prototype the trade-offs between active capacity, resource cost and recovery before fixing numbers. The three keyboard actions in the first sandbox are a specific test configuration. The full build editor, elemental economy and progression remain open.

Use RULE-04/05 for coupled attributes and tier mapping, RULE-06 for resistance and purity, RULE-10 for scarce spatial powers and return costs, RULE-11 for platform power distinct from personal power, and RULE-13 for differences in elemental affinity. Keep short-term action effort separate from campaign return costs during trials. OPEN-05 remains under development. Preserve the ordinary-person opening, the helicopter departure and subsequent realm entry, early limits on the rift and the shared endgame resolution.

## Ownership

Neon owns Story/. The invited reviewer owns Review/. The coordinator maintains Coordination/ and integration. Stage code, mannequin rendering, simulation and the browser input adapter remain replaceable independently. Treat original sources as immutable inputs.
