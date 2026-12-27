// Large-format art pass. These silhouettes and their light pools belong to the
// presentation, including at full size. All three can be removed individually.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const unit=x=>Math.max(0,Math.min(1,x)), round=Math.round, tau=Math.PI*2;
  const headings={rising:['极光回旋','风中流星'],falling:['碎岩冲涛','崩飞岩片'],drive:['双股破风','风中飞絮','流动气雾']};
  function layers(id){
    return ['mass','sparks','light'].map((key,i)=>Object.freeze({id:key,name:headings[id][i]||'环境明暗'}));
  }
  function shape(c,color,ps) {
    c.beginPath();c.fillStyle=color;
    for(const p of ps)c.lineTo(round(p[0]),round(p[1]));
    c.closePath();c.fill();
  }
  function light(c,x,y,tint,alpha,w,h) {
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,tint);g.addColorStop(1,tint+'00');
    c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function quill(c,x,y,tx,ty,w,col) {
    const angle=Math.atan2(ty-y,tx-x),vx=Math.sin(angle)*w,vy=-Math.cos(angle)*w;
    shape(c,col,[[x,y],[.68*x+.32*tx+vx,.68*y+.32*ty+vy],[tx,ty],[.78*x+.22*tx-vx,.78*y+.22*ty-vy]]);
  }
  function spiral(c,t,on) {
    // Three rising ribbons on separate radii. The tail thins into the floor.
    const u=unit((t+6)/10), cut=unit((t-2)/18);
    if(on('mass')) {
      function spiralBand(radius,w,offset,delay,col){
        const a=[],b=[];
        for(let i=0;i<=35;i++){
          const v=i/35,q=cut+(u-cut)*v*(1-delay),angle=q*3.94-1.92+offset;
          const point=r=>[6+Math.sin(angle)*r+q*14,4-113*q+Math.cos(angle)*(r*.34)];
          const weight=w*Math.sin(Math.PI*v)*(.6+v);
          a.push(point(radius));b.unshift(point(radius-weight));
        }
        shape(c,col,[...a,...b]);
      }
      spiralBand(70,23,-.04,0,'#123960');
      spiralBand(68,17,-.04,0,'#137ca2');
      spiralBand(67,9,-.04,.01,'#1bffd1');
      spiralBand(67,4,-.04,.02,'#deffea');
      spiralBand(59,3,-.10,.1,'#5debff');
      spiralBand(81,2,-.13,.06,'#72ffce');
      spiralBand(61,9,3.02,.11,'#166e90');
      spiralBand(62,4,3.02,.11,'#46e7d7');
      spiralBand(53,2,3.13,.2,'#ffe78d');
    }
    if(on('sparks'))for(let i=0;i<36;i++){
      const n=((i*37+47)%103)/103,side=i%3?1:-1;
      const y=9-((i*43+5*t+156+i*i*7)%106),x=side*(34+54*n)+(.29*-y)-10;
      const h=2+((i*61)%19)*(.25+u);
      quill(c,x,y,x+h*.48,y-h,i%4===0?1.9:1,i%3?'#7dfbfc':'#ffdb74');
      if(i%6===0)quill(c,x-5,y-h*.25,x+5,y-h*.25,1,'#fffcd3');
    }
  }
  // The near plates cross in front of the actor in the full performance.
  function shatter(c,t,on,sequence) {
    const alpha=c.globalAlpha;
    if(on('light') && t<23){
      // Short, cool compression flash over a longer contact shadow.
      const spread=unit((t+2)/6);
      c.save();c.globalAlpha*=unit((23-t)/14);c.scale(64+52*spread,23+12*spread);
      const shadow=c.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'#10141bbf');shadow.addColorStop(.68,'#14191f92');
      shadow.addColorStop(1,'#171b2200');
      c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
      if(t<10)light(c,0,-3,'#c4bda9',.62*(1-t/10)**2,63+5*t,15);
    }
    if(on('mass'))A.diveFX.heave(c,t,sequence?.id==='falling'?false:undefined);
    if(on('sparks'))for(let i=0;i<22;i++){
      const age=t-(i*7%11)*.89, life=13+i*7%16;
      if(age<0 || age>=life)continue;
      const u=age/life, side=i%2?-1:1;
      const origin=22+i*17%56, radius=origin+(78+i*23%40-origin)*u;
      const height=(31+i*37%80)*(1-.38*unit((origin-45)/40));
      // Fragments break free from different heights on the lifting slabs.
      const lift=(i%3===0?30:11)*unit(age/3)*(1-u);
      const y=i*7%25-13-lift-4*u*(1-u)*height;
      const size=(1.5+i*7%4)*(1-.35*u);
      c.save();c.translate(round(side*radius),round(y));
      c.globalAlpha=alpha*unit((1-u)*5);
      c.rotate(side*(i+u*(3+i%6)));c.scale(size,size);
      shape(c,'#323236',[[-1,0],[0,-1],[1,-1],[1,1],[-1,1]]);
      shape(c,i%3?'#958c78':'#b9af99',[[-1,0],[0,-1],[1,-1],[0,1]]);
      shape(c,'#e1d6bd',[[-1,0],[0,-1],[1,-1]]);
      c.restore();
    }
  }
  // C only. Both edges share their endpoints, leaving a tapered wind sheet.
  function sheet(c,color,x,y,ax,ay,bx,by,tx,ty,wx,wy){
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(ax,ay,bx,by,tx,ty);
    c.bezierCurveTo(bx+wx,by+wy,ax+wx,ay+wy,x,y);
    c.fillStyle=color;c.fill();
  }
  function lance(c,p,a,on,sequence) {
    if(sequence?.id==='drive'){
      const t=sequence.t-sequence.contact;
      if(t < -9 || t >= 28)return;
      if(on('light')){
        const hand=A.performance.hand(p,sequence);
        const u=unit(t/22), level=unit((t+10)/10)*unit((25-t)/19);
        // A local haze follows the pressure across the street and lifts
        // clear of the floor after the lower stream rolls up.
        light(c,hand.x+u*70,hand.y-11*Math.sin(Math.PI*u),'#81bca8',.29*level,31,24);
        if(t>=0)light(c,p.x+9+87*u,p.y,'#96d1bd',.23*level,33,6);
      }
      if(on('mass')||on('sparks'))A.punchFX.behind(c,p,sequence,on);
      return;
    }
    // The compact physical study retains its neutral stroke and locked lane.
    const t=a.age-A.motionById(a.motionId).wind-1;
    if(t < -5 || t>=13)return;
    const coil=unit(-t/5), kick=1-(1-unit((t+1)/3))**2;
    const spill=1-(1-unit((t-2)/17))**2;
    c.save();
    c.translate(p.x,p.y-p.z-25);c.rotate(Math.atan2(a.dy,a.dx));
    c.translate(5+19*(1-coil)**2,0);c.scale(.54,.56);
    c.globalAlpha*=unit((13-t)/11)*.56*(.47-.32*coil+.53*kick);
    const foam='#ffffff', mist='#efefef';
    if(on('light'))light(c,-8,0,'#dddddd',.27,26+28*kick,15+16*kick);
    if(on('mass')){
      // A compressed cuff opens once into two overturning wakes. The lower
      // lip skims the street while the upper one rolls back over the shoulder.
      const shade='#97979791', body='#dddddd91';
      const back=21+14*coil+69*kick+28*spill, front=7+4*coil+19*kick+24*spill;
      for(const s of [-1,1]){
        c.save();c.scale(1,s);
        const r=6+8*coil+(s<0?17:11)*kick+7*spill;
        const tail=back*(s<0?1:.68+.13*spill), lip=front*(s<0?.89:1);
        const gap=4+spill*19, w=(3+7*kick)*(1-.6*spill);
        const lift=r*(s<0?2.29:1.75), dip=r*(s<0?-.68:-.33);
        sheet(c,shade,lip,2,lip*.56,lift,-tail*.58,dip,-tail,r*1.34,0,w+3);
        sheet(c,body,lip,2,lip*.56,lift,-tail*.58,dip,-tail,r*1.34,0,w);
        sheet(c,mist,lip,2,lip*.56,lift,-tail*.58,dip,-tail,r*1.34,0,w*.47);
        sheet(c,foam,lip,2,lip*.48,lift*.85,-gap,r*.78,-tail*.66,r*.68,0,2.2);
        sheet(c,mist,-gap,r*.34,-tail*.4,r*.19,-tail*.68,r*1.11,-tail*1.1,r*.7,0,2.8);
        // A blunt, open pressure bow ahead of the knuckles.
        sheet(c,body,-gap,3,lip*1.2,1,lip*1.6,r*1.6,lip*.18,r*1.61,-w,0);
        sheet(c,foam,lip*.18,3,lip*1.4,4,lip*1.4,r*1.48,lip*.21,r*1.58,-w*.38,0);
        if(kick>0){
          const rad=kick*(s<0?14:9)+4*spill;
          c.beginPath();
          for(let side=0;side<2;side++)for(let i=0;i<=36;i++){
            const u=side?1-i/36:i/36, angle=tau*(.31+u*(.97+.19*spill));
            const d=rad*(1-.86*u-side*.23*Math.sin(Math.PI*u));
            c.lineTo(-tail*.87+Math.cos(angle)*1.55*d,r*.71+Math.sin(angle)*d);
          }
          c.fillStyle=mist;c.fill();
        }
        c.restore();
      }
    }
    if(on('sparks'))for(let i=0;i<18;i++){
      const s=i%2?1:-1, n=(i*37%23)/23, rear=i%3!==0;
      const drift=unit((t+2-i%4)/17), out=drift*(2-drift);
      const x=(rear?-1:1)*(3+8*coil+7*n+(kick+out)*(rear?25+30*n:9+16*n));
      const y=s*(3+9*coil+5*n+kick*(6+i*13%17+8*n)+out*15+4*Math.sin(t*.27+i));
      const length=(1+5*kick)*(1+n)*(rear?-1:1);
      sheet(c,i%3?mist:foam,x,y,x+length*.3,y+s,x+length*.6,y+2*s,x+length,y+s,0,1+n);
    }
    c.restore();
  }
  const art={rising:spiral,falling:shatter,drive:lance};
  function paint(c,p,a,on,sequence) {
    const id=a.routeId, fn=art[id];
    if(!fn || !(on('mass')||on('sparks')||on('light')))return;
    if(id==='rising' && sequence?.detached)return;
    if(id==='drive')return lance(c,p,a,on,sequence);
    const earth=id==='falling';
    if(earth && p.z>0)return;
    const t=earth && sequence?.id===id ? sequence.t-sequence.contact : a.age-A.motionById(a.motionId).wind-1;
    const start=earth?0:-5, end=earth?(sequence?44:34):20;
    if(t<start || t>=end)return;
    c.save();
    const level=earth?unit((end-t)/6):unit((t-start+1)/(1-start))*unit((end-t)/(end*.7));
    if(on('light') && !earth){
      c.globalAlpha=level*.56;c.fillStyle='#02091c';c.fillRect(0,0,800,450);
      c.globalAlpha=level;
      if(id==='rising'){light(c,p.x+16*a.dx,p.y-46,'#009b9e',.72,106,103);light(c,p.x,p.y,'#11c097',.58,85,16);}

    }
    // A target caught at the flank of the wider uppercut can be a full
    // body length off axis. The waist curl stays on the advancing caster.
    const waist=id==='rising' && sequence?.live && sequence.trial===true;
    c.translate(round(earth && sequence ? sequence.impactX ?? p.x : p.x),round(waist ? p.y : sequence?.impactY ?? p.y));
    c.scale(a.dx<0?-1:1,1);
    c.globalAlpha=level;fn(c,t,on,sequence);
    c.restore();
  }
  A.accents=Object.freeze({layers,paint});
})();
