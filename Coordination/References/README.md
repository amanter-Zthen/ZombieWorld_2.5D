# Current workflow and reference use

[Coordinator handoff](Handoff.md) · [Architect and migrations](Architecture.md) · [Roles](../../workspaces.json)

Start at the [role guide](../../tools/guide.cjs) from the project root. Each role receives the current [shared steps](workflow.json), relevant findings, changes to check and live work instructions. The same steps appear in **招式 → 制作资料 → 现行制作流程**. Keep the procedure here and in its structured source. Point other manuals here. A dated delivery, old experiment or transcript explains a decision in its time.

```sh
node tools/guide.cjs action
node tools/guide.cjs refs vault
node tools/reference-review.cjs start art
node tools/reference-review.cjs trace tidecall
node tools/reference-review.cjs watch
```

## Choose from complete approaches

When the creator praises a specific result, promote its transferable method with the result. Keep the exact original, the destination, the choices that produced it, the check and the limits together. Reuse a suitable candidate, adapt a step or explain the gap that calls for another approach. A candidate is an option for a particular problem. No part of it requires copying the entire style of a previous work.

For an Arena example, attach `recipe` with `id`, ordered `steps` and `check` to a single [evidence card](../../Arena/content/references/water.json). Pick the card that actually explains the praised aspect. Move its ID and focus within [the element board](../../Arena/content/intent.js). The card owns the technique and credits. The board owns preference order. A different technique on the same result can have its own topic record. A motion slot combines its original frame record with the live [redraw brief](../../Arena/content/references/redraw.json). For other directions add ordered `steps` to the finding below. The matching role receives the complete approach. Explicit creator preferences come first, followed by other applicable methods.

The coordinator updates the source as feedback arrives, passes the specific candidate to active contributors and regenerates the drawer during integration. New work starts with the current source. A continuing author can compare the original reference stamp with `node tools/guide.cjs refs water --since <stamp>` before handoff. Look at what changed and adapt only the affected parts. Use `--all` for background and `--json` for all candidates, locators and dependencies. The default summary shows at most three candidates. Repeating a successful use needs no new file. Keep the next revision for a changed conclusion, applicability, workflow or source.

## Learn from adopted work

Each work owns its observations. Keep the creative problem, result and credited source beside the steps. During integration, extract the significant choices that survived and the reasons for departures from the previous approach. Reuse the wording of a feature with the same meaning. A different implementation of the same principle can share its name. Keep the differences in the evidence. A new feature can start with one work. The system recalculates support from these records whenever an author opens the guide or prepares a batch.

* Each approved Arena branch has one `recipe` with its own `fit`, `revision`, `features`, `steps` and `check`. Read `acceptedRevision` from the projected ability or combo, including zero. A shared source can explain several branches. Each still needs a specific use and tradeoff. Inspect `node tools/references.cjs --review` for gaps. Trials can supply research. The aggregate uses matching accepted work. Paused disciplines stay available for retrospective queries and leave cross-discipline recommendations.
* For other work, use a reusable finding with `steps` and `features`. Use the same `work` key for several observations on one independent result. An adopted result with `retained` or a selected aspect with `creator` can contribute. A measured experiment alone supplies comparison evidence. A replaced, flagged or retired result drops out. The local index never gives a work an official status.
* A retained feature is a short string. An explicit adjustment is a three-item array such as `["两侧展开","reduce","顺行进方向卷出，放弃身后判定。"]`. Use `keep`, `add`, `reduce` or `omit`. Keep the wording and reasons in the language of the receiving interface. See the [water](../../Arena/content/references/water.json) and [fire](../../Arena/content/references/fire.json) examples.
* Support is the fraction of recorded independent families in the slice that kept or added the feature. Reductions and omissions stay visible alongside support. A family can demonstrate a choice and a counterexample on different branches. Missing observations are unknown. A single family can only give a single example. Shared use suggests a starting point. Only a documented creator direction or an actual contract can set a requirement.
* Extend `directions` in the [workflow](workflow.json) for a scoped instruction. Set `role`, optional `area`, `kind` and `tier`, and a brief `note`. Keep the latest instruction once and test a matching and an excluded case. The architect handles supersession and migration. The original intent board retains element preferences.

