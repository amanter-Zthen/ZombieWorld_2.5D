// E-06 · Two departures from the same physical jump. The standalone wash
// leaves under the sole. The second spring carries the wind to the kick.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {PI,sin,cos,round}=Math, tau=2*PI;
  const unit=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{const u=unit(t);return u*u*(3-2*u);};
  const out=t=>1-(1-unit(t))**2;
  const seal=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
  const call=56,plant=66,launch=111,contact=125,breakAt=43,down=86,land=172;
  const hitX=454,street=232;
  const jump=A.motionById('motion.jump'),from=330;
  const endJump=jump.wind+jump.active,apex=jump.wind+jump.active/2;
  const stride=jump.distance/jump.active,jumpAt=t=>A.motionSample(jump,t);
  const dz=t=>4*jump.height*(1-2*(t-jump.wind)/jump.active)/jump.active;
  const at=from+jumpAt(plant).distance,high=jumpAt(plant).z,H=jumpAt(apex).z;
  const footX=at+7,footY=street-high+3,top=1.94*H;
  // The cubic with these exact endpoint velocities reproduces M-0009's
  // parabolic rise and descent, including its apex, before either wind exit.
  const jumpX=[[0,from],[jump.wind-1,from],[jump.wind,from,stride],[plant,at,stride],[plant+3,at+2,.25]];
  const jumpZ=[[0,0],[jump.wind,0,dz(jump.wind)],[plant,high,dz(plant)]];
  const steps=[[0,'屈膝起跳'],[6,'向前腾空'],[apex,'越过跳跃顶点'],[call,'风托脚底'],[plant,'脚掌压风']];
  const study={
    join:plant,contact,peak:145,recoverAt:land,end:254,hold:3,
    decisionSpan:[call,plant],focus:[call,58,64,plant,1],
    inputs:[[1,'跳跃',0],[2,'踏风',call],[3,'攻击',plant]],
    beats:[...steps,[70,'蹬风再起'],[86,'腾身转髋'],[98,'二次腾空顶点'],[104,'收膝聚风'],
      [launch,'斜下蹬踢'],[contact,'风刃触地'],[134,'旋风拔起'],[145,'借风翻身'],
      [162,'顺势分流'],[land,'折返落地'],[190,'余风送出'],[211,'人偶落地'],[254,'站定']],
    x:[...jumpX,[82,409,.47],[95,412],[105,406,-.78],[launch,400,-1.1],[118,381,-3.75],
      [126,357,-2.35],[141,336,-.76],[land,328,-.26],[179,326],[201,329],[254,329]],
    z:[...jumpZ,[69,high-1.4],[73,high+9,3.61],[98,top],[launch,top-5,-.55],
      [115,top-6.1,-.08],[121,top-6.7,-.15],[142,top*.81,-1.63],[171,3.62,-3.62],[land,0],[254,0]],
    response:{push:83,span:down,lift:46,hang:down},dust:[]
  };
  const single={
    join:plant,contact:78,peak:83,recoverAt:endJump,end:endJump+45,hold:2,focus:[52,56,63,69,.7],
    inputs:[[2,'踏风',0]],
    beats:[...steps,[70,'蹬风外送'],[78,'劲风掠身'],[88,'余风贴地'],[endJump,'屈膝落地'],[endJump+45,'站定']],
    x:[...jumpX,[79,405,.36],[endJump,409,.19],[endJump+7,410],[endJump+45,410]],
    z:[...jumpZ,[endJump,0,dz(endJump)],[endJump+1,0],[endJump+45,0]],
    response:{push:53,span:36,lift:8,hang:22},dust:[]
  };
  // Focus accumulation can leave a whole tick a few ulps short of landing.
  const elapsed=age=>Math.abs(age-round(age))<1e-7?round(age):age;
  function radial(t,base){
    const age=elapsed(t);
    const x=base.x-footX,y=base.y-street,r=Math.hypot(x,y)||1;
    const travel=45*out(age/21)+8*out(age/39);
    const u=unit(age/22);
    return {x:base.x+x/r*travel,y:base.y+y/r*travel,z:32*u*(1-u),
      flash:Math.max(0,17-2*age),stun:Math.max(0,22-age),recover:age<22?0:Math.max(0,34-age)};
  }

  // The dummy travels with the leaning updraft, then follows its leading edge.
  // Every distance starts at the struck body, never at the rehearsal mark.
  const bend=(age,q)=>q*(7+16*out(age/38)+5*sin(age*.125+q*2));
  function spin(t){
    const u=unit((t-3)/62);
    return 2*(tau*u-.32*sin(tau*u));
  }
  function react(age,base){
    const t=elapsed(age),mark=base.x-4;
    const take=unit((t-breakAt)/(down-breakAt)),rise=out(t/34),turn=spin(t);
    const orbit=Math.min(t,breakAt);
    const axis=mark+7*out(orbit/6)+rise*(bend(orbit,.63)+6*sin(spin(orbit)))+4*(1-rise);
    const x=axis+(base.x+68-axis)*take*(1.24-.24*take)+15*out((t-down)/26);
    const z=t<breakAt ? 46*rise+2*sin(turn)*rise*unit((breakAt-t)/8)
      : (1-take)*(46+35*take);
    return {x,z,roll:t<down?turn:0,control:t<breakAt?'旋风托起':null,
      flash:Math.max(0,18-t*1.72),stun:Math.max(0,down-t),recover:t<down?0:Math.max(0,down+15-t)};
  }

  const drifts=Array.from({length:132},(_,age)=>react(age,{x:0}).x);
  function drift(age){
    const v=Math.max(0,Math.min(130,age)),i=Math.floor(v);
    return drifts[i]+(drifts[i+1]-drifts[i])*(v-i);
  }

  // Carry the compression through the same passing key in both cuts.
  const stance=[0,[0,0,16.8],[.07,0,.22,.19],[8,4,20],[-6,10,24],[5,-6,1],[-5,6,1]];
  function stepPoses(t){
    return [
      [t-20,[1,0,16],[.08,.03,-.29,-.36,1],[9,13,31],[-7,-8,25],[6,-5,7],[-5,11,11]],
      [t-14,[0,0,16],[.07,.08,.23,.17,1],[8,3,32],[-8,7,32],[5,5,14],[-6,0,6]],
      [t-9,[0,1,15],[.26,.14,.82,.57],[8,-9,25],[-7,15,32],[5,13,10],[-6,-9,6]],
      [t-4,[1,2,16],[.34,.1,.86,.58,-1],[8,-11,22],[-7,15,29],[5,11.4,4],[-6,-13,7]],
      [t,[1,2,13],[.49,.13,.65,.47,-2],[9,-6,17],[-6,15,25],[5,7,1],[-6,-11,7]],
      [t+3,[1,2,10],[.64,.14,.54,.32,-2],[9,0,13],[-6,14,19],[5,5,1],[-6,-8,8]]
    ];
  }
  const leap=[stance,
    [4,[0,-2,10.5],[.6,.04,.22,.19,-2],[8,-7,14],[-6,2,19],[5,-6,1],[-5,6,1]],
    [8,[0,2,17.4],[.3,.03,-.04,.1,-1],[8,8,23],[-6,15,28],[5,-9,1],[-5,6,5]],
    [16,[-1,1,18],[.17,-.06,-.47,-.29],[7,15,32],[-7,-4,24],[5,-13,4],[-5,9,9]],
    [31,[0,1,16],[.22,-.04,-.74,-.51,-1],[6,15,33],[-8,-11,21],[6,-11,8],[-5,12,12]],
    ...stepPoses(plant)
  ];
  function releasePoses(){
    const t=plant,land=endJump;
    return [...leap,
      [t+7,[0,0,16.6],[.28,0,.06,.08],[10,8,26],[-9,12,29],[5,4,1],[-7,-10,11]],
      [t+13,[0,0,17.2],[-.14,-.12,-.69,-.42,2],[10,17,33],[-10,-12,26],[5,6,2],[-6,-11,9]],
      [t+17,[-1,1,16],[.09,.03,-.24,-.06,1],[9,8,33],[-6,-6,26],[5,9,5],[-5,-10,6]],
      [land-9,[0,1,16],[.15,.1,.55,.24],[7,-9,23],[-6,15,29],[5,12,4],[-5,-10,5]],
      [land,[0,0,15],[.28,.08,.52,.31],[8,-6,22],[-6,14,26],[5,9,1],[-5,-10,2]],
      [land+6,[0,1,9.3],[.68,.13,.32,.21,-2],[8,4,13],[-6,14,19],[5,8,1],[-5,-10,1]],
      [land+16,[0,0,14],[.31,.03,.06,.18],[8,5,16],[-6,12,24],[5,7,1],[-5,-10,1]],
      [land+26,[0,0,15.6],[.13,.02,.17,.19],[8,5,20],[-6,11,25],[5,-3,4],[-5,-2,3]]
    ];
  }
  const keys=[...leap,
    [74,[1,0,14],[.4,.15,1.34,.78,-1],[7,-11,20],[-5,15,24],[5,3,1],[-6,-8,12]],
    [81,[0,0,17],[.13,.05,1.77,1.15],[7,-13,27],[-6,14,31],[6,-8,3],[-6,7,13]],
    [88,[0,-1,17],[.05,.25,2.19,1.57,-1],[1,-16,31],[3,11,26],[-1,-11,6],[-3,10,10]],
    [94,[0,-1,15],[.08,.36,2.5,1.96,-1],[-6,-12,28],[7,12,22],[-5,-10,8],[2,4,7]],
    [103,[-1,0,15],[.24,.24,1.64,2.33,-1],[-9,-8,25],[10,11,24],[5,1,14],[3,8,6]],
    [108,[0,1,16],[-.38,-.11,-.23,.04,1],[8,7,26],[-9,-11,23],[8,12,13],[-6,-7,9]],
    [111,[0,1,16],[-.82,-.08,-1.05,-.99,3],[7,7,25],[-8,-18,17],[5,16,1],[-6,-11,10]],
    [116,[0,1,16],[-.94,.03,-1.33,-1.22,4],[6,6,24],[-7,-21,15],[5,18,1],[-6,-10,9]],
    [123,[0,0,15],[-.71,.07,-.97,-.84,3],[7,8,24],[-7,-18,18],[5,16,4],[-6,-11,8]],
    [137,[1,0,16],[-.29,.15,-.35,-.23,2],[9,8,28],[-9,-7,29],[8,7,12],[-5,-9,5]],
    [157,[0,0,16],[.16,.12,.32,.26],[7,-4,24],[-6,14,27],[6,-9,3],[-5,11,8]],
    [172,[0,0,15],[.28,.08,.53,.31],[9,-5,21],[-6,13,23],[6,-10,1],[-6,10,2]],
    [179,[0,-2,9],[.7,.06,.26,.13,-2],[10,2,10],[-7,15,17],[6,-8,1],[-6,12,1]],
    [191,[0,-1,13],[.4,.09,.36,.19,-1],[8,-1,16],[-6,12,22],[6,-10,1],[-6,9,1]],
    [207,[0,0,16],[.1,.08,.44,.31,1],[9,2,22],[-6,12,26],[5,-8,1],[-5,10,1]],
    [226,[0,0,15.7],[.13,0,.21,.12],[9,5,20],[-6,11,24],[5,-6,3],[-5,8,1]],
    [245,[0,0,16.5],[.1,0,.21,.17],[8,4,21],[-6,11,24],[5,-6,1],[-5,6,1]]
  ];
  const track=(rows,end)=>({ready,key})=>[...rows.map(args=>key(...args)),ready(end)];

  // Provisional K3 wind reference, pending the creator's review.
  // A current is drawn as the ground it crossed in its last few ticks. Fast
  // air is long and thin. Slowing air shortens, breaks from the tail, then
  // leaves scraps. Nothing here fades as a sheet or turns about a flat hub.
  //   Keep at every tier: the cut sizes (one broken fold, slivers, threads,
  //     scraps), one readable path, near air larger and faster than far air,
  //     dark rim under a lit edge, and an ending that breaks up on the move.
  //   K2: one surge. Solo keeps the forward sheet at about 70% run and drops
  //     the return sheet. The combo keeps the kick and ground sweep, with a
  //     knee-high lift and half the departing currents.
  //   K1: one gesture. Solo is the sole pad and a short forward skim. The
  //     combo is the instep threads and the pointed contact, without a column.
  // Reduce run, life, row counts and repeat surges. Never widen the strokes.
  const tones=['#075563cc','#087981','#12bcaa','#68ffcf','#baffdf','#f1fff5'];
  const {max,min,abs,ceil,hypot}=Math;
  const rnd=(i,k)=>{const v=sin(i*12.9898+k*78.233+1.7)*43758.5453;return v-Math.floor(v);};
  const rows=(salt,n,build)=>Array.from({length:n},(_,i)=>
    ({seed:salt*97+i,...build(i,(k,a,b)=>a+(b-a)*rnd(i+salt*31,k))}));
  // Four cuts share one flight at small offsets: a lead sheet, two outer
  // contours and an inner thread. Families keep fine lines one body of air.
  const beside=[[0,0,0],[.7,3.6,2.4],[1.5,6.8,-2.6],[.4,-3.8,1.2]];
  const family=(salt,n,build)=>Array.from({length:4*n},(_,i)=>{
    const g=i>>2,j=i&3,[delay,out,up]=beside[j];
    return {seed:salt*97+i,...build(g,(k,a,b)=>a+(b-a)*rnd(g+salt*31,k),j,{delay,out,up,thin:[0,1.3,.85,1.15][j]})};
  });

  // Integer pixels, gathered by tone. One fill per tone keeps overlapping
  // threads flat and puts every lit edge above every dark rim.
  function brush(c){
    const bank=tones.map(()=>[]);
    function dot(k,x,y,w=1,h=1){
      const row=bank[max(0,min(5,k))],n=row.length;
      if(n && h===1 && row[n-1]===1 && row[n-3]===y){
        if(x===row[n-4]+row[n-2]){row[n-2]+=w;return;}
        if(x+w===row[n-4]){row[n-4]=x;row[n-2]+=w;return;}
      }
      row.push(x,y,w,h);
    }
    function plane(k,points){
      let low=Infinity,high=-Infinity;
      for(const [,y] of points){low=min(low,y);high=max(high,y);}
      const crossings=[];
      for(let y=round(low);y<round(high);y++){
        crossings.length=0;
        const row=y+.5;
        let [a,b]=points.at(-1);
        for(const [x,h] of points){
          if((h>row)!==(b>row))crossings.push(a+(x-a)*(row-b)/(h-b));
          a=x;b=h;
        }
        crossings.sort((a,b)=>a-b);
        for(let i=1;i<crossings.length;i+=2){
          const x0=round(crossings[i-1]),x1=round(crossings[i]);
          if(x1>x0)dot(k,x0,y,x1-x0);
        }
      }
    }
    // Points are [x,y,near,visible], from the tail to the leading tip.
    function thread(pts,k,seed,wear,body){
      let total=0,n=0,px,py;
      for(let i=1;i<pts.length;i++)total+=max(1,ceil(max(abs(pts[i][0]-pts[i-1][0]),abs(pts[i][1]-pts[i-1][1]))));
      for(let i=1;i<pts.length;i++){
        const [x0,y0]=pts[i-1],[x1,y1,,show]=pts[i],m=max(1,ceil(max(abs(x1-x0),abs(y1-y0))));
        for(let j=0;j<m;j++){
          const f=n++/total;
          if(!show || f<wear && rnd(n>>1,seed)<.64 || f<.14 && n&1)continue;
          const x=round(x0+(x1-x0)*j/m),y=round(y0+(y1-y0)*j/m);
          if(x===px && y===py)continue;
          px=x;py=y;
          if(body && f>.3 && f<.92)dot(k-2,x,y+1);
          dot(k+(f>.68)-(f<.36),x,y);
        }
      }
    }
    // A plane tumbling in depth shows its face, its edge, then its dark back.
    function chip(x,y,dx,dy,size,spin,k){
      const turn=cos(spin);
      if(size<1.3){
        dot(k,round(x),round(y),size<.7?1:2,size>1 && abs(turn)>.5?2:1);
        return;
      }
      const d=1/(hypot(dx,dy)||1),l=1.5*size*d,h=size*max(.32,abs(turn))*d;
      const cut=(a,b)=>[x+a*l*dx-b*h*dy,y+a*l*dy+b*h*dx];
      const face=[cut(1.2,.1),cut(.1,.9),cut(-.9,.35),cut(-.25,-.1),cut(-.7,-.85),cut(.3,-.6)];
      plane(0,face.map(([a,b])=>[a-.6,b+1.2]));
      plane(k+(turn>0?1:0),face);
    }
    // One folded sheet with a bitten underside. The tail tears off as facets.
    function vane(pts,w,k,seed,wear){
      const n=pts.length-1,flip=pts[n][0]<pts[0][0]?-1:1,notch=.36+.26*rnd(seed,3);
      const edge=pts.map((p,i)=>{
        const a=pts[max(0,i-1)],b=pts[min(n,i+1)],x=b[0]-a[0],y=b[1]-a[1],d=flip/(hypot(x,y)||1);
        const f=i/n,h=.5*w*sin(PI*f)**.72*(.5+.85*f);
        const bite=max(0,1-abs(f-notch)/.13);
        return {p,f,h,nx:y*d,ny:-x*d,low:h*(1-.95*bite)};
      });
      const line=(row,side)=>row.map(e=>{const v=side(e);return [e.p[0]+e.nx*v,e.p[1]+e.ny*v];});
      const sheet=(k,row,a,b)=>plane(k,line(row,a).concat(line(row,b).reverse()));
      let run=[];
      function paint(){
        if(run.length>1){
          sheet(0,run,e=>e.h,e=>-e.low-1.1*min(1,e.h));
          sheet(k,run,e=>e.h,e=>-e.low);
          sheet(k+1,run,e=>e.h,e=>.1*e.h-.2);
          const lit=run.filter(e=>e.f>.42).map(e=>[e.p[0]+e.nx*e.h*.75,e.p[1]+e.ny*e.h*.75,0,true]);
          if(lit.length>2)thread(lit,4,seed,0,false);
        }
        run=[];
      }
      for(const e of edge){
        if(e.p[3] && e.f>=wear)run.push(e);
        else paint();
      }
      paint();
      if(wear>.06)for(let j=0;j<4;j++){
        const f=wear*(.94-.23*j),e=edge[round(f*n)],i=round(f*n);
        if(!e.p[3])continue;
        const o=pts[min(n,i+1)],side=(rnd(seed,j+7)-.5)*w*(1.2+2*(wear-f));
        chip(e.p[0]+e.nx*side,e.p[1]+e.ny*side,o[0]-e.p[0]||1,o[1]-e.p[1],
          max(.6,w*.42*(1-.7*(wear-f))),seed+j+wear*7,k);
      }
    }
    function flush(){
      for(const [k,row] of bank.entries()){
        if(!row.length)continue;
        c.fillStyle=tones[k];c.beginPath();
        for(let i=0;i<row.length;i+=4)c.rect(row[i],row[i+1],row[i+2],row[i+3]);
        c.fill();
      }
    }
    return {thread,vane,chip,flush};
  }

  // pos(age) is one complete flight. The far half paints under the bodies,
  // the near half over them, split where the current crosses in depth.
  function fly(b,front,pos,age,row){
    const {life,lag,w,seed,tone=2}=row;
    if(age<=0 || age>=life+lag)return;
    const a=max(0,age-lag),z=min(age,life);
    if(z-a<.05)return;
    const n=w>1.8?12:w>1.1?7:5,pts=[];
    for(let i=0;i<=n;i++)pts.push(pos(a+(z-a)*i/n));
    let seen=false;
    for(let i=0;i<=n;i++){
      pts[i][3]=(pts[i][2]+pts[max(0,i-1)][2]>0)===front;
      seen||=pts[i][3];
    }
    if(!seen)return;
    const depth=pts[n>>1][2],u=age/life,wear=1.05*smooth((u-.5)/.6);
    const width=w*(depth>6?1.25:depth<-6?.78:1);
    const k=tone+(depth>2?1:0)-(u>.86?1:0);
    // Broad air stays behind the figures. Only thin cuts cross a face.
    if(width>1.8)b.vane(pts,front?min(width,2.6):width,k,seed,wear);
    else b.thread(pts,k,seed,wear,width>1.05);
  }
  function scrap(b,front,pos,age,row){
    const {life,size,seed,rate}=row;
    if(age<=0 || age>=life)return;
    const [x,y,near]=pos(age),[u,v]=pos(max(0,age-1.5)),f=age/life;
    if((near>0)!==front)return;
    b.chip(x,y,x-u||1,y-v,size*(near>5?1.3:1)*min(1,4*f)*(1-smooth((f-.55)/.5)),seed+age*rate,near>0?3:2);
  }
  function glint(c,[x,y],r,a){
    if(a<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#a4ffe8');g.addColorStop(.36,'#22d4af88');g.addColorStop(1,'#00888500');
    c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';c.fillStyle=g;
    c.fillRect(round(x-r),round(y-r),r*2,r*2);c.restore();
  }

  // The kicking foot in the rig's own axes. Older parts of its wake need the
  // pose and root of the tick that shed them, on any heading.
  let legs;
  function leg(t){
    if(!legs){
      const o={x:0,y:0,z:0},rf=(at,dx,dy)=>A.performance.joints(o,{id:'windstep',t:at,dx,dy}).rf;
      legs=Array.from({length:contact+25-plant},(_,i)=>{
        const a=rf(plant+i,1,0),b=rf(plant+i,0,1);
        return [a.x,-b.x,-.53*b.x-a.y];
      });
    }
    const v=max(0,min(legs.length-1,t-plant)),i=Math.floor(v),a=legs[i],b=legs[min(i+1,legs.length-1)];
    return a.map((n,j)=>n+(b[j]-n)*(v-i));
  }
  // All anchors are world marks from the shared space. The near axis always
  // faces the camera, so either facing keeps the same readable depth order.
  function scene(p,s){
    const q=s.sequence,S=A.direction.space(p,q),box=s.map?.bounds;
    const d=q.live && hypot(q.dx,q.dy),dx=d?q.dx/d:1,dy=d?q.dy/d:0,side=dx<0?-1:1;
    // Depth offsets are already foreshortened. Across the screen, on a cast
    // toward or away from the camera, the same spread is about twice as wide.
    // Ground air that meets the edge of the street turns up along it.
    function at(o,along,near,z,ref,r=0,a=0){
      let x=o.x+dx*along-2.2*dy*side*near+side*r*cos(a),y=o.y+dy*along+dx*side*near+.34*r*sin(a);
      const depth=y-ref;
      if(box){
        const u=max(box.x,min(box.x+box.w,x)),v=max(box.y-4,y);
        z+=.45*(abs(x-u)+v-y);x=u;y=v;
      }
      const v=S.project({x,y,z:max(0,z)});
      return [v.x,v.y,depth];
    }
    function foot(e){
      const v=S.root(e),[f,a,h]=leg(e);
      return {x:v.x+dx*f-dy*a,y:v.y+.53*(dx*a+dy*f),z:v.z+h,ref:v.y};
    }
    // Signed distances from a mark along the heading and toward the camera.
    const local=(o,v)=>[(v.x-o.x)*dx+(v.y-o.y)*dy,((v.y-o.y)*dx-(v.x-o.x)*dy)*side];
    const ground=(o,along,lateral)=>({x:o.x+dx*along-dy*side*lateral,y:o.y+dy*along+dx*side*lateral});
    const sole=S.point(footX,street,0,min(q.t,plant));
    const end=q.endX==null?S.point(hitX,street,0,min(q.t,launch)):{x:q.endX,y:q.endY};
    // Live targets are already limited to confirmed victims. Each one keeps
    // its own contact clock. The rehearsal supplies its single training mark.
    const hits=s.targets.map(v=>{
      const h=q.hits?.find(h=>h.targetId===v.id);
      return {v,x:h?.x??(q.live?q.impactX??v.x:458),y:h?.y??(q.live?q.impactY??v.y:street),
        at:h?.at??q.impactAt??q.contact};
    }).filter(h=>h.at<=q.t);
    return {q,S,at,foot,local,ground,sole,end,hits,dy,side,struck:!q.live || !!(q.hits??q.confirmedTargets)?.length};
  }

  // The falling foot lands on air drawn in from below and behind. The pad
  // flattens under the load, tears in the middle and is pushed away.
  const inflow=rows(1,24,(i,r)=>({at:call+.36*i,life:r(1,7.5,10.5),lag:3.4,w:i%6===2?2.3:i%3?.8:1.25,
    reach:r(2,17,39),drop:r(3,4,28),a:2.4*i,turn:r(4,.8,1.6)}));
  const shed=rows(2,15,(i,r)=>({at:plant+.35*i,life:r(1,11,18),lag:3.6,w:i%5===1?2:i%2?.8:1.2,
    reach:r(2,12,34),drop:r(3,9,30),a:2.4*i+.7}));
  function tread(w,b,t,front){
    const {sole,at}=w,z=high-1,ref=sole.y;
    for(const f of inflow)fly(b,front,age=>{
      const u=unit(age/f.life),e=u*u*(1.6-.6*u);
      return at(sole,-7*(1-e),2,z-f.drop*(1-e)**1.3,ref,f.reach*(1-e)+2,f.a+f.turn*e);
    },t-f.at,f);
    const k=t-plant,press=seal(k,-4,0,4,10);
    if(press>.03)for(let j=0;j<3;j++)for(const s of [-1,1]){
      const reach=(7+4*j+6*out((k+4)/7)),open=9*out((k-2)/8),pts=[];
      for(let i=0;i<=8;i++){
        const v=1-i/8,x=s*(reach*v+open)+2*j-2;
        const p=at(sole,x,j===2?5:-2-j,z-1.5*j+.02*x*x*(1-press*.5)-.6*max(0,k)*(1-v),ref);
        p[3]=(j===2)===front;pts.push(p);
      }
      pts.reverse();
      if(j===0)b.vane(pts,3*press+.6,2,j+s,.8*out((k-3)/8));
      else b.thread(pts,j===2?4:3,j+s,out((k-3)/8),j===1);
    }
    for(const f of shed)fly(b,front,age=>{
      const u=out(age/f.life);
      return at(sole,0,2,z-1-f.drop*u,ref,3+f.reach*u,f.a+.5*u);
    },t-f.at,f);
  }

  // Solo. Air slides off both ends of the sole, reaches the street, then
  // skims outward at different heights and speeds. The first three rows are
  // the actual pressure lanes, including both forward surges.
  const lanes=[[1,0,39,109,4.4],[1,4,32,117,3.2],[-1,3,32,91,3.5]];
  const flow=family(3,15,(g,r,j,o)=>{
    if(g<3){
      const [dir,delay,life,run,w]=lanes[g];
      return {at:69+delay+o.delay,life,run:run-2*j,w:o.thin||w,lag:10-j,dir,cross:0,from:2-2*g+.4*o.out,to:[3,-9,-3][g]+o.out,
        skim:5+2*g+1.4*o.up,curl:7,wave:g};
    }
    const cross=g%6===5?(g%12>6?1:-1):0,dir=g%5<3?1:-1;
    return {at:69+r(1,.5,10.5)+o.delay,life:r(2,24,38),lag:r(3,4.8,7.6)+.6*j,dir,cross,
      run:(cross?r(4,10,30):dir>0?r(4,60,114):r(4,42,88))-2*j,w:o.thin||r(9,1.9,3),
      from:r(5,-4,5)+.4*o.out,to:(cross?cross*r(6,20,34):r(6,-15,17))+o.out,skim:r(7,3,17)+1.3*o.up,curl:r(8,2,15),wave:r(10,0,6)};
  });
  // A struck body splits the sheet. These cuts pass on both sides of it.
  const part=rows(4,9,(i,r)=>({at:.7*i,life:r(1,11,16),lag:4,w:i%4===1?1.9:i%2?.85:1.2,
    side:i%2?1:-1,z:r(2,3,34),run:r(3,32,50),bow:r(4,9,14)}));
  function wash(w,b,t,front){
    const {sole,at,local,hits}=w,ref=sole.y;
    for(const f of flow)fly(b,front,age=>{
      const s=out(age/f.life),g=unit(s/.42),u=unit(age/f.life);
      // The fall stays behind the descending legs. Only the skim passes them.
      return at(sole,f.dir*(f.run*s+3*(1-g)),f.from+(f.to-f.from)*s,
        (high-2)*(1-g)**1.7+f.skim*smooth(g)+2.4*g*sin(7*s+f.wave)+f.curl*u**3,ref+9*(1-g));
    },t-f.at,f);
    for(const h of hits){
      const way=local(sole,h)[0]<0?-1:1,o={x:h.x+.6*(h.v.x-h.x),y:h.y+.6*(h.v.y-h.y)};
      for(const f of part)fly(b,front,age=>{
        const s=out(age/f.life);
        return at(o,way*(f.run*s-15),f.side*(3+f.bow*sin(PI*min(1,s*1.25))),f.z+4*s,o.y);
      },t-h.at-f.at,f);
    }
  }

  // The second rise. Every cut stays where the climbing foot shed it and
  // falls away, while a smaller, tilted supply closes on the loaded instep.
  const climb=rows(5,50,(i,r)=>({at:plant+1+.84*i,life:r(1,17,29),lag:r(2,4.5,7.5),w:i%7===3?3:i%7===5?2:i%3?.85:1.3,
    drop:r(3,6,25),back:r(4,2,14),reach:r(5,4,11),a:2.4*i,turn:r(6,1.8,3.4)}));
  const chase=rows(14,17,(i,r)=>({at:plant+3+2.1*i,life:r(1,12,16),lag:r(2,6,8.5),w:i%4===0?3.7:i%4===2?2.2:1.1,
    r:r(3,5,12),a:2.4*i,turn:r(4,2,3.6),late:r(5,9,17)}));
  const supply=rows(6,26,(i,r)=>({at:80+1.05*i,life:r(1,10,14),lag:3.2,w:i%6===2?2:i%2?.8:1.15,
    reach:r(2,10,25),a:2.4*i,turn:r(3,2,3),tilt:r(4,-.5,.35)}));
  function spring(w,b,t,front){
    if(t<=plant || t>launch+22)return;
    for(const f of climb){
      const age=t-f.at;
      if(age<=0 || age>=f.life+f.lag)continue;
      const o=w.foot(f.at);
      fly(b,front,v=>{
        const u=out(v/f.life);
        return w.at(o,-f.back*u,0,o.z-1-f.drop*u,o.ref,1.5+f.reach*u,f.a+f.turn*u);
      },age,f);
    }
    // Some air catches the foot from below, along the body's own flight.
    for(const f of chase)if(f.at+f.life<=launch)fly(b,front,age=>{
      const u=unit(age/f.life),o=w.foot(max(plant,f.at-f.late*(1-u)+age));
      return w.at(o,-3*(1-u),0,o.z-2-4*(1-u),o.ref,f.r*(1-.65*u),f.a+f.turn*u);
    },t-f.at,f);
    for(const f of supply)fly(b,front,age=>{
      const u=unit(age/f.life),e=u*u*(1.5-.5*u),o=w.foot(min(launch,f.at+age)),r=f.reach*(1-e)+2.5;
      const a=f.a+f.turn*e;
      return w.at(o,0,0,o.z+f.tilt*r*cos(a)-5*(1-e),o.ref,r,a);
    },t-f.at,f);
  }

  // The kick. A narrow lance follows the delivered path into one ground
  // point. Braids turn around its steep axis at unequal speeds.
  const lance=[{delay:0,w:6,lag:5.4,r:0,power:1.7},{delay:.7,w:2.3,lag:5,r:0,power:1.7,near:1},
    {delay:2,w:3.4,lag:5.4,r:5,power:1.6}].map((v,i)=>({...v,seed:611+i,a:2.6,turn:3,life:14}));
  const braid=rows(7,22,(i,r)=>({delay:.42*i,life:14,lag:r(1,2.6,4.8),w:i%7===4?2.1:i%3?.85:1.25,
    r:r(2,4,15),power:r(3,1.35,2),a:2.4*i,turn:r(4,3.6,6.6)}));
  // Contact releases the pressure sideways. Forward cuts run farthest.
  const sweep=rows(8,40,(i,r)=>{
    const lane=i%5,ahead=lane<3,cross=lane===3,sign=i%2?1:-1;
    return {at:contact-1+r(1,0,8),life:r(2,15,27),lag:r(3,4.5,7.5),w:i%10===0?3.4:i%10===6?2.3:i%3?.85:1.3,
      along:ahead?r(4,40,80):cross?r(4,-18,24):-r(4,24,46),near:cross?sign*r(5,15,27):sign*r(5,1,12),
      skim:r(6,.5,4),curl:r(7,1,12)};
  });
  function kick(w,b,t,front){
    if(t<=launch)return;
    const {end,at}=w,from=w.foot(launch),k=t-launch,face=abs(w.dy);
    const track=f=>age=>{
      const v=unit(age/f.life)**f.power,s=sin(PI*v);
      const o={x:from.x+(end.x-from.x)*v,y:from.y+(end.y-from.y)*v};
      return at(o,-9*s,f.near??0,from.z*(1-v),o.y-(o.y-from.ref)*face,(f.r??0)*s**.8,f.a+f.turn*v);
    };
    for(const f of lance)fly(b,front,track(f),k-f.delay,f);
    for(const f of braid)fly(b,front,track(f),k-f.delay,f);
    // The point stays narrow. Its last pixels are swallowed by the sweep.
    const tip=seal(t,contact-3,contact,contact+3,contact+9);
    if(tip>.05 && !front){
      const pts=Array.from({length:7},(_,i)=>{const p=at(end,-7*(1-i/6)*tip,1,20*tip*(1-i/6),end.y);p[3]=true;return p;});
      b.vane(pts,4.2*tip,4,5,0);
    }
    for(const f of sweep)fly(b,front,age=>{
      const s=out(age/f.life);
      return at(end,f.along*s,f.near*s,f.skim+f.curl*(age/f.life)**2.4,end.y);
    },t-f.at,f);
  }

  // Counter-motion. The released hip leaves a torn wake as the body recoils.
  const reverse=rows(9,17,(i,r)=>({at:launch+.75*i,life:r(1,13,21),lag:r(2,4.5,7),w:i%6===1?2.7:i%3?.85:1.25,
    run:r(3,24,66),rise:r(4,-14,20),z:r(5,-4,20),near:r(6,-17,8)}));
  function recoil(w,b,t,front){
    const {S,at}=w;
    for(const f of reverse){
      const age=t-f.at;
      if(age<=0 || age>=f.life+f.lag)continue;
      const o=S.root(min(f.at,launch+4));
      fly(b,front,v=>{
        const s=out(v/f.life);
        return at(o,6-f.run*s,f.near*s,o.z+f.z+f.rise*s+3*sin(PI*s),o.y);
      },age,f);
    }
  }

  // The low current turns under the real victim and climbs with it. Each
  // sliver has its own height, slope and pace. The base follows more slowly.
  // Without a hit the same air rolls once at knee height and opens out.
  function current(w){
    const {q,end,hits,local,ground,struck}=w,h=hits[0],{push,span:life}=study.response;
    const mark=h??(struck && q.hits?.[0]);
    const off=mark?local(end,mark):[0,0];
    const curve=!struck?a=>30*out(a/46):q.live?a=>push*(1-(1-unit(a/life))**3):drift;
    let gain=1;
    if(q.live && h && q.t-h.at>1)gain=unit(local(h,h.v)[0]/max(1,curve(q.t-h.at)));
    return {power:struck?1:.42,ref:h?h.v.y:end.y,
      axis(age,f){
        const lean=.66+.34*smooth(f*2.3),near=out(age/9);
        return ground(end,(off[0]*near+gain*curve(max(0,age)))*lean,off[1]*near*lean);
      }};
  }
  const updraft=family(10,20,(g,r,j,o)=>({at:39*(g/20)**1.15+o.delay,life:r(1,23,32),lag:r(2,3.4,4.8)+(j?.8:0),
    w:o.thin||(g%5===0?5.6-g/8:r(3,2,3.3)),top:r(4,28,86)+o.up,r:r(5,9,22)+o.out,a:2.4*g,turn:r(6,5.4,8.6),slope:r(7,.05,.4)}));
  function lift(w,b,t,front){
    const age=t-contact,{at,struck}=w;
    if(age<=0 || age>76)return;
    const v=current(w);
    for(const [i,f] of updraft.entries()){
      if(!struck && (i%2 || f.at>17))continue;
      fly(b,front,a=>{
        const u=unit(a/f.life),z=f.top*v.power*(1-(1-u)**1.45),o=v.axis(f.at+a,z/80);
        const r=5+f.r*(.55+.45*v.power)*u**.55,angle=f.a+f.turn*(1-(1-u)**1.3);
        const slope=f.slope*cos(.055*(f.at+a)+.4);
        return at(o,0,0,2+z+slope*r*cos(angle),v.ref,r,angle);
      },age-f.at,f.w>3?{...f,lag:6.5}:f);
    }
  }

  // Air leaves the column along its own turn, then straightens downrange or
  // behind. Heights stay separate, leaving street visible between currents.
  const exits=family(11,11,(g,r,j,o)=>{
    const dir=g%5<3?1:-1;
    return {at:20+2.35*g+o.delay,life:r(1,20,31),lag:r(2,7,10.5)+j,w:o.thin||(g%4===0?3.8:r(3,1.9,2.8)),dir,
      run:(dir>0?r(4,44,84):r(4,28,58))-2*j,z:(g*29%67)+7+1.6*o.up,r:r(6,8,17)+.7*o.out,a:2.4*g,
      near:r(7,-15,21)+.6*o.out,rise:r(8,-13,12),wave:r(9,0,6)};
  });
  function spill(w,b,t,front){
    const age=t-contact,{at,struck}=w;
    if(age<=18 || age>90)return;
    const v=current(w);
    for(const [i,f] of exits.entries()){
      if(!struck && i%2)continue;
      const z=f.z*(struck?1:.4),o=v.axis(f.at,z/80);
      fly(b,front,a=>{
        const u=unit(a/f.life),s=out(u),curl=1-out(1.5*u);
        return at(o,f.dir*f.run*s,f.near*s,2+z+f.rise*s+2.5*sin(6*s+f.wave)*s,v.ref,f.r*curl,f.a+1.7*u);
      },age-f.at,f);
    }
  }

  // Heavier scraps cross the current with their own weight and tumble.
  const loose=rows(12,18,(i,r)=>({at:1.7*i,life:r(1,40,58),size:i%5===1?2.9:i%3===0?2:1.15,rate:r(2,.2,.42),
    r:r(3,9,25),a:2.4*i,turn:r(4,2.4,4.4),up:r(5,2.2,4),run:r(6,-20,58)}));
  const litter=rows(13,18,(i,r)=>({at:1.1*i,life:r(1,24,40),size:i%5===1?2.7:i%3===0?1.9:1.15,rate:r(2,.24,.48),
    dir:i%5<3?1:-1,run:r(3,46,108),near:r(4,-17,23),hop:r(5,4,15)}));
  function scraps(w,b,t,front,solo){
    const {at,sole,struck}=w;
    if(solo){
      for(const f of litter)scrap(b,front,age=>{
        const u=age/f.life,s=out(u);
        return at(sole,f.dir*f.run*s,f.near*s,(high-4)*(1-unit(s/.5))**1.6+f.hop*abs(sin(5*s))*(1-u),sole.y);
      },t-70-f.at,f);
      return;
    }
    const age=t-contact;
    if(age<=0)return;
    const v=current(w);
    for(const [i,f] of loose.entries()){
      if(!struck && i%2)continue;
      scrap(b,front,a=>{
        const z=max(0,f.up*v.power*a-.052*a*a),u=a/f.life,o=v.axis(f.at+a*.8,z/80);
        return at(o,f.run*u*u,0,1+z,v.ref,4+f.r*out(1.6*u),f.a+f.turn*out(u));
      },age-f.at,f);
    }
  }

  function dust(c,w,t,o,sign){
    if(t<0 || t>=19)return;
    c.save();c.globalAlpha*=1-smooth(t/19);
    for(let i=0;i<7;i++){
      const u=unit((t-i*.7)/15),p=out(u);
      if(u<=0 || u>=1)continue;
      const [x,y]=w.at(o,sign*(5+4*i)*p,i%3-1,3*(5+i%4)*u*(1-u),o.y);
      c.fillStyle=i%2?'#b4cec9':'#8db3ac';
      c.fillRect(round(x),round(y+2),3-i%2,1+i%2);
    }
    c.restore();
  }
  // Dust belongs where each actual victim comes down, also beside a wall.
  function landing(w,c,t,{hang,span}){
    const ease=a=>1-(1-unit(a/span))**3;
    for(const h of w.hits){
      const age=t-h.at;
      if(age<hang)continue;
      const k=ease(hang)/ease(age),way=w.local(h,h.v)[0]<0?-1:1;
      dust(c,w,age-hang,{x:h.x+(h.v.x-h.x)*k,y:h.y+(h.v.y-h.y)*k},way);
    }
  }

  function draw(c,p,s,front,on){
    const {t,id}=s.sequence,solo=id==='windstepbase';
    if(t<=call)return;
    const w=scene(p,s),b=brush(c);
    if(!front){
      if(on('step-sole'))glint(c,w.at(w.sole,0,2,high-2,0),24,.42*seal(t-plant,-9,-1,3,13));
      if(!solo && on('step-focus') && t<launch+4){
        const o=w.foot(min(t,launch));
        glint(c,w.at(o,0,0,o.z,0),17,.36*seal(t,88,108,launch,launch+4));
      }
      if(!solo && on('step-edge'))glint(c,w.at(w.end,0,0,5,0),30,.55*seal(t,contact-3,contact,contact+3,contact+17));
    }
    if(on('step-sole'))tread(w,b,t,front);
    if(solo){
      if(on('step-wake'))wash(w,b,t,front);
    }else{
      if(on('step-focus'))spring(w,b,t,front);
      if(on('step-wake'))recoil(w,b,t,front);
      if(on('step-shear'))lift(w,b,t,front);
      if(on('step-counter'))spill(w,b,t,front);
      if(on('step-edge'))kick(w,b,t,front);
    }
    if(on('step-leaves'))scraps(w,b,t,front,solo);
    b.flush();
    if(front && on('step-land')){
      const at=solo?endJump:land,o=w.S.root(at);
      if(t>=at)dust(c,w,t-at,o,solo?-1:1);
      landing(w,c,t,(solo?single:study).response);
    }
  }

  const identity={tier:3,element:'E-06',ready:1798313011621,draw};
  arts.windstep={
    ...identity,id:'windstep',title:'踏风折返',kind:'combo',
    idea:'向前跳起，刚开始下落就踏风再跃。借第二次腾空转身斜踢，风流击地后向前上方卷起，把对手带离地面，再分股掠走。',
    scale:'K3 · 一次跳跃、一次踏风、一记踢击。两次借力登高，落点的旋风只卷起一个对手。',
    poseNote:'跳到顶点后落脚踩风，屈膝蹬起。转身收膝，斜向下蹬出，借反冲后撤，落地屈膝站稳。',
    study,poses:track(keys,study.end),react,
    layers:[
      {id:'step-edge',name:'斜踢击地',at:contact},{id:'step-sole',name:'空中踏风',at:plant},
      {id:'step-counter',name:'分流掠出',at:174},{id:'step-focus',name:'蹬风再起',at:88},
      {id:'step-wake',name:'反喷风流',at:119},{id:'step-shear',name:'旋风上卷',at:145},
      {id:'step-leaves',name:'碎风飞掠',at:151},{id:'step-land',name:'落地滑尘',at:219}
    ]
  };
  arts.windstepbase={
    ...identity,id:'windstepbase',parent:'windstep',title:'踏风',kind:'single',
    idea:'正常跳起，落脚时风从下方托住脚掌。向下一蹬，风沿地面向两侧扫出，推开近处的对手。',
    scale:'K3 · 只按 2。一次起跳，借下踏的势头向外送风，过身即散。',
    poseNote:'单独施放时跳到正常高度，脚掌压风后顺势落地。整招从跳跃直接接入相同的落脚姿势，再借风登高。',
    study:single,poses:track(releasePoses(),single.end),react:radial,
    layers:[{id:'step-sole',name:'空中踏风',at:plant},{id:'step-wake',name:'掠风外推',at:83},
      {id:'step-leaves',name:'碎风飞掠',at:88},{id:'step-land',name:'落地滑尘',at:endJump+8}]
  };
})();
