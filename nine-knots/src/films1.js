// Films of chapter 1: FILMS.opening, FILMS.arrive, FILMS.wrecksinger, FILMS.memory1. Drawn with CINE; see the notes at the top of cine.js.
(()=>{
'use strict';
const{B,Buf,Strand,sp,C,R,mix,tn,by,bl,KIT,FACE,face,head,bust,backHead,backBody,light,grade,reid,actor,runner,hand,bind,shears,fist,cyl,lock,curls,band,cloth,cam,film,letterbox,on2,pop,key,pow3,talk,set,still:S_,sky,moon,ground,ship,ribs,drift,mist,kelp,haze,house,planks,bokeh,fray,undo,streaks,rain,motes,breath,drip,lamp,tone,cord,knot,pn,logo,INK,WHITE,THR,SKY,FOG,SAND,WD,BONE,DRK,SAIL,RUST,TEAL,GOLD,PLUM,NAVY}=CINE,F=B(),_=CINE;
// a closed hand with the thread wound round its wrist; gives back the point where the line to the other person starts
const tied=(b,w,x,y,s,r,f,t)=>{const K=KIT(w);let p;b.at(x,y,s,r,f,()=>{fist(b,K.skin,K.coat);p=b.pt(-14,14)});bind(b,{x,y,s,r,flip:f<0},t);return p};
// both hands and the one line between them
const pair=(b,x0,x1,y,s,t,o={})=>{const g=o.sag===undefined?14:o.sag,a=tied(b,'rowan',x0,y,s,-.55,1,t),c=tied(b,'wren',x1,y+(o.dy||0),s,.55,-1,t);cord(b,[a,[lerp(a[0],c[0],.3),lerp(a[1],c[1],.3)+g*.85],[lerp(a[0],c[0],.7),lerp(a[1],c[1],.7)+g*.85],c],1.7,t,{pulse:(t*.6)%1});knot(b,(a[0]+c[0])/2,(a[1]+c[1])/2+g,4);return[(a[0]+c[0])/2,(a[1]+c[1])/2+g]};Object.assign(CINE,{tied,pair});
// 1. wide: the empty sea
function shot1(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),e=ease(t/D*.96+.02),k=t/D,T=on2(t);b.clear();
 b.spr(S_('s1sky',b=>moon(sky(b,162,{mx:318,my:84,mr:25,stars:190}),318,84,25)),0,-6+round(-e*3));
 const h=146+round(e*3);
 b.spr(S_('s1far',b=>{b.at(330,30,.2,.1,1,()=>ship(b,{seed:7,wound:0}));b.at(86,34,.16,-.1,-1,()=>ship(b,{seed:9,wound:0}));haze(b,SKY[4],.62);
  for(let i=0;i<26;i++){const x=196+i*3.2+hash(i,1)*2,y=8+hash(i,2)*7;b.ln(x,y+5,x+(hash(i,3)-.5)*3,42,SKY[3]);b.box(x-2,y,5,6,SKY[3]);if(hash(i,4)>.35)b.dot(x,y+3,C(hash(i,5)>.5?'#f9d667':'#e6a93a'))}return b},480,44),round(-e*3)-14,h-38);
 b.spr(S_('s1gnd',b=>ground(b,0,{mx:336,cx:250,seed:3,pool:.53}),500,130),-10-round(e*4),h);
 for(let i=0;i<40;i++){const x=318+(hash(i,3)-.5)*(24+hash(i,4)*60),y=h+6+hash(i,4)*90;if(sin(t*3+i*2.4)>.72)b.ln(x-2,y,x+2,y,SKY[8])}
 mist(b,h-26,h+14,t,1.1,FOG[4],0,7);
 b.spr(S_('s1ship',b=>{b.at(128,144,.98,-.15,1,()=>ship(b,{seed:2,lamp:0}));haze(b,SKY[2],.3);b.rim([1],1,0,SKY[7],.55);b.rim([1],0,-1,SKY[7],.35);drift(b,128,192,118,15,3);return b},270,220),-14-round(e*20),h-128);
 b.spr(S_('s1ribs',b=>{const A=[[40,112,54,1],[70,120,70,1],[108,132,92,1],[158,150,122,1]],B=[[92,106,52,-1],[132,112,66,-1],[182,122,88,-1],[246,138,118,-1]];ribs(b,A.map(a=>[a[0]+30,a[1]-6,a[2],-a[3]]));haze(b,SKY[3],.35);ribs(b,B.map(a=>[a[0]+24,a[1]+16,a[2],a[3]]));tone(b,SKY[3],.16);[[66,106,14],[100,114,18],[140,126,22],[188,146,30],[118,122,14],[158,128,18],[206,139,24]].forEach((q,i)=>drift(b,q[0],q[1],q[2],5,i));return b},300,180),236+round(e*26),h-64+round(e*3));
 // the two sleepers, and the one red line in the world
 const px=226,py=h+44+round(e*5),gl=clamp((t-1.6)/1.2)*(.75+.25*sin(t*3.2));
 for(const d of[-1,1])b.ell(px+d*42,py+5,38,4,(u,v,X,Y)=>by(X,Y)<.8?SAND[0]:0);const lie=(w,d)=>actor(b,w,{x:px+d*72,y:py+d,s:.62,r:-d*PI/2,flip:d<0,t:0,open:0,wind:.05,mood:'calm',legs:[[.05,.1],[-.12,.2]],arms:[[2.75+.03*sin(T*2),.25],[-.1,.3]]}),LH=lie('rowan',-1),LN=lie('wren',1);grade(b,[1,2,3,4,5,11,12,13,14],SKY[2],.16);b.rim([1,2,3,4,5,11,12,13,14],0,-1,SKY[7],.5);
 // foreground frame
 const fg=S_('s1fg',b=>{const f=(u,v,X,Y)=>tn(DRK,.42-(v-40)*.004+(noise(u*.09,v*.12,4)-.5)*.5,X,Y,.6);b.fill(sp([[0,64,1],[26,52],[52,66],[88,58],[120,82],[170,92],[210,110,1],[0,110,1]]),f);b.fill(sp([[330,110,1],[372,92],[410,84],[440,66],[474,60],[520,44],[560,52,1],[560,110,1]]),f);b.rim([1],0,-1,SKY[5],.7);
  // a sunk anchor
  b.at(70,40,1,.42,1,()=>{const m=(u,v,X,Y)=>tn(DRK,.62+(noise(u*.3,v*.3)-.5)*.4,X,Y);b.tube([[0,30],[0,-34]],2.6,2.2,m,2);b.tube([[-26,6],[-20,24],[0,33],[20,24],[26,6]],1.6,1.6,m,5);b.fill([[-32,10],[-25,-3],[-19,11]],m);b.fill([[32,10],[25,-3],[19,11]],m);b.tube([[-14,-24],[14,-24]],1.8,1.8,m,2);b.ell(0,-39,5.5,5.5,m);b.ell(0,-39,2.8,2.8,0)});b.rim([1],1,0,SKY[6],.5);return b},560,110);
 b.spr(fg,-30-round(e*26),166+round(e*12));kelp(b,18-e*30,262,74,t,DRK,3.6);kelp(b,38-e*32,268,48,t+2,DRK,3);kelp(b,462+e*24,262,86,t+1,DRK,4);
 b.put(g);
 if(gl>0){thread(g,...LH.near,...LN.near,t,4);glow(g,px+2,py+3,5+gl*8,P.red[2],gl*.8);if(sin(t*3.2)>.6){px_(g,px+2,py+2,P.red[5]);rect(g,px-2,py+3,9,1,P.red[4]);rect(g,px+2,py-1,1,9,P.red[4])}}
}
const px_=(g,x,y,c)=>rect(g,x,y,1,1,c);

// 2. extreme close-up: the hand
function shot2(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t);b.clear();
 // twitch (index, then all), hold, then a slow curl that drags lines in the sand
 const tw=(i)=>.22*Math.exp(-pow3(abs(T-.75-i*.05)*7))+.28*Math.exp(-pow3(abs(T-1.1)*6)),cu=ease(seg(T,1.7,2.75)),dx=-round(t*4),pu=(t*.55)%1.25,hum=.55+.3*sin(t*3)+.35*cu;
 b.spr(S_('s2sand',b=>{b.px((x,y)=>{const n=noise(x*.02+y*.012,y*.05,60)*.6+noise(x*.06,y*.13,61)*.4,p=n+(y<70?(70-y)*.006:0)-(x<200?.06:0);if(p>.69){if(p<.703)return SAND[4];return tn(SKY,.24+(p-.69)*1.4+.45*Math.exp(-hypot((x-380)/34,(y-50)/13))*(hash(x>>2,y)>.35?1:.3),x,y,.8)}
   let q=.4+(noise(x*.03,y*.09,62)-.5)*.3+sin(y*.32+noise(x*.02,y*.03,63)*9)*.06+(x-240)*.0002;if(p>.63)q-=.13;const h=hash(x,y,64);if(h>.985)q+=.24;else if(h<.03)q-=.15;const c=hash(x>>1,y>>1,65);if(c>.992)return SAND[6];return tn(SAND,q,x,y,.7)});
   // shell and starfish
   b.at(414,176,1.5,.4,1,()=>{for(let i=0;i<5;i++){const a=i/5*TAU;b.fill(new Strand([[0,0],[cos(a)*11,sin(a)*11],[cos(a+.15)*19,sin(a+.15)*19]],u=>5*(1-u*.8),4).c.length?[]:[],0);new Strand([[0,0],[cos(a)*11,sin(a)*11],[cos(a+.15)*19,sin(a+.15)*19]],u=>6.2*(1-u*.75),4).strip(b,-1,1,0,1,WD[0]);const s=new Strand([[0,0],[cos(a)*11,sin(a)*11],[cos(a+.15)*18,sin(a+.15)*18]],u=>5.2*(1-u*.8),4);s.strip(b,-1,1,0,1,(u,v,X,Y)=>tn(GOLD,.36+(noise(u*.5,v*.5)-.5)*.3,X,Y));s.strip(b,-.8,-.2,0,.9,GOLD[2]);for(let k=1;k<5;k++)b.dot(cos(a)*k*3.6,sin(a)*k*3.6,GOLD[3])}});
   b.at(92,66,1,-.5,1,()=>{for(let i=-4;i<=4;i++)b.fill([[0,12],[i*4.4-2.6,-12+abs(i)*1.6],[i*4.4+2.6,-12+abs(i)*1.6]],i&1?BONE[2]:BONE[3]);b.ell(0,12,4,2.4,BONE[2])});return b},520,H),dx-10,0);
 b.push(dx,0);
 // geometry
 const sk=HC.skin,cam=[[252,172,[1,.10],.98],[266,150,[1,-.03],1.1],[260,128,[1,-.14],1.0],[244,110,[1,-.27],.76]],lift=cu*9;
 const fin=cam.map(([x,y,d,l],i)=>{const c=clamp(tw(i)*(i===0?1.4:.8)+cu*(1-.06*i)+.12),L=[40*l,28*l,20*l],K=[x-cu*4,y-lift*.8],p=[K[0]+d[0]*L[0]*(1-.2*c),K[1]+d[1]*L[0]-13*c],q=[p[0]+d[0]*L[1]*(1-.62*c),p[1]+d[1]*L[1]+9*c],r=[q[0]+d[0]*L[2]*(1-.82*c),q[1]+d[1]*L[2]+10*c];return{K,p,q,r,c,d,w:[12.5,12.8,12,10][i]}});
 // furrows and pushed-up sand, then contact shadow
 b.ID=0;fin.forEach(({r,d,c,w},i)=>{const far=cam[i][0]+88*cam[i][3];for(let k=-1;k<=1;k++){b.tube([[r[0]+4,r[1]+5+k*4],[lerp(r[0],far,.5),cam[i][1]+d[1]*60+6+k*4],[max(far,r[0]+5),cam[i][1]+d[1]*88+5+k*3]],1.7,.5,k?SAND[1]:SAND[0],4)}});
 b.fill(sp([[-20,214],[60,196],[150,186],[230,204],[300,196],[372-cu*46,176],[360-cu*46,150],[330,128],[250,130],[120,150],[-20,180]]),(u,v,X,Y)=>noise(u*.1,v*.2)*.2+by(X,Y)*.1<.24-abs(v-172)*.001?SAND[0]:SAND[1]);
 // thread lying in loops toward the right, nine knots along it; behind the hand first
 const run=[[158,190],[186,216],[238,222],[290,205],[330,214],[372,226],[420,214],[462,196],[520,206]],rs=cord(b,run,2.1,t,{pulse:pu});
 // forearm and cuff
 b.ID=1;cyl(b,[[-30,186],[60,164],[128,150-lift*.3],[176,146-lift*.7]],u=>u<.6?27-u*8:22.2+(u-.6)*14,sk,{side:1,f:(u,v)=>(noise(u*.06,v*.2,3)-.5)*.14});
 // fingers from the far side to the near side
 [3,2,1,0].forEach(i=>{const f=fin[i],w=f.w;const P_=[[f.K[0]-7,f.K[1]],f.p,f.q,f.r];b.ID=1;cyl(b,P_,u=>w*(1-.26*u)*(1+.07*cos(u*PI*6))*(u>.93?.86:1),sk,{n:7,f:(u,v)=>(noise(u*.12,v*.12,7+i)-.5)*.1-.14*f.c*bl(u,v,f.q[0]+3,f.q[1]+4,12,12)});b.ell(f.r[0]-1,f.r[1],w*.66,w*.62,(u,v,X,Y)=>tn(sk,.58-(v-f.r[1])*.03,X,Y));
  // joint creases and nail
  b.curve([[f.p[0]-3,f.p[1]-w*.55],[f.p[0]-1,f.p[1]-w*.1],[f.p[0]-3,f.p[1]+w*.4]],sk[2],4);b.curve([[f.p[0]+2,f.p[1]-w*.5],[f.p[0]+4,f.p[1]-w*.1]],sk[2],4);b.ell(f.p[0]-1,f.p[1]-w*.48,w*.42,w*.2,sk[5]);b.curve([[f.q[0],f.q[1]-w*.5],[f.q[0]+2,f.q[1]]],sk[2],4);
  const a=atan2(f.r[1]-f.q[1],f.r[0]-f.q[0]),nx=f.r[0]+cos(a)*w*.08,ny=f.r[1]+sin(a)*w*.08-w*.2;b.ell(nx,ny,w*.5,w*.36,sk[1],a);b.ell(nx,ny,w*.42,w*.29,sk[4],a);b.ell(nx-1,ny-1.4,w*.2,w*.1,sk[5],a)});
 // back of the hand, over the finger roots, with a dome at each knuckle
 const kn=fin.map(f=>f.K),pal=sp([[168,120-lift*.6],[206,104-lift],[kn[3][0]-4,kn[3][1]-9],[kn[2][0]-1,kn[2][1]-4],[kn[1][0]-1,kn[1][1]],[kn[0][0]-3,kn[0][1]+11],[214,190-lift*.5],[172,176-lift*.4]]);const skf=(u,v,X,Y)=>{let q=.62-(v-146+lift)*.0062+(noise(u*.09,v*.09,5)-.5)*.1;kn.forEach(([x,y],i)=>{q+=.17*bl(u,v,x-4,y-4,13,9)-.13*bl(u,v,x-30,y+9-i*2,26,5)});q-=.2*bl(u,v,196,184,40,16);for(let i=0;i<4;i++){const a=kn[i];const k=(u-190)/(a[0]-190);if(k>0&&k<.9&&abs(v-lerp(146-lift*.6,a[1],k))<1.3)q+=.07}return tn(sk,q,X,Y,.6)};
 kn.forEach(([x,y],i)=>b.tube([[x+3,y-fin[i].w*.7],[x+fin[i].w*.95,y],[x+3,y+fin[i].w*.8]],1.6,1.6,sk[1],5));kn.forEach(([x,y],i)=>b.ell(x-1,y,fin[i].w*.98,fin[i].w*.93,skf));b.fill(pal,skf);kn.forEach(([x,y],i)=>{b.ell(x-1,y-4,5.5,3.2,sk[5]);b.curve([[x-6,y+3],[x-1,y+5],[x+4,y+2]],sk[3],4)});
b.curve([[214,191-lift*.5],[190,186-lift*.4],[168,175-lift*.4]],sk[0]);
 // thumb
 const c0=clamp(cu+tw(2)*.5),th=[[186,172-lift*.4],[218,193-lift*.2],[250-c0*10,200],[276-c0*24,195-c0*2]];cyl(b,th,u=>14.5*(1-.32*u),sk,{n:7});b.ell(th[3][0]-1,th[3][1],9,8.4,sk[3]);b.ell(th[3][0]+1,th[3][1]-2,6,4.4,sk[1],-.1);b.ell(th[3][0]+1,th[3][1]-2,5,3.5,sk[4],-.1);b.dot(th[3][0]-1,th[3][1]-4,sk[5]);b.curve([[th[2][0]-2,th[2][1]-10],[th[2][0]+1,th[2][1]-2]],sk[2],4);
 // sleeve
 b.ID=3;b.fill(sp([[-30,142],[30,136],[86,130-lift*.2],[96,134-lift*.2,1],[104,160],[98,186-lift*.2,1],[40,208],[-30,226]]),cloth(HC.coat,(u,v)=>.62-(v-165)*.0065+.22*(noise(u*.05+v*.04,v*.05,12)-.5)-.2*bl(u,v,62,160,12,40)));b.curve([[-30,142],[30,136],[86,130-lift*.2],[96,134-lift*.2]],RUST[0]);
 b.fill(sp([[78,130-lift*.2,1],[98,133-lift*.2,1],[107,160],[100,188-lift*.2,1],[80,194-lift*.2,1],[88,162]]),cloth(HC.coat,(u,v)=>.74-(v-160)*.0075));b.curve([[78,130-lift*.2],[88,162],[80,194-lift*.2]],RUST[0]);b.curve([[98,133-lift*.2],[107,160],[100,188-lift*.2]],RUST[0]);for(let i=0;i<10;i++){const y=138+i*5.4;b.ln(91+sin(i/9*PI)*8,y,92+sin(i/9*PI)*8,y+2,GOLD[2])}
 // thread wound three times round the wrist, tied in a knot
 const wy=147-lift*.5;[0,1,2].forEach(i=>cord(b,[[132+i*7,wy-24+i*.6],[138+i*7,wy-10],[139+i*7,wy+8],[132+i*7,wy+25]],1.9,t,{pulse:cu>0&&i===floor(t*9)%3?.5:-1}));cord(b,[[142,wy+18],[148,wy+32],[160,191]],2.1,t);knot(b,143,wy+14,6.5,.3);cord(b,[[139,wy+18],[130,wy+30],[134,wy+38+sin(t*2)]],1.4,t);
 const N=rs.c.length-1;for(let i=0;i<8;i++){const q=rs.c[round((i+.55)/8.3*N)];knot(b,q[0],q[1],4.6,i)}
 // wet sparkle on the skin
 [[196,122],[222,140],[110,150],[232,176],[300,150]].forEach(([x,y],i)=>{if(b.id[clamp(round(y-lift),0,269)*W+x+dx]===1){b.ell(x,y-lift,1.6,2,sk[5]);b.dot(x+1,y-lift+1.6,sk[2])}});

 b.pop();for(let i=0;i<b.d.length;i++)if(b.id[i]===1||b.id[i]===3){const y=i/W|0,k=clamp((y-110)/90)+(by(i%W,y)-.5)*.12;b.d[i]=mix(b.d[i],SKY[2],.24+clamp(floor(k*6)/6)*.16)}
 b.rim([1,3],0,-1,SKY[8],.6);lamp(b,150+dx,190,120,THR[2],hum*1.3,1.3);lamp(b,300+dx,214,150,THR[2],hum*.9,2);
 b.put(g);glow(g,143+dx,wy+14,20+hum*10,P.red[2],.35+hum*.25);for(let i=0;i<8;i++){const q=rs.c[round((i+.55)/8.3*N)],h=1-min(1,abs((i+.55)/8.3-pu)*7);glow(g,q[0]+dx,q[1],7+h*12,P.red[2],.3+h*.5)}
}

