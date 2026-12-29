# 2.5D 僵尸世界

[Current workflow and source tracing](Coordination/References/README.md) · [Skill references and redraw guides](Arena/content/references/README.md) · [Embedded motion inventory](Arena/content/references/EmbeddedMotion.md) · [Seven-hit example](Arena/content/references/vault-motion.md)

这里同时维护 **Story v5.0** 和 **临江街区 · 素体试炼（Arena）**。剧情、地图、系统设定、动作、特效和引擎都在这个仓库。完整工程含后续剧情与作者用地图，请留意剧透。

[下载公开主分支](https://github.com/amanter-Zthen/ZombieWorld_2.5D/archive/refs/heads/main.zip)　·　[故事总入口](Story/00_导航与协作规范.md)　·　[技能开发区](Arena/README.md)　·　[依赖与分区](CONTRIBUTING.md#dependencies)　·　[查看待合并内容](https://github.com/amanter-Zthen/ZombieWorld_2.5D/pulls)

## 做技能、动作或特效，先把这段交给 AI

你只要说出玩家想做的动作。**分阶、元素归类、按键拆分、查依赖、实机测试和准备 PR 都交给代理。** [代理开工清单](Arena/content/library/README.md#classify-the-move) · [只下载技能制作区](CONTRIBUTING.md#skill-studio) · [直接提想法](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=skill.yml)

```text
https://github.com/amanter-Zthen/ZombieWorld_2.5D
请读 AGENTS.md 和 Arena/content/library/README.md。按 studio 分区自主完成这招。
到对应的元素和阶位查已有基础招式。可以沿用、重新组合、加一个新单招，也可以从头设计。请简短说明选择的理由。
先查已有招式，给每个单招和分支定元素、建议阶位、实际按键和漏按结果，能复用的动作和特效请标清。
制作后放到临江「招式 → 待审核」供我手动试打。告诉我怎么按、测了什么、还缺什么，准备好最小 PR。
保留已有入库版本，交给主创决定是否入库。提交前给我看改动范围。
我的想法是（换成你的描述）……
```

例如「先让地面结冰，再滑过去挑起敌人」。代理要先解释单独结冰有什么用、滑过去没接攻击会怎样，以及这招属于哪个元素和阶位。你可以直接试手感，反馈哪里该改。若只想讨论，发[技能提案](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=skill.yml)就行。

### 在现有招式上接着做，还是从头做

在临江 **创造模式 → 招式 → 按阶选招** 看同系已有的单招。比如想做四阶风系，运行 `node tools/guide.cjs bases 风 K4`，就能查到三种体术、三阶「掌中孕风」和「风拳」，以及已经用到它们的连招。

- **已有单招正好合用**，可以直接借它的动作与能力，另做一条连招。比如「上勾气冲」已经用到「掌中孕风」，其他风系招式也可以继续用它。
- **缺一种独立能力**，就补一招，让它单独按也有用。已有的体术和元素单招仍可搭配。需要一整套新基础时也可以从头设计。
- **只差衔接或表现**，先试改衔接、动作或特效。要是必须缩短普通位移、锁住跳跃或让原单招失去用途才能接上，就回头换组合。新招保留自己的编号和试打入口。

请代理写明“借了什么、新做什么、为什么这样选、会影响哪些老招”。[查看复用与新建的例子](Arena/content/library/README.md#reuse-or-create-a-base)

## 多人协作，从哪儿接手

[分工表](AGENTS.md#route-by-the-contributors-goal)列出每个角色从哪读、改哪里、最后交什么。同一招由一人负责接入临江。动作、特效、判定在同一个文件里时，先约好由谁写入，其他人提供动作编号、时间点和测试结果。

| 你想交给 AI 的事 | 任务代号 | 交付时看什么 |
| --- | --- | --- |
| 拆招、归类、装配 | `skill` · `samples` | 单招能单独用，整招能在「待审核」手动打出 |
| 动作、特效、判定 | `action` · `effect` · `engine` | 动作槽、特效层、命中与打空、什么时候能接下一招 |
| 试打、摆人偶、调场地 | `play` · `field` | 实际键位、靶子位置、复现步骤、退出后是否还原 |
| 剧情、插曲、规则、地图、提案 | `story` · `episode` · `systems` · `world` · `proposal` | 设定来源、会影响的剧情与玩法、待主创决定的地方 |
| 追查旧版行为与素材来源 | `legacy` · `archive` | 对应版本、文件来源和复用条件 |

让 AI 在可信的本地仓库根目录运行 `node tools/guide.cjs skill` 就能查分工。用 `node tools/guide.cjs moves 掌中孕风` 可以连同依赖这招的连招一起查，区分已入库、待审核和提案。[查看查询用法](CONTRIBUTING.md#find-a-task-or-move)

## 写剧情、改设定或地图

复制下面这段，最后一句换成你想做的事。你可以只讲想法，让 AI 负责找文件、检查依赖、整理改动和说明怎么提交。

```text
https://github.com/amanter-Zthen/ZombieWorld_2.5D
请先读仓库根目录的 AGENTS.md、workspaces.json、CONTRIBUTING.md，以及 Story/00_导航与协作规范.md 和 Story/GameSystems/关卡结构与副本循环.md。
按我的目标准备独立工作区，用中文告诉我会改哪里、会影响谁、我怎么查看效果。
请你负责检查和准备 PR，把需要作者决定的内容单独列出来。提交前给我看改动范围。
我的想法是：在第一部北上途中加一段可跳过的救援事件。
```

| 你想做什么 | 智能体从哪里开始 | 你怎样看结果 |
| --- | --- | --- |
| 只想说个点子 | [提剧情或设定](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=story.yml) · [提技能或动作](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=skill.yml) · [反馈问题](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=feedback.yml) | 直接填想法，编号和技术细节可以后补 |
| 写插曲、改主线或人物 | [协作规范](Story/00_导航与协作规范.md) · [关卡与副本](Story/GameSystems/关卡结构与副本循环.md) · [插曲模板](Story/Content/Episodes/README.md) · [第一部](Story/StorySkeleton/01A_第1部核心骨架.md) · [第二部](Story/StorySkeleton/01B_第2部宏观骨架.md) · [人物与阵营](Story/StorySkeleton/人物与阵营档案.md) | 先看挂载方式（`slot` / `transit_beat` / `hub_commission`）、前后衔接和人物知道了什么 |
| 改世界线、装备或战斗设定 | [创作铁律](Story/03_创作与游戏铁律.md) · [引擎契约](Story/Contracts/README.md) · [全球时钟](Story/World/00_全球时钟与共同事件.md) · [关卡与副本](Story/GameSystems/关卡结构与副本循环.md) · [游戏系统](Story/GameSystems/) · [待决策项](Story/Sandbox/00_待决策与留白.md) | 对照受影响的剧情、地图和玩法，未拍板的设定单列 |
| 看地图或调整路线 | [战前地图](Story/MapEngine/Assets/SLICE-00_PREWAR_layered_2k.png) · [地图数据](Story/MapEngine/Atlas.json) · [生产规范](Story/MapEngine/地图生产与切片规范.md) | 普通读者先看战前地图。作者用切片含剧透 |
| 做技能、动作或特效 | [试炼指南](Arena/README.md) · [智能体实验样板](Arena/samples/README.md) · [动作与招式表](Arena/samples/catalog.js) · [连招配方](Arena/samples/routes/README.md) · [演出](Arena/core/view.js) | 在同一窗口配招，查看动作与衔接，回到街区试打 |
| 改引擎或验证回放 | [接口](Arena/INTERFACE.md) · [模拟与回放](Arena/core/game.js) · [输入与连招](Arena/core/logic.js) · [移动与接触](Arena/core/world.js) | 对照相同按键下的位移、命中、落地和收招 |

## 先试玩，再决定怎么改

完整解压工程 ZIP，保留相邻目录，用浏览器打开 [Arena/index.html](Arena/index.html)。在**创造模式**下选择阶位，打开 **招式 → 按阶选招**，按元素查找招式。把基础技能装到平时用的三个按钮上，按实际键位衔接。第一次打开就有内置招式和训练人偶，无需导入存档或安装 Node。

如果你拿到的是单文件试玩版 `Linjiang.html`，直接用浏览器打开就行。Windows 上要同步编辑中的场地文件和扩展配方，安装 Node 24 后双击 [Skills/Open.cmd](Skills/Open.cmd)。

用 **WASD** 移动，基础体术默认 **1 位移、2 攻击、3 跳跃**。按 **Q / E** 切换面板，**Esc** 收起，**空格** 暂停，**R** 重试。

打开时默认进入创造模式。点左上角或进入「试验」切换模式。「试验 → 调配」只修改规则模式的条件，切换前后各自保留配招。

- **规则模式** 下，加点影响配招，系统按当前阶位和已满足的条件选择被动样板。保留基础体术，在「试验 → 调配」先选 K0 试单招，再升到 K1。按 **1 位移**，提示亮起时按 **2 攻击**，试试位移接直拳。这是街区练习，战役里还须满足觉醒与剧情条件。
- **创造模式** 下，可以自由组合已实装的招式。试已入库的「上勾气冲」时，选**四阶 · 风**，依次装上「位移、掌中孕风、跳跃」，再按 **1 → 2 → 3**。想混搭被动，先在「战力加点」选好要修改的阶位，再去「被动样板」切换「样板来源」。切换来源只改变可选的卡片，选中的样板仍放进刚才那一阶的方案。

进入「招式 → 按阶选招」查看 K0–K5 的体术、单系与混合路线。规则模式会列出缺少的条件。创造模式下，先看键位和「详情」，再点 **装配并试招**。想恢复原来的配招，在下一次调配前点 **撤销**。标有「候选 · 未实装」的招式仍需制作。

例如，选**五阶 · 雷**，把「贯星雷梭」「位移」「凌霄引雷」分别放在 1、2、3 键上，依次按键触发「紫霄雷庭」。换成**三阶 · 水**，用「引潮 → 位移 → 跳跃」触发「踏浪翻踢」。换过键位后按招式顺序操作。雷系演出有密集闪光。

想亲手试新招，打开[「招式 → 待审核」](Arena/README.md#pending-review)，点整招或下面的单招、短连。回到街区后自己按键，默认按 **1 → 2 → 3** 出招，短连按 **1 → 2**，单招按 **1**。点「待审核」可以切换招式或换键，点「退出试招」回到原来的配装和现场。「修订」可以和「按阶选招」里的已入库版本对照。

「招式 → 招式监制 → 已入库」保留[逐帧查看演出](Arena/README.md#approved-visual-library)的功能。旧版的滑步突刺、腾跃震击、风雷折击保留在[历史回归用例](Arena/JOURNEY.md#archived-regression-cases)中。

桌面版会读取同一份[入库清单](Arena/content/library/approved.js)。看到「招式有更新」后可以先打完本轮，再确认重新载入。离线文件保留打包时的版本。

在「动作」中检查衔接，打开「场景」后直接点选人偶来调配标签。普通装配下按 **F9** 保存本轮并写备注，在「记录」里回放或导出。待审核试招用手动操作复现，退出后恢复原装配。

桌面版发现配方变动时会提示「招式有更新」。想继续打就选「暂不载入」。选「重新载入」会重开本轮，临时布置和未保存的试算也会重置。

左侧的「战力」和「被动」用于试算。点「记住本阶」可把当前模式、当前阶位的试算保存在浏览器里。「重置本阶」只清除这份试算。面板数值和被动样板不直接增加伤害，也不解锁剧情。

**试玩范围**　当前用 `BODY-001` 试做单招、两键与三键连招。三阶凝刃和四阶火焰附身还可以在「待审核」里展开「状态派生」。试验设置只模拟条件，升阶不会自动获得元素。完整战役、角色原画和正式数值平衡仍待开发。剧情解锁以[战役契约](Story/Contracts/README.md)和[战斗与成长体系](Story/GameSystems/战斗与成长体系.md)为准。

**历史版本**　[Kinetics](Kinetics/index.html) 和 [Workbench](Workbench/README.md) 已归档。旧技能包、存档和回放请在对应版本中查看，Arena 使用独立格式。

## 怎么把成果交给作者

- **改剧情**时让智能体读取完整工程。它会先确定归属文件和依赖，再列出改动前后、关联事件和待决定项。独立插曲请按 [Story/Content/Episodes/README.md](Story/Content/Episodes/README.md) 规范提交一份 `Story/Content/Episodes/EP-*.md`。查看[剧情 PR 步骤](CONTRIBUTING.md#story-pr)。
- **做动作、特效或技能**时让智能体只取[制作分区](CONTRIBUTING.md#skill-studio)，提交可在临江「待审核」实操的源文件、必要的注册和测试，附上[分支说明与按键](CONTRIBUTING.md#skill-pr)。改通用机制用[引擎分区](CONTRIBUTING.md#runtime-development)。
- **准备好后**由智能体在你的分支或 [Fork](https://github.com/amanter-Zthen/ZombieWorld_2.5D/fork) 上[发起 PR](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare)，目标选本仓库的 `main`。PR 是请作者查看并决定是否合并的改动单。没有写权限也可以交补丁和说明。

[智能体入口](AGENTS.md) · [分区与依赖清单](workspaces.json) · [自动检查](.github/workflows/skills.yml) · [历史资料和研究](Tech/) · [角色研究归档](CharacterStudio/) · [第三方来源与许可](THIRD_PARTY.md) · [项目许可](LICENSE)
