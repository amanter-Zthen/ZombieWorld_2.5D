# 2.5D 僵尸世界

这里同时维护 **Story v4.1.1** 和 **临江街区 · 素体试炼（Arena）**。剧情、地图、系统设定、动作、特效和引擎都在这个仓库。完整工程含后续剧情与作者用地图，请留意剧透。

[下载公开主分支](https://github.com/amanter-Zthen/ZombieWorld_2.5D/archive/refs/heads/main.zip)　·　[故事总入口](Story/00_导航与协作规范.md)　·　[技能开发区](Arena/README.md)　·　[依赖与分区](CONTRIBUTING.md#dependencies)　·　[查看待合并内容](https://github.com/amanter-Zthen/ZombieWorld_2.5D/pulls)

## 只要把链接和想法发给你的 AI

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
- **创造模式** 下，可以自由组合已实装的招式。选择基础体术，快速按 **1 → 3 → 2** 试试上勾气冲。想混搭被动，先在「战力加点」选好要修改的阶位，再去「被动样板」切换「样板来源」。切换来源只改变可选的卡片，选中的样板仍放进刚才那一阶的方案。

进入「招式 → 按阶选招」查看 K0–K5 的体术、单系与混合路线。规则模式会列出缺少的条件。创造模式下，先看键位和「详情」，再点 **装配并试招**。想恢复原来的配招，在下一次调配前点 **撤销**。标有「候选 · 未实装」的招式仍需制作。

例如，选**五阶 · 雷**，把「贯星雷梭」「位移」「凌霄引雷」分别放在 1、2、3 键上，依次按键触发「紫霄雷庭」。换成**三阶 · 水**，用「引潮 → 位移 → 跳跃」触发「踏浪翻踢」。换过键位后按招式顺序操作。雷系演出有密集闪光。

「招式 → 招式监制 → 已入库」保留[逐帧查看演出](Arena/README.md#approved-visual-library)的功能。旧版的滑步突刺、腾跃震击、风雷折击保留在[历史回归用例](Arena/JOURNEY.md#archived-regression-cases)中。

桌面版会读取同一份[入库清单](Arena/content/library/approved.js)。看到「招式有更新」后可以先打完本轮，再确认重新载入。离线文件保留打包时的版本。

在「动作」中检查衔接，打开「场景」后直接点选人偶来调配标签。按 **F9** 保存本轮并写备注，在「记录」里回放或导出。

桌面版发现配方变动时会提示「招式有更新」。想继续打就选「暂不载入」。选「重新载入」会重开本轮，临时布置和未保存的试算也会重置。

左侧的「战力」和「被动」用于试算。点「记住本阶」可把当前模式、当前阶位的试算保存在浏览器里。「重置本阶」只清除这份试算。面板数值和被动样板不直接增加伤害，也不解锁剧情。

**试玩范围**　当前优先打磨 `BODY-001` 的动作、命中反馈和 K1、K2 短连。试验设置只模拟条件，升阶不会自动获得元素。完整战役、角色原画和正式数值平衡仍待开发。剧情解锁以[战役契约](Story/Contracts/README.md)和[战斗与成长体系](Story/GameSystems/战斗与成长体系.md)为准。

**历史版本**　[Kinetics](Kinetics/index.html) 和 [Workbench](Workbench/README.md) 已归档。旧技能包、存档和回放请在对应版本中查看，Arena 使用独立格式。

## 怎么把成果交给作者

- **改剧情**时让智能体读取完整工程。它会先确定归属文件和依赖，再列出改动前后、关联事件和待决定项。独立插曲请按 [Story/Content/Episodes/README.md](Story/Content/Episodes/README.md) 规范提交一份 `Story/Content/Episodes/EP-*.md`。查看[剧情 PR 步骤](CONTRIBUTING.md#story-pr)。
- **做动作、特效或技能**时可让智能体只取[制作分区](CONTRIBUTING.md#workspaces)，试做放在本机，定稿只交改过的源文件。改核心机制用独立引擎分区。
- **准备好后**由智能体在你的分支或 [Fork](https://github.com/amanter-Zthen/ZombieWorld_2.5D/fork) 上[发起 PR](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare)，目标选本仓库的 `main`。PR 是请作者查看并决定是否合并的改动单。没有写权限也可以交补丁和说明。

[智能体入口](AGENTS.md) · [分区与依赖清单](workspaces.json) · [自动检查](.github/workflows/skills.yml) · [历史资料和研究](Tech/) · [角色研究归档](CharacterStudio/) · [第三方来源与许可](THIRD_PARTY.md) · [项目许可](LICENSE)
