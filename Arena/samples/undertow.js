// E-03 K3 · BODY-001. M-0004 → M-0006 → the K2 tidecall.
// Keep tide.js pools / wet / wash and breaker's pressure under the feet.
// Stop after the straight for space. Closing the hand trades that space
// for a second shot at the front rank and draws the flanks into the same
// melee pocket. A later sweep could exploit the converging side streams.
//
// Written and annotated references only. All poses and pixels are local.
// https://www.warframe.com/en/game/warframes/mag · Pull, gather in front.
// https://www.leagueoflegends.com/en-gb/news/dev/champion-insights-nilah/
// Squad5 on getting in before drawing a crowd for ordinary attacks. Here
// a short, fixed trough replaces a travelling whirl and a weapon.
// https://www.rei.com/learn/expert-advice/kayak-strokes.html · Draw stroke.
// Keep the low hand in the water through the pull before turning it out.
// https://advances.realtimerendering.com/s2022/SIGGRAPH2022-Advances-Water-Malan.pdf
// Hugh Malan, slides 10–12. Keep the inner lip, vary the breaking phase
// along each shoulder. Two opposed slabs buckle where the ankles meet.
// https://80.lv/articles/making-layered-water-vfx-inspired-by-avatar-the-last-airbender
// Daniele Ellimah on offsetting foam, gradients and deep patches. Drain
// the saturated colour first so the torn waterline can catch the sky.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {abs,min,max,sin,cos,PI,floor,round,sqrt,hypot,atan2,imul}=Math;
  const id='undertow',join=35,anchor=42,contact=64,release=67,end=131;
  const gather={from:44,radius:58,speed:4.7};
  const zone={shape:'disc',at:contact,until:66,anchor,along:23,side:0,reach:23,group:1};
  const plan={id,element:'E-03',tier:3,delivery:'strike',path:['dash','attack','tidecall'],
    aim:'manual',commit:join,contact:{strike:'gust',at:contact,cover:'solid',zones:[zone]},
    release,tail:end,stops:[['dash'],['dash','attack']],focusAfter:2};

  // The street owns both actions through t34, including every active punch
  // sample. Retain the same distances here for the review and its handoff.
  const rush=A.motionById('motion.rush'),punch=A.motionById('motion.punch');
  const start=348,attack=A.handoff(rush);
  const opening=Array.from({length:join},(_,i)=>[i,start+(i<attack ?
    A.motionSample(rush,i).distance : rush.distance+A.motionSample(punch,i-attack+1).distance)]);
  const study={
    inputs:[[1,'位移',0],[2,'攻击',attack],[3,'引潮',join]],decisionSpan:[26,join],
    beats:[[0,'蓄步'],[5,'沉肩横冲'],[attack,'前脚刹住'],[25,'直拳抢身'],[31,'屈肘收拳'],
      [join,'翻腕听潮'],[anchor,'俯身抄水'],[gather.from,'两岸抽流'],[52,'沉腰拽浪'],
      [59,'前后合流'],[contact,'扣腕掀潮'],[release,'收肘回防'],[76,'浪肩碎落'],
      [94,'浅水退去'],[end,'水渍淡尽']],
    x:[...opening,[join,434],[38,434.3,.25],[anchor,435],[46,434.7,-.23],
      [52,432,-.5],[57,430.4],[60,431.2,.65],[62,433.21,1.16],[contact,435,.42],
      [66,435.46,.1],[release,435.5],[end,435.5]],
    z:[[0,0],[end,0]],dust:[],join,contact,peak:66,hold:1,fade:80,recoverAt:release,end,
    strike:'gust',tint:'#8beaff',gather,carry:{rearScale:1},
    response:{push:4,span:36,lift:9.5,hang:26}
  };
  function react(age,base){
    const {x,z,roll}=A.street.carry(age,study.response,base.z);
    return {x:base.x+x,z,roll};
  }

  function poses({key,ready}){
    const run=opening.slice(1,attack).map(([t,x])=>{
      const p={x,y:232,z:0,vx:x-opening[t-1][1],vy:0,vz:0,walk:.15*(x-start),fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:rush.id,age:t},t).q};
    });
    // The right heel arrests the rush at x440. The left plants wide at
    // x421 for the draw. Hips retreat before the hand. Both heels retain
    // their marks as the low wrist rolls upwards through the short crest.
    const marks=new Map(study.x);
    const root=t=>marks.get(min(t,release));
    const post=t=>[4,440-root(t),1];
    const stance=(t,hip,rot,r,l,heel=1)=>key(t,hip,rot,r,l,post(t),
      [-6,421-root(t)+.6*(heel-1),heel]);
    return [ready(0),...run,
      key(attack,[0,3.4,12.8],[.53,.1,-.9,-.52,-2],[4,15,19],[-9,-3,20],post(attack),[-5,-10,2]),
      key(23,[.4,1.4,13],[.35,.12,-.02,-.28,-1],[10,4,21],[-6,12,26],post(23),[-5,-11,1]),
      key(25,[.5,3.2,14.7],[.37,.05,-.8,-.61,-1],[4,28,24],[-7,4,23],post(25),[-6,-12,2]),
      key(28,[1,4,15],[.43,-.04,-1,-.54,-1],[3,30,24],[-8,1,23],post(28),[-6,-14,3]),
      stance(31,[1,2.2,14.2],[.36,.04,-.64,-.37,-1],[7,23,23],[-6,5,25],2),
      stance(join,[1,1,12],[.45,.17,-.39,-.15,-2],[10,14,17],[-7,7,25]),
      stance(38,[1.2,2,10],[.72,.33,-.44,-.21,-3],[12,17,9],[-9,3,26]),
      stance(anchor,[1.8,3,8],[1.03,.38,-.54,-.27,-4],[10,20,1.6],[-12,-3,25]),
      stance(46,[2.1,2.7,7.3],[1.09,.42,-.26,-.2,-3],[14,17,1.3],[-13,-6,23]),
      stance(52,[2,1.8,7.9],[.95,.34,.29,.06,-3],[15,10,1.7],[-10,8,24]),
      stance(57,[1,-.5,9.2],[.68,.21,.86,.45,-2],[11,-2,5],[-5,18,24]),
      stance(60,[-.2,-.4,10.3],[.45,.17,.71,.21,-1],[9,-4,10],[-6,18,25]),
      stance(62,[.2,1.6,12.7],[.27,.1,-.06,-.2,0],[6,11,16],[-7,12,26],2.3),
      stance(contact,[.6,3,15.6],[.1,-.06,-.83,-.53,1],[2,19,28],[-10,1,20],4.2),
      stance(66,[.4,3,16],[.04,-.08,-.93,-.54,1],[1,17,34],[-8,-1,18],4.5),
      stance(70,[0,1,14.6],[.12,.02,-.61,-.39],[4,13,28],[-7,5,22],3.5),
      key(76,[0,.5,15.3],[.16,.1,-.22,.03],[7,10,23],[-6,9,25],post(76),[-5,-3,5]),
      key(81,[0,.4,15.7],[.09,.03,.14,.2],[8,6,21],[-6,11,24],[5,1,4],[-5,6,1]),
      ready(87),ready(end)];
  }

  const unit=x=>max(0,min(1,x));
  const mix=(a,b,u)=>a+(b-a)*u;
  function smooth(x,a,b){const u=unit((x-a)/(b-a));return u*u*(3-2*u);}
  const windowed=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d));
  function rand(i){
    i=imul(i^(i>>>16),0x7feb352d);
    i=imul(i^(i>>>15),0x846ca68b);
    return ((i^(i>>>16))>>>0)/4294967296;
  }
  // A continuous grain field for submerged planes. Flecks sample a second
  // part of the tile at a different speed from the longer submerged bands.
  const tile=new Float32Array(128*128);
  for(let j=0,k=0;j<128;j++)for(let i=0;i<128;i++,k++){
    const u=i*PI/64,v=j*PI/64;
    tile[k]=unit(.48+.19*sin(5*u+3*v+2*sin(3*v-u))+.15*cos(4*u-7*v)+
      .11*sin(9*u+v+cos(8*v))+.12*cos(6*u-15*v)+.17*(rand(k)-.5));
  }
  const grain=(x,y)=>tile[(floor(x)&127)+((floor(y)&127)<<7)];
  // Pixel canvas centered on the corrected trough. Use compact runs in
  // the headless viewer and a single cropped upload per pass on the street.
  const swatches=['142b4e','173775','1249a2','0b60c2','1474de','188ee9','2fa8ef',
    '4bc7f2','55ddf2','81ebfa','a6f9ff','ccffff','f6ffff','648ebc','3977ae'];
  const colors=swatches.map(h=>parseInt(h.slice(4)+h.slice(2,4)+h.slice(0,2),16));
  const W=192,H=216,X=96,Y=126,ink=new Uint32Array(W*H),styles=new Map();
  let left=W,right=-1,top=H,bottom=-1,canvas,pixels;
  function reset(){
    if(left<=right)ink.fill(0,top*W,(bottom+1)*W);
    left=W;right=-1;top=H;bottom=-1;
  }
  function put(x,y,tone,a){
    if(a<.035)return;
    x=round(x)+X;y=round(y)+Y;
    if(x<0||x>=W||y<0||y>=H)return;
    ink[y*W+x]=colors[tone]|(round(unit(a)*31)*8<<24);
    left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);
  }
  function bead(x,y,r,tone,a){
    if(r<.34)return;
    if(r<.9){put(x,y,tone,a);return;}
    const m=floor(r);
    for(let j=-m;j<=m;j++){
      const w=round(sqrt(r*r-j*j)-.35);
      for(let i=-w;i<=w;i++)put(x+i,y+j,tone,a);
    }
  }
  function print(c,f){
    if(left>right)return;
    const x=round(f.mid.x)-X,y=round(f.mid.y)-Y,w=right-left+1,h=bottom-top+1;
    if(!globalThis.OffscreenCanvas){
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;){
        const n=ink[j*W+i];
        let b=i+1;while(b<=right && ink[j*W+b]===n)b++;
        if(n){
          if(!styles.has(n))styles.set(n,'rgba('+(n&255)+','+(n>>8&255)+','+(n>>16&255)+','+(n>>>24)/255+')');
          c.fillStyle=styles.get(n);c.fillRect(x+i,y+j,b-i,1);
        }
        i=b;
      }
      return;
    }
    canvas??=new OffscreenCanvas(W,H);
    const g=canvas.getContext('2d');
    pixels??=g.createImageData(W,H);
    new Uint32Array(pixels.data.buffer).set(ink.subarray(top*W,(bottom+1)*W),top*W);
    g.putImageData(pixels,0,0,left,top,w,h);
    c.imageSmoothingEnabled=false;
    c.drawImage(canvas,left,top,w,h,x+left,y+top,w,h);
  }

  // Each radial sample starts at the same center as gatherDisc. If a wall
  // seals the first leg the caster still rakes the puddle at their foot.
  function space(p,s){
    const q=s.sequence,{t}=q,space=A.direction.space(p,q);
    const root=space.root(min(t,anchor)),dx=q.dx??1,dy=q.dy??0;
    const mid={x:root.x+dx*zone.along,y:root.y+dy*zone.along};
    const trace=(a,b)=>q.live && s.map && A.street.trace(s,a,b,plan.contact);
    const blocked=!!trace(root,mid);
    const local=p=>({x:p.x-mid.x,y:p.y-mid.y});
    const at=(a,b,z=0)=>({x:dx*a-dy*b,y:dy*a+dx*b-z});
    // The unobstructed street needs no ray fan. Bounds and prop tests use
    // the same coordinates as trace. Keep the first leg checked above.
    const {bounds,props}=s.map||{};
    const clip=!blocked && q.live && bounds && (mid.x-68<bounds.x || mid.x+68>bounds.x+bounds.w ||
      mid.y-68<bounds.y || mid.y+68>bounds.y+bounds.h ||
      props.some(b=>b.x<=mid.x+68 && b.x+b.w>=mid.x-68 && b.y<=mid.y+68 && b.y+b.h>=mid.y-68));
    const limits=clip ? new Float32Array(128):null;
    if(clip){
      for(let j=0;j<128;j++){
        const a=PI*j/64,to={x:mid.x+68*cos(a),y:mid.y+68*sin(a)};
        const w=trace(mid,to);
        limits[j]=w?max(0,w.distance-.55):68;
      }
    }
    const limit=a=>limits?limits[round(a*64/PI)&127]:68;
    const clear=clip?(x,y)=>x*x+y*y<limit(atan2(y,x))**2:()=>!blocked;
    return {q,p,s,t,dx,dy,mid,root,space,blocked,local,at,limit,clear};
  }

  // Rills fill in order under the stopping sole, the raking hand and its
  // far bank. The first small pockets retain their own torn menisci.
  const pans=[[-20,3,11,0],[-34,-5,8,1],[-4,8,10,2],[-7,-15,9,3],
    [19,-19,10,4],[26,5,10,5],[2,29,12,5],[-28,21,10,4]];
  function pools(f){
    const {t,dx,dy,root,mid,blocked}=f,age=t-join;
    if(age<=0||age>=26)return;
    const level=1-smooth(age,12,26);
    for(const [a,b,r,lag] of pans){
      const size=r*smooth(age,lag,lag+6);
      if(size<.4 || (blocked && a>-16))continue;
      const p=f.at(a,b),m=round(size+2);
      for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){
        const u=p.x+x,v=p.y+y,w=grain(u*1.1,v*2.6);
        const d=size-hypot(dx*x+dy*y,1.43*(dx*y-dy*x))+1.85*(w-.5);
        if(d<=0)continue;
        if(blocked ? A.street.trace(f.s,root,{x:u+mid.x,y:v+mid.y},plan.contact) : !f.clear(u,v))continue;
        const neck=grain(u*.62+age*2,v*2.4-age*.5);
        put(u,v,d<1.1?(w>.48?10:13):neck>.8?8:floor(2+5*neck),level*(d<1?.65:.46));
      }
    }
  }

  // Draw the street film in the actual contact plane. Its dry edge stays
  // behind as two diagonal channels drain toward the hand. A separate
  // pressure patch at the center is brightest on the three active ticks.
  function floorWater(f,film,pressure){
    const {t,dx,dy}=f;
    if(t<=40||f.blocked)return;
    const age=t-gather.from,meet=smooth(age,0,20),out=smooth(t,64,92);
    const spread=smooth(t,40,47),wetted=windowed(t,40,49,84,end),extent=gather.radius;
    const strike=windowed(t,59,contact,zone.until,72);
    const radius=max(pressure?zone.reach:0,film?round(extent*(.32+.68*spread)-8*out+1):0);
    if(wetted<.05&&!pressure)return;
    for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
      const d=sqrt(x*x+y*y);
      if(d>radius||!f.clear(x,y))continue;
      const a=dx*x+dy*y,b=dx*y-dy*x;
      const grain0=grain(a*.71,b*1.61),u=a+.41*b,v=b-.31*a;
      const n=grain(u*.57+7*grain0,v*1.27);
      // Broad rear bend and a narrower foreground fan. The forks remain
      // stationary on the paving while their glints run into the seam.
      const swerve=u+5.8*sin(v*.115+.7)+3.2*sin(v*.19)-4.8*n;
      const channel=1-smooth(abs(swerve),v<0?12:7,v<0?33:26);
      const fork=1-smooth(abs(v+.28*u+4.1*sin(.15*u)),2,13);
      const stream=max(channel,.8*fork),bar=grain(.28*u,.48*v+31);
      const flank=(1-stream)*(10+13*bar),retreat=out*(8+22*(1-stream));
      const rim=extent*(.32+.68*spread)-d-flank-7*(1-n)-1.5*grain0-retreat;
      if(rim<=0&&(!pressure||d>zone.reach))continue;
      const flow=grain(d*1.18+age*3.2+grain0*2,swerve*1.43+2*sin(.18*v)+age*.17);
      if(film && rim>0){
        const width=(1-out)*(extent-36*meet+10*stream);
        const wet=smooth(width-d+n*9-6*bar,-3,6),fill=wetted*spread;
        const tear=smooth(bar+.55*n,.28+.36*out,.49+.37*out);
        const shard=grain(.38*d+1.9*age+2*bar,2.3*swerve+.32*age);
        let tone=flow>.82&&shard>.41?9:floor(1+4*flow+n+stream);
        let opacity=.21+.21*stream+.13*flow;
        if(wet<.22){tone=grain0>.71?13:0;opacity=.2+.18*n;}
        else if(rim<1.58 && n>.43){tone=9;opacity=.61;}
        else if(shard>.81 && flow>.57 && stream>.36){tone=10;opacity=.64;}
        put(x,y,tone,fill*opacity*(.56+.44*wet)*max(wet,tear)*(1-smooth(t,87+24*n,108+23*n)));
      }
      if(pressure && d<=zone.reach){
        const lip=d>zone.reach-1-3*n;
        const streak=grain(a*.61+4*sin(v*.2)+age,b*1.65-.75*age);
        const tip=lip && (n+flow>1.18 || abs(swerve)<8);
        put(x,y,tip?(flow>.44?10:7):floor(3+4*streak+2*flow),strike*(tip?.79:.47+.3*flow));
      }
    }
  }

  // Each bank has its own inclination, phase and breaking length. The
  // darker tongue under a lip folds back under the falling water. Local
  // heights diminish toward the camera, keeping the fighter's face clear.
  const banks=[
    [-1.19,1.13,0,28,.42],[1.94,1.05,2.3,19,.63],[.25,.57,3.5,12,.28]
  ];
  function bank(f,idx,u){
    const [axis,span,lag,high,peak]=banks[idx],{t,dx,dy}=f;
    const lean=smooth(t,43,65),k=u*2-1;
    const angle=axis+span*k+.44*(1-lean)+.13*sin(u*7+idx);
    const x=dx*cos(angle)-dy*sin(angle),y=dy*cos(angle)+dx*sin(angle);
    const limit=f.limit(atan2(y,x)),grain0=grain(u*114,t*1.3+idx*17);
    const shift=lag+3.9*k*k+2.1*sin(7*u+idx)-1.4;
    const age=t-shift,run=unit((age-42)/22),breakAt=smooth(age,57,69);
    const far=1-smooth(y,-.22,.6);
    // Unequal concave shores, separated by a long dry notch on the
    // fighter's side. Only the thin far tributary crosses the other gap.
    const shore=48-15*k*k+4.8*sin(9*u+idx*2)+(idx===2?-8:0);
    const tip=shore*(1-run*(.48+.52*run))+4.5*run+3*k+1.4*(grain0-.5);
    const size=windowed(age,40,51,64,78)*smooth(limit-tip,-1,9)*
      smooth(1-abs(k),0,.31);
    const hump=1/(1+12*(u-peak)**2);
    const h=high*(.25+.8*hump)*(.79+.31*grain0)*size*(.46+.6*far);
    return {x,y,tip,limit,h,size,breakAt,age};
  }
  function breaker(f,front,body,foam){
    if(f.blocked||f.t<39||f.t>=84)return;
    for(let i=0;i<banks.length;i++){
      const count=i===2?66:139;
      for(let j=0;j<=count;j++){
        const w=bank(f,i,j/count);
        const {x,y,h,tip,size,age,breakAt,limit}=w;
        if((y>.16)!==front || size<.02)continue;
        const tuck=smooth(age,48,63),thin=1-breakAt;
        const spine=tip+5.6*size+2*tuck;
        const tints=grain(j*.52,f.t*.52);
        // Distance from the trough, elevation and flow coordinate. The
        // third and fourth sections wrap under the crest as it pitches in.
        const profile=[[spine+13*size,0,0],[spine+6*size,.31*h,.21],
          [spine+3*size,.78*h,.43],[spine,.99*h,.59],
          [spine-(3+4*tuck)*size,(1-.69*breakAt)*h,.71],
          [spine-(4+4*tuck)*size,.66*h*thin,.79],
          [spine-2*size,.53*h*thin,.87],[tip+3*size,.11*h,.96],[tip,0,1]];
        for(let m=1;m<profile.length;m++){
          const [r,z,q]=profile[m-1],[r1,z1,q1]=profile[m];
          const steps=1+round(1.4*(abs(r1-r)+abs(z1-z)));
          for(let k=0;k<steps;k++){
            const v=k/steps,d=mix(r,r1,v);
            if(d>limit||d<0)continue;
            const l=mix(q,q1,v),height=mix(z,z1,v);
            const flow=grain(1.03*j+2*tints,39*l-age*1.93);
            const cell=grain(j*1.58+f.t*.35,68*l-age*2.8);
            const rim=1-smooth(abs(l-.68-.07*flow),.03,.135+.12*breakAt);
            const froth=rim*(cell+.52)+.43*flow+.26*breakAt;
            const white=foam && froth>1.14;
            if(!body&&!white)continue;
            const shade=l>.78?1.6:2.3;
            const tone=white?min(12,round(9+3*cell+rim)):floor(shade+4*flow+2*tints+1.7*rim);
            const opacity=size*(white?.96:.48+.24*flow+.11*rim);
            put(x*d,y*d-height,tone,opacity);
          }
        }
      }
    }
  }

  // Dip at the reach-limited hand, trail both the forearm and the planted
  // shoe. The streaks briefly keep the last immersion point as it lifts.
  function rake(f,front){
    const {p,q,t,local}=f;
    if(q.detached || t<38||t>64)return;
    const joints=A.performance.joints(p,q),hand=local(joints.rh),foot=local(joints.rf);
    const g=windowed(t,38,43,53,61);
    for(const [n,point] of [foot,hand].entries()){
      const level=n?g:windowed(t,37,42,57,64);
      for(let i=0;i<19;i++){
        const u=i/18,a=PI*(front?u:-u),w=grain(i*3,t*1.3);
        const x=point.x+(6+w)*cos(a),y=point.y+3.4*sin(a);
        const h=level*(1.8+3.4*w+1.4*n);
        for(let j=0;j<h;j++)bead(x,y-j,1.1,j+1>h?10:floor(3+4*w),level*.7);
      }
    }
    if(g<.04)return;
    const grip=A.performance.grip(p,q,1);
    if(front!==grip.front)return;
    for(let i=0;i<=17;i++){
      const u=i/17,age=t-u*5;
      const prev=f.space.root(age);
      const pt=local(A.performance.hand(prev,{...q,t:age}));
      bead(pt.x,pt.y+2.7*u,2.2-u*1.7,u>.78?9:5,g*(1-.57*u));
      put(pt.x,pt.y-1+2*u,10,g*(1-u));
    }
  }

  // The two ledges strike one another. Short boiling ridges buckle up
  // along the diagonal seam. The tallest tongue is behind the target.
  function seam(f,front){
    const {t}=f;
    if(t<=56||t>=89||f.blocked)return;
    for(let a=-22;a<=22;a+=.52){
      const u=a/22,b=3.7*sin(a*.18)-.52*a,base=f.at(a,b);
      if(!f.clear(base.x,base.y) || (base.y>1)!==front)continue;
      const age=t-1.3*sin(a*.19)-2.5*u*u;
      const rise=windowed(age,57,65,66,85)*(1-u*u);
      const n=grain(a*2.15,age*.52);
      const h=(front?14:32)*rise*(.61+.53*n);
      for(let j=0;j<=h;j+=.61){
        const v=j/(h+.1),churn=grain(1.29*a+2.6*v,1.34*j-3.2*age);
        const b1=b+rise*(5.2*v*v-1.8*sin(PI*v));
        const p=f.at(a+2.3*v*v,b1,j);
        const rim=v>.8+.14*churn;
        bead(p.x,p.y,1.16-.55*v,rim?11+round(churn):floor(2+4*churn+3*v),rise*(rim?.94:.48+.33*churn));
      }
    }
  }

  // Sample the birth frames, never the recovering body. Crests shed a
  // few long drops before impact, then the compressed center spits up.
  function spray(f,front){
    if(f.blocked||f.t<=49||f.t>=100)return;
    for(let i=0;i<34;i++){
      const j=i*11,fromLip=i<20,born=fromLip?48+12*rand(j+1):62+5*rand(j+1);
      const age=f.t-born;
      if(age<0||age>33)continue;
      const w=bank({...f,t:born},i%2,.18+.65*rand(j+3));
      const d=fromLip?w.tip:4+8*rand(j+2),side=(rand(j+4)-.5)*1.32;
      const vx=w.x*(fromLip?-1.14:.64)-w.y*side;
      const vy=w.y*(fromLip?-1.14:.64)+w.x*side;
      const x=w.x*d+vx*age,y=w.y*d+vy*age;
      if((y>0)!==front||!f.clear(x,y)||w.size<.1)continue;
      const vel=(fromLip?.3:1.2)+1.56*rand(j+6);
      for(let k=0;k<5;k++){
        const u=age-k*.48,z=(fromLip?w.h:9)+u*(vel-.115*u);
        if(u<0||z<0)continue;
        const alpha=(1-k*.15)*(1-smooth(age,16,32));
        bead(w.x*d+u*vx,w.y*d+u*vy-z,(1.46-.2*k)*(.76+.54*rand(j+8)),k===0?12:9-k,alpha);
      }
    }
  }

  // The water at a shin is evidence of physical contact. Incoming wakes
  // come from real gathered centers. The short float ends on interruption.
  function riders(f,front,pull,ride){
    const {q,s,t,local}=f;
    const trial=!q.live && s.targets[0];
    function cuff(p,z,tug,level){
      const angle=atan2(p.y,p.x);
      for(let j=-11;j<=11;j++){
        const u=j/11,k=1-u*u;
        const n=grain(u*13+t*1.7,p.x+3.5*u);
        const spread=(tug?14:9)*k;
        const x=p.x+cos(angle)*spread-sin(angle)*u*9;
        const y=p.y+sin(angle)*spread+cos(angle)*u*9;
        if((y>p.y)!==front||!f.clear(x,y))continue;
        const h=k*(tug?3+3*n:5+z+7*n);
        for(let i=0;i<h;i++){
          const v=i/h;
          bead(x,y-i,1.19,v>.76?10:floor(4+4*n),level*(.68+.18*v));
        }
      }
    }
    if(pull&&t>=gather.from&&t<contact){
      for(const a of trial?[trial]:q.gather?.targets||[])cuff(local(a),0,true,.79);
    }
    if(!ride||t<contact)return;
    for(const hit of trial?[{targetId:trial.id,at:contact}]:q.hits||[]){
      const a=s.targets.find(b=>b.id===hit.targetId),age=t-hit.at;
      if(!a||age<0||age>=36||(!trial && a.reaction?.carry?.castId!==q.castId))continue;
      cuff(local(A.projected(a)),a.z||0,false,1-smooth(age,17,36));
    }
  }

  function draw(c,p,s,front,on){
    const {t}=s.sequence;
    if(t<=join||t>=end)return;
    const f=space(p,s);
    reset();
    if(!front){
      if(on('ut-pans'))pools(f);
      const film=on('ut-film'),press=on('ut-seam') && t>59 && t<72;
      if(film||press)floorWater(f,film,press);
    }
    const face=on('ut-banks'),foam=on('ut-foam');
    if(face||foam)breaker(f,front,face,foam);
    if(on('ut-seam'))seam(f,front);
    if(on('ut-rake'))rake(f,front);
    if(on('ut-spray'))spray(f,front);
    riders(f,front,on('ut-pull'),on('ut-ride'));
    c.save();
    try{print(c,f);}finally{c.restore();}
  }
  A.arts[id]={
    id,title:'扣腕合潮',kind:'combo',element:'E-03',tier:3,ready:1798499700005,
    source:'Arena/samples/undertow.js',
    idea:'抢步出拳，翻掌抄过脚边的浅水。两股水流斜着拽回两侧的对手，扣腕一提，浪脊在拳前合拢，把挤到一处的人托离地面。',
    scale:'水系三阶。想拉开距离，打完直拳就收手。接引潮会把近敌拽回身前，趁他们浮起时能再补一拳。身后留不出退路时要小心。',
    poseNote:'右脚刹住冲势，打出直拳。压肩坐胯，右手贴着水面往回捋，左臂横开配重。脚跟压实，拧腰翻腕，把浪头挑到身前。',
    inputSources:[{key:1,branch:'rush',detail:'横冲选定落脚处'},
      {key:2,branch:'punch',detail:'前脚扎稳，直拳逼开近敌'},
      {key:3,ability:'tidecall',detail:'俯身抄水，扣腕把两股潮拉到拳前'}],
    plan,study,poses,react,draw,
    layers:[{id:'ut-banks',name:'双股逆流',at:54},{id:'ut-pans',name:'碎洼起水',at:42},
      {id:'ut-rake',name:'手足掠水',at:47},{id:'ut-film',name:'浅滩退水',at:57},
      {id:'ut-foam',name:'浪唇卷白',at:55},{id:'ut-pull',name:'曳足水纹',at:55},
      {id:'ut-seam',name:'交潮拍合',at:66},{id:'ut-spray',name:'碎珠腾落',at:68},
      {id:'ut-ride',name:'托身浅涌',at:75}]
  };
})();