```sh
node tools/guide.cjs architect
node tools/guide.cjs architect fire single
node tools/guide.cjs architect all single 3
node tools/guide.cjs architect fire combo 3 --json
node tools/guide.cjs architect field
node tools/guide.cjs batch --approved
```

The first comparison keeps element and kind constant across tiers. The next holds kind and tier constant across elements. Empty or sparse bands call for a comparison or a new experiment. Never infer a mandatory upgrade from an unpaired comparison. Check the actual branch tier and inputs when the family includes a single and its combo. Keep the area-wide distribution with the narrower comparison.

## Rework and return

At assignment the coordinator withdraws the affected branch even before a draft exists. Use `family` for a shared change to every owned branch. A headline ID may also name a family, so always choose the scope. For example, the following commands illustrate separate stages of a change.

```sh
node tools/reference-rework.cjs begin branch tidecall "Revisit crest movement"
node tools/reference-rework.cjs list
node tools/references.cjs --review
node tools/reference-review.cjs trace tidecall
node tools/reference-rework.cjs return branch tidecall "Checked new travel against the solo and interrupted casts"
node tools/references.cjs --check
```

The [open list](rework.json) contains only active holds. The guide also detects registered review targets, pending families and mismatched revisions. Run `node tools/references.cjs --write` when registering a revision to persist those holds and refresh the offline data. Removing a draft leaves the hold in place. Current picks, recipes, linked findings and family counts update together. Source history, playable builds and borrowed inputs remain available. Check the listed consumers and withdraw any whose own conclusions also need revision.

