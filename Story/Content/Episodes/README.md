# Content/Episodes · 单文件剧本与副本扩展指南（`story-episode/1`）

> **欢迎写故事！** 这里是 `ZombieWorld_2.5D` 的零阻力剧情与副本扩写区。  
> **核心约定**：贡献者只需在本目录新建**单个 `EP-*.md` 文件**即可提交剧情提案或可玩副本，**无需修改 `01A` / `01B` 主线骨架或任何中央总表**。我们只守几条防穿帮硬护栏，其余叙事节奏、人物细节、战斗巧思与悬念编排全部留给你自由发挥。
>
> **相关契约与参考**：[Contracts/README.md](../../Contracts/README.md) · [campaign-contracts.schema.json](../../Contracts/campaign-contracts.schema.json) · [Campaign/layers.json](../../GameSystems/Campaign/layers.json) · [关卡结构与副本循环.md](../../GameSystems/关卡结构与副本循环.md) · [03_创作与游戏铁律.md](../../03_创作与游戏铁律.md)

---

## 一、3 种合法挂载方式（`mount.kind`）

所有 `EP-*.md` 均通过头部 `mount.kind` 声明挂接位置（字段规范与合法锚点列表见 [campaign-contracts.schema.json](../../Contracts/campaign-contracts.schema.json) 与 [Campaign/layers.json](../../GameSystems/Campaign/layers.json)）：

| `mount.kind` | 适用范围 | 典型锚点（`mid_id` ＋ `slot_id` / `beat_id`） | 简明说明 |
| :--- | :--- | :--- | :--- |
| **`slot`** | 书卷预留层/副本空槽 | `B1-SLOT-1A` / `2A` / `2B` / `3A` / `4A`<br>`B2-SLOT-2A..2C` | 挂载为对应中级地图内的**层（`LAYER-*`）或一次性推进副本（`INST-*`）**。地图 1–2 严禁改为可步行安全屋或游离支线；隐藏硬核槽（如 `B1-SLOT-2A`）设 `role: optional` 不锁主线。 |
| **`transit_beat`** | 北上过渡带沿途短关 | `mid_id: MID-B1-TRANS` · `beat_id: B1-E07`<br>（`layer_id: LAYER-B1TRANS-01`） | 在盆地散落营地线性推进途中按需插播的**救援、交易或夜袭短关**；副本 `role` 强制为 `optional`、可跳过，不改锁定北上主线。 |
| **`hub_commission`** | 授权自由步行主城外派委托 | `mid_id: MID-B1-03`（地图 3 城主府/难民区）<br>第 2 部：`mid_id: MID-B2-02`（中央秩序控制区，`LOC-ORDER-CORE`）<br>`mid_id: MID-B2-04`（巨树之城，`SLOT-CITY-TREE-01`） | 在授权步行主城区接取线索或委托，发车至外围一次性副本，打完回城收束线索。第 2 部两处主城目前仅接受叙事提案（`narrative_proposal`），待 `layers.json` 登记对应层并开放 `hub_commission` 挂载后，方可接入可玩副本。 |

---

## 二、2 档就绪度（`readiness`）——故事创作者零门槛

* **`narrative_proposal`（叙事提案稿 · 零门槛推荐起步）**：只需写清头部挂载锚点、剧情正文、对白草稿与红线自检即可提交评审；**允许 `scene_ref: null`**、空 `reward_refs` / `cutscene_refs`，无需先做地图切片或配置表，后续由玩法/程序组接力绑定。
* **`playable_content`（可玩实装稿 · 引擎直读）**：全部 `scene_ref`、`reward_refs`、`cutscene_refs` 及 `return_cost_class`（`CH1`–`CH4`）均已绑定仓库内真实存在的场景/过场文件与已登记道具 ID，可直接通过 [campaign-contracts.schema.json](../../Contracts/campaign-contracts.schema.json) 校验并注入运行时。插曲副本 `role` 仅允许 `required` 或 `optional`（`climax` 专留给 [Campaign/layers.json](../../GameSystems/Campaign/layers.json)）；挂载至 `(layer_id, slot_id)` 时，其 `role: required` 副本在载入期双向替换展开对应 `INST-B*-SLOT-*` 门控占位符（须保持从该槽位正典入口态可达；`role: optional` 并入可选集合，**无需修改 `layers.json`**；完整归一化规则见 [Contracts/README.md](../../Contracts/README.md) 第二节）。

