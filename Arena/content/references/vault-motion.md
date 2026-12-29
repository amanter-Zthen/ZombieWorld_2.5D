# 错步连环击 · vault motion review

This is the approved E-08 K3 [vault](../../samples/vault.js) performance, decision 22. In 创造模式 → 招式 → 按阶选招, choose 错步连环击 and use 位移 → 攻击 → 跳跃. On the ordinary loadout these are keys 1, 2 and 3. The [approval record](../library/approved.js) and [street delivery](../../core/practice.js) own gameplay.

## Inspect a strike

Open [Arena](../../index.html) and run this in the browser console. For headless inspection from the project root, start Node and use `const Arena = require('./Arena/fixture-catalog.cjs').loadLive()` first.

```js
const vault = Arena.vaultMotion
console.table(vault.inspect().flatMap(({group,at,until,variants}) =>
  variants.map(v => ({group,at,until,...v}))))

// Compare a right straight with a kick on the same beat.
for (const index of [0,3]) {
  const f = vault.sample(index,105)
  console.log(f.index, f.beat, f.kind, f.joint, f.body[f.joint], f.root)
}

// Follow the support foot, knee and striking ankle through the step.
console.table([98,101,105,108,111,114].map(t => {
  const {phase,root,body} = vault.sample(3,t)
  return {t,phase,x:root.x,offset:root.offset,leftHeelX:root.x+body.lf.heel[1],
    leftToeX:root.x+body.lf.toe[1],rightKneeZ:body.rf.mid[2],rightAnkleZ:body.rf.end[2]}
}))
```

At tick 105 both branches carry the rehearsal caption 右拳抢进. Variant 0 strikes with the right hand. Variant 3 pivots on the left foot and strikes with the right foot. Use the active socket to identify the limb. Captions in `study.beats` describe the common rehearsal.

## Seven contacts on four tracks

The [read-only adapter](../../core/vault-motion.js) exposes frozen records. `inspect()` returns seven ordered `{group,at,until,variants}` rows. Each variant is `{index,kind,slot}`. Indices are zero-based and each window includes both endpoints. The clock is the 120 Hz source track. Hit stop and input focus can repeat a source tick.

| Group | Ticks | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- | --- |
| 1 | 39–48 | left-body | left-body | left-body | left-body |
| 2 | 64–67 | right-uppercut | right-low-kick | right-uppercut | right-low-kick |
| 3 | 84–88 | left-air-kick | left-overhand | left-air-kick | left-overhand |
| 4 | 105–108 | right-straight | right-straight | right-straight | right-step-kick |
| 5 | 126–129 | left-snap-kick | left-hook | left-hook | left-hook |
| 6 | 139–142 | right-uppercut | right-uppercut | right-uppercut | right-uppercut |
| 7 | 164–168 | left-cross | left-thrust-kick | left-thrust-kick | left-cross |

The passing forearm at 39–44 has reach 22. The extended fist at 45–48 has reach 30. Both use the left-hand socket and debit group 1 once per target. The earlier right punch at 25–30 belongs to the native opening. It has a separate exposure in `openingCut`. Every completed follow-up has five hand strikes and two kicks.

The `slot` field offers a [catalog](../../samples/catalog.js) comparison only. Follow the same ID into the [motion reference archive](motion.json) for the underlying takes and frame ranges. Check shoulder drive against M-0006 for the body punch, straight and cross. Compare the folded return of each kick with M-0007, allowing for the change of supporting side. Compare the rising hand with M-0011 while keeping vault's feet and travel. The hook and airborne overhand have `null` because there is no close single-slot match. None of these suggestions changes a binding, imports pose keys or retimes a strike.

## Read one source frame

`sample(index,t)` accepts variants 0–3 and integer ticks 0–223. It returns the following data.

| Fields | Meaning |
| --- | --- |
| `index`, `t`, `phase`, `beat` | Source position, diagnostic phase and original caption. |
| `group`, `joint`, `kind`, `slot`, `window` | Active strike and its individual `{at,until,anchor,reach}` footprint. All five are null outside the follow-up windows. A window expresses eligibility. Confirm an actual hit through `state.sequence.hits`. |
| `root` | `x` is the selected stride's stage position, `z` is elevation and `offset` is X minus the shared rehearsal X. The four offsets at release are 0, +1, −2 and +2 px. |
| `channels` | The 21 interpolated [BODY-001 inputs](../../samples/performance.js). Pelvis occupies 0–2, spine pitch and roll 3–4, shoulder and hip yaw 5–6, gaze and lift 7–8. The target triples for `rh/lh/rf/lf` begin at 9/12/15/18. |
| `body` | [Solved joints](../../../Kinetics/poses.js) in body space, ordered across, forward, height. Use `rh/lh` for right/left arms and `rf/lf` for legs. Each has `root/mid/end` and the legs also have `heel/toe`. |

The phases are `opening` through 37, `commit` at 38, `contact` during the windows, `transfer` between them, `recover` at 169–170, `release` at 171 and `tail` at 172–223. The effect tail runs independently once the player regains control. The source returns to guard by 188. The live actor can already move or start another action.

## Preserve the performance

- **Pose ownership.** The declared inputs are rush M-0004, punch M-0006 and jump M-0009. The native opener uses live movement and contact. Vault's `build` samples punch travel for the opening ankle plant. Its `variantPoses` supply independently keyed body tracks. See the sample header and [reference notes](melee.json) for the original artist's motion studies. These observations establish design context. The current joint data comes from the local sample.
- **Variant ownership.** `setupTrack` selects one stride per cast. In [vault.js](../../samples/vault.js), `scores` connects `low` to groups 2 and 3, `stepKick` to 4, `snap` to 5 and `thrust` to 7. Keep `travel`, support keys, `cuts` and `steps` together when comparing a candidate. The adapter identifies the furthest forward solved socket during contact. This observation is specific to vault. The test independently checks it against the painter's actual contact seam.
- **Live placement.** [Sequence](../../core/sequence.js) supplies the common root and selected stride. The sampler shows the unobstructed source. For a real cast use [bodyMotion.read](../../core/body-motion.js) and [direction.space](../../core/direction.js) with the live sequence to account for the native bridge, heading and collision history. Preserve pursuit, the short fifth-to-sixth step, the longer last drive and the first free input.

Run `node Arena/vault-motion-test.cjs` from the project root. It checks all 896 source frames, 144 active sockets and eight mirrored street casts against a second runtime without the adapter. Use [zones-test](../../zones-test.cjs) for pursuit and late entries and [admission-parity-test](../../admission-parity-test.cjs) for original inputs, misses and release. Keep future visual alternatives in [isolated revisions](../../core/revisions.js) until reviewed.
