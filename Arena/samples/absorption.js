// Proposed same-element snapshot. Combat model v4.1 §§4.1–4.3, 8.2.
(() => {
  'use strict';
  const A = globalThis.Arena ||= {};
  const profile = {
    id: 'arena-same-element-v1', status: 'PROPOSED', apPerPoint: 10,
    // K1–K6 [soft AP cap, body point cap]
    tiers: [[60, 8], [150, 20], [280, 34], [460, 52], [700, 74], [1000, 98]],
    saturation: {start: 0.70, yieldAtSoft: 0.45, decay: 3, capRatio: 1.35},
    // Local experiment ranges. The energy ceiling is a UI limit.
    ranges: {energy: [0, 1000], efficiency: [0, 135], affinity: [115, 130]},
    sources: [
      {id: 'absorption-turbid', name: '驳杂浊核', min: 5, max: 15, initial: 10},
      {id: 'absorption-crude', name: '粗纯晶核', min: 45, max: 70, initial: 60},
      {id: 'absorption-purified', name: '高纯精核', min: 90, max: 115, initial: 100},
      {id: 'absorption-pristine', name: '极纯天然造物', min: 115, max: 135, initial: 125}
    ],
    defaults: {tier: 3, source: 2, before: 190, energy: 25, efficiency: 100, affinity: 120}
  };

  function check(ok, field) {
    if (!ok) throw new RangeError('吸收样板冲突或参数有误 · ' + field);
  }
  function freeze(value) {
    if (value && typeof value === 'object') {
      for (const part of Object.values(value)) freeze(part);
      Object.freeze(value);
    }
    return value;
  }
  const {apPerPoint, tiers, sources, defaults, ranges, saturation} = profile;
  const {start, yieldAtSoft, decay, capRatio} = saturation;
  const positive = n => Number.isFinite(n) && n > 0;
  const within = (n, min, max) => Number.isFinite(n) && min <= n && n <= max;
  check(!Object.hasOwn(A, 'absorptionProfile'), profile.id);
  check(positive(apPerPoint), 'apPerPoint');
  check(positive(start) && start < 1 && positive(yieldAtSoft) && yieldAtSoft < 1 &&
    positive(decay) && positive(capRatio) && capRatio > 1, 'saturation');
  for (const [i, [soft, points]] of tiers.entries()) {
    check(positive(soft) && positive(points) && (!i || soft > tiers[i - 1][0] && points > tiers[i - 1][1]), 'K' + (i + 1));
    const build = A.builds?.profile.tiers[i + 1];
    if (build) check(build.fusionCap === points, 'K' + (i + 1) + ' · fusionCap');
  }
  for (const {id, min, max, initial} of sources) {
    check(positive(min) && positive(max) && within(initial, min, max), id);
  }
  for (const key of ['energy', 'efficiency', 'affinity']) {
    const [min, max] = ranges[key];
    check(Number.isFinite(min) && min >= 0 && positive(max) && within(defaults[key], min, max), key);
  }
  check(Number.isInteger(defaults.source) && sources[defaults.source], 'source');
  check(Number.isInteger(defaults.tier) && tiers[defaults.tier - 1], 'tier');
  const [soft, points] = tiers[defaults.tier - 1];
  check(within(defaults.before, 0, Math.min(soft * capRatio, points * apPerPoint)), 'before');
  defaults.conversion = sources[defaults.source].initial;
  A.absorptionProfile = freeze(profile);
  if (typeof module !== 'undefined') module.exports = A.absorptionProfile;
})();
