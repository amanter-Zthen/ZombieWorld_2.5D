// Pending studies use the same street, input clock and collision solver as
// learned actions. All state belongs to the temporary game.
(() => {
  'use strict';
  const A=globalThis.Arena, W=A.street;
  const {studyFor,rootAt}=A.sequence;
  // Last committed body tick. Ground plates, launched masses, the bird and
  // per-target reactions have independent clocks. The coat duration is an
  // experimental trial setting in world ticks, independent of the pose end.
  // The setup grants a condition for a later route, never a stored input.
  // Read the same lifetime and spending rule in the trial drawer.
  const states=Object.freeze({
    metalform:Object.freeze({field:'saber',label:'持刀',at:47}),
    cindercoat:Object.freeze({field:'coat',label:'附身',at:34,ticks:720,spend:'cinder'})
  });
  const stateFor=id=>Object.hasOwn(states,id)?states[id]:undefined;
  const cuts={
    windstepbase:95,windstep:172,
    stratalift:81,stratabreak:77,strata:141,
    metalform:60,metalstrike:104,metalcut:119,metal:146,
    cindercoat:60,cinderstrike:83,cinderdash:80,cinderjump:155,cinder:194
  };
  const has=id=>Object.hasOwn(cuts,id) && (id!=='windstep' && id!=='stratalift' ||
    typeof A.arts[id]?.react==='function') && (id!=='cinder' || typeof A.arts.cinder?.flightAt==='function');
  const fallback=id=>id==='cinder'?'cinderjump':undefined;
  const min=Math.min,max=Math.max,clamp=x=>max(0,min(1,x));
  const jump=A.motionById('motion.jump'),rush=A.motionById('motion.rush');
  const pending=s=>s.practiceCast?.delivery==='trial'?s.practiceCast:null;
  const setup=id=>!!stateFor(id);
  const meta=c=>({cast_id:c.castId,skillId:c.id,outcomeId:c.id,routeId:c.routeId});
  const routes=(s,config)=>A.learnedCombos(config).filter(r=>r.delivery==='trial' &&
    has(r.studyId) && s.clock>=(s.cooldowns['skill.'+r.id]??0));
  function options(s,config,c){
    if(!c.choices.length || c.skip && c.abilityId==='cindercoat' && !s.coat)return [];
    return routes(s,config).filter(r=>c.choices.includes(r.id)).map(row=>{
      const next=c.used.length+c.skip,study=studyFor(row.studyId);
      return {row,slot:config.slots.indexOf(row.path[next]),due:study.inputs[next][2]};
    }).filter(o=>o.slot>=0 && c.t<o.due);
  }
  function offer(s,config){
    const c=pending(s);
    if(!c)return;
    if(s.stop)return null;
    const next=options(s,config,c);
    if(!next.length)return null;
    const due=min(...next.map(o=>o.due)),now=next.filter(o=>o.due===due);
    const decision=studyFor(now[0].row.studyId).decisionSpan;
    const span=min(config.window,decision?.[1]===due?due-decision[0]:12);
    if(c.t<due-span)return null;
    const keys=[...new Set(now.map(o=>o.slot))],length=max(...now.map(o=>o.row.path.length))-c.skip;
    return {keys,...A.offerTiming(s,config,length,c.used.length,span,c.t-due+span)};
  }

  function begin(s,abilityId,id,t,heading,skip=0){
    const p=s.player,{dx,dy}=heading;
    const study=studyFor(id),d=rootAt(study,max(0,t)).x-study.x[0][1];
    p.recover=0;s.lastGust=null;
    return s.practiceCast={
      delivery:'trial',learned:true,id,abilityId,castId:'cast-'+(++s.castSeq),routeId:null,
      dx,dy,directed:heading.directed,airX:heading.airX,airY:heading.airY,t,skip,
      originX:p.x-d*dx,originY:p.y-d*dy,phase:0,choices:[],used:[],corrections:[],
      confirmedTargets:[],hitIds:{},hits:[]
    };
  }
  function select(s,c,config,rows){
    const n=c.used.length+c.skip,complete=rows.find(r=>r.path.length===n);
    c.choices=rows.filter(r=>r.path.length>n).map(r=>r.id);
    if(complete){
      c.id=complete.studyId;
      // A coated jump is both a shorter move and the start of the bird.
      // Spend only the chosen route's cooldown and report one completion.
      if(c.choices.length)c.shortRoute=complete.id;
      else{
        delete c.shortRoute;
        c.routeId='skill.'+complete.id;
        s.cooldowns[c.routeId]=s.clock+config.cooldown;
      }
      if(c.id==='metalstrike'){
        c.variant=s.saber?.variant??0;
        if(s.saber)s.saber.variant=(c.variant+1)%3;
      }
    }else if(n===2){
      // Until the last key, keep the independently useful shorter action.
      // Wind still lands, the held rocks can still fly and the coat can jump.
      const id=rows[0].studyId;
      if(id==='strata')c.jumpAfterThrow=true;
      else if(fallback(id))c.id=fallback(id);
      else if(id==='metal'||id==='metalcut'){c.id=id;c.armedMove=true;}
    }
    if(complete){delete c.jumpAfterThrow;delete c.armedMove;}
    c.phase=0;
  }
  // Capture the visible guard before begin() resets the landing weight
  // and the accepted input clears idleReturn. The blade uses the same
  // outgoing recovery phase as the hand, including a partially settled cut.
  function guardBridge(s,id,t){
    const from=s.idleReturn && !s.move.x && !s.move.y?{...s.idleReturn,worldTick:s.tick}:null;
    const {q,dx,dy,native}=from
      ? A.performance.frame(s.player,from)
      : A.nativePose(s.player,null,s.tick);
    return {id,t,dx,dy,from,pose:{q:[...q],dx,dy,native}};
  }
  function input(s,config,slot){
    const key=config.slots[slot],single=A.libraryFor(config).ability(key);
    let c=pending(s);
    if(s.practiceCast && !c)return;
    const reject=text=>{A.emit(s,'rejected',text,{slot,abilityId:key});return false;};
    const heading=s.move.x||s.move.y?{dx:s.move.x,dy:s.move.y,directed:true}:
      {dx:s.player.fx,dy:s.player.fy,directed:false};
    let choices;
    if(c){
      choices=options(s,config,c).filter(o=>o.slot===slot).map(o=>o.row);
      if(!choices.length){
        c.choices=[];
        return reject('当前动作尚未结束');
      }
    }else{
      const rows=routes(s,config);
      if(single?.delivery==='trial' && has(single.studyId)){
        const gate=A.gate(config,key);
        if(!gate.ok)return reject(gate.reasons.join('，'));
        const a=s.action??s.queue[0];
        if(a || s.player.flight || s.stop){
          // The physical jump is already playing. Keep its actual elapsed
          // samples and steering velocity. A queued jump starts at frame zero.
          choices=rows.filter(r=>r.id==='windstep' && r.path[1]===key && a?.learnedPaths?.includes(r.id));
          if(!choices.length || a.abilityId!=='jump' || a.routeId || s.stop ||
              (a.age??0)>=A.handoff(jump)+min(12,config.window) ||
              s.history.at(-1)?.inputId!==a.inputId || s.queue.length>(s.action?0:1))
            return reject('收招后可再出招');
          if(s.action)A.emit(s,'finish','跳跃 · 衔接',{cast_id:a.castId,outcomeId:a.outcomeId,routeId:null});
          else s.queue.shift();
          s.action=s.shape=s.jumpId=s.player.flight=null;
          c=begin(s,key,key,a.age||-1,a);
          c.used.push({id:'jump',slot:a.slot,inputId:a.inputId});
        }else{
          c=begin(s,key,key,-1,heading);
          choices=rows.filter(r=>r.path[0]===key);
        }
      }else{
        // An equipped weapon is state, not an old input in a new combo.
        // Thus a later jump/dash and attack have exactly two real edges.
        const prior=s.saber?'metalform':s.coat?'cindercoat':null;
        if(!prior || s.action || s.queue.length || s.player.flight || s.stop)return;
        choices=rows.filter(r=>r.path[0]===prior && r.path[1]===key);
        if(!choices.length)return;
        const id=choices[0].studyId;
        // An already drawn saber skips the second draw/weight shift.
        const start=id==='metalcut'?79:id==='metal'?70:studyFor(id).inputs[1][2]-1;
        const bridge=guardBridge(s,prior,start);
        c=begin(s,prior,id,start,heading,1);
        c.bridge=bridge;
      }
    }
    const first=!c.used.length || c.used[0].id==='jump' && c.used.length===1;
    const old=c.id,variant=c.variant;
    c.used.push({id:key,slot,inputId:++s.inputSeq});
    select(s,c,config,choices);
    if(old!==c.id && c.t>=0 && !c.skip)c.bridge={id:old,t:c.t,dx:c.dx,dy:c.dy,variant};
    c.name=A.arts[c.id].title;
    c.outcomeId=c.id;c.inputId=s.inputSeq;
    const edge={...meta(c),clock:s.clock,inputId:c.inputId,abilityId:key,slot,dx:c.dx,dy:c.dy,
      directed:heading.directed,name:c.name,practiceName:c.name};
    if(first)A.emit(s,'attack_start',c.name,meta(c));
    s.history.push(edge);
    if(s.history.length>A.catalog.policy.historyLimit)s.history.shift();
    A.emit(s,c.routeId?'route':'input',(c.routeId?'连招 · ':'输入 · ')+c.name,edge);
    return true;
  }

  // Use authored root deltas for the committed maneuver and native flight
  // for its steerable approach. A clipped delta never reappears next tick.
  function move(s,c,study){
    const {id,t,dx,dy}=c,p=s.player,root=rootAt(study,t),last=rootAt(study,max(0,t-1));
    const oldZ=p.z;
    let stride=root.x-last.x,z=root.z,v={x:dx,y:dy};
    const leap=id==='windstepbase'||id==='windstep' && t<=66;
    const fire=id==='cinderjump'||id==='cinder' && t<=120;
    if(leap || fire && t>=60 || id==='metal' && t>=71 && t<=109){
      const age=leap?t:id==='metal'?t-71:t-60;
      const now=A.motionSample(jump,age),prior=A.motionSample(jump,max(0,age-1));
      v=W.jumpVector(s,c);
      stride=now.distance-prior.distance;
      z=now.z;
    }else if(id==='metal' && t>109){
      // Ease from the native arc to the exact height of the authored chop.
      z+=(A.motionSample(jump,38).z-rootAt(study,109).z)*clamp((study.contact-t)/(study.contact-109));
    }else if(id==='metalcut' && c.skip){
      // Re-enter at the loaded foot. Keep one M-0004 of actual travel.
      stride*=rush.distance/(rootAt(study,cuts.metalcut).x-rootAt(study,79).x);
    }else if(setup(id) && (s.move.x||s.move.y)){
      // Drawing a weapon in stride keeps the feet moving.
      v=s.move;stride=A.catalog.policy.stepSpeed;
    }
    Object.assign(p,{fx:dx,fy:dy,turn:0,z,vz:z-oldZ});
    W.move(s,p,v.x*stride,v.y*stride);
    if(!z)p.walk+=Math.hypot(p.vx,p.vy)*.15;
    if(oldZ && !z){
      W.effect(s,'land',p,dx,dy,'#bcd4d4',.65,22,0,c.id);
      A.emit(s,'land','落地',meta(c));
    }
    const d=root.x-study.x[0][1],x=p.x-c.originX-dx*d,y=p.y-c.originY-dy*d;
    const prev=c.corrections.at(-1);
    if(Math.hypot(x-(prev?.x??0),y-(prev?.y??0))>1e-6)c.corrections.push({at:t,x,y});
  }
  function frame(s,c,config,study){
    const {id,t,castId,dx,dy,originX,originY,corrections,confirmedTargets,hits,variant}=c;
    const q={id,t,castId,dx,dy,originX,originY,corrections,confirmedTargets,hits,variant,
      contact:study.contact,peak:study.peak,live:true,trial:true,committed:!c.armedMove && !c.jumpAfterThrow,
      worldTick:s.tick,worldRate:offer(s,config)?.rate??1,saber:s.saber,coat:s.coat};
    if(c.bridge && t-c.bridge.t<=8)q.bridge={...c.bridge,weight:(9-t+c.bridge.t)/9};
    return q;
  }
  // A dropped third input never enters a finishing strike. Resume the
  // accepted physical action without creating a second input or another jump.
  function resume(s,c,m,age){
    const last=c.used.at(-1),p=s.player;
    const edge={abilityId:last.id,slot:last.slot,inputId:last.inputId,clock:s.clock,routeId:null,
      motionId:m.id,outcomeId:m.role,directed:c.directed,dx:c.dx,dy:c.dy,airX:c.airX,airY:c.airY};
    if(!age){s.queue.push(edge);return;}
    s.action={...edge,castId:c.castId,startZ:0,age,duration:m.duration,hitIds:{},confirmedTargets:[]};
    if(m===jump){
      s.jumpId=edge.inputId;
      p.flight={motionId:m.id,startZ:0,age,cast_id:c.castId};
    }
  }
  function clear(s){
    s.shape=s.action=null;
    delete s.practiceCast;
    delete s.sequence;
  }
  function missed(s,c){
    if(studyFor(c.id).contact>=0 && !c.hits.length && !c.cancelled)
      A.emit(s,'miss',c.name+' · 未命中',meta(c));
  }
  function release(s,c,keep){
    const q=s.sequence;
    clear(s);
    const end=studyFor(c.id).end;
    if(q && !c.cancelled && !c.jumpAfterThrow && !s.move.x && !s.move.y)
      s.idleReturn={id:c.id,live:true,trial:true,idle:true,dx:c.dx,dy:c.dy,variant:c.variant,
        start:c.t,t:c.t,until:min(c.t+20,end),settle:0};
    if(keep && q && q.t<end){
      const sequence={...q,detached:true,worldRate:1,saber:q.saber && {...q.saber},coat:q.coat && {...q.coat}};
      (s.tails??=[]).push({trialDelivery:true,sequence,player:{...s.player},cast:c});
    }else missed(s,c);
    A.emit(s,'finish',c.name+(c.cancelled?' · 中止':' · 收招'),meta(c));
  }
  function advance(s,config){
    const c=pending(s),t=++c.t,study=studyFor(c.id);
    if(c.armedMove && t>=study.inputs[2][2]){
      // The decision tick was never drawn. Keep the last visible pose
      // without retaining the cast, weapon or mutable contact data.
      const {id,t:visible,dx,dy,variant}=s.sequence;
      clear(s);
      if(c.id==='metal')resume(s,c,jump,t-72);
      else{
        const start=rootAt(study,c.skip?79:60).x;
        const d=(rootAt(study,t-1).x-start)*(c.skip?rush.distance/(rootAt(study,cuts.metalcut).x-start):1);
        let age=rush.wind;
        while(age<rush.wind+rush.active && A.motionSample(rush,age+1).distance<=d)age++;
        // Move only the remainder of the first native sample at the join.
        const stride=A.motionSample(rush,++age).distance-d;
        W.move(s,s.player,c.dx*stride,c.dy*stride);
        resume(s,c,rush,age);
      }
      s.action.returnFrom={id,t:visible,dx,dy,variant,trial:true,tick:s.tick};
      return;
    }
    s.action=s.shape=null;
    if(c.choices.length && !options(s,config,c).length)c.choices=[];
    if(c.shortRoute && !c.choices.length){
      const route='skill.'+c.shortRoute;
      delete c.shortRoute;
      if(A.gate(config,route).ok){
        c.routeId=route;
        s.cooldowns[route]=s.clock+config.cooldown;
        const edge=s.history.find(e=>e.inputId===c.inputId);
        if(edge)edge.routeId=route;
        A.emit(s,'route','连招 · '+c.name,{...meta(c),inputId:c.inputId});
      }
    }
    move(s,c,study);
    const state=stateFor(c.abilityId);
    if(!c.skip && t===state?.at){
      const held={castId:c.castId,since:s.tick};
      if(state.ticks)held.until=s.tick+state.ticks;
      if(state.field==='saber')held.variant=c.variant==null?0:(c.variant+1)%3;
      s[state.field]=held;
    }
    if(state?.spend===c.id && t===study.join)delete s[state.field];
    const q=s.sequence=frame(s,c,config,study);
    deliver(s,c,q,s.player);
    if(c.jumpAfterThrow && t>=74){
      q.committed=true;
      release(s,c,true);
      resume(s,c,jump,0);
    }else if(t>=cuts[c.id] && !s.player.z)release(s,c,!setup(c.id));
  }
  // The bird can strike late in its run. That target still gets the whole
  // authored burn before the detached cast is dropped.
  function endOf(c){
    const {end,contact}=studyFor(c.id);
    return c.id==='cinder' && c.hits.length?max(end,c.hits.at(-1).at+end-contact):end;
  }
  function step(s){
    if(s.coat && s.tick>=s.coat.until)delete s.coat;
    for(const target of s.targets)if(target.reaction?.trialControl)control(target);
    if(!s.tails)return;
    s.tails=s.tails.filter(tail=>{
      if(!tail.trialDelivery)return true;
      const {sequence:q,cast:c,player}=tail;
      if(q.worldTick===s.tick)return true;
      if(q.t>=endOf(c))return false;
      q.t=++c.t;q.worldTick=s.tick;
      deliver(s,c,q,player);
      if(q.t===endOf(c))missed(s,c);
      return true;
    });
    if(!s.tails.length)delete s.tails;
  }
  function reset(s){
    if(pending(s))clear(s);
    delete s.action?.returnFrom;
    delete s.action?.transition?.returnFrom;
    if(has(s.idleReturn?.id))delete s.idleReturn;
    delete s.saber;delete s.coat;
    if(s.tails){
      s.tails=s.tails.filter(tail=>!tail.trialDelivery);
      if(!s.tails.length)delete s.tails;
    }
    for(const target of s.targets)if(target.reaction?.trialControl)clearControl(target);
  }
  function revise(s,config){
    if(s.saber && (!config.slots.includes('metalform') || !A.gate(config,'metalform').ok))delete s.saber;
    if(s.coat && (!config.slots.includes('cindercoat') || !A.gate(config,'cindercoat').ok))delete s.coat;
    const c=pending(s);
    if(!c)return;
    const valid=c.used.every(e=>config.slots[e.slot]===e.id) &&
      (!c.routeId || A.gate(config,c.routeId).ok) && A.gate(config,c.abilityId).ok;
    if(valid){c.choices=options(s,config,c).map(o=>o.row.id);return;}
    c.cancelled=true;
    release(s,c,!!c.launch);
    if(s.player.z){s.player.z=s.player.vz=0;W.move(s,s.player,0,0);}
  }
  // A target's own reaction clock continues after the caster is free.
  // Position/height and collision are solved by the street. Only the local
  // roll, burial and pin follow the authored response, never its stage X.
  function clearControl(t){
    delete t.control;delete t.roll;delete t.bury;delete t.pulse;
    delete t.reaction.trialControl;
  }
  function control(t){
    const {age,trialControl:track}=t.reaction,{id}=track;
    if(t.tags['tag:invulnerable'] || age>(id==='stratalift'?73:86)){
      if(t.tags['tag:invulnerable'])t.stun=0;
      clearControl(t);return;
    }
    const pose=A.arts[id].react(age,{x:0,y:0});
    t.control=pose.control;t.stun=pose.stun;
    if(id==='stratalift'){
      t.bury=pose.bury;t.pulse=pose.pulse;
      track.lean=pose.dx*track.side;track.flash=pose.flash;
    }
    else t.roll=pose.roll*(t.dx<0?-1:1);
  }
  const colors={windstep:'#91efde',strata:'#dcc094',metal:'#ffe596',cinder:'#ff9653'};
  const point=(origin,d,z=0)=>({x:origin.x+d*origin.dx,y:origin.y+d*origin.dy,z});
  function pathLimit(s,o,range){
    const b=s.map.bounds;
    for(let d=1;d<=Math.ceil(range);d++){
      const p=point(o,d);
      if(p.x<b.x || p.y<b.y || p.x>b.x+b.w || p.y>b.y+b.h || W.blocked(s,o,p))return d-1;
    }
    return range;
  }
  function launch(s,c,p,range=0,ahead=0){
    const {dx,dy,t:at}=c;
    const origin=c.launch=Object.freeze({x:p.x+ahead*dx,y:p.y+ahead*dy,z:p.z,at,dx,dy});
    if(range){
      c.limit=pathLimit(s,origin,range);
      c.end=point(origin,c.limit);
    }
  }
  function scan(s,c,q,shape,height,onlyOne=false,source=c.launch??shape){
    const art=A.arts[c.id],study=art.study,tint=colors[art.parent??c.id];
    shape.tint=tint;
    if(!q.detached)s.shape=shape;
    if(onlyOne && c.hits.length)return;
    const targets=onlyOne?s.targets.slice().sort(W.nearest(shape)):s.targets;
    for(const target of targets){
      if(c.aimId && c.aimId!==target.id || Object.hasOwn(c.hitIds,target.id) || Math.abs(target.z-shape.z)>height ||
         !W.touches(shape,target) || W.blocked(s,source,target))continue;
      const {x,y,z,id:targetId}=target;
      W.contact(s,c,{id:c.id,name:art.title,tint,hit:{...study.response,stop:study.hold}},shape,target);
      if(c.confirmedTargets.includes(targetId)){
        c.hits.push({targetId,at:c.t,x,y,z});
        // The pocket is round but the updraft carries even a target on
        // its rear lip forward, along the kick. The solo wash stays radial.
        if(c.id==='windstep'){target.dx=c.dx;target.dy=c.dy;}
        if(c.id==='windstep'||c.id==='stratalift'){
          target.reaction.trialControl={id:c.id,castId:c.castId,side:c.dx<0?-1:1};
          control(target);
        }
      }
      if(onlyOne)break;
    }
  }
  function lane(s,c,q,from,to,width,height,dir=1,z=0){
    const o=c.launch,reach=to-from;
    if(reach<0)return;
    scan(s,c,q,{...point(o,from*dir,z),shape:'lane',reach,width,dx:o.dx*dir,dy:o.dy*dir},height);
  }

  // The phoenix's art owns its flight. The beak's distance from the first stance,
  // its height, the last tick it strikes and the last tick it is drawn are the
  // values the painter uses, so the sweep cannot leave the visible bird.
  function bird(s,c,q,p,study){
    const t=c.t,{flightAt,flightEnd,lastHit}=A.arts.cinder;
    if(t===study.join){
      c.launchDistance=rootAt(study,t).x-study.x[0][1];
      launch(s,c,p,flightAt(flightEnd).distance-c.launchDistance);
    }
    if(!c.launch || t>flightEnd)return;
    const {distance,z}=flightAt(t),d=distance-c.launchDistance;
    q.projectile=point(c.launch,min(c.limit,d),z);
    if(d>c.limit){q.blocked=true;return;}
    if(t>lastHit)return;
    const prior=flightAt(t-1).distance-c.launchDistance;
    // Sweep the beak between successive samples. The body is above the
    // contact plane during the initial rise and cannot hit through cover.
    lane(s,c,q,prior,d,12,35,1,z);
  }
  function earth(s,c,q,p){
    const {id,t,dx,dy}=c;
    if(id==='stratalift'){
      if(t===74){
        launch(s,c,p,116);
        const aim={...c.launch,shape:'lane',reach:c.limit,width:12};
        const target=s.targets.slice().sort(W.nearest(aim)).find(v=>
          v.z<=12 && W.touches(aim,v) && !W.blocked(s,aim,v));
        c.aimId=target?.id;
        if(target)c.end={x:target.x,y:target.y,z:0};
      }
      if(!c.launch)return;
      const o=c.launch,u=clamp((t-o.at)/(q.contact-o.at));
      q.projectile={x:o.x+(c.end.x-o.x)*u,y:o.y+(c.end.y-o.y)*u,z:28+5*(1-u)};
      if(t===q.contact && c.aimId){
        scan(s,c,q,{...c.end,dx,dy,shape:'lane',width:5,reach:1},12,true);
      }
    }else if(id==='stratabreak'){
      if(t===57)launch(s,c,p,0,5);
      if(t>57 && t<=72)scan(s,c,q,{...c.launch,shape:'disc',reach:min(57,(t-57)*4.5)},18);
    }else{
      if(t===121)launch(s,c,p,160);
      if(t<121||t>148)return;
      // Distances from the slam to each successive bank of the rift.
      const banks=[[0,5],[3,23],[7,41],[11,58],[15,78],[18,98],[21,119],[24,138],[27,160]];
      const i=banks.findIndex(([at])=>at>=t-121),[b,v]=banks[i],[a,u]=banks[max(0,i-1)];
      const head=u+(v-u)*(t-121-a)/(b-a||1);
      lane(s,c,q,max(0,head-18),min(c.limit,head),24,26);
    }
  }
  function wind(s,c,q,p){
    const {id,t,dx,dy}=c;
    if(id==='windstepbase'){
      if(t===66)launch(s,c,p,0,7);
      const age=t-69;
      for(const [dir,delay,duration,distance] of [[1,0,39,109],[1,4,32,117],[-1,3,32,91]]){
        const k=age-delay;
        if(k<=0 || k>duration)continue;
        const at=i=>distance*(1-(1-clamp(i/duration))**2);
        lane(s,c,q,max(0,at(k-1)-8),at(k),10,32,dir);
      }
    }else{
      if(t===111)launch(s,c,p,54);
      if(!c.launch)return;
      const u=clamp((t-111)/(q.contact-111))**1.7;
      q.projectile=point(c.launch,min(c.limit,54*u-12*Math.sin(Math.PI*u)),c.launch.z*(1-u));
      if(t===q.contact && c.limit>=54)
        scan(s,c,q,{...c.end,dx,dy,shape:'disc',reach:22},28,true);
    }
  }
  function deliver(s,c,q,p){
    const {id,dx,dy,t}=c,study=studyFor(id);
    if(id==='cinder')bird(s,c,q,p,study);
    else if(id==='cinderstrike'||id==='cinderdash'){
      const o=A.outcomeById(id==='cinderstrike'?'sweep':'rush');
      const shape=A.contactShape(A.motionById(o.motionId),o,t-60,p,c);
      if(shape)scan(s,c,q,shape,32);
    }else if(id.startsWith('strata'))earth(s,c,q,p);
    else if(id.startsWith('windstep'))wind(s,c,q,p);
    else if(id.startsWith('metal') && !c.armedMove && study.contact>=0 &&
        t>=study.contact && t<=study.contact+(id==='metal'?4:7)){
      const shape={x:p.x,y:p.y,z:p.z,dx,dy,shape:'arc',reach:64,angle:id==='metalcut'?135:92};
      if(id==='metal')Object.assign(shape,{shape:'lane',width:17});
      scan(s,c,q,shape,id==='metal'?42:32);
    }
    if(c.launch)q.launch=c.launch;
    if(c.end){q.endX=c.end.x;q.endY=c.end.y;}
    const h=c.hits[0];
    q.targetId=h?.targetId??null;
    if(h)Object.assign(q,{impactAt:h.at,impactX:h.x,impactY:h.y});
  }
  A.trialDelivery=Object.freeze({has,fallback,input,offer,advance,step,reset,revise,stateFor});
})();