const BK3={h:168,mx:392,my:86,mr:34,s:6,ship:[150,146,1.05,.12,-1]};
// 3. Rowan wakes, finds the thread, and pulls
function shot3(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t),up=ease(seg(T,.25,1.35)),st=pop(T,1.3,1.8),pull=T<3.25?-.28*ease(seg(T,2.95,3.25)):pop(T,3.25,3.55),e=t/D;
 b.clear();b.spr(bokeh(3,BK3),-22-e*12,-10+(1-up)*-18);mist(b,140,186,t,1,FOG[4],3,9);
 // eyes: shut, crack open, two blinks, dart to the thread, narrow with effort, then follow it away
 const op=key(T,[.95,.06],[1.2,.45],[1.42,.08],[1.6,.85],[2.2,.9],[2.27,.05],[2.38,1.05],[2.95,1.05],[3.2,.62],[3.55,1.1]),lx=key(T,[1.6,-.2],[1.75,.1],[2.4,.2],[2.5,.75],[3.5,.75],[3.7,1.1]),ly=key(T,[1.6,.1],[2.4,.2],[2.5,1],[3.4,1],[3.7,.05]);
 const y=lerp(236,122,up)+(1-st)*0+sin(T*2.2)*1.2+pull*2,rr=lerp(.62,.06,up)+(T>1.3&&T<1.8?(st-1)*.12:0)-pull*.05+ease(seg(T,2.4,2.7))*.07,rd=ease(seg(T,2.3,2.7));
 bust(b,'h',{x:176+pull*-7,y:y,hx:lerp(20,0,up),hy:lerp(26,0,up)+rd*3,s:1.22,r:rr,yaw:key(T,[1.2,.75],[2.3,.45],[2.6,.9]),pitch:lerp(1.4,.1,up)+rd*.7-ease(seg(T,3.5,3.8))*.7,open:op,look:[lx,ly],wet:.68,wind:.22+max(0,pull)*.2,t:T,brow:key(T,[1.6,-.2],[2.4,-.2],[2.6,-.9],[3,-.7],[3.25,.7],[3.6,-.5]),bh:key(T,[2.4,0],[2.6,.8],[3.2,-.2],[3.7,.7]),mouth:{o:key(T,[1.35,.02],[1.6,.3],[2.1,.08],[2.6,.22],[3.1,.02],[3.6,.24]),c:key(T,[3,0],[3.25,-.5],[3.6,0]),w:7.5},breath:sin(T*2.4),redA:rd*(.8+.2*sin(t*4)),redX:62,redY:74,eyeRed:rd,tone:-.04});
 // drips off the fringe
 if(up>.5)[[-26,2,0],[14,-8,.5],[-58,34,.8],[33,10,.27]].forEach(([dx,dy,p],i)=>drip(b,176+dx*1.22,y+dy*1.22,t*.9+p,SKY[8]));
 for(let i=0;i<b.d.length;i++)if(b.id[i]>0&&b.id[i]<4)b.d[i]=mix(b.d[i],SKY[2],.13);b.rim([1,2,3,4,5],1,0,SKY[8],.75);b.rim([1,2,3,4,5],0,-1,SKY[7],.45);
 // the hand comes up into frame with the thread round the wrist
 const hu=ease(seg(T,2.02,2.5)),hx=lerp(330,302,hu)-pull*38,hy=lerp(330,206,hu)+pull*3+sin(T*2.3)*1.5,tx=[W+20,150+(1-max(0,pull))*70];
 b.at(hx,hy,1.12,-.3-pull*.08,1,()=>fist(b,HC.skin,HC.coat));for(let i=0;i<b.d.length;i++)if(b.id[i]===6)b.d[i]=mix(b.d[i],SKY[2],.14);b.rim([6],0,-1,SKY[8],.7);
 const sag=(1-clamp(pull*1.05))*46,h0=[hx+36,hy-13];const pts=[];for(let i=0;i<=8;i++){const u=i/8,q=4*u*(1-u);pts.push([lerp(h0[0],tx[0],u),lerp(h0[1],tx[1],u)+q*sag+(pull>.5?sin(t*60+i)*1.4*Math.exp(-(T-3.3)*4):0)])}
 b.at(hx,hy,1.12,-.3-pull*.08,1,()=>{for(let i=0;i<3;i++)cord(b,[[-22+i*6,-14],[-17+i*6,0],[-21+i*6,17]],1.7,t);knot(b,-12,9,5.6,.4);cord(b,[[-10,12],[-2,26],[8,30],[18,24]],1.5,t)});
 const c=cord(b,pts,1.8,t,{pulse:pull>.3?(t*1.4)%1:-1});if(hu>.1)[.28,.62,.9].forEach((k,i)=>{const q=c.c[round(k*(c.c.length-1))];knot(b,q[0],q[1],4.2,i)});
 lamp(b,hx,hy,130,THR[2],hu*(.55+.15*sin(t*4)),1);
 breath(b,176+36,y+44,T-1.45,1);breath(b,176+40,y+44,T-2.75,1);breath(b,176+36,y+44,T-3.4,1);
 b.put(g);if(hu>.1){glow(g,hx-10,hy+8,34+4*sin(t*4),P.red[2],.6*hu);}
}
// 4. extreme close-up: Wren's eyes
function shot4(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t),e=ease(t/D);b.clear();b.spr(bokeh(3,BK3),-60,-30);
 const op=key(T,[.45,0],[.62,.22],[.78,.02],[.95,.03],[1.12,1.18],[1.5,1.04],[1.95,1.04],[2.0,.1],[2.1,1.1]),wake=ease(seg(T,.9,1.15)),lx=key(T,[1.2,0],[1.3,-.55],[1.62,-.55],[1.7,.62]),gl=key(T,[.2,.25],[1.1,1],[2.6,1.15])*(.88+.12*sin(t*5));
 head(b,'n',{x:226-e*8,y:142+wake*-3,s:2.75,r:-.05+.03*e,yaw:.45,open:op,look:[lx,key(T,[1.2,.1],[1.7,.25])],pupil:key(T,[1.12,1.35],[1.4,.72],[2.6,.85]),big:1,t:T,wind:.45,wx:1,long:92,brow:key(T,[.9,0],[1.15,-.7]),bh:wake*.7,mouth:{o:wake*.18},redA:gl*1.15,redX:28,redY:52,redR:112,eyeRed:gl*wake,tone:-.1});
 // strands blown across the lens
 b.ID=2;for(let i=0;i<4;i++){const x=[40,110,30,250][i],y=[38,20,196,206][i],q=sin(T*2.3+i*1.7);lock(b,[[x-90,y],[x-20+q*12,y+24+q*7],[x+70+q*24,y+30-q*10],[x+190+q*30,y+12-q*14]],[2.4,1.6,2,1.6][i],NC.hair,{hl:.8,line:0,n:8})}
 b.rim([1],-1,0,SKY[7],.4);
 for(let i=0;i<14;i++){const u=(t*.16+hash(i,2))%1,x=lerp(520,-20,u)+sin(t+i)*8,y=30+hash(i,1)*210+sin(t*1.5+i*2)*7;b.ID=8;b.dot(x,y,THR[i&1?3:4]);if(i%3===0)b.dot(x+1,y,THR[2])}
 b.put(g)}

