// 掠水卷潮 · E-03 K3 · BP-DASH M-0004 into the admitted K2 tidecall.
// An ordinary dash still traverses the street. On a second press the planted
// shoe drives another low crossing through the water. Commit to the skim
// until the landing foot plants. Keep tide.js pools -> wet -> carry, omit
// the ride's jump and kick and wake's rear spill. A later whirlpool branch
// could close the same curling edge inward instead of letting it run out.
//
// Read as design references only. No clip, rig or simulation data imported.
// https://unite.pokemon.com/en-au/news/blastoise-has-blasted-into-pokemon-unite/
// Official Surf description, level 7. Shove along the travel line and give
// the player a distinct exit. Omit immunity and the automatic dismount jump.
// https://advances.realtimerendering.com/s2022/SIGGRAPH2022-Advances-Water-Malan.pdf
// Hugh Malan, Guerrilla, SIGGRAPH 2022, slides 6–10, 20. Keep an inner
// surface in the overhang. Advance the breaking phase across the width.
// Here a procedural street mesh replaces the offline displacement maps.
// https://www.stormbornvfx.com/project/project-blue-book/
// Stormborn's tidal wave breakdown. Time the barrel before adding torn
// whitewater and crest spray. Retain one shoulder and cut the mist pass.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {abs,sin,cos,exp,sqrt,min,max,floor,ceil,round,imul}=Math;
  const unit=x=>min(1,max(0,x)),lerp=(a,b,k)=>a+(b-a)*k;
  function ease(x,a,b){const u=unit((x-a)/(b-a));return u*u*(3-2*u);}
  const bell=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const cue=A.handoff(A.motionById('motion.rush')),join=27,contact=33,land=41,release=43,end=134;
  // The far shoulder runs ahead. The lip folds progressively across the
  // street. A band stops delivering force as soon as its own lip lands.
  // [lateral offset, distance bias, first pressure, touchdown]
  const bands=[[-30,-20,36,48],[-20,-6,34,51],[-10,4,33,53],[0,0,33,54],
    [10,-8,35,55],[20,-21,37,56],[30,-29,38,57]];
  const advance=t=>41+(t-contact)*(4.72-.035*(t-contact));
  // The original t58 release waited for all seven bands. Once the step
  // brakes, the wave keeps its own schedule and its single hit ledger.
  const zones=[],lastPressure=max(...bands.map(b=>b[3]));
  for(let at=contact;at<=lastPressure;at++)for(const [side,bias,first,last] of bands){
    if(at<first || at>last)continue;
    const tip=advance(at)+bias,along=Math.max(0,tip-36);
    zones.push({shape:'lane',at,until:at,anchor:join,along,side,reach:tip-along,width:5,group:1});
  }
  const plan={id:'breaker',element:'E-03',tier:3,path:['dash','tidecall'],delivery:'strike',aim:'lane',
    stops:[['dash']],focusAfter:null,commit:join,contact:{strike:'gust',at:contact,cover:'solid',detached:true,zones},release,tail:end};

  const rush=A.motionById('motion.rush'),start=322;
  const run=Array.from({length:cue+1},(_,t)=>[t,start+A.motionSample(rush,t).distance]);
  const study={
    inputs:[[1,'位移',0],[2,'引潮',cue]],
    beats:[[0,'沉肩横冲'],[cue,'脚边漫水'],[24,'屈膝压水'],[join,'蹬起水脊'],[contact,'贴浪抢身'],
      [36,'掠过浪腰'],[land,'前脚点地'],[release,'落稳可退'],[44,'浪肩翻卷'],[48,'远翼扑地'],
      [lastPressure,'近翼收浪'],[74,'余流送身'],[96,'水痕渐浅'],[end,'归静']],
    x:[...run,[24,401.2,.64],[join,407,3.14],[30,418.5,4.4],[33,433,5.5],[36,451,6.25],
      [39,468.2,4.8],[land,475.9,2.4],[release,478],[end,478]],
    z:[[0,0],[28,0],[30,1.9,1.7],[33,6.8,1.15],[35,8.4],[37,6.85,-1.37],[39,3.2,-1.9],[land,0],[end,0]],
    dust:[],join,contact,peak:44,hold:0,fade:62,recoverAt:release,end,
    strike:'gust',tint:'#79d9ff',carry:{rearScale:1},response:{push:104,span:64,lift:10,hang:39}
  };
  function react(age,base){
    const {x,z,roll}=A.street.carry(age,study.response,base.z);
    return {x:base.x+x,z,roll};
  }
  function poses({ready,key}){
    const opener=run.slice(1).map(([t,x])=>{
      const p={x,y:232,z:0,vx:x-run[t-1][1],vy:0,vz:0,walk:.15*(x-start),fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:rush.id,age:t},t).q};
    });
    // The original forward heel at 412 becomes the pushing foot. The free
    // knee passes inside that leg. Bank through the turn with the right
    // palm low, then brake on the other heel at 487. Only an idle player
    // sees the weight shift back to guard after the two-tick plant.
    return [ready(0),...opener,
      key(24,[1,3,10.1],[.71,.2,-.65,-.46,-2],[9,12,7],[-11,-5,18],[4,10.8,1],[-5,-11,2]),
      key(27,[2,2,9.6],[.82,.35,-.12,-.16,-3],[12,5,3],[-9,6,21],[5,5,1],[-4,-9,6]),
      key(30,[2,3,11.6],[.79,.38,.54,.22,-3],[11,-5,5],[-8,16,24],[5,-6.5,1],[-5,3,8]),
      key(33,[2,3,12.3],[.62,.36,.98,.49,-2],[11,-11,8],[-5,20,26],[6,-13,2],[-5,11,4]),
      key(36,[0,2,11.1],[.39,.29,.8,.59,-1],[15,-10,9],[-7,19,30],[6,-13,1],[-5,14,1]),
      key(39,[-2,1,10.3],[.29,-.06,-.05,.42,-1],[18,6,12],[-16,7,26],[6,-11,3],[-5,14,1]),
      key(land,[-1,2,9.6],[.46,-.23,-.62,.29,-2],[10,17,14],[-13,-4,22],[5,-11,4],[-5,11.1,1]),
      key(release,[0,2,11.2],[.49,-.16,-.69,.21,-2],[5,19,17],[-10,-5,19],[5,-9,1],[-5,9,1]),
      key(47,[0,1,14],[.24,-.04,-.17,.16,-1],[7,13,20],[-8,5,22],[5,-9,1],[-5,9,1]),
      ready(54),ready(end)];
  }

  // A seamless grain field and its narrow cellular seams. The sheet samples
  // them along its length, so a strand stretches over the lip and turns under.
  function random(n){
    n=imul(n^(n>>>16),0x45d9f3b);
    n=imul(n^(n>>>16),0x45d9f3b);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  const grain=new Float32Array(128*128),lace=new Float32Array(grain.length);
  const tex=(field,x,y)=>field[(floor(x)&127)+((floor(y)&127)<<7)];
  for(let y=0,k=0;y<128;y++)for(let x=0;x<128;x++,k++){
    const u=x/8,v=y/8;
    let a=10,b=10;
    for(let i=floor(u)-1;i<=floor(u)+1;i++)for(let j=floor(v)-1;j<=floor(v)+1;j++){
      const seed=1+(i&15)+16*(j&15);
      const d=(u-i-.14-.72*random(seed))**2+(v-j-.14-.72*random(seed+295))**2;
      if(d<a){b=a;a=d;}else if(d<b)b=d;
    }
    const edge=sqrt(b)-sqrt(a);
    lace[k]=1-ease(edge,.02,.19);
    grain[k]=unit(.48+.22*sin(.09817477*x+1.8*cos(.14726216*y))+
      .15*cos(.14726216*x+.24543693*y)+.21*sin(.29452431*y+.19634954*x+2*cos(.19634954*y))+
      .09*cos(.58904862*x-.68722339*y)+.14*(random(k)-.5));
  }

  // Only the touched rectangle is uploaded. Keep one clear depth per
  // projected pixel to preserve the hollow under the rolling edge even
  // when the observer looks along the direction of travel.
  const palette=['0d2849','123e71','0a469c','0e59bc','1069da','1883ec','239cf2','3cb5f6',
    '58d2f9','7beaff','a3f7ff','c7fbff','eefeff','ffffff','88b9e4','407cb3'];
  const rgb=palette.map(hex=>parseInt(hex.slice(4)+hex.slice(2,4)+hex.slice(0,2),16));
  const W=414,H=440,N=W*H,ink=new Uint32Array(N),depth=new Float32Array(N);
  let left,right,top,bottom,buffer,pixels;
  function reset(){
    if(left<=right)ink.fill(0,top*W,(bottom+1)*W);
    left=W;right=-1;top=H;bottom=-1;
  }
  function put(x,y,tone,alpha){
    if(x<0||x>=W||y<0||y>=H||alpha<=.02)return;
    const k=x+y*W;
    ink[k]=rgb[tone]|(round(unit(alpha)*63)*4<<24);
    left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);
  }
  function brush(x,y,r,tone,opacity){
    if(r<.28||opacity<=.02)return;
    if(r<.8){put(round(x),round(y),tone,opacity);return;}
    const w=floor(r);
    for(let j=-w;j<=w;j++){
      const span=round(sqrt(r*r-j*j)-.33);
      for(let i=-span;i<=span;i++)put(round(x)+i,round(y)+j,tone,opacity);
    }
  }
  const styles=new Map();
  function print(c,f,glass){
    if(left>right)return;
    const w=right-left+1,h=bottom-top+1,x=f.x0+left,y=f.y0+top;
    if(!globalThis.OffscreenCanvas){
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;){
        const rgba=ink[i+j*W];
        let b=i+1;while(b<=right && ink[b+j*W]===rgba)b++;
        if(rgba){
          if(!styles.has(rgba))styles.set(rgba,'rgba('+(rgba&255)+','+(rgba>>8&255)+','+(rgba>>16&255)+','+(rgba>>>24)/255+')');
          c.fillStyle=styles.get(rgba);c.fillRect(f.x0+i,f.y0+j,b-i,1);
        }
        i=b;
      }
      return;
    }
    buffer??=new OffscreenCanvas(W,H);
    const g=buffer.getContext('2d');
    pixels??=g.createImageData(W,H);
    const data=new Uint32Array(pixels.data.buffer);
    const upload=()=>g.putImageData(pixels,0,0,left,top,w,h);
    const blit=()=>c.drawImage(buffer,left,top,w,h,x,y,w,h);
    c.imageSmoothingEnabled=false;
    if(glass && c.canvas?.width && c.getTransform){
      // Break the street reflections into slipping bands. A separate alpha
      // mask keeps the road and bodies visible through the thin shoulder.
      const tr=c.getTransform();
      for(let k=top*W;k<(bottom+1)*W;k++)data[k]=(ink[k]>>>25)<<24;
      upload();
      g.globalCompositeOperation='source-atop';
      for(let j=0;j<h;j+=3){
        const z=top+j,u=2.2*sin(.32*z+f.t*.44)+.74*cos(.79*z-f.t*.18);
        const v=1.39*cos(.49*z-.33*f.t),rows=min(3,h-j);
        g.drawImage(c.canvas,(x+u)*tr.a+tr.e,(y+j+v)*tr.d+tr.f,w*tr.a,rows*tr.d,left,z,w,rows);
      }
      g.globalCompositeOperation='source-over';blit();
    }
    data.set(ink.subarray(top*W,(bottom+1)*W),top*W);upload();blit();
  }

  function frame(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const base=space.root(min(t,join)),source=space.root(cue);
    const x0=round(base.x+92*dx)-207,y0=round(base.y+92*dy)-232;
    const x=base.x-x0,y=base.y-y0;
    const at=(a,b,z=0)=>({x:x+dx*a-dy*b,y:y+dy*a+dx*b-z});
    const world=(a,b)=>({x:base.x+dx*a-dy*b,y:base.y+dy*a+dx*b});
    const local=point=>({x:point.x-x0,y:point.y-y0});
    const trace=(a,b)=>q.live && s.map && A.street.trace(s,a,b);
    return {p,q,s,t,dx,dy,base,source,x0,y0,x,y,at,world,local,trace};
  }

  // Separate shallow pans fill around the actual end of the dash. Their
  // edges meet before the shoe pulls a diagonal furrow through them.
  const pans=[[-18,-3,11,1],[4,9,13,0],[-3,-9,14,2],[17,-13,10,3],
    [21,2,9,3],[-8,18,9,4],[7,-24,8,4]];
  function pools(f){
    const {t,dx,dy,source}=f,age=t-cue;
    if(age<=0||age>=33)return;
    const level=bell(age,0,5,10,33),draw=ease(age,3,14),o=f.local(source);
    const spots=pans.map(([a,b,r,d])=>[a+(19-.38*a)*draw,b*(1-.47*draw),r*r*ease(age,d,d+7)]);
    for(let j=-33;j<=33;j++)for(let i=-37;i<=47;i++){
      const a=dx*i+dy*j,b=dx*j-dy*i;
      let wet=0;
      for(const [h,k,r] of spots)wet+=r/(4+(a-h)**2+1.46*(b-k)**2);
      const n=tex(grain,i*1.4,j*2.4),v=wet-.86-.58*n;
      if(v<=0||f.trace(source,{x:source.x+i,y:source.y+j}))continue;
      const flow=tex(grain,.68*a-t*1.56,b*2.2+1.85*n),rim=v<.3;
      const tone=rim ? (n>.48?10:14) : flow>.84?9:floor(2+n*3+flow*2);
      put(round(o.x+i),round(o.y+j),tone,level*(rim?.68:.28+.24*flow));
    }
  }

  // Interpolate the pressure line across the launch direction. Test the
  // corrected anchor -> lane origin, then lane origin -> this strip's toe.
  // A blocked strip loses its height and drains against the obstruction.
  function section(f,b,t){
    const k=unit((b+30)/60)*6,i=min(5,floor(k)),u=k-i;
    const a=bands[i],d=bands[i+1],lane=bands[round(k)];
    const first=lerp(a[2],d[2],u),last=lerp(a[3],d[3],u);
    const bias=lerp(a[1],d[1],u),width=1-ease(abs(b),26,35.5);
    const run=ease(t,25,first),flow=advance(min(t,last));
    const reach=flow+bias*run;
    const edge=reach+3.7*ease(t,last,last+7);
    const origin=f.world(max(0,flow+lane[1]*run-36),lane[0]);
    const covered=f.trace(f.base,origin);
    const stop=covered || f.trace(origin,f.world(edge,b));
    let tip=edge;
    if(stop)tip=min(edge,(stop.x-f.base.x)*f.dx+(stop.y-f.base.y)*f.dy-.85);
    const press=ease(t,first-8,first+1)*width;
    const chop=tex(grain,b*1.67-t*.68,t*1.27);
    const peel=ease(t,last-17,last-9),drop=ease(t,last-10,last);
    const shoulder=exp(-((b+12-12*drop)**2)/245);
    const rise=ease(t,first-7,first+7),fold=1-ease(t,last-7,last+2);
    const sealed=covered || stop && f.trace(origin,f.world(tip,b));
    const live=sealed?0:1-ease(edge-tip,0,29);
    const h=(8+34*shoulder+8*ease(b,32,-22))*(.9+.19*chop)*width*rise*fold*live;
    // The adjacent sheets fall behind the one throwing the lip. Without
    // that shear they fill the hollow in the side projection.
    const setback=19*peel*(1-shoulder)*ease(h,0,11);
    const lip=tip-lerp(.51,.035,peel)*h-setback;
    const lipZ=h*(.78-.73*drop);
    return {b,tip,lip,lipZ,first,last,width,h,press,peel,drop,run,live,chop};
  }

  // Ground film is sampled in the street plane. It never follows the
  // recovering body. The darker broken waterline lags the aerated toe.
  function shoal(f,rows){
    const {t,dx,dy,x,y}=f;
    const length=ceil(max(...rows.map(r=>r.tip))+5);
    if(length<1)return;
    const fromX=floor(min(-32*dx,length*dx)-37*abs(dy)),toX=ceil(max(-32*dx,length*dx)+37*abs(dy));
    const fromY=floor(min(-32*dy,length*dy)-37*abs(dx)),toY=ceil(max(-32*dy,length*dy)+37*abs(dx));
    // A lateral wall can cut the wet ground behind a stopped strip.
    // Restrict the extra point traces to the intersecting street props.
    let terrain;
    if(f.q.live && f.s.map){
      const x0=f.base.x+fromX,y0=f.base.y+fromY,x1=f.base.x+toX,y1=f.base.y+toY;
      const {bounds}=f.s.map;
      const props=f.s.map.props.filter(p=>p.x<=x1 && p.x+p.w>=x0 && p.y<=y1 && p.y+p.h>=y0);
      if(props.length || x0<bounds.x || y0<bounds.y || x1>bounds.x+bounds.w || y1>bounds.y+bounds.h)
        terrain={map:{bounds,props}};
    }
    for(let j=fromY;j<=toY;j++)for(let i=fromX;i<=toX;i++){
      const a=dx*i+dy*j,b=dx*j-dy*i;
      if(abs(b)>35||a< -32)continue;
      const row=rows[round(b)+35],{tip,last,width,press,live}=row;
      const wake=tip-a;
      if(wake<0)continue;
      const wash=ease(t,24,36)*width;
      const ground=tex(grain,i*.87,j*1.76);
      const bank=wash*ease(a,-33+20*ground,3)*(.63+.64*ground);
      const drain=ease(t,last+4-.21*wake,last+44-.16*wake);
      const wet=bank-drain-.22;
      if(wet<=0)continue;
      if(terrain && A.street.trace(terrain,f.base,{x:f.base.x+i,y:f.base.y+j}))continue;
      const n=tex(grain,.51*a-2.24*t+6*ground,2.4*b+3*ground);
      const cells=tex(lace,.92*a-t*1.37,b*1.3+5*n);
      const surge=press*live*(1-ease(t,last,last+12));
      const water=unit(1-wake/51)*surge;
      const fan=ease(t,last-5,last+3)*(1-ease(t,last+2,last+15));
      const white=unit(2.5-.55*wake+3.4*n)*surge+(fan+.35)*cells*water;
      const tone=white>.79?round(9+n*4):water>.23?floor(3+5*n+2*cells):n>.83?14:ground>.56?1:0;
      let alpha=unit(wet*3)*(.16+.23*n+.25*water+.43*white);
      if(white<.3 && n<.21+drain*.67)alpha*=.28;
      put(round(x+i),round(y+j),tone,alpha);
    }
  }

  // Four cubic spans: rear slope, cantilever, rolled lip, hollow return.
  // The last one ends at the toe. Its low blue inner wall is visible
  // through the mouth until the nose dives and fills the pocket.
  function profile(f,r){
    const {b,h,tip,lip,lipZ,peel,drop,chop}=r;
    const crown=lip-h*(.45*peel+.08),back=crown-16-.85*h;
    const curl=h*peel*(1-drop*.7),crest=h*(1+.02*cos(b+f.t*.4));
    const crownZ=crest*.78,inner=crown+.065*h;
    const pts=[[back,0],[back+17,2],[crown-.43*h,crownZ*.84],[crown,crownZ],
      [crown+.17*h,crest*1.11],[lip+.08*curl,crest*(.96-.62*drop)],[lip,lipZ],
      [lip-.06*h,lipZ-.11*curl],[inner+.21*h,.89*h-.33*h*drop],[inner,.62*h],
      [inner-.17*curl,.34*h],[tip-.61*h,.006*h],[tip,0]];
    const path=[];
    for(let span=0;span<4;span++)for(let j=span?1:0;j<=7;j++){
      const u=j/7,v=1-u,k=3*span;
      const p=pts[k],q=pts[k+1],s=pts[k+2],d=pts[k+3];
      const a=v*v*v*p[0]+3*v*v*u*q[0]+3*v*u*u*s[0]+u*u*u*d[0];
      const phase=span+u;
      const z=max(0,v*v*v*p[1]+3*v*v*u*q[1]+3*v*u*u*s[1]+u*u*u*d[1]+
        min(1,h/8)*bell(phase,0,1,2.4,4)*(chop-.5)*2);
      const pt=f.at(a,b,z);
      path.push({x:pt.x,y:pt.y,z,b,u:phase});
    }
    return path;
  }
  // Rasterise in native street pixels. A depth test also handles a north-
  // facing fold whose underside projects onto the same rows as the crest.
  function facet(a,b,c,t,water,foam){
    const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;
    const det=dx*ey-dy*ex;
    if(abs(det)<.0001)return;
    const x0=max(0,ceil(min(a.x,b.x,c.x))),x1=min(W-1,floor(max(a.x,b.x,c.x)));
    const y0=max(0,ceil(min(a.y,b.y,c.y))),y1=min(H-1,floor(max(a.y,b.y,c.y)));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const m=((i-a.x)*ey-(j-a.y)*ex)/det,n=((j-a.y)*dx-(i-a.x)*dy)/det;
      if(m<-.0001||n<-.0001||m+n>1.0001)continue;
      const z=a.z+m*(b.z-a.z)+n*(c.z-a.z),index=i+j*W;
      if(z<depth[index])continue;
      depth[index]=z;
      const u=a.u+m*(b.u-a.u)+n*(c.u-a.u),v=a.b+m*(b.b-a.b)+n*(c.b-a.b);
      // The long facets move up the face. The smaller pearly seams get
      // denser in the compressed pocket, trailing the main flow.
      const flow=26*u-1.71*t+.4*v,seam=v*1.85+.76*t;
      const fold=tex(grain,.56*flow,seam+.8*sin(.32*flow));
      const spray=tex(grain,1.74*flow,seam*1.6+fold*4.5);
      const thread=tex(lace,.67*flow+fold*5,seam*.83+4*spray);
      const over=bell(u,1.08,1.48,1.96,2.24);
      const curl=bell(u,2.02,2.37,3.09,3.78);
      const height=unit(z/38),edge=bell(u,.05,.46,3.67,4.02);
      const glint=bell(u,.28,.8,1.89,2.59)*thread;
      const white=over*(.23+fold*.55+spray*.48)+glint*.5+ease(u,3.71,4)*spray;
      const strength=unit(z*.52+.13)*(.44+.53*edge);
      if(foam && white>.77){
        const value=unit((white-.77)*2.5);
        put(i,j,round(9+4*value),(.68+.31*value)*strength);
      }else if(water){
        const glow=1.9+3.2*height+1.6*over-2.23*curl+3.45*fold+1.06*spray+2.13*glint;
        const tone=round(max(1,min(10,glow)));
        put(i,j,tone,strength*(.54+.18*height+.13*fold+.07*curl));
      }
    }
  }
  // The thin, steeply foreshortened run-up under the barrel carries the
  // first pressure. Lay it over the transparent return, right at street
  // height. Each section turns to lace on its own touchdown tick.
  function runUp(f,rows,body,foam){
    for(const r of rows){
      const {b,tip,first,last,live,press}=r;
      const power=live*press*bell(f.t,first-4,first,last,last+7);
      if(power<.03)continue;
      const collapse=ease(f.t,last-8,last);
      const n=tex(grain,b*2.3-f.t*.67,f.t*.93);
      const span=4.4+n*4.7+collapse*6;
      for(let i=0;i<=span;i++){
        const u=i/span,facets=tex(grain,i*1.86+f.t*1.4,b*2.34+3*n);
        const ripple=tex(lace,i*1.32+f.t*.94,b*1.25+n*4);
        const rise=(.4+n+collapse*2.8)*bell(u,0,.28,.44,1);
        const a=tip-i;
        const point=f.at(a,b,rise);
        const alpha=power*(1-ease(u,.31,1));
        const froth=foam && (facets+.3*ripple+.17*collapse>.62+.31*u);
        if(froth||body)brush(point.x,point.y,1,froth?round(9+4*facets):round(3+4*facets+n),
          alpha*(froth?.87:.55+.22*facets));
      }
    }
  }
  function roller(f,rows,water,foam){
    depth.fill(-1);
    let previous;
    for(const r of rows){
      if(r.live<=0 || r.h<.6){previous=null;continue;}
      const path=profile(f,r);
      if(previous)for(let k=1;k<path.length;k++){
        facet(previous[k-1],previous[k],path[k],f.t,water,foam);
        facet(previous[k-1],path[k],path[k-1],f.t,water,foam);
      }
      previous=path;
    }
    runUp(f,rows,water,foam);
  }

  // A torn filament with a round head, sampled in world space. Each parcel
  // leaves a particular point of the turning lip and follows its own arc.
  function spindrift(f,front){
    const {t,dx,dy}=f;
    for(let i=0;i<56;i++){
      const seed=71*i+32,k=random(seed),b=-28+53*random(seed+1);
      const last=bands[round((b+30)/10)][3],crash=i%3===0;
      const born=last-(crash?1:round(6+10*k)),age=t-born;
      if(age<0||age>30)continue;
      const r=section(f,b,born);
      if(!r.live||!r.width)continue;
      const speed=.92+2.6*random(seed+2),sway=1.63*(random(seed+3)-.52);
      const up=crash?1.47+1.3*k:.16+1.3*k;
      const a0=crash?r.tip-4:r.lip,z0=crash?1:r.lipZ;
      const from=f.world(a0,b);
      const close=dy*(a0+speed*age)+dx*(b+sway*age)>f.p.y-f.base.y+5;
      if((close && crash)!==front)continue;
      const width=(.5+1.45*random(seed+6))*(1-ease(age,6,26));
      const life=bell(age,-1,2,16,29)*(crash?1:unit(r.h/27));
      const tail=min(age,1.7+3.1*k)*(1-ease(age,9,21));
      if(!life||f.trace(from,f.world(a0+speed*age,b+sway*age)))continue;
      for(let j=0;j<=12;j++){
        const u=j/12,h=age-(1-u)*tail;
        const z=z0+up*h-.107*h*h;
        if(z<0)continue;
        const p=f.at(a0+speed*h,b+sway*h,z);
        const size=width*(.52+.75*u+.15*sin(j+.25*i));
        brush(p.x,p.y,size,u>.82?12:round(5+4*u+2*k),life*(.28+.66*u));
      }
    }
  }

  // A shallow fin climbs from each shoe. Its near edge passes OVER the
  // ankle. Both ends follow the current solved ankle, including the native
  // transition and compression against walls. Lifted knees shed their fins.
  function shoe(f,foot,z,far,amount,front){
    const {dx,dy,t}=f;
    if(amount<=.02)return;
    const size=far?.74:1,trail=(12+20*amount)*size;
    const p=f.local(foot);
    for(let i=-6;i<=trail;i++){
      const u=i/trail,h=unit(1-u)*unit(1+i/6);
      const flow=tex(grain,i*1.1+t*2,far?8:72);
      const height=amount*h*(4+flow*5)*size;
      const span=h*(3.2+flow*2);
      // The solved body can lean a toe beyond its collision circle.
      // Test the water at the ground under that toe, before projecting it.
      const side=(front?1:-1)*h*4;
      if(f.trace(f.p,{x:foot.x-dx*i-dy*side,y:foot.y+z-dy*i+dx*side}))continue;
      for(let j=0;j<=height+span;j++){
        const v=j/(height+span+.1);
        const x=p.x-dx*i-dy*(front?1:-1)*h*(2+2*v);
        const y=p.y-dy*i+(front?1.5:-1)*h+3-j+u*min(f.p.z,7);
        const tone=v>.76 ? (flow>.56?12:10):round(3+flow*3+v*3);
        brush(x,y,1,tone,amount*(front?.73:.57)*(1-ease(u,.19,1)));
      }
    }
  }
  function carve(f,front){
    const {t,p,q}=f;
    if(q.detached||t<22||t>=release)return;
    const j=A.performance.joints(p,q),pose=A.performance.frame(p,q).q;
    const s=bell(t,21,28,land-1,release);
    shoe(f,j.rf,p.z+pose[17],j.rf.y<j.lf.y,s,front);
    shoe(f,j.lf,p.z+pose[20],j.rf.y>=j.lf.y,s*(1-bell(t,24,28,31,35)),front);
    // The palm skims and lets go. A thin sheet peels away from the
    // fingers and widens down into the shoe's wake.
    const weight=bell(t,23,27,30,35);
    if(!weight)return;
    const hit=f.local(j.rh),heel=f.local(j.rf);
    for(let i=0;i<=26;i++){
      const u=i/26,spread=3+6*u;
      for(let k=-2;k<=2;k++){
        const b=k*spread/2;
        if((b*f.dx>0)!==front)continue;
        const x=lerp(hit.x,heel.x,u)-f.dx*16*u-f.dy*b*u;
        const y=lerp(hit.y,heel.y,u*u)-f.dy*16*u+f.dx*b*u+1.5*sin(4*u+k);
        if(f.trace(p,{x:x+f.x0,y:y+f.y0+p.z+lerp(pose[11],pose[17],u*u)}))continue;
        const v=tex(grain,14*u-t*2,k*18);
        brush(x,y,.6+1.2*v,k===2||v>.76?11:round(4+v*4),weight*(1-u*.64));
      }
    }
  }

  // A real shin splits the incoming sheet. The two sprays start at the
  // original hit, even if the target has already moved or hit a wall.
  function split(f,front,hit,actor,age){
    const fade=1-ease(age,7,24);
    if(fade<=0)return;
    const o=f.local(hit),p=f.local(A.projected(actor)),{dx,dy}=f;
    for(let j=0;j<13;j++){
      const k=hit.at*17+j*133,side=j%2?1:-1;
      const run=.21+random(k+2)*1.85,fan=side*(.37+random(k+3)*.95);
      if((dy*run+dx*fan>=0)!==front)continue;
      const rise=1.1+random(k+4)*1.98;
      for(let i=0;i<=14;i++){
        const u=i/14,part=(age+3)*lerp(ease(age,1,16),1,u);
        const z=(hit.z||0)+rise*part-.137*part*part;
        if(z<=0)continue;
        const x=lerp(p.x,o.x,u)+dx*(run*part-4)-dy*(fan*part+3*side);
        const y=lerp(p.y,o.y,u)+dy*(run*part-4)+dx*(fan*part+3*side)-z;
        brush(x,y,(1+random(k))*(1.47-.81*u),u>.78?12:round(4+6*u),fade*(.64+.33*u));
      }
    }
  }
  // Follow actual displacement through the float and the long low slide.
  // Clip the trailing shallow V behind a blocked body, and stop attaching
  // it immediately if a new reaction takes ownership.
  function drift(f,front,actor,age,travel){
    const {dx,dy}=f,p=f.local(A.projected(actor)),z=A.projected(actor).z;
    const rise=bell(age,-1,5,42,65),coast=bell(age,26,38,51,64);
    const extent=min(42,travel+9)*(1-.32*coast);
    for(let i=-9;i<=extent;i++){
      const u=i/extent,level=rise*ease(i,-10,-4)*(1-ease(u,.1,1));
      const lateral=level*(9+4*coast)+3*max(0,u);
      if(level<.025)continue;
      for(let j=-ceil(lateral);j<=lateral;j++){
        const a=abs(j)/lateral;
        if(a>1)continue;
        const x=p.x-dx*i-dy*j,y=p.y-dy*i+dx*j;
        if(f.trace(actor,{x:x+f.x0,y:y+f.y0}))continue;
        const flow=tex(grain,i*.57+age*1.6,j*2.3+actor.y);
        const froth=flow+.9*a+.38*coast>1.33;
        if(!front){
          put(round(x),round(y),froth?10:floor(2+5*flow),level*(froth?.81:.53));
          continue;
        }
        if(y<p.y-1||i>12)continue;
        const h=(z+4+4*flow)*level*(1-ease(i,0,13))*(1-.38*a);
        for(let k=0;k<=h;k++){
          const v=k/(h+.1);
          put(round(x),round(y-k),v>.78?round(8+flow*4):floor(3+4*flow+2*v),level*(.41+.45*v));
        }
      }
    }
  }
  function passengers(f,front,burst,glide){
    const {s,q,t}=f;
    const hits=q.live?q.hits || []:[{x:458,y:232,at:contact,targetId:s.targets[0]?.id}];
    for(const hit of hits){
      const age=t-hit.at;
      if(age<0||age>=study.response.span)continue;
      const actor=s.targets.find(a=>a.id===hit.targetId);
      if(!actor||actor.tags?.['tag:invulnerable'])continue;
      if(q.live && actor.reaction?.carry?.castId!==q.castId)continue;
      if(glide)drift(f,front,actor,age,max(0,(actor.x-hit.x)*f.dx+(actor.y-hit.y)*f.dy));
      if(burst)split(f,front,hit,actor,age);
    }
  }

  function draw(c,p,s,front,on){
    const {t}=s.sequence;
    if(t<=cue||t>=end)return;
    const f=frame(p,s);
    reset();
    const body=on('breaker-face'),foam=on('breaker-foam'),film=on('breaker-film');
    if(!front){
      if(on('breaker-pans'))pools(f);
      if(t>=25 && t<103 && (film||t<60 && (body||foam))){
        const rows=Array.from({length:71},(_,i)=>section(f,i-35,t));
        if(film)shoal(f,rows);
        if(t<60 && (body||foam))roller(f,rows,body,foam);
      }
    }
    if(on('breaker-shoes'))carve(f,front);
    if(on('breaker-spray')&&t>=32&&t<=86)spindrift(f,front);
    const burst=on('breaker-hit'),glide=on('breaker-carry');
    if(t>=contact && (burst||glide))passengers(f,front,burst,glide);
    c.save();
    try{print(c,f,!front && body && t>=27 && t<=58);}finally{c.restore();}
  }

  A.arts.breaker={
    id:'breaker',title:'掠水卷潮',kind:'combo',element:'E-03',tier:3,
    source:'Arena/samples/breaker.js',ready:1798403000003,
    idea:'横冲落脚，水洼在鞋边连成一片。屈膝一蹬，贴着浪腰掠过，压起的浪肩从一侧翻扣下来，把沿途的人托起，送到浅水里再滑一程。',
    scale:'水系三阶。先位移再引潮，掠过一段空地。落稳就能后撤、转向或接招，浪头仍沿原路冲开敌人。想留在原处推浪就单用引潮。',
    poseNote:'前脚钉住，另一膝从身下抢过。右手擦水，压低肩胯斜掠浪腰。前脚点地，屈膝刹住就能抽身，浪肩随后翻扣下来。',
    inputSources:[{key:1,branch:'rush',detail:'沉肩横冲，前脚落地接住冲势'},
      {key:2,ability:'tidecall',detail:'蹬水掠步，落稳可退，浪肩继续向前卷人'}],
    plan,study,poses,react,draw,
    layers:[
      {id:'breaker-face',name:'翻卷浪肩',at:43},
      {id:'breaker-pans',name:'浅洼连片',at:28},
      {id:'breaker-shoes',name:'擦水掠步',at:30},
      {id:'breaker-foam',name:'浪唇浮沫',at:44},
      {id:'breaker-spray',name:'飞沫回落',at:49},
      {id:'breaker-film',name:'浅滩水痕',at:62},
      {id:'breaker-hit',name:'撞膝分流',at:39},
      {id:'breaker-carry',name:'浮身送远',at:57}
    ]
  };
})();
