# City test records · 2026-12-23

## Retained evidence

The [workbench integration report](Workbench-07.report.json) records the first local host, module fingerprints and storage checks. Ongoing workbench runs are persisted in the [local workspace database](../WorkspaceData/city.sqlite). The [workbench guide](../Workbench/README.md) explains archival scope. Standalone browser runs follow the manual rules below.

| ID | Purpose | Input | Report | Decision |
| --- | --- | --- | --- | --- |
| `C07-baef94ee87ef-baseline` | First PC street and controls baseline | [1977 B](./C07-baef94ee87ef-baseline.json) | [4033 B](./C07-baef94ee87ef-baseline.report.json) | Keep the pair and [matching build](../Play/临江街区.html) together. |

The input is a synthetic 5.5-second run. The companion report lists the precise build, source paths, byte sizes, SHA-256 values, checks and limits. Open the matching build and choose 测试记录 → 复核文件 to verify the input JSON. The report is evidence for human review. No videos, screenshots or per-frame snapshots are required.

## Storage and review

* Keep project evidence in this directory. The browser separately retains manual trials in its origin-specific local store, using key `zw.city-lab.block-07.history.1`. A normal web page cannot guarantee permanent storage on disk. Export any important manual run here and record its purpose. In the absence of local storage, use the export control before closing the page. The in-app star protects against the app's delete action and cannot prevent clearing browser data.
* Each manual F8 run saves its schema, ID, UTC dates, build, level, controls, layout, tuning, sequence mode, fixed frequency, input changes, press counts, duration, stop reason, end state, note and retention class. A row of the changes array starts with step number, X axis, Y axis, then zero or more triples of action slot, X axis, Y axis. The most recent axes continue until changed. No raw keyboard stream, microphone, personal identity, screen frames or audio are retained.
* A test begins with a fresh spawn. A manual run ends on F8, focus loss, reset, pause, a change to settings or editing, ten simulation minutes, or about 20 KiB of input changes. The app limits its collection to 24 records or 512 KiB of serialized UTF-8 JSON with room reserved for the next record. New captures stop before displacement. Review the data and explicitly choose each deletion. The byte display is a payload estimate, separate from the browser's physical storage accounting.
* `keep` protects baselines, meaningful tuning decisions and reproducible failures. `review` is the default for trial runs. Check purpose, build, test settings, input, outcome and referenced files before cleanup. Similar timestamps, filenames or final positions do not prove equivalence. Preserve the only reproduction of a defect. Marked records require unmarking before removal. Never treat a retention category as authorization to delete actual project files.
* On a future build change, keep one matching runnable artifact per retained build fingerprint or a verified reproducible source snapshot. Reuse the same reference for records from that build. Compare the full hash from the report before replacing a file. New evidence uses a new run ID. Update this index in place when promoting a run or changing its retention reason.
