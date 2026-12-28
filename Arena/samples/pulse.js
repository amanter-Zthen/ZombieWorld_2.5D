// E-07 K4 · With no second press thunder.js keeps its entire thunderseed
// throw. With a dash, the charged fist drives the player and the real surge
// pocket instead. That spends range on gathering. Only stormorb can compress
// the remaining current and make the one area strike at the end of the rush.
// See stormorb.js for the shared rotation, inward pressure and blast sources.
// https://eu.diablo3.blizzard.com/en-us/class/wizard/active/wave-of-force
// Keep the radial release of Impactful Wave. Here the same fixed pole first
// draws local bodies *after* transport. No reflection or extra damage phase.
//
// Riot, Ixtal's Impact and the designers' "Back to Basics" development notes
// https://www.leagueoflegends.com/en-gb/champions/skarner/
// https://www.leagueoflegends.com/en-sg/news/dev/champion-roadmap-october-2023/
// Keep acceleration and a physical pickup before the payoff. Omit wall
// traversal and pinning. The second input still moves targets on its own.
// https://realtimevfx.com/t/discharge-strike-vfx-breakdown/10878
// Illusorisch, directional strike and UV offsets. Pass current along several
// differently timed, irregular conductors. Only the far end collapses inward.
// References read as text, no clip measurements or imported assets.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,hypot,sin,PI,floor}=Math;
  const launch=44,brake=76,hit=112,free=117,end=161;
  const surge={along:30,width:23};
  const gather={from:brake,radius:92,speed:5.3};
  const zone={at:hit,until:hit+4,anchor:brake,along:surge.along,side:0,shape:'disc',reach:57,group:1};
  // Keep thunderseed's displacement and tangent through 44. The five-tick
  // launch peaks at 7.5 px/tick, holds speed through the carry, then brakes
  // to zero once. Either rush travels 182 px net in a clear lane, with or
  // without the third press. Target positions never enter the curve.
  // Shift rehearsal back so the pole still lands at x456 beside the dummy.
  const study={
    inputs:[[1,'贯星雷梭',0],[2,'位移',launch],[3,'凝雷成珠',brake]],
    beats:[[0,'周身引电'],[22,'沉肩蓄雷'],[launch,'踏雷疾进'],[54,'卷敌同行'],
      [68,'收步聚拢'],[brake,'合掌回收'],[88,'引电聚敌'],[99,'旋雷收紧'],[108,'压至一点'],[hit,'近身雷爆'],
      [free,'震退收手'],[126,'分枝触地'],[143,'余电散去'],[end,'归静']],
    x:[[0,244],[40,241],[launch,239.592,-.576],[49,263.632,7.5],
      [65,379.2,6.67],[brake,426],[end,426]],
    z:[[0,0],[end,0]],surge,gather,decisionSpan:[64,brake],join:88,contact:hit,peak:hit+3,hold:3,
    recoverAt:free,fade:hit+11,end,strike:'bolt',response:{push:72,span:31,lift:31,hang:40},
    tint:'#e9bcff',dust:[]
  };
  A.arts.pulse={
    id:'pulse',title:'奔雷聚爆',element:'E-07',tier:4,kind:'combo',ready:1798392884531,
    source:'Arena/samples/pulse.js',
    idea:'把贯星雷梭蓄在拳上，迎着敌阵冲去，推着对手一同前行。刹步收雷成珠，再把两侧的敌人卷到身前，一掌震开。',
    scale:'四阶 · 放弃雷梭的远射，换取可转向的冲阵和更大范围的雷爆。少按最后一键，只把人推到冲刺尽头。',
    poseNote:'沿用贯星雷梭的沉身拉拳。右肩领冲，前脚刹稳。双掌逆向翻转，把游电压到一点，蹬地送掌放雷。',
    inputSources:[{key:1,ability:'thunderseed',detail:'将周身细雷蓄入右拳'},
      {key:2,branch:'rush',detail:'沿行进方向卷住并推走对手'},
      {key:3,ability:'stormorb',detail:'收拢电流，在冲刺尽头引爆雷珠'}],
    plan:{id:'pulse',element:'E-07',tier:4,delivery:'strike',path:['thunderseed','dash','stormorb'],
      aim:'manual',commit:88,contact:{strike:'bolt',at:hit,zones:[zone]},
      release:free,tail:end,stops:[['thunderseed'],['thunderseed','dash']],focusAfter:2},
    layers:[
      {id:'drive',name:'奔雷卷锋',at:62},{id:'charge',name:'雷梭起势',at:36},
      {id:'wake',name:'转向留电',at:66},{id:'pearl',name:'回流结珠',at:86},
      {id:'inflow',name:'回卷摄敌',at:94},{id:'burst',name:'雷珠崩裂',at:hit+3},
      {id:'earth',name:'窜电灼地',at:hit+14},
      {id:'shock',name:'震身飞电',at:hit+6},{id:'light',name:'雷火映身',at:74}
    ],
    study,poses,draw
  };

  function poses(h){
    const {key,ready}=h;
    // Use the actual admitted keys, including the held coil. poses() returns
    // fresh keys for the compiler. The active base remains independent.
    const start=A.arts.thunderseed.poses(h).filter(k=>k.t<=launch);
    return [...start,
      key(47,[0,2,10.1],[.81,.1,.35,.05,-3],[11,-5,16],[-6,16,20],[5,-14,2],[-5,6,3]),
      // The shoulder clears the coil at top speed. The feet sweep back
      // against the root during the two contacts at x313 and x377.7.
      key(50,[0,4,12.8],[.99,-.07,-.58,-.52,-4],[8,22,20],[-9,-5,20],[5,-15,5],[-5,3,7]),
      key(54,[0,4,12.1],[.94,-.08,-.83,-.37,-3],[4,26,20],[-9,-7,18],[5,-8,7],[-5,12,1]),
      key(55,[.3,4,11.6],[.93,-.08,-.82,-.34,-3],[4.3,26,19.5],[-9.2,-7,18],[5.3,-5.4,7.4],[-5,4.6,1]),
      key(56,[.7,4,10.9],[.93,-.07,-.81,-.31,-3],[4.7,26,18.5],[-9.6,-7,18],[5.7,-2.2,7.8],[-5,-2.76,1]),
      key(57,[1,4,10.6],[.92,-.07,-.8,-.28,-3],[5,26,18],[-10,-7,18],[6,1,8],[-5,-10.08,1]),
      key(59,[1,4,11.5],[.9,-.06,-.79,-.21,-3],[5,26,18],[-11,-6,18],[6,7,6],[-5,-14,5]),
      key(63,[0,3,12.4],[.84,-.05,-.68,-.4,-3],[7,25,19],[-10,-3,18],[5,12,1],[-5,-9,6]),
      key(64,[0,3,12],[.83,-.05,-.67,-.37,-3],[6.7,25,18.7],[-10,-2,18.2],[5,5.18,1],[-5.3,-7.3,6.7]),
      key(65,[0,3,11.3],[.83,-.04,-.66,-.29,-3],[6.3,25,18.3],[-10,-1,18.6],[5,-1.54,1],[-5.7,-5.3,7.6]),
      key(66,[0,3,10.9],[.82,-.04,-.64,-.22,-3],[6,25,18],[-10,0,19],[5,-8.14,1],[-6,-3,8]),
      key(68,[0,3,11.5],[.77,-.03,-.55,-.13,-3],[6,23,18],[-9,3,20],[6,-13,5],[-6,3,7]),
      // Send the front heel ahead of the hips. Catch the last 4.58 px
      // with that heel at x438 while the rear foot sets down at x414.
      key(72,[0,2,10],[.69,.02,-.28,.09,-2],[9,22,15],[-8,12,25],[6,-9,3],[-6,14,4]),
      key(73,[0,1.8,9.7],[.67,.02,-.23,.1,-2],[9,22,14],[-8,14,26],[6,-8,2],[-6,16.58,1]),
      key(74,[0,1.5,9.3],[.65,.025,-.19,.11,-2],[9.5,22.5,12.5],[-7.5,15.5,27],[6,-9.91,1],[-6,14.09,1]),
      key(76,[0,1,8.6],[.61,.03,-.1,.13,-2],[10,23,10],[-7,19,29],[6,-12,1],[-6,12,1]),
      key(81,[0,0,10],[.45,.07,.14,.16,-1],[9,20,9],[-6,17,33],[6,-12,1],[-6,12,1]),
      key(87,[0,-1,11.2],[.27,.1,.41,.24,-1],[10,16,12],[-7,19,31],[6,-12,1],[-6,12,1]),
      key(93,[1,-2,12],[.16,.17,.64,.32,-1],[12,11,15],[-4,19,32],[6,-12,1],[-6,12,1]),
      key(99,[1,-2,11],[.17,.15,.66,.33,-1],[12,12,20],[-4,18,29],[6,-12,1],[-6,12,1]),
      key(104,[0,-2.5,9.9],[.3,.1,.63,.19,-1],[8,11,22],[-7,18,23],[6,-12,1],[-6,12,1]),
      key(107,[0,-2,9.5],[.36,.08,.5,.09,-1],[9,16,15],[-5,19,25],[6,-12,1],[-6,12,1]),
      key(110,[0,2,11.6],[.54,-.03,-.09,-.25,-2],[6,24,17],[-5,24,22],[6,-12,2],[-6,12,1]),
      key(112,[0,4,12.2],[.61,-.1,-.37,-.42,-3],[4,28,17],[-5,25,22],[6,-12,3],[-6,12,1]),
      key(115,[0,.4,12.8],[.15,-.09,-.31,-.26,-1],[14,18,14],[-12,18,28],[6,-12,1],[-6,12,1]),
      key(117,[0,-1,11.9],[.04,-.05,-.23,-.08,0],[15,12,13],[-14,13,26],[6,-12,1],[-6,12,1]),
      key(125,[0,-2,10.6],[.38,.06,.15,.16,-1],[11,5,11],[-11,11,19],[6,-12,1],[-6,12,1]),
      key(134,[0,0,14],[.17,.03,.2,.19],[9,4,16],[-7,9,21],[5,-7,2],[-6,9,1]),
      key(145,[0,0,16.4],[.09,.01,.2,.19],[8,4,19],[-6,10,23]),ready(end)];
  }

  function seed(c,p,s,front){
    const q=s.sequence;
    // Ask the approved renderer for its own charge only. The stage origin
    // translates the rehearsal. No shot, target or impact is synthesized.
    const placed=q.live?q:{...q,live:true,dx:1,dy:0,originX:study.x[0][1],originY:232};
    // Reuse the light, but redraw the exact live pose under its mask. The
    // shorter charge has its own tangents and can enter from a moving guard.
    const opening={...placed,id:'thunderseed',contact:59,confirmedTargets:[],
      guardPose:A.performance.frame(p,q)};
    A.arts.thunderseed.draw(c,p,{...s,sequence:opening},front,key=>key==='charge');
  }

  // Each tooth of the wake is emitted at a recorded player root. Take its
  // tangent there, not at the current elbow. A corner stays in the street
  // even through a hard turn, a collision or movement after the detonation.
  function tracks(c,p,q,F){
    const {add,rand,channel,ramp,arc,glow}=F;
    const space=A.direction.space(p,q),t=q.t;
    const stop=min(t,brake),k=q.live && !q.committed ? 1-ramp(t,68,76) : 1-ramp(t,brake+1,brake+17);
    if(t<47 || !k)return;
    const points=[];
    for(let j=46;j<=stop;j++){
      const a=space.root(j-1),b=space.root(j),d=hypot(b.x-a.x,b.y-a.y);
      if(d>.1)points.push({at:j,b,dx:(b.x-a.x)/d,dy:(b.y-a.y)/d});
    }
    if(points.length<2)return;
    for(const [i,v,z,w] of [[0,-9,3,6],[1,6,15,15],[2,-1,28,7],[3,12,1,3.6]]){
      const path=[];
      for(const {at,b,dx,dy} of points){
        const age=t-at,side=v+(rand(i,at,7)-.5)*7;
        const rise=z+(rand(i,at,11)-.5)*7;
        const u=1-ramp(age,9+i*2,20+i*4);
        const tooth=add(b,-dy*side,dx*side-rise);
        tooth.r=u*ramp(age,0,6)*(.62+.69*rand(i,at,8));
        path.push(tooth);
      }
      channel(c,path,w,i*67,t-launch,k,0,.86);
    }
    for(const {at,b,dx,dy} of points){
      const age=t-at;
      if(at%5 || age>=23)continue;
      const dir=at%2?1:-1,loss=ramp(age,8,23);
      const claw=add(b,-dx*17-dir*dy*22,-dy*17+dir*dx*22-6);
      arc(c,add(b,0,-12),claw,4.6,at,age,k,-dir*5,loss);
      glow(c,b,24,7,.52*k*(1-loss));
    }
  }

  function drive(c,p,q,front,F){
    const {add,arc,channel,glow,rand,ramp}=F;
    const {t,dx=1,dy=0}=q;
    const k=ramp(t,launch-1,49)*(1-ramp(t,69,77)),age=t-launch;
    if(k<.01)return;
    const grip=A.performance.grip(p,q);
    const pocket=q.pull??add(p,dx*surge.along,dy*surge.along);
    const right=dx<0?-1:1;
    const deck=(u,v,h)=>add(pocket,dx*u-dy*v*right,dy*u+dx*v*right-h);
    const hub=deck(0,0,18);
    const rhythm=floor(age/7);
    if(!front){
      glow(c,hub,43,29,k*.84,Math.atan2(dy,dx));
      arc(c,grip.elbow,hub,10.5,54+rhythm,age%13,k,7);
      arc(c,grip.palm,hub,8,18+rhythm,age%9,k,-5);
    }
    // A broad conductive prow opens sideways, rolls inwards and pinches at
    // each tip. The edge rarely forms a continuous outline. Opposing hooks
    // overlap in depth as the planted shoulder turns north or south.
    for(const sign of [-1,1]){
      if((sign*dx*right+dy*.35>=0)!==front)continue;
      const path=[];
      for(let n=0;n<=12;n++){
        const u=n/12,fan=surge.width*sin(PI*.69*u);
        const up=18+sign*5*sin(PI*u)+6*sin(u*4.2+age*.22);
        const off=4*(rand(32*sign,n)-.5);
        const p=deck(6-34*u*u+off,sign*fan,up+off);
        p.r=min(1,(1-u)*5)*(.9+.27*sin(1.7*n+age*.23));
        path.push(p);
      }
      channel(c,path,sign>0?13:18,79+sign,age%17,k);
      const tooth=path[5],tail=deck(-34,sign*17,sign>0?41:5);
      arc(c,tooth,tail,5.6,136+sign+rhythm,age%13,k,-9*sign);
      arc(c,tail,path[10],3,16+sign+rhythm,age%10,k,6*sign);
    }
    if(front){
      // The live solver supplies exactly the bodies engaged by this thrust.
      // These tethers indicate transport. Hit sparks wait for the final disc.
      for(const [i,b] of (q.pull?.targets??[]).entries()){
        const side=i%2?1:-1;
        arc(c,grip.palm,add(b,0,-18),4.3,51+i+rhythm,age%9,k,side*9);
        arc(c,add(b,side*7,-27),add(b,-side*5,-6),3.3,21+i+rhythm,age%7,k,side*11);
      }
    }
  }

  function cinch(c,p,q,spot,front,F){
    const {t}=q;
    const {add,between,arc,channel,rand,ramp,glow}=F;
    // Let the tail overtake the hands. Three branches are stripped from
    // the old track, fold past the wrists and disappear into the new pole.
    const space=A.direction.space(p,q);
    for(let i=0;i<3;i++){
      const age=t-brake-i*2;
      if(age<0 || age>=17 || front!==(i===1))continue;
      const start=space.root(50+i*5),k=1-ramp(age,10,17);
      const drag=ramp(age,0,14),u=.15+.82*drag;
      const tail=between(add(start,0,-6-11*i),spot,u),bend=(i===1?22:-26)*(1-drag);
      const path=[];
      for(let j=0;j<=12;j++){
        const v=j/12,off=(bend+(rand(i,j,16)-.5)*11)*sin(v*PI);
        path.push({...add(between(tail,spot,v),-(q.dy??0)*off,(q.dx??1)*off),r:min(1,v*4)*(.72+.48*rand(i,j))});
      }
      channel(c,path,i===2?7:11,44*i,age,k,0,.97);
      glow(c,tail,19,11,k*.45);
      arc(c,path[7],add(spot,0,15),3.7,19+i,age,k,-7);
    }
  }

  // A rising return stroke tears out of the impact, two ticks behind the
  // lateral flash. As the heel breaks up, its two upper limbs linger aloft.
  // The bend and the fork belong to this point, never to the camera.
  function vent(c,spot,a,F){
    const {add,arc,glow,channel,ramp,rand}=F;
    if(a<1 || a>=34)return;
    const k=1-ramp(a,11,31),path=[];
    const head=1-Math.exp(-.36*a),foot=ramp(a,5,20)*.8;
    for(let j=0;j<=17;j++){
      const f=j/17,u=foot+(head-foot)*f;
      const tear=sin(PI*f)*(rand(j,126)-.5);
      path.push({...add(spot,10*sin(6*u)+14*tear,-16-u*72),
        r:min(1,(1-f)*4)*(.84+.28*sin(2.1*j-a*.4)+.64*Math.exp(-(((f-.7)/.17)**2)))});
    }
    channel(c,path,23,92,a,k,ramp(a,9,30));
    glow(c,path[7],34,48,.65*k);
    for(const sign of [-1,1]){
      const t=a-(sign>0?3:5);
      if(t<0)continue;
      const rise=1-Math.exp(-.43*(t+1));
      const joint=add(spot,sign>0?3:-8,sign>0?-54:-43);
      const tip=add(joint,sign*(28+8*rand(sign,11))*rise,-rise*(23+sign*8));
      arc(c,joint,tip,8.5,97+sign,t,k,-12*sign,ramp(t,5,21));
      arc(c,tip,add(tip,sign*14,-8),4.8,12+sign,t,k,8,ramp(t,3,15));
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t,dx=1,dy=0}=q;
    if(t<=launch){
      if(on('charge'))seed(c,p,s,front);
      return;
    }
    const F=A.arts.stormorb.lightning;
    const {add,glow,ramp,arc}=F;
    const {spot,blocked}=F.mark(p,s,zone);
    const pocket=q.pull??spot,age=t-hit;
    const spent=q.live && !q.committed;
    const packed=t>=brake && !spent;
    const hot=ramp(t,launch-1,49)*(1-ramp(t,70,77));
    const focus=F.compression(spot,gather,zone,t);
    const fold=packed?ramp(t,75,80)*focus.level:0;
    const core=focus.at;
    const size=fold*focus.radius;
    c.save();c.globalCompositeOperation='lighter';
    if(on('light')){
      if(!front){
        const charge=.72+.17*ramp(t,launch,59);
        const grade=spent ? 1-ramp(t,69,76) : 1-ramp(age,8,43);
        F.shade(c,charge*grade);
        const w=zone.reach*(1-.58*focus.pinch*(1-ramp(age,0,4)));
        F.lightRoad(c,pocket,packed?w:33,packed?1-ramp(age,7,31):hot,q.detached?null:p);
      }else{
        const amount=spent ? 1-ramp(t,69,76) : 1-ramp(t,hit+1,free+1);
        const light=packed ? core : F.between(A.performance.hand(p,q),add(pocket,0,-18),ramp(t,44,52));
        F.spill(c,p,q,light,amount);
      }
    }
    if(!front && on('wake'))tracks(c,p,q,F);
    if(t<=brake && on('drive'))drive(c,p,q,front,F);
    if(on('charge') && t<brake){
      const arm=A.performance.grip(p,q);
      F.feed(c,p,q,arm.palm,t,.91*(1-ramp(t,68,76)),front);
      if(front===arm.front && t<53){
        const last=A.direction.space(p,q).root(launch);
        const origin=A.performance.hand(last,{id:'thunderseed',t:launch,dx,dy});
        arc(c,add(origin,-17*dx,10-17*dy),arm.palm,6,82,t-launch,1-ramp(t,48,53),-6);
      }
      if(!front)glow(c,arm.palm,21,18,.78*(1-ramp(t,68,76)));
    }
    if(packed){
      if(on('pearl')){
        cinch(c,p,q,core,front,F);
        if(fold>.01){
          F.feed(c,p,q,core,t,fold*(1-.74*focus.pinch),front);
          F.sphere(c,core,size,focus.spin,fold,front);
        }
      }
      if(!blocked){
        if(on('inflow'))F.inflow(c,s,spot,gather,zone,focus,front);
        if(!front && on('burst'))vent(c,spot,age,F);
        F.detonate(c,s,spot,zone.reach,age,front,on('burst'),on('earth'));
        if(on('shock'))F.struck(c,s,spot,front);
      }else if(!front && on('earth') && age>=0)arc(c,core,spot,6,19,age,.85,6,ramp(age,3,19));
    }
    c.restore();
  }
})();
