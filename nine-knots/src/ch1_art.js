// Chapter 1 painters: seabed, wrecks, the climb, Saltwick, the attic, under the pier. Uses KIT only.
const ART1=(()=>{'use strict';
const ink=P.ink,{pix,tn,cut,shade,shadow,wood,rope,net,barrel,crate,buoy,hull,clap,shing,deck:deckTex,sail:sailTex,at,DK,SB,SL,WL,SA,stilt,brace,beam,stairs,cloth,sway,halo}=KIT;
const ph=KIT.ph,loop=(t,k,d=12)=>t*TAU*k/d;
/* ---- seabed ---- */
const SD=['#1b1a38','#302f58','#4b4873','#69638b','#8880a0','#aaa0b3','#cfc4c6'],RK=['#12132c','#1f2244','#31375f','#48517c','#66719a','#929cba'];
const horizon=x=>116+round(noise(x/70,1,3)*16+noise(x/19,2,4)*5);
// o: {path:x=>y centre of the trodden path, gaps:[[x,y,w,h]]}
const seabed=(g,x0,y0,w,h,o={})=>{const jag=(a,b)=>noise(a/9,b,77)*7-3;g.drawImage(pix(w,h,(i,j)=>{const x=i+x0,y=j+y0,t=horizon(x);if(y<t)return;const d=clamp((y-t)/170);
  for(const q of o.gaps||[]){const l=q[0]+jag(y,1),r=q[0]+q[2]+jag(y,2),a=q[1]+jag(x,3),b=q[1]+q[3]+jag(x,4);if(x>l-2&&x<r+2&&y>a-2&&y<b+2){if(x<l||x>r||y<a||y>b)return SD[5];const e=min(x-l,r-x,(y-a)*.6);return e<7+noise(x/5,y/7,8)*4&&(y-a<16||x-l<8)?tn(RK,3.6-e*.32+(noise(x/7,y/4,9)-.5)*2,x,y):e<18&&y-a<34?tn(RK,1.1,x,y):'#0a0a1e'}}
  const s=lerp(2,8,d),rp=sin(y/s*2.6+noise(x/(s*8),y/(s*2.2),7)*7),n=noise(x/64,y/24,9);let v=3.5-d*.9+rp*.42+(n-.5)*1.6;
  if(o.path){const e=abs(y-o.path(x)-noise(x/20,3,6)*10+5)/26;if(e<1){v+=.5+(1-e)*1.1;if(hash(x>>1,y,31)<.03)v-=1.3}}
  const pool=noise(x/38,y/9,19);if(pool>.79&&d>.05){const e=pool-.79;return e<.014?SD[1]:noise(x/6,y,23)>.66?SD[5]:tn(SD,1.4+(1-d),x,y)}
  if(hash(x,y,5)<.008)v+=1.6;else if(hash(x,y,6)<.008)v-=1.4;if(y-t<2)v=5;return tn(SD,v,x,y)}),x0,y0);
  // litter: shells, starfish, pebbles, weed
  for(let i=floor((x0-20)/17);i<(x0+w+20)/17;i++){const y=horizon(i*17)+10+hash(i,2,8)*230,x=i*17+hash(i,1,8)*12,k=hash(i,3,8);if((o.gaps||[]).some(q=>x>q[0]-14&&x<q[0]+q[2]+14&&y>q[1]-12&&y<q[1]+q[3]+12))continue;
   if(k<.35){disc(g,x,y,2.6,2,RK[1]);disc(g,x-.5,y-.6,2,1.4,RK[4]);px(g,x-1,y-1,RK[5])}else if(k<.55){rect(g,x-1,y,4,2,SA[2]);rect(g,x,y-1,2,1,SA[4]);px(g,x,y,SA[1]);px(g,x+2,y,SA[1])}else if(k<.63){const c=P.rust;rect(g,x-3,y,7,2,c[3]);rect(g,x-1,y-3,2,7,c[3]);px(g,x-2,y+3,c[2]);px(g,x+2,y+3,c[2]);px(g,x-1,y-2,c[4]);px(g,x-2,y,c[4])}else if(k<.8){for(let a=0;a<4;a++){const L=4+hash(i,a,9)*7;for(let b=0;b<L;b++)px(g,x+a*2+sin(b*.5+a)*1.5,y-b,P.moss[b>L-3?3:1+a%2])}}else if(k<.9){const c=[P.teal,P.gold,P.plum][floor(hash(i,4,8)*3)];disc(g,x,y,3,2,ink);disc(g,x,y-.6,2.4,1.5,c[3]);px(g,x-1,y-1,c[5]);px(g,x,y,c[1])}else rect(g,x,y,2,1,RK[4])}};
const rock=(w,h,s,mossy=1)=>memo('a_rk'+[w,h,s],()=>layer(w+2,h+2,g=>g.drawImage(pix(w,h,(x,y)=>{const u=(x+.5)/w*2-1,v=(y+.5)/h,top=(abs(u)**2.4)*.62+(noise(x/7,s,3)-.5)*.34+.1;if(v<top||v>1-(abs(u)**6)*.3)return;const f=noise(x/11+s,y/8,s)*.7+noise(x/4,y/4,s+1)*.3,l=v-top;let t=l<.09?4.6:l<.32?3.4-u*.8:2.2-u*.9-l;t+=(f-.5)*2.6;if(mossy&&l<.2&&noise(x/8,y/3,s+9)>.52)return tn(P.moss,3-l*6,x,y);if(noise(x/3,y/9,s+4)>.8)t-=1.4;if(hash(x>>1,y>>1,s)>.986)return SA[4];return tn(RK,t,x,y)}),1,1),ink));
// things the sea left standing in the sand: everybody's furniture. tilt(sprite) leans a sprite by whole-pixel rows, sunk hides its foot
const sunk=(c,k,n=5)=>layer(c.width+10,c.height,g=>{const h=c.height-n;for(let y=0;y<h;y++)g.drawImage(c,0,y,c.width,1,5+round((h/2-y)*k),y+n,c.width,1);for(let i=0;i<c.width+4;i++){const e=2+round(noise(i/5,1,3)*3);rect(g,i+3,c.height-e,1,e,SD[3]);px(g,i+3,c.height-e,SD[5])}});
const clock=()=>memo('a_clk',()=>sunk(layer(24,66,g=>{const c=P.plum;rect(g,3,6,18,58,c[2]);rect(g,3,6,2,58,c[4]);rect(g,19,6,2,58,c[1]);rect(g,1,3,22,4,P.gold[3]);rect(g,1,3,22,1,P.gold[5]);poly(g,[[4,3],[12,-2],[20,3]],c[3]);disc(g,12,15,7,7,P.gold[2]);disc(g,12,15,6,6,P.cream[4]);line(g,12,15,12,11,ink);line(g,12,15,15,16,ink);rect(g,7,26,10,30,'#17122c');rect(g,7,26,10,1,P.gold[2]);line(g,12,27,10,44,P.gold[3]);disc(g,10,46,3,3,P.gold[4]);rect(g,2,58,20,3,c[1])},ink),.12));
const brolly=(i=0)=>memo('a_brl'+i,()=>sunk(layer(46,46,g=>{const c=[P.gold,P.teal,P.plum][i%3],d=[P.teal,P.cream,P.gold][i%3];for(let y=0;y<18;y++){const b=round(sqrt(1-((18-y)/18)**2)*21);for(let x=-b;x<b;x++){const p=floor((x/b+1)*3);px(g,23+x,3+y,(p%2?c:d)[clamp(4-floor((x+b)/(2*b)*2.6)-(y>14?1:0),1,5)])}}for(let k=0;k<6;k++)disc(g,5+k*7,21,2.6,2,ink);rect(g,22,0,2,44,P.wood[4]);rect(g,22,4,2,16,'rgba(20,16,40,.3)')},ink),-.22,3));
const trunk=i=>memo('a_trk'+i,()=>layer(50,34,g=>{const c=[P.teal,P.rust,P.plum][i%3];rect(g,6,2,36,9,P.wood[1]);rect(g,8,3,32,6,P.wood[2]);rect(g,6,2,36,1,P.wood[5]);wood(g,6,17,36,13,c,5);for(const x of[6,23,39]){rect(g,x,17,3,13,P.gold[2]);rect(g,x,17,1,13,P.gold[4])}
 [P.gold,P.plum,SA,P.teal].forEach((q,k)=>{for(let y=0;y<9+k*2;y++){const x=7+k*9+round(sin(y*.5+k)*1.4);rect(g,x,11+y,8,1,q[y<2?5:3-(y>7?1:0)]);px(g,x+1,11+y,q[4]);if(y%4===1)px(g,x+4,11+y,q[5])}});for(let k=0;k<48;k++)rect(g,k+1,31-round(noise(k/5,2,4)*2),1,3,SD[3])},ink));
const crockery=()=>memo('a_crk',()=>layer(34,22,g=>{for(let k=0;k<5;k++){rect(g,3+k%2,17-k*2,15,2,P.cream[4]);rect(g,3+k%2,18-k*2,15,1,P.teal[3])}disc(g,25,14,6,5,P.teal[3]);disc(g,23,12,3,2,P.teal[5]);line(g,30,13,33,9,P.teal[3],2);rect(g,22,7,6,2,P.teal[4]);rect(g,24,5,2,2,P.gold[4]);rect(g,6,4,7,5,P.gold[3]);rect(g,6,4,7,1,P.gold[5]);rect(g,13,5,2,3,P.gold[2])},ink));
const wheel=()=>memo('a_whl',()=>sunk(layer(44,44,g=>{for(let i=0;i<120;i++){const a=i/120*TAU;for(let q=16;q<20;q++)px(g,22+cos(a)*q,22+sin(a)*q,P.gold[q===19?4:q===16?1:3])}for(let i=0;i<4;i++){const a=i*PI/4;line(g,22-cos(a)*21,22-sin(a)*21,22+cos(a)*21,22+sin(a)*21,P.wood[i%2?5:4],2)}disc(g,22,22,5,5,P.gold[2]);disc(g,21,21,3,3,P.gold[5])},ink),0,12));
const anchor=()=>memo('a_anc',()=>layer(40,40,g=>{const c=RK;disc(g,20,6,4,4,c[4]);disc(g,20,6,2,2,ink);wood(g,18,9,4,24,['#1b2038','#2d3658','#465379','#66749a','#8a98b5','#b4bfce','#d5dce0'],3);rect(g,11,13,18,3,c[4]);rect(g,11,15,18,1,c[2]);for(let i=0;i<=20;i++){const a=i/20*PI;const x=20+cos(a)*14,y=20+sin(a)*13;rect(g,x-1,y,4,3,c[3]);px(g,x,y,c[5])}poly(g,[[2,16],[10,22],[4,26]],c[4]);poly(g,[[38,16],[30,22],[36,26]],c[3]);for(let i=0;i<26;i++)if(hash(i,3)<.5)px(g,7+i,24+hash(i,4)*8,P.rust[3])},ink));
const tub=()=>memo('a_tub',()=>layer(48,28,g=>{for(let y=0;y<17;y++){const b=20-floor(y*y/26);for(let i=-b;i<b;i++)px(g,24+i,7+y,SA[clamp(round(4.2-(i+b)/(2*b)*2-(y>12?1:0)+(noise(i/5,y/3,2)>.72?-1:0)),0,5)])}rect(g,2,5,44,3,SA[5]);rect(g,2,7,44,1,SA[2]);disc(g,24,6,19,1.6,'#2b2f58');rect(g,8,24,4,3,P.gold[2]);rect(g,36,24,4,3,P.gold[2]);rect(g,42,0,2,6,P.stone[4]);rect(g,39,0,5,2,P.stone[4])},ink));
const loneDoor=()=>memo('a_door',()=>layer(34,56,g=>{wood(g,2,2,4,52,P.wood,2);wood(g,28,2,4,52,P.wood,3);wood(g,1,1,32,5,P.wood,4);KIT.door(g,8,8,18,45,P.teal);rect(g,11,26,1,1,P.gold[3]);rect(g,12,48,10,2,P.wood[2]);for(let i=0;i<5;i++)px(g,10+i*3,14+i%2,P.teal[5])},ink));
const kelp=(s,n=7)=>memo('a_kelp'+s+n,()=>layer(30,40,g=>{for(let a=0;a<n;a++){const L=14+hash(a,s)*22;for(let b=0;b<L;b++){const x=6+a*3+sin(b*.22+a+s)*3;rect(g,x,38-b,b<L*.7?2:1,1,P.moss[clamp(round(1+a%3+(b>L-5?1:0)),0,5)]);if(b%7===5)rect(g,x+(b%2?2:-2),38-b,2,1,P.moss[3])}}}));
const wreck=(w,h,s,R=WL)=>memo('a_wr'+[w,h,s],()=>layer(w+30,h+74,g=>{const by=70;for(let i=0;i<w/16;i++){const x=22+i*16,k=26+hash(i,s)*26;line(g,x,by+4,x+3,by-k*(1-abs(i/(w/16)-.5)),RK[1],4);line(g,x,by+4,x+3,by-k*(1-abs(i/(w/16)-.5)),P.wood[3],2)}
  wood(g,w*.55,2,6,by,P.wood,s);wood(g,w*.55-34,18,72,4,P.wood,s+1);g.drawImage(cut(sailTex(56,40,[SA],s,18),[[2,0],[54,2],[50,26],[38,20],[30,38],[18,24],[6,30]]),round(w*.55)-28,22);rope(g,w*.55+3,6,w-6,by,6);rope(g,w*.55,8,16,by,8);
  g.drawImage(hull(w,h,R,s,false,6),14,by-4);poly(g,[[w*.3,by+h*.25],[w*.3+30,by+h*.2],[w*.3+36,by+h*.6],[w*.3+14,by+h*.75],[w*.3-4,by+h*.55]],'#0c0c20');for(let i=0;i<4;i++)rect(g,w*.3+2+i*9,by+h*.24,2,h*.45,P.wood[1]);for(let i=0;i<w;i+=3)if(hash(i,s+4)<.35){const L=3+hash(i,s+5)*12;rect(g,16+i,by-2,1,L,P.moss[2])}},ink));
const rib=(h,f)=>memo('a_rib'+h+f,()=>layer(44,h+4,g=>{for(let i=0;i<h;i++){const u=i/h,x=f?36-sin(u*2.3)*28:8+sin(u*2.3)*28,w=5-u*3;rect(g,x-w/2,h+1-i,w,1,SA[2]);px(g,x-w/2,h+1-i,SA[4]);if(i%9<1)rect(g,x-w/2,h+1-i,w,1,SA[1])}},ink));
const chest=open=>memo('a_ch'+open,()=>layer(26,24,g=>{if(open){rect(g,2,1,22,8,P.wood[1]);rect(g,3,2,20,5,P.wood[2])}else{for(let y=0;y<8;y++)rect(g,2+(y<2?1:0),4+y,22-(y<2?2:0),1,P.wood[y<2?5:y<5?4:3])}wood(g,2,11,22,11,P.wood,5);for(const x of[2,11,21]){rect(g,x,open?11:4,3,open?11:18,P.gold[2]);rect(g,x,open?11:4,1,open?11:18,P.gold[4])}rect(g,2,11,22,1,ink);if(!open)rect(g,11,10,3,4,P.gold[4])},ink));
const beamLog=(w,broken)=>memo('a_log'+w+broken,()=>layer(w+2,14,g=>{wood(g,1,3,w,7,P.wood,4);rect(g,1,3,w,1,P.wood[6]);if(broken)g.clearRect(w*.36,0,w*.3,14)},ink));
const chainPlanks=(w,k)=>{const c=memo('a_cp'+w,()=>layer(w+2,34,g=>{for(let i=0;i<w;i+=8){const j=round(sin(i/w*PI)*4);g.drawImage(memo('a_cpk'+(i%5),()=>{const c=mk(7,24);wood(ctx(c),0,0,7,24,DK,i);return c}),1+i,3+j);rect(g,1+i,26+j,7,2,DK[0])}for(let i=0;i<w;i++){const j=round(sin(i/w*PI)*4);px(g,1+i,4+j,P.wood[i%3?5:2]);px(g,1+i,24+j,P.wood[i%3?5:2])}},ink));return[c,0,0,round((w+2)*k),34]};
/* ---- the sky half of a seabed area ---- */
const seaBack=(o={})=>(g,cx,cy,t)=>{KIT.sky(g,cx,cy);const mx=(o.mx||330)-cx*.06,my=34-cy*.3;halo(g,mx,my,58,'#6d8cc4',.8);KIT.moon(g,mx,my);const far=memo('a_fd',()=>pix(720,70,(x,y)=>{const a=18+noise(x/50,1,5)*22,b=34+noise(x/36,2,6)*18;return y>b?tn(['#26305c','#33406f','#43528250'.slice(0,7)],1.4-(y-b)/22+(noise(x/14,y/3,7)-.5),x,y):y>a?tn(['#33406f','#435282','#5a6b9c'],1.6-(y-a)/16+(noise(x/14,y/3,8)-.5),x,y):null}));
  if(o.town!==0)g.drawImage(KIT.far(0),round((o.town||0)-cx*.16),round(50-cy*.3));g.drawImage(far,-round(cx*.1)%240,round(78-cy*.5));if(o.town)g.drawImage(KIT.far(1),round(o.town+60-cx*.24),round(66-cy*.4));
  for(let i=0;i<5;i++){const p=ph(t,i,5,16);g.globalAlpha=sin(p*PI)*.55;g.drawImage(KIT.mist(i),round(((i*137+p*60-cx*.35)%640+640)%640-150),round(92+i%2*8-cy*.5))}g.globalAlpha=1};
// Saltwick from below: its own houses at half size on two decks, on long legs, windows lit. off: this house has gone dark
const farTown=(off=-1)=>memo('a_ft'+off,()=>layer(420,136,g=>{const T=town(),SRC=[[34,42,140,120],[204,42,96,120],[576,42,138,120],[734,42,94,120]],legs=(x,w,y,s)=>{for(let i=6;i<w;i+=26){rect(g,x+i-2,y,5,136-y,ink);rect(g,x+i-1,y,3,136-y,P.wood[s]);rect(g,x+i-1,y,1,136-y,P.wood[s+1]);if(i+26<w)line(g,x+i,y+8,x+i+26,y+24,P.wood[s],2)}rect(g,x,y,w,6,ink);rect(g,x+1,y+1,w-2,3,P.wood[s+1])},row=(L,y)=>L.forEach(([i,x])=>{const[a,b,c,d]=SRC[i];g.drawImage(T,a,b,c,d,x,y-d/2+1,c/2,d/2)});
 g.imageSmoothingEnabled=false;legs(96,220,62,1);row([[1,104],[2,160],[3,236]],62);g.globalCompositeOperation='source-atop';rect(g,0,0,420,136,'rgba(30,38,84,.45)');g.globalCompositeOperation='source-over';legs(8,400,98,2);row([[0,16],[3,96],[2,152],[1,232],[0,292],[3,368]].slice(0,5),98);g.globalCompositeOperation='source-atop';rect(g,0,0,420,136,'rgba(26,34,78,.28)');
 [[119,52],[186,47],[251,52],[58,86],[111,88],[178,83],[247,88],[334,86]].forEach(([x,y],i)=>{const d=i===off;rect(g,x-3,y-4,8,9,ink);rect(g,x-2,y-3,6,7,d?'#141638':P.gold[4]);rect(g,x,y-3,1,7,ink);rect(g,x-2,y,6,1,ink)});g.globalCompositeOperation='source-over'}));
const townAt=(g,x,y,t,off=-1)=>g.drawImage(farTown(off),round(x),round(y));
// its windows, drawn after the light so they shine
const townGlow=(g,x,y,t,off=-1)=>{[[119,52],[186,47],[251,52],[58,86],[111,88],[178,83],[247,88],[334,86]].forEach(([a,b],i)=>{if(i===off)return;const X=round(x)+a,Y=round(y)+b;halo(g,X+1,Y,i===5?22:15,'#ffa040',.6+.06*sin(t*3+i*2));rect(g,X-2,Y-3,6,7,P.gold[4]);rect(g,X,Y-3,1,7,P.rust[2]);rect(g,X-2,Y,6,1,P.rust[2])})};
// drifting Fray across the ground, drawn after the light
const seaFog=(k=.4,y0=150)=>(g,cx,cy,t)=>{for(let i=0;i<5;i++){const p=ph(t,i,5,18);g.globalAlpha=sin(p*PI)*k;g.drawImage(KIT.mist(i+2),round((((i*151+p*70-cx*.9)%660)+660)%660-150),round(y0+i*37%150-cy))}g.globalAlpha=1};
// the wall of Fray: x is its right edge in screen space
const frayWall=(g,x,t,h=H)=>{if(x<-20)return;for(let y=0;y<h;y+=2){const e=x+sin(y*.05+t*2.2)*9+sin(y*.13-t*3.1)*5;rect(g,0,y,max(0,e-26),2,P.fog[4]);rect(g,max(0,e-26),y,15,2,dither(P.fog[4],.7));rect(g,max(0,e-12),y,13,2,dither(P.fog[3],.4));if(y%14===0){const L=18+hash(y,1)*34;for(let i=0;i<L;i++)px(g,e+i,y+sin(i*.3+t*5+y)*2.4,P.fog[i%5<3?5:3])}}for(let i=0;i<8;i++){g.globalAlpha=.7;g.drawImage(KIT.mist(i),round(x-130+sin(t*1.7+i)*14),i*34-10)}g.globalAlpha=1};
/* ---- Granny Teasel's attic (the approved draft) ---- */
const PT=(g,c,x,y)=>g.drawImage(c,x,y);
const FL=['#22131f','#432734','#653c3e','#87553f','#a87149','#c9935b'],WA=['#1d1428','#34233a','#4d3546','#694a4f','#866157','#a67e63'];
const cols=[P.teal,P.gold,P.plum,P.rust,SA,P.moss,P.night.slice(1)];
const jar=(g,x,y,i)=>{const R=cols[i%7],h=7+i%3;rect(g,x,y-h,7,h,R[2]);rect(g,x+1,y-h+3,2,h-4,R[4]);rect(g,x+4,y-h+3,2,h-4,R[3]);rect(g,x,y-h,7,2,'#7f93ad');px(g,x+1,y-h+1,P.fog[5]);px(g,x+1,y-h+4,P.fog[5]);rect(g,x+1,y-h-2,5,2,P.wood[4]);px(g,x+4,y-3,R[5]);px(g,x+2,y-2,R[5])};
const spool=(g,x,y,i,b=0)=>{const R=cols[i%7];rect(g,x,y,7,2,P.wood[5]);rect(g,x,y+7+b,7,2,P.wood[4]);rect(g,x+1,y+2,5,5+b,R[3]);rect(g,x+1,y+2,1,5+b,R[4]);rect(g,x+5,y+2,1,5+b,R[1]);for(let j=3;j<6+b;j+=2)rect(g,x+2,y+j,3,1,R[4]);rect(g,x,y+9+b,7,1,'#140d1c')};
const attic=g=>{rect(g,0,0,W,H,'#0b0815');
  PT(g,cut(clap(420,112,WA,131,9),[[0,112],[0,70],[92,0],[328,0],[420,70],[420,112]]),30,16);PT(g,cut(deckTex(436,96,FL,133,9),[[8,0],[428,0],[436,96],[0,96]]),22,126);
  rect(g,30,122,420,5,FL[1]);rect(g,30,122,420,1,FL[4]);shade(g,30,127,420,5,'#0f0918',.5);
  // round window
  disc(g,352,62,27,27,P.wood[0]);disc(g,352,62,26,26,P.wood[3]);disc(g,351,61,24,24,P.wood[4]);disc(g,352,62,22,22,P.wood[1]);
  // loom
  {const x=88,y=46;rect(g,x+6,y+14,66,60,'#1a1124');for(let i=0;i<60;i++)rect(g,x+9+i,y+12,1,32,i%2?SA[3]:SA[1]);
   for(let j=0;j<30;j++)for(let i=0;i<60;i++){const a=(floor(i/6)+floor(j/5))%4,R=[P.teal,P.gold,P.night.slice(1),SA][a],z=abs(i%12-6)+abs(j%10-5);px(g,x+9+i,y+42+j,z<3?P.gold[4]:R[(i+j)%2?3:2])}
   wood(g,x,y,7,88,P.wood,3);wood(g,x+72,y,7,88,P.wood,4);wood(g,x-4,y+4,87,7,P.wood,5);wood(g,x-2,y+24,83,4,P.wood,6);wood(g,x-2,y+37,83,5,P.wood,7);wood(g,x-3,y+70,85,8,P.wood,8);rect(g,x,y+88,7,1,ink);rect(g,x+72,y+88,7,1,ink);for(let i=0;i<60;i+=3)px(g,x+9+i,y+38,P.wood[6]);disc(g,x+79,y+74,5,5,P.wood[1]);disc(g,x+79,y+74,4,4,P.wood[4]);disc(g,x+79,y+74,1.5,1.5,P.stone[3]);
   wood(g,x+12,y+90,54,6,P.wood,9);rect(g,x+14,y+88,50,4,P.teal[2]);for(let i=0;i<50;i+=5)rect(g,x+14+i,y+88,3,1,P.gold[3+i%2]);rect(g,x+15,y+96,4,12,P.wood[2]);rect(g,x+59,y+96,4,12,P.wood[2]);rect(g,x+12,y+96,54,1,ink);shade(g,x+10,y+107,58,3,'#0f0918',.5)}
  // spools wall
  for(let r=0;r<4;r++){wood(g,177,42+r*17,48,3,P.wood,r);for(let i=0;i<5;i++)spool(g,180+i*9,32+r*17,floor(hash(i,r,8)*7))}
  // stove
  {const x=232,y=74;rect(g,x+13,16,8,60,P.stone[1]);rect(g,x+14,16,2,60,P.stone[3]);rect(g,x+12,40,10,2,P.stone[2]);rect(g,x+12,60,10,2,P.stone[2]);PT(g,layer(38,60,q=>{rect(q,2,8,33,40,P.stone[1]);for(let j=0;j<40;j++)for(let i=0;i<33;i++)px(q,2+i,8+j,P.stone[clamp(round((i<4?3:i<22?2:1)+(noise(i/4,j/4,3)>.68?-1:0)),0,4)]);rect(q,0,5,37,4,P.stone[3]);rect(q,0,5,37,1,P.stone[5]);rect(q,6,16,25,18,P.stone[0]);rect(q,6,38,25,4,P.stone[0]);rect(q,3,48,5,7,P.stone[1]);rect(q,29,48,5,7,P.stone[1]);rect(q,31,20,3,2,P.gold[4])},ink),x,y)}
  // kettle
  PT(g,layer(20,16,q=>{disc(q,9,10,6,5,P.teal[2]);disc(q,8,9,4,3,P.teal[3]);rect(q,6,7,2,1,P.teal[5]);line(q,14,10,18,6,P.teal[2],2);line(q,4,4,9,1,P.wood[3]);line(q,9,1,13,4,P.wood[3]);rect(q,7,4,4,1,P.gold[3])},ink),234,65);
  // wood basket, tools on nails
  PT(g,layer(26,20,q=>{for(let i=0;i<5;i++){disc(q,5+i*4,6-i%2*2,3,3,P.wood[2+i%2]);disc(q,5+i*4,6-i%2*2,1.5,1.5,P.wood[5])}for(let j=0;j<10;j++)for(let i=0;i<22;i++)px(q,2+i,8+j,P.wood[(floor(i/3)+floor(j/2))%2?4:2])},ink),276,112);
  for(let r=0;r<2;r++){wood(g,280,62+r*24,41,4,P.wood,r+3);rect(g,280,66+r*24,41,2,'#120b1a');for(let i=0;i<4;i++)jar(g,282+i*10,62+r*24,i*3+r*2+1)}
  // bed with a patchwork quilt, under the window
  {const x=316,y=92;PT(g,layer(116,64,q=>{wood(q,1,6,6,50,P.wood,2);wood(q,106,0,7,58,P.wood,3);rect(q,6,16,101,30,SA[3]);rect(q,6,16,101,2,SA[5]);for(let j=0;j<15;j++)for(let i=0;i<24;i++){const e=(i-12)**2/150+(j-7)**2/52;if(e<1)px(q,81+i,8+j,SA[e<.35?5:i<8?4:j>10?2:4])}
    for(let j=0;j<36;j++)for(let i=0;i<101;i++){if(i>76&&j<15)continue;const sag=round(sin(i*.21)*1.5);const a=floor(i/11),b=floor(j/9),R=cols[floor(hash(a,b,17)*6.99)],u=i%11,v=j%9;let k=j>22?1.7:3;if(u===0||v===0)k-=1;else if((u===1||v===1)&&(i+j)%2)k=5;else if(hash(a,b,3)>.5&&(u+v)%4===0)k+=1;if(j===23)k=1;px(q,5+i,15+j+(j>30?sag:0),R[clamp(round(k),0,5)])}rect(q,6,53,101,4,P.wood[1])},ink),x,y);shade(g,x+2,y+57,112,4,'#0f0918',.5)}
  // rug: braided oval
  for(let j=0;j<44;j++)for(let i=0;i<172;i++){const e=sqrt(((i-86)/86)**2+((j-22)/22)**2);if(e<1){const q=floor(e*7),R=[P.gold,P.teal,SA,P.plum,P.teal,P.gold,P.plum][q],b=(i+(j%2)*2+q)%4;px(g,142+i,148+j,R[(e*7%1>.86)?1:b<2?3:2])}}
  // beams
  poly(g,[[22,92],[118,14],[130,14],[30,98]],P.wood[2]);poly(g,[[458,92],[362,14],[350,14],[450,98]],P.wood[1]);line(g,24,90,119,14,P.wood[4]);wood(g,96,26,288,6,P.wood,2);rect(g,96,32,288,1,'#0d0916');wood(g,24,92,7,38,P.wood,3);wood(g,449,92,7,38,P.wood,4);
  for(let i=0;i<5;i++){const x=[126,150,268,376,310][i];rope(g,x,32,x,38+i%3*3);disc(g,x,44+i%3*3,3,5,P[['moss','plum','gold','moss','rust'][i]][2]);disc(g,x-1,42+i%3*3,1.5,3,P[['moss','plum','gold','moss','rust'][i]][3])}
  // basket of yarn, button tin, stool
  PT(g,layer(34,24,q=>{[[7,7,1],[15,5,0],[23,7,2],[28,9,5]].forEach(([x,y,i])=>{disc(q,x,y,5,5,cols[i][2]);disc(q,x-1,y-1,3.5,3.5,cols[i][3]);line(q,x-3,y,x+2,y-3,cols[i][4]);line(q,x-3,y+2,x+3,y-1,cols[i][4])});for(let j=0;j<11;j++)for(let i=0;i<28-j*.6;i++)px(q,3+i+j*.3,10+j,P.wood[(floor(i/3)+floor(j/2))%2?5:3])},ink),108,152);
  PT(g,layer(24,22,q=>{rect(q,1,1,21,5,P.wood[4]);rect(q,1,1,21,1,P.wood[6]);rect(q,3,6,3,14,P.wood[2]);rect(q,17,6,3,14,P.wood[2]);rect(q,5,12,13,2,P.wood[3])},ink),404,160)
};
/* ---- the climb: zigzag platforms between two giant legs of the town ---- */
const CL={w:480,h:1120,floors:[[0,1040,480,80],[40,820,400,44],[40,600,400,44],[40,380,400,44],[40,150,400,50]],ladders:[[88,864,34,176],[354,644,34,176],[88,424,34,176],[354,200,34,180]]};
const ladder=(g,x,y,w,h)=>{shade(g,x-3,y,w+8,h,'#0a0818',.35);for(let j=2;j<h;j+=9){const k=hash(j,x)*3-1;wood(g,x+2,y+j+(hash(j,x+1)<.2?1:0),w-4,4,DK,j);rect(g,x+2,y+j+4,w-4,1,ink);rope(g,x,y+j+k,x+3,y+j+k+2);rope(g,x+w-4,y+j,x+w,y+j+2)}for(const X of[x-1,x+w-2]){wood(g,X,y-6,4,h+8,P.wood,X);rect(g,X+4,y-6,1,h+8,ink);rect(g,X-1,y-6,1,h+8,ink)}};
const climb=()=>memo('a_climb',()=>layer(480,1120,g=>{
  for(const x of[14,206,442]){stilt(g,x,-10,1060,x,x===206?16:22);for(let y=60;y<1000;y+=140)for(let k=0;k<3;k++)rope(g,x-2,y+k*3,x+24,y+2+k*3)}
  for(let i=0;i<4;i++){const y=230+i*220;brace(g,36,y,206,y+100);brace(g,222,y+100,442,y)}
  g.drawImage(pix(480,110,(x,y)=>{const t=10+noise(x/40,1,3)*14;if(y<t)return;const v=2.6+sin(y/6*2.6+noise(x/50,y/14,7)*7)*.4+(noise(x/60,y/20,9)-.5)*1.6;return tn(SD,y-t<2?5:v,x,y)}),0,1010);
  for(const[x,y,w]of[[20,1036,60],[300,1030,70],[400,1040,60]])g.drawImage(rock(w,34,x),x,y-26);
  for(const[x,y,w,h]of CL.floors.slice(1)){shade(g,x+6,y+h,w-12,26,'#0d0b20',.55);g.drawImage(deckTex(w,h-8,DK,y),x,y);beam(g,x-4,y+h-9,w+8,9,1);rect(g,x,y-1,w,1,ink);for(let i=x+8;i<x+w;i+=52)if(!CL.ladders.some(l=>abs(l[0]+17-i)<34&&l[1]+l[3]<=y+4&&l[1]+l[3]>=y-4)){wood(g,i,y-13,4,14,P.wood,i);rect(g,i-1,y-15,6,3,P.wood[5]);if(i+52<x+w)rope(g,i+4,y-11,i+52,y-11,4)}}
  for(const l of CL.ladders)ladder(g,...l);
  net(g,[[60,830],[60,866],[84,880],[80,836]],'#80664f');g.drawImage(cut(sailTex(90,60,[P.teal,SA],5,18),[[0,4],[88,0],[84,50],[60,40],[40,58],[20,44],[4,54]]),240,664);rope(g,236,666,332,662,5);
  at(g,barrel(),60,846);at(g,crate(P.wood,3),410,850);at(g,crate(P.wood,5),64,628);at(g,barrel(),420,410);at(g,buoy(P.gold),300,858);at(g,buoy(P.teal),180,1066);
  for(let i=0;i<5;i++){const c=cloth(i);g.drawImage(c,120+i*26,412+round(sin((i+.5)/5*PI)*7))}rope(g,112,411,256,411,8);
  // the town's own underside above the last deck
  for(let x=0;x<480;x+=40)wood(g,x,0,40,14,P.wood,x);rect(g,0,14,480,2,ink);g.drawImage(deckTex(120,150,DK,5),180,2);ladder(g,222,16,36,134);
 }));
const climbBack=(g,cx,cy,t)=>{const u=1-cy/850,hz=round(lerp(66,196,u));g.fillStyle=P.night[1];g.fillRect(0,0,W,H);KIT.sky(g,cx,u*-40);const mx=300,my=lerp(20,64,u);halo(g,mx,my,58,'#6d8cc4',.8);KIT.moon(g,mx,my);g.drawImage(KIT.far(0),-30,hz-46);
  g.drawImage(memo('a_cbk',()=>pix(480,270,(x,y)=>{const v=4.4-y/52+sin(y/lerp(1.5,7,y/270)*2.4+noise(x/40,y/9,7)*7)*.45+(noise(x/60,y/14,9)-.5)*1.6;return tn(SB,v,x,y)})),0,hz);
  for(let i=0;i<5;i++){const p=ph(t,i,5,16);g.globalAlpha=sin(p*PI)*.6;g.drawImage(KIT.mist(i),i*110-80+round(p*50),hz+4+i%3*30)}g.globalAlpha=1};
/* ---- Saltwick, the main walk ---- */
const TW={w:1760,h:330,decks:[[0,360],[560,940],[1200,1760]]};
const stall=()=>memo('a_stall',()=>layer(92,66,q=>{wood(q,6,14,4,48,P.wood,2);wood(q,82,14,4,48,P.wood,3);rect(q,10,18,72,28,'#1c1226');wood(q,10,28,72,2,P.wood,5);for(let i=0;i<9;i++){const R=[P.teal,P.gold,P.plum,P.rust,SA][i%5];rect(q,14+i*7,21,5,7,R[3]);rect(q,14+i*7,21,1,7,R[4]);rect(q,13+i*7,20,7,1,P.wood[4])}},ink));
const counter=()=>memo('a_cnt',()=>layer(90,34,q=>{q.drawImage(clap(78,16,P.wood,8),6,14);rect(q,3,10,84,4,P.wood[5]);rect(q,3,13,84,1,P.wood[2]);for(let i=0;i<5;i++){const x=7+i*16;rect(q,x,5,13,6,P.wood[2]);rect(q,x,5,13,1,P.wood[4]);for(let k=0;k<9;k++){const R=[P.gold,P.moss,SA,P.plum,P.rust][i];disc(q,x+2+k%5*2,5-(k>4?2:0),1.5,1.5,R[3+k%2])}}net(q,[[46,15],[84,15],[82,28],[52,26]],'#80664f')},ink));
const crane=(g,x,y,tip)=>{wood(g,x-3,y-130,7,132,P.wood,6);rect(g,x-4,y-130,1,132,ink);rect(g,x+4,y-130,1,132,ink);line(g,x+3,y-124,tip[0],tip[1],ink,6);line(g,x+3,y-124,tip[0],tip[1]+1,P.wood[2],4);line(g,x+3,y-125,tip[0],tip[1],P.wood[4],1);for(let k=0;k<4;k++)rope(g,x-5,y-124+k*2,x+5,y-123+k*2);disc(g,tip[0],tip[1]+4,4,4,ink);disc(g,tip[0],tip[1]+4,3,3,P.stone[3])};
const town=()=>memo('a_town',()=>layer(TW.w,TW.h,g=>{
  for(const[a,b]of TW.decks){rect(g,a,180,b-a,24,'#191a3a');for(let i=a;i<b;i+=3)rect(g,i,196-noise(i/14,2,5)*8,3,9,'#232850');for(let x=a+4;x<b-6;x+=44)stilt(g,x,180,226,x);g.drawImage(deckTex(b-a,30,DK,3+a),a,150);beam(g,a,178,b-a,8,2);shade(g,a,150,b-a,7,'#1a1230',.45)}
  const ho=(c,x)=>g.drawImage(c,x,152-108);ho(KIT.H3(),34);ho(KIT.H2(),206);ho(KIT.H1(),578);ho(KIT.H2(),734);ho(KIT.H3(),1212);ho(KIT.H1(),1392);ho(KIT.H2(),1560);
  // the far houses are boarded up
  for(const[x,y,w]of[[1240,122,14],[1292,122,14],[1314,122,14],[1452,120,16],[1484,120,14],[1606,128,18]]){rect(g,x-1,y-3,w+2,17,'#14122a');for(let k=0;k<3;k++)line(g,x-3,y+k*5+hash(k,x)*3,x+w+2,y+k*5+hash(k,x+1)*3,P.wood[3],3)}
  for(let x=34;x<TW.w;x+=74)stilt(g,x,270,330,x,9);for(let x=34;x<TW.w-80;x+=148)brace(g,x+8,278,x+74,310);
  g.drawImage(deckTex(TW.w-22,62,DK,9),22,200);rect(g,22,199,TW.w,1,ink);rect(g,21,200,1,62,ink);for(const[a,b]of TW.decks)shade(g,max(22,a),200,b-max(22,a),8,'#1a1230',.42);beam(g,20,261,TW.w,9,1);
  g.drawImage(deckTex(34,18,['#3c2229','#6b4440','#946450','#b98a68','#d9ae82','#efd0a0'],15,6),300,232);g.drawImage(cut(sailTex(26,16,[P.teal],3,26),[[1,1],[25,0],[26,15],[0,16]]),700,238);
  for(const x of[326,606,1236])stairs(g,x,176,204,30);
  // rails over the drops
  for(const[a,b]of[[366,556],[946,1010],[1112,1196]])for(let x=a;x<b-6;x+=26){wood(g,x,188,4,14,P.wood,x);rect(g,x-1,186,6,3,P.wood[5]);rect(g,x-1,189,6,1,ink);if(x+26<b-6){rope(g,x+4,190,x+26,190,4);rope(g,x+4,196,x+26,196,3)}}
  crane(g,536,202,[466,60]);wood(g,424,130,4,74,P.wood,8);rect(g,419,132,14,3,P.wood[4]);
  // the ladder head where the two of them come up
  rect(g,52,212,40,26,'#0c0a1c');rect(g,52,212,40,3,DK[0]);for(let j=0;j<4;j++)rect(g,58,216+j*6,28,2,DK[3-j%2]);wood(g,50,202,4,14,P.wood,3);wood(g,90,202,4,14,P.wood,4);rect(g,50,238,44,1,DK[5]);
  g.drawImage(stall(),454,150);
  at(g,barrel(),16,176);at(g,crate(P.wood,2),344,178);at(g,crate(P.wood,3),346,162);at(g,barrel(),912,176);at(g,crate(P.wood,7),894,178);at(g,buoy(P.gold),716,176);
  // scratches by the loft door: two sets of height marks
  for(const[y,a]of[[136,1],[131,0],[126,1],[121,0],[117,1]]){rect(g,746+a*3,y,3,1,DK[4])}
 }));
const awning=()=>memo('a_awn',()=>KIT.awn());
const townBack=(g,cx,cy,t)=>{KIT.sky(g,cx,cy);const mx=300-cx*.05,my=34-cy*.2;halo(g,mx,my,58,'#6d8cc4',.8);KIT.moon(g,mx,my);const f0=round(cx*.12)%560,f1=round(cx*.22)%560;for(const k of[0,560]){g.drawImage(KIT.far(0),k-f0,round(44-cy*.4));g.drawImage(KIT.far(1),k-f1,round(52-cy*.5))}
  g.drawImage(memo('a_tbk',()=>pix(700,240,(x,y)=>{const v=4.5-y/40+sin(y/lerp(1.5,7,y/240)*2.4+noise(x/40,y/9,7)*7)*.45+(noise(x/60,y/14,9)-.5)*1.7;return tn(SB,v,x,y)})),-round(cx*.14),round(102-cy*.6));
  for(const[X,i]of[[150,0],[330,1]]){const x=X-cx*.1+520*floor(i/2);g.drawImage(memo('a_bw',()=>KIT.relit(wreck(110,24,71),layer(200,120,q=>rect(q,0,0,200,120,'#6878b0')))),round(x),round(70-cy*.6))}
  for(let i=0;i<6;i++){const p=ph(t,i,6,16);g.globalAlpha=sin(p*PI)*.65;g.drawImage(KIT.mist(i),round((((i*117+p*60-cx*.3)%640)+640)%640-150),round(112+i%3*30-cy*.6))}g.globalAlpha=1};
/* ---- under the pier ---- */
const UN={w:1500,h:300,voids:[[770,196,118,110]]};
const under=()=>memo('a_under',()=>layer(UN.w,UN.h,g=>{
  for(let x=20;x<UN.w;x+=150)stilt(g,x,40,170,x,14);for(let x=20;x<UN.w-150;x+=300){brace(g,x+12,60,x+150,130)}
  for(let y=0;y<4;y++)for(let x=-hash(y,3)*60;x<UN.w;x+=60+hash(x,y)*30)wood(g,x,y*13,92,13,P.wood,x+y);rect(g,0,52,UN.w,2,ink);shade(g,0,0,UN.w,54,'#0a0818',.45);for(let x=30;x<UN.w;x+=46+hash(x,8)*40){const L=8+hash(x,9)*34;rope(g,x,53,x+hash(x,2)*4-2,53+L);if(hash(x,3)<.4)at(g,buoy([P.gold,P.teal,P.plum][x%3|0]||P.gold),x,64+L)}
  g.drawImage(deckTex(UN.w,136,DK,21),0,150);beam(g,0,284,UN.w,9,3);rect(g,0,149,UN.w,1,ink);
  // damp, moss, puddles with a little shine
  g.drawImage(pix(UN.w,136,(x,y)=>{const n=noise(x/34,y/13,5);return n>.74?(noise(x/7,y/2,6)>.7?SB[4]:SB[1]):noise(x/12,y/5,9)>.8&&bay(x,y)<.6?P.moss[2]:null}),0,150);
  for(const[x,y,w,h]of UN.voids){rect(g,x,y,w,h,'#0a0a1e');for(let i=0;i<w;i++){const k=hash(floor(i/6),x)*7;rect(g,x+i,y,1,k,DK[1]);rect(g,x+i,y+k,1,4,'#1a1734')}for(let j=0;j<h;j+=6){rect(g,x,y+j,hash(j,1)*7,5,DK[1]);rect(g,x+w-hash(j,2)*7,y+j,7,5,DK[1])}stilt(g,x+w/2-6,y+38,UN.h,4,13)}
  for(const[x,y,s]of[[90,176,1],[112,178,2],[560,270,3],[1010,172,4],[1130,274,5]])at(g,crate(P.wood,s),x,y);for(const[x,y]of[[300,176],[1160,178],[690,272]])at(g,barrel(),x,y);
 }));
const underBack=(g,cx,cy,t)=>{rect(g,0,0,W,H,'#1a2148');g.drawImage(memo('a_ubk',()=>pix(700,200,(x,y)=>tn(SB,3-y/60+(noise(x/50,y/10,7)-.5)*2,x,y))),-round(cx*.1),round(70-cy));for(let i=0;i<9;i++)rect(g,((i*83-cx*.3)%700+700)%700-40,40,8,130,'#11132e');for(let i=0;i<6;i++){const p=ph(t,i,6,14);g.globalAlpha=sin(p*PI)*.7;g.drawImage(KIT.mist(i),round((((i*117+p*60-cx*.4)%640)+640)%640-150),100+i%3*14)}g.globalAlpha=1};
// iron lamp basket on a pole for the lamp puzzle; on = burning
const bowl=()=>memo('a_bowl',()=>layer(20,34,g=>{wood(g,8,12,4,20,P.wood,3);for(let y=0;y<7;y++)rect(g,3+y*.6,5+y,14-y*1.2,1,P.stone[y<1?4:3-(y>4?1:0)]);rect(g,2,4,16,2,P.stone[4]);rect(g,2,6,16,1,P.stone[1]);rect(g,6,2,8,2,P.wood[1])},ink));
const capstan=()=>memo('a_cap',()=>layer(26,30,g=>{for(let y=0;y<20;y++){const b=round(8-sin(y/20*PI)*2.4);for(let i=-b;i<b;i++)px(g,13+i,8+y,P.wood[clamp(round(4.2-(i+b)/(2*b)*3),0,6)])}for(let k=0;k<5;k++)rope(g,6,13+k*2,20,14+k*2);disc(g,13,7,10,4,P.wood[2]);disc(g,13,6,10,4,P.wood[4]);disc(g,13,6,4,1.6,P.stone[3]);rect(g,4,26,18,3,P.stone[1])},ink));
const liftBoat=()=>memo('a_lift',()=>layer(60,34,g=>{g.drawImage(hull(54,20,P.gold.slice(0,1).concat(WL.slice(1)),61,false,5),3,12);rect(g,2,11,56,2,P.wood[5]);for(const x of[6,50]){rect(g,x,2,2,10,P.wood[4])}},ink));
return{CL,TW,UN,seabed,horizon,rock,anchor,tub,clock,brolly,trunk,crockery,wheel,loneDoor,kelp,wreck,rib,chest,beamLog,chainPlanks,seaBack,townAt,townGlow,seaFog,frayWall,climb,climbBack,town,townBack,counter,crane,under,underBack,bowl,capstan,liftBoat,awning,attic:()=>memo('a_attic',()=>layer(W,H,attic)),SD,RK};
})();
