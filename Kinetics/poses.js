/* Joint-posed mannequin for the skill trials. A pure function of its arguments: no physics,
   input, selection or effects. Body space is [across, along, height] in logical pixels.
   Across points to the figure's right hand, along to its facing, height up from the feet. */
(() => {
'use strict';
const ink='#0d1b26',ivory='#fff8de',mint='#71f6d1',slate='#8ba7ae',light='#eaf2ea',deep='#387477';
const TAU=2*Math.PI;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const even=u=>u;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const inner=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=v=>{const n=Math.hypot(...v)||1;return [v[0]/n,v[1]/n,v[2]/n]};
const mix=(a,b,u)=>u<=0?a:u>=1?b:a.map((v,i)=>v+(b[i]-v)*u);
// Limb shades run from the far side of the body (0) to the near side (8).
const blend=(a,b,u)=>'rgb('+[1,3,5].map(i=>{
  const m=parseInt(a.slice(i,i+2),16),n=parseInt(b.slice(i,i+2),16);
  return Math.round(m+(n-m)*u);
}).join(',')+')';
const shades=Array.from({length:9},(_,i)=>[blend('#617887',slate,i/8),blend('#a6bdc0',light,i/8)]);

// A pose is 21 numbers: pelvis, six turns, right hand, left hand, right foot, left foot.
// Turns: pitch forward, roll to the right, shoulder yaw, hip yaw, head along, head height.
const RH=9,LH=12,RF=15,LF=18;
const K=(pelvis,turn,rh,lh,rf,lf)=>[...pelvis,...[0,1,2,3,4,5].map(i=>turn[i]||0),...rh,...lh,...rf,...lf];
// Key times: 0..1 wind-up, 1..2 active, 2..3 recovery. The return to locomotion is shared and
// starts after the hold fraction of recovery. low marks poses that already absorb a landing.
// hot names the parts that turn mint during exactly the active ticks. The chest mark or, from
// behind, the spine lights with them, so the active span reads from every side.
// Choreography adapted from The Ohio State University ACCAD Open Motion
// Project, Male 2 Martial Arts (CC BY 3.0, https://creativecommons.org/licenses/by/3.0/).
// https://accad.ohio-state.edu/research/motion-lab/mocap-system-and-data
// Frame references count from zero at 120 Hz. Re-keyed for BODY-001's
// proportions, reach and contact timing. The street supplies all travel.
// Stances D1 stand to ready 24–45, before the hands rise. Let the weight
// stay over both feet and leave one elbow a little more open than the other.
const rest=Object.freeze(K([.15,0,18.55],[.045,-.014,.24,.15,-.18,-.45],
  [6.7,-.8,14.35],[-6.3,4.1,16.5],[4,-4.4,1],[-4,4.4,1]));
// Each physical take uses the same shape-preserving interpolation as a
// retargeted cast. Preserve the velocity through keys on the way to impact.
const form=rows=>rows.map(([at,body])=>({at,body}));
const moves={
  // Walks E21 duck left 106–146 into E7 super fast advance 78–206.
  // Dip under the line. Tuck the fist inside the striking shoulder, send
  // the other arm back and stretch the rear leg. Brake over the left foot.
  rush:{hot:['shoulder'],low:true,lead:1,hold:.37,castHold:.12,ground:form([
    [0,rest],
    [.36,K([.25,-1.9,13.6],[.38,.04,.16,.28,-1.9,-1],[6.9,6.7,16.5],[-6.5,7.6,18.7],[4,-4.4,1],[-4,4.4,1])],
    [.55,K([-.8,-1.2,11.8],[.64,-.1,-.48,.13,-3.1,-1.3],[6.7,11.7,14.3],[-7,3,17.4],[4,-4.4,1],[-4,4.4,1])],
    [.875,K([-1,1.48,12.1],[.78,-.18,-.94,-.11,-4.2,-1.7],[6.4,9.1,10],[-8,-.5,16.5],[4,0,4],[-4,4.4,1])],
    [1.03,K([-.7,4.6,13.3],[.88,-.15,-1.12,-.33,-4.7,-1.9],[6.3,4.25,13.6],[-8,-4.9,16.6],[4,6,7],[-4,-5,1])],
    [1.095,K([0,5.4,14.3],[.99,-.12,-1.23,-.4,-5,-2.1],[6.9,5.2,13.9],[-7.6,-6.2,17.3],[4,12,5.8],[-4,-11.8,3.9])],
    [1.16,K([.6,5.6,14.6],[.99,-.07,-1.21,-.43,-5.1,-2.1],[7.3,5,14.6],[-7,-6.6,18.4],[4,14.5,2.4],[-4,-13.7,6.9])],
    [1.22,K([1.1,5.2,13.1],[.95,-.02,-1.07,-.35,-4.7,-2],[7.9,5.4,14.3],[-7.2,-5.7,19],[4,11.6,1],[-4,-12.3,8.3])],
    [1.34,K([1.5,4.1,11.5],[.86,.07,-.81,-.12,-4,-1.4],[8.2,6.7,13.1],[-8,-.6,18.1],[4,-1.8,1.3],[-4,-5,9.4])],
    [1.41,K([1,4.3,12.4],[.88,.04,-.87,.07,-4.2,-1.6],[7.8,6.2,13.4],[-8,1.5,17.1],[4,-7.6,2.5],[-4,1,8])],
    [1.53,K([0,5,14.1],[.97,-.07,-1.13,.32,-4.9,-2.1],[7,4.6,14.5],[-7.4,-3.5,17.2],[4,-12.9,6.5],[-4,11.8,3.4])],
    [1.66,K([-.9,5,13.3],[.92,-.16,-1.22,.42,-4.8,-1.9],[6.4,4.2,14.6],[-7.6,-6.4,18],[4,-12.4,6.4],[-4,12,1])],
    [1.78,K([-1.4,4.3,11.7],[.83,-.19,-1.17,.37,-4.4,-1.6],[6.1,4.6,13.9],[-7.5,-6.2,17.6],[4,-10.6,4.2],[-4,7.1,1])],
    [2,K([-1.1,3.9,11.4],[.73,-.17,-1.02,.28,-3.8,-1.4],[6.2,5.6,13],[-8,-4.2,16.2],[4,-8,1.5],[-4,4.4,1])],
    [2.19,K([-.9,2.7,11.9],[.57,-.11,-.62,.25,-2.8,-1.5],[6.5,10.3,14.9],[-8.4,2,16],[4,-7,2.5],[-4,4.4,1])],
    [2.38,K([-.3,.7,13.9],[.37,-.03,.07,.21,-1.6,-1.3],[6.8,12.8,22.4],[-6.5,10.6,21.6],[4,-4.4,1],[-4,4.4,1])],
    [2.63,K([.4,-.6,16.3],[.16,.04,.49,.26,-.9,-.8],[6.7,4.7,22.4],[-5.5,11.2,22],[4,-4.4,1],[-4,4.4,1])],
    [3,rest]
  ]),air:[
    [0,K([0,0,18],[.17,0,.15,.18],[8,5,22],[-9,0,24],[4,-5,7],[-4,5,10])],
    [.65,K([-.6,1.2,16],[.67,-.12,-.77,.25,-1.5],[7.2,7.5,16.2],[-9,-5,21],[4,-7,11],[-4,3,9])],
    [.875,K([-.2,1.8,16],[.51,-.13,-.86,.27,-3.5,-.3],[7.2,10.5,13.3],[-7.5,-5,21],[4,-8.5,12.3],[-4,1,7.7]),even],
    [1,K([0,4.8,16],[.59,-.13,-.91,.28,-4.5,-.5],[7.4,4.8,15.2],[-7,-5,21],[4,-9.5,13],[-4,0,7]),even],
    [1.26,K([.4,5.3,16.6],[.95,-.08,-1.23,.12,-5.3,-.6],[8,6.1,16.5],[-6,-3.3,23],[4,-11.8,15.4],[-4.5,-2.8,6.3]),even],
    [1.58,K([.2,5.5,16.7],[.87,-.03,-1.16,-.19,-4.9,-.6],[7.5,5.6,17.1],[-6.5,-3.6,24],[4,-10.6,11.8],[-4.5,.5,7.5]),even],
    [2,K([-.5,4.5,16],[.69,-.12,-1.04,-.28,-3.7],[6.9,5.6,15.7],[-8,-3,20],[4,-8,7.5],[-4.5,4,10.2])],
    [2.37,K([-.3,1,17],[.37,-.1,-.47,-.16,-2],[6.7,10.4,18.4],[-10,2,21],[4,-5,6.5],[-4,6,10.5])],
    [3,K([0,0,18],[.1],[11,1,24],[-10,2,24],[4,-3,8],[-4,4,10])]
  ]},
  // Walks E21 106–146 supplies the entry and Stances D3 run to ready
  // 180–250 the catch. The heel slide and posted hand are authored for
  // the existing low attack. Curl over the lead knee to come up.
  slide:{hot:['rf','lf'],low:true,lead:1,hold:.43,ground:form([
    [0,rest],
    [.32,K([.4,-1.6,13.8],[.33,.03,.2,.27,-2,-1.2],[6.3,7.6,21],[-6,1.2,14.6],[4,-1.7,2],[-4,4.4,1])],
    [.5,K([-1,-2.3,11.7],[.32,-.2,-.29,.09,-1.8,-1.4],[4.8,11.3,21.1],[-8,-4,13.1],[4,6,4.6],[-4,4.4,1])],
    [.7,K([-1.4,-1.4,8.5],[-.08,-.28,-.68,-.18,.6,-.7],[4.8,11.4,19.2],[-8,-8.8,8.6],[3,11.7,4.3],[-4,4.4,1])],
    [1,K([-.6,1,6.3],[-.57,-.23,-.78,-.33,3,.1],[5.7,7.1,18.5],[-8,-12.8,2.6],[2.6,18.1,2.5],[-4.8,5.3,1])],
    [1.17,K([-.4,1.6,4.4],[-.94,-.18,-.68,-.3,4.4,.4],[6.9,4.7,17.4],[-8,-13.1,2.3],[2.5,20.4,1.8],[-5.7,8.6,1.4])],
    [1.37,K([-.6,1.9,4],[-1.12,-.11,-.47,-.16,5,.8],[8,1.3,14.6],[-8,-12.2,2.1],[2.4,20.2,1.7],[-5.9,9.7,1.5])],
    [1.67,K([-.8,1.8,4.4],[-1.02,-.15,-.54,-.14,4.9,.8],[7.8,1.5,15.3],[-8.5,-11.3,2.1],[2.2,20.3,1.8],[-5.6,9.3,1.3])],
    [1.78,K([-.9,1.8,4.5],[-.89,-.19,-.55,-.19,4.6,.5],[7.4,2.8,16.4],[-9,-10.8,2.2],[2.3,20.4,1.8],[-5.2,9.3,1])],
    [1.88,K([-1,2,4.6],[-.74,-.19,-.6,-.22,4,.3],[6.4,4.3,16.9],[-9,-10.4,2.1],[2.4,20.3,1.7],[-5,5.8,1])],
    [2,K([-1.2,2.5,5.1],[-.44,-.15,-.65,-.23,2.8,0],[5.7,7.6,17.8],[-9,-9.8,2.1],[2.7,20,1.6],[-4,4.4,1])],
    [2.19,K([-1.4,3.1,7.4],[.15,.02,-.58,-.05,-.6,-1],[4.6,12.8,19.8],[-9,-7,5.2],[3.4,16,1.3],[-4,4.4,1])],
    [2.42,K([-1,2.5,10.9],[.54,.02,-.12,.16,-2.7,-1.5],[5.6,14,22.9],[-8,2,13],[4,7,3.6],[-4,4.4,1])],
    [2.65,K([-.5,.7,14.1],[.36,.05,.31,.29,-1.7,-1.2],[5.8,10.4,23],[-6.4,9.8,19.7],[4,-3,3],[-4,4.4,1])],
    [2.82,K([.3,-.6,16.8],[.15,.03,.46,.25,-.9,-.55],[6.8,4,18.8],[-6,7.3,20.2],[4,-4.4,1],[-4,4.4,1])],
    [3,rest]
  ]),air:[
    [0,K([0,0,17],[.2,-.05],[8,4,23],[-8,1,24],[4,2,9],[-4,-3,7])],
    [.55,K([-.7,0,16],[-.12,-.12,-.39,-.12,1],[7,8,23],[-10,-6,18],[4,10.3,12.6],[-4,2,8])],
    [1,K([-.5,1.6,15],[-.61,-.18,-.47,-.27,2.5,1],[10,3,23],[-9,-11,15],[3,18.1,15],[-5,7,9]),even],
    [1.23,K([0,1.9,14.3],[-1.02,-.14,-.37,-.19,3.2,1.4],[11,-4,20],[-8,-14,12],[2.5,20.2,18],[-5.5,11.5,10])],
    [1.54,K([.2,1.8,14.6],[-.94,-.07,-.29,-.13,3,1.3],[11,-7,19],[-9,-12,14],[2.5,20.1,15.7],[-5,13.5,9])],
    [1.82,K([-.4,2,15],[-.81,-.12,-.43,-.16,2.7,1],[10,-1,21],[-10,-10,15],[2.6,20.3,13.5],[-5,10,8.6])],
    [2,K([-.6,2.1,15.4],[-.63,-.13,-.51,-.2,2.5,1],[6,7.8,21],[-10,-8,17],[3,19,12],[-5,6,8])],
    [2.35,K([-.7,1.6,16],[-.12,-.11,-.43,-.14,.6],[5.9,14,26.3],[-11,-4,20],[4,10,10],[-4,-1,8])],
    [2.69,K([0,0,17.6],[.15,-.05,-.07],[7,9.3,24.9],[-11,1,24],[4,5,9],[-4,-4,7])],
    [3,K([0,0,18],[.08],[11,2,24],[-11,2,24],[4,4,9],[-4,-3,8])]
  ]},
  // Punches E4 cross right 43–151. Turn the belt, bring the other hand
  // in and drive through the right heel. Peak wrist travel at 82. The
  // shoulder follows the fist, then the returning elbow loads the next blow.
  punch:{hot:['rh'],low:true,lead:1,hold:.38,castHold:.13,ground:form([
    [0,rest],
    [.28,K([.8,-1.7,15.3],[.19,.08,.63,.45,-1,-.7],[6.9,1.4,19.1],[-5.3,8.6,20.9],[4,-4.4,1],[-4,4.6,1.3])],
    [.47,K([1.1,-1.9,14.1],[.26,.11,.78,.29,-1.6,-1.1],[6.65,7.1,24.1],[-4,12.1,25.4],[4,-4.4,1],[-4.2,6.6,2.8])],
    [.7,K([.52,.3,14.3],[.28,.03,.12,-.09,-1.7,-1.2],[5.8,13.9,25.4],[-4.4,12.8,28.1],[4.6,-4.7,1.5],[-4.3,10,3.3])],
    [.9,K([-.25,2.7,15],[.37,-.07,-.61,-.32,-2.1,-1.3],[4.1,21.3,26.4],[-5.3,11.1,28.1],[5.2,-5.3,2.3],[-4.4,12,1.8])],
    [1.08,K([-.85,4.2,15.5],[.46,-.12,-.96,-.43,-2.8,-1.5],[1.7,28.9,26.4],[-6.8,12.1,26.7],[5.7,-6.7,3.4],[-4.4,11.8,1])],
    [1.25,K([-1,4.4,15.3],[.47,-.14,-1.04,-.47,-3,-1.5],[1,29.7,26.2],[-7.3,11.9,26.3],[6.2,-8.2,3.9],[-4.4,10.3,1])],
    [1.58,K([-1.35,3.9,14.1],[.48,-.14,-1.01,-.49,-3.1,-1.5],[.5,28,25.3],[-7.5,11.6,25.3],[6.5,-10.1,4.1],[-4.4,6.45,1])],
    [1.75,K([-1.5,3.4,13.8],[.47,-.12,-.96,-.44,-2.9,-1.5],[.7,26.6,24.9],[-7.6,11.3,25.1],[6.3,-9.5,4],[-4.4,5,1])],
    [1.92,K([-1.5,2.9,13.7],[.45,-.11,-.9,-.38,-2.8,-1.4],[1.1,24.3,24.6],[-7.4,10.9,25.2],[6,-8.4,3.6],[-4.4,4.4,1])],
    [2.12,K([-1.05,2.1,14.2],[.36,-.06,-.62,-.16,-2.1,-1.3],[3.4,18.5,24.9],[-6.6,9.7,26.1],[5,-6.4,2.6],[-4.4,4.4,1])],
    [2.31,K([-.2,.15,15],[.24,.02,-.02,.23,-1.7,-1.1],[5.6,10,25.6],[-5,12.4,26.9],[4,-4.4,1],[-4.2,4.4,1])],
    [2.48,K([.55,-1,15.8],[.16,.06,.58,.38,-1.3,-.9],[6.65,4.3,24.8],[-4.3,13.3,25.2],[4,-4.4,1],[-4,4.4,1])],
    [2.71,K([.35,-.5,17.3],[.095,.02,.41,.23,-.6,-.6],[7,1.2,20.5],[-5.8,9.7,21.6],[4,-4.4,1],[-4,4.4,1])],
    [3,rest]
  ]),air:[
    [0,K([0,0,18],[.1,0,.2,.15],[8,1,22],[-9,5,24],[4,-4,6],[-4,5,10])],
    [.5,K([.8,-1,17.5],[-.04,.12,.71,.27,.6],[7,0,27],[-4,9,29],[5,-2,8],[-4,8.5,12.5])],
    [.75,K([.3,.2,17.1],[.21,.04,.17,-.09,-1],[7,9,27],[-5,10,29],[5,-6,9.5],[-4,7.5,13]),even],
    [1.08,K([-.7,3.5,17.2],[.57,-.12,-.93,-.4,-3],[2.8,27.7,22.6],[-6.3,10.2,25.6],[5,-11.3,9.4],[-4,4.5,12.3]),even],
    [1.24,K([-.8,3.5,17],[.55,-.13,-.96,-.45,-3.1],[2.5,28.3,22.1],[-6.8,9.3,24.7],[4.4,-11.5,10],[-4.2,3.4,11.2]),even],
    [1.44,K([-.9,3.6,16.9],[.61,-.14,-1,-.48,-3.4],[2.4,27.5,21.8],[-7,8.5,24],[4,-11.4,10.6],[-4.5,2.4,10.5]),even],
    [1.93,K([-.5,2.5,16.8],[.55,-.04,-.74,-.33,-3],[3.4,25.2,20.8],[-7.4,7.8,25.2],[3.4,-9.4,11.4],[-4.5,1,8.8]),even],
    [2.16,K([-.3,1.5,17.3],[.38,0,-.43,-.13,-1.5],[5,18.4,22.3],[-7,9.7,26.5],[4,-7.8,9],[-4,3,7]),even],
    [2.45,K([0,-.3,17.8],[.09,.04,.23,.1],[7,5,27.3],[-5,10.5,28.4],[4,-4.6,6],[-4,6,9.4])],
    [3,K([0,0,18],[.1],[10,1,23],[-10,2,24],[4,-3,6],[-4,4,9])]
  ]},
  // Kicks G18 push kick right 26–154 and G3 front kick 60–140. Lift
  // the hands with the knee, then lean back as the heel drives through.
  // Use the rear leg from our left step. Fold it high before dropping it
  // under the hips so a following strike can use the landing.
  kick:{hot:['rf'],low:true,lead:2,hold:.51,ground:form([
    [0,rest],
    [.23,K([.4,-1.4,14.1],[.28,.07,.6,.39,-1.4,-1.1],[6.8,2.8,20.3],[-5.5,9.1,21.6],[4,-4.4,1],[-4,5.8,2.1])],
    [.39,K([-.8,-.1,14.7],[.21,-.08,.58,.18,-1.4,-1.2],[5.9,7.1,26.9],[-4.6,12.1,27],[4,-3.8,3.9],[-4,7.2,1])],
    [.54,K([-1.6,1.7,16.4],[.09,-.16,.32,-.09,-.5,-1.1],[4.8,9.4,31.7],[-4.7,12.4,30.3],[3.5,1.7,8.7],[-4,7.2,1])],
    [.69,K([-2.1,2.8,17.6],[-.07,-.18,.09,-.28,.3,-1],[4.9,8.9,33.1],[-5.6,11.4,30.7],[2.3,8.3,13.4],[-4,7.2,1])],
    [.81,K([-2.1,3.5,18.1],[-.19,-.18,-.06,-.37,1.3,-1.2],[6,6.8,31.1],[-6,10.2,30.1],[1.6,12.2,17.1],[-4,7.2,1])],
    [.94,K([-1.9,4.1,18.5],[-.3,-.16,-.19,-.46,2,-1.3],[7.5,3.9,27.4],[-6.5,9.5,29.9],[1.3,17.5,21.2],[-4,7.2,1])],
    [1.06,K([-1.5,4.6,18.7],[-.39,-.16,-.29,-.55,2.9,-1.3],[8.5,.1,24.6],[-6.8,8.3,29.3],[1.8,22.5,24.3],[-4,6.7,1])],
    [1.19,K([-1.4,4.7,18.8],[-.43,-.15,-.35,-.6,3.1,-1.3],[8.8,-1.5,23.7],[-7.1,7.4,28.8],[2,23.8,24.6],[-4,5.45,1])],
    [1.31,K([-1.4,4.4,18.7],[-.44,-.14,-.41,-.63,3.1,-1.3],[8.9,-2.8,23],[-7.2,7.2,28.5],[2.1,24,24.1],[-4,3.7,1])],
    [1.69,K([-1.7,3.3,17.6],[-.4,-.1,-.43,-.61,2.9,-1.3],[8.8,-4.1,21.5],[-7.4,6.6,27.8],[2.3,23.3,22.1],[-4,-2.1,1])],
    [1.81,K([-1.85,2.7,17.2],[-.35,-.09,-.41,-.56,2.7,-1.2],[8.6,-4,21.8],[-7.2,6.6,27.6],[2.2,22.1,21.3],[-4,-3.35,1])],
    [1.94,K([-1.9,2.1,16.8],[-.29,-.09,-.36,-.52,2.1,-1.2],[8.3,-3.4,22.2],[-7,6.9,27.6],[1.9,20,20.2],[-4,-3.8,1])],
    [2.11,K([-2,1,16.7],[-.18,-.09,-.22,-.34,1.1,-1.1],[7.6,.9,24.4],[-6.5,8.2,28.3],[1.7,12.2,15.8],[-4,-3.8,1])],
    [2.25,K([-1.6,.2,16.8],[-.09,-.07,.02,-.12,.3,-1.2],[6.5,5.8,27.9],[-5.9,10,28.8],[2.1,5.2,10.1],[-4,-3.8,1])],
    [2.45,K([-.3,-1.1,14.6],[.19,.01,.35,.17,-1.8,-1.3],[5.3,9.1,28.9],[-5.4,13.7,27.1],[4,-3.4,2.5],[-4,-3.8,1])],
    [2.52,K([.9,-1.4,13.7],[.29,.09,.54,.27,-2.3,-1.5],[5.9,9.2,27.5],[-5.1,14.8,25.6],[4,-4.4,1],[-4,-3.5,1.4])],
    [2.67,K([.75,-.9,15.4],[.23,.07,.54,.35,-1.3,-.8],[6.5,6.5,23.1],[-5.3,12.1,23.4],[4,-4.4,1],[-4,1,4.2])],
    [2.84,K([.2,-.3,17.4],[.11,.03,.35,.22,-.6,-.5],[6.6,2.3,18.7],[-5.9,7.2,20.7],[4,-4.4,1],[-4,4.4,1])],
    [3,rest]
  ]),air:[
    [0,K([0,0,18],[.1,0,.2,.15],[8,1,22],[-9,5,24],[4,-4,6],[-4,5,10])],
    [.38,K([0,-.5,16.7],[.24,.07,.45,.24,-1.1],[7.4,4,25],[-6,10,26],[4,-2.5,8],[-4,6.2,11])],
    [.65,K([.1,.9,17.1],[.08,-.05,.23,-.06,-.3],[7,6,27],[-5,11,28.5],[2.5,5.7,12.3],[-4,1,9.6]),even],
    [.83,K([-.1,2,17.8],[-.17,-.09,.05,-.22,1],[8,1.8,25],[-6,9.6,28.3],[2.2,13,15.1],[-4,-4.4,9.8]),even],
    [1.07,K([-.5,2.8,18.1],[-.38,-.11,-.2,-.34,2.3],[9,-6,21.4],[-7.7,6.4,27.5],[2.5,21.3,22],[-4.3,-8.4,10.2]),even],
    [1.35,K([-.5,2.9,18.4],[-.45,-.1,-.27,-.37,2.6],[9.4,-8.8,21],[-8,5.3,26.5],[2.8,22.1,22.7],[-5,-10.6,12])],
    [1.93,K([-.5,1.9,17.4],[-.32,-.04,-.17,-.26,1.6],[8.7,-7,21.3],[-7,6,25.5],[2.6,19.4,19.7],[-5,-8.8,12.7]),even],
    [2.2,K([0,1.1,17.2],[-.07,0,.02,-.12,.5],[9.4,-.5,20],[-6,8.8,26.6],[2.3,9.3,13.9],[-4.4,-6.3,8.5]),even],
    [2.46,K([0,0,17],[.22,.04,.21,.13,-.8],[8,6,21.6],[-6.1,9.4,27],[4,2,8.3],[-4,1,6.4])],
    [3,K([0,0,18],[.1],[10,1,23],[-10,2,24],[4,-3,6],[-4,4,9])]
  ]},
  // Punches E12 backfist right 82–145. Fold across the far shoulder,
  // then reverse the wrist past the elbow. Widen the path around the
  // existing fan. The planted step gives the opposite hip a pivot.
  sweep:{hot:['rh'],low:true,lead:2,hold:.41,castHold:.14,ground:form([
    [0,rest],
    [.32,K([.75,-1.3,14.6],[.27,.07,.28,.22,-1.5,-1],[5.2,10.4,23.2],[-6.6,8.3,21.6],[4,-4.4,1],[-4.1,5.2,2])],
    [.58,K([.05,-.8,13.7],[.31,-.08,-.78,-.31,-2.1,-1.2],[-4.1,10.9,27.2],[-8,4.7,24.7],[4,-4.4,1],[-4.6,8.3,3.5])],
    [.82,K([-.95,.2,12.3],[.37,-.2,-1.42,-.47,-2.5,-1.3],[-10.7,6.9,26.3],[-6.5,-.2,24.2],[4.4,-4.4,1.1],[-5,12.1,2.4])],
    [1.03,K([-1.35,1.6,12.2],[.45,-.24,-1.35,-.21,-2.8,-1.4],[-14.5,15.6,24.5],[-6,-.8,23.9],[4.8,-4.5,1.4],[-5,13.3,1])],
    [1.18,K([-1.55,2.7,12.2],[.49,-.21,-1.06,.04,-2.9,-1.5],[-12,19.3,24.1],[-7.4,-.5,24.3],[5,-5.4,1.5],[-5,12.35,1])],
    [1.32,K([-1.3,3.6,12.5],[.51,-.13,-.71,.21,-3,-1.5],[-5.6,23.8,24],[-9,1.7,25.2],[5.5,-7,1.7],[-5,10.8,1])],
    [1.46,K([-.45,3.9,13.1],[.49,-.01,-.29,.37,-2.9,-1.4],[3.7,26,24.6],[-9.7,4.4,26.4],[5.9,-8.9,2.2],[-5,8.95,1])],
    [1.61,K([.65,3.5,13.7],[.43,.11,.13,.56,-2.5,-1.5],[14.8,20.1,25.4],[-8.7,8.6,27.1],[6,-9.1,3],[-5,7,1])],
    [1.75,K([1.4,2.6,14.2],[.34,.18,.63,.67,-2.1,-1.5],[21.3,10.6,26.5],[-6.6,12.7,27.4],[5.8,-8.2,3.8],[-5,5.45,1])],
    [1.9,K([1.6,1.6,14.8],[.25,.21,1.03,.74,-1.9,-1.3],[20.7,-.1,27.1],[-4.6,14.6,27.2],[5.4,-6.5,3.3],[-5,4.5,1])],
    [2.09,K([1.2,.4,14.9],[.18,.16,1.22,.71,-1.6,-1.2],[14.2,-7.5,27.9],[-3.5,14.1,26.3],[4.5,-4.8,1.9],[-5,4.4,1])],
    [2.25,K([.7,-.4,14.6],[.18,.11,1.07,.57,-1.6,-1.3],[11,-4.7,25.9],[-3.9,14.3,26.2],[4,-4.4,1],[-5,4.4,1])],
    [2.52,K([.3,-1,15.5],[.22,.04,.69,.35,-1.4,-1.1],[8.1,2.4,24.8],[-4.6,13.2,24.8],[4,-4.4,1],[-4.4,4.4,1])],
    [2.78,K([.15,-.2,17.6],[.09,.03,.34,.18,-.5,-.6],[7.2,2.2,18.3],[-6,7.6,20.7],[4,-4.4,1],[-4,4.4,1])],
    [3,rest]
  ]),air:[
    [0,K([0,0,18],[.1,0,.2,.15],[8,1,22],[-9,5,24],[4,-4,6],[-4,5,10])],
    [.35,K([.5,-.6,17.4],[.19,.04,-.12,.15,-.8],[5,9.4,24.8],[-8.8,7.1,25.7],[5,-6,7.3],[-4,7.3,11.4])],
    [.63,K([-.1,-.7,17],[.21,-.1,-.84,-.31,-1.2],[-4,11.5,29],[-8.1,4,27.8],[4.5,-5,10],[-4,8.5,13.4]),even],
    [.86,K([-.6,-.2,16.3],[.29,-.19,-1.24,-.51,-1.5],[-10.7,6.2,29],[-6.9,-.6,27.8],[4.5,-4.5,11.4],[-4.4,8,13.7]),even],
    [1.03,K([-1,1,16],[.4,-.23,-1.33,-.42,-2],[-14.8,14.1,25.6],[-6.6,-1.7,27.6],[5.1,-5.6,11.8],[-5,6.6,12.8]),even],
    [1.18,K([-1.1,1.9,15.8],[.49,-.2,-1.05,-.24,-2.6],[-11.7,18.1,25],[-7.8,-1.2,27.9],[6.1,-6.7,11.3],[-5.6,5.4,11.6]),even],
    [1.32,K([-.8,2.4,15.8],[.52,-.11,-.71,-.08,-2.8],[-5.4,21.7,24],[-9.3,.7,28.5],[6.5,-7.2,10.1],[-6.2,3.7,10.8]),even],
    [1.46,K([0,2.5,16.3],[.48,.02,-.34,.12,-2.6],[4,23.5,23.3],[-9.9,3.5,29.7],[6.7,-6.4,8.3],[-6.7,1,10.2]),even],
    [1.61,K([.5,2.4,16.7],[.41,.12,.08,.32,-2],[14.2,18.8,24],[-9,7.7,30.1],[6.8,-2.8,7.3],[-6.4,-3.6,10]),even],
    [1.75,K([.9,1.8,17],[.32,.21,.48,.49,-1.5],[20.4,10.3,25.7],[-6.9,11.5,30.4],[6.2,2,7.7],[-6,-7.3,10.7]),even],
    [1.9,K([1,.8,17.4],[.2,.22,.94,.62,-1],[20,.3,27.7],[-4.8,13.6,30.3],[5,6,9],[-5.2,-9.2,11.8]),even],
    [2.12,K([.8,-.3,17.6],[.16,.19,1.16,.68,-.6],[14,-8.7,29],[-3.8,13.4,29.6],[4.2,8.1,11.5],[-4.5,-9.2,10.4]),even],
    [2.33,K([.4,-.6,17.7],[.15,.11,.85,.45,-.6],[12,-8.7,25.8],[-4.6,13.1,28.7],[4.2,7.6,10.9],[-4,-7.8,7.1])],
    [2.63,K([0,0,18],[.17,.02,.24,.13,-.8],[10,1,23],[-5.3,11.2,26.4],[4,3,8.1],[-4,-4,6]),even],
    [3,K([0,0,18],[.1],[10,1,23],[-10,2,24],[4,-3,6],[-4,4,9])]
  ]},
  // Carry the hands up behind the crown. The hips fold first, then sink
  // between the planted feet while the fists stay on the same two spots.
  slam:{hot:['rh','lh'],low:true,hold:.25,ground:[
    [0,K([0,-2,14],[.36,.06,.36,.22,-1],[10,3,19],[-9,8,22],[4,-4.4,1],[-4,4.4,1])],
    [.22,K([.6,-2,15.5],[.04,.05,.31,.23,-.6],[13,3,31],[-11,8,34],[5,-4.4,1.4],[-4,4.4,1])],
    [.43,K([.4,0,18.2],[-.29,.04,.18,.16,1],[9,-8,41],[-8,-4,43],[6,-4.4,2.3],[-4.5,4.4,1])],
    [.55,K([0,1,18],[-.1,.01,.09,.12,.6],[8,-1,44],[-7,2,44],[6.5,-4.4,2.4],[-5,4.4,1]),even],
    [.67,K([-.3,1.8,16.7],[.27,-.04,.01,.1,-1],[8,12,40],[-7.5,14,39],[7,-4.4,2],[-5.5,4.4,1]),even],
    [.79,K([-.4,1.7,14.7],[.63,-.06,-.08,.1,-1.8],[9,22,27],[-8,22.5,25],[7.5,-4.4,1.6],[-6,4.4,1]),even],
    [.91,K([-.6,1,12.2],[.91,-.04,-.04,.13,-2,1],[9,21,12],[-9,22,11],[8,-4.4,1],[-6.5,4.4,1]),even],
    [1,K([-.6,.5,10.2],[1.04,-.04,.02,.17,-2,1],[9,17.5,2.65],[-9,18.5,2.65],[8,-4.4,1],[-6.5,4.4,1]),even],
    [1.46,K([-.2,-1.2,8.3],[1.19,.06,-.05,.14,-2,1],[9,17.5,2.65],[-9,18.5,2.65],[8,-4.4,1],[-6.5,4.4,1])],
    [2,K([.4,-.25,9.4],[1.04,.12,.04,.18,-1,1],[9,17.5,2.65],[-9,18.5,2.65],[8,-4.4,1],[-6.5,4.4,1])],
    [2.14,K([.5,-1.4,10.7],[.97,.14,.11,.21,-1.4,1],[9,17.5,4.2],[-10,15,9],[8,-4.4,1],[-6.5,4.4,1]),even],
    [2.33,K([-.6,-2.6,13.1],[.56,.11,.4,.25,-1.7],[11,9,10],[-7,10,20],[6.4,-4.4,2.6],[-6.5,4.4,1]),even],
    [2.5,K([-.5,-1.4,15.9],[.28,.04,.45,.28,-1],[9,2,16],[-6,9,22],[4,-4.4,1],[-6.5,4.4,1])],
    [2.66,K([.4,-.6,17.3],[.16,.04,.41,.25,-.8],[8,-.6,17],[-6,6,21],[4,-4.4,1],[-5,4.4,3.4]),even],
    [2.78,K([.4,-.2,17.7],[.13,.03,.34,.23,-.7],[8,-1.6,16],[-7,5,18],[4,-4.4,1],[-4,4.4,1])],
    [3,K([0,0,18],[.1,.02,.3,.22,-.6],[8,-2,15],[-8,3,14],[4,-4.4,1],[-4,4.4,1])]
  ],air:[
    [0,K([0,-1,16],[.39,.09,.33,.19,-1],[12,2,22],[-10,10,25],[4,-8,8],[-4,3,10])],
    [.21,K([.5,-1.5,17],[.02,.05,.27,.21,-.4],[14,-1,33],[-17.5,10.5,32],[4,-8,12],[-4,4,14])],
    [.43,K([.4,0,19],[-.39,.04,.16,.19,1.4],[9,-10,41],[-14,-3.5,41],[4.5,-9,12],[-4,3,13])],
    [.55,K([0,1,19.4],[-.19,.01,.09,.13,.9],[8,-3,45],[-7,1,45],[5,-11,10],[-4.5,1,12]),even],
    [.67,K([-.3,2,18.6],[.22,-.04,-.01,.09,-.5],[8,11,42],[-7.5,13,41],[5,-12,9],[-5,-1,10]),even],
    [.79,K([-.4,2,16.7],[.64,-.06,-.09,.1,-1.5],[9,22.5,29],[-8,23,27],[6,-10,7],[-5.5,0,7]),even],
    [.91,K([-.6,1.4,14],[.95,-.04,-.04,.13,-2,1],[9,22,14],[-9,23,13],[7,-7,4],[-6,3,3]),even],
    [1,K([-.6,1,12],[1.08,-.04,.02,.17,-2,1],[9,18,3.6],[-9,19,3.6],[8,-4.4,3],[-6.5,4.4,2]),even],
    [1.5,K([-.2,1.5,11],[1.16,.06,-.05,.14,-2,1],[9,18,3],[-9,19,3],[7,-9,5],[-6,4,4])],
    [2,K([.4,.7,13],[.96,.12,.04,.18,-1,1],[10,17,6],[-9.5,17,6.5],[6,-9,7],[-5,4,5])],
    [2.4,K([-.6,-1,16],[.41,.09,.3,.23,-1],[13,6,17],[-11,10,24],[5,-6,8],[-4,4,7])],
    [3,K([0,0,17],[.12],[12,1,31],[-12,1,30],[5,4,3],[-5,-3,1.5])]
  ]},
  // Load the rear hip and keep the left guard up. The heel turns and the
  // pelvis opens before the right shoulder drives the scoop past the chin.
  uppercut:{hot:['rh'],hold:.12,ground:[
    [0,K([0,0,16.5],[.16,.04,.31,.21,-.6],[7,1,19],[-6,8,26],[4,-4.4,1],[-4,4.4,1])],
    [.55,K([1.3,-2.6,11],[.47,.27,.87,.41,-1.5],[9,-3,11],[-6,15.5,20.5],[4,-4.4,1],[-4,4.4,1])],
    [.8,K([1,-2,10.4],[.57,.25,.8,.21,-1.8],[9,.2,8.3],[-5.5,14.5,22],[4.5,-4.6,1.2],[-4,4.4,1]),even],
    [1,K([-.2,.7,11.4],[.46,.16,.4,-.06,-1.1],[8,10.8,9],[-5.5,12.5,24],[5.5,-5,1.7],[-4,4.4,1]),even],
    [1.12,K([-.9,2.7,14],[.31,.04,-.08,-.27,-.8],[6.5,18.5,16.5],[-5.5,10.5,25],[5.7,-5.4,2.5],[-4,4.4,1]),even],
    [1.26,K([-.7,3.4,17.3],[.07,-.11,-.61,-.43,-.4],[5,20.5,29],[-9,6,26],[5,-5,3],[-4,4.4,1]),even],
    [1.42,K([0,3.3,18.6],[-.14,-.2,-.91,-.5,.5],[4,16,39.5],[-12,0,21],[4,-4.5,3.3],[-4,4.4,1]),even],
    [1.62,K([.2,2.7,19],[-.24,-.16,-1.02,-.56,1],[3.4,10.8,45],[-8,-7,19],[4,-3.4,3.8],[-4,4.4,1])],
    [2,K([0,1.4,18],[-.14,-.08,-.77,-.39,.5],[4.5,9.5,42],[-9,-4,20],[4.5,-4,2],[-4,4.4,1])],
    [2.28,K([-.4,0,16.4],[.12,0,-.31,-.1,-.5],[8,10.5,31],[-7,5,24],[4,-4.4,1],[-4,4.4,1])],
    [2.6,K([.2,-.9,15.6],[.26,.07,.21,.2,-1],[10,4,21],[-6,8,25],[4,-4.4,1],[-4,4.4,1])],
    [3,K([0,0,18],[.1,.02,.3,.22,-.6],[8,-2,15],[-8,3,14],[4,-4.4,1],[-4,4.4,1])]
  ],air:[
    [0,K([0,0,17],[.25,.05,.33,.2,-.6],[9,3,21],[-7,8,26],[4,-5,7],[-4,4,9])],
    [.55,K([1,-2,14.5],[.51,.25,.87,.4,-1.4],[9,-3,14],[-6,15.5,23.5],[4,-7,8],[-4,6,10])],
    [.8,K([.7,-1.6,13.7],[.6,.23,.8,.2,-2],[9,.4,11],[-5.5,14.5,25],[4.5,-6,7],[-4,6,9]),even],
    [1,K([-.2,.8,14],[.47,.15,.4,-.06,-1.4],[8,11,11.5],[-5.5,12.5,27],[5,-4,6],[-4,4.5,7]),even],
    [1.12,K([-.8,2.6,15.7],[.3,.04,-.08,-.27,-.8],[6.5,18.5,18],[-5.5,10.5,26],[5,-.5,6.5],[-4,1,5]),even],
    [1.26,K([-.7,3.6,17.8],[.07,-.11,-.61,-.43,-.4],[5,20.5,30],[-9,6,27],[4.5,4,9],[-4,-4,3]),even],
    [1.42,K([0,3.6,19],[-.15,-.2,-.91,-.5,.5],[4,16,40],[-12,0,22],[4,8,12],[-4,-7,3]),even],
    [1.62,K([.2,3,19.5],[-.26,-.17,-1.02,-.56,1],[3.4,11,45.5],[-8,-8,19],[4,9.5,14],[-4,-8.5,4])],
    [2,K([0,2,18.8],[-.17,-.09,-.83,-.46,.6],[4.5,10.5,43.5],[-9,-6,20],[4.5,8,13],[-4,-9,7])],
    [2.28,K([-.4,.6,18],[.06,-.02,-.42,-.21,-.4],[9,12,34],[-9,3,25],[4,4,11],[-4,-6,8])],
    [2.6,K([.1,-1,16.5],[.29,.04,.11,.11,-1],[12,4,22],[-10,8,25],[4,-3,6],[-4,4,4])],
    [3,K([0,0,17],[.15,.02,.3,.22,-.6],[10,-2,19],[-9,4,20],[4,-4,4],[-4,4,3])]
  ]}
};
// A quiet breath. Both soles, the pelvis and the gaze stay put. The loose
// wrists follow the chest. There is no combat loop between actions.
function idle(t){
  const w=t*TAU/196, breath=Math.sin(w), wrist=Math.sin(w-.57);
  const q=rest.slice();
  q[3]-=.015*breath; q[5]+=.012*wrist; q[7]+=.12*breath; q[8]+=.17*breath;
  q[10]-=.19*wrist; q[11]+=.2*wrist; q[13]-=.23*wrist; q[14]+=.27*wrist;
  return q;
}
// Jump_Start -> Jump_Loop -> Jump_Land. The take has one leading knee,
// a trailing toe that clears later, an opening of both arms near the apex,
// and a long reach for the floor before the trunk absorbs the landing.
// Map these beats to the existing flight. Root height stays with physics.
const dip=K([0,-1.5,14.5],[.38,.035,.37,.24,-2],[9,-5,12.8],[-7,4.7,12],[4,-4.4,1],[-4,4.4,1]);
const stretch=K([.25,.5,18.45],[.14,.02,.25,.2,-.9],[9,-3.6,18.5],[-8.5,6,18],[3.7,-4.3,1.1],[-3.9,4.6,1.6]);
const rise=K([.6,0,18.2],[.055,-.02,.34,.19],[13,-4,25],[-11,7,25],[3.1,-3.1,6],[-3.4,4.9,11]);
const float=K([.6,.2,18],[.09,-.055,.47,.18,-.4],[14.6,-6.5,27.4],[-13.3,5.2,24.7],[2.8,-1,3.6],[-3.6,3,10.2]);
const fall=K([.35,.35,18.45],[.12,-.016,.33,.2,-.65],[13.2,-5,25.7],[-12.9,5.3,24.2],[3.7,-3.9,1.6],[-3.9,4.7,2.1]);
const plant=K([0,.1,17.7],[.19,.01,.32,.23,-1],[11.8,-3.8,20.6],[-10.2,6.1,19.8],[4,-4.4,1],[-4,4.4,1]);
const absorb=K([-.45,-1.8,12.8],[.57,.06,.41,.25,-2.4],[10.3,-1.1,12.8],[-6,8.5,11.2],[4,-4.4,1],[-4,4.4,1]);
const flightKeys=[[0,stretch],[.135,rise],[.32,float],[.57,
  K([.45,0,18],[.082,-.04,.43,.16,-.5],[14.7,-6,26.5],[-13.2,5.5,25.4],[3,-1.7,1.7],[-3.8,2.4,8.9])],
  [.90,fall],[1,plant]];
function jumpPose(a,t){
  const age=a.age+.5, travel=age-a.wind;
  if(travel<0){
    const u=age/Math.max(1,a.wind);
    return u<=.62 ? mix(idle(t),dip,smooth(u/.62)) : mix(dip,stretch,smooth((u-.62)/.38));
  }
  if(travel<a.active) return sample(flightKeys,travel/Math.max(1,a.active));
  const u=(travel-a.active)/Math.max(1,a.duration-a.wind-a.active);
  return u<.29 ? mix(plant,absorb,1-(1-u/.29)**2) : mix(absorb,idle(t),smooth((u-.29)/.71));
}

function locomotion(p,t){
  const d=clamp(p.walk||0,0,1);
  if(!d) return idle(t);
  // In-place fallback for archived samples with no prior ground position.
  const s=Math.sin(p.cycle||0),k=Math.cos(p.cycle||0);
  const step=side=>[side*3.3,side*s*8,1+Math.max(0,k*side)*4.6];
  return mix(idle(t),K([.7*k,.2,16.95+.93*k*k],[.15,.033*k,.31*s,-.19*s,-.78,-.35],
    [6.6,3.6-s*6.8,16.3-2.4*s+1.8*s*s],[-6.6,3.6+s*6.8,16.3+2.4*s+1.8*s*s],step(1),step(-1)),d);
}
function sample(track,phase){
  if(track[0].body)return offset(rest,track,phase);
  let i=1;
  while(i<track.length-1&&phase>track[i][0])i++;
  const [from,a]=track[i-1],[to,b,ease=smooth]=track[i];
  return mix(a,b,ease(clamp((phase-from)/(to-from),0,1)));
}
// Retargeted casts specify body-space goals. Legacy packs use additive keys
// with implicit zero offsets at either end, including their separate air keys.
function offset(q,keys,phase,air=false){
  if(!keys?.length)return q;
  const j=keys.findIndex(k=>k.at>=phase);
  if(keys[0].body){
    const i=Math.max(1,j<0?keys.length-1:j);
    const a=keys[i-1],b=keys[i],prev=keys[i-2],next=keys[i+1];
    const span=b.at-a.at,u=clamp((phase-a.at)/span,0,1),v=1-u;
    // Preserve speed through successive samples of a swing, stop at reversals
    // and keep a flat contact interval flat on every support channel.
    const slope=(l,r)=>l*r>0?2*l*r/(l+r):0;
    const read=(key,d)=>air&&d>=RF ? key.airFeet?.[d-RF]??q[d] : key.body[d];
    return q.map((_,d)=>{
      const x=read(a,d),y=read(b,d),delta=y-x;
      if(!delta)return x;
      const left=prev?slope((x-read(prev,d))*span/(a.at-prev.at),delta):0;
      const right=next?slope(delta,(read(next,d)-y)*span/(next.at-b.at)):0;
      return x+smooth(u)*delta+u*v*(v*left-u*right);
    });
  }
  const lo=j<0?keys.at(-1):keys[j-1]||{at:0},hi=j<0?{at:3}:keys[j];
  const u=smooth((phase-lo.at)/(hi.at-lo.at)),out=q.slice();
  for(const [part,i] of [['rh',RH],['lh',LH],['rf',RF],['lf',LF]]){
    for(let d=0;d<3;d++)out[i+d]+=(1-u)*(lo[part]?.[d]||0)+u*(hi[part]?.[d]||0);
  }
  out[3]+=(1-u)*(lo.lean||0)+u*(hi.lean||0);
  out[5]+=(1-u)*(lo.turn||0)+u*(hi.turn||0);
  return out;
}
function pose(p,a,t,move,linked=false){
  if(a?.id==='air' && a.active>0) return {q:jumpPose(a,t).slice(),weight:0};
  const z=Math.max(0,p.z||0),lift=p.air?smooth(z/10):0;
  // vz shares the px/s scale of the actor's vx and vy.
  const u=clamp((p.vz||0)/140,-1,1);
  let q=mix(locomotion(p,t),u>0?mix(float,rise,smooth(u)):mix(float,fall,smooth(-u)),lift);
  let weight=0;
  if(move){
    const age=Math.max(0,a.age),end=a.wind+a.active;
    const phase=age<a.wind?age/a.wind:age<end?1+(age-a.wind)/a.active:2+(age-end)/Math.max(1,a.duration-end);
    // A separately keyed cast borrowing the same hot joint retains its
    // own entrance and release. Only the physical take uses the short load.
    const keys=a.animation?.keys, direct=move.lead && !keys?.length;
    const lead=direct?move.lead:clamp(a.wind,2,4);
    const hold=direct?move.hold:move.castHold??move.hold??0;
    const late=end+hold*(a.duration-end);
    const turn=Math.max(a.wind+1,Math.min(late,a.duration-6));
    weight=smooth((age+1)/(lead+1))*(1-smooth((age-turn)/Math.max(1,a.duration-turn)));
    // An accepted second input inherits the outgoing arm action. Give it
    // the forthcoming coil directly. Its feet still use the full approach.
    const ground=offset(sample(move.ground,phase),keys,phase);
    if(linked && phase<.45){
      const load=sample(move.ground,.45);
      for(let i=RH;i<RF;i++)ground[i]=load[i];
    }
    const air=offset(sample(move.air,phase),a.animation?.airKeys,phase,true);
    q=mix(q,mix(ground,air,lift),weight);
  }
  q=q.slice();
  // Trailing feet follow the vertical speed. Landing compresses the hips over planted feet.
  q[RF+2]-=u*lift;q[LF+2]-=u*lift;
  const n=clamp(p.land||0,0,10),give=move?.low?1-weight*.85:1;
  const squash=n&&!p.air?Math.min(1,.5+(10-n)*.25)*smooth(n/8)*give:0;
  if(squash){
    q[2]=Math.max(Math.min(q[2],5.5),q[2]-5.5*squash);q[3]+=.3*squash*(1-weight*.6);
    for(const i of [RH,LH]){q[i]+=(i===RH?2.5:-2.5)*squash*(1-weight);q[i+2]=Math.max(2,q[i+2]-4*squash)}
  }
  return {q,weight};
}
// Equal bones. The middle joint bends toward pole. An overlong target stretches both bones a
// little and then clamps, so the limb always starts at its socket and ends at its cap.
function limb(root,target,bone,poleOf,limit){
  const v=add(target,root,-1),length=Math.hypot(...v),dir=length>.01?unit(v):[0,0,-1];
  const d=clamp(length,2,bone*2*limit),end=add(root,dir,d),pole=poleOf(dir);
  const flat=add(pole,dir,-inner(pole,dir)),b=Math.max(bone,d/2);
  return {root,mid:add(add(root,dir,d/2),unit(flat),Math.sqrt(Math.max(0,b*b-d*d/4))),end};
}
function dot(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
function line(c,a,b,width,color,dx=0,dy=0){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a[0]+dx,a[1]+dy);c.lineTo(b[0]+dx,b[1]+dy);c.stroke();
}
function bone(c,a,b,width,[base,top]){
  line(c,a,b,width+2.8,ink);line(c,a,b,width,base);line(c,a,b,width*.64,top,-.6,-.9);
}
function motion(a){
  const name=a?.animation?.pose??a?.id;
  return Object.hasOwn(moves,name)?moves[name]:null;
}
function sampleBody(p,a,t){
  const old=a?.transition, move=motion(a), previous=motion(old);
  const linked=move?.lead && previous?.lead && !p.air &&
    !a.animation?.keys?.length && !old.animation?.keys?.length;
  const result=pose(p,a,t,move,linked);
  if(old && a.age<old.blend && (!linked || a.age<a.wind)){
    // Native contacts use the midpoint of a completed tick. Start just
    // inside the departing motion and carry it through the overlap. This
    // keeps the first step small without freezing the arm for a tick.
    const u=linked ? (a.age-.25)/Math.max(1,old.blend-.75) : (a.age+1)/(old.blend+1);
    const follow=linked && u>0 ? Math.min(.5*a.age,old.duration-old.age) : 0;
    const from=pose(p,follow?{...old,age:old.age+follow}:old,t,previous);
    result.q=mix(from.q,result.q,smooth(u));
  }
  return result;
}
function visiblePose(p,a,t,fy){
  const move=motion(a),{q,weight}=sampleBody(p,a,t);
  // Strikes toward or away from the camera open outward past the torso and head.
  const open=(fy<0?5:2)*Math.abs(fy)*weight;
  for(const [name,i,side] of [['rh',RH,1],['lh',LH,-1],['rf',RF,1],['lf',LF,-1]]){
    if(!move?.hot.includes(name))continue;
    const far=clamp((q[i+1]-10)/10,0,1);
    q[i]+=side*open*far;
    if(a.boost)q[i+1]+=3*far*weight;
  }
  return q;
}
// Shared for native and scripted actors, including joint queries and weapons.
function solveBody(q,native=1,limit=1.2) {
  const pelvis = q.slice(0,3);
  const angle = Math.hypot(q[3],q[4]), k = angle ? Math.sin(angle)/angle : 1;
  const up = [q[4]*k,q[3]*k,Math.cos(angle)], chest = add(pelvis,up,10);
  const tilt = v => add(v,add([0,0,1],up),-inner(v,up)/(1+up[2]));
  const right = tilt([Math.cos(q[5]),-Math.sin(q[5]),0]);
  const front = tilt([Math.sin(q[5]),Math.cos(q[5]),0]);
  const across = [Math.cos(q[6]),-Math.sin(q[6]),0];
  const forward = [Math.sin(q[6]),Math.cos(q[6]),0];
  const head = add(add(add(chest,unit(add(up,[0,0,.5])),9),front),[0,q[7],q[8]]);
  function arm(side,i) {
    const target = q.slice(i,i+3);
    const shrug = clamp((target[2]-chest[2]-4)/10,0,1)*(1-native);
    const shoulder = add(add(chest,right,side*6),up,shrug*1.8);
    return limb(shoulder,target,7.4,d => add(add(add([0,-.25,-.3],front,d[2]),[0,0,1],-inner(d,front)),right,side*(.65-.15*native)),limit);
  }
  function leg(side,i) {
    const hip = add(pelvis,across,side*3.1);
    const bend=.25+2*clamp((14-pelvis[2])/7,0,1);
    const leg = limb(hip,q.slice(i,i+3),9.2,d => add(add([0,0,inner(d,forward)],forward,-d[2]),across,side*(bend+(.18-bend)*native)),limit);
    // Let the pelvis twist over a planted sole. Lift the heel first
    // behind the hip and let the toe follow the shin during the swing.
    const shin=unit(add(leg.end,leg.mid,-1)), h=Math.max(0,leg.end[2]-1);
    const swing=smooth(h/4.5), yaw=q[6]*swing+side*.075*(1-swing);
    const x=Math.sin(yaw), y=Math.cos(yaw), along=shin[0]*x+shin[1]*y;
    const roll=Math.max(swing,smooth((along-.48)/.46));
    const flat=1-roll*(1+shin[2]), tip=roll*along;
    const slope=clamp(tip/(Math.hypot(flat,tip)||1),-h/3.4,Math.min(1,h/1.1));
    const reach=Math.sqrt(Math.max(0,1-slope*slope))*(flat<0?-1:1);
    const axis=[x*reach,y*reach,slope];
    leg.toe=add(leg.end,axis,3.4);
    leg.heel=add(leg.end,axis,-1.1);
    return leg;
  }
  return {pelvis,chest,head,right,front,yaw:q[5],rh:arm(1,9),lh:arm(-1,12),rf:leg(1,15),lf:leg(-1,18)};
}

function draw(c,p,a,t,visible){
  const move=motion(a);
  const aim=a&&(a.fx||a.fy)?a:p,size=Math.hypot(aim.fx,aim.fy);
  const fx=visible?.dx??(size?aim.fx/size:1),fy=visible?.dy??(size?aim.fy/size:0);
  const active=!!move&&a.age>=a.wind&&a.age<a.wind+a.active;
  const q=visible?.q??visiblePose(p,a,t,fy);
  const hot=part=>active&&move.hot.includes(part);
  const limit=a?.boost?1.32:1.2;
  const sx=-fy,sy=fx;
  const at=v=>[sx*v[0]+fx*v[1],sy*v[0]*.53+fy*v[1]*.56-v[2]];
  const near=v=>sy*v[0]+fy*v[1];
  const depth=v=>near(v)*.83+v[2]*.55;
  const halfway=(a,b)=>depth(add(a,b))*.5;

  const rig=solveBody(q,1,limit);
  const {pelvis,chest,head,right,front}=rig;
  const shade=v=>shades[Math.round(8*clamp(1+near(add(v[0],v[1],-1))/5,0,1))];
  const parts=[];
  const put=(z,fn)=>parts.push({z,fn});

  for(const side of [-1,1]){
    const name=side>0?'rf':'lf',leg=rig[name],hip=leg.root;
    const tone=shade([hip,pelvis]),h=at(hip),m=at(leg.mid),e=at(leg.end);
    const toe=at(leg.toe),heel=at(leg.heel);
    const lit=hot(name);
    put(halfway(hip,leg.mid),()=>{
      bone(c,h,m,5.3,tone);
    });
    put(halfway(leg.mid,leg.end),()=>{
      bone(c,m,e,4.3,tone);
      line(c,heel,toe,lit?6.8:5.8,ink);
      if(lit){dot(c,...e,4.9,4.9,ink);dot(c,e[0]-.2,e[1]-.4,3.6,3.6,mint)}
      line(c,heel,toe,lit?4.2:3.1,lit?mint:tone[1],0,-.4);
      dot(c,...m,2.2,2.1,tone[0]);
    });
  }
  for(const side of [-1,1]){
    const name=side>0?'rh':'lh',arm=rig[name],shoulder=arm.root;
    const tone=shade([shoulder,chest]),s=at(shoulder),m=at(arm.mid),e=at(arm.end);
    const lit=hot(name),lead=side>0&&hot('shoulder'),grow=lit?1+(a.boost?.8:0):0;
    put(halfway(shoulder,arm.mid),()=>{
      bone(c,s,m,4.6,tone);
      if(lead){dot(c,...s,6,6,ink);dot(c,s[0]-.3,s[1]-.4,4.6,4.6,mint)}
      else dot(c,...s,3.5,3.5,tone[1]);
    });
    put(halfway(arm.mid,arm.end),()=>{
      bone(c,m,e,4.2,tone);
      dot(c,...e,3.4+grow,3.5+grow,ink);dot(c,e[0]-.4,e[1]-.5,2.1+grow,2.2+grow,lit?mint:ivory);
    });
  }
  const w=at(pelvis),b=at(chest);
  put(halfway(pelvis,chest),()=>{
    const l=at(add(chest,right,-5)),r=at(add(chest,right,5));
    line(c,w,b,13.5,ink);line(c,l,r,8.6,ink);dot(c,...b,7.8,6.8,ink);
    line(c,w,b,9.6,slate);line(c,l,r,5.6,slate,0,-.4);dot(c,b[0],b[1]-.8,6.7,5.5,light);
    const dx=b[0]-w[0],dy=b[1]-w[1],n=Math.hypot(dx,dy);
    const belt=n>2?[-dy/n*5,dx/n*5]:[5,0];
    line(c,[w[0]-belt[0],w[1]-belt[1]],[w[0]+belt[0],w[1]+belt[1]],3.4,ink);
    if(near(front)>-.3){
      const mark=add(chest,front,3.6);
      line(c,at(add(mark,right,-2.6)),at(add(mark,right,2.6)),2.2,active?mint:deep,0,1);
    }else line(c,b,[b[0]+(w[0]-b[0])*.55,b[1]+(w[1]-b[1])*.55],active?2.2:1.8,active?mint:slate);
  });
  put(depth(head),()=>{
    const [x,y]=at(head),yaw=q[5]*.3,face=[Math.sin(yaw),Math.cos(yaw),0];
    dot(c,x,y+.4,7.2,7.9,ink);dot(c,x,y-.4,6,6.6,slate);dot(c,x-1,y-1.5,5.1,5.3,ivory);
    if(near(face)>-.8){
      const g=at(face),u=x+g[0]*2.5,v=y+near(face)*2.7+.5;
      dot(c,u,v,4.5,2.7,ink);line(c,[u-2,v-.5],[u+2,v-.5],1.3,mint);
    }else line(c,[x-2,y+2],[x+2,y+2],1.6,'#386c77');
  });

  c.save();
  c.translate(p.x,p.y-Math.max(0,p.z||0));c.lineCap='round';c.lineJoin='round';
  parts.sort((m,n)=>m.z-n.z);
  for(const part of parts)part.fn();
  c.restore();
}
globalThis.MannequinPoses={rest,draw,sampleBody,visiblePose,solveBody};
})();
