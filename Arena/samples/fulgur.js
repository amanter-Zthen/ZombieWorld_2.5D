/* 踏空钉雷 · E-07 K3 · BODY-001 · M-0004, M-0009, M-0023.
   Retain thunderseed's compressed wrist, hot travelling core and straight
   pierce. Spend most of its reach on an oblique throw over the near rank.
   The surviving current clears one strip ahead of the landing. A later
   variant could catch the sliding front with another ground move.
   Use the admitted stormorb.js channel and light brushes for continuity.

   Design references read as descriptions and breakdowns. Original motion
   and effect paths. No imported media, external code or video timings.
   https://playvalorant.com/en-us/agents/fade/ — Seize separates flight
   from the useful ground event. Here the final heading places that event.
   https://www.warframe.com/en/game/warframes/styanax — Final Stand trades
   height for several landing areas. One line here keeps the sides open.
   https://www.volleyballengland.org/uploads/docs/Volley2s%20Guide%20to%20Teaching%20and%20Coaching.pdf#page=100
   Volley2s, Card 9. Reach in front at the crest and land on both feet.
   Added a pointing arm and a follow-through across the knee for the throw.
   https://realtimevfx.com/t/discharge-strike-vfx-breakdown/10878
   Illusorisch, stages 1–2. A tapered path holds while its inner flow runs.
   https://80.lv/articles/creating-a-lightning-strike-effect-in-ue4
   Alexander Zhupikov, Creating the Ground. Light catches the broken lip
   of the road at contact. Leave the cooled notch on that same address. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,exp,hypot,sin,PI,floor}=Math;
  const id='fulgur',element='E-07',tier=3,title='踏空钉雷';
  const dash=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(dash),land=cue-1+jump.wind+jump.active;
  const commit=50,launch=70,contact=82,tail=145;
  const offset=78,length=54,step=6,width=11;
  // A disc could throw the first row back towards the player. Even the
  // leading six pixels use the lane response. Overlaps spend one hit.
  const zones=Array.from({length:length/step},(_,i)=>({
    shape:'lane',group:1,at:contact+i,until:contact+i+1,anchor:launch,
    along:offset+step*i,side:0,reach:step,width
  }));
  const last=zones.at(-1).until;
  const plan={id,element,tier,path:['dash','jump','thunderseed'],delivery:'strike',
    aim:'manual',steer:true,stops:[['dash'],{actions:['dash','jump'],steer:true}],
    focusAfter:2,commit,contact:{strike:'bolt',at:contact,cover:'solid',zones},
    release:land,tail};

  // Rehearse the forward-held route. BP-JUMP owns its first live sample
  // at the handoff and steers until commitment. Continue the same parabola.
  // Give control back at the first grounded sample while the cut cools.
  const track=Array.from({length:land+1},(_,t)=>{
    const rush=A.motionSample(dash,min(t,cue)),lift=A.motionSample(jump,max(0,t-cue+1));
    return [247+rush.distance+lift.distance,lift.z];
  });
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'贯星雷梭',commit]],decisionSpan:[40,commit],
    join:commit,contact,strike:'bolt',peak:contact+2,hold:0,fade:last+13,
    recoverAt:land,end:tail,tint:'#d3b9ff',dust:[],
    response:{push:53,span:23,lift:7,hang:21},
    x:[...track.map(([x],t)=>[t,x]),[tail,track.at(-1)[0]]],
    z:[...track.map(([,z],t)=>[t,z]),[tail,0]],
    beats:[[0,'收肩'],[5,'横冲'],[cue,'屈膝接步'],[cue+jump.wind,'起跳'],
      [40,'空中转向'],[commit,'引雷抬肘'],[61,'拧肩蓄电'],[67,'送肩翻腕'],
      [launch,'雷梭离手'],[77,'斜贯而下'],[contact,'钉入街面'],
      [86,'贴地急走'],[last,'推开前排'],[103,'收膝探脚'],
      [land,'踏稳换步'],[126,'焦痕冷却'],[tail,'电火熄灭']]
  };

  function poses({ready,key,pass}){
    return [ready(0),
      key(4,[0,-2,11.8],[.51,.08,.57,.29,-2],[10,-5,16],[-6,12,23]),
      pass(8),
      key(14,[0,2.6,13],[.73,-.04,-.75,-.46,-3],[6,15,19],[-9,-10,16],[4,7,5],[-4,-12,6]),
      key(cue,[0,3.5,12],[.55,.06,-.7,-.48,-2],[5,11,17],[-8,-8,15],[4,11,1],[-5,-8,2]),
      key(24,[0,1,9.5],[.62,.04,-.18,-.2,-1],[10,-4,13],[-10,-6,14],[4,11,1],[-5,-8,1]),
      key(29,[0,1,18.2],[.17,-.06,.17,.1],[10,9,27],[-8,6,25],[4,7,7],[-5,-9,2]),
      key(39,[0,0,17.6],[.12,0,.15,.08],[9,5,26],[-9,-1,23],[4,6,9],[-4,-6,3]),
      key(49,[0,0,17.5],[.1,0,.14,.06],[9,5,25],[-9,-1,23],[4,6,8],[-4,-5,3]),
      // The guide arm sights the pin. Cock the throwing elbow and counter
      // the rib-cage turn with the raised knee. The hip unwinds first.
      key(55,[-.5,-1,17.6],[-.08,.09,.5,.23,1],[12,-6,32],[-8,14,31],[5,6,11],[-5,-8,5]),
      key(61,[-1,-2,17.7],[-.27,.13,.87,.37,2,-1],[9,-15,39],[-5,16,33],[6,9,13],[-5,-10,7]),
      key(65,[0,-1,18],[-.16,.08,.64,-.04,1,-1],[8,-9,43],[-7,14,29],[6,9,12],[-5,-11,7]),
      key(67,[0,.5,18.2],[.02,.02,.07,-.34,0,-1],[6,5,45],[-9,6,22],[6,8,10],[-5,-11,6]),
      key(launch,[0,2,17.8],[.34,-.09,-.78,-.46,-1,-1],[4,24,34],[-9,-7,18],[5,5,7],[-6,-10,8]),
      key(74,[0,3,16.2],[.78,-.14,-.98,-.55,-3,-1],[1,26,14],[-11,-8,24],[5,-1,5],[-6,-8,10]),
      key(80,[0,2,15.4],[.88,-.16,-.82,-.4,-3,-1],[-3,15,9],[-12,-4,32],[5,-7,6],[-5,2,12]),
      key(86,[0,1,15.6],[.71,-.08,-.48,-.18,-2,-1],[-1,9,11],[-12,3,32],[5,-10,6],[-6,7,12]),
      // Both soles stay planted as the knees absorb the drop.
      key(96,[0,0,17],[.28,.09,.06,.11,-1],[10,-2,15],[-9,13,26],[5,-9,5],[-5,10,9]),
      key(106,[0,0,17.1],[.12,.13,.29,.19,0,-1],[13,-3,18],[-9,14,21],[5,-8,4],[-5,10,3]),
      key(land,[0,1,14.4],[.36,.09,.39,.24,-1],[12,-5,16],[-10,15,19],[5,-8,1],[-5,10,1]),
      key(118,[0,2,10.3],[.64,.11,.51,.28,-2],[11,-6,11],[-9,16,15],[5,-8,1],[-5,10,1]),
      key(125,[0,.4,14.7],[.21,.07,.32,.2,-1],[10,0,17],[-7,13,22],[5,-8,1],[-5,10,1]),
      ready(134)];
  }

  const unit=x=>max(0,min(x,1));
  const bell=(x,m,w)=>exp(-(((x-m)/w)**2));
  function chip(c,a,b,r,k,color='#fff3ff'){
    if(k<.01 || r<=0)return;
    const dx=b.x-a.x,dy=b.y-a.y,n=hypot(dx,dy);
    if(n<.1)return;
    const x=a.x+.69*dx,y=a.y+.69*dy,w=r/n;
    c.save();c.globalAlpha*=unit(k);c.fillStyle=color;
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(x-w*dy,y+w*dx);
    c.lineTo(b.x,b.y);c.lineTo(x+.55*w*dy,y-.55*w*dx);c.closePath();c.fill();c.restore();
  }

  // Sample the corrected launch root from the hit zones. The palm imprint
  // and the elbow in the current then stay in world space through the tail.
  function cast(p,s,F){
    const q=s.sequence,{t,dx=1,dy=0}=q;
    const {add,between}=F,sign=dx<0?-1:1;
    const root=A.direction.space(p,q).root(min(t,launch));
    const hand=t<launch ? A.performance.grip(p,q)
      : A.performance.grip(A.projected(root),{id,t:launch,dx,dy});
    const target=add(root,dx*(offset+length),dy*(offset+length));
    const wall=q.live && s.map && A.street.trace(s,root,target,plan.contact);
    const blocked=wall && wall.distance<=offset;
    const reach=wall?max(0,wall.distance-offset-.25):length;
    const spot=blocked?add(wall,wall.nx*.4,wall.ny*.4):add(root,dx*offset,dy*offset);
    const ground=(u,v=0,h=0)=>add(spot,dx*u-dy*v*sign,dy*u+dx*v*sign-h);
    const from=hand.palm,to=blocked?add(spot,0,-8):spot;
    const touch=blocked?launch+max(4,Math.round((contact-launch)*wall.distance/offset)):contact;
    const age=t-touch,travel=unit((t-launch)/(touch-launch));
    const progress=travel*(.52+.48*travel);
    const lead=min(reach,max(0,step*(age+1)));
    // Open foreshortened northbound throws sideways between fixed anchors.
    const arc=sign*(6+16*unit(1-hypot(to.x-from.x,to.y-from.y)/50));
    const dart=u=>add(between(from,to,u),arc*sin(PI*u),-4*sin(PI*u));
    return {q,t,dx,dy,sign,root,hand,from,spot,to,wall,blocked,reach,ground,
      age,progress,lead,dart};
  }

  function charge(c,p,V,front,F){
    const {q,t,hand,from,sign}=V;
    if(t>=launch+5 || q.detached)return;
    const {glow,ramp,add,arc,between,channel}=F;
    const g=t>launch?A.performance.grip(p,q):hand;
    const body=A.performance.joints(p,q),level=ramp(t,commit,59)*(1-ramp(t,launch-2,launch+5));
    const pinch=ramp(t,61,69),clock=t-commit;
    if(!front){
      const rear=add(body.chest,-sign*(14-6*pinch),-4);
      arc(c,body.rf,rear,3.2,28,clock%11,level*.74,sign*6);
      arc(c,rear,g.elbow,3.8,37,clock%9,level,sign*7);
      glow(c,rear,21,19,.38*level);
    }
    if(front!==g.front)return;
    arc(c,g.elbow,g.palm,4.7,85,clock%8,level,sign*2);
    if(t>launch)return;
    // Torn jets with unequal tails contract toward the solved palm.
    for(const i of [-1,1]){
      const curl=(i===1?15:10)*(1-.77*pinch);
      const back=add(g.elbow,-sign*(5+curl*.72),curl*i*.84);
      const rib=Array.from({length:10},(_,j)=>{
        const u=j/9,w=sin(PI*u)*curl;
        return {...add(between(back,from,u),sign*w*.46,w*i*(.54+.22*sin(j*2-t*.43))),
          r:j===0?0:.26+.75*u+bell(u,clock%7/7,.16)};
      });
      channel(c,rib,3.2,69+i,clock%7,level);
    }
    const size=(9-4*pinch)*level;
    glow(c,from,3*size,2*size,level*.91);
    chip(c,add(from,-sign*size,-size*.8),add(from,sign*size,size*.6),size*.64,level,'#8642ec');
    chip(c,add(from,-sign*size,-size*.5),add(from,sign*size,size*.33),size*.31,level);
  }

  // A narrow leader lays in a single zigzag before its unequal flanks
  // light up. The reverse flash travels within those same pinches.
  function plunge(c,V,front,F){
    const {t,age,dart,progress,sign,from,to}=V;
    if(t<launch || age>=18)return;
    const {glow,ramp,channel,add,arc,rand}=F;
    const k=1-ramp(age,3,18),head=dart(progress);
    const bound=unit(progress+.036*sin(PI*progress));
    const loss=ramp(age,2,17);
    const rib=u=>{
      const p=dart(u),edge=(rand(42,Math.round(18*u))-.5)*sin(PI*u);
      const pressure=.8+bell(u,progress-.085,.13)+.63*bell(u,1-age*.16,.12);
      return {...add(p,sign*edge*8,-edge*2),
        r:min(1,.18+u*5,.14+max(0,bound-u)*14)*pressure};
    };
    const nodes=[rib(0)];
    for(let i=1;i/18<bound;i++)nodes.push(rib(i/18));
    nodes.push({...dart(bound),r:age<0?.05:.72});
    const w=3.8+2.6*ramp(t,launch,contact)+3.2*bell(age,.8,2);
    if(!front){
      glow(c,age<0?head:to,age<0?19:32,age<0?24:15,.84*k);
      // The jump carries the head past the release point. Let the player
      // cross in front of the old wrist trace as the current turns down.
      channel(c,nodes.slice(0,7),w,116,t-launch,k,loss);
      for(const [j,way,len] of [[4,-1,11],[9,1,17],[13,-1,12]]){
        if(j>=nodes.length-1)continue;
        arc(c,nodes[j],add(nodes[j],sign*way*len,-len*.65),3.3,55+j,t-launch,k*.83,3*way,loss);
      }
      return;
    }
    if(nodes.length>7)channel(c,nodes.slice(6),w,122,t-launch,k,loss);
    if(age<2){
      chip(c,dart(max(0,progress-.22)),head,3.6,k,'#c698ff');
      chip(c,dart(max(0,progress-.15)),head,2,k);
      glow(c,from,13,11,1-ramp(t,launch,launch+5));
    }
  }

  // The exposed bevel stays where the current passed.
  function incision(c,V,F){
    const {age,ground,reach,lead,blocked,t}=V;
    if(age< -6 || blocked)return;
    const {ramp,rand}=F;
    const k=ramp(age,-6,-1)*(1-ramp(t,106,tail));
    const lip=(u,i)=>ground(u,(rand(i,40)-.5)*4);
    chip(c,ground(-5,-1),ground(min(5,reach),1),2.5,k,'#180f33');
    chip(c,ground(-3,3),ground(min(3,reach),-3),1.4,k,'#533683');
    if(age<0)return;
    for(let i=0;i<zones.length && i*step<lead;i++){
      const u=i*step,v=min(reach,u+step);
      chip(c,lip(u,i),lip(v,i+1),2.5*k,k,'#2b1b49');
      chip(c,ground(u,.9),ground(v,1.4),.9,k*(1-ramp(age-i,7,37)),'#c18bff');
      if(i%3===0){
        const side=i===3?1:-1;
        chip(c,lip(u,i),ground(min(v,u+2),side*6),1.2,k*.78,'#342052');
      }
    }
  }

  function skid(c,V,front,F){
    const {ground,age,lead,dx,dy,blocked,spot,to,wall,reach}=V;
    if(age<0 || age>=38)return;
    const {channel,ramp,glow,arc,add}=F;
    if(blocked){
      if(front && age<13){
        const k=1-ramp(age,1,13);
        arc(c,to,spot,4.8,101,age,k,wall.nx*4);
        glow(c,to,13,16,k*.85);
      }
      return;
    }
    const run=min(length/step,Math.ceil(reach/step));
    const spent=max(0,age-run),k=1-ramp(spent,1,21);
    if(!front){
      glow(c,spot,37,14,.83*(1-ramp(age,1,13)));
      if(lead>0)glow(c,ground(lead),24,15,k*.87,Math.atan2(dy,dx));
      const rail=[];
      for(let u=0;u<lead;u+=3){
        const local=age-u/step;
        rail.push({...ground(u,1.85*sin(u*.52),.7),r:(.5+.42*sin(u*1.74)+
          1.16*bell(lead-u,5,8))*(1-ramp(local,3,19))});
      }
      rail.push({...ground(lead),r:.58});
      channel(c,rail,7,16,age,k,ramp(spent,7,20));
    }
    // A folded front reaches both edges of the actual 22 px lane.
    for(const side of [-1,1]){
      if(front!==(ground(0,side).y>spot.y))continue;
      const back=max(0,lead-12),edge=ground(lead,side*width);
      const ribbon=[{...ground(back,side*3),r:.12},
        {...ground(max(back,lead-8),side*8,3),r:.7},
        {...ground(max(back,lead-4),side*9,1),r:1.13},
        {...edge,r:.65},{...ground(lead,side*5,2),r:1.24},
        {...ground(lead),r:.72}];
      channel(c,ribbon,4.7,61+side,age,k,ramp(spent,1,11));
      const hot=1-ramp(spent,0,8);
      chip(c,ground(back,side*5,2),ground(lead,side*2,1),2.1,hot);
      if(age>=2)arc(c,edge,add(edge,-dx*6,-dy*6-8),2,121+side,age,hot,side*2);
    }
  }

  function fragments(c,V,front,F){
    const {age,dx,dy,blocked,ground,reach,spot}=V;
    if(blocked || age<0 || age>=43)return;
    const {rand,ramp,add}=F;
    for(let i=0;i<13;i++){
      const start=i<5?0:floor(rand(i,21)*zones.length),a=age-start;
      const life=14+floor(18*rand(3,i)),u=start*step;
      if(a<0 || a>=life || u>=reach)continue;
      const side=rand(i,52)-.5,run=8+rand(i,53)*16;
      const at=v=>ground(min(reach,u+run*v/life),side*(5+v*.62),.094*v*(life-v));
      const tip=at(a),low=ground(min(reach,u+run*a/life),side*(5+a*.62));
      if(front!==(low.y>spot.y+dy*u))continue;
      const k=1-ramp(a,life*.44,life);
      chip(c,add(low,-2,0),add(low,1,.3),1,k*.6,'#241736');
      chip(c,add(at(max(0,a-2)),-dx*1.8,-dy*1.8),tip,1.4,k,'#7443ce');
      chip(c,at(max(0,a-1.35)),tip,.83,k,'#fff2ff');
    }
  }

  function shock(c,s,F){
    const q=s.sequence;
    if(q.t<contact || q.t>last+20)return;
    const {add,arc,ramp,glow}=F;
    const hits=q.live?q.hits??[]:[{at:contact,targetId:s.targets[0]?.id}];
    for(const [i,h] of hits.entries()){
      const age=q.t-h.at,b=s.targets.find(v=>v.id===h.targetId);
      if(!b || b.tags?.['tag:invulnerable'] || age<0 || age>=20)continue;
      const body=A.projected(b),k=1-ramp(age,4,19),sign=(q.dx??1)<0?-1:1;
      const ankle=add(body,-sign*6,-body.z-4),rib=add(body,sign*5,-body.z-21);
      const seed=81+i*17+floor(age/6);
      glow(c,ankle,13,10,.78*k);
      arc(c,ankle,rib,4.4,seed,age%6,k,-6*sign);
      arc(c,rib,add(body,-6*sign,-body.z-29),2.3,seed+1,age%6,k,4*sign);
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(t<=commit || t>=tail || q.idle || q.guard || q.live && !q.committed)return;
    const F=A.arts.stormorb.lightning,V=cast(p,s,F);
    if(!front && on('scar'))incision(c,V,F);
    if(on('charge'))charge(c,p,V,front,F);
    if(on('light') && !q.detached && t<100){
      const k=F.ramp(t,commit,59)*(1-F.ramp(t,contact+1,100));
      const light=t<launch?V.from:V.dart(V.progress);
      if(front)F.spill(c,p,q,light,k*(.55+.28*bell(t,contact,2)));
      else F.glow(c,F.between(V.root,V.spot,V.progress),28,10,k*.48);
    }
    if(on('plunge'))plunge(c,V,front,F);
    if(on('skid'))skid(c,V,front,F);
    if(on('flakes'))fragments(c,V,front,F);
    if(front && on('shock'))shock(c,s,F);
  }

  A.arts[id]={
    id,title,element,tier,kind:'combo',source:'Arena/samples/fulgur.js',ready:1798499700014,
    idea:'横冲后拔地起跳，空中转身选定去路。抬肘把紫电压进掌心，翻腕掷下雷梭。雷梭斜钉在落脚处前方，折向街面疾走，把挡路的对手一并推远。',
    scale:'雷系三阶 · 空中转向，选准落地后要闯开的窄路。雷梭只在触地后伤人，脚下和两侧留空。碰墙截断，双脚落地就能接招。',
    poseNote:'前手指路，右肘拉向肩后。提膝拧腰，肩带手过顶，在最高处向前扣腕。右手甩过膝侧，左脚探地，屈膝接住下坠的力道。',
    inputSources:[{key:1,branch:'rush',detail:'沉肩横冲，抢出起跳的距离'},
      {key:2,branch:'jump',detail:'顺势起跳，在空中转向瞄准前路'},
      {key:3,ability:'thunderseed',detail:'甩腕钉下雷梭，贴地贯穿前方一列'}],
    plan,study,poses,draw,drawLive:draw,
    layers:[{id:'plunge',name:'斜钉雷梭',at:82},{id:'charge',name:'引电扣腕',at:62},
      {id:'skid',name:'贴地奔雷',at:88},{id:'scar',name:'焦痕余光',at:100},
      {id:'flakes',name:'电屑迸落',at:95},{id:'shock',name:'触身窜电',at:86},
      {id:'light',name:'紫光映身',at:65}]
  };
})();