---

## 三、写前 30 秒硬护栏自检（只守红线，不绑手脚）

1. **地图 1–2 独狼节奏**：`MID-B1-01` 与 `MID-B1-02` **零可步行安全屋、零小箱庭中枢、零游离跑腿支线**（对话走副本起止漫画帧）；地图 1 额外严守 **ZERO 战斗植物**（`[RULE-08.3]`）。
2. **全流派无卡关 & 纯体术零污染**：严禁让任何玩家自选元素成为唯一解法或硬门槛（`[RULE-12.4]`）；必须保证**零元素纯体术（`M_elem = 0`）**可独立通关，无强制元素吸收或单一元素门槛，教学类剧情用 `tutorial_only` 载体演示或预警，不可强行向玩家肉身写入元素账。
3. **世界观与信息隔离底线**：**严禁杀人类挖取实体能量核心**（`[RULE-06.2]`）；主角陆明冷峻果决但**绝不作恶**（`[RULE-12.2]`）；去短剧化、做大于说（`[RULE-12.1]`）；严守 [Contracts/README.md](../../Contracts/README.md) 第五节知情边界（第 1 部绝不泄露 `FACT-REALM-APEX-CORE`，`B1-E13` 之前绝不剧透 `FACT-GEN1-SQUAD` 与 `S-01`）。

---

## 四、直接复制开写：2 套 `story-episode/1` 极简模板

### 模板 A：`EP-RESCUE`（`transit_beat` · `narrative_proposal` · 可选可跳过）

> 适合只想先写一段利落末世救援/交易小故事的创作者（提案阶段允许 `scene_ref: null`，转实装 `playable_content` 时再补绑场景与 `return_cost_class: CH2`）。

```markdown
---
schema: story-episode/1
id: EP-RESCUE
revision: 1
readiness: narrative_proposal
status:
  retention: PRESERVE
  approval: PROPOSED
  verification: UNVERIFIED
mount:
  kind: transit_beat
  mid_id: MID-B1-TRANS
  beat_id: B1-E07
  layer_id: LAYER-B1TRANS-01
entry:
  min_tier: K4
  after_beats: ["B1-E06"]
instances:
  - id: INST-B1TRANS-RESCUE-01
    role: optional
    scene_ref: null
    reward_refs: []
    cutscene_refs: []
knowledge_delta: []
skip:
  allowed: true
  fallback: "跳过不阻塞进入 MID-B1-03 主线"
rule_refs: ["RULE-01.5", "RULE-06.2", "RULE-12.1", "RULE-12.2", "RULE-12.4"]
---

# EP-RESCUE｜断桥雨夜的油罐车残垒

## 一、简明梗概（给策划与美术看）
出北岭断峡北行途经一处被游荡尸群围堵的高速服务区油罐车残垒。陆明顺手斩断缺口、护住仅存的几名伤员与拖车队，顺口听见他们反复念叨东北方“老铁道枢纽大难民区从没被尸潮攻过城”的怪谈——既强化过渡带的惨烈对照，又自然埋下地图 3 的悬念。

## 二、起止过场与战斗节拍
1. **入场漫画帧（2–3 格）**：雨夜车灯扫过倾翻油罐，民兵拉栓卡壳，尸群扑上护栏。
2. **一次性短关战斗（1–2 波）**：常规夜袭尸潮＋1 只高韧骨甲先锋；场景散布可破补给箱回血，纯体术与任意元素构筑均可直推。
3. **结算漫画帧（2 格）**：伤员递来一袋纯净无属性碎晶作谢礼，提及大难民区传闻；陆明不多寒暄，收物继续北上。
```

---

### 模板 B：`EP-M01-LAYER-SAMPLE`（`slot` · `playable_content` · 格式示意样本）

