// E-07 K2 · BODY-001. Keep the moving white core of thunder.js / arc and
// the fixed ground of its runoff. Collapse the throw to one low wrist snap.
// An adjacent pair can be checked before a step away. A farther centre is
// deliberately open. A later footwork branch could plant the same fork at
// the takeoff point to cover a retreat, giving up the forward placement.
//
// Written references inspected. No imported assets or clip timings.
// https://eu.diablo3.blizzard.com/en-gb/class/wizard/active/shock-pulse
// Diablo III, Shock Pulse and Piercing Orb. Separate spread from penetration.
// Here both tines are fixed by facing and all their contacts share one blow.
// https://news.blizzard.com/en-us/article/23746639/diablo-iv-quarterly-updatedecember-2021
// Daniel Briggs, Combat Improvements. Time the footprint to the moving edge
// and start the victim flash on the body part struck, here at the ankles.
// https://sunandmoonstudios.co.uk/animating-electricity/
// Sun & Moon, Electric Strike and Pulsating Electricity. Break up along the
// same key shape, with the light skipping forward inside that silhouette.
// https://www.patreon.com/saint11/posts/electricity-7075305
// Pedro Medeiros, Electricity Tutorial. Each segment snaps on at full size.
// Keep a single local light envelope as the sharp angles lose definition.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,hypot,exp}=Math;
  const id='spark',element='E-07',tier=2,join=12,contact=18,last=23,release=last+1,end=54;
  const steps=[
    [0,16,0,8],[0,26,0,9],
    [1,30,-11,8],[2,40,-20,8],[3,50,-27,7],[4,62,-30,7],
    [2,32,10,8],[3,37,21,8],[4,47,28,7],[5,56,35,7]
  ];
  const zones=steps.map(([lag,along,side,reach])=>({shape:'disc',anchor:contact,along,side,reach,
    at:contact+lag,until:min(last,contact+lag+1),group:1}));
  const plan={id,element,tier,path:[id],delivery:'strike',aim:'manual',commit:join,
    contact:{strike:'bolt',at:contact,cover:'solid',zones},release,tail:end,stops:[],focusAfter:null};

  // At 120 Hz the final toe of the fork is live at 23. Leave the cast on
  // the next allowed sample. The low guard can yield while the tips cool.
  const title='掌底走电';
  const study={
    inputs:[[1,title,0]],join,contact,peak:last,hold:0,recoverAt:release,fade:32,end,
    strike:plan.contact.strike,tint:'#d6abff',response:{push:6,span:11,lift:0,hang:0},dust:[],
    x:[[0,425],[8,423.5],[12,424,.4],[16,428,1],[contact,429],[end,429]],
    z:[[0,0],[end,0]],
    beats:[[0,'沉肩'],[5,'后脚引电'],[10,'屈肘扣腕'],[join,'转胯压掌'],[contact,'掌下接地'],
      [19,'电光分岔'],[last,'两翼击出'],[release,'抽手'],[32,'断成游丝'],[44,'余光落地'],[end,'收势']]
  };

  A.arts.spark={
    id,title,element,tier,kind:'single',ready:1798404000008,source:'Arena/samples/spark.js',
    idea:'后脚蹬紧，一线紫电沿臂压进掌心。翻腕往下一按，电光在脚前分成两股，擦过近处几个人的脚踝，让他们齐齐一顿。',
    scale:'二阶 · 对准贴近的两人之间出手。近处打正面，远一点只扫两侧，中间留空。每人只挨一下，电光刚分开就能撤步。',
    poseNote:'后脚钉住，右腕回扣蓄电。左脚迈半步，右肩带掌切向地面，左臂反向拉开。电光扫到两侧，手已往回抽。',
    inputSources:[{key:1,single:id,tier,detail:'压掌放电，截住前方错身靠近的对手'}],
    plan,study,poses,draw,
    layers:[
      {id:'fork',name:'贴地双弧',at:last},{id:'wrist',name:'蹬脚引电',at:12},
      {id:'barb',name:'枝尖回挑',at:25},{id:'shock',name:'触身跳电',at:22},
      {id:'light',name:'掌光映地',at:20},{id:'cinders',name:'余电坠地',at:34}
    ]
  };

  function poses({ready,key}){
    // The right heel offsets the root through the lunge. Only the left foot
    // travels. Plant it before dropping the palm, then let the elbow rebound.
    return [
      ready(0),
      key(5,[.6,-1,14.7],[.21,.1,.57,.34,-1],[11,1,20],[-5,12,25],[5,-5,1],[-5,7,1]),
      key(9,[1,-2.5,12.8],[.35,.16,.89,.47,-2],[10,-8,24],[-5,13,19],[5,-4.5,1],[-5,8,2]),
      key(join,[1,-2,12.2],[.31,.19,.85,.13,-2],[10,-8,29],[-7,14,17],[5,-5,1],[-6,11,4]),
      key(15,[.6,1.5,11.6],[.54,.16,.02,-.32,-2],[9,13,18],[-12,4,21],[5,-7.8,1],[-6,11.2,1]),
      key(contact,[.3,3,9.4],[.8,.02,-.67,-.4,-3],[4,17,6.6],[-10,-4,25],[5,-10,1],[-6,9,1]),
      key(20,[0,3.2,8.9],[.84,-.04,-.78,-.45,-3],[5,19,5],[-11,-6,26],[5,-10,1],[-6,9,1]),
      key(release,[.2,1.6,10],[.59,.02,-.42,-.29,-2],[8,14,10],[-11,-3,23],[5,-10,1],[-6,9,1]),
      key(31,[.5,-1,13.2],[.25,.09,.22,.14,-1],[10,4,16],[-8,5,25],[5,-10,1],[-6,9,1]),
      key(40,[0,-.5,15.7],[.13,.02,.31,.24],[9,3,20],[-6,10,25],[5,-7,2],[-5,8,1]),
      ready(end)
    ];
  }

  const clamp=x=>max(0,min(1,x));
  function ramp(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const at=(p,x,y,w=1)=>({x:p.x+x,y:p.y+y,w});
  const mix=(p,q,t,w=1)=>at(p,(q.x-p.x)*t,(q.y-p.y)*t,w);
  const wick=(p,q,t,d,w)=>at(mix(p,q,t),-(q.y-p.y)*d,(q.x-p.x)*d,w);

  function glow(c,p,w,h,power){
    if(power<.01)return;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(power);
    c.translate(p.x,p.y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#ffe3ff');g.addColorStop(.19,'#bb67ffbc');
    g.addColorStop(.52,'#6834ef74');g.addColorStop(1,'#4522ef00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }

  // A broad purple shoulder, an off-centre ribbon of ionised air and the
  // white cut through it. The light moves inside a stationary jagged edge.
  function stroke(c,path,width,level,heat=1,head=-1){
    if(level<=.01 || path.length<2)return;
    const edge=path.map((p,i)=>{
      const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
      const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1;
      const u=i/(path.length-1),pulse=head<0?0:exp(-(((u-head)/.19)**2));
      const r=(p.w??1)*width*(.42+.23*pulse)/d;
      return {x:p.x,y:p.y,nx:-dy*r,ny:dx*r,bias:i%3===1?.21:-.08};
    });
    const base=c.globalAlpha;
    function band(color,k,scale,bias,mode='source-over'){
      if(k<.01)return;
      c.globalAlpha=base*clamp(k*level);
      c.globalCompositeOperation=mode;c.fillStyle=color;c.beginPath();
      for(let i=0;i<edge.length;i++){
        const {x,y,nx,ny,bias:b}=edge[i],n=scale+b*bias;
        if(!i)c.moveTo(x+nx*n,y+ny*n);else c.lineTo(x+nx*n,y+ny*n);
      }
      for(let i=edge.length-1;i>=0;i--){
        const {x,y,nx,ny,bias:b}=edge[i],n=-scale+b*bias;
        c.lineTo(x+nx*n,y+ny*n);
      }
      c.closePath();c.fill();
    }
    c.save();
    band('#311174',.74,1.4,1);
    band('#8830fa',.94,1,.9);
    band('#db9aff',.91,.65,.35);
    band('#fffaff',heat,.34,.62,'lighter');
    c.restore();
  }

  // Short side filaments are drawn point to point, using only the pose
  // at this sample. Two unequal elbows leave a narrow negative space.
  function flick(c,a,b,width,curve,k){
    stroke(c,[at(a,0,0,.58),wick(a,b,.29,curve,1.35),wick(a,b,.41,-curve*.29,.46),
      wick(a,b,.78,curve*.43,.82),at(b,0,0,0)],width,k,.84);
  }

  function feed(c,p,q,front,wrist,light){
    const {t,dx=1,dy=0}=q;
    if(t<=0 || t>=release || q.detached)return;
    const rig=A.performance.joints(p,q),grip=A.performance.grip(p,q);
    const {rh,rf,chest,pelvis,head}=rig,{elbow}=grip;
    const up=ramp(t,1,8)*(1-ramp(t,10,17));
    const power=ramp(t,4,13)*(1-ramp(t,18,release));
    const side=dx<0?-1:1;
    if(light){
      if(!front){
        glow(c,rf,19,6,.48*up);
        glow(c,at(rh,0,2),22,17,.73*power);
      }else{
        glow(c,rh,10,8,.64*power);
        const cheek=at(head,dx*4,5);
        stroke(c,[at(cheek,-side*5,1,0),at(cheek,0,0,1),at(cheek,side*1.8,-4,0)],2.5,.63*power);
        stroke(c,[at(chest,0,1,0),at(elbow,0,2,1),at(rh,0,1,.45)],2,.56*power,.54);
      }
    }
    if(!wrist)return;
    if(!front){
      const heel=at(rf,side*(-5-6*up),1);
      stroke(c,[at(heel,0,0,0),rf,wick(rf,pelvis,.54,-.52*side,1.06),
        at(pelvis,-side*3,1,.46),at(chest,-side*7,0,1.1),elbow,rh],3.9,up,.9,ramp(t,2,11));
      flick(c,elbow,at(elbow,-side*10,5-12*up),2.3,side*.31,up);
    }
    if(grip.front!==front)return;
    const outside=at(elbow,side*4-dy*3,2);
    const tip=at(rh,side*(5+3*power),t<15?-6:2);
    stroke(c,[at(outside,-side*6,4,0),outside,wick(outside,rh,.36,-.21*side,.41),
      wick(outside,rh,.46,.43*side,1.1),rh,at(tip,0,0,0)],4.2,power,1,ramp(t,7,17));
    flick(c,rh,at(rh,-side*2,-10),2.5,-side*.37,power);
  }

  // Each incoming edge has its own kink and height profile. The foot of
  // every edge is a real disc centre, including the last two points where
  // the fork is wide enough for a body to stand safely between its arms.
  // [parent, bend along the segment, sideways lean, rise, width]
  const ribs=[
    null,[0,.37,-.23,2.4,1.06],
    [1,.61,-.28,2.1,.88],[2,.27,.31,3.5,1.2],[3,.67,-.16,1.4,.69],[4,.52,.2,2.3,.93],
    [1,.28,-.24,3.4,1.1],[6,.73,.2,1.6,.84],[7,.48,-.31,2.7,1.21],[8,.32,.35,2.1,.8]
  ];
  function ground(p,s){
    const q=s.sequence,{dx=1,dy=0}=q,root=A.direction.space(p,q).root(contact);
    const clear=(a,b)=>!q.live || !s.map || !A.street.trace(s,a,b,plan.contact);
    const points=zones.map(z=>{
      if(q.t<z.at)return null;
      const point=at(root,dx*z.along-dy*z.side,dy*z.along+dx*z.side);
      if(!clear(root,point))return null;
      return {...point,age:q.t-z.at};
    });
    return {points,clear,dx,dy};
  }

  function channel(c,grid,i,front,main,light){
    const {points,clear}=grid,b=points[i];
    if(!b || b.age>=22)return;
    const [parent,u,d,h,w]=ribs[i],a=points[parent];
    const age=b.age,live=1-ramp(age,4,18),heat=1-ramp(age,2,10);
    const tip=i===5 || i===9;
    // Rear arcs run behind the figure. The lower branch crosses the shoes.
    const near=a && b.y>a.y+.5;
    if(light && !front){
      glow(c,b,tip?20:14,tip?10:8,(tip?.87:.48)*(1-ramp(age,2,21)));
    }
    if(!main || !live || !!near!==front)return;
    // Cover tests match the two legs of zoneStrike. If a later centre is
    // exposed past a corner, let it spark locally without bridging the wall.
    if(!a || !clear(a,b)){
      flick(c,b,at(b,0,-6),3,.28,live);
      return;
    }
    const mid=wick(a,b,u,d,1.21*w);
    const neck=wick(a,b,u+.13,-d*.43,.36*w);
    const path=[at(a,0,0,.74),at(mid,0,-h,1.24*w),at(neck,0,-h*.65,.34),
      wick(a,b,.91,d*.23,.94*w),at(b,0,0,tip?.21:.71)];
    const speed=ramp(age,0,4);
    stroke(c,path,(tip?5.4:6.5)*(1-.62*ramp(age,4,14)),live,heat,speed);
    if(heat>.03){
      const thread=wick(a,b,.66,-d*.83,.58);
      stroke(c,[at(a,0,0,.24),wick(a,b,.26,d*.39,.87),thread,at(b,0,0,0)],1.55,heat,.56);
    }
  }

  // Only the short feed touches the moving wrist. Its point on the street
  // is the first corrected anchor from t18, also used by both branches.
  function palm(c,p,q,root,front,main,light){
    if(!root || root.age>=16)return;
    if(!front && light)glow(c,root,23,10,.83*(1-ramp(root.age,1,16)));
    if(!main || q.detached || q.t>=release)return;
    const grip=A.performance.grip(p,q);
    if(grip.front!==front)return;
    const from=at(grip.elbow,(grip.x-grip.elbow.x)*.45,(grip.y-grip.elbow.y)*.45,.12);
    const k=1-ramp(root.age,2,release-contact);
    stroke(c,[from,wick(from,grip,.6,.25,.85),at(grip,0,0,1.17),
      wick(grip,root,.48,.4,.46),at(root,0,0,.84)],6.1,k,1,.6);
  }

  // Thin spurs leave the outer turns. The last reverse hook breaks into
  // pinpoints which fall back onto the same piece of street.
  function tips(c,grid,i,barb,cinders){
    const {points,dx,dy,clear}=grid,p=points[i];
    if(!p)return;
    const far=i<6,tip=i===5 || i===9,side=far?-1:1,age=p.age;
    const spot=(d,b,h=0)=>at(p,d*dx-side*b*dy,d*dy+side*b*dx-h);
    const k=1-ramp(age,4,tip?17:12);
    if(barb && k>0){
      const u=1-ramp(age,2,13);
      const reach=tip?7:5;
      const root=spot(-1,0),foot=spot(reach,1);
      if(clear(p,foot)){
        const peak=spot(tip?1:2,2,(tip?11:6)*u+1);
        stroke(c,[at(root,0,0,.75),spot(2,1,3.9*u),at(peak,0,0,.42),
          at(foot,0,-2-10*u,0)],tip?3.7:2.5,k,.82);
      }
      const end=spot(-4,5);
      if(clear(p,end))flick(c,p,end,2.8,-side*.33,k);
    }
    if(!cinders || !tip || age<4 || age>=29)return;
    // Use a fixed trajectory at each address. No emitter state survives
    // a seek, and the sparks never advance the active footprint.
    for(let j=0;j<4;j++){
      const life=13+j*2+(far?0:3),v=(age-4-j)/life;
      if(v<0 || v>=1)continue;
      const d=[-5,5,1,-3][j],b=[2,-4,5,-4][j];
      if(!clear(p,spot(d,b)))continue;
      const jump=(far?10:7)+j*1.7;
      const arc=t=>spot(d*t,b*t,4*t*(1-t)*jump);
      const head=arc(v),tail=arc(max(0,v-.14)),bright=1-ramp(v,.52,1);
      stroke(c,[at(tail,0,0,0),mix(tail,head,.69,1.17),at(head,0,0,.36)],2.4,bright,.75);
      glow(c,head,3.8,3.8,.58*bright);
    }
  }

  function shock(c,s,grid,front){
    const q=s.sequence;
    for(const target of s.targets){
      const hit=q.live?q.hits?.find(h=>h.targetId===target.id):{x:458,y:232,at:contact};
      if(!hit || target.tags?.['tag:invulnerable'])continue;
      const age=q.t-hit.at;
      if(age<0 || age>=16)continue;
      const body=A.projected(target),foot=at(body,0,-body.z),k=1-ramp(age,4,16);
      if(!front){
        // Anchor the return at the disc which actually touched this body.
        const i=zones.findIndex((zone,n)=>hit.at>=zone.at && hit.at<=zone.until &&
          grid.points[n] && grid.clear(grid.points[n],hit) &&
          hypot(grid.points[n].x-hit.x,grid.points[n].y-hit.y)<=zone.reach+target.r+1e-7);
        if(i>=0)flick(c,grid.points[i],hit,3.8,.17,1-ramp(age,1,7));
        glow(c,hit,19,8,k*.74);
        continue;
      }
      // The feet catch first. One glint catches up at the shoulder and
      // dies before the ordinary 16-tick recoil releases the target.
      const side=grid.dx<0?-1:1;
      const rise=ramp(age,0,4),reach=10+20*rise;
      const rib=at(foot,side*7,-reach*.72);
      stroke(c,[at(foot,-side*4,-1,.33),at(foot,-side*7,-reach*.36,1.4),
        at(foot,-side*2,-reach*.3,.52),rib,at(foot,side*5,-reach*.89,.46),
        at(foot,side*11,-reach,0)],3.4,k,1,ramp(age,0,8));
      flick(c,rib,at(rib,side*6,-5),2.5,-.38,k*rise);
      glow(c,at(foot,0,-reach*.52),10,14,.51*k);
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t>=end)return;
    const light=on('light'),main=on('fork');
    c.save();
    feed(c,p,q,front,on('wrist'),light);
    if(q.t>=contact){
      const grid=ground(p,s);
      palm(c,p,q,grid.points[0],front,main,light);
      for(let i=1;i<zones.length;i++)channel(c,grid,i,front,main,light);
      if(!front && (on('barb') || on('cinders'))){
        for(const i of [3,5,7,9])tips(c,grid,i,on('barb'),on('cinders'));
      }
      if(on('shock'))shock(c,s,grid,front);
    }
    c.restore();
  }
})();
