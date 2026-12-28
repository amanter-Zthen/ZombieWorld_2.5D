// E-03 water. Two studies share one tide: `tidecall`
// releases it down the street, `tide` rides the same water.
//
// Provisional water convention. It stays local to this file until the creator
// has judged it in motion.
// Material
//   1. Water is blue. Depth is cobalt, the body azure, a thin crest pale blue
//      with a near-white rim. The hue drifts a few degrees only: towards sky
//      blue on thin, lit or turning edges, towards a softer cobalt in a thick
//      roll. A film stays translucent over the road.
//   2. Foam marks trapped air only: a thin line on the crest, the fringe of
//      the lip, the toe and an impact. The face of the wave stays clear.
//   3. The current runs from the tail up the back and over the lip. Its
//      streaks bend with that path. Every loose drop keeps world time.
//   4. The road keeps what the wave leaves. Wet ground spreads sideways under
//      the base, stays in street coordinates, breaks into patches and soaks
//      away from the oldest end. It never fades out as one picture.
// Motion
//   5. The wave leads and has its own track. A long low shoulder arrives first,
//      then the face steepens, the crest tops out, the lip throws and the
//      broken water runs on lower and longer. These never peak together.
//   6. Overlapping shoulders are the same wave at neighbouring moments, so the
//      break peels across it. The main body stays behind the figures.
//   7. A supported foot reads the surface under it. The body follows a little
//      late, bends twice (as the water arrives, before the strike) and is
//      fastest downwards at contact. The crest passes the rider afterwards.
//
// The revised street ride uses risen, trialPoses and the moving water below.
// Keep frontAt and the original study intact for earlier recordings.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const arts=A.arts??={};
  const {sin,cos,PI,exp,min,max,floor,ceil,abs,sqrt,hypot,imul}=Math;
  const clamp=u=>max(0,min(1,u));
  const mix=(a,b,u)=>a+(b-a)*u;
  function ramp(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
  // The rehearsal clock's own root curve: [frame, value, optional tangent].
  function along(keys,t){
    if(t<=keys[0][0])return keys[0][1];
    for(let i=1;i<keys.length;i++){
      const [b,y,q=0]=keys[i];
      if(t>b)continue;
      const [a,x,p=0]=keys[i-1],n=b-a,u=(t-a)/n,v=1-u;
      return x+(y-x)*u*u*(3-2*u)+n*u*v*(v*p-u*q);
    }
    return keys.at(-1)[1];
  }

  // M-0005 supplies the opening half at the street's native 120 Hz. Keep
  // its five preparation ticks, exact end-of-tick travel and midpoint poses.
  const slide=A.motionById('motion.slide'),start=48,half=slide.duration/2,launch=312;
  const slideX=Array.from({length:half+1},(_,age)=>[start+age,launch+A.motionSample(slide,age).distance]);
  function slidePoses(count=slideX.length){
    return slideX.slice(0,count).map(([t,x],age)=>{
      const elapsed=max(0,age-.5),velocity=age?x-slideX[age-1][1]:0;
      const actor={walk:min(1,velocity/1.4),cycle:(x-launch)*.15,air:false,z:0,vz:0};
      const clip={id:slide.poseId,wind:slide.wind,active:slide.active,duration:slide.duration,age:elapsed};
      const {q}=globalThis.MannequinPoses.sampleBody(actor,clip,age);
      return {t,q};
    });
  }
  // Use fresh key objects in both tracks. The pose compiler writes each
  // track's own interpolation slopes to its keys.
  function opening(ready,key){
    return [
      ready(0),
      key(10,[0,0,14.2],[.29,.04,.04,.08,-1],[11,1,15],[-9,12,18],[5,-5,1],[-5,7,1]),
      key(20,[0,1,12.5],[.56,.1,-.31,-.21,-1],[9,13,10],[-9,15,13],[6,-11,4],[-5,15,1]),
      key(28,[0,1,10.7],[.58,.12,-.6,-.28,-1],[8,16,8],[-8,8,15],[6,-6,1],[-5,12,5]),
      key(37,[0,0,14.5],[.17,-.08,-.32,.04],[10,12,21],[-7,1,22],[5,2,4],[-5,-4,1]),
      key(44,[0,0,16.7],[.05,0,-.03,0],[8,5,19],[-8,3,18],[5,5,1],[-5,-5,1])
    ];
  }
  const gatherX=[[0,326],[9,325],[22,318,-.72],[38,launch]];

  // ---------------------------------------------------------------- swell
  // Both studies read this line up to `split`. The palm leaves the water near
  // 60; a slide reaches the same crest at the same moment.
  const split=62;
  const released=[[44,322],[52,328,.6],[56,335,2.6],[split,358,4.6]];
  const lowTide=t=>3+11*ramp(t,48,64);
  // The ridden wave has its own position, height, face and lip, each on its own
  // timing. It drops behind the slide, catches the rider from the back, slows as
  // it stands up, then throws forward and runs past.
  const contact=113,settled=198,end=222;
  const crestX=[...released,[68,377,2.7],[74,389.4,2],[80,402.3,2.5],[86,417.9,2.55],[92,431.2,1.85],
    [98,439.6,.95],[104,443.4,.45],[109,445.4,.5],[contact,447.9,.95],[120,457.6,1.75],[128,469.4,1.2],
    [140,479.5,.6],[158,486,.15],[172,487]];
  const crestH=[[split,lowTide(split),.45],[70,16,.45],[76,20.6,1.2],[82,29.4,1.6],[88,38,1.2],[94,43.8,.75],
    [100,47.2,.32],[105,47.3,-.35],[contact,41,-1.3],[120,30.5,-1.6],[128,19.5,-1.1],[140,10,-.55],[156,3,-.3],[170,0]];
  function swell(t){
    const x=along(crestX,t),after=t-contact;
    return {
      x,h:t<split?lowTide(t):along(crestH,t),back:26+46*ramp(t,52,76)+28*ramp(t,72,98),
      // An unbroken shoulder reaches ahead of the crest. It shortens against the
      // target, steepens and lets go of the road as the lip forms.
      face:ramp(t,split,72)*(1-ramp(t,90,105)),reach:max(12,min(27,450-x)),
      toe:after<0?min(9-2*ramp(t,64,80),447-x):mix(447-x,14,ramp(after,0,12)),
      lip:(8+5*ramp(t,56,72)+13*ramp(t,90,106))*(1+.55*ramp(t,104,118)),
      plunge:max(.74*(1-ramp(t,split,70)),ramp(t,106,119)),
      wide:.55+.3*ramp(t,52,70)+.3*ramp(t,74,98),fan:.4+.15*ramp(t,74,96),
      drain:ramp(after,22,60),air:.4+.6*ramp(t,56,70)
    };
  }
  const knot=(p,k,u,j)=>{
    const a=p[max(0,k-1)][j],b=p[k][j],c=p[k+1][j],d=p[min(p.length-1,k+2)][j];
    return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
  };
  // The outer line of a wave: tail, back, crest, then a lip or a full shoulder.
  function outline(h,b,l,g,f=0,r=0,full=0){
    const p=[[-b,0],[-.76*b,.05*h],[-.55*b,.17*h],[-.39*b,.42*h],[-.25*b,.75*h],[-.09*b,.97*h],
      [.36*l,(1-.1*g)*h],[.78*l,(.86-.34*g)*h],[l,(.6-.56*g)*h]];
    if(f)[[mix(.27,.3,full)*r,mix(.87,.94,full)*h],[mix(.57,.63,full)*r,mix(.34,.55,full)*h],[r,0]].forEach(([x,y],i)=>{const q=p[6+i];q[0]=mix(q[0],x,f);q[1]=mix(q[1],y,f);});
    return p;
  }
  // Height of the water under a street x, 0 on open road.
  function surface(q,x){
    const p=outline(q.h,q.back,q.lip,q.plunge,q.face,q.reach,q.full),n=p.length-1,u=x-q.x;
    let top=0,a,b;
    for(let i=0;i<=64;i++){
      const g=i/64*n,k=min(n-1,floor(g)),c=knot(p,k,g-k,0),d=knot(p,k,g-k,1);
      if(i && (a-u)*(c-u)<=0 && a!==c)top=max(top,b+(d-b)*(u-a)/(c-a));
      a=c;b=d;
    }
    return top;
  }
  // Candidate ride. The same crest line and reach stay low until the rear foot
  // has found the water, then a fuller shoulder lifts it a little higher.
  const crestUp=[[split,lowTide(split),.45],[70,15.6,.3],[74,17.6,.8],[78,22.6,1.75],[82,31,2.2],[86,39.4,1.95],
    [90,46,1.35],[94,50.2,.8],[99,52.6,.15],[104,51,-.75],[contact,41,-1.3]];
  function risen(t){
    const q=swell(t);
    return t<=split||t>=contact?q:{...q,h:along(crestUp,t),full:ramp(t,72,84)};
  }

  // The slide's speed bleeds off gradually while the wave arrives from behind.
  const rootX=[...gatherX,...slideX,
    [68,392.42,2.03],[74,402.6,1.55],[80,411,1.35],[86,419.8,1.6],[92,429.6,1.6],[98,438,1.2],
    [105,444.6,.8],[contact,450.4,.95],[121,457,.7],[132,464,.6],[146,471,.35],[160,474.6,.12],[172,475.5],[end,475.5]];
  // On the wave the root takes its height from the water, a moment late.
  const carried=t=>[0,1,2,3,4].reduce((s,i)=>s+surface(swell(t-i),along(rootX,t-i)+1),0)/5*ramp(t,66,80);
  const ride=Array.from({length:16},(_,i)=>70+2*i).map(t=>[t,carried(t),(carried(t+1)-carried(t-1))/2]);
  const study={
    join:84,contact,peak:116,end,hold:2,decisionSpan:[66,76],
    inputs:[[1,'引潮',0],[2,'位移',start],[3,'跳跃',76]],
    beats:[[0,'引潮'],[12,'积水'],[27,'汇流'],[start,'滑步'],[58,'贴水滑行'],[67,'收腿'],
      [76,'屈膝迎浪'],[83,'浪肩托起'],[93,'踏浪前行'],[102,'翻脚'],[contact,'下踏命中'],
      [116,'浪尖倾落'],[128,'急流冲开'],[142,'随浪滑落'],[156,'落地'],[174,'水痕退去'],[settled,'站定']],
    x:rootX,
    z:[[0,0],[68,0],...ride,[105,46,-.45],[contact,34,-2.9],[117,25,-1.6],[123,18.5,-.8],[132,12.3,-.65],
      [146,3.4,-.5],[156,0],[end,0]],
    response:{push:88,span:56,lift:13,hang:45},dust:[]
  };
  // The downward tap loads the spring. The travelling bore then takes
  // the base downstream, with a short plane across the surface and a skid.
  function swept(age){
    return 14*ramp(age,0,7)+60*ramp(age,2,34)+14*ramp(age,24,59);
  }
  function react(age,base){
    return {
      x:base.x+swept(age),z:13*ramp(age,4,17)*(1-ramp(age,23,45)),
      roll:.45*pulse(age,6,17,27,42),flash:max(0,20-1.7*age),
      stun:max(0,46-age),recover:14*pulse(age,40,46,47,62)
    };
  }
  arts.tide={
    id:'tide',title:'踏浪翻踢',tier:3,element:'E-03',kind:'combo',ready:1798313092170,
    idea:'引水成洼，贴着送出的潮头滑入。潮水在脚下拱起成浪，把人托高前送，顺势翻脚下踏。浪头随脚砸落，急流把对手冲走。',
    scale:'引潮接位移，滑步后半段蓄势，跳跃时由浪肩托起。三步接空中下踏，按水系 K3 设计。',
    poseNote:'沿用 BODY-001 和下铲 M-0005 的前半段。新编收腿踏浪、展臂稳身、翻脚下压和随浪落地。',
    study,react,
    layers:[
      {id:'tide-breaker',name:'托身涌浪',at:98},
      {id:'tide-scoop',name:'浅洼汇流',at:32},
      {id:'tide-wake',name:'滑步水痕',at:63},
      {id:'tide-heel',name:'踏水飞溅',at:121},
      {id:'tide-foam',name:'浪尖飞沫',at:106},
      {id:'tide-splash',name:'分流冲刷',at:137}
    ],
    poses:({ready,key})=>{
      // A planted sole: [across, forward, height of the water under it]. The far
      // one sits a little deeper, since the camera tilt already lifts it.
      const on=(t,a,f,up=0)=>[a,f,surface(swell(t),along(study.x,t)+f)-along(study.z,t)+(a<0?-1:1)+up];
      return [
        ...opening(ready,key),...slidePoses(),
        // Fold the far leg in, step onto the shoulder and sink as it arrives.
        key(70,[0,1,5.6],[-.66,-.07,.12,.08,1,1],[10,3,14],[-8,-12,3],[4,18,2],[-5,4,1]),
        key(74,[0,2,6],[.04,-.15,.02,.04,0],[10,12,12],[-9,-10,5],on(74,5,14),on(74,-5,-4)),
        key(78,[0,3,5.6],[.62,-.15,-.3,-.12,-2],[9,16,8],[-8,-11,8],on(78,6,11),on(78,-5,-8)),
        // The push runs from the rear foot through the hips to the shoulders.
        key(84,[0,3.5,7],[.82,.02,-.56,-.36,-3],[7,16,13],[-9,-10,14],on(84,6,9),on(84,-5,-10)),
        key(90,[0,2.4,9.8],[.54,.15,-.86,-.54,-1],[6,16,23],[-8,-15,19],on(90,6,8),on(90,-5,-10)),
        key(96,[0,.2,12.7],[.17,.15,-1,-.63,1],[6,18,30],[-7,-17,26],on(96,6,7),on(96,-5,-10)),
        // Second bend under the crest. The front knee comes up as the hips turn.
        key(101,[0,-1,9.8],[.32,-.05,-.68,-.46,0],[10,12,31],[-9,-10,27],on(101,6,7,4),on(101,-5,-9)),
        key(106,[1,-.6,11.2],[.2,-.15,-.16,-.42,0],[11,-3,33],[-7,11,26],[6,13,11],on(106,-5,-9)),
        key(110,[0,.8,13.2],[.15,-.07,.34,-.44,-1],[10,-11,27],[-8,15,23],[6,17,5],on(110,-5,-9)),
        key(contact,[0,2.4,13],[.24,.06,.62,-.42,-1],[9,-13,21],[-8,15,20],[5,12,-1.5],[-5,-9,7]),
        key(116,[0,3.4,10.6],[.5,.12,.68,-.36,-2],[9,-10,15],[-6,18,19],[5,10.5,0],[-6,-9,5]),
        key(121,[0,4,8.2],[.74,.16,.4,-.12,-2],[10,1,10],[-5,19,16],[5,8,1],[-6,-10,2]),
        key(130,[0,2,10.2],[.54,.05,-.1,-.2,-1],[9,12,13],[-9,4,20],[5,10,1],[-6,-11,1]),
        key(141,[0,1,12.8],[.29,.09,-.56,-.38],[7,17,22],[-8,-10,20],[5,10,1],[-5,-11,1]),
        key(151,[0,1,11.9],[.4,.04,-.36,-.28,-1],[8,15,17],[-9,1,19],[5,9,1],[-5,-10,1]),
        key(157,[0,2,9.2],[.67,.13,-.12,-.28,-2],[9,12,11],[-8,10,16],[5,7,1],[-5,-12,1]),
        key(166,[0,1,12.8],[.33,.06,.07,.11,-1],[8,8,18],[-7,12,21],[5,6,1],[-5,-10,2]),
        key(178,[0,-1,15.4],[.09,0,.21,.2],[9,3,19],[-6,11,25],[5,1,5],[-5,6,1]),
        key(188,[0,0,16.1],[.1,0,.24,.22],[8,4,20],[-6,10,24]),
        ready(settled),ready(end)
      ];
    },
    // Candidate stance. The rear foot stays where the slide put it while the hips
    // rise over it. Every height is measured from the water under both soles, so
    // body and wave gain the same lift. `sink` is how deep a sole presses in.
    trialPoses:({key,original})=>{
      const ride=(t,[side,lead,hip],turn,rh,lh,[ra,rf,rs],[la,lf,ls])=>{
        const q=risen(t),x=along(study.x,t),z=along(study.z,t);
        const right=surface(q,x+rf)-rs-z,left=surface(q,x+lf)-ls-z,base=(right+left)/2;
        return key(t,[side,lead,base+hip],turn,[rh[0],rh[1],rh[2]+base],[lh[0],lh[1],lh[2]+base],
          [ra,rf,right+1],[la,lf,left-1]);
      };
      const lifted=({t,q})=>{
        const x=along(study.x,t)-9,up=surface(risen(t),x)-surface(swell(t),x);
        for(const i of [2,11,14,17,20])q[i]+=up;
        return {t,q};
      };
      const track=original('tide'),late=track.filter(k=>k.t>100&&k.t<contact).map(lifted);
      return [
        ...track.filter(k=>k.t<=66),
        // The slide folds up over the planted rear foot.
        ride(70,[0,.6,8],[-.52,-.05,.06,.02,1,1],[10,4,15],[-9,-11,6],[4,15,-1],[-5,1.5,3.4]),
        ride(74,[0,.4,10],[-.1,-.06,-.12,-.08,.5,.5],[10,11,16],[-9,-11.5,11],[5,9.5,0],[-5,-4.5,3]),
        ride(78,[0,.2,10.8],[.15,-.05,-.32,-.22,0],[9,15,17.5],[-9,-12.5,15],[5.5,7.2,0],[-5,-7,2.5]),
        // The shoulder arrives. Knees give, the trunk stays over the feet.
        ride(82,[0,.4,9.6],[.29,.01,-.5,-.34,-.8],[8,16,17],[-9,-13.5,17],[6,6.6,.8],[-5,-7.5,1.9]),
        ride(86,[0,.6,9.8],[.33,.07,-.7,-.45,-1],[7,16.5,19.5],[-8.5,-14.5,18.5],[6,6.5,1],[-5,-7.6,1.6]),
        ride(91,[0,.4,11.8],[.24,.12,-.9,-.56,-.4],[6,17,24],[-8,-16,21],[6,6.4,1],[-5,-7.8,1.2]),
        ride(96,[0,0,13.4],[.13,.13,-1,-.62,.6],[6,18,29.5],[-7,-17,25],[6,6.4,.8],[-5,-8.4,1]),
        ...late,...track.filter(k=>k.t>=contact)
      ];
    },
    draw
  };

  // The solo shares the scoop, the turn and the first dozen ticks of moving
  // water. Without a body to carry, the tide stays low and quick, runs on
  // alone and takes the target with it. The caster is back in guard by 100.
  const hit=80,soloEnd=172;
  const soloStudy={
    join:56,contact:hit,peak:86,end:soloEnd,hold:2,focus:[45,50,55,61,.5],
    inputs:[[1,'引潮',0]],
    beats:[[0,'引潮'],[12,'积水'],[27,'汇流'],[start,'蓄势'],[56,'送潮'],[68,'收势'],
      [hit,'潮头撞上'],[92,'推着冲走'],[112,'退潮'],[134,'余洼'],[158,'站定']],
    x:[...gatherX,[start,launch],[53,312.6],[60,321,1.5],[67,331,.7],[74,333],[soloEnd,333]],
    z:[[0,0],[soloEnd,0]],response:{push:0,span:48,lift:0,hang:0},dust:[]
  };
  arts.tidecall={
    id:'tidecall',title:'引潮',tier:2,element:'E-03',kind:'single',parent:'tide',ready:1798313092170,
    idea:'几处浅水在脚边连成一片，随手势贴地送出。人很快收势，潮水自己继续向前，把对手冲走，再散成水洼。',
    scale:'水系 K2 单招，出手快。一道低潮只冲前方一线。接位移和跳跃时，人就踏上这同一股潮水。',
    poseNote:'与「踏浪翻踢」共用 BODY-001 的退步引水。单练时踏前一步，低手送潮，随即收回站稳。',
    study:soloStudy,
    react(age,base){
      // The water takes the base first, so the body tips back against the run.
      return {
        x:base.x+17*ramp(age,0,9)+46*ramp(age,3,33)+19*ramp(age,22,58),
        z:6.5*pulse(age,2,11,20,37),roll:-.52*pulse(age,2,12,20,38),
        flash:max(0,13-1.4*age),stun:max(0,42-age),recover:11*pulse(age,35,40,42,56)
      };
    },
    layers:[
      {id:'tide-current',name:'奔涌潮头',at:74},
      {id:'tide-scoop',name:'浅洼汇流',at:32},
      {id:'tide-wake',name:'身后水痕',at:70},
      {id:'tide-bind',name:'冲刷余流',at:104},
      {id:'tide-jet',name:'撞击飞沫',at:90}
    ],
    poses:({ready,key})=>[
      // The next slide sample fixes the same incoming tangent at frame 48.
      // Branch here, before the slide's active movement starts.
      ...opening(ready,key),...slidePoses(2),
      key(53,[1,-2,12.4],[.27,.17,.74,.4,-1],[10,-10,12],[-5,13,24],[5,4.4,1],[-5,-5.6,1]),
      key(57,[0,1,11],[.47,.14,.7,.3,-1],[10,-7,8],[-6,14,25],[5,.8,1],[-6,5,6]),
      key(62,[0,3,11.6],[.7,.05,-.13,-.3,-2],[8,16,7],[-9,5,22],[5,-7.2,1],[-5,14.8,1]),
      key(65,[0,4,11.6],[.8,-.08,-.62,-.5,-3],[5,25,11],[-9,-7,16],[6,-11.9,3],[-5,10.1,1]),
      key(71,[0,3,11.6],[.62,-.13,-.84,-.55,-2],[5,25,18],[-8,-9,16],[6,-15.7,2],[-5,6.3,1]),
      key(79,[0,1,14],[.32,-.06,-.5,-.25,-1],[7,20,22],[-8,-1,19],[6,-15,3],[-5,6,1]),
      key(88,[0,0,15.6],[.13,0,-.02,.05],[8,11,21],[-7,7,23],[5,-9,4],[-5,6,1]),
      key(98,[0,0,16.4],[.08,0,.2,.18],[8,5,20],[-6,10,24]),
      ready(108),ready(soloEnd)
    ],
    draw:drawCall
  };

  // ---------------------------------------------------------------- pigment
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  // Body, from a deep trough to light coming through a thin crest.
  const BODY=['#0b2f78','#0f469f','#1361c6','#1b80e6','#3aa2f8','#72c5ff','#aee2ff','#e4f7ff'].map(rgb);
  // Its two neighbours, a few degrees either side at the same tone. Thin, lit
  // or turning water leans to sky blue, a thick roll to a softer cobalt.
  const AIRY=['#104686','#1562ae','#1a82cf','#27a0ea','#4cbdf8','#84daff','#bbedff','#eafbff'].map(rgb);
  const ROLL=['#1f4396','#285bba','#3176d8','#3c90ef','#5aabfa','#88c8ff','#b8e0ff','#e7f4ff'].map(rgb);
  // Foam is near white with a blue underside, so it has volume.
  const FOAM=['#6fa6df','#b2d9f7','#e6f6ff','#ffffff'].map(rgb);
  const SKY=rgb('#dcf4ff'),DAMP=rgb('#1b569a'),WET=rgb('#0a1f3d');

  // Tileable material noise. `grain` breaks edges and draws streaks, `lace`
  // is the distance to the nearest wall of a foam cell.
  const N=128,grain=new Float32Array(N*N),lace=new Float32Array(N*N);
  function hash(x,y,s){
    let h=imul(x,374761393)^imul(y,668265263)^imul(s,1274126177);
    h=imul(h^(h>>>13),1103515245);
    return ((h^(h>>>16))>>>0)/4294967296;
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let sum=0;
    for(const [n,gain] of [[8,.5],[16,.3],[32,.2]]){
      const u=x*n/N,v=y*n/N,i=floor(u),j=floor(v);
      const a=(u-i)*(u-i)*(3-2*(u-i)),b=(v-j)*(v-j)*(3-2*(v-j)),k=(i+1)%n,l=(j+1)%n;
      sum+=gain*mix(mix(hash(i,j,n),hash(k,j,n),a),mix(hash(i,l,n),hash(k,l,n),a),b);
    }
    grain[y*N+x]=clamp((sum-.5)*1.7+.5);
    const n=10,size=N/n,u=x/size,v=y/size;
    let near=9,next=9;
    for(let j=floor(v)-1;j<=floor(v)+1;j++)for(let i=floor(u)-1;i<=floor(u)+1;i++){
      const a=(i+n)%n,b=(j+n)%n,d=hypot(i+.1+.8*hash(a,b,5)-u,j+.1+.8*hash(a,b,9)-v);
      if(d<near){next=near;near=d;}else if(d<next)next=d;
    }
    lace[y*N+x]=clamp((next-near)*1.35);
  }
  const at=(map,x,y)=>map[(floor(y)&127)<<7 | floor(x)&127];

  // ---------------------------------------------------------------- raster
  // One pixel of water is one pixel of street. The buffers are cleared for
  // every pass, so a seek never sees an earlier frame.
  const W=290,H=152,X=290,Y=122,S=W*H,road=232;
  const BODYPX=1,FOAMPX=2,DAMPPX=3;
  function raster(W,H,X,Y){
    const S=W*H;
    return {W,H,S,X,Y,kind:new Uint8Array(S),tone:new Float32Array(S),deep:new Float32Array(S),
      cast:new Float32Array(S),ink:new Uint32Array(S),mask:new Uint32Array(S)};
  }
  const sheet=raster(W,H,X,Y),{kind,tone,deep,cast}=sheet;
  let street,live;
  function put(x,y,k,t,b,c=0,base=y){
    if(live)return live.plot(x,base,base-y,k,t,b,c);
    const i=floor(x)-X,j=floor(y)-Y;
    if(i<0||i>=W||j<0||j>=H)return;
    const n=j*W+i;
    kind[n]=k;tone[n]=t;deep[n]=b;cast[n]=c;
  }
  const pack=(c,a)=>(floor(a*255)<<24|c[2]<<16|c[1]<<8|c[0])>>>0;
  const tint=[0,0,0];
  function resolve({W,S,kind,tone,deep,cast,ink,mask},start,stop){
    let any=false;
    ink.fill(0);mask.fill(0);
    for(let n=start;n<stop;n++){
      const k=kind[n];
      if(!k)continue;
      any=true;
      const up=n>=W?kind[n-W]:0,down=n<S-W?kind[n+W]:0;
      if(k===DAMPPX){
        ink[n]=tone[n]>=2?pack(SKY,.26):pack(DAMP,.1+.24*tone[n]);
        continue;
      }
      if(k===FOAMPX){
        // Lit from above. A cluster gets a crown and a cool lower edge.
        let i=tone[n]>.62?3:tone[n]>.3?2:1;
        if(up!==FOAMPX)i=min(3,i+1);
        if(down!==FOAMPX)i=max(0,i-2);
        ink[n]=pack(FOAM[i],.97);
        continue;
      }
      const b=deep[n];
      let i=floor(tone[n]*8);
      if(up===FOAMPX)i-=2;
      if(!up||up===DAMPPX)i+=2;
      i=max(0,min(7,i));
      let color=SKY;
      if(tone[n]<2){
        const lean=max(-1,min(1,cast[n])),to=lean<0?ROLL[i]:AIRY[i];
        for(let j=0;j<3;j++)tint[j]=mix(BODY[i][j],to[j],abs(lean));
        color=tint;
      }
      ink[n]=pack(color,min(.96,.34+.62*(1-exp(-2.4*max(0,b)))+(tone[n]>=2?.3:0)));
      mask[n]=0xffffffff;
      // Water sits on the road, with a one-pixel dark edge under it.
      if(!down && n<S-W && !kind[n+W] && b>=0)ink[n+W]=ink[n+W]||pack(WET,.5);
    }
    return any;
  }
  function canvasOf(W,H){
    if(!globalThis.OffscreenCanvas)return;
    const canvas=new OffscreenCanvas(W,H),ctx=canvas.getContext('2d'),data=ctx.createImageData(W,H);
    return {canvas,ctx,data,words:new Uint32Array(data.data.buffer)};
  }
  function present(c,w){
    const pixels=live?street:sheet,{W,H,X,Y,ink,mask}=pixels;
    const top=live?live.top:0,bottom=live?min(H,live.bottom+2):H;
    if(top>=bottom || !resolve(pixels,top*W,bottom*W))return;
    const paint=pixels.paint??=canvasOf(W,H);
    if(!paint){
      // No raster surface, as in Node. Emit the same pixels as short runs.
      for(let n=top*W,S=bottom*W;n<S;){
        const v=ink[n];let e=n+1;
        while(e<S && e%W && ink[e]===v)e++;
        if(v){
          c.fillStyle='rgba('+[v&255,v>>>8&255,v>>>16&255,((v>>>24)/255).toFixed(3)]+')';
          c.fillRect(X+n%W,Y+floor(n/W),e-n,1);
        }
        n=e;
      }
      return;
    }
    c.save();c.imageSmoothingEnabled=false;
    const canvas=c.canvas;
    const left=live?live.left:0,width=live?live.right-left+1:W;
    const putRaster=src=>{
      if(live)src.ctx.putImageData(src.data,0,0,left,top,width,bottom-top);
      else src.ctx.putImageData(src.data,0,0);
    };
    const drawRaster=src=>{
      if(live)c.drawImage(src.canvas,left,top,width,bottom-top,left,top,width,bottom-top);
      else c.drawImage(src.canvas,X,Y);
    };
    if(canvas?.width){
      // Bend whatever this pass covers: the road behind the wave, or the
      // rider's shins behind its near half.
      const lens=pixels.lens??=canvasOf(W,H);
      const transform=live?c.getTransform?.():null;
      const g=lens.ctx,sx=transform?.a??canvas.width/800,sy=transform?.d??canvas.height/450;
      const tx=transform?.e??0,ty=transform?.f??0;
      lens.words.set(mask);
      g.globalCompositeOperation='copy';putRaster(lens);
      g.globalCompositeOperation='source-in';
      paint.ctx.globalCompositeOperation='source-over';
      paint.ctx.clearRect(left,top,width,bottom-top);
      for(let j=top;j<bottom;j+=2){
        const d=1.3*sin(j*.31+w*.11)+.9*sin(j*.13-w*.07);
        paint.ctx.drawImage(canvas,(X+left+d)*sx+tx,(Y+j)*sy+ty,width*sx,2*sy,left,j,width,2);
      }
      if(live)g.drawImage(paint.canvas,left,top,width,bottom-top,left,top,width,bottom-top);
      else g.drawImage(paint.canvas,0,0);
      drawRaster(lens);
    }
    paint.words.set(ink);
    putRaster(paint);
    drawRaster(paint);
    c.restore();
  }

  // ---------------------------------------------------------------- wet road
  // One pixel of flat water. `film` is standing water with sliding slivers of
  // sky, `damp` the darkened road it leaves. Road paint shows through both.
  const lip=3;                                    // rows nearer than this pass in front of the feet
  function wet(x,y,film,damp,froth,flow){
    if(film>0){
      if(froth>0 && at(lace,(x-flow*.4)*.75,y*1.7)<froth){put(x,y,FOAMPX,.3+froth,1);return;}
      const s=at(grain,(x-flow)*.5+5*sin(y*.55+x*.05),y*2.5+31),f=min(1,film);
      put(x,y,BODYPX,s>.77 && at(grain,(x-flow*1.3)*1.2,y*3.1)>.45?2:.42+.24*f+.34*(s-.5),.02+.17*f,
        1.5*(at(grain,(x-flow)*.21+40,y*1.1)-.42));
    }else if(damp>0){
      const i=floor(x)-X,j=floor(y)-Y;
      if(i<0||i>=W||j<0||j>=H||!live && kind[j*W+i])return;
      const s=at(grain,(x-flow*.15)*.6,y*2.7+60);
      put(x,y,DAMPPX,s>.85 && at(grain,x*1.3,y*3)>.45?2:min(1,damp*2.6),0);
    }
  }
  // A released cast leaves its caster free to walk, so the road goes under everyone.
  // A split cast sorts each pixel by its own street row instead.
  const nearRows=(y0,y1,front)=>live?.loosed?(front?[1,0]:[y0,y1]):live?.split?[y0,y1]:
    front?[max(y0,road+lip),y1]:[y0,min(y1,road+lip-1)];
  const passes=(near,front)=>live?.split?true:near===front;

  // The street remembers the water. Every column keeps the action frame at
  // which the nose reached it and the frame at which the body left it, so the
  // remains stay put, spread sideways and soak away on their own clocks.
  const lay=new Map();
  function track(s,nose,tail,rest){
    let o=lay.get(s);
    if(o)return o;
    const came=new Float32Array(W).fill(1e6),left=new Float32Array(W).fill(rest);
    for(let i=0;i<W;i++){const d=abs(i+X-324);if(d<30)came[i]=26+d*.55;}
    for(let t=46;t<=s.end;t+=.5){
      const a=nose(t),b=tail(t);
      for(let i=4;i<W;i++){
        if(i+X<=a && came[i]>t)came[i]=t;
        if(i+X<b && t<left[i] && left[i]===rest)left[i]=t;
      }
    }
    lay.set(s,o={came,left});
    return o;
  }
  // A candidate cast lets the last damp patches go before its clock runs out,
  // from the caster outwards. An approved cast keeps its own ending.
  // A dropped chain goes down with its rider instead.
  let last=0,leaving=0;
  const parting=(t,x)=>{
    if(!last)return 0;
    const u=10*clamp((x-300)/170);
    return 1.7*max(leaving,ramp(t,last-30+u,last+4));
  };
  function ground(o,t,world,w,half,front){
    for(let i=0;i<W;i++){
      if(o.came[i]>t)continue;
      live?.anchor(o.came[i]);
      const x=i+X,a=w-world(o.came[i]),r=o.left[i]<t?w-world(o.left[i]):0;
      const grow=1-exp(-a/7),ends=sqrt(ramp(x,293,319)*(1-ramp(x,440,474))),gone=parting(t,x);
      const soak=1.5*ramp(r,2,66)+gone,dry=1.5*ramp(r,44,142)+gone;
      if(dry>=1.5)continue;
      const e=at(grain,x*1.25,11),g=at(grain,x*1.25,83);
      // Runoff finds a few low spots and creeps towards the camera there.
      const far=ends*(5+half*grow)*(.62+.74*e),near=ends*((8+1.1*half*grow)*(.62+.74*g)+8*ramp(g,.6,.84)*ramp(a,8,40));
      if(ends<.06)continue;
      const [y0,y1]=nearRows(floor(road-far),ceil(road+near),front);
      for(let y=y0;y<=y1;y++){
        if(live?.split && !live.flat(x,y))continue;
        const v=(y-road)/(y<road?far:near),n=at(grain,x*1.05+17,y*2.2),body=1-v*v;
        if(body<=0 || o.came[min(W-1,floor(i+5*at(grain,x*1.7,y*3.3)+6*v*v))]>t)continue;
        wet(x,y,.95*body+.14-.55*(n-.25)-soak,min(1,1.9*body)-.14-.95*(n-.12)-.62*dry,
          (.44*exp(-a/7)+.3*exp(-6*body))*exp(-a/24),w*.5);
      }
    }
  }

  // ---------------------------------------------------------------- hook
  // One curling body of water. It is a ribbon between an outer line (tail,
  // back, crest, lip) and an inner line (road, toe, hollow, underside of the
  // lip). Everything inside is painted in ribbon coordinates, so the streaks
  // climb the back, bend over the crest and fall with the lip.
  const M=72,D=8,V=(M+1)*(D+1);
  const ox=new Float32Array(M+1),oy=new Float32Array(M+1),ix=new Float32Array(M+1),iy=new Float32Array(M+1);
  const run=new Float32Array(M+1),thick=new Float32Array(M+1);
  const vx=new Float32Array(V),vy=new Float32Array(V),vm=new Float32Array(V),vs=new Float32Array(V),vd=new Float32Array(V);
  const tag=new Uint8Array(S),um=new Float32Array(S),us=new Float32Array(S),ud=new Float32Array(S);
  function curve(p,xs,ys){
    const n=p.length-1;
    for(let i=0;i<=M;i++){
      const g=i/M*n,k=min(n-1,floor(g)),u=g-k;
      xs[i]=knot(p,k,u,0);ys[i]=max(-1,knot(p,k,u,1));
    }
  }
  let lo=0,hi=W-1;
  function tri(a,b,c){
    const ax=vx[a],ay=vy[a],bx=vx[b]-ax,by=vy[b]-ay,cx=vx[c]-ax,cy=vy[c]-ay,area=bx*cy-by*cx;
    if(abs(area)<1e-4)return;
    const x0=max(lo,ceil(ax+min(0,bx,cx)-.5)),x1=min(hi,floor(ax+max(0,bx,cx)-.5));
    const y0=max(0,ceil(ay+min(0,by,cy)-.5)),y1=min(H-1,floor(ay+max(0,by,cy)-.5));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const px=x+.5-ax,py=y+.5-ay,q=(px*cy-py*cx)/area,r=(bx*py-by*px)/area,p=1-q-r;
      if(p<-1e-4||q<-1e-4||r<-1e-4)continue;
      const n=y*W+x;
      tag[n]=1;um[n]=p*vm[a]+q*vm[b]+r*vm[c];us[n]=p*vs[a]+q*vs[b]+r*vs[c];ud[n]=p*vd[a]+q*vd[b]+r*vd[c];
    }
  }
  function hook(q,w,{dx=0,dy=0,k=1,dim=0,seed=0,water=true,froth=true}={}){
    const h=q.h*k;
    if(h<1.6)return;
    live?.shoulder(q.x+dx,road+dy);
    lo=0;hi=W-1;
    if(live?.split){
      const [a,b]=live.span();
      lo=max(lo,a-X);hi=min(hi,b-X);
      if(lo>hi)return;
    }
    const b=q.back*(.5+.5*k),l=q.lip*k**.7,g=q.plunge,t=q.toe,hx=t-.2*h*(1-.5*g);
    const f=q.face||0,r=(q.reach||0)*k**.7;
    curve(outline(h,b,l,g,f,r,q.full),ox,oy);
    const under=[[-b,-1],[-.76*b,-1],[-.5*b,-1],[-.2*b,-1],[t,-1],[hx,.29*h],[hx+.05*h,.58*h],
      [.58*l,(.7-.38*g)*h],[l,(.5-.52*g)*h]];
    // A full shoulder has no hollow: its underside lies on the road.
    if(f)[.16,.36,.58,.8,1].forEach((u,i)=>{const p=under[4+i];p[0]=mix(p[0],u*r,f);p[1]=mix(p[1],-1,f);});
    curve(under,ix,iy);
    for(let i=0;i<=M;i++){
      if(i)run[i]=run[i-1]+hypot(ox[i]-ox[i-1],oy[i]-oy[i-1]);
      oy[i]+=min(1.6,.05*h)*sin(run[i]*.15-w*.12+seed*2)*ramp(i/M,.1,.4);
      thick[i]=hypot(ox[i]-ix[i],oy[i]-iy[i]);
      for(let j=0;j<=D;j++){
        const n=i*(D+1)+j,d=j/D;
        vx[n]=q.x+dx+mix(ox[i],ix[i],d)-X;vy[n]=road+dy-mix(oy[i],iy[i],d)-Y;
        vm[n]=run[i];vs[n]=i/M;vd[n]=d;
      }
    }
    const fine=.06+.16*ramp(h,10,40),lanes=16*(1+.088*h),shift=seed*41,base=road+dy-Y;
    const x0=max(lo,floor(q.x+dx-b-2-X)),x1=min(hi,ceil(q.x+dx+max(l,r)+4-X));
    const y0=max(0,floor(base-h*1.15-4)),y1=min(H-1,ceil(base+3));
    if(x0>x1)return;
    // Triangles can extend past the sampled lip. Clear this slice's read
    // span before rasterizing so a paused redraw cannot inherit those tags.
    for(let y=y0;y<=y1;y++)tag.fill(0,y*W+x0,y*W+x1+1);
    // Tail first. The falling lip covers its own body.
    for(let i=0;i<M;i++)for(let j=0;j<D;j++){
      const n=i*(D+1)+j;
      tri(n,n+1,n+D+2);tri(n,n+D+2,n+D+1);
    }
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const n=y*W+x;
      if(!tag[n])continue;
      if(live?.split && !live.wall(x+X))continue;
      const s=us[n],d=ud[n],m=um[n],th=thick[floor(s*M+.5)],high=clamp((base-y)/h);
      const edge=d*th,inner=(1-d)*th;
      const a=at(grain,m*.26-w*.55+shift,d*lanes+shift),c=at(grain,m*.62-w*1.05+shift,d*lanes*2.1+70);
      // The tail tears into points. A draining body opens along its streaks.
      if(s<.46 && a<.86*(1-s/.46))continue;
      if(q.drain && .75*a+.25*c<1.1*q.drain)continue;
      const chop=at(grain,m*1.1-w*1.1+shift,shift+9);
      const lipward=ramp(s,.74,.96)*(1-.7*f);
      if(s>1-(.16*(1+g)+.14*f)*chop)continue;
      if(froth){
        // Air is caught along the crest line, in the fringe of the lip and
        // where the face meets the road. The face itself stays clear.
        const line=ramp(s,.5,.68)*(.7+2.2*chop)*(chop>.24?1:0);
        const fringe=lipward*(1.2+(4+5*g)*c),foot=pulse(s,.45,.49,.53,.6)*(1+3.6*chop);
        const web=at(lace,m*.5-w*.6+shift,d*lanes*1.5+shift);
        const thread=(.035+.1*g)*ramp(s,.42,.66)+.3*g*lipward;
        const foam=edge<line*q.air||inner<fringe*q.air||inner<foot*q.air||web<thread*q.air;
        if(foam && !(dim && c<.5)){put(x+X,y+Y,FOAMPX,(edge<line?.75:.42)+.3*high-dim,1);continue;}
      }
      const sole=s<.6+.4*f && inner<4?1-inner/4:0;      // where the body rests on the road
      if(sole>.2 && at(grain,(x-w*.7)*1.1,seed*30+y*2)<.62*sole)continue;
      if(!water)continue;
      let v=.2+.4*high**1.15+.24*lipward*(1-.45*d)+.42*(a-.5)+fine*(c-.5)-dim;
      v-=.13*ramp(d,.55,1)*(1-lipward)*(1-f)-.22*f*ramp(s,.56,.86);           // the hollow side is in shade
      v=max(0,min(.99,v));
      // Broken sky on the shoulder.
      if(!dim && s>.3 && s<.88 && high>.25 && a>.5 && at(grain,m*.34-w*.7+90,d*lanes*1.4+shift)>.79)v=2;
      // Hue follows thickness, the turn over the crest and a slow drift of light.
      const lean=.8*ramp(s,.5,.88)*(1-ramp(th,8,26))+.5*high*(1-ramp(d,0,.45))-.85*ramp(th,12,38)*ramp(d,.2,.8)
        +1.5*(at(grain,m*.1-w*.25+shift,d*5+shift)-.5);
      put(x+X,y+Y,BODYPX,v+.22*sole,(.07+.036*th)*(1-.45*lipward)*(1-.7*sole),lean);
    }
  }
  // Four overlapping shoulders make the crest run away from the camera. The
  // far one leads and shades the hollow, the near ones trail across the feet.
  // Each samples the same current at its own offset. `phase` can also put them
  // at neighbouring moments of the wave, so the break peels towards the camera.
  function wave(q,w,front,{water=true,froth=true,phase=()=>q}={}){
    const k=q.wide,z=k*q.fan,f=q.face||0,o={water,froth};
    const slices=[
      // Against a full shoulder the far section closes up and stays lit.
      [phase(4),{...o,dx:(11-13*f)*z,dy:-8*k,k:.88-.06*f,dim:.25-.23*f,seed:3}],
      [q,{...o,dx:0,dy:0}],
      [phase(-5),{...o,dx:-15*z,dy:5*k,k:.56,dim:.04,seed:1}],
      [phase(-10),{...o,dx:-31*z,dy:10*k,k:.34,dim:.08,seed:2}]
    ];
    slices.forEach(([part,cut],i)=>{
      const x=part.x+cut.dx;
      if(live?.split?live.reaches(x-part.back-2,x+max(part.lip,part.reach||0)+4,cut.dy):i>1===front)hook(part,w,cut);
    });
  }

