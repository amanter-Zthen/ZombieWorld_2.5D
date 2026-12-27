// BODY-001 / A. An expanding swept edge and a counter-rotating wake.
// Coordinates are in logical stage pixels. The hit glint follows a real target.
(() => {
  'use strict';
  const layers = Object.freeze([
    {id:'lift-ribbon',name:'逆卷月弧'}, {id:'lift-wind',name:'上升风束'},
    {id:'lift-split',name:'拳心星芒'}, {id:'lift-ring',name:'蹬地气环'},
    {id:'lift-cinder',name:'浮空碎光'}
  ].map(Object.freeze));
  const unit = n => Math.max(0,Math.min(1,n));
  function poly(c,color,points) {
    c.fillStyle=color; c.beginPath();
    for(const [x,y] of points) c.lineTo(Math.round(x),Math.round(y));
    c.closePath(); c.fill();
  }
  function draw(c,s) {
    const t=s.age-s.wind-1, side=s.dx<0?-1:1, {enabled}=s;
    if(s.sequence?.detached || t < -5 || t > 29) return;
    const opacity=c.globalAlpha;
    c.save();
    c.translate(Math.round(s.x),Math.round(s.y));
    c.scale(side,1);
    const reach=.52+.48*Math.abs(s.dx), tilt=s.dy*17;
    if(enabled('lift-ring') && t<12) {
      const u=unit((t+5)/17), w=12+36*Math.sqrt(u);
      c.globalAlpha=opacity*(1-u);
      for(let i=0;i<6;i++){
        const points=[];
        for(let j=0;j<8;j++){
          const q=i*1.047+j*.112+u*1.7;
          points.push([w*Math.cos(q)-9,w*.29*Math.sin(q)]);
        }
        for(let j=7;j>=0;j--){
          const q=i*1.047+j*.112+u*1.7, r=w-j*.72;
          points.push([r*Math.cos(q)-9,r*.29*Math.sin(q)]);
        }
        poly(c,i%3?'#6bfadf':'#fff0a6',points);
      }
    }
    c.translate(0,-Math.round(s.z));
    if(enabled('lift-wind') && t<=13) {
      c.globalAlpha=opacity*unit((14-t)/9)*unit((t+6)/5);
      for(let i=0;i<7;i++){
        const u=unit((t+5-i%3)/17),x=(i%2?1:-1)*(8+i*5)*reach;
        const y=10-50*u+(i*17%19);
        const tip=10+(i*23%25)+20*u;
        poly(c,i%3?'#67ffdc':'#ffe994',[[x,y],[x+2,y-7],[x+9,y-tip],[x-1,y-10]]);
      }
    }
    if(enabled('lift-ribbon') && t<=18) {
      // The beveled edge outruns the inner band. The open center keeps
      // the shoulder, leading hand and target silhouette legible.
      const end=unit((t+5)/10), start=unit((t-2)/16);
      c.globalAlpha=opacity*unit((19-t)/8);
      const edge=(u,r)=>[reach*(1+r*Math.sin(u*2.92-.53)+11*u),
        -30+r*1.14*Math.cos(u*2.92-.53)-19*u+tilt*u];
      for(const [r,w,delay,col] of [[39,15,0,'#126788cd'],[37,10,0,'#29dccf'],
        [38,4,0,'#e2fff8'],[45,2,.09,'#94fff2'],[26,2,.2,'#fff0a3']]) {
        const out=[],inside=[];
        for(let j=0;j<=24;j++){
          const v=j/24,u=(start+(end-start)*v)*(1-delay);
          out.push(edge(u,r)); inside.unshift(edge(u,r-w*Math.sin(Math.PI*v)*(.4+v)));
        }
        poly(c,col,[...out,...inside]);
      }
    }
    if(enabled('lift-cinder') && t>=0) {
      c.globalAlpha=opacity*unit((29-t)/13);
      for(let i=0;i<21;i++){
        const f=t-(i%5); if(f<0) continue;
        const n=(i*37+s.seed)%71, x=5+((n-30)*(.5+f*.054))*reach;
        const y=5-(i*7%21)-f*(1.8+n*.036)+f*f*.046;
        const w=i%4?2:3;
        c.fillStyle=i%3?'#ffe08c':'#96ffea';
        c.fillRect(Math.round(x),Math.round(y),w,Math.max(1,Math.round(w*(2-f/15))));
      }
    }
    c.restore();
    if(enabled('lift-split') && s.hit && t>=0) {
      const trial=s.sequence?.live && s.sequence.trial===true;
      c.save();
      for(const p of s.targets) {
        // The wider moving arc can pick up another target several ticks
        // later. Each glint starts when that victim actually reacts.
        const age=trial ? p.reaction?.age ?? t : t;
        if(age>=13)continue;
        c.globalAlpha=opacity*unit((13-age)/7);
        c.save();c.translate(Math.round(p.x),Math.round(p.y-p.z-22));
        for(let i=0;i<10;i++){
          const r=(i%2?10:22)+(i*31%15),u=unit((age-5)/8),b=2+u*r;
          const h=i%2?1.6:3.5;
          c.rotate(.6283); poly(c,i%2?'#ffab47':'#fff1ae',[[b,0],[b+3,h],[r+4,0],[b+3,-h]]);
        }
        c.fillStyle='#fffbe4'; c.fillRect(-3,-3,6,6); c.restore();
      }
      c.restore();
    }
  }
  globalThis.Arena.liftFX=Object.freeze({layers,draw});
})();
