// KIT: painters shared by every chapter. Whole pixels, no lighting baked in (the area's amb and lights do that). Prefix-free use: KIT.name(...)
// MATERIALS (return canvases, memo them yourself): deck(w,h,ramp,seed,rowH) plank floor | clap(w,h,ramp,seed) wall boards | shing(w,h,ramp,seed) shingles | sail(w,h,[ramps],seed,panelW) patched cloth
//   pix(w,h,(x,y)=>'#hex'|null) per-pixel painter | tn(ramp,value,x,y) banded tone | cut(canvas,pts) mask to a polygon | relit(canvas,lightCanvas)
// DRAWN DIRECTLY (g first): wood(g,x,y,w,h,ramp,seed) beam or post | rope(g,x0,y0,x1,y1,sag) | net(g,pts,c,mesh) | beam(g,x,y,w,h,seed) deck edge | stilt(g,x,y0,y1,seed,w) | brace(g,x0,y0,x1,y1) | stairs(g,x,y0,y1,w)
//   door(g,x,y,w,h,ramp) | frame(g,x,y,w,h) window frame | glass(g,x,y,w,h,style,round) lit panes | shutter | box flowers | shade(g,x,y,w,h,c,a) | shadow(g,x,y,rx,ry,a) | halo(g,x,y,r,c,a) soft light, cheap
//   smoke(g,x,y,t,n) | sway(g,canvas,x,y,phase,amp) cloth on a line | sky(g,cx,cy) stars and clouds | moon(g,x,y) | mist(k) Fray puff canvas 150x30 | far(k) distant stilt town canvas 560x70
// SPRITES (canvases, feet at the bottom middle, draw with KIT.at(g,canvas,x,y)): barrel(ramp) crate(ramp,seed) buoy(ramp) lampPost() hull(w,h,ramp,seed,up) boatHome() dinghy() cloth(0..5) awn() netHeap() houses H1() H2() H3() (wall foot 4 px above the bottom)
// READY PROPS for AREAS.x.props (x,y = feet): P_.barrel(x,y) P_.crate(x,y,seed) P_.buoy(x,y,ramp) P_.lamp(x,y,{off}) (also a thread post; add KIT.lampLight(x,y) to lights) P_.post(x,y,id) thread post P_.sign(x,y,lines,use) P_.fire(x,y,use) P_.save(x,y,spawnId) P_.look(x,y,verb,[[who,text]...]) spot to look at
// DK pale driftwood ramp (floors), SB seabed, WL teal wall, SA sailcloth, SL slate. KEYCAP(g,x,y,label) small key picture. hint(g,[['hold','thread'],...],text) bottom hint line, for a few seconds
const KIT=(()=>{'use strict';
const ink=P.ink;
const DK=['#2b2137','#54424f','#816c6c','#a8927f','#cbb594','#ead9b4'],SB=['#141732','#1d2246','#2a315d','#3b4776','#546591','#7b8fb2'],
 SL=['#17162e','#262747','#383e66','#515c86','#7180a3','#9fb0c4'],WL=['#0d1e2c','#143340','#1d4a50','#2c6562','#478578','#76aa8f'],SA=['#3f3450','#665670','#927d86','#bba595','#dfcdaf','#f6ecd0'],
 GR=['#1d2430','#2d3a38','#45543f','#66744a','#8f9658','#bdbd77'];
const rgb={},RG=c=>rgb[c]||(rgb[c]=hex(c));
const pix=(w,h,f)=>{const c=mk(w,h),g=ctx(c),im=g.createImageData(w,h),d=im.data;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const q=f(x,y);if(q){const r=RG(q);d[i]=r[0];d[i+1]=r[1];d[i+2]=r[2];d[i+3]=255}}g.putImageData(im,0,0);return c};
const tn=(R,v,x,y)=>R[clamp(floor(v+(bay(x,y)-.5)*.4+.5),0,R.length-1)];
const cut=(c,pts)=>{const m=layer(c.width,c.height,g=>poly(g,pts,'#fff')),g=ctx(c);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);g.globalCompositeOperation='source-over';return c};
const shade=(g,x,y,w,h,c,a)=>{const o=g.globalAlpha;g.globalAlpha=o*a;rect(g,x,y,w,h,c);g.globalAlpha=o};
const shadow=(g,x,y,rx,ry,a=.45)=>{const o=g.globalAlpha;g.globalAlpha=o*a;disc(g,x,y,rx,ry,'#120c22');g.globalAlpha=o};
/* ---- materials ---- */
const boards=(w,seed,a=6,b=4)=>{const r=[];let i=0;while(r.length<w){const n=a+floor(hash(i,1,seed)*b);for(let u=0;u<n;u++)r.push([i,u,n]);i++}return r};
const deckTex=(w,h,R,seed,rh=7)=>pix(w,h,(x,y)=>{const r=floor(y/rh),m=y%rh,xx=x+floor(hash(r,1,seed)*70),b=floor(xx/62),u=xx%62,k=hash(r,b,seed);if(m===rh-1)return R[hash(floor(xx/7),r,seed)<.25?0:1];if(u===0)return R[1];if((u===3||u===59)&&(m===1||m===4))return R[1];
  let v=3.25+k*1.1-.55;if(m===0)v+=.75;if(m===rh-2)v-=.45;if(u===1)v+=.4;if(noise(xx*.07+r*9,m*.8+r*5,seed)>.69)v-=.85;if(noise(x/30,y/10,seed+5)>.66)v-=.6;if(k>.93)v-=.9;return tn(R,v,x,y)});