// Water pushed up round a planted foot. It heaps against the toe, runs out
  // thin behind the stride and closes over the near side of the sole. `foot` is
  // 1 for the right one: whichever leg is farther away gets a shorter bow, so
  // its water never crosses the nearer shin.
  function collar({x,y},w,dx,dy,deep,foot,water,froth){
    if(deep<=.05)return;
    const side=dx<0?-1:1,run=abs(dx),lead=6.5-3*max(0,-foot*dx),tail=6.5+6*run,seed=foot+3;
    const cx=x+1.5*dx,cy=y+.8-1.2*dy,ry=3.2+1.2*abs(dy);
    for(let i=-ceil(max(lead,tail));i<=max(lead,tail);i++){
      const s=i*side,u=s>0?s/lead:-s/tail;
      if(u>=1)continue;
      const arc=sqrt(1-u*u),heap=s>0?arc:mix(arc,(1-u)*(1-.3*u),run),drift=side*run*w;
      const chop=at(grain,i*1.9-drift*.9+seed*31,seed*17+w*.15),hem=at(grain,i*2.6+seed*13,w*.35+9);
      const top=cy-heap*(1.2+4.6*chop)*deep,rim=cy+ry*arc*deep*(.6+.6*hem);
      for(let j=floor(top);j<=rim;j++){
        const v=(j-top)/max(1,rim-top),n=at(grain,(i-drift*.7)*1.3+seed*7,j*2.3+w*.2);
        if(v>.55 && n<(v-.55)*1.6 || s<0 && n<.75*u*u)continue;
        const crest=j-top<.8+2.6*hem*heap && chop>.24+(s<0?.32*u:0);
        if(froth && (crest || n>.82 && v<.6))live.dot(cx+i,j,FOAMPX,.35+.55*(1-v),1,0);
        else if(water)live.dot(cx+i,j,BODYPX,.46+.3*(1-v)+.4*(n-.5),.6,.35);
      }
    }
  }

  // ---------------------------------------------------------------- drops
  // Loose water. Emission is scheduled on action frames, flight on world
  // time: during the choice each drop hangs where it is.
  const tables=new Map();
  function clock(s,seq){
    // A decision span slows the body and the water together.
    if(seq.live===true || s.decisionSpan)return t=>max(0,min(s.end,t));
    let sum=tables.get(s);
    if(!sum){
      const [a,b,c,d]=s.focus;
      sum=[0];
      for(let t=1;t<=s.end;t++)sum.push(sum[t-1]+ramp(t,a,b)-ramp(t,c,d));
      tables.set(s,sum);
    }
    const lost=sum[seq.t]>0?(seq.t-seq.worldTick)/sum[seq.t]:0;
    return t=>{
      const u=max(0,min(s.end,t)),i=floor(u),k=u-i;
      return u-lost*mix(sum[i],sum[min(s.end,i+1)],k);
    };
  }
  const gravity=.095;
  function drops(list,t,world,front){
    const now=world(t);
    for(const o of list){
      if(o.at>t || !passes(o.y>=0,front))continue;
      const age=now-world(o.at),z=o.z+o.vz*age-.5*gravity*age*age;
      if(age>o.life)continue;
      live?.anchor(o.at);
      const x=o.x+o.vx*age,y=road+o.y+o.vy*age;
      if(z<=0){
        // A landed drop leaves a short, flat ring.
        const land=(o.vz+sqrt(o.vz*o.vz+2*gravity*o.z))/gravity,u=(age-land)/9;
        if(u<1 && o.size>1){
          const r=1+4*u,cx=o.x+o.vx*land,cy=road+o.y+o.vy*land;
          for(const s of [-1,1]){put(cx+s*r,cy,BODYPX,2,-1);put(cx+s*(r-1),cy+s*r*.3,BODYPX,.7,-1);}
        }
        continue;
      }
      const vz=o.vz-gravity*age,n=hypot(o.vx,vz)||1,tail=min(4,n*1.7);
      for(let i=1;i<=tail;i++)put(x-o.vx/n*i,y-z+vz/n*i,BODYPX,.62,.25,0,y);
      if(o.size>2){
        put(x-1,y-z,FOAMPX,.5,1,0,y);put(x,y-z+1,FOAMPX,.2,1,0,y);put(x-1,y-z+1,FOAMPX,.2,1,0,y);
      }
      if(o.size>1)put(x,y-z-1,FOAMPX,.9,1,0,y);
      put(x,y-z,FOAMPX,o.size>1?.9:.5,1,0,y);
    }
  }
  // Thrown sheets: thick at the root, one drop wide at the tip. They tear
  // from the root upwards once they pass the top of the arc.
  function crown(list,t,world,front){
    const now=world(t);
    for(const o of list){
      if(o.at>t || !passes(o.y>=0,front))continue;
      const age=now-world(o.at),u=age/o.life;
      if(u>=1)continue;
      live?.anchor(o.at);
      const steps=ceil(26+10*o.wide);
      for(let i=0;i<=steps;i++){
        const v=i/steps,a=age*(.16+.84*v),torn=ramp(u,.34,1);
        const z=o.vz*a-.5*gravity*a*a*(.75+.25*v);
        if(z<0)continue;
        const x=o.x+o.vx*a,y=road+o.y+o.vy*a-z;
        const width=o.wide*(1-.86*v)*(1-.5*u);
        const n=at(grain,v*33+o.seed*29,age*.35);
        if(n<torn*(1.15-.6*v))continue;
        for(let j=-width;j<=width;j+=.8){
          const rim=j<-width+1.4||v>.72;
          put(x+j*.72,y+j*.5,rim||n>.7?FOAMPX:BODYPX,rim?.8:.42+.3*n,.7,0,y+z);
        }
      }
    }
  }

  // ---------------------------------------------------------------- shared tide
  const alone=[...released,[70,398,5],[hit,445,4.1],[92,481,2.4],[108,512,1.5],[128,532,.5],[150,538]];
  // Several shallow hollows fill, reach each other and then feed the run.
  const wells=[
    [303,224,9,2],[347,247,11,0],[366,221,9,6],[311,250,10,5],[332,212,8.5,3],[386,236,8,10],[327,233,11,8]
  ];
  function pools(t,w,front){
    if(t<1||t>80)return;
    const gone=ramp(t,50,78),pull=ramp(t,28,60);
    const spots=wells.map(([x,y,r,lag],i)=>[
      mix(x,322+i*5,pull)+1.2*sin(w*.07+i*2),mix(y,road+((i%3)-1)*3,pull),
      r*ramp(t,lag,lag+20)*(1+.24*ramp(t,16,36))*(1-gone)]);
    const level=(x,y)=>{
      let v=0;
      for(const [a,b,r] of spots){const u=x-a,z=(y-b)*2.05;v+=r*r/(u*u+z*z+1);}
      return min(1.5,v-.9-.45*at(grain,x*.7+9,y*1.5));
    };
    const [y0,y1]=nearRows(200,262,front);
    for(let y=y0;y<=y1;y++)for(let x=291;x<=402;x++){
      const v=level(x,y);
      if(v>0)wet(x,y,v,0,0,w*.3);
    }
    // Each pocket keeps sending rings outwards, so it reads as filling.
    for(const [i,[a,b,r]] of spots.entries()){
      if(r<3)continue;
      for(const lead of [0,.5]){
        const u=(w*.03+i*.31+lead)%1,rx=r*1.7*u;
        for(let q=0;q<40;q++){
          const g=q/40*2*PI,x=a+rx*cos(g),y=b+rx*.45*sin(g);
          if(passes(y>=road+lip,front) && at(grain,q*3.2,i*30+w*.2)>.36 && level(x,y)>.06)put(x,y,BODYPX,.98-.3*u,.3);
        }
      }
    }
  }
  // Water thrown flat by a crash. The back edge stays where it landed and the
  // front edge runs on in tongues. It opens into patches from the thin places.
  function washFront(age,rear,fore,ry,life){
    const open=1-(1-clamp(age/(46*life)))**2;
    return {b:ry*(.4+.6*open),fore1:max(2,fore*open),rear1:max(2,rear*open)};
  }
  const landingWash=[458,34,102,23,1];
  function wash(age,w,x0,rear,fore,ry,life,front,t=0){
    if(age<=0)return;
    const {b,fore1,rear1}=washFront(age,rear,fore,ry,life);
    const soak=1.5*ramp(age,20*life,78*life),dry=1.6*ramp(age,54*life,116*life);
    if(dry>=1.6)return;
    const young=1-ramp(age,5,44);
    const [y0,y1]=nearRows(floor(road-b*1.25),ceil(road+b*1.25),front);
    for(let y=y0;y<=y1;y++)for(let x=floor(max(X,x0-rear1*1.3));x<=min(578,x0+fore1*1.3);x++){
      const u=(x-x0)/(x<x0?rear1:fore1),v=(y-road)/b,n=at(grain,x*1.05+17,y*2.2);
      const tongue=u>0?.5*u*ramp(at(grain,x*.22+5,y*5.2),.5,.8):0;
      const rho=u*u+v*v+.6*(at(grain,x*.75,y*1.7+20)-.42)-tongue;
      if(rho>=1.05)continue;
      const gone=parting(t,x);
      wet(x,y,1.02-rho-.4*(n-.3)-soak-gone,min(1,2.2*(1.05-rho))-.14-.95*(n-.12)-.6*(dry+gone),
        young*(.4*exp(-5*max(0,1-rho))+.1),w*.7);
    }
  }

  // ---------------------------------------------------------------- 引潮
  function runner(t){
    const after=t-hit;
    return {
      x:along(alone,t),h:t<hit?lowTide(t)+5*ramp(t,62,78):19+6*ramp(after,0,6)-25*ramp(after,10,54),
      back:26+46*ramp(t,52,76)+12*ramp(after,0,20),toe:9,lip:(8+5*ramp(t,56,72))*(1+.8*ramp(after,0,12)),
      plunge:.74+.2*ramp(after,0,14),wide:.55+.3*ramp(t,52,70),fan:.4,
      drain:ramp(after,18,56),air:.4+.6*ramp(t,56,70)
    };
  }
  // ---------------------------------------------------------------- 踏浪
  // The sections stay together until the wave is let go, then drift apart.
  const phased=(t,flow=swell)=>lag=>flow(t+lag*ramp(t,split,82));
  // The fallen lip runs on as a second, lower roll and takes the target.
  function rebound(t){
    const u=t-contact+hit,q=runner(max(hit,u));
    return {...q,x:q.x+6,h:q.h*ramp(t,contact+1,contact+9)};
  }

  // The last point of outline() travels from the full shoulder to the lip.
  // Measure from the first stance, before either skill steps back to launch.
  function frontReach(q){
    return q.h<1.6?0:max(0,q.x+mix(q.lip,q.reach??q.lip,q.face||0)-gatherX[0][1]);
  }
  arts.tidecall.frontAt=t=>t>46?frontReach(runner(t)):0;
  arts.tide.frontAt=t=>t>46?max(frontReach(swell(t)),t>contact?frontReach(rebound(t)):0):0;

  // Ground-space supports of the moving water. The rear follows the wet
  // shoulder (as in the road tracks), never the stationary stain or drops.
  function waterBody(q,ride,part='crest'){
    const to=frontReach(q);
    if(!to)return;
    const from=max(0,q.x-gatherX[0][1]-q.back*(ride ? .42 : .4));
    // Apply the same transverse growth as wave() to each street lane.
    const width=ride ? 19*q.wide/1.15 : 12*q.wide/.85;
    return {part,from,to,width,height:min(ride?36:12,q.h)};
  }
  arts.tidecall.waterAt=t=>t>=soloStudy.join?[waterBody(runner(t),false)].filter(Boolean):[];
  arts.tide.waterAt=t=>{
    if(t<soloStudy.join)return [];
    const parts=[waterBody(risen(t),true)],age=t-contact;
    if(age>0)parts.push(waterBody(rebound(t),false,'rebound'));
    // Only the young, expanding sheet has momentum. Its leading and trailing
    // halves have different lengths. The later rings, jets and film are ink.
    if(age>=0 && age<44){
      const [x,...spread]=landingWash,{b,fore1,rear1}=washFront(age,...spread);
      parts.push({part:'wash',stamp:x-gatherX[0][1],back:rear1,ahead:fore1,width:b,height:12});
    }
    return parts.filter(Boolean);
  };

  // Where the wet nose and the trailing edge are, per study.
  const soloTrack=()=>track(soloStudy,t=>min(474,along(alone,t)+19),t=>along(alone,t)-.4*runner(t).back,hit+26);
  const mainTrack=()=>track(study,t=>min(446+28*ramp(t,contact-14,contact+8),max(along(study.x,t)+18,along(crestX,t)+16)),
    t=>{const q=swell(t);return q.x-.42*q.back;},contact+26);


  function rowsOf(count,make){return Array.from({length:count},(_,i)=>make(i,j=>hash(i,j,77)));}
  const loose=new Map();
  function schedule(flow=swell){
    if(loose.has(flow))return loose.get(flow);
    const spin=rowsOf(36,(i,r)=>{
      const at=80+36*i/36,q=flow(at),back=r(1)*r(1)*q.back*.45;
      return {at,x:q.x-back,y:(r(2)-.5)*12,z:q.h*(1-back/q.back*1.3),vx:-.25-.75*r(3),vy:0,
        vz:.35+.95*r(4),life:34,size:1+floor(r(5)*2.4)};
    });
    const drip=rowsOf(22,(i,r)=>{
      const at=98+22*i/22,q=flow(at);
      return {at,x:q.x+q.lip*(.6+.4*r(1)),y:-4+12*r(2),z:q.h*(.62+.2*r(3)),vx:.7+.5*r(4),vy:.03,vz:.1*r(5),life:40,size:1+floor(2*r(6))};
    });
    const bow=rowsOf(30,(i,r)=>({at:55+18*i/30,x:along(study.x,55+18*i/30)+10-12*r(1),y:i%2?5:-5,z:1,
      vx:.4+1.3*r(2),vy:(i%2?1:-1)*(.1+.35*r(3)),vz:.55+.95*r(4),life:36,size:1+floor(2*r(5))}));
    // The rear foot digs in during the push and throws water back.
    const carve=rowsOf(24,(i,r)=>{
      const at=79+21*i/24,x=along(study.x,at)-7-6*r(1);
      return {at,x,y:i%3?5+5*r(2):-5,z:max(1,surface(flow(at),x)),vx:-.15-1.15*r(3),vy:.05*r(4),
        vz:.5+.95*r(5),life:30,size:1+floor(2.2*r(6))};
    });
    const stamp=rowsOf(40,(i,r)=>{
      const s=i%3?1:-1;
      return {at:contact+4*r(1),x:460+7*s*r(2),y:-7+15*r(3),z:26*r(4)+6,vx:s*(.35+1.7*r(5)),vy:(r(6)-.5)*.3,
        vz:.9+1.9*r(7),life:46,size:1+floor(2.7*r(8))};
    });
    const fans=(at,x,k)=>rowsOf(9,(i,r)=>{
      const s=i%3===0?-1:1;
      return {at:at+i%4,x:x+s*3,y:i%2?5+4*r(1):-4-3*r(1),vx:s*(.35+1.15*r(2)),vy:(i%2?1:-1)*.08,
        vz:k*(1.35+1.05*r(3)),wide:2.6+2.2*r(4),life:25+9*r(5),seed:i};
    });
    const spit=rowsOf(34,(i,r)=>{
      const at=58+22*i/34,q=runner(at);
      return {at,x:q.x+4+8*r(1),y:-6+14*r(2),z:q.h*.7,vx:2+2.4*r(3),vy:(r(4)-.5)*.3,vz:.3+.85*r(5),life:26,size:1+floor(1.8*r(6))};
    });
    const smack=rowsOf(38,(i,r)=>{
      const s=i%4?1:-1;
      return {at:hit+5*r(1),x:453+5*r(2),y:-6+14*r(3),z:4+10*r(4),vx:s*(.3+2.1*r(5)),vy:(r(6)-.5)*.3,
        vz:.7+1.75*r(7),life:52,size:1+floor(2.5*r(8))};
    });
    const set={spin,drip,bow,carve,stamp,stampFans:fans(contact,461,1),spit,smack,smackFans:fans(hit,452,.82)};
    loose.set(flow,set);
    return set;
  }

  // Keep the pigment and texture coordinates in the authored raster. Only
  // the last placement of a sample changes. A trail column or a loose drop
  // keeps the collision offset at birth. The wave uses the rider's real root.
  // Once released, `p` is only a snapshot of the caster. The water then stays on
  // the cast's own lane, where its contacts are resolved.
  function streetSpace(p,seq,s,front,split,ride){
    const {dx,dy,originX,originY,corrections=[]}=seq,start=s.x[0][1],d=along(s.x,seq.t)-start;
    const sign=dx<0?-1:1,turn=sign*dy,shear=turn/(1+abs(dx)),edge=p.y+.5;
    const height=along(s.z,seq.t),shed=corrections.at(-1),loosed=(seq.detached || seq.tideSlide) && originX!=null;
    const raised=loosed?A.projected({y:originY+(shed?.y??0)+d*dy,z:height}).z:p.z;
    // The north curb squeezes a high ride. A candidate stance stands above its root,
    // so its water is squeezed by the same amount.
    const above=ride && height>0?max(0,surface(risen(seq.t),start+d)-height)*(1-ramp(seq.t,104,contact))*(1-leaving):0;
    const lift=height>0?min(1,(raised+above)/(height+above)):1;
    const {W,H,kind,tone,deep,cast}=street;
    let ox,oy,crest,base,locked=false;
    // A split cast shares one drawing between both passes. Only the water just
    // below the rider's own street row can cover the rider. Farther down the
    // street it stays behind whoever it is running at.
    const passes=(level,from,depth)=>!split || (level>from && level<=from+depth)===front;
    const wall=x=>passes(oy+dy*(x-start)+abs(dx)*(base-road),edge,14);
    const space={top:H,bottom:-1,left:W,right:-1,split,loosed,
      anchor(at){
        crest=null;
        if(locked)return;
        if(at>=seq.t && !loosed){ox=p.x-d*dx;oy=p.y-d*dy;return;}
        const shift=corrections.findLast(step=>step.at<=at);
        ox=originX+(shift?.x??0);oy=originY+(shift?.y??0);
      },
      impact(){
        locked=true;
        crest=null;
        ox=seq.impactX-dx*(458-start);oy=seq.impactY-dy*(458-start);
      },
      follow(){locked=false;space.anchor(seq.t);},
      shoulder(x,y){crest=x;base=y;},
      wall,
      flat(x,y){
        const v=y-road,a=sign*(x-start)-Math.round(shear*v);
        return passes(oy+v+Math.round(turn*a),edge+2,6);
      },
      // The street columns this pass can show of one slice.
      span(){
        if(!front)return [-1e6,1e6];
        const a=start+(edge-oy-abs(dx)*(base-road))/dy,b=a+14/dy;
        return [floor(min(a,b))-1,ceil(max(a,b))+1];
      },
      reaches(x0,x1,across){
        const a=oy+dy*(x0-start)+abs(dx)*across,b=oy+dy*(x1-start)+abs(dx)*across,near=min(a,b),far=max(a,b);
        return front?far>edge && near<=edge+14:near<=edge || far>edge+14;
      },
      dot(x,y,k,t,b,c){mark(floor(x),floor(y),k,t,b,c);},
      plot(x,y,z,k,t,b,c){
        let i,j;
        if(crest!=null){
          // Each of the four slices rises vertically above its own road
          // line. Seen end-on, the transverse width keeps the curl visible.
          const forward=x-start,across=base-road;
          const spread=sign*max(0,.36-abs(dx))*(x-crest);
          const level=oy+dy*forward+abs(dx)*across;
          if(!passes(level,edge,14))return;
          i=floor(ox+dx*forward-turn*across+spread);
          j=floor(level-(base-y)*lift);
        }else{
          // Three integer shears rotate the pavement without dropping pixels.
          const u=sign*(floor(x)-start),v=floor(y)-road;
          const a=u-Math.round(shear*v),r=v+Math.round(turn*a);
          i=floor(ox)+a-Math.round(shear*r);
          const level=oy+r+(y-floor(y));
          if(!(z>0?passes(level,edge,14):passes(level,edge+2,6)))return;
          j=floor(level-z);
        }
        mark(i,j,k,t,b,c);
      }
    };
    function mark(i,j,k,t,b,c){
      if(i<0||i>=W||j<0||j>=H)return;
      const n=j*W+i;
      if(k===DAMPPX && kind[n])return;
      kind[n]=k;tone[n]=t;deep[n]=b;cast[n]=c;
      space.top=min(space.top,j);space.bottom=max(space.bottom,j);
      space.left=min(space.left,i);space.right=max(space.right,i);
    }
    return space;
  }
  const onTrial=seq=>seq.live===true && seq.trial===true;
  function pass(c,p,seq,s,front,layers){
    const trial=onTrial(seq),ride=trial && s===study;
    last=trial?s.end:0;leaving=trial?clamp(seq.settle??0):0;
    if(seq.live===true){
      street??=raster(800,450,0,0);
      street.kind.fill(0);
      live=streetSpace(p,seq,s,front,trial && !seq.detached && abs(seq.dy)>1e-6,ride);
    }else kind.fill(0);
    const world=clock(s,seq),w=world(seq.t);
    try{
      layers(w,world,schedule(ride?risen:swell));
      present(c,w);
    }finally{live=null;last=leaving=0;}
  }
  function drawCall(c,p,s,front,on){
    const seq=s.sequence,t=seq.t;
    if(t<=0||t>=soloEnd-1)return;
    pass(c,p,seq,soloStudy,front,(w,world,o)=>{
      const impact=seq.impactAt??hit,contact=!live || seq.impactX!=null;
      if(on('tide-wake'))ground(soloTrack(),t,world,w,11,front);
      live?.anchor(min(t,46));
      if(on('tide-scoop'))pools(t,w,front);
      if(on('tide-bind') && contact){
        live?.impact();
        wash(w-world(impact),w,456,26,92,18,.8,front,t);
      }
      live?.follow();
      if(on('tide-current') && t>46)wave(runner(t),w,front);
      if(on('tide-jet')){
        drops(o.spit,t,world,front);
        if(contact){
          live?.impact();
          const when=t-impact+hit;
          crown(o.smackFans,when,world,front);
          drops(o.smack,when,world,front);
        }
      }
    });
  }
  function draw(c,p,s,front,on){
    const seq=s.sequence,t=seq.t;
    if(t<=0||t>=end-1)return;
    const trial=onTrial(seq),flow=trial?risen:swell;
    pass(c,p,seq,study,front,(w,world,o)=>{
      const water=on('tide-breaker'),froth=on('tide-foam');
      if(on('tide-wake'))ground(mainTrack(),t,world,w,14,front);
      live?.anchor(min(t,46));
      if(on('tide-scoop'))pools(t,w,front);
      if(on('tide-splash') && (!live || seq.impactX!=null)){
        live?.impact();
        wash(w-world(seq.impactAt??contact),w,...landingWash,front,t);
      }
      live?.follow();
      if((water||froth) && t>46)wave(flow(t),w,front,{water,froth,phase:phased(t,flow)});
      // The rider's own feet hold these. They end with the rider's part.
      if(trial && front && (water||froth) && !seq.detached && t<contact){
        const {rf,lf}=A.performance.joints(p,seq),hold=ramp(t,63,70)*(1-leaving);
        collar(lf,w,seq.dx,seq.dy,hold*(1-ramp(t,108,contact)),-1,water,froth);
        collar(rf,w,seq.dx,seq.dy,hold*(1-ramp(t,97,101)),1,water,froth);
      }
      if(on('tide-splash') && t>contact)wave(rebound(t),w,front);
      if(on('tide-foam')){drops(o.spin,t,world,front);drops(o.drip,t,world,front);}
      if(on('tide-wake'))drops(o.bow,t,world,front);
      if(on('tide-heel')){
        drops(o.carve,t,world,front);
        // The approved cast throws this off the stamp itself. A released wave or
        // a candidate cast only answers a body it has really struck.
        if(!live || !trial && !seq.detached){crown(o.stampFans,t,world,front);drops(o.stamp,t,world,front);}
        else if(seq.impactX!=null){
          const when=t-(seq.impactAt??contact)+contact;
          live.impact();
          crown(o.stampFans,when,world,front);drops(o.stamp,when,world,front);
        }
      }
    });
  }
})();
