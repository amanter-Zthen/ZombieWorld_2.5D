// Unconfirmed BODY-001 presentation studies. The simulation owns input order,
// flight and contacts. These bindings only describe how to show their results.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const moves = new Map(), samples = new Map(), trials = new Map();
  // Completed world ticks, including the first and last actual contact frames.
  // The jump has no attack. Its air pose takes over when the feet leave the floor.
  function body(role) {
    const m = A.catalog.motions.find(row => row.role === role);
    const jump = role === 'jump';
    moves.set(m.id, Object.freeze({code:m.code, takeoff:jump ? m.wind + 1 : null,
      first:jump ? null : m.wind + 1, last:jump ? null : m.wind + m.active}));
    return m.code;
  }
  const dash = [body('rush'), body('slide')], jump = body('jump');
  const slot = (id, name) => Object.freeze({id, name});
  const trail = slot('trail','位移余迹'), impact = slot('impact','命中火花'), land = slot('land','落地尘环');
  function study(id, from, to, codes, blend, strike, air) {
    const fx = [trail, slot('strike',strike), impact];
    if (air) fx.push(land);
    samples.set(id, Object.freeze({id, from, to, body:Object.freeze(codes), fx:Object.freeze(fx),
      blend, status:'sample', approved:false}));
  }
  // Rush and slide are alternatives for the same dash input. Guided drive
  // continues with the original straight punch, including its contact clock.
  study('rising','跳跃上升','上勾气冲',[...dash,jump,body('uppercut')],6,'上勾拳弧光',true);
  study('falling','空中位移','坠地震击',[jump,...dash,body('slam')],8,'砸地冲击圈',true);
  study('drive','地面位移','直拳',[...dash,body('punch')],4,'直拳光迹',false);

  function read(id,complete=false) {
    const row = samples.get(id);
    if (!row) return;
    const trial = !complete && trials.get(id);
    return {blend:trial?.blend ?? row.blend, effects:trial ? trial.effects.slice() : row.fx.map(f => f.id)};
  }
  function preview(id, patch) {
    const next = read(id);
    if (!next) return;
    if (patch == null) trials.delete(id);
    else {
      if (Number.isFinite(patch.blend)) next.blend = Math.max(3, Math.min(14, Math.round(patch.blend)));
      if (Array.isArray(patch.effects)) next.effects = samples.get(id).fx.map(f => f.id)
        .filter(key => patch.effects.includes(key));
      trials.set(id,next);
    }
    return read(id);
  }

  A.joins = Object.freeze({byId:id => samples.get(id), read, preview,
    keyframes:motionId => moves.get(motionId), fade:8});
})();
