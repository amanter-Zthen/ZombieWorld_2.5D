# 战役接口与内容挂载契约 · v4.1.1

> 资产留存：PRESERVE | 文档角色：INTERFACE_CONTRACT | 设计批准：LOCKED（结构与接口边界） / PROPOSED（候选参数包引用） | 核验状态：CHECKED | 收口修订：v4.1.1（兼容 `v4.1`、`Atlas 4.0.0` 与 `/1` 契约族）

## 一、结构、内容与参数分开批准（A-P0-01）

| 层次 | 谁决定什么 |
| --- | --- |
| 结构 | [关卡循环](../GameSystems/关卡结构与副本循环.md)、[战斗体系](../GameSystems/战斗与成长体系.md)与[五类 JSON 接口](campaign-contracts.schema.json)的身份、门控和事务边界为 `LOCKED`。 |
| 内容 | [层表](../GameSystems/Campaign/layers.json)只登记首部最小骨架，剧本按 `story-episode/1` 独立修订。`narrative_proposal` 允许 `scene_ref: null` 和空奖励、过场列表，`playable_content` 需能解析场景、奖励、过场和费用。留存、批准、核验各自记录，`CHECKED` 不授予上线资格。 |
| 参数 | [量化模型](../GameSystems/Reference/战斗量化模型.md)用 `profile_id: balance-v4.1-proposed`，[魔方演出提案](../Sandbox/技能元素与制作提案.md)用 `profile_id: ui-cube-v1-proposed`，[待决策与制作提案](../Sandbox/00_待决策与留白.md)用 `profile_id: sandbox-decisions-proposed`。三类候选包均属 `PROPOSED` / `OPEN`（未决项须待创作者拍板），由配置显式注入，存档记录版本；缺包时报告缺项，禁止把候选数值静默写成正典常量。 |

## 二、从剧本到引擎（A-P1-01、A-P1-06）

[Atlas](../MapEngine/Atlas.json) 的 `mid_level_maps`、`reserved_world_slots` 管地图与世界锚点。[01A](../StorySkeleton/01A_第1部核心骨架.md) 管节拍和书卷槽。层表按 `layer_id` 取层、按 `instances` 的键取副本。`prerequisites` 仅列局部先后关系，未受约束的同层节点可并行。剧本 `mount.kind` 必须获该层许可，`slot` 对应 `slot_id`，`transit_beat` 挂 `B1-E07` 沿途选做救援或交易，`hub_commission` 挂地图 3 合作期。省略层号时须由锚点唯一定位。`INST-B1-E08` 只完成合作前段，`B1-SLOT-3A` 线索齐备后才播掏物后段并记完 `B1-E08`。

**槽位占位展开与门控归一化**　层表中带 `slot_id` 的节点（如 `INST-B1-SLOT-1A`、`INST-B1-SLOT-3A`）是该书卷槽的逻辑门控占位符，载入期按以下确定性规则归一化（无需修改 `layers.json`）：① `role: climax` 专留给 `layers.json`，插曲剧本仅允许 `required` / `optional`；② 当一个或多个 `playable_content` 剧本挂载至必经槽 `(layer_id, slot_id)` 并含 `required` 副本时，用其 `required` 集合替换该槽位占位符，同时**双向重写**依赖边（展开子节点继承占位符原入边 `prerequisites`；凡原依赖该占位符的下游节点如 `INST-B1-E09` 改为依赖展开后的全部 `required` 集合，或等价以该逻辑槽 ID 作完成别名直至集合全清）；③ 可选槽（`required: false` 如 `B1-SLOT-2A`）及其子节点恒并入 `optional_instance_ids`、永不阻塞 `climax_instance_id`；若必经槽尚无任何 `playable_content` 的 `required` 子副本（空槽或仅有 `optional` 子副本），保留原 `INST-B*-SLOT-*` 作为兜底门控，`optional` 子副本仅并入可选集合；④ `transit_beat` 恒并入 `optional`；`hub_commission` 通过层内 `hub_window`（地图 3 指向 `B1-SLOT-3A`）展开，且禁止声明 `after_beats` 含 `hub_window.beat_id`（`B1-E08` 在线索收束并播掏物后段才记完成）；⑤ `narrative_proposal` 不进入运行时门控。展开后载入校验必须通过四项语义检查：**`INST-*` 全局唯一、全部依赖 ID 可解析、无环、且必经图从所属槽位的正典入口态（如 `B1-SLOT-1A` 对应 `B1-E02` 后的 `K0` 态）可达并守住正典出口锚点**。真实提交的 `playable_content` `EP-*.md` 须绑定仓库内真实存在的场景、过场与已登记道具 ID；[Episodes/README.md](../Content/Episodes/README.md) 中的代码块模板仅作格式示意占位，不作为可加载实装资产校验。