const clap=(w,h,R,seed,rh=5)=>pix(w,h,(x,y)=>{const r=floor(y/rh),m=y%rh,xx=x+floor(hash(r,1,seed)*40),b=floor(xx/27),u=xx%27;if(m===rh-1)return R[0];if(u===0)return R[0];
  let v=2+hash(r,b,seed)*1.1-.4;if(m===0)v+=1;if(noise(x*.16,y*1.7+r*5,seed)>.68)v-=.9;if(noise(x/12,y/9,seed+4)>.68)v+=.8;if((u===2||u===25)&&m===2)return R[0];return tn(R,v,x,y)});
const shing=(w,h,R,seed,rh=6,moss=1)=>pix(w,h,(x,y)=>{const r=floor(y/rh),m=y%rh,xx=x+(r&1)*4+floor(hash(r,3,seed)*3),s=floor(xx/8),u=xx%8,k=hash(s,r,seed),low=k<.25?1:0;if(u===0||m>=rh-1-low&&m>rh-2-low)return R[u===0&&m<2?1:0];
  let v=2.1+k*1.5-.4;if(m===0)v-=.9;if(m===rh-2-low)v+=.9;if(u===1)v+=.4;if(u===7)v-=.6;if(k>.95)v=.8;if(moss&&noise(x/13,y/7,seed+8)>.7&&m>1)return tn(P.moss,1.8+k*2,x,y);return tn(R,v,x,y)});
const sailTex=(w,h,Rs,seed,pw=15)=>pix(w,h,(x,y)=>{const p=floor(x/pw),u=x%pw,R=Rs[floor(hash(p,floor((y+hash(p,0,seed)*20)/27),seed)*Rs.length)],e=(y+floor(hash(p,0,seed)*20))%27;if(u===0||e===0)return R[1];if((u===2||u===pw-2)&&y%4<2)return R[4];if((e===2||e===25)&&x%4<2)return R[4];
  return tn(R,2.7+sin(u/pw*PI)*.7-.5+(noise(x/9,y/20,seed)-.5)*2,x,y)});
