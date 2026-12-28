// E-06 · Two departures from the same physical jump. The standalone wash
// leaves under the sole. The second spring carries the wind to the kick, or
// without one simply rises and lands.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {PI,sin,cos,round}=Math, tau=2*PI;
  const unit=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{const u=unit(t);return u*u*(3-2*u);};
  const out=t=>1-(1-unit(t))**2;
  const seal=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
  const call=56,plant=66,launch=111,contact=125,breakAt=43,down=86,land=172,crest=98,touch=153;
  const hitX=454,street=232;
  const jump=A.motionById('motion.jump'),from=330;
  const endJump=jump.wind+jump.active,apex=jump.wind+jump.active/2;
  const stride=jump.distance/jump.active,jumpAt=t=>A.motionSample(jump,t);
  const dz=t=>4*jump.height*(1-2*(t-jump.wind)/jump.active)/jump.active;
  const at=from+jumpAt(plant).distance,high=jumpAt(plant).z,H=jumpAt(apex).z;
  const lead=7,footX=at+lead,footY=street-high+3,top=1.94*H;
  // The cubic with these exact endpoint velocities reproduces M-0009's
  // parabolic rise and descent, including its apex, before either wind exit.
  const jumpX=[[0,from],[jump.wind-1,from],[jump.wind,from,stride],[plant,at,stride],[plant+3,at+2,.25]];
  const jumpZ=[[0,0],[jump.wind,0,dz(jump.wind)],[plant,high,dz(plant)]];
  const riseZ=[...jumpZ,[69,high-1.4],[73,high+9,3.61],[crest,top]];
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
    z:[...riseZ,[launch,top-5,-.55],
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
  // Jump, then wind, with no third key. The same plant and outward push now
  // drive the full rise. The fall is one parabola that meets the street at the
  // speed the spring left it. This is the step at its rehearsed height. A live
  // one plants wherever the player calls it, on these times. Steering and
  // travel are its own, so ground track, contact and response match the single.
  const second={
    ...single,recoverAt:touch,end:touch+45,
    inputs:study.inputs.slice(0,2),
    beats:[...steps,[70,'蹬风再起'],[78,'劲风掠身'],[crest,'二次腾空顶点'],[116,'舒身下落'],
      [touch,'屈膝落地'],[touch+45,'站定']],
    z:[...riseZ,[touch,0,2*top/(crest-touch)],[touch+1,0],[touch+45,0]]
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
      ...landPoses(land)
    ];
  }
  function landPoses(land){
    return [
      [land-9,[0,1,16],[.15,.1,.55,.24],[7,-9,23],[-6,15,29],[5,12,4],[-5,-10,5]],
      [land,[0,0,15],[.28,.08,.52,.31],[8,-6,22],[-6,14,26],[5,9,1],[-5,-10,2]],
      [land+6,[0,1,9.3],[.68,.13,.32,.21,-2],[8,4,13],[-6,14,19],[5,8,1],[-5,-10,1]],
      [land+16,[0,0,14],[.31,.03,.06,.18],[8,5,16],[-6,12,24],[5,7,1],[-5,-10,1]],
      [land+26,[0,0,15.6],[.13,.02,.17,.19],[8,5,20],[-6,11,25],[5,-3,4],[-5,-2,3]]
    ];
  }
  // The planted leg drives straight, the free knee leads as it did off the
  // street, both gather at the crest and then reach for the ground.
  const risePoses=[...leap,
    [74,[0,1,16.8],[.3,.02,.05,.07],[10,9,26],[-9,13,29],[5,2.5,1],[-6,-8,12]],
    [82,[0,2,18],[.12,-.05,-.44,-.3,1],[8,15,33],[-8,-3,27],[5,-8,1.5],[-5,8,12]],
    [90,[-1,1,18],[.15,-.06,-.55,-.36],[7,16,34],[-8,-7,25],[6,-12,6],[-5,11,12]],
    [101,[0,0,16.5],[.21,0,-.31,-.22],[8,14,33],[-8,-2,28],[6,-9,10],[-5,10,12]],
    [116,[0,1,16.4],[.18,.05,.06,.02],[9,8,31],[-8,8,31],[5,1,9],[-5,3,10]],
    [131,[0,1,16.4],[.13,.08,.34,.15],[9,-1,28],[-7,13,31],[5,9,6],[-5,-6,8]],
    ...landPoses(touch)
  ];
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
  // The air changes its nature with the work it does. It is a thin wedge under
  // the foot, one heavy painted mass where the kick bites and lifts, then a few
  // unequal pieces that leave through depth. The whole combo is one path: down
  // from the foot, into the street, under the body and away along the impulse.
  //   Keep at every tier: one readable path, a dark body under a single lit
  //     leading edge, a broad beat between two thin ones, and an ending that
  //     tears along its own grain while it still travels.
  //   K2: one surge. The solo keeps the heavy forward run at about 70% reach.
  //     The combo keeps the kick and a knee-high scoop with one thrown piece.
  //   K1: one gesture. The solo is the wedge and a short thin run. The combo is
  //     the kick stroke and its ground run, without a scoop.
  // Reduce breadth, reach and the number of pieces. Never add strands, rings or
  // a sheet that fades in place.
  const tones=['#0a3646e0','#0c6673ea','#169c96f2','#40dcbc','#b0ffe4'];
  const {max,min,abs,hypot}=Math;
  const mix=(a,b,u)=>a+(b-a)*u;

  // Integer scanlines keep the painted edge as crisp as the bodies.
  function plane(c,color,points){
    let low=Infinity,high=-Infinity;
    for(const [,y] of points){low=min(low,y);high=max(high,y);}
    c.fillStyle=color;c.beginPath();
    const cross=[];
    for(let y=round(low);y<round(high);y++){
      cross.length=0;
      let [a,b]=points[points.length-1];
      for(const [x,h] of points){
        if((h>y+.5)!==(b>y+.5))cross.push(a+(x-a)*(y+.5-b)/(h-b));
        a=x;b=h;
      }
      cross.sort((a,b)=>a-b);
      for(let i=1;i<cross.length;i+=2){
        const x0=round(cross[i-1]),x1=round(cross[i]);
        if(x1>x0)c.rect(x0,y,x1-x0,1);
      }
    }
    c.fill();
  }

  // A course is the swept path of one body of air: [along, near, height,
  // breadth, fan]. S(s,v) runs with the air and v crosses it from the edge that
  // leads. Without a crest the breadth stands on the inside of the curve. A
  // crest of 1 or -1 stands it up from a ground run ahead of or behind the
  // foot. Fan turns the far side away in depth, so it is never a flat card.
  // Cast toward or away from the camera, the sheet rolls about its own path.
  function course(w,o,pts,crest=0,ref=o.y){
    const m=pts.length-1,roll=abs(w.dy),flat=1-.65*roll;
    const read=s=>{
      const x=max(0,min(m-1e-6,s*m)),i=Math.floor(x),u=x-i;
      const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(m,i+2)];
      return b.map((p,k)=>p+.5*u*(c[k]-a[k]+u*(2*a[k]-5*p+4*c[k]-d[k]+u*(3*(p-c[k])+d[k]-a[k]))));
    };
    return (s,v)=>{
      const p=read(s),a=read(max(0,s-.05)),b=read(min(1,s+.05));
      const x=b[0]-a[0],z=b[2]-a[2],l=hypot(x,z)||1,h=max(0,p[3]),e=flat*h*(crest?crest*(1-v):v);
      return w.at(o,p[0]-z/l*e,p[1]+mix(p[4],p[4]<0?-.5*h:.5*h,roll)*(v-.5),p[2]+x/l*e,ref);
    };
  }
  // Broad brush facets of one surface, [v0,v1,tone,late tail,short head,wear].
  // Whole, they close into a modelled mass whose tongues end at different
  // points. As it wears each tail catches up at its own rate, so the mass opens
  // along its grain and the street shows between the pieces. A sheet changes
  // depth at one cut across all its facets. A wrapping sheet cuts each facet
  // apart, with its near edge before the body and its slack side behind.
  const heavy=[[.08,.9,0,.16,.16,1.8],[.64,1,0,.36,.34,1.5],[.34,.74,1,.1,.15,1.25],[.08,.46,2,.04,.05,1],
    [.52,.63,2,.32,.26,.9],[0,.21,3,.18,0,.75],[-.04,.08,4,.4,.01,.6]];
  const broad=[[.06,.72,0,.1,.1,1.7],[.68,1,0,.4,.36,1.45],[.48,.86,1,.24,.2,1.3],[.2,.6,1,.08,.1,1.15],[.05,.34,2,.03,.04,1],
    [.42,.52,2,.3,.2,.95],[.63,.7,3,.46,.3,.8],[0,.13,3,.16,0,.8],[-.03,.04,4,.4,0,.6]];
  const lean=[[.05,.95,0,.08,.1,1.4],[.4,.85,1,.18,.18,1.2],[.05,.55,2,.05,.04,1],[-.02,.26,3,.24,0,.75],[-.04,.1,4,.46,.01,.6]];
  function slab(c,front,S,bands,from,to,wear=0,n=14,wrap=false){
    const span=to-from;
    if(span<=.01)return;
    for(const [v0,v1,k,tail,head,rate] of bands){
      const worn=min(1,wear*rate),a=from+span*(tail+(1-tail-head)*worn),z=to-span*head;
      if(z-a<.03)continue;
      const mid=(v0+v1)/2,half=(v1-v0)/2*(1-.5*worn)*min(1,(z-a)/(span*.35)),deep=wrap?mid:.5;
      const edge=f=>{
        const s=a+(z-a)*f,w=half*min(1,(f/.62)**.85)*min(1,((1-f)/.36)**.8);
        return [S(s,mid-w),S(s,mid+w)];
      };
      let run=[],last;
      const paint=()=>{
        if(run.length>1)plane(c,tones[k],run.map(p=>p[0]).concat(run.map(p=>p[1]).reverse()));
        run=[];
      };
      for(let i=0;i<=n;i++){
        const f=i/n,d=S(a+(z-a)*f,deep)[2],near=d>0;
        if(i && near!==last>0){
          run.push(edge(f-d/(d-last)/n));
          if(near!==front)paint();
        }
        if(near===front)run.push(edge(f));
        last=d;
      }
      paint();
    }
  }
  // Light lies on the street with the air that carries it.
  function glint(c,[x,y],r,a){
    if(a<=0)return;
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'#5fd8be');g.addColorStop(.4,'#149c8f66');g.addColorStop(1,'#00748000');
    c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';c.fillStyle=g;
    c.translate(round(x),round(y));c.scale(1,.42);c.fillRect(-r,-r,r*2,r*2);c.restore();
  }

  // The kicking foot in the rig's own axes. Air it has already shed needs the
  // pose and root of that earlier tick, on any heading.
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
    const q=s.sequence,S=A.direction.space(p,q),{map}=s,box=map?.bounds;
    const d=q.live && hypot(q.dx,q.dy),dx=d?q.dx/d:1,dy=d?q.dy/d:0,side=dx<0?-1:1;
    // Low air stops where the delivered lane is blocked. It banks up against
    // the crate or the street edge instead of passing through.
    const reach=new Map();
    function stop(o,way){
      if(!map?.props?.length)return Infinity;
      const known=reach.get(o)??reach.set(o,{}).get(o);
      if(known[way]===undefined){
        known[way]=Infinity;
        for(let k=4;k<=148;k+=4)if(A.street.blocked(s,o,{x:o.x+way*k*dx,y:o.y+way*k*dy})){known[way]=k-4;break;}
      }
      return known[way];
    }
    // Depth offsets are already foreshortened. On a cast toward or away from
    // the camera the same spread crosses the screen, about twice as wide.
    function at(o,along,near,z,ref){
      if(z<30){
        const way=along<0?-1:1,over=(abs(along)-stop(o,way))*(1-smooth((z-14)/16));
        if(over>0){along-=way*over;z+=min(12,.45*over);}
      }
      let x=o.x+dx*along-2.2*dy*side*near,y=o.y+dy*along+dx*side*near;
      const depth=y-ref;
      if(box){
        const u=max(box.x,min(box.x+box.w,x)),v=max(box.y-4,min(box.y+box.h,y));
        z+=min(14,.45*(abs(x-u)+abs(v-y)));x=u;y=v;
      }
      const v=S.project({x,y,z:max(0,z)});
      return [v.x,v.y,depth];
    }
    // A live step is caught wherever the player calls it, so its air belongs to
    // that frozen mark and to the heights the body really passed. A tick still
    // to come keeps the scale of the last one. The rehearsal has neither.
    const {plant:caught,heights}=q,step=caught?caught.z:high;
    function height(e){
      const {z}=S.root(e);
      return heights?heights[e]??z*heights.at(-1)/S.root(heights.length-1).z:z;
    }
    function foot(e){
      const v=S.root(e),[f,a,h]=leg(e);
      return {x:v.x+dx*f-dy*a,y:v.y+.53*(dx*a+dy*f),z:height(e)+h,ref:v.y};
    }
    // Signed distances from a mark along the heading and toward the camera.
    const local=(o,v)=>[(v.x-o.x)*dx+(v.y-o.y)*dy,((v.y-o.y)*dx-(v.x-o.x)*dy)*side];
    const sole=caught?{x:caught.x+lead*dx,y:caught.y+lead*dy,z:0}:S.point(footX,street,0,min(q.t,plant));
    const end=q.endX==null?S.point(hitX,street,0,min(q.t,launch)):{x:q.endX,y:q.endY};
    // Live targets are already limited to confirmed victims. Each one keeps
    // its own contact clock. The rehearsal supplies its single training mark.
    const hits=s.targets.map(v=>{
      const h=q.hits?.find(h=>h.targetId===v.id);
      return {v,x:h?.x??(q.live?q.impactX??v.x:458),y:h?.y??(q.live?q.impactY??v.y:street),
        at:h?.at??q.impactAt??q.contact};
    }).filter(h=>h.at<=q.t);
    return {q,S,at,foot,height,step,local,sole,end,hits,dy,struck:!q.live || !!(q.hits??q.confirmedTargets)?.length};
  }

  // The falling foot lands on a thin sheet drawn in from behind. It packs into
  // a wedge under the arch and is gone once the leg pushes off.
  function tread(w,c,t,front){
    const {sole}=w,k=t-plant;
    if(k>12)return;
    const come=smooth((t-call)/8),load=seal(k,-6,0,3,11),z=max(5,w.step-2);
    const S=course(w,sole,[[-58+10*come,-9,z-1,2,2],[-31,-6,z-3,3,4],[-9,-1,z-5-2*load,5+2*load,6],
      [9,3,z-5-2*load,6+2*load,6],[20+6*load,5,z-1,2,3]],1);
    slab(c,front,S,heavy,.45*(1-come)+.9*unit((k-3)/10),come,.8*smooth((k-3)/10));
  }

  // Solo. The packed air drops off the foot and runs out along the street. The
  // heavy run leads on the near side, a thinner one overtakes it on the far
  // side, and a low one slips behind. Reach follows the delivered lanes.
  const runs=[ // way, delay, life, reach, hold, then [near, height, breadth, fan]
    [-1,3,32,91,12,[[-2,.86,3,2],[-5,.3,6,4],[-8,0,8,5],[-11,0,8,6],[-14,0,5,5],[-16,.03,2,3]]],
    [1,4,32,117,14,[[-2,.9,3,2],[-6,.34,5,4],[-9,.02,7,5],[-11,0,8,6],[-12,0,6,5],[-12,.03,2,3]]],
    [1,0,39,109,15,[[1,1,5,3],[4,.3,11,6],[8,0,14,8],[12,0,14,9],[16,0,9,8],[20,.03,2,4]]]
  ];
  function wash(w,c,t,front){
    const z=max(0,w.step-4);
    for(const [i,[way,delay,life,reach,hold,pts]] of runs.entries()){
      const a=t-69-delay;
      if(a<=0 || a>life+9)continue;
      const S=course(w,w.sole,pts.map(([n,h,b,d],j)=>[way*(3+(reach-3)*j/5),n,h*z,b,d]),way);
      slab(c,front,S,i<2?lean:heavy,.97*smooth((a-hold+6)/(life-hold+15)),out(a/life),.9*smooth((a-hold)/life),18);
    }
  }

  // Combo. The leg throws the same wedge down and behind, which is what sends
  // the body up. A little air follows the foot through the turn.
  function spring(w,c,t,front){
    const {sole,step}=w,k=t-plant-1;
    if(k>0 && k<=36){
      const S=course(w,sole,[[3,0,step-3,5,2],[-7,2,.6*step-2,10,6],[-20,5,.17*step,13,10],[-42,8,0,12,12],[-70,12,0,9,12],[-104,17,1,3,6]],-1);
      slab(c,front,S,heavy,.97*out((k-7)/27),out(k/17),.9*smooth((k-10)/24));
    }
    if(t<87 || t>launch+3)return;
    const u=smooth((t-87)/21),o=w.foot(min(t,launch)),{z}=o;
    slab(c,front,course(w,o,[[-40+10*u,-14,z+20,4,2],[-29+6*u,-10,z+5,9,4],[-13,-3,z-6,12,6],[4,3,z-3,6,4]],0,o.ref),
      lean,.35*(1-u),.6+.4*u,.4-.4*u);
  }

  // The kick is one oblique stroke along the delivered path. It stays joined
  // to the foot while the leg extends, then drives its tail into the street.
  function kick(w,c,t,front){
    if(t<=launch)return;
    const {end,struck}=w,k=t-launch,g=t-contact;
    if(g<13){
      const from=w.foot(launch),heel=w.foot(min(t,launch+8));
      const [far,side]=w.local(end,from),[hx,hy]=w.local(end,heel),head=unit(k/14)**1.7;
      const S=course(w,end,[11,24,32,30,18,4].map((b,i)=>{
        const s=i/5,hold=(1-s)**4,bow=sin(PI*s);
        return [mix(far*(1-s)-12*bow,hx,hold),mix(side*(1-s)+3*bow,hy,hold),mix(from.z*(1-s),heel.z,hold),
          b*unit(.3+(head-s)/.45),-[2,8,14,14,8,2][i]];
      }));
      slab(c,front,S,broad,.92*unit((k-10)/16)**1.3,max(.06,head),.8*smooth(g/13));
    }
    // The impulse keeps crossing the street, hit or not.
    if(g>0 && g<50){
      const f=struck?.6:1;
      const S=course(w,end,[[-16,-7,9,4*f,3],[10,-5,.5,13*f,6*f],[38,-1,0,16*f,8*f],[68,6,0,14*f,9*f],[98,14,0,8*f,8*f],[128,23,1,2,4]],1);
      slab(c,front,S,heavy,.97*smooth((g+1)/47),out(g/22),.9*smooth((g-12)/36),18);
    }
  }
  // Counter-motion. The hip leaves one torn stroke as the body recoils.
  function recoil(w,c,t,front){
    const k=t-launch;
    if(k<=0 || k>30)return;
    const o=w.S.root(launch+3),z=w.height(launch+3);
    const S=course(w,o,[[14,4,z+6,5,2],[-3,0,z+4,14,6],[-24,-6,z+9,16,9],[-46,-12,z+20,10,7],[-68,-16,z+35,3,3]]);
    slab(c,front,S,lean,out((k-5)/24),out(k/13),.9*smooth((k-5)/22));
  }

  // The gouge. Air drags in low on the near side, thickens under the struck
  // body and carries it up its own face. The lit edge passes before the body,
  // the slack side stands behind. Only a real victim raises it.
  function hold(w){
    const {q,end,hits,local}=w,h=hits[0],{push,span}=study.response;
    const [along,near]=local(end,h??q.hits?.[0]??end);
    const curve=q.live?a=>push*(1-(1-unit(a/span))**3):drift;
    const gain=q.live && h && q.t-h.at>1 ? unit(local(h,h.v)[0]/max(1,curve(q.t-h.at))) : 1;
    // A mark under the body it holds. The foot of the mass follows more slowly.
    return (age,[a,n,z,b,f])=>{
      const come=(.66+.34*smooth(z/80*2.3)),in_=out(age/9);
      return [a+(along*in_+gain*curve(age))*come,n+near*in_*come,z,b,f];
    };
  }
  const grain=[[.3,.4,3,0],[.58,.68,2,5],[.16,.24,4,10],[.74,.84,1,14]];
  function lift(w,c,t,front){
    const age=t-contact,h=w.hits[0];
    if(age<=0 || age>47 || !w.struck)return;
    const fly=unit(age/study.response.span),arc=w.q.live?184*fly*(1-fly):46*out(age/34);
    const up=h && age<=breakAt?h.v.z:arc,top=.86*up+14*out(age/12),grow=.45+.55*out(age/15);
    const place=hold(w),held=min(age,36),drag=out(age/12);
    const S=course(w,w.end,[[mix(-34,-58,drag),13,1,5*grow,-2],[mix(-18,-31,drag),11,0,20*grow,-5],[-3,6,.07*top,34*grow,-14],
      [21,0,.4*top,38*grow,-22],[33,-6,top,33*grow,-20],[44,-10,top+10,20*grow,-10]].map(p=>place(held,p)),0,h?h.v.y:w.end.y);
    const tail=.42*smooth((age-12)/22)+.55*smooth((age-27)/19),head=.34+.52*out(age/11)+.14*smooth((age-14)/24);
    slab(c,front,S,broad,tail,head,.95*smooth((age-22)/26),16,true);
    // Pale facets run up the face while the mass itself holds.
    for(const [v0,v1,k,late] of grain){
      const f=out((age-3-late)/18);
      if(f>0 && age<=late+21 && age<=38)
        slab(c,front,S,[[v0,v1,k,0,0,0]],max(tail,.06+.72*f-.18),min(head,.06+.8*f),0,6,true);
    }
  }
  // The mass tears across, not outward. Its belly stays low and crosses toward
  // the camera, the crest is thrown on behind the body, a snag drops between.
  const torn=[
    {at:21,life:38,crest:-1,bands:heavy,path:[[-38,12,2,8,4],[-8,9,3,24,12],[26,14,5,26,16],[64,23,1,17,14],[104,31,0,9,10],[136,37,0,3,5]]},
    {at:28,life:33,crest:0,bands:heavy,path:[[20,-3,19,9,-6],[36,-8,37,16,-9],[60,-13,43,15,-10],[90,-17,36,11,-9],[120,-19,25,7,-6],[146,-20,16,2,-3]]},
    {at:36,life:24,crest:0,bands:lean,path:[[24,2,35,6,-4],[38,9,44,14,-6],[55,17,34,13,-6],[70,23,15,8,-4],[82,27,2,3,-2]]}
  ];
  function spill(w,c,t,front){
    const age=t-contact;
    if(!w.struck || age<=21 || age>63)return;
    const place=hold(w),ref=w.hits[0]?.v.y??w.end.y;
    for(const f of torn){
      const u=(age-f.at)/f.life;
      if(u<=0 || u>=1)continue;
      const S=course(w,w.end,f.path.map(([a,n,z,b,d])=>place(36,[a,n,z,b*min(1,.35+3*u),d])),f.crest,ref);
      slab(c,front,S,f.bands,.96*smooth((u-.08)/.92),.3+.7*out(u*1.3),.95*smooth((u-.3)/.7));
    }
  }

  // Street grit goes with the air and drops out of it early.
  function scraps(w,c,t,front,solo){
    if(!solo && !w.struck)return;
    const o=solo?w.sole:w.end;
    for(let i=0;i<6;i++){
      const life=24+7*(i%4),a=t-(solo?75:contact+1)-i*(solo?1.9:4.6);
      if(a<=0 || a>=life)continue;
      const u=a/life,s=out(u),way=solo && i%3===2?-1:1;
      const [x,y,d]=w.at(o,way*(18+(38+17*(i*2%5))*s),(i*7%11-4)*2.1*s,(solo?8:20+5*(i%4))*4*u*(1-u)+1,o.y);
      if(d>0!==front)continue;
      const r=(1+i%3)*(1-.5*u),turn=cos(a*.31+i);
      plane(c,i%2?tones[2]:'#9db7b2',[[x-r*1.8,y+r*.3],[x-r*.2,y-r*abs(turn)],[x+r*1.7,y-r*.2],[x+r*.1,y+r*abs(turn)]]);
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
    const w=scene(p,s);
    if(!front){
      const g=t-contact,f=out(g/20);
      if(on('step-sole'))glint(c,w.at(w.sole,-3,2,w.step-5,0),30,.3*seal(t-plant,-8,-1,2,9));
      if(!solo && on('step-edge'))glint(c,w.at(w.end,54*f-4,8*f,1,0),44,.4*seal(g,-3,1,3,17));
    }
    if(on('step-sole'))tread(w,c,t,front);
    if(solo){
      if(on('step-wake'))wash(w,c,t,front);
    }else{
      if(on('step-focus'))spring(w,c,t,front);
      if(on('step-wake'))recoil(w,c,t,front);
      if(on('step-edge'))kick(w,c,t,front);
      if(on('step-shear'))lift(w,c,t,front);
      if(on('step-counter'))spill(w,c,t,front);
    }
    if(on('step-leaves'))scraps(w,c,t,front,solo);
    if(front && on('step-land')){
      const at=!solo?land:s.sequence.second?touch:endJump,o=w.S.root(at);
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
    poseNote:'单独施放时跳到正常高度，脚掌压风后顺势落地。跳跃途中按下踏风，会在当前位置借风再次腾起，接近顶点时约有两倍跳跃高度，踩得低，升得也低。不接攻击就屈膝落地，接上攻击则转身斜踢。',
    study:single,poses:track(releasePoses(),single.end),react:radial,
    // Index 1 is the airborne exit of jump then wind.
    second,variantPoses:[,track(risePoses,second.end)],
    layers:[{id:'step-sole',name:'空中踏风',at:plant},{id:'step-wake',name:'掠风外推',at:83},
      {id:'step-leaves',name:'碎风飞掠',at:88},{id:'step-land',name:'落地滑尘',at:endJump+8}]
  };
})();
