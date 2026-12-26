'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {profile, project} = require('./ui/absorption.js');
const trial = patch => project({...profile.defaults, ...patch});
const near = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`);

// The calculator and the registry must use the exact same immutable sample.
assert.equal(profile, require('./samples/absorption.js'));
assert.equal(profile, globalThis.Arena.absorptionProfile);
assert.equal(profile.id, 'arena-same-element-v1');
assert.equal(profile.defaults.conversion, profile.sources[profile.defaults.source].initial);
assert.equal(new Set(profile.sources.map(s => s.id)).size, 4);
assert.throws(() => { profile.saturation.start = 0; }, TypeError);
assert.throws(() => { profile.tiers[0][0] = 1; }, TypeError);
const read = file => fs.readFileSync(require.resolve(file), 'utf8');
const sampleScript = read('./samples/absorption.js');
const duplicate = {absorptionProfile: profile};
assert.throws(() => vm.runInNewContext(sampleScript, {Arena: duplicate}), /arena-same-element-v1/);
assert.equal(duplicate.absorptionProfile, profile);
const conflict = {builds: {profile: {tiers: [{}, {fusionCap: 99}]}}};
assert.throws(() => vm.runInNewContext(sampleScript, {Arena: conflict}), /K1.*fusionCap/);
assert.equal(conflict.absorptionProfile, undefined);
const isolated = {Arena: {absorptionProfile: profile}, window: {}};
vm.runInNewContext(read('./ui/absorption.js'), isolated);
const blocked = {};
isolated.window.ArenaAbsorption(blocked);
assert.match(blocked.textContent, /样板冲突/);

// Story/Sandbox/数值样本与验算.md §4. The first 6 AP are still in the linear segment.
const sample = trial({});
assert.equal(profile.status, 'PROPOSED');
assert.equal(sample.base, 30);
assert.equal(sample.before, 190);
near(sample.after, 218.2093, 0.00005);
near(sample.gain, 28.2093, 0.00005);
near(trial({before: 196, energy: 20}).after, sample.after);
near(trial({before: 0, energy: 20, efficiency: 90, conversion: 105, affinity: 125}).gain, 23.625);

// Independently integrate the reciprocal of the published marginal yield by midpoint quadrature.
// Exercise both thresholds in one input, each boundary as a start, and the exponential tail.
for (const [before, energy] of [[180, 150], [196, 110], [275, 38], [280, 28], [315, 24]]) {
  const {soft, base, gain, after, hard} = trial({before, energy});
  assert.ok(after < hard && gain < base);
  const step = gain / 10000;
  let cost = 0;
  for (let i = 0; i < 10000; i++) {
    const x = (before + (i + 0.5) * step) / soft;
    const rate = x <= 0.7 ? 1 : x <= 1 ? 1 - (x - 0.7) * 0.55 / 0.3 : 0.45 * Math.exp(-3 * (x - 1));
    cost += step / rate;
  }
  near(cost, base, 2e-6);
}

for (const [i, hard] of [80, 200, 340, 520, 740, 980].entries()) {
  const tier = i + 1;
  assert.equal(trial({tier, before: 0, energy: 1000}).after, hard);
  assert.equal(trial({tier, before: hard}).gain, 0);
  assert.equal(trial({tier, before: hard - 1, energy: 0}).gain, 0);
  assert.throws(() => trial({tier, before: hard + 1}), RangeError);
}
for (const [source, band] of profile.sources.entries()) {
  for (const conversion of [band.min, band.max])
    near(trial({source, conversion, before: 0}).gain, 30 * conversion / 100);
  assert.throws(() => trial({source, conversion: band.max + 1}), RangeError);
}
for (const patch of [{tier: 0}, {tier: 7}, {source: -1}, {energy: Infinity}, {energy: 1001},
  {before: NaN}, {before: -1}, {efficiency: 136}, {efficiency: null}, {affinity: 114}, {affinity: 131}])
  assert.throws(() => trial(patch), RangeError);

console.log('Arena absorption passed: isolated sample, conflict checks, K3 reference, integrated saturation, six caps and four material bands.');
