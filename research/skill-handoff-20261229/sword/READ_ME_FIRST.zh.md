# 持剑技能资产 / 全身运动接口接续
## 一句话结论
当前角色不是实时渲染三维网格。作者CC0三维骨数据经过本项目的2.5D正交投影，最终由Canvas画二维粗线、椭圆、分层色块；真实游戏引擎控制世界根、碰撞、命中。旧模型的步态和逐脚修正分属独立流程。角色跑动时脚可能额外跺步；三连第二式原源是脚下低伏、近原地的转身动作，而原引擎每刀真实向前25.2367U，旧逐脚IK不可能同时保持原重心、支撑脚、固定世界根。仅修旧脚锁或换鞋图无法消除。

## 可信正反证（均真实原Node，不是概念视频）
录像均960×540，游戏120Hz每2tick采样60fps，无声，同784clock输入，3次实际命中311/356/401，真实run/stop、三连、恢复、再行、dash、末停。见 MOTION_CONTRACT_R01_COLD.json。
A SOURCE_WHOLE_BODY_RAW：源全身姿、无逐脚IK，原引擎根 unchanged。B SINGLE_BODY_ROOT_FIXED_GAME：同源、同state、允许全身共同微移最多3.5U，仍无独立脚控制。A/B state SHA ec2278b611c4ab4c3b1192286997ce7b70423077809eafc4b3496d2fbbca8ecc。
C SINGLE_BODY_ROOT_AUTHORED_GAME_EXPERIMENT：只在隔离Node内存用同原trial-delivery.js文本试一个普通攻击variant root delta合同，仍调用原W.move/碰撞/命中。不是画面平移假装游戏，也不是正式引擎修改。C state SHA e9c6f6630b6cda5cc50d21f44e6af39037299981fff7079ee7da717e0211d8a9，实际位移改变。三刀东向测段A/B/C真实25/25/25U；C实位移19.44/−1.25/34.55U。真B源两脚连续支撑43个间隔，A累计滑32.07/30.58U，B32.00/30.50U，C1.46/1.84U。C只证明源根一致性会修复主要冲突，三击真命中仍在是本局靶位结果，不是保证所有方向、距离、攻击距离、碰墙、敌人反应与原版本相同。正式仓HEAD32d307ca915a373affee61cc64f7e83457b1b26d不动，C仅诊断，禁止自动合入。
旧Coherent R01的真实录像与接地独立对照放在同包；虽然旧末站脚锁修了，B实际脚偏源20.63U、伸缩残差10.44U、走路源步相额外强插脚，这一方案不是新正确方向。

## 给本地引擎重构者：最小接口，而非一份强行merge的补丁
1. 正式运动层提供已发生的每tick ground delta、实际速度（碰撞后）、朝向、地面高度、运动/动作ID、cast/variant、本帧动作phase、真实命中事件。区分world坐标、屏幕2.5D投影和模型local坐标；现y方向压缩.53却与x同屏幕位移速度，旧步相没有换算。逆基准匹配相位的A/B诊断改善但N起步/转身还有滑，不冒称全向完成。
2. 动作资产一次导入原骨、真实root curve、source时间、左右支撑与离地marker、可打断/转场点、挂点、视觉剑/FX事件；统一一次时间采样。所有骨位置共享一个根，转场按支撑marker或根距离；看动作是否应该有位移，再选择以动作根曲线驱动真引擎，或另选适应固定gameplay位移的动作，不能每招套同根曲线。
3. 独立视觉层拥有一个完整PosePacket：root、hip、各关节、support/contact标记、武器握点/面向、同真实事件clock。若需要重定向，应由根/骨盆/步幅协调后解IK，不是肩髋定住单独强拉足端；每tick仅一次，重绘同一snapshot不重复推进。由唯一2D投影生成身体、装备、刀光，深度与遮挡读同一packet。
4. 明确区分局部显示根校正和真实可碰撞world root。实验C改世界行程，会影响玩法；正式重构需自行决定。提测至少走、骤停、四/八向转弯、同键快连/迟连、冲刺、真实命空/不同靶距、硬墙截断、暂停/重复draw/replay；画面足接地、源骨重心、武器握点、碰撞和实际输入/命中时序分别核。无真实输入的“逐帧像游戏”不能代替实际。
5. 如需改正式引擎，建议新增可选variant per-clip root curve接口（初始默认旧root），一处集中处理真实move/collision correction，保留已有序列/命中业务。制作管线采用合法源动画→源骨和root/markers清晰提取→审批可视比例与挂点→动作图表→固定root或来源root真实反证→2D呈现→可回放验收。暂无必要把整项目改成3D网格渲染。