// 5a. over Wren's shoulder: "Do I know you?"
function shot5a(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t),e=t/D;b.clear();b.spr(bokeh(3,BK3),-70-e*8,-16);mist(b,128,174,t,1,FOG[4],3,8);
 const op=key(T,[.42,1.08],[.5,.05],[.62,1.05],[2.2,1],[2.28,.05],[2.4,1]),tl=talk(T,.95,1.75,4),nod=ease(seg(T,.75,1))*(1-ease(seg(T,1.7,2.2))*.6);
 bust(b,'h',{x:168+e*4,y:124+sin(T*2.3)*1.1,hx:nod*4,hy:nod*2.5,s:1.12,r:.03+nod*.075,yaw:.82,open:op,look:[key(T,[.3,.55],[.36,.2],[.7,.2],[.78,.6],[1.95,.6],[2.02,.1],[2.3,.1],[2.4,.6]),key(T,[.3,.1],[.36,.75],[.7,.75],[.78,.02],[1.95,.02],[2.02,.55],[2.3,.5],[2.4,0])],wet:.25,wind:.28,t:T,brow:key(T,[.6,-.35],[.95,-.95],[2.2,-.7]),bh:key(T,[.7,.1],[1,.75],[2,.4]),mouth:{o:tl,c:key(T,[1.7,0],[2.1,-.25]),w:tl>.4?6.5:8},breath:sin(T*2.4),redA:.75+.15*sin(t*4),redX:70,redY:92,eyeRed:.6});
 grade(b,[1,2,3],SKY[2],.12);b.rim([1,2,3,4,5],1,0,SKY[8],.75);b.rim([1,2,3,4,5],0,-1,SKY[7],.4);breath(b,212,176,T-1.1,1);reid(b,[1,2,3,4,5],0);
 const pa=tied(b,'rowan',246+e*3,204+sin(T*2.3)*1.2,.74,-.5,1,t);grade(b,[6],SKY[2],.12);b.rim([6],0,-1,SKY[8],.6);lamp(b,240,226,110,THR[2],.6,1.2);cord(b,[pa,[276,226],[320,229],[380,216]],1.8,t,{pulse:(t*.7)%1});knot(b,298,229,4.4);
 const ox=422+e*9,oy=146+sin(T*2.1+1)*1.3;backBody(b,'n',{x:ox,y:oy-34,s:1.5,t:T});backHead(b,'n',{x:ox,y:oy,s:1.5,t:T,wind:.2,r:.03*sin(T*1.1)-ease(seg(T,1.9,2.3))*.05,clip:-44});
 grade(b,[2,3,5],INK,.42);b.rim([2,3,5],-1,0,SKY[6],.55);
 b.put(g);glow(g,298,229,26+4*sin(t*4),P.red[2],.5)}
// 5b. over Rowan's shoulder: "...I was going to ask you that." and then what they see behind him
function shot5b(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t),e=t/D,al=ease(seg(T,3.72,3.9)),wd=.28+al*.9;b.clear();b.spr(bokeh(5,{h:160,s:9,ribs:[[330,196,70,-1],[392,214,104,-1],[470,240,150,-1],[210,196,70,1],[160,214,100,1]]}),-46+e*10,-20);mist(b,122,168,t,.9,FOG[3],5,8+al*20);
 const op=key(T,[.3,1.02],[.38,.05],[.5,1],[.8,.72],[1.15,.72],[1.22,1],[3.05,.92],[3.13,.05],[3.23,.95],[3.7,.95],[3.82,1.24]),tl=talk(T,1.18,2.75,9);
 // she looks along the thread to her own wrist, back up at him, a rueful half smile, then past his shoulder
 const lx=key(T,[.55,.55],[.65,.35],[1.1,.35],[1.2,.6],[3.7,.6],[3.78,1]),ly=key(T,[.55,.05],[.65,1],[1.1,1],[1.2,.05],[3.7,0],[3.78,-.65]);
 bust(b,'n',{x:308-e*4,y:124+sin(T*2.1)*1.1-al*2,flip:1,hx:lerp(3,-3,al),hy:key(T,[.55,0],[.8,3],[1.2,0]),s:1.12,r:key(T,[.6,-.02],[.85,.1],[1.25,-.03],[2.7,-.07],[3.7,-.05],[3.85,.0]),yaw:.8,open:op,look:[lx,ly],pupil:lerp(1.05,.55,al),wind:wd,wx:1,t:T,brow:key(T,[1.1,-.3],[1.5,-.55],[3.7,-.4],[3.85,-1]),bh:key(T,[1.1,0],[1.4,.4],[3.7,.2],[3.85,1]),mouth:{o:max(tl,al*.34),c:key(T,[2.6,.05],[2.95,.75],[3.7,.7],[3.8,-.3]),w:tl>.4?6:lerp(7.6,6.5,al)},breath:sin(T*2.2)+al,redA:(.75+.15*sin(t*4))*(1-al*.6),redX:66,redY:92,eyeRed:.6*(1-al),tone:-al*.05});
 grade(b,[1,2,3],SKY[2],.1);b.rim([1,2,3,4,5],-1,0,lerp(0,1,al)>.5?FOG[5]:SKY[7],.7);b.rim([1,2,4,5],0,-1,SKY[7],.35);reid(b,[1,2,3,4,5],0);
 const pa=tied(b,'wren',228-e*3,204+sin(T*2.1)*1.2,.74,.5,-1,t);grade(b,[6],SKY[2],.1);b.rim([6],0,-1,SKY[8],.6);lamp(b,226,226,110,THR[2],.6,1.2);cord(b,[pa,[202,226],[158,229],[100,216]],1.8,t,{pulse:1-(t*.7)%1});knot(b,180,229,4.4);
 const ox=70-e*8,oy=150+sin(T*2.3)*1.2;backBody(b,'h',{x:ox,y:oy-32,s:1.45,t:T,wind:.1+al*.7});backHead(b,'h',{x:ox,y:oy,s:1.45,t:T,wind:.2+al*1.1,r:-.03+.02*sin(T*1.2)});
 grade(b,[2,3],INK,.42);b.rim([2,3,5],1,0,SKY[6],.55);
 if(al>0){const q=al;b.px((x,y,c)=>{const m=q*(1-x/(150+q*130))*1.15+(noise(x*.03-t*2,y*.04,88)-.5)*.5*q,j=floor(m*6+(by(x,y)-.5)*.6);return j>0?mix(c,FOG[4],j*.13):0});for(let i=0;i<9;i++){const u=(t*1.5+hash(i,4))%1,y=40+hash(i,5)*180;b.curve([[u*560-60,y],[u*560-40,y+sin(t*9+i)*4],[u*560-14,y-2]],FOG[5],4)}}
 b.put(g);glow(g,180,229,26+4*sin(t*4),P.red[2],.5)}

// 6. low angle: it takes a ship apart behind them
function shot6(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t),e=ease(t/D),s=.66,hor=226;b.clear();
 const sh=t>1.1?sin(t*47)*1.6*Math.exp(-(t-1.1)*1.6):0,oy=round(e*10+sh);
 b.spr(S_('s6sky',b=>{sky(b,250,{mx:352,my:58,mr:30,stars:120,lo:.02});moon(b,352,58,30);return b}),0,oy-10);
 b.spr(S_('s6g',b=>ground(b,0,{seed:12,mx:352,cx:240}),500,60),-10,hor+oy-10);
 const shp=S_('s6ship',b=>{b.at(196,232,1.42,-.1,1,()=>ship(b,{seed:14,masts:[[-46,-116],[16,-152],[66,-100]]}));haze(b,SKY[2],.34);b.rim([1],1,0,SKY[7],.6);b.rim([1],0,-1,SKY[6],.4);return b},440,300);
 const k=clamp((t-.5)/3.3)*1.15;b.ID=0;undo(b,shp,-34-e*6,-46+oy,k,t,{top:.42,dx:-60,dy:-110});
 const fr=y=>-70+e*150+k*70+(hor-y)*(.25-.12*k)+sin(y*.05+t*2)*8;fray(b,fr,t,{y1:246});
 const wd=.35+clamp((t-.6)/1.2)*1.25,turn=ease(seg(T,1.32,1.62)),ny=sin(T*3)*1,gust=max(0,sin(t*5))*wd;
 // Wren sees it first; Rowan reads that face, dips, and turns
 const yw=turn<.5?.8*(1-turn*2):(turn-.5)*1.7,hf=turn>=.5,ant=pop(T,1.62,1.95),dip=sin(clamp((T-1.15)/.45)*PI)*5;
 const HX=142,NX=332,by1=150+oy-6;
 bust(b,'h',{x:HX,y:by1+dip+ny,s,flip:hf,yaw:yw,wind:wd*1.05,wx:-1,t:T,open:key(T,[.5,1],[.7,1.05],[1.3,.9],[1.36,.05],[1.6,.1],[1.7,1.25]),look:hf?[.7,-.35]:[.7,-.1],pupil:hf?.6:1,brow:key(T,[.5,-.3],[.9,.3],[1.5,.2],[1.7,-1]),bh:hf?1:0,mouth:{o:key(T,[1.6,.05],[1.8,.55],[2.6,.3],[2.8,.7])},breath:sin(T*5)*1.5,r:hf?-.05*ant:.03,tone:-.05});
 const pull=pop(T,2.62,2.86),tn2=ease(seg(T,2.45,2.65));
 bust(b,'n',{x:NX+pull*9,y:by1+4-ny-pull*3,s,flip:tn2<.5,yaw:tn2<.5?.85*(1-tn2*2):(tn2-.5)*1.7,wind:wd*.95,wx:tn2<.5?-1:1,t:T,long:112,open:key(T,[2.4,1.22],[2.5,.1],[2.65,.8]),look:[.8,tn2<.5?-.7:0],pupil:.6,brow:tn2<.5?-1:.7,bh:tn2<.5?1:0,mouth:{o:key(T,[.2,.3],[1.2,.5],[2.5,.2],[2.7,.75],[3.2,.2])},breath:sin(T*5+1)*1.5,tone:-.05,r:-.02});
 const cold=clamp((t-.4)/2)*.22+.06;grade(b,[1,2,3],SKY[3],cold);b.rim([1,2,3,4,5],-1,0,FOG[5],.35+clamp(t/2)*.55);b.rim([1,2,3,4,5],0,-1,FOG[4],.4);b.rim([1,2,3,4,5],1,0,SKY[7],.3);
 lamp(b,(HX+NX)/2,250,120,THR[2],.55+pull*.3,1.3);
 // the thread between the wrists, slack at first, then snapping taut
 const sl=16*(1-clamp(pull)),a=[HX+58,214+oy*.3-pull*3],c=[NX-54+pull*10,212+oy*.3-pull*5],vb=pull>.2?sin(t*70)*2.4*Math.exp(-(T-2.7)*4):0;
 b.ID=6;[[a,HC.skin,HC.coat,0],[c,NC.skin,NC.coat,1]].forEach(([p,sk,sl_,f])=>b.at(p[0],p[1],.5,f?.5:-.5,f?-1:1,()=>fist(b,sk,sl_)));grade(b,[6],SKY[3],cold);b.rim([6],0,-1,FOG[4],.5);
 const mid=u=>[lerp(a[0]+15,c[0]-15,u),lerp(a[1]-7,c[1]-7,u)+4*u*(1-u)*(sl+vb)];const cd=cord(b,[0,.2,.4,.6,.8,1].map(mid),1.5,t,{pulse:pull>.3?(t*2)%1:-1});for(let i=0;i<4;i++){const q=cd.c[round((i+1)/5*(cd.c.length-1))];knot(b,q[0],q[1],3.4,i)}
 streaks(b,t,round(wd*9),[FOG[4],FOG[3],FOG[5]],520,34);
 b.put(g);const m=mid(.5);glow(g,m[0],m[1],30+pull*16,P.red[2],.4+pull*.25)}

const RUNG=()=>S_('s7g',b=>{const at=(x,y)=>{const z=900/(y+9),c=max(3,round(z*1.1)),d=max(6,round(z*3.4));return pn(x/960*c,z*.42,c,31)*.7+pn(x/960*d,z*1.1,d,32)*.3};b.px((x,y)=>{const n=at(x,y),k=y/136;if(n>.57){if(at(x,y-1.5)<=.57)return SAND[1];if(at(x,y+1.4)<=.57)return SAND[5];return tn(SKY,.72-k*.4+(noise(x*.03,y*.7,9)-.5)*.16,x,y,.8)}const z=900/(y+9),c=max(8,round(z*5));let q=.45-k*.12+sin(z*2.4+pn(x/960*c*.25,z,max(2,round(c*.25)),33)*8)*.08+(pn(x/960*c,z*2,c,34)-.5)*.16-(n>.52?.13:0);const h=hash(x,y,35);if(h>.994)q+=.24;return tn(SAND,q,x,y,.6)});return b},960,136);

