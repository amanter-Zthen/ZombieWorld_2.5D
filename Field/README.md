# Linjiang playtest sources

**Current entry · [Arena](../Arena/README.md)** reads [Maps](Maps/), [Enemies](Enemies/) and [Encounters](Encounters/) through the [Arena field reader](../Arena/content/field.js). Start [Open.cmd](../Skills/Open.cmd) for the local files. Choose a map in **场景**, then **放置** and click an open spot. The desktop checks for edits and waits for you to apply them. Opening Arena directly from disk uses its built-in snapshots.

**Tags and shared files.** Define Arena traits in [tags.js](../Arena/content/tags.js) and switch them on a selected mannequin in **场景**. Use `0` for off and `1` for on. Shared Field JSON follows the source formats below. The archived reader rejects extra fields, including a `tags` property. Run `node tools/check-project.cjs engine` after edits. The following controls and compiler notes apply to archived Kinetics and Workbench trials.

## Archived street controls

Use [the street](../Kinetics/index.html) with **地图与敌人**. The desktop launcher and the workbench scan this directory every three seconds. Use **刷新目录** for a manual check. When opening the HTML from disk, use **选择 Field 文件夹** and select this entire directory. Select it again to read edits. Neither path writes to the source tree.

## Try one change

1. Select **07** under **编号地图** and press **载入地图**. This is the six-target City 07 training fixture. Its number is a display label. Story maps and their approval status remain independent.
2. Load **开阔直道** under **实验布局**. The new spawn is at `210,232`. Choose **清空人偶**, select **训练人偶**, press **放置** and click the street just ahead of the player. **按坐标操作** also accepts a precise position such as `246,232`. Try attack with **2**. Observe the hit counter and recoil.
3. **移除** acts on a visible mannequin. **R** retries the current arrangement. **恢复初始** restores the placements from the applied version. **返回常规街区** restores the regular street and its previous layout controls. Each accepted map or placement edit starts a fresh attempt with the current kit. Use **F9** first to save a take worth keeping.

Source changes only refresh the available choices. Press **载入地图** to apply the new files and replace any temporary placements. An invalid scan or placement preserves the live test. Reloading the page discards the temporary scene. An explicitly saved recording includes its initial scene. An ordinary skill preset stays independent of it.

## Source ownership

| Directory | One file owns | Examples |
| --- | --- | --- |
| [Maps](Maps/) | `street-map/1` with stable ID, display name, category and geometry. The numbered group uses a two-digit string. | [City fixture](Maps/city-07.json) · [Open lane](Maps/open-lane.json) |
| [Enemies](Enemies/) | `street-enemy/1` with a reusable prototype ID, name, visual ID and collision radius. The first adapter supports `city-target` at radius 10 with the stock hit reactions. | [Training mannequin](Enemies/training-dummy.json) |
| [Encounters](Encounters/) | `street-encounter/1` with one initial setup per map. Each ordered placement has its own ID, an `enemyId` and ground coordinates. An empty list starts without targets. | [City formation](Encounters/city-07-targets.json) · [Lane formation](Encounters/open-lane-targets.json) |

Add an experiment by copying the open-lane map and encounter. Give both files new IDs, change the encounter's `mapId` to the new map ID and edit the geometry and positions independently. Keep entries directly inside the three directories. Use UTF-8 JSON. Source IDs begin with a lowercase ASCII letter and allow up to 48 characters including lowercase letters, digits, hyphens and underscores. Within a scene, prop and placement IDs must be unique. Keep existing IDs when renaming a label or reordering a file.

The background is the shared 800 × 450 street. Bounds and prop sizes follow [the stage](../Lab/stage.js). Ground coordinates refer to the player or enemy's feet and the upper left of each obstacle. Allow at least 20 pixels between spawn and mannequins or between two mannequins. Keep their collision circles clear of obstacles and bounds. Limit each map to 64 props and 64 enemies. The reader accepts up to 256 files, 128 KiB each and 8 MiB in total.

The [compiler](../Kinetics/field.js) resolves `city-original` to a copy of the original geometry. The [simulator](../Kinetics/city-port.js) uses only the ordered placements for a Field scene. [Recordings](../Kinetics/tape.js) carry the resolved geometry and enemy definitions and can be replayed without rescanning. The legacy layout editor still owns the single-target `city-lab/1` format. Return to the regular street before using it.

Run `node Kinetics/field-data-test.cjs` after content edits and `node Kinetics/check.cjs` for movement, contact and replay coverage. See [workspace setup](../CONTRIBUTING.md#workspaces) for the engine and studio profiles.
