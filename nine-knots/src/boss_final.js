// The Tenth Night: the last fight, chapter 8 (area loom_arena). await TENTH.fight(S) runs all four phases from the one named in save.at.
//   start: the storm sea. Waves cross the cloth: throw your partner over, dodge through, or stand in the lull. Then a face comes down within reach.
//   p2: two shadows with the players' own moves and a black thread. A taut red thread drawn across the black one cuts it.
//   p3: the light goes out and the two are far apart among false figures. Holding the thread shows, for a moment, who is really on the other end.
//   p4: the wind. Nothing here is a blow: both hold the thread until the gust has passed, closer together each time.
// Everything drawn comes from the boss entity e (it travels to a guest by itself) and from the kinds tnwave and tnlost.
const TENTH=(()=>{'use strict';
const C=COMBAT,HY='rowan',NO='wren',BOX=[90,202,540,150],[BX,BY,BW,BH]=BOX,FULL=1500,END=[1140,520,320,0],AT=['start','p2','p3','p4'],H=i=>G.heroes[i],up=h=>h.st!=='down';
const boss=()=>G.ents.find(e=>e.k==='tenthnight'),ph=()=>{const e=boss();return e?e.phase:G.save.flags.l8_done?5:0},parts=k=>G.ents.filter(e=>e.k===k&&!e.dead&&!e.gone);
const RA={sky:['#070a1c','#0c1230','#141d47','#22305f','#3a4b7d','#6379a4','#9db3cb'],sea:['#060a1a','#0b1634','#13274f','#1f4170','#356791','#6c9ab5','#b9d6dc','#f2fbf8'],face:['#080a1e','#101638','#1d2a5a','#334a80','#5873a5','#8aa8c6','#c2d8e0','#f8fffb']};
const mod=(a,n)=>((a%n)+n)%n,pic=(k,w,h,f)=>memo('tn_'+k,()=>KIT.pix(w,h,f)),tn=(R,v,x,y)=>R[clamp(floor(v+(bay(x,y)-.5)*.55),0,R.length-1)];
/* ---------- the storm ---------- */
const cloud=k=>pic('cl'+k,W,150,(x,y)=>{const q=x/W*TAU,n=noise(cos(q)*2.6+9+k*7,sin(q)*2.6+9+y*.028,k)*.62+noise(cos(q)*7+30,sin(q)*7+30+y*.07,k+4)*.38,e=n-(k?.34+abs(y-70)/210:.12);return e<=0?null:tn(RA.sky,(k?1.6:1)+e*8+(noise(cos(q)*7+30.2,sin(q)*7+30+(y+4)*.07,k+4)-n)*3.5,x,y)});
const swell=k=>pic('sw'+k,W,70,(x,y)=>{const q=x/W*TAU,h=14-10*pow8(sin(q*(3+k)+k)*.5+.5)-4*(sin(q*(7+k)+k*2)*.5+.5);if(y<h)return null;const d=y-h;return d<1.3+noise(x*.2,k)*2?RA.sea[noise(x*.11,k,3)>.42?6:5]:tn(RA.sea,4.1+k*.3-d*.075+(noise(cos(q)*9+20,sin(q)*9+20+y*.22,k+2)-.5)*2.6,x,y)});
const pow8=v=>v*v*v;
const lay=(g,c,sx,y)=>{const x=-round(mod(sx,W));g.drawImage(c,x,round(y));g.drawImage(c,x+W,round(y))};
// a hero's own face, as they made it, in storm colours
const ramped=(c,R,fade)=>{const g=ctx(c),m=g.getImageData(0,0,c.width,c.height),d=m.data,K=R.map(hex);for(let i=0;i<d.length;i+=4){if(d[i+3]<128){d[i+3]=0;continue}const x=(i>>2)%c.width,y=(i>>2)/c.width|0,l=(d[i]*.32+d[i+1]*.52+d[i+2]*.16)/255;if(fade&&bay(x,y)<(y-fade)/44){d[i+3]=0;continue}const q=K[clamp(floor(l*(R.length+1.2)+(bay(x,y)-.5)*.5),0,R.length-1)];d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}g.putImageData(m,0,0);return c};
const looks=w=>JSON.stringify(G.save.look[w]||0);
const visage=(w,mood,fr,out)=>memo('tn_v'+[w,mood,fr,out,looks(w)],()=>{const b=new CINE.Buf(190,190),c=mk(190,190);b.clear();CINE.face(b,w,{x:95,y:88,s:1.22,t:[.5,.9,1.3,1.7][fr],yaw:.74,flip:out===(w===HY),mood,wind:1.2,wx:out===(w===HY)?1:-1,gaze:[.7,.12],blink:false});b.put(ctx(c));return ramped(c,RA.face,132)});
const palm=(w,p)=>memo('tn_h'+w+p,()=>{const b=new CINE.Buf(150,130),c=mk(150,130);b.clear();CINE.hand(b,w,p,{x:50,y:64,s:.95,t:0});b.put(ctx(c));return ramped(c,RA.face,0)});
const MOOD=['sad','angry','angry','sad','sad','calm'];
const storm=(g,e,X,Y,t)=>{const f=floor(t*5)%4,p=e?e.phase:1,face=p===4,k=e?e.rage||0:0,md=e&&e.mood||MOOD[p]||'sad',away=e?e.away||0:0;// away: a face that has come down to the cloth is missing up here
 for(const[w,s]of[[HY,-1],[NO,1]]){if(away===(s<0?1:2))continue;const dx=face?62-(e.near||0)*9:84,x=X+s*dx+sin(t*.8+s)*4,y=Y+(e?e.sink||0:0)+cos(t*.7+s*2)*4;put(g,visage(w,md,f,!face),round(x)-95,round(y)-95,{a:p===2?.55:1})}
 // the black thread from one to the other
 const y0=Y+44;for(let i=0;i<=60;i++){const u=i/60,x=X-70+u*140,y=y0+sin(u*PI)*16+sin(u*17+t*5)*2;rect(g,x,y,3,2,i%7<2?'#8f8be0':'#0a0720')}
 if(k>0)for(const s of[-1,1]){const c=palm(s<0?HY:NO,k>.7?'fist':'reach'),y=Y+60-ease(k)*64;g.save();if(s>0){g.translate(X*2,0);g.scale(-1,1)}g.drawImage(c,round(X-215-ease(k)*8),round(y));g.restore()}};
const sky=(g,cx,cy,t)=>{const e=boss(),p=ph(),calm=p===5||e&&e.calm;rect(g,0,0,W,H,RA.sky[1]);const gl=e?e.glow||0:0;
 lay(g,cloud(0),t*(calm?3:14)+cx*.2,-34-cy*.3+10);if(gl>.05){g.globalAlpha=.32*gl;g.globalCompositeOperation='screen';disc(g,360-cx*.9+(e.gx||0),70-cy*.4,190,90,'#5a6ea8');g.globalCompositeOperation='source-over';g.globalAlpha=1}
 if(e&&!e.dark)storm(g,e,360-cx,150-cy,t);
 lay(g,cloud(1),-t*(calm?5:26)+cx*.4,(e&&!e.dark?158:50)-cy);
 for(let i=0;i<3;i++)lay(g,swell(i),t*(calm?6:22+i*12)*(i&1?-1:1)+cx*(.6+i*.15),168+i*11-cy+sin(t*(1.1+i*.3)+i)*(calm?2:5));
 for(let y=230;y-cy<H;y+=34)lay(g,swell((y/34|0)%3),t*(30+y%5*4)*(y%68?1:-1)+cx,y-cy+sin(t*1.4+y)*4)};
/* ---------- waves over the cloth ---------- */
const DANGER=(g,x,y,w,h)=>{for(let i=0;i<max(w,h);i+=8)rect(g,x+(w>h?i:0),y+(w>h?0:i),w>h?5:2,w>h?2:5,P.red[(i>>3)+floor(G.t*8)&1?3:4])};
const drawWave=(g,x0,y0,e)=>{const cx=G.cam.x,k=min(1,e.t/.7),h0=(e.big?34:27)*k,R=RA.sea,t=G.t;if(e.ax==='y'){const X0=round(BX-6-cx),y=y0;for(let i=0;i<BW+12;i+=3){const wx=BX-6+i,X=X0+i;if(X<-4||X>W)continue;let q=1;if(e.gap)q=clamp((abs(wx-e.gap)-28)/16);const h=round((h0+sin(i*.05+t*6)*4+sin(i*.17-t*9)*2)*q);if(h<3){rect(g,X,y,3,2,R[3]);continue}
   rect(g,X,y-h,3,h+5,R[2]);rect(g,X,y-h,3,h*.62,R[3]);rect(g,X,y-h,3,h*.34,R[4]);rect(g,X,y-h-1,3,3,R[7]);if(hash(i,floor(t*9))>.55)rect(g,X,y-h-4-hash(i,2)*5,2,2,R[6]);if((i/3+floor(t*14))%6<2)rect(g,X,y-h+6+(i*7)%12,3,1,R[5]);if(e.d>0)rect(g,X,y+4,3,2,R[6])}
  DANGER(g,X0,y+e.d*11,e.gap?round(e.gap-34-BX):BW+12,2);if(e.gap)DANGER(g,round(e.gap+40-cx),y+e.d*11,BX+BW-e.gap-40,2)}
 else{const Y0=round(BY-8-G.cam.y);for(let j=0;j<BH+14;j+=2){const q=e.gap?clamp((abs(BY-8+j-e.gap)-16)/10):1,b=round((16+sin(j*.1+t*7)*3)*q*k),l=round(x0-b/2);if(b<3)continue;rect(g,l,Y0+j-h0*.5*q,b,2+h0*.5*q*(j>BH+10?1:0),R[3]);rect(g,l,Y0+j-h0*.5*q,b*.4,2,R[e.d<0?6:4]);rect(g,l+b*.6,Y0+j-h0*.5*q,b*.4,2,R[e.d>0?6:4]);if(j%6===floor(t*10)%3*2)rect(g,l+b*.3,Y0+j-h0*.5*q,4,1,R[7])}
  DANGER(g,x0+e.d*18,Y0+6,2,e.gap?max(4,e.gap-22-BY):BH);if(e.gap)DANGER(g,x0+e.d*18,round(e.gap+24-G.cam.y),2,BY+BH-e.gap-24)}};
G.kinds.tnwave={draw:drawWave};
const wave=(ax,d,o={})=>{sfx('wave');return spawn({k:'tnwave',ax,d,v:ax==='y'?92:190,gap:0,hits:[0,0],x:ax==='x'?(d>0?BX-20:BX+BW+20):360,y:ax==='y'?(d>0?BY-4:BY+BH+8):BY+BH+2,draw:drawWave,...o})};
const waveStep=(w,dt,e)=>{w.t+=dt;if(w.t<.7)return;const p=w.ax;w[p]+=w.d*w.v*dt;if(w.ax==='y'?w.y>BY+BH+16||w.y<BY-10:w.x>BX+BW+26||w.x<BX-26){w.gone=1;return}
 for(const h of G.heroes){const o=H(1-h.i);if(w.hits[h.i]||!up(h))continue;const d=abs(h[p]-w[p]);if(d>(p==='y'?8:9))continue;if(w.gap&&abs((p==='y'?h.x:h.y)-w.gap)<(p==='y'?32:19))continue;w.hits[h.i]=1;
  if(h.z>8||h.st==='sling'){e.jump=(e.jump||0)+1;emit('num',h.x,h.y-h.z-30,'Over!','good');fx('spark',h.x,h.y-h.z,{n:12});sfx('perfect');C.meter(12);continue}
  if(h.st==='brace'&&(o.st==='sling'||o.z>8)){fx('dust',h.x,h.y);continue}// whoever throws is anchored by the throw
  if(C.strikeHero(h,14,p==='x'?w.d:0,p==='y'?w.d:0))fx('tnsplash',h.x,h.y)}};
/* ---------- figures: the shadows of phase 2, the false ones of phase 3, and the heroes themselves in the dark ---------- */
const shade=(g,who,x,y,o,a=.78,c='#0c0a2c')=>{const m=memo('tn_off',()=>mk(110,110)),q=ctx(m);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,110,110);CHARS.hero(q,who,55,86,{shadow:false,look:G.save.look[who],...o});q.globalCompositeOperation='source-atop';q.globalAlpha=a;rect(q,0,0,110,110,c);q.globalAlpha=1;g.drawImage(m,round(x)-55,round(y)-86)};
const wisps=(g,x,y,t,s,c=['#2a2660','#4a4498','#8f8be0'])=>{for(let i=0;i<9;i++){const u=mod(t*(.6+hash(i,s)*.5)+hash(i,s,2),1);rect(g,x+(hash(i,s,3)-.5)*16+sin(t*3+i)*2,y-4-u*42,u<.4?2:1,u<.6?3:1,c[i%3])}};
const eyes=(g,x,y,f)=>{for(const d of[-3,3])rect(g,x+d+(f?-1:1)-1,y-25,2,2,'#f2f4ff')};
const face4=(o,dx,dy)=>{if(abs(dx)>abs(dy)*.9){o.dir='side';o.flip=dx<0}else o.dir=dy<0?'up':'down'};
const drawLost=(g,x,y,e)=>{const t=G.t+e.id;disc(g,x,y,8,3,dither(P.ink,.55));shade(g,e.who,x,y,{pose:e.pose,dir:e.dir,flip:e.flip,t:t*.5},e.pose==='reach'?.7:.9);if(e.pose==='reach'){eyes(g,x,y,e.flip);wisps(g,x,y,t,e.id)}LITE(e.x,e.y-12,58,'#8a7a90',.42)};
G.kinds.tnlost={draw:drawLost};
/* ---------- effects ---------- */
Object.assign(C.FX,{
 tnsplash:{d:.7,draw:(g,s,x,y,o,q)=>C.art.burst(g,s,26,q,x,y-6,{c:RA.sea.slice(4),v:150,g:420,sp:2.4,d:.6,len:4})},
 tnbolt:{d:.55,lit:1,draw(g,s,x,y,o,q){if(s<.22){let X=x+(hash(q,1)-.5)*60,Y=y-250;for(let i=0;i<10;i++){const u=(i+1)/10,a=i===9?x:lerp(X,x,.3)+(hash(q,i,3)-.5)*40,b=lerp(y-250,y,u);line(g,X,Y,a,b,'#c9d6ff',s<.1?4:2);line(g,X,Y,a,b,'#ffffff',s<.1?2:1);if(i%3===1)line(g,a,b,a+(hash(q,i,5)-.5)*50,b+26,'#8fa4e0');X=a;Y=b}}C.art.burst(g,s,18,q,x,y,{c:['#5a6ea8','#c9d6ff','#ffffff'],v:150,g:260,d:.4,len:5});LITE(x+G.cam.x,y+G.cam.y-10,120*(1-s/.55),'#c9d6ff',1)}},
 tnring:{d:1.2,lit:1,draw(g,s,x,y){const u=ease(s/1.2),r=14+u*250;for(let i=0;i<80;i++){const a=i/80*TAU;rect(g,x+cos(a)*r,y+sin(a)*r*.6,i%3?2:3,2,i%4?P.gold[4]:P.red[3])}LITE(x+G.cam.x,y+G.cam.y-12,150*(1-u)+8,'#ffd9a0',1-u)}}});
const bolt=(e,x,y,t=.95,r=25)=>C.tele({k:'circle',x:clamp(x,BX+20,BX+BW-20),y:clamp(y,BY+12,BY+BH-10),r,t,dmg:12,by:e.id,fx:'tnbolt',cb(){sfx('thunder');shake(4);e.glow=1}});
/* ---------- phase scripts: generators for the brain in combat.js ---------- */
const alive=()=>G.heroes.filter(up),pick=(L)=>L[floor(G.rand()*L.length)];
const scene=(e,f)=>{run(async S=>{await S.wait(.35);await f(S)});return()=>!G.busy};
// side by side, apart enough to see both, looking at each other or up at it
const stand=async(S,y=BY+96)=>{for(const h of G.heroes){h.z=0;h.act=null}await Promise.all([S.walk(HY,328,y),S.walk(NO,392,y)]);S.face(HY,'right');S.face(NO,'left')};
const say=(S,...L)=>L.reduce((p,[w,s,m])=>p.then(()=>S.say(w,s,m?{mood:m}:undefined)),Promise.resolve());
const mark=(e,n)=>{e.phase=n;e.t0=e.t;e.hp=n>1?END[n-2]:FULL;G.save.at=AT[n-1];autosave();for(const h of G.heroes){if(!up(h))revive(h);h.hp=min(h.max,h.hp+45);h.inv=max(h.inv,1)}emit('clear');for(const q of C.live)q.cancel();for(const w of G.ents)if(/^tn(wave|lost|_)/.test(w.k)){w.gone=1;w.dead=1}
 G.weather=[{k:'rain',n:[0,1.1,1.4,.7,2][n],wind:-1.6}];music('tenthnight',{level:n-1});music(null,{layer:min(2,n),tempo:n===4?1.1:1})};
const raise=(e,s)=>{let n=0;return dt=>{n+=dt;e.rage=min(1,n/s);return n>=s}},drop=e=>{let n=0;return dt=>{n+=dt;e.rage=max(0,1-n/.25);return n>=.25}};
const run1=function*(e){mark(e,1);e.jump=0;let k=0;
 for(;;){const L=k===0?[['y',1]]:k===1?[['y',1],['x',1,1]]:k===2?[['y',1,1],['x',G.rand()<.5?1:-1],['y',1]]:[['x',1,1],['x',-1,1],['y',1]];e.mood='angry';
  for(const[ax,d,gap]of L){yield raise(e,.8);sfx('roar');shake(3);const a=pick(alive())||H(0);wave(ax,d,{gap:gap?ax==='y'?clamp(a.x+(G.rand()<.5?-1:1)*90,BX+50,BX+BW-50):clamp(a.y+(a.y>BY+75?-50:50),BY+22,BY+BH-22):0});yield drop(e);if(k)for(const h of alive())bolt(e,h.x+(G.rand()-.5)*30,h.y+(G.rand()-.5)*20,1.25);yield ax==='y'?1.9:2.5}
  yield()=>!parts('tnwave').length;
  // it leans in to look at what is still standing
  const w=k%2?2:1,x=k%2?440:280;e.away=w;e.floor=max(END[0],FULL-95*(k+1));e.mood='sad';sfx('hush');const f=spawnFoe('tn_face',x,BY+34,{who:w===1?HY:NO,life:(k?7:8.5)+min(2,e.jump*.7),awake:1,own:e.id});e.jump=0;yield()=>f.gone||f.dead;e.away=0;
  if(e.hp<=END[0]+1)break;k++;yield .5}
 return yield*run2(e)};
const run2=function*(e){mark(e,2);e.mood='sad';e.sink=0;yield scene(e,async S=>{await stand(S);await say(S,[NO,"It's stopped."],[HY,"No. It's climbing down.",'worried'])});
 e.glow=1;sfx('thunder');shake(6);const a=[];for(const[w,x]of[[HY,296],[NO,424]]){fx('tnbolt',x,BY+44);fx('arrive',x,BY+44);a.push(spawnFoe('tn_shade',x,BY+44,{who:w,own:e.id,awake:1,z0:1}))}e.pair=a.map(q=>q.id);
 yield scene(e,async S=>{await S.cam(360,BY+92,.9);await say(S,[HY,"That's my coat."],[NO,"And that's our thread. But it's black."]);await S.cam(null,0,.3)});
 let n=0;while(e.hp>END[1]+1){n+=1;let t=0;yield dt=>(t+=dt)>7||e.hp<=END[1]+1;if(e.hp<=END[1]+1)break;for(const h of alive())bolt(e,h.x,h.y,1.1);if(n%2===0)wave('y',1,{gap:pick([200,300,420,520])})}
 for(const q of a){fx('undone',q.x,q.y,{c:'blue'});q.dead=q.gone=1}sfx('undone');e.pair=0;yield .8;return yield*run3(e)};
const DARK=[136,202,448,150],spots=[[[268,300],[452,268]],[[560,320],[160,230]],[[330,335],[565,215]]];// the whole dark fits on one screen
const fling=(h,x,y)=>{const x0=h.x,y0=h.y;let t=0;h.brace=0;h.act=dt=>{t=min(1,t+dt/.9);h.t+=dt;h.pose='hurt';h.x=lerp(x0,x,ease(t));h.y=lerp(y0,y,ease(t));h.z=sin(t*PI)*46;if(t>=1){h.act=null;h.z=0;h.pose='idle';fx('tnsplash',x,y)}}};
const run3=function*(e){mark(e,3);e.round=0;yield scene(e,async S=>{await stand(S);await say(S,[HY,"Did we win?"]);S.sfx('dark');S.music(null,{layer:0});await S.wait(.7)});
 for(let r=0;r<3;r++){e.round=r;const w=wave('y',1,{big:1,v:150});w.hits=[1,1];sfx('roar');shake(6);yield()=>w.gone||w.y>H(0).y-10||w.y>H(1).y-10;G.reach=4;e.wide=1;fling(H(0),...spots[r][0]);fling(H(1),...spots[r][1]);e.dark=1;sfx('douse');yield 1;G.lock=DARK.slice();emit('lock',G.lock);
  G.thread.wraps=[];G.thread.last=null;e.t0=e.t;if(r===0)yield scene(e,async S=>{await S.wait(.5);await say(S,[HY,"Wren?",'worried'],[NO,"I can hear you. I can't see you.",'worried'],[HY,"Pull the thread. I'll know it's you."])});e.t0=e.t;
  const n=3+r*2;for(let i=0;i<n;i++){let x=0,y=0,k=0;do{x=DARK[0]+20+G.rand()*(DARK[2]-40);y=BY+16+G.rand()*(BH-30)}while(k++<30&&(G.heroes.some(h=>hypot(h.x-x,h.y-y)<78)||parts('tnlost').some(q=>hypot(q.x-x,q.y-y)<48)));spawn({k:'tnlost',who:i%2?HY:NO,x,y,pose:'idle',dir:'down',flip:i%3===0,draw:drawLost,s:i})}
  let nx=4;yield dt=>{nx-=dt;if(nx<0&&r){nx=4.5-r*.6;const h=pick(alive());if(h)bolt(e,h.x,h.y,1.3,23)}return alive().length===2&&hypot(H(0).x-H(1).x,(H(0).y-H(1).y)*1.2)<27};
  // found: the light comes from the two of them
  const x=(H(0).x+H(1).x)/2,y=(H(0).y+H(1).y)/2;fx('tnring',x,y);sfx('revive');sfx('ignite');shake(5);e.dark=0;e.wide=0;G.lock=BOX.slice();emit('lock',G.lock);G.reach=1;G.thread.wraps=[];G.thread.last=null;e.lit=e.t;for(const q of parts('tnlost')){fx('undone',q.x,q.y,{c:'blue'});q.gone=1}for(const h of G.heroes)h.hp=min(h.max,h.hp+12);
  e.hp=lerp(END[1],END[2],(r+1)/3);emit('num',360,150,'','big');yield r<2?1.6:1}
 return yield*run4(e)};
const NEAR=[150,96,60,34];
const run4=function*(e){mark(e,4);e.near=0;e.gust=0;yield scene(e,async S=>{await stand(S);await say(S,[NO,"Found you."],[HY,"You found me. I was standing still."]);await S.wait(.4);await say(S,[NO,"They're not looking at us. They never were."],[HY,"They're looking for each other."],[NO,"Then show them how it's done."])});
 for(let n=0;n<4;){e.need=NEAR[n];e.near=n;
  const w=wave('x',n%2?-1:1,{gap:pick([BY+32,BY+76,BY+118]),v:170});yield .9;for(const h of alive())bolt(e,h.x,h.y,1.1);yield 1.2;if(n>1){wave('x',n%2?1:-1,{gap:pick([BY+32,BY+76,BY+118]),v:170});yield 1.6}yield()=>!parts('tnwave').length;
  // the gust: a long breath in, then hold
  e.gust=1;e.gt=0;e.hold=0;sfx('gust');yield dt=>(e.gt+=dt)>1.5;e.gust=2;e.gt=0;sfx('roar');let hurt=0;const len=n===3?5.5:4.2,goal=n===3?3.4:2.3;
  yield dt=>{e.gt+=dt;G.cam.shake=max(G.cam.shake,1.2);const[a,b]=G.heroes,d=hypot(a.x-b.x,a.y-b.y),on=a.brace&&b.brace&&d<=e.need;e.on=on?1:0;if(on){e.hold=min(1,e.hold+dt/goal);for(const h of[a,b])h.inv=max(h.inv,.1)}
   else{hurt+=dt;for(const h of[a,b])if(up(h)&&!h.act){const o=H(1-h.i),s=Math.sign(h.x-o.x)||(h.i?1:-1);move(h,s*(h.brace?26:88)*dt,0)}if(hurt>1.1){hurt=0;for(const h of alive())if(!h.brace)C.strikeHero(h,9,Math.sign(h.x-H(1-h.i).x)||1,0)}}
   return e.hold>=1||e.gt>len};
  e.on=0;e.gust=0;if(e.hold>=1){n++;e.hold=0;e.hp=END[2]*(1-n/4);e.near=n;fx('tnring',(H(0).x+H(1).x)/2,(H(0).y+H(1).y)/2);sfx('mend');shake(5);for(const h of G.heroes)h.hp=min(h.max,h.hp+15);G.weather=[{k:'rain',n:2-n*.4,wind:-1.6+n*.35}];if(n<4)yield 1.1}else{e.hold=0;yield .8}}
 // the last thing that happens to it is not a blow
 e.calm=1;e.mood='calm';music(null);sfx('hush');yield 1.4;e.over=1;yield()=>false};
/* ---------- foes ---------- */
const pass=(e,n)=>{const b=boss();e.hp=e.max;if(b)b.hp=max((b.phase===1?b.floor:END[b.phase-1])+1,b.hp-n*(b.phase===2?.5:1))};
FOES.tenthnight={name:'The Tenth Night',sub:'Nobody was in it',boss:1,hp:FULL,r:10,hgt:60,heavy:2,touch:0,solid:false,cam:false,shadow:false,coins:0,col:'blue',bind(){},draw(){},brain:{gap:[9,9],idle(){},attacks:[]},
 init(e){e.ph=1;e.floor=END[0];e.phase=1;e.rage=e.glow=0;e.awake=1},
 tick(e,dt){e.inv=9;if(e.phase>2)G.meter=0;e.glow=max(0,(e.glow||0)-dt*1.6);if(G.busy&&!G.lock)return;for(const w of G.ents)if(!G.busy){if(w.k==='tnwave')waveStep(w,dt,e);else if(w.k==='tnlost')lostStep(w,dt,e)}
  G.camTo=e.dark?{x:360,y:221}:{x:360*.45+(H(0).x+H(1).x)/2*.55,y:221+clamp((max(H(0).y,H(1).y)-290)*.5,0,28)};
  // tugging: hold the thread in the dark, and a pulse runs to whoever is really there
  if(e.dark)for(const h of G.heroes){const k=h.i?'tugB':'tugA';if(h.brace&&!(e[k]>e.t-1.5)){e[k]=e.t;sfx('taut');sfx('heart')}}}};
const TW='#0c0a2c';
FOES.tn_shade={name:'Shadow',hp:9999,r:9,hgt:40,part:1,touch:0,col:'blue',coins:0,shadow:true,hurt:(e,n)=>pass(e,n),bind(e){if(!(e.free>e.t)){e.bound=3;e.free=e.t+9}},
 draw(g,e,x,y){shade(g,e.who,x,y,{pose:e.pose||'idle',dir:e.dir||'down',flip:e.flip&&e.dir==='side',t:e.pose==='run'?(e.walk||0)*.4:e.pt||0},e.stag>0?.55:.74,TW);if(e.dir!=='up')eyes(g,x,y,e.flip);wisps(g,x,y,e.t,e.id);LITE(e.x,e.y-14,46,'#8f8be0',.6)},
 tick(e,dt){e.pt=(e.pt||0)+dt;const o=mate(e);if(!C.run.has(e.id)&&!(o&&C.run.has(o.id)))e.fix=e.z=0;// an attack that was broken off lets both go
  const moved=hypot(e.x-(e.lx||e.x),e.y-(e.ly||e.y))/dt;e.lx=e.x;e.ly=e.y;if(e.stag>0||e.bound>0)e.pose='hurt';else if(!e.fix)e.pose=moved>14?'run':'idle';e.x=clamp(e.x,BX+12,BX+BW-12);e.y=clamp(e.y,BY+12,BY+BH-8);
  if(!o||e.id>o.id)return;// one of the two looks after the black thread between them
  const p=G.thread.path;if(e.cut>0){e.cut-=dt;o.cut=e.cut;return}if(G.busy||!G.thread.taut)return;const s=(m,n,q)=>cross(n.x-m.x,n.y-m.y,q.x-m.x,q.y-m.y);for(let i=0;i+1<p.length;i++)if(s(p[i],p[i+1],e)*s(p[i],p[i+1],o)<0&&s(e,o,p[i])*s(e,o,p[i+1])<0&&(e.fix||o.fix||G.heroes.some(h=>hypot(h.vx,h.vy)>60))){e.cut=o.cut=5;for(const q of[e,o]){q.fix=0;C.stagger(q,2.4)}fx('snap',(e.x+o.x)/2,(e.y+o.y)/2-12);emit('num',(e.x+o.x)/2,(e.y+o.y)/2-34,'Cut!','good');sfx('snap');C.meter(18);shake(4);break}},
 brain:{gap:[.5,1.1],idle(e,dt){const t=C.near(e),o=mate(e);if(!t)return;C.circle(e,t,o&&o.fix?120:58+e.id%2*22,72,dt);face4(e,t.x-e.x,t.y-e.y)},attacks:[
  // the three-hit combo, theirs is slower and says where it is going
  {id:'combo',w:3,range:[0,150],*run(e){for(let k=0;k<3;k++){const t=C.near(e);if(!t)return;let n=0;yield dt=>{n+=dt;C.chase(e,t,150,dt);face4(e,t.x-e.x,t.y-e.y);return n>(k?.18:.7)||hypot(t.x-e.x,t.y-e.y)<30};const a=atan2((t.y-e.y)/.6,t.x-e.x);e.fix=1;e.pose='attack';e.pt=0;yield C.tele({k:'cone',x:e.x,y:e.y,a,r:k===2?58:46,sp:k===2?.9:.65,t:k?.5:.62,dmg:k===2?14:9,by:e.id,fx:'puff'});fx('tnslash',e.x,e.y,{a,r:k===2?50:38});sfx('swing',{n:k});e.pt=0;yield .16;e.fix=0}yield .5}},
  // the throw: one braces, the other flies along the marked line
  {id:'throw',w:3,cd:5,when:e=>{const o=mate(e);return o&&!o.fix&&!(o.stag>0)&&!(o.bound>0)&&!(e.cut>0)},*run(e){const o=mate(e),t=C.near(e);if(!t||!o)return;o.fix=e.fix=1;e.pose='pull';o.pose='run';sfx('taut');const a=atan2(t.y-e.y,t.x-e.x);face4(e,cos(a),sin(a));let n=0;yield dt=>{n+=dt;const x=e.x-cos(a)*54,y=e.y-sin(a)*40,d=hypot(x-o.x,y-o.y)||1;o.x+=(x-o.x)/d*min(d,230*dt);o.y+=(y-o.y)/d*min(d,230*dt);return d<6||n>.8};const len=min(250,hypot(t.x-o.x,t.y-o.y)+50),b=atan2(t.y-o.y,t.x-o.x);o.pose='reach';face4(o,cos(b),sin(b));
    yield C.tele({k:'line',x:o.x,y:o.y,a:b,len,w:30,t:.85,dmg:0,by:e.id,fx:0});sfx('sling');const x0=o.x,y0=o.y,got=new Set;let u=0;yield dt=>{u=min(1,u+dt/.45);o.x=x0+cos(b)*len*u;o.y=y0+sin(b)*len*u;o.z=sin(u*PI)*22;for(const h of alive())if(!got.has(h)&&hypot(h.x-o.x,h.y-o.y)<17&&h.z<20){got.add(h);C.strikeHero(h,16,cos(b),sin(b))}return u>=1};o.z=0;shake(4);fx('slam',o.x,o.y,{r:26});sfx('slam');yield .6;o.fix=e.fix=0;yield .4}},
  // the black thread, pulled straight and walked through whoever is standing there
  {id:'sweep',w:2.5,cd:7,when:e=>{const o=mate(e);return o&&!o.fix&&!(o.stag>0)&&!(o.bound>0)&&!(e.cut>0)},*run(e){const o=mate(e),t=C.near(e);if(!t||!o)return;e.fix=o.fix=1;const d=t.y>BY+75?-1:1,y0=clamp(t.y-d*58,BY+14,BY+BH-10),x=clamp(t.x,BX+90,BX+BW-90),L=e.x<o.x?[e,o]:[o,e];let n=0;yield dt=>{n+=dt;let ok=1;L.forEach((q,i)=>{const X=x+(i?82:-82),m=hypot(X-q.x,y0-q.y)||1;q.pose='run';face4(q,X-q.x,y0-q.y);if(m>5){ok=0;q.x+=(X-q.x)/m*min(m,240*dt);q.y+=(y0-q.y)/m*min(m,240*dt)}});return ok||n>1.4};for(const q of L){q.pose='pull';q.dir=d>0?'down':'up'}sfx('taut');
    yield C.tele({k:'line',x,y:y0,a:d*PI/2,len:112,w:164,t:.9,dmg:0,by:e.id,fx:0});sfx('sweep');const got=new Set;let u=0;yield dt=>{u=min(1,u+dt/.55);for(const q of L){q.y=clamp(y0+d*112*u,BY+12,BY+BH-8)}for(const h of alive())if(!got.has(h)&&abs(h.y-L[0].y)<8&&h.x>L[0].x&&h.x<L[1].x&&h.z<12){got.add(h);C.strikeHero(h,13,0,d)}return u>=1};yield .45;e.fix=o.fix=0;yield .3}}]}};
C.FX.tnslash={d:.24,lit:1,draw(g,s,x,y,o){const u=ease(s/.1),k=1-s/.24;C.art.cres(g,x,y-13,o.r,o.a-1.2,o.a-1.2+2.4*u,12*k+1,['#2a2660','#8f8be0','#f2f4ff'],.75)}};
const mate=e=>G.ents.find(o=>o.k==='tn_shade'&&o!==e&&!o.dead);
FOES.tn_face={name:'Face',_dressed:1,hp:9999,r:30,hgt:84,part:1,heavy:2,touch:0,solid:false,shadow:false,col:'blue',coins:0,box:[-96,-150,192,190],bind(){},take:()=>1,hurt:(e,n)=>pass(e,n),
 tick(e,dt){e.life-=dt;const b=boss();if(b&&b.hp<=b.floor+1)e.life=min(e.life,.35);if(e.life<=0)e.gone=1},
 draw(g,e,x,y){const k=ease(min(e.t/.5,e.life/.35,1)),f=floor(e.t*5)%4,Y=y-round(k*78)+20+sin(e.t*2)*3;g.save();g.beginPath();g.rect(x-100,y-200,200,206);g.clip();g.drawImage(visage(e.who,e.hurtT>0?'shock':'sad',f,true),x-95,round(Y)-62);g.restore();for(let i=0;i<26;i++){const u=mod(e.t*1.3+hash(i,4),1),X=x+(hash(i,5)-.5)*150;rect(g,X,y+4-sin(u*PI)*12*k,4,2,RA.sea[5+i%3])}rect(g,x-66,y+3,132,2,RA.sea[5]);LITE(e.x,e.y-40,130,'#8fa4e0',.8)}};
const lostStep=(q,dt,e)=>{q.t+=dt;if(e.t-e.t0<1.6)return;const h=alive().sort((a,b)=>hypot(a.x-q.x,a.y-q.y)-hypot(b.x-q.x,b.y-q.y))[0];if(!h)return;const d=hypot(h.x-q.x,h.y-q.y)||1,close=d<62;q.near=close?(q.near||0)+dt:0;q.pose=q.near>.05?'reach':'idle';face4(q,h.x-q.x,h.y-q.y);const v=close?q.near>.55?46:0:12;if(d>10){q.x+=(h.x-q.x)/d*v*dt;q.y+=(h.y-q.y)/d*v*dt}if(d<15&&q.near>.55){C.strikeHero(h,9,h.x-q.x,h.y-q.y);fx('undone',q.x,q.y,{c:'blue'});sfx('hush');q.gone=1}};
/* ---------- area hooks ---------- */
const seen=(e,h)=>G.dlg||e.t-e.t0<1.6||h.brace||(G.players===1||G.net!=='off')&&h.i===G.lead;
const NIGHT='#333c78',DAY='#aeb9e4';
const under=(g,cx,cy,t)=>{const A=AREAS.loom_arena,e=boss();A.amb=e&&e.dark?NIGHT:DAY;A.noThread=!!(e&&e.dark);// drawn state follows the boss, on the host and on a guest alike
 for(let i=0;i<46;i++){const u=mod(t*1.4+hash(i,3),1),x=BX-20+hash(i,1+floor(t*1.4+hash(i,3)))*(BW+40)-cx,y=BY-4+hash(i,2+floor(t*1.4+hash(i,3)))*(BH+16)-cy;if(u<.35){const r=1+u*9;rect(g,x-r,y,2,1,RA.sea[6]);rect(g,x+r,y,2,1,RA.sea[6])}}
 if(e&&e.phase===4){const x=360-cx,y=BY+76-cy;for(let i=0;i<110;i++){const a=i*.31-t*(1.6-(e.near||0)*.25),r=8+i*2.1;rect(g,x+cos(a)*r*1.25,y+sin(a)*r*.36,3,1,RA.sea[2+i%4])}}};
const blackThread=(g,cx,cy)=>{const S_=parts('tn_shade');if(S_.length<2||S_[0].cut>0)return;const[a,b]=S_,tight=a.fix&&b.fix;for(let i=0;i<=70;i++){const u=i/70,x=lerp(a.x,b.x,u)-cx,y=lerp(a.y-a.z,b.y-b.z,u)-cy-14+sin(u*PI)*(tight?0:12)+sin(u*22+G.t*9)*(tight?.6:1.6);rect(g,x-1,y-1,3,4,P.ink);rect(g,x,y,2,2,(i+floor(G.t*24))%11<2?'#c9c6ff':'#4a4498')}};
const front=(g,cx,cy,t)=>{const e=boss();blackThread(g,cx,cy);if(e&&e.phase===4&&e.gust){const k=e.gust===1?e.gt/1.5:1;for(let i=0;i<70*k;i++){const s=hash(i,2)<.5?-1:1,u=mod(t*(1.2+hash(i,3))+hash(i,4),1),x=360-cx+s*(20+u*300),y=BY-40+hash(i,5)*(BH+70)-cy,l=16+hash(i,6)*40;rect(g,s>0?x:x-l,y,l,1,RA.sky[5+i%2])}}};
const fog=(g,cx,cy,t)=>{const e=boss();if(!e)return;if(e.dark&&G.dlg)for(const h of G.heroes)LITE(h.x,h.y-14,62,'#ffb890',.75);
 if(e.dark)for(const h of G.heroes){const o=H(1-h.i),s=e.t-(h.i?e.tugB:e.tugA);if(!o||!(s>=0&&s<1.3))continue;const u=min(1,s/.8),x0=h.x-cx,y0=h.y-14-cy,x1=o.x-cx,y1=o.y-14-cy,n=90;for(let i=0;i<=n;i++){const q=i/n,d=u*1.15-q;if(d<0||d>.45)continue;const x=lerp(x0,x1,q),y=lerp(y0,y1,q)+sin(q*PI)*9+sin(q*30+t*12)*1.5;rect(g,x,y,d<.05?4:2,d<.05?4:2,P.red[d<.05?5:d<.2?4:3])}if(u>=1){const r=8+(s-.8)*40;for(let i=0;i<20;i++){const a=i/20*TAU;rect(g,x1+cos(a)*r,y1+sin(a)*r*.8,2,2,P.red[4])}}
   for(const q of parts('tnlost'))for(let i=0;i<8;i++)if(u>i/8)rect(g,q.x-cx+sin(i+t*4)*3,q.y-cy-14+i*3,2,2,'#4a4498')}
 if(e.phase===4&&H(1)&&(e.gust||e.hold>0)){const a=H(0),b=H(1),x=(a.x+b.x)/2-cx,y=(a.y+b.y)/2-16-cy,k=e.hold||0;if(e.on){LITE(x+cx,y+cy,60+k*110,'#ffd9a0',.5+k*.5);for(let i=0;i<26*k+4;i++){const u=mod(t*.8+hash(i,1),1),q=hash(i,2)*TAU;rect(g,x+cos(q)*(10+u*60),y+sin(q)*(8+u*40),2,2,i%3?P.gold[4]:P.red[4])}}
  const bw=90,X=round(x-bw/2),Y=round(y-38);rect(g,X-2,Y-2,bw+4,7,P.ink);rect(g,X,Y,bw*k,3,P.red[3]);rect(g,X,Y,bw*k,1,P.red[5])}};
const hero=(g,h,x,y)=>{const e=boss();if(!e||!e.dark||seen(e,h))return false;disc(g,x,y,8,3,dither(P.ink,.55));shade(g,h.who,x,y-round(h.z),{pose:h.pose,dir:h.dir,flip:h.flip,t:h.pose==='walk'||h.pose==='run'?(h.f||0)*.62:h.t},.9);return true};
MOD.hud.push(g=>{const e=G.area==='loom_arena'&&boss();if(!e||G.dlg||G.busy)return;const w=parts('tnwave')[0],s=e.t-(e.t0||0);let h=null;if(e.phase===1&&w&&e.hp>FULL*.86)h=['thread+strike','Throw your partner over the wave'];else if(e.phase===2&&s<12&&s>2)h=['move','Pull your thread across theirs to cut it'];else if(e.dark&&s>1.2&&(e.round<1||s>12))h=['thread','Tug. The real one tugs back'];
 else if(e.gust)h=['thread',hypot(H(0).x-H(1).x,H(0).y-H(1).y)>e.need?'Closer! Then hold on, both of you':'Hold on, both of you'];if(h){g.save();g.translate(0,-70);KIT.hint(g,...h);g.restore()}});
/* ---------- partner for one player ---------- */
const ai=(h,o,p,dt)=>{const e=boss();if(!e||h.st==='down')return false;const press=a=>{p[a]=1;p.hit[a]=1},to=(x,y,r=5)=>{const d=hypot(x-h.x,y-h.y);if(d>r){p.x=(x-h.x)/d;p.y=(y-h.y)/d}return d<=r};if(o.st==='down'){to(o.x+8,o.y,6);return true}
 for(const w of parts('tnwave')){if(w.t<.5||w.hits[h.i])continue;const q=w.ax,d=(h[q]-w[q])*w.d;if(d<0||d>95)continue;if(w.gap){const r=q==='y'?'x':'y',m=h[r]-w.gap;if(abs(m)<(r==='x'?22:11))return true;if(d>30&&abs(m)<d*.9){p[r]=-Math.sign(m);return true}}
  if(o.brace)return true;if(d<24&&!h.cd){p[q]=-w.d;p[q==='x'?'y':'x']=0;press('dodge');return true}}
 const B=C.live.find(q=>!q.done&&q.dmg&&hypot(h.x-q.x,(h.y-q.y)/.6)<q.r+9);if(B&&!parts('tn_shade').length){const a=atan2(h.y-B.y,h.x-B.x);p.x=cos(a)||1;p.y=sin(a);return true}
 if(e.dark){if(o.brace&&e.t-(h.i?e.tugB:e.tugA)>1.2||o.brace&&(h.i?e.tugB:e.tugA)===undefined){h.ans=1}if(h.ans>0){h.ans-=dt;if(h.ans>.55)p.thread=1;else to(o.x,o.y,20)}return true}
 if(e.phase===4){const r=e.need*.72;if(e.gust){if(hypot(o.x-h.x,o.y-h.y)>r)to(o.x,o.y,r);else if(e.gust===2||o.brace)p.thread=1;return true}to(clamp(o.x+(h.i?46:-46),BX+16,BX+BW-16),o.y,8);return true}
 if(e.phase===1&&!parts('tn_face').length){to(clamp(o.x+(o.x>360?-72:72),BX+16,BX+BW-16),o.y,7);return true}
 return false};
/* ---------- the fight, from the checkpoint ---------- */
let mine=0;MOD.enter.push(()=>{if(mine){G.reach=1;G.weather=null;mine=0}});
const RUN=[run1,run2,run3,run4];
const fight=async S=>{const n=max(0,AT.indexOf(G.save.at));mine=1;G.reach=1;for(const w of[HY,NO])for(let f=0;f<4;f++)for(const[m,o]of[['angry',true],['sad',true],['sad',false]])visage(w,m,f,o);
 if(n===0&&!G.save.flags.l8_film){await S.film('tenth_night');G.save.flags.l8_film=1}G.lock=BOX.slice();emit('lock',G.lock);music('tenthnight');const e=spawnFoe('tenthnight',360,60,{});C.run.set(e.id,{g:RUN[n](e),w:0});e.phase=n+1;e.hp=n?END[n-1]:FULL;
 if(n===0){emit('card','The Tenth Night','Nobody was in it');sfx('card');await S.wait(2.3)}await S.free(()=>e.over);
 e.gone=1;C.run.delete(e.id);emit('clear');G.lock=null;emit('lock',null);G.camTo=null;G.weather=null;G.reach=1;mine=0;G.meter=0;for(const h of G.heroes){revive(h);h.hp=h.max;h.act=null}};
return{fight,ai,sky,under,front,fog,hero,boss,dark:()=>{const e=boss();return!!(e&&e.dark)},BOX,NEAR,AT}})();
