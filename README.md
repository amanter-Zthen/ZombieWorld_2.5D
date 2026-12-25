# 2.5D 僵尸世界

这里同时维护 **Story v4.0** 和 **临江街区技能开发区**。剧情、地图、系统设定、动作、特效和引擎都在这个仓库。完整工程含后续剧情与作者用地图，请留意剧透。

[下载完整工程](https://github.com/amanter-Zthen/ZombieWorld_2.5D/archive/refs/heads/main.zip)　·　[故事总入口](Story/00_导航与协作规范.md)　·　[技能开发区](Skills/README.md)　·　[依赖与分区](CONTRIBUTING.md#dependencies)　·　[查看待合并内容](https://github.com/amanter-Zthen/ZombieWorld_2.5D/pulls)

## 只要把链接和想法发给你的 AI

复制下面这段，最后一句换成你想做的事。你可以只讲想法，让 AI 负责找文件、检查依赖、整理改动和说明怎么提交。

```text
https://github.com/amanter-Zthen/ZombieWorld_2.5D
请先读仓库根目录的 AGENTS.md、workspaces.json 和 CONTRIBUTING.md。
按我的目标准备独立工作区，用中文告诉我会改哪里、会影响谁、我怎么查看效果。
请你负责检查和准备 PR，把需要作者决定的内容单独列出来。提交前给我看改动范围。
我的想法是：在第一部北上途中加一段可跳过的救援事件。
```

| 你想做什么 | 智能体从哪里开始 | 你怎样看结果 |
| --- | --- | --- |
| 只想说个点子 | [提剧情或设定](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=story.yml) · [提技能或动作](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=skill.yml) · [反馈问题](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=feedback.yml) | 直接填想法，编号和技术细节可以后补 |
| 写插曲、改主线或人物 | [协作规范](Story/00_导航与协作规范.md) · [第一部](Story/StorySkeleton/01A_第1部核心骨架.md) · [第二部](Story/StorySkeleton/01B_第2部宏观骨架.md) · [人物与阵营](Story/StorySkeleton/人物与阵营档案.md) | 先看插入位置、前后衔接和人物知道了什么 |
| 改世界线、装备或战斗设定 | [创作铁律](Story/03_创作与游戏铁律.md) · [全球时钟](Story/World/00_全球时钟与共同事件.md) · [游戏系统](Story/GameSystems/) · [待决策项](Story/Sandbox/00_待决策与留白.md) | 对照受影响的剧情、地图和玩法，未拍板的设定单列 |
| 看地图或调整路线 | [战前地图](Story/MapEngine/Assets/SLICE-00_PREWAR_layered_2k.png) · [地图数据](Story/MapEngine/Atlas.json) · [生产规范](Story/MapEngine/地图生产与切片规范.md) | 普通读者先看战前地图。作者用切片含剧透 |
| 做技能、动作或特效 | [一份文件的震踏](Skills/Packs/Body/Impact/quake.json) · [引用独立动作和特效的岚掌](Skills/Packs/Elements/Wind/gale.json) · [动作区](Skills/Packs/Actions/) · [特效区](Skills/Packs/Effects/) | 在临江查看引用关系，装配后试招 |
| 改引擎或验证回放 | [引擎入口](Kinetics/runtime.cjs) · [模拟核心](Kinetics/engine.js) · [输入记录](Kinetics/tape.js) · [原版试炼](Play/) | 比较动作、碰撞、连招窗口和历史回放 |

## 先试玩，再决定怎么改

下载并解压后，Windows 上有 Node 24 可双击 [Skills/Open.cmd](Skills/Open.cmd)。没有 Node 时直接用浏览器打开 [Kinetics/index.html](Kinetics/index.html)，点「同步」选择解压后的 Skills 文件夹。GitHub 上的 HTML 文件页用于查看源码。

用 WASD 移动，1 冲刺、2 攻击、3 跳跃。试试先按 1、3，再在提示亮起时按 2。右侧可以选整套预设、单键换招或留空，点「调手感」同时调整多个动作池。按 F9 留下刚才那次操作。

**故事设计与试玩进度分开看。** [RULE-15 和战斗系统](Story/GameSystems/战斗与成长体系.md)里的五类体术属于设计归类。临江当前提供三个可替换的操作键。数值模型仍是提案参考。完整战役、正式角色制作与成长系统仍待开发。

## 怎么把成果交给作者

- **改剧情**时让智能体读取完整工程。它会先确定归属文件和依赖，再列出改动前后、关联事件和待决定项。独立插曲可以只交一份 `Story/Content/Episodes/EP-*.md`。查看[剧情 PR 步骤](CONTRIBUTING.md#story-pr)。
- **做动作、特效或技能**时可让智能体只取[制作分区](CONTRIBUTING.md#workspaces)，试做放在本机，定稿只交改过的源文件。改核心机制用独立引擎分区。
- **准备好后**由智能体在你的分支或 [Fork](https://github.com/amanter-Zthen/ZombieWorld_2.5D/fork) 上[发起 PR](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare)，目标选本仓库的 `main`。PR 是请作者查看并决定是否合并的改动单。没有写权限也可以交补丁和说明。

[智能体入口](AGENTS.md) · [分区与依赖清单](workspaces.json) · [自动检查](.github/workflows/skills.yml) · [历史资料和研究](Tech/) · [角色研究归档](CharacterStudio/) · [第三方来源与许可](THIRD_PARTY.md) · [项目许可](LICENSE)
