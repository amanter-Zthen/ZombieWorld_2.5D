# Shared effect format

This `effect-slot/1` example shows the format only. The asset ID belongs at the top level. The ring appears on a hit and lasts eight simulation steps at 120 Hz.

```json
{
  "schema": "effect-slot/1",
  "id": "example_cue",
  "name": "Hit ring",
  "version": "1.0.0",
  "value": { "type": "ring", "on": "hit", "color": "#ffffff", "size": 12, "life": 8 }
}
```

For a local trial, save this JSON as `Skills/Local/Effects/example_cue.json`. In the [skill example](../../README.md#skill-format), replace the object inside `effects` with `{"id":"cue","ref":"example_cue"}`. Run `node tools/skills.cjs --local` from the project root. List each affected skill when submitting a shared effect under `Skills/Packs/Effects/`.