const wood=(g,x,y,w,h,R=P.wood,seed=1)=>{const v=h>w;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=v?i/w:j/h,l=v?j:i;let t=a<.2?4:a<.5?3:a<.8?2.2:1.2;if(noise(l*.14,(v?i:j)*1.1+seed*9,seed)>.66)t-=1;px(g,x+i,y+j,R[clamp(round(t),0,R.length-1)])}};
const rope=(g,x0,y0,x1,y1,s=0,R=['#5b4038','#a88658'])=>{const n=max(1,abs(x1-x0),abs(y1-y0));for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+4*u*(1-u)*s;px(g,x,y+1,'#1d1426');px(g,x,y,R[i%3?1:0])}};
const net=(g,pts,c='#8d8a86',s=5)=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=floor(min(...xs)),y=floor(min(...ys)),w=Math.ceil(max(...xs))-x+1,h=Math.ceil(max(...ys))-y+1;put(g,cut(pix(w,h,(i,j)=>{const a=(i+j+round(sin(j*.2)*1.5))%s,b=(i-j+400+round(sin(i*.2)))%s;return a===0&&b===0?SA[4]:a===0||b===0?c:null}),pts.map(p=>[p[0]-x,p[1]-y])),x,y)};
const barrel=(R=P.wood)=>memo('bar'+R[2],()=>layer(18,24,g=>{for(let y=0;y<21;y++){const b=round(6+sin((y+1)/22*PI)*2);for(let i=-b;i<b;i++){const u=(i+b)/(2*b),st=floor(u*5);let v=[2.4,4,3.4,2.4,1.3][st];if(y===5||y===6||y===15||y===16){px(g,9+i,y+2,P.stone[clamp(round(v),1,4)]);continue}if(floor((u*5)%1*3)===0&&i>-b+1)v-=1;px(g,9+i,y+2,R[clamp(round(v),0,6)])}}disc(g,9,3,6,2,R[1]);disc(g,9,3,4,1,R[3])},ink));
const crate=(R=P.wood,s=1)=>memo('crt'+R[2]+s,()=>layer(22,24,g=>{rect(g,1,6,20,17,R[2]);for(let y=0;y<17;y++)for(let x=0;x<20;x++)px(g,1+x,6+y,R[clamp(round((y%4===3?.8:2.7+hash(floor(y/4),0,s)*.9)-(x>15?.6:0)),0,6)]);rect(g,1,1,20,5,R[4]);for(let i=0;i<4;i++)rect(g,1+i*5,1,1,5,R[2]);rect(g,1,1,20,1,R[5]);wood(g,1,6,3,17,R,s);wood(g,18,6,3,17,R,s+1);line(g,4,21,17,8,R[1],2);line(g,4,20,17,7,R[4]);[[2,8],[2,20],[19,8],[19,20]].forEach(p=>px(g,p[0],p[1],R[0]))},ink));
const buoy=R=>memo('buo'+R[2],()=>layer(12,18,g=>{rect(g,5,0,2,4,P.wood[3]);for(let y=0;y<12;y++){const b=round(sqrt(1-((y-5.5)/6.5)**2)*5);for(let i=-b;i<b;i++)px(g,6+i,4+y,(y>4&&y<8?SA:R)[i<-2?4:i<1?3:i<3?2:1])}},ink));
const lampPost=()=>memo('lpost',()=>layer(20,62,g=>{wood(g,8,16,4,42,P.wood,4);rect(g,6,56,8,4,P.stone[1]);rect(g,6,56,8,1,P.stone[3]);rope(g,7,30,13,33);rope(g,7,32,13,35);rect(g,4,3,12,2,P.stone[2]);rect(g,6,1,8,2,P.stone[3]);rect(g,9,0,2,1,P.stone[4]);rect(g,5,5,10,10,P.gold[2]);rect(g,4,15,12,2,P.stone[1])},ink));
const lampLit=g=>{rect(g,6,5,8,10,P.gold[3]);rect(g,7,6,6,8,P.gold[4]);rect(g,8,8,4,5,P.gold[5]);rect(g,5,5,1,10,P.gold[1]);rect(g,14,5,1,10,P.gold[1]);rect(g,10,5,1,3,P.gold[2])};
const glass=(g,x,y,w,h,s=0,round_)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(round_&&hypot(i-w/2+.5,j-h/2+.5)>w/2)continue;const d=abs(i-w/2)/w+(h-j)/h*.5;let c=P.gold[d<.38?5:d<.72?4:3];if(!round_&&(i<2+j/4||i>w-3-j/4)&&hash(s,1)<.75)c=(i%2?P.rust[4]:P.gold[2]);px(g,x+i,y+j,c)}rect(g,x+floor(w/2),y,1,h,P.wood[1]);rect(g,x,y+floor(h/2),w,1,P.wood[1]);if(s%3===1){rect(g,x+w-5,y+h-4,3,4,P.wood[2]);rect(g,x+w-5,y+h-6,2,2,P.moss[2])}if(s%3===2){rect(g,x+2,y+h-3,3,3,P.plum[2]);px(g,x+3,y+h-4,P.plum[2])}};
const frame=(g,x,y,w,h,R=P.wood)=>{rect(g,x-2,y-2,w+4,h+4,R[1]);rect(g,x-2,y-2,w+4,1,R[4]);rect(g,x-2,y-1,1,h+2,R[3]);rect(g,x-3,y+h+1,w+6,2,R[4]);rect(g,x-3,y+h+3,w+6,1,ink);rect(g,x,y,w,h,P.gold[2])};
const shutter=(g,x,y,h,R)=>{rect(g,x,y,5,h,R[2]);for(let j=1;j<h-1;j+=2)rect(g,x+1,y+j,3,1,R[4]);rect(g,x,y,1,h,R[3]);rect(g,x+4,y,1,h,R[0])};
const door=(g,x,y,w,h,R)=>{rect(g,x-2,y-2,w+4,h+2,P.wood[1]);rect(g,x-2,y-2,w+4,1,P.wood[5]);rect(g,x-2,y-1,1,h+1,P.wood[4]);for(let i=0;i<w;i++)for(let j=0;j<h;j++)px(g,x+i,y+j,R[i%4===3?0:clamp(round(3-i/w*1.4-(noise(i*2,j*.2,x)>.65?1:0)),0,5)]);rect(g,x,y+5,w,2,P.stone[1]);rect(g,x,y+h-8,w,2,P.stone[1]);rect(g,x+w-4,y+h/2,2,2,P.gold[4])};
const box=(g,x,y,w,s)=>{wood(g,x,y,w,4,P.wood,s);for(let i=0;i<w;i+=2){const k=hash(i,s);rect(g,x+i,y-2-round(k*2),2,3+round(k),P.moss[2+floor(k*3)]);if(k>.55)px(g,x+i,y-3-round(k*2),k>.8?P.plum[5]:P.gold[4])}};
// clinker hull seen from the side; up=true: keel on top, used as a roof
const hull=(w,h,R,seed,up,row=5)=>{const lo=x=>{const u=(x+.5)/w*2-1;return h*(1-abs(u)**3.2)**.6*(1-.08*u*u)},hi=x=>{const u=(x+.5)/w*2-1;return up?0:-0+0*u};return pix(w,h,(x,y0)=>{const y=up?h-1-y0:y0,b=lo(x),a=hi(x);if(y<a||y>b)return;const v=y/max(b,1),n=round(h/row),s=v*n,r=floor(s),e=s-r;if(y<2)return P.wood[y?3:5];if(e>1-n/h*1.05)return R[0];
  let t=(up?1.4+r*.5:3.6-r*.55)+(hash(r,floor((x+r*13)/21),seed)-.5);if((x+r*13)%21===0)return R[0];if(noise(x*.2,y*1.4,seed)>.7)t-=.9;const pe=noise(x/8,y/4,seed+2);if(pe>.7)return tn(P.wood,t+.4,x,y);if(e<n/h)t+=up?-.2:.7;return tn(R,t,x,y)})};