// 7. the run
function shot7(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=floor(t*24+1e-6)/24,hor=140;b.clear();
 // distance run so far; the stumble almost stops the world
 const v=x=>x<1.75?1:x<2.3?1-ease((x-1.75)/.55)*.86:x<2.75?.14+pow3((x-2.3)/.45)*.5:min(1.1,.64+(x-2.75)*.9);let dist=0;for(let x=0;x<t;x+=1/60)dist+=v(x)/60;const vel=v(t),fallN=T<1.85?0:T<2.15?ease((T-1.85)/.3):T<2.55?1:1-ease((T-2.55)/.35),yank=pop(T,2.2,2.4)-ease(seg(T,2.75,3.1));
 const cy=round(sin(t*21)*1.2*vel+(T>2.2&&T<2.6?sin(t*60)*2*Math.exp(-(T-2.2)*7):0));
 b.spr(S_('s7sky',b=>{sky(b,170,{mx:380,my:66,mr:22,stars:130});moon(b,380,66,22);return b}),0,cy-6);
 const far=S_('s7far',b=>{[[90,.24,3],[330,.3,4],[600,.22,5],[800,.28,6]].forEach(([x,s,d])=>b.at(x,58,s,(d%2-.5)*.3,d%2?1:-1,()=>ship(b,{seed:d,wound:0})));haze(b,SKY[4],.6);return b},960,74);
 for(let y=0;y<74;y++)b.row(far,y,dist*46+120,hor-64+cy+y);
 const G=RUNG();for(let y=0;y<136;y++)b.row(G,y,dist*(60+Math.pow(y/84,1.25)*760),hor+cy+y);
 // middle distance: ships and ribs flying past, coming undone as the Fray reaches them
 const mid=[S_('s7m0',b=>{b.at(150,150,.92,-.12,1,()=>ship(b,{seed:21}));haze(b,SKY[2],.3);b.rim([1],1,0,SKY[6],.5);drift(b,150,184,104,11,5);return b},310,196),S_('s7m1',b=>{ribs(b,[[60,186,120,-1],[110,190,136,-1],[165,190,128,-1],[214,188,104,-1]]);haze(b,SKY[3],.25);[60,110,165,214].forEach((x,i)=>drift(b,x,188,24,5,i));return b},290,196),S_('s7m2',b=>{b.at(150,152,.86,.13,-1,()=>ship(b,{seed:27}));haze(b,SKY[2],.3);b.rim([1],1,0,SKY[6],.5);drift(b,150,184,104,11,8);return b},310,196)];
 const fx=lerp(46,86,ease(seg(t,1.7,2.5)))-ease(seg(t,2.9,4))*46;
 for(let i=0;i<6;i++){const x=130+i*370-dist*250;if(x<-330||x>W)continue;const s=mid[i%3],k=clamp((fx+150-x)/330)*1.15;b.ID=0;if(k>0)undo(b,s,x,hor-158+cy,k,t+i,{dx:-90,dy:-34});else b.spr(s,x,hor-158+cy)}
 fray(b,y=>fx+(150-y)*.22+sin(y*.06+t*7)*9,t*1.7,{y1:H});
 // the two of them
 const gy=222+cy,ph=T*12.5,hx=300+yank*-9+sin(t*2)*4-ease(seg(T,1.95,2.3))*4,nx=lerp(196,186,fallN)+ease(seg(T,2.5,3))*8+sin(t*2.6)*3,hs=T>2.12&&T<2.75,hp=hs?lerp(ph,PI*.5+.2,ease(seg(T,2.12,2.3))):ph,np=T>1.75&&T<2.9?lerp(1.75*12.5,ph,seg(T,2.55,2.9)):ph;
 // contact shadows and mirrored glints
 [[hx,0],[nx,1]].forEach(([x])=>b.ell(x+4,gy+3,24,3.4,(u,v,X,Y)=>by(X,Y)<.85?SAND[0]:0));
 const sN=[nx+lerp(22,46,fallN)+3,gy-lerp(60,30,fallN)],reach=hs?[hx-27,gy-62-yank*4]:[hx-20,gy-54+sin(ph)*3];
 const A=runner(b,'n',{x:nx,y:gy,p:np+1.1,t:T,fall:fallN,far:[sN[0]+(1-fallN)*4,sN[1]+sin(ph)*2*(1-fallN)],lean:.32,wind:.55+vel*.5,open:fallN>.3?1.2:1,brow:fallN>.3?-1:.5,mouth:fallN>.3?.8:.35});
 const B_=runner(b,'h',{x:hx,y:gy,p:hp,t:T,near:reach,lean:hs?lerp(.3,.62,yank):.3,look:T>2.08&&T<3?-1:1,wind:.55+vel*.5,open:hs?1.1:1,brow:hs?.9:.4,mouth:hs?.75:.35,elbow:-1});
 grade(b,[1,2,3,4,5,11,12,13,14],SKY[2],.14);b.rim([1,2,3,4,5,11,12,13,14],1,0,SKY[8],.6);b.rim([1,2,3,4,5,11,12,13,14],-1,0,FOG[4],.55);b.rim([1,2,3,4,5,11,12,13,14],0,-1,SKY[7],.45);
 // spray: every footfall throws its own drops, which then fall behind
 b.ID=0;const drop=(x,y,a,n,sd,pw)=>{for(let i=0;i<n;i++){const q=.25+hash(i,sd)*.3;if(a>q)continue;const vx=(hash(i,sd,1)-.65)*130*pw-190*vel,vy=-(50+hash(i,sd,2)*120)*pw,X=x+vx*a,Y=y+vy*a+330*a*a;if(Y<y+6)b.box(X,Y,hash(i,sd,3)>.6?2:1,2,SKY[i%3+6])}if(a<.22){const r=6+a*70;b.curve([[x-r-a*150,y+2],[x-a*150,y+4],[x+r*.6-a*150,y+2]],SKY[7],6)}};
 [[hx,0,hs],[nx,1.1,fallN>.2]].forEach(([x,o,stop],j)=>{for(let k=0;k<2;k++){const n=floor((ph+o)/PI-k-.4),tc=((n+.4)*PI-o)/12.5,a=T-tc;if(a>=0&&!stop)drop(x+10,gy,a,15,n*7+j,1)}});
 if(T>2.05)drop(nx+30,gy,T-2.05,34,99,1.7);if(T>2.2)drop(hx+14,gy,T-2.2,26,98,1.4);if(hs)for(let i=0;i<8;i++)b.ln(hx+12-i*5,gy+1+i%3,hx+4-i*5-hash(i,1)*10,gy+2+i%3,SKY[7]);
 streaks(b,t,round(10*vel),[SKY[6],SKY[5],FOG[4]],700,60);
 // foreground: broken timbers and wrack whipping past the lens
 const FGS=[0,1,2].map(i=>S_('s7f'+i,b=>{const f=(u,v,X,Y)=>tn(DRK,.5-(v-20)*.008+(noise(u*.12,v*.16,i+4)-.5)*.6,X,Y,.6),p=[[0,60,1]];for(let k=0;k<=9;k++)p.push([6+k*16,34-sin(k/9*PI)*(16+i*5)+(hash(k,i,8)-.5)*13]);p.push([160,60,1]);b.fill(sp(p,true,3),f);if(i<2)[-.5,.25,.6].forEach((r,j)=>b.at(46+j*34,34,1,r,1,()=>{b.fill([[-3,14],[-2.4,-26+j*7],[1,-31+j*7],[3,-24+j*7],[3.4,14]],f);b.dot(0,-14,DRK[4])}));else for(let j=0;j<3;j++)kelp(b,40+j*34,36,30,j,DRK,2.4);b.rim([1],0,-1,SKY[4],.8);b.rim([1],1,0,SKY[4],.5);return b},164,60));
 b.ID=0;for(let i=0;i<4;i++){const x=((i*390+hash(i,2)*120-dist*1150)%1560+1560)%1560-180;b.spr(FGS[i%3],x,216+i%2*8+cy*2)}
 b.put(g);const p=A.far,q=B_.near;thread(g,p[0],p[1],q[0],q[1],t,hs?0:lerp(9,4,vel)+2*sin(ph),{hum:hs?.4:0});
 // several of the nine knots ride the line
 for(let i=1;i<5;i++){const u=i/5,x=lerp(p[0],q[0],u),y=lerp(p[1],q[1],u)+4*u*(1-u)*(hs?0:7);rect(g,x-1,y-1,3,3,P.red[2]);rect(g,x-1,y-1,2,2,P.red[4])}
 glow(g,(p[0]+q[0])/2,(p[1]+q[1])/2,hs?30:18,P.red[2],hs?.6:.4)}

// 8. the ladder comes down from the lights of Saltwick
function shot8(g,t,D){const b=F,HC=KIT('rowan'),NC=KIT('wren'),T=on2(t),e=ease(t/D),VX=226,VY=66;b.clear();
 b.spr(S_('s8',b=>{sky(b,330,{k:.5,lo:.05,stars:170,seed:8});
  // stilts racing up to one vanishing point, cross-braced
  const pole=(x,w,top,sd)=>{const X=u=>lerp(x,VX,u),Y=u=>lerp(300,VY,u),q=(u,v,A,B)=>{const k=(300-v)/(300-VY),c=X(k),W_=w*(1-k)+.6;return tn(WD,.5-(u-c)/W_*.3+(noise((u-c)/W_*2+sd*9,v*.09,sd)-.5)*.4-k*.14-(hash(floor(300/(320-v)*14),sd)>.8?.12:0),A,B,.5)};b.fill([[x-w,300],[x+w,300],[lerp(x+w,VX,top),Y(top)],[lerp(x-w,VX,top),Y(top)]],q);b.ln(x-w,300,lerp(x-w,VX,top),Y(top),WD[0]);b.ln(x+w,300,lerp(x+w,VX,top),Y(top),WD[4])};
  const br=(x0,u0,x1,u1,w)=>{const a=[lerp(x0,VX,u0),lerp(300,VY,u0)],c=[lerp(x1,VX,u1),lerp(300,VY,u1)];b.tube([a,c],w,w*.9,(u,v,X,Y)=>tn(WD,.34+(noise(u*.1,v*.4)-.5)*.3,X,Y),2);b.ln(a[0],a[1]-w,c[0],c[1]-w*.9,WD[3])};
  [[-60,9,.72,1],[150,7,.74,2],[330,7,.74,3],[540,9,.72,4]].forEach(a=>pole(...a));br(-150,.36,150,.5,3);br(330,.42,600,.36,3);br(150,.56,330,.5,2.4);br(-150,.56,150,.64,2);br(330,.62,600,.55,2);
  // the town: decks at three heights, seen from underneath, houses crowding up out of frame
  const PL=R('1d1030 341a4d 54296b 7d4089 ad66a4'),RS=R('2a1f3a 453052 6b4a66 94707c b89a94'),SL=R('141c33 24365a 3b5a7a 5f86a0 9cc0c4');
  const house=(x,y,w,h,ln_,rf,sd,wall)=>{const s=(u,v)=>[x+u+ln_*(-v)*.22,y+v],pi=.72;b.fill([s(0,0),s(w,0),s(w*.95,-h),s(w*.05,-h)],(u,v,X,Y)=>{const V=v-y,f=((V%5)+5)%5,r=floor(V/5),pz=hash(floor((u-x+r*7)/13),r,sd);return tn(wall||WD,.5+(f<1?-.24:0)+(pz-.5)*.2-(u-x)/w*.18+(noise(u*.1,v*.1,sd)-.5)*.2,X,Y)});
   for(const k of[.04,.5,.94]){const q=s(w*k,0),r=s(w*(k*.9+.05),-h);b.tube([q,r],1.3,1.2,WD[1],2)}
   b.fill([s(-7,-h+3),s(w+7,-h+3),s(w*.7,-h-h*pi),s(w*.3,-h-h*pi)],(u,v,X,Y)=>{const V=floor((v-y)/4),c=floor((u+V%2*4)/7),f=(((v-y)%4)+4)%4;return tn(rf,.56-(u-x-w/2)/w*.4+(hash(c,V,sd)-.5)*.24-(f<1?.2:0),X,Y)});b.ln(...s(-7,-h+3),...s(w+7,-h+3),rf[0]);b.ln(...s(-7,-h+2),...s(w+7,-h+2),rf[3]);
   const n=max(1,floor(w/20));for(let i=0;i<n;i++){const q=s(w*(i+.5)/n-5,-h*.72),on=hash(i,sd,9)>.18;b.box(q[0]-2,q[1]-2,14,16,WD[0]);b.box(q[0],q[1],10,12,on?GOLD[3]:SKY[2]);if(on){b.box(q[0],q[1],10,5,GOLD[4]);b.box(q[0],q[1]+9,10,3,GOLD[2])}b.box(q[0]+4.5,q[1],1,12,WD[1]);b.box(q[0],q[1]+5,10,1,WD[1]);b.box(q[0]-3,q[1]+13,16,2,WD[4])}};
  const deck=(x0,x1,y,h)=>{const u0=lerp(x0,VX,.3),u1=lerp(x1,VX,.3),y1=y+h-lerp(0,26,1);
   b.fill([[x0,y+h],[x1,y+h],[lerp(x1,VX,.16),y+h+20],[lerp(x0,VX,.16),y+h+20]],(u,v,X,Y)=>{const k=(v-y-h)/20,c=floor((u-VX)/(1-k*.16)/9),f=((((u-VX)/(1-k*.16))%9)+9)%9;return tn(WD,.24-k*.13+(f<1.5?-.14:0)+(hash(c,y)-.5)*.14,X,Y,.5)});
   for(let x=x0+14;x<x1-4;x+=34)b.tube([[x,y+h+1],[lerp(x,VX,.16),y+h+20]],2.4,1.8,(u,v,X,Y)=>tn(WD,.34,X,Y),2);
   b.fill([[x0,y],[x1,y],[x1,y+h],[x0,y+h]],(u,v,X,Y)=>{const c=floor(u/11),f=((u%11)+11)%11,V=v-y;return tn(WD,.64+(f<1?-.3:0)+(hash(c,3)-.5)*.26-V/h*.24+(V<1.5?.2:0)+(hash(floor(u),floor(v))<.02?-.3:0),X,Y)});for(let x=x0+5;x<x1;x+=11){b.dot(x,y+3,WD[0]);if(hash(x,7)>.6){const l=5+hash(x,8)*13;for(let k=0;k<l;k++)b.dot(x+sin(k*.5),y+h+k,C(k%3?'#23484a':'#3e6a60'))}}
   for(let x=x0+3;x<x1;x+=22)b.tube([[x,y],[x,y-15]],1.4,1.2,WD[2],2);b.curve([[x0,y-14],[(x0+x1)/2,y-11],[x1,y-14]],SAIL[2],8);b.curve([[x0,y-7],[(x0+x1)/2,y-5],[x1,y-7]],SAIL[1],8)};
  house(176,92,52,40,0,SL,11,RS);house(228,90,62,46,.1,PL,5);house(-6,112,58,50,-.3,TEAL,1);house(64,112,46,40,-.2,RS,3);house(120,112,38,54,-.12,PL,6);house(322,116,44,42,.15,SL,7);house(372,116,56,50,.25,RS,2,RS);house(434,116,60,44,.35,TEAL,4);
  deck(160,318,92,9);deck(-20,176,113,10);deck(306,500,117,10);
  // washing between the houses
  b.curve([[112,66],[150,76],[190,64]],SAIL[2],8);[[122,69,0],[134,73,1],[150,74,2],[166,71,3]].forEach(([x,y,i])=>{const r=[RUST,SAIL,GOLD,TEAL][i];b.fill([[x,y],[x+10,y+(i<2?1:-1)],[x+9,y+13],[x+5,y+11],[x+1,y+14]],(u,v,X,Y)=>tn(r,.6-(v-y)*.02+(u-x<3?.12:0),X,Y))});
  // boats slung like lanterns
  [[60,186,.27],[404,190,.29]].forEach(([x,y,s],i)=>{b.ln(x-14,y-8,x+(i?8:-8),y-50,WD[3]);b.ln(x+14,y-8,x+(i?14:-2),y-50,WD[3]);b.at(x,y,s,i?-.1:.12,1,()=>ship(b,{seed:30+i,masts:[],wound:0}));b.ell(x,y+13,3.6,4.6,GOLD[1]);b.ell(x,y+13,2.6,3.4,GOLD[4])});return b},W,300),0,-14+round(e*-6));
 const up=-14+round(e*-6);[[122,152],[330,156],[204,134]].forEach(([x,y],i)=>{const sx=x+sin(t*1.5+i)*2;b.ln(x,y+up-20,sx,y+up,WD[1]);b.ell(sx,y+up+4,4,5,GOLD[1]);b.ell(sx,y+up+4,2.8,3.8,GOLD[4]);lamp(b,sx,y+up+4,86,C('#ffb860'),.75+.06*sin(t*4+i*2))});
 [[60,84+up],[400,88+up],[240,60+up]].forEach(([x,y])=>lamp(b,x,y,74,C('#ffb860'),.6));
 // someone with a lantern leans out and lets the ladder go
 const lx=258,ly=92+up;b.ID=21;b.ell(lx+20,ly-7,6,5,NC.coat[1]);b.fill([[lx+12,ly],[lx+28,ly],[lx+25,ly-9],[lx+15,ly-9]],NC.coat[2]);b.ell(lx+19,ly-12,3.6,3.6,HC.skin[3]);b.ell(lx+19,ly-14.5,4.4,2.6,SAIL[4]);b.ln(lx+12,ly-6,lx+5,ly+3,NC.coat[3]);b.ell(lx+4,ly+6,2.6,3.4,GOLD[4]);lamp(b,lx+4,ly+6,44,C('#ffd88a'),1);
 const dr=clamp(T/.55),fall=dr*dr,bn=T>.55?1+.05*sin((T-.55)*22)*Math.exp(-(T-.55)*6):fall,sw=(u)=>sin(T*3.1-u*2)*(6+u*20)*Math.exp(-max(0,T-.55)*1.5);
 // perspective: u 0 at the deck, 1 at the lens
 const X=(u,s)=>lerp(lx,214,u)+sw(u)*u+s*lerp(3.4,66,u*u),Y=u=>lerp(ly+8,214,Math.pow(u,1.35)*bn);b.ID=22;
 const uu=clamp(bn,0,1.05),RP=R('2a1a2c 5a3a40 936650 c99a68 f0cf98');
 [-1,1].forEach(s=>{const p=[];for(let i=0;i<=10;i++){const u=i/10*uu;p.push([X(u,s),Y(u)])}const f=u=>.7+u*u*3.8;new Strand(p,u=>f(u)+1,4).strip(b,-1,1,0,1,RP[0]);const S=new Strand(p,f,4);S.strip(b,-1,1,0,1,RP[2]);S.strip(b,-.9,-.1,0,1,RP[3]);for(let i=0;i<S.c.length;i++){const q=S.c[i],w=f(i/S.c.length);if(w>1.6)b.ln(q[0]-w,q[1]-w,q[0]+w,q[1]+w,RP[1])}});
 for(let i=1;i<13;i++){const u=1-Math.pow(1-i/13,1.0),k=Math.pow(u,.8)*1.0;if(k>uu)continue;const w=.8+k*k*4.6,y=Y(k),a=X(k,-1.12),c=X(k,1.12);b.fill([[a,y-w-1],[c,y-w-1],[c,y+w+1],[a,y+w+1]],WD[0]);b.fill([[a,y-w],[c,y-w],[c,y+w],[a,y+w]],(u_,v,XX,YY)=>tn(WD,.78-(v-y)/w*.3+(noise(u_*.13,v*.6,i)-.5)*.4,XX,YY,.5));if(w>2.4)[a+w*2,c-w*2].forEach(x=>{b.box(x-2,y-w-1,4,w*2+2,RP[2]);b.box(x-2,y-w-1,1.4,w*2+2,RP[4])})}
 // hand over hand: his left takes a rung, theirs takes the next, his lets go and takes the one above
 const RK=i=>Math.pow(1-i/13,.8),at=(i,s)=>[X(RK(i),s),Y(RK(i))],off=[X(RK(3),-.6)-14,330],
  go=(p,q,k,arc)=>[lerp(p[0],q[0],k)+sin(k*PI)*arc,lerp(p[1],q[1],k)-sin(clamp(k)*PI)*9],
  r1=pop(T,.6,.85),r2=pop(T,.85,1.1),r3=ease(seg(T,1.25,1.5)),h1=r3>0?go(at(3,-.6),at(5,-.62),r3,-7):go(off,at(3,-.6),r1,0),h2=go([X(RK(4),.6)+16,340],at(4,.62),r2,0);
 const grip=(p,r,sk,sl,m)=>{if(r<=0)return;b.at(p[0],p[1]+22,.86,-PI/2*m,m,()=>{fist(b,sk,sl,{grip:1});for(let i=0;i<3;i++)cord(b,[[-24+i*5,-15],[-20+i*5,0],[-24+i*5,16]],1.7,t);knot(b,-15,-4,4.6,.4)})};
 grip(h1,r1,HC.skin,HC.coat,1);grip(h2,r2,NC.skin,NC.coat,-1);
 if(r2>0)cord(b,[[h1[0]+12,h1[1]+38],[lerp(h1[0],h2[0],.5),max(h1[1],h2[1])+56],[h2[0]-12,h2[1]+38]],1.6,t);
 grade(b,[3,6],SKY[2],.14);b.rim([3,6],0,-1,GOLD[4],.5);
 b.put(g);[[122,156],[330,160],[204,138]].forEach(([x,y],i)=>glow(g,x+sin(t*1.5+i)*2,y+up,20,P.gold[3],.5));glow(g,lx+4,ly+6,16,P.gold[4],.6);if(r2>0)glow(g,(h1[0]+h2[0])/2,h2[1]+66,36,P.red[2],.45)}
