/* Original visual-only tornado. Independent short sheets are born, transported
   up and around one actual world vortex, then tear and expire at different ages.
   No fixed body cylinder/ring/weapon trail; does not change game state. */
'use strict';
const {paths:authoredPaths}=require('../visual_2d/R04/deform_cels.cjs');
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
function rnd(n){let x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)}
function color(C,a){return `rgba(${C[0]},${C[1]},${C[2]},${cl(a)})`}
const cut=(p,k,high)=>{let q=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],a0=high?a.y>=k:a.y<=k,b0=high?b.y>=k:b.y<=k;if(a0)q.push(a);if(a0!==b0){let t=(k-a.y)/(b.y-a.y||1);q.push({x:mix(a.x,b.x,t),y:k,z:mix(a.z,b.z,t)})}}return q};
const meanY=p=>p.reduce((s,x)=>s+x.y,0)/p.length;
class FlowPackets{
 constructor(A,{center={x:430,y:232,z:0},start=0,stop=235,seed=71,dir=1}={}){this.A=A;this.center={...center};this.start=start;this.stop=stop;this.seed=seed;this.dir=dir;this.t=start-1;this.large=[];this.fine=[];this.emitted=0;this.fineN=0;this.trace=[];this.shed=[];this.shedN=0;this.feeds=[];this.feedN=0;this.feedArrivals=[]}
 spawn(t,i){let n=++this.emitted+this.seed*71,a=(n*2.39996323+i*.23)%TAU,formation=sm((t-this.start)/50),z0=(i<2?4+19*rnd(n+2):i<4?23+33*rnd(n+2):52+40*rnd(n+2))*formation,sz=7+20*rnd(n+7);
 const peak=sm((t-this.start)/54),p={id:n,birth:t,age:0,life:38+Math.round(rnd(n+3)*34),a,z:z0,rOff:(rnd(n+4)-.5)*10,omega:this.dir*(.064+.034*rnd(n+5)),vz:1.0+1.25*rnd(n+6),span:(.43+.92*rnd(n+8))*(.7+.3*peak),size:sz,tilt:7+16*rnd(n+9),strong:i!==1||rnd(n+13)>.48,phase:rnd(n+14)*TAU};this.large.push(p)}
 spawnFine(t,mode){let n=++this.fineN+this.seed*997;const a=(n*2.39996323)%TAU,z=mode==='in'?(rnd(n+4)<.65?2:14+36*rnd(n+4)):10+98*rnd(n+4);this.fine.push({id:n,birth:t,age:0,life:mode==='in'?36+Math.round(20*rnd(n+1)):20+Math.round(24*rnd(n+1)),mode,a,z,r:mode==='in'?65+39*rnd(n+3):18+40*rnd(n+3),omega:.045+.065*rnd(n+2),width:.9+2.8*rnd(n+6),len:9+19*rnd(n+7),phase:rnd(n+8)*TAU})}
 push(t){if(t<this.t)throw Error('noncausal time');for(let q=this.t+1;q<=t;q++){this.t=q;let age=q-this.start;if(q<this.stop&&age>=8){if(age%4===0)for(let i=2;i<6;i++)this.spawn(q,i);if(age%4===0)this.spawnFine(q,'in');if(age%4===2)this.spawnFine(q,'up')}
  // Separate outside material actually approaches the vortex; it is
  // converted at its actual entry point to an ordinary lifting pressure sheet.
  if(q<this.stop-34&&age>=3&&age%4===0){for(let l=0;l<2;l++){let id=++this.feedN,a=(id*2.399963229)%TAU,r=78+42*rnd(id+31);this.feeds.push({id,birth:q,age:0,a,r,z:1+5*rnd(id+8),v:1.5+1.2*rnd(id+4),width:1.15+2.25*rnd(id+7),history:[]})}}
  for(let f of this.feeds){if(f.birth<q){f.age++;f.r=Math.max(14,f.r-f.v*(.72+.28*sm(f.age/14)));f.a+=.011+.040*sm((82-f.r)/60);f.z+=.08+.45*sm((52-f.r)/35)}let [x,y]=this.centerline(f.z);let p={x:x+Math.cos(f.a)*f.r,y:y+Math.sin(f.a)*f.r*.66,z:this.center.z+f.z};f.history.push(p);if(f.history.length>18)f.history.shift();if(f.r<=this.radius(f.z)+1&&!f.arrival){f.arrival=q;this.spawn(q,0);let body=this.large[this.large.length-1];let dx=p.x-x,dy=(p.y-y)/.53,rr=Math.hypot(dx,dy);body.a=Math.atan2(dy,dx);body.z=f.z;body.rOff=rr-this.radius(f.z);let born=this.world(body.a,body.z,body.rOff);this.feedArrivals.push({feed:f.id,body:body.id,t:q,world:p,born,error:Math.hypot(born.x-p.x,born.y-p.y,born.z-p.z)});}}
  this.feeds=this.feeds.filter(f=>!f.arrival||q-f.arrival<10);
  for(let p of this.large){if(p.birth<q){p.age++;const high=cl(p.z/120),strength=1-.40*sm((q-this.stop)/60);p.a+=p.omega*(.84+.37*(1-high))*strength;p.z+=p.vz*(.86+.22*Math.sin(p.phase+p.age*.08))*strength;}}
  // Small disturbances detach from each parent pressure packet after
  // different ages. These are transported world material, not glints that
  // remain stuck to a long band. Each stores a true preceding path.
  for(let p of this.large){let k=(p.id%9)+6;if(q<this.stop&&p.age===k||q<this.stop&&p.age===k+13){let h=++this.shedN,phase=(rnd(h+71)-.5)*p.span*.9,z=p.z+(rnd(h+8)-.5)*p.size*.7,rr=p.rOff+5*(rnd(h+4)-.5);this.shed.push({id:h,parent:p.id,birth:q,age:0,life:13+Math.round(rnd(h+5)*15),a:p.a+phase,z,rOff:rr,omega:p.omega*(1.18+.32*rnd(h+6)),vz:p.vz*(.92+.55*rnd(h+7)),width:1.0+2.2*rnd(h+3),history:[]})}}
  for(let f of this.shed){if(f.birth<q){f.age++;f.a+=f.omega;f.z+=f.vz;f.rOff+=.13+.24*sm(f.age/f.life)}f.history.push(this.world(f.a,f.z,f.rOff));if(f.history.length>9)f.history.shift()}
  this.shed=this.shed.filter(f=>f.age<f.life&&f.z<148);
  for(let p of this.fine)if(p.birth<q)p.age++;
  this.large=this.large.filter(p=>p.age<p.life&&p.z<143);this.fine=this.fine.filter(p=>p.age<p.life);
 }this.t=t;return this}
 centerline(z){let s=cl(z/125);return [this.center.x+7*s*Math.sin(this.t*.034+s*3),this.center.y+3*s*Math.cos(this.t*.026+s*4)]}
 radius(z){const p=sm((this.t-this.start)/48),s=cl(z/125),release=sm((this.t-this.stop)/53);return (13+43*s**.86)*(.55+.45*p)*(1+.18*release*s)}
 world(a,z,rOff=0){let [x,y]=this.centerline(z),r=Math.max(4,this.radius(z)+rOff);return{x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.53,z:this.center.z+Math.max(0,z)}}
 fineWorld(f,age){let u=cl(age/f.life),a=f.a+this.dir*((f.mode==='in'?.026:f.omega)*age+(f.mode==='in'?.25*u*u:0));let z,r;if(f.mode==='in'){z=f.z*(1-u)*.78+2+(12+25*cl(f.z/45))*u*u;r=mix(f.r,Math.max(8,this.radius(z)-2),u*u)}else{z=f.z+44*u;r=this.radius(z)+(f.r-this.radius(f.z))*(1-u)+4*Math.sin(f.phase+u*3)}let [x,y]=this.centerline(z);return{x:x+r*Math.cos(a),y:y+r*.53*Math.sin(a),z:this.center.z+z}}
 // Build opaque-looking broad, open facets using actual 3D ground-depth
 // cuts and material value groups. Sections have unequal rise/width/lifetime.
 rows(state,{detail=true,style='glow'}={}){const A=this.A,by=new Map(),cuts=[...new Set([state.player.y,...state.targets.map(t=>t.y),...state.map.props.map(p=>p.y+p.h)])].sort((a,b)=>a-b),add=(poly,C,alpha,tag)=>{if(alpha<.012||poly.length<3)return;if(poly.some(p=>!Number.isFinite(p.x+p.y+p.z)))throw Error('nonfinite '+tag+' '+this.t+' '+JSON.stringify(poly));let low=Math.min(...poly.map(p=>p.y)),high=Math.max(...poly.map(p=>p.y)),ds=[-Infinity,...cuts.filter(k=>k>low&&k<high),Infinity];for(let i=0;i+1<ds.length;i++){let v=poly;if(Number.isFinite(ds[i]))v=cut(v,ds[i],true);if(Number.isFinite(ds[i+1]))v=cut(v,ds[i+1],false);if(v.length<3)continue;let y=meanY(v),bin=cuts.findIndex(k=>y<k);if(bin<0)bin=cuts.length;let b=by.get(bin);if(!b)by.set(bin,b=[]);let xy=v.map(p=>{let q=A.projected(p);return [q.x,q.y-q.z]});b.push({depth:y,xy,C,alpha,tag});}};
 const power=sm((this.t-this.start)/45),end=sm((this.t-this.stop)/62);let count=0,hi=0,lo=999;
 for(let p of this.large){let u=p.age/p.life,env=sm(p.age/7)*(1-sm((u-.64)/.36)),height=cl(p.z/128),highFade=1-sm((p.z-108)/33),alpha=env*highFade*(.45+.55*power)*(p.strong?.83:.49);if((style==='authored'||style==='glow')&&p.z>92&&p.id%3===0)alpha*=1-.82*sm((p.z-92)/20);if(alpha<.02)continue;
  let open=.30+.70*sm(p.age/10),tear=sm((u-.62)/.38),H=p.size*(.80+.20*open)*(1-.48*tear),span=p.span*open*(1-.36*tear),Z=p.z;hi=Math.max(hi,Z+H*.5);lo=Math.min(lo,Z-H*.5);count++;
  const coords=(s,w)=>{let a=p.a+(s-.5)*span,flap=Math.max(0,Math.sin(Math.PI*cl(s)))**.55;let asym=.78+.42*s;let z=Z+(s-.5)*p.tilt+Math.sin(s*3.1+p.phase)*2.8;let wig=.90+.13*Math.sin(s*8+p.phase)+.055*Math.sin(s*19-p.phase);let zz=z+(w-.5)*H*flap*asym*wig;let rOff=p.rOff+4.8*Math.sin(s*4+p.phase)+3.5*Math.cos((w-.25)*Math.PI);return this.world(a,zz,rOff)};
  // The original Arena wind brush uses a dark teal underside, a jade
  // moving body, a mint fast face and only a thin pale leading edge. Here
  // every band belongs to one finite transported pressure packet. Their
  // advancing heads/retreating tails diverge in time and position.
  const e=sm(p.age/12),slip=sm((u-.45)/.55),head=.78+.22*e,tail=.05+.23*slip;
  let bands=style==='paletteOnly'?
   [{l:0,h:1,a0:0,a1:1,c:[8,121,129],f:.86},
    {l:.13,h:.80,a0:.04,a1:.95,c:[18,188,170],f:.86},
    {l:.40,h:.86,a0:.12,a1:.72,c:[104,255,207],f:.82},
    {l:.49,h:.66,a0:.37,a1:.85,c:[241,255,245],f:p.strong?.62:0}]
  :[{l:0,h:1,a0:0,a1:1,c:p.strong?[5,99,119]:[8,121,129],f:.88},
    {l:.13+.04*slip,h:.84,a0:tail,a1:head,c:[18,188,170],f:.91},
    {l:.47+.10*slip,h:.79+.06*e,a0:tail+.12,a1:head-.02,c:[104,255,207],f:p.strong?.95:.65}];
  if(style!=='paletteOnly'&&p.strong&&rnd(p.id+88)>.32){
    let front=.50+.36*e-.19*slip,extent=.22+.18*rnd(p.id+49);
    bands.push({l:.67,h:.755,a0:Math.max(.09,front-extent),a1:front,c:[186,255,223],f:.99});
    if(rnd(p.id+117)>.61)bands.push({l:.71,h:.755,a0:Math.max(.10,front-extent*.37),a1:front,c:[241,255,245],f:1});
  }
  // Replace selected medium current faces, never add an extra duplicate
  // layer. Original hand contours use their actual own compression and
  // unequal splitting states, mapped onto the same current's world arc.
  if((style==='authored'||style==='glow')&&p.id%4===1&&p.size<23&&p.z>12){
    let shapes=authoredPaths(p.id%3,u),order=[2,0,1,3],cols=[[18,188,170],[8,121,129],[5,92,113],[186,255,223]],fs=[1,.78,.82,1];
    for(let j of order){let shape=shapes[j],poly=[];for(let k=0;k<shape.length;k+=2){let x=shape[k]/50,y=shape[k+1]/21,a=p.a+x*span*.5,z=Z+x*p.tilt*.55-y*H*.57;poly.push(this.world(a,z,p.rOff+2.2*Math.sin(x*2+p.phase)))}add(poly,cols[j],alpha*fs[j]*(j===3?1.1:1),'authored'+p.id)}
  }else
  for(let band of bands){let N=18,face=[];for(let k=0;k<=N;k++)face.push(coords(mix(band.a0,band.a1,k/N),band.l));for(let k=N;k>=0;k--)face.push(coords(mix(band.a0,band.a1,k/N),band.h));let shade=.75+.25*sm((Math.sin(p.a)+1)*.5);add(face,band.c,alpha*band.f*shade,'main'+p.id)}
  if((style==='authored'||style==='glow')&&p.strong&&Math.sin(p.a)>.25&&p.id%3!==1&&p.z<105&&u>.16&&u<.72){
    let a0=.32+.19*sm(p.age/18),a1=Math.min(.93,a0+.22+.13*rnd(p.id+92)),pp=[];
    for(let k=0;k<=14;k++)pp.push(coords(mix(a0,a1,k/14),.59));for(let k=14;k>=0;k--)pp.push(coords(mix(a0,a1,k/14),.76));
    add(pp,[186,255,223],Math.min(.98,alpha*1.18),'crest'+p.id)
  }
  if(style!=='paletteOnly'&&detail&&p.id%3===0&&p.age>8&&u<.84){
    let v=sm((p.age-8)/15),a0=.14+.27*v,a1=Math.min(.96,a0+.32+.15*sm(p.age/18)),ss=[];
    const branch=(s,w)=>{let b=coords(s,w),a=p.a+(s-.5)*span,off=3.2+3*Math.sin(Math.PI*(s-a0)/(a1-a0));return{x:b.x+off*Math.cos(a),y:b.y+off*.53*Math.sin(a),z:b.z+2.6*Math.sin(s*5+p.phase)}};
    for(let k=0;k<=12;k++)ss.push(branch(mix(a0,a1,k/12),.78));for(let k=12;k>=0;k--)ss.push(branch(mix(a0,a1,k/12),.88));
    add(ss,[147,255,229],alpha*.57*sm((p.age-8)/6)*(1-sm((u-.68)/.16)),'thread'+p.id)
  }

 }
 if(detail)for(const f of this.fine){let u=f.age/f.life,alpha=sm(f.age/5)*(1-sm((u-.68)/.32))*(.34+.55*power),len=Math.min(f.age,4+Math.round(f.len*.28));if(alpha<.02||len<=1)continue;let points=[];for(let k=0;k<=5;k++){let a=Math.max(0,f.age-len+(len*k/5)),p=this.fineWorld(f,a),q=this.fineWorld(f,a+.8),dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy)||1,sw=f.width*(.24+.76*Math.sin(Math.PI*k/5)**.55);points.push({left:{x:p.x-dy/n*sw*.4,y:p.y+dx/n*sw*.23,z:p.z-sw*.36},right:{x:p.x+dy/n*sw*.4,y:p.y-dx/n*sw*.23,z:p.z+sw*.36}})}for(let k=0;k<5;k++)add([points[k].left,points[k+1].left,points[k+1].right,points[k].right],f.mode==='in'?[18,188,170]:[104,255,207],alpha*.86,'fine'+f.id)}
 if(detail)for(let f of this.feeds){let hist=f.history;if(hist.length<3)continue;let alpha=sm(f.age/6)*(f.arrival?1-sm((this.t-f.arrival)/10):1)*(.35+.45*sm(f.age/20)),N=hist.length,w0=f.width*(.6+.4*sm(f.age/18));let pair=[];for(let j=0;j<N;j++){let p=hist[j],h=hist[Math.min(j+1,N-1)],prev=hist[Math.max(0,j-1)],dx=h.x-prev.x,dy=h.y-prev.y,L=Math.hypot(dx,dy)||1,w=w0*(Math.max(0,Math.sin(Math.PI*(j/(N-1))))**.62);pair.push([{x:p.x-dy/L*w*.5,y:p.y+dx/L*w*.5,z:p.z-w*.07},{x:p.x+dy/L*w*.5,y:p.y-dx/L*w*.5,z:p.z+w*.14}])}let p=[...pair.map(v=>v[0]),...pair.reverse().map(v=>v[1])];add(p,[18,188,170],alpha*.78,'feeder'+f.id);if(style!=='paletteOnly'&&f.id%3===0&&f.age>5){let thin=hist.slice(Math.max(0,hist.length-9)),ps=[];for(let k=0;k<thin.length;k++){let u=thin[k],v=.28+.32*Math.sin(Math.PI*k/(thin.length-1));ps.push([{...u,z:u.z-v},{...u,z:u.z+v}])}if(ps.length>2)add([...ps.map(v=>v[0]),...ps.reverse().map(v=>v[1])],[186,255,223],alpha*.88,'feederLip'+f.id)}}
 if(detail)for(let f of this.shed){let h=f.history;if(h.length<3)continue;let a=sm(f.age/4)*(1-sm((f.age/f.life-.65)/.35));let b=[];for(let i=0;i<h.length;i++){let p=h[i],q=h[Math.min(i+1,h.length-1)],m=h[Math.max(0,i-1)],dx=q.x-m.x,dy=q.y-m.y,n=Math.hypot(dx,dy)||1,w=f.width*Math.max(0,Math.sin(Math.PI*(i/(h.length-1))))**.65;b.push([{x:p.x-dy/n*w*.32,y:p.y+dx/n*w*.20,z:p.z-w*.48},{x:p.x+dy/n*w*.32,y:p.y-dx/n*w*.20,z:p.z+w*.48}])}let poly=[...b.map(v=>v[0]),...b.reverse().map(v=>v[1])];add(poly,f.id%4===0?[241,255,245]:[104,255,207],a*(f.id%4===0?.95:.84),'shedding'+f.id)}
 if(style!=='paletteOnly'&&detail)for(let f of this.shed){if(f.id%17!==0||f.age<4||f.age>13)continue;let p=f.history.at(-1),q=f.history.at(-2);if(!p||!q||p.z<22)continue;let dx=p.x-q.x,dy=p.y-q.y,n=Math.hypot(dx,dy)||1,w=.52;add([{x:p.x-dy/n*w,y:p.y+dx/n*w*.53,z:p.z},{x:p.x+dy/n*w,y:p.y-dx/n*w*.53,z:p.z+1.3},{x:q.x+dx*.40,y:q.y+dy*.4,z:q.z}],[255,231,164],.72*(1-sm((f.age-9)/4)),'warm'+f.id)}
 let rr=[...by.values()].map(b=>{b.sort((a,c)=>a.depth-c.depth);return{depth:b.reduce((s,p)=>s+p.depth,0)/b.length,role:'tornado_packets',paint(c){for(let p of b){c.fillStyle=color(p.C,p.alpha);if(style!=='paletteOnly'){let pts=p.xy,lo=Math.min(...pts.map(v=>v[1])),hi=Math.max(...pts.map(v=>v[1]));c.beginPath();for(let y=Math.round(lo);y<Math.round(hi);y++){let edges=[],v=y+.5,[x0,y0]=pts.at(-1);for(let [x1,y1]of pts){if((y0>v)!==(y1>v))edges.push(x0+(x1-x0)*(v-y0)/(y1-y0));x0=x1;y0=y1}edges.sort((a,b)=>a-b);for(let k=1;k<edges.length;k+=2){let l=Math.round(edges[k-1]),r=Math.round(edges[k]);if(r>l)c.rect(l,y,r-l,1)}}c.fill()}else{c.beginPath();p.xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}}}}});if(style==='glow'){
 // A local pressure luminescence is driven only by actual transported areas.
 // This borrows the original Arena pool vocabulary (teal centre -> clear),
 // never a camera overlay or scene-wide exposure switch. The anchor and the
 // recent-entry energy are independent of screen position.
 let recent=this.feedArrivals.filter(e=>this.t-e.t>=0&&this.t-e.t<18);
 let ar=recent.reduce((n,e)=>n+(1-(this.t-e.t)/18),0);
 let gpow=sm((this.t-this.start)/26)*(1-sm((this.t-this.stop)/74));
 const glows=[];
 const base=this.A.projected(this.center);
 if(ar>0&&gpow>.02)glows.push({x:base.x,y:base.y-base.z,rad:36+Math.min(12,ar*2),scale:.36,amp:Math.min(.40,ar*.05)*gpow});
 for(let p of this.large){let u=p.age/p.life;if(p.id%9!==0||p.z<24||p.z>103||u<.20||u>.67)continue;let p0=this.world(p.a,p.z,p.rOff),p1=this.A.projected(p0);glows.push({x:p1.x,y:p1.y-p1.z,rad:17+p.size*.22,scale:.85,amp:.10*Math.sin(Math.PI*(u-.20)/.47)*gpow})}
 if(glows.length)rr.push({depth:this.center.y-70,role:'local_air_pressure_light',paint(c){c.save();c.globalCompositeOperation='lighter';for(let p of glows){if(p.amp<.005)continue;c.save();c.translate(p.x,p.y);c.scale(1,p.scale);let g=c.createRadialGradient(0,0,0,0,0,p.rad);g.addColorStop(0,'rgba(90,255,206,'+p.amp+')');g.addColorStop(.43,'rgba(18,188,170,'+(p.amp*.44)+')');g.addColorStop(1,'rgba(8,121,129,0)');c.fillStyle=g;c.fillRect(-p.rad,-p.rad,p.rad*2,p.rad*2);c.restore()}c.restore()}});
}
this.last={tick:this.t,large:count,fine:detail?this.fine.length:0,emitted:this.emitted,fineEmitted:this.fineN,depthRows:rr.length,shed:this.shed.length,feeds:this.feeds.length,arrivals:this.feedArrivals.length,polyCount:[...by.values()].reduce((n,b)=>n+b.length,0),zRange:count?[lo,hi]:null};return rr}
}
module.exports={FlowPackets};