const H1=()=>memo('k_H1',()=>{const c=layer(132,112,g=>{
  put(g,clap(96,48,WL,11),18,60);shade(g,18,60,96,6,'#0a0a1c',.55);
  wood(g,16,58,4,50,P.wood,3);wood(g,112,58,4,50,P.wood,5);wood(g,16,104,100,4,P.wood,6);
  put(g,cut(shing(126,50,P.rust,21),[[14,0],[112,0],[126,46],[120,50],[4,49],[0,45]]),3,14);rect(g,16,13,100,3,P.rust[4]);rect(g,16,15,100,1,P.rust[1]);for(let i=0;i<100;i+=9)rect(g,16+i,13,1,3,P.rust[1]);
  // sail patch stitched on the roof
  put(g,cut(sailTex(24,17,[SA],5,24),[[2,1],[22,0],[24,15],[1,17]]),86,36);for(let i=0;i<24;i+=4){px(g,86+i,36,SA[5]);px(g,87+i,53,SA[5])}
  // dormer with the attic's round window
  poly(g,[[60,18],[86,60],[34,60]],P.rust[0]);put(g,cut(clap(44,36,WL,14),[[22,0],[44,36],[0,36]]),38,24);for(let i=0;i<=26;i++){const y=17+round(i*1.6);rect(g,60-i-2,y,4,3,P.wood[4]);rect(g,60-i-2,y,1,3,P.wood[5]);rect(g,60+i-1,y,4,3,P.wood[3]);rect(g,60-i,y+3,3,1,P.wood[1]);rect(g,60+i-2,y+3,3,1,P.wood[1])}
  disc(g,60,46,9,9,P.wood[1]);disc(g,60,46,8,8,P.wood[4]);disc(g,60,46,6,6,P.gold[3]);
  door(g,26,63,18,43,P.rust);frame(g,60,76,14,14);shutter(g,52,75,16,P.gold);shutter(g,77,75,16,P.gold);box(g,56,94,22,3);frame(g,92,76,12,12);
  net(g,[[86,92],[113,90],[111,106],[90,102]]);put(g,buoy(P.gold),104,88);
  // hanging sign: a spool
  rect(g,46,69,8,2,P.wood[2]);rect(g,47,71,7,6,P.cream[3]);rect(g,46,71,9,1,P.wood[4]);rect(g,46,77,9,1,P.wood[4]);rect(g,48,73,5,1,P.teal[3]);rect(g,48,75,5,1,P.teal[3]);
  // stove pipe
  rect(g,100,2,7,14,P.stone[2]);rect(g,101,2,2,14,P.stone[4]);rect(g,98,0,11,3,P.stone[3]);rect(g,100,8,7,1,P.stone[1])},ink),G=ctx(c);
  glass(G,60,76,14,14,1);glass(G,92,76,12,12,2);glass(G,54,40,12,12,0,1);;return c});
const H2=()=>memo('k_H2',()=>{const c=layer(92,120,g=>{// net loft: tall, open front, patched sail roof
  put(g,clap(68,70,['#1c1226','#352033','#54323c','#744a45','#97674f','#bd8f66'],31),12,46);
  rect(g,20,52,50,20,'#100b1c');net(g,[[22,52],[42,52],[40,70],[24,67]],'#7a7d86');net(g,[[48,52],[68,52],[66,66],[52,71]],'#80664f');put(g,buoy(P.teal),39,54);wood(g,18,50,54,3,P.wood,3);wood(g,18,71,54,4,P.wood,4);wood(g,18,50,3,24,P.wood,5);wood(g,69,50,3,24,P.wood,6);
  shade(g,12,46,68,6,'#0a0a1c',.55);wood(g,10,44,4,72,P.wood,7);wood(g,78,44,4,72,P.wood,8);
  door(g,18,78,17,38,P.plum);frame(g,46,92,16,12);shutter(g,38,91,14,P.teal);shutter(g,65,91,14,P.teal);
  put(g,cut(sailTex(90,46,[P.plum,SA,P.plum,P.teal],7,15),[[45,0],[90,40],[84,46],[74,41],[66,46],[56,41],[46,46],[36,41],[27,46],[17,41],[6,45],[0,40]]),1,6);
  line(g,46,4,2,45,P.wood[4],2);line(g,45,4,89,45,P.wood[3],2);rope(g,24,26,68,28,3);rect(g,44,0,3,8,P.wood[4]);wood(g,60,30,26,4,P.wood,3)},ink),G=ctx(c);
  glass(G,46,84,16,12,4);;return c});
const H3=()=>memo('k_H3',()=>{const c=layer(140,112,g=>{// upturned boat for a roof
  put(g,clap(104,42,['#2a1b2c','#4a3038','#744a3f','#9a6b4a','#bf9160','#dcb980'],41),18,66);shade(g,18,64,104,9,'#0a0a1c',.55);
  wood(g,16,62,4,46,P.wood,2);wood(g,120,62,4,46,P.wood,3);wood(g,68,62,4,46,P.wood,4);wood(g,16,104,108,4,P.wood,5);
  put(g,hull(134,52,WL,51,true,6),3,16);poly(g,[[8,40],[24,22],[50,14],[88,14],[114,22],[131,40],[126,42],[110,27],[86,20],[52,20],[28,27],[13,42]],P.wood[2]);for(let i=0;i<3;i++)rect(g,46+i*20,15,8,1,P.wood[5]);
  put(g,cut(sailTex(30,20,[P.gold],8,30),[[2,3],[27,0],[30,17],[0,20]]),32,34);for(let i=0;i<28;i+=4)px(g,33+i,36,P.gold[5]);
  text(g,'MERRY ANN',74,54,{c:SA[3],ol:null});
  door(g,47,68,18,38,P.teal);frame(g,28,78,13,13);box(g,25,95,19,5);frame(g,80,78,14,13);frame(g,102,78,12,13);box(g,77,95,20,8);
  rect(g,30,8,8,20,P.stone[2]);rect(g,31,8,2,20,P.stone[4]);rect(g,28,5,12,4,P.stone[3]);rect(g,30,14,8,1,P.stone[1])},ink),G=ctx(c);
  glass(G,28,78,13,13,2);glass(G,80,78,14,13,1);glass(G,102,78,12,13,3);;return c});
