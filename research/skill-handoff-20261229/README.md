# 技能研究交接：持剑动作与 R13 龙卷风（2026-12-29）

本提交是供维护者在本地审阅和后续重构使用的**独立研究资料**，不注册技能、不修改正式引擎、玩法、命中、碰撞或 main。冻结验证基线：`32d307ca915a373affee61cc64f7e83457b1b26d`。

## 1. 持剑动作
- [重构问题与实证、来源和复现](sword/READ_ME_FIRST.zh.md)：Canvas2D 绘制使用三维骨数据投影，不是实时渲染 3D 网格。源动作根位移与游戏固定根位移不一致是体脚脱节的核心，不应继续单独改脚。
- [完整依赖与哈希](sword/MOTION_ASSET_MANIFEST.json)、[UAL1 来源许可](sword/PROVENANCE_UAL1.txt)、[UAL2 来源许可](sword/PROVENANCE_UAL2.txt)。
- [完整持剑资产包](sword/PACKAGE_PARTS.json)：包含两套 CC0 原始动作 ZIP、提取器、动作数据、源码、实际同输入原速片、对照与验收。由于上传接口单请求大小限制，完整 ZIP 以 3 个二进制原字节分段提交；拉取本目录后运行 `python sword/reassemble.py`，逐段及完整 SHA256 校验后恢复唯一 28,755,941 字节 ZIP。无需额外下载或拼接第三方素材。
- [人体绘制独立对照说明](sword/OPTIONAL_WHOLE_CHARACTER_AB.zh.md)、[可选完整增量包](sword/WHOLE_CHARACTER_CANVAS_2D_AB_INCREMENT.zip)。这是可读性实验，不默认采用；不替代完整动作包。
- A/B 保留原引擎真实根；C 是隔离实验，实际改变世界位移、并不等于原玩法状态。B 招双脚累计滑移从约 32/31U 降至 1.46/1.84U；同靶命中时序保持只是该测试条件，尚须本地复核全方向/碰墙/目标距离。C **不是生产补丁，不要合入正式引擎**。

## 2. 龙卷风
- **仅保留上一版 R13**：[工程目录及入口](wind/r13_project/README.md)、[完整原始效果源码与依赖 ZIP](wind/TORNADO_R13_GITHUB_SOURCE_ONLY_HANDOFF.zip)、[研究出处](wind/r13_project/RESEARCH_SOURCES.md)。该效果为独立视觉样机，不是生产玩法注册。
- 后续厚涂 R20–R22 未采用；仅包含研究链接及结论，绝不提交其工程或媒体。

所有复现依赖、来源许可及哈希见各自文档。第三方公开参考只列出处，未附其原图或视频。本目录中源工程与归档均供审阅，正式引擎由维护者在本地重构。
