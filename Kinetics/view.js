/* This view consumes frame events. Simulation, range checks and RNG live elsewhere. */
(() => {
'use strict';
const S=BodySim,TAU=Math.PI*2;
const palettes={body:'#93f4d9',slam:'#ffbb74',uppercut:'#7edfff'};
function ring(c,x,y,r,scale,color,width=1){
  c.beginPath();c.ellipse(x,y,r,r*scale,0,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function drawAttack(c,p,a,boxes){
  if(!a||a.spec.effect!=='strike')return;
  const spec=a.spec,color=spec.tint||palettes.body;
  const reach=spec.reach;
  const angle=spec.angle*Math.PI/180;
  const aim=Math.atan2(a.fy,a.fx),q=(a.age-a.wind)/a.active;
  if(boxes){
    c.save();c.translate(p.x,p.y);c.beginPath();c.moveTo(0,0);
    c.arc(0,0,reach,aim-angle,aim+angle);c.closePath();
    c.fillStyle=color+(S.active(a)?'55':'18');c.fill();
    c.strokeStyle=color;c.setLineDash([4,3]);c.lineWidth=1;c.stroke();c.restore();
  }
  if(spec.cues||q<-.24||q>1.16)return;
  const u=Math.min(1,Math.max(0,q));
  c.save();c.translate(p.x,p.y-p.z);
  c.lineCap='round';c.lineJoin='round';
  c.globalAlpha=Math.max(0,Math.min(1,(q+.24)*4,(1.16-q)*4));
  c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=5;
  if(spec.motion==='rise'){
    const fx=a.fx,fy=a.fy;
    c.translate(0,-12);c.scale(fx<0?-1:1,1);
    for(let j=0;j<3;j++){
      const r=23+j*7;
      c.strokeStyle=j===0?'#ecfffd':color;c.lineWidth=4-j;
      c.beginPath();c.arc(0,fy*11-7,r,1.45-2.9*u,-.6-2.9*u,true);c.stroke();
    }
    c.globalAlpha*=.53;
    for(let j=0;j<5;j++){
      const dx=j*13+1;
      c.beginPath();c.moveTo(dx,14+p.z*.65);c.quadraticCurveTo(dx+15,-3,dx+2,-28-u*20);c.lineWidth=2;c.stroke();
    }
  }else if(spec.motion==='dive'){
    if(q<0){c.restore();return}
    const radius=reach*Math.sqrt(Math.min(1,q+1/a.active));
    ring(c,0,0,radius,.71,color,2.5);
    if(a.boost)ring(c,0,0,radius*.73,.71,'#fff7cf',1.6);
    for(let i=0;i<9;i++){
      const dx=Math.cos(TAU*i/9),dy=Math.sin(TAU*i/9)*.71;
      c.beginPath();c.moveTo(dx*radius,dy*radius);
      c.lineTo(dx*(radius+5),dy*(radius+5)-Math.sin(Math.PI*u)*8);c.lineWidth=1.5;c.stroke();
    }
  }else{
    c.translate(0,spec.pose==='slide'?-5:spec.pose==='kick'?-16:-22);
    c.scale(1,.7);c.rotate(aim);
    if(spec.pose==='sweep'){
      const end=-1.48+u*3.3;
      for(const [r,w] of [[reach,3.1],[reach-6,1.2]]){
        c.beginPath();c.arc(0,0,r,end-1.6,end);c.lineWidth=w;c.stroke();
      }
    }else{
      const dash=spec.pose==='rush'||spec.pose==='slide';
      const tip=dash?19:18+(reach-18)*Math.sin(Math.PI*u);
      for(let i=-1;i<=1;i++){
        c.beginPath();c.moveTo(dash?-26-9*Math.sin(Math.PI*u):16,i*9);
        c.lineTo(tip,i*5);c.lineWidth=i?1.15:2.3;c.stroke();
      }
    }
  }
  c.restore();
}
// Effects are consumers of simulation events. Changing colors, shapes or
// timing never changes aim, collision, damage or the random move stream.
function drawCue(c,v,t){
  const f=v.f,u=(t-v.at)/f.life;
  if(u<0||u>=1)return;
  const k=1-(1-u)**3,r=f.size*(.18+.82*k);
  c.save();c.translate(v.x,v.y);c.lineCap='round';c.lineJoin='round';
  c.globalAlpha=(1-u)**.7;c.strokeStyle=f.color;c.lineWidth=f.width??2;
  c.shadowColor=f.color;c.shadowBlur=5;
  if(f.type==='ring'){
    ring(c,0,0,r,.58,f.color,f.width??2);
    ring(c,0,0,r*.78,.58,'#edfffb',1);
  }else if(f.type==='arc'){
    c.translate(0,-18);c.scale(1,.72);c.rotate(v.angle);
    for(let j=0;j<3;j++){
      const a=-1.6+2.7*k-j*.22;
      c.beginPath();c.arc(0,0,r*(1-.08*j),a-1.55,a+.5);
      c.stroke();c.globalAlpha*=.6;
    }
  }else{
    const burst=f.type==='burst';
    c.translate(0,-19);c.rotate(v.angle);
    for(let i=-4;i<=4;i++){
      const a=burst?TAU*i/9:i*.105;
      c.save();c.rotate(a);c.beginPath();c.moveTo(r*k*.8,0);
      c.lineTo(r*(i%2?.73:1),0);c.stroke();c.restore();
    }
  }
  c.restore();
}
function view(board){
  const c=board.getContext('2d'),bg=document.createElement('canvas');
  bg.width=Stage.width;bg.height=Stage.height;Stage.paint(bg.getContext('2d'));
  const particles=[],ghosts=[],marks=[],cues=[];
  let anchor=null,lastTick=-1,camera=null;
  function ground(event){
    const box=board.getBoundingClientRect();
    const pixel={x:(event.clientX-box.left)*board.width/box.width,y:(event.clientY-box.top)*board.height/box.height};
    const {x,y}=camera?camera.inverse().transformPoint(pixel):pixel;
    return {x:Math.round(x),y:Math.round(y)};
  }
  function clear(){particles.length=ghosts.length=marks.length=cues.length=0;anchor=null;lastTick=-1}
  function feed(g){
    if(lastTick===g.tick)return;
    lastTick=g.tick;
    const {p}=g.w,a=g.action;
    for(let i=cues.length-1;i>=0;i--)if(g.tick>=cues[i].at+cues[i].f.life)cues.splice(i,1);
    const schedule=(f,x,y,angle)=>{if(cues.length<128)cues.push({f,x,y,angle,at:g.tick+(f.delay||0)})};
    if(a?.spec.cues)for(const f of a.spec.cues){
      if((f.on==='start'&&!a.age)||(f.on==='active'&&a.age===a.wind))
        schedule(f,p.x,p.y-p.z,Math.atan2(a.fy,a.fx));
    }
    for(const e of g.events)if(e.type==='hit'){
      for(const f of g.catalog.moves[e.id]?.cues||[])if(f.on==='hit')schedule(f,e.x,e.y,Math.atan2(e.dy,e.dx));
    }
    if(g.tick%3===0&&(!marks.length||Math.hypot(p.x-marks.at(-1).x,p.y-marks.at(-1).y)>1)){
      marks.push({x:p.x,y:p.y});if(marks.length>280)marks.shift();
    }
    if(!anchor)anchor={x:p.x,y:p.y};
    // Smooth the camera at simulation frequency so that a dash visibly travels.
    anchor.x+=(p.x-anchor.x)*.052;anchor.y+=(p.y-anchor.y)*.066;
    if(a&&S.active(a)&&['advance','decelerate','dive','rise','launch'].includes(a.spec.motion)&&g.tick%3===0)
      ghosts.push({at:g.tick,p:{...p},a:{...a}});
    for(const e of g.events)if(['hit','land','drop'].includes(e.type))
      particles.push({...e,at:g.tick,x:e.x??p.x,y:e.y??p.y});
    while(ghosts.length&&g.tick-ghosts[0].at>16)ghosts.shift();
    while(particles.length&&g.tick-particles[0].at>54)particles.shift();
  }
  function drawActor(p,a,t){
    const art=a?.spec.animation?.pixels;
    if(art){
      const age=a.age,end=a.wind+a.active;
      const phase=age<a.wind?age/a.wind:age<end?1+(age-a.wind)/a.active:2+(age-end)/Math.max(1,a.duration-end);
      const rows=art.frames.findLast(f=>f.at<=phase).rows;
      c.save();c.translate(Math.round(p.x),Math.round(p.y-p.z));c.scale(a.fx<0?-1:1,1);
      for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
        const color=parseInt(rows[y][x],16);
        if(color){c.fillStyle=art.palette[color-1];c.fillRect(x-Math.floor(rows[y].length/2),y-rows.length,1,1)}
      }
      c.restore();
    }else if(a?.spec.native){
      c.save();c.translate(0,-p.z);
      Figure.draw(c,p,{...a,id:3,kind:a.spec.native==='wing'?'wing':'fire'},t,true);
      c.restore();
    }else MannequinPoses.draw(c,p,a?{...a,id:a.spec.pose,animation:a.spec.animation}:null,t);
  }
  function drawTarget(t){
    const visual=t.enemy?.visualId??'city-target';
    if(visual!=='city-target')throw new RangeError('未知目标外观 '+visual);
    Figure.target(c,t);
  }
  function paint(g,boxes,zoom=1,tracks=false){
    const {w,action:a}=g,p=w.p;
    const tallest=Math.max(0,57+p.z-p.y,...w.targets.map(t=>t.z+53-t.y));
    c.save();
    const target=anchor||p;
    const cutX=Math.min(Stage.width*(1-1/zoom),Math.max(0,target.x-Stage.width/(2*zoom)));
    const cutY=Math.min(Stage.height*(1-1/zoom),Math.max(0,Math.min(p.y-p.z-68,target.y-Stage.height*.59/zoom)));
    c.scale(zoom,zoom);c.translate(-cutX,-cutY);c.drawImage(bg,0,0);
    if(tallest>0){
      c.translate(0,tallest);c.drawImage(bg,0,0);
    }
    // A pointer refers to the image on screen even if another simulation step has run.
    camera=c.getTransform();
    for(const o of w.map.props)Stage.shadow(c,o);
    if(tracks){c.fillStyle='#91f4d4b0';for(const m of marks)c.fillRect(m.x-1,m.y-1,2,2)}
    if(boxes){
      c.lineWidth=1;c.strokeStyle='#fff0a0';c.setLineDash([3,3]);
      for(const o of w.map.props)c.strokeRect(o.x,o.y,o.w,o.h);
      for(const o of [p,...w.targets])ring(c,o.x,o.y,o.r,1,'#ffe597');c.setLineDash([]);
    }
    for(const t of w.targets)if(t.z>0){
      c.save();c.fillStyle='#09131b99';c.beginPath();c.ellipse(t.x,t.y,15,5,0,0,TAU);c.fill();
      c.strokeStyle='#f0faff6b';c.setLineDash([3,5]);c.beginPath();c.moveTo(t.x,t.y);c.lineTo(t.x,t.y-t.z);c.stroke();c.restore();
    }
    Figure.flames(c,w);
    Figure.base(c,p,g.tick);
    for(const v of cues)if(v.f.type==='ring')drawCue(c,v,g.tick);
    for(const v of ghosts){
      c.globalAlpha=.27*(1-(g.tick-v.at)/17);
      drawActor(v.p,v.a,g.tick);
    }
    c.globalAlpha=1;
    const objects=w.map.props.map(o=>({o,y:o.y+o.h}));
    objects.push({o:p,y:p.y+(p.z>18?24:0)},...w.targets.map(o=>({o,y:o.y})));
    objects.sort((a,b)=>a.y-b.y);
    for(const {o} of objects){
      if(o===p){
        drawActor(p,a,g.tick);
        drawAttack(c,p,a,boxes);
      }else if(w.targets.includes(o)){
        if(o.z>0){c.save();c.translate(o.x,o.y-o.z);c.rotate(o.dx*Math.sin(o.flight.age/o.flight.duration*Math.PI)*.48);
          drawTarget({...o,x:0,y:0});c.restore()}
        else drawTarget(o);
      }
      else{
        if(p.y<o.y+o.h&&p.y>o.y-32&&p.x>o.x-11&&p.x<o.x+o.w+11)c.globalAlpha=.53;
        Stage.drawProp(c,o);c.globalAlpha=1;
      }
    }
    c.save();c.translate(p.x,p.y-p.z-51);c.beginPath();c.moveTo(-6,-3);c.lineTo(6,-3);
    c.lineTo(0,4);c.closePath();c.fillStyle=palettes.body;
    c.lineWidth=2;c.strokeStyle='#0c2a33';c.stroke();c.fill();c.restore();
    for(const v of cues)if(v.f.type!=='ring')drawCue(c,v,g.tick);
    for(const e of particles){
      const u=(g.tick-e.at)/55;
      c.save();c.translate(e.x,e.y);
      c.globalAlpha=1-u;
      if(e.type!=='hit')ring(c,0,0,13+23*u,.43,'#d0e7ee',1.5);
      else{
        const color=e.family==='fire'?'#ffa853':g.catalog.moves[e.id]?.tint||palettes.body;
        if(u<.42){
          c.strokeStyle=color;c.lineWidth=2;
          for(let i=0;i<6;i++){
            const x=Math.cos(i*2.4),y=Math.sin(i*2.4);
            c.beginPath();c.moveTo(x*(3+u*32),-21+y*(3+u*32));
            c.lineTo(x*(9+u*43),-21+y*(9+u*43));c.stroke();
          }
        }
      }
      c.restore();
    }
    c.restore();
    if(g.rate<1){
      const v=c.createRadialGradient(400,225,95,400,225,445);
      v.addColorStop(0,'#0b203100');v.addColorStop(1,'#031c32cf');
      c.save();c.globalAlpha=1-g.rate;c.fillStyle=v;c.fillRect(0,0,800,450);c.restore();
    }
  }
  return {paint,feed,clear,ground};
}
globalThis.BodyView=view;
})();
