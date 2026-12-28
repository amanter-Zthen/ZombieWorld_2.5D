// 落掌回澜 · E-03 K3. Native M-0009 jump, M-0006 rising jab, K2 tidecall.
// Keep the separate pools, translucent crests and low final drift of tide.js.
// Trade the range of breaker for a landing escape. The lead palm splits the
// intake, the other foot turns it back along both flanks. The later surge
// goes past the heels. A shorter retreat could spend just that rear half.
//
// Written references. All surfaces, motion and textures are local.
// https://unite.pokemon.com/en-ca/news/blastoise-has-blasted-into-pokemon-unite/
// Pokémon UNITE, Hydro Typhoon. Use the turning body to clear close attackers.
// Here a jump selects the landing and the return sweeps last. No shield.
// https://www.imageworks.com/sites/default/files/2023-10/Surfs-Up-beach-break.pdf
// Sony Pictures Imageworks, sections 1–3. Vary the cross section along a
// breaking edge and let the thin run-up reverse on a different clock.
// https://www.imageworks.com/sites/default/files/2023-10/wave-displacement-effects-for-Surfs-Up.pdf
// Section 3. Emit spray where the lip creases. Evaluate each launch at
// its birth frame so the droplets can fall after their parent has gone.
// https://80.lv/articles/making-layered-water-vfx-inspired-by-avatar-the-last-airbender
// Daniele Kofi Ellimah, material and dissolve. Offset the colour and foam
// fields. Let the darker pockets surface gradually as the water drains.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {abs,min,max,sin,cos,PI,sqrt,hypot,round,floor,ceil,exp,imul,atan2}=Math;
  const unit=x=>min(1,max(0,x)),mix=(x,y,u)=>x+(y-x)*u;
  function ease(t,a,b){const v=unit((t-a)/(b-a));return v*v*(3-2*v);}
  const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

  const id='backwash',join=51,contact=74,release=92,end=164;
  // [forward, lateral, first tick after the palm strike, last, first and last radius]
  const lips=[[8,-4,0,11,9.5,45],[-1,-13,2,12,14,41],[2,12,4,14,13,39],[-9,3,5,17,10,52]];
  function pressure(part,age) {
    const u=unit((age-part[2])/(part[3]-part[2]));
    return part[4]+(part[5]-part[4])*u*(1.46-.46*u);
  }
  const zones=[];
  for(let at=contact;at<release;at++)for(const part of lips){
    const [along,side,first]=part;
    if(at<contact+first)continue;
    zones.push({shape:'disc',group:1,anchor:contact,at,until:at,along,side,reach:pressure(part,at-contact)});
  }
  const plan={id,element:'E-03',tier:3,path:['jump','attack','tidecall'],delivery:'strike',
    aim:'area',steer:true,focusAfter:2,stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    commit:join,release,tail:end,contact:{at:contact,strike:'gust',cover:'solid',zones}};

  const jump=A.motionById('motion.jump'),cue=A.handoff(jump),start=365,landX=434;
  const rise=Array.from({length:join+1},(_,t)=>A.motionSample(jump,t));
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',cue],[3,'引潮',join]],decisionSpan:[37,join],
    join,contact,peak:88,hold:0,fade:102,recoverAt:release,end,dust:[],
    strike:'gust',tint:'#85dcff',carry:{rearScale:.82},response:{push:76,span:61,lift:11,hang:38},
    beats:[[0,'提膝起跳'],[cue,'空中送拳'],[19,'拳锋探身'],[30,'收肘转胯'],[37,'屈腿借势'],
      [join,'翻掌引潮'],[58,'两翼起水'],[66,'拢水下扑'],[contact,'前掌拍水'],[79,'后脚拨浪'],
      [84,'侧浪翻身'],[88,'回澜卷背'],[release,'提腕抽身'],[101,'碎浪扑地'],[120,'浅水送远'],
      [143,'余水退散'],[end,'水痕收尽']],
    x:[...rise.map(({distance},t)=>[t,start+distance,t<=jump.wind?0:jump.distance/jump.active]),
      [59,424.9,.77],[68,431,.64],[contact,landX],[end,landX]],
    z:[...rise.map(({z},t)=>[t,z,t<jump.wind?0:4*jump.height/jump.active*(1-2*(t-jump.wind)/jump.active)]),
      [58,49,-.71],[65,37.7,-2.63],[70,20.6,-4.33],[contact,0,-5.42],[75,0],[end,0]]
  };
  function react(age,base){
    const [a,b]=lips[0],x=base.x-landX-a,y=-b,r=hypot(x,y);
    const ride=A.street.carry(age,study.response,base.z);
    return {x:base.x+x/r*ride.x,y:base.y+y/r*ride.x,z:ride.z,roll:ride.roll,dx:x/r,dy:y/r};
  }

  // The actual flight keeps its steering, momentum and strike until the
  // last decision. The rehearsal takes the same jump with forward held.
  // The palm presses at (8,-4) and the sliding rear foot catches at (-9,3).
  // The last pressure sample is t91. Return control on the next release,
  // leaving the falling water and body drift to their own world clocks.
  function poses({ready,key}){
    const leap=rise.slice(1,cue+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-rise[i].distance,vy:0,
        vz:z-rise[i].z,walk:0,recover:0,fx:1,fy:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    return [ready(0),...leap,
      // The checking fist peaks inside the native active span [18,24).
      key(16,[0,.8,17],[.19,.18,.3,.08,-.6],[9,7,24],[-7,9,23],[4,7,9],[-4,-5,4]),
      key(18,[0,2,16.8],[.4,.11,-.38,-.21,-1],[6,19,20],[-8,7,23],[5,6,9],[-4,-7,4]),
      key(20,[0,3,16.2],[.51,-.06,-.81,-.52,-2],[3,25,17],[-9,3,24],[5,6,11],[-5,-8,6]),
      key(23,[0,2,16],[.52,-.2,-.92,-.51,-2],[1,24,17],[-11,1,24],[5,4,11],[-5,-9,6]),
      key(30,[-.4,.8,16.6],[.36,-.24,-.65,-.27,-1],[2,17,22],[-12,1,26],[6,1,9],[-4,-5,8]),
      key(37,[0,0,17.4],[.18,-.1,-.08,-.08,-1],[8,9,23],[-11,4,24],[5,-3,7],[-5,5,10]),
      key(45,[.4,0,17.9],[.08,.05,.19,.24,-2],[12,4,24],[-11,7,22],[5,-6,7],[-4,8,11]),
      key(join,[0,0,17.7],[.08,.1,.32,.35,-2],[13,-1,24],[-13,7,23],[6,-6,6],[-5,9,11]),
      // Throw one arm out behind the ribs. The other winds past the
      // ear and drops between the front knee and the shoulder.
      key(56,[.3,0,17.1],[.14,.19,.3,.36,-2],[17,-3,28],[-16,6,26],[6,-7,7],[-5,8,12]),
      key(61,[.4,0,16.6],[.32,.28,-.12,.17,-2],[15,6,34],[-16,2,32],[5,-8,9],[-5,7,11]),
      key(66,[0,1,15.8],[.62,.14,-.32,-.22,-3],[8,15,28],[-10,2,35],[5,-9,8],[-6,8,8]),
      key(70,[0,2,15],[.78,-.1,.09,-.12,-3],[13,5,23],[-9,14,24],[6,-8,6],[-5,11,4]),
      key(73,[0,2,12.2],[.92,-.18,.57,.22,-3],[14,-2,18],[-6,14,8],[6,-7,4],[-6,14,1]),
      key(contact,[0,1.2,9.2],[1.04,-.27,.66,.38,-3],[14,-3,15],[-6,9,2],[5,-7,3],[-6,14,1]),
      key(76,[0,.8,7.4],[1.13,-.24,.57,.46,-2],[14,-3,11],[-6,9,1],[5,-7,2],[-6,14,1]),
      key(79,[.5,-.8,8.6],[.92,.08,.12,.34,-3],[15,1,6],[-9,13,6],[5,-9,1],[-6,14,1]),
      key(83,[1,-1,10.8],[.68,.29,-.55,-.03,-2],[10,14,9],[-15,4,17],[5,-9,1],[-6,14,1]),
      key(87,[.5,0,12.9],[.33,.11,.24,.12,-1],[16,2,18],[-11,13,17],[5,-9,1],[-6,14,1]),
      key(91,[0,.6,14.5],[.2,-.08,.66,.34,0],[12,-8,25],[-8,15,22],[5,-9,1],[-6,14,1]),
      key(96,[0,0,15.5],[.14,-.1,.56,.3,0],[10,-4,26],[-7,13,24],[5,-9,1],[-6,11,4]),
      ready(108),ready(end)];
  }

  // One street pixel per cell. Store the moving folds and the seams between
  // bubbles separately. The wider current strains them at different speeds.
  function random(n){
    let x=imul(n^0x7a1b,0x21f0aaad);
    x=imul(x^(x>>>16),0x735a2d97);
    return ((x^(x>>>15))>>>0)/4294967296;
  }
  const grain=new Float32Array(16384),foam=new Float32Array(grain.length);
  const tex=(map,x,y)=>map[(floor(x)&127)+((floor(y)&127)<<7)];
  for(let y=0,k=0;y<128;y++)for(let x=0;x<128;x++,k++){
    const u=x/8,v=y/8;
    let lo=12,second=12;
    for(let j=floor(v)-1;j<=floor(v)+1;j++)for(let i=floor(u)-1;i<=floor(u)+1;i++){
      const seed=(i&15)+16*(j&15);
      const d=(u-i-.16-.68*random(seed))**2+(v-j-.12-.76*random(seed+421))**2;
      if(d<lo){second=lo;lo=d;}else if(d<second)second=d;
    }
    foam[k]=1-ease(sqrt(second)-sqrt(lo),.02,.215);
    const a=PI*x/64,b=PI*y/64;
    grain[k]=unit(.48+.21*cos(3*a+2*sin(2*b))+.17*sin(3*b-2*a)+.12*cos(5*b+4*a+2*sin(6*a))
      +.12*sin(5*a+9*b+2*cos(3*b-a))+.11*cos(12*b-7*a)+.086*(random(k)-.5));
  }

  const pigment=['102c4e','123e78','0a4b9b','0b5fbe','1774d7','1d8dea','2ca8f2',
    '4cbff9','6dddff','99ecff','b8f3ff','d5faff','efffff','ffffff','83b9df'];
  const colors=pigment.map(s=>parseInt(s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
  const W=352,H=368,ink=new Uint32Array(W*H),depth=new Float32Array(W*H);
  let left=W,right=-1,top=H,bottom=-1,glass,scene,rgba,layer;
  function clear(){
    if(left<=right)ink.fill(0,top*W,(bottom+1)*W);
    left=W;right=-1;top=H;bottom=-1;
  }
  function paint(x,y,color,alpha){
    if(x<0||x>=W||y<0||y>=H||alpha<.025)return;
    ink[x+y*W]=colors[color]|(round(63*unit(alpha))*4<<24);
    left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);
  }
  function dot(x,y,r,color,alpha){
    if(r<.31 || alpha<.025)return;
    const u=round(x),v=round(y);
    if(r<.93){paint(u,v,color,alpha);return;}
    for(let j=-floor(r);j<=r;j++){
      const w=floor(sqrt(r*r-j*j)+.17);
      for(let i=-w;i<=w;i++)paint(u+i,v+j,color,alpha);
    }
  }
  const styles=new Map();
  function present(c,f,refract){
    if(left>right)return;
    const w=right-left+1,h=bottom-top+1,x=left+f.x0,y=top+f.y0;
    if(!globalThis.OffscreenCanvas){
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;){
        const p=ink[i+j*W];
        let next=i+1;
        while(next<=right&&ink[next+j*W]===p)next++;
        if(p){
          if(!styles.has(p))styles.set(p,'rgba('+(p&255)+','+(p>>8&255)+','+(p>>16&255)+','+(p>>>24)/255+')');
          c.fillStyle=styles.get(p);
          c.fillRect(f.x0+i,f.y0+j,next-i,1);
        }
        i=next;
      }
      return;
    }
    layer??=new OffscreenCanvas(W,H);
    const g=layer.getContext('2d');
    rgba??=g.createImageData(W,H);
    const data=new Uint32Array(rgba.data.buffer);
    const stamp=()=>{
      g.putImageData(rgba,0,0,left,top,w,h);
      c.drawImage(layer,left,top,w,h,x,y,w,h);
    };
    c.imageSmoothingEnabled=false;
    if(refract && c.canvas?.width && c.getTransform){
      // A displaced strip of the actual scene shows through the thin film.
      // Zero every pixel of this mask, including the holes in the foam.
      glass??=new OffscreenCanvas(W,H);
      scene??=new OffscreenCanvas(W+8,H+8);
      const r=glass.getContext('2d'),tr=c.getTransform(),source=scene.getContext('2d');
      // Sample the stage once. All moving strips use this small snapshot,
      // including an empty margin when the original image ends at a wall.
      source.clearRect(0,0,w+8,h+8);
      source.drawImage(c.canvas,(x-4)*tr.a+tr.e,(y-4)*tr.d+tr.f,
        (w+8)*tr.a,(h+8)*tr.d,0,0,w+8,h+8);
      for(let j=top;j<=bottom;j++)for(let k=j*W+left;k<=j*W+right;k++)
        data[k]=(ink[k]>>>25)<<24;
      r.putImageData(rgba,0,0,left,top,w,h);
      r.globalCompositeOperation='source-atop';
      for(let j=0;j<h;j+=2){
        const v=top+j,d=.91*cos(.51*v+.28*f.t),n=2.45*sin(.21*v-.36*f.t)+.72*sin(.49*v+.19*f.t);
        const rows=min(2,h-j);
        r.drawImage(scene,4+n,4+j+d,w,rows,left,v,w,rows);
      }
      r.globalCompositeOperation='source-over';
      c.drawImage(glass,left,top,w,h,x,y,w,h);
    }
    data.set(ink.subarray(top*W,(bottom+1)*W),top*W);
    stamp();
  }

  // The intake stays on the actual street. Once the lead palm lands, every
  // sheet and every residual patch follows that corrected point exclusively.
  function frame(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const base=space.root(min(t,contact)),source=space.root(join);
    const x0=round(base.x)-176,y0=round(base.y)-196,x=base.x-x0,y=base.y-y0;
    const at=(a,b,z=0)=>({x:x+a*dx-b*dy,y:y+a*dy+b*dx-z});
    const local=o=>({x:o.x-x0,y:o.y-y0});
    const world=(x,y)=>({x:x+x0,y:y+y0});
    let terrain;
    if(q.live && s.map){
      const {bounds,props}=s.map;
      const nearby=props.filter(o=>o.x+o.w>=x0&&o.y+o.h>=y0&&o.x<x0+W&&o.y<y0+H);
      if(nearby.length||x0<bounds.x||y0<bounds.y||x0+W>bounds.x+bounds.w||y0+H>bounds.y+bounds.h)
        terrain={map:{bounds,props:nearby}};
    }
    const trace=(a,b)=>terrain&&A.street.trace(terrain,a,b);
    return {p,q,s,t,age:t-contact,base,source,dx,dy,x0,y0,x,y,at,world,local,trace,terrain};
  }

  // Every pressure disc contains the landing. Solve its outer intersection
  // with each radial line. Whichever of the four crosses farthest supplies
  // that strip's toe. The lead palm wins first, then the two shoulders
  // overtake it and the deeper return takes the back of the street.
  const count=160;
  const rays=Array.from({length:count},(_,i)=>({x:cos(i*2*PI/count),y:sin(i*2*PI/count)}));
  function origins(f){
    return lips.flatMap(part=>{
      const [a,b]=part,p=f.at(a,b),center=f.world(p.x,p.y);
      return f.trace(f.base,center)?[]:[{part,center,d2:a*a+b*b}];
    });
  }
  function section(f,i,age){
    const {x,y}=rays[i],u=f.dx*x+f.dy*y,v=f.dx*y-f.dy*x;
    let radius=0,owner;
    for(const o of f.origins){
      if(age<o.part[2])continue;
      const d=o.part[0]*u+o.part[1]*v,r=pressure(o.part,age);
      const reach=d+sqrt(d*d+r*r-o.d2);
      if(reach>radius){radius=reach;owner=o;}
    }
    const a=atan2(v,u),noise=tex(grain,54*u+age*.65,43*v-age*.27);
    const phase=age-(1-u)*3.1+.96*cos(3*a+1.3);
    const finish=1-ease(phase,13,29);
    const lift=ease(phase,-1,11),throwing=ease(phase,5,13),fall=ease(phase,11,22);
    const turn=.53-.041*min(phase,20);
    const shoulder=cos(a+turn),back=cos(a-PI-turn*.66);
    const height=1.8+41*exp(7.4*(shoulder-1))+52*exp(7.6*(back-1))+
      4.6*exp(9*(-v-1))+3.5*sin(5*a+.23*phase);
    // The thin aerated toe can overrun the pressure only after release.
    // Collapse against the street limit and clip at the first shutter.
    const end=radius+(3+3*noise)*ease(age,17,25);
    let tip=end;
    if(f.terrain&&owner){
      const dest={x:f.base.x+x*end,y:f.base.y+y*end};
      const stop=f.trace(f.base,dest)||f.trace(owner.center,dest);
      if(stop)tip=max(0,(stop.x-f.base.x)*x+(stop.y-f.base.y)*y-1);
    }
    const force=ease(tip,3,27)*(1-ease(end-tip,0,22));
    const h=max(0,height)*lift*finish*(.8+.38*noise)*force;
    const lip=tip-h*(.52-.48*throwing);
    const z=h*(.79-.72*fall);
    return {x,y,u,v,tip,h,lip,z,noise,throwing,fall,force};
  }
  // The crest spans an open pocket. The inside wall folds under the lip,
  // runs back into the base and shoots out flat at the pressure line.
  function profile(f,s,index){
    const {h,lip,z,tip,throwing:k,fall,noise}=s;
    const crown=lip-h*(.12+.36*k),root=max(0,crown-.73*h-8);
    const arch=max(root,crown-.19*h);
    const drop=h*fall,base=max(0,crown-.14*h);
    const knots=[[root,0],[mix(root,arch,.52),h*.13],[arch,h*.47],
      [crown,h*.81],[crown+h*.12,h*.96],[crown+h*.26,h*(1-.19*fall)],
      [mix(crown,lip,.89),h*.96-.49*drop],[lip,z],
      [lip-h*.07,max(.01,z-.085*h*k)],[mix(crown,lip,.46),h*.79-.29*drop],
      [crown+.055*h,h*.67-.18*drop],[base,h*.36],[base+.05*h,h*.15],
      [mix(base,tip,.57),h*.043],[tip,0]];
    return knots.map(([r,z],j)=>{
      const d=sin(j*PI/14),across=(noise-.47)*2.4*d;
      return {x:f.x+s.x*r-s.y*across,y:f.y+s.y*r+s.x*across-z,z,s:j,b:index};
    });
  }
  // Resolve each folded surface sample in native street pixels. For a
  // shared image row the higher point also has the nearer ground depth.
  function triangle(p,q,r,t,body,bubbles){
    const ax=q.x-p.x,ay=q.y-p.y,bx=r.x-p.x,by=r.y-p.y;
    const det=ax*by-ay*bx;
    if(abs(det)<.0001)return;
    const i0=ceil(min(p.x,q.x,r.x)),i1=floor(max(p.x,q.x,r.x));
    const j0=ceil(min(p.y,q.y,r.y)),j1=floor(max(p.y,q.y,r.y));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const m=((i-p.x)*by-(j-p.y)*bx)/det,n=((j-p.y)*ax-(i-p.x)*ay)/det;
      if(m<-.0001||n<-.0001||m+n>1.0001)continue;
      const z=p.z+m*(q.z-p.z)+n*(r.z-p.z),idx=j*W+i;
      if(z<depth[idx])continue;
      depth[idx]=z;
      const b=p.b+m*(q.b-p.b)+n*(r.b-p.b),s=p.s+m*(q.s-p.s)+n*(r.s-p.s);
      // Pigment travels up the face and over the ridge. The white lace is
      // faster, curls around the pocket, and tears into the next peak.
      const arc=1.6*b,fast=5.8*s-2.64*t,flow=4.65*s-1.72*t;
      const broad=tex(grain,flow,arc+.73*t+1.6*sin(.27*flow));
      const ripple=tex(grain,fast*1.65,.8*arc+4*broad+.48*t);
      const lace=tex(foam,fast*.85+3*broad,arc*1.25+3*ripple);
      const crown=pulse(s,3.45,4.8,6.5,8.2),pocket=pulse(s,7.3,8.9,10.9,12.9);
      const sky=unit(z/32),seam=lace*pulse(s,1.4,3.6,7.26,8.8);
      const tip=crown*(.23+.63*broad+.51*ripple)+.52*seam;
      const strength=ease(z,0,2.2)*pulse(s,0,1.8,12.9,14);
      if(bubbles&&tip>.85){
        const white=unit((tip-.85)*2.5);
        paint(i,j,round(9+4*white),strength*(.69+.3*white));
      }else if(body){
        const tone=1.65+3.9*broad+1.2*ripple+1.55*sky+1.26*crown-2.16*pocket+2.48*seam;
        paint(i,j,round(max(1,min(10,tone))),strength*(.55+.22*sky+.14*broad+.07*pocket));
      }
    }
  }
  function breakWave(f,sections,body,bubbles){
    depth.fill(-1);
    let prev;
    for(let i=0;i<=count;i++){
      const s=sections[i%count];
      if(s.h<.55||s.tip<3){prev=null;continue;}
      const row=profile(f,s,i);
      if(prev)for(let j=1;j<row.length;j++){
        triangle(prev[j-1],prev[j],row[j-1],f.age,body,bubbles);
        triangle(prev[j],row[j],row[j-1],f.age,body,bubbles);
      }
      prev=row;
    }
  }

  // The shallow front runs ahead of the vertical water. After the lips
  // spill, two low streams reverse across the wet pavement. Their whiteness
  // goes first. The stationary damp islands shrink from the inside out.
  const R=69,polar=[];
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
    const r=hypot(x,y);
    if(r<=R)polar.push({x,y,r,k:(count+round(count*atan2(y,x)/(2*PI)))%count});
  }
  function ground(f,rows,body,bubbles,soak){
    const {age:t}=f,cx=round(f.x),cy=round(f.y),roll=ease(t,19,32),glaze=pulse(t,-1,4,20,49);
    const phase=min(1,t/17),run=pulse(t,-1,2,17,27),recede=pulse(t,18,24,33,49);
    for(const {x,y,r,k} of polar){
      const {tip,u,v,force,noise}=rows[k],distance=tip-r;
      if(distance<0)continue;
      const dry=ease(t,28+.46*r,69+.44*r),shore=r+roll*max(0,t-16)*.89;
      const bed=tex(grain,x*.74,y*1.23);
      // Low water divides around a pair of dry scallops. The trailing
      // streaks turn with the hand rather than shrinking as a solid disc.
      const grainLine=tex(grain,k*1.6+.47*r-.73*t,r*.37);
      const flow=ease(abs(u+.38*v*phase)+.43*grainLine+.26*bed,.12,1.28);
      const weight=ease(r,2,22)*(.18+.82*flow);
      const pool=1.06-1.43*dry-.58*bed-.34*(1-weight)+.16*grainLine;
      if(pool<=0&&t>27)continue;
      const swirl=tex(grain,(r-2.45*t+roll*t*2.8)*.87+bed*3,1.6*k+2.9*noise+1.3*t);
      const cell=tex(foam,r*.89-1.92*t+3*swirl,1.6*k+4*bed);
      const shoreline=(1-ease(distance,.3,2+6*noise))*run*force*(.48+.52*grainLine);
      const eddy=exp(-(((shore-tip-4.6*swirl)/5)**2))*recede*weight;
      const toe=(.57+.71*swirl+.32*cell)*shoreline;
      const light=toe+eddy*(.36*swirl+.7*cell)+glaze*.23*cell;
      const rim=ease(distance,0,1.3);
      const side=abs(v*2*u);
      if(bubbles && light>.8){
        paint(cx+x,cy+y,round(9+4*unit((light-.8)*1.5)),.84*rim);
      }else if(body && shoreline>.07){
        paint(cx+x,cy+y,round(3+3.3*swirl+2.5*cell),.82*shoreline);
      }else if(soak){
        const film=glaze*(.24+.52*swirl+.24*cell)*weight+.55*eddy;
        const alpha=unit(pool*4)*(.11+.43*film+.17*eddy)*rim;
        const glint=swirl>.78 && bed>.57;
        const tone=glint?14:round(unit(film)*6+1.45*eddy+side*.65);
        paint(cx+x,cy+y,tone,alpha*(bed+.25*swirl<dry*.85?.21:1));
      }
    }
  }

  const wells=[[3,-30,11,2],[24,-25,13,0],[43,-16,9,5],[44,9,10,3],
    [30,24,14,2],[8,31,12,0],[-11,14,10,4],[-9,-8,9,5],[18,2,8,7]];
  function intake(f){
    const {t,dx,dy}=f,age=t-join,source=f.local(f.source);
    const pull=ease(age,6,24),weight=pulse(age,0,7,20,35);
    const a=(f.x-source.x)*dx+(f.y-source.y)*dy,b=(f.y-source.y)*dx-(f.x-source.x)*dy;
    const pockets=wells.map(([u,v,r,lag])=>{
      const depth=ease(age,lag,lag+8),into=.73*pull;
      const twist=Math.sign(v)*sin(pull*PI);
      const x=mix(u,a,into)-8*twist,y=mix(v,b,into)+.28*(u-17)*abs(twist);
      return [x,y,r*r*depth*(.67+.27*pull)];
    });
    for(let j=-54;j<=54;j++)for(let i=-54;i<=54;i++){
      const u=dx*i+dy*j,v=dx*j-dy*i;
      let wet=0;
      for(const [x,y,size] of pockets)wet+=size/(8+(u-x)**2+1.56*(v-y)**2);
      const bed=tex(grain,i*1.1,j*1.68),film=wet-.97-.51*bed;
      if(film<=0 || f.trace(f.source,{x:f.source.x+i,y:f.source.y+j}))continue;
      const r=hypot(u-a,v-b),n=tex(grain,r*.77+age*1.82,j*1.73+3.1*bed);
      const crest=n>.63&&cos(.98*r+age*.57+bed*4)>.6;
      const edge=film<.22,glint=edge&&bed>.36||crest;
      const tone=glint?(crest?10:14):round(1.2+3.1*bed+n*2.6);
      paint(round(source.x)+i,round(source.y)+j,tone,weight*(glint?.64:.16+.21*n+.12*pull));
    }
  }

  // Reach from the pools to the two solved wrists. The streams climb on
  // different beats, hang behind the dropping hands, then flatten into the
  // palm print and the skidding rear sole. Nothing follows a new action.
  function hands(f,front){
    if(f.q.detached)return;
    const {t,dx,dy,p,q}=f,j=A.performance.joints(p,q),src=f.local(f.source);
    for(const side of [-1,1]){
      const hand=f.local(side===1?j.rh:j.lh),near=dx*side+dy*(side===1?-.34:.72)>0;
      const lag=side===1?2:0,age=t-join-lag;
      const amount=pulse(age,4,11,22,28);
      if(amount>.02&&near===front){
        const wind=ease(age,8,23);
        const ox=src.x+dx*(17-9*side)-dy*side*27,oy=src.y+dy*(17-9*side)+dx*side*27;
        const rootX=mix(ox,f.x,.83*wind),rootY=mix(oy,f.y,.83*wind);
        const power=ease(age,6,15),width=2.6+4.2*wind;
        const hs=power*(19+5*side)*(1-ease(age,19,28)),length=mix(.12,1,power);
        const sx=dx*side*.82+dy*side*.57,sy=dy*side*.82-dx*side*.57;
        for(let i=0;i<=60;i++){
          const u=length*i/60,v=1-u,k=sin(PI*u);
          const arch=hs*k*(.34+.95*v);
          const x=rootX*v+hand.x*u-sx*arch;
          const y=rootY*v+hand.y*u-sy*arch*.49+(v-u)*k*14-6*wind*k;
          const h=width*(.25+.71*v+.19*sin(8*u-.4*t))*(1-.45*power*u);
          if(f.trace(f.base,f.world(x,mix(rootY,f.y,u)-sy*arch*.49)))continue;
          for(let j=-ceil(h);j<=h;j++){
            const b=j/h,n=tex(grain,u*52-age*2.68,j*1.86+side*43);
            if(abs(b)>.66+.62*n)continue;
            const glint=(b<-.35&&n>.43)||n>.78;
            const color=glint?round(8+4*n):round(2+4*n+2*u);
            const shade=amount*(glint?.85:.42+.34*n)*(1-ease(u/length,.86,1)*(1-power));
            dot(x+j,y+j*.24-3*k*n,.92,color,shade);
          }
        }
      }
      // The front pass just catches the lower ankle. The heel hook lasts
      // five ticks past the palm and turns through a slightly wider fan.
      const strike=side===1?contact+5:contact;
      const a=t-strike,push=pulse(a,-3,1,4,12);
      if(push<=.025)continue;
      const pos=f.local(side===1?j.rf:j.lh),o=f.at(side===1?-9:8,side===1?3:-4);
      const stop=ease(a,-1,3);
      const px=mix(pos.x,o.x,stop),py=mix(pos.y,o.y,stop);
      for(let i=0;i<52;i++){
        const theta=i*2*PI/52,s=sin(theta),c=cos(theta);
        if((s>0)!==front)continue;
        const n=tex(grain,i*1.53+4*a,side*27),rim=3.8+6.8*push+3*n;
        const x=px+rim*c,y=py+s*rim*.51;
        if(f.trace(f.base,f.world(x,y)))continue;
        for(let k=0;k<=7;k++){
          const u=k/7,h=(3.4+n*7)*push*u;
          dot(x+1.6*c*u,y-h,1.2-.52*u,u>.76?round(8+5*n):round(3+4*u+2*n),push*(.44+.53*u));
        }
      }
    }
  }

  // Spray inherits the normal and position of the breaking lip at birth,
  // never the current position of a later crest. Fine droplets make the
  // gap between the two surges legible, even after a reversal of facing.
  function spray(f,front){
    const {age,dx,dy}=f;
    for(let i=0;i<112;i++){
      const k=37*i+541,n=random(k),a=2*PI*random(k+1);
      const late=i%4===0;
      const born=round((late?19:7)+3.2*(1-cos(a))+7.4*n),life=age-born;
      if(life<0||life>=34)continue;
      const x=dx*cos(a)-dy*sin(a),y=dy*cos(a)+dx*sin(a);
      if((late&&y>.2)!==front)continue;
      const index=(count+round(count*atan2(y,x)/(2*PI)))%count;
      const part=section(f,index,born),{lip,tip,z,force,h}=part;
      if(force<.15||(!late&&h<7))continue;
      const radial=.28+random(k+2)*(late?1.61:1.34),tangent=(random(k+3)-.5)*1.78;
      const speed=(late?1.45:.48)+1.62*random(k+4),drag=.096+.036*random(k+5);
      const vx=x*radial-y*tangent,vy=y*radial+x*tangent;
      const r=late?tip-2:lip,z0=late?1:z,ox=f.x+x*r,oy=f.y+y*r;
      const drop=(.66+1.49*random(k+6))*pulse(life,-1,1,11,31),tail=min(life,1.3+n*3.6);
      const strength=force*(late?.82:ease(h,5,25));
      if(f.trace(f.world(ox,oy),f.world(ox+vx*life,oy+vy*life)))continue;
      for(let j=0;j<=8;j++){
        const u=j/8,t=life-tail*(1-u);
        const high=z0+t*speed-t*t*drag;
        if(high<0)continue;
        const color=u>.74?round(10+3*n):round(5+5*u);
        dot(ox+vx*t,oy+vy*t-high,drop*(.35+.74*u),color,strength*(.38+.57*u));
      }
    }
  }

  // Water climbs a real shin at impact. Use the reaction heading on each
  // target, including a side or backward throw. A different cast taking
  // over the body also takes over its effect. A missed palm has no jets.
  function passengers(f,front,hitLayer,driftLayer){
    const {q,s,t}=f;
    const hits=q.live?q.hits||[]:[{x:458,y:232,z:0,targetId:s.targets[0]?.id,at:contact}];
    for(const hit of hits){
      const age=t-hit.at;
      if(age<0||age>=study.response.span)continue;
      const actor=s.targets.find(o=>o.id===hit.targetId);
      if(!actor||actor.tags?.['tag:invulnerable']||q.live&&actor.reaction?.carry?.castId!==q.castId)continue;
      const {dx,dy}=actor,point=A.projected(actor),o=f.local(point),mark=f.local(hit);
      if(driftLayer){
        const ride=pulse(age,-1,4,39,61),slide=ease(age,25,41);
        const length=min(33,hypot(o.x-mark.x,o.y-mark.y)+7);
        // The V shortens if a wall stops the ride. Two fillets of foam peel
        // away in the slide after the victim's own feet touch down again.
        for(let j=-7;j<=length;j++){
          const u=j/length,flow=ride*pulse(u,-.86,-.2,.18,1),span=(9+3*slide)*flow+5*max(0,u);
          if(flow<.01||span<.1)continue;
          for(let b=-floor(span);b<=span;b++){
            const v=abs(b)/span,x=o.x-j*dx-b*dy,y=o.y-j*dy+b*dx;
            if(f.trace(actor,f.world(x,y)))continue;
            const n=tex(grain,age*1.7+j*.92,b*2.4+hit.at);
            const froth=n+.82*v+.32*slide>1.32;
            if(!front){
              paint(round(x),round(y),froth?10:round(2.5+5*n),flow*(froth?.79:.55));
            }else if(y>=o.y-.4&&j<13){
              const rise=flow*(point.z+3+n*3.8)*(1-.54*v)*(1-ease(j,0,13));
              for(let z=0;z<rise;z++){
                const h=z/rise;
                paint(round(x),round(y-z),h>.78?round(8+4*n):round(2+3*h+3*n),flow*(.49+.36*h));
              }
            }
          }
        }
      }
      if(!hitLayer||age>=25)continue;
      for(let i=0;i<16;i++){
        const seed=hit.at*21+113*i,side=i%2?1:-1;
        const r=random(seed),across=side*(.57+1.24*r),along=.29+1.42*random(seed+1);
        const vx=along*dx-across*dy,vy=along*dy+across*dx;
        if((vy>=0)!==front)continue;
        const up=1.32+2.01*random(seed+2),life=1-ease(age,8,25);
        for(let j=0;j<=13;j++){
          const u=j/13,d=age+3-(1-u)*min(6,age+3),h=hit.z+up*d-.142*d*d;
          if(h<0)continue;
          const x=mark.x+vx*d-side*dy*3,y=mark.y+vy*d+side*dx*3;
          if(f.trace(hit,f.world(x,y)))continue;
          dot(x,y-h,life*(1.56+r-.98*u),u>.79?12:round(4+6*u),life*(.67+.33*u));
        }
      }
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<=join||q.t>=end||q.idle||q.live&&!q.committed)return;
    const f=frame(p,s),{age}=f;
    clear();
    if(!front&&on('backwash-source')&&age<12)intake(f);
    const body=on('backwash-break'),bubbles=on('backwash-foam'),soak=on('backwash-soak');
    const mist=on('backwash-spray')&&age>=5&&age<68;
    if(age>=0&&(!front||mist))f.origins=origins(f);
    if(!front&&age>=0&&age<89&&(soak||age<39&&(body||bubbles))){
      const rows=rays.map((_,i)=>section(f,i,age));
      ground(f,rows,body,bubbles,soak);
      if(age<39&&(body||bubbles))breakWave(f,rows,body,bubbles);
    }
    if(mist)spray(f,front);
    if(on('backwash-palm')&&q.t<release)hands(f,front);
    const hit=on('backwash-hit'),drift=on('backwash-drift');
    if(age>=0&&(hit||drift))passengers(f,front,hit,drift);
    if(left>right)return;
    c.save();
    try{present(c,f,!front&&body&&age>=0&&age<=32);}finally{c.restore();}
  }

  A.arts[id]={
    id,title:'落掌回澜',element:'E-03',kind:'combo',tier:3,source:'Arena/samples/backwash.js',ready:1798404000005,
    idea:'跃起探拳，翻掌把两边的积水拢到落脚处。前掌拍开迎面的人，后脚一拨，回头浪绕过两肋，从背后翻出去。',
    scale:'水系三阶。空中能调落点，接引潮后顺势下扑。舍去直浪的远程，把围在落点的人向四面冲开。每人只随浪浮起一次，浅水还在送人时就能抽身。',
    poseNote:'直拳随起跳送出，收肘提膝，双臂张开引水。落地时前掌先按，后脚贴地往回拨，腰胯转回来时双手分开，提腕便能走。',
    inputSources:[{key:1,branch:'jump',detail:'跃起穿过人群，空中能转向'},
      {key:2,branch:'punch',detail:'借上升的势头向前出拳'},
      {key:3,ability:'tidecall',detail:'两边拢水落掌，回浪向身后翻开'}],
    plan,study,poses,react,draw,
    layers:[
      {id:'backwash-break',name:'回身翻澜',at:88},
      {id:'backwash-source',name:'浅洼汇流',at:62},
      {id:'backwash-palm',name:'牵水落掌',at:68},
      {id:'backwash-foam',name:'浪脊白沫',at:88},
      {id:'backwash-spray',name:'碎浪飞珠',at:94},
      {id:'backwash-soak',name:'回水湿痕',at:110},
      {id:'backwash-hit',name:'撞身分水',at:80},
      {id:'backwash-drift',name:'浮身漂送',at:108}
    ]
  };
})();
