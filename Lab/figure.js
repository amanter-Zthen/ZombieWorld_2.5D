/* Lightweight pose renderer. Physics is entirely in core.js. */
(() => {
'use strict';
const ink='#0d1b26',ivory='#fff8de',light='#eaf2ea',shadow='#8ba7ae',mint='#71f6d1',fire='#ff8850';
const TAU=2*Math.PI;
function dot(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
function line(c,x,y,a,b,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
}
function marker(c,x,y,color){
  c.fillStyle=ink;c.beginPath();c.moveTo(x-6,y-1);c.lineTo(x+6,y-1);c.lineTo(x,y+6);c.fill();
  c.fillStyle=color;c.beginPath();c.moveTo(x-5,y-1);c.lineTo(x+5,y-1);c.lineTo(x,y+4);c.fill();
}
function segment(c,a,b,r,front=true){
  line(c,...a,...b,r+2.8,ink);
  line(c,...a,...b,r,front?shadow:'#617887');
  line(c,a[0]-.6,a[1]-.9,b[0]-.6,b[1]-.9,r*.64,front?light:'#a6bdc0');
}
function base(c,p,t){
  dot(c,p.x+3,p.y+1,15,5,'#03101888');
  c.save();c.translate(p.x,p.y);c.scale(1,.54);c.rotate(Math.atan2(p.fy,p.fx));
  c.lineWidth=1.1;c.strokeStyle='#9dffda99';c.beginPath();c.arc(0,0,18,.48,TAU-.48);c.stroke();
  c.fillStyle=mint;c.beginPath();c.moveTo(25,0);c.lineTo(16,-5);c.lineTo(17,0);c.lineTo(16,5);c.fill();c.restore();
}
function draw(c,p,a,t,ghost=false) {
  const f=a||p,fx=f.fx,fy=f.fy,sx=-fy,sy=fx;
  const d=p.walk, stride=Math.sin(p.cycle)*d, bob=Math.abs(Math.cos(p.cycle))*d*1.6;
  const age=a?a.age:0,thrust=a?Math.sin(Math.PI*Math.min(1,age/(a.wind+a.active+4))):0;
  const rush=a?.kind==='dash'?thrust:0,swing=a&&a.id===2?thrust:0;
  const bend=rush*6+swing*3, lean=d*2.4+thrust*4.5+rush*4;
  const breath=Math.sin(t*.032)*(1-d)*.56;
  const pt=(across,along,height)=>[sx*across+fx*along,sy*across*.53+fy*along*.56-height];
  const lift=17+bob-bend*.35;
  c.save();c.translate(p.x,p.y);c.lineCap='round';c.lineJoin='round';
  const first=fx>=0?-1:1;
  function leg(side,front){
    const hip=pt(side*3,0,lift),foot=pt(side*4.5,side*stride*9+side*(4.7-3*d)-rush*7,1+Math.max(0,Math.cos(p.cycle)*side)*d*4);
    const knee=pt(side*4,side*stride*5.6+3+bend*.45,(lift+1)*.52+Math.max(0,side*stride)*2);
    segment(c,hip,knee,5.3,front);segment(c,knee,foot,4.3,front);
    dot(c,...knee,2.5,2.2,ink);dot(c,...foot,3.6,2.4,ink);
    dot(c,foot[0]+fx*1.3,foot[1]-.6,2.7,1.5,front?light:shadow);
  }
  leg(first,false);leg(-first,true);
  const center=pt(0,lean,lift+10-bend*.5+breath);
  function arm(side,front) {
    let ext=-side*stride*6+3,lat=side*6,up=lift+3;
    if(a?.kind==='fire'||a?.kind==='wing'){
      ext=14;lat*=.52;up=21;
    } else if(a&&a.id===2){
      const phase=Math.min(1,age/(a.wind+a.active));
      ext+=Math.sin(phase*Math.PI)*14;
      lat+=Math.cos(phase*Math.PI)*thrust*21;up+=4*thrust;
    }else if(rush)ext-=rush*12;
    const shoulder=pt(side*6,lean,lift+10-bend*.48+breath);
    const elbow=pt(side*(8+thrust*2),lean+(ext-5)*.46,up-.4+breath);
    const fist=pt(lat,lean+ext,up+breath);
    segment(c,shoulder,elbow,4.6,front);segment(c,elbow,fist,4.2,front);
    dot(c,...fist,3.3,3.5,ink);dot(c,fist[0]-.4,fist[1]-.6,2.1,2.3,thrust>.1?mint:ivory);
    dot(c,...shoulder,3.5,3.5,front?ivory:shadow);
  }
  arm(first,false);
  const waist=pt(0,0,lift);
  line(c,...waist,...center,13.5,ink);
  line(c,...waist,...center,9.6,shadow);
  dot(c,...center,7.8,6.8,ink);dot(c,center[0],center[1]-.8,6.9,5.6,light);
  line(c,waist[0]-5,waist[1],waist[0]+5,waist[1],3.5,ink);
  line(c,center[0]-3,center[1]+1,center[0]+3,center[1]+1,2.2,'#387477');
  arm(-first,true);
  const [hx,hy]=pt(0,lean+1.1,lift+19-bend*.5+breath);
  dot(c,hx,hy+.4,7.2,7.9,ink);dot(c,hx,hy-.4,6,6.6,shadow);dot(c,hx-1,hy-1.5,5.1,5.3,ivory);
  if(fy>-.8){
    const u=hx+fx*2.5,v=hy+fy*2.7+.5;
    dot(c,u,v,4.5,2.7,ink);line(c,u-2,v-.5,u+2,v-.5,1.3,mint);
  }else line(c,hx-2,hy+2,hx+2,hy+2,1.6,'#386c77');
  if(!ghost)marker(c,0,-54+Math.sin(t*.049)*1.25,mint);
  c.restore();
}
function target(c,p){
  const k=p.flash/23,glow=p.flash>17;
  c.save();c.translate(p.x,p.y);dot(c,2,1,17,6,'#07121a99');
  for(const [dy,col] of [[0,ink],[-2,'#596473'],[-4,'#293943']])dot(c,0,dy,12,4,col);
  const x=p.dx*k*4.5,y=-24+p.dy*k*3;
  line(c,0,-3,x,y,6,ink);line(c,0,-4,x,y,2,'#94a6a8');
  line(c,x-9,y+4,x+9,y+4,11,ink);line(c,x-9,y+4,x+9,y+4,7,'#b24e32');
  dot(c,x,y-10,7.5,8.6,ink);dot(c,x,y-10,5.7,6,glow?ivory:fire);
  line(c,x-4,y-10,x+4,y-10,3,ink);
  for(const [r,col] of [[10,ink],[8,glow?ivory:fire],[6,'#7f3020'],[4,'#ffcc92'],[2,'#b94827']])dot(c,x,y+5,r,r,col);
  c.restore();
}
function strike(c,p,a){
  if(!a||a.kind==='fire'||a.kind==='wing')return;
  const phase=(a.age-a.wind)/a.active;
  if(phase<-.28||phase>1.25)return;
  const col=a.boost?'#ffd571':a.id===2?'#b9deff':'#74ffe0';
  const q=Math.max(0,Math.min(1,phase));
  c.save();c.translate(p.x,p.y-17);c.scale(1,.68);c.rotate(Math.atan2(a.fy,a.fx));
  c.globalAlpha=Math.min(1,(phase+.28)*4,Math.max(0,1.25-phase)*1.4);
  if(a.kind==='sweep'){
    const tip=-1.95+q*4.25;
    for(let j=0;j<13;j++){
      c.lineWidth=(13-j)*.46;c.strokeStyle=j<3?ivory:col;
      const r=a.reach-6+q*5;
      c.beginPath();c.arc(0,0,r,tip-.16*(j+1),tip-.16*j+.03);c.stroke();
    }
  }else{
    const reach=29;
    for(let j=-1;j<=1;j++){
      line(c,-26,j*10,reach+q*5-Math.abs(j)*8,j*4, j?1.5:3,j?col:ivory);
    }
  }
  c.restore();
}
// Connect neighboring crest samples until the wall breaks into individual curls.
// Sample positions come from the same advancing band that resolves knockback.
function crest(c,f,prev){
  const q=f.age/f.life,n=f.seed*2.39996,phase=n+f.age*.16;
  const fade=(1-q)**1.24,breakup=Math.max(0,(q-.38)/.62);
  const radius=(f.front+f.tail)*.5;
  const x=f.x+radius*f.fx,y=f.y+radius*f.fy;
  const heat=(.62+.38*f.power)*Math.min(1,f.age/6);
  const height=(26+10*Math.sin(phase)+9*Math.sin(n*.57))*heat+12;
  const curl=13+9*heat+7*Math.sin(phase*.61);
  const dx=-f.fy*curl+f.fx*7,dy=f.fx*curl*.55+f.fy*7-height;
  const node={x,y,dx,dy,cast:f.cast};
  if(prev&&prev.cast===f.cast&&Math.hypot(x-prev.x,y-prev.y)<42&&breakup<.52){
    const strength=fade*(1-breakup*1.9);
    const glow=c.createLinearGradient(x,y,x+dx*.7,y+dy*.7);
    glow.addColorStop(0,'#ffae22');glow.addColorStop(.5,'#ff4b10');glow.addColorStop(1,'#fa330a00');
    c.globalAlpha=strength;c.fillStyle=glow;c.beginPath();
    c.moveTo(prev.x,prev.y);c.lineTo(x,y);c.lineTo(x+dx*.83,y+dy*.83);
    c.lineTo(prev.x+prev.dx*.83,prev.y+prev.dy*.83);c.closePath();c.fill();
    c.globalAlpha=strength*.23;line(c,prev.x,prev.y,x,y,25,'#fc3107');
    c.globalAlpha=strength;line(c,prev.x,prev.y,x,y,9,'#ff7512');
    line(c,prev.x,prev.y-1,x,y-1,3.6,'#ffed88');
  }
  const spread=breakup*(12+10*Math.cos(n));
  c.save();c.translate(x+f.fx*spread,y+f.fy*spread-breakup*17);
  const r=(6+3*Math.cos(n*.7))*(1-breakup*.65);
  for(const [scale,color] of [[1,'#ff4511'],[.78,'#ff9517'],[.48,'#ffe459'],[.24,'#fffbd6']]){
    const k=scale,tx=dx*k,ty=dy*k;
    c.globalAlpha=Math.min(1,fade*1.65);c.fillStyle=color;c.beginPath();
    c.moveTo(-r*k,1);
    c.bezierCurveTo(-r*k*1.6,ty*.42,tx*.85-r*k,ty*.4,tx,ty);
    c.bezierCurveTo(tx*.63+r*k,ty*.54,r*k*1.6,ty*.52,r*k,1);
    c.quadraticCurveTo(0,4,-r*k,1);c.fill();
  }
  c.globalAlpha=fade;
  const lift=(f.age*1.45+Math.abs(n*4))%36;
  const sx=dx*.8-f.fy*lift*.6+Math.sin(n)*7,sy=dy*.66-lift;
  line(c,sx,sy,sx-f.fy*3,sy-4,1.6,'#ffde71');
  c.restore();return node;
}
function drawWing(c,v){
  const active=v.age<=v.duration;
  const fx=v.fx,fy=v.fy;
  // Light strips left at the exact points the wave has passed through.
  function ribbon(nodes,lift,width,col,skip=1){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();let joined=false;
    for(let i=0;i<nodes.length;i+=skip){
      const p=nodes[i];
      if(!p){joined=false;continue}
      const y=p.y-lift;
      if(joined)c.lineTo(p.x,y);else c.moveTo(p.x,y);
      joined=true;
    }
    c.stroke();
  }
  c.save();c.lineJoin='round';
  for(const row of v.trail){
    const age=v.age-row.age,q=age/v.life;
    c.globalAlpha=.23*(1-q)**2;
    ribbon(row.nodes,4,13*(1-q)+2,'#fa470e');
    for(let j=0;j<row.nodes.length;j+=4){
      const p=row.nodes[j];if(!p)continue;
      const n=j*8.17+row.age*3.31,sway=Math.sin(n+age*.17);
      const lift=age*(.25+.18*Math.cos(n));
      const x=p.x-fy*sway*4,y=p.y+fx*sway*4-lift;
      c.globalAlpha=.8*(1-q)**2;
      line(c,x,y,x-4*fx+sway*2,y-4*fy-5-4*sway,1.4+1.5*(1-q),j%8?'#ffc340':'#ff711b');
    }
  }
  if(active){
    const nodes=v.nodes;
    c.globalAlpha=.33;ribbon(nodes,6,28,'#ff3310');
    c.globalAlpha=.85;ribbon(nodes,7,15,'#ef410c');
    for(let j=0;j<nodes.length;j++){
      const p=nodes[j];if(!p)continue;
      const side=(j-28)/28,k=Math.abs(side),n=v.age*.26+j*2.41;
      const height=12+10*(1-k)+6*Math.sin(n)+16*k**4;
      const drag=12+14*k**3+9*Math.cos(n*.43)+15*(1-k)**6;
      const curl=side*(7+9*k*k);
      const dx=-fx*drag-fy*curl,dy=-fy*drag+fx*curl-height;
      const x=p.x,y=p.y-4;
      for(const [s,col] of [[1,'#ff4f0d'],[.74,'#ff981c'],[.45,'#ffdf55']]){
        c.fillStyle=col;c.beginPath();c.moveTo(x-6*s,y);
        c.quadraticCurveTo(x+dx*.35*s-8*s,y+dy*.77*s,x+dx*s,y+dy*s);
        c.quadraticCurveTo(x+dx*.7*s+5*s,y+dy*.36*s,x+6*s,y);c.fill();
      }
      if(j%3===1){
        c.globalAlpha=.88;line(c,x+dx,y+dy,x+dx-3*fx,y+dy-3*fy-3,1.6,'#ffe485');
      }
    }
    c.globalAlpha=1;ribbon(nodes,6,7,'#ffad23');ribbon(nodes,7,3,'#fff7ac');
    const tip=nodes[28];
    if(tip){
      c.fillStyle='#ffffe1';c.beginPath();c.moveTo(tip.x+fx*8,tip.y+fy*8-7);
      for(const sign of [-1,1])c.lineTo(tip.x-fx*18-sign*fy*9,tip.y-fy*18+sign*fx*9-7);
      c.fill();
    }
  }
  c.restore();
}
// Layer the advancing jet over older, world-anchored tongues. Flicker uses scene ticks.
function flames(c,w){
  if(!w.flames.length&&!w.wings.length)return;
  const b=w.map.bounds;
  c.save();c.beginPath();c.rect(b.x,b.y-24,b.w,b.h+24);c.clip();
  c.lineCap='round';
  for(const v of w.wings)drawWing(c,v);
  let prev;
  for(const f of w.flames){
    if(f.wall){prev=crest(c,f,prev);continue}
    const span=f.front-f.tail;
    if(span<=0)continue;
    const age=f.age,q=age/f.life,seed=f.seed*2.39996,fade=(1-q)**1.35;
    const h=5+14*Math.max(0,1-age/32);
    const x=f.x+f.fx*f.tail,y=f.y+f.fy*f.tail-h;
    const ex=f.x+f.fx*f.front,ey=f.y+f.fy*f.front-h*.65;
    const width=f.width+f.front*.055;
    const jet=Math.max(0,1-age/19);
    c.globalAlpha=fade*.15;
    const nx=-f.fy*width,ny=f.fx*width;
    c.fillStyle='#e24210';c.beginPath();c.moveTo(x,y+4);
    c.quadraticCurveTo((x+ex)/2+nx,(y+ey)/2+ny,ex,ey+4);
    c.quadraticCurveTo((x+ex)/2-nx,(y+ey)/2-ny,x,y+4);c.fill();
    if(jet){
      c.globalAlpha=jet*.72;
      line(c,x,y,ex,ey,8+width*.32,'#ff6118');
      line(c,x,y,ex,ey,4.5,'#ffbf32');
      line(c,x,y,x+(ex-x)*.8,y+(ey-y)*.8,2.6,'#fffbd6');
    }
    const count=Math.ceil(span/27);
    for(let j=0;j<count;j++){
      const n=seed+j*4.17,ratio=(j+.4+.36*Math.sin(n))/count;
      const sway=Math.sin(n+age*.19),side=width*Math.sin(n*3.4)*(.23+q*.72);
      const px=x+(ex-x)*ratio-f.fy*side,py=y+(ey-y)*ratio+f.fx*side+5;
      const r=(3.7+2.7*Math.sin(n*1.6)+q*3)*Math.min(1,span/10);
      const rise=r*(1.65+.5*sway)+jet*5;
      const curl=sway*r*.78+f.fx*jet*r;
      c.globalAlpha=fade*.48;
      c.fillStyle=j%2?'#ff6916':'#ff4b17';
      c.beginPath();c.moveTo(px-r,py);
      c.bezierCurveTo(px-r,py-rise*.52,px+curl,py-rise*.58,px+curl,py-rise*1.48);
      c.bezierCurveTo(px+r*.82,py-rise*.67,px+r*1.5,py+2,px,py+2);c.fill();
      dot(c,px,py-1,r*.67,r*.95,'#ffb624');
      dot(c,px,py-1,r*.33,r*.53,'#fff6a2');
      if(j%2===0){
        const lift=(age*1.1+Math.abs(n*9))%31;
        line(c,px+curl,py-lift,px+curl+sway*1.8,py-lift-2.5,1.4,'#ffdc7c');
      }
    }
  }
  c.restore();
}
globalThis.Figure={draw,base,target,strike,flames};
})();