| Story 身份 | [Kinetics 目录](../../Kinetics/catalog.js) 显式绑定 |
| --- | --- |
| `BP-ATK` / `BP-DASH` / `BP-JUMP` | `attack` / `dash` / `jump` |
| `E-04` | `fire`，占一个替换槽。`vortex`、`wings` 为试验路由 |
| 其余 `E-*`、`INST-*`、`ITEM-*`、`EN-*` | 由对应内容表逐项登记小写运行时 ID。未绑定即未接入，禁止从大小写推导或借用其他技能 |

资格逐项取交集。检查 `K ≥ min_tier`、所需剧情节拍、觉醒要求、实得元素、已装备槽与配方，最后按 `DEC-02` 逐项检查 `F3` 解锁。首部默认关闭三元合体。[当前试验](../../Coordination/Dispatch.md) 的 `K1` 觉醒后只开放一条固定双体术短链，三键火系路线保留给开发试验。完整战役 `K1` 设计容量为 1–2 条有限短链。

按实际分支发送 `attack_start → potential_contact → evasion_or_spatial_immune → resolved_damage_or_control → status_applied → mastery_contribution`，局终单发 `attempt_terminal`。每次出招分配唯一 `cast_id`，每次对单目标的接触分配唯一 `hit_id`，同一次接触跨阶段复用，重投不换号。闪避或免疫成功跳过伤控和状态，仍可记有效避险。被动派生段带 `no_recursion: true`，不再驱动被动链。

机制标签限 `tag:armored`、`tag:metal`、`tag:human`、`tag:training`、`tag:invulnerable`、`tag:boss`。金属与护甲分别判断，训练和无敌目标排除出熟练度。地平面 `1.0 m = 40 logical px`（`PROPOSED`），镜头缩放不参与。[双时钟](../../Kinetics/engine.js) 同记 `clock`（输入、连招窗、路由冷却）与 `tick`（场景推进、接触、状态和有效交战窗），各自按模拟频率换秒。战役 `STM` 专管归位，未来短时战斗消耗另立资源。

## 三、载体资格与纯度保护（A-P0-03）

| 字段 | 解释 |
| --- | --- |
| `carrier_id`、`source_kind`、`origin_actor_kind` | `ITEM-*`、来源类型、原生物种（无生物来源用 `none`）。`physical_core` 表示实体核，`human` 永久无此产出。人类携带或加工的外源物资保留原产地。 |
| `energy_class`、`element_components`、`clean_energy` | `clean / elemental / mixed`，分别为纯能、单系无纯能、混合。成分记录 `id`、正数 `E_elem` 和可选关系提示，纯能非负，对应模型 `E_clean`。冰归水账，关系按实选成分复核。 |
| `purity_band`、`allowed_dispositions`、`tutorial_only` | `turbid / coarse / high / ultra` 顺序对应模型 `4.2` 四档。处置为动作 ID 数组，教学布尔值为真时数组为空。 |

按 [RULE-04.3 与 RULE-06.2](../03_创作与游戏铁律.md) 核实能量来源，石髓、冻石、异变体核等可扩充，普通家电零件本身不产异能。仅执行物品授权且满足条件的 `FILTER_CLEAN`、`ABSORB_TARGET`、`FORCE_MIXED` 或封存、交易等处置。定向先剥离冲突，确认强吸才结算真实反噬。外置配方不授予肉身吸收资格。

**纯度与协同**　零元素纯体术 `PT-SYNERGY-PURE-BODY`（`PT-BODY-PURE / APEX`）、单系极纯 `PT-SYNERGY-MONO` 与融洽或物理互补 `PT-SYNERGY-COMP` 都自然产生可见特质，分别表现为体术冲击、单色光晕、双系粒子共振。只读实得账（资格自 `K1` 追踪；`MONO / COMP` 数值增益自 `K3` 激活，`PURE-BODY / APEX` 于 `K5` 合并结算唯一一次），参数见模型第九节。地图 1 `B1-SLOT-1A` 用 `tutorial_only` 演示、警告并拒绝或目睹他人反噬即可完成教学。教学不提交吸收、不改亲和及效率，纯体术全系 `M_elem = 0` 始终成立。

## 四、持久化与十项事务边界（A-P0-04）