// 8b. title card
function card(g,t,D){const b=F;b.clear();b.spr(S_('cardbg',b=>b.px((x,y)=>{const d=hypot((x-240)/260,(y-128)/120),n=noise(x*.02,y*.05,91);return tn(R('120c1e 1c0f26 2b1130 3f1434'),(1-d)*.95+(n-.5)*.35-.05+(((x*3+y)%4===0)?-.05:0),x,y,.8)})),0,0);
 const L=logo(b,240,82,1.42,t<.12?.0:clamp((t-.05)/1.15),t);b.put(g);L.heads.forEach(([x,y])=>{glow(g,x,y,26,P.red[3],.9);glow(g,x,y,9,P.red[5],.9)});
 const f=t-1.25;if(f>0){glow(g,240,112,190*min(1,f*4),P.red[2],.3*Math.exp(-f*2.2)+.05);if(f>.15)text(g,'Nobody knows who tied them.',240,168,{al:.5,c:P.cream[3]})}}


const glint=(g,t,D)=>{shot1(g,t,D);if(t>4.4&&t<D-.2){const k=sin(seg(t,4.4,D-.2)*PI),n=round(1+k*4),x=218+round(seg(t,4.4,D-.2)*21),y=196+round(seg(t,4.4,D-.2)*3);rect(g,x-n,y,n*2+1,1,P.red[4]);rect(g,x,y-n,1,n*2+1,P.red[4]);rect(g,x-1,y-1,3,3,P.red[5])}};
FILMS.opening=film({fade:[.9,.4],shots:[[5.2,glint],[3.5,shot2,{in:'wipe'}],[4.1,shot3],[2.6,shot4,{in:'wipe'}],[2.7,shot5a],[4.2,shot5b],[3.8,shot6],[4.5,shot7],[1.9,shot8],[4.4,(g,t,D)=>{card(g,t,D);if(t<.1)rect(g,0,0,W,H,t<.05?P.red[4]:P.red[0])},{vig:0,bars:u=>round(28*(1-ease(seg(u,0,.5))))}]],
 subs:[[.8,4.9,'','The sea went out one night and never came back.'],[16.25,18.1,'rowan','Do I know you?'],[19.15,21.85,'wren','...I was going to ask you that.'],[24.7,26,'wren','Run!'],[28.3,30.2,'rowan',"I've got you!"]],
 cues:[[0,'music','opening'],[0,'sfx','windLow'],[4.96,'sfx','threadWipe'],[6.3,'sfx','heart'],[7.3,'sfx','sand'],[9.95,'sfx','gasp'],[11.95,'sfx','taut'],[12.56,'sfx','threadWipe'],[13.8,'sfx','heart'],[21.55,'sfx','heart'],[21.85,'sfx','frayNear'],[22.8,'sfx','creak'],[23.4,'sfx','unravel'],[24.85,'sfx','taut'],[26.1,'music','chase'],[26.2,'sfx','splashRun'],[27.95,'sfx','stumble'],[28.3,'sfx','taut'],[29.3,'sfx','splashRun'],[30.7,'sfx','ropeDrop'],[31.25,'sfx','woodHit'],[31.5,'sfx','grab'],[31.8,'sfx','grab'],[32.5,'music','title'],[32.5,'sfx','logoTie'],[33.75,'sfx','bigKnot']]});

const AMB=C('#ffb860'),amber={side:1,c:'#ffc070',k:.8,shade:'#3a2448',a:.14};
// everything outside a pool of light sinks to near black, in dithered steps
const dark=(b,x,y,r,k=1,c=C('#05050f'))=>b.px((X,Y,o)=>{const d=hypot(X-x,(Y-y)*1.1)/r,q=clamp((d-.35)*1.25)*k,j=floor(q*6+(by(X,Y)-.5)*.8)/6;return j>0?mix(o||c,c,min(1,j)):0});

// ---------------- arriving in Saltwick
function arr1(g,t,D){const b=B(),T=on2(t),e=t/D;b.spr(S_('ar1',b=>{sky(b,300,{mx:372,my:64,mr:28,stars:160,seed:4});moon(b,372,64,28);b.at(80,196,.3,.1,1,()=>ship(b,{seed:9,wound:0}));haze(b,SKY[3],.25);return b},520,300),-20-e*6,-e*6);
 // fingers find the edge, then two wary pairs of eyes come up over it
 const u1=pop(T,.25,.5),u2=pop(T,.6,.85),u3=pop(T,1.55,1.8),up=ease(seg(T,.95,1.4)),dn=sin(ease(seg(T,2.05,2.3))*PI)*0,u4=ease(seg(T,1.95,2.45)),wide=T>1.5?1.2:.8,wd=T>2.6?1.22:.9;
 const EY=172,red=.35,gz=key(T,[1.4,-.7],[1.9,-.7],[2.05,.6],[2.8,.6],[2.95,.1],[3.4,.1],[3.5,.95]);
 face(b,'rowan',{x:168,y:lerp(262,133,up)+(T>1.45&&T<1.6?4:0)-13*ease(seg(T,2.6,2.85)),s:1.12,t:T,yaw:.35,mood:'shock',open:wide*(T>2.55&&T<2.68?0:1),blink:false,gaze:[gz,key(T,[1.4,-.2],[2.8,-.6],[3.4,.1])],mouth:{o:T>2.75&&T<3.5?.55:.1},wind:.3,light:amber,red});
 face(b,'wren',{x:324,y:lerp(268,136,u4),s:1.12,t:T,yaw:.3,flip:1,mood:'shock',open:wd,gaze:[key(T,[2.4,.2],[2.7,-.7],[3.3,-.5],[3.45,.9]),-.3],mouth:{o:.08,c:T>3?.2:0},wind:.3,wx:1,light:{...amber,side:-1},red});
 b.ID=6;[[96,u1,'rowan',1],[236,u2,'rowan',-1],[398,u3,'wren',-1]].forEach(([x,u,w,m])=>{if(u<=0)return;b.at(x,EY+66-u*48,.92,-PI/2*m,m,()=>fist(b,KIT(w).skin,KIT(w).coat,{grip:1}))});light(b,[6],{...amber,side:-1});
 b.spr(S_('ar1d',b=>{planks(b,0,110,{cx:240,w0:26,w1:46,fall:.42});b.fill([[0,0],[W,0],[W,9],[0,9]],(u,v,X,Y)=>tn(WD,.86-v*.05+(noise(u*.06,v*.8,3)-.5)*.35-(((u%53)+53)%53<1.4?.5:0),X,Y));b.ln(0,9,W,9,WD[0]);for(let x=14;x<W;x+=53){b.dot(x,4,WD[0]);b.dot(x,3,WD[5]);b.dot(x+24,4,WD[0])}for(let i=0;i<26;i++){const x=hash(i,4)*W,l=3+hash(i,5)*7;b.ln(x,0,x+hash(i,6)*4-2,-l,C('#3e6a60'))}return b},W,110),0,EY);
 if(u3>.8)cord(b,[[240,EY-8],[248,EY+8],[290,EY+27],[346,EY+27],[386,EY+8],[394,EY-8]],1.8,t,{pulse:(t*.7)%1}),knot(b,318,EY+29,4.2);lamp(b,40,150,190,AMB,.65,1.1);lamp(b,460,240,150,AMB,.5);if(u1>0)for(let i=0;i<8;i++){const a=T-.32-(i&1)*.35;if(a>0&&a<.5)b.dot(100+(i&1)*138+(hash(i,1)-.5)*110*a,EY-10-hash(i,2)*60*a+200*a*a,WD[4])}motes(b,t,14,[GOLD[4],GOLD[3]],{up:1});b.put(g)}
