# 整角色二维连贯绘制 A/B 研究增量（供本地引擎重构）
**不是直接采用外观。** 两套真实运动输入固定时的整身显示对照，不是完整引擎安装包。原项目 HEAD 32d307ca915a373affee61cc64f7e83457b1b26d 未修改。
## 实际验证
A：Coherent R01 原真实完整输入784 tick，真命中311/356/401。仅把原Canvas独立圆线骨段改成单肢连续暗底/白色面板及连续躯干颈连接，原有大眼罩、配色、单刀绑定、脚接地点保持。实际减少珠节和腿断感，尤其侧跑、北背、第三击后；但角色更像白色太空服，原机械装甲辨识性有所损失。跺脚/实际根与脚契合不能靠绘制解决。
B：arms 新 sword_motion_contract_r01 的 shared 策略、固定原游戏真实输入和根；完全相同整身绘制源码。对比旧角色和连续皮肤时，宽步连接感有所改善；白太空服问题仍存在，**不能称正式皮肤已过，不作为默认。** 不含 arms 的改游戏根实验C，该证据由arms另交。必须联合真运动契约，不靠画鞋或位图掩盖。
A/B各784条notes、events、stateSHA分别与其原绘制基线逐值相等；状态SHA均 ec2278b611c4ab4c3b1192286997ce7b70423077809eafc4b3496d2fbbca8ecc。两张接触板每小组左原绘制/右整身；主片960×540，60fps/351帧/5.85秒，无音乐。
## 依赖及回接
解包A=wholebody_cel_r01、B=wholebody_cel_motion_r02，放原共享lab sweep_reroute/visual3d/ 下，每目录 node render.cjs 可复跑。见DEPENDENCY_SHA256.txt。现有本地重构后只取whole_skin.cjs的绘图函数及姿态契约，不当独立游戏或擅改根。
- 原仓 Arena/samples/performance.js 提供frame、body、projection和draw；隔离overlay读取并守原marker，保留原performance查询。A,repo,canvas,sha来自共享lab engine/tools/native_fixture.cjs。服务端复跑用@napi-rs/canvas；浏览器映射标准CanvasRenderingContext2D，不增加WebGL或安装依赖。
- M.install/A.query、M.create、R.frame/withFrame获得真实pose.__UALRig与source body。刀共用P.query.saber和原投影、depth adapter；sync_trail.cjs读取近期真实blade，配实际时钟/真实命中。
- 本地需统一输出单一可见全身骨姿（根、髋、左右脚踝/趾、肘、掌与朝向），角色pose、grip/depth、实际命中FX在同一tick。脚接触为源姿与游戏root共享契约，不可无限锁定位移补画；停止、转换、连续攻击、冲刺应有统一释放条件。预渲染sprite若采用，须同anchor和武器前后层，处理实际中断和任意朝向，不替代真实逻辑。
## 一手参照
- Dead Cells Thomas Vasseur本人：3D骨出PNG+法线、低分cel，不等同直接3D比例搬游戏 https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-
- Hades 1开发者说明预渲染方向数 https://steamcommunity.com/app/1145360/discussions/0/1864993755183591660/ ；Hades II核心程序员明确实时3D带来连续转向/lean过渡 https://www.digipen.edu/showcase/news/hades-2-graphic-programmer 。方向图集并非自动解决连续运动。
- Guilty Gear Xrd制作演讲第29页：美术逐关键帧调整骨形和投影，不机械保持3D刚体 https://media.gdcvault.com/gdc2015/presentations/Motomura_Junya_GuiltyGearXrd.pdf#page=29
- Raymond Schlitter本人3/4视角走跑实际48帧GIF，走4姿、跑8姿/更大步幅，不仅快播 https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites 。保小屏大头身份。本包不含任何第三方视频、GIF、模型。
- Spine作者关于Canvas默认无mesh支持与实验triangle选项 https://esotericsoftware.com/forum/d/17607-spine-character-works-with-webgl-and-not-canvas ；Cocos有Spine组件 https://docs.cocos.com/creator/3.8/api/en/ ，并非现Canvas小游戏已能运行，未实测不承诺。
- 动作输入母库 Quaternius UAL1/UAL2 CC0，https://quaternius.com/packs/universalanimationlibrary.html 和 https://quaternius.com/packs/universalanimationlibrary2.html 。原包许可和实际提取数据由arms交接，不在此重复。whole_skin.cjs是此次原创。
## 三条路线
1) 完整二维绘制/连贯2D蒙皮：先保“完整一套姿态、同绘画层、同根和武器”接口，继续装甲细节；本次白太空服非最终。
2) 离线整角色PNG sprites：可作小屏稳定性/资源预算对照；例96×96×4B×30帧×6秒×8方向约50.6MiB未压缩像素（数量级，不是运行内存/包体实测）。需分动作、方向、过渡、武器层、缓存、设备测试。
3) 外部3D runtime或Spine/WebGL：成熟作品可做，目前项目未证明必须引入。现Canvas＋统一动作接口先解决根因；是否改引擎由用户本地工程选择。
