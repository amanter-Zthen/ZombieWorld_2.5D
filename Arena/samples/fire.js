// Shared E-04 fire material. Proposed look, awaiting the creator's decision.
//
// Living fire is made of tongues. Use them for anything that burns: a body, a
// blow, a road, a target. `strand` and `paint` draw the feathers of the bird.
// Nothing is simulated or stored between frames. Every parcel is traced from the
// tick it left its source, which keeps seeking and replay exact.
//
//   const F=Arena.fire;
//   F.lick(root,t,{...});       // tongues that root(t0) -> {x,y,vx,vy,k} feeds
//   F.tongue(at,{...});         // one guided tongue along at(u) -> [x,y]
//   F.flame(c,t,{...});         // color the joined tongues and empty the fields
//   F.stream / F.strand         // free and guided gas for the bird
//   F.paint(c,t,{...});         // erode, color and empty that gas
//   F.sparks / F.light / F.tint / F.rim  // selective accents drawn to canvas
//
// Tuning notes live in samples/README.md, "Fire material".
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,sin,exp,floor,ceil,hypot,sqrt,PI}=Math;
  const W=800,H=450,N=256,M=N-1;
  const clamp=x=>x<0?0:x>1?1:x,mix=(a,b,u)=>a+(b-a)*u,ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
  // Soot, dying red, flame body, then a small hot core. The hue turns while
  // the value climbs. Only the two coolest steps let the street through.
  const palette=Object.freeze(['#2a10186e','#6d1520c4','#ad2119','#df3f12','#f76b14','#ff9c26','#ffcf58','#fff2ba']);
  const steps=[.17,.28,.4,.53,.67,.81,.95];

  function hash(n){
    n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39);
    return ((n^(n>>>15))>>>0)/4294967296;
  }
  // Smooth 0..1 noise over one axis. Packets of fuel share their fate, so a
  // whole lick grows, starves and tears loose together.
  function wave(x,seed){
    const i=floor(x),u=x-i,s=Math.imul(seed+1,7919);
    return mix(hash(i+s),hash(i+1+s),u*u*(3-2*u));
  }

  let mass,warm,grain,holes,lo,hi,top=H,bottom=-1;
  function prepare(){
    mass=new Float32Array(W*H);warm=new Float32Array(W*H);
    grain=new Float32Array(N*N);holes=new Float32Array(N*N);
    lo=new Int16Array(H);hi=new Int16Array(H);
    let a=1,b=0;
    for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k++){
      let v=0;
      for(const [size,gain] of [[32,.5],[16,.32],[8,.18]]){
        const n=N/size,i=floor(x/size),j=floor(y/size),p=x/size-i,q=y/size-j;
        const u=p*p*(3-2*p),w=q*q*(3-2*q),at=(i,j)=>hash((j%n)*n+i%n+size*977);
        v+=gain*mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),w);
      }
      grain[k]=v;a=min(a,v);b=max(b,v);
    }
    for(let k=0;k<grain.length;k++)grain[k]=(grain[k]-a)/(b-a);
    // Round voids of very different sizes. Their edges cut the C shapes and
    // hooks out of a flame as they ride up through it.
    const cell=16,n=N/cell;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const id=j*n+i,r=3+10*hash(id+5051)**2;
      if(hash(id+911)<.36)continue;
      const cx=(i+hash(id+31))*cell,cy=(j+hash(id+67))*cell;
      for(let y=ceil(cy-r);y<=cy+r;y++)for(let x=ceil(cx-r);x<=cx+r;x++){
        const v=1-((x-cx)**2+(y-cy)**2)/(r*r),k=(y&M)*N+(x&M);
        if(v>holes[k])holes[k]=v;
      }
    }
  }

  // One soft ellipse of gas, stretched along (dx,dy).
  function splat(x,y,long,wide,dx,dy,m,temp){
    if(!mass)prepare();
    if(!(m>.004) || wide<.35)return;
    const ex=hypot(long*dx,wide*dy),ey=hypot(long*dy,wide*dx);
    const l=max(0,ceil(x-ex)),r=min(W-1,floor(x+ex)),a=max(0,ceil(y-ey)),b=min(H-1,floor(y+ey));
    if(l>r || a>b)return;
    if(a<top)top=a;
    if(b>bottom)bottom=b;
    const il=1/long,iw=1/wide;
    for(let j=a;j<=b;j++){
      if(hi[j]){if(l<lo[j])lo[j]=l;if(r>=hi[j])hi[j]=r+1;}
      else {lo[j]=l;hi[j]=r+1;}
      const qy=j-y;
      for(let i=l,k=j*W+l;i<=r;i++,k++){
        const qx=i-x,p=(qx*dx+qy*dy)*il,q=(qy*dx-qx*dy)*iw,e=1-p*p-q*q;
        if(e<=0)continue;
        const v=m*e*e;
        mass[k]+=v;warm[k]+=v*temp;
      }
    }
  }

  // Free flame. A parcel keeps part of the velocity it was born with, loses it
  // to drag, then climbs. All sources share one swaying field, so neighbours
  // bend together. `axis(t0)` names an x where several sources join one crown.
  // `lead(t0,u)` may return [x,y,weight] to carry the gas into another shape.
  function stream(source,t,{seed=1,life=40,step=1.5,size=7,temp=1,rise=1.05,drag=.13,inherit=.5,
    sway=6,spread=0,pinch=.65,puff=.6,rate=.085,stretch=1.5,cool=.8,density=.8,from=0,to=Infinity,axis,pull=.75,lead}={}){
    const first=max(ceil((t-life*1.6)/step),ceil(from/step));
    for(let n=floor(min(t,to)/step);n>=first;n--){
      const t0=n*step,e=source(t0);
      if(!e || !(e.k>.02))continue;
      const g=wave(t0*rate+seed*3.7,seed),a=t-t0;
      const u=a/(life*(.55+.8*g)*sqrt(min(1.4,e.k)));
      if(u>=1)continue;
      const fade=exp(-drag*a),coast=(1-fade)/drag,vx=(e.vx||0)*inherit,vy=(e.vy||0)*inherit;
      const off=spread?(2*hash(n*31+seed*977)-1)*spread*(1-pinch*u):0;
      let x=e.x+vx*coast+off,y=e.y+vy*coast-rise*(.68+.64*g)*(a-coast);
      if(axis)x=mix(x,axis(t0),pull*u*(2-u));
      const phase=y+rise*t;
      const bend=.62*sin(.088*phase+.045*x+.9)+.38*sin(.151*phase-.06*x+seed);
      x+=sway*bend*u*(1.35-.35*u);
      let dx=vx*fade+sway*bend/life,dy=vy*fade-rise*(1-fade)-.15;
      if(lead){
        const q=lead(t0,u);
        if(q){dx+=(q[0]-x)*.06*q[2];dy+=(q[1]-y)*.06*q[2];x=mix(x,q[0],q[2]);y=mix(y,q[1],q[2]);}
      }
      // A fast source leaves its parcels far apart. Smear each one over the gap.
      const gap=hypot(e.vx||0,e.vy||0)*step*(1-inherit*.5)*.62;
      if(gap>size*.5){dx+=(e.vx||0)*.5;dy+=(e.vy||0)*.5;}
      const d=hypot(dx,dy)||1,amount=min(1.2,e.k)*(1-puff*(1-g));
      const r=size*(.72+.5*g)*(.6+.4*min(1,a/5))*(1-u)**.62;
      splat(x,y,max(r*(1+(stretch-1)*min(1,d)),gap*(1-u*.4)),r,dx/d,dy/d,density*amount*(1-u*u*u),temp*(1-cool*u**1.15));
    }
  }

  // Guided flame. Fuel pulses run from the root to the tip, so a feather or a
  // whip keeps its drawing while its surface keeps burning outward.
  function strand(at,{width,temp=1,tip=.35,density=.5,t=0,seed=1,flow=.11,pulse=.35,power=1}={}){
    if(!(power>.02))return;
    const w=typeof width==='function'?width:u=>width*(1-u)**.6;
    const heat=typeof temp==='function'?temp:u=>mix(temp,tip,u**.85);
    let [x,y]=at(0),len=0;
    for(let i=1;i<=8;i++){const [p,q]=at(i/8);len+=hypot(p-x,q-y);x=p;y=q;}
    const n=max(2,ceil(len/1.9));
    [x,y]=at(0);
    for(let i=0;i<=n;i++){
      const u=i/n,[p,q]=at(min(1,u+.5/n)),[a,b]=at(max(0,u-.5/n)),d=hypot(p-a,q-b)||1;
      const beat=wave(u*len*.09-t*flow+seed*5.3,seed),r=w(u)*(1-pulse*.6+pulse*1.1*beat);
      [x,y]=at(u);
      splat(x,y,r*1.35,r,(p-a)/d,(q-b)/d,density*power*(1-pulse*.5+pulse*beat),heat(u)*(.88+.24*beat));
    }
  }

  // Everything here is measured along `flow`, the way the gas travels on screen.
  // `tongue` pulls the edge out into points along the flow, `lick` bends it
  // sideways, `bite` erodes it and `hollow` opens dark gaps in the cooler part.
  // The pattern belongs to the air, so a moving source drags its flame through
  // it. `clear` holds [x,y,rx,ry,strength] ellipses that keep a performer free.
  function paint(c,t,{bite=.62,hollow=.8,rise=1.05,tongue=9,lick=3,flow=[0,-1],cut=.27,alpha=1,shade=0,clear=[]}={}){
    if(top>bottom)return;
    const runs=palette.map(()=>[]),up=rise*t-9000,norm=hypot(flow[0],flow[1])||1,fx=flow[0]/norm,fy=flow[1]/norm;
    const pad=ceil(max(tongue,lick))+1,y1=min(H-1,bottom+pad);
    for(let y=max(0,top-pad);y<=y1;y++){
      let l=W,r=0;
      for(let j=max(top,y-pad),e=min(bottom,y+pad);j<=e;j++)if(hi[j]){if(lo[j]<l)l=lo[j];if(hi[j]>r)r=hi[j];}
      if(!r)continue;
      l=max(0,l-pad);r=min(W,r+pad);
      let start=l,last=-1;
      for(let x=l;x<r;x++){
        const a=x*fx+y*fy-up,b=y*fx-x*fy+4096;
        const lift=tongue*1.6*(grain[((a*.3)&M)*N+((b*1.45)&M)]-.42),slide=lick*2*(grain[((a*.7)&M)*N+((b*.9+77)&M)]-.5);
        const X=floor(x-fx*lift-fy*slide+.5),Y=floor(y-fy*lift+fx*slide+.5);
        let band=-1;
        if(X>=0 && X<W && Y>=top && Y<=bottom){
          const k=Y*W+X,m=mass[k];
          if(m>.06){
            const heat=warm[k]/m,g=grain[((a*.55+31)&M)*N+((b*1.15)&M)];
            let cover=m/(m+.5);
            for(let i=0;i<clear.length;i++){
              const q=clear[i],e=((x-q[0])/q[2])**2+((y-q[1])/q[3])**2;
              if(e<1)cover*=1-q[4]*min(1,2.2*(1-e));
            }
            const v=cover-cut-bite*(g-.42)*(1.12-.5*cover)-hollow*holes[((a*.62)&M)*N+((b*.95+19)&M)]*(1.12-.66*heat)*(1.38-cover);
            if(v>0){
              const h=heat*(.6+.5*cover)-.26*(g-.5)-shade;
              band=0;
              while(band<7 && h>steps[band])band++;
            }
          }
        }
        if(band!==last){
          if(last>=0)runs[last].push(start,y,x-start);
          start=x;last=band;
        }
      }
      if(last>=0)runs[last].push(start,y,r-start);
    }
    for(let y=top;y<=bottom;y++)if(hi[y]){
      mass.fill(0,y*W+lo[y],y*W+hi[y]);warm.fill(0,y*W+lo[y],y*W+hi[y]);hi[y]=0;
    }
    top=H;bottom=-1;
    const old=c.globalAlpha;c.globalAlpha*=alpha;
    for(let i=0;i<runs.length;i++){
      const r=runs[i];
      if(!r.length)continue;
      c.fillStyle=palette[i];c.beginPath();
      for(let j=0;j<r.length;j+=3)c.rect(r[j],r[j+1],r[j+2],1);
      c.fill();
    }
    c.globalAlpha=old;
  }

  // --- Living fire -------------------------------------------------------------
  // One shape does all the burning: a tongue. It sits on its fuel with a heavy,
  // hot root, bends once or twice and narrows to a hooked, dark tip. A source
  // feeds tongues in overlapping beats. When a beat ends its tongue lets go,
  // climbs on and burns up, while the next one already fills the root. Wind has
  // no root, lightning has no belly and an aura has no tip.
  //
  // `mass` holds the distance to the outline and `warm` the heat. Tongues join
  // with a small fillet, which leaves round valleys between pointed tips.
  const PAD=4,room=32,px=new Float32Array(room),py=new Float32Array(room),pr=new Float32Array(room),pu=new Float32Array(room),pt=new Float32Array(room);
  let one,two;
  function cast(n,temp,cool,rim){
    if(!mass)prepare();
    if(!one){one=new Float32Array(W*H);two=new Float32Array(W*H);}
    let x0=W,x1=-1,y0=H,y1=-1;
    for(let i=0;i+1<n;i++){
      const ax=px[i],ay=py[i],ar=pr[i],au=pu[i],bx=px[i+1]-ax,by=py[i+1]-ay,br=pr[i+1]-ar,bu=pu[i+1]-au,dd=1/(bx*bx+by*by+1e-6);
      const R=max(ar,pr[i+1])+PAD,l=max(0,ceil(min(ax,ax+bx)-R)),r=min(W-1,floor(max(ax,ax+bx)+R)),a=max(0,ceil(min(ay,ay+by)-R)),b=min(H-1,floor(max(ay,ay+by)+R));
      if(l>r || a>b || max(ar,pr[i+1])<.3)continue;
      if(l<x0)x0=l;if(r>x1)x1=r;if(a<y0)y0=a;if(b>y1)y1=b;
      for(let y=a;y<=b;y++)for(let x=l,k=y*W+l;x<=r;x++,k++){
        const qx=x-ax,qy=y-ay,v=clamp((qx*bx+qy*by)*dd),dx=qx-v*bx,dy=qy-v*by,rad=ar+br*v,s=rad-sqrt(dx*dx+dy*dy)+PAD;
        if(s<=one[k])continue;
        const q=s>PAD?min(1,(s-PAD)/max(2,rad)):0;
        one[k]=s;two[k]=3+temp-cool*(au+bu*v)-rim*(1-q)**1.4-(s<PAD?.09*(PAD-s):0);
      }
    }
    if(x1<x0)return;
    if(y0<top)top=y0;
    if(y1>bottom)bottom=y1;
    for(let y=y0;y<=y1;y++){
      if(hi[y]){if(x0<lo[y])lo[y]=x0;if(x1>=hi[y])hi[y]=x1+1;}else{lo[y]=x0;hi[y]=x1+1;}
      for(let k=y*W+x0,e=y*W+x1;k<=e;k++){
        const s=one[k];if(!s)continue;
        const m=mass[k],d=s>m?s-m:m-s,g=m && d<PAD?1-d/PAD:0;
        mass[k]=max(s,m)+g*g*PAD*.25;if(two[k]>warm[k])warm[k]=two[k];
        one[k]=0;
      }
    }
  }
  // Guided tongue along at(u) -> [x,y], root first. `burnt(u)` runs from 0 at a
  // fresh root to 1 at a spent tip.
  function tongue(at,{n=12,width,burnt=u=>u,temp=1,cool=.85,rim=.42}={}){
    n=min(n,room);
    for(let i=0;i<n;i++){const u=i/(n-1),[x,y]=at(u);px[i]=x;py[i]=y;pr[i]=max(0,width(u));pu[i]=burnt(u);}
    cast(n,temp,cool,rim);
  }
  // A large tongue is never one smooth leaf. Here and there a small tip peels off
  // its edge, leans into the stream, pinches off and burns up as a torn flake. It
  // belongs to the tick its gas was lit, so it rides along and never flickers.
  // Fast gas is stretched and carries more of them.
  function peel(root,m,size,seed,tear){
    const tips=[];
    for(let side=-1;side<2;side+=2)for(let n=floor(pt[m-1]/3)-1,e=ceil(pt[0]/3);n<=e;n++){
      const h=hash(n*37+side*1013+seed*71),at=3*(n+.25*side+.6*hash(n*59+side*317+seed*23));
      if(h>.8 || at>=pt[0] || at<=pt[m-1])continue;
      let i=0;while(i<m-2 && pt[i+1]>at)i++;
      const v=(pt[i]-at)/(pt[i]-pt[i+1]),r=mix(pr[i],pr[i+1],v),u=mix(pu[i],pu[i+1],v);
      const k=ease(u,.14,.44)*clamp((r-1.2)/2)*(1-ease(u,.72,.97));
      if(k<.08)continue;
      const o=root(at),fast=hypot(o.vx||0,o.vy||0),odds=min(.8,tear*(1+.22*fast));
      if(h>=odds)continue;
      const a=max(0,i-1),b=min(m-1,i+2),dx=px[b]-px[a],dy=py[b]-py[a],d=hypot(dx,dy)||1;
      const long=size*(.8+.9*(1-h/odds)**2)*(1+.06*fast)*(.35+.65*k);
      tips.push({x:mix(px[i],px[i+1],v),y:mix(py[i],py[i+1],v),tx:dx/d,ty:dy/d,side,r,u,long,wide:min(.26*size,.17*long)*min(1,1.4*k)});
    }
    return tips;
  }
  function curl({x,y,tx,ty,side,r,u,long,wide},temp,cool,rim){
    const nx=-ty*side,ny=tx*side,free=ease(u,.52,.68),lean=.4*long*(ny>0?1-.6*ny:1);
    x+=nx*(.62*r+3*free)+4*tx*free;y+=ny*(.62*r+3*free)+4*ty*free;
    for(let i=0;i<6;i++){
      const v=i/5,up=long*(.6*v*(1-v)+v*v),out=lean*(1.9*v*(1-v)+v*v);
      px[i]=x+tx*up+nx*out;py[i]=y+ty*up+ny*out-.25*long*v*v;
      pr[i]=wide*(1-v)**.8*mix(1,min(1,.25+2.4*v),free)+.25;pu[i]=min(1,u+.22*v);
    }
    cast(6,temp,cool,.5*rim);
  }
  // Free tongues. root(t0) -> {x,y,vx,vy,k,ax,up} is the source at the tick the
  // gas left it: place, launch speed, fuel, the x its crown leans to, and climb
  // that never fades for a source that itself moves up the screen.
  //   size,life   radius of the belly in px, ticks until the gas is spent
  //   beat        ticks between two tongues. 0 throws a single one, from..to
  //   hold        share of a beat for which a tongue stays on after the next began
  //   rise,drag   climb in px a tick, and how soon the launch speed is lost
  //   sway,hook   bend shared with every neighbour, and the curl of its own tip
  //   snap        how fast a tongue is eaten once its fuel is gone
  //   gather      how far the crown is drawn over e.ax
  //   temp,cool   heat of the root, and what is lost on the way to the tip
  //   tear        how often a small tip peels off the edge, .2 for a large flame
  function lick(root,t,{seed=1,size=9,life=40,beat=24,hold=.6,rise=1.55,drag=.1,sway=6,hook=9,gather=.4,snap=.6,temp=1,cool=.85,rim=.42,tear=0,from=-Infinity,to=Infinity}={}){
    const start=n=>beat?(n+.4*hash(n*31+seed*977)+hash(seed*97))*beat:from;
    for(let n=beat?ceil(t/beat):0;;n--){
      const b=start(n),e=beat?start(n+1)+hold*beat:to;
      if(beat && e<t-life*1.35)break;
      const g=hash(n*53+seed*131),hand=(n+seed)&1?1:-1,span=life*(beat?.72+.56*g:1),r=size*(beat?.82+.36*hash(n*71+seed*17):1);
      const first=max(b,from,t-span),last=min(e,to,t);
      if(last-first>.4){
        const m=min(room,max(5,ceil((last-first)/1.7)+1)),gone=max(0,t-min(e,to)),free=ease(gone,0,9),eaten=min(.49,gone/life*snap);
        // Root first, so point 0 is the youngest gas.
        for(let i=0;i<m;i++){
          const t0=mix(last,first,i/(m-1)),a=t-t0,o=root(t0),k=max(0,o.k),u=min(1,a/(span*sqrt(min(1.5,k))+.01));
          const coast=(1-exp(-drag*a))/drag,climb=a+(exp(-.14*(a+2))-.7558)/.14;
          const rag=o.rag||0,tooth=rag?sin(.95*t0+seed*2.1):0;
          let x=o.x+(o.vx||0)*coast;const y=o.y+(o.vy||0)*coast-(rise*(1+.55*rag*tooth)+(o.up||0))*climb;
          if(o.ax===o.ax && o.ax!==undefined)x+=(o.ax-x)*gather*u*(2-u);
          // A tongue without fuel is eaten from both ends, the root first. Its lip
          // ends as a drop and never thins into a wire.
          const v=clamp((t0-b)/(e-b)),w=clamp((v-eaten*.4)/(1-2*eaten)),head=min(1,w/.6)**.8,tail=mix(1,min(1,(1-w)/.4)**.7,free);
          px[i]=x;py[i]=y;pu[i]=u;pt[i]=t0;
          pr[i]=k<.02?0:r*sqrt(min(1.6,k))*head*tail*(1-u)**.86*1.08*(.72+.28*min(1,a/7))*(1+.13*sin(.33*t0+seed)+.3*rag*tooth)-.9*u;
          // Uneven necks open gaps between neighbours and ride up with the gas.
          if(tear)pr[i]*=1-1.9*tear*ease(u,.16,.5)*wave(.17*t0+5.3*seed,seed+3);
          if(pr[i]<1.4 && w>.25)pr[i]=0;
        }
        // A sudden turn of the source must bend the gas, not fold it.
        for(let s=0;s<2;s++)for(let i=1,x=px[0],y=py[0];i<m-1;i++){const X=px[i],Y=py[i];px[i]=.25*x+.5*X+.25*px[i+1];py[i]=.25*y+.5*Y+.25*py[i+1];x=X;y=Y;}
        let nx=1,ny=0;
        const ox=px.slice(0,m),oy=py.slice(0,m);
        for(let i=0;i<m;i++){
          const p=max(0,i-1),q=min(m-1,i+1),dx=ox[q]-ox[p],dy=oy[q]-oy[p],d=hypot(dx,dy);
          if(d>.5){nx=-dy/d;ny=dx/d;}
          const u=pu[i],off=sway*min(1,1.7*u)*sin(.062*(oy[i]-.6*ox[i])+.07*t)+hook*hand*u*u;
          px[i]+=nx*off;py[i]+=ny*off;
        }
        const tips=tear?peel(root,m,size,seed+13*n,tear):[];
        cast(m,temp,cool,rim);
        for(const v of tips)curl(v,temp,cool,rim);
      }
      if(!beat)break;
    }
  }

  // Color and empty the fields. Five flat steps from the heart to the tip. The
  // darkest is close to the street, so a spent tip sinks into it.
  const ember=Object.freeze(['#7d1a22e6','#c93018','#f4691b','#ffb333','#fff0b4']),tones=[.2,.42,.66,.9];
  // Tongues that lie side by side leave thin dark seams. Two light passes over
  // the heat close them and keep the broad steps.
  function melt(){
    let l=W,r=0;
    for(let y=top;y<=bottom;y++)if(hi[y]){l=min(l,lo[y]);r=max(r,hi[y]);}
    for(let n=0;n<2;n++){
      for(let y=top;y<=bottom;y++)for(let k=y*W+l+1,e=y*W+r-1,p=warm[k-1];k<e;k++){const v=warm[k];if(v)warm[k]=.5*v+.25*((p||v)+(warm[k+1]||v));p=v;}
      for(let x=l;x<r;x++)for(let k=(top+1)*W+x,e=bottom*W+x,p=warm[k-W];k<e;k+=W){const v=warm[k];if(v)warm[k]=.5*v+.25*((p||v)+(warm[k+W]||v));p=v;}
    }
  }
  function flame(c,t,{rough=1.1,dim=0,alpha=1,clear=[]}={}){
    if(top>bottom)return;
    melt();
    const runs=ember.map(()=>[]),up=1.45*t;
    for(let y=top;y<=bottom;y++){
      if(!hi[y])continue;
      let last=-1,start=lo[y];
      for(let x=lo[y],e=hi[y];x<e;x++){
        const g=2*grain[((y+up)&M)*N+((x*1.3)&M)]-1,i=Math.round(x+rough*2*g);
        let band=-1;
        if(i>=lo[y] && i<e){
          const k=y*W+i;let s=mass[k]-PAD;
          for(let q=0;q<clear.length;q++){const z=clear[q],d=1-sqrt(((x-z[0])/z[2])**2+((y-z[1])/z[3])**2);if(d>-.5)s=min(s,-d*z[2]*z[4]);}
          if(s>0){const h=warm[k]-3-dim;band=0;while(band<4 && h>tones[band])band++;}
        }
        if(band!==last){if(last>=0)runs[last].push(start,y,x-start);start=x;last=band;}
      }
      if(last>=0)runs[last].push(start,y,hi[y]-start);
    }
    for(let y=top;y<=bottom;y++)if(hi[y]){mass.fill(0,y*W+lo[y],y*W+hi[y]);warm.fill(0,y*W+lo[y],y*W+hi[y]);hi[y]=0;}
    top=H;bottom=-1;
    const old=c.globalAlpha;c.globalAlpha*=alpha;
    for(let i=0;i<runs.length;i++){
      const r=runs[i];
      if(!r.length)continue;
      c.fillStyle=ember[i];c.beginPath();
      for(let j=0;j<r.length;j+=3)c.rect(r[j],r[j+1],r[j+2],1);
      c.fill();
    }
    c.globalAlpha=old;
  }

  // A few embers on the world clock `w`. source(t0) places the birth, so they
  // stay behind a moving body and slow down with the street.
  function sparks(c,source,t,w,{count=12,life=46,rise=.8,drift=9,seed=1,power=1}={}){
    if(power<=.02)return;
    const old=c.globalAlpha;
    for(let i=0;i<count;i++){
      const r=hash(i*53+seed*131),span=life*(.55+.75*r),turn=w/span+hash(i*97+seed*17),n=floor(turn),u=turn-n;
      const t0=t-u*span,e=t0<0?null:source(t0,i+n*count);
      if(!e || !(e.k>.05))continue;
      const q=hash(i*71+n*211+seed),a=u*span,z=(1-exp(-.09*a))/.09;
      const wander=drift*u*sin(q*6.28+.11*a+.05*e.y);
      const x=e.x+(e.vx||0)*.7*z+wander,y=e.y+(e.vy||0)*.6*z-rise*(.6+.8*q)*(a-.35*z);
      const k=min(1,e.k)*power*min(1,u*9)*(1-u)**.7*(.72+.28*sin(a*.8+q*9));
      if(k<.06)continue;
      c.globalAlpha=old*min(1,k*1.25);
      c.fillStyle=u<.28?'#ffe9a6':u<.6?'#ff9c26':'#c9331a';
      const big=q>.72 && u<.5,px=Math.round(x),py=Math.round(y);
      c.fillRect(px,py,big?2:1,big?2:1);
      if(u<.35)c.fillRect(Math.round(x-(e.vx||0)*.5),py+1,1,1);
    }
    c.globalAlpha=old;
  }

  // Tint the paint that is already there. Overlay keeps the road markings and
  // joints readable inside the pool. Use a flat ellipse on the ground.
  function light(c,x,y,rx,ry,power){
    if(!(power>.01))return;
    c.save();c.translate(x,y);c.scale(1,ry/rx);
    for(const [mode,scale,gain] of [['overlay',1,1],['lighter',.62,.2]]){
      const r=rx*scale,g=c.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,'#ffae4a');g.addColorStop(.4,'#ff7a1ec0');g.addColorStop(.75,'#f2480f48');g.addColorStop(1,'#d8300800');
      c.globalCompositeOperation=mode;c.fillStyle=g;c.save();c.globalAlpha*=min(1,power*gain);
      c.fillRect(-r,-r,2*r,2*r);c.restore();
    }
    c.restore();
  }

  // Firelight on a pale body. Multiply warms the suit and leaves its outline.
  function tint(c,x,y,rx,ry,power){
    if(!(power>.02))return;
    c.save();c.translate(x,y);c.scale(1,ry/rx);c.globalCompositeOperation='multiply';c.globalAlpha*=min(1,power);
    const g=c.createRadialGradient(0,0,0,0,0,rx);
    g.addColorStop(0,'#ff9a45');g.addColorStop(.45,'#ffbd7c');g.addColorStop(1,'#ffffff');
    c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,2*PI);c.fill();c.restore();
  }

  // Warm only the edge of a limb that faces the flame at (x,y).
  // bones: [[ax,ay],[bx,by],half] for limbs, [[x,y],null,radius] for a head.
  function rim(c,bones,x,y,power,reach=40){
    if(!(power>.02))return;
    c.save();c.lineCap='round';
    const base=c.globalAlpha;
    for(const [a,b,half] of bones){
      const mx=b?(a[0]+b[0])/2:a[0],my=b?(a[1]+b[1])/2:a[1],dx=x-mx,dy=y-my,d=hypot(dx,dy)||1;
      const k=power/(1+(d/reach)**2);
      if(k<.05)continue;
      c.globalAlpha=base*min(.9,k);c.strokeStyle='#ff9836';c.lineWidth=b?1.5:1.7;c.beginPath();
      if(b){
        const len=hypot(b[0]-a[0],b[1]-a[1])||1;
        let nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;
        const side=(nx*dx+ny*dy)/d;
        if(side<0){nx=-nx;ny=-ny;}
        c.globalAlpha*=.35+.65*Math.abs(side);
        c.moveTo(a[0]+nx*half,a[1]+ny*half);c.lineTo(b[0]+nx*half,b[1]+ny*half);
      }else{
        const q=Math.atan2(dy,dx);
        c.arc(a[0],a[1],half,q-.95,q+.95);
      }
      c.stroke();
    }
    c.restore();
  }

  globalThis.requestIdleCallback?.(()=>{if(!mass)prepare();});

  A.fire=Object.freeze({palette,ember,wave,hash,splat,stream,strand,paint,lick,tongue,flame,sparks,light,tint,rim});
})();