At return the architect compares the new accepted result with the original sources, real inputs, interrupted case and strongest component. Update the exact branch card, including the new revision, changed observations and the reason for the tradeoff. Review any explicit preference and linked findings. A revision number alone cannot release a hold. Recheck unchanged siblings individually when the shared change has narrower effects. Use `cancel branch <id> "<reason>"` only for an abandoned change with the original revision and analysis intact. Both actions rebuild the drawer. Refresh any distributed offline copy separately. Use the [finding history](#record-or-revise) when a changed conclusion merits a lasting record.

The same command accepts `motion M-0006` for a motion slot or `topic field.crossing` for a recorded topic in any role. Use the actual `area.key` from the finding. For motion, recheck the original take and update the redraw brief. For a topic, use the normal recorder below to add a new revision with a checked source and revised conclusion. Until return, even a newly filed replacement stays outside current recommendations. Trace other users of a shared motion separately from comparison-only users. For a non-Arena work with several independent conclusions select the affected topic keys, retaining unaffected ones.

## Keep a short trail

1. Read the current creator direction and inspect the original. Look at the actual outcome, including a missed input, a version change or the nearest alternative where relevant. Use the [Arena sources and motion briefs](../../Arena/content/references/README.md) for gameplay. The [workspace manifest](../../workspaces.json) leads to the owning files for every role.
2. Keep a source when it explains an implementation, a result worth reusing, or a failure worth avoiding. Carry **the source, the specific lesson and its destination** in the same change. Prefer a stable ID, an exact file plus symbol, a clip range, or a named scene. Record the smallest reproducible result, limitations and why the choice changed. Leave transient run logs, intermediate drafts, private conversations and licensed source assets in their appropriate local storage. A URL collection can remain background research.
3. Authors and integrators do this as part of normal work. The creator can view the result, change direction or say nothing. A method in ordinary use can be recorded immediately. A positive comment about one detail only elevates that detail. Match a casual observation to the actual delivered version before moving a [preferred example](../../Arena/content/intent.js). A hypothetical example stays guidance. Skill admission, release, changes to canon and rights to an asset keep their existing decision processes.
4. Follow the record in either direction when something goes wrong. Trace by term, title, slot, skill ID, file or source URL. Compare the observed behavior with the original locator. Inspect the destination, downstream users and comparison-only poses separately. Fix the source, its interpretation, the application or the test where the discrepancy first appears. Save a revision of that topic if the conclusion or its applicability changed.

## Record or revise

Use a short stable topic key within a role or area. For example, `node tools/reference-review.cjs template water released-crest` returns the next editable version of [this water finding](records/water.released-crest.r1.json). Save the edited JSON as a UTF-8 working file outside the published folders. A new topic starts at revision 1. The [vault example](records/motion.vault-strike.r1.json) traces a shared displacement clock and independent poses. Use any contributor role from the manifest or a section or discipline listed in [workflow.json](workflow.json), including art, audio, UI, testing and production.

| Field | How to fill it |
| --- | --- |
| `area`, `key`, `revision`, `workflow` | Keep the template identity. One topic has one current revision. Parallel contributors use distinct keys for independent topics. |
| `target`, `at`, `ids` | Give the public project path, exact destination within it and associated IDs. Use an empty array for a general method. In Arena sections use live branch or motion IDs. |
| `steps` | For a reusable candidate, add an ordered array of at least two concrete operations. Short observations without a reusable process can omit this field. |
| `work`, `kind`, `tier`, `features` | Optional independent work key, type, actual tier and choices observed in the adopted result. Leave unrelated dimensions absent. |
| `topic`, `note`, `result`, `limits` | State the question, the observation and conclusion, how to check the result or reproduce the issue, and where the finding stops applying. Use Chinese for copy shown in the game and English for internal notes. |
| `sources` | Give credited originals with exact locations, versions and access or licence information where known. Use the [source schema](../../Arena/content/references/README.md#review-and-maintenance). Link the actual upstream input and the local test when available. |
| `basis` | Use `tested` for a verified claim, `retained` for a practice carried forward with the work, or `creator` for an explicitly named preference. Explain that scope in the result. Use `issue` to flag a problem and `retired` to withdraw obsolete guidance. |

```sh
node tools/reference-review.cjs record path/to/finding.json
node tools/reference-review.cjs trace water.released-crest
node tools/references.cjs --review
node tools/references.cjs --write
node tools/references.cjs --check
```

The recorder accepts UTF-8 JSON on stdin with `record -`. It writes one new file under [records](records/), including fingerprints of the local evidence and destination. It leaves prior revisions intact. For a rename, update the destination and sources in the next revision. Preserve the old locator in history. For a permanently removed implementation, point the retirement record to the surviving decision or replacement, using still-accessible evidence and clearing removed live IDs. Update ordinary cross-links and coverage at the same time. Commit the record with the change when publication is authorized. Local recording performs no upload.

## Follow changes

`current` shows the latest usable finding per topic. `watch` separates findings affected by a changed file, updated workflow or reported defect. It is a prompt for the next relevant author and carries no approval task for the creator. The latest record always wins. A flagged or retired method stays out of current guidance even when an older version once worked. `history water released-crest` retrieves the chain, including decisions that no longer apply. The original research index remains available for verification.

After a file changes, check the cited part. A whole-file fingerprint can flag an unrelated edit. Record a refreshed finding when it still holds or correct the conclusion. The drawer build leaves the original evidence fingerprints intact. Normal checks work offline and cannot detect changes at an external URL. Inspect the original on reuse, preserve verifiable credits and update the locator or limitation as needed. Use a full checkout to verify evidence outside a sparse profile.

When a shared instruction changes, edit [workflow.json](workflow.json), its role mapping and this entry as needed. The version in the role guide and the drawer follows the shared data. Review affected findings through the normal work cycle. Run `node tools/check-project.cjs full` for the complete navigation, workflow and delivery checks.
