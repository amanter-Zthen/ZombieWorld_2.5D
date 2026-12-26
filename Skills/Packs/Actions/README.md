# Shared motion format

This `action-slot/1` example shows the format only. The asset ID belongs at the top level. The pose and optional animation settings go in `value`.

```json
{
  "schema": "action-slot/1",
  "id": "example_pose",
  "name": "Punch pose",
  "version": "1.0.0",
  "value": { "pose": "punch", "blend": 4 }
}
```

For a local trial, save this JSON as `Skills/Local/Actions/example_pose.json`. In the [skill example](../../README.md#skill-format), replace the object inside `actions` with `{"id":"pose","ref":"example_pose"}`. Run `node tools/skills.cjs --local` from the project root. List each affected skill when submitting a shared motion under `Skills/Packs/Actions/`.