// the town: three tiers of houses on stilts, boats hung like lanterns, washing between them
const LAMPS=[[96,176],[212,214],[330,168],[452,206],[560,160],[656,214],[150,96],[400,84],[520,92]];
const town=()=>S_('ar2t',b=>{const RS=R('2a1f3a 453052 6b4a66 94707c b89a94'),deck=(x,y,w,sd)=>{for(let i=8;i<w;i+=38){b.fill([[x+i-3,y],[x+i+3,y],[x+i+3,440],[x+i-3,440]],(u,v,X,Y)=>tn(WD,.42-(u-x-i)*.05-(v-y)*.0016+(noise(u*.5,v*.1,sd)-.5)*.3,X,Y));b.tube([[x+i,y+12],[x+i+38,y+44]],1.4,1.4,WD[1],2)}b.fill([[x-6,y],[x+w+6,y],[x+w+6,y+8],[x-6,y+8]],(u,v,X,Y)=>tn(WD,.7-(v-y)*.06+(hash(floor(u/12),sd)-.5)*.25-((((u%12)+12)%12)<1?.3:0),X,Y));b.ln(x-6,y+8,x+w+6,y+8,WD[0]);for(let i=0;i<w;i+=7)if(hash(i,sd)>.6)b.ln(x+i,y+9,x+i+1,y+10+hash(i,sd,2)*8,C('#23484a'))},
  rope=(x0,y0,x1,y1,s,n,sd)=>{const q=[];for(let i=0;i<=10;i++){const u=i/10;q.push([lerp(x0,x1,u),lerp(y0,y1,u)+4*u*(1-u)*s])}b.curve(q,WD[4],2);for(let i=1;i<n;i++){const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+4*u*(1-u)*s,k=[SAIL,PLUM,TEAL,GOLD,NAVY][floor(hash(i,sd)*5)],w=6+hash(i,sd,2)*4,h=10+hash(i,sd,3)*9;b.fill([[x-w,y],[x+w,y],[x+w-1,y+h],[x+1,y+h-2],[x-w+1,y+h+1]],(u,v,X,Y)=>tn(k,.6+sin(u*.6)*.14-(v-y)*.012,X,Y))}};
 deck(20,128,300,1);[[34,128,54,40,PLUM,3],[104,128,62,50,NAVY,4],[182,128,46,36,TEAL,5],[244,128,60,46,RS,6]].forEach(a=>house(b,a[0],a[1],a[2],a[3],0,a[4],a[5]));deck(372,118,330,2);[[388,118,60,48,TEAL,7],[466,118,48,36,PLUM,8],[532,118,66,54,RUST.map(c=>mix(c,WD[2],.45)),9],[618,118,56,40,NAVY,10]].forEach(a=>house(b,a[0],a[1],a[2],a[3],0,a[4],a[5]));haze(b,SKY[3],.34);rope(92,92,184,96,10,6,1);rope(446,80,534,84,10,6,2);
 deck(-20,212,210,3);[[-10,212,76,56,TEAL,12],[84,212,70,48,PLUM,13]].forEach(a=>house(b,a[0],a[1],a[2],a[3],0,a[4],a[5],RS));deck(250,204,190,4);[[262,204,64,52,NAVY,14],[348,204,78,60,TEAL,15]].forEach(a=>house(b,a[0],a[1],a[2],a[3],0,a[4],a[5]));deck(500,198,240,5);[[512,198,84,62,PLUM,16],[612,198,64,46,TEAL,17],[688,198,60,54,NAVY,18]].forEach(a=>house(b,a[0],a[1],a[2],a[3],0,a[4],a[5],RS));haze(b,SKY[2],.1);
 rope(160,172,262,166,16,8,5);rope(428,160,512,158,15,7,6);for(let i=0;i<9;i++){b.ln(198+i*6,214+sin(i/8*PI)*7,202+i*6,214+sin((i+.6)/8*PI)*7,WD[4])}b.rim([1],-1,0,SKY[7],.3);return b},760,440);
function arr2(g,t,D){const b=B(),T=on2(t),e=ease(t/D),px=round(lerp(16,196,e)),py=round(lerp(46,-4,ease(seg(t,0,D*.8))));
 b.spr(S_('ar2s',b=>{sky(b,330,{mx:300,my:92,mr:44,stars:260,seed:14});moon(b,300,92,44);for(let i=0;i<26;i++){const x=i*24+hash(i,1)*10,h=14+hash(i,2)*24;b.box(x,212-h,18,h+140,SKY[3]);b.fill([[x-3,212-h],[x+21,212-h],[x+9,200-h]],SKY[3]);if(hash(i,3)>.4)b.box(x+6,218-h,3,4,GOLD[2])}return b},600,360),-px*.32,-30-py*.35);mist(b,130-py*.4,196-py*.4,t,.9,FOG[3],3,6);
 const ox=-px,oy=8-py;b.spr(town(),ox,oy);
 // boats turning slowly on their ropes
 [[210,150,.34,2],[470,142,.38,5],[332,60,.22,8]].forEach(([x,y,s,sd],i)=>{const a=sin(t*.9+i*2)*.05,X=x+ox+sin(t*.9+i*2)*5,Y=y+oy;b.ID=30;b.ln(X-18*s*3,Y-6,x+ox,Y-64,WD[4]);b.ln(X+18*s*3,Y-6,x+ox,Y-64,WD[4]);b.at(X,Y,s,a,i&1?-1:1,()=>ship(b,{seed:sd+30,masts:[],wound:0,lamp:1}));b.ell(X+4,Y+15*s*3,3.4,4.4,GOLD[1]);b.ell(X+4,Y+15*s*3,2.4,3.2,GOLD[4])});
 const LL=LAMPS.map(([x,y])=>[x+ox,y+oy]).filter(p=>p[0]>-50&&p[0]<W+50);LL.forEach(([x,y],i)=>{b.ID=0;b.ln(x,y-14,x,y+8,WD[4]);b.ell(x,y-14,3.4,4.4,GOLD[1]);b.ell(x,y-14,2.4,3.4,GOLD[4]);lamp(b,x,y-6,54,AMB,.75+.06*sin(t*5+i*2))});
 // chimney smoke, gulls made of folded cloth
 for(let i=0;i<18;i++){const u=(t*.13+i/18)%1,k=i%3,x=[128,404,560][k]+ox+sin(u*6+k)*5+u*16,y=[62,66,48][k]+oy-u*60;b.ID=0;b.ell(x,y,2+u*7,1.6+u*5,(m,v,X,Y)=>by(X,Y)>u*1.05+.1?FOG[2]:0)}
 for(let i=0;i<5;i++){const x=(t*26+i*110)%(W+80)-40,y=58+i*13+sin(t*2+i)*5,f=sin(t*9+i*2)*4;b.curve([[x-7,y-f],[x-2,y],[x,y+1],[x+2,y],[x+7,y-f]],SAIL[5],3)}
 // the two of them, backs to us, all of it in front of them
 const rise=ease(seg(T,.1,.9))*70,hx=118,hy=256-rise+e*8;cord(b,[[hx+24,hy+18],[hx+52,hy+30],[hx+84,hy+30],[hx+114,hy+20]],1.8,t,{pulse:(t*.6)%1});knot(b,hx+68,hy+32,4);[['rowan',hx],['wren',hx+136]].forEach(([w,x],i)=>{const o={x,y:hy+i*4+sin(T*2.1+i)*.8,s:.82,t:T,wind:.35,wx:-1,r:(i?-.05:.04)+ease(seg(T,2,2.6))*(i?.09:-.05),long:130};backBody(b,w,{...o,y:o.y-20});backHead(b,w,o);grade(b,[2,3,5],INK,.3);light(b,[2,3,5],{side:i?-1:1,c:'#ffc070',k:.75});reid(b,[2,3,5],40)});
 b.put(g);glow(g,hx+68,hy+32,18,P.red[2],.4);LL.forEach(([x,y])=>{if(!(x>100&&x<308&&y>hy-70))glow(g,x,y-14,15,P.gold[3],.45)});
 const q=seg(t,2.1,2.8);if(q>0&&t<D-.35){const n=floor(q*8);text(g,'Saltwick'.slice(0,n),316,176,{k:3,c:P.cream[4]});if(q>=1)thread(g,316,206,316+textW('Saltwick',3)*ease(seg(t,2.8,3.3)),206,t,1.5)}}
function arr3(g,t,D){const b=B(),T=on2(t),bg=S_('ar3',b=>{const q=new Buf(560,330);sky(q,330,{mx:300,my:92,mr:44,stars:120,seed:14});q.spr(town(),-150,-20);haze(q,SKY[3],.3);for(const[x,y,r]of[[70,96,17],[150,60,11],[262,110,20],[352,70,13],[430,120,22],[500,66,12]])for(const[k,c]of[[1,GOLD[1]],[.8,GOLD[2]],[.55,GOLD[3]]])q.ell(x,y,r*k,r*k,(u,v,X,Y)=>by(X,Y)<.62?c:0);b.spr(q,0,0);return b},560,330);b.spr(bg,-40-t*5,-24);
 const l=t>.3&&t<2.1,m=t>3&&t<4.8;face(b,'rowan',{x:156,y:130,s:1.14,t:T,mood:T>3.7?'laugh':'tender',open:T>3.8&&T<4.6||T>1.5&&T<1.6?.2:1.05,brow:-.5,gaze:T<2.6?[.7,-.7]:[.95,0],talk:l,wind:.25,light:amber,r:-.03});face(b,'wren',{x:334,y:132,s:1.14,t:T,flip:1,mood:T>2.7?'smirk':'tender',open:T>2.2&&T<2.3||T>5&&T<5.1?.1:.95,gaze:T<2.2?[.5,-.8]:[.95,.05],talk:m,wind:.25,wx:1,light:{...amber,side:-1},r:.04});const m3=pair(b,212,290,212+sin(T*2)*1.2,.62,t,{sag:9});light(b,[6],{...amber,side:1});lamp(b,244,60,150,AMB,.45);motes(b,t,16,[GOLD[4],GOLD[3]],{up:1});b.put(g);glow(g,...m3,18,P.red[2],.4)}
function arr4(g,t,D){const b=B(),T=on2(t);b.spr(S_('ar3',()=>0),-62-t*4,-30);const u=pop(T,.05,.35),back=ease(seg(T,2.9,3.2));face(b,'kid',{x:240+back*8,y:lerp(330,142,u)+back*6,s:1.5,t:T,yaw:.25,mood:'shock',open:T<.5?1.2:T<.62?0:1.12,blink:false,gaze:[key(T,[.7,-.55],[.85,.55],[1.3,.55],[1.4,0]),-.05],mouth:{o:.15,w:7},talk:t>.75&&t<2.5,wind:.15,r:.09*sin(T*1.6),brow:T>1.4?.1:-.7,light:amber});lamp(b,90,100,170,AMB,.5);b.put(g)}
FILMS.arrive=film({fade:[.3,.4],shots:[[3.9,arr1],[5.4,arr2],[5.6,arr3],[4.1,arr4,{}]],subs:[[2.75,3.85,'rowan','Oh.'],[9.55,12.15,'rowan','Somebody left the lights on.'],[12.25,14.85,'wren','Somebody built it on LEGS.'],[15.6,18.8,'kid','Nobody ever comes up that ladder.']],cues:[[0,'music','saltwick'],[.3,'sfx','grab'],[.65,'sfx','grab'],[1.6,'sfx','grab'],[3.9,'sfx','townSwell'],[6,'sfx','bellBuoy'],[14.95,'sfx','pop']]});