const stilt=(g,x,y0,y1,s=1,w=7)=>{const R=P.wood;for(let y=y0;y<y1;y++){const far=(y-y0)/(y1-y0);for(let i=0;i<w;i++){let v=[3.4,4,3,2.4,2,1.4,.8][floor(i/w*7)];if(noise(i*1.2+s*9,y*.13,s)>.64)v-=1;const m=noise(i*.4+s*5,y*.17,s+3);px(g,x+i,y,m>.62+(1-far)*.2?P.moss[clamp(round(v*.8),0,4)]:R[clamp(round(v),0,6)])}}px(g,x-1,y0+3,ink);for(let k=0;k<4;k++)rope(g,x-1,y0+7+k*2,x+w,y0+8+k*2);shade(g,x,y0,w,6,'#0a0818',.6)};
const brace=(g,x0,y0,x1,y1)=>{line(g,x0,y0+3,x1,y1+3,ink,1);line(g,x0,y0,x1,y1,P.wood[1],3);line(g,x0,y0,x1,y1,P.wood[3],1)};
const beam=(g,x,y,w,h,s)=>{wood(g,x,y,w,h,P.wood,s);rect(g,x,y+h,w,1,ink);rect(g,x,y,w,1,ink);for(let i=x+6+s;i<x+w;i+=34){rect(g,i,y+3,3,3,P.stone[1]);px(g,i,y+3,P.stone[4])}for(let i=x+19;i<x+w;i+=68)rect(g,i,y,1,h,ink)};
const stairs=(g,x,y0,y1,w)=>{const n=round((y1-y0)/5);rect(g,x-1,y0,w+2,y1-y0,ink);for(let i=0;i<n;i++){const y=y0+i*5;for(let k=0;k<w;k++){const v=3.6+hash(floor(k/9),i,x)*.9-(noise(k*.2,i*3,x)>.65?1:0);px(g,x+k,y,DK[5]);px(g,x+k,y+1,DK[clamp(round(v),0,5)]);px(g,x+k,y+2,DK[clamp(round(v-.5),0,5)]);px(g,x+k,y+3,DK[1]);px(g,x+k,y+4,DK[0])}}wood(g,x-4,y0-4,4,y1-y0+6,P.wood,2);wood(g,x+w,y0-4,4,y1-y0+6,P.wood,3);rect(g,x-5,y0-8,6,5,P.wood[5]);rect(g,x+w-1,y0-8,6,5,P.wood[5]);rect(g,x-5,y0-4,6,1,ink);rect(g,x+w-1,y0-4,6,1,ink)};
const sky=()=>memo('t_sky',()=>{const w=520,c=mk(w,120),g=ctx(c);grad(g,0,0,w,100,[P.night[0],P.night[1],P.night[1],P.night[2],P.night[3],P.night[4],P.night[5]]);
  for(let i=0;i<150;i++){const x=hash(i,1)*w,y=hash(i,2)*70,k=hash(i,3);px(g,x,y,k>.8?P.fog[5]:k>.4?P.night[5]:P.night[4]);if(k>.96){px(g,x-1,y,P.night[5]);px(g,x+1,y,P.night[5]);px(g,x,y-1,P.night[5]);px(g,x,y+1,P.night[5])}}
  // clouds: banded, lit from the moon side
  const cl=pix(w,90,(x,y)=>{const n=noise(x/46,y/9,3)*.62+noise(x/17,y/5,4)*.38,d=n-(.60-y/600),up=noise(x/46,(y-3)/9,3)*.62+noise(x/17,(y-3)/5,4)*.38-(.6-y/600);if(d<0)return;const near=1-min(1,hypot(x-285,(y-34)*1.6)/190),v=(up<0?1.6:0)+near*2.4+(d<.04?.4:0);return tn([P.night[2],'#2a3a6c',P.night[3],P.night[4],P.night[5],P.night[6]],v,x,y)});g.drawImage(cl,0,0);return c});
