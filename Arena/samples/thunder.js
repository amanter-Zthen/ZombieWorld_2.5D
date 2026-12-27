// E-07 · Violet lightning for BODY-001. One K5 chain and its two linked bases.
// Every channel is a closed function of its cast, node index and sampled tick.
// Nothing accumulates, so a seek or a held frame repaints the same instant.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {sin,cos,PI,abs,floor,round,hypot,min,max,exp,atan2,imul}=Math;
  const layer=(id,name,at)=>({id,name,at});
  const element='E-07', ready=1798313138873, first='贯星雷梭', second='凌霄引雷';

  arts.thunder={
    id:'thunder',title:'紫霄雷庭',tier:5,element,kind:'combo',ready,
    idea:'细雷爬满全身，踏步破空。挺胸张臂的一刻，成排雷柱顺着去势斜贯街面，电着人偶一路向前，最后万钧齐落。',
    scale:'K5 · 腾空后始终向前，雷柱一路随行。脚下不画圈，靠四散的落点、游电和灼痕撑出领域。',
    poseNote:'新增飞行架势：挺胸昂首，双拳外展微抬，左膝上提折腿，右腿直伸略向后。起手与贯星雷梭共用。',
    study:{
      join:80,contact:104,peak:442,end:570,hold:3,focus:[42,57,84,100,.93],
      inputs:[[1,first,0],[2,'位移',58],[3,second,80]],
      beats:[[0,'细雷缠身'],[22,'压身蓄电'],[58,'踏雷疾进'],[80,'沉身蹬地'],[92,'提膝腾空'],[101,'张臂引雷'],
        [104,'首雷贯靶'],[130,'雷柱随行'],[222,'交错追击'],[318,'连雷加急'],[412,'举拳聚雷'],[440,'万钧齐落'],
        [458,'余雷下坠'],[498,'落地'],[532,'收势'],[570,'站定']],
      x:[[0,360],[5,360],[22,327],[34,325],[56,324],[61,326,2.2],[66,343,5],[73,368,2.8],[82,376,.5],[92,380,.7],
        [102,387,.55],[112,391.5,.345],[436,503.3,.345],[446,509,.7],[458,514,.25],[486,520,.12],[500,521.5],[570,521.5]],
      z:[[0,0],[84,0],[92,9,2.3],[101,32,1.5],[110,37.5,.04],[448,51,.04],[460,51.3],[498,0,-2.7],[570,0]],
      response:{push:95,span:340,lift:20,hang:366},dust:[]
    },
    poses:stormPose,react:shudder('thunder'),draw:paint,
    layers:[layer('lance','斜贯雷柱',442),layer('shuttle','踏雷疾影',70),layer('branch','逆斜侧闪',262),
      layer('mantle','周身细雷',46),layer('pool','落点跃弧',321),layer('crater','灼痕飞溅',444),
      layer('runoff','贴地窜电',350),layer('sky','暗空逆流',240)]
  };
  arts.thunderseed={
    id:'thunderseed',title:first,tier:3,element,kind:'single',parent:'thunder',ready,
    idea:'周身细雷涌入右拳。踏步一掷，雷梭刹那横贯长街，梭身余势仍在奔流，把人偶钉在电光里乱颤。',
    scale:'K3 · 一次脱手，一条横贯线。补闪一次便断流，余电随即接地。',
    poseNote:'起手与紫霄雷庭共用。新增拧身拉拳、弓步横掷和顶住后劲的收势。',
    study:{
      join:50,contact:59,peak:62,end:150,hold:2,focus:[18,32,45,57,.88],
      inputs:[[1,first,0]],
      beats:[[0,'细雷缠身'],[22,'压身蓄电'],[44,'拧身拉拳'],[56,'雷梭离手'],[59,'贯靶'],[70,'补闪'],
        [78,'断流'],[93,'余电接地'],[150,'站定']],
      x:[[0,360],[40,357],[50,353],[57,372,2.8],[62,378],[76,374],[104,371],[132,366]],
      z:[[0,0],[150,0]],response:{push:42,span:44,lift:13,hang:34},dust:[]
    },
    poses:seedPose,react:shudder('thunderseed'),draw:paint,
    layers:[layer('shuttle','贯星雷梭',62),layer('charge','周身引电',40),layer('thread','缠梭电丝',66),
      layer('burst','贯靶裂闪',61),layer('runoff','触地窜电',72)]
  };
  arts.thunderfall={
    id:'thunderfall',title:second,tier:4,element,kind:'single',parent:'thunder',ready,
    idea:'沉身小跃，挺胸张臂，双臂一震，惊雷应声而落。雷锋自身后贴地奔来，从脚下掠过，逐点劈落，贯穿人偶后继续远去。人已落地，远处仍在炸响。',
    scale:'K4 · 一跃即落，雷锋一路向前。每个落点只劈一次，随后冷却，不留持续领域。',
    poseNote:'独立短跃。双拳收于胸前，腾起时挺胸，两臂同时向外震开，双膝始终收着。随即下落，屈膝沉身承重。长时间飞行只留给紫霄雷庭。',
    study:{
      join:12,contact:34,peak:44,end:116,hold:3,focus:[3,12,21,32,.9],
      inputs:[[3,second,0]],
      beats:[[0,'沉身引电'],[11,'蹬地小跃'],[18,'张臂唤雷'],[25,'雷锋掠身'],[34,'贯靶'],[41,'落地'],
        [51,'雷锋远去'],[76,'收势'],[116,'站定']],
      x:[[0,360],[8,355],[13,357,1.2],[24,369,.9],[41,380,.3],[48,381.5],[84,380],[116,378]],
      z:[[0,0],[11,0],[15,8,2.6],[24,23],[41,0,-2.6],[116,0]],
      response:{push:36,span:42,lift:17,hang:42},dust:[]
    },
    poses:fallPose,react:shudder('thunderfall'),draw:paint,
    layers:[layer('lance','逐地落雷',37),layer('branch','横散侧闪',43),layer('mantle','周身细雷',14),
      layer('crater','灼痕飞溅',46),layer('runoff','贴地雷锋',40),layer('sky','暗空逆流',30)]
  };

  // The chain and the K3 single gather in the same low stance. After the first
  // sink every joint keeps one direction, so the load never bobs.
  function coil(key,ready) {
    return [ready(0),
      key(7,[0,-2,13],[.34,.06,.36,.28,-1],[9,3,14],[-7,10,18]),
      key(15,[0,-2,10.4],[.5,.06,.38,.28,-1],[11,-4,13.4],[-9,9.4,14.6],[6,-9,1],[-6,10,1]),
      key(33,[0,-2.6,9],[.56,.07,.46,.31,-1],[11.4,-8,13],[-8.6,9.2,13.6],[6,-9,1],[-6,10,1])];
  }
  // Chest up, both fists wide and a little above the shoulder. The near leg
  // is one long raked line under the hip, the far shin folds behind its knee.
  // He holds this shape through the storm. Only the lightning moves.
  function open(key,t,out=0,arch=0,turn=0,raise=0) {
    return key(t,[0,1+arch*3,19.4],[.2-arch,-.04+.05*turn,.98+.2*turn,.16+.1*turn,-1.7-arch*5,1.5],
      [6,-16.5-out+raise*.5,37.5+out*.5+raise],[-7,20.5+out-raise*.6,36.5+out*.6+raise],
      [4,-8-out*.4,.4],[-4,4.6-out*.2,13.6+out*.4]);
  }
  function rise(key,t) {
    return [
      key(t+5,[0,2,8],[.7,.04,.35,.2,-2],[9,-9,10],[-9,-4,11],[6,-7,1],[-5,7,1]),
      key(t+12,[0,3,15.5],[.33,-.04,.12,.05],[5,11,26],[-4,13,28],[5,-10,1],[-4,6,4]),
      key(t+17,[0,1,18],[.42,0,.2,.2,-1],[3,9,27],[-3,10,30],[5,-7,3],[-4,6,14]),
      open(key,t+21,1.8,.16),open(key,t+31,.6,.09)];
  }
  function landing(key,ready,t) {
    return [
      key(t-26,[0,0,18.6],[.05,0,.6,.35],[9,-9,27],[-9,14,29],[5,-7,1],[-4,5,11]),
      key(t-8,[0,0,16.6],[.2,.05,.25,.17],[12,2,25],[-9,11,24],[5,-7,2],[-5,7,3]),
      key(t,[0,1,14],[.3,0,.24,.25],[10,8,18],[-7,13,20]),
      key(t+7,[0,1,8.4],[.66,-.08,.42,.31,-2],[11,9,4],[-9,14,13],[6,-9,1],[-5,7,1]),
      key(t+15,[0,.4,9.4],[.58,.03,.4,.3,-1],[11,7,6],[-8,13,15],[6,-8,1],[-5,7,1]),
      key(t+30,[0,-.2,15],[.16,0,.24,.2],[8,3,17],[-6,11,22]),
      ready(t+46)];
  }
  function stormPose({key,ready}) {
    return [...coil(key,ready),
      key(57,[0,-3.2,7.8],[.66,.08,.56,.34,-1],[11,-12.4,12.8],[-7.6,8.4,12.6],[6,-9,1],[-6,10,1]),
      key(62,[0,2,11],[.82,.02,.2,-.05,-3],[9,-9,16],[-8,6,15],[6,-14,2],[-5,6,4]),
      key(67,[0,4,12],[.95,-.04,-.28,-.25,-4],[8,-13,20],[-9,-9,21],[5,-16,7],[-4,8,7]),
      key(73,[0,3,11],[.86,.02,-.1,-.1,-4],[9,-14,18],[-9,-11,19],[5,-11,8],[-5,12,3]),
      key(80,[0,-1,8.6],[.44,.08,.34,.26,-1],[11,-3,11],[-9,5,11],[6,-9,2],[-5,10,1]),
      // One long hold. The fists rise once for the finale and drive down once.
      ...rise(key,80),open(key,210,.8,.1,.1),open(key,410,1,.11,.14),
      open(key,431,-.4,.16,.1,5.5),open(key,440,3.2,.21,.24,-.8),open(key,455,1.6,.12,.1),open(key,466,.5,.05),
      ...landing(key,ready,498).slice(0,-1),ready(570)];
  }
  function seedPose({key,ready}) {
    return [...coil(key,ready),
      key(44,[1,-3,10],[.42,.14,.86,.46],[12,-11,19],[-5,13,21],[6,-9,1],[-6,12,1]),
      key(51,[2,-4,10.4],[.2,.22,1.32,.6,1],[10,-16,25],[-4,18,28],[6,-8,1],[-6,14,3]),
      key(54,[1,0,12],[.34,.08,.6,.1,-1],[12,-6,27],[-6,13,24],[6,-12,1],[-6,14,1]),
      key(57,[0,4,12.4],[.5,-.1,-.8,-.55,-3],[4,25,25],[-9,-6,19],[5,-15,4],[-6,10,1]),
      // The arm stays locked behind the current until it breaks.
      key(60,[0,5,12],[.55,-.12,-1.16,-.62,-3],[2,31,24],[-9,-11,20],[5,-15,3],[-6,7,1]),
      key(78,[0,4.4,11.7],[.5,-.1,-1.08,-.57,-2],[3,29,24],[-9,-10,20],[5,-14,2],[-6,8,1]),
      key(88,[0,2,11.6],[.38,.02,-.5,-.2,-1],[9,18,18],[-9,0,18],[5,-12,1],[-6,9,1]),
      key(104,[0,0,12.8],[.24,.07,.1,.18],[11,5,13],[-8,8,18],[5,-8,1],[-5,9,1]),
      key(124,[0,0,15.6],[.12,.02,.24,.2],[9,3,17],[-6,11,22]),
      ready(150)];
  }
  // K4 is a spring and one release. The fists gather at the sternum as he
  // leaves the road, then both arms are thrown out from the chest on the tick
  // the first strike falls. Knees stay folded, so it reads as a hop and never as
  // a flight. The arms ride down with him and the legs take the weight at once.
  function fallPose({key,ready}) {
    return [ready(0),
      key(8,[0,-2,8.4],[.62,.06,.4,.3,-1],[10,1,9],[-8,9,11],[5,-5,1],[-5,8,1]),
      key(13,[0,2,14.6],[.4,-.02,.16,.1,-1],[4,9,21],[-4,12,23],[5,-9,1.6],[-5,6,2.4]),
      key(15,[0,2.2,17.6],[.26,0,.3,.14,-1],[4,6,26],[-4,12,28],[5,-9,3],[-4,6,6]),
      key(19,[0,2.8,19.2],[-.05,-.04,1,.2,-2.3,1.5],[6,-17,33],[-7,21.4,34],[4,-9.4,5],[-4,5,11]),
      key(24,[0,2.4,19],[.03,-.04,.98,.2,-1.9,1.2],[6.4,-16.8,32],[-7.2,21.8,32.8],[4,-9.4,6.4],[-4,6,11]),
      key(30,[0,2,18.4],[.14,-.03,.84,.22,-1.4,.6],[8,-15,27],[-8.4,21,28],[4.6,-9,5],[-4.6,7,8.4]),
      key(36,[0,1.7,16.8],[.28,0,.6,.26,-1],[9.6,-11.6,20],[-9.6,19,21.6],[5,-7.4,3],[-5,8,3.6]),
      key(41,[0,1.4,13.4],[.42,.02,.42,.28,-1],[10.6,-9.4,14],[-9.8,16.8,17],[5,-6.2,1],[-5,8.6,1]),
      key(47,[0,1,8.8],[.62,.03,.36,.3,-2],[11.4,-8.4,9.4],[-9.6,14.8,13],[5.4,-6.4,1],[-5.4,8.6,1]),
      key(57,[0,.8,9.8],[.55,.03,.35,.29,-1.6],[11.2,-6.4,10],[-9,14.2,14],[5.4,-6.4,1],[-5.4,8.6,1]),
      key(76,[0,.4,12.8],[.33,.02,.32,.26,-1],[10,-1,13.4],[-7.6,12.4,17.4],[5,-6.2,1],[-5,7.4,1]),
      key(96,[0,0,15.6],[.14,.01,.26,.22],[8.6,2.8,18],[-6.4,10.6,22]),
      ready(116)];
  }

  const unit=x=>max(0,min(1,x));
  const smooth=x=>{const u=unit(x);return u*u*(3-2*u);};
  const ramp=(t,a,b)=>smooth((t-a)/(b-a));
  const envelope=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
  const mix=(a,b,u)=>a+(b-a)*u;
  const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  // Integer hashing gives every jag a fixed address instead of a stored roll.
  function rnd(a,b=0,k=0) {
    let n=imul(a+911,0x27d4eb2d)^imul(b+503,0x165667b1)^imul(k+77,0x1e3779b1);
    n=imul(n^n>>>15,0x05ebca6b);n=imul(n^n>>>13,0x42b2ae35);
    return ((n^n>>>16)>>>0)/4294967296;
  }
  const drift=(x,seed)=>{const i=floor(x);return mix(rnd(seed,i,9),rnd(seed,i+1,9),smooth(x-i));};
  // Match the sequence's Hermite roots, so strikes can be placed ahead of him.
  function along(keys,t) {
    for(let i=1;i<keys.length;i++){
      const [end,x1,v1=0]=keys[i];
      if(t>end)continue;
      const [start,x0,v0=0]=keys[i-1],span=end-start,u=(t-start)/span,v=1-u;
      return x0+(x1-x0)*u*u*(3-2*u)+span*u*v*(v*v0-u*v1);
    }
    return keys.at(-1)[1];
  }

  // The dummy's ride. Position is one smooth carry. Shudder is layered on it
  // from the same strike list that places the pillars. `control` is the last
  // tick the street holds the player, mirrored from core/practice.js.
  const volleyHits=[104,146,186,222,256,288,318,344,368,390];
  const casts={
    thunder:{
      hits:[...volleyHits.map((at,i)=>[at,i?.72+.03*i:1]),[440,1.25],[453,.7]],free:446,land:471,level:.42,
      x:[[104,458],[112,463,.42],[404,528,.22],[436,535,.3],[446,545,.7],[471,553],[570,553]],
      z:[[104,0],[112,17,1],[124,21],[408,18],[434,36],[439,35,-1],[446,0,-7],[447,.5,2],[459,12.5],[471,0,-2],[570,0]],
      crawl:t=>max(envelope(t,0,20,88,110),.46*envelope(t,90,108,462,488),envelope(t,406,430,444,462),.25*envelope(t,440,470,506,550)),
      grade:t=>max(.55*envelope(t,6,50,540,569),envelope(t,82,112,470,540)),stop:462,control:505
    },
    thunderfall:{
      hits:[[34,1.2],[40,.5]],free:62,land:76,level:.4,
      x:[[34,458],[40,466,1.2],[62,488,.6],[76,494],[116,494]],
      z:[[34,0],[40,12,1.3],[48,17],[62,14,-.5],[76,0,-2.2],[116,0]],
      crawl:t=>max(envelope(t,0,8,16,23),.26*envelope(t,16,24,60,92)),
      grade:t=>.8*envelope(t,3,18,66,106),stop:64,control:47
    },
    thunderseed:{
      hits:[[59,1.1],[64,.6],[70,.85]],free:78,land:93,level:.5,
      x:[[59,458],[63,463,1],[78,476,1.1],[93,494,.8],[106,500],[150,500]],
      z:[[59,0],[64,6,.8],[76,11,.4],[84,11.5],[93,0,-2.4],[150,0]],
      crawl:t=>max(envelope(t,0,18,50,62),.22*envelope(t,52,64,84,124)),
      grade:t=>.72*envelope(t,4,44,84,146),control:70
    }
  };
  const ride=(cast,t)=>({x:along(cast.x,t),z:max(0,along(cast.z,t))});
  function charge(cast,t) {
    let kick=0;
    for(const [at,k] of cast.hits)if(t>=at && t-at<42)kick+=k*exp(-(t-at)/6.5)*(1-unit((t-at-30)/12));
    return kick+(t<cast.free && t>=cast.hits[0][0]?cast.level:0);
  }
  function shudder(id) {
    return (age,base)=>{
      const cast=casts[id],t=arts[id].study.contact+round(age*1e6)/1e6;
      const {x,z}=ride(cast,t),q=charge(cast,t),loose=unit(z/9),down=t-cast.land;
      let flash=0;
      for(const [at,k] of cast.hits)if(t>=at)flash=max(flash,min(23,21*k)-1.7*(t-at));
      return {x:x+base.x-458+1.9*q*sin(t*2.3),y:base.y,z:max(0,z+loose*1.6*q*sin(t*1.7+1)),
        roll:loose*(.12*sin(t*.06)+.17*q*sin(t*1.93)),flash,control:t<cast.free?'雷缚':null,
        stun:max(0,cast.free-t),recover:down<0?0:max(0,14-down)};
    };
  }

  const deep='#4d14ff',violet='#7a2cff',iris='#b266ff',lilac='#d9a6ff',hot='#fff2ff';
  function glow(c,x,y,r,k,flat=1) {
    if(k<=.01 || r<=0)return;
    c.save();c.translate(x,y);c.scale(1,flat);c.globalAlpha*=unit(k);
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'#d3a0ff');g.addColorStop(.2,'#9548ffb0');
    g.addColorStop(.55,'#6420ff46');g.addColorStop(1,'#4a10ff00');
    c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
  }
  function jag(a,b,seed,amp,step=9) {
    const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy)||1,n=max(2,round(len/step)),path=[a];
    for(let i=1;i<n;i++){
      const u=(i+.7*(rnd(seed,i,1)-.5))/n,o=amp*(2*rnd(seed,i,2)-1);
      path.push([a[0]+u*dx-o*dy/len,a[1]+u*dy+o*dx/len]);
    }
    path.push(b);return path;
  }
  function trace(c,path) {
    c.beginPath();
    path.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));
  }
  // A torn sliver of light. Girth belongs to its nodes and the two flanks never
  // run parallel. Pinches cut it into connected clots, and thorns leave the
  // heavy ones. Inner heats are inset by pixels, so only real mass turns white.
  function blade(c,path,girth,seed,k=1,heat=1,solid=false,live=0) {
    const last=path.length-1;
    if(last<1 || k<=.02)return;
    const ribs=path.map((p,i)=>{
      const a=path[max(0,i-1)],b=path[min(last,i+1)],n=hypot(b[0]-a[0],b[1]-a[1])||1,l=.4+1.1*rnd(seed,i,183);
      return {p,x:(b[0]-a[0])/n,y:(b[1]-a[1])/n,h:max(0,girth(i/last,i)),l,r:1.8-l};
    });
    const base=c.globalAlpha*unit(k);
    c.save();
    const pass=(color,alpha,size)=>{
      if(alpha<=.02)return;
      c.globalAlpha=base*unit(alpha);c.fillStyle=color;c.beginPath();
      let run=[],mass=0;
      const flush=()=>{
        if(mass){
          run.forEach(([n,s],i)=>c[i?'lineTo':'moveTo'](n.p[0]-n.y*s*n.l,n.p[1]+n.x*s*n.l));
          for(let i=run.length-1;i>=0;i--){const [n,s]=run[i];c.lineTo(n.p[0]+n.y*s*n.r,n.p[1]-n.x*s*n.r);}
          c.closePath();
        }
        run=[];mass=0;
      };
      ribs.forEach((n,i)=>{
        const s=n.h>.1?max(0,size(n.h)):0;
        run.push([n,s]);
        if(s>.08)mass++;
        else{flush();run.push([n,0]);}
        if(s>.7 && i%3===1 && i<last){
          const way=rnd(seed,i,184)<.5?-1:1,reach=s+(2+4.5*rnd(seed,i,185))*min(1,s/1.6);
          const foot=[[n.p[0]-n.x*s*.8,n.p[1]-n.y*s*.8],[n.p[0]+n.x*s*.8,n.p[1]+n.y*s*.8]];
          if(way<0)foot.reverse();
          c.moveTo(...foot[0]);
          c.lineTo(n.p[0]-way*n.y*reach+n.x*reach*.55,n.p[1]+way*n.x*reach+n.y*reach*.55);
          c.lineTo(...foot[1]);c.closePath();
        }
      });
      flush();c.fill();
    };
    if(solid){
      // Over the pale suit it keeps a dark edge and its own violet.
      c.globalCompositeOperation='source-over';
      pass('#23107f',.62,h=>h*1.1+.75);pass('#7c2fff',.95,h=>h+.12);
      pass('#e7c2ff',.95*heat,h=>h*.74-.42+live);pass('#fffaff',heat,h=>h*.6-.75+live*.8);
    }else{
      c.globalCompositeOperation='lighter';
      pass(deep,.42,h=>h*1.55+.9);pass(violet,.92,h=>h+.1);
      pass(lilac,.8*heat,h=>h*.76-.4+live);pass(hot,.95*heat,h=>h*.6-.7+live*.8);
    }
    c.restore();
  }
  // One short discharge. It snaps on whole, thick at its root and needle-thin
  // at its tip. The shape then holds while a single bead of charge runs through.
  // Thin places let go first and the heavy clots cool where they are.
  function arc(c,path,w,seed,a,life,k=1,solid=false) {
    const u=a/life;
    if(a<0 || u>=1)return;
    const loose=smooth((u-.32)/.68),power=a<2?1.22:1.04-.3*ramp(a,2,2+life*.34),bead=a/(life*.27);
    blade(c,path,(v,i)=>{
      if(v>=1)return 0;
      const heavy=i<2 || (i+floor(i*.38+3*rnd(seed,0,180)))%2,clot=heavy?.92+1.05*rnd(seed,i,181)**2:.09+.2*rnd(seed,i,181);
      const flow=.5*exp(-(((v-bead)/.17)**2));
      return w*.5*((clot*mix(1.15,.42,v)*power+flow)*(v?1:.8)*(1-.3*loose)-loose*(.14+.66*rnd(seed,i,182)));
    },seed,k*(1-u**2.6),1-smooth((u-.2)/.5),solid,a<2?.45:0);
  }
  // Where a discharge touches down, light opens for an instant and settles.
  function bloom(c,[x,y],w,a,k=1,flat=1) {
    if(a<0 || a>=18 || k<=.02)return;
    glow(c,x,y,3+w*1.7,.6*k*exp(-a/5.5),flat);
    if(a>=5)return;
    c.save();c.globalAlpha*=unit(k)*(1-a/7);c.fillStyle=hot;
    const r=(1+w*.55)*(1-a/8),lean=.5+.3*w;
    trace(c,Array.from({length:8},(_,i)=>{const q=r*(i%2?.34:i%4?.72:1.15),s=lean+i*PI/4;return [x+q*cos(s),y+q*sin(s)*flat];}));
    c.closePath();c.fill();c.restore();
  }
  function fleck(c,a,b,color,w,k) {
    c.save();c.globalAlpha*=unit(k);c.strokeStyle=color;c.lineWidth=w;
    trace(c,[a,b]);c.stroke();c.restore();
  }

  // Five heats per channel, from the cooling edge to the stroke itself. Royal
  // violet leads. Colder ultraviolet and orchid channels keep the mass alive.
  const tints=[
    ['#2a10c0','#6a1cff','#b23cff','#e4b2ff','#fff4ff'],
    ['#1d1fc9','#5529ff','#8a55ff','#c6c2ff','#f5f7ff'],
    ['#3b0ba6','#8320f2','#dc48f0','#ffb6f2','#fff1fb']
  ];
  // The path holds still and stays nearly straight. Its girth does the living.
  // Heavy masses, hard pinches and split strands belong to the structure. Light
  // climbs back from the road, then blunt surges dart down the same channel.
  // A strike owns one address on the road from its first tick to its last. The
  // foot, the axis, and every light, burn and shadow it makes read that address.
  // The field advances only because the next strike is planted farther ahead.
  const footing=b=>b.to;
  // A blunt front with a long wake. Positive x lies behind the moving front.
  const dart=(x,wake)=>x<0?max(0,1+x/7):exp(-x/wake);
  function strand(c,k,d0,d1,w,seed,girth,offset,eyes,tone,heat) {
    const nodes=[],put=(d,i)=>{
      const h=w*.5*girth(d),knot=d/23+rnd(seed,1,21),n=floor(knot);
      const bend=(w*.24+5)*(mix(rnd(seed,n,22),rnd(seed,n+1,22),knot-n)-.5)+offset(d);
      let gap=0,share=0;
      for(const e of eyes){
        const u=(d-e.at)/e.size;
        if(abs(u)<1){share=e.open*(1-u*u);gap=(w*.17+1.7)*Math.sqrt(1-u*u)*e.open;}
      }
      nodes.push({p:k.at(d,bend),h,l:.5+rnd(seed,i,23),r:.5+rnd(seed,i,24),gap,share});
    };
    const STEP=7;
    put(d0,floor(d0/STEP));
    for(let i=floor(d0/STEP)+1;i*STEP<d1-2;i++)put(i*STEP,i);
    put(d1,floor(d1/STEP)+1);
    const side=rnd(seed,2,25)<.5?-1:1,twins=nodes.some(n=>n.gap>.4)?[1,-1]:[0];
    const paint=(size,color,alpha,slip,mode)=>{
      c.globalCompositeOperation=mode;c.globalAlpha=k.base*alpha;c.fillStyle=tone[color];c.beginPath();
      // Both strands share one path, so their overlap never doubles in light.
      for(const twin of twins){
        let left=[],right=[],solid=0;
        const flush=()=>{
          // A lone surviving node would read as a loose leaf. Drop it.
          if(solid>1){
            left.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));
            for(let i=right.length-1;i>=0;i--)c.lineTo(...right[i]);
            c.closePath();
          }
          left=[];right=[];solid=0;
        };
        for(const n of nodes){
          const h=size(n.h*(1-n.share*(twin>0?.42:.58))),m=twin*n.gap+slip*side*n.h;
          const on=(o)=>[n.p[0]-k.ty*o,n.p[1]+k.tx*o];
          if(h<=.18){left.push(on(m));right.push(on(m));flush();left.push(on(m));right.push(on(m));continue;}
          solid++;left.push(on(m+h*n.l));right.push(on(m-h*n.r));
        }
        flush();
      }
      c.fill();
    };
    // Every inner heat is inset by pixels, so only the masses are hot enough
    // to pass through orchid and whiten. A pinch falls back to bare violet.
    paint(h=>h<.2?0:h*1.14+1,0,.8,0,'source-over');
    paint(h=>h<.25?0:h*.92+.15,1,.94,0,'source-over');
    if(heat>0){
      paint(h=>h<.35?0:max(.4,h*.74-.5),2,.62*heat,.14,'lighter');
      paint(h=>max(0,h*.7-w*.055-.35),3,.74*heat,.1,'lighter');
      paint(h=>h<.4?0:heat>1?max(.6,h*.62):max(.34,h*.62-w*.105-.3),4,min(1,.96*heat),.05,'lighter');
    }
    c.globalCompositeOperation='lighter';
  }
  // A channel lives like real continuing current. It strikes, stays lit while
  // it slowly loses weight, swells softly once or twice, then breaks apart.
  const linger=b=>14+round(b.burn*.2);
  function strength(b,a) {
    const bump=(at,k)=>k*exp(-(((a-b.burn*at)/6)**2));
    return 1.1-.34*smooth((a-2)/10)+bump(.42+.1*rnd(b.seed,1,33),.2)+bump(.74+.08*rnd(b.seed,2,33),.14);
  }
  // The light it throws rises over a few ticks and drains slowly. Everything
  // around it is lit from this one curve, never from the flicker of its core.
  function lamp(b,t) {
    const a=t-b.at;
    return a<=-2 || a<0 && b.blind?0:smooth((a+2)/7)*min(1,strength(b,a))*(1-smooth((a-b.burn+2)/(linger(b)+2)));
  }
  const crossing=(b,y)=>mix(b.to[0],b.from[0],(b.to[1]-y)/(b.to[1]-b.from[1]));
  // The K3 lance strains at the fist, then crosses everything on its last tick.
  const thrown=a=>unit((a+3)/3)**5;
  function column(c,b,t) {
    const a=t-b.at,{w,seed,burn}=b,giant=w>30,far=b.dim<1,tone=tints[b.tone||0],rest=linger(b);
    if(a<=-3 || a<0 && b.blind || a>=burn+rest)return;
    const [x0,y0]=b.from;
    const dx=b.to[0]-b.from[0],dy=b.to[1]-b.from[1],len=hypot(dx,dy),tx=dx/len,ty=dy/len;
    if(!len)return;
    const base=c.globalAlpha*(b.dim||1),at=(d,o=0)=>[x0+tx*d-ty*o,y0+ty*d+tx*o];
    // The channel arrives thin and swells at his height, down to the road.
    // A thrown one leaves the fist narrow and gains its body in flight.
    const swell=d=>b.sky?.2+.8*smooth((y0+ty*d-(b.cloud??88))/40):.22+.78*smooth(d/46);
    const erode=unit((a-burn+4)/(rest+4)),head=len*(b.sky?unit((a+3)/3):thrown(a)),power=strength(b,a);
    // Later surges revisit the established path at their own uneven cadence.
    const runs=[];
    for(let j=0,go=7+floor(5*rnd(seed,0,26));go<burn-6;j++,go+=17+floor(11*rnd(seed,j,27))){
      const pos=(a-go)*(9+5*rnd(seed,j,28));
      if(pos>0 && pos<len+110)runs.push([pos,.42+.4*rnd(seed,j,29),30+26*rnd(seed,j,30)]);
    }
    const girth=(s,scale)=>d=>{
      // Thick, thin, thick again. On a planted channel the masses change weight
      // where they stand, since sinking along a lean would read as a slide.
      const span=13+min(w,30)*.3,turn=9*rnd(s,3,21),age=max(0,a)/24,era=floor(age);
      const mass=b.sky?mix(drift(d/span+turn,s+5+era*17),drift(d/span+turn,s+22+era*17),smooth(age-era)):drift((d-a*.8)/span+turn,s+5);
      const lump=.68*mass+.32*rnd(s,floor(d/11),6),hold=.16+smooth((lump-.28)/.36);
      let g=hold*.78*power;
      if(a<0)g=.12+.62*dart(head-d,17);
      else{
        if(a<9)g+=.85*dart(d-len*(1-a/5),44)*(1-a/9);
        for(const [pos,k,wake] of runs)g+=k*dart(pos-d,wake)*(.4+.7*lump);
      }
      // Remnants let go from their thin places first.
      return max(0,g*(1-.45*erode)-erode*(.25+.9*drift(d/24,s+11)+.8*rnd(s,floor(d/9),12)))*swell(d)*scale;
    };
    const eyes=(s,n,size)=>Array.from({length:n},(_,i)=>({
      at:len*(.3+.62*(i+.15+.7*rnd(s,i,31))/n),size:size*(.75+.6*rnd(s,i,32)),open:envelope(a,1+4*i,10+4*i,burn*.7,burn+6)
    }));
    c.save();
    if(a<burn+rest*.7){
      // Soft spill falls away across the axis. It carries no edge of its own.
      const reach=w*(giant?1.05:1.5)*(.4+.6*smooth((a+2)/6))+5,k=base*(.4+.42*min(1.1,power)*smooth((a+2)/6))*(1-erode)**1.3;
      if(b.sky){
        const [hx,hy]=at(0),haze=c.createLinearGradient(hx-ty*reach,hy+tx*reach,hx+ty*reach,hy-tx*reach);
        for(const [q,color,o] of [[0,0,'00'],[.2,0,'2c'],[.38,1,'50'],[.5,1,'88'],[.62,1,'50'],[.8,0,'2c'],[1,0,'00']])haze.addColorStop(q,tone[color]+o);
        const cuts=[0,.25,.42,.6,1],rim=o=>cuts.map(u=>at(head*u,o*reach*swell(head*u)));
        c.globalAlpha=k*.85;c.fillStyle=haze;
        trace(c,[...rim(1),...rim(-1).reverse()]);c.closePath();c.fill();
      }else{
        // Its root is in open view, so the spill is a run of overlapping pools.
        c.globalAlpha=k;
        for(let d=12;d<head;d+=12)glow(c,...at(d),reach*1.35*swell(d),.2);
        c.globalAlpha=base;
      }
    }
    const heat=far?.55*(1-erode*2):(a>=0 && a<2.5?1.05:.95)*(1-unit(erode*1.7));
    const axis={at,tx,ty,base:base*(1-erode)**1.2};
    if(giant){
      // One torn body, with two lean strands crossing it at their own angles.
      const cross=(o,p)=>d=>w*swell(d)*mix(o,p,d/len);
      strand(c,axis,0,head,w*.32,seed+31,girth(seed+31,1.1),cross(-.62,.4),[],tone,heat*.8);
      strand(c,axis,0,head,w*.8,seed,girth(seed,1),()=>0,eyes(seed,3,w*.5),tone,heat);
      strand(c,axis,0,head,w*.24,seed+67,girth(seed+67,1.2),cross(.7,-.34),[],tone,heat*.9);
    }else strand(c,axis,0,head,w,seed,girth(seed,1),()=>0,w>10 && !far?eyes(seed,w>17?2:1,9+w*.42):[],tone,heat);
    c.globalAlpha=base;
    if(a>=0 && !far){
      for(const [pos,k] of runs)if(pos<len)glow(c,...at(pos),(min(w,30)*1.5+8)*swell(pos),.34*k*(1-erode));
      // Side arcs leave the pinches one at a time. Each keeps its shape while
      // the trunk goes on racing, and dies on its own schedule.
      for(let j=0,n=min(6,2+round(w*.1));j<n;j++){
        const r=k=>rnd(seed+j,j,k),q=a-2-floor(max(1,burn-9)*(j+.8*r(40))/n),life=15+floor(12*r(44));
        if(q<0 || q>=life)continue;
        const d=len*(.2+.7*r(41)),way=j%2?1:-1,l=(18+30*r(42))*swell(d),spread=.35+.75*r(43);
        const limb=jag(at(d,way*w*.16*swell(d)),at(d+l*cos(spread),way*(w*.2+l*sin(spread))),seed+j*9,4,6.5);
        arc(c,limb,1.8+w*.095,seed+j*7,q,life);
        if(j%2){
          const fork=limb[floor(limb.length/2)];
          arc(c,jag(fork,[fork[0]+way*(8+11*r(45)),fork[1]+7+10*r(46)],seed+j*5,2.4,5),1.2+w*.04,seed+j*3,q-1,life-5);
        }
      }
    }
    const tip=at(head);
    if(a<0)glow(c,...tip,min(w,24)*(b.sky?1.7:.9),b.sky?.7:.55);
    else if(b.sky && erode<1){
      const near=max(0,...runs.map(([pos,k])=>k*dart(abs(pos-len)-10,20))),r=min(w,30)*(.3+.42*min(1.2,power)*(1-.4*smooth(a/12))+.2*near)*(1-erode);
      glow(c,...tip,min(w,32)*(1.5+.3*near),.55*smooth((a+2)/5)*(1-erode),.45);
      if(!far)for(const [k,color] of [[1.3,1],[.8,4]]){
        c.globalAlpha=base*.95;c.fillStyle=tone[color];
        trace(c,Array.from({length:14},(_,i)=>{
          const s=i*PI/7,q=r*k*(i%2?.42:.5+.95*rnd(seed+i,1,7)**2);
          return [tip[0]+q*cos(s)*(giant?1.5:1.15),tip[1]+q*sin(s)*.38-(sin(s)<0?q*.12:0)];
        }));
        c.closePath();c.fill();
      }
    }
    c.restore();
  }

  // Fewer channels, each with time to be seen. Rows are [lead, offset, ground,
  // width, burn]. The offset is where a channel passes HIS body, so the cluster
  // falls on him. Near ones, with ground beyond 236, always leave him clear.
  // Every salvo runs rear to front. A rear, near or front strike always lands
  // farther down the road than the last of its kind.
  const volleys=[
    [[-15,-66,209,19,42],[11,46,204,11,36]],
    [[-12,-74,220,23,46],[-1,-46,262,16,32],[15,50,209,13,32]],
    [[-17,-68,213,13,42],[9,58,202,10,32]],
    [[-13,-72,214,17,44],[4,-52,260,17,32],[13,54,206,21,38]]
  ];
  const opening=[[104,'mark',231,22,38],[109,3,217,36,46],[119,-70,211,14,38],[127,38,204,10,36],[132,-48,264,15,30]];
  // Once in a while something enormous comes down directly behind him.
  const giants=[[196,-3,216,40,50],[272,4,214,36,48],[338,-2,218,45,52]];
  const finale=[[432,-92,213,12,34],[435,-56,262,16,30],[437,-46,221,24,38],[440,'mark',231,28,38],[443,1,217,48,37],[449,26,204,14,30],[456,44,210,10,26]];
  // K4 sends one front down the road. Each foot is a fixed place, struck once.
  // It starts behind him, passes upstage while he hangs, pierces the dummy and
  // keeps going past the frame. Rows are [tick, road x, ground, width, burn].
  const march=[[18,306,213,10,11],[21,336,223,13,12],[25,374,206,15,14],[28,404,221,14,13],[31,430,211,18,15],
    [34,'mark',231,27,25],[37,500,214,20,13],[40,532,226,17,15],[44,570,209,19,20],[47,606,223,15,23],[51,648,213,13,24]];
  function advance(rows) {
    return rows.map(([at,x,y,w,burn],i)=>{
      const lean=.5+.1*rnd(i,1,55),mark=x==='mark',body=ride(casts.thunderfall,at+5);
      const px=mark?body.x+lean*(y-(232-body.z-19)):x;
      return {at,w,burn,mark,seed:i*67+409,sky:true,tone:palette(rnd(i,3,55)),front:false,
        from:[px-lean*(y-62),62],to:[px,y]};
    });
  }
  // The front itself, read back from the same strikes. Position is a function
  // of time and time a function of position, so the road and the sky agree.
  const reach=march.map(([at,x])=>[at,x==='mark'?466:x]);
  const passing=x=>{
    for(let i=1;i<reach.length;i++)if(x<=reach[i][1])return mix(reach[i-1][0],reach[i][0],(x-reach[i-1][1])/(reach[i][1]-reach[i-1][1]));
    return reach.at(-1)[0]+(x-reach.at(-1)[1])/9;
  };
  const palette=u=>u<.52?0:u<.78?1:2;
  const chestY=(id,t)=>207-max(0,along(arts[id].study.z,t));
  function aim(id,rows) {
    const cast=casts[id],{x:path}=arts[id].study;
    return rows.map(([at,where,y,w,burn],i)=>{
      const lean=.44+.12*rnd(i,1,51),mark=where==='mark';
      // Pierce the bullseye first. The same line then carries on into the road.
      // His place is read once, at birth, and set a stride ahead. He flies past
      // the channel while it burns, and it stays where it struck.
      const body=ride(cast,at+5),x=mark?body.x+lean*(y-(232-body.z-19)):along(path,at)+6+where+lean*(y-chestY(id,at));
      const px=max(300,min(575,x));
      return {at,w,burn,mark,seed:i*61+17,sky:true,tone:palette(rnd(i,3,51)),front:y>236,
        from:[px-lean*(y-62),62],to:[px,y]};
    }).sort((a,b)=>a.at-b.at);
  }
  // Weak strikes farther up the road set the scale. They are thin, short and
  // mostly indigo, with no white stroke of their own.
  function horizon(id,from,to,pace,skip=[1,0]) {
    const list=[];
    for(let i=0,at=from;at<to;at+=pace+floor(6*rnd(i,1,53)),i++){
      if(at>=skip[0] && at<skip[1])continue;
      const r=k=>rnd(i+(id==='thunder'?0:200),k,54),depth=r(1),y=154+42*depth,lean=.42+.16*r(2);
      const x=max(296,min(578,along(arts[id].study.x,at)+(r(3)-.46)*232));
      list.push({at,w:5+11*r(4)**2*(.5+.5*depth),burn:20+floor(16*r(5)),seed:i*43+7001,sky:true,dim:.3+.34*depth,
        tone:r(6)<.6?1:0,from:[x-lean*(y-62),62],to:[x,y]});
    }
    return list.sort((a,b)=>a.to[1]-b.to[1]);
  }
  // Contrasting discharges lean the other way, or leap from a fist to the road.
  function scatter(id,from,to,pace,skip=[1,0]) {
    const {x:path,z:lift}=arts[id].study,list=[];
    for(let i=0,at=from;at<to;at+=pace+round(9*rnd(i,1,61)),i++){
      if(at>=skip[0] && at<skip[1])continue;
      const r=k=>rnd(i+(id==='thunder'?0:300),k,62),hx=along(path,at),up=232-along(lift,at)-26;
      const side=i%2?1:-1,x=max(298,min(574,hx+side*(26+78*r(1)))),lean=-(.34+.72*r(2));
      let y=200+76*r(3);
      if(y>234 && abs(x-lean*(y-up)-hx)<30)y=464-y;
      list.push({at,to:[x,y],from:[x-lean*(y-62),62],hand:i%3===0?(side>0?1:0):undefined,
        w:2.4+2.6*r(4),life:18+floor(9*r(5)),seed:i*29+5,front:y>236});
    }
    return list;
  }
  // Where a joint of his was on a given tick, in the street's own space.
  function trail(id,at,[x,y],street) {
    if(street){
      const root=street.root(at);
      return [root.x+x,root.y-root.z+y];
    }
    const {x:path,z}=arts[id].study;
    return [along(path,at)+x,232-max(0,along(z,at))+y];
  }
  function fork(c,e,t,id,street) {
    const a=t-e.at;
    if(a<0 || a>=e.life)return;
    // One that leaves a fist keeps the point in the air where it left it.
    const root=e.hand===undefined?e.from:trail(id,e.at,rigAt(id,e.at,street).fists[e.hand],street);
    const {seed}=e,path=jag(root,e.to,seed,e.w*1.1+2.4,9),n=path.length;
    arc(c,path,e.w,seed,a,e.life);
    for(let j=0;j<3;j++){
      const p=path[1+floor((n-2)*rnd(seed,j,71))],dx=(rnd(seed,j,72)-.5)*46,dy=10+20*rnd(seed,j,73);
      arc(c,jag(p,[p[0]+dx,p[1]+dy],seed+j,3,6),e.w*.62,seed+j*11,a-1-j,round(e.life*(.5+.14*j)));
    }
    bloom(c,e.to,e.w*1.6,a,.8,.5);
  }
  const queue={
    thunder:{beams:aim('thunder',[...opening,
      ...volleyHits.slice(1).flatMap((hit,i)=>{
        // Everything has let go before the fists rise for the finale.
        const rows=volleys[i%4].map(([lead,where,y,w,burn])=>[hit+lead,where,y,w,min(burn,414-hit-lead)]).filter(row=>row[4]>14);
        return [...rows,[hit,'mark',231,17+i*.6,(volleyHits[i+2]||404)-hit+6]];
      }),
      ...giants,...finale]),veins:horizon('thunder',108,462,9,[384,438]),forks:scatter('thunder',112,470,17,[398,440])},
    // Four stray leaps lean against the march. Nothing hangs in the distance.
    thunderfall:{beams:advance(march),veins:[],forks:[[25,311,254,3],[33,424,196,3.6],[39,512,258,4.2],[46,560,190,3.4]].map(([at,x,y,w],i)=>
      ({at,to:[x,y],from:[x+(.4+.2*i)*(y-62),62],w,life:18+i*2,seed:i*31+811,front:y>236}))}
  };
  // The authored road is a ground plane. Turn forward travel and transverse
  // spacing in that plane, then project height independently. Each old root
  // reads its own collision correction, even after the actor hits another wall.
  function streetFrame(p,state){
    const q=state.sequence,{id,dx,dy,originX,originY,corrections=[]}=q;
    const study=arts[id].study,start=study.x[0][1],side=dx<0?-1:1;
    const ground=(x,y,at)=>{
      const d=x-start,r=(y-232)*side,shift=corrections.findLast(step=>step.at<=at);
      return [originX+dx*d-dy*r+(shift?.x??0),originY+dy*d+dx*r+(shift?.y??0)];
    };
    // A released cast's snapshot stays where control came back. Its later ticks
    // are read from the authored road like any past one.
    const root=at=>{
      if(at===q.t && !q.detached)return p;
      const [x,y]=ground(along(study.x,at),232,at);
      return projected({x,y,z:max(0,along(study.z,at))});
    };
    function projected(body){
      const room=max(1,body.y-47),limit=room*.68,span=room-limit;
      return body.z<=limit?body:{...body,z:limit+span*(1-exp((limit-body.z)/span))};
    }
    const targets=(q.confirmedTargets??(q.targetId?[q.targetId]:[]))
      .map(key=>state.targets.find(actor=>actor.id===key && !actor.tags?.['tag:invulnerable']))
      .filter(Boolean).map(projected);
    const impact=q.impactAt??study.contact;
    const ceiling=min(0,originY-232+min(0,dy*(study.x.at(-1)[1]-start)));
    // Pending in the trial only. A strike that lands past the edge of the road
    // comes down at that edge, as the K3 bolt already stops there.
    const box=q.trial && state.map?.bounds,inset=4;
    const open=([x,y])=>!box || x>=box.x && x<=box.x+box.w && y>=box.y && y<=box.y+box.h;
    const kerb=([x,y])=>box?[max(box.x+inset,min(box.x+box.w-inset,x)),max(box.y+inset,min(box.y+box.h-inset,y))]:[x,y];
    // Also pending. The first victim keeps every main strike, and the leader
    // seeks him while he hangs in the current. Where nobody is confirmed yet,
    // no leader guesses an address. That channel opens on its own tick.
    const order=q.confirmedTargets??[];
    function channel(b,primary=false){
      const at=id==='thunderfall'?11:b.at,aimed=primary && (id==='thunderfall'||b.mark);
      const struck=aimed?(q.strikes??[]).filter(h=>h.at===b.at):[];
      if(q.trial)struck.sort((m,n)=>order.indexOf(m.targetId)-order.indexOf(n.targetId));
      const hit=struck[0]??(aimed && impact===b.at && q.impactX!=null?{x:q.impactX,y:q.impactY}:null);
      const early=q.trial && aimed && !hit && q.t<b.at,prey=early && id==='thunder' && targets[0];
      const to=hit?[hit.x,hit.y]:prey?[prey.x,prey.y]:kerb(ground(...b.to,at));
      // Roof and ground are never rotated together. A southbound channel
      // falls into the screen along its own axis and still reaches the road.
      const top=min(62+ceiling,to[1]-96),lean=(b.to[0]-b.from[0])/(b.to[1]-b.from[1]);
      const from=[to[0]-lean*(to[1]-top)*dx,top];
      const [x,y]=ground(along(study.x,b.at),232,b.at);
      return {...b,to,from,cloud:top+26,blind:early && !prey,front:to[1]>p.y+4,away:atan2((to[1]-y)/.42,to[0]-x)};
    }
    const map=(rows,primary)=>rows.map(b=>channel(b,primary));
    const field=queue[id];
    return {q,dx,dy,side,ground,open,root,targets,impact,ceiling,field:field && {
      beams:map(field.beams,true),veins:map(field.veins),forks:map(field.forks)
    }};
  }

  // What ties the strikes together is one torn current on the asphalt. It is
  // white and heavy just behind its head, then pinches off and cools in place.
  function conductor(c,t,street) {
    for(const [i,y,w,life,late] of [[0,234,6.4,26,0],[1,243,2.8,18,2.5]]){
      const path=jag([300+i*9,y],[690,y-5],i*41+17,i?5:6.4,10);
      const road=street?path.map(pt=>street.ground(...pt,11)):path;
      blade(c,road,(v,j)=>{
        const q=(t-late-passing(path[j][0]))/life,heavy=(j+floor(j*.36)+i)%2;
        if(q<0 || q>=1 || street && !street.open(road[j]))return 0;
        return w*.5*((heavy?.8+.62*rnd(i,j,151):.2+.24*rnd(i,j,151))*(.55+.9*exp(-q*9)+.3*(1-q))-1.15*q*q);
      },i+21,1,1-smooth((t-56)/26));
    }
    // Side leaks leave it at uneven places and always lean down the road.
    for(const [x,way,l,w] of [[330,1,32,2.6],[362,-1,38,4],[412,1,46,3.4],[452,1,54,4.6],[492,-1,50,3.8],[552,1,52,4.2]]){
      const a=t-round(passing(x))-1,dir=way*(.5+.5*rnd(x,1,87));
      if(!street){crawler(c,x,234,dir,l,x,a,w);continue;}
      const leak=street.ground(x,234,11);
      if(street.open(leak))crawler(c,...leak,atan2(street.dy,street.dx)+street.side*dir,l,x,a,w);
    }
  }

  // Ground arcs run away from him, so the reach is felt from where the current
  // goes. Each burns its own crooked line into the road and cools there.
  function crawler(c,x,y,dir,len,seed,a,w) {
    const dy=sin(dir)*len*.42,path=jag([x,y],[x+cos(dir)*len,y+dy],seed,5,7),last=path.length-1;
    path.forEach((p,i)=>{p[1]=mix(y+dy*i/last,p[1],.55);});
    arc(c,path,w,seed,a,20+floor(9*rnd(seed,0,86)));
  }
  function runoff(c,b,t,path) {
    const a=t-b.at;
    if(a<0 || a>62)return;
    // Away from where he was when it struck, so an arc never swings after him.
    const away=b.away??atan2((b.to[1]-232)/.42,b.to[0]-along(path,b.at));
    for(let i=0;i<3;i++){
      const r=k=>rnd(b.seed,i,k),born=1+i*(6+floor(7*r(83)));
      crawler(c,...footing(b),away+(r(81)-.5)*2.6,34+50*r(82),b.seed+i,a-born,(i?1.8:2.8)+b.w*.06);
    }
  }
  // Leftover charge hops back to the previous strike in a short vault.
  function hops(c,beams,t) {
    for(let i=1;i<beams.length;i++){
      const b=beams[i],a=t-b.at-3;
      if(a<0 || a>=22)continue;
      const f=footing(b),g=footing(beams[i-1]),span=hypot(g[0]-f[0],g[1]-f[1]);
      if(span<24 || span>150)continue;
      const path=jag(f,g,b.seed,4,8),h=8+span*.13;
      path.forEach((p,j)=>{const u=j/(path.length-1);p[1]-=4*h*u*(1-u);});
      arc(c,path,3.6,b.seed,a,22);
    }
  }
  function scorch(c,b,t) {
    const a=t-b.at;
    if(a<0 || a>=104)return;
    const [x,y]=footing(b),fade=1-smooth((a-48)/56),{seed}=b,w=min(23,b.w),base=c.globalAlpha;
    c.save();c.globalCompositeOperation='source-over';
    c.globalAlpha=base*.6*fade;c.fillStyle='#0a0416';c.beginPath();
    for(let i=0;i<12;i++){const s=i*PI/6,d=.7+.5*rnd(seed,i,91);c[i?'lineTo':'moveTo'](x+w*.55*d*cos(s),y+w*.3*d*sin(s));}
    c.closePath();c.fill();c.restore();
    for(let i=0;i<4;i++){
      // The longest split carries on along the strike and into the road.
      const dir=i?i*1.6+rnd(seed,i,92)*1.2:.22,l=w*(i?.7+.9*rnd(seed,i,93):2.5);
      const path=jag([x,y],[x+cos(dir)*l,y+sin(dir)*l*.42],seed+i,2.6,6),wide=(i?1.7:3)*(a<14?1.2:1);
      blade(c,path,(v,j)=>v<1?wide*.5*(1.2-v)*(.35+.9*rnd(seed+i,j,94)):0,seed+i,fade*(.9-.5*smooth((a-10)/40)),1-smooth((a-6)/26));
    }
  }
  function spray(c,b,t) {
    // A few long molten arcs, each thrown wide. Never a cloud of grains.
    const n=min(5,1+round(b.w*.12));
    for(let i=0;i<n;i++){
      const r=k=>rnd(b.seed,i,k),start=b.at+(i<n*.6?0:round(b.burn*.5*i/n)),a=t-start,life=12+10*r(101);
      if(a<0 || a>=life)continue;
      const f=footing(b),vx=(r(102)*2-.72)*4,vy=(r(103)-.5)*1.1,vz=1.9+3*r(104);
      const at=q=>{q=max(0,q);return [f[0]+vx*q*(1-.02*q),f[1]+vy*q-max(0,vz*q-.16*q*q)];};
      blade(c,[at(a-5),at(a-3),at(a-1.4),at(a+.2)],v=>v<1?.3+1.7*v:.7,b.seed+i,1-(a/life)**2,1-(a/life)*.8);
    }
  }

  // The street answers each channel. A pool of light opens around its foot and
  // drains in place long after the stroke has thinned.
  function roadlight(c,beams,t) {
    for(const b of beams){
      const k=lamp(b,t);
      if(k<=.02)continue;
      const [x,y]=footing(b),r=40+b.w*1.7;
      glow(c,x,y,r,.46*k,.4);glow(c,x+r*.2,y+4,r*1.6,.18*k,.2);
    }
  }
  // Both figures block that light. Their shadows swing away from every foot.
  const stand=[[[0,0],[0,-10]],[[-6,-16],[6,-16]],[[-7,-22],[7,-22]],[[0,-32],[0,-38]]];
  function umbra(c,beams,t,p,rig,mark,street,own) {
    const base=c.globalAlpha,figures=(street?street.targets:[mark]).map(d=>[d,stand,1]);
    if(own)figures.unshift([p,[...rig.segs,[rig.head,rig.chest]],own]);
    c.save();c.globalCompositeOperation='source-over';c.strokeStyle='#05010f';c.lineCap='round';
    for(const b of beams){
      const k=lamp(b,t)*min(1,.25+b.w/34);
      if(k<.06)continue;
      const [lx,ly]=footing(b);
      for(const [{x,y,z},body,part] of figures){
        const dx=x-lx,dy=(y+1-ly)/.42,d=hypot(dx,dy),near=k/(1+(d/80)**2);
        if(d<16 || near<.07)continue;
        const slant=.32+.34*unit(d/90),at=([bx,by])=>[x+bx*.8+dx/d*(z-by)*slant,y+2+dy/d*.42*(z-by)*slant];
        for(const [w,alpha] of [[10,.26],[6,.42]]){
          c.globalAlpha=base*part*alpha*unit(1.5*near**1.7);c.lineWidth=w;c.beginPath();
          for(const [m,n] of body){c.moveTo(...at(m));c.lineTo(...at(n));}
          c.stroke();
        }
      }
    }
    c.restore();
  }

  // Read a pose's joints from the performer itself, in body space. A pose is a
  // closed function of its cast and tick, so each reading can be kept.
  const suit={ink:'#0d1b26',near:'#8ba7ae',far:'#617887'},rigs=new Map();
  // One bounded cache for street headings. A released cast and the next one may
  // face different ways in the same frame. The performer's light/dark sleeves
  // swap on a reversal, but the throwing arm stays right.
  const directedRigs=new Map();
  function rigAt(id,t,street) {
    const name=id+':'+t+(street?':'+street.dx+':'+street.dy:'');
    const cache=street?directedRigs:rigs;
    if(street && cache.size>1200)cache.clear();
    const transition=street?.q.bridge && street.q.t===t;
    if(!transition && cache.has(name))return cache.get(name);
    const rig={segs:[],near:{},far:{},pelvis:[0,-17],chest:[0,-27],head:[2,-40]},nop=()=>{};
    let pen=[0,0],tip=[0,-20],limb=null;
    const tape=new Proxy({lineWidth:0,strokeStyle:'',
      moveTo(x,y){pen=[x,y];},lineTo(x,y){tip=[x,y];},
      stroke(){
        const w=tape.lineWidth,is=n=>abs(w-n)<.04;
        if(tape.strokeStyle===suit.ink && w>6.9){
          rig.segs.push([pen,tip]);
          limb=is(8.1)?['hip','knee']:is(7.4)?['shoulder','elbow']:is(7.1)?['knee','foot']:is(7)?['elbow','fist']:null;
          if(is(13.5)){rig.pelvis=pen;rig.chest=tip;}
        }else if(limb){
          const side=rig[tape.strokeStyle===suit.near?'near':'far'];
          side[limb[0]]=pen;side[limb[1]]=tip;limb=null;
        }
      },
      ellipse(x,y,w){if(w===7.2)rig.head=[x,y];}
    },{get:(o,k)=>k in o?o[k]:nop});
    A.performance.draw(tape,{x:0,y:0,z:0},transition?street.q:street?{id,t,dx:street.dx,dy:street.dy}:{id,t});
    if(street?.dx<0)[rig.near,rig.far]=[rig.far,rig.near];
    for(const side of [rig.near,rig.far])for(const part of ['hip','knee','foot','shoulder','elbow','fist'])side[part]??=rig.chest;
    rig.fists=[rig.near.fist,rig.far.fist];
    if(!transition)cache.set(name,rig);
    return rig;
  }

  // He is relit in place. The performer repaints itself through this pen, which
  // turns the tones toward the light, drops the far side into violet shade and
  // opens a rim on whichever edge a channel can see.
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),css=v=>`rgb(${v.map(round).join()})`;
  const toward=(v,h,u)=>{const w=rgb(h);return v.map((n,i)=>mix(n,w[i],unit(u)));};
  const pale=['#eaf2ea','#a6bdc0','#fff8de'],muted=[suit.near,suit.far];
  function relight(c,p,s,rig,light,own) {
    const [left,right,back,top,low,dim]=['left','right','back','top','low','dim'].map(k=>light[k]*own);
    const sum=left+right,L=unit(1.35*left),R=unit(1.35*right),B=unit(back),total=unit(sum+B+.7*low+dim);
    // Two lights never average out to grey. The stronger side takes the form.
    const key=unit(2.1*abs(right-left)/(sum+.3))*unit(1.5*sum);
    if(total<.04)return;
    const lx=max(-1,min(1,3.2*(right-left)/(sum+.25))),ly=max(-1,min(1,1.2*low-top)),shade=unit(.22*total+.62*key+.2*B+.4*dim),base=c.globalAlpha;
    const edge=(x,y)=>unit((x>0?R*x:-L*x)*1.15+B*.42+max(0,-y)*top*.3+max(0,y)*low*.9);
    const line=(a,b,w,color,k=1)=>{c.globalAlpha=base*k;c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();};
    const disc=(x,y,w,h,color,k=1)=>{c.globalAlpha=base*k;c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill();};
    const tone=color=>color===suit.ink?css(toward(rgb(color),'#12063f',total)):
      muted.includes(color)?css(toward(rgb(color),'#2a1870',.82*shade)):
      pale.includes(color)?css(toward(toward(rgb(color),'#fdf6ff',.8*key),'#5f50ae',.16*B*(1-key)+.66*dim*(1-.35*key))):color;
    const rim=k=>k>.55?'#f4e4ff':'#a873ff';
    let a=[0,0],b=[0,0],oval=[0,0,0,0];
    const pen={lineWidth:1,strokeStyle:'',fillStyle:''},hand={
      beginPath(){},moveTo(x,y){a=[x,y];},lineTo(x,y){b=[x,y];},ellipse(x,y,w,h){oval=[x,y,w,h];},
      stroke(){
        const w=pen.lineWidth,color=pen.strokeStyle;
        if(pale.includes(color)){
          const ox=key*(.6+lx*w*.3),oy=key*(.9+ly*w*.24);
          line([a[0]+ox,a[1]+oy],[b[0]+ox,b[1]+oy],w*(1-.16*key),tone(color));return;
        }
        line(a,b,w,tone(color));
        if(color!==suit.ink || w<=6.9)return;
        const dx=b[0]-a[0],dy=b[1]-a[1],n=hypot(dx,dy)||1,o=w/2-.7;
        for(const side of [-1,1]){
          const x=-dy/n*side,y=dx/n*side,k=edge(x,y);
          if(k>.06)line([a[0]+x*o,a[1]+y*o],[b[0]+x*o,b[1]+y*o],1.5,rim(k),.92*k);
        }
      },
      fill(){
        const [x,y,w,h]=oval,color=pen.fillStyle,big=pale.includes(color) && w>5;
        if(!big){
          disc(x,y,w,h,tone(color));
          if(color===suit.ink && w===7.2)for(const side of [-1,1]){
            const k=edge(side,-.3),turn=side>0?0:PI;
            if(k<=.06)continue;
            c.globalAlpha=base*.95*k;c.lineWidth=1.5;c.strokeStyle=rim(k);c.beginPath();
            c.ellipse(x,y,w-.7,h-.7,0,turn-1.15,turn+1.15);c.stroke();
          }
          return;
        }
        // Helmet and chest carry a true terminator. His own head shades the
        // shoulder that the light cannot reach.
        disc(x+key*(.8+lx),y+key*ly*.7,w*(1-.05*key),h,tone(color));
        if(key<.05)return;
        c.save();c.beginPath();c.ellipse(x,y,w+.5,h+.4,0,0,2*PI);c.clip();
        disc(x-lx*w*1.2,y+1.2-ly,w*1.04,h*1.14,'#2c1a76',.88*key);
        if(w>6)disc(rig.head[0]-lx*8,rig.head[1]+9,5.6,5,'#2c1a76',.6*key);
        c.restore();
      }
    };
    c.save();c.globalCompositeOperation='source-over';
    A.performance.draw(new Proxy(c,{
      get:(o,k)=>k in hand?hand[k]:k in pen?pen[k]:typeof o[k]==='function'?o[k].bind(o):o[k],
      set:(o,k,v)=>{if(k in pen)pen[k]=v;else o[k]=v;return true;}
    }),p,s);
    c.restore();
  }
  // What the standing channels do to a body at his height. One beside him keys
  // that side. One straight behind turns him into a rimmed silhouette.
  function daylight(beams,t,p) {
    const light={left:0,right:0,back:0,top:0,low:0,dim:0};
    for(const b of beams){
      const k=lamp(b,t)*min(1,.3+b.w/36);
      if(k<.02)continue;
      const dx=crossing(b,p.y-p.z-25)-p.x,near=k/(1+(dx/44)**2),side=smooth((abs(dx)-b.w*.25-3)/17);
      if(!b.front)light.back+=near*(1-side);
      // A fresh stroke takes the key for a moment, then hands it to the next.
      light[dx<0?'left':'right']+=near*side*(.8+1.5*exp(-max(0,t-b.at)/11));light.top+=.45*near;
    }
    return light;
  }

  // The charge is a journey. It enters at the feet, climbs one leg, crosses the
  // core and arrives in the fists. Rows are [tick, route, width, side, life].
  // Letters are joints: foot knee hip v(pelvis) chest shoulder elbow p(fist),
  // capital on the far side. g is a point on the road, a one in the air.
  // Pulses come unevenly, one heavy discharge leading a few slight ones.
  const flight=[];
  for(let i=0,at=112;at<404;at+=[23,9,31,16,7,38,13,27][i%8],i++)
    flight.push([at,['sep','hk','SEP','cv','KF','es','kf','ch','EP'][i%9],[3.8,1.7,4.2,2.4,3,1.6,3.4,2.2,2.6][i%9],i%2?1:-1,24+(i*7)%11]);
  const charges={
    thunder:[
      [4,'gf',3.6,-1,24],[7,'GF',2.2,1,15],[12,'fkh',5.4,-1,28],[15,'gk',2.6,1,18],
      [24,'gh',4.6,-1,26],[27,'hc',5.6,-1,26],[30,'GK',2.8,1,20],
      [40,'gs',5.2,-1,28],[43,'hcse',6.2,-1,26],[45,'cS',2.4,1,16],[51,'sep',5.6,1,20],[53,'gK',3.4,1,20],[56,'cp',4.8,-1,18],
      [60,'kf',3.4,-1,22],[63,'HKF',4.6,1,24],[67,'ch',3,-1,20],[71,'kf',4.4,-1,24],[76,'pe',2.6,1,18],
      [81,'gf',3.6,-1,18],[82,'GF',2.4,1,16],[85,'fkhc',5,-1,22],[91,'cs',2.8,1,16],[94,'csep',5,1,22],[97,'cSEP',4.8,-1,22],
      ...flight,
      [412,'fkh',3.6,-1,24],[417,'KH',2,1,18],[420,'hcs',5,-1,24],[425,'cSE',4,1,20],[429,'sep',5.2,1,20],[433,'EP',5,-1,18],
      [441,'pe',4.4,1,26],[444,'PE',4,-1,26],[456,'ch',3.4,-1,24],[467,'hk',2.4,1,22],[481,'ep',2,-1,22],
      [499,'fg',4.2,-1,26],[501,'FG',3,1,24],[508,'kf',2.6,1,24],[521,'hk',1.8,-1,20],[533,'fg',1.7,-1,20]],
    thunderseed:[
      [4,'gf',3.6,-1,22],[12,'fkh',5.2,-1,26],[16,'GF',2.2,1,15],[23,'gh',4.4,-1,24],[26,'hc',5.4,-1,24],
      [35,'ap',3.2,1,18],[38,'hcs',4.8,-1,20],[41,'gs',5.4,-1,22],[45,'ap',4.4,-1,15],[47,'cS',2,1,13],[50,'csep',6.4,1,16],[52,'ap',5,1,11],
      [61,'pe',3.8,-1,22],[65,'sc',2,1,18],[72,'pes',4,1,22],[81,'hkf',3.2,-1,24],[88,'fg',2.8,-1,26],[97,'KF',1.7,1,20],[104,'FG',2,1,24]],
    thunderfall:[
      [1,'gf',3.6,-1,16],[4,'fkh',5.2,-1,17],[6,'gk',2.6,1,15],[8,'gs',5,-1,18],[12,'KH',2,1,13],
      [13,'hc',5,-1,9],[17,'sep',2.8,1,11],[18,'SEP',2.8,-1,11],[33,'se',2.6,1,20],
      [45,'fg',3.8,-1,24],[47,'FG',2.4,1,22],[56,'pe',3,-1,22],[69,'hk',1.9,1,22],[83,'kf',1.6,-1,20]]
  };
  const parts={f:'foot',k:'knee',h:'hip',s:'shoulder',e:'elbow',p:'fist'};
  const joint=(rig,ch)=>ch==='c'?rig.chest:ch==='v'?rig.pelvis:rig[ch<'a'?'far':'near'][parts[ch.toLowerCase()]];
  const limbs=/^(fk|kf|kh|hk|hc|ch|cs|sc|se|es|ep|pe|vc|cv)$/i;
  function route(id,[at,way,,side,life],t,street) {
    // It rides the moving limb at first. Then he leaves the rest behind.
    const now=min(t,at+round(life*.45)),rig=rigAt(id,now,street),{x,z}=arts[id].study;
    const root=street?.root(now),ox=root?.x??along(x,now),oy=root?root.y-root.z:232-max(0,along(z,now)),seed=at*29+way.length,r=k=>rnd(seed,k,191);
    if(street)side*=street.side;
    const spots=[...way].map((ch,i)=>{
      const free=/[ga]/i.test(ch),[qx,qy]=joint(rig,free?way[i?i-1:1]:ch);
      if(ch==='a'){const dir=PI+side*(.2+.7*r(1)),d=22+14*r(2);return [ox+qx+cos(dir)*d,oy+qy+sin(dir)*d];}
      return free?[ox+qx+side*(20+17*r(1)),(root?.y??232)+3+6*(r(2)-.4)]:[ox+qx,oy+qy];
    });
    const path=[spots[0]];
    for(let i=1;i<spots.length;i++){
      const a=spots[i-1],b=spots[i],dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy)||1;
      const leap=!limbs.test(way.slice(i-1,i+1)),n=max(2,round(len/(leap?6:4.8)));
      for(let j=1;j<=n;j++){
        const u=j<n?(j+.6*(rnd(seed+i,j,192)-.5))/n:1;
        const o=side*(leap?.18*len:2.8)*sin(PI*u)+(j<n?(leap?5:3.8)*(rnd(seed+i,j,193)-.5):0);
        path.push([a[0]+u*dx-o*dy/len,a[1]+u*dy+o*dx/len]);
      }
    }
    return path;
  }
  function sparks(c,id,t,front,street) {
    for(const e of charges[id]){
      const [at,,w,side,life]=e,a=t-at;
      if(a<0 || a>=life || (w>=3 || side>0)!==front)continue;
      const path=route(id,e,t,street);
      arc(c,path,w,at*13+7,a,life,1,front);
      if(w>=3.2){
        // Each heavy one sheds a single thorny limb into the air beside him.
        const n=1+floor((path.length-2)*(.35+.4*rnd(at,1,196))),q=path[n],r=k=>rnd(at,k,196),dir=(side<0?PI:0)-side*(.15+.8*r(2)),l=9+w*1.6*(.5+r(3));
        arc(c,jag(q,[q[0]+cos(dir)*l,q[1]-abs(sin(dir))*l],at+5,3.4,5),w*.62,at*7+3,a-1,round(life*.7),1,front);
      }
      bloom(c,path.at(-1),w,a-1);bloom(c,path[0],w*.55,a,.8);
    }
  }
  const gathering={thunder:[6,54],thunderseed:[6,50],thunderfall:[2,18]},oneHand=id=>id==='thunderseed';
  function heart(id,p,t,rig) {
    const q=3*ramp(t,...gathering[id]),i=min(2,floor(q)),{near,far}=rig;
    const stages=[between(near.foot,far.foot,.5),rig.pelvis,rig.chest,oneHand(id)?near.fist:[rig.chest[0],rig.chest[1]-3]];
    const [x,y]=between(stages[i],stages[i+1],q-i);
    return [p.x+x,p.y-p.z+y];
  }
  // A fist keeps a small steady flame. It breathes and never jitters.
  function ember(c,[x,y],level,t,j) {
    if(level<=.03)return;
    const k=level*(.92+.08*sin(t*.055+j*2));
    glow(c,x,y,5+4*level,.42*k);
    for(let i=0;i<3;i++){
      const dir=PI*(.72+.3*i)+.5*(drift(t/28+i*3,j+60)-.5),l=(4+6*rnd(j,i,195))*(.4+.6*level);
      const to=[x+l*cos(dir),y+l*sin(dir)],mid=between([x,y],to,.45);
      blade(c,[[x,y],[mid[0]-1.4*sin(dir),mid[1]+1.4*cos(dir)],to],v=>v<1?(v?1.15:.7)*(.5+.7*level):0,j*7+i,k,.9);
    }
  }
  function mantle(c,id,p,t,front,level,rig,hands,street,own) {
    const core=heart(id,p,t,rig),held=ramp(t,...gathering[id]);
    c.save();c.globalAlpha*=own;
    if(!front){glow(c,...core,20+12*level,.42*level);for(const h of hands)glow(c,...h,16,.4*level*held);}
    sparks(c,id,t,front,street);
    if(front){
      const k=level*smooth((held-.45)/.55);
      ember(c,hands[0],k,t,0);ember(c,hands[1],oneHand(id)?.3*k:k,t,1);
    }
    c.restore();
  }
  // His own charge lights him from the feet up, then from the loaded hand.
  function selflight(id,p,t,rig,level,light) {
    const [x,y]=heart(id,p,t,rig),dx=(x-p.x)/16;
    light.right+=.7*level*unit(dx);light.left+=.7*level*unit(-dx);
    light.low+=.75*level*unit((y-(p.y-p.z-24))/20);
    // The suit sinks into shade as he loads, so every discharge owns its light.
    light.dim+=level*ramp(t,gathering[id][0],gathering[id][0]+16)*(id==='thunder' && t>104?.35:1);
  }
  // Live current locks the dummy's joints and tethers its base to the road.
  // This is the one body in the frame that is allowed to shake.
  function shock(c,d,t,q) {
    if(q<=.05)return;
    const x=d.x,y=d.y-d.z-19,k=unit(.4+q);
    for(let i=0,n=2+round(2*unit(q));i<n;i++){
      const life=9+i*3,clock=t+i*5,turn=floor(clock/life),seed=turn*17+i*5,r=j=>rnd(seed,j,121);
      const a=2*PI*r(1),b=a+(1.1+1.3*r(2))*(i%2?1:-1);
      arc(c,jag([x+13*cos(a),y+19*sin(a)],[x+15*cos(b),y+20*sin(b)],seed,4,6),i?2.4:4.2,seed,clock%life,life,k,i%2===0);
    }
    if(d.z>5)for(const side of [-1,1]){
      const life=12+side,clock=t+side*4+8,seed=floor(clock/life)*3+side;
      arc(c,jag([x+7*side,d.y-d.z-2],[x+side*(9+17*rnd(seed,4,121)),d.y+6*(rnd(seed,5,121)-.4)],seed,4,6),2.8,seed,clock%life,life,k);
    }
  }
  // Rays leave an air gap around the body. They never bridge into a circle.
  function radiate(c,x,y,a,seed,reach) {
    if(a<0 || a>=17)return;
    for(let i=0;i<5;i++){
      const n=seed*13+i,dir=i*1.26+rnd(n,1,131)*1.1,l=reach*(.5+.65*rnd(n,2,131)),s=20+6*rnd(n,3,131);
      arc(c,jag([x+s*cos(dir),y+s*sin(dir)*.86],[x+(s+l)*cos(dir),y+(s+l)*sin(dir)*.86],n,5,8),i%2?2.2:3.8,n,a-i%3,14);
    }
  }

  // Shade eases in once and eases out once. It never answers a strike, so the
  // street does not strobe. Loose charge streams against the line of flight.
  function dusk(c,level) {
    if(level<=.01)return;
    c.save();c.globalCompositeOperation='source-over';
    const g=c.createLinearGradient(0,90,0,300);
    g.addColorStop(0,'#090220');g.addColorStop(1,'#0d0530b0');
    c.globalAlpha*=.68*level;c.fillStyle=g;c.fillRect(0,0,800,450);c.restore();
  }
  // One night over the street, however many casts are in it. A released thunder
  // cast still dims the road, so the next one adds only what is missing. Tails
  // cannot see each other, so its own share is whole again before release.
  function veil(state,level) {
    const {id,t,detached}=state.sequence;
    const loose=detached?[]:(state.tails??[]).filter(tail=>casts[tail.sequence.id]);
    if(!loose.length)return level;
    let open=1,peak=level;
    for(const {sequence:q} of loose){const k=casts[q.id].grade(q.t);open*=1-.68*k;peak=max(peak,k);}
    return mix(max(0,(1-(1-.68*peak)/open)/.68),level,smooth((t-casts[id].control+20)/20));
  }
  function sky(c,s,level,flying,street) {
    dusk(c,level);
    if(flying>.02)for(let i=0;i<7;i++){
      const v=5+5*rnd(i,3,141),x=600-(rnd(i,1,141)*380+s.worldTick*v)%380,y=116+150*rnd(i,2,141),l=24+v*4;
      const [u,v0]=street?street.ground(x,232,0):[x,232],h=v0+(y-232);
      fleck(c,[u,h],[u+l*(street?.dx??1),h+l*(street?.dy??0)-l*.05],i%3?violet:iris,1,flying*(.1+.16*rnd(i,4,141)));
    }
  }
  // The dash tears four conductors open along its own line. They stay where he
  // passed and cool from the tail. In flight three slow streamers follow him.
  function wake(c,p,s,rig,street) {
    const t=s.t,study=arts.thunder.study;
    if(t>=59 && t<122){
      const passed=x=>{let q=58;while(q<104 && along(study.x,q)<x)q++;return q;};
      for(const [i,y,w,life] of [[0,229,2.6,40],[1,220,5.4,34],[2,210,3.8,28],[3,201,2,22]]){
        const path=jag([318+i*6,y+2],[384-i*3,y-3],i*37+5,4.6,7);
        const traveled=street?along(study.x,t):p.x;
        const line=street?path.map(([x,h])=>{
          const at=passed(x),root=street.root(at),d=x-along(study.x,at);
          return [root.x+street.dx*d,root.y+street.dy*d+(h-232)];
        }):path;
        blade(c,line,(v,j)=>{
          const x=path[j][0],q=(t-passed(x))/life,heavy=(j+floor(j*.4)+i)%2;
          return x>traveled-5 || v>=1?0:w*.5*((heavy?.8+.6*rnd(i,j,151):.2+.25*rnd(i,j,151))*(1.2-.5*q)*min(1,.35+v*3)-q*q*1.3);
        },i+3,1,1-smooth((t-76)/26));
      }
      if(t<90)for(const [lag,alpha] of [[11,.1],[7,.17],[3,.26]]){
        const q=t-lag;
        if(q<58)continue;
        // A violet shape of where he was, one flat mass without a face.
        const [x,y]=trail(s.id,q,[0,0],street),old=rigAt(s.id,q,street);
        c.save();c.globalAlpha*=alpha*envelope(t,58,61,80,103);c.strokeStyle=violet;c.lineJoin='round';c.lineWidth=7;c.beginPath();
        for(const [a,b] of [...old.segs,[old.head,old.chest]]){c.moveTo(x+a[0],y+a[1]);c.lineTo(x+b[0],y+b[1]);}
        c.stroke();c.restore();
      }
    }
    const fly=envelope(t,96,116,448,476);
    if(fly>.02)for(const [ch,l,w,lag] of [['f',46,4.2,0],['p',40,3.2,31],['h',30,2.4,67]]){
      const [x,y]=joint(rig,ch),path=Array.from({length:9},(_,i)=>
        [p.x+x-3*(street?.dx??1)-l*i/8*(street?.dx??1),p.y-p.z+y-(3+l*i/8)*(street?.dy??0)+i*.8+i*1.5*(drift(i*1.2-t*.07+lag,lag+3)-.5)]);
      blade(c,path,(v,i)=>v<1?w*.5*(1-v)**.6*(.2+1.15*smooth((drift(i*.9-t*.1+lag,lag+9)-.34)/.3)):0,lag+1,.85*fly,.8);
    }
  }

  // Street props are painted after the back pass. The review has two fixed
  // silhouettes. On the street, clip to actual background props and leave
  // room for anybody crossing them, including unconfirmed bystanders.
  function overProps(c,paintBack,state) {
    c.save();c.beginPath();
    if(state.sequence.live===true){
      // Keep the depth of the cast, but mask the bodies in this frame.
      const someBody=state.someBody??(test=>[state.player,...state.targets].some(p=>test(p.x,p.y-p.z)));
      for(const {x,y,w,h,kind} of state.map?.props??[]){
        if(y+h>=state.player.y || someBody((px,py)=>px>x-30 && px<x+w+30 &&
            py>=y-18 && py-55<=y+h))continue;
        const rise=kind==='crate'?17:kind==='barrier'?12:0;
        c.rect(x,y-rise,w,h+rise);
        if(kind==='post')c.rect(x+w/2-5,y-16,10,16);
      }
    }else{c.rect(278,128,80,31);c.rect(554,60,38,84);}
    c.clip();paintBack();c.restore();
  }
  // Keep a margin of night around the figure. Even a strike straight behind
  // him opens around his outline before it can touch the pale suit.
  function carve(c,p,rig,level) {
    if(level<=.02)return;
    const x=p.x,y=p.y-p.z,base=c.globalAlpha;
    c.save();c.globalCompositeOperation='source-over';c.lineJoin='round';
    for(const [w,color,k] of [[23,'#5a1ff0',.3],[19,'#3d10c4',.5],[15,'#1a0660',.72],[12,'#0a0322',.7]]){
      c.globalAlpha=base*k*level;c.strokeStyle=color;c.lineWidth=w;c.beginPath();
      for(const [a,b] of rig.segs){c.moveTo(x+a[0],y+a[1]);c.lineTo(x+b[0],y+b[1]);}
      const h=rig.head;c.moveTo(x+h[0],y+h[1]-3);c.lineTo(x+h[0]+.1,y+h[1]+4);c.stroke();
    }
    c.restore();
  }
  function storm(c,p,state,front,on,rig,hands,street,own) {
    const s=state.sequence,{id,t}=s,cast=casts[id],{beams,veins,forks}=street?.field??queue[id];
    const targets=street?street.targets:[state.targets[0]];
    const main=id==='thunder',level=cast.crawl(t),[dawn,launch]=main?[90,86]:[5,11];
    const flying=envelope(t,dawn,dawn+14,cast.stop-8,cast.stop+14);
    const shade=veil(state,cast.grade(t)),far=()=>{
      for(const b of veins)column(c,b,t);
      for(const b of beams)if(!b.front && b.w>30)column(c,b,t);
      for(const b of beams)if(!b.front && b.w<=30)column(c,b,t);
    };
    if(!front){
      if(on('sky') && cast.grade(t)>.01)sky(c,s,shade,flying,street);
      if(on('crater')){
        // The far burns of K4 outlast their cast. On the street they cool out
        // before it is retired, so none of them blinks off the road.
        const base=c.globalAlpha,cool=street && !main?1-smooth((t-arts[id].study.end+24)/24):1;
        for(const b of beams){c.globalAlpha=base*cool;scorch(c,b,t);c.globalAlpha=base;if(!b.front)spray(c,b,t);}
      }
      if(on(main?'pool':'lance')){
        if(main && own)glow(c,p.x+4*(street?.dx??1),p.y+2+4*(street?.dy??0),46,.13*flying*own,.36);
        roadlight(c,beams,t);umbra(c,beams,t,p,rig,targets[0],street,own);
        if(main)hops(c,beams,t);
      }
      if(on('runoff')){
        if(main)for(const b of beams)runoff(c,b,t,arts[id].study.x);else conductor(c,t,street);
        // The kick itself breaks across the road where he left it.
        const mark0=along(arts[id].study.x,launch),takeoff=street?street.ground(mark0,233,launch):[mark0,233];
        for(let i=0,n=main?5:3;i<n;i++)crawler(c,...takeoff,i*1.26+.3,36+34*rnd(i,1,161),i+900,t-launch-i%3,i%2?2:3.6);
      }
      if(on('shuttle') && main && own)wake(c,p,s,rig,street);
      if(on('lance'))far();
      if(on('branch')){
        for(const e of forks)if(!e.front)fork(c,e,t,id,street);
        if(main)cast.hits.forEach(([at,k],i)=>{if(k>.6)radiate(c,...trail(id,at,[2,-25],street),t-at,i,at===440?86:46);});
        // Both arms throw the power out along their own line on one tick. Nothing
        // leaves the head or the feet, so the light keeps the shape of the arms.
        else if(own)for(const [j,dx,dy] of [[0,-36,13],[1,38,9]]){
          const q=trail(id,19,rigAt(id,19,street).fists[j],street);
          arc(c,jag(q,[q[0]+dx*(street?.dx??1),q[1]+dy+dx*(street?.dy??0)],j+57,5,6),4.4,j+57,t-18,15);bloom(c,q,2.6,t-18,.8);
        }
      }
      if(on('lance') && own){
        // Only a channel that really passes behind him opens this margin.
        let behind=0;
        for(const b of beams)if(!b.front && t>b.at-(b.blind?0:2)){
          const x=crossing(b,p.y-p.z-25);
          behind=max(behind,envelope(t-b.at,-2,2,b.burn,b.burn+linger(b)*.7)*unit(1.5-(abs(x-p.x)-b.w*.5)/26));
        }
        carve(c,p,rig,flying*behind*own);
      }
    }else{
      overProps(c,()=>{
        if(on('sky'))dusk(c,shade);
        if(on('lance')){far();for(const b of beams)glow(c,crossing(b,142),142,42+b.w,.34*lamp(b,t));}
      },state);
      if(own){
        const light=daylight(on('lance')?beams:[],t,p);
        if(on('mantle'))selflight(id,p,t,rig,level,light);
        relight(c,p,s,rig,light,own);
      }
      if(on('branch'))for(const mark of targets){
        const at=street && !main?(s.strikes?.find(h=>h.targetId===mark.id)?.at??street.impact):s.contact;
        shock(c,mark,t,charge(cast,t-at+s.contact));
      }
      if(on('lance'))for(const b of beams)if(b.front)column(c,b,t);
      if(on('crater'))for(const b of beams)if(b.front)spray(c,b,t);
      if(on('branch'))for(const e of forks)if(e.front)fork(c,e,t,id,street);
      if(on('sky') && flying>.01){
        // Low cloud swallows the upper ends, well above his raised fists.
        c.save();c.globalCompositeOperation='source-over';c.globalAlpha*=flying;
        const top=street?.ceiling??0,g=c.createLinearGradient(0,92+top,0,127+top);
        g.addColorStop(0,'#070118f2');g.addColorStop(.4,'#070118a0');g.addColorStop(1,'#07011800');
        c.fillStyle=g;c.fillRect(0,0,800,max(0,127+top));c.restore();
      }
    }
    if(on('mantle') && own)mantle(c,id,p,t,front,level,rig,hands,street,own);
  }

  // The K3 cast uses the same rushing channel, turned level and let go once.
  const lances=[{at:59,w:17,burn:19,seed:7},{at:70,w:12,burn:9,seed:23}];
  function seed(c,p,state,front,on,rig,hands,street,own) {
    const s=state.sequence,{id,t}=s,cast=casts[id],level=cast.crawl(t);
    const targets=street?street.targets:[state.targets[0]],hitTime=street?t-street.impact+59:t;
    // Both discharges share the point in the air where his fist let go. The hand
    // may recoil and the body may leave, and the shot stays on its line.
    const letGo=min(t,59),hand=street?trail(id,letGo,rigAt(id,letGo,street).fists[0],street):hands[0];
    const from=street?[hand[0]+3*s.dx,hand[1]+3*s.dy]:[hand[0]+3,hand[1]];
    // Each flash opens where the bolt met its victim, the second a short ride
    // later. Only the arcs that hold the body follow it.
    const met=mark=>s.strikes?.find(h=>h.targetId===mark.id)??(s.impactX!=null?{x:s.impactX,y:s.impactY}:mark);
    const flash=(mark,at)=>{
      if(!street)return [mark.x,mark.y-mark.z-20];
      const hit=met(mark),{x,z}=ride(cast,at),d=x-458;
      return [hit.x+s.dx*d,hit.y+s.dy*d-z-20];
    };
    const end=street?(s.endX!=null?[s.endX,s.endY]:street.ground(632,232,56)):[632,232];
    const to=[end[0],end[1]-21],held=max(...lances.map(b=>lamp(b,t)));
    const reach=street?(to[0]-from[0])*s.dx+(to[1]-from[1])*s.dy:230;
    if(on('charge')){
      const shade=veil(state,cast.grade(t));
      if(front)overProps(c,()=>dusk(c,shade),state);else dusk(c,shade);
    }
    if(front && own){
      const light={left:0,right:0,back:0,top:0,low:0,dim:0};
      if(on('shuttle')){light[street?.dx<0?'left':'right']+=held;light.top+=.3*held;}
      if(on('charge'))selflight(id,p,t,rig,level,light);
      relight(c,p,s,rig,light,own);
    }
    if(on('charge') && own)mantle(c,id,p,t,front,level,rig,hands,street,own);
    if(!front){
      if(on('runoff') && t>=57){
        const pool=street?street.ground(470,235,56):[470,235];
        if(!street || (end[0]-pool[0])*s.dx+(end[1]-pool[1])*s.dy>=0)glow(c,...pool,104,.5*held,.26);
        for(let i=0;i<6;i++){
          const r=k=>rnd(i,k,172),x=404+i*30,y=235+6*(r(1)-.5),angle=(i%2?-1:1)*(.3+1.1*r(2));
          const pt=street?street.ground(x,y,56):[x,y];
          if(street && (end[0]-pt[0])*s.dx+(end[1]-pt[1])*s.dy<0)continue;
          crawler(c,...pt,street?atan2(s.dy,s.dx)+street.side*angle:angle,32+38*r(3),i+70,t-60-[0,3,5,11,16,24][i],i%3?2:3);
        }
        for(const mark of targets)for(let i=0;i<4;i++){
          const r=k=>rnd(i,k,173),a=hitTime-[62,67,74,84][i];
          arc(c,jag([mark.x+8*(r(1)-.5),mark.y-mark.z-3],[mark.x+44*(r(2)-.42),mark.y+4+8*(r(3)-.4)],i+31,4,6),i%2?2:3.4,i+31,a,18);
        }
      }
      if(on('shuttle') && reach>0){
        const stood=street?street.root(letGo):p;
        const foot=street?[stood.x+s.dx*min(56,reach),stood.y+s.dy*min(56,reach)-7]:[p.x+56,225];
        umbra(c,[{at:59,w:30,burn:20,seed:7,to:foot}],t,p,rig,targets[0],street,own);
        for(const b of lances)column(c,{...b,from,to},t);
      }
      if(on('burst'))for(const mark of targets){
        radiate(c,...flash(mark,59),hitTime-59,3,42);radiate(c,...flash(mark,70),hitTime-70,8,30);
      }
      return;
    }
    if(on('thread') && reach>0)for(const [born,u,l,rise,w,life] of
      [[59,.05,34,-9,3.6,22],[60,.3,52,11,5,26],[62,.55,40,-13,3,22],[65,.16,46,10,2.4,22],[70,.42,58,-12,4.6,24],[73,.72,44,9,3.4,22]]){
      // Loose turns spring off the lance and come back to it farther down.
      const x=mix(from[0],to[0],u),tip=street?between(from,to,min(1,u+l/230)):[x+l,mix(from[1],to[1],u+l/230)];
      const path=jag([x,mix(from[1],to[1],u)],tip,born,4,7);
      path.forEach((q,i)=>{
        const offset=rise*sin(PI*(i/(path.length-1))**.8);
        if(street)q[0]-=s.dy*street.side*offset;
        q[1]+=street?abs(s.dx)*offset:offset;
      });
      arc(c,path,w,born,t-born,life);
    }
    if(on('shuttle') && reach>0 && t>=56 && t<=60)glow(c,mix(from[0],to[0],thrown(t-59)),mix(from[1],to[1],thrown(t-59)),13,.6);
    if(on('burst'))for(const mark of targets){
      shock(c,mark,t,charge(cast,hitTime));
      for(let i=0;i<8;i++){
        const r=k=>rnd(i,k,175),a=hitTime-59-(i%3?0:11),life=12+12*r(1),v=2.2+4*r(2),up=(r(3)-.4)*3.6;
        if(a<0 || a>=life)continue;
        const at=q=>{
          q=max(0,q);
          if(!street)return [466+v*q*(1-.016*q),212-up*q+.09*q*q];
          const d=8+v*q*(1-.016*q),hit=met(mark);
          return [hit.x+s.dx*d,hit.y+s.dy*d-20-up*q+.09*q*q];
        };
        blade(c,[at(a-4),at(a-2.4),at(a-1),at(a+.3)],n=>n<1?.3+1.8*n:.7,i+5,1-(a/life)**2,1-.8*a/life);
      }
    }
  }
  function paint(c,p,state,front,on) {
    const {id,t,detached}=state.sequence;
    if(!arts[id].layers.some(l=>on(l.id)))return;
    const street=state.sequence.live===true?streetFrame(p,state):null;
    // The light on his body belongs to the performance. On the street it drains
    // over his last committed ticks. A released cast has no body to paint, only
    // what it left in the world. Rehearsals and old recordings keep the whole cut.
    const own=detached?0:detached===false?1-smooth((t-casts[id].control+5)/6):1;
    const rig=own?rigAt(id,t,street):null,hands=rig?rig.fists.map(([x,y])=>[p.x+x,p.y-p.z+y]):[];
    c.save();
    c.lineCap='round';c.lineJoin='miter';c.miterLimit=3;c.globalCompositeOperation='lighter';
    (id==='thunderseed'?seed:storm)(c,p,state,front,on,rig,hands,street,own);
    c.restore();
  }
})();
