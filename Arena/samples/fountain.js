// Fountain · E-03 K2 · grounded BODY-001. Use the M-0012 contact adapter
// with a new pressure footprint. No dive, step-in or target acquisition.
// Behind a close brawler, lift the next arrival without clearing the lane.
// tide.js / pools, wet and wash inform the pocket sources and thin residue.
// Trade the long push of tidecall for one delayed, precisely spaced catch.
// A later footwork branch could spend travel to move this pocket to takeoff.
//
// Viewing references only. Descriptions and breakdowns read, no imported art.
// Valve, Torrent (delayed launch) https://www.dota2.com/hero/kunkka
// Riot, Aqua Prison (landing area) vs Tidal Wave (moving clearance)
// https://www.leagueoflegends.com/en-sg/news/game-updates/league-of-legends-patch-26-19-notes/
// Ding, Wang & Che, Fig. 5c/d and text at 1.336 ms. A gathered rim feeds
// the first narrow rise, then breaks into smaller beads under pressure.
// https://arxiv.org/pdf/1911.03301#page=6
// Daniele Ellimah, separate blue layers and concentrate foam at aeration.
// https://80.lv/articles/making-layered-water-vfx-inspired-by-avatar-the-last-airbender
// Raymond Schlitter, Waterfalls. Break the sagging bands as they return.
// https://www.slynyrd.com/blog/2018/10/12/pixelblog-10-water-in-motion
(() => {
  'use strict';
  const A=globalThis.Arena;
  const id='fountain',title='翻掌涌泉',element='E-03',tier=2;
  const commit=17,release=21,contact=40,last=51,peak=57,end=129;
  const response={push:4,span:24,lift:31,hang:42};
  // Both the pressurised waterline and the hit query use these radii.
  // The three widths belong to one blow, even if someone enters late.
  const zones=[[contact,41,7],[42,43,11],[44,last,14]].map(([at,until,reach])=>({
    shape:'disc',at,until,anchor:commit,along:50,side:0,reach,group:1,response
  }));
  const plan={id,element,tier,path:[id],delivery:'strike',aim:'manual',commit,
    contact:{strike:'slam',at:contact,cover:'solid',detached:true,zones},
    release,tail:end,stops:[],focusAfter:null};
  const study={
    inputs:[[1,title,0]],join:commit,contact,peak,hold:0,recoverAt:release,fade:84,end,
    strike:plan.contact.strike,tint:'#77e9ff',response,dust:[],
    x:[[0,408],[end,408]],z:[[0,0],[end,0]],
    beats:[[0,'沉肩'],[6,'脚边渗水'],[12,'俯身抄水'],[commit,'翻掌送劲'],
      [release,'脱手'],[29,'水脉相接'],[36,'泉眼收紧'],[contact,'破水'],
      [44,'掀脚'],[last,'水根断开'],[peak,'泉头翻卷'],[71,'水帘散落'],
      [84,'碎水回溅'],[107,'薄水渗地'],[end,'水迹收尽']]
  };

  A.arts.fountain={
    id,title,element,tier,source:'Arena/samples/fountain.js',kind:'single',ready:1798499700008,
    inputSources:[{key:1,single:id,tier,detail:'翻掌点出一道暗泉，趁水涌起前收手换招'}],
    idea:'脚边的几洼清水顺着掌势钻进地面，在前方拧作一股。泉水托着对手的脚跟往上翻，水头散开，落回原处。',
    scale:'二阶 · 起点朝右下试。泉眼落在身前约 50 像素，越过贴身的人，托起后面挤在一起的追兵。每人只中一次，翻掌后就能换招。',
    poseNote:'后脚压实，左脚探出，右手贴地抄水。掌心一翻，肩胯带着手腕上挑，左臂向后拨开。手离水就能换招。',
    plan,study,poses,draw,drawLive:draw,
    layers:[
      {id:'spring-lift',name:'翻卷清泉',at:peak},{id:'spring-hand',name:'抄水翻腕',at:16},
      {id:'spring-feed',name:'贴地水脉',at:25},{id:'spring-eye',name:'泉眼蓄压',at:36},
      {id:'spring-foam',name:'水头碎白',at:55},{id:'spring-heels',name:'托足水花',at:49},
      {id:'spring-fall',name:'断珠回溅',at:70},{id:'spring-film',name:'水痕渗地',at:95}
    ]
  };

  function poses({ready,key}){
    // The rear foot stays planted. The palm scoops below the lead knee
    // before rising. The last lift gives control back on the same breath.
    const lead=[-6,11,1];
    return [
      ready(0),
      key(4,[.6,-1.4,14.5],[.27,.1,.55,.24,-1],[11,0,16],[-5,12,24],undefined,[-5,7,3]),
      key(8,[1,.8,11],[.56,.22,.22,.08,-2],[10,6,8],[-7,13,24],undefined,[-6,10,2]),
      key(12,[1.3,2,8.6],[.81,.31,-.31,-.19,-3],[7,12,1.5],[-9,5,26],undefined,lead),
      key(14,[.8,2.5,9],[.79,.22,-.59,-.33,-3],[4,16,3],[-11,0,24],undefined,lead),
      key(commit,[.1,2.8,11.5],[.53,.06,-.86,-.44,-2],[5,21,12],[-9,-5,21],undefined,lead),
      key(release,[-.3,1.4,15],[.1,-.16,-.72,-.34,-1],[6,18,27],[-9,-6,17],undefined,lead),
      key(25,[0,-.4,16],[-.06,-.12,-.43,-.21],[9,13,32],[-9,-1,16],undefined,lead),
      key(31,[.3,-1,14.8],[.15,.03,.12,.1],[11,7,25],[-6,8,21],undefined,[-5,8,3]),
      ready(38),ready(peak),ready(end)
    ];
  }

  const {PI,min,max,round,sin,cos,sqrt,abs,hypot}=Math;
  const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  function ramp(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
  const deep='#155597',pool='#1c83c7',blue='#17ade1',aqua='#4ce7ed',
    ice='#a5f6ff',white='#edffff',shade='#163e67';

  // Fill an uneven, translucent patch with horizontal slivers of sky.
  // Each edge drains on a different clock. The darkened asphalt underneath
  // remains visible between the last isolated reflections.
  function film(c,x,y,w,h,t,a,seed,dry=0){
    if(w<1 || h<.6 || a<.015)return;
    const base=c.globalAlpha;
    for(let j=-Math.floor(h);j<=h;j++){
      const v=j/h,u=sqrt(max(0,1-v*v)),s=j*2.07+seed;
      const left=round(x-w*u*(.91+.11*sin(s))+.9*cos(s*1.3));
      const right=round(x+w*u*(.98+.12*cos(s*1.9)));
      const m=right-left;
      if(m<1)continue;
      c.fillStyle=v>.62?shade:deep;
      c.globalAlpha=base*a*(.21+.1*u);c.fillRect(left,round(y)+j,m,1);
      if(dry>.72+.28*sin(s*2.5))continue;
      const wave=.48+.39*sin(1.38*s+t*.16);
      c.fillStyle=cos(s+t*.08)>.35?blue:pool;
      c.globalAlpha=base*a*(1-dry)*(.26+.25*u);c.fillRect(left,round(y)+j,m,1);
      if(m>3 && wave>.13){
        c.fillStyle=sin(s+.09*t)>.5?ice:aqua;
        c.globalAlpha=base*a*(1-dry)*(.39+.23*u);
        c.fillRect(left+round(m*wave),round(y)+j,max(1,round((1-wave)*m*.5)),1);
      }
    }
    c.globalAlpha=base;
  }

  // A water ribbon is sampled along its spine, with independent, tapered
  // bands across the normal. The coloured seams travel around the turn.
  function ribbon(c,at,count){
    const pts=[];
    for(let i=0;i<=count;i++)pts.push(at(i/count));
    for(let i=0;i<=count;i++){
      const p=pts[i],a=pts[max(0,i-1)],b=pts[min(count,i+1)];
      const x=b[0]-a[0],y=b[1]-a[1],r=p[2]/(hypot(x,y)||1);
      p.push(-y*r,x*r);
    }
    return (paint,alpha,lo,hi,start=0,stop=1)=>{
      if(alpha<.015)return;
      const a=round(clamp(start)*count),b=round(clamp(stop)*count);
      if(b<=a)return;
      const base=c.globalAlpha;
      function vertex(i,band,first=false){
        const [x,y,,nx,ny]=pts[i],k=typeof band==='function'?band(i/count):band;
        if(first)c.moveTo(x+nx*k,y+ny*k);else c.lineTo(x+nx*k,y+ny*k);
      }
      c.beginPath();
      for(let i=a;i<=b;i++)vertex(i,lo,i===a);
      for(let i=b;i>=a;i--)vertex(i,hi);
      c.closePath();c.fillStyle=paint;c.globalAlpha=base*alpha;c.fill();c.globalAlpha=base;
    };
  }
  function bead(c,x,y,r,a,dy=0){
    if(r<.25 || a<.02)return;
    const base=c.globalAlpha,w=max(1,round(1.7*r)),h=max(1,round(2*r+abs(dy)));
    const left=round(x-w/2),top=round(y-h/2);
    c.fillStyle=blue;c.globalAlpha=base*a*.81;c.fillRect(left,top,w,h);
    c.fillStyle=white;c.globalAlpha=base*a;
    c.fillRect(left,top,max(1,w-1),max(1,round(h*.55)));
    c.globalAlpha=base;
  }

  // The small scoop belongs to the current arm. The pressure below is
  // left on the street, even when this hand starts another action.
  function scoop(c,p,q,front,origin){
    const {t,dx=1}=q;
    if(t<3 || t>release || q.detached)return;
    const hand=A.performance.grip(p,q),foot=A.performance.joints(p,q).lf;
    if(!front)film(c,foot.x,foot.y+1,8,3,t,gate(t,2,9,16,22),4);
    if(hand.front!==front || t<8)return;
    const a=gate(t,7,12,17,22);
    const r=ribbon(c,u=>{
      const k=sin(PI*u);
      return [mix(foot.x,hand.x,u)+k*3*dx,mix(foot.y+1,hand.y,u)-k*3,(.9+1.6*k)*a];
    },9);
    r(blue,.75*a,-1,1);r(ice,.93*a,-.77,-.21);
    bead(c,hand.x,hand.y,1.9,a);
    const v=ramp(t,12,21);
    bead(c,mix(hand.x,origin.x,.12)+dx*3*v,hand.y+9*v,1.2,a);
  }

  function feeder(c,o,dx,dy,t,reach){
    if(t<3 || t>61)return;
    const merge=ramp(t,9,23);
    for(const [x,y,k,lag] of [[-5,3,6,1],[6,-6,7,4],[12,4,5,6]]){
      const a=gate(t,lag,lag+8,15+lag,29+lag),d=min(reach,mix(x,14,merge)),side=y*(1-merge);
      film(c,o.x+dx*d-dy*side,o.y+dy*d+dx*side,k*a,k*a*.52,t,a,lag);
    }
    if(t<13 || reach<2)return;
    const head=min(reach,9+41*ramp(t,13,31)),tail=min(head,6+44*ramp(t,21,41));
    const flow=gate(t,12,17,30,39);
    if(tail<head && flow>0){
      const r=ribbon(c,u=>{
        const d=mix(tail,head,u),s=sin(PI*u),w=2.7*s*sin(d*.23-t*.2);
        return [o.x+dx*d-dy*w,o.y+dy*d+dx*w,(.4+1.9*s+.6*u)*flow];
      },16);
      r(deep,.48,-1.1,1.1);r(blue,.64,-1,.64);r(aqua,.93,-.6,.06,.32);
      r(white,.83,-.14,.15,.66,.96);
      bead(c,o.x+dx*head,o.y+dy*head,1.4,flow);
    }
    for(const [d,shift] of [[10,2],[20,0],[32,-1],[41,1]]){
      if(d+3>reach)continue;
      const n=t-12-d*.32;
      film(c,o.x+dx*d-dy*shift,o.y+dy*d+dx*shift,4,1.6,t,.73*gate(n,1,6,11,34),d,ramp(n,6,31));
    }
  }

  // A narrow raised rim travels inwards before reversing into the live lip.
  // Only the pressurised part reaches the current zone's entire diameter.
  function eye(c,p,t,front,sign){
    const a=gate(t,23,30,last,57);
    if(a<.01)return;
    const active=zones.find(z=>t>=z.at && t<=z.until);
    const r=active?.reach ?? (t<contact?14-8*ramp(t,30,40):14-6*ramp(t,last,57));
    // The road uses world x/y directly. During the blow the rim must reach
    // every shoulder of that disc, including points downstage of the eye.
    const pressure=gate(t,37,contact,last,57),depth=mix(.57,1,pressure);
    if(!front){
      for(const [side,depth,lag,size] of [[-8,-2,0,7],[7,2,3,8],[2,-5,5,5]]){
        const u=1-ramp(t,28+lag,39),k=gate(t,22+lag,31+lag,39,48);
        film(c,p.x+side*u,p.y+depth*u,k*size,k*size*.55,t,k,lag);
      }
      film(c,p.x,p.y,r,r*depth,t,a,7);
    }
    const edge=ribbon(c,u=>{
      const f=PI*(u*1.046-.023+(front?0:1)),k=sin(f),l=sin(PI*u);
      const tooth=sin(f*6-t*.28)+.4*cos(f*11+t*.21);
      const rho=r+pressure*tooth*.41;
      return [p.x+sign*rho*cos(f),p.y+depth*rho*k-l*(1-pressure)*(1.2+sin(f*4-t*.36)),
        .65+l*1.05+pressure*(.68+.41*tooth)];
    },28);
    edge(deep,.58*a,-1.2,1.2);edge(aqua,.81*a,-.75,.45);
    edge(white,.92*a,-.93,-.36,.08,.36);edge(ice,.89*a,-.92,-.42,.49,.79);
  }

  // Follow a rising sheet as it turns over a hollow shoulder. The last
  // part peels away from the road first, breaking the outline after t51.
  function plume(c,p,t,front,sign,water,foam){
    const age=t-contact-(front?3:0);
    if(age<0 || age>39)return;
    const h=(front?26:43)*(1-(1-clamp((age+1)/18))**2);
    const turn=ramp(age,4,21),fall=ramp(age,18,40),drain=ramp(t,last,68);
    const a=1-ramp(age,24,39),side=front?-sign:sign;
    const foot=front?3:-2;
    const spine=u=>{
      const v=drain*.66+(1-drain*.66)*u,lip=ramp(v,.61,1);
      const bow=sin(v*PI),roll=turn*lip,noise=sin(21*v-.29*age+foot);
      const x=side*(2.3*bow+turn*(front?10:15)*lip-3.4*sin(v*PI*1.44)+.62*noise);
      const y=foot*(1-v)-h*(1-fall)*sin(v*(1.48+.68*turn))+roll*(4+9*fall);
      const w=(front?3.5:6.3)*(.71+.32*cos(v*9-.29*age)+.2*noise+.62*bow);
      const radius=max(.24,w*(1-.73*drain)*(.42+.58*ramp(age,-1,7))*(1-.83*ramp(v,.84,1)));
      return [p.x+x,p.y+y,radius];
    };
    const r=ribbon(c,spine,32),phase=u=>13*u-age*.37;
    if(water){
      r(deep,.59*a,-1.06,1.06);
      r(blue,.78*a,-.82,u=>.77+.18*sin(phase(u)));
      r(aqua,.62*a,u=>-.45+.19*sin(phase(u)),.24,.09);
      r(pool,.64*a,u=>.26+.16*cos(phase(u)),.72,.08,.78);
      r(ice,.78*a,-.97,u=>-.76+.13*cos(phase(u)*1.6),.14,.93);
      for(let i=0;i<3;i++){
        const start=((age*.041+i*.39)%1.12)-.13;
        const d=i===1?.57:-.18;
        r(ice,.68*a,d-.1,u=>d+.08+.09*sin(phase(u)),start,start+.17);
      }
    }
    if(foam){
      r(white,.94*a,-1.13,u=>-.58+.23*sin(phase(u)*3),.59,.97);
      r(ice,.73*a,.57,.93,.43,.68);
      for(let i=0;i<9;i++){
        const u=.46+.53*((i*.27+age*.022)%1);
        const [x,y,w]=spine(u),k=cos(7.4*i);
        bead(c,x+side*w*k,y-abs(k)*w*.55,.52+.77*(1+k)*turn,a);
      }
    }
  }

  // A sparse spray separates from the two lips. The taller beads outlive
  // the sheet and land independently, each starting its own small splash.
  const drops=[[45,-1,11,24,31],[46,1,14,36,36],[49,1,20,31,34],
    [52,-1,16,20,31],[54,1,23,19,27],[56,1,16,12,25],[58,-1,12,14,25]];
  function fallout(c,p,t,sign){
    for(const [i,[born,side,span,up,life]] of drops.entries()){
      const u=(t-born)/life;
      if(u<0 || u>=1.39)continue;
      const x=side*sign*span,y=sin(i*8)*5;
      if(u<1){
        const origin=i<3?7:side===1?32:20;
        const path=v=>[p.x+x*mix(i<3?.06:.43,1,v),
          p.y+mix(-origin,y,v)-4*up*v*(1-v)];
        const trail=ribbon(c,k=>[...path(max(0,u-.12*(1-k))),.08+k*(i%2?.65:1.24)],5);
        trail(blue,.83,-1,1);trail(ice,.98,-.78,.28);
        bead(c,...path(u),i%2?.9:1.45,1,abs(u-.55)*2);
      }else{
        const k=(u-1)/.39,level=1-k;
        film(c,p.x+x,p.y+y,2+4*k,1+k,t,level,i);
        bead(c,p.x+x+sign*side*k*3,p.y+y-12*k*level,.83,level);
      }
    }
  }

  function catchFeet(c,s,q){
    if(q.t<contact || q.t>last+26)return;
    for(const target of s.targets){
      if(target.tags?.['tag:invulnerable'])continue;
      const hit=q.live?q.hits?.find(h=>h.targetId===target.id):{at:contact};
      if(!hit)continue;
      const age=q.t-hit.at,a=1-ramp(age,9,25);
      if(age<0 || a<.01)continue;
      const {x,y,z}=A.projected(target);
      const hem=ribbon(c,u=>[x+(u-.5)*(15+5*a),y-z-4+5*sin(PI*u)+.8*sin(14*u-.37*age),
        .4+2.2*sin(PI*u)],12);
      hem(blue,.8*a,-1,1);hem(white,.94*a,-.95,-.3);
      for(let i=0;i<5;i++){
        const f=(i-2)*.5;
        bead(c,x+f*(6+age*.4),y-z-3-sin(i*2+1)*2-age*.92+.067*age*age,.86,a);
      }
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t,dx=1,dy=0}=q;
    if(q.idle || t<2 || t>=end)return;
    const space=A.direction.space(p,q),o=space.root(commit);
    const distance=zones[0].along,point={x:o.x+dx*distance,y:o.y+dy*distance};
    const wall=q.live && s.map && A.street.trace(s,o,point,plan.contact);
    const sign=dx<0?-1:1;
    c.save();
    if(!front && on('spring-feed'))feeder(c,o,dx,dy,t,wall?max(0,wall.distance-1):distance);
    if(on('spring-hand'))scoop(c,p,q,front,o);
    if(!wall){
      if(!front && on('spring-film') && t>last){
        const wet=gate(t,last,66,89,end),dry=ramp(t,81,end);
        film(c,point.x,point.y,14+9*ramp(t,66,92),7+4*ramp(t,68,95),t,wet,2,dry);
        film(c,point.x+16*sign,point.y+4,9,3.1,t,.76*wet,5,dry);
      }
      if(on('spring-eye'))eye(c,point,t,front,sign);
      const water=on('spring-lift'),foam=on('spring-foam');
      if(water || foam)plume(c,point,t,front,sign,water,foam);
      if(front && on('spring-fall'))fallout(c,point,t,sign);
      if(front && on('spring-heels'))catchFeet(c,s,q);
    }
    c.restore();
  }
})();
