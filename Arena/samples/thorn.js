// E-02 K2 · briar.js uses a palm bud, an oblique coil and repeated
// contraction to bind one victim. A turning attack spends that same
// contraction along a free vine. It can interrupt a row, but cannot hold it.
//
// McMillen & Goriely, Whip waves (text, ch. 4 and conclusion)
// https://goriely.com/wp-content/uploads/2003-PhysDwhip-waves-1.pdf
// Krotov et al., Motor control beyond reach (motion capture, fig. 5)
// https://doi.org/10.1098/rsos.220581
// The bend travels down a taper. Hand speed peaks before tip speed. Here
// the fist brakes while the last joint is still trailing the folded bight.
// These are animated landmarks, not a simulation of supersonic travel.
//
// Riot, Champion Insights: Nilah (animation team and official spell GIF)
// https://www.leagueoflegends.com/en-au/news/dev/champion-insights-nilah/
// https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/3d06cd8b0340616cef499fcdeb81aa8cf3cb0882-450x269.gif
// Sampled at 10 fps. An open fold turns into a taut line around 0.2–0.4 s,
// then the thick body of the effect clears before the fine strands.
// Digital Extremes, Khora / Whipclaw (official reel sampled at 6 fps)
// https://www-static.warframe.com/images/warframes/abilities/khora/webm/whipclaw.webm
// At 4.3–5.3 s the leading edge changes sides ahead of the wake. Keep
// the lag for one cast, omit the repeated spins and any radial burst.
// Mateo Krile, growth coordinates shared with leaves (artist's text only)
// https://mateocg.artstation.com/projects/zxDa1Z
// Tiago Sousa, GPU Gems 3 §16.1 (technical text, detail bending)
// https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis
// Separate soft leaf edges from stiff shoots. Here each joint's own speed
// folds the leaf, then one returning bend shakes it free. Keep briar.js's
// local amber sap light on the moving grain, with no persistent drain.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,min,max,abs,atan2}=Math;
  const clamp=x=>max(0,min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(t,a,b)=>clamp((t-a)/(b-a));
  function smooth(t,a,b) { const u=ramp(t,a,b); return u*u*(3-2*u); }

  const start=32, crack=44, release=56, end=86;
  // The seven joints after the palm share one moving contact group.
  // Triples are forward, caster's right, and height. One sample per tick
  // keeps fast turns continuous between the hand-drawn poses.
  const sweep=[
    [32,[20,26,20],[11,37,16],[-3,41,13],[-16,39,11],[-25,31,15],[-30,20,23],[-29,8,33]],
    [34,[30,17,24],[25,31,22],[12,41,18],[-1,47,14],[-16,45,13],[-26,39,16],[-33,27,22]],
    [36,[34,9,25],[39,23,26],[33,37,22],[20,48,17],[5,53,13],[-12,51,10],[-27,42,8]],
    [38,[34,1,26],[48,12,28],[53,27,26],[46,42,22],[33,52,18],[17,56,14],[0,54,9]],
    [40,[36,-4,25],[52,0,28],[68,9,29],[72,24,27],[65,40,21],[48,49,17],[30,52,14]],
    [42,[32,-8,23],[49,-8,24],[66,-4,27],[83,1,29],[96,12,26],[90,28,21],[73,34,16]],
    [43,[29,-10,22],[47,-10,24],[65,-7,24],[83,-3,26],[99,1,26],[107,15,22],[94,27,19]],
    [44,[25,-12,21],[42,-10,22],[59,-7,23],[76,-4,24],[92,-1,23],[108,0,20],[124,-2,18]],
    [45,[24,-13,19],[41,-12,20],[57,-10,20],[74,-7,22],[90,-5,21],[107,-6,19],[123,-11,16]],
    [47,[20,-18,16],[35,-20,17],[51,-20,18],[67,-21,19],[84,-24,18],[100,-30,16],[111,-41,12]],
    [49,[12,-23,14],[26,-28,16],[41,-32,18],[57,-37,18],[74,-42,15],[90,-47,11],[103,-53,10]],
    [52,[2,-25,12],[10,-38,15],[23,-46,18],[38,-53,19],[54,-58,16],[69,-59,11],[85,-56,8]],
    [55,[-8,-24,13],[-18,-36,16],[-14,-49,19],[-1,-58,22],[15,-63,20],[31,-65,17],[49,-63,11]]
  ];
  const zones=[];
  for(let at=start;at<release;at++) {
    const nodes=points(sweep,at);
    for(let i=0;i<nodes.length;i++) {
      const [along,side]=nodes[i];
      if(at<38 && along < -10)continue;
      zones.push({at,until:at,anchor:at,along,side,shape:'disc',reach:i===6?7:8,group:1});
    }
  }
  const plan={
    id:'thorn',element:'E-02',tier:2,delivery:'strike',path:['attack','briarbind'],
    aim:'manual',commit:26,contact:{strike:'sweep',at:start,zones},release,tail:end,
    stops:[['attack']],focusAfter:null
  };
  const recoil={push:10,span:11,lift:0,hang:0};
  A.arts.thorn={
    id:plan.id,element:plan.element,tier:plan.tier,kind:'combo',ready:1798392875499,
    title:'回棘横扫',source:'Arena/samples/thorn.js',plan,
    idea:'反手横扫，把缠藤从掌边带成一条长鞭。手腕猛地回扣，藤节从根到梢依次绞紧，最后一弯骤然抽直，鞭梢破空。',
    scale:'二阶木系短连招。舍去缠藤的持续束缚，换来一记能扫开两侧近敌、打断中距离对手的长鞭。每个目标只挨一鞭。',
    poseNote:'后脚蹬地，髋带肩转。前脚踩实，肘先折回，鞭梢才追过手腕。沿起手方向抽出，侧身卸力。',
    inputSources:[
      {key:1,branch:'sweep',detail:'反手横拨，转肩将长藤带到身侧'},
      {key:2,ability:'briarbind',detail:'借缠藤收紧的力道，从腕边到鞭梢接连绞紧'}
    ],
    study:{
      inputs:[[1,'攻击',0],[2,'缠藤',15]],join:plan.commit,contact:start,
      strike:plan.contact.strike,peak:crack,hold:0,fade:63,recoverAt:release,end,
      tint:'#d7b76b',response:recoil,dust:[],
      beats:[[0,'拧腰'],[7,'反手拨出'],[15,'翻腕引藤'],[22,'屈肘蓄藤'],[26,'蹬地回身'],
        [start,'扫过右侧'],[36,'前脚踩实'],[39,'扣腕绞紧'],[crack,'梢头脆响'],
        [49,'掠向左侧'],[release,'松腕卸力'],[64,'卷枝脱叶'],[end,'散尽']],
      x:[[0,314],[5,312.8],[10,316,.98],[15,321,.48],[18,321.6],[25,319],
        [30,325,1.96],[35,336,1.35],[38,339],[44,338],[49,337],[release,336],[end,336]],
      z:[[0,0],[end,0]]
    },
    layers:[
      {id:'cane',name:'荆鞭回折',at:42},
      {id:'bud',name:'绕腕抽芽',at:23},
      {id:'barb',name:'倒刺翻锋',at:45},
      {id:'fork',name:'绞藤收紧',at:37},
      {id:'sap',name:'藤脉流光',at:39},
      {id:'drag',name:'拨风拖影',at:46},
      {id:'shadow',name:'掠地鞭影',at:42},
      {id:'crack',name:'鞭梢破空',at:44},
      {id:'snap',name:'触身崩刺',at:46},
      {id:'leaves',name:'折枝落叶',at:56}
    ],
    // The rehearsal mark lies 120 px ahead at t44. A flank can be struck
    // at t32, so delay this particular dummy until the point actually arrives.
    react(age,base) {
      const dt=age+start-crack;
      if(dt<0)return {x:base.x,flash:0,stun:0,recover:0};
      return {x:base.x+recoil.push*(1-(1-clamp(dt/recoil.span))**3),
        flash:Math.max(0,23-dt),stun:Math.max(0,16-dt),recover:dt<16?0:Math.max(0,30-dt)};
    },
    poses({key,ready}) {
      // The right palm opens out of the first pass. Let the elbow lead
      // the return while the last two nodes are still climbing behind it.
      return [
        ready(0),
        key(5,[0,-1,13.6],[.21,-.12,-.81,-.47],[-7,6,24],[-9,-5,21],[5,-4.8,1],[-5,7.2,1]),
        key(9,[0,2,14],[.29,-.1,-.61,-.14,-1],[-4,20,24],[-10,-5,20],[5,-7,1],[-5,9,3.4]),
        key(12,[1,2,14.4],[.23,0,-.09,.21,-1],[8,22,24],[-12,-4,20],[5,-10,1.6],[-5,11.7,2]),
        key(15,[1,1,13.6],[.17,.1,.39,.35],[17,12,23],[-10,1,21],[5,-13,2],[-5,9,1]),
        key(20,[2,0,12.4],[.19,.22,.92,.57],[19,-2,23],[-6,11,24],[6,-12,1],[-5,8.6,1]),
        key(25,[2,-3,10.6],[.38,.28,1.12,.44,-1],[12,-12,22],[-5,15,19],[6,-9.5,1],[-5,11,1]),
        key(28,[2,-1,10],[.48,.23,.91,.03,-2],[16,-9,19],[-7,16,18],[6,-12,1],[-5,13,3]),
        key(31,[1,2,11.8],[.47,.15,.23,-.31,-2],[19,7,22],[-10,7,21],[6,-16,3],[-5,15,4]),
        key(33,[0,3,13],[.38,-.02,-.45,-.48,-2],[11,20,23],[-10,-2,21],[6,-16,4],[-5,13,1]),
        key(36,[0,3,13.2],[.35,-.09,-.74,-.55,-1],[5,26,24],[-10,-6,20],[6,-15,5],[-5,7.8,1]),
        key(39,[0,4,14.1],[.31,-.13,-.95,-.6,-1],[-1,26,25],[-9,-8,19],[6,-13,4],[-5,7,1]),
        key(42,[0,2,12.5],[.25,-.18,-1.08,-.63,-1],[-8,19,21],[-7,-9,22],[5,-10,2],[-5,7.7,1]),
        key(44,[-1,0,11.8],[.19,-.2,-1.15,-.51],[-10,12,18],[-6,-11,24],[5,-9,1],[-5,8,1]),
        key(48,[-1,0,11.2],[.31,-.19,-1.27,-.6,-2],[-13,7,16],[-4,-10,23],[5,-8.1,1],[-5,8.9,1]),
        key(53,[-1,-1,12],[.36,-.12,-.99,-.45,-1],[-11,2,14],[-6,-7,23],[5,-7.4,1],[-5,9.6,1]),
        key(release,[0,-1,13.4],[.28,-.04,-.57,-.21,-1],[-3,4,15],[-9,-1,22],[5,-7,1],[-5,10,1]),
        key(62,[0,0,15.3],[.12,.04,.14,.1],[9,5,19],[-7,9,24],[5,-7,1],[-5,7,2]),
        key(69,[0,0,16.4],[.07,0,.24,.18],[8,4,20],[-6,10,24]),
        ready(end)
      ];
    },
    draw
  };

  // A low return fold rises behind the arm, then opens to the caster's
  // right. The growing tip draws a different path from the taut return.
  const windup=[
    [15,[12,22,23],[4,31,24],[-9,31,18],[-22,26,14],[-29,16,14],[-32,5,18],[-27,1,27]],
    [20,[-8,24,16],[-15,26,9],[-19,19,15],[-17,8,23],[-8,3,31],[4,3,31],[13,6,24]],
    [24,[-15,23,13],[-19,26,8],[-21,20,19],[-18,12,32],[-10,3,43],[1,-3,49],[13,0,43]],
    [27,[-14,24,14],[-18,29,9],[-21,25,20],[-21,15,31],[-15,8,45],[-4,0,53],[10,-4,49]],
    [30,[0,26,17],[-10,34,11],[-20,36,10],[-23,30,19],[-25,19,29],[-22,8,39],[-12,2,47]],
    sweep[0]
  ];
  const runoff=[
    sweep.at(-1),
    [57,[-9,-21,14],[-19,-30,17],[-21,-42,21],[-13,-52,26],[2,-58,24],[18,-61,19],[33,-61,10]],
    [61,[-6,-17,15],[-13,-23,18],[-19,-34,19],[-18,-44,22],[-9,-51,24],[5,-54,22],[18,-55,13]],
    [67,[-2,-10,13],[-6,-17,15],[-13,-25,13],[-18,-34,12],[-16,-42,17],[-7,-47,18],[3,-48,12]]
  ];
  function between(a,b,u) { return a.map((v,i)=>mix(v,b[i],u)); }
  function bend(a,b,d,e,u) {
    const w=1-u;
    return b.map((v,i)=>mix(v,d[i],u*u*(3-2*u))+.5*u*w*(w*(d[i]-a[i])-u*(e[i]-v)));
  }
  function points(keys,t) {
    let j=1;
    while(j<keys.length-1 && t>keys[j][0])j++;
    const a=keys[Math.max(0,j-2)],b=keys[j-1],d=keys[j],e=keys[Math.min(j+1,keys.length-1)];
    const u=ramp(t,b[0],d[0]);
    return b.slice(1).map((v,i)=>bend(a[i+1],v,d[i+1],e[i+1],u));
  }
  function along(path,u) {
    const n=path.length-1,x=clamp(u)*n,i=x===n?n-1:x|0;
    return bend(path[i-1]||path[i],path[i],path[i+1],path[i+2]||path[i+1],x-i);
  }

  const growth=t=>smooth(t,15,31);
  const split=t=>smooth(t,54,66);
  // A pair of thin tendrils winds about the main strand. The coil closes
  // first beside the knuckles and last on the receding hook at the end.
  const tighten=(t,u)=>smooth(t,27+16*u,31+14*u);
  const crest=u=>29+15*u;
  const wave=(t,u)=>max(0,1-abs((t-crest(u))*.29));
  // One reflected bend runs back from the cracker. Only the loose fibres,
  // buds and prickles spring out. The seven contact joints stay put.
  function spring(t,u) {
    const age=t-crack-10*(1-u);
    return age>0 && age<12 ? sin(age*.68)*(1-smooth(age,0,12)) : 0;
  }

  // A short-lived cache belongs to one draw pass. Rewinding an emission
  // samples the original pose and obstacle corrections, even after release.
  function sampler(p,s) {
    const q=s.sequence,space=A.direction.space(p,q),cache=new Map();
    const dx=q.dx??1,dy=q.dy??0;
    return (t,shedding=false)=>{
      if(cache.has(t))return cache.get(t);
      const at=Math.min(t,release),root=space.root(at);
      const nodes=points(t<start?windup:t>release-1?runoff:sweep,t);
      let clipped=false;
      const project=([f,r,z])=>{
        if(shedding && clipped)return;
        let x=dx*f-dy*r,y=dy*f+dx*r;
        // Match the engine's sight line from the corrected anchor to each
        // raised prickle. Fold obstructed sections against the near wall.
        if(q.live && s.map && A.street.blocked(s,root,{x:root.x+x,y:root.y+y})) {
          clipped=true;
          // A stopped lash sheds nothing beyond cover. Skip the wall
          // search when replaying a leaf's departure in the fading tail.
          if(shedding)return;
          let a=0,b=1;
          for(let i=0;i<7;i++) {
            const k=(a+b)*.5;
            if(A.street.blocked(s,root,{x:root.x+x*k,y:root.y+y*k}))b=k;
            else a=k;
          }
          x*=a;y*=a;
          z*=.64+.36*a;
        }
        return [root.x+x,root.y+y-z,y];
      };
      const projected=nodes.map(project);
      if(shedding && clipped)return null;
      const g=A.performance.grip(root,{...q,t:at});
      const trunk=[[g.x,g.y,g.depth*.53],...projected];
      const model={trunk,g,p:root,clipped};
      cache.set(t,model);
      return model;
    };
  }

  function fill(c,color,vertices) {
    c.beginPath();
    c.moveTo(vertices[0][0],vertices[0][1]);
    for(let i=1;i<vertices.length;i++)c.lineTo(vertices[i][0],vertices[i][1]);
    c.closePath(); c.fillStyle=color; c.fill();
  }
  function axis(path,u) {
    const [x,y]=along(path,u-.004),[a,b]=along(path,u+.004);
    return atan2(b-y,a-x);
  }
  function band(c,a,b,tone) {
    if(a.length>1)fill(c,tone,a.concat(b.slice().reverse()));
  }

  function grain(path,u,d) {
    const [x,y,z]=along(path,u),a=axis(path,u);
    return [x+sin(a)*d,y-cos(a)*d,z];
  }

  // The two fibres tighten like the branches of briar's binding coil.
  // Vary both diameter and crossing depth, retaining small gaps at the heel.
  function braid(path,t,sign) {
    const out=[];
    for(let i=0;i<=40;i++) {
      const u=i/40,k=tighten(t,u),back=spring(t,u);
      const phase=sign*1.57+u*(15+6*k)-.08*t+.55*back;
      const r=(1-u*.68)*(4.7+3.6*back+(1-k)*(5.6+2.6*sin(u*19+sign)))*min(1,i/5,(40-i)/5);
      const v=grain(path,u,sin(phase)*r);
      v[2]+=r*cos(phase);
      out.push(v);
    }
    return out;
  }
  function wood(c,path,t,lo,hi,size,front,shadow=false) {
    if(hi<=lo)return;
    const n=Math.ceil(58*(hi-lo))+2;
    let left=[],right=[],ridge=[],edge=[],under=[];
    function paint() {
      if(shadow)band(c,left,right,'#11221b');
      else {
        band(c,left,right,front?'#271f15':'#1b241b');
        band(c,under,edge,front?'#945431':'#73462c');
        band(c,under,ridge,front?'#82983d':'#52733e');
        band(c,under,left,front?'#dbdc81':'#a4c871');
      }
      left=[];right=[];ridge=[];edge=[];under=[];
    }
    for(let i=0;i<=n;i++) {
      const u=mix(lo,hi,i/n),[x,y,depth]=along(path,u);
      const hidden=!shadow && (depth>=0)!==front;
      if(hidden && !left.length)continue;
      const a=axis(path,u),side=sin(u*23-.32*t),k=tighten(t,u);
      const r=size*(1-.68*u+.056*side+.052*cos(42*u))*(1+.13*wave(t,u)-.08*k)*
        min(1,(hi-u)*16,(u-lo)*15+(lo===0?1:0),5*hi);
      const nx=sin(a),ny=cos(a),v=shadow?shadow.y+depth+1:y;
      const off=h=>[x+nx*h*r,v-ny*h*r];
      left.push(off(1));right.push(off(-1));
      if(!shadow) {
        edge.push(off(-.66));ridge.push(off(.03+.29*side));under.push(off(.66+.14*side));
      }
      if(hidden)paint();
    }
    paint();
  }

  // Hooked rose prickles open from the bark. A wide red-brown foot,
  // warm enamel and a short ivory bevel keep them legible against leaves.
  function thorn(c,base,angle,length,side,open) {
    const h=length*open;
    if(h<.28)return;
    c.save(); c.translate(...base.slice(0,2)); c.rotate(angle);
    c.scale(h/10,side*h/10);
    fill(c,'#361f20',[[-4,.6],[-.8,-3],[.4,-6],[-.4,-11],[3.4,-8.1],[4,-4],[5,0]]);
    fill(c,'#b05b36',[[-3,0],[.4,-3.4],[.5,-8.5],[3.5,-5.1],[4.5,-1]]);
    fill(c,'#f2b458',[[-1.5,-1.3],[.65,-4],[-.4,-10.8],[2.7,-7.9],[3,-5.6]]);
    fill(c,'#fff3bf',[[.6,-4],[-.4,-10.8],[1.7,-8.6]]);
    c.restore();
  }
  function leaf(c,[x,y],angle,length,roll,dry,curl=0) {
    if(length<.32)return;
    c.save(); c.translate(x,y); c.rotate(angle);
    c.scale(length/12,(.13+.87*Math.abs(roll))*length/12);
    const back=roll<0,tip=[12,-3+curl];
    fill(c,dry?'#704328':'#193a2a',[[0,0],[3,-2],[7,-3.5],[6,-2.4],tip,[8,1],[5,2.1],[5,1],[3,1.5]]);
    fill(c,dry?'#d5974d':back?'#5ea26d':'#b2d746',[[0,0],[3,-1.7],[7,-3.5],[6,-2.4],tip,[5,-.3]]);
    fill(c,dry?'#ffc573':back?'#9bd887':'#f1ed96',[[0,0],[5,-.9],[11,-2.7+curl*.83],[6,-.7]]);
    c.restore();
  }

  const spikes=[[.102,6,1],[.17,9,-1],[.29,8,1],[.41,10,-1],[.46,5,1],
    [.56,8,1],[.66,7,-1],[.78,8,1],[.862,6,-1],[.943,4,1]];
  function barbs(c,path,t,lo,hi,front) {
    for(const [u,h,side] of spikes) {
      const k=smooth(hi,u-.025,u+.065)*(1-smooth(lo,u-.08,u));
      if(k<=0)continue;
      const base=along(path,u);
      if((base[2]>=0)!==front)continue;
      const back=spring(t,u),flare=wave(t,u);
      const a=axis(path,u)+side*(.83*(1-tighten(t,u))-.23*flare+.36*back+.12*sin(17*u-.43*t));
      thorn(c,base,a,h*(.75+.33*flare-.12*back),side,k);
    }
  }

  // Two short wraps threaded around the actual forearm. First germination
  // and the last wrist recoil are separate from the tip's release.
  function sprout(c,g,t,front) {
    const k=smooth(t,14,21)*(1-smooth(t,43,53));
    if(!k)return;
    const {elbow,palm,angle}=g;
    for(let j=0;j<3;j++) {
      if((j%2===0)!==front)continue;
      const a=[],b=[];
      for(let i=0;i<=10;i++) {
        const h=(j+i/10)/3,s=mix(.13,1,h*k),r=sin(h*PI*3)*4*k;
        const x=mix(elbow.x,palm.x,s)-sin(angle)*r,y=mix(elbow.y,palm.y,s)+cos(angle)*r;
        a.push([x-1.35*k*cos(angle),y-1.35*k*sin(angle)]);
        b.push([x+1.35*k*cos(angle),y+1.35*k*sin(angle)]);
      }
      band(c,a,b,front?'#95bf45':'#2f5034');
    }
    if(g.front===front) {
      leaf(c,[g.x,g.y],angle-1.16+.25*k,10*k,1,false);
      leaf(c,[g.x,g.y],angle+.76-.19*k,7*k,-.8,false);
    }
  }

  // One warm bead rides the raised grain. Break the thin trailing seam
  // at every depth crossing, so a folded vine cannot light the gap.
  function sap(c,path,t,front) {
    if(t<28 || t>46)return;
    const head=(t-29)/15;
    if(head>=0 && head<=1) {
      const [x,y,z]=grain(path,head,1.2*(1-head));
      if((z>=0)===front) {
        const r=7-2*head,g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,'#fff39ac4');g.addColorStop(.45,'#ffd35c55');g.addColorStop(1,'#ecad3b00');
        c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    for(const [offset,span,width,tone] of [[0,.18,1.55,'#fff5b1'],[-.17,.09,.81,'#ffcd68c4']]) {
      let a=[],b=[];
      for(let j=0;j<=12;j++) {
        const v=j/12,u=head+offset+span*(v-.69);
        if(u<0 || u>1)continue;
        const [x,y,z]=along(path,u);
        if((z>=0)!==front) {
          if(a.length){band(c,a,b,tone);a=[];b=[];}
          continue;
        }
        const angle=axis(path,u),r=width*sin(PI*v)*(1-.36*u);
        const d=(1-u)*(1.3+.55*sin(23*u-.32*t));
        a.push([x+sin(angle)*(d+r),y-cos(angle)*(d+r)]);
        b.push([x+sin(angle)*(d-r),y-cos(angle)*(d-r)]);
      }
      band(c,a,b,tone);
    }
  }

  // The hand throws an empty backhand before the vine forms. From then on
  // drag is the swept surface between actual recent positions of each node.
  function drag(c,sample,t,front) {
    if(t>=7 && t<22) {
      const a=[],b=[];
      for(let j=0;j<=10;j++) {
        const v=j/10,grip=sample(Math.max(6,t-v*6)).g;
        if(grip.front!==front)continue;
        const r=sin(PI*v)*2.5*smooth(t,7,12)*(1-smooth(t,14,22));
        a.push([grip.x,grip.y-r]);b.push([grip.x,grip.y+r]);
      }
      band(c,a,b,'#edf8ebaa');
    }
    if(t<28 || t>=58)return;
    const k=smooth(t,28,35)*(1-smooth(t,49,58));
    const lag=[0,.9,2.1,3.5],pass=lag.map(dt=>sample(t-dt).trunk);
    for(let i=0;i<3;i++) {
      const lo=Math.max(.08+i*.16,split(t)),hi=growth(t-lag[i+1]);
      if(hi<=lo)continue;
      let a=[],b=[],glint=[];
      function paint() {
        band(c,a,b,['#c2dc7168','#92b45242','#a6905029'][i]);
        band(c,a,glint,i===0?'#fff9c6e6':'#d3cd86a6');
        a=[];b=[];glint=[];
      }
      for(let j=0;j<=32;j++) {
        const v=j/32,u=mix(lo,hi,v),p=along(pass[i],u),prior=along(pass[i+1],u);
        if((p[2]>=0)!==front) {
          if(a.length)paint();
          continue;
        }
        const r=sin(v*PI)*k*(.85-.13*i);
        a.push(p);b.push(between(p,prior,r));glint.push(between(p,prior,.12*r));
      }
      paint();
    }
  }

  // A tapered split in the air traces the last node as it flicks across
  // the tip of the fold. This brief stroke is visible on a clean miss too.
  function flick(c,sample,t,front) {
    if(t<crack-1 || t>=crack+6)return;
    const model=sample(t);
    if(model.clipped)return;
    const tip=model.trunk.at(-1);
    if((tip[2]>=0)!==front)return;
    const k=1-smooth(t,crack,crack+6);
    for(const side of [-1,1]) {
      const a=[],b=[];
      for(let j=0;j<=13;j++) {
        const v=j/13,u=.68+.32*v;
        const r=side*sin(PI*v)*(side===1?8:4)*k;
        a.push(grain(model.trunk,u,r));
        b.push(grain(model.trunk,u,r*.58));
      }
      band(c,a,b,side===1?'#ffeab8':'#dae49a');
    }
    const prior=sample(t-1).trunk.at(-1),older=sample(t-2).trunk.at(-1);
    const mid=between(tip,prior,.55);
    const a=Math.atan2(tip[1]-older[1],tip[0]-older[0]);
    fill(c,'#fff7c5',[[tip[0],tip[1]],[mid[0]+2*k*sin(a),mid[1]-2*k*cos(a)],
      [older[0],older[1]],[mid[0]-k*sin(a),mid[1]+k*cos(a)]]);
  }

  // Each shoot carries two leaves. The outer blades peel off on the way
  // out, the inner ones from tip to wrist after the crack. Pairs specify
  // the separation tick and the remaining flight in world ticks.
  const shoots=[
    [.19,-1,8,[32,22],[55,31]], [.336,1,11,[36,24],[53,29]],
    [.515,-1,12,[40,24],[50,23]], [.705,1,10,[42,22],[47,29]],
    [.893,-1,7,[44,30],[45,24]]
  ];
  // The woody heel follows the local tangent. Hang the soft end back
  // against the joint's actual motion, including on a mirrored sweep.
  function shoot(sample,t,u,side,len,shedding=false) {
    const model=sample(t,shedding);
    if(shedding && (!model || model.clipped))return null;
    const path=model.trunk;
    const [x,y,z]=along(path,u),prior=along(sample(t-.9).trunk,u);
    const vx=x-prior[0],vy=y-prior[1],vz=z-prior[2],angle=axis(path,u);
    const lag=(vx*sin(angle)-vy*cos(angle))/(4+Math.hypot(vx,vy));
    const age=t-crest(u),open=smooth(age,-5,1),back=spring(t,u);
    const k=smooth(growth(t),u,u+.08)*(1-smooth(split(t),u-.11,u));
    const size=len*k*(.23+.77*open)*(model.clipped ? .36 : 1);
    const a=angle+side*(.64+.79*open+.32*wave(t,u)+.47*back);
    const b=a+.96*lag+side*(.44*open-.55*wave(t,u)+.24*sin(age*.62));
    const mid=[x+size*.36*cos(a),y+size*.36*sin(a)];
    const tip=[mid[0]+size*.38*cos(b),mid[1]+size*.38*sin(b)];
    return {x,y,z,vx,vz,mid,tip,a,b,size,open,lag,back,model};
  }
  function foliage(c,sample,t,front) {
    // A furled pair marks the growing end as it climbs out of the loop.
    // It folds flat just as the first prickle takes the strain at the wrist.
    if(t>17 && t<32) {
      const {trunk,clipped}=sample(t),u=growth(t),tip=along(trunk,u);
      if(!clipped && (tip[2]>=0)===front) {
        const a=axis(trunk,u),fan=smooth(t,20,28),k=smooth(t,17,22)*(1-smooth(t,28,32));
        leaf(c,tip,a+.68*fan,8.4*k,.93,false,1.8*fan);
        leaf(c,tip,a-.45*fan,6.3*k,-.88,false,-1.4*fan);
      }
    }
    for(const [u,side,len,outer,inner] of shoots) {
      if(growth(t)<=u)continue;
      const live=t<66 && split(t)<u ? shoot(sample,t,u,side,len) : null;
      if(live && (live.z>=0)===front && live.size>1) {
        const {x,y,mid,tip,a,b,size,back}=live;
        const w=Math.min(1,size*.23),nx=w*sin(a),ny=-w*cos(a);
        fill(c,'#3a331f',[[x+nx,y+ny],[mid[0]+nx,mid[1]+ny],tip,
          [mid[0]-nx*.6,mid[1]-ny*.6],[x-nx,y-ny]]);
        fill(c,'#b9c962',[[x,y],[mid[0]+nx*.7,mid[1]+ny*.7],tip,mid]);
        leaf(c,mid,b+side*(1.13+.44*back),size*.57,.82,false);
      }
      for(const pair of [outer,inner]) {
        const [at,life]=pair;
        if(t>=at+life)continue;
        // Rewind the very same twig at separation. The first loose frame
        // still touches its petiole, even when seeking into a detached tail.
        const twig=t<at?live:shoot(sample,at,u,side,len,true);
        if(!twig || twig.size<.4)continue;
        const {mid,tip,size,b,open,lag,back,vx,vz,z,model}=twig;
        const main=pair===outer,hand=main?side:-side,base=main?tip:mid;
        const f=ramp(t,at,at+life),drift=f*(2-f)*(main?23:17)/(4+Math.hypot(vx,vz));
        const depth=z+vz*drift;
        if((depth>=0)!==front)continue;
        const angle=b+hand*(main ? .28 : .84)*open;
        const turn=hand*(f*4.7+.36*sin(f*PI*3));
        const px=base[0]+vx*drift+hand*3*f*sin(turn);
        const py=base[1]+vz*drift-4*(main?9:6)*f*(1-f)+(model.p.y+z-base[1])*f*f;
        const roll=(main?1:-1)*cos(.8*lag+.61*back+turn*1.37);
        const curl=hand*(lag*2.1+back*1.6+sin(turn)*1.5);
        leaf(c,[px,py],angle+turn,size*(main?1:.83)*(1-smooth(f,.65,1)),roll,f>.62,curl);
      }
    }
  }

  // Cut across the recorded contact in the direction the nearest joint
  // actually swept. A flank and the last straightening tip strike differently.
  function snap(c,s,sample) {
    const q=s.sequence;
    if(q.t<start || q.t>=release+8)return;
    const marks=q.live?q.hits||[]:[{at:crack,group:1,x:458,y:232,z:0}];
    for(const hit of marks) {
      const age=q.t-hit.at;
      if(age<0 || age>=9 || hit.group!==1)continue;
      if(q.live && !s.targets.some(a=>a.id===hit.targetId && !a.tags?.['tag:invulnerable']))continue;
      const {trunk,p:root}=sample(hit.at),p=A.projected({...hit,z:hit.z??0});
      let best=Infinity,index=1;
      for(let j=1;j<trunk.length;j++) {
        const [x,,z]=trunk[j],d=(x-p.x)**2+(root.y+z-p.y)**2;
        if(d<best){best=d;index=j;}
      }
      const [x,y,z]=trunk[index],[px,py]=sample(hit.at-1).trunk[index];
      const k=age/9,h=1-k,cut=1-smooth(age,1,6);
      c.save();c.translate(p.x,p.y-(p.z||0)-Math.max(12,Math.min(24,root.y+z-y)));
      c.rotate(Math.atan2(y-py,x-px));
      c.globalAlpha*=1-k*k;
      if(cut>0) {
        fill(c,'#743621',[[-10*cut,1],[-1,-3*cut],[15*cut,-2],[1,3*cut]]);
        fill(c,'#fff6c5',[[-10*cut,1],[-1,-2*cut],[17*cut,-2],[2,1.7*cut]]);
      }
      for(const side of [-1,1]) {
        c.save();c.rotate(side<0 ? -1.15 : .81);
        const d=3+11*k,l=(side<0?11:7)*h;
        fill(c,'#8d4b27',[[d,0],[d+2,-2*h],[d+l,0],[d+3,2*h]]);
        fill(c,'#ffdc81',[[d,0],[d+2,-2*h],[d+l,0]]);
        c.restore();
      }
      leaf(c,[5+10*k,-2-10*k],-.6+3*k,8*h,.94,false);
      c.restore();
    }
  }

  function draw(c,p,s,front,on) {
    const q=s.sequence,{t}=q;
    if(t<7 || t>=end || (q.live && !q.committed))return;
    const sample=sampler(p,s);
    if(on('drag'))drag(c,sample,t,front);
    if(t<14)return;
    if(t<66) {
      const {g,trunk,p:root}=sample(t),hi=growth(t),lo=split(t);
      if(!front && on('shadow')) {
        c.save();c.globalAlpha=.3;
        wood(c,trunk,t,lo,hi,3.4,false,root);
        c.restore();
      }
      if(on('bud') && !q.detached)sprout(c,g,t,front);
      if(on('fork'))wood(c,braid(trunk,t,-1),t,lo,hi,1.65,front);
      if(on('cane'))wood(c,trunk,t,lo,hi,3.65,front);
      if(on('fork'))wood(c,braid(trunk,t,1),t,lo,hi,1.24,front);
      if(on('sap'))sap(c,trunk,t,front);
      if(on('leaves'))foliage(c,sample,t,front);
      if(on('barb'))barbs(c,trunk,t,lo,hi,front);
      if(on('crack'))flick(c,sample,t,front);
    } else if(on('leaves'))foliage(c,sample,t,front);
    if(front && on('snap'))snap(c,s,sample);
  }
})();