const moon=()=>memo('t_moon',()=>layer(48,48,g=>{disc(g,24,24,20,20,P.fog[3]);disc(g,23,23,19,19,P.fog[4]);disc(g,22,22,17,17,P.fog[5]);disc(g,24,24,14,14,P.fog[3]);disc(g,24,24,13,13,P.fog[4]);disc(g,22,22,11,11,'#f6f4e6');[[19,19],[28,19],[19,28],[28,28]].forEach(p=>{disc(g,p[0],p[1],3,3,P.fog[2]);disc(g,p[0]+.5,p[1]+1,2,2,P.night[3])});line(g,20,20,28,28,P.fog[4],1);line(g,28,20,20,28,P.fog[4],1);disc(g,12,16,2,2,P.fog[4]);disc(g,31,34,3,2,P.fog[4])}));
const farTown=(k,c0,c1,win)=>memo('t_far'+k,()=>layer(560,70,g=>{const r=rng(k*77+5);let x=-6;while(x<560){const w=14+r()*22|0,h=8+r()*(k?20:12)|0,y=46-(r()*8|0)-(k?4:0);rect(g,x,y-h,w,h,c0);poly(g,[[x-3,y-h+1],[x+w*(.3+r()*.4),y-h-8-r()*8],[x+w+3,y-h+1]],c0);line(g,x-2,y-h,x+w*.4,y-h-8,c1);rect(g,x-4,y,w+8,2,c1);for(let i=x;i<x+w;i+=6+r()*4)rect(g,i,y+2,1+k,30,c0);line(g,x,y+4,x+w,y+16,c0);if(r()<.8){rect(g,x+3+r()*(w-8),y-h+3+r()*3,2,3,win)}if(r()<.4)rect(g,x+w-5,y-h+3,2,2,win);if(r()<.35){rect(g,x+w*.6,y-h-16,1,10,c0)}const n=x+w+5+r()*(k?34:14)|0;for(let i=x+w;i<n;i++)px(g,i,y+round(sin((i-x-w)/(n-x-w)*PI)*3),c0);if(r()<.5&&n-x-w>12){const m=(x+w+n)/2;rect(g,m-1,y+2,1,7,c0);poly(g,[[m-7,y+9],[m+7,y+9],[m+4,y+13],[m-4,y+13]],c0);px(g,m,y+8,win)}x=n}}));
const relit=(c,lm,sx=0)=>{const o=mk(c.width,c.height),q=ctx(o);q.drawImage(c,0,0);q.globalCompositeOperation='multiply';q.drawImage(lm,-sx,0);q.globalCompositeOperation='destination-in';q.drawImage(c,0,0);q.globalCompositeOperation='source-over';return o};
const boatHome=()=>memo('t_boat',()=>{const c=layer(76,44,g=>{put(g,hull(68,20,P.gold.slice(0,1).concat(WL.slice(1)),61,false,5),4,21);put(g,clap(34,14,['#2a1b2c','#4a3038','#744a3f','#9a6b4a','#bf9160','#dcb980'],4),20,8);put(g,shing(42,8,P.rust,6,4,0),16,2);rect(g,16,1,42,1,P.rust[4]);rect(g,3,20,70,2,P.wood[5]);rect(g,3,22,70,1,P.wood[1]);rect(g,49,0,3,3,P.stone[3]);box(g,8,19,9,3)},ink);const o=relit(c,(()=>{const m=mk(76,44),q=ctx(m);rect(q,0,0,76,44,'#7f88b8');disc(q,34,18,24,14,'#e0a878');return m})()),g=ctx(o);[[25,12],[38,12],[46,12]].forEach(([x,y],i)=>{rect(g,x-1,y-1,8,8,P.wood[0]);rect(g,x,y,6,6,P.gold[4]);rect(g,x+1,y+2,4,4,P.gold[5]);rect(g,x+3,y,1,6,P.wood[1])});return o});
const dinghy=()=>memo('t_din',()=>{const c=relit(layer(32,14,g=>{put(g,hull(30,11,P.rust,81,false,4),1,2);rect(g,1,1,30,2,P.wood[5])},ink),layer(32,14,g=>rect(g,0,0,32,14,'#8f95c0')));return c});
const netHeap=()=>memo('t_nh',()=>layer(56,26,g=>{poly(g,[[7,6],[24,3],[40,9],[52,19],[40,23],[14,22],[4,15]],'#3a3140');net(g,[[7,6],[24,3],[40,9],[52,19],[40,23],[14,22],[4,15]],'#a89a88',6);[[12,20],[24,22],[36,22],[46,18]].forEach(([x,y],i)=>{disc(g,x,y,2.5,2,P.gold[2+i%2]);px(g,x-1,y-1,P.gold[5])})},ink));
const cloth=i=>memo('t_cl'+i,()=>layer(20,26,g=>{const R=[SA,P.teal,P.gold,P.plum,P.night.slice(1),P.rust][i%6],b=(x,y,w,h)=>{for(let a=0;a<w;a++)for(let j=0;j<h;j++)px(g,x+a,y+j,R[clamp(round(3.4-a/w*1.5-(noise(a/3,j/7,i)>.6?1:0)+(j===h-1?-1:0)),0,5)])};
  if(i%3===0){b(4,1,12,18);b(1,2,4,8);b(15,2,4,8);rect(g,8,1,4,2,R[1]);for(let y=5;y<17;y+=4)px(g,10,y,R[5])}else if(i%3===1){b(2,1,16,21);for(let k=3;k<17;k+=3)px(g,k,19,R[5]);if(i===4){b(5,6,0,0)}rect(g,9,8,6,5,SA[3]);for(let k=9;k<15;k+=2){px(g,k,7,SA[5]);px(g,k,13,SA[5])}}else{b(4,1,11,5);b(4,6,5,15);b(10,6,5,14)}},'#171029'));
