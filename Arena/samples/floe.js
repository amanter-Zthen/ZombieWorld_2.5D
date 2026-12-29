// 飞渡裂冰 · E-03 K3 · 1. Throw across a near gap to split a distant rank.
// Keep tide.js pools / wet / wash, trade forward carry for a transverse
// fracture. No overlap with the close catch in rime. A later dash could
// let the caster change sides under a throw that keeps its original mark.
//
// Design reading only, including indexed still descriptions. Original
// BODY-001 choreography and drawn material, no imported media.
// https://www.leagueoflegends.com/en-us/champions/anivia/  Crystallize W1:
// place a transverse line. The sheets here buckle once and leave no wall.
// https://www.bungie.net/7/en/News/article/49484  Glacier Grenade:
// separate travel from contact with the floor. Omit freeze and cover.
// https://www.frisbeesportverband.de/images/dfv/dfv_verband/dokumente/ultimate-handbook.pdf#page=7
// Forehand: load the rear leg, tip the disc, arrest the wrist to release.
// https://denisblinov.artstation.com/projects/30WG2  Layer distinct depths:
// moving inclusions below a fixed surface seam, air along the shear plane.
// https://glairedaggers.artstation.com/projects/B1Ga34  Ice Burst:
// ground frost accompanies the facets, small debris follows its own bounce.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,sin,cos,PI,hypot,abs}=Math;
  const clamp=u=>min(1,max(0,u)),mix=(a,b,k)=>a+(b-a)*k;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const swell=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='floe',title='飞渡裂冰',tier=3,element='E-03';
  const commit=20,release=25,contact=48,peak=60,end=124;
  const response={push:31,span:21,lift:8,hang:21};
  // M-0012 supplies the disc strike. Each crack radiates from its own
  // center. A shared group prevents adjacent pieces from hitting twice.
  const zones=[[92,0,15,contact,54],[90,-22,13,53,59],[95,23,14,54,60],
    [86,-43,12,58,64],[92,45,12,60,66]].map(([along,side,reach,at,until])=>({
      shape:'disc',along,side,reach,at,until,anchor:release,group:1,response
    }));
  const plan={id,element,tier,path:[id],delivery:'strike',aim:'lane',commit,release,
    tail:end,stops:[],focusAfter:null,contact:{strike:'slam',at:contact,cover:'solid',detached:true,zones}};
  const study={
    inputs:[[1,title,0]],join:commit,contact,peak,hold:0,fade:67,end,
    recoverAt:release,strike:'slam',tint:'#91efff',response,dust:[],
    beats:[[0,'侧身'],[5,'脚下生洼'],[11,'沉肘兜水'],[16,'扣腕凝冰'],[commit,'踏定甩臂'],
      [release,'冰片离手'],[34,'凌空飞旋'],[42,'斜切坠落'],[contact,'落点崩开'],
      [53,'冰缝分流'],[peak,'两翼翻裂'],[70,'碎片落水'],[89,'浮冰消融'],[end,'水痕干透']],
    x:[[0,358],[7,357],[13,356],[17,357,.55],[commit,360,1],[release,363],[end,363]],
    z:[[0,0],[end,0]]
  };

  // Right sole stays at 352 through the scoop. The left foot steps into
  // 372 while the loose hand counterbalances the underarm side throw.
  function poses({ready,key}){
    return [
      ready(0),
      key(5,[.6,-1,14.3],[.24,.13,.46,.29,-.5],[11,1,14],[-8,12,23],[5,-5.2,1],[-5,6.8,1]),
      key(9,[1.6,-2,10.4],[.52,.37,.75,.58,-1.8],[13,-4,5],[-7,14,21],[5,-4.7,1],[-5,7.3,1]),
      key(12,[2,-2.1,9],[.48,.45,.92,.59,-2],[13,-7,3],[-6,14,22],[5,-4.1,1],[-6,9,3]),
      key(16,[1.7,-2.2,10.1],[.31,.3,1.05,.61,-1],[12,-13,10],[-7,14,24],[5,-4.6,1],[-7,13,4]),
      key(18,[1,-1.3,10.6],[.34,.24,.91,.35,-1],[15,-11,12],[-10,14,23],[5,-5.8,1],[-7,14.2,1]),
      key(commit,[.3,.4,10.3],[.48,.17,.51,.04,-1],[19,-4,12],[-11,9,24],[5,-8,1],[-7,12,1]),
      key(23,[-.5,2,11.2],[.55,.12,-.27,-.35,-1],[16,12,13],[-10,1,23],[5,-10.4,2],[-7,9.6,1]),
      key(release,[-.8,2.8,11.9],[.51,.01,-.81,-.62,-1],[8,21,16],[-9,-8,21],[5,-11,3],[-7,9,1]),
      key(29,[-1,2.4,12.8],[.4,-.18,-1.02,-.64,-1],[-2,19,20],[-10,-8,19],[6,-10,4],[-7,9,1]),
      key(35,[-.4,.6,15.3],[.2,-.12,-.28,-.31],[3,12,21],[-8,3,19],[5,-6,1],[-6,8,2]),
      ready(43),ready(end)
    ];
  }

  // Canvas points are in street coordinates. Project the vertical component
  // only after rotating offsets, so a broken plate keeps its height on turns.
  const shift=([x,y],u,v)=>[x+u,y+v];
  const between=([x,y],[u,v],k)=>[mix(x,u,k),mix(y,v,k)];
  function path(c,pts){
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  }
  function face(c,color,pts){c.fillStyle=color;path(c,pts);c.closePath();c.fill();}
  function line(c,color,w,...pts){c.strokeStyle=color;c.lineWidth=w;path(c,pts);c.stroke();}
  function shade(c,a,b,deep,body,rim){
    const g=c.createLinearGradient(...a,...b);
    g.addColorStop(0,deep);g.addColorStop(.61,body);g.addColorStop(1,rim);
    return g;
  }
  function glow(c,[x,y],r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'#65caff00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function field(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const root=space.root(min(t,release)),base=[root.x,root.y];
    const offset=([x,y],a,b)=>[x+dx*a-dy*b,y+dy*a+dx*b];
    const trace=([x,y],[u,v])=>q.live && s.map && A.street.trace(s,{x,y},{x:u,y:v},plan.contact);
    function clip(o,a,b){
      const v=offset(o,a,b),hit=trace(o,v);
      return hit?between(o,v,clamp((hit.distance-.32)/(hypot(a,b)||1))):v;
    }
    // Skip per-vertex ray tests where the whole ice and wash fit in clear
    // space. Near cover, trim from each plate's own resolved center.
    function clear([x,y],r){
      if(!q.live || !s.map)return true;
      const {bounds:b,props}=s.map;
      return x-r>=b.x && x+r<=b.x+b.w && y-r>=b.y && y+r<=b.y+b.h &&
        !props.some(box=>x+r>=box.x && x-r<=box.x+box.w && y+r>=box.y && y-r<=box.y+box.h);
    }
    const sites=zones.map((z,i)=>{
      const o=offset(base,z.along,z.side);
      if(trace(base,o))return null;
      const move=clear(o,z.reach*2.5+2)?offset:clip;
      return {i,z,o,age:t-z.at,at:(a,b,h=0)=>{
        const pt=move(o,a,b);
        return h?shift(pt,0,-A.projected({y:pt[1],z:h}).z):pt;
      }};
    });
    // Every exposed island has an incoming shard. On an empty street
    // only the middle gets one, and the pressure travels along the seam.
    for(const site of sites){
      if(!site || !site.i)continue;
      const parent=sites[site.i>2?site.i-2:0];
      if(parent && !trace(parent.o,site.o))site.parent=parent;
    }
    const someBody=s.someBody || (test=>[p,...s.targets].some(v=>test(v.x,v.y-v.z)));
    return {p,s,q,t,dx,dy,base,root,offset,trace,clip,sites,someBody};
  }

  // Pockets connect at the back ankle. Later, each broken slab sheds its
  // own thin film. Sky reflections drift while the stain remains planted.
  function water(c,at,r,aspect,seed,t,wet){
    if(r<.2 || wet<=0)return;
    const edge=(u,k=1)=>{
      const a=2*PI*u;
      const d=k*r*(.93+.076*sin(3*a+seed)+.093*cos(5*a+seed+.095*t)+.048*sin(8*a-.1*t));
      return at(d*cos(a),aspect*d*sin(a));
    };
    const pts=Array.from({length:24},(_,j)=>edge(j/24));
    c.save();c.globalAlpha*=wet;
    face(c,'#16386855',pts);
    face(c,shade(c,edge(.6),edge(.24),'#233c9b6a','#1785e397','#6fe4fe94'),
      pts.map(p=>between(p,at(0,0),.08)));
    for(let i=0;i<4;i++){
      const u=i*.249+seed*.32+t*.006,k=i===1 ? .71 : .91;
      line(c,i?'#80eafaac':'#cafcffdf',i===1?1.22:.76,edge(u,k),edge(u+.05,k),edge(u+.088,k));
      const a=at(.51*r*sin(i*3+t*.09),aspect*r*(i-1.5)*.34);
      line(c,'#cafbff9c',.84,shift(a,-r*.14,0),shift(a,r*.19,.29));
    }
    c.restore();
  }
  const springs=[[-12,6,10,0],[-1,-8,7,4],[7,8,7.5,2],[-5,12,6,5]];
  function source(c,f,front){
    const {t,q,p,root,clip}=f;
    if(t>46)return;
    const pull=ease(t,6,20),start=[root.x,root.y];
    if(!front)for(const [a,b,r,lag] of springs){
      const fill=swell(t,lag,lag+8,15+lag,37+lag);
      const x=mix(a,-7,pull),y=mix(b,6,pull);
      water(c,(u,v)=>clip(start,x+u,y+v),r*fill,.6,lag,t,.9*fill);
    }
    if(q.detached || t<6 || t>release)return;
    const grip=A.performance.grip(p,q),foot=A.performance.joints(p,q).rf;
    if(grip.front!==front)return;
    const a=[foot.x,foot.y+1],b=[grip.x,grip.y],s=swell(t,5,11,17,24);
    // The tapered ribbon feeds the underside of the disc. The narrow
    // stream snaps at the wrist. Only a little foam curls over the shoe.
    const point=(u,v)=>shift(between(a,b,u),sin(PI*u)*(-5*f.dx+v),sin(PI*u)*(5+v*.75)-v*(1-u)*.3);
    const knots=[0,.11,.26,.4,.6,.76,.91,1];
    c.save();c.globalAlpha*=s;
    face(c,shade(c,a,b,'#154ba9c7','#2399f5dc','#9dfdfaee'),
      [...knots.map(k=>point(k,-3)),...knots.slice().reverse().map(k=>point(k,3))]);
    line(c,'#cdfdfc',1.13,...knots.map(k=>point(k,-2.1)));
    line(c,'#68d7ff',1.14,shift(a,-6,0),shift(a,-2,-1),shift(a,2,0),shift(a,5,-2));
    for(let i=0;i<5;i++){
      const k=(t*.081+i*.2)%1,pos=point(k,sin(i*4)*5);
      c.fillStyle=i%2?'#ffffff':'#60e9ff';c.fillRect(...pos,1.45,1.3);
    }
    c.restore();
  }

  // The thin piece turns edge-on and then presents its broad top just
  // before impact. Use the real launch palm even on the detached pass.
  function skate(c,f,front){
    const {p,q,t,root,dx,dy,sites}=f;
    if(t<10 || t>=zones.at(-1).at)return;
    const held=t<release;
    const hand=held ? A.performance.grip(p,q) : A.performance.grip(root,{id,t:release,dx,dy});
    if(front!==(held?hand.front:false))return;
    const from=[hand.x,hand.y],open=sites.filter(site=>site && !site.parent);
    if(held || !open.length)return castIce(c,f,from,open[0],1);
    for(const target of open)castIce(c,f,from,target,open.length);
  }
  function castIce(c,f,from,target,count){
    const {t,base,dx,dy}=f,held=t<release,land=target?.z.at??contact;
    if(t>=land)return;
    const stop=target?.o || f.clip(base,zones[0].along,0);
    const u=clamp((t-release)/(land-release)),split=ease(t,release,release+7);
    const scale=ease(t,10,18)*mix(1,1/Math.sqrt(count),split);
    const reach=target?1:clamp(hypot(stop[0]-base[0],stop[1]-base[1])/zones[0].along);
    const flight=target?u:clamp(u/max(.1,reach));
    if(!target && flight>=1)return;
    const travel=v=>shift(between(from,stop,v),0,-27*4*v*(1-v)*reach);
    const center=travel(flight);
    const bank=.36+.24*ease(t,12,19)-.31*ease(t,22,29)+.42*ease(t,land-8,land);
    const angle=t*.29+u*PI;
    const tip=(a,r=1)=>{
      const k=(a+angle),d=r*scale*(9.1+.75*cos(a*3)+.9*sin(a*5));
      return shift(center,d*cos(k),d*(sin(k)*bank+cos(k)*(.53-.55*ease(t,14,24)-.24*u)*dx));
    };
    const rim=Array.from({length:9},(_,i)=>tip(i*PI*2/9));
    c.save();c.globalAlpha*=scale*(target?1:1-ease(flight,.68,1));
    if(!held){
      const shadow=between(base,stop,flight);
      glow(c,shadow,9+3*flight,'#248dff8f');
      for(let j=0;j<3;j++){
        const tail=k=>shift(travel(max(0,flight-k*(.39-j*.055))),dy*j*1.8,
          (j-1)*2.1+sin(PI*k)*(2.4+j)+.72*k*sin(t*.49+j));
        face(c,j===1?'#9af3ffb0':'#348cf298',[tail(1),tail(.53),tail(.2),tail(0),
          shift(tail(0),0,2),shift(tail(.33),0,1.24),shift(tail(.67),0,.66)]);
      }
    }
    const lo=rim.map(v=>shift(v,0,2.4*scale));
    for(let j=0;j<9;j++){
      const k=(j+1)%9;
      if(rim[j][0]<rim[k][0])continue;
      face(c,j%2?'#1a549dec':'#2761d7f7',[rim[j],rim[k],lo[k],lo[j]]);
    }
    face(c,shade(c,tip(0),tip(PI),'#3a85dcdb','#68e8ffd8','#efffffef'),rim);
    face(c,'#f0ffffa7',[rim[1],rim[2],rim[4],center]);
    line(c,'#eaffff',1.14,...rim,rim[0]);
    line(c,'#f9ffff',1.08,rim[6],tip(3.5,.22),tip(2.2,.4),rim[3]);
    c.restore();
  }

  function wash(c,f,site){
    const {i,z,age,at,o,parent}=site;
    if(age< -5 || age>61)return;
    if(parent && age<5){
      // Pressure reaches the next foot just as its local sheet opens.
      const v=ease(age,-5,0),p=between(parent.o,o,v);
      const left=between(parent.o,o,clamp(v-.64)),m=between(left,p,.52);
      const w=4.2*(1-ease(age,0,5)),a=f.offset(m,-w,0),b=f.offset(m,w*1.5,0);
      face(c,'#3088e7ca',[left,a,p,b]);
      line(c,'#bafaff',1.06,left,a,p);
    }
    if(age<0)return;
    const wet=1-ease(age,23,60),r=z.reach*(1+.23*ease(age,8,30));
    water(c,at,r*(1-.35*ease(age,30,60)),1,i*5,f.t,wet);
    if(age>18 && wet>.04){
      const d=1-ease(age,32,54);
      water(c,(a,b)=>at(a-.68*r,b+.51*r),r*.59*d,.72,i+5,f.t,.54*d);
    }
  }

  // A broken skin has shared seams before the separate slabs lift. Slice
  // the same uneven outline differently at each landing. Distances are
  // fractions of the actual hit disc, including its outermost vertices.
  const hull=[[-.94,-.27],[-.36,-.93],[.24,-.87],[.86,-.49],[1,.06],
    [.71,.69],[.09,.98],[-.48,.79],[-.91,.36]];
  const pieces=[[0,1,2,3],[3,4,5],[5,6,7],[7,8,0]];
  function plate(f,site,j){
    const {age,at,z,i}=site;
    if(age<0 || age>=33)return;
    const seed=7*i+11*j,theta=i*1.72-.4;
    const roll=ease(age,-.5,4+seed%4)*(1-ease(age,9+seed%4,21+seed%5));
    const slide=ease(age,0,19)*(1+seed%4),fade=1-ease(age,17+seed%4,29+seed%4);
    const r=z.reach*(1-.28*ease(age,17,31)),cs=cos(theta),sn=sin(theta);
    const [start,...rest]=pieces[j],side=hull[rest[0]];
    const height=(j===0?14+i%3*2:5+seed%6)*roll;
    function vertex([x,y],k){
      const a=x*r+slide*side[0],b=y*r+slide*side[1];
      return at(a*cs-b*sn,b*cs+a*sn,1+k*height);
    }
    const core=vertex([.14*sin(i*2),.19*cos(i*3)],.15);
    const top=[core,vertex(hull[start],.58),...rest.map((v,k)=>vertex(hull[v],k ? .61 : 1))];
    const point=top[2],w=1.7+roll*2.7;
    const bottom=top.map(p=>shift(p,0,w));
    const depth=max(...bottom.map(p=>p[1]));
    const near=depth>f.base[1]+2 && !f.someBody((x,y)=>abs(point[0]-x)<r+9 && point[1]<y-8 && depth>y-38);
    return {seed,j,top,bottom,age,fade,depth,near,roll};
  }
  function slab(c,g,body,shine){
    const {seed,top,bottom,age,fade,roll}=g;
    if(!fade)return;
    const [o,a,b,d]=top,last=top.at(-1);
    c.save();c.globalAlpha*=fade;
    if(body){
      // The underside rotates into view. Back faces remain darker than the
      // milky fractured rim even when the piece tips toward the camera.
      face(c,'#1436909a',bottom);
      for(let j=0;j<top.length;j++){
        const k=(j+1)%top.length;
        if(top[j][0]<top[k][0])continue;
        face(c,(j+seed)%3?'#175dc6d9':'#429ce5e0',[top[j],top[k],bottom[k],bottom[j]]);
        line(c,'#97eaffad',.73,top[j],bottom[j]);
      }
      face(c,shade(c,o,b,'#1555b8d2','#52c8f8da','#c4fffdf5'),top);
      const inner=between(o,b,.41+.16*roll);
      face(c,'#4afffa71',[o,a,inner]);
      face(c,'#f4ffff91',[a,b,between(b,d,.44),inner]);
      face(c,'#358ae283',[inner,d,last,o]);
      const crack=[between(o,a,.37),between(inner,a,.2),between(b,inner,.7),between(b,d,.24)];
      line(c,'#1449949c',1.1,...crack.map(p=>shift(p,.3,1.1)));
      line(c,'#daffffcc',.72,...crack);
      line(c,'#cbfbfff8',.89,...top,top[0]);
      for(let j=0;j<3;j++){
        const pt=between(inner,d,.17+j*.23);
        c.fillStyle='#ecffffbc';c.fillRect(pt[0]+sin(seed+j)*.8,pt[1],1,.95);
      }
    }
    if(shine && age<9){
      const v=ease(age,-1,8);
      c.globalAlpha*=1-ease(age,5,9);
      const p=between(o,a,v),m=between(o,b,v),r=between(o,d,v);
      face(c,'#eeffff91',[p,m,r,between(o,b,max(0,v-.27))]);
      line(c,'#f2ffff',1.45,a,b,d);
      line(c,'#ffffff',1.15,p,m,r);
      if(!g.j)glow(c,b,10,'#bffdfec2');
    }
    c.restore();
  }

  function flake(c,p,size,a){
    const x=cos(a)*size,y=sin(a)*size,k=shift(p,x,y),base=shift(p,-.74*x,-.74*y);
    const l=shift(p,-.62*y,.62*x),r=shift(p,.41*y,-.41*x);
    face(c,'#4088ebeb',[k,l,base,r]);
    face(c,'#edfffff7',[k,l,base]);
  }
  function piecesInWater(c,site,front){
    const {i,at,z,age}=site;
    if(age<1 || age>41)return;
    for(let j=0;j<8;j++){
      const seed=17*i+7*j,t=age-(j<4?1+seed%3:11+seed%6);
      const life=11+seed%7;
      if(t<0 || t>life+5)continue;
      const a=seed*2.2,d=z.reach*(.32+.83*ease(t,-2,life+6));
      const pos=at(d*cos(a),d*sin(a)),u=clamp(t/life);
      if((pos[1]>site.o[1]+1)!==front)continue;
      const hop=t>life?2.2*sin(PI*(t-life)/5):4*u*(1-u)*(7+seed%11)+(j>3?6*(1-u):0);
      const k=1-ease(t,life,life+5);
      flake(c,shift(pos,0,-hop),(1.65+.47*(seed%4))*k,a+t*.32);
      if(t===life)line(c,'#d7ffff',.76,shift(pos,-2,0),shift(pos,2,0));
    }
  }
  function impacts(c,f,front){
    const {t,s,q}=f;
    const hits=q.live?q.hits||[]:[{targetId:s.targets[0]?.id,x:458,y:232,z:0,at:contact}];
    for(const h of hits){
      const age=t-h.at;
      if(age<0 || age>=15 || !s.targets.some(v=>v.id===h.targetId && !v.tags?.['tag:invulnerable']))continue;
      const p=[h.x,h.y-(h.z||0)-3],u=ease(age,-2,10);
      c.save();c.globalAlpha*=1-ease(age,4,15);
      if(!front)glow(c,p,16,'#7afcffca');
      else for(let i=0;i<6;i++){
        const angle=.25+i*.49,x=cos(angle)*(6+u*(6+i%3*3)),y=-sin(angle)*(3+13*u);
        const ray=shift(p,x,y+.05*age*age);
        if(age<5)face(c,'#f6ffffdc',[shift(p,x*.2-1,0),ray,shift(p,x*.2+1,1)]);
        flake(c,ray,2.5-i%2,angle+.35*age);
      }
      c.restore();
    }
  }
  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.idle || q.guard || q.live && !q.committed || q.t<=0 || q.t>=end)return;
    const f=field(p,s);
    if(on('floe-spring'))source(c,f,front);
    if(on('floe-skate'))skate(c,f,front);
    if(q.t<contact-5)return;
    const ice=on('floe-plates'),glint=on('floe-sheen'),slabs=[];
    for(const site of f.sites){
      if(!site)continue;
      if(!front && on('floe-wash'))wash(c,f,site);
      if(ice || glint)for(let j=0;j<pieces.length;j++){
        const g=plate(f,site,j);
        if(g && g.near===front)slabs.push(g);
      }
    }
    slabs.sort((a,b)=>a.depth-b.depth);
    for(const g of slabs)slab(c,g,ice,glint);
    if(on('floe-chip'))for(const site of f.sites)if(site)piecesInWater(c,site,front);
    if(on('floe-impact'))impacts(c,f,front);
  }
  (A.arts??={})[id]={
    id,title,element,tier,kind:'single',source:'Arena/samples/floe.js',ready:1798499700006,
    inputSources:[{key:1,single:id,tier,detail:'侧身甩冰，越过近敌，横向冲散后排'}],
    idea:'手腕兜起脚边的水，凝成一片薄冰，旋着越过眼前的人。薄冰斜落在远处，冰缝从落点向两翼飞奔，整排浮冰错着翻起，把人撞开。',
    scale:'水系三阶 · 冰。瞄准远处一排人的中间，冰片离手就能撤步或追击。近身的对手会被越过，落点和两翼各自向外推人。每人只受一次冲击，隔墙处不起冰。',
    poseNote:'按下时朝所指方向出手，没按方向就朝面前甩。重心压向后腿，右手从脚边抄水，前脚踏稳才拧腰弹腕。冰片离掌后就能转身。',
    plan,study,poses,draw,drawLive:draw,
    layers:[
      {id:'floe-plates',name:'冰排翻裂',at:peak},
      {id:'floe-spring',name:'兜水扣腕',at:15},
      {id:'floe-skate',name:'薄冰飞旋',at:36},
      {id:'floe-wash',name:'两翼分潮',at:57},
      {id:'floe-sheen',name:'断面透光',at:56},
      {id:'floe-chip',name:'碎片跳水',at:74},
      {id:'floe-impact',name:'触足迸冰',at:51}
    ]
  };
})();