## 来源与授权（见两份原许可、原ZIP，均CC0）
Quaternius UAL1 Standard 2025-03-25 https://quaternius.com/packs/universalanimationlibrary.html ，作者发布 https://opengameart.org/content/universal-animation-library 。AUTHOR_UAL1_STANDARD.zip SHA 18ff1a7215f4852b320203e8aaf02a1578b5c8eef9027fbaedfcedc7b85a3ac2，原GLB SHA 1b7bf67866360665426bb99e4c71bd619f19b408453c24e30f0c3071601eee5c；Idle_Loop、Walk_Loop、Walk_Formal_Loop、Jog_Fwd_Loop、Sprint_Loop等。
Quaternius UAL2 Standard 2026-01-23 https://quaternius.com/packs/universalanimationlibrary2.html ，作者发布 https://opengameart.org/content/universal-animation-library-2 。AUTHOR_UAL2_STANDARD.zip SHA ec0e40d6d78fe9aaad59e322f40865a8675c22f0745e291622e54520391a9217，GLB SHA 0815dd05531cae9bc313fc9c0ba81330bc72f8e19ec45f73738e74ddc5796a43；Sword_Regular_Combo、A/B_Rec，来源骨无剑道具。本项目保持原游戏虚构剑，自定可视掌握点与刃朝面。
成熟实现参考而非复制：Epic Anim Sync Groups https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-sync-groups-in-unreal-engine ；Pose Warping https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine ；Lyra动画 https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-in-lyra-sample-game-in-unreal-engine ；Spine IK https://en.esotericsoftware.com/spine-ik-constraints 及约束顺序 https://en.esotericsoftware.com/spine-constraints ；Godot完整二维逐帧 https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html 。这些原资料支持动作根/步相/髋与2D可编辑工作流，不表示本项目使用这些引擎或共享商业动画。

## 恢复
解包保持 Wind_VFX_Lab_20261228 目录关系。游戏原仓commit 32d307ca915a373affee61cc64f7e83457b1b26d（MIT，许可随附），本包不复制/修改正式仓源码；指向该repo的环境变量 ZOMBIEWORLD=原checkout绝对路径。依赖 Node v24.24.0、@napi-rs/canvas 0.1.100、ffmpeg 7.1.6；重新提取原GLB需Python numpy scipy（已存在，不下载安装）。原源JSON现成，提取器及两个原zip可完全重提。根目录相对路径不可扁平合并。
- 用户既有可实际技能/姿态/刀光候选：sweep_reroute/engine/sword_coherent_r01/full_sequence.cjs。只在新空输出副本执行，ffmpeg -n禁止覆盖旧片；compare_cold.cjs复现旧末站故障。
- 本次三组对照：sweep_reroute/engine/sword_motion_contract_r01/compare_real.cjs；engine_motion_experiment.cjs是有界临时内存实验，不是正式PR范围/引擎源文件补丁，不自动开启正式游戏。presentation.cjs负责一次完整动作采样与绑定；body_motion.cjs负责完全原源或唯一共同显示根，绝无逐足独立IK；旧Coherent contact_pose只作历史反证。
- 共享刀光/面罩/手剑附件：visual3d/sword_cel_sync_r05/sync_trail.cjs，visual3d/character_skin_jog_final/skin.cjs，engine/recovery_r05/recovery_clock.cjs；原生真fixture engine/tools/native_fixture.cjs。文件角色及SHA另见 manifest。
- 重建来源：分别在 sword_ual2_r03 运行 python extract_ual2.py，在 sword_loco_r01 运行 python extract_locomotion.py，原zip位于对应相邻slot；前者source clip root保留在excludedRoot，不要丢掉这一承重数据。