> **格式示意说明**：本模板演示已绑定资源的 `playable_content` 实装稿结构与地图 1 强护栏；其中的 `scene_ref`、`reward_refs` 与 `cutscene_refs` 均为**尚未落盘的示意占位路径/ID**（正式新建 `EP-*.md` 实装稿时须替换为仓库内真实存在的 `Field/Encounters/*.json`、过场文件与已登记道具 ID）。载入运行时后，`INST-B1M1-1A-COLD` 将按 [Contracts/README.md](../../Contracts/README.md) 槽位占位展开规则自动替换 `LAYER-B1M1-02` 的 `INST-B1-SLOT-1A` 门控（因 `B1-E02` 结束时尚为 `K0`，而首次破入 `K1` 在 `B1-SLOT-1A` 内完成，故槽内首个必经入口保持 `min_tier: K0` 以保证主线绝对可达）。

```markdown
---
schema: story-episode/1
id: EP-M01-LAYER-SAMPLE
revision: 1
readiness: playable_content
status:
  retention: PRESERVE
  approval: PROPOSED
  verification: UNVERIFIED
mount:
  kind: slot
  mid_id: MID-B1-01
  slot_id: B1-SLOT-1A
  layer_id: LAYER-B1M1-02
entry:
  min_tier: K0
  after_beats: ["B1-E02"]
instances:
  - id: INST-B1M1-1A-COLD
    role: required
    return_cost_class: CH1
    scene_ref: "Field/Encounters/m01_cold_storage_alley.json"
    reward_refs: ["ITEM-PURE-K1-CLEAN", "ITEM-M01-COLDSTONE"]
    cutscene_refs:
      - "cutscenes/m01_cold_storage_intro.json"
      - "cutscenes/m01_cold_storage_outro.json"
knowledge_delta: []
skip:
  allowed: false
  fallback: "本副本属 B1-SLOT-1A 层内必经一次性推进副本"
rule_refs: ["RULE-01.5", "RULE-04.3", "RULE-06.2", "RULE-08.3", "RULE-12.2", "RULE-12.4"]
---

# EP-M01-LAYER-SAMPLE｜滨海冷库异响与破阶前夜

## 一、层内定位与地图 1 强护栏提醒
* 归属 `MID-B1-01`（孤城）`LAYER-B1M1-02` / `B1-SLOT-1A` 一次性推进副本；通关即永久闭合，推进本层高潮门控。
* **地图 1–2 必检红线**：全程 **ZERO 可步行安全屋**、**ZERO 游离跑腿支线**、地图 1 **ZERO 战斗植物**；战后所有过滤吸收与整备均在动态大厅 UI 完成。

## 二、实战与纯体术零污染设计
1. **载体写实**：奖励使用写实冷库冻石载体（绝不附着于普通家电部件）与无属性纯净能源。
2. **纯体术 `M_elem = 0` 安全**：若本副本承接「跨大类/相克强吸反噬」教学提醒，须使用 `tutorial_only: true` 载体演示、残痕日志或大厅过滤面板预警交付，**绝不强迫向陆明肉身写入任何元素账 `M_elem`**，完整保留零元素纯体术（`PT-BODY-PURE` / `PT-SYNERGY-PURE-BODY`）资格。
3. **结算与防刷兜底**：通关发放确定性保底素材（超出物理负重自动暂存大厅结算暂存匣，不绕过战内写实负重）；战败触发蓝空间拉回时副本 100% 重置、新拾取物清零、唯一保留右槽 `G_right` 熟练度增量。
```

---

## 五、提交就这么简单

1. 按上面模板在 `Story/Content/Episodes/` 新建 `EP-<简短英文大写代号>.md`；
2. 提案稿（`narrative_proposal`）可直接评审；实装稿（`playable_content`）对照 [campaign-contracts.schema.json](../../Contracts/campaign-contracts.schema.json) 核验字段与 ID 即可接入；
3. **不用动 `01A` / `01B` 或任何中央清单**——写完就能直接评审与接入！
