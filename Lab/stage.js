/* City block 07. Logical pixels, ground coordinates, positive Y towards camera.
   Cache paint() once. Draw all shadows, then depth-sort props with the actors. */
(() => {
  'use strict';
  const width = 800, height = 450;
  const bounds = { x: 36, y: 46, w: 728, h: 378 };
  const spawn = { x: 360, y: 232 };
  const sizes = { crate: [36, 27], barrier: [80, 14], post: [18, 15] };
  const fixtures = [
    ['crate', 162, 103], ['crate', 162, 130],
    ['barrier', 198, 143], ['barrier', 278, 143],
    ['crate', 555, 116], ['crate', 593, 101], ['crate', 593, 130],
    ['post', 225, 326], ['post', 303, 308], ['post', 381, 326],
    ['post', 459, 308], ['post', 537, 326], ['barrier', 607, 377]
  ];
  function layout() {
    return fixtures.map(([kind, x, y], i) => {
      const [w, h] = sizes[kind];
      return { id: 'city-' + (i + 1), kind, x, y, w, h };
    });
  }

  // Compact, hand-drawn shop signs and stencils, independent of installed fonts.
  const letters = {
    0:[14,17,17,17,17,17,14], 1:[4,12,4,4,4,4,14], 2:[30,1,1,14,16,16,31],
    3:[30,1,1,14,1,1,30], 4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14],
    9:[14,17,17,15,1,1,14], A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30],
    C:[15,16,16,16,16,16,15], D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31],
    F:[31,16,16,30,16,16,16], H:[17,17,17,31,17,17,17], I:[14,4,4,4,4,4,14],
    L:[16,16,16,16,16,16,31], M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17],
    O:[14,17,17,17,17,17,14], P:[30,17,17,30,16,16,16], R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4], X:[17,17,10,4,10,17,17], '+':[0,4,4,31,4,4,0]
  };
  const dark = '#0c1923', edge = '#172934', steel = '#46606b';
  function paint(ctx) {
    ctx.save();
    let seed = 4727;
    const rand = n => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor(seed * n / 4294967296);
    };
    function rect(x,y,w,h,color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w,h);
    }
    // Integer scan lines keep diagonal silhouettes crisp after nearest scaling.
    function poly(points, color) {
      let a = height, b = -1;
      for (let i=1; i<points.length; i+=2) {
        a=Math.min(a,points[i]); b=Math.max(b,points[i]);
      }
      ctx.fillStyle=color;
      for (let y=a; y<b; y++) {
        const hits=[];
        for(let i=0,j=points.length-2; i<points.length; j=i,i+=2) {
          const u=points[i+1], v=points[j+1];
          if ((u<=y && v>y) || (v<=y && u>y))
            hits.push(Math.round(points[i]+(y-u)*(points[j]-points[i])/(v-u)));
        }
        hits.sort((x,z)=>x-z);
        for (let i=1;i<hits.length;i+=2) ctx.fillRect(hits[i-1],y,hits[i]-hits[i-1],1);
      }
    }
    function sign(word,x,y,color,sx=1,sy=sx) {
      for (const ch of word) {
        const rows=letters[ch];
        if (rows) rows.forEach((row,j) => {
          for (let i=0;i<5;i++) if (row & (16>>i)) rect(x+i*sx,y+j*sy,sx,sy,color);
        });
        x+=sx*6;
      }
    }
    function light(x,y,w,h,color) {
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(w,h);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);
      g.addColorStop(1,color.slice(0,7)+'00');
      rect(-1,-1,2,2,g);
      ctx.restore();
    }
    function faded(x,y,w,h,color) {
      rect(x,y,w,h,color);
      for (let i=0,n=w*h/27; i<n; i++) {
        const u=rand(w), v=rand(h);
        rect(x+u,y+v,Math.min(w-u,1+rand(4)),1,'#20313c74');
      }
    }
    function stripes(x,y,w,h,base,ink) {
      rect(x,y,w,h,base);
      for(let j=0;j<h;j++) for(let k=-12;k<w;k+=12) {
        const left=k+Math.floor((h-j)*0.77);
        const lo=Math.max(0,left), hi=Math.min(w,left+6);
        if (hi>lo) rect(x+lo,y+j,hi-lo,1,ink);
      }
    }
    function arrow(x,y,dir,color) {
      poly([x-dir*22,y-3,x+dir*3,y-3,x-dir*2,y-11,x+dir*21,y,
        x-dir*2,y+11,x+dir*3,y+3,x-dir*22,y+3],color);
    }
    function puddle(x,y,w,h,tint) {
      // A broken double edge and reflected window slivers suggest shallow water.
      const end=x+w;
      poly([x,y+4,x+6,y+2,x+w*0.4,y+2,x+w*0.5,y,end-12,y,end-10,y+2,
        end,y+3,end-6,y+h-2,x+w*0.68,y+h-2,x+w*0.58,y+h,x+11,y+h,x+14,y+h-3], '#0e223643');
      rect(x+9,y+2,Math.floor(w*.27),1,'#a5dfe72f');
      rect(end-21,y+h-2,15,1,'#a5dfe72b');
      for(let i=0;i<w/3;i++) {
        const k=rand(4);
        rect(x+Math.floor(w*(.17+.18*k))+rand(7),y+2+rand(h-3),1+rand(6),1,tint);
      }
    }

    // Street, paving slabs, curb cuts and drainage.
    rect(0,0,width,height,'#2b3b47');
    light(451,220,469,266,'#78939e32');
    rect(0,114,800,48,'#43515e67');
    rect(0,293,800,54,'#44515c54');
    for (const y of [46,350]) {
      rect(0,y,800,74,'#384e58');
      for(let row=0;row<3;row++) {
        for(let x=-20*(row%2);x<800;x+=40) {
          const t=y+row*25;
          rect(x,t,39,24,['#50656e','#546870','#51656d','#55686f','#50636b'][rand(5)]);
          rect(x,t,39,1,'#91acb232');
          rect(x,t+1,1,22,'#b3c5bd18');
          if(!rand(4)) rect(x+rand(28),t+rand(21),4+rand(6),1,'#a8b9b528');
        }
      }
    }
    for (const y of [111,346]) {
      rect(0,y,800,7,'#1f333d');
      rect(0,y+(y===111?7:-2),800,2,'#121f2b54');
      for (let x=0;x<800;x+=20) {
        const cut= x===80||x===100||x===120||x===660||x===680||x===700;
        const caution=(x>34 && x<80)||(x>=720 && x<765)||(x>362 && x<435);
        const color=cut?'#697d80':caution?(x%40?'#293e43':'#c09350'):'#647982';
        rect(x,y,19,cut?5:4,color);
        rect(x,y,18,1,cut?'#8c9c97':'#b1c3bf70');
        if(cut) for(let j=0;j<5;j++) rect(x+j*4,y+1,1,3,'#465d66');
      }
      for (const x of [59,266,503,718]) {
        const t=y===111?118:340;
        rect(x,t,22,6,edge);
        rect(x,t+5,22,1,'#6f8484');
        for(let i=1;i<21;i+=3) rect(x+i,t+1,1,4,'#4b6067');
      }
    }
    for (const y of [166,291]) {
      for (let x=149;x<644;x+=64) faded(x,y,40,2,'#b8c7be67');
    }
    for (let x=146;x<663;x+=94) for (const y of [121,314]) {
      faded(x,y,2,23,'#c5d1c244');
      faded(x+2,y===121?143:314,8,1,'#c5d1c244');
    }
    for (const x of [84,670]) {
      for(let i=0;i<14;i++) faded(x,124+i*16,46,9,'#9cabac9e');
      faded(x===84?137:659,128,4,209,'#c2ccc47e');
      for(const t of [98,360]) {
        rect(x,t,46,7,'#be8b47a0');
        for(let u=1;u<46;u+=3) for(const v of [1,4]) rect(x+u,t+v,1,1,'#f0be70a4');
      }
    }
    // One measured straight. Seven major ticks, spaced by 80 logical pixels.
    faded(157,187,487,2,'#dda854b5');
    faded(157,191,487,1,'#e4a6478c');
    faded(157,268,487,2,'#dda854b5');
    for (let i=0;i<=24;i++) {
      const x=160+20*i, major=i%4===0;
      rect(x,major?181:185,major?2:1,major?6:2,'#d7ad659e');
      rect(x,270,major?2:1,major?6:3,'#dec283a8');
      if(major) sign(String(i*20).padStart(3,'0'),x-8,279,'#bdc6ada8');
    }
    arrow(187,230,-1,'#ddc39879');
    arrow(613,230,1,'#ddc39879');
    for (let i=0;i<3;i++) {
      const x=389+i*7;
      poly([x,147,x+5,147,x+10,155,x+5,163,x,163,x+5,155],'#d6b47f89');
    }
    sign('07',414,143,'#cec8ab9e',4,3);
    // Old patches, utility access and paired curved tyre marks.
    for (const [x,y,w,h] of [[132,202,86,9],[447,103,40,7],[314,311,97,14],[486,175,45,5],[644,251,30,7]]) {
      rect(x,y,w,h,'#14273929');
      rect(x+5,y+h,w-9,1,'#8da1a11f');
    }
    for(const [x,y] of [[272,212],[523,298],[612,81],[155,383]]) {
      for(let i=-8;i<=8;i++) {
        const n=Math.round(Math.sqrt(1-i*i/81)*12);
        rect(x-n,y+i,2*n,1,i===8?'#6f8184':'#21343e');
        if(Math.abs(i)<7) rect(x-n+2,y+i,2*n-4,1,'#3b505b');
      }
      for(let i=-5;i<7;i+=3) for(let j=-3;j<=3;j+=3) rect(x+i,y+j,2,1,'#1c3037');
    }
    for (const [x,y,w,dy] of [[137,299,188,-66],[530,178,229,79],[44,148,158,38]]) {
      for(let i=0;i<w;i++) {
        if(!rand(9)) continue;
        const u=i/w, t=y+Math.round(dy*u*u);
        for(const d of [0,19]) {
          rect(x+i,t+d,1,3,'#0c1a2a30');
          rect(x+i,t+d+4,1,1,'#14222d29');
        }
      }
    }
    for(let i=0;i<1480;i++) {
      const x=rand(800),y=46+rand(378);
      rect(x,y,1+rand(3),1,rand(2)?'#d2e4df14':'#0a192c28');
    }
    for (const [x,y,t] of [[140,170,1],[233,344,-1],[688,321,-1],[363,94,1],[44,388,-1],[633,175,1]]) {
      let u=x;
      for(let i=0;i<15;i++) {
        const n=1+rand(5);
        rect(u,y+i*t,n,1,'#0d182c65'); u+=n-1;
        if(i===8) rect(u-7,y+i*t,5,1,'#0d182c55');
      }
    }
    puddle(72,54,88,17,'#88faf84e');
    puddle(574,62,93,12,'#f5bb6b54');
    puddle(636,80,68,8,'#91ffe64c');
    puddle(149,302,53,9,'#8dc6cb3a');
    puddle(469,363,80,10,'#97dfdf3a');
    puddle(621,329,62,8,'#f9cd7f37');
    puddle(40,255,80,14,'#addafa35');
    // Directional shadows of the north awnings, service tower and cables.
    poly([0,46,800,46,800,84,623,84,597,71,512,71,490,60,387,60,407,70,276,70,
      253,59,217,59,259,80,110,80,178,114,131,114,218,157,152,157,0,81],'#0718284f');
    poly([0,82,134,149,92,149,127,167,90,167,126,185,67,185,0,152],'#061a2b40');
    rect(36,46,728,7,'#091a2955');
    rect(36,46,728,2,'#07152272');
    for(const x of [53,325,487,713]) {
      poly([x,46,x+8,46,x+42,63,x+34,63],'#05162557');
    }
    for (const [x,y] of [[34,132],[35,309],[35,393]]) {
      poly([x,y,x,y+3,x+103,y+54,x+103,y+51],'#0a15274e');
      poly([x+86,y+38,x+95,y+38,x+110,y+46,x+110,y+52,x+103,y+52,x+103,y+47],'#0a152744');
    }
    for (const d of [0,3,18]) for(let i=0;i<244;i++) {
      const y=343+d+Math.round(i*.19+12*Math.sin(i/76));
      rect(i+35,y,1,1,'#0a162334');
    }
    function vent(x,y,w,h) {
      rect(x+2,y+2,w,h,dark);
      rect(x,y,w,h,'#57727d');
      rect(x,y,w,1,'#81989a');
      rect(x+1,y+2,w-2,h-3,'#203543');
      for(let j=3;j<h-2;j+=3) rect(x+2,y+j,w-4,1,'#42606b');
      for(let i=8;i<w-4;i+=10) rect(x+i,y+2,1,h-3,'#283f4d');
    }
    function conduit(x,y,h) {
      rect(x+2,y,6,h,'#0b1926');
      rect(x,y,5,h,'#2c4552');
      rect(x,y,2,h,'#60818c');
      rect(x,y,1,h,'#83a6ac');
      for(let j=5;j<h-3;j+=22) {
        rect(x-1,y+j,7,4,edge); rect(x-1,y+j,6,1,'#7a8f92');
      }
    }
    function pier(x) {
      rect(x,0,12,46,dark);
      rect(x+1,0,8,41,'#2a414e');
      rect(x+1,0,1,40,'#60828c');
      rect(x+3,2,4,30,'#1c303c');
      rect(x,38,11,6,'#3c5260');
      rect(x,38,11,1,'#63818b');
      rect(x+2,31,6,3,'#b68c49');
      rect(x+2,35,6,1,'#e8bb6f');
    }
    function roller(x,w) {
      rect(x,0,w,46,dark);
      rect(x+2,3,w-4,39,'#2d4451');
      for(let j=4;j<42;j+=4) {
        rect(x+2,j,w-4,1,'#182b36');
        rect(x+2,j+1,w-4,1,'#3e5863');
      }
      rect(x+5,0,2,42,'#10233283');
      rect(x+w-9,0,2,42,'#10233283');
      rect(x+2,41,w-4,2,steel);
      rect(x+2,12,w-4,9,'#0d1a2f4f');
      rect(x+3,44,w-6,1,'#658389');
    }
    function shopGlass(x,y,w,h,warm,door) {
      rect(x,y,w,h,dark);
      rect(x+2,y+1,w-4,h-3,warm?'#77563b':'#1d4a56');
      const colors=warm?['#815f40','#b7814d','#dbad69','#efa65d','#7f6e4b']:
        ['#2d7080','#32788a','#4c9b9f','#47858b','#599999'];
      for(let i=4;i<w-8;i+=6) {
        const k=4+rand(11);
        rect(x+i,y+h-k-3,5,k,colors[rand(colors.length)]);
      }
      if(!door) {
        for(let j=6;j<h-3;j+=7) {
          rect(x+2,y+j,w-4,2,warm?'#533f36':'#223b46');
          for(let i=4;i<w-5;i+=3) {
            const z=1+rand(4);
            rect(x+i,y+j-z,2,z,colors[rand(colors.length)]);
          }
        }
      }
      poly([x+4,y+1,x+12,y+1,x+24,y+h-3,x+16,y+h-3],'#afecf12d');
      rect(x+3,y+2,w-6,1,warm?'#ffdb90':'#71d4c8');
      rect(x+2,y+h-4,w-4,2,edge);
      if(door) {
        const k=x+Math.floor(w/2);
        rect(k-2,y,4,h,dark); rect(k-1,y,1,h,steel);
        rect(k-4,y+10,1,6,'#a7bcad'); rect(k+3,y+10,1,6,'#a7bcad');
        rect(x+1,y+h-1,w-2,1,'#88a19b');
      }
    }
    function lamp(x,y,w,warm) {
      rect(x-2,y-2,w+4,6,dark);
      rect(x-1,y-2,w+2,1,steel);
      rect(x,y,w,2,warm?'#ffda7b':'#86f4db');
      rect(x+1,y,w-2,1,warm?'#fff2af':'#c6fff2');
      light(x+w/2,y,w+11,12,warm?'#ffbc5936':'#32e8db3a');
    }

    // North elevation. A street clinic, maintenance shutters, evacuation gate
    // and an all-night convenience store occupy the strip above the sidewalk.
    rect(0,0,800,46,dark);
    rect(34,0,183,43,'#223e49');
    for(let x=37;x<212;x+=22) rect(x,0,1,42,edge);
    for (const x of [52,81,153,182]) shopGlass(x,17,28,24,false,false);
    shopGlass(110,17,42,28,false,true);
    rect(46,0,166,17,'#102433');
    rect(48,0,162,14,'#225961');
    rect(49,0,1,14,'#5faaa9');
    rect(46,14,166,2,'#69969d');
    rect(48,16,162,1,'#8ed9cb');
    rect(49,17,160,4,'#131e2a82');
    rect(64,2,5,11,'#89f9d6'); rect(61,5,11,5,'#89f9d6');
    sign('CLINIC',85,4,'#ace8d7',2,1);
    rect(164,3,1,9,'#68afa7');
    sign('24H',177,4,'#64c6bb');
    lamp(121,15,20,false);
    rect(77,31,8,8,'#94b0a7'); rect(78,32,6,2,'#bc7555');
    rect(78,35,4,1,'#4c6770');
    pier(36); pier(210);
    roller(222,53);
    rect(222,0,52,12,'#1b2c38');
    rect(222,10,52,2,'#496572');
    sign('P',228,2,'#8ba8a9');
    rect(238,4,27,2,'#59727c');
    rect(275,0,43,46,'#243845');
    vent(280,3,29,15); vent(280,22,15,15);
    conduit(310,0,45);
    rect(301,22,6,14,'#47636c');
    rect(302,23,4,5,'#0e192a'); rect(303,24,2,2,'#ea7844');
    // Recessed, split steel door. Narrow guide lights and mechanical stops.
    for (const x of [328,403]) {
      roller(x,73);
      rect(x+7,19,59,9,dark);
      for(let i=10;i<61;i+=12) {
        rect(x+i,21,9,4,'#2b565e');
        rect(x+i,21,9,1,'#487981');
      }
      rect(x+6,30,60,1,'#647373');
      stripes(x+8,38,57,4,'#354550','#aa8045');
    }
    rect(317,0,170,15,'#0c1a26');
    rect(324,0,155,12,'#34454a');
    stripes(327,2,24,9,'#202f34','#ae7134');
    stripes(452,2,24,9,'#202f34','#ae7134');
    rect(351,0,101,13,'#19303d');
    sign('EVAC',358,3,'#e8b364',2,1);
    rect(409,2,2,9,'#6b6250');
    sign('07',419,3,'#efc886',2,1);
    rect(317,12,170,1,'#657881');
    pier(316); pier(476);
    lamp(334,14,17,true); lamp(451,14,17,true);
    for(const x of [319,479]) {
      rect(x,14,5,14,dark);
      rect(x+1,15,3,3,'#f47b40');
      rect(x+1,20,3,3,'#764a30');
      rect(x+1,24,3,3,'#20444a');
    }
    rect(488,0,49,46,'#1e3441');
    roller(492,29); conduit(526,0,44);
    rect(496,5,21,12,'#365260');
    sign('M',504,7,'#94c1bf');
    for(let x=550;x<715;x+=33) shopGlass(x,15,33,28,true,x===616);
    rect(545,0,175,16,'#1b3041');
    rect(545,0,175,3,'#cb7041');
    rect(545,3,175,2,'#f2ac55');
    rect(545,5,175,7,'#b6ba97');
    rect(545,12,175,2,'#41968e');
    rect(546,14,173,1,'#73e0c3');
    rect(609,0,50,15,'#132b32');
    sign('24H',617,4,'#ffce73',2,1);
    for(let i=0;i<3;i++) poly([561+i*9,5,567+i*9,5,562+i*9,12,556+i*9,12],'#b46036');
    lamp(621,15,21,true);
    pier(537); pier(715);
    // Vending recess, condenser and risers.
    rect(729,13,23,32,'#843d32');
    rect(730,12,21,1,'#d48557');
    rect(731,15,19,13,'#ffd994');
    for(let j=0;j<2;j++) for(let i=0;i<5;i++) rect(732+i*4,16+j*6,2,4,j?'#658587':'#c5844d');
    rect(743,30,7,6,edge); rect(744,31,4,1,'#82e5bf');
    rect(733,39,15,3,'#392b2b'); conduit(755,0,46);
    // Reflected shop light spills onto the damp slabs.
    light(126,45,110,58,'#3ad2cb32'); light(630,43,112,62,'#fcac4e2f');
    for (const x of [342,459]) light(x,41,34,45,'#fd933326');
    for(const x of [54,114,171,553,619,680]) {
      poly([x,46,x+25,46,x+36,77,x+6,77], x<200?'#61eeea0e':'#ffca740e');
    }
    // Cross-street ends. The last metal rail follows the exact play boundary.
    function fan(x,y) {
      rect(x+3,y+3,22,21,'#0b1621');
      rect(x,y,22,21,'#385462');
      rect(x,y,22,1,'#83a3ac'); rect(x,y,1,20,'#607e89');
      for(let i=-8;i<=8;i++) {
        const n=Math.round(Math.sqrt(81-i*i));
        rect(x+11-n,y+10+i,2*n,1,'#112634');
      }
      for(let j=0;j<4;j++) {
        ctx.save(); ctx.translate(x+11,y+10); ctx.rotate(j*Math.PI/2);
        rect(1,-1,5,2,'#42606b'); rect(4,-3,3,3,'#486571');
        ctx.restore();
      }
      for(let i=-6;i<=6;i+=3) rect(x+5,y+10+i,12,1,'#87aaac44');
      rect(x+9,y+8,4,4,'#617d85');
    }
    function gateEnd() {
      rect(0,0,36,122,dark); rect(0,343,36,82,dark);
      for (const top of [0,349]) {
        rect(0,top,30,76,'#243a48');
        rect(27,top,5,76,'#496572');
        rect(28,top,1,76,'#6a8f9a');
        rect(32,top,2,76,'#0b1421');
        for(let j=0;j<76;j+=12) rect(0,top+j,27,1,'#172c3b');
      }
      fan(2,7); fan(2,34); conduit(3,58,50);
      vent(0,357,22,24); vent(2,388,21,16);
      // Two layers of wire mesh and a continuous reflective barrier.
      rect(0,119,36,224,'#04162367');
      rect(26,116,10,231,'#0d1c2a');
      for(let i=0;i<217;i+=4) {
        rect(22,123+i,4,2,steel);
        for(let j=0;j<4;j++) {
          rect(24+j,123+i+j,1,1,'#688492');
          rect(27-j,123+i+j,1,1,'#2b4c5a');
        }
      }
      rect(28,119,4,227,'#425c67');
      rect(30,119,1,227,'#86a8a7');
      rect(33,119,1,227,'#3e5763');
      for (let j=121;j<336;j+=17) {
        rect(28,j,4,7,'#ac7443'); rect(28,j,2,7,'#e0a655');
      }
      for(let j=115;j<=339;j+=56) {
        rect(22,j,14,12,dark); rect(23,j,11,9,'#415b63');
        rect(23,j,11,2,'#85a3a1'); rect(25,j+4,7,4,'#17293a');
        rect(26,j+4,5,2,'#ff9651'); light(28,j+5,13,12,'#fc753943');
      }
      for(let j=132;j<330;j+=87) faded(0,j,18,2,'#a5b3b455');
    }
    gateEnd();
    ctx.save(); ctx.translate(800,0); ctx.scale(-1,1); gateEnd(); ctx.restore();
    // The nose of a response vehicle is parked beyond the west barrier.
    rect(0,196,21,71,'#091622');
    for (const j of [196,248]) {
      rect(1,j,12,9,dark); rect(1,j+1,12,2,'#3d5056');
    }
    rect(0,200,19,51,'#859294');
    rect(0,201,15,48,'#b1b9ab');
    rect(0,202,14,3,'#dfd9b8');
    rect(0,246,17,5,'#4b6269');
    rect(0,224,19,6,'#bc633d');
    poly([0,206,5,210,5,241,0,245],edge);
    rect(14,207,5,9,'#fed78b'); rect(14,235,5,9,'#fed78b');
    rect(18,216,4,19,dark); rect(20,220,1,10,steel);
    for (const j of [211,239]) {
      poly([18,j-2,95,j-13,95,j+11,18,j+2],'#f7d8980c');
      light(29,j,63,18,'#ffcd703f');
    }
    // Checkpoint booth on the opposite pavement.
    rect(778,159,22,95,dark); rect(780,160,20,84,'#364c58');
    rect(780,167,20,61,'#62828a'); rect(781,168,19,58,'#1d3440');
    for(let i=0;i<4;i++) {
      rect(783,170+i*14,17,12,'#337375');
      rect(783,170+i*14,2,12,'#4ca3a2');
    }
    rect(779,157,21,6,'#6c868c'); rect(779,157,21,1,'#94b5ba');
    rect(781,229,19,2,'#73e3ce'); stripes(782,236,18,6,edge,'#bd8549');
    vent(779,278,25,37); conduit(786,309,40);
    // Lower roofs and mechanical deck. Only their edges enter the view.
    rect(0,424,800,26,dark);
    for(const [x,w] of [[0,135],[135,154],[289,186],[475,125],[600,200]]) {
      rect(x+1,425,w-3,25,'#2a414f');
      rect(x+1,425,w-3,4,'#587280'); rect(x+1,425,w-3,1,'#8ea6ac');
      rect(x+1,429,w-3,3,'#152835');
      rect(x+2,431,2,19,'#49616a');
      for(let i=7;i<w-6;i+=14) {
        rect(x+i,431,1,19,'#354f5d'); rect(x+i,426,2,1,'#293842');
      }
    }
    for (const x of [48,74,508,534,560,718]) fan(x,430);
    for(const x of [159,172,185,198,430,443,681]) {
      rect(x,431,11,19,dark); rect(x+1,431,8,19,'#526977');
      rect(x+2,432,3,18,'#728995'); rect(x,436,10,2,'#1c3343');
      rect(x,441,10,2,'#1c3343');
    }
    for(let i=0;i<3;i++) {
      const j=432+i*7;
      rect(231,j,162,6,dark); rect(231,j,162,4,steel); rect(231,j,162,1,'#7b939c');
      rect(243,j+1,12,2,'#c4864d');
    }
    for(const x of [226,261,328,387]) conduit(x,430,20);
    for(const x of [109,400,607,755]) vent(x,433,25,20);
    for (const x of [149,461,659]) {
      rect(x,434,17,17,'#172a35'); rect(x+1,435,15,14,'#3d5965');
      stripes(x+2,437,13,6,'#233443','#b88047');
    }
    // Street trees are entirely outside the solver rectangle. The branches
    // project into it only as shadows and a few windblown leaves.
    function tree(x,y,r) {
      const clumps=[];
      for(let j=0;j<34;j++) {
        const a=rand(628)/100, d=rand(r);
        clumps.push([Math.round(Math.sin(a)*d),Math.round(Math.cos(a)*d*1.24),3+rand(7)]);
      }
      // A single broken canopy silhouette avoids dark stacks of translucent
      // leaves over the curb and keeps the foreground parapet unshadowed.
      if(x<400) for(let j=-r;j<=r && y+29+j<bounds.y+bounds.h;j++) {
        const half=Math.floor(Math.sqrt(r*r-j*j)*1.32);
        const left=x+57+Math.round(j*.6)-half;
        if(half>3) rect(left+(j&3),y+29+j,2*half-(j&3),1,'#071a2b3a');
        if(j%5) rect(left+2*half+((j+42)%7),y+29+j,2+(j&3),1,'#0a1a2935');
      }
      for (let k=0;k<35;k++) {
        const i=x+rand(85)*(x>400?-1:1), j=y+rand(73)-13;
        rect(i,j,2+rand(2),1,rand(2)?'#8d854d99':'#243f39b4');
        rect(i+2,j-1,2,1,'#e2c66657');
      }
      const greens=['#102e34','#153e41','#1c4e4b','#275e53','#3d7866','#5d9276'];
      for(let pass=0;pass<2;pass++) for(const [u,v,n] of clumps) {
        const k=x+u,t=y+v;
        if(!pass) {
          rect(k-n,t-n+1,2*n+1,2*n,greens[0]);
          rect(k-n-2,t-n+4,2*n+5,2*n-6,greens[0]);
          continue;
        }
        const i=Math.min(3,1+rand(2)+(v<0?1:0));
        rect(k-n+1,t-n+1,2*n-2,2*n-2,greens[i]);
        rect(k-n,t-n+3,2*n,Math.max(1,2*n-7),greens[i]);
        for(let j=0;j<6;j++) {
          const s=k-n+rand(2*n),h=t-n+rand(n);
          rect(s,h,3,2,greens[i+1]); rect(s+2,h-1,2,1,greens[i+2]);
        }
      }
    }
    tree(1,82,22); tree(798,89,20); tree(-4,396,25); tree(804,377,26);
    // Tied electrical lines and cable clips along the foreground cornice.
    for(const [x,n,sag] of [[4,98,10],[264,142,13],[644,151,8]]) {
      for(let j=0;j<3;j++) for(let i=0;i<n;i++) {
        const y=429+Math.floor((sag+j*2)*Math.sin(Math.PI*i/n));
        rect(x+i,y,1,1,j===1?'#375362':'#0b1721');
        if(i>8 && i<n-7 && i%39===1) rect(x+i,y,2,3,dark);
      }
      for(const q of [x,x+n-3]) {
        rect(q,425,5,6,dark); rect(q+1,426,2,3,steel);
      }
    }
    // Edge falloff, work lights and reflected amber on the crossing.
    const shade=ctx.createRadialGradient(400,218,92,400,218,449);
    shade.addColorStop(0,'#00172800'); shade.addColorStop(.69,'#0717311b');
    shade.addColorStop(1,'#03122566'); rect(0,0,800,450,shade);
    light(380,221,297,170,'#acc5b610');
    light(107,41,116,83,'#41ded530'); light(640,32,109,70,'#ffc45a2b');
    for(const [x,y,warm] of [[22,134,false],[23,327,true],[765,133,true],[765,327,false]]) {
      rect(x,y-12,10,11,dark); rect(x+2,y-11,5,10,steel);
      lamp(x-2,y,14,warm);
      light(x+8,y,87,106,warm?'#ffbd5a30':'#50ebdd32');
      light(x+6,y,35,25,warm?'#ffbd5a46':'#50ebdd45');
    }
    for(const x of [113,291,477,693]) {
      lamp(x,428,18,false);
      light(x+7,421,70,42,'#3be6e32b');
    }
    ctx.restore();
  }
  function shadow(ctx,p) {
    ctx.save();
    const x=Math.round(p.x), y=Math.round(p.y), w=p.w, h=p.h;
    const d=p.kind==='crate'?14:p.kind==='post'?10:8;
    ctx.fillStyle='#06152364';
    const endX=bounds.x+bounds.w, endY=bounds.y+bounds.h;
    for(let j=0;j<d+h && y+j<endY;j++) {
      const left=x+Math.max(0,j-h)*2, right=Math.min(endX,x+w+Math.min(j,d)*2);
      if(right>left) ctx.fillRect(left,y+j,right-left,1);
    }
    ctx.fillStyle='#08172254';
    const startX=Math.max(bounds.x,x-1);
    ctx.fillRect(startX,y+2,Math.min(x+w+4,endX)-startX,Math.min(h+1,endY-y-2));
    ctx.fillStyle='#06111d95';
    ctx.fillRect(x+1,y+h-1,Math.min(w,endX-x-1),Math.min(2,endY-y-h+1));
    ctx.restore();
  }

  function drawProp(ctx,p) {
    ctx.save();
    const {w,h,kind}=p;
    // The base ends at y+h. All vertical projection is above that edge.
    ctx.translate(Math.round(p.x),Math.round(p.y));
    const r=(x,y,w,h,color)=>{
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,h);
    };
    if(kind==='crate') {
      const t=-17, f=h+t;
      r(0,t,w,h-t,dark);
      r(1,t+1,w-2,h-1,'#64808a');
      r(1,t+1,w-2,2,'#95bbbf');
      r(2,t+3,w-4,1,'#7b9ba1');
      r(1,t+2,2,h-3,'#83a9aa');
      r(4,t+5,w-8,h-9,'#344f5b');
      r(5,t+6,w-10,h-11,'#45616b');
      r(6,t+7,w-12,h-14,'#526e76');
      r(5,f-5,w-10,1,'#7e9999');
      r(1,f,w-2,16,'#253d49');
      r(2,f,w-4,1,'#809ca1');
      r(3,f+4,w-6,10,'#132b38');
      r(4,f+5,w-8,8,'#304a54');
      for(const i of [4,w-9]) {
        r(i,t+1,5,h-1,'#284251');
        r(i+1,t+1,3,h-1,'#799399');
        r(i+1,t+1,1,h-1,'#a4c5c3');
        r(i,f,5,16,'#192b38');
        r(i+1,f,3,15,'#3b5360');
        r(i+1,f+2,3,4,'#8ea9a9');
        r(i+1,f+7,3,1,'#9c6c42');
        r(i+1,f+12,3,1,'#577782');
      }
      for(const i of [0,w-4]) {
        r(i,t,4,4,edge); r(i+1,t,2,2,'#6d919c');
        r(i,f-3,4,4,edge); r(i+1,f-3,2,2,'#8ca7a3');
        r(i,h-4,4,4,dark);
      }
      r(10,t+2,w-20,2,'#e1a047');
      r(13,t+10,9,5,'#aec3b8');
      r(14,t+11,1,3,'#526b70');
      r(16,t+11,4,1,'#526b70');
      r(16,t+13,2,1,'#526b70');
      r(13,f+1,10,4,dark); r(14,f+1,8,1,'#819694');
      r(11,f+8,5,3,'#d6a152'); r(17,f+8,1,3,'#d6a152');
    } else if(kind==='barrier') {
      r(0,-12,w,h+12,dark);
      r(1,-11,w-2,10,'#566974');
      r(2,-11,w-4,1,'#92adb0');
      r(2,-9,w-4,4,'#829799');
      r(2,-8,w-4,1,'#a0aeaa');
      r(1,-5,w-2,3,'#394c50');
      r(2,-3,w-4,1,'#d9b882');
      r(2,-2,w-4,9,'#e4a440');
      ctx.fillStyle='#1e3039';
      for(let i=3;i<w-10;i+=12) for(let j=0;j<9;j++) {
        const start=i+6-Math.floor(j*0.75);
        ctx.fillRect(start,j-2,Math.min(6,w-2-start),1);
      }
      r(1,7,w-2,2,'#364b55'); r(2,9,w-4,3,'#677778');
      r(2,9,w-4,1,'#a4b3a6'); r(2,12,w-4,1,'#384d57');
      for(const a of [1,w-8]) {
        r(a,-7,7,3,'#394d54'); r(a+1,-7,4,2,'#f6cb7b');
        r(a,10,7,3,'#344a54'); r(a+2,11,3,1,dark);
      }
      r(21,0,4,1,'#a37d4a'); r(49,4,2,1,'#917954');
    } else if(kind==='post') {
      const x=Math.floor(w/2)-5;
      r(0,0,w,h,dark); r(1,1,w-2,h-2,'#48616a');
      r(1,1,w-2,1,'#8ea6aa'); r(1,h-3,w-2,2,'#263b46');
      r(2,3,w-4,h-7,'#1b2d39');
      r(x-1,-14,12,23,dark); r(x,-16,10,26,dark);
      r(x,-12,10,19,'#c66c36'); r(x,-12,3,18,'#f19b47');
      r(x+8,-11,2,18,'#974828'); r(x,-10,10,4,'#ebdfbd');
      r(x+7,-10,3,4,'#939d95'); r(x+1,-5,1,10,'#ffc45d');
      r(x,-2,10,2,'#ffca83'); r(x,-15,10,4,'#d78331');
      r(x+1,-16,8,3,'#ffcb72'); r(x+2,-15,6,2,'#ffe3a0');
      r(x,6,10,2,'#754531'); r(2,h-5,1,1,'#94a6a0'); r(w-3,h-5,1,1,'#94a6a0');
    }
    ctx.restore();
  }
  globalThis.Stage = { width, height, bounds, spawn, sizes, layout, paint, drawProp, shadow };
})();
