# Contributing to ZombieWorld 2.5D

[Project overview](README.md) · [Agent entry](AGENTS.md) · [Workspace manifest](workspaces.json) · [Story navigation](Story/00_导航与协作规范.md) · [Skill authoring](Skills/README.md)

Agents should do the technical work on behalf of the contributor. Begin with a plain-language description of what will change and how the contributor can judge it. A request for advice or a story idea can go straight to [Issues](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new/choose). An issue is optional for a PR.

## Workspaces

Use the published repository as the upstream. Pick a clean directory per assignment. Preserve an existing full checkout and any uncommitted changes. Read `workspaces.json` for the directory lists, checks and task-specific dependencies. Git cone mode includes the root files and the immediate files of parent directories. Keep the whole relative layout when downloading. The commands below use Git on PATH. Use the installed Git executable in an environment with a managed toolchain.

**Story, systems, maps, mixed work or first full review** use the complete tree. It includes both volumes, source material, maps, skills, runtime, compatibility fixtures and archive.

```sh
git clone https://github.com/amanter-Zthen/ZombieWorld_2.5D.git ZombieWorld-Full
cd ZombieWorld-Full
git switch -c story/rescue
node tools/check-project.cjs full
```

**Action, effect and skill production** use the studio workspace. It includes the independent engine, live editor, current system rules, sandbox references and original trial checks. Heavy map imagery and archived character studies stay outside the working tree.

```sh
git clone --filter=blob:none --sparse --single-branch --branch main https://github.com/amanter-Zthen/ZombieWorld_2.5D.git ZombieWorld-Studio
cd ZombieWorld-Studio
git sparse-checkout set --cone Kinetics Skills Lab Workbench Play TestRecords tools Coordination Tech Sources Story/GameSystems Story/Sandbox
git switch -c skill/my-move
node tools/check-project.cjs studio
node tools/skills.cjs
node Kinetics/check.cjs --all
```

**Runtime development** uses a small independent checkout. The legacy street files supply the simulation adapter. Workbench supplies the compatibility bundle entry. TestRecords supplies the small, immutable map-import fixtures. Neither the archive database nor the desktop host needs to be running.

```sh
git clone --filter=blob:none --sparse --single-branch --branch main https://github.com/amanter-Zthen/ZombieWorld_2.5D.git ZombieWorld-Engine
cd ZombieWorld-Engine
git sparse-checkout set --cone Kinetics Lab Skills Workbench tools TestRecords
git switch -c engine/my-change
node tools/check-project.cjs engine
node Kinetics/check.cjs
```

For a broader change in a sparse checkout, use `git sparse-checkout add --cone` with the needed directories or `git sparse-checkout disable` for all files. Rerun the corresponding profile checks. When a host lacks partial clone support, use a normal full clone. Use the selected workspace for the task, keeping edits to the affected source files.

## Dependencies

| Task | Needed | How to check |
| --- | --- | --- |
| Read, write or review narrative | Markdown and UTF-8. Full checkout for editing. | Follow the [owner matrix](Story/00_导航与协作规范.md) and run `node tools/check-project.cjs full` for path, reference, asset and structural checks. |
| Play offline | Browser with Canvas 2D and modern JavaScript | Open [Kinetics/index.html](Kinetics/index.html), then **同步** and select Skills. One-off files can be imported. |
| Automatically discover local files | Node.js 24, browser | Windows [Skills/Open.cmd](Skills/Open.cmd) uses Node on PATH or CITY_NODE. On other platforms run `node Kinetics/desktop.cjs` and visit the displayed loopback address on port 47632. |
| Simulation or PR checks | Node.js 24 with built-in modules | No npm installation. `node tools/skills.cjs` checks the shared graph. `node Kinetics/check.cjs --all` adds the original trials and database tests. |
| Legacy comparison and saved runs | Node.js 24 with built-in SQLite | [Workbench](Workbench/README.md) on port 47631. Historical [Lab](Lab/README.md) dependencies and research links are in [the original catalog](Workbench/library/catalog.json). |
| Read maps | Existing JPEG and PNG files plus [Atlas](Story/MapEngine/Atlas.json) | All six images are checked in. The ordinary studio needs no GIS or Python installation. |
| Regenerate map layers | Tested with Python 3.11 and Pillow 13.0.0, plus regular and bold CJK fonts | [Map production](Story/MapEngine/地图生产与切片规范.md) and [compositor](Story/MapEngine/Assets/render_gis_layers.py). Set ZW_FONT_REG and ZW_FONT_BOLD to font paths if needed. Regenerate in a scratch copy, compare the four outputs and keep the two locked bases byte-identical. |
| Rebuild the historical character study only | [Locked Python environment](CharacterStudio/requirements.lock.txt) | See [source pins](CharacterStudio/sources.lock.json) and [component notices](THIRD_PARTY.md). |