| 最小记录 | 持久内容 |
| --- | --- |
| `campaign_meta` | `save_id`、`story_version`、`profile_ids` |
| `progression` | `layer_id`、`cleared_instance_ids`、`optional_open`、`realm_state`（按秘境实例保存预留与枯竭） |
| `narrative_state` | `completed_beats`、`knowledge_facts`（角色 → 事实集合） |
| `player_build` | `tier`、`awakened`、`primary_element_id`（首次定职前为 `null`，与元素账同批原子提交/回滚且锁定后不被后续兼容高总量覆盖）、`acquired_elements`、`G_left`、`G_right`、`M_elem`、`E_eff`、`Aff` |
| `inventory` | `items`、`equipment`、`staged_items`（默认空数组，持久保存满负重通关保底奖与大厅结算暂存匣物品；剧情必需道具保持可取回直至对应节拍消耗其履约） |
| `recovery` | `HP`、`STM`、`companion_cooldowns` |
| `active_attempt` | 局外 `null`。局内存 `attempt_id`、`instance_id`、`return_cost_class`、`entry_snapshot`、`engaged`、`recoil_due`、`pending`（局内变化与未结贡献） |
| `tx_ledger` | `settlements` 存局终结果，`mastery` 存逐战逐通道实得增量 |

通关提交进度、知识和保底奖励，补满生命。败退整局重置，入场资产复原，局内成长只保留有效 `G_right` 增量，归位费用及持续计时另结。

| # | 触发与唯一处理 |
| --- | --- |
| 1 | `SLOT-REALM-01` 拾核只原子预留 `reserved_by: attempt_id`，同实例互斥。持有者通关才随发奖永久枯竭。败退释放本局预留，重试仍可取核。 |
| 2 | `B1-E01` 获 `[SLOT-REALM-00]` 钥匙前失败或退出优先判 `tutorial_restart`，立即重置教学检查点，零体力费、零熟练度、无空间拉回。 |
| 3 | 首次发起或承受敌对动作、被仇恨锁定即置 `engaged = true`，本局不复位。已交战撤退按实际伤势乘可配置系数 `q_quit`（`balance-v4.1-proposed` 候选示例 `0.50`）结算，未交战扣 0；持钥濒死拉回按全额（`q = 1`）结算且优先于退出。 |
| 4 | 局外安全点确认强吸实扣 `HP = max(1, HP - recoil)`，不产生局内账或濒死拉回。 |
| 5 | 强吸自身不置交战。未交战撤退回滚吸收、生命、物品及 `recoil_due`，体力扣款为 0。战败或已交战撤退才连同返程费结清附加项，扣后最低 0。 |
| 6 | [伴宠冷却与休整](../GameSystems/空间契约伴宠系统.md) 保存在 `recovery.companion_cooldowns`，按自然进度延续，败退快照和大厅补给均不重置。 |
| 7 | 仅 `required_instance_ids` 全清解锁 `climax_instance_id`，高潮通关闭合主线层。未打的 `B1-SLOT-2A` 等在本章且未叙事封锁时保留 `optional_open`，选做不持有必经钥匙。`B1-E12` 通关后才接 `B1-E13`，`PET-SIDE-M4A` 独立可选。 |
| 8 | 每层、每个实装副本显式声明 `return_cost_class`（`CH1..CH4`），按副本值入局定档，不从文件名推断。`MID-B1-TRANS` 用 `CH2`，候选距离基准 `95`。 |
| 9 | 前沿入场要求 `STM ≥ frontier_min_stm`，候选门槛 `1`。不足仍可大厅休整，`[SLOT-REALM-00]` 恢复 `HP = HP_max`、`STM = STM_max`。 |
| 10 | `attempt_id` 唯一结算，`(attempt_id, fight_id, channel)` 唯一记熟练度。封存未结战斗后将去重记录、增量、费用、奖励及其落位（含超负重转入 `inventory.staged_items`）、`primary_element_id` 变更、预留和局终状态原子持久化。崩溃恢复时未提交则重放，已提交直接返回原结果。 |

## 五、角色知情与披露（A-P1-05）

`World/` 记录客观事实。台词须说话者知情，玩家可见文本、图鉴、任务名和过场还须满足下表披露门槛。到达节拍只允许有证据的角色通过 `knowledge_delta` 获知。局内暂存，通关提交，败退撤销并恢复可见性。

| 事实 | 陆明与玩家最早可见 | 封锁范围 |
| --- | --- | --- |
| `FACT-OLD-PORT-NUKE` | 首部未指定揭因节拍，保持封存。`B1-E02` 仅见老港焦寂 | 陆明、幸存者推断、广播及地图标签不得确认核击 |
| `FACT-REALM-APEX-CORE` | `B2-E06` 斩杀七阶后终局共鸣 | 首部全员、空间面板、伴宠及加载提示 |
| `FACT-EN-B01-EXISTENCE` | `B1-E12` 深井亲见 | 土皇帝、其日志漫画及此前敌情、选关预览 |
| `FACT-GEN1-SQUAD` | `B1-E12` 成功后，`B1-E13` 壁龛遗物揭晓 | 土皇帝、日志、此前过场和 `S-01` 来源说明 |
| `FACT-CULT-MAIN-SEAT` | `B1-E13` 残损手谕仅指西北，`B2-E01` 才确认总坛 | 土皇帝、流民和前置地图不得给出总坛确址 |
