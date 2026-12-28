/* E-01 / K3 · BODY-001. M-0004 rush into the real M-0009 jump.
   Keep lance.js's free drop, drawn point and tight glint. Trade its long
   horizontal pierce for four short, separately aimed patches of street.
   The player picks one heading, not four targets. Unlike edgecall's planted
   stream the moving shoulder supplies a different origin for each point.
   A later fork could turn the outer pair across a retreating step.

   Reference notes from the published descriptions and artist interviews
   https://www.warframe.com/en/game/warframes/styanax
   Digital Extremes, Final Stand. Aerial throws resolve around their actual
   landing points. Here only the ground touch counts, with no direct-hit bonus.
   https://80.lv/articles/creating-stylized-vfx-in-unity
   Etienne POV, VFX structure and Shooting elements. A reveal along the
   long axis leads the particles. Wind the two tails around a common axis.
   https://80.lv/articles/creating-league-of-legends-inspired-explosion-vfx-with-ue5
   Laura Legras, Launch through Impact. Reverse the gathering motion at
   launch. Contract the main shape as sharper pieces fly out at the foot.
   Original timing, poses and shapes. No external art, code or audio. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {TAU,clamp,mix,ease,noise,axes,shape,ramp,light,thread,bead,star,ink,split}=A.arts.lance.forge;
  const id='giltfall',title='掠空坠锋',element='E-01',tier=3;
  const rush=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(rush),decision=50,land=cue-1+jump.wind+jump.active,end=146;

  // Each tip forms in its own pocket of air [ahead, across, above feet].
  // At go, freeze its launch root. Render and test the same oblique plunge.
  // The wings land outside the central dummy's radius. The two centre
  // strikes bracket the step, the second arriving ahead of the first push.
  const points=[
    {open:50,go:64,at:77, seat:[19,-13,27],len:37,w:3.9,along:69,side:0,reach:10,
      response:{push:15,span:13,lift:0,hang:0}},
    {open:54,go:70,at:83, seat:[4,-27,45],len:35,w:3.3,along:76,side:-23,reach:10,
      response:{push:18,span:15,lift:0,hang:0}},
    {open:61,go:78,at:89, seat:[-9,16,62],len:43,w:4.2,along:81,side:24,reach:10,
      response:{push:18,span:15,lift:0,hang:0}},
    {open:75,go:91,at:104,seat:[21,8,44],len:53,w:5.3,along:61,side:0,reach:14,
      response:{push:37,span:23,lift:6,hang:18}}
  ];
  const zones=points.map(({go,at,along,side,reach,response},i)=>({
    shape:'disc',anchor:go,at,until:at+2,group:i+1,along,side,reach,response
  }));
  const contact=zones[0].at;
  const plan={
    id,element,tier,path:['dash','jump','lance'],delivery:'strike',aim:'manual',steer:true,
    stops:[['dash'],{actions:['dash','jump'],steer:true}],focusAfter:2,commit:decision,
    contact:{strike:'bolt',at:contact,cover:'solid',zones},release:land,tail:end
  };

  // Rehearse with forward held. Live steering and coasting own every sample
  // before the last cue. After it the existing arc continues on that heading.
  // Release on the first grounded sample. The bent-knee return is optional.
  const start=256;
  const track=Array.from({length:land+1},(_,t)=>{
    const step=A.motionSample(rush,Math.min(t,cue));
    const lift=A.motionSample(jump,Math.max(0,t-cue+1));
    return [start+step.distance+lift.distance,lift.z];
  });
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'错金穿阵锥',decision]],decisionSpan:[40,decision],
    join:decision,contact,strike:'bolt',hold:0,peak:83,fade:110,recoverAt:land,end,
    tint:'#ffcf75',response:points[0].response,dust:[],
    x:[...track.map(([x],t)=>[t,x]),[end,track.at(-1)[0]]],
    z:[...track.map(([,z],t)=>[t,z]),[end,0]],
    beats:[[0,'沉肩'],[5,'横冲'],[cue,'踏步起跳'],[25,'离地'],[40,'空中转向'],
      [decision,'引掌牵金'],[64,'首锋斜落'],[70,'拂过肩头'],[77,'钉住前脚位'],
      [83,'错锋分落'],[89,'两侧开隙'],[91,'合掌压锋'],[104,'长锋入地'],
      [land,'踏地换步'],[129,'碎金收光'],[end,'余屑落尽']]
  };

  function poses({ready,key,pass}){
    return [
      ready(0),
      key(4,[0,-2,11.8],[.5,.08,.56,.27,-2],[10,-5,15],[-6,12,23]),
      pass(8),
      key(15,[0,3,13],[.65,.02,-.82,-.42,-3],[6,15,20],[-8,-10,17],[4,10,4],[-5,-11,6]),
      key(cue,[0,4,12.4],[.47,.06,-.64,-.39,-2],[5,11,18],[-7,-8,16],[4,12,1],[-5,-9,2]),
      key(24,[0,2,10.5],[.56,.01,-.12,-.11,-1],[9,-3,12],[-9,-5,13],[4,10,1],[-4,-7,2]),
      key(29,[0,1,18],[.19,-.04,.21,.08],[9,11,27],[-9,4,22],[4,6,6],[-4,-7,1]),
      key(37,[0,0,17.6],[.14,0,.14,.09],[9,6,26],[-9,-2,23],[4,6,9],[-4,-6,3]),
      key(49,[0,0,17.5],[.1,0,.14,.06],[9,5,25],[-9,-1,23],[4,6,8],[-4,-5,3]),
      // Lift the throwing shoulder over a tucked knee. The other arm
      // points down the lane while the wrist folds back past the ear.
      key(55,[1,-1,17.2],[-.06,.12,.53,.32,.5,-.8],[11,-6,36],[-7,14,23],[5,8,10],[-5,-7,5]),
      key(59,[1,-2,17],[-.18,.21,.86,.45,.8,-1],[9,-11,39],[-6,15,19],[6,9,12],[-5,-9,6]),
      key(62,[0,-.5,17],[.05,.12,.41,.09,0,-1],[7,6,41],[-8,13,17],[5,9,12],[-5,-9,6]),
      key(64,[-1,1,17],[.33,-.01,-.22,-.17,-1,-1],[5,19,30],[-10,4,20],[4,7,10],[-5,-10,6]),
      key(70,[-1,2,16],[.66,-.15,-.83,-.51,-2,-1],[3,24,13],[-9,-8,28],[4,1,7],[-4,-10,8]),
      key(75,[0,1,16.4],[.48,-.09,-.41,-.31,-1,-1],[8,15,12],[-10,2,35],[4,-6,7],[-4,2,10]),
      key(78,[.6,2,16],[.54,.13,.52,.2,-2,-1],[10,0,18],[-5,22,17],[4,-10,7],[-5,7,12]),
      // One wider lift above the temple, two palms directing the last
      // blade past the toes. Open the legs again to catch the landing.
      key(84,[0,0,17],[.12,.06,.25,.22,0,-1],[8,6,36],[-7,13,33],[5,-9,5],[-5,8,12]),
      key(87,[0,-1,17.6],[-.08,.04,.19,.28,1,-1],[6,3,42],[-6,8,42],[6,-8,6],[-6,8,13]),
      key(91,[0,1,17],[.36,.01,.08,.25,-1,-1],[6,18,31],[-6,20,28],[5,-9,6],[-6,7,10]),
      key(95,[0,2,16],[.78,.06,.08,.15,-3,-1],[6,21,11],[-6,23,12],[5,-11,6],[-5,2,8]),
      key(102,[0,1,16.5],[.57,.12,.28,.23,-2,-1],[11,11,11],[-9,19,15],[5,-10,4],[-6,7,6]),
      key(110,[0,0,16],[.26,.14,.32,.21,-1],[13,0,20],[-10,14,21],[6,-8,3],[-6,10,2]),
      key(land,[0,1,13.2],[.43,.13,.46,.26,-2],[11,-4,14],[-9,15,19],[6,-8,1],[-6,10,1]),
      key(117,[1,2,10.5],[.64,.12,.57,.32,-2],[9,-3,10],[-8,16,15],[6,-8,1],[-6,10,1]),
      key(125,[.6,0,14.7],[.25,.07,.38,.26,-1],[9,2,17],[-7,12,23],[5,-7,1],[-6,10,1]),
      ready(134)
    ];
  }

  // Freeze the throw on its own corrected root even after the next cast.
  // A blocked zone glances off the near face, with no floor dent beyond it.
  function plunge(s,space,d,i){
    const {t,dx=1,dy=0,live}=s.sequence;
    const root=space.root(Math.min(t,d.go)),ground=axes([root.x,root.y],dx,dy);
    const [gx,gy]=ground(d.along,d.side);
    const wall=live&&s.map&&A.street.trace(s,root,{x:gx,y:gy},{cover:plan.contact.cover});
    const clear=wall?clamp((wall.distance-1)/Math.hypot(d.along,d.side)):1;
    const [x,y]=ground(d.along*clear,d.side*clear);
    const [forward,side,high]=d.seat;
    const [sx,sy]=ground(forward*clear,side*clear);
    const z=A.projected(root).z+high;
    const a=[sx,sy-z],b=[x,y-(wall?12:0)];
    const span=(d.at-d.go)*(.3+.7*clear),age=t-d.go-span;
    const u=clamp((t-d.go)/span),v=u*(.42+.58*u);
    const run=b[0]-a[0],fall=b[1]-a[1],dist=Math.hypot(run,fall);
    const turn=dist>.1?Math.atan2(fall,run):Math.PI/2,sign=dx<0?-1:1;
    const grow=ease(t,d.open+3,d.go-2);
    const here=[a[0]+v*run,a[1]+v*fall];
    const ring=age>0 ? .075*Math.sin(1.25*age)*Math.exp(-.3*age)*sign : 0;
    const axis=axes(here,Math.cos(turn+ring),Math.sin(turn+ring),sign);
    const len=d.len*(.18+.82*grow),seat=axis(-.48*d.len);
    const bend=age>0?ease(age,0,2.5):0;
    const spent=ease(age,i===3?11:7,i===3?26:19);
    const face=axis(-.48*d.len*(1-grow));
    const tip=axes(face,Math.cos(turn+ring),Math.sin(turn+ring),sign);
    return {d,i,t,dx,dy,wall,axis,tip,seat,turn,grow,age,u,v,dist,
      floor:mix(sy,y,v),deck:axes([x,y],dx,dy),
      len:len*(1-.24*bend)*(1-spent),w:d.w*grow*(1-.54*spent),
      alpha:1-(wall?ease(age,-1,4):spent)};
  }

  // A shallow fuller, a high ridge above it and a doubled lip at the
  // shoulder. The sharply reflected skyline travels along the rigid facets.
  function steel(c,f){
    const {d,t,i,tip,turn,seat,len,w,grow,alpha,age}=f;
    if(alpha<=0)return;
    const round=1-ease(t,d.open+4,d.go-4);
    if(round>0)bead(c,seat,d.w*1.22*ease(t,d.open,d.open+5)*round,1.8*(1-round),turn,i===1?'pearl':'gold');
    if(len<1||w<.16)return;
    const at=(u,v=0)=>tip(-len*u,w*v),nose=at(0),tail=at(1);
    const shoulder=.61+.04*i;
    const face=(k,pad=0)=>[tip(.42*pad),tip(-len*.28,k*(w*.42+pad)),
      tip(-len*shoulder,k*(w+pad)),tip(-len*.91,k*(w*.52+pad)),
      tip(-len-.8*pad),at(shoulder,.13)];
    const glint=.45+.16*Math.sin(i*2+t*.32);
    const sun=ramp(c,tail,nose,[[0,'#ab5137'],[.13,'#ffbf49'],[glint-.1,'#fffbe2'],
      [glint,'#fff'],[glint+.04,'#df862a'],[.73,'#ffe783'],[1,'#fffffa']]);
    const shade=ramp(c,tail,nose,[[0,'#602337'],[.17,'#cd632c'],[.37,'#ffb240'],
      [.44,'#9b3e35'],[.58,'#642139'],[.8,'#ffc555'],[1,'#fff6cc']]);
    c.save();c.globalAlpha*=alpha;
    shape(c,[...face(-1,.7).slice(0,5),...face(1,.7).slice(1,4).reverse()],ink);
    shape(c,face(1),shade);shape(c,face(-1),sun);
    shape(c,[nose,at(shoulder,-.15),at(.96),at(shoulder,.15)],'#fffced');
    shape(c,[at(.12),at(shoulder,.24),at(.93,.17),at(shoulder,.52)],'#693144');
    shape(c,[nose,at(shoulder,.96),at(.92,.46),at(shoulder,.76)],'#ffdd7c');
    shape(c,[nose,at(shoulder,-1),at(.91,-.52),at(shoulder,-.74)],'#fffedc');
    shape(c,[at(.44,.16),at(shoulder,.25),at(.82,.2)],split);
    // The travelling cut catches the tip a beat before it leaves.
    const k=1-ease(t,d.go-9,d.go-1);
    if(k>0&&k<1){
      const h=.86*Math.min(k/shoulder,(1-k)/(1-shoulder));
      shape(c,[at(k+.042,-h),at(k-.02,-h),at(k-.07,h),at(k-.05,h)],'#fff');
      light(c,at(k),8,4,.56,'#fff4cd',turn);
    }
    if(age<3)light(c,tip(0),4+w,3+w*.52,.64*grow,'#fff8d2',turn);
    c.restore();
  }

  // A fresh bead precipitates in the air for every throw. Mirror threads
  // wind in from opposite sides and turn once under the leading edge.
  function call(c,f){
    const {d,t,seat,axis,turn,i}=f;
    const age=t-d.open,k=ease(age,0,5)*(1-ease(t,d.go-2,d.go+2));
    if(k<=0)return;
    light(c,seat,18,12,.32*k,'#ffad49',turn);
    for(let j=0;j<2;j++){
      const side=j?1:-1;
      const across=(1-ease(t,d.open+2,d.go))*(15+4*j)+d.w;
      const w=ease(t,d.open+j,d.go-2),list=[];
      for(let n=0;n<=14;n++){
        const u=n/14,a=(u*1.05+w*.64+i*.11)*TAU;
        const radius=across*(1-u*.82);
        list.push(axis(-d.len*(1.18-.87*u)+side*radius*.38*Math.cos(a),
          side*radius*Math.sin(a)));
      }
      thread(c,list,.92-.21*j,j?'#ff9464':'#ffe099',k,{glow:.8});
    }
    star(c,axis(0),turn,.43*k*ease(t,d.go-7,d.go-2));
  }

  // A single loose half-turn peels off each heel. The two strokes straighten
  // in flight and run down the very same line after the point has stopped.
  function trail(c,f){
    const {d,t,i,axis,dist,age,v,u,turn}=f;
    const k=ease(t,d.go,d.go+3)*(1-ease(age,0,8));
    if(k<=0)return;
    const heel=d.len*.57,span=v*dist+d.len*.72;
    const begin=mix(span,heel*.26,ease(age,-1,8)),stop=heel*(1-ease(age,0,5));
    const size=i===3?1.3:1;
    light(c,axis(-begin*.61),begin*.54,8*size,.22*k,'#ff963c',turn);
    for(let j=0;j<3;j++){
      const list=[],side=j===0?0:j===1?-1:1;
      for(let n=0;n<=15;n++){
        const w=n/15,x=mix(begin,stop,w),bend=side*(1-w);
        const curl=10*Math.sin((w*1.2+.11*i-.44*u)*TAU)*(1-ease(u,.08,.78));
        list.push(axis(-x,bend*(curl+2+j)));
      }
      thread(c,list,(j===0?1.56:.71)*size,['#ffb635','#ffe6a2','#f68a58'][j],k,
        {glow:j===0?1:.5,taper:w=>Math.sin(Math.PI*w)**.58*(.46+w*.74)});
    }
  }

  // The moving shadow narrows into a hairline in the paving. Its short
  // lateral spray reaches the radius of the live disc. Chips outlast it.
  function paving(c,f){
    const {d,age,dx,dy,deck,v,t,wall}=f;
    if(wall||age>=11)return;
    const glow=ease(t,d.go,d.at)*(1-ease(age,2,11));
    if(glow<=0)return;
    const along=Math.atan2(dy,dx);
    if(age<0){
      const foot=deck((1-v)*(d.seat[0]-d.along),(1-v)*(d.seat[1]-d.side));
      light(c,foot,16,5,.29*glow,'#ffbf5a',along);
      return;
    }
    const r=d.reach,burst=1-ease(age,2,8);
    light(c,deck(0),1.75*r,.88*r,.72*glow,'#ff9d33',along);
    c.save();c.globalAlpha*=glow;
    shape(c,[deck(-r*.53,-1),deck(3,-2.2),deck(r*.73),deck(0,2.1)],'#582436');
    for(let j=0;j<5;j++){
      const a=TAU*(j+.16*noise(j,f.i))/5,x=Math.cos(a)*r,y=Math.sin(a)*r;
      shape(c,[deck(-.7,-.8),deck(x,y),deck(1,1)],j%2?'#ffe59a':'#fff8df');
    }
    c.restore();
    light(c,deck(0),r,3,.72*burst,'#fff5b7',along);
  }

  // Each chip twists about its long edge, showing a broad warm face and
  // a cool narrow back. The last loose scales drop from the sinking heel.
  function scales(c,f,front){
    const {d,age,i,deck,dx,dy,wall}=f;
    if(wall||age<=0)return;
    for(let j=0;j<(i===3?10:6);j++){
      const n=i*17+j,loose=j%3===2;
      const delay=loose?9+5*noise(n):1.8*noise(n);
      const u=(age-delay)/(14+(loose?12:7)*noise(n,1));
      if(u<=0||u>=1)continue;
      const speed=1-(1-u)**2,a=noise(n,2)*TAU;
      const distance=d.reach*(.6+1.1*noise(n,3))*speed;
      const along=Math.cos(a)*distance+(loose?-9*(1-u):3*speed);
      const side=Math.sin(a)*distance;
      if((dy*along+dx*side>0)!==front)continue;
      const h=(loose?d.len*.46*(1-u):0)+4*u*(1-u)*(7+16*noise(n,4));
      const [x,y]=deck(along,side),phase=TAU*(noise(n,5)+u);
      const p=axes([x,y-h],Math.cos(phase),Math.sin(phase));
      const size=(1-ease(u,.66,1))*(1+noise(n,6)*1.9);
      const w=size*(.12+.36*Math.abs(Math.sin(phase*1.7)));
      shape(c,[p(-size),p(-.24*size,-w),p(size),p(.19*size,w)],j%2?'#f98e3e':'#ffd657');
      shape(c,[p(-size),p(-.24*size,-w),p(size)],Math.cos(phase)>0?'#fffce3':'#a04940');
    }
  }

  // The rehearsal dummy is on the centre line. Both flanking strikes
  // miss it, and the first push completes before the fourth point arrives.
  const centre=[{group:1,at:contact,x:458,y:232,z:0},
    {group:4,at:points[3].at,x:458+points[0].response.push,y:232,z:0}];
  function react(age,base){
    const t=age+contact,last=t>=centre[1].at,hit=centre[+last];
    const {span,push,lift,hang}=points[hit.group-1].response;
    const a=t-hit.at,u=hang?clamp(a/hang):1,down=Math.max(16,hang);
    return {x:base.x+hit.x-458+push*(1-(1-clamp(a/span))**3),z:4*lift*u*(1-u),
      flash:Math.max(0,23-a),stun:Math.max(0,down-a),recover:a<down?0:Math.max(0,down+14-a)};
  }

  // Only confirmed bodies throw a high, sideways spray. A bare landing
  // has the pavement cut and a few scales at ankle height.
  function bite(c,s,frames){
    const q=s.sequence;
    for(const hit of q.live ? q.hits||[] : centre){
      const age=q.t-hit.at;
      if(age<0||age>=14)continue;
      if(q.live&&!s.targets.some(v=>v.id===hit.targetId&&!v.tags?.['tag:invulnerable']))continue;
      const f=frames[hit.group-1];
      if(!f||f.wall)continue;
      const at=[hit.x,hit.y-hit.z-12],size=f.i===3?1:.7;
      const open=1-(1-clamp((age+1)/10))**2,k=1-ease(age,3,14);
      star(c,at,f.turn-.17,.91*size*(1-ease(age,0,8)));
      for(let i=0;i<6;i++){
        const a=f.turn+(i%2?1:-1)*(.67+.47*i),reach=(14+17*noise(i,f.i))*open*size;
        const ray=axes(at,Math.cos(a),Math.sin(a)),from=reach*ease(age,1,15);
        const list=Array.from({length:7},(_,j)=>ray(mix(from,reach,j/6),.2*j*j*open));
        thread(c,list,(i%2?1:.64)*size,i%2?'#ffb83e':'#ffefbd',k,{glow:.6});
      }
    }
  }

  // Split the airborne silhouette where a nearer actor or prop hides it.
  // Terrain cover is resolved independently above by the same street trace
  // as the contact. Projected feet are only for the two drawing passes.
  function bodyPass(c,f,front,bodies,props,on){
    const [px,py]=f.axis(0),r=f.d.len+24,boxes=[];
    for(const [x,y] of bodies)
      if(y>f.floor+.5&&Math.abs(x-px)<r+16&&Math.abs(y-py)<r+54)
        boxes.push([x-16,y-51,32,55]);
    for(const b of props)
      if(b.y>f.floor&&b.x<=px+r&&b.x+b.w>=px-r&&b.y-32<py+r)
        boxes.push([b.x,b.y-32,b.w,b.h+32]);
    if(!front&&!boxes.length)return;
    c.save();
    if(front){
      const reach=r+f.dist+40;
      for(const box of boxes){
        c.beginPath();c.rect(px-reach,py-reach,2*reach,2*reach);c.rect(...box);c.clip('evenodd');
      }
    }else{
      c.beginPath();for(const box of boxes)c.rect(...box);c.clip();
    }
    if(on('giltfall-trail'))trail(c,f);
    if(on('giltfall-call'))call(c,f);
    if(on('giltfall-steel'))steel(c,f);
    c.restore();
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<=decision||q.t>=end||q.idle||q.live&&!q.committed)return;
    const space=A.direction.space(p,q),bodies=[];
    if(s.someBody)s.someBody((x,y)=>{bodies.push([x,y]);return false;});
    else for(const v of [p,...s.targets])bodies.push([v.x,v.y-v.z]);
    const frames=points.map((d,i)=>q.t>d.open&&q.t<d.at+41?plunge(s,space,d,i):null);
    for(const f of frames.filter(Boolean).sort((a,b)=>a.floor-b.floor)){
      if(!front&&on('giltfall-paving'))paving(c,f);
      if(f.alpha>0)bodyPass(c,f,front,bodies,s.map?.props||[],on);
      if(on('giltfall-scales'))scales(c,f,front);
    }
    if(front&&q.t>=contact&&on('giltfall-bite'))bite(c,s,frames);
  }

  A.arts[id]={
    id,title,element,tier,kind:'combo',source:'Arena/samples/giltfall.js',ready:1798404000006,
    idea:'横冲起跳，提膝引掌。肩头先沁出一滴流金，牵成金锥斜钉在落脚处。左右两锋紧随其后，分开两侧的敌人。人还在往前，双掌已经压下最后一道长锋，直取前排。',
    scale:'金系三阶 · 把错金穿阵锥的平射改成四次落点打击。起跳后可以转向，出锋时锁定落线。每一锋只在触地时震开近旁的敌人，脚一沾地就能接招。',
    poseNote:'踏实前脚，蹬地提膝，抬肘过肩。右掌斜切带出前两锋，左肩跟进送出侧锋。双掌提到额前再向下压，前脚探地，屈膝卸力。',
    inputSources:[
      {key:1,branch:'rush',detail:'横冲抢进，前脚接住冲势'},
      {key:2,branch:'jump',detail:'借步起跳，空中转向选择落线'},
      {key:3,ability:'lance',detail:'在肩头接连牵出四枚金锥，斜钉在落脚处和前方'}
    ],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'giltfall-steel',name:'错面金锥',at:72},
      {id:'giltfall-call',name:'凝珠抽丝',at:61},
      {id:'giltfall-trail',name:'斜坠双缕',at:76},
      {id:'giltfall-paving',name:'入地金痕',at:85},
      {id:'giltfall-bite',name:'破锋迸光',at:107},
      {id:'giltfall-scales',name:'碎金翻落',at:115}
    ]
  };
})();
