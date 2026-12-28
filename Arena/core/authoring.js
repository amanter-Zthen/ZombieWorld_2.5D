// Planning only. Read the caller's current projection at inspection time.
// A plan never registers a skill, executes a cast or changes a slot.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const object=v=>v!==null && typeof v==='object' && !Array.isArray(v);
  const valid=id=>typeof id==='string' && /^[a-z][a-z0-9-]*$/.test(id) && !Object.hasOwn(Object.prototype,id);
  const tick=v=>Number.isSafeInteger(v) && v>=0;
  const rank=v=>Number.isInteger(v) && v>=1 && v<=5;
  const ids=v=>Array.isArray(v) && Array.from(v).every(valid) && new Set(v).size===v.length;
  const same=(a,b)=>Array.isArray(a) && Array.isArray(b) && a.length===b.length && b.every((v,i)=>v===a[i]);
  const special=d=>d==='authored' || d==='trial';
  const lookup=(library,id)=>library?.combo(id) || library?.ability(id);
  const physical=id=>A.catalog.abilities.find(a=>a.id===id && a.kind==='body');
  const jump=id=>physical(id)?.storyId==='BP-JUMP';
  const study=id=>A.sequence?.studyFor(id);
  const stateFor=id=>A.trialDelivery?.stateFor(id);
  const release=(row,s)=>special(row.delivery) ? A.trialDelivery?.releaseFrame(row.id) :
    A.practice?.releaseFrame?.(row.studyId || row.id,s) ?? s.recoverAt ?? s.end;
  const air=(key,resolve)=>resolve(key)?.airStep===true || A.artInputs?.airStep(key)===true;
  const moving=key=>typeof A.arts?.[key]?.waterAt==='function';
  // Street movement subdivides displacement into collider-sized steps.
  // Keep world coordinates and recoil within one playable map diagonal.
  const distance=Math.max(...A.maps.map(m=>Math.hypot(m.bounds.w,m.bounds.h)));
  const offset=v=>Number.isFinite(v) && Math.abs(v)<=distance;
  const positive=v=>offset(v) && v>0;
  const fields=(v,allowed)=>object(v) &&
    (!Object.getPrototypeOf(v) || !Object.getPrototypeOf(Object.getPrototypeOf(v))) &&
    Reflect.ownKeys(v).every(key=>{
      const field=Object.getOwnPropertyDescriptor(v,key);
      return allowed.includes(key) && field.enumerable && Object.hasOwn(field,'value');
    });
  const geometry=['shape','reach','width','angle','thickness'];
  // The contributor CLI reports these from the running study. Handback is
  // the one feature with a matching pre-art declaration in a pure triple.
  const studyFeatures=Object.freeze(['hover','airFallback','handback','intercept','carry','surge','gather','pursuit','strides']);
  const contactFields=['at','strike','zones','zoneVariants','cover','detached',...geometry,'push','lift','hang','stop'];
  const zoneFields=['shape','at','until','anchor','along','side','reach','group','width','angle','response'];
  const responseFields=['push','span','lift','hang'];
  const zoneList=v=>Array.isArray(v) && v.length>0 && Array.isArray(Object.getPrototypeOf(v)) &&
    Reflect.ownKeys(v).length===v.length+1;
  function declared(list,key){
    const field=Object.getOwnPropertyDescriptor(list,key);
    return field?.enumerable ? field.value : undefined;
  }

  // Both jets share the native jump and one disc per world tick. A pulse
  // may renew the hit group only after the short burst would have ended.
  function hoverIssue(plan,s,zones,resolve){
    const {hover:h,airFallback:f}=s;
    if(!fields(h,['from','until','speed','aimLock','pulseEvery']) || !tick(h.from) || !tick(h.until) ||
        !positive(h.speed) || !fields(f,['until','land','release']) ||
        !tick(f.until) || !tick(f.land) || !tick(f.release))
      return '请核对悬停速度、起止帧和漏按后的落地时机';
    if('aimLock' in h && declared(h,'aimLock')!=='takeoff')
      return '悬停的 aimLock 只可设为 takeoff，锁定起跳时的朝向';
    const [first,second,third]=plan.path, burst=resolve(second);
    const m=A.motionById('motion.jump'), cue=s.inputs?.[1]?.[2], range=s.decisionSpan;
    if(plan.path.length!==3 || first!=='jump' || third!=='dash' || burst?.kind!=='element' ||
        burst.finish || s.inputs?.[0]?.[2]!==0 || !tick(cue) || cue<A.handoff(m) ||
        cue>=h.from || h.from<A.handoff(m)+12 || h.from!==s.inputs?.[2]?.[2] ||
        !Array.isArray(range) || range.length!==2 || !tick(range[0]) ||
        range[0]<cue || range[0]>=h.from || range[1]!==h.from)
      return '悬停须按跳跃、元素单招、位移衔接，只在等待第三键时减速';
    if(s.hold!==0 || s.join!==h.from || s.contact!==h.from || h.until<=h.from ||
        f.until<h.from || f.until>=h.until || f.until>=f.land ||
        f.land!==m.wind+m.active || f.release<f.land || f.release>=m.duration || f.release>=plan.release)
      return '悬停须从末键命中，漏按时短喷后按原跳跃轨迹落地';
    const period=declared(h,'pulseEvery');
    if('pulseEvery' in h && (!tick(period) || period<2 || period<=f.until-h.from || period>h.until-h.from))
      return '悬停喷射间隔 pulseEvery 须为整数帧，短喷只命中一次，持续喷射至少分两组';
    if(zones.length!==h.until-h.from+1 || zones.some((zone,i)=>zone.shape!=='disc' ||
        zone.anchor!==h.from+i || zone.at!==zone.anchor || zone.until!==zone.anchor ||
        zone.along<0 || zone.side!==0))
      return '悬停每帧须在脚下或正前方放置一个圆形判定区';
    if(zones.some((zone,i)=>zone.group!==(period ? 1+Math.floor(i/period) : zones[0].group)))
      return period ? '持续喷射须从第 1 组起，每隔 pulseEvery 帧切换到下一命中组' : '悬停喷射须共用同一命中组';
    const height=t=>A.sequence.rootAt(s,t).z;
    if(Math.abs(height(h.from)-A.motionSample(m,h.from).z)>1 ||
        zones.some(zone=>!(height(zone.at)>0)) || height(plan.release)!==0)
      return '悬停须衔接原跳跃高度，持续离地并在放行前落地';
    return '';
  }

  function strideIssue(plan,art){
    const s=art?.study;
    if(s?.strides===undefined)return '';
    if(plan.delivery!=='strike' || plan.path.length<2 || s.hover || s.surge ||
       !zoneList(s.strides) || !zoneList(art.variantPoses) || art.variantFor!==undefined ||
       s.strides.length!==art.variantPoses.length || !tick(s.join) || !tick(s.end) ||
       s.join>=s.end || !tick(s.inputs?.at?.(-1)?.[2]) ||
       s.join<s.inputs.at(-1)[2])return '追击步幅须与动作变体逐一对应，在末键后分支';
    for(let i=0;i<s.strides.length;i++){
      const keys=declared(s.strides,i);
      if(!zoneList(keys) || keys.length<2 || typeof declared(art.variantPoses,i)!=='function')
        return '追击步幅缺少位移轨迹或对应姿势';
      let last=-1;
      for(let j=0;j<keys.length;j++){
        const frame=declared(keys,j);
        if(!zoneList(frame) || frame.length<2 || frame.length>3 ||
           !tick(frame[0]) || frame[0]<=last || !offset(frame[1]) ||
           frame.length===3 && !offset(frame[2]))return '追击步幅的时刻、位置或速度无效';
        last=frame[0];
      }
      if(keys[0][0]!==0 || last!==s.end || i===0 && JSON.stringify(keys)!==JSON.stringify(s.x))
        return '追击步幅须覆盖全程，第一条与预演一致';
      for(let t=0;t<=s.join;t++)
        if(Math.abs(A.sequence.strideAt(s,i,t)-A.sequence.rootAt(s,t).x)>1e-6)
          return '各段步幅须沿用相同的体术起手';
    }
    return '';
  }

  // One policy applies to every layout of the strike. Absence keeps the
  // original contact rules, including when an old plan is exported as JSON.
  const hasCover=v=>object(v) && 'cover' in v;
  function coverIssue(plan,art){
    const {contact,delivery}=plan;
    if(hasCover(art) || hasCover(art?.study) || hasCover(plan) ||
        Object.keys(plan).some(k=>k!=='contact' && hasCover(declared(plan,k))) ||
        Array.isArray(plan.stops) && plan.stops.some(hasCover))
      return '遮挡方式只能填写在 plan.contact.cover';
    if(object(contact) && !fields(contact,contactFields))return '请核对命中字段，遮挡方式使用 plan.contact.cover';
    const cover=hasCover(contact) ? declared(contact,'cover') : undefined;
    if(hasCover(contact)){
      if(delivery!=='strike' || declared(plan,'contact')!==contact || !zoneList(declared(contact,'zones')))
        return '遮挡方式仅适用于明确登记判定区的打击招式';
      if(!['solid','clear-low','through'].includes(cover))
        return '遮挡方式 cover 须为 solid、clear-low 或 through';
    }
    const source=art?.plan?.contact;
    if(art && cover!==(hasCover(source) ? declared(source,'cover') : undefined))
      return '方案与演出的遮挡方式不符';
    return '';
  }

  // A fissure may move the final disc group forward in time. Its fixed
  // footprint and contiguous clock let a single lock move every hit tick.
  function interceptIssue(plan,s,zones){
    const rule=declared(s,'intercept'),last=s.inputs?.at(-1)?.[2];
    if(!fields(rule,['group','from','width']) || !tick(rule.group) || !rule.group ||
        !tick(rule.from) || !tick(last) || rule.from<last || !Number.isFinite(rule.width) || rule.width<0)
      return '请核对沿线截击的命中组、起始帧和半宽';
    if(plan.aim!=='lane' || plan.contact.cover!=='solid' || 'zoneVariants' in plan.contact ||
        s.hover!==undefined || s.airFallback!==undefined || s.gather!==undefined)
      return '沿线截击须沿固定路线瞄准并受全部遮挡，不能使用备选布局、悬停或聚拢';
    const start=zones.findIndex(z=>z.group===rule.group),first=zones[start];
    if(!first || first.at<=rule.from || first.along<=0 || zones.slice(0,start).some(z=>z.until>=first.at))
      return '沿线截击须指向起始帧之后的最后一组前方判定区';
    for(let i=start;i<zones.length;i++){
      const z=zones[i];
      if(z.group!==rule.group || z.shape!=='disc' || z.anchor!==rule.from || z.side!==0 ||
          z.along!==first.along || z.reach!==first.reach || i>start && z.at!==zones[i-1].until+1)
        return '沿线截击的末组须为同一落点和半径、逐帧连续的正前方圆形判定区';
    }
    return '';
  }

  // Between two equal keys a nonzero tangent still moves the root. The
  // detached effect must have a stationary reference from release onward.
  function settled(keys,from,value){
    const start=Array.isArray(keys) ? keys.findLastIndex(k=>k?.[0]<=from) : -1;
    if(start<0)return false;
    const rest=value ?? keys[start][1];
    return Number.isFinite(rest) && keys.slice(start).every(k=>k?.[1]===rest && (k[2]??0)===0);
  }
  function detachedIssue(plan,s){
    const {contact,commit,release,tail,path}=plan;
    if(contact.cover!=='solid' || !tick(commit) || commit>release || !tick(tail) ||
        release>=tail || plan.projectile!==undefined || contact.stop!==undefined && contact.stop!==0 ||
        s && (s.hold!==0 || s.recoverAt!==release || !tick(s.fade) || release>=s.fade ||
          s.hover!==undefined || s.airFallback!==undefined || s.intercept!==undefined ||
          s.surge!==undefined || s.gather!==undefined || s.air!==undefined))
      return '独立命中须在招式确认后放行，保留实体遮挡，命中不停顿且在消退前结束';
    const planted=path.length===1 && path[0]===plan.id;
    const wave=path.length===2 && plan.element==='E-03' && path[0]==='dash' &&
      !physical(path[1]) && plan.aim==='lane' && (!s || s.carry);
    if(planted ? contact.at<=release || s?.carry!==undefined : !wave || contact.at>release)
      return '独立命中只适用于放行后起效的落地单招，或位移衔接的推浪招式';
    if(s && (!settled(s.x,release) || !settled(s.z,planted?0:release,0)))
      return '独立命中须在放行时落地站稳，落地单招全程不得腾空';
    return '';
  }

  function zoneIssue(plan,art,resolve){
    const {contact,delivery,path}=plan, s=art?.study;
    const coverError=coverIssue(plan,art);
    if(coverError)return coverError;
    if([art,plan,s,plan.hover].some(v=>object(v) && 'aimLock' in v))
      return '悬停的朝向锁定只能填写在 study.hover.aimLock';
    if([art,plan,s,plan.hover].some(v=>object(v) && 'pulseEvery' in v))
      return '持续喷射间隔只能填写在 study.hover.pulseEvery';
    const detached=object(contact) && 'detached' in contact;
    if('detached' in plan || object(s) && 'detached' in s || object(art) && 'detached' in art ||
        detached && (declared(contact,'detached')!==true || declared(plan,'contact')!==contact) ||
        art && detached!==(art.plan?.contact?.detached===true))
      return '独立命中只能在 plan.contact.detached 中设为 true，且须与演出一致';
    const varied=object(contact) && 'zoneVariants' in contact;
    const zoned=object(contact) && 'zones' in contact;
    const hovering=s?.hover!==undefined || s?.airFallback!==undefined;
    const intercept=object(s) && 'intercept' in s;
    if(object(s) && 'pursuit' in s){
      const rule=declared(s,'pursuit');
      if(!fields(rule,['gap','cap']) || !positive(declared(rule,'gap')) ||
          !Number.isFinite(declared(rule,'cap')) || rule.cap<0)
        return '追击间距 gap 须大于零且不超过最大场地对角线长度，修正上限 cap 须为非负有限数';
      if(delivery!=='strike' || plan.element!=='E-08' || !path.every(physical) ||
          !zoneList(declared(s,'strides')) || !zoned)
        return '追击须使用有步幅轨迹和打击判定区的体术连招';
    }
    if(!detached && !intercept && !hovering && !varied && !zoned && s?.surge===undefined && s?.gather===undefined && s?.carry===undefined)return '';
    const zones=zoned && declared(contact,'zones');
    if(delivery!=='strike' || !zones)
      return '打击判定区须为非空数组';
    if(!tick(plan.release))return '请核对判定区的放行帧';
    if(detached){
      const error=detachedIssue(plan,s);
      if(error)return error;
    }
    const end=detached ? Math.min(plan.tail,s?.fade ?? plan.tail) :
      Math.min(plan.release,s?.recoverAt ?? plan.release,s?.fade ?? plan.release);
    let earliest=0;
    if(s?.surge!==undefined){
      const [key,,start]=s.inputs?.[1] || [], finish=s.inputs?.[2]?.[2];
      const opener=resolve(path[0]), join=opener && study(opener.studyId)?.join;
      if(!fields(s.surge,['along','width']) || !positive(s.surge.along) || !positive(s.surge.width))
        return '请核对冲刺聚拢距离和半宽';
      if(path.length!==3 || path[1]!=='dash' || !opener || !tick(start) || !tick(finish) ||
          start>=finish || join>0 && start>join || art.inputSources?.find(i=>i.key===key)?.branch!=='rush')
        return '冲刺聚拢须在起手收束前用第二键横冲，第三键结束';
      const from=A.sequence.rootAt(s,start), to=A.sequence.rootAt(s,finish);
      // Root tracks interpolate both values and tangents. Two zero-height
      // endpoints can still describe a jump between the cues.
      const airborne=s.z.some(([t,z,v],i)=>i && t>start && s.z[i-1][0]<finish &&
        (z || v || s.z[i-1][1] || s.z[i-1][2]));
      if(from.z || to.z || airborne || !positive(to.x-from.x) ||
          s.x.some(([t,x,v])=>t>=finish && (x!==to.x || v)))
        return '冲刺聚拢须沿地面前进，在第三键停稳';
      earliest=finish;
    }
    const check=layout=>layoutIssue(layout,contact.at,earliest,end,s,detached ? plan : null);
    const issue=check(zones);
    if(issue)return issue;
    if(intercept){
      const error=interceptIssue(plan,s,zones);
      if(error)return error;
    }
    if(hovering){
      if(varied)return '悬停须共用固定的逐帧判定区';
      const error=hoverIssue(plan,s,zones,resolve);
      if(error)return error;
    }
    if(s?.carry!==undefined){
      const carry=s.carry;
      if(!fields(carry,['rearScale']) || !Number.isFinite(carry.rearScale) ||
          carry.rearScale<=0 || carry.rearScale>1)
        return '请核对随浪受击的后方力度比例，须大于零且不超过一';
    }
    if(s?.gather!==undefined){
      const g=s.gather,last=s.inputs?.at(-1)?.[2];
      if(varied || zones.length!==1 || zones[0].shape!=='disc')
        return '聚拢须使用一个固定的圆形判定区';
      if(!fields(g,['from','radius','speed']) || !positive(g.radius) || !positive(g.speed))
        return '请核对聚拢范围和速度';
      if(!tick(g.from) || !tick(last) || g.from<Math.max(zones[0].anchor,last) || g.from>=contact.at)
        return '聚拢须从落点确定且末键按下后开始，在命中前结束';
    }
    if(varied){
      const alternatives=declared(contact,'zoneVariants');
      if(!zoneList(alternatives))return '备选判定区布局须为非空数组';
      for(let i=0;i<alternatives.length;i++){
        const error=check(declared(alternatives,i));
        if(error)return '第'+(i+1)+'套备选布局 · '+error;
      }
    }
    return '';
  }

  // Layouts are mutually exclusive. Each has its own time windows and
  // consistent response per group, including the default rehearsal layout.
  function layoutIssue(zones,contactAt,earliest,end,s,detached){
    if(!zoneList(zones))return '打击判定区须为非空数组';
    const responses=new Map();
    for(let i=0;i<zones.length;i++){
      const z=declared(zones,i), label='第'+(i+1)+'个判定区';
      if(!fields(z,zoneFields) || !['disc','lane','arc'].includes(z.shape))return label+'形状或字段无效';
      if(detached && (detached.path.length===1 ? z.shape!=='disc' || z.anchor>detached.release :
          z.shape!=='lane' || z.anchor!==detached.commit || z.group!==zones[0].group))
        return label+'须为放行前定位的圆形区域，或在确认帧定位并共用命中组的推浪通道';
      if(!tick(z.at) || !tick(z.until) || !tick(z.anchor) || z.anchor<earliest || z.anchor>z.at ||
          z.at<contactAt || !i && z.at!==contactAt || z.until<z.at || !(z.until<end))
        return label+'的定位、命中或截止帧无效，须在'+(detached?'':'放行和')+'消退前结束';
      if(!offset(z.along) || !offset(z.side) || !positive(z.reach) ||
          (z.shape==='lane' ? !positive(z.width) : z.width!==undefined && z.width!==0) ||
          (z.shape==='arc' ? !(positive(z.angle) && z.angle<=180) : z.angle!==undefined && z.angle!==0))
        return label+'的偏移、范围、半宽或半角无效';
      if(!tick(z.group) || !z.group)return label+'须指定正整数命中组';
      const r=z.response===undefined ? s?.response : z.response;
      if(r===undefined && !s)continue; // The default response is checked against the completed study.
      if(!fields(r,responseFields) || !offset(r.push) || r.push<0 || !tick(r.span) || !r.span ||
          !offset(r.lift) || r.lift<0 || !tick(r.hang) || r.lift>0 && !r.hang)return label+'的受击参数不完整或无效';
      const prior=responses.get(z.group);
      if(prior && responseFields.some(k=>prior[k]!==r[k]))return label+'与同一命中组的受击参数不符';
      responses.set(z.group,r);
    }
    if(detached && !zones.some(z=>z.until>detached.release))return '独立命中须在放行后仍有有效判定区';
    let group,through=-1;
    for(const z of [...zones].sort((a,b)=>a.at-b.at)){
      if(z.at<=through && z.group!==group)return '同帧重叠的判定区须共用命中组';
      group=z.group;
      through=Math.max(through,z.until);
    }
    // One blow can span several footprints. Every selectable layout needs
    // a later, distinct blow for the current stride to pursue.
    if(s && 'pursuit' in s && responses.size<2)return '追击须有至少两个先后命中的判定组';
    return '';
  }
  // Planning and manual review can request checked draft singles. During
  // admission the caller supplies its own approval-only dependency index.
  function trialBases(plan,resolve){
    const keys=plan?.trialBases;
    if(keys===undefined)return;
    if(!ids(keys) || !keys.length || !ids(plan.path) || plan.path.length<2)
      throw Error('请在连招方案中列出不重复的试招单招标识');
    const bases=new Map();
    for(const key of keys){
      if(key===plan.id || key===plan.single?.id || !plan.path.includes(key) || physical(key))
        throw Error('试招单招须是本连招实际借用的元素按键 '+key);
      const item=resolve ? resolve(key) : A.trials?.base(key) ?? A.skillLibrary?.ability(key);
      if(!item || item.id!==key || item.kind!=='element' ||
          item.trial && (item.ownerId!==key || item.studyId!==key || item.revision))
        throw Error('缺少可用的独立单招 '+key);
      if(item.element!==plan.element)throw Error('试招单招 '+key+' 与连招元素不符');
      if(item.tier>plan.tier)throw Error('试招单招 '+key+' 需要达到 K'+item.tier);
      const issue=A.deliveryIssue(plan,item);
      if(issue)throw Error(issue);
      bases.set(key,item);
    }
    return bases;
  }
  function persists(key,resolve) {
    const row=resolve(key),s=row && study(row.studyId);
    return !!(row?.state || stateFor(key) || moving(key) || s?.release!=null ||
      s && s.contact>release(row,s));
  }

  // Missing the third elemental press resumes the second single on its
  // own clock. A JSON plan may propose that tick before poses exist. Once
  // the combo has a study, practice reads the tick from the study itself.
  function handbackIssue(plan,art,resolve){
    const {delivery,path}=plan,s=art?.study;
    const planned='handback' in plan;
    if(delivery!=='strike' || path.length!==3 || path.some(physical))
      return planned || s && 'handback' in s ? '漏按回接只适用于三个元素单招组成的打击连招' : '';
    const validTick=h=>fields(h,['at']) && tick(declared(h,'at')) && h.at>0;
    const h=declared(s || plan,'handback');
    if(!validTick(h))return '纯元素三键连招须指定漏按第三键时的回接帧 '+(s?'study.':'')+'handback.at，须为正整数';
    if(s && planned){
      const proposed=declared(plan,'handback');
      if(!validTick(proposed) || proposed.at!==h.at)return '方案与演出的回接帧不符';
    }
    const id=path[1],single=resolve(id),source=A.arts?.[id],solo=source?.study;
    const invalid='第二键 '+id+' 须能回接到独立可用的打击单招';
    if(single?.id!==id || single.kind!=='element' || single.delivery!=='strike' ||
        single.finish || single.studyId!==id || air(id,resolve) || persists(id,resolve) ||
        source?.kind!=='single' || solo?.inputs?.length!==1 || solo.inputs[0]?.[2]!==0 ||
        !tick(solo.contact) || !A.outcomeById(solo.strike)?.hit)return invalid;
    if(h.at>=solo.contact)return '回接帧须早于第二键 '+id+' 的首次命中帧 '+solo.contact;
    const input=A.artInputs.inspectCut(id,resolve);
    if(input.status!=='complete' || input.rows[0]?.abilityId!==id)return invalid;
    // A native dash can mask the strike at its contact tick. A separate
    // zone layout owns contact independently of the native action.
    if(!source.plan?.contact?.zones &&
       A.sequence.actionAt(id,solo,solo.contact,()=>0,[])?.outcomeId!==solo.strike)return invalid;
    // The normal dependency check samples the base pose at peak. The
    // incoming single may use a different pose track in a private trial.
    const trial=single.trial===true || single.acceptedRevision>0;
    try{
      const q=A.performance.frame({}, {id,t:h.at,trial}).q;
      if(!q?.length || !q.every(Number.isFinite))return invalid;
    }catch{return invalid;}
    return '';
  }

  // Each stop covers exactly one prefix. A shorter recipe may resolve that
  // prefix. A surviving state or shot must keep its own ID through the join.
  function prefix(path,n,resolve,id) {
    const keys=path.slice(0,n),fallback=A.trialDelivery?.fallback(id);
    const actions=fallback && n===path.length-1 ? [fallback] : keys;
    const retain=keys.filter(k=>persists(k,resolve));
    const steer=keys.some(jump),airStep=steer && keys.some(k=>air(k,resolve));
    return retain.length || steer || fallback ? {actions,...(retain.length?{retain}:{}),
      ...(steer?{steer:true}:{}),...(airStep?{airStep:true}:{})} : actions;
  }

  // Launch and end are study ticks. The leading edge can start before a
  // later stamp or persist after the actor is free to move.
  function flight(s,art) {
    if (!s) return;
    let launch=s.release,lastHit=s.contact;
    if (typeof art?.waterAt==='function') {
      for (let t=0;t<=s.end;t++) if (art.waterAt(t).length) {
        launch??=t;
        lastHit=t;
      }
    } else if (art?.flightAt) {
      launch=s.join;
      lastHit=art.lastHit;
    }
    if (launch!=null) return {launch,lastHit,once:true,detached:true};
  }
  function template(input) {
    const library=A.skillLibrary,resolve=id=>library?.ability(id);
    let p;
    if (typeof input==='string') {
      const row=lookup(library,input);
      if (!row) return null;
      const {id,tier,element,delivery,studyId}=row,s=study(studyId);
      if (!s) return null;
      const projectile=flight(s,A.arts[studyId]);
      p={id,mode:'inspect',tier,element,delivery,path:[...(row.path || [id])],
        contact:s.contact<0 ? null : {at:s.contact,...(s.strike?{strike:s.strike}:{})},
        release:release(row,s),tail:s.end,...(projectile?{projectile}:{})};
      const declaredPlan=A.arts[studyId]?.plan, contact=declaredPlan?.contact;
      // Target selection is independent of the hit shape and cover policy.
      // Use a shape-based default only for legacy moves without a declaration.
      if(declaredPlan?.aim!=null)p.aim=declaredPlan.aim;
      if(s.handback)p.handback={at:s.handback.at};
      if(object(contact) && 'detached' in contact && p.contact)p.contact.detached=declared(contact,'detached');
      if(contact?.zones && p.contact)p.contact.zones=structuredClone(contact.zones);
      if(contact?.zoneVariants && p.contact)p.contact.zoneVariants=structuredClone(contact.zoneVariants);
      if(hasCover(contact) && p.contact)p.contact.cover=declared(contact,'cover');
      if (s.strike || s.contact>=0 && s.join>0) p.commit=s.join;
      if (delivery==='orb' || delivery==='bind') p.aim??='target';
    } else if (object(input)) {
      p={delivery:'strike',...input};
    } else return null;
    const path=p.path;
    if (!ids(path) || path.length<1 || path.length>3) return p;
    const state=stateFor(path[0]);
    if (state) p.state??={...state};
    if (path.some(key=>air(key,resolve))) p.airStep??=true;
    if (path.some(jump) || p.airStep) p.steer??=true;
    const shape=A.outcomeById(p.contact?.strike)?.hit?.shape;
    p.aim??=p.contact===null ? 'self' : shape==='disc' ? 'area' : 'forward';
    p.stops??=path.slice(1).map((_,i)=>prefix(path,i+1,resolve,p.id));
    if (p.focusAfter===undefined) p.focusAfter=path.length===3 ? 2 : null;
    return p;
  }

  function inspect(input,options={}) {
    const p=typeof input==='string' ? template(input) : input;
    const errors=[],warnings=[];
    let needsEngine=false,presses=0,heldPresses=null,focusAfter=null;
    const fail=text=>errors.push(text);
    const engine=text=>{needsEngine=true;fail('需要引擎支持 · '+text);};
    let approach;
    const result=()=>({ok:!errors.length,errors,warnings,needsEngine,plan:p,presses,heldPresses,focusAfter,approach});
    if (!object(p)) {fail('请提供招式方案或已登记的技能标识');return result();}
    const {id,tier,element,path,delivery,single,contact,projectile,state}=p;
    if (!valid(id)) fail('请使用小写字母开头的稳定标识');
    if (!rank(tier)) fail('阶位应为 K1 至 K5');
    if (!A.tierGuide.disciplines.some(d=>d.storyId===element)) fail('请核对元素编号');
    if (!ids(path) || path.length<1 || path.length>3) fail('请按顺序填写一至三个不同的技能标识');
    for(const key of studyFeatures)if(key!=='handback' && key in p)
      fail('请把 '+key+' 写在 study.'+key+'，并用实际演出检查。单独写在方案顶层不会生效');
    if('recoverAt' in p)fail('方案使用 release，演出使用 study.recoverAt');
    if (errors.length) return result();

    // Derive this before art production. Only a free opening input can
    // move the root here. A borrowed strike supplies contact geometry.
    const policy=A.approachFor(path[0]);
    if (policy) {
      approach={opener:path[0],...policy};
      warnings.push('首键有近身追击补步。拳、踢、扫共用起手范围。试第一击、踢退后不走路再按攻击、反向撤步、两侧夹击和命中停顿中接招。接招沿用实际落脚点。');
    }
    if ('approach' in p || object(contact) && 'approach' in contact)
      engine('补步由基础动作统一提供。姿势、判定和后续按键各自独立，新增移动策略须先接入引擎');

    const library=options.library || A.skillLibrary,registered=lookup(library,id);
    const row=options.row || (p.mode==='inspect' ? registered : undefined);
    // Design review belongs before assets. An existing move's tier and
    // eligibility remain independent of these questions for new proposals.
    if(!row && tier===3 && path.length<3)
      warnings.push('三阶优先做三键连招。单招或短接要说清独立用途、接招收益，以及出手后何时能撤退。');
    if(!row && tier>=4)
      warnings.push('准备大场面前，先列出可实玩的铺垫招式、各自保留的特性和合招的视觉高潮。缺哪一招就先做哪一招。主创预留项等主创带做。');
    const art=options.art || (row && A.arts[row.studyId || id]);
    const s=art?.study || (row && study(row.studyId || id));
    const occupied=key=>lookup(library,key) || Object.hasOwn(A.arts || {},key) ||
      A.catalog.abilities.some(a=>a.id===key);
    if (p.mode==='inspect' && !row) fail('未找到已登记招式 '+id);
    if (p.mode==='inspect' && art?.plan?.aim!=null && p.aim!==art.plan.aim)
      fail('瞄准方式与招式声明不符 '+id);
    if (!row && occupied(id)) fail('招式标识已占用 '+id);
    if (row && (id!==row.id || tier!==row.tier || element!==row.element ||
        !same(path,row.path || [row.id]) || delivery!==row.delivery && !(special(delivery) && special(row.delivery))))
      fail('方案的标识、阶位、元素、顺序或判定与登记不符');
    if (path.length>1 && path.includes(id)) fail('连招不能把自己当作输入单招');
    const other=options.plans || [];
    if (other.some(r=>r?.id===id)) fail('同批方案标识重复 '+id);
    // A linked move and its solo sheet describe one definition. Two
    // parents cannot both declare ownership, even across disciplines.
    const claims=q=>q?.path?.length>1 && valid(q.single?.id);
    const clashes=(parent,sheet)=>claims(parent) && (claims(sheet) && parent.single.id===sheet.single.id ||
      parent.single.id===sheet?.id && !(same(sheet.path,[sheet.id]) && sheet.element===parent.element &&
        sheet.tier===parent.single.tier && sheet.delivery===(parent.single.delivery ?? parent.delivery)));
    for(const q of other){
      if(clashes(p,q) || clashes(q,p))
        fail('同批方案的新单招归属冲突 '+(clashes(p,q)?p:q).single.id+' · '+q.id);
    }
    if(!row && path.length>1){
      const native=A.catalog.routes.find(r=>same(r.path,path) && A.guidedRoute(r,{guided:true,mode:'free',tier}));
      if(native)warnings.push('与基础体术 '+native.id+' 同序，请比较单独装配与共用按键时的结果');
      const longer=library?.combos.find(r=>path.length===2 && r.tier<=tier && r.path.length===3 &&
        path.every((key,i)=>r.path[i]===key));
      if(longer)warnings.push('与 '+longer.id+' 共用前两键，试装时应避开第三键 '+longer.path[2]);
    }
    const conflict=library?.combos.find(r=>r.id!==id && same(r.path,path)) ||
      other.find(r=>r?.id!==id && same(r?.path,path));
    if (conflict) fail('与已有按键顺序重复 '+conflict.id);
    const ownerId=row?.ownerId || id;
    let bases;
    try { bases=trialBases(p,row && options.resolve); }
    catch(error){fail(error.message);return result();}
    const imported=key=>{
      if(bases?.has(key))return bases.get(key);
      const item=options.resolve ? options.resolve(key) : library?.ability(key);
      if(item?.trial && item.ownerId!==ownerId && !item.revision)return;
      return item;
    };
    let local;
    if (single!==undefined) {
      if (!object(single) || !valid(single.id) || !path.includes(single.id) || !rank(single.tier) ||
          single.tier>tier || single.element!==undefined && single.element!==element ||
          path.length===1 && single.tier!==tier) fail('请核对新单招的标识、元素和阶位');
      else if (single.airStep || single.state || single.delivery!==undefined && single.delivery!==delivery)
        engine('新单招需要独立的状态、空中接续或判定处理器');
      else if (!row && occupied(single.id)) fail('新单招标识已占用 '+single.id);
      else if (row && path.length>1 && (imported(single.id)?.ownerId!==ownerId ||
          imported(single.id)?.tier!==single.tier)) fail('方案的新单招与登记归属不符 '+single.id);
      else local={id:single.id,ownerId,element,tier:single.tier,delivery:single.delivery ?? delivery};
    }
    const resolve=key=>imported(key) || (local?.id===key ? local : undefined);
    const route={id,ownerId,tier,element,path,delivery};
    const issue=A.skillProjection?.routeIssue?.(route,resolve);
    if (issue===undefined) fail('缺少街区路线检查模块');
    else if (issue) {
      if (A.skillProjection.prefixIssue(route) || path.some(key=>resolve(key) && A.deliveryIssue(route,resolve(key)))) engine(issue);
      else fail(issue);
    }
    if (!valid(delivery)) fail('请填写街区判定方式');
    else if (special(delivery)) {
      if (!A.trialDelivery?.has(id)) engine('缺少独立街区判定 '+id);
    } else if (delivery!=='strike' && !(row && delivery===row.delivery)) {
      engine('请登记可执行的街区判定方式');
    }

    presses=path.length;
    const setup=stateFor(path[0]);
    if (setup && presses>1) heldPresses=presses-1;
    if (presses===3 && p.focusAfter!==null) focusAfter=2;
    if (p.focusAfter!=null && p.focusAfter!==focusAfter || p.heldFocusAfter!=null ||
        p.focus || p.bulletTime || p.heldPresses!==undefined && p.heldPresses!==heldPresses ||
        p.presses!==undefined && p.presses!==presses)
      fail('状态不计按键，仅第三键待输入时可减速');
    if (setup) {
      if (!state || ['field','at','ticks','spend'].some(k=>state[k]!==setup[k]))
        fail('请核对状态名称、生效帧、持续时间和消耗分支');
    } else if (state!=null) engine('请先登记状态授予、到期与消耗规则');
    const step=path.find(key=>air(key,resolve));
    if (step && (p.airStep!==true || p.steer!==true || !A.arts[step]?.second || !A.trialDelivery?.has(step)))
      fail('二次腾空须保留独立起跳、空中接续和自由转向');
    if (!step && p.airStep) engine('请提供独立起跳和空中接续动作');
    if (path.some(jump) && p.steer!==undefined && p.steer!==true) fail('保留跳跃的空中转向');
    const stops=p.stops===undefined && presses===1 ? [] : p.stops;
    if (!Array.isArray(stops) || stops.length!==presses-1) fail('每个未接完的按键前缀都须有独立结果');
    else for (let n=1;n<presses;n++) {
      const value=stops[n-1], stop=Array.isArray(value)?{actions:value}:value;
      const prefixKeys=path.slice(0,n), label='停在第'+n+'键时';
      const fallback=A.trialDelivery?.fallback(id);
      const short=fallback && n===presses-1 ? [fallback] : prefixKeys;
      if (!object(stop) || !same(stop.actions,short)) {fail(label+'应完成 '+short.join(' → '));continue;}
      const keep=stop.retain ?? [];
      if (!ids(keep) || keep.some(k=>!prefixKeys.includes(k) || !persists(k,resolve))) {
        fail(label+'保留项与已按技能不符');continue;
      }
      if (n>1) for (const key of prefixKeys) if (persists(key,resolve) && !keep.includes(key))
        fail(label+'要保留 '+key+' 的独立结果');
      if (prefixKeys.some(jump) && stop.steer===false) fail(label+'要保留空中转向');
      if (step && prefixKeys.includes(step) && prefixKeys.some(jump) &&
          (stop.airStep!==true || stop.steer!==true))
        fail(label+'仍须完成二次腾空');
      if (stop.focusAfter!=null || stop.focus || stop.bulletTime) fail(label+'结束减速');
      if (!registered && n>1 && delivery==='strike' && prefixKeys.some(k=>persists(k,resolve)))
        engine(label+'需要独立释放分支，普通打击无法代接');
    }

    if (p.aim==='tracking') engine('持续追踪需要独立选敌与失去目标规则');
    else if (!['forward','area','self','target','manual','lane'].includes(p.aim))
      fail('请明确朝向、区域或选敌方式');
    if (delivery==='strike' && p.aim==='target') engine('普通打击不自动追踪目标');
    if (!tick(p.release) || !p.release) fail('请填写可恢复控制的动作帧');
    if (p.tail!==undefined && (!tick(p.tail) || p.tail<p.release))
      fail('特效结束帧须覆盖控制放行帧');
    // A combo can inherit a shot that was already moving before its final cue.
    if (p.commit!==undefined && (!tick(p.commit) || p.commit>p.release ||
        contact && p.commit>contact.at || presses===1 && projectile && p.commit>projectile.launch))
      fail('出招确认须在离手、命中和放行之前');
    if (contact===null) {
      if (s?.contact!==-1 && !state) fail('请填写实际命中时机');
      if (p.effect!=null) fail('无命中的准备动作不能声明有效特效范围');
    } else if (!object(contact) || !tick(contact.at)) fail('请填写实际命中时机');
    else {
      const outcome=A.outcomeById(contact.strike),hit=outcome?.hit;
      if (delivery==='strike' && (!hit || !(A.motionById(outcome.motionId)?.active>0)))
        fail('请选择已有命中判定的打击动作');
      if (hit && geometry.some(k=>contact[k]!==undefined && contact[k]!==hit[k]))
        engine('打击范围与复用动作不符');
      if (p.effect!==undefined && (!object(p.effect) || geometry.some(k=>p.effect[k]!==undefined &&
          p.effect[k]!== (contact[k] ?? hit?.[k])))) fail('有效特效范围须与实际判定一致');
      if (contact.at>p.release && contact.detached!==true && !projectile && !special(delivery))
        fail('放行后命中须有独立投射或持续判定');
      if (p.tail!==undefined && p.tail<contact.at) fail('特效结束早于命中');
      if (p.release===p.tail && p.release>contact.at) warnings.push('请确认特效尾帧没有额外锁住玩家');
    }
    const zoneError=zoneIssue(p,art,resolve);
    if(zoneError)fail(zoneError);
    const handbackError=handbackIssue(p,art,resolve);
    if(handbackError)fail(handbackError);
    const strideError=strideIssue(p,art);
    if(strideError)fail(strideError);
    if (projectile!==undefined) {
      if (!object(projectile) || !tick(projectile.launch) || !tick(projectile.lastHit) ||
          projectile.launch>p.release || !contact || projectile.launch>contact.at ||
          projectile.lastHit<contact.at || !tick(p.tail) || projectile.lastHit>p.tail ||
          projectile.once!==true || projectile.lastHit>p.release && projectile.detached!==true)
        fail('投射须明确离手、末次判定、独立存续与单次命中');
      if (delivery==='strike') engine('普通打击没有离手后的独立投射判定');
    }
    if (s) {
      if ((contact===null ? -1 : contact?.at)!==s.contact || contact?.strike!==s.strike ||
          p.commit!==undefined && p.commit!==s.join || p.release!==release(row,s) ||
          p.tail!==undefined && p.tail!==s.end)
        fail('方案与演出的命中、确认、放行或结束帧不符');
      if (s.strike && s.inputs?.at(-1)?.[2]>s.join) fail('打击确认不能早于最后一次按键');
      const expected=flight(s,art);
      if (expected && (!projectile || projectile.launch!==expected.launch || projectile.lastHit!==expected.lastHit))
        fail('投射时机与现有轨迹不符');
    }
    return result();
  }

  function checkCut(row,art,resolve) {
    if (art?.plan===undefined) return '';
    if (!object(art.plan)) return '招式方案须为独立对象';
    return inspect(art.plan,{row,art,resolve}).errors.join(' / ');
  }
  A.authoring=Object.freeze({inspect,template,checkCut,trialBases,studyFeatures});
})();
