# Tornado R13 — 风系龙卷风视觉研究工程

本目录只保留此前被选中的 **R13 风格化龙卷风**。后续厚涂尝试只保留研究出处，不含其工程或图、视频。R13 是独立的视觉样机，不是已注册、已接入正式玩法的技能。

## 入口与完整源码

| 文件 | 作用 |
| --- | --- |
| [R13 原始效果源](tornado_reroute/lead_world/flow_packets_r13.cjs) | 同一原始世界风的入流、主片、剥离细流、玉青/暗青/淡白材料和局部光 |
| [R04 原创短风股形变](tornado_reroute/visual_2d/R04/deform_cels.cjs) | R13 实际调用的三套原创手绘四状态路径；动态直接生成，无外部贴图 |
| [真实小尺度扰动](tornado_reroute/env/microflow.cjs) | 独立的世界空间错时汇流和上升/散出细扰动 |
| [本地重构接入入口](tornado_reroute/lead_world/r13_visual_adapter.cjs) | 非破坏性的便捷接口；R13 原源字节未改 |
| [原始研究实机复演](tornado_reroute/lead_world/motion_r13.cjs) | 同原生 Arena 状态、原相机和原画面上的静音视频生成 |
| [原资产身份](ARCHIVED_R13_IDENTITY.json) | 从封存 R13 包逐字节提取的成员 SHA256 |
| [接入真实原生校验](R13_ADAPTER_VALIDATION.json) | 三组真实起点 0/37/107，30 个原生完整 RGBA 画面逐值通过 |
| [研究资料出处](RESEARCH_SOURCES.md) | 原库正参考及外部成熟研究链接，只有文字 |

以上 R13 主体、短风股及小扰动三个源构成完整运行闭包，不需额外贴图或媒体。原效果代码和原始复演脚本均从已归档版本直接提取。

## 用户本地引擎重构接口

```js
const { createR13Visual } = require('./tornado_reroute/lead_world/r13_visual_adapter.cjs');

// 仅在真实游戏接受该动作时创建一个实例：
const fx = createR13Visual(Arena, {
  center: { x: worldX, y: worldY, z: groundHeight },
  startWorldTick: acceptedState.tick,
  seed: 71,
  dir: 1,
  style: 'glow' // 已看过的 R13 默认视觉
});

// 实际世界时间更新；hitstop 的相同 world tick 自动去重：
fx.advance(state);

// 在原生相机变换内，将这些行与原 actor / prop 行一起按 depth 排序：
const windRows = fx.rows(state);
for (const row of windRows) {
  // 在真正合适的深度顺序中调用 row.paint(ctx)
}
if (fx.finished) {
  // 从视觉实例集合移除
}
```

- `Arena.projected({x,y,z})` 为原引擎投影；`state.tick` 为真实 integer world tick（原 120Hz），`player/targets/map.props` 为现有场景状态，Canvas2D 绘制上下文由用户引擎提供。
- R13 主体使用实际世界点和原投影、角色/道具地面深度插入。独立小流保留原研究的中心相对 .53 投影近似，若本地重构改变相机约定，需重映射这一层。原研究场为 city-07，锚(430,232,0)。不声明任意新地图、复杂多人场或目标设备实时帧率已验。
- 原效果在相对 tick 0 确立，约 55–235 持续，235 停止新生，后续材料自然衰减，360 作为清场生命周期结束。真实原场 100 个入流交接全部世界 XYZ 误差为 0。回放 seek 要重建该视觉实例后按历史推进。
- 可选材料开关：`style:'authored'` 去掉局部压力光；`'full'`/ `'paletteOnly'` 属研究对照。交接主方案只取默认 `'glow'`。
- **此处没有技能 ID、伤害/命中、控制、冷却、移动、玩法注册或生产 UI 绑定。** 用户本地重构正式引擎时自行定义。不要从画幅、外部参考或视觉层推断攻击判定。

## 本地研究复演（可选）

需要用户原项目冻结提交 `32d307ca915a373affee61cc64f7e83457b1b26d`，以及 Node 24.24.0、@napi-rs/canvas 0.1.100（开发机实测）。FFmpeg 7.1.6 只是用于录像编码，不是效果运行依赖。

在此目录安装测试依赖后：

```bash
npm install
ZOMBIEWORLD=/absolute/path/to/ZombieWorld_2.5D node tornado_reroute/lead_world/motion_r13.cjs OUTPUT_NEW_DIRECTORY
ZOMBIEWORLD=/absolute/path/to/ZombieWorld_2.5D node tornado_reroute/lead_world/r13_visual_adapter_test.cjs NEW_VALIDATION.json
```

输出目录必须尚不存在。原生研究适配 `engine/tools/native_depth_adapter.cjs` 只在自己的运行进程里插接画层，不写原项目，不是生产引擎要求。本模块的实际浏览器和目标设备表现未验。

## 许可 / 校验

[源码及研究来源](RESEARCH_SOURCES.md) · [原项目 MIT 许可](LICENSE.original-repo.txt) · [原项目第三方说明](THIRD_PARTY.original-repo.md) · [依赖](package.json) · [所有成员 SHA256](SHA256SUMS)

本目录没有 R20–R22 工程或参考原图、视频、账号、私人网盘链接或密钥。上传/合并正式 GitHub 由仓库维护者另行决定。
