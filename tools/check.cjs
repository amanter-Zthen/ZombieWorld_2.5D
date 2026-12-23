/* Run from any directory with Node 24. Only the workbench test uses temporary storage. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '');

require('../Lab/check.js');
const records = fs.readdirSync(path.join(root, 'TestRecords'))
  .filter(name => /^C07-.*\.json$/.test(name) && !name.endsWith('.report.json'));
for (const key of ['baef94ee87ef-baseline', 'f9bcca5e5d5e-fire', '69928ea5dd66-focus', '4d9ff91dd99b-wing']) {
  assert(records.includes('C07-' + key + '.json'), 'Missing retained replay ' + key);
}
for (const name of records) {
  const run = JSON.parse(read('TestRecords/' + name));
  assert.equal(CityRecords.replay(run), true, 'Replay diverged: ' + name);
}
console.log('Replayed', records.length, 'retained inputs.');

// The portable drill is an independent release. Run its own scripts in an isolated
// context so replaying it cannot overwrite the editable Lab globals.
const html = read('Play/临江街区-素体技能试炼.html');
const ctx = vm.createContext({});
for (const tag of ['data-lab="stage"', 'data-lab="core"', 'data-lab="layout"', 'id="drill"']) {
  const js = html.split('<script ' + tag + '>')[1]?.split('</script>')[0];
  assert(js, 'Missing drill script ' + tag);
  vm.runInContext(js, ctx, {filename: tag, timeout: 3000});
}
const drill = ctx.Drill;
function ticks(game, count, x = 0, y = 0) {
  for (let t = 0; t < count; ++t) drill.step(game, {x,y});
}
function combo(game, route) {
  for (const digit of route) {
    drill.step(game, {actions: [{id: Number(digit), x: 0, y: 0}]});
    ticks(game, 11);
  }
  ticks(game, 212);
}
for (const first of ['123', '213']) {
  const g = drill.create();
  drill.start(g);
  combo(g, first);
  assert(g.goal[first] && g.done === 1);
  drill.pause(g);
  const elapsed = g.elapsed;
  ticks(g, 20, 1);
  assert.equal(g.elapsed, elapsed);
  drill.start(g);
  combo(g, first === '123' ? '213' : '123');
  assert(g.done === 2 && g.phase === 'play');
  if (first === '123') ticks(g, 170, 1);
  else {
    ticks(g, 24, 0, 1);
    ticks(g, 75, 1);
    ticks(g, 28, 0, -1);
  }
  assert.equal(g.phase, 'won', 'Exit after ' + first);
}
const early = drill.create();
drill.start(early);
ticks(early, 19, 0, -1);
ticks(early, 225, 1);
ticks(early, 19, 0, 1);
assert(Math.hypot(early.world.p.x - drill.gate.x, early.world.p.y - drill.gate.y) <= drill.gate.r);
assert.equal(early.phase, 'play');
const miss = drill.create();
drill.start(miss);
ticks(miss, 145, -1);
combo(miss, '213');
assert(miss.world.cast > 0 && miss.done === 0);
console.log('Verified both drill orders, pause, locked exit and missed finisher.');
require('../Workbench/check.cjs');