// ---------------- the Wreck-Singer
const WOODK=()=>({...KIT('wren',{look:{hair:1,acc:0,hairC:0,skin:1,coat:1,coatC:3,scarfC:3}}),who:'singer',skin:R('140c18 3a2028 6b3d30 9c6440 c8935c ecc98e'),hair:R('140c18 341c26 5a3230 845038 b07a4c'),brow:C('#341c26'),lip:R('2a141e 5a2c2c 8a4a38'),iris:R('101c2a 2c5460 7ab0a4 d8f4dc'),coat:R('140c18 341c26 5a3230 845038 b07a4c'),scarf:GOLD,hk:.9});
const lantern=(b,x,y,s,t)=>b.at(x,y,s,sin(t*1.7)*.1,1,()=>{b.ID=33;b.ln(0,-40,0,-14,BONE[2]);b.fill([[-8,-9],[8,-9],[13,12],[-13,12]],(u,v,X,Y)=>tn(R('b8742f e6a93a f9d667 fff3b5 fffdf0'),1-hypot(u,v-2)*.055,X,Y));b.fill([[-10,-9],[0,-18],[10,-9]],GOLD[2]);b.fill([[-15,11],[15,11],[15,16],[-15,16]],GOLD[1]);b.ln(-15,11,15,11,GOLD[4]);b.ln(-5,-9,-7,11,GOLD[1]);b.ln(5,-9,7,11,GOLD[1])});
function ws1(g,t,D){const b=B(),T=on2(t);b.spr(S_('ws0',b=>{b.px((x,y)=>tn(DRK,.1+noise(x*.02,y*.03,3)*.4,x,y,.6));ribs(b,[[60,300,250,-1,9],[150,310,280,-1,10],[470,300,260,1,9]]);haze(b,DRK[0],.5);return b}),0,0);
 const wake=T>1.75,sg=wake?.35+.5*abs(sin((T-1.75)*2.6)):0,K=S_('ws1k',WOODK),y=130-ease(t/D)*6,lx=lerp(-60,372,ease(seg(t,0,2.1)))+sin(t*1.7)*8,ly=96+sin(t*1.7+1)*5;
 head(b,K,{x:236,y,s:1.42,t:T*.0,yaw:.6,r:.03*sin(T*.9)+(wake?-.05*ease(seg(T,1.75,2.2)):0),open:wake?.95*ease(seg(T,1.72,1.9)):0,look:[key(T,[2.2,.1],[2.5,.8]),0],brow:-.6,bh:.4,pupil:.4,mouth:{o:sg,c:-.1,w:7.5},wind:0,long:150});
 // carving: grain, a split down the cheek, barnacles, a tin crown
 for(let i=0;i<b.d.length;i++)if(b.id[i]===1){const x=i%W,Y=i/W|0,n=noise(x*.05+Y*.012,Y*.3,8);if(n>.7)b.d[i]=mix(b.d[i],C('#3a2028'),.45)}b.ID=1;b.curve([[212,y-30],[207,y-4],[214,y+16],[208,y+44]],C('#140c18'),6);b.curve([[213,y-30],[208,y-4],[215,y+16]],C('#c8935c'),6);
 b.ID=5;for(let i=0;i<9;i++){const a=-2.55+i*.255,x=240+cos(a)*68,Y=y-24+sin(a)*76,h=i&1?20:32;b.fill([[x-9,Y+9],[x+9,Y+9],[x+cos(a)*h,Y+sin(a)*h]],(u,v,X,q)=>tn(GOLD,.7-(u-x)*.03+(noise(u*.2,v*.2)-.5)*.4,X,q))}b.tube([[172,y-52],[196,y-82],[240,y-96],[284,y-84],[306,y-54]],7,7,(u,v,X,Y)=>tn(GOLD,.55+(noise(u*.15,v*.15)-.5)*.5-(v-y+70)*.01,X,Y),6);[[196,y-80],[240,y-95],[283,y-82]].forEach(([x,Y])=>{b.ell(x,Y,5,5,GOLD[0]);b.ell(x,Y,4,4,C('#6da09a'));b.dot(x-1,Y-2,WHITE)});
 [[262,y+37],[270,y+42],[196,y+20],[264,y+30]].forEach(([x,Y],i)=>{b.ell(x,Y,5-i*.6,4.4-i*.5,BONE[1]);b.ell(x,Y-1,3.4,2.8,BONE[3]);b.ell(x,Y-1,1.4,1.2,DRK[0])});
 dark(b,lx,ly,205);lantern(b,lx,ly,1.25,t);lamp(b,lx,ly,130,C('#ffc070'),.75);motes(b,t,26,[FOG[2],FOG[3]],{});b.put(g);glow(g,lx,ly,54+3*sin(t*9),'#c8803a',.6);glow(g,lx,ly,15,'#fff3b5',.6);
 if(wake)for(let i=0;i<4;i++){const u=((t-1.75)*.55+i/4)%1,r=20+u*200;if(t-1.75>i*.45)for(let a=-.9;a<.9;a+=.05)px(g,264+cos(a)*r,y+40+sin(a)*r*.8,dither(P.fog[4],1-u))}}
const SCL=R('0a1220 14263a 22405a 38647a 5c9290 a4cbb0');
function ws2(g,t,D){const b=B(),T=on2(t),cx=246,cy=134,op=T<.35?0:pop(T,.35,.75)*(T>1.35&&T<1.47?.1:1),pw=lerp(46,17,ease(seg(T,.8,1.15)))+(T>1.6?sin(T*9)*1.5:0),dx=key(T,[1.1,0],[1.25,-20],[1.9,-20],[2,8]);const z=1+t*.03;
 const top=x=>cy-118*z*op*Math.pow(max(0,1-((x-cx)/(186*z))**2),.62)+6,bot=x=>cy+96*z*op*Math.pow(max(0,1-((x-cx)/(186*z))**2),.7)+2;
 b.px((x,y)=>{const a=top(x),q=bot(x);if(y<a||y>q||op<.03){const d=y<a?a-y:y-q,row=floor((y+floor(x/26)%2*8)/16),sx=((x+row%2*13)%26)-13,sy=((y%16)+16)%16-4,sc=1-hypot(sx/13,sy/13);let v=.36+sc*.3+(noise(x*.02,y*.03,4)-.5)*.5-abs(x-cx)*.0008+(d<9?.24:d<15?-.2:0)+(y<cy?.05:-.08);return tn(SCL,v,x,y,.5)}
   const ex=x-cx-dx,ey=y-cy,r=hypot(ex,ey*1.03);if(y-a<9)return SCL[0];if(r<92){const hl=hypot(ex+34,(ey+40)*1.3);if(hl<17)return C('#fff3b5');if(hl<22)return C('#e6a93a');const p=hypot(ex/pw,ey/66);if(p<1){return C('#07060f')}if(p<1.16)return SCL[1];const an=atan2(ey,ex);let v=.32+(noise(an*14,r*.05,6)-.5)*.7+r*.0034+ey*.002;return r>86?SCL[0]:tn(R('123038 246058 4a9a80 90d4a4 dcf8c4'),v,x,y,.6)}
   return tn(R('3a4a60 7c8ea0 b4c4c4 dce4d4'),.8-r*.002+(noise(x*.09,y*.09,7)>.68?-.25:0)-(y-a<22?.3:0),x,y)});
 // what it is looking at: two small people and one red line
 if(pw<30){const x=cx+dx,y=cy+30;b.ID=0;[[-8,RUST[3],-1],[8,TEAL[3],1]].forEach(([d,c])=>{b.box(x+d-2,y-10,4,8,c);b.box(x+d-2,y-14,4,4,d<0?C('#966443'):C('#35498a'));b.box(x+d-2,y-2,1,4,SKY[4]);b.box(x+d+1,y-2,1,4,SKY[4])});b.ln(x-6,y-6,x+6,y-6,THR[3])}
 dark(b,cx-60,cy-30,330,.9);b.put(g);glow(g,cx+dx-34,cy-40,40,'#c8803a',.35)}
// the whole beast, bow to the left. 0,0 = keel under the neck; j jaw 0..1
const beast=(b,t,j)=>{b.ID=1;b.at(120,-34,1.32,.05,-1,()=>ship(b,{seed:2,t,masts:[[-42,-112],[14,-128]]}));b.ID=2;const G_=(q=0)=>(u,v,X,Y)=>{const r=floor((v+300)/7),s=((u+r%2*5+600)%10)-5,e=((v+300)%7)-3;return tn(SCL,.5+q-(v+52)*.0046+(noise(u*.07,v*.07,9)-.5)*.45+(1-hypot(s/5,e/4))*.14,X,Y,.5)};
 const jd=j*34;b.fill(sp([[30,-6],[18,10],[-34,24+jd*.7],[-84,16+jd],[-108,-2+jd,1],[-92,-10+jd*.9],[-40,-2+jd*.5],[10,-22]]),G_(-.12));b.fill(sp([[-94,-14],[-50,-18],[-6,-26],[14,-16],[-2,-4+jd*.3],[-40,-1+jd*.5],[-90,-8+jd*.9]]),(u,v,X,Y)=>tn(R('12060f 2a0c1c 4c1430 7a2444'),.3+(u+90)*-.002+(noise(u*.1,v*.1)-.5)*.5,X,Y));
 for(let i=0;i<11;i++){const x=-98+i*9,y=-10+jd*(.92-i*.05),h=11+(i*7%4)*4;b.fill([[x-3.4,y+2],[x+3.4,y+2],[x-1.5,y-h]],(u,v)=>u<x-1?BONE[5]:BONE[3])}
 b.fill(sp([[44,-34],[30,-84],[-10,-108],[-60,-98],[-98,-62],[-116,-34,1],[-96,-24],[-50,-24],[-6,-30],[16,-14]]),G_(.08));b.tube([[-114,-34],[-92,-26],[-48,-26],[-4,-32]],4.6,4,(u,v,X,Y)=>tn(SCL,.86-(v+30)*.03,X,Y),5);for(let i=0;i<12;i++){const x=-108+i*9,h=12+(i*5%4)*4;b.fill([[x-3.4,-26],[x+3.4,-26],[x+1,-26+h]],(u,v)=>u<x-.5?BONE[5]:BONE[3])}
 for(let i=0;i<4;i++)b.tube([[22+i*8,-70+i*4],[28+i*8,-46],[20+i*8,-22]],2.6,1.8,SCL[1],4);for(let i=0;i<6;i++)b.fill([[-52+i*15,-98-(i<3?i*4:14-i*3)],[-42+i*15,-122-i%2*10],[-34+i*15,-98-(i<3?i*4:12-i*4)]],G_(-.1));
 b.ell(-58,-66,19,18,SCL[0]);b.ell(-58,-66,16.5,15.5,(u,v,X,Y)=>tn(R('3c7468 74b498 b8e8bc f0fcdc'),.8-hypot(u+63,v+70)*.04,X,Y));b.ell(-63,-65,6.4,9.5,INK);b.ell(-66,-70,2.4,2.8,WHITE);b.tube([[-82,-80],[-58,-90],[-34,-76]],4,5.6,G_(.12),4);
 b.fill(sp([[14,-6],[34,-12],[62,16+sin(t*2)*4],[46,14],[44,30+sin(t*2)*5],[30,16],[16,26]]),(u,v,X,Y)=>tn(SCL,.5+(sin((u-v*.3)*.7)>.4?-.25:.1),X,Y));
 // the wooden singer on the brow, holding the lamp out on its rod
 const W_=R('140c18 341c26 6b3d30 9c6440 c8935c ecc98e');b.ID=3;b.fill(sp([[-14,-98],[-38,-104],[-46,-124],[-36,-142],[-22,-136],[-14,-116]]),(u,v,X,Y)=>tn(W_,.5-(u+30)*.012+((((v+u*.5)%7)+7)%7<1?-.25:0),X,Y));b.ell(-34,-150,9,10.5,(u,v,X,Y)=>tn(W_,.62-(u+36)*.04,X,Y));b.tube([[-28,-158],[-18,-146],[-12,-126],[2,-112]],7,2.4,W_[2],5);b.ln(-41,-151,-38,-151,INK);b.ell(-39,-144,1.8,1+j*2.6,INK);for(let i=-2;i<=2;i++)b.fill([[-35+i*4-2.4,-158+abs(i)],[-35+i*4+2.4,-158+abs(i)],[-35+i*5.4,-168+abs(i)*2]],GOLD[3+(i&1)]);
 const rod=[[-38,-126],[-62,-150],[-94,-160],[-122,-146],[-128,-128]];b.tube(rod,2.6,1.2,W_[4],6);b.tube([[-40,-124],[-52,-128],[-60,-146]],3,2.4,W_[4],4);lantern(b,-128,-98,.8,t);return b.pt(-128,-98)};
function ws3(g,t,D){const b=B(),T=on2(t),rise=ease(seg(t,.2,2.2)),roar=ease(seg(T,2.5,2.8))*(1-ease(seg(T,4.6,5.2))*.5),j=.12+.1*sin(t*3)+roar*.8,sh=(t<2.2?1.6*sin(rise*PI)+.4:0)+roar*3*(T<4.6?1:.3),push=ease(seg(t,2.2,4.4)),c={z:1+push*.16,x:push*8,y:push*-8,shake:sh,t};
 b.spr(S_('ws3s',b=>{sky(b,220,{mx:110,my:70,mr:24,stars:120,k:.5,seed:21});moon(b,110,70,24);ribs(b,[[70,214,130,-1],[24,220,150,-1],[500,220,150,1]]);haze(b,SKY[2],.45);const q=new Buf(540,320);ground(q,196,{mx:110,seed:12,cx:220,pool:.55});b.spr(q,0,0);return b},540,320),-30-push*6+sin(t*47)*sh*.4,-18);
 rain(b,t,26,{slant:-.12});let lp_;cam(b,c,1,()=>{b.push(322,186+(1-rise)*180,.94,lerp(-.34,-.02,rise)+sin(t*1.3)*.012);lp_=beast(b,t,j);b.pop()});grade(b,[1],SKY[1],.28);grade(b,[2,3],SKY[2],.12);b.rim([1,2,3,33],-1,0,SKY[7],.6);b.rim([1,2,3,33],0,-1,SKY[6],.4);b.ID=0;
 lamp(b,lp_[0],lp_[1],150,C('#ffc070'),1);
 // the seabed closes over its belly: heaped sand, falling sheets of it, spray
 cam(b,c,1,()=>{b.fill(sp([[170,244,1],[214,228],[270,214],[340,206],[420,203],[520,198],[560,290,1],[150,300,1]]),(u,v,X,Y)=>tn(SAND,.62-(v-204)*.011+(noise(u*.06,v*.2,6)-.5)*.4,X,Y,.6))});
 if(t<3)for(let i=0;i<110;i++){const u=(t*(.8+hash(i,3)*.8)+hash(i,1))%1,x=190+hash(i,2)*300,y=lerp(214-rise*120*hash(i,4),226,u*u);b.ID=0;b.ln(x,y,x+1,y+3+hash(i,5)*6*(1-rise*.5),SAND[4+i%3])}for(let i=0;i<30;i++){const u=(t*.9+hash(i,8))%1;if(t<2.6){const x=170+hash(i,9)*320+(hash(i,7)-.5)*60*u;b.ell(x,216-u*46,3+u*13,2+u*9,(m,v,X,Y)=>by(X,Y)>.35+u*.65?SAND[4]:0)}}
 const bx=round(-push*10),lean=roar>.3?'brace':'stand',k=ease(seg(T,2.4,2.7)),A=actor(b,'rowan',{x:126+bx,y:214,s:.82,t:T,pose:['stand','brace',k],wind:.25+roar*1.1,mood:'set'}),N=actor(b,'wren',{x:62+bx,y:209,s:.82,t:T,pose:['stand','brace',k],wind:.25+roar*1.1,mood:roar>.3?'shock':'angry'});light(b,[1,2,3,4,5,11,12,13,14].filter(i=>i>3),{side:1,c:'#ffc070',k:.7,shade:'#141c42',a:.18});
 if(roar>.1)streaks(b,-t+20,round(22*roar),[FOG[4],FOG[3],SKY[7]],560,70);b.put(g);thread(g,...N.near,...A.far,t,roar>.3?1:6,{hum:roar});glow(g,lp_[0],lp_[1],48+3*sin(t*9),'#c8803a',.6);glow(g,lp_[0],lp_[1],13,'#fff3b5',.6);
 const q=seg(t,3,3.35);if(q>0&&t<D-.1){const s='THE WRECK-SINGER',w=textW(s,2),x=round(W/2-w/2),y=224;g.fillStyle=dither('#0a0716',.85*q);g.fillRect(0,y-6,W,24);text(g,s,x+round((1-ease(q))*60),y-2,{k:2,c:P.cream[4]});for(let i=0;i<w*ease(seg(t,3.2,3.7));i+=6)rect(g,x+i,y+15,4,1,P.gold[3])}}
