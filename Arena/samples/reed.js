/* E-02 / K2 · The palm and seed-to-root handoff come from the approved
   briar.js cast, groundRun and branches. One press scatters a handful
   of seeds. The upward growth interrupts a group at midrange, trading
   the bind for a planting delay and a gap under the throw. No hit in flight.

   Reference notes (official descriptions and artist accounts, no clip timing):
   https://www.leagueoflegends.com/en-us/champions/zyra/
   Garden of Thorns separates placement from activation. Keep that distinction
   within one input and leave out persistent summons and repeat attacks.
   https://www.sidefx.com/community/encanto/
   Jake Rice, Isabela's Flowers: control the main growth curves first, add
   overlapping motion last. Open the bracts after the woody point clears them.
   https://80.lv/articles/growing-ivy-vfx-breakdown
   Raimondo Della Calce, Animation. Start each leaf's curl when its own
   node emerges. Let the blade settle as later shoots break the surface.
   https://www.sidefx.com/community/walt-disney-animation-studios-moana/
   John Kosnik and Jesse Erickson describe growth paths driving both branching
   and surface changes. Give each seed its own moving root tips and bud clock.
   https://pmc.ncbi.nlm.nih.gov/articles/PMC4930488/
   Hofhuis et al., Fig. 1 A–C: valves turn back while the seeds separate.
   https://80.lv/articles/making-attack-vfx-with-butterflies
   Parag Ponkshe, Petals animation: bank the folded wing around its kernel.
   All shapes and motion are original. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const id='reed', title='落籽生棘';
  // Each row is one throw, in emergence order. Tuples give the release
  // from the palm, forward and lateral offsets, crown radius and first hit.
  // Keep a seed near the sight line. Vary the flanks, depth and which
  // catches up first. All crowns share one M-0012 strike group.
  const contact=44, release=57, end=88;
  const [zones,...zoneVariants]=[
    [[23,60, 0,15,44],[22,44,-24,12,47],[25,84, 17,13,51]],
    [[24,56,-4,14,44],[25,80,  7,13,46],[22,45, 15,11,49],[23,68,-24,12,52]],
    [[23,63, 2,14,44],[22,48,-19,11,45],[25,82,-10,13,47],[26,69, 23,11,50],[24,41, 15,12,52]],
    [[23,57, 3,15,44],[22,44,-11,12,47],[26,73, 19,11,48],[24,69,-20,13,51]],
    [[24,61,-5,14,44],[25,78, 16,13,48],[22,45,  7,12,50]],
    [[23,61, 3,14,44],[25,82, -6,12,46],[22,54,-23,13,51]],
    [[24,55,-2,15,44],[25,80,-17,13,48],[22,53, 22,12,52]],
    [[24,59, 1,14,44],[22,44, 14,12,46],[26,77,-21,11,48],[23,52,-23,13,49],[25,81, 12,12,52]],
    [[23,57,-3,15,44],[26,75,  5,13,45],[24,63, 21,12,48],[22,43,-18,11,50],[25,67,-22,12,51]],
    [[23,61, 3,15,44],[25,79,-11,12,46],[22,45, 14,13,48],[24,52,-22,11,51]],
    [[24,59,-2,14,44],[23,65, 22,11,47],[22,44,-17,12,50],[26,83, -3,13,52]],
    [[25,57,-1,14,44],[22,46,-22,12,46],[24,73, 18,11,47],[23,43, 10,13,49],[26,77,-16,12,51]],
    [[23,63,-4,15,44],[22,48, 14,13,46],[25,70, 21,12,52]],
    [[25,58, 4,14,44],[22,53,-21,12,45],[24,77,-13,13,49],[23,44, 19,11,51]],
    [[24,54, 3,14,44],[26,81, -3,12,47],[22,43,-10,11,48],[25,67, 21,13,50],[23,64,-22,12,52]],
    [[23,59,-5,15,44],[22,44, 12,12,48],[25,74, 15,13,51]],
    [[23,59, 2,15,44],[24,72,-15,13,46],[26,82, 14,11,50],[22,44,-10,12,51]],
    [[24,58, 1,14,44],[22,47, 17,13,48],[25,80,  5,12,49],[23,59,-24,11,52]],
    [[23,62,-1,14,44],[25,70, 22,11,45],[22,44,  1,12,47],[26,83,-11,13,49],[24,50,-23,11,52]],
    [[23,58, 4,14,44],[25,82, -9,13,47],[22,45,-19,12,52]],
    [[24,55,-3,15,44],[26,72, 14,11,47],[23,73,-19,12,49],[22,49, 18,13,50]],
    [[25,58,-4,14,44],[23,42,-17,11,46],[22,52, 17,12,49],[24,68, 20,11,50],[26,77,-10,13,52]],
    [[23,62, 0,15,44],[22,44,  4,12,47],[25,72,-23,13,50]],
    [[24,57, 4,14,44],[25,66,-17,12,45],[23,43, 16,13,48],[26,81, 10,11,49],[22,45,-16,12,51]]
  ].map(row=>row.map(([anchor,along,side,reach,at],i)=>({
    shape:'disc',anchor,along,side,reach,at,group:1,
    until:i===row.length-1 ? release-1 : at+(reach>=14?6:reach===11?4:5)
  })));
  const plan={delivery:'strike',id,element:'E-02',tier:2,path:[id],aim:'manual',
    contact:{strike:'slam',at:contact,zones,zoneVariants},release,tail:end,commit:18,stops:[],focusAfter:null};
  const study={
    inputs:[[1,title,0]],join:plan.commit,contact,peak:53,end,hold:1,recoverAt:release,
    strike:plan.contact.strike,fade:81,tint:'#d4ed80',dust:[],
    beats:[[0,'掌心结荚'],[10,'引臂'],[18,'踏步翻腕'],[22,'开荚撒籽'],[36,'落地扎根'],
      [40,'破壳抽芽'],[44,'提掌催棘'],[47,'侧棘破土'],[51,'群棘齐展'],[57,'收势'],
      [64,'枯折'],[75,'落叶'],[end,'归静']],
    x:[[0,393.5],[7,392],[15,389.5],[19,391,.98],[23,398,2.28],[25,402],[34,402.7],
      [40,401],[49,398],[57,399],[end,399]],
    z:[[0,0],[end,0]],response:{push:6,span:14,lift:14,hang:20}
  };

  A.arts[id]={
    id,title,tier:2,element:'E-02',kind:'single',source:'Arena/samples/reed.js',ready:1798392777483,
    plan,study,
    inputSources:[{key:1,single:id,tier:2,detail:'翻腕撒籽，提掌催生木刺'}],
    idea:'借缠藤落种生根的本领，翻腕撒出三五粒种子。落点有疏有密，提掌时，木刺从嫩芽间先后破土，把附近的敌人挑起来。',
    scale:'木系二阶 · 放弃缠缚，换来一次挑起多个敌人的机会。飞籽不伤人，要预判敌人的走位。每个敌人只会被挑起一次。',
    poseNote:'按键时定向，未推方向就朝身前撒籽。沉肩托荚，跨步翻腕，掌心随种子压低。见芽后蹬地提掌，木刺破土，枝叶随即枯折。',
    layers:[
      {id:'reed-thorn',name:'木刺破土',at:53},
      {id:'reed-hull',name:'掌心裂荚',at:20},
      {id:'reed-flight',name:'翻翅撒籽',at:30},
      {id:'reed-roots',name:'分根入土',at:46},
      {id:'reed-bud',name:'开壳抽芽',at:43},
      {id:'reed-bark',name:'刺节展叶',at:53},
      {id:'reed-crack',name:'命中挑刺',at:48},
      {id:'reed-fall',name:'枯折飘落',at:68}
    ],
    poses({key,ready}){
      // The lead heel plants at x=411. The rear heel comes down as the
      // hand follows the falling seeds, then drives a palm-up scoop.
      return [
        ready(0),
        key(6,[.3,-1,15],[.18,.03,.32,.21],[5,9,20],[-3,12,23],[5,-4.8,1],[-5,7.2,1]),
        key(11,[.8,-1.4,13],[.27,.11,.56,.31],[7,3,17],[-3,9,20],[5,-3,1],[-5,9,1]),
        key(15,[1,-1.8,11.7],[.31,.15,.8,.42,-1],[9,-4,14],[-6,10,22],[5,-2,1],[-5,10,1]),
        key(19,[.6,.5,12.6],[.22,.09,.62,.04,-1],[9,-2,16],[-7,13,25],[5,-3.5,1],[-5,13,4.7]),
        key(22,[0,2.4,13.5],[.36,.02,-.02,-.31,-2],[8,11,21],[-9,6,25],[5,-8,1.8],[-5,14.8,1.3]),
        key(25,[-1,3,13],[.52,-.07,-.82,-.49,-3],[3,20,25],[-8,-5,19],[5,-14.5,3.5],[-5,9,1]),
        key(28,[-1,3.7,12.2],[.58,-.1,-.96,-.5,-3],[3,22,23],[-9,-7,17],[5,-14.5,4],[-5,8.8,1]),
        key(34,[0,2.2,11.6],[.63,-.02,-.71,-.34,-2],[9,19,14],[-9,-4,19],[5,-12,3],[-5,8.3,1]),
        key(40,[.5,.4,10],[.67,.12,-.14,-.09,-2],[11,13,8],[-7,7,21],[5,-10,1],[-5,10,1]),
        key(44,[1,-.5,13.4],[.27,.1,-.35,-.14,-.5],[9,17,17],[-8,5,24],[5,-8.6,1],[-5,11.4,1]),
        key(48,[.4,-1,15.6],[-.1,.09,-.59,-.22,1],[5,15,33],[-7,-1,22],[5,-7,1],[-5,13,2]),
        key(51,[0,-1,16],[-.17,.05,-.38,-.14,1],[7,10,38],[-7,3,21],[5,-7,1],[-5,12,3]),
        key(57,[0,0,15.4],[.08,.02,.05,.09],[10,7,27],[-6,10,24],[5,-8,1],[-5,8,1]),
        key(64,[0,0,16.4],[.1,.01,.25,.19],[9,4,19],[-6,10,23],[5,-6,1],[-5,6,1]),
        ready(end)
      ];
    },
    draw
  };

  const {sin,cos,PI}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const run=(t,a,b)=>clamp((t-a)/(b-a));
  function ease(t,a,b){const v=run(t,a,b);return v*v*(3-2*v);}
  const mix=(a,b,u)=>a+(b-a)*u;
  const lerp=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
  const add=(a,x,y)=>({x:a.x+x,y:a.y+y});
  function fill(c,color,points){
    c.beginPath();
    c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.closePath();c.fillStyle=color;c.fill();
  }
  // A curved surface has different widths on its two sides. Change the
  // sign of a fold to roll the darker side through the highlight.
  function strip(c,color,a,b){
    fill(c,color,[...a,...b.slice().reverse()]);
  }
  const night='#102d29', pine='#176542', lichen='#97cc56', cream='#fff3a5';
  function sap(c,p,r,intensity){
    if(r<.25 || intensity<=0)return;
    const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,'#fff783d4');g.addColorStop(.4,'#e2ea5670');g.addColorStop(1,'#95ea4400');
    c.save();c.globalAlpha*=intensity;
    c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2);c.restore();
  }
  function nut(c,at,rotation,size,light){
    if(size<.08)return;
    c.save();c.translate(at.x,at.y);c.rotate(rotation);c.scale(size,size);
    c.beginPath();c.moveTo(-4.5,-.2);c.quadraticCurveTo(-.9,-3.9,2.1,-2.4);
    c.bezierCurveTo(5.2,-1.1,3,3.6,-.1,2.5);c.closePath();c.fillStyle='#452e23';c.fill();
    c.beginPath();c.ellipse(.2,-.36,2.9,1.95,.23,0,PI*2);c.fillStyle=light?'#ffd356':'#c48032';c.fill();
    c.fillStyle=light?'#fffbc4':'#ffd473';c.fillRect(.1,-1.8,1.85,1.05);c.restore();
  }

  // a = root at the hard kernel, b = torn tip. The broad free edge
  // bends away from the midrib, the stiffer edge has two small notches.
  function wing(c,a,b,w,bow,roll,bright){
    const vx=b.x-a.x,vy=b.y-a.y,length=Math.hypot(vx,vy);
    if(length<.7 || w<.16)return;
    const nx=-vy/length,ny=vx/length;
    const radius=w*(.14+.86*Math.abs(roll));
    function v(s,h){
      const r=s*(1-s)*4*bow+h*radius;
      return {x:a.x+vx*s+nx*r,y:a.y+vy*s+ny*r};
    }
    const shade=roll<0, sun=bright && !shade;
    const edge=[a,v(.23,-.48),v(.52,-.94),v(.7,-.93),v(.82,-.6),v(.81,-.35),v(.94,-.26),b];
    const ridge=[a,v(.24,-.08),v(.58,.1),v(.79,.08),b];
    const lip=[a,v(.23,.43),v(.53,.58),v(.61,.41),v(.63,.51),v(.82,.32),b];
    strip(c,night,edge,lip);
    strip(c,sun?'#78ae39':shade?'#226644':'#329452',edge,ridge);
    strip(c,shade?'#468955':sun?'#d8ec73':'#99d764',ridge,
      [a,v(.23,.31),v(.48,.45),v(.67,.36),v(.82,.23),b]);
    if(radius>1.1){
      strip(c,sun?'#f9ffb6':shade?'#90c371':'#d4f394',ridge,
        [a,v(.27,-.25),v(.54,-.04),v(.76,.01),b]);
      fill(c,sun?'#d7ed69':'#79b85a',[v(.32,-.07),v(.72,-.82),v(.56,-.4)]);
      fill(c,shade?'#438e67':'#bdf07f',[v(.12,-.25),v(.52,-.94),v(.73,-.87),v(.47,-.73)]);
    }
  }

  // The capsule swells between the hands. Its pointed tip progressively
  // rolls toward the wrist, exposing a pale seed bed along the torn seam.
  function capsule(p,q){
    const t=q.t;
    const grip=A.performance.grip(p,q), h=grip.palm;
    const swell=ease(t,2,14), drive=ease(t,15,24), slack=ease(t,28,38);
    const size=swell*(1-.47*slack), dx=q.dx??1,dy=q.dy??0;
    // A raised axis carries a small cross-body slant even in a rear view.
    const side=dx<0?-1:1;
    const theta=Math.atan2(dy,dx)-(.78-.5*drive+.21*sin(.26*t));
    const cs=cos(theta),sn=sin(theta);
    const local=(x,y)=>add(h,size*(x*cs-y*sn),size*(y*cs+x*sn));
    const reach=19-6*drive;
    function socket(seed){
      // Kernels alternate across the seam. The tip empties first while
      // the rest stay attached to the wrist through the follow-through.
      const u=seed.seat;
      return local(reach*u,seed.row-1.16*sin(PI*u));
    }
    return {grip,side,theta,size,local,slack,reach,socket};
  }
  function shell(c,p,q,front,on,seeds){
    const t=q.t;
    if(t<=2 || t>=38 || q.detached)return;
    const {grip,side,theta,size,local,slack,reach,socket}=capsule(p,q);
    const drive=ease(t,15,24);
    c.save();c.globalAlpha*=1-slack;
    // While compressed the fruit lies across the chest. Leave its stalk
    // behind the far arm. After the split, one valve hinges out of view.
    const nearPod=grip.front || t<25;
    const hull=on('reed-hull');
    if(hull && front===nearPod){
      const light=ease(t,8,20)*(1-ease(t,24,31));
      sap(c,local(reach*.46,-1),11*size,light*.53);
    }
    if(hull){
      for(const k of [-1,1]){
        const near=nearPod || k*side>0;
        if(near!==front)continue;
        const open=ease(t,k<0?20:21,k<0?28:30);
        const edge=[],seam=[],ridge=[],rim=[];
        // Bend the two valves by different amounts, then drop the broken
        // one. The base stays at the reach-limited palm through the snap.
        for(let i=0;i<=15;i++){
          const u=i/15, bend=open*(k<0?4.1:3.38);
          const l=reach+open*(k<0?11:8);
          const a=bend*u, x=bend?l*sin(a)/bend:l*u;
          const y=k*(bend?l*(1-cos(a))/bend:0);
          const radius=(5.65+1.4*drive)*Math.pow(Math.max(0,sin(PI*u)),.66);
          const curl=1-.37*open;
          const point=f=>local(x-sin(a)*f*radius*curl,
            y+k*(cos(a)*f*radius*curl-1.3*sin(u*PI))+(k>0?3*u*slack:0));
          edge.push(point(1.09));ridge.push(point(.51+.07*sin(u*13)));
          seam.push(point(0));rim.push(point(.2));
        }
        strip(c,night,edge,seam);
        strip(c,k<0?pine:'#366437',edge,ridge);
        strip(c,k<0?lichen:'#79a734',ridge,rim);
        strip(c,t<18?'#d8ed79':cream,rim,seam);
      }
      if(front===grip.front){
        wing(c,local(1,0),local(-13-4*drive,6*side),3.9,3*side,.92,false);
        wing(c,local(-1,0),local(-5,-(8+5*drive)*side),2.2,-2*side,.74,true);
      }
    }
    if(front===nearPod && on('reed-flight')){
      for(const seed of seeds)if(t<seed.z.anchor)nut(c,socket(seed),theta,size*seed.kernel,t>=15);
    }
    if(hull && front && t>=10 && t<28){
      const tension=ease(t,10,20)*(1-ease(t,23,28)),glint=ease(t,13,24);
      c.globalAlpha*=tension;
      const knot=local(reach*glint,-1);
      sap(c,knot,6+glint*2,.52);
      fill(c,'#ffffc5',[local(reach*glint-7,-1),add(knot,0,-1.2),local(reach*glint+4,-1),add(knot,0,1.2)]);
    }
    c.restore();
  }

  // Derive the whole plant once from its actual collision disc. This
  // keeps variation stable across scrubs, solo layers and released tails.
  const plantings=[zones,...zoneVariants].map(layout=>layout.map(seedFor));
  function seedFor(z,i,layout){
    const count=layout.length, rank=layout.filter(other=>other.anchor<z.anchor).length;
    const seat=.85-.7*rank/(count-1), row=(rank%2?1:-1)*(.85+.55*(count-3));
    const size=.9+.045*(z.reach-11), kernel=size*(.75-.055*(count-3));
    const phase=.73*z.along+.39*z.side+1.37*z.at;
    const land=36+Math.round(.55*(z.at-contact)+.26*(z.anchor-23));
    const arc=22+4*sin(phase)+2*cos(rank*2.4), bow=.29*z.side+4*cos(phase);
    const rise=3.1+.22*(z.until-z.at)+.43*cos(phase);
    const lean=sin(phase)>0?1:-1;
    const height=(42+1.4*cos(phase*2))*size;
    // [base along, side, tip along, side, height, girth, delay].
    // Denser throws spend the same silhouette on fewer secondary spikes.
    const shoots=[[0,0,lean*(6+2.5*cos(phase)),5*sin(phase*2),height,5.6*size,0]];
    if(i<6-count)shoots.push([-lean*2,2,-lean*z.reach*.86,4*cos(phase),
      height*(.57+.06*sin(phase)),3.55*size,1+.36*cos(phase)]);
    if(!i && count===3)shoots.push([lean*3,-2,lean*z.reach*.91,-5,height*.46,3.2*size,2]);
    return {z,seat,row,size,kernel,phase,land,arc,bow,rise,lean,shoots};
  }

  // Use the exact wrist and corrected root at each individual release.
  // A blocked seed tumbles off the obstacle and never roots on the far side.
  function planting(s,space,seed){
    const q=s.sequence,{z,land}=seed, root=space.root(z.anchor);
    const dx=q.dx??1,dy=q.dy??0;
    const offset=(p,u,v,h=0)=>add(p,dx*u-dy*v,dy*u+dx*v-h);
    const ground=offset(root,z.along,z.side);
    const blocked=s.map?.props?.length && A.street.blocked(s,root,ground);
    let portion=1;
    if(blocked){
      let lo=0,hi=1;
      for(let n=0;n<8;n++){
        const r=(lo+hi)/2;
        if(A.street.blocked(s,root,lerp(root,ground,r)))hi=r;else lo=r;
      }
      portion=lo;
    }
    const at=blocked?lerp(root,ground,portion):ground;
    return {...seed,root,dx,dy,at,blocked,
      land:blocked?z.anchor+Math.max(2,(land-z.anchor)*portion):land,
      point:(u,v,h)=>offset(at,u,v,h)};
  }

  function scatter(c,q,seed,front){
    const t=q.t,{z,at,dx,dy,root,land,arc,bow,phase,blocked}=seed;
    if(t<z.anchor || (blocked?t>=land+7:t>land))return;
    const pod=capsule(A.projected(root),{...q,t:z.anchor}), src=pod.socket(seed);
    const u=run(t,z.anchor,land), bounce=blocked?run(t,land,land+7):0;
    const curve=v=>{
      const bend=sin(v*PI)*bow;
      return add(lerp(src,at,v),-dy*bend,dx*bend-4*arc*v*(1-v));
    };
    const tip=add(curve(u),-6*dx*bounce,-6*dy*bounce-13*bounce*(1-bounce));
    const turn=phase+u*5.5, open=ease(u,0,.24)*(1-ease(u,.76,1));
    if(!front){
      const foot=add(lerp(root,at,u),-dy*sin(u*PI)*bow,dx*sin(u*PI)*bow);
      c.save();c.globalAlpha*=.24+.35*u;
      c.fillStyle='#182721';c.beginPath();c.ellipse(foot.x,foot.y,3.8+2*open,1.55,0,0,2*PI);c.fill();c.restore();
    }
    if(front!==(at.y>=root.y || u<.23))return;
    c.save();c.globalAlpha*=1-bounce;
    // A short curved trail keeps the kernel readable between input frames.
    // Its two wings roll around the falling seed before folding at the root.
    const prev=curve(Math.max(0,u-.23));
    const mid=curve(Math.max(0,u-.115));
    fill(c,'#ebdf86a0',[prev,add(mid,-dy*open,dx*open),tip,add(mid,dy*open,-dx*open)]);
    const theta=mix(pod.theta,Math.atan2(dy,dx)+.45*sin(turn),ease(u,0,.32));
    for(const k of [-1,1]){
      const angle=theta+k*(.26+.43*sin(turn+k));
      const len=(k>0?13:9)*open*seed.size;
      wing(c,tip,add(tip,-cos(angle)*len,-sin(angle)*len-4*u),3.2*open,k*2,cos(turn+k),k>0);
    }
    nut(c,tip,theta+2.8*u,mix(seed.kernel,seed.size*.84,u)+.22*open,true);
    c.restore();
  }

  // A dark seed bed splits before the thrust. Each thin root pays out
  // along the pavement. The changing light follows its growing tip.
  function roots(c,t,seed){
    const {at,point,phase,z,land}=seed;
    const age=t-land, dry=ease(t,z.until+2,z.until+18);
    if(age<0 || dry>=1)return;
    const split=ease(age,-1,3), bulge=ease(t,z.at-5,z.at+2);
    c.save();c.globalAlpha*=1-dry;
    const r=mix(5,z.reach,bulge)*split;
    c.fillStyle='#10221f9a';c.beginPath();c.ellipse(at.x,at.y,r,1.1+r*.35,.06,0,2*PI);c.fill();
    for(let j=0;j<5;j++){
      const a=j*2.43+phase, reach=z.reach*(.8+.18*sin(2*j+phase));
      const grow=ease(age,.52*j-1,seed.rise+.83*j);
      if(!grow)continue;
      const axis=[],edge=[],sapwood=[];
      for(let n=0;n<=8;n++){
        const u=grow*n/8, b=a+.24*sin(u*8+j);
        const x=cos(b)*reach*u,y=sin(b)*reach*u;
        const w=(1-n/8)*(1.5+1.45*bulge)*seed.size;
        axis.push(point(x,y));edge.push(point(x,y,w));sapwood.push(point(x,y,w*.53));
      }
      strip(c,'#352b21',axis,edge);
      strip(c,dry>.3?'#936338':'#c2ac5e',edge,sapwood);
      // A fine fork turns out of a fixed point on the passing root.
      if(j%2 && grow>.47){
        const b=a+.24*sin(.47*8+j), k=j===1?1:-1;
        const x=cos(b)*reach*.47,y=sin(b)*reach*.47;
        const v=ease(grow,.47,1),d=reach*.49*v;
        const joint=point(x,y),elbow=point(x+cos(b+k*.5)*d*.47,y+sin(b+k*.5)*d*.47,1.2*v);
        const tip=point(x+cos(b+k*.89)*d,y+sin(b+k*.89)*d);
        fill(c,dry>.3?'#825933':'#ae9348',[joint,add(elbow,0,.6),tip,add(elbow,0,-.6),add(joint,0,-1.4*v)]);
      }
    }
    // Little wedges lever up with the crown, fall back, and stay inert.
    for(let j=0;j<5;j++){
      const u=run(t,z.at+j%2-1,z.at+12+j);
      if(!u || u===1)continue;
      const a=phase+j*2.4, d=(3+u*z.reach);
      const p=point(cos(a)*d,sin(a)*d,4*u*(1-u)*(5+j*1.6));
      const w=(1+1.8*(j%2))*(1-u*u);
      fill(c,j%2?'#b39669':'#6c553b',[add(p,-w,.6*w),add(p,.3*w,-w),add(p,w,-.2*w),add(p,.4*w,.7*w)]);
    }
    c.restore();
  }

  // Cotyledons extend from the cracked halves. Their stalk straightens
  // into the woody point while the soft leaves unfold to either side.
  function sprout(c,t,seed,front){
    const {at,point,phase,z,land,dx,dy,size,rise}=seed;
    if(t<=land || t>=z.until+10)return;
    const age=t-land,split=ease(age,0,3), grow=ease(t,land,z.at-1);
    const thrust=ease(t,z.at-1,z.at+rise), wilt=ease(t,z.until+1,z.until+10);
    const hook=sin(phase+grow*3.6)*grow*(1-thrust);
    const stem=point(2.3*hook,1.4*hook,size*(1+grow*(10-5*thrust)*(1-wilt)));
    const curl=add(lerp(at,stem,.55),-3*hook,0);
    c.save();c.globalAlpha*=1-wilt;
    if(!front){
      fill(c,'#557438',[add(at,-1,0),add(curl,-1.2,0),add(stem,-.7,0),stem,add(curl,1,0),add(at,1.5,0)]);
      fill(c,'#dded79',[at,curl,stem,add(curl,.65,0)]);
    }
    for(const k of [-1,1]){
      const p=point(k*3.25*split,k*1.9*split,1.4+(1-split));
      if((k*(3.25*dy+1.9*dx)>=0)!==front)continue;
      nut(c,p,k*(.5+1.1*split),size*(.81-.27*split),t<z.at);
      const leaf=ease(age,1+.55*k,Math.min(z.at-land,rise+1.5+.55*k));
      const span=leaf*(9+thrust+1.4*k)*size;
      const tip=add(stem,k*span*(.31+.8*leaf),-span*(1-.46*leaf-.52*thrust-.98*wilt)+k*leaf);
      wing(c,stem,tip,4*leaf*size,k*2.8*leaf,.35+.55*leaf,k===1);
    }
    c.restore();
  }

  // Reveal a planted, curved axis up to the current tip. Branches and loose
  // leaves can sample the same moving node at their own birth tick.
  function stemAt(seed,spec,t){
    const {point,z,phase}=seed;
    const [u,v,du,dv,height,girth,delay]=spec;
    const age=t-z.at-delay,spent=t-z.until;
    const lean=du<0?-1:1, rise=seed.rise-.38*delay;
    const open=1-(1-run(age,-.8,rise))**2;
    const rebound=sin(run(age,rise*.53,rise+2.8)*PI)*.066;
    const snap=ease(spent,.5+delay,9+delay);
    const spring=(open+rebound)*(1-.9*snap);
    const length=open*(1+rebound), width=girth*(.53+.47*open)*(1-.61*snap);
    const sway=sin(age*.69+phase)*open*(1-.73*ease(age,2,9));
    const sag=lean*(2.6*sway+10*snap);
    function axis(r){
      const bend=4*r*(1-r);
      return point(mix(u,du,r)+bend*(lean*2.8+sag*.26)+r*sag,
        mix(v,dv,r)+sin(r*PI)*3*lean,height*r*(1-.88*snap));
    }
    function at(r,k=0){
      const p=axis(length*r), rib=.075*sin(14*r+phase);
      const half=width*(1-r**1.35)*(1+rib-.26*ease(r,.36,.61));
      return add(p,k*half,k*half*(.24*lean+.1));
    }
    return {at,snap,length,lean,width,spring,age,spent,rise};
  }

  function shoot(c,t,seed,spec,index,front,thorn,bark){
    const {z,dx,dy,phase}=seed;
    const [u,v,,,,,delay]=spec;
    if(t<z.at+delay || t>=z.until+12+delay)return;
    if(front!==(seed.at.y+dy*u+dx*v>=seed.root.y))return;
    const {at,snap,length,lean,width,spring,age,spent,rise}=stemAt(seed,spec,t);
    const dry=snap>.25;
    c.save();c.globalAlpha*=1-ease(spent,3+delay,12+delay);
    if(thorn){
      const edge=[],shaded=[],lit=[],vein=[],rim=[];
      for(let j=0;j<=12;j++){
        const r=j/12;
        edge.push(at(r,-1));shaded.push(at(r,1));lit.push(at(r,.81));
        vein.push(at(r,-.28+.21*sin(r*6+phase)));rim.push(at(r,-.81));
      }
      strip(c,'#251f1b',edge,shaded);
      strip(c,dry?'#684435':'#74462a',rim,lit);
      strip(c,dry?'#ac7643':'#bf8042',rim,vein);
      fill(c,dry?'#d4985b':'#f7d789',[at(.02,-.64),at(.27,-.36),at(.52,-.52),at(.88,-.6),at(.39,-.83)]);
      fill(c,'#482916',[at(.07,.04),at(.28,.38),at(.51,.32),at(.24,.64)]);
      fill(c,dry?'#bc8f54':'#e8bf6f',[at(.48,.5),at(.76,-.15),at(.61,.8),at(.45,.81)]);
      // Pale split wood takes the strongest light only during extension.
      fill(c,dry?'#d4aa69':age<rise?'#fff4ac':'#f7d782',
        [at(.48,-.83),at(.69,-1.13),at(1),at(.73,.7),at(.6,-.15)]);
      if(!index && age<rise)sap(c,at(.93),5*seed.size,.36*(1-ease(age,1,rise)));
      for(const k of [-1,1]){
        const node=k>0?.26:.49;
        if(length<node)continue;
        const n=node/length, stretch=ease(length,node,node+.31)*(1-snap);
        const a=at(n,k*.75),b=add(a,k*width*1.3*stretch,-width*1.7*stretch);
        fill(c,dry?'#966337':'#81512a',[at(n-.16,k*.69),b,at(Math.min(1,n+.04),k*.25)]);
        fill(c,'#e7bd70',[a,b,at(Math.min(1,n+.04),k*.47)]);
      }
    }
    if(bark){
      for(const k of [-1,1]){
        // Invert the tip's ease-out to start this leaf on its own node.
        // The longer fork unfurls later and flexes after the tip settles.
        if(index && k===lean)continue;
        const fork=!index && k===lean;
        const node=fork?.35+.06*sin(phase):.17+.03*cos(phase);
        if(length<node)continue;
        const since=age+.8-(rise+.8)*(1-Math.sqrt(1-node));
        const curl=ease(since,0,fork?rise+1:rise*.82);
        const flutter=sin(since*.83+phase+k)*(1-ease(since,3,10));
        const a=at(node/length,k*.66);
        const span=(index?9:13)*curl*seed.size;
        const slope=1.32-.7*curl+.21*flutter-1.35*snap;
        let base=a;
        if(fork){
          const d=span*(1-.61*snap);
          const joint=add(a,k*d*.39,-d*(.14+.13*flutter));
          base=add(a,k*d*.59,-d*(.86-.34*curl-.88*snap));
          const foot=at(node/length,k*.17);
          fill(c,dry?'#79482d':'#634321',[foot,add(joint,0,1),base,add(joint,0,-1.35),a]);
          fill(c,dry?'#b8804c':'#e9c16e',[a,joint,base,add(joint,0,-.85)]);
          const bud=ease(since,1.4,rise+1.7)*seed.size*(1-snap);
          wing(c,joint,add(joint,k*8*bud,3*bud),2.6*bud,k*1.9*bud,.84,false);
        }
        const b=add(base,k*span*(.45+.33*curl),-slope*span);
        const roll=.18+.65*curl-.17*flutter;
        wing(c,base,b,(index?3.1:4.45)*spring*seed.size,k*3.3*curl,roll,k!==lean);
      }
    }
    c.restore();
  }

  // Loose bark slivers and dropped leaves inherit the tip's direction.
  // They darken and fold as they settle, with no second damaging beat.
  function shed(c,t,seed,front){
    const {point,z,shoots,phase}=seed;
    if(t<=z.until || t>=end)return;
    for(let j=0;j<3;j++){
      const birth=z.until+1+j, age=t-birth, life=run(age,0,20+3*j);
      if(age<=0 || life>=1)continue;
      const a=phase+j*2.43, distance=seed.size*(16+4*j);
      const start=stemAt(seed,shoots[0],birth).at(.79-j*.19);
      const rest=point(cos(a)*distance,sin(a)*distance);
      if(front!==(rest.y>seed.at.y))continue;
      const root=add(lerp(start,rest,life*life),3*life*sin(5*life+a),-sin(life*PI)*(j%2?3:8));
      const angle=a+life*(j%2?4:-5), size=(1-life*.58)*(j%2?9:12)*seed.size;
      const b=add(root,cos(angle)*size,sin(angle)*size);
      c.save();c.globalAlpha*=ease(age,0,3)*(1-ease(life,.38,1));
      if(j%2){
        const mid=lerp(root,b,.44);
        fill(c,'#a67441',[root,add(mid,1.5,1.6),b,add(mid,-.5,-1.3)]);
        fill(c,'#e5bd79',[root,mid,b,add(mid,-.5,-1.3)]);
      }else wing(c,root,b,3.6-1.6*life,2.4*cos(angle),cos(angle*1.4),false);
      c.restore();
    }
  }

  function impact(c,s,first){
    const q=s.sequence;
    if(q.t<contact || q.t>release+12)return;
    const marks=q.live?q.hits??[]:[{...first.at,at:first.z.at}];
    for(const m of marks){
      if(q.live && !s.targets.some(a=>a.id===m.targetId && !a.tags?.['tag:invulnerable']))continue;
      const age=q.t-m.at;
      if(age<0 || age>=13)continue;
      const u=age/13, core=add(m,0,-(m.z??0)-5-15*u);
      c.save();c.globalAlpha*=1-ease(u,.23,1);
      sap(c,core,9,.63*(1-u));
      for(const k of [-1,1]){
        const tip=add(core,k*(6+u*10),-(k<0?14:21)*(1-u*.36));
        const notch=lerp(core,tip,.36), root=add(core,k*1.8,-.8);
        fill(c,cream,[root,add(notch,-k,2),tip,add(notch,2.7*k,1)]);
        wing(c,notch,add(tip,k*3,5),2.3,k*1.5,.9,true);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(q.idle || q.guard || q.live && !q.committed || t>=end)return;
    const seeds=plantings[q.live?q.zoneIndex:0] ?? plantings[0];
    if(t<38 && (on('reed-hull') || on('reed-flight')))shell(c,p,q,front,on,seeds);
    if(t<22)return;
    const space=A.direction.space(p,q);
    const patches=[];
    for(const seed of seeds)if(t>=seed.z.anchor)patches.push(planting(s,space,seed));
    const first=patches[0];
    patches.sort((a,b)=>a.at.y-b.at.y);
    for(const seed of patches){
      if(on('reed-flight'))scatter(c,q,seed,front);
      if(seed.blocked || t<seed.land)continue;
      if(!front && on('reed-roots'))roots(c,t,seed);
      if(on('reed-bud'))sprout(c,t,seed,front);
      const thorn=on('reed-thorn'), bark=on('reed-bark');
      if(thorn || bark)for(const [j,spec] of seed.shoots.entries())shoot(c,t,seed,spec,j,front,thorn,bark);
      if(on('reed-fall'))shed(c,t,seed,front);
    }
    if(front && on('reed-crack'))impact(c,s,first);
  }
})();
