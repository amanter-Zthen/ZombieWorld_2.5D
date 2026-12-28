/* E-02 / K3 · BODY-001, BP-DASH M-0005 into the K2 reed single.
   The free slide keeps its full travel. A second key splays the split
   pods of reed.js along a low moving hand path. One live growth front
   guards both flanks at the cost of the escape angle and an extra slot.
   Keep the seed -> root -> upthrust. The handed runners of the approved
   briar.js stay on the road here, with no ankle coil or restraint.
   A later fork could spend the same trail on a transverse barrier.

   References read as written technique notes, no footage timing.
   https://www.warframe.com/en/game/warframes/nezha
   Fire Walker separates the moving source from its path. Keep the wake,
   omit the lingering damage. Each landed seed owns a single brief rise.
   https://www.warframe.com/en/game/warframes/nidus
   Virulence makes the ground itself erupt as growth. Use that transfer of
   force with wooden barbs and a travelling root, without the stacking.
   https://80.lv/articles/growing-ivy-vfx-breakdown
   Ray Della Calce, Animation: a leaf starts its own curl when the stem
   reaches its node, and settles across the next leaf's opening.
   https://www.sidefx.com/docs/houdini/nodes/sop/labs--curve_branches.html
   Vary branch onset, spread and tilt independently of the main curve.
   All animation and drawing are original, with no imported assets. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const id='rootrun', title='掠地棘篱', tier=3, element='E-02';
  const step=A.motionById('motion.slide'), cue=A.handoff(step);
  const contact=47, release=69, end=108;
  // Palm tick, distance along the slide, signed side, radius, first and
  // last active ticks. Nearby shoots can share a victim only once.
  const layouts=[
    [[33,-40,5,14,47,53],[34,-23,-17,15,49,55],[36,-20,18,16,51,57],[37,-8,1,14,53,59],
     [39,-2,-24,14,55,61],[41,6,20,15,57,64],[44,10,-8,16,60,65],[47,22,4,14,62,68]],
    [[33,-38,-5,14,47,53],[34,-20,19,14,49,55],[35,-17,-21,16,50,57],[37,-10,-1,13,52,58],
     [38,-4,22,14,55,61],[42,2,-20,15,58,63],[44,9,9,16,59,65],[47,21,-5,15,62,68]],
    [[33,-40,3,15,47,53],[34,-21,-21,14,49,55],[36,-18,17,15,51,56],[37,-7,-2,15,53,59],
     [40,-2,-23,13,56,62],[40,1,22,14,57,63],[43,9,-7,16,59,65],[45,14,16,12,61,66],[47,22,0,14,62,68]],
    [[33,-39,-4,14,47,53],[35,-24,16,15,48,54],[36,-14,-20,16,51,57],[38,-11,6,14,54,59],
     [39,1,22,14,55,61],[41,2,-18,15,57,63],[44,10,4,15,59,65],[47,23,-8,14,62,68]]
  ].map(row=>row.map(([anchor,along,side,reach,at,until])=>({shape:'disc',anchor,along,side,reach,at,until,group:1})));
  const [zones,...zoneVariants]=layouts;
  const plan={
    id,tier,element,delivery:'strike',path:['dash','reed'],
    aim:'manual',commit:32,contact:{at:contact,strike:'slam',cover:'solid',zones,zoneVariants},
    release,tail:end,stops:[['dash']],focusAfter:null
  };
  const start=390;
  const study={
    inputs:[[1,'位移',0],[2,'落籽生棘',cue]],join:plan.commit,contact,hold:1,peak:63,
    strike:plan.contact.strike,fade:84,recoverAt:release,end,tint:'#c9ed79',dust:[],
    response:{push:13,span:15,lift:17,hang:22},
    beats:[[0,'压步'],[6,'贴地滑进'],[cue,'掌心结荚'],[32,'抖腕开荚'],[38,'两侧撒籽'],
      [41,'触地扎根'],[47,'身后起棘'],[53,'根须交错'],[58,'侧刺挑起'],[62,'篱梢破土'],
      [69,'卸力'],[78,'棘枝枯折'],[93,'落叶'],[end,'归静']],
    x:[...Array.from({length:cue+1},(_,t)=>[t,start+A.motionSample(step,t).distance]),
      [29,480,1],[33,492,4],[37,510,4.7],[43,535,3.15],[48,548,1.6],
      [52,551,.23],[60,552],[69,551],[end,551]],
    z:[[0,0],[end,0]]
  };
  const inputSources=[
    {key:1,branch:'slide',detail:'压低重心，借滑势掠过敌阵侧翼'},
    {key:2,ability:'reed',detail:'两手沿滑痕撒籽，催动木刺从身后一路挑向前方'}
  ];

  A.arts[id]={
    id,title,tier,element,kind:'combo',ready:1798403000002,
    source:'Arena/samples/rootrun.js',inputSources,plan,study,poses,draw,
    idea:'落籽生棘原本把种子撒向身前。这一式借滑行把两把种子铺在身后，细根交织，木刺沿着滑痕追上来，向两侧挑开夹击的敌人。',
    scale:'木系三阶 · 多用一次位移，能沿途挑开两侧的敌人，出手后不能转向。飞籽不伤人，木刺对每人只生效一次。想留在原地就单用落籽生棘。',
    poseNote:'贴地伸腿，后掌掠过地面，前手翻腕撒完余籽。脚跟刹住，屈膝拧腰带起双臂，身后的木刺一路追至脚尖。提腕便能转身。',
    layers:[
      {id:'rootrun-ridge',name:'锯齿木脊',at:61},
      {id:'rootrun-pods',name:'掌缘双荚',at:33},
      {id:'rootrun-grain',name:'沿途播籽',at:40},
      {id:'rootrun-soil',name:'滑痕与破土',at:53},
      {id:'rootrun-lace',name:'交根引脉',at:56},
      {id:'rootrun-leaf',name:'苞叶分层',at:60},
      {id:'rootrun-tip',name:'挑起迸浆',at:50},
      {id:'rootrun-shed',name:'裂壳落英',at:78}
    ]
  };

  function poses({ready,key}){
    // The native opening owns the first 25 street ticks (20 for rush).
    // Match its trailing left hand, then rock onto the bent leg and
    // push through a second low glide. All emissions follow the blend.
    return [
      ready(0),
      key(5,[0,-1,12],[-.29,0,.1,.05],[8,-3,19],[-8,-3,17],[3,9,1.5],[-4,-4,1]),
      key(9,[0,.8,6.1],[-.92,.01,.17,.04,2,1.5],[10,-3,17],[-9,-11,3.6],[3,18,3.6],[-4,9,1.5]),
      key(17,[0,1,5.5],[-.96,0,.08,.02,2,1.5],[10,-2,16.7],[-9,-11.7,2.5],[2.5,19,3.1],[-4,11,1.4]),
      key(cue,[0,1,5.5],[-.89,0,.08,0,2,1.5],[10,-2,16],[-9,-11,2.5],[2.5,18.5,3],[-4,10,1.5]),
      key(29,[-1,1,6.8],[-.48,-.19,-.3,-.15,1,1],[7,9,19],[-10,-11,3],[4,17,2],[-5,2,4]),
      key(33,[-1,2,7],[.12,-.14,-.63,-.31,-1],[4,15,20],[-10,-12,6],[5,16,1.5],[-6,-10,3]),
      key(37,[0,2,6.4],[.39,.09,-.35,-.25,-1],[9,12,15],[-12,-8,4],[4,17,1.2],[-5,-9,3.4]),
      key(41,[0,1,7.8],[.53,.13,.28,.21,-2],[12,1,5],[-9,7,15],[5,16,1],[-6,-6,2]),
      key(44,[.4,1,8.2],[.59,.08,-.22,.17,-2],[11,12,6],[-10,2,21],[5,15,1],[-6,-10,1]),
      key(47,[.6,1.4,9.5],[.66,.04,-.74,-.26,-3],[5,19,10],[-10,-4,19],[5,11,1],[-6,-12,2]),
      key(52,[1,2,10.3],[.59,.02,-.6,-.35,-2],[8,17,8],[-10,-7,17],[5,8,1],[-5,-11,1]),
      key(56,[0,0,11.5],[.38,-.02,-.04,-.13,-1],[10,12,12],[-8,7,16],[5,7.3,1],[-5,-11.7,1]),
      key(61,[0,-.5,14.5],[.07,.02,.51,.23],[10,1,22],[-5,16,25],[5,7,1],[-5,-12,1]),
      key(65,[.2,-.7,16.7],[-.19,.08,.74,.32,1],[9,-6,21],[-5,12,36],[5,4,4],[-5,-11.5,1]),
      key(69,[0,0,15.5],[.08,.05,.37,.25],[10,1,18],[-6,11,27],[5,-4,1.8],[-5,-7,3]),
      key(76,[0,0,16.3],[.14,0,.2,.18],[8,5,20],[-6,11,24],[5,-6,1],[-5,5,1]),
      ready(end)
    ];
  }

  const {sin,cos,PI,min,max,abs,hypot}=Math;
  const unit=v=>min(1,max(0,v)),run=(t,a,b)=>unit((t-a)/(b-a));
  function ease(t,a,b){const u=run(t,a,b);return u*u*(3-2*u);}
  const mix=(a,b,t)=>a+(b-a)*t;
  const shift=(p,x,y)=>({x:p.x+x,y:p.y+y});
  const between=(p,q,t)=>({x:mix(p.x,q.x,t),y:mix(p.y,q.y,t)});
  const ink='#102824',gold='#ffdd71',cream='#fffbbe';
  function fill(c,paint,points){
    c.beginPath();c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.closePath();c.fillStyle=paint;c.fill();
  }
  function strip(c,paint,a,b){fill(c,paint,a.concat(b.slice().reverse()));}
  function light(c,p,r,power){
    if(r<.1 || power<=0)return;
    const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,'#f7ff92d4');g.addColorStop(.4,'#c9f54172');g.addColorStop(1,'#88e43a00');
    c.save();c.globalAlpha*=power;c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2);c.restore();
  }
  // Keep the stiff edge and the midrib distinct from the rolling free lip.
  function blade(c,from,to,breadth,bow,roll,young){
    const x=to.x-from.x,y=to.y-from.y,n=hypot(x,y);
    if(n<.5 || breadth<.15)return;
    const w=breadth*(.18+.82*abs(roll));
    function point(u,k){
      const b=(bow*4*u*(1-u)+k*w)/n;
      return shift(from,x*u-y*b,y*u+x*b);
    }
    const dark=roll<0, bright=young && !dark;
    const high=[from,point(.3,-.76),point(.65,-1),point(.8,-.63),point(.77,-.41),to];
    const low=[from,point(.26,.42),point(.54,.57),point(.81,.29),to];
    const ridge=[from,point(.29,-.08),point(.69,.04),to];
    strip(c,ink,high,low);
    strip(c,dark?'#17553d':bright?'#9dd448':'#40934f',high,ridge);
    strip(c,dark?'#42885b':bright?'#ebf780':'#9bda5e',ridge,[from,point(.33,.33),point(.65,.27),to]);
    if(w>1.1){
      fill(c,bright?cream:dark?'#72bf70':'#cef473',[from,point(.47,-.2),to,point(.36,.06)]);
      fill(c,dark?'#308353':'#b6ee6f',[point(.2,-.11),point(.61,-.91),point(.49,-.4)]);
    }
  }
  function kernel(c,p,a,size){
    if(size<.08)return;
    c.save();c.translate(p.x,p.y);c.rotate(a);c.scale(size,size);
    c.fillStyle='#532e19';c.beginPath();
    c.moveTo(-4,0);c.bezierCurveTo(4,-7,7,5,-.4,2.3);c.closePath();c.fill();
    c.fillStyle=gold;c.beginPath();c.ellipse(.53,-.24,2.65,1.67,.19,0,2*PI);c.fill();
    c.fillStyle=cream;c.fillRect(.2,-1.7,1.8,1.2);c.restore();
  }

  // The trailing hand opens first. The other pod stays sealed through
  // the dip, then rolls over the knee and throws the last forward seed.
  const castingSide=z=>z.anchor<=37?-1:1;
  function podAt(p,q,side){
    const grip=A.performance.grip(p,q,side);
    const t=q.t, rear=side<0, open=ease(t,rear?31:38,rear?38:48);
    const size=ease(t,rear?25:28,rear?32:38)*(1-ease(t,rear?38:48,rear?44:54));
    const a=Math.atan2(q.dy??0,q.dx??1)+(rear?PI-.16:-1.22+1.76*open);
    const point=(u,v)=>shift(grip.palm,size*(u*cos(a)-v*sin(a)),size*(u*sin(a)+v*cos(a)));
    const socket=z=>point(12-(z.anchor-(rear?33:39))*(rear?2:1.1),-1.3*sin(z.anchor));
    return {grip,size,a,point,socket,open};
  }
  function pods(c,p,q,front,list){
    for(const side of [-1,1]){
      const {grip,size,a,point,socket,open}=podAt(p,q,side);
      if(size<=0 || front!==grip.front)continue;
      light(c,point(6,0),12*size,.66*(1-open));
      for(const k of [-1,1]){
        const tip=point(15-11*open,(1+10*open)*k);
        blade(c,point(-2,0),tip,4.2*size,k*(1+2*open)*size,k>0?-.9:1,true);
      }
      for(const z of list)if(castingSide(z)===side && q.t<z.anchor)
        kernel(c,socket(z),a,size*.59);
      blade(c,point(-1,0),point(-8,4),2.3*size,-1,.9,false);
    }
  }

  const height=[32,42,25,49,34,39,51,28,43];
  const rise=[5,3.4,5.8,4.1,3.2,5.1,4,3.5,4.3];
  const delays=[7,8,6,7,8,9,8,7,8];
  function site(s,space,z,i){
    const q=s.sequence,root=space.root(z.anchor),dx=q.dx??1,dy=q.dy??0;
    const offset=(p,u,v,h=0)=>shift(p,u*dx-v*dy,u*dy+v*dx-h);
    const goal=offset(root,z.along,z.side);
    const wall=s.map && A.street.trace(s,root,goal,plan.contact);
    const base=wall?shift(wall,wall.nx*.7,wall.ny*.7):goal;
    const span=wall?min(1,wall.distance/max(1,hypot(z.along,z.side))):1;
    const land=z.anchor+max(2,delays[i]*span);
    const seedTag=(q.zoneIndex??0)*.74+i*2.39;
    const sign=z.side<0?-1:1;
    return {i,z,root,dx,dy,wall,base,land,sign,seedTag,
      height:height[i]*(1+.08*sin(seedTag)),rise:rise[i],
      point:(u,v,h)=>offset(base,u,v,h)};
  }
  function throwSeed(c,q,seed,front){
    const {z,root,base,land,wall,i,seedTag,dx,dy}=seed,t=q.t;
    if(t>=land+(wall?6:2))return;
    const emission=podAt(A.projected(root),{...q,t:z.anchor},castingSide(z));
    const u=run(t,z.anchor,land),from=emission.socket(z);
    const kick=wall?run(t,land,land+6):0;
    const arc=wall?4:7+(i*5)%9;
    const curve=v=>{
      const lift=4*v*(1-v),sway=2.4*sin(seedTag)*lift;
      return shift(between(from,base,v),-dy*sway,dx*sway-arc*lift-v*2);
    };
    const tip=shift(curve(u),wall?wall.nx*7*kick:0,(wall?wall.ny*7*kick:0)-14*kick*(1-kick));
    const spread=ease(u,0,.3)*(1-ease(u,.65,1));
    if(!front){
      const p=between(root,base,u);
      c.save();c.globalAlpha*=.5*(1-kick);
      c.fillStyle='#1a221c';c.beginPath();c.ellipse(p.x,p.y,2+3*spread,1.2,0,0,2*PI);c.fill();c.restore();
    }
    if(front!==(u<.23?emission.grip.front:base.y>=root.y))return;
    const tail=curve(max(0,u-.37)),mid=curve(max(0,u-.18));
    const a=Math.atan2(tip.y-tail.y,tip.x-tail.x);
    c.save();c.globalAlpha*=wall?1-kick:1-ease(t,land,land+2);
    fill(c,'#d2ed79bd',[tail,shift(mid,-sin(a),cos(a)),tip,shift(mid,sin(a),-cos(a))]);
    const angle=a+.38*sin(seedTag+u*6);
    for(const k of [-1,1]){
      const size=spread*(k===1?11:7),dir=angle+k*.49;
      blade(c,tip,shift(tip,-size*cos(dir),-size*sin(dir)),2.76*spread,k*1.8,cos(u*4+seedTag+k),k>0);
    }
    light(c,tip,6,.49);kernel(c,tip,angle,.65+.22*spread);
    c.restore();
  }

  // Only the leading heel presses a furrow. Sample the planted interval
  // after the native pose blend so old scratches cannot follow a turn.
  function furrow(c,q,space){
    const t=q.t,dx=q.dx??1,dy=q.dy??0;
    if(t<34 || t>=63)return;
    const near=[],far=[],rim=[];
    for(let n=33;n<=min(t,52);n++){
      const a=A.performance.joints(A.projected(space.root(n)),{...q,t:n}).rf;
      const w=(1.5+.46*sin(n*1.77))*sin((n-33)*PI/19)*ease(n,t-20,t-5);
      const p=shift(a,0,1.2);
      near.push(shift(p,dy*w,-dx*w));
      far.push(shift(p,-dy*w,dx*w));
      rim.push(shift(p,dy*w*.33,-dx*w*.33));
    }
    c.save();c.globalAlpha*=.72*(1-ease(t,49,63));
    strip(c,'#192f26',near,far);
    strip(c,'#c2a66a',near,rim);
    c.restore();
  }

  // Each fixed landing leaves a split seed coat. Soil is levered upward
  // only by the stem, followed by a brief sideways fall of dry grit.
  function soil(c,t,seed){
    const {z,base,point,land,seedTag}=seed;
    const pop=ease(t,land-1,land+2),force=ease(t,z.at-3,z.at+2);
    const depth=(3.8+z.reach*.84*force)*pop;
    c.save();c.globalAlpha*=1-ease(t,z.until+4,z.until+23);
    c.fillStyle='#101c21ac';c.beginPath();c.ellipse(base.x,base.y,depth,depth*.39,.04,0,2*PI);c.fill();
    for(let j=0;j<4;j++){
      const a=seedTag+j*2.34,x=cos(a),y=sin(a),r=depth*(.67+.27*sin(a));
      const edge=point(x*r,y*r);
      fill(c,'#171e1a',[point(0,0),point(x*r*.55-y*1.3,y*r*.55+x*1.3),edge,point(x*r*.34+y,y*r*.34-x)]);
      const u=run(t,z.at-1+j%2,z.at+9+j);
      if(!u || u===1)continue;
      const w=(1.2+j*.52)*(1-u*u),l=(4+u*12);
      const p=point(x*l,y*l,(6+2.7*j)*4*u*(1-u));
      fill(c,j%2?'#b58c59':'#755638',[shift(p,-w,w*.41),shift(p,w*.2,-w),shift(p,w,.1),shift(p,.4,w*.56)]);
    }
    c.restore();
  }

  // A flexible runner climbs over its neighbour instead of stamping a row
  // of isolated discs. The sap highlight unrolls behind its growing tip.
  function runner(c,a,b,progress,phase,width,arch,dry){
    if(progress<=0)return;
    const x=b.x-a.x,y=b.y-a.y,n=hypot(x,y);
    if(n<.6)return;
    const l=[],r=[],line=[],edge=[];
    for(let i=0;i<=12;i++){
      const u=progress*i/12, wave=sin(PI*u), wobble=sin(phase+7*u);
      const bend=wave*(.14*n*wobble+1),w=width*(1-.75*i/12)*min(1,progress*4,12-i);
      const p=shift(a,x*u-y*bend/n,y*u+x*bend/n-arch*wave);
      const v=k=>shift(p,-y*k*w/n,x*k*w/n);
      l.push(v(-1));r.push(v(1));line.push(v(.42*sin(u*7+phase)));edge.push(v(-.62));
    }
    strip(c,dry?'#443023':'#192e1c',l,r);
    strip(c,dry?'#86623e':'#7e9d35',l,line);
    strip(c,dry?'#bd8d50':'#d7e779',l,edge);
  }
  function lace(c,s,t,seed,prev){
    const {z,point,base,land,seedTag,sign}=seed;
    const u=ease(t,land,z.at+1),dry=t>z.until+6;
    c.save();c.globalAlpha*=1-ease(t,z.until+4,z.until+22);
    if(prev && !prev.wall && t>=prev.land && hypot(base.x-prev.base.x,base.y-prev.base.y)<65 &&
        (!s.map || !A.street.trace(s,prev.base,base,plan.contact))){
      const a=prev.base,b=base;
      runner(c,a,b,u,seedTag,2.7,2.7,dry);
      const v=ease(t,land+2,z.at+4);
      runner(c,b,a,v,seedTag+3.2,1.68,5+sign*2,dry);
      if(u<1)light(c,between(a,b,u),4,.43);
    }
    for(let i=0;i<3;i++){
      const a=seedTag+2.09*i,r=z.reach*(.72+.23*sin(seedTag+i));
      runner(c,base,point(cos(a)*r,sin(a)*r),ease(t,land+i,z.at+3),a,1.7,1.7,dry);
    }
    c.restore();
  }

  function bud(c,t,seed,front){
    const {z,point,base,land,seedTag,dx,dy}=seed;
    if(t>=z.until+10)return;
    const open=ease(t,land,land+3),growth=ease(t,land,z.at-1),spread=ease(t,z.at-1,z.at+4);
    const stem=point(sin(seedTag+growth*2.2)*2*growth,0,2+growth*(7-4*spread));
    c.save();c.globalAlpha*=1-ease(t,z.until+1,z.until+10);
    if(!front){
      light(c,stem,6+growth*2,.7*(1-spread));
      fill(c,'#deec89',[shift(base,-1,0),shift(stem,-.6,0),stem,shift(base,1,0)]);
    }
    for(const k of [-1,1]){
      if(front!==(k*(2*dx+3*dy)>0))continue;
      kernel(c,point(k*3*open,k*2*open,2),k*1.1*open,.71-.31*open);
      const d=growth*(8+k*1.7),a=1.06-.53*growth-.52*spread;
      blade(c,stem,shift(stem,k*d*cos(a),-d*sin(a)),3.6*growth,k*2.15*growth,.86,k>0);
    }
    c.restore();
  }
  // The tall stalk straightens as it climbs. A second tooth grows
  // obliquely out of the same socket. Both bases remain in their disc.
  function axis(seed,t,spur){
    const {point,sign,z,seedTag,i,height,rise}=seed;
    const age=t-z.at-(spur?1:0), spent=t-z.until;
    const grow=1-(1-run(age,-.7,spur?rise+1:rise))**2;
    const brake=.09*sin(PI*run(age,1,rise+3));
    const bend=ease(spent,1+(spur?2:0),16+(i%3));
    const h=height*(spur?.56+.07*sin(i):1)*(1-.93*bend);
    const reach=spur?-11+5*sin(seedTag):11+4*sin(seedTag*1.6);
    const flare=sign*(spur?10:7+4*cos(seedTag));
    const flex=sin(1.23*age+seedTag)*(1-ease(age,1,11));
    const width=(spur?3.1:4.4+height*.028)*(.54+.46*grow)*(1-.76*bend);
    function axisAt(u){
      // Short hooks bow backward at the root, then flick up and out.
      const v=u*grow;
      const knee=4*v*(1-v), drag=(spur?3:-6)*knee;
      return point(v*(reach+2*flex+9*bend)+drag,
        v*flare+sign*knee*(2.2+sin(seedTag)),h*v*(1+brake));
    }
    function at(u,x=0){
      const w=width*(1-u**1.43)*(1+.08*sin(13*u+seedTag));
      return shift(axisAt(u),x*w,x*w*(.22+sin(seedTag)*.21));
    }
    return {age,spent,grow,bend,width,at};
  }

  function crown(c,t,seed,front,on,spur){
    const {z,dx,dy,sign,seedTag,i}=seed;
    // The longest point passes behind the hips. Only its low outer hook
    // can cross the performer or an already lifted victim in the near pass.
    const near=spur && (-3*dy+dx*sign*3>0);
    if(near!==front || t<z.at+(spur?1:0) || t>=z.until+18)return;
    const {age,spent,grow,bend,width,at}=axis(seed,t,spur);
    const dry=spent>5, k=(dx*sign+dy>=0)?1:-1;
    c.save();c.globalAlpha*=1-ease(spent,4,18);
    if(on('rootrun-ridge')){
      const left=[],right=[],heart=[],pith=[],rim=[];
      // A narrow hot edge climbs the sapwood as the thick, dark base
      // locks. Taper and tilt each bark plate around the curved ridge.
      for(let j=0;j<=12;j++){
        const u=j/12, drift=.23*sin(u*5+seedTag);
        left.push(at(u,-1));right.push(at(u,1));
        heart.push(at(u,.18+drift));pith.push(at(u,-.58+drift));
        rim.push(at(u,-.83));
      }
      strip(c,'#221d17',left,right);
      strip(c,dry?'#785334':'#534322',rim,right);
      strip(c,dry?'#a66a38':'#9e7332',rim,heart);
      strip(c,dry?'#b28a55':'#e8c162',rim,pith);
      fill(c,dry?'#674324':'#4c2e1b',[at(.06,.45),at(.4,.29),at(.53,.71),at(.26,.56)]);
      fill(c,dry?'#98703d':'#5b752b',[at(.01,-.9),at(.23,-.66),at(.4,.15),at(.18,-.15)]);
      // Offset the bevel on alternate teeth. Pull its brightest facet
      // off the flank as the active window closes.
      fill(c,dry?'#b68a4f':'#f1bb61',[at(.48,k*.3),at(.74,-k),at(1),at(.57,k)]);
      fill(c,dry?'#d4ad68':spent>0?'#e3c779':cream,[at(.51,-k*.61),at(.7,-k*1.12),at(1),at(.69,k*.1)]);
      if(!spur){
        for(const side of [-1,1]){
          const node=side===k?.48:.27, u=ease(grow,node,node+.37);
          if(!u)continue;
          const foot=at(node-.14,side*.92),socket=at(node+.12,side*.24);
          const tip=shift(at(node,side*.67),side*width*1.56*u,-width*(1.4+node)*u);
          fill(c,'#573719',[foot,tip,socket,at(node-.07,side*.57)]);
          fill(c,dry?'#a37945':'#eec46c',[at(node,side*.61),tip,socket]);
        }
        if(age<=6)light(c,at(.95),8,.63*(1-ease(age,1,6)));
      }
      // The green sheath opens from a low node; the tip remains wood.
      const turn=sin(seedTag+age*.35)*.23;
      blade(c,at(.02,k*.63),at(.55,-k*.77),width*.77,turn*width,turn+.54,false);
    }
    if(on('rootrun-leaf') && !spur){
      for(const side of [-1,1]){
        const level=side===k?.35:.19;
        // No floating tips before the stalk reaches its node.
        const local=age-(1-Math.sqrt(1-level))*(seed.rise+.7)+.7;
        if(local<=0)continue;
        const u=ease(local,0,4+i%3);
        const socket=at(level/max(.01,grow),side*.62);
        const length=(side===k?17:13)*u*(1-.56*bend)*(1+.15*sin(seedTag));
        const roll=cos(local*.52+seedTag)*(1-ease(local,4,13));
        const tip=shift(socket,side*length*(.46+.46*u),
          -length*(1.36-.83*u+.25*roll-bend));
        blade(c,socket,tip,u*4.9*(1-bend),side*u*(3+roll),.68+.3*roll,!dry && side===k);
        if(side===k && local>2){
          const back=shift(socket,-side*length*.54,-length*.87);
          blade(c,socket,back,2.2*u*(1-bend),side*2,roll*.48+.23,false);
        }
      }
    }
    c.restore();
  }

  // Older stalks on the same flank bend a leafing shoot toward the next
  // rising node. Its joints follow both spines through recoil and collapse.
  function crossBranch(c,t,a,b){
    if(t<b.z.at || t>=a.z.until+13)return;
    const from=axis(a,t,false).at(.32),to=axis(b,t,false).at(.44);
    const dx=to.x-from.x,dy=to.y-from.y,len=hypot(dx,dy);
    if(len<4)return;
    const phase=b.seedTag, u=ease(t,b.z.at-1,b.z.at+4);
    const sag=sin(phase)*5+6+ease(t,a.z.until,a.z.until+9)*6;
    function at(s,k=0){
      const bend=sin(s*PI)*(sag+4*sin(6*s+phase));
      return shift(between(from,to,s),-dy*k/len,bend+dx*k/len);
    }
    const edge=[],lip=[],ridge=[];
    for(let j=0;j<=10;j++){
      const f=u*j/10,w=(1.7+.53*cos(9*f+phase))*(1-.6*j/10);
      edge.push(at(f,-w));lip.push(at(f,w));ridge.push(at(f,-.37*w));
    }
    c.save();c.globalAlpha*=1-ease(t,a.z.until+3,a.z.until+13);
    strip(c,'#214529',edge,lip);strip(c,'#9bb954',edge,ridge);
    for(const [j,level] of [.18,.52,.71].entries()){
      const reach=ease(u,level,level+.29);
      if(!reach)continue;
      const k=j===1?-1:1,p=at(level),w=(j===1?11:7)*reach;
      blade(c,p,shift(p,k*w,-w*(1+.44*sin(phase+t*.3))),3.3*reach,k*reach*2.8,.8,j===1);
    }
    c.restore();
  }

  function fall(c,t,seed,front){
    const {point,z,base,seedTag}=seed;
    if(t<=z.until+2 || t>=z.until+36)return;
    for(let j=0;j<3;j++){
      const birth=z.until+3+j*2,age=t-birth;
      const u=run(age,0,18+j*5);
      if(!u || u===1)continue;
      const a=seedTag+j*2.13;
      const rest=point(cos(a)*17+6,sin(a)*12);
      if((rest.y>base.y)!==front)continue;
      const from=axis(seed,birth,false).at(.78-.2*j);
      const pt=shift(between(from,rest,u*u),sin(u*PI)*(4*cos(a)+2*sin(a+u*6)),-sin(u*PI)*(3+j*2));
      const turn=a+(j===1?-5:4)*u;
      const tip=shift(pt,cos(turn)*9,sin(turn)*8);
      c.save();c.globalAlpha*=ease(age,0,2.5)*(1-ease(u,.45,1));
      if(j===1)blade(c,pt,tip,2.6,1.6,cos(2*turn),false);
      else{
        const m=between(pt,tip,.6);
        fill(c,'#995d27',[pt,shift(m,1.3,-1),tip,shift(m,-1.4,.41)]);
        fill(c,'#e2b25f',[pt,m,tip,shift(m,-1.4,.41)]);
      }
      c.restore();
    }
  }

  // Rehearsal uses its scripted mark. The street paints only confirmed
  // contacts of this plant strike, independent of the earlier physical hit.
  function impact(c,s){
    const q=s.sequence;
    const hits=q.live?(q.hits??[]):[{at:contact,x:458,y:232,z:0}];
    for(const hit of hits){
      const age=q.t-hit.at;
      if(age<0 || age>=14)continue;
      if(q.live && !s.targets.some(a=>a.id===hit.targetId && !a.tags?.['tag:invulnerable']))continue;
      const u=age/14,p=shift(hit,0,-(hit.z??0)-5-u*19);
      c.save();c.globalAlpha*=1-ease(u,.3,1);
      light(c,p,11,.81*(1-u));
      for(const k of [-1,1]){
        const h=k===1?17:11, r=5+u*9;
        const b=shift(p,k*r,-h),a=shift(p,k*r*.48,-.34*h);
        fill(c,cream,[p,shift(a,-k,-3),b,shift(a,k*2.5,-1)]);
        const m=shift(b,k*3,-4*u);
        kernel(c,m,u*5+k,.64*(1-u));
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<cue || t>=end || q.guard || q.idle || q.live && !q.committed)return;
    const list=layouts[q.zoneIndex??0]??zones;
    if(t<54 && on('rootrun-pods'))pods(c,p,q,front,list);
    if(t<33)return;
    const space=A.direction.space(p,q),beds=[];
    if(!front && on('rootrun-soil'))furrow(c,q,space);
    for(const [i,z] of list.entries()){
      if(t<z.anchor || t>=z.until+36)continue;
      const seed=site(s,space,z,i);
      if(on('rootrun-grain'))throwSeed(c,q,seed,front);
      if(t<seed.land || seed.wall)continue;
      if(!front && on('rootrun-soil'))soil(c,t,seed);
      if(!front && on('rootrun-lace'))lace(c,s,t,seed,beds.at(-1));
      if(!front && on('rootrun-leaf')){
        const prior=beds.findLast(a=>a.sign===seed.sign);
        if(prior && hypot(seed.base.x-prior.base.x,seed.base.y-prior.base.y)<57 &&
            (!s.map || !A.street.trace(s,prior.base,seed.base,plan.contact)))
          crossBranch(c,t,prior,seed);
      }
      beds.push(seed);
    }
    beds.sort((a,b)=>a.base.y-b.base.y);
    for(const seed of beds){
      if(on('rootrun-leaf'))bud(c,t,seed,front);
      if(on('rootrun-ridge') || on('rootrun-leaf')){
        crown(c,t,seed,front,on,false);
        crown(c,t,seed,front,on,true);
      }
      if(on('rootrun-shed'))fall(c,t,seed,front);
    }
    if(front && t>=contact && on('rootrun-tip'))impact(c,s);
  }
})();