A new dependency needs its purpose, version, license, installation steps, offline implications and a matching update to the appropriate manifest. External research links are optional references.

## Story PR

1. Read the [rules](Story/03_创作与游戏铁律.md), [source ownership and workflow](Story/00_导航与协作规范.md), relevant volume and [character records](Story/StorySkeleton/人物与阵营档案.md). Check the [world clock](Story/World/00_全球时钟与共同事件.md), regional history, [Atlas](Story/MapEngine/Atlas.json), and affected [systems](Story/GameSystems/). Give the author the scene before and after the change, its stable IDs and any spoiler risk.
2. For an optional encounter, find a free `EP-*` identifier and create one file such as `Story/Content/Episodes/EP-RESCUE.md`. Link an existing B1-SLOT or B2-SLOT. The MID-B1-TRANS / B1-E07 corridor permits optional rescue and trading events. Describe the entry, what the player can skip, exit, character knowledge and conditions that leave the main path intact. Use the closest existing slots and preserve the locked route.
3. For a main event, faction, map or system change, edit only the source that owns that fact and reference it by ID. Use the navigation document's dependency order and coordinate with other owners. Keep proposals in [Sandbox](Story/Sandbox/00_待决策与留白.md). Preserve retention, design approval and verification separately. CHECKED and PRESERVE alone do not make a proposal LOCKED. Record a creator decision and update the affected owners and links before resolving only the approved scope.
4. Run the full structural check. Compare the relevant story and gameplay facts manually. For cross-file narrative changes, proposal promotions or a story version lock, follow the independent read-only GPT-6.3 High review step in the story guide. Include its result, or mark it pending for the maintainer. Automated checks cover files and references, not narrative approval.
5. In the PR include the changed scene, upstream and downstream IDs, affected gameplay, protected boundaries, review state and decisions requested. A prose-only PR can mark playtesting inapplicable. Map changes should describe the affected slice and spoiler restrictions.

## Skill PR

Use the [skill contract](Skills/README.md) for the current project tree. Work in the ignored Skills/Local area. Use `node tools/skills.cjs --local` to check draft versions. Submit only the selected shared files under Skills/Packs. A single motion or effect file can serve multiple skills. Report the consumers, timing, input sequence, visual source and recovery back to normal movement. Test the skill's addition, removal and replay. The three live bindings and the five design families in RULE-15 have separate roles. Keep balance proposals separate from contact and motion tests.

## Submit

Use short topic branches. Keep the upstream main branch as the comparison base. If the contributor lacks write access, use [their fork](https://github.com/amanter-Zthen/ZombieWorld_2.5D/fork) and push the branch there. Have the agent check the remote and identity, stage only the intended files, and show the contributor a concise preview. For example, for the optional encounter above, after creating the file and completing the checks, run from the repository root.

```sh
git status --short
git add -- Story/Content/Episodes/EP-RESCUE.md
git diff --cached --stat
git diff --cached
git commit -m "Propose an optional rescue along B1-E07"
```

After authorization, push the topic branch to the contributor's writable remote. Open [Compare](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare) with base `amanter-Zthen/ZombieWorld_2.5D:main` and the contributor's branch as head. Fill the applicable parts of the [PR template](.github/pull_request_template.md). Link related issues, list actual checks and identify open decisions. The creator reviews and merges.

Return the PR URL and a short test or reading path in the contributor's language. With local Git but no write access, use `git format-patch -1 --stdout` after a focused commit, or `git diff --cached --binary` before committing, to provide the patch. With read-only web access, supply a proposed file and PR text. Keep local state, trial files and credentials out of submissions.
