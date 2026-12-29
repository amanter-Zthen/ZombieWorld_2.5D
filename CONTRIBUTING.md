# Contributing to ZombieWorld 2.5D

Every role uses the [current workflow](Coordination/References/README.md). Carry useful findings with the change, including the original source, the lesson and its exact destination. The agent records this during normal work and traces reported defects back to that record. Ordinary use can be documented without asking the creator for a verdict.

For skills, actions and effects, start with the [reference and redraw guide](Arena/content/references/README.md). Check the current preferred examples before authoring and include the changed sources, affected moves and reference refresh with your submission.

[Project overview](README.md) · [Agent entry](AGENTS.md) · [Workspace manifest](workspaces.json) · [Story navigation](Story/00_导航与协作规范.md) · [Arena playtest and authoring](Arena/README.md)

Agents should do the technical work on behalf of the contributor. Begin with a plain-language description of what will change and how the contributor can judge it. A request for advice or a story idea can go straight to [Issues](https://github.com/amanter-Zthen/ZombieWorld_2.5D/issues/new/choose). An issue is optional for a PR.

**Making a skill?** Go straight to [the studio checkout](#skill-studio), [classify each move](Arena/content/library/README.md#classify-the-move), then follow the [skill PR steps](#skill-pr). A contributor can describe the desired action in one sentence. The agent owns the technical breakdown, real-input checks and explanation of what the creator can try.

## Find a task or move

Start a skill, motion or VFX assignment with **招式 → 元素印象** or the [shared element board](Arena/content/intent.js). Read the common and relevant element notes even for a small effect. [Claim a direction or record new feedback](Arena/samples/README.md#routing-creator-feedback) separately from proposing a playable move.

The [role table](AGENTS.md#route-by-the-contributors-goal) and [manifest](workspaces.json) work directly on GitHub. From a trusted checkout use Node 24. These commands read the current tree and write no files.

```sh
node tools/guide.cjs
node tools/guide.cjs action
node tools/guide.cjs effect --json
node tools/guide.cjs intent common
node tools/guide.cjs intent E-03
node tools/guide.cjs bases E-03 K4
node tools/guide.cjs bases 雷 K3 --json
node tools/guide.cjs moves orb
node tools/guide.cjs moves E-06 K3
node tools/guide.cjs moves M-0005 --json
node tools/guide.cjs plan --example
node tools/guide.cjs plan --example updraft | node tools/guide.cjs plan -
node tools/guide.cjs batch --check
node tools/guide.cjs batch --approved --check
```

The first command lists task IDs. Select one to see its entry, handoff, files missing from this checkout, references and checks. Expand a sparse checkout only as needed. The lookup commands execute Arena's built-in scripts in page order. Use [the plan check](Arena/content/library/README.md#before-authoring) before coding a new branch. Use [the review queue](Arena/content/library/README.md#hands-on-review) after registration. The agent runs these steps for the contributor.

- `bases` shows the three physical families, their branches and motion IDs, plus approved elemental singles up to a chosen tier. Omit filters for the whole pool. Each `usedBy` list shows existing ordinary combos across tiers for impact review. [Choose what to reuse or create](Arena/content/library/README.md#reuse-or-create-a-base).
- `moves` searches ordinary singles and combos, trial paths and discipline proposals. Multiple terms narrow results. Use `approved`, `candidate`, `revision` or `proposal` to limit status. Follow the group ID into **招式 → 待审核**. Ordered paths describe setup from neutral. Check [state branches](Arena/content/library/README.md#state-branches) for shorter paths from an active state.

Motion matches cover explicit input bindings. For older choreography and implicit joins, check the [catalog](Arena/samples/catalog.js) and move source as well. Desktop recipe files have their [own loader](Arena/samples/routes/README.md). The older `tools/skills.cjs` checks archived packs.

## Workspaces

Use the published repository as the upstream. Pick a clean directory per assignment. Preserve an existing full checkout and any uncommitted changes. Read `workspaces.json` for the directory lists, checks and task-specific dependencies. Git cone mode includes the root files and the immediate files of parent directories. Keep the whole relative layout when downloading. The commands below use Git on PATH. Use the installed Git executable in an environment with a managed toolchain.

**Story, systems, maps, mixed work or first full review** use the complete tree. It includes both volumes, source material, maps, skills, runtime, compatibility fixtures and archive.

```sh
git clone https://github.com/amanter-Zthen/ZombieWorld_2.5D.git ZombieWorld-Full
cd ZombieWorld-Full
git switch -c story/rescue
node tools/check-project.cjs full
```

### Skill studio

**Action, effect and skill production** use the studio workspace. It includes Arena, current system rules, sandbox references and archived trial checks. Heavy map imagery and archived character studies stay outside the working tree.

**Quick playtest.** After extracting the repository, open [Arena/index.html](Arena/index.html) with its sibling folders intact. In **创造模式**, choose a tier and discipline under **招式 → 按阶选招**. Equip individual skills on the ordinary three buttons, then follow their actual key order. Try K5 雷 with 贯星雷梭 → 位移 → 凌霄引雷 or K3 水 with 引潮 → 位移 → 跳跃. To hand someone one offline file, run `node tools/export-sandbox.cjs` with Node 24 and share `WorkspaceData/Share/Linjiang.html`. Rebuild it after changes. The recipient needs only a browser. The file contains the built-in street, skills and training targets, with no local recordings, external route JSON or live directory access. Keep the generated copy out of Git. Use [the desktop launcher](Skills/Open.cmd) to test local file changes.

```sh
git clone --filter=blob:none --sparse --single-branch --branch main https://github.com/amanter-Zthen/ZombieWorld_2.5D.git ZombieWorld-Studio
cd ZombieWorld-Studio
git sparse-checkout set --cone Arena Kinetics Skills Field Lab Workbench Play TestRecords tools Coordination Tech Sources Story/Contracts Story/GameSystems Story/Sandbox
git switch -c skill/my-move
node tools/guide.cjs skill
node tools/check-project.cjs studio
node tools/skills.cjs
node Kinetics/check.cjs --all
```

### Runtime development

Use a small independent checkout. Arena reuses the street, figure, poses and Field file reader. It owns the simulation, input, recording and rendering logic. Keep Kinetics, Workbench and TestRecords for archived regressions. The checks run without starting a desktop session.

```sh
git clone --filter=blob:none --sparse --single-branch --branch main https://github.com/amanter-Zthen/ZombieWorld_2.5D.git ZombieWorld-Engine
cd ZombieWorld-Engine
git sparse-checkout set --cone Arena Kinetics Lab Skills Field Workbench tools TestRecords Coordination Story/Contracts Story/GameSystems Story/Sandbox
git switch -c engine/my-change
node tools/check-project.cjs engine
node Kinetics/check.cjs
```

For a broader change in a sparse checkout, use `git sparse-checkout add --cone` with the needed directories or `git sparse-checkout disable` for all files. Rerun the corresponding profile checks. When a host lacks partial clone support, use a normal full clone. Use the selected workspace for the task, keeping edits to the affected source files.

All profiles run the [story and Arena consistency checks](tools/check-alignment.cjs). These compare physical bindings, element tracks and the reference profile, then check campaign instance IDs, prerequisites, required paths and optional branches. The full checkout also checks the source maps, book anchors and regional endings. Read the final failure list even if a later test passes. Review narrative meaning and the reachability of new episode content separately.

**Playable test layouts and training enemies** live in [Field](Field/README.md), included in both sparse profiles. Existing sparse checkouts can add `Arena Field Coordination Story/Contracts Story/GameSystems Story/Sandbox` with `git sparse-checkout add --cone`. A map owns geometry, an enemy file owns one prototype and an encounter owns the map's starting placements. Submit just the changed source files and describe which map to load in **场景**. Story Atlas changes follow the full workflow.

## Dependencies

| Task | Needed | How to check |
| --- | --- | --- |
| Read, write or review narrative | Markdown and UTF-8. Full checkout for editing. | Follow the [owner matrix](Story/00_导航与协作规范.md) and the pure-instance `层 → 副本` rules in [level & instance loop](Story/GameSystems/关卡结构与副本循环.md), then run `node tools/check-project.cjs full` for path, reference, asset and structural checks. |
| Play offline | Browser with Canvas 2D and modern JavaScript | Open [Arena/index.html](Arena/index.html) for the built-in playtest. Keep the surrounding checkout intact. |
| Play with local files | Node.js 24, browser | Use [Skills/Open.cmd](Skills/Open.cmd) on Windows with Node on PATH or CITY_NODE. From the project root use `node Arena/desktop.cjs` for the loopback host on port 47632. See [Arena](Arena/README.md) for Field updates and route loading. |
| Simulation or PR checks | Node.js 24 with built-in modules | `node tools/check-project.cjs` with `engine`, `studio` or `full` checks Arena's script order, sample registry, core, tier browser, absorption, power preview and desktop. Full also checks story and local references. No npm install is needed. |
| Archived regressions | Node.js 24 with built-in SQLite | `node tools/skills.cjs` checks the [old skill graph](Skills/README.md). `node Kinetics/check.cjs` exercises the [archived runtime](Kinetics/README.md). Add `--all` in studio or full for the original trials, retained replays and [Workbench](Workbench/README.md) database tests. |
| Read maps | Existing JPEG and PNG files plus [Atlas](Story/MapEngine/Atlas.json) | All six images are checked in. The ordinary studio needs no GIS or Python installation. |
| Regenerate map layers | Tested with Python 3.11 and Pillow 13.0.0, plus regular and bold CJK fonts | [Map production](Story/MapEngine/地图生产与切片规范.md) and [compositor](Story/MapEngine/Assets/render_gis_layers.py). Set ZW_FONT_REG and ZW_FONT_BOLD to font paths if needed. Regenerate in a scratch copy, compare the four outputs and keep the two locked bases byte-identical. |
| Rebuild the historical character study only | [Locked Python environment](CharacterStudio/requirements.lock.txt) | See [source pins](CharacterStudio/sources.lock.json) and [component notices](THIRD_PARTY.md). |

A new dependency needs its purpose, version, license, installation steps, offline implications and a matching update to the appropriate manifest. External research links are optional references.

## Skill PR

1. Start from [classification and examples](Arena/content/library/README.md#classify-the-move). Record one line for each independent action, short branch and full chain. Identify the closest existing move, affected consumers and decisions still open. Keep the global three-key limit and all three physical pillars usable.
2. Follow [the study interface](Arena/INTERFACE.md#input-sources-and-linked-studies) for authored moves. Use [route JSON](Arena/samples/routes/README.md) for a desktop recipe using existing outcomes. Keep proposals and trial calculations in [智能体实验样板](Arena/samples/README.md). Credit external assets and link to their licenses.
3. Verify [move acceptance](Arena/samples/README.md#move-acceptance) at normal speed. Return the exact **招式 → 待审核** selection and real keys for the playable study. Report a hit, a deliberate miss, reversed direction, dropped and late inputs, ordinary movement and first free action. Test manual remapping and exit. Trial sessions stay outside public tapes. Test replay with affected ordinary loadouts.
4. Run the studio checks and report any gaps. Include just the source, required bindings, tests and documentation. Keep unrelated experiments and generated output local. [Submit](#submit) for creator review. For an approved revision, follow the [admission checklist](Arena/content/library/README.md#record-the-decision-and-verify-delivery) separately.

## Story PR

1. **Pre-authoring mandatory checklist:** read in order [navigation & workflow](Story/00_导航与协作规范.md) → [the fifteen rules](Story/03_创作与游戏铁律.md) → [level & instance loop](Story/GameSystems/关卡结构与副本循环.md) → [engine/episode contracts](Story/Contracts/README.md) → the relevant skeleton/volume, [character records](Story/StorySkeleton/人物与阵营档案.md), [world clock](Story/World/00_全球时钟与共同事件.md), [Atlas](Story/MapEngine/Atlas.json), affected [systems](Story/GameSystems/), and [decision ledger](Story/Sandbox/00_待决策与留白.md). Give the author the scene before and after the change, its stable IDs and any spoiler risk.
2. For an optional encounter, follow [Story/Content/Episodes/README.md](Story/Content/Episodes/README.md) to find a free `EP-*` identifier and create one file such as `Story/Content/Episodes/EP-RESCUE.md` structured as a **Layer-Instance script (`LAYER-*` / `INST-*`)** aligned with [关卡结构与副本循环.md](Story/GameSystems/关卡结构与副本循环.md), [layers.json](Story/GameSystems/Campaign/layers.json), and [Contracts/README.md](Story/Contracts/README.md). Declare one of the **3 valid mount kinds**: (a) **`slot`** (linking an existing `B1-SLOT-*` or `B2-SLOT-*`; Map 1–2 `MID-B1-01` / `MID-B1-02` allow one-shot progression instances only—zero walkable safehouses, zero mini-box hubs, and zero wandering side quests); (b) **`transit_beat`** (optional linear rescue/trade short instances along `MID-B1-TRANS` / `B1-E07`, non-open-world, leaving the locked north route intact); or (c) **`hub_commission`** (Map 3 `MID-B1-03` 城主府/难民区 and later hubs only: in-hub interaction plus outbound one-shot commission instances). Describe the entry, what the player can skip, exit, character knowledge and conditions that leave the main path intact. Use the closest existing slots and preserve the locked route.
3. For a main event, faction, map or system change, edit only the source that owns that fact and reference it by ID. Use the navigation document's dependency order and coordinate with other owners. Keep proposals in [Sandbox](Story/Sandbox/00_待决策与留白.md). Preserve retention, design approval and verification separately. CHECKED and PRESERVE alone do not make a proposal LOCKED. Record a creator decision and update the affected owners and links before resolving only the approved scope.
4. Run the full structural check. Compare the relevant story and gameplay facts manually. For cross-file narrative changes, proposal promotions or a story version lock, follow the independent read-only GPT-6.3 High review step in the story guide. Include its result, or mark it pending for the maintainer. Automated checks cover files and references, not narrative approval.
5. In the PR include the changed scene, upstream and downstream IDs, affected gameplay, protected boundaries, review state and decisions requested. A prose-only PR can mark playtesting inapplicable. Map changes should describe the affected slice and spoiler restrictions.

## Submit

Use short topic branches. Keep the upstream main branch as the comparison base. If the contributor lacks write access, use [their fork](https://github.com/amanter-Zthen/ZombieWorld_2.5D/fork) and push the branch there. Have the agent check the remote and identity, stage only the intended files, and show the contributor a concise preview. For example, for the optional encounter above, after creating the file and completing the checks, run from the repository root.

```sh
git status --short
git add -- Story/Content/Episodes/EP-RESCUE.md
git diff --cached --stat
git diff --cached
git commit -m "Propose an optional rescue along B1-E07"
```

After authorization, push the topic branch to the contributor's writable remote. Open [Compare](https://github.com/amanter-Zthen/ZombieWorld_2.5D/compare) with base `amanter-Zthen/ZombieWorld_2.5D:main` and the contributor's branch as head. Fill the applicable parts of the [PR template](https://github.com/amanter-Zthen/ZombieWorld_2.5D/blob/main/.github/pull_request_template.md). Link related issues, list actual checks and identify open decisions. The creator reviews and merges.

Return the PR URL and a short test or reading path in the contributor's language. With local Git but no write access, use `git format-patch -1 --stdout` after a focused commit, or `git diff --cached --binary` before committing, to provide the patch. With read-only web access, supply a proposed file and PR text. Keep local state, trial files and credentials out of submissions.