FILMS.wrecksinger=film({fade:[.5,.3],shots:[[3.6,ws1],[2.5,ws2],[5.9,ws3]],cues:[[0,'music',null],[.2,'sfx','lampCreak'],[1.75,'sfx','singer'],[3.95,'sfx','eyeOpen'],[4.5,'sfx','heart'],[6.2,'sfx','rumble'],[8.6,'sfx','roar'],[9.1,'music','wrecksinger']]});

// ---------------- the first memory
const wave=(b,y,t,amp,len,sd,r,q0=0)=>{const p=[[-10,H+20,1]],f=x=>y-amp*(1-abs(sin(x/len+t*.9+sd)))**1.6-amp*.35*sin(x/len*2.3-t*1.4+sd*2);for(let x=-10;x<=W+10;x+=10)p.push([x,f(x)]);p.push([W+10,H+20,1]);b.fill(p,(u,v,X,Y)=>{const d=v-f(u);return d<1.6+noise(u*.08+t,sd)*3&&noise(u*.05-t*.5,sd,4)>.4?r[4]:tn(r,.62+q0-d*.012+(noise(u*.03-t*.4,v*.09+sd,5)-.5)*.55,X,Y,.6)})};
const SEA=R('070a1c 0e1836 1a2c54 34507c a4bccc'),SEA2=R('060818 0b122a 142244 243c66 7c98b4'),stormSky=()=>S_('m1s',b=>b.px((x,y)=>{const n=noise(x*.012,y*.03,8)*.6+noise(x*.04,y*.08,9)*.4;return tn(R('080818 10122a 1c1e40 2e3058 484a72 6c6c8c'),.08+n*.75+(y/H)*.15+bl(x,y,330,60,170,90)*.35,x,y,.8)}),700,310);
const WET={wet:.85,wind:1.15};
function mem1(g,t,D){const b=B(),T=on2(t),fl=t>1.05&&t<1.3||t>1.42&&t<1.5;b.spr(stormSky(),-t*6-10,0);if(fl){const p=[[350,0],[338,34],[352,50],[330,88],[340,104],[322,138]];b.curve(p,FOG[5],1);b.curve(p.map(q=>[q[0]+1,q[1]]),FOG[5],1);tone(b,FOG[4],.16)}
 wave(b,150,t,16,70,1,SEA2);wave(b,172,t*1.1,20,90,2.2,SEA2,.06);const r=sin(t*1.1)*.03,dy=sin(t*1.1+.6)*6;
 // left: the last boards of a pier. right: a deck going down
 b.ID=0;for(const x of[20,74,128]){b.fill([[x-5,170],[x+5,170],[x+6,H],[x-6,H]],(u,v,X,Y)=>tn(WD,.45-(u-x)*.05+(noise(u*.4,v*.1,x)-.5)*.4,X,Y))}b.fill(sp([[-10,166,1],[150,166,1],[168,170,1],[156,174],[162,179,1],[-10,178,1]]),(u,v,X,Y)=>tn(WD,.7-(v-166)*.05-((((u%17)+17)%17)<1.4?.4:0)+(noise(u*.1,v)-.5)*.2,X,Y));
 b.at(368,212+dy,.92,.16+r,-1,()=>{ship(b,{seed:6,t:t*2,wound:0,masts:[[-6,-150]]})});b.ID=0;const A=actor(b,'rowan',{x:128,y:167,s:.86,t:T,pose:'brace',mood:'set',...WET}),N=actor(b,'wren',{x:318,y:178+dy,s:.86,t:T,flip:1,pose:['brace','reach',.5+.5*sin(T*2)],mood:'shout',r:-.05,...WET,wind:.62,wx:1});light(b,[1,2,3,4,5,11,12,13,14],{side:1,c:fl?FOG[5]:SKY[6],k:.7,shade:SEA[1],a:.2});
 // a line round Wren's middle runs back to the mast. Easy to miss the first time.
 b.ID=0;b.tube([[N.hip[0]-6,N.hip[1]-9],[N.hip[0]+10,N.hip[1]-10],[N.hip[0]+34,N.hip[1]-6],[392,146+dy]],1.4,1.2,(u,v)=>SAIL[floor(u/3)&1?3:5],6);wave(b,216,t*1.25,20,84,4,SEA,.04);wave(b,246,t*1.4,22,110,5.5,SEA,.1);rain(b,t,120,{slant:-.6});b.put(g);thread(g,...A.near,...N.near,t,1,{hum:1.4})}
// strands snap one at a time as the cut comes
const rope1=(b,t,y,n,o={})=>{cord(b,[[-20,y+3],[120,y+sin(t*37)*1.2],[240,y],[360,y+sin(t*41)*1.2],[W+20,y-3]],4.6,t,{pulse:(t*.8)%1});b.ID=9;for(let i=0;i<n;i++){const x=(o.x||262)+(hash(i,1)-.5)*30,d=i&1?1:-1,a=(t*3+i)%6.28;b.curve([[x,y+d*3],[x+8+i*3,y+d*(11+i*2)],[x+17+i*4,y+d*(9+i*4)+sin(a)*3]],THR[i%2+2],5)}};
function mem2(g,t,D){const b=B(),T=on2(t);b.spr(stormSky(),-60-t*8,-10);wave(b,196,t,30,120,3,SEA2);wave(b,232,t*1.2,26,140,1,SEA,.05);rope1(b,t,136,1);const u=pop(T,.9,1.5),op=T>1.7?pop(T,1.7,2.05):.12;shears(b,{x:lerp(60,214,u),y:lerp(420,190,u),s:1.08,r:-1.08+sin(T*9)*.008,open:op,hand:'rowan'});light(b,[6,7],{side:1,c:SKY[8],k:.7,shade:SEA[1],a:.14});
 for(let i=0;i<9;i++){const x=(i*61+t*20)%W;drip(b,x,142,t*.8+i*.37,SKY[8])}rain(b,t,90,{slant:-.6});b.put(g);glow(g,250,136,60,P.red[2],.4)}
function mem3(g,t,D){const b=B(),T=on2(t);b.spr(stormSky(),-120-t*6,-20);wave(b,214,t,26,130,2,SEA2);const l=t>2.35&&t<3.2;face(b,'rowan',{x:212-t*3,y:126,s:1.26,t:T,yaw:.72,mood:'set',brow:key(T,[1.6,.75],[2.2,.05]),mouth:{c:-.35},gaze:[key(T,[.6,.9],[.75,.55],[1.55,.55],[1.7,.95]),key(T,[.6,0],[.75,.95],[1.55,.95],[1.7,-.02])],talk:l?.24+.2*sin(t*17):0,...WET,r:.02,red:.55,light:{side:1,c:SKY[7],k:.8,shade:SEA[1],a:.24}});
 [[-24,4],[15,-6],[-54,30],[32,14]].forEach(([x,y],i)=>drip(b,212+x*1.26,126+y*1.26,t*1.2+i*.31,SKY[8]));rain(b,t,130,{slant:-.6});b.put(g)}
function mem4(g,t,D){const b=B(),T=on2(t),p=ease(t/D),j=sin(T*21)*1.2;b.spr(stormSky(),-90+t*6,-14);wave(b,206,t,28,120,4,SEA2);const y1=t>.25&&t<1.4,y2=t>2&&t<3.7;face(b,'wren',{x:262-p*8-(y1||y2?5:0),y:128+j*.5,s:1.24+p*.16,t:T,flip:1,yaw:.55,mood:y1||y2?'shout':'plead',brow:y1||y2?.35:-1,open:1,gaze:[.55,.05],talk:y1||y2?.75+.35*sin(t*(y2?9:14)):.12,tears:1,...WET,wx:1,r:.05+(y2?.04*sin(T*8):0),red:.5,light:{side:-1,c:SKY[7],k:.8,shade:SEA[1],a:.2}});
 // the rope again, hard across the shoulders and drawn back out of frame
 b.ID=0;band(b,[[150,262],[218,238],[292,232],[380,214],[W+20,176]],()=>5,WD,{knit:0});rain(b,t,130,{slant:.6});b.put(g)}
function mem5(g,t,D){const b=B(),T=on2(t),cl=ease(seg(T,.5,2.3));b.spr(stormSky(),-150,-30);const y=134+sin(t*53)*cl*1.6;b.push(-52,-46,1.24);rope1(b,t,y,1+floor(cl*7),{x:244});shears(b,{x:212,y:y+52,s:1.05,r:-1.08+sin(T*13)*.01,open:lerp(.72,.26,cl),hand:'rowan'});b.pop();light(b,[6,7],{side:1,c:SKY[8],k:.7,shade:SEA[1],a:.12});rain(b,t,70,{slant:-.6});b.put(g);glow(g,280,136,50+50*sin(t*22)*cl*.2,P.red[2],.3+cl*.3)}
function mem6(g,t,D){const b=B(),T=on2(t);b.spr(stormSky(),-60,0);head(b,KIT('rowan'),{x:208,y:138,s:2.7,t:T,yaw:.55,open:key(T,[.35,.95],[.42,.05],[.5,.9],[.95,.9],[1.15,0]),look:[.7,.1],brow:key(T,[.3,.5],[1,-.5]),mouth:{},wet:.85,wind:.6,redA:.9,redX:30,redY:54,redR:110,tone:-.12});light(b,[1,2,4],{side:1,c:SKY[7],k:.6,shade:SEA[1],a:.18});rain(b,t,60,{slant:-.6});b.put(g)}
function mem7(g,t,D){const b=B();b.d.fill(C('#05050c'));const k=ease(seg(t,.06,.8)),d=k*250;if(t<.06){b.put(g);rect(g,0,132,W,3,P.red[5]);return}[-1,1].forEach(s=>{const x=240+s*(6+d),p=[[240+s*260,134]];for(let i=1;i<=6;i++){const u=i/6;p.push([lerp(240+s*260,x,u),134+sin(u*5+t*16*s)*u*26*(1-k*.6)+u*u*k*40])}if(k<.98)cord(b,p,4,t)});for(let i=0;i<24;i++){const a=hash(i,1)*TAU,r=k*(30+hash(i,2)*120);b.dot(240+cos(a)*r,134+sin(a)*r+k*k*40,THR[2+i%3])}b.put(g)}
function mem8(g,t,D){const b=B(),T=on2(t);set(b,'seabed',{x:-30-t*3,y:-16});mist(b,136,184,t,1,FOG[4],3,8);const off=ease(seg(T,3.4,4.1)),K=T<2.4?T:max(2.4,T-.9),l1=t>1&&t<2.4,l2=t>4&&t<5.9;
 face(b,'wren',{x:338+off*26,y:128+off*2,s:1.14,t:T,flip:1,yaw:.75-off*.45,mood:l1||K<2.5?'angry':'sad',open:T<.35||T>4.9&&T<5?0:.92,brow:.45,gaze:[key(K,[.5,.3],[.7,.95],[2.4,.95],[2.6,-.4]),key(K,[.5,.8],[.7,0],[2.4,0],[2.6,.5])],talk:l1,wind:.3,wx:1,red:.5*(1-off*.6),light:{side:-1,c:SKY[7],k:.6,shade:SKY[2],a:.14}});
 face(b,'rowan',{x:148,y:128,s:1.14,t:T,mood:'worried',open:T<.5||T>2.9&&T<3?0:1.05,gaze:[key(K,[.8,.4],[1.3,.9],[2.7,.9],[3,.3],[4.2,.3],[4.4,.9]),key(K,[.8,.9],[1.3,0],[2.7,0],[3,.9],[4.2,.9],[4.4,0])],talk:l2,wind:.3,red:.6,light:{side:1,c:SKY[8],k:.7,shade:SKY[2],a:.14}});
 const m8=pair(b,206,284+off*20,212+sin(T*2)*1.2,.62,t,{sag:10-off*7});light(b,[6],{side:1,c:SKY[8],k:.6,shade:SKY[2],a:.14});b.put(g);glow(g,...m8,24,P.red[2],.45)}
FILMS.memory1=film({fade:[.5,.8],shots:[[3.6,mem1,{look:'memory'}],[3,mem2,{look:'memory'}],[3.7,mem3,{look:'memory'}],[4.2,mem4,{look:'memory'}],[2.7,mem5,{look:'memory'}],[1.5,mem6,{look:'memory'}],[1.7,mem7,{vig:0}],[7,mem8,{in:'dissolve',d:.7}]],
 subs:[[8.9,10.2,'rowan',"I'm sorry."],[10.5,12.1,'wren','Let me go!'],[12.2,14.4,'wren','Rowan! LET ME GO!'],[21.35,23.6,'wren','You had the shears.'],[24.3,27.2,'rowan',"I don't... I don't remember that."]],
 cues:[[0,'music','memory'],[0,'sfx','storm'],[1.05,'sfx','thunder'],[4.5,'sfx','shearsOpen'],[10.5,'sfx','gust'],[15,'sfx','strandSnap'],[15.8,'sfx','strandSnap'],[16.4,'sfx','strandSnap'],[18.7,'sfx','snip'],[18.7,'music',null],[20.4,'sfx','windLow']]});
})();
