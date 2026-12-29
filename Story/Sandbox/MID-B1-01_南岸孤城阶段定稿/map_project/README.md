# 第一章南岸孤城 · 空间规划示意图工程

> **定位说明**：本目录产出为**剧情构建与动线推演用空间示意图**，并非最终游戏实装地图（最终实装地图留待后续专项精制）。

本目录收录第一章南岸孤城规划示意图的完整可复现工程文件：

* `generate_layout_blueprint.py`：生成程序控图分区蓝图 `layout_guide_v3_zoned.png`（锁定 5–6 km 海岸线、沉川大河、不对称斜塌残桥及四大地标绝对距离）。
* `layout_guide_v3_zoned.png`：程序控图蓝图成品。
* `ch1_coastal_city_base_realistic.jpg`：结合分区蓝图、真实东亚港城航拍与固定分区提示词生成的写实无字底图。
* `render_map_overlay.py`：在写实底图上叠加分区圈、战术路线与中文标注的 Pillow 脚本（可随时修改文案或坐标重新生成）。
* `第一章_南岸孤城写实定稿规划图.png`：最终带标注成品图。

## 本地重新渲染

```bash
pip install pillow
python3 generate_layout_blueprint.py
python3 render_map_overlay.py
```
