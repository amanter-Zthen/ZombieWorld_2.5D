# 2.5D 僵尸世界 · 技能协作

**当前目标是用素体跑通游戏。** 现阶段可以在临江街区移动、练招、回放和完成一轮双连招试炼。卫衣人物暂留作美术参考，完整战役、成长系统和正式角色动画仍待开发。

[下载完整项目](https://github.com/amanter-Zthen/ZombieWorld_2.5D/archive/refs/heads/main.zip)　·　[提技能或动作槽](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=skill.yml)　·　[提建议或报问题](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new?template=feedback.yml)　·　[查看提案](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues)　·　[查看待合并改动](https://github.com/amanter-Zthen/ZombieWorld_2.5D/pulls)

## 第一次来

1. **先玩一遍。** 下载并解压后，双击 [Play/临江街区-素体技能试炼.html](Play/临江街区-素体技能试炼.html)。用 WASD 移动，依次打出 `123` 和 `213`，顺序任选。两种终结技都打中木桩后，走入右侧出口。GitHub 文件页显示源码，浏览器本地打开 HTML 即可玩。
2. **动手改技能。** 本地打开 [Lab/index.html](Lab/index.html)，改 [Lab/core.js](Lab/core.js) 后刷新。这里可以换槽、调参数、改场地和导出回放。离线成品内置了当时的代码，改源码时请在 Lab 里看效果。
3. **告诉作者。** 想法直接填上方表单。已有实现就从自己的分支向 `main` [发起 PR](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare)，写清按键和预期表现，附一份能复现的输入或短片。[提交说明](CONTRIBUTING.md) · [自动检查](.github/workflows/skills.yml)

## 把这段交给你的 AI

```text
Project: https://github.com/amanter-Zthen/ZombieWorld_2.5D
Read AGENTS.md, CONTRIBUTING.md and the linked combat and story rules.
My request: [describe the skill, slot, or problem here]
Work in the editable Lab on a topic branch. Keep historical replays working.
Run node --no-warnings tools/check.cjs and report exactly what passed.
Give me the controls and expected result. If authorized, open a PR to main.
Otherwise return a patch and a ready-to-submit PR description.
```

仓库公开，可以直接把首页链接发给朋友或能读取 GitHub 的 AI。提交建议或 PR 时登录 GitHub 即可。没有写权限就先 [Fork](https://github.com/amanter-Zthen/ZombieWorld_2.5D/fork)，把分支推到自己的副本，再向这里的 `main` 提交 PR。不能联网的 AI 可以读取下载并解压后的项目文件夹。

## 技能从哪里改

| 想做什么 | 入口 |
| --- | --- |
| 看当前技能要求和仍可调整的设计 | [项目简报](Coordination/Brief.md) · [战斗规则](Coordination/Combat.md) · [当前决定](Coordination/Dispatch.md) |
| 增加基础动作、连招、位移、命中或冷却 | [模拟核心](Lab/core.js) · [动作槽开发示例](CONTRIBUTING.md#action-slots) |
| 调整按键、素体姿态、碰撞或回放 | [输入](Lab/lab.js) · [绘制](Lab/figure.js) · [场地](Lab/layout.js) · [回放](Lab/records.js) |
| 查世界观和战力限制 | [故事索引](Story/00_目录与交付索引.md) · [核心设定](Story/03_核心中轴设定.md) · [装备与战力](Story/Modules/装备与战力演进.md) · [地区时间线](Story/Worldline/) |
| 查依赖、参考项目与版本 | [模块和参考库清单](Workbench/library/catalog.json) · [运行要求](CONTRIBUTING.md#dependencies) · [技术选型](Tech/) |
| 复现问题、核对旧版本 | [测试记录](TestRecords/) · [工作台](Workbench/README.md) · [历史试玩](Play/) |
| 看原始资料、角色研究与审阅区 | [原始资料](Sources/) · [角色研究](CharacterStudio/) · [审阅区](Review/) |

试玩只需现代浏览器。自动检查和本地工作台使用 **Node.js 24** 自带模块，无需安装 npm 包。项目检查命令为 `node --no-warnings tools/check.cjs`。工作台运行时数据保存在各自电脑的 `WorkspaceData/`。

项目原创部分采用 [MIT 许可](LICENSE)。随附的工具和动作参考请查看 [第三方许可清单](THIRD_PARTY.md)。