const sway=(g,c,x,y,ph,amp=2.4)=>{x=round(x);y=round(y);for(let j=0;j<c.height;j++)g.drawImage(c,0,j,c.width,1,x+round(sin(ph-j*.17)*amp*j/c.height),y+j,c.width,1)};
const mistS=k=>memo('t_mi'+k,()=>pix(150,30,(x,y)=>{const u=(x-75)/75,v=(y-15)/15,e=1-u*u-v*v,n=noise(x/20,y/5,k+40)*.7+noise(x/7,y/3,k+50)*.3;const q=e*.95+(n-.5)*1.3;if(q>.36+bay(x,y)*.42)return P.fog[q>.95?4:q>.72?3:2];const f=(y+round(sin(x*.09+k)*3+sin(x*.03)*3))%9;if(f===0&&e>-.02&&noise(x/16,floor(y/9),k)>.42)return P.fog[4]}));
const halo=(g,x,y,r,c,a)=>{const m=memo('halo'+r+c,()=>layer(r*2+2,r*2+2,q=>[[1,.07],[.84,.07],[.68,.09],[.53,.12],[.38,.18],[.24,.3]].forEach(([k,l])=>{q.globalAlpha=l;disc(q,r+1,r+1,r*k,r*k,c)}))),o=g.globalAlpha;g.globalCompositeOperation='screen';g.globalAlpha=min(1,o*a);g.drawImage(m,round(x)-r-1,round(y)-r-1);g.globalAlpha=o;g.globalCompositeOperation='source-over'};
const smoke=(g,x,y,t,n=9,c=0)=>{for(let i=0;i<n;i++){const p=ph(t,i,n,6),r=1.5+p*5.5;g.globalAlpha=(p<.15?p/.15:1-p)*.6;const X=x+sin(p*5+i*.2)*4+p*p*16,Y=y-p*38;disc(g,X,Y,r,r*.8,P.fog[2+c]);disc(g,X-r*.25,Y-r*.3,r*.6,r*.45,P.fog[3+c]);}g.globalAlpha=1};
const awn=()=>memo('t_awn',()=>layer(100,30,g=>{for(let x=0;x<98;x++){const p=floor(x/12),R=p%2?P.teal:SA,u=x%12,d=round(sin(u/12*PI)*3);for(let y=0;y<20+d;y++){let v=y<2?4:y<13?3.6-y*.06:2;if(u===0)v-=1;if(y===13)v=1;if(noise(x/7,y/6,p)>.68)v-=.8;px(g,1+x,1+y,R[clamp(round(v),0,5)])}}put(g,cut(sailTex(18,9,[P.gold],3,18),[[1,1],[17,0],[18,9],[0,8]]),62,3)},ink));

/* ---- ready props ---- */
const ph=(t,i,n,per)=>((t/per+i/n)%1+1)%1;
const at=(g,c,x,y)=>g.drawImage(c,round(x-c.width/2),round(y-c.height+2));
const lampOn=()=>memo('k_lon',()=>{const c=mk(20,62),g=ctx(c);g.drawImage(lampPost(),0,0);lampLit(g);return c});
const lampLight=(x,y)=>({x,y:y-42,r:96,c:'#ff9a3c',k:1.15,sy:1.15});
const campfire=()=>memo('k_fire',()=>layer(34,18,g=>{for(let i=0;i<9;i++){const a=i/9*TAU,x=17+cos(a)*12,y=11+sin(a)*4;disc(g,x,y,3.5,2.6,P.stone[1+i%2]);rect(g,x-2,y-2,3,1,P.stone[4])}wood(g,8,8,18,4,P.wood,2);wood(g,14,6,4,8,P.wood,3)},ink));
const flame=(g,x,y,t,k=1)=>{for(let i=-6;i<=6;i++){const h=(10-abs(i)*1.3+sin(t*9+i*1.3)*2+sin(t*15+i*.7)*1.6)*k;if(h<1)continue;rect(g,x+i,y-h,1,h,P.gold[2]);rect(g,x+i,y-h*.7,1,h*.7,P.gold[3]);rect(g,x+i,y-h*.4,1,h*.4,P.gold[5])}for(let i=0;i<5;i++){const p=ph(t,i,5,1.6);px(g,x+sin(p*7+i*2)*5,y-8-p*26,P.gold[p<.5?4:2])}};
const savePost=()=>memo('k_save',()=>layer(16,40,g=>{wood(g,4,6,8,32,P.wood,9);rect(g,3,4,10,4,P.wood[5]);rect(g,3,4,10,1,P.wood[6]);rect(g,3,8,10,1,P.wood[1]);rope(g,3,13,13,14);rope(g,3,15,13,16);
  // two sets of initials, worn almost smooth
  for(const[x,y]of[[6,20],[6,21],[6,22],[8,20],[8,22],[7,21],[6,27],[6,28],[6,29],[8,27],[8,28],[9,29]])px(g,x,y,P.wood[1]);rect(g,5,24,5,1,P.wood[2])},ink));
