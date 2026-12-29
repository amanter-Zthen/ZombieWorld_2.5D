// E-02 K2 · 盘根推掌. Hold a crowded doorway and push the front rank away.
// Reed exchanges a planting delay for a remote lift. Here the planted foot
// feeds a close, broad hardwood elbow. Only the smaller new growth reaches
// farther. A future retreat could leave this foot plant behind at takeoff.
// BODY-001. M-0006 supplies the strike clock only. No step-in or guard.
//
// Written references inspected, no imported assets or clip timings.
// https://en.gw2skills.net/wiki/Point_Blank_Shot
// https://www.riftpatchnotes.com/champion/maokai?jump=ability-bramble-smash
// GW2's distance payoff and Wild Rift's near-only knockback. Stage the
// difference in two weights of living wood, with a separate push per beat.
// https://gregyuenmd.com/yang-taichi-long-form-part-i/
// Greg Yuen, Push 6 and 18. Seat the hips and fold the elbows before the
// back leg drives the palms. Keep the heel down through the first rebound.
// https://80.lv/articles/breakdown-making-3d-landscape-look-like-painting
// A. Maznev, trees. Large brush planes, an old dark base and sparse knots.
// https://80.lv/articles/growing-ivy-vfx-breakdown
// R. Della Calce, Animation. Start a leaf on arrival at its own branch.
// https://www.sidefx.com/community/walt-disney-animation-studios-moana/
// Kosnik and Erickson, vegetation. Drive wood and surface growth together.
// Preserve reed.js's root-before-bud rhythm and thorn.js's depth split.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const id='heartwood',title='盘根推掌',element='E-02',tier=2;
  const join=14,contact=22,release=36,end=82;
  const hard={push:58,span:17,lift:0,hang:0},soft={push:12,span:12,lift:0,hang:0};
  // One advancing face per beat. A free near target outruns the young tips.
  // If the street blocks its travel, the tips can nudge it once more.
  // [tick, hit group, heel, leading edge, half width]
  const faces=[
    [22,1,12,21,20],[23,1,12,24,24],[24,1,14,27,24],
    [31,2,33,37,11],[32,2,33,40,14],[33,2,34,43,16],[34,2,36,45,16],[35,2,37,46,16]
  ];
  const zones=faces.map(([at,group,along,to,width])=>({
    anchor:join,at,until:at,shape:'lane',group,along,side:0,reach:to-along,width,
    response:group===1?hard:soft
  }));
  const plan={id,element,tier,path:[id],delivery:'strike',aim:'manual',commit:join,
    contact:{strike:'punch',at:contact,cover:'solid',zones},release,tail:end,stops:[],focusAfter:null};
  const study={
    inputs:[[1,title,0]],join,contact,peak:24,hold:2,recoverAt:release,fade:53,end,
    strike:plan.contact.strike,tint:'#d3eb83',response:hard,dust:[],
    x:[[0,430],[end,430]],z:[[0,0],[end,0]],
    beats:[[0,'屈膝'],[5,'坐胯收肘'],[10,'前脚踩实'],[join,'掌下盘根'],[18,'蹬地挺腰'],
      [contact,'推掌发劲'],[24,'老根横撑'],[28,'节间吐芽'],[31,'嫩枝探出'],[35,'枝头轻拨'],
      [release,'抽掌'],[42,'根节回落'],[56,'树皮剥离'],[70,'叶落'],[end,'归静']]
  };
  A.arts[id]={
    id,title,tier,element,kind:'single',source:'Arena/samples/heartwood.js',ready:1798499700004,
    idea:'脚跟压地，粗根在两掌间拧紧。蹬腿推掌，盘曲的老根猛地挺直，把挤到眼前的一排人推开。木节间又抽出一蓬嫩枝，轻轻拨退稍远的对手。',
    scale:'木系二阶 · 守住窄口，等人贴近再出掌。出手太早，只有枝梢轻拨。被挤在墙边没能退开的对手，可能再挨一下。枝梢弹开就能撤步。',
    poseNote:'按键时定向。前脚踏实，坐胯收肘，两掌一高一低夹住木节。后脚蹬紧，腰背带掌向前送，肘尖先松，枝梢跟着弹开。',
    inputSources:[{key:1,single:id,tier,detail:'沉胯扎根，挺掌推开贴身的一排人'}],
    plan,study,poses,draw,
    layers:[
      {id:'burl',name:'老根横撑',at:24},{id:'feet',name:'落脚生根',at:18},
      {id:'palm',name:'掌中盘结',at:17},{id:'shoot',name:'木节抽枝',at:35},
      {id:'leaf',name:'卷叶舒展',at:40},{id:'break',name:'触身崩屑',at:25},
      {id:'fall',name:'回弹落叶',at:59},{id:'shade',name:'根下投影',at:25}
    ]
  };

  function poses({key,ready}){
    // The leading foot takes a small step. Weight moves through the pelvis,
    // never by dragging the planted heel or translating the street root.
    const brace=(t,hip,turn,r,l)=>key(t,hip,turn,r,l,[5,-6,1],[-6,11,1]);
    return [
      ready(0),
      key(5,[1,-1.8,14.6],[.17,.09,.47,.33,-.5],[10,3,16],[-4,13,23],[5,-6,1],[-5,7,2]),
      key(8,[1.5,-2.7,12.2],[.28,.18,.68,.44,-1],[10,-1,13],[-7,10,19],[5,-6,1],[-6,10,4]),
      brace(10,[1.5,-3,11.1],[.35,.17,.72,.4,-1],[9,-2,12],[-6,9,18]),
      brace(join,[1,-3.5,9.6],[.47,.12,.46,.26,-2],[7,3,10],[-5,8,15]),
      brace(17,[.8,-2.2,9.1],[.54,.14,.41,.05,-2],[7,5,9],[-6,10,14]),
      brace(20,[.1,1.1,10.7],[.42,.04,.06,-.23,-1],[6,12,13],[-6,13,17]),
      brace(contact,[0,3.4,12.4],[.33,-.06,-.37,-.32,-1],[5,17,15],[-7,16,21]),
      brace(24,[-.5,4.2,12.9],[.38,-.08,-.48,-.3,-1],[4,20,17],[-7,17,22]),
      brace(27,[-.4,3.6,12.3],[.33,-.04,-.27,-.21,-1],[6,16,15],[-9,14,19]),
      brace(31,[.1,2.5,11.9],[.28,.05,.02,-.09],[8,15,15],[-6,17,23]),
      brace(35,[.4,1.2,12.6],[.19,.11,.24,.08],[10,9,17],[-6,14,25]),
      brace(39,[.5,-1,13.8],[.15,.09,.46,.31],[9,1,16],[-6,12,24]),
      key(46,[.3,-1.7,15.5],[.13,.05,.38,.25],[9,3,19],[-6,11,26],[5,-6,1],[-6,8,2.8]),
      ready(54),ready(end)
    ];
  }

  const {sin,cos,hypot,min,max,PI}=Math;
  const unit=u=>max(0,min(1,u)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}
  const add=(p,x,y)=>({x:p.x+x,y:p.y+y});
  const between=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
  const ink='#23271e',bark='#673a29',ochre='#bd7540',gold='#ffce79',sap='#fff3a6';
  const pine='#164637',green='#538b36',lime='#c6e967';
  function fill(c,color,path){
    c.beginPath();c.moveTo(path[0].x,path[0].y);
    for(let i=1;i<path.length;i++)c.lineTo(path[i].x,path[i].y);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function strip(c,color,a,b){fill(c,color,[...a,...b.slice().reverse()]);}

  // A single bent spar with an uneven shoulder and a fibre which goes
  // around the swollen centre. Keep its silhouette broad at the elbow.
  function limb(c,a,m,b,w,taper,young=false,lit=0){
    if(w<.16)return;
    const low=[],under=[],seam=[],ridge=[],high=[],edge=[];
    for(let j=0;j<=8;j++){
      const u=j/8,l=between(a,m,u),r=between(m,b,u),p=between(l,r,u);
      const dx=r.x-l.x,dy=r.y-l.y,d=hypot(dx,dy)||1;
      const rad=w*mix(1,taper,u)*(1+.16*sin(u*PI)+.08*sin(u*PI*4));
      const point=k=>add(p,-dy*rad*k/d,dx*rad*k/d);
      low.push(point(1));under.push(point(.78));seam.push(point(.28+.19*sin(u*8)));
      ridge.push(point(-.3+.18*sin(u*7)));high.push(point(-.76));edge.push(point(-1));
    }
    strip(c,ink,low,edge);
    strip(c,young?pine:bark,under,high);strip(c,young?green:ochre,seam,high);
    strip(c,young?'#9ac443':'#e6a255',ridge,high);
    if(w<1.4)return;
    strip(c,lit>.45?sap:young?lime:gold,high.slice(1,7),[high[1],between(high[4],ridge[4],.62),high[6]]);
    fill(c,young?pine:'#58301f',[seam[1],between(seam[3],ridge[3],.4),seam[5],under[6],seam[3]]);
    fill(c,lit>.45?sap:young?'#9cb953':'#b98744',[edge[2],high[3],edge[6],high[4]]);
  }

  // The grain follows an asymmetric knot. A torn wedge on the right
  // exposes the pale cambium and the darker offset heart underneath.
  function knot(c,p,w,h,angle,lit){
    if(w<.2)return;
    const cs=cos(angle),sn=sin(angle);
    const pt=(x,y)=>add(p,w*x*cs-h*y*sn,w*x*sn+h*y*cs);
    const rim=[[-1,-.1],[-.73,-.73],[.08,-1],[.75,-.62],[1,.08],[.67,.73],[.32,.91],[-.55,.85],[-.9,.47]];
    const ring=(r,u,v)=>rim.map(([x,y])=>pt(x*r+u,y*r+v));
    fill(c,ink,ring(1,0,0));fill(c,bark,ring(.86,0,0));
    fill(c,lit>.4?sap:gold,ring(.71,.045,-.09));
    fill(c,'#98512e',ring(.59,.045,-.05));fill(c,'#e5974d',ring(.46,.06,-.1));
    fill(c,'#743c28',ring(.29,-.02,-.07));
    fill(c,ink,[pt(.88,-.3),pt(.29,-.25),pt(.44,-.13),pt(.12,0),pt(.87,-.08)]);
  }

  function blade(c,p,angle,length,width,bright){
    if(length<.5)return;
    const ux=cos(angle),uy=sin(angle);
    const v=(x,y)=>add(p,ux*x*length-uy*y*width,uy*x*length+ux*y*width);
    const tip=v(1,-.25),mid=v(.46,.16);
    fill(c,pine,[p,v(.22,-.62),v(.55,-.9),v(.86,-.33),tip,v(.7,.58),v(.32,.86)]);
    fill(c,bright?lime:'#8ebe46',[p,v(.28,-.51),v(.53,-.72),tip,mid]);
    fill(c,bright?green:'#33754a',[p,mid,tip,v(.61,.47),v(.28,.55)]);
    fill(c,bright?sap:'#d3e590',[p,v(.44,-.07),v(.8,-.09),mid]);
  }

  // Both collision and artwork use the corrected foot plant. Trace the
  // centre first, then the span from it, as in practice.js zoneStrike.
  function ground(p,s){
    const q=s.sequence,{dx=1,dy=0}=q,root=A.direction.space(p,q).root(join);
    const at=(a,b)=>add(root,a*dx-b*dy,a*dy+b*dx);
    const trace=(a,b)=>q.live && s.map && A.street.trace(s,a,b,plan.contact);
    function point(a,b,h=0,heel=0,rad=0){
      const foot=at(heel,0),to=at(a,b);
      const hit=(heel && trace(root,foot)) || trace(foot,to);
      // Leave room for the end grain in front of a solid face.
      const v=hit ? between(hit,foot,unit(rad/max(.01,hit.distance))) : to;
      return {x:v.x,y:v.y-h,depth:v.y-root.y,blocked:!!hit};
    }
    return {point,dx,dy,clear:along=>!trace(root,at(along,0))};
  }
  function palm(c,p,q,g,front){
    const t=q.t,k=ease(t,3,14)*(1-ease(t,20,28));
    if(!k || q.detached)return;
    const r=A.performance.grip(p,q),l=A.performance.grip(p,q,-1);
    const hub=between(r,l,.47),turn=(g.dx<0?-1:1)*(.6+.9*ease(t,9,22));
    for(const hand of [r,l]){
      if(hand.front!==front)continue;
      const side=hand.side;
      const a=between(hand.elbow,hand,.48),tip=add(hand,-3*side,3);
      limb(c,a,tip,hub,k*1.9,.73,true);
      blade(c,hand,turn+side*2.1,k*6.8,k*2.2,true);
    }
    if(front!==r.front)return;
    const foot=g.point(10,-3,.8),coat=ease(t,9,17);
    if(coat)limb(c,hub,add(between(hub,foot,.45),5*g.dx,-4),between(hub,foot,coat),2.1*k,.45,true);
    const roll=k*(1-ease(t,16,22));
    knot(c,hub,4.2*roll,5*roll,turn,1);
  }
  const rootlets=[
    [10,-5,5,-14,-6,-15,11,19,2.7],[10,-5,17,-9,16,-22,13,22,2.1],
    [9,-4,2,7,-9,11,12,19,2.4],[7,4,17,8,12,21,16,25,3.1],
    [6,6,10,17,2,19,19,29,1.4]
  ];
  function foot(c,g,t,front){
    for(const [a,b,x,y,l,r,start,done,size] of rootlets){
      const u=ease(t,start,done),fade=1-ease(t,39+b*.3,63+b*.3);
      if(!u || !fade)continue;
      const p=g.point(a,b,1),tip=g.point(mix(a,l,u),mix(b,r,u),.3);
      if(front!==(tip.depth>0))continue;
      const arch=g.point(mix(a,x,u),mix(b,y,u),u*5*fade);
      limb(c,p,arch,tip,size*fade*u,.05,false);
      if(u>.7)limb(c,between(arch,tip,.5),add(tip,-2,-1),add(tip,-3,2.8),.76*fade,.07,true);
    }
  }

  // Weight accumulates over the foot before it moves forward. The older
  // elbow straightens first, then folds back under the weight
  // of the crown. The two young shoulders issue from the moving collar.
  function growth(t,young){
    const rows=young?faces.slice(3):faces.slice(0,3),[first]=rows[0];
    const rise=ease(t,young?25:12,first),fold=ease(t,young?37:31,young?54:52);
    const [, ,heel,edge,wide]=rows[min(rows.length-1,max(0,Math.floor(t)-first))];
    const spring=ease(t,young?29:19,first);
    const x=mix(young?22:9,edge,.28*rise+.72*spring)-(young?13:7)*fold;
    const width=wide*rise*(1-.47*fold);
    const height=(young?11:16)*rise*(.7+.3*spring)*(1-.88*fold);
    const k=rise*(1-ease(t,young?39:37,young?55:57));
    return {heel,x,width,height,k,rise,spring,hot:spring*(1-ease(t,first+1,first+6))};
  }
  // A dark contact band at road level establishes where a lifted end can
  // actually connect. It never borrows the bright bark of the upper surface.
  function shadow(c,a,b,r,k){
    const d=hypot(b.x-a.x,b.y-a.y)||1,nx=(a.y-b.y)/d,ny=(b.x-a.x)/d;
    const spot=(u,w)=>add(between(a,b,u),nx*r*w,ny*r*w);
    c.save();c.globalAlpha*=.26*k;
    fill(c,'#122018',[spot(0,-.95),spot(.7,-1.35),spot(1,-.66),spot(1,.75),spot(.4,1.4),spot(0,.45)]);
    fill(c,'#13271e',[spot(0,-.41),spot(.9,-.65),spot(1,.48),spot(.21,.65)]);
    c.restore();
  }
  function tree(c,g,t,front,on,young){
    const f=growth(t,young);
    if(!f.k || !g.clear(f.heel))return;
    const {point,dx,dy}=g,old=young?growth(t,false):f;
    const {k,x,width,height,heel,rise,hot}=f;
    const main=on(young?'shoot':'burl'),sprout=on('leaf');
    const side=dx<0?-1:1;
    const nodes=[];
    for(const j of [-1,0,1]){
      const wide=!!j;
      const lag=sin((t-(young?31:22))*.53+j)*ease(t,young?32:23,young?36:27);
      const h=height*(wide?j<0?.83:.64:1)+k*lag*(wide?1.25:.58);
      const r=(young?wide?2.55:3.45:wide?4.6:6.7)*k;
      const a=young?point(old.x-4,old.width*j*.4,old.height*.72,old.heel):point(9,-3+j*3,1);
      const bend=rise*(1-f.spring);
      const m=point(young?x-11:6+rise*6-4*bend,j*width*.66-2,
        young?h+(7+2*j+lag)*k:h*(wide?.97:1.53)+5*bend);
      const b=point(x-r*.63,j*(width-.45*r),h,heel,r*.84);
      if(b.blocked && hypot(b.x-a.x,b.y-a.y)<3)continue;
      nodes.push({a,m,b,r,j,h});
    }
    const centre=nodes.find(n=>n.j===0);
    if(centre && main && !young){
      // One load-bearing crosspiece. The two ends do not float away from
      // the heavy centre as the roots open across the street.
      for(const {b,j,r} of nodes){
        if(!j || b.blocked || centre.b.blocked || front!==(b.depth>1))continue;
        const bend=add(between(centre.b,b,.48),-dx*2.8*k,(-dy*2.8-2*j)*k);
        limb(c,centre.b,bend,b,r*.85,.78,false,hot);
      }
    }
    nodes.sort((u,v)=>u.b.depth-v.b.depth);
    for(const {a,m,b,r,j,h} of nodes){
      const near=b.depth>1;
      if(!front && on('shade')){
        const tip=add(b,0,h),start=point(young?18:8,0);
        shadow(c,start,tip,r,k);
      }
      if(front!==near)continue;
      if(main){
        limb(c,a,m,b,r,young?.51:.85,young,hot);
        if(!young){
          const foot=point(10,j*width*.69,1);
          limb(c,foot,add(m,5*dx,5),b,r*.63,.43,false,hot);
          if(!j)knot(c,b,r*.72,r*1.14,-.34*side+.16*sin(t*.27),hot);
          else{
            // Tucked bark on one shoulder, a lifted seam on the other.
            const w=r*side;
            const lip=add(b,w*.66,-r*.13),ridge=add(b,w*.16,-r*.8);
            const flap=add(b,-w*(1.3+hot*.45),r*(j<0?-.26:.7));
            fill(c,ink,[flap,ridge,lip,add(b,w*.19,r*.77),add(b,-w*.65,r*.56)]);
            fill(c,bark,[flap,ridge,lip,add(b,w*.1,r*.51)]);
            fill(c,j<0?'#9baf48':ochre,[flap,ridge,lip,b]);
            fill(c,hot>.5?sap:gold,[flap,ridge,between(b,lip,.35)]);
          }
        }else{
          const back=add(b,-r*dx,-r*dy);
          limb(c,back,add(b,1,-3),add(b,dx*r*.63,dy*r*.63),r*.94,.32,true,hot);
        }
      }
      if(!sprout || b.blocked)continue;
      const age=t-(young?30:21)-(j+1)*2;
      const u=ease(age,0,6),lag=sin(age*.43)*(1-ease(age,6,17));
      for(const sign of [-1,1]){
        const turn=-PI/2+side*(sign*(.19+u*.82)+.28*lag+.34*j);
        const size=k*u*(sign<0?7.8:10.2)*(young?1:.74);
        blade(c,add(b,-r*.42*dx,-r*.6),turn,size,size*.31,sign>0);
      }
    }
  }
  function chips(c,s,g){
    const q=s.sequence;
    if(q.t<contact || q.t>=49)return;
    const marks=q.live?q.hits || []:[{x:458,y:232,z:0,group:1,at:contact}];
    for(const m of marks){
      if(q.live && !s.targets.some(v=>v.id===m.targetId && !v.tags?.['tag:invulnerable']))continue;
      const age=q.t-m.at,young=m.group===2;
      if(age<0 || age>12)continue;
      const u=age/12,p=add(m,-6*g.dx,-6*g.dy-m.z-(young?11:16));
      c.save();c.globalAlpha*=1-ease(age,3,12);
      for(const [sweep,lift,speed] of [[-1.3,-6,1.1],[-.14,-2,.87],[1,5,.7]]){
        const d=(young?.58:1)*(7+16*u)*speed;
        const tip=add(p,(g.dx-.4*g.dy*sweep)*d,(g.dy+.4*g.dx*sweep)*d+lift*(1+u)-2);
        const base=between(p,tip,u*.9),m=between(base,tip,.4);
        const wide=young?1.6:2.8;
        const left=add(m,g.dy*wide,-g.dx*wide),right=add(m,-g.dy*wide,g.dx*wide);
        fill(c,young?lime:gold,[base,left,tip,right]);fill(c,sap,[base,left,tip]);
        if(age>1){
          const chip=add(tip,-5*g.dx+lift*.7,9*u*u-5*g.dy);
          if(young)blade(c,chip,u*5+sweep,5,1.3,true);
          else fill(c,ochre,[chip,add(chip,4*cos(sweep+u*6),6*sin(sweep+u*6)),add(chip,2,1)]);
        }
      }
      c.restore();
    }
  }
  function scatter(c,t,g,front){
    for(let i=0;i<9;i++){
      const start=35+i*1.6,age=t-start,span=24+i%4*3;
      if(age<0 || age>=span)continue;
      const u=age/span,j=i%3-1,young=i%2===0;
      const f=growth(start,young);
      if(!g.clear(f.heel))continue;
      const p=g.point(f.x-3+u*(i%4*4-5)+2*sin(i+7*u),j*f.width*.9+6*sin(u*3+i)*u,
        (f.height*(j?.74:1)+u*(19+i%4*7))*(1-u),f.heel);
      if(p.blocked || front!==(p.depth>0))continue;
      const turn=i+u*(young?4.5:8);
      c.save();c.globalAlpha*=1-ease(u,.66,1);
      if(young)blade(c,p,turn,6+i*.3,1.3+1.2*cos(turn),i%4===0);
      else limb(c,p,add(p,2,-3),add(p,4*cos(turn),5*sin(turn)),1.2,.23);
      c.restore();
    }
  }
  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(q.idle || q.guard || q.live && !q.committed || t<3 || t>=end)return;
    const g=ground(p,s);
    if(on('feet') && t>=11 && t<66)foot(c,g,t,front);
    if(t>=12 && t<57){
      tree(c,g,t,front,on,false);
      tree(c,g,t,front,on,true);
    }
    if(on('palm'))palm(c,p,q,g,front);
    if(front && on('break'))chips(c,s,g);
    if(on('fall') && t>=35)scatter(c,t,g,front);
  }
})();