const signBoard=()=>memo('k_sign',()=>layer(34,34,g=>{wood(g,15,12,4,21,P.wood,4);for(let i=0;i<3;i++)wood(g,1+(i&1),3+i*5,31-(i&1)*2,5,DK,i+2);for(let i=0;i<3;i++)for(let x=5;x<28;x++)if(hash(x,i,4)<.6)px(g,x,5+i*5,DK[1]);px(g,3,4,DK[0]);px(g,30,4,DK[0])},ink));
const mooring=()=>memo('k_moor',()=>layer(14,28,g=>{wood(g,3,6,8,20,P.wood,6);rect(g,2,3,10,4,P.stone[3]);rect(g,2,3,10,1,P.stone[5]);rect(g,2,7,10,1,P.stone[1]);rope(g,2,12,12,13);rope(g,2,14,12,15);rope(g,2,16,12,17)},ink));
const talk=ls=>async S=>{for(const[w,s,m]of ls)await S.say(w,s,m?{mood:m}:undefined)};
const sprite=(c,o)=>(x,y,...a)=>({x,y,draw:(g,X,Y)=>{shadow(g,X,Y-1,c(...a).width*.42,3);at(g,c(...a),X,Y)},...o});
const P_={barrel:sprite(barrel,{solid:[-7,-7,14,8]}),crate:(x,y,s=1)=>({...sprite(()=>crate(P.wood,s),{solid:[-10,-9,20,10]})(x,y)}),buoy:sprite(buoy,{solid:[-5,-5,10,6]}),
 lamp:(x,y,o={})=>({x,y,solid:[-4,-4,8,5],post:4,hgt:20,draw:(g,X,Y,t,p)=>{shadow(g,X,Y-1,7,2);const on=!(p.off||o.off&&o.off(G.save));at(g,on?lampOn():lampPost(),X,Y);if(on)halo(g,X,Y-50,20,'#e88a38',.8+.06*sin(t*3+x))},...o,off:undefined}),
 post:(x,y,id,o={})=>({x,y,id,solid:[-4,-4,8,5],post:4,hgt:14,draw:(g,X,Y)=>{shadow(g,X,Y-1,7,2);at(g,mooring(),X,Y)},...o}),
 sign:(x,y,ls,o={})=>({x,y,solid:[-4,-3,8,4],verb:'Read',hgt:40,draw:(g,X,Y)=>{shadow(g,X,Y-1,7,2);at(g,signBoard(),X,Y)},use:typeof ls==='function'?ls:talk(ls),...o}),
 fire:(x,y,use,o={})=>({x,y,solid:[-13,-8,26,11],verb:'Sit',hgt:34,draw:(g,X,Y,t)=>{at(g,campfire(),X,Y);flame(g,X,Y-6,t);halo(g,X,Y-10,34,'#e8742c',.8+.07*sin(t*7))},use,...o}),
 // touching the post heals both, remembers this spot and saves
 save:(x,y,spawnId,o={})=>({x,y,solid:[-5,-5,10,6],post:5,hgt:48,verb:'Rest',draw:(g,X,Y,t)=>{shadow(g,X,Y-1,8,3);at(g,savePost(),X,Y);halo(g,X,Y-24,20,'#c86a4a',.35+.12*sin(t*2))},use:async S=>{G.save.at=spawnId;for(const h of G.heroes){if(h.st==='down')revive(h);h.hp=h.max}autosave();S.sfx('save');for(const h of G.heroes)S.fx('mend',h.x,h.y);if(o.say)await talk(o.say)(S)},...o}),
 look:(x,y,verb,ls,o={})=>({x,y,verb,use:typeof ls==='function'?ls:talk(ls),...o})};
/* ---- keys and hints: small pictures, never a page of text ---- */
const KN=[{strike:'J',dodge:'Spc',thread:'K',act:'E',swap:'Tab',move:'WASD'},{strike:',',dodge:'.',thread:'/',act:'Ent',swap:'',move:'Arrows'}];
const KEYCAP=(g,x,y,s)=>{const w=max(11,textW(s)+6);rect(g,x-1,y-1,w+2,14,ink);rect(g,x,y,w,12,P.cream[1]);rect(g,x,y,w,10,P.cream[4]);rect(g,x,y+9,w,1,P.cream[2]);text(g,s,x+round((w-textW(s))/2),y+1,{c:ink,ol:null});return w};
// hint(g,keys,label): keys like ['thread+strike'] or ['move']; shows both players' keys when two share the screen
// a line shows for a few seconds when it is new, now and then while it still counts, and whenever help is open
const HT={};
const hint=(g,keys,label,keep)=>{const q=HT[label]||(HT[label]={a:G.t,l:-99});if(G.t-q.l>10||G.t<q.l)q.a=G.t;q.l=G.t;if(!keep&&(G.t-q.a)%45>6&&!(typeof GUIDE!=='undefined'&&GUIDE.seen()))return;const rows=G.players===2&&G.net==='off'?[0,1]:[0],bits=i=>keys.split('+').map(k=>KN[i][k]!==undefined&&typeof GUIDE!=='undefined'?GUIDE.keyLab(i,k):k),wd=i=>bits(i).reduce((a,s)=>a+max(11,textW(s)+6)+9,-9),w=rows.reduce((a,i)=>a+wd(i)+14,textW(label)+4);let x=round(W/2-w/2);const y=H-62;shade(g,x-7,y-5,w+14,22,'#0c0a1a',.72);for(const i of rows){bits(i).forEach((s,j)=>{if(j){text(g,'+',x+2,y+2);x+=9}x+=KEYCAP(g,x,y,s)});x+=rows.length>1&&i===0?14:12}text(g,label,x-2,y+2,{c:P.cream[4]})};
const skyAt=(g,cx=0,cy=0)=>{g.drawImage(sky(),-round(cx*.03)%40,-round(cy*.3))};
return{DK,SB,SL,WL,SA,GR,pix,tn,cut,shade,shadow,deck:deckTex,clap,shing,sail:sailTex,wood,rope,net,barrel,crate,buoy,lampPost,lampOn,lampLit,lampLight,glass,frame,shutter,door,box,hull,H1,H2,H3,stilt,brace,beam,stairs,sky:skyAt,moon:(g,x,y)=>g.drawImage(moon(),round(x-24),round(y-24)),far:k=>k?farTown(1,P.night[2],P.night[3],P.gold[4]):farTown(0,'#38507f','#4a6796','#d9a860'),relit,boatHome,dinghy,netHeap,cloth,sway,mist:mistS,halo,smoke,awn,flame,campfire,savePost,signBoard,mooring,at,talk,P_,KEYCAP,hint,ph};
})();
