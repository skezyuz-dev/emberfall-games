// Chapter 6 rules: bridge, swap places, snowball fight, skating, the heave, stitching sails, the sledge, the dance, the loosening knot.
// An area switches them on with A.c6={...}. M is drawn state and travels to an online guest; everything lasting is in save.flags (z_*, home_*).
const C6=(()=>{'use strict';
const A=QUILT,{Q,css,put,halo}=A,has=k=>!!G.save.flags[k],flag=(k,v=1)=>{G.save.flags[k]=v},c6=()=>G.A&&G.A.c6,HY='rowan',NO='wren',H=i=>G.heroes[i];
let M={},prev=[0,0];G.sync.ch6=()=>c6()?M:null;
const checkpoint=a=>{G.save.at=a;autosave()},coins=(n,x,y)=>{G.save.coins+=n;emit('got','coins',n);sfx('coin');fx('coin',x,y)},near=(h,x,y,r)=>hypot(h.x-x,h.y-y)<r;
const talk=async(S,ls)=>{for(const l of ls){if(typeof l==='number'){await S.wait(l);continue}const[w,s,m]=l;if(w==='*')await S.emote(s,m);else if(w==='~')await S.gesture(s,m);else await S.say(w,s,m?{mood:m}:undefined)}};
const once=(id,x,y,w,h,run,o={})=>({x,y,w,h,...o,when:s=>!s.flags[id]&&(!o.when||o.when(s)),run:async S=>{await run(S);flag(id);autosave()}});
const both=(S,x,y,d=20,o={})=>Promise.all([S.walk(HY,x-d,y,o),S.walk(NO,x+d,y+2,o)]).then(()=>{S.face(HY,'right');S.face(NO,'left')});
const boom=(x,y)=>{fx('puff6',x,y);sfx('step',{s:'snow'})};
if(typeof COMBAT!=='undefined')Object.assign(COMBAT.FX,{puff6:{d:.6,draw(g,s,x,y,o,seed){for(let i=0;i<16;i++){const a=hash(i,1,seed)*TAU,v=20+hash(i,2,seed)*60,u=s/.6,r=round(3.5*(1-u));if(r>0)disc(g,x+cos(a)*v*s*1.4,y-8+sin(a)*v*s+90*s*s,r,r,css(Q.sn[i%3+3]))}}},swap6:{d:.4,draw(g,s,x,y){for(let i=0;i<8;i++){const a=i/8*TAU+s*9,r=5+s*50;rect(g,x+cos(a)*r,y-14+sin(a)*r*.6,2,2,P.red[s<.2?5:3])}}}});

/* ---------- new verb: swap places. Hold the thread and dodge: both fly to where the other one stood ---------- */
const blocked=(x,y)=>solidAt(x,y,5);
function swapStep(){const[a,b]=G.heroes;if(!b||!G.save.verbs.swap||G.busy)return;for(const h of[a,b]){if(h.sw&&h.st!=='sling'){if(h.st==='land'){h.x=h.sw[0];h.y=h.sw[1]}h.sw=null}}
 for(const[h,o]of[[a,b],[b,a]]){const p=h.pad;if(!p||!p.hit.dodge||!p.thread||h.act||o.act||h.st==='down'||o.st==='down'||h.st==='sling'||o.st==='sling'||G.thread.len<40||(M.swT||0)>G.t)continue;
  const A0=[h.x,h.y],B0=[o.x,o.y],vz=185,air=2*vz/T.g;for(const[u,t]of[[h,B0],[o,A0]]){setSt(u,'sling',9);u.vz=vz;u.z=.1;u.vx=(t[0]-u.x)/air;u.vy=(t[1]-u.y)/air;u.inv=air+.2;u.slung=[];u.sw=t;fx('swap6',u.x,u.y)}
  G.thread.wraps=[];G.thread.last=null;M.swT=G.t+.7;M.swaps=(M.swaps||0)+1;sfx('sling');h.bufT=o.bufT=0;p.hit.dodge=0;break}}

/* ---------- tears in the ground ---------- */
const tearRect=q=>[q.x-q.w/2,q.y0,q.w,q.y1-q.y0],gapOpen=q=>q.open&&q.open();
const tearSolids=q=>{const[x,y,w,h]=tearRect(q);if(!q.stone)return[q.F=[x,y,w,h]];q.F=[x,y,w,q.stone[0]-y];q.B=[x,q.stone[1],w,y+h-q.stone[1]];return[q.F,q.B]};
const inTear=(h,q)=>{const[x,y,w,k]=tearRect(q);return h.x>x+4&&h.x<x+w-4&&h.y>y+2&&h.y<y+k-2&&!gapOpen(q)&&!(q.stone&&h.y>q.stone[0]-3&&h.y<q.stone[1]+3)};
function tearStep(s){if(!s.tears)return;const fly=G.heroes.some(h=>h.st==='sling');for(const q of s.tears){const o=!!gapOpen(q);q.F.off=fly||o;if(q.B)q.B.off=fly||o;
  for(const h of G.heroes)if(!h.z&&h.st!=='sling'&&!h.act&&inTear(h,q)){const p=h._ok||[q.x-q.w,h.y];fx('fall',h.x,h.y);sfx('fall');h.x=p[0];h.y=p[1];h.vx=h.vy=0;h.inv=1;shake(3);boom(h.x,h.y)}}
 for(const h of G.heroes)if(!h.z&&!s.tears.some(q=>inTear(h,q)))h._ok=[h.x,h.y]}
const across=q=>{const[a,b]=G.heroes;return(a.x-q.x)*(b.x-q.x)<0};

/* ---------- new verb: bridge. Both hold the thread across a tear and it is wide enough for a goose ---------- */
const line=()=>{const[a,b]=G.heroes;return a.x<b.x?[a,b]:[b,a]};
function geeseStep(s,dt){const K=s.geese;if(!K)return;const q=K.tear,[a,b]=G.heroes,on=a.brace&&b.brace&&across(q)&&abs(a.y-b.y)<90&&!has(K.flag);if(on&&!M.br)sfx('taut');M.br=on?min(1,(M.br||0)+dt*4):0;
 if(!M.g)M.g=Array.from({length:5},(_,i)=>has(K.flag)?{x:q.x+90+i*26,y:250+i%3*34,st:'idle',i,ok:1}:{x:q.x-150+i*22,y:236+i%3*36,st:'idle',i});
 const[l,r]=line();let first=M.g.find(e=>!e.ok&&e.st!=='on'&&e.st!=='fly');M.gw=max(0,(M.gw||0)-dt);
 for(const e of M.g){if(e.ok){if(e.tx){const d=hypot(e.tx-e.x,e.ty-e.y);if(d>2){e.x+=(e.tx-e.x)/d*50*dt;e.y+=(e.ty-e.y)/d*50*dt;e.st='walk'}else{e.st='idle';e.tx=0}}continue}
  if(e.st==='on'){if(!on){e.st='fly';e.sit=0;sfx('grabhonk');continue}if(e.i===2&&!e.sat&&e.x>q.x){e.sat=1;e.sit=2.6;sfx('grabhonk');emit('num',e.x,e.y-34,'Sits down.','hurt')}
   if(e.sit>0){e.sit-=dt;continue}e.x+=52*dt;e.y=lerp(l.y,r.y,clamp((e.x-l.x)/(r.x-l.x)))-2;if(e.x>=r.x-10){e.ok=1;e.st='walk';e.tx=q.x+90+e.i*26;e.ty=250+e.i%3*34;sfx('grabhonk');if(M.g.every(g=>g.ok)){flag(K.flag);run(K.done)}}continue}
  if(e.st==='fly'){const tx=q.x-120+e.i*16,d=hypot(tx-e.x,250-e.y);if(d<6)e.st='idle';else{e.x+=(tx-e.x)/d*150*dt;e.y+=(250-e.y)/d*150*dt}continue}
  if(on&&e===first&&M.gw<=0){const d=hypot(l.x+8-e.x,l.y-2-e.y);e.st='walk';if(d<7){e.st='on';e.x=l.x+8;M.gw=.5}else{e.x+=(l.x+8-e.x)/d*110*dt;e.y+=(l.y-2-e.y)/d*110*dt}}else if(!on)e.st='idle'}}

/* ---------- snowball fight: strike throws, dodge ducks, banks stop the low ones ---------- */
const team=e=>e.k==='hero'?e.i:e.npc==='twin1'?0:1;
const lob=(o,tx,ty)=>{const d=hypot(tx-o.x,ty-o.y)||1,t=clamp(d/250,.25,.8);M.sb.b.push({x:o.x,y:o.y,z:14,vx:(tx-o.x)/t,vy:(ty-o.y)/t,vz:T.g*.5*t*.55-14/t*.4,m:team(o),t:0});sfx('throw')};
function snowStep(s,dt){const B=M.sb;if(!B||!B.on||G.busy)return;const L=[...G.heroes,...G.ents.filter(e=>e.npc==='twin1'||e.npc==='twin2')];
 for(const h of G.heroes){h.sbT=max(0,(h.sbT||0)-dt);if(h.st==='strike'&&h.sT<dt*1.5&&h.sbT<=0){h.sbT=.38;h.vx=h.vy=0;let best=null,m=.75;/* nobody in front: at the nearest one, whichever way they look */const T0=L.filter(e=>team(e)!==h.i),far=T0.reduce((a,b)=>hypot(a.x-h.x,a.y-h.y)<hypot(b.x-h.x,b.y-h.y)?a:b);for(const e of T0){const a=atan2(e.y-h.y,e.x-h.x)-atan2(h.ay||0,h.ax||1),q=abs(atan2(sin(a),cos(a)));if(q<m){m=q;best=e}}if(!best){best=far;faceOf(h,far.x-h.x,far.y-h.y)}
   if(best)lob(h,best.x+(best.vx||0)*.3,best.y+(best.vy||0)*.3);}if(h.st==='strike')h.pose='throw'}
 for(const e of L)if(e.k==='npc'){e.w=(e.w===undefined?1+hash(team(e),3):e.w)-dt;e.inv=max(0,(e.inv||0)-dt);const T0=L.filter(o=>team(o)!==team(e)),o=T0.reduce((a,b)=>hypot(a.x-e.x,a.y-e.y)<hypot(b.x-e.x,b.y-e.y)?a:b);if(e.dz>0){e.dz-=dt;e.pose='hurt';continue}
  if(e.w<.55){e.pose='throw';faceOf(e,o.x-e.x,o.y-e.y);if(e.w<=0){lob(e,o.x+(hash(G.frame,1)-.5)*50,o.y+(hash(G.frame,2)-.5)*40);e.w=1.5+hash(G.frame,5)*1.3}}
  else{const[X,Y,w,h]=s.snow.box,sd=team(e)?.78:.22,tx=X+w*sd+sin(G.t*.9+team(e)*2)*50,ty=Y+h/2+cos(G.t*1.3+team(e))*h*.36,d=hypot(tx-e.x,ty-e.y);if(d>4){faceOf(e,tx-e.x,ty-e.y);e.pose='run';e.f=(e.f||0)+100*dt/34;move(e,(tx-e.x)/d*min(110,d*5)*dt,(ty-e.y)/d*min(110,d*5)*dt)}else e.pose='idle'}}
 for(const b of B.b){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=T.g*.55*dt;b.z+=b.vz*dt;if(b.z<17&&(s.snow.banks||[]).some(k=>abs(b.x-k[0])<k[2]/2&&abs(b.y-k[1])<9)&&b.t>.08){b.dead=1;boom(b.x,b.y)}
  if(b.z<=0){b.dead=1;boom(b.x,b.y)}for(const e of L)if(!b.dead&&team(e)!==b.m&&hypot(e.x-b.x,(e.y-b.y)*1.2)<13&&b.z<36&&!(e.inv>0)&&e.st!=='dodge'){b.dead=1;boom(e.x,e.y-8);sfx('hit',{n:3});e.inv=1;B.s[b.m]++;shake(2);if(e.k==='hero'){setSt(e,'hurt',.35);e.vx=b.vx*.4;e.vy=b.vy*.4}else e.dz=.5;emit('num',e.x,e.y-38,['Splat','In the ear','Down the neck','Oof','Rude'][floor(hash(G.frame,9)*5)],'good');if(B.s[b.m]>=B.to){B.on=0;B.win=b.m+1}}}
 B.b=B.b.filter(b=>!b.dead)}

/* ---------- skating: feet that will not stop, and a thread that swings you ---------- */
const onIce=h=>{const P=c6()&&c6().pond;return P&&A.pondD(P,h.x,h.y)<-.06};
const skate=(h,dt)=>{const p=G.busy?{x:0,y:0,hit:{}}:h.pad||{x:0,y:0,hit:{}},o=G.heroes[1-h.i];h.brace=p.thread&&!G.busy?1:0;h.st=h.brace?'brace':'free';let v=hypot(h.ix,h.iy);const m=hypot(p.x,p.y)>.1;
 if(h.brace){const k=1-min(1,dt*4.5);h.ix*=k;h.iy*=k;h.pose='pull';if(o)faceOf(h,o.x-h.x,o.y-h.y)}
 else{if(m){const a=p.hit.dodge&&!h.cd?130:235*dt*(v>195?.35:1);if(p.hit.dodge&&!h.cd){h.cd=.8;sfx('ice')}h.ix+=p.x*a;h.iy+=p.y*a;faceOf(h,p.x,p.y);h.ax=p.x;h.ay=p.y}const f=1-dt*(m?.35:.6)-(v>195?dt*.25:0);h.ix*=f;h.iy*=f;v=hypot(h.ix,h.iy);h.pose=v<14?'idle':m?'walk':v>230?'cheer':'reach';h.f=(h.f||0)+min(v,110)*dt/60}
 if(move(h,h.ix*dt,h.iy*dt)){h.ix*=-.4;h.iy*=-.4}h.vx=h.ix;h.vy=h.iy};
function skateStep(s,dt){if(!s.pond)return;const[a,b]=G.heroes,R=G.thread;
 for(const h of[a,b]){const ice=onIce(h)&&h.st!=='sling'&&!h.z&&h.st!=='down';if(ice&&!h.act&&!G.busy){h.ix=clamp(h.vx*1.1,-200,200);h.iy=clamp(h.vy*1.1,-200,200);h.act=h._sk=t=>skate(h,t);h.ice=1;sfx('ice')}else if(h._sk&&h.act===h._sk&&(!ice||G.busy)){h.act=null;h._sk=null;h.ice=0;h.brace=0;h.st='free';h.stT=0;h.pose='idle';if(!G.busy){h.vx=h.ix*.5;h.vy=h.iy*.5}}else if(!ice)h.ice=0}
 if(G.busy)return;// one digs in, the other swings: the line shortens and the skater speeds up
 for(const[h,o]of[[a,b],[b,a]]){if(!(h.brace&&h.ice&&o.ice&&!o.brace))continue;const v=hypot(o.ix,o.iy);if(v>55&&R.len>70){const w=G.reach||1;G.reach=max(.5,w-dt*.42);const k=min(1.06,w/G.reach*(1+dt*.35));if(v<400){o.ix*=k;o.iy*=k}M.wh=h.i+1;if(G.frame%14===0)sfx('whoosh')}break}
 if(!a.brace&&!b.brace){if(M.wh){M.wh=0;G.reach=1.55;const o=hypot(a.ix||0,a.iy||0)>hypot(b.ix||0,b.iy||0)?a:b;if(hypot(o.ix||0,o.iy||0)>230){sfx('crack');emit('num',o.x,o.y-40,'Crack!','good');M.whips=(M.whips||0)+1}}G.reach=max(1,(G.reach||1)-dt*.3)}
 const mx=T.max*(G.reach||1);if(R.len>=mx-2)for(const[h,o]of[[a,b],[b,a]])if(h.ice&&!h.brace){const d=hypot(h.x-o.x,h.y-o.y)||1,nx=(h.x-o.x)/d,ny=(h.y-o.y)/d,out=h.ix*nx+h.iy*ny;if(out>0){const v=hypot(h.ix,h.iy);h.ix-=nx*out;h.iy-=ny*out;const w=hypot(h.ix,h.iy);if(w>20&&o.brace){h.ix*=v/w;h.iy*=v/w}else if(o.ice&&!o.brace){o.ix+=nx*out*.5;o.iy+=ny*out*.5}}}
 // swung or fast, the bank turns the skater along the edge at full speed instead of letting them slide off
 for(const[h,o]of[[a,b],[b,a]])if((o.brace||hypot(h.ix,h.iy)>170)&&h.ice&&!h.brace){const P=s.pond,ex=(h.x-P.x)/P.rx,ey=(h.y-P.y)/P.ry,e=hypot(ex,ey);if(e>.84){h.x=P.x+ex/e*.84*P.rx;h.y=P.y+ey/e*.84*P.ry;const nx=ex/P.rx,ny=ey/P.ry,l=hypot(nx,ny)||1,out=(h.ix*nx+h.iy*ny)/l;if(out>0){const v=hypot(h.ix,h.iy);h.ix-=nx/l*out;h.iy-=ny/l*out;const w=hypot(h.ix,h.iy);if(w>20){h.ix*=v/w;h.iy*=v/w}}}}
 for(const l of s.lumps||[])if(!has(l.id))for(const h of[a,b]){const d=hypot(h.x-l.x,(h.y-l.y)*1.3);if(d<24){const v=hypot(h.vx,h.vy);const n=M['n'+l.id]||0;if(v>205||n>4){flag(l.id);boom(l.x,l.y);boom(l.x-10,l.y-6);boom(l.x+9,l.y);sfx('smash');shake(5);G.stop=5;run(l.done)}else{const nx=(h.x-l.x)/(d||1),ny=(h.y-l.y)/(d||1);h.x=l.x+nx*25;h.y=l.y+ny*20;if(h.ice){const u=max(60,v*.6);h.ix=nx*u;h.iy=ny*u*.85}if(v>40&&!((M['t'+l.id]||0)>G.t)){M['t'+l.id]=G.t+1.2;M['n'+l.id]=n+1;boom(h.x,h.y);sfx('thunk');emit('num',l.x,l.y-26,n>2?'It moved a bit!':'Faster!','hurt')}}}}
 const g=M.pg;if(g&&!g.ok){const n=near(a,g.x,g.y,80)&&(!near(b,g.x,g.y,hypot(a.x-g.x,a.y-g.y)))?a:b,d=hypot(g.x-n.x,g.y-n.y)||1,P=s.pond;if(d<78){g.vx+=(g.x-n.x)/d*210*dt;g.vy+=(g.y-n.y)/d*210*dt}g.vx*=1-dt*.8;g.vy*=1-dt*.8;const nx=g.x+g.vx*dt,ny=g.y+g.vy*dt;if(A.pondD(P,nx,ny)<-.16){g.x=nx;g.y=ny}else{const e=hypot(P.x-g.x,P.y-g.y);g.vx=(P.x-g.x)/e*120+g.vy*.3;g.vy=(P.y-g.y)/e*90-g.vx*.2}g.st=hypot(g.vx,g.vy)>30?'fly':'sit';
  if(d<17){g.ok=1;sfx('grabhonk');fx('dust',g.x,g.y);run(s.goose)}}}

/* ---------- the heave: both pull at the same moment ---------- */
function heaveStep(s,dt,edge){const K=s.heave;if(!K||has(K.flag))return;const n=K.n||6;M.hv=M.hv||0;M.hs=(M.hs||0)+(M.hv/n-(M.hs||0))*min(1,dt*7);const[a,b]=G.heroes,ok=(near(a,...K.at[0],30)&&near(b,...K.at[1],30))||(near(b,...K.at[0],30)&&near(a,...K.at[1],30));M.hr=ok?1:0;if(!ok||G.busy||!K.when()){M.hw=null;return}
 if(edge[0]||edge[1]){const i=edge[0]&&edge[1]?2:edge[0]?0:1;if(i===2||M.hw&&M.hw[0]!==i){M.hw=null;M.hv++;sfx('haul');shake(2);fx('dust',...K.at[0]);fx('dust',...K.at[1]);emit('num',K.x,K.y-130,['Heave!','And again!','Heave!','Nearly!','Heave!','Up she goes!'][(M.hv-1)%6],'good');if(M.hv>=n){flag(K.flag);sfx('thunk');shake(5);run(K.done)}}else M.hw=[i,.6]}
 if(M.hw&&(M.hw[1]-=dt)<=0){M.hw=null;if(M.hv>0)M.hv--;sfx('drop');emit('num',K.x,K.y-130,'Not together','hurt')}}

/* ---------- stitching a sail while the other one holds it still ---------- */
function stitchStep(s,dt){const K=s.stitch;if(!K||!K.when())return;const S_=M.st||(M.st={n:has('z_s3')?3:has('z_s2')?2:has('z_s1')?1:0,k:0,c:0,g:5,a:0,held:0});if(S_.n>=3){S_.a+=dt*14;return}
 const s0=G.heroes.find(h=>near(h,K.x,K.y,32)),h0=s0&&G.heroes[1-s0.i],held=!!(h0&&h0.brace&&G.thread.len>62&&!G.busy);S_.held=held?1:0;S_.who=s0?s0.i:-1;if(!held){S_.a+=dt*8;S_.g=max(S_.g,3.2);return}S_.a+=(round(S_.a/12)*12-S_.a)*min(1,dt*8);
 S_.c=(S_.c+dt*(.62+S_.n*.16))%1;S_.g-=dt;if(S_.g<1.1&&!S_.w){S_.w=1;sfx('gust')}
 if(S_.g<=0){S_.w=0;S_.g=5.5-S_.n*.7;shake(3);if(!s0.brace){S_.k=max(0,S_.k-2);sfx('rip');S_.a+=9;emit('num',K.x,K.y-60,'The wind has it!','hurt')}else{sfx('thunk');emit('num',K.x,K.y-60,'Held.','good')}}
 const p=s0.pad;if(s0.st==='strike'){s0.vx=s0.vy=0;if(s0.sT<dt*1.5&&!S_.w){const c=abs(S_.c*2-1);if(c<.3){S_.k++;sfx('stitch');fx('spark',K.x,K.y-46);if(S_.k>=5){S_.k=0;S_.n++;flag('z_s'+S_.n);sfx('success');S_.g=6;run(K.done[S_.n-1])}}else{sfx('pop');emit('num',s0.x,s0.y-40,'Ow.','hurt')}}}}
const carryStep=s=>{const K=s.bale;if(!K||has(K.flag))return;if(!M.bale)M.bale={x:has(K.over)?K.o[0]:K.x,y:has(K.over)?K.o[1]:K.y,by:-1};const B=M.bale;for(const h of G.heroes)h.slow=B.by===h.i?.72:1;if(B.by<0)return;const h=G.heroes[B.by];if(h.st==='down'){B.by=-1;return}if(h.st==='sling'&&!h.sw){h.z=0;h.vz=0;h.vx=h.vy=0;setSt(h,'free');emit('num',h.x,h.y-44,'Too heavy to throw','hurt')}B.x=h.x;B.y=h.y;
 if(!has(K.over)&&!h.z&&h.st!=='sling'&&h.x>K.side){flag(K.over);checkpoint('over');run(K.landed)}if(near(h,...K.to,34)&&!h.z&&!G.busy){B.by=-1;for(const q of G.heroes)q.slow=1;flag(K.flag);sfx('thunk');run(K.done)}};

/* ---------- the sledge ---------- */
function sledStep(s,dt){const K=s.run,L=M.sl;if(!K||!L||!L.on)return;const[a,b]=G.heroes,pa=a.pad||{hit:{}},pb=b.pad||{hit:{}};let st=G.solo?(H(G.lead).pad.y||0):clamp((pa.y||0)+(pb.y||0),-1.25,1.25);const c=K.y(L.x),off=abs(L.y-c);L.t+=dt;L.tum=max(0,L.tum-dt);
 L.v+=((L.tum?90:off>K.w?118:K.v)-L.v)*min(1,dt*(L.tum?5:1.1));L.vy=((L.vy||0)+(L.tum?0:st*620*dt))*(1-dt*3.4);L.x+=L.v*dt;L.y=clamp(L.y+L.vy*dt+(K.y(L.x)-c)*.55,c-K.w-26,c+K.w+26);
 if(L.z>0||L.vz){L.z+=L.vz*dt;L.vz-=T.g*dt;if(L.z<=0){L.z=0;L.vz=0;boom(L.x-20,L.y);sfx('land')}}else if(!L.tum&&(pa.hit.dodge||pb.hit.dodge)){L.vz=235;L.jt=.16;sfx('jump')}
 if(L.jt>0){L.jt-=dt;if(!G.solo&&(L._j|=(pa.hit.dodge?1:0)|(pb.hit.dodge?2:0))===3){L.vz+=70;L.jt=0;L._j=0;emit('num',L.x,L.y-60,'Together!','good')}}else L._j=0;
 const hit=(m,t=.8)=>{L.tum=t;L.hits++;shake(5);boom(L.x+14,L.y);sfx('crash');emit('num',L.x,L.y-58,m,'hurt')};
 for(const o of K.obs){const i=K.obs.indexOf(o);if(L.got[i]||o.x>L.x+44||o.x<L.x-30)continue;if(o.k==='tear'){if(L.x>o.x-14&&L.x<o.x+14&&L.z<5){L.got[i]=1;L.x=o.x+50;L.vz=170;L.z=1;hit('Mind the gap')}continue}
  const oy=K.y(o.x)+o.y;if(abs(o.x-L.x-10)<20&&abs(oy-L.y)<(o.k==='butt'?20:14)){if(o.k==='butt'){if(L.z<44){L.got[i]=1;L.n++;sfx('coin',{n:L.n});fx('coin',o.x,oy-10)}}else if(L.z<16){L.got[i]=1;if(o.k==='man'){L.men++;boom(o.x,oy);boom(o.x+8,oy-10);sfx('smash');shake(3);L.v*=.8;emit('num',o.x,oy-46,['Sorry!','Sorry, sir!','Pardon!','Not again!','So sorry!'][L.men%5],'good')}else if(o.k==='geese'){sfx('grabhonk');emit('num',o.x,oy-40,'HONK','hurt');L.v*=.7}else hit(o.k==='tree'?'Tree!':'Oof!')}}}
 for(const[h,d]of[[a,9],[b,-13]]){h.x=L.x+d;h.y=L.y+(d<0?-1:1);h.z=0;h.dir='side';h.flip=false;h.inv=0}
 if(G.frame%5===0&&!L.z)fx('trail6',L.x-36,L.y);if(L.x>K.end){L.on=0;L.done=1}}
if(typeof COMBAT!=='undefined')COMBAT.FX.trail6={d:.5,draw(g,s,x,y,o,seed){for(let i=0;i<5;i++){const u=s/.5,r=round((2+hash(i,1,seed)*3)*(1-u));if(r>0)disc(g,x-hash(i,2,seed)*18,y-s*30*hash(i,3,seed)+hash(i,4,seed)*14-6,r,r,css(Q.sn[3+i%3]))}}};

/* ---------- the dance: go round and round, both the same way ---------- */
function danceStep(s,dt){const D=M.da;if(!D||!D.on||G.busy)return;const[a,b]=G.heroes,an=h=>atan2((h.y-D.y)*1.3,h.x-D.x),r=h=>hypot(h.x-D.x,(h.y-D.y)*1.3),N_=[an(a),an(b)];if(D._a){const d=N_.map((q,i)=>atan2(sin(q-D._a[i]),cos(q-D._a[i]))),ok=r(a)<92&&r(b)<92&&r(a)>14&&r(b)>14&&d[0]*d[1]>0;const w=ok?abs(d[0]+d[1])/2/dt:0;D.v+=(min(w,3.4)-D.v)*min(1,dt*3);if(ok)D.k=min(1,D.k+min(abs(d[0]+d[1])/2,.08)/(TAU*5.5))}D._a=N_;a.slow=b.slow=.9+D.k*.75;
 const n=floor(D.k*4);if(n>(D.n||0)&&n<4){D.n=n;sfx('cheer');emit('num',D.x,D.y-70,['','Round you go!','Faster!','Don\'t let go!'][n],'good');music('quilt',{tempo:1+n*.07})}}

/* ---------- the knot on the wrist, one strand looser each time they are happy ---------- */
const wrist=n=>A.spr('q6wr'+n,128,74,p=>{p.fill((x,y)=>A.pk(Q.nv,1.3+A.N(x,y,30,n)*1.2,x,y));p.part(q=>{for(let x=0;x<128;x++){const s=x<46?22:x<92?16-(x-46)*.04:15+sin((x-92)*.09)*5,c=38+sin(x*.03)*2;for(let y=floor(c-s);y<c+s;y++){const u=(y-c)/s,R=x<46?Q.te:A.rp('6a3a46 9a5a56 c98468 e6ab86 f6cda6 fde4c4');q.set(x,y,x>=46&&x<49?Q.cr[5]:x>=42&&x<46?at6(R,1.6-u):A.pk(R,3.6-u*1.9+(x<46?(A.N(x*.6,y*2,8,2)-.5)*1.2:0),x,y))}}},0x0c1030);
 const R=P.red.map(c=>parseInt(c.slice(1),16));for(let y=21;y<56;y++)for(const d of[0,3,6]){const x=66+d+round(sin((y-38)*.09)*2);p.set(x,y,R[3-(d>3?1:0)]);p.set(x+1,y,R[2])}
 for(let i=0;i<5;i++){const y=25+i*6.6,l=i===4?n:0;p.e(70,y,5.5+l*.7,3.4+l*.3,(u,v)=>at6(R,3.8-u-v*1.4));p.l(66,y-1,74,y+1,R[1]);if(l)for(let k=0;k<l;k++){const a0=k*1.7+.4;for(let j=0;j<16+l*3;j++){const a=a0+j*.24;p.set(72+cos(a0)*6+cos(a)*(4+l*1.5),y+4+sin(a)*(3+l)+j*.35,R[k%2?4:3])}}}});
const at6=(R,v)=>R[clamp(round(v),0,R.length-1)];
const slip=async(S,n,ls)=>{S.music(null);await S.wait(.3);M.ins={t:G.t,n};S.sfx('untie');await S.wait(2.6);M.ins=null;S.music(G.A.music);await S.wait(.2);if(ls)await talk(S,ls)};
MOD.top.push(g=>{if(!c6()||!M.ins)return;const u=G.t-M.ins.t,k=ease(clamp(u/.3)),n=max(0,M.ins.n-(u<1.2?1:0)),c=wrist(n),w=round(134*k),h=round(80*k),x=round(W/2-w/2),y=round(120-h/2);rect(g,x-2,y-2,w+4,h+4,P.ink);rect(g,x,y,w,h,css(Q.cr[4]));if(k>=1){const j=u>1.2&&u<1.45?floor(u*40)%2:0;g.drawImage(c,x+3+j,y+3);for(let i=0;i<w;i+=9){rect(g,x+i,y+1,4,1,css(Q.sl[2]));rect(g,x+i,y+h-2,4,1,css(Q.sl[2]))}}});

/* ---------- partner for one player ---------- */
const go=(h,p,x,y,r=5)=>{const d=hypot(x-h.x,y-h.y);if(d>r){const k=min(1,d/14);p.x=(x-h.x)/d*k;p.y=(y-h.y)/d*k;return false}return true};
let aiT=0;const ai=(h,o,p,dt)=>{const s=c6();if(!s||G.busy||o.st==='down'||foes().length)return false;
 if(M.da&&M.da.on){const D=M.da,a=atan2((o.y-D.y)*1.3,o.x-D.x)+PI,me=atan2((h.y-D.y)*1.3,h.x-D.x),df=atan2(sin(a-me),cos(a-me)),q=me+clamp(df,-.6,.6);go(h,p,D.x+cos(q)*46,D.y+sin(q)*46/1.3,2);return true}
 if(M.sb&&M.sb.on){const[X,Y,w,q]=s.snow.box;aiT-=dt;const sd=h.i?.72:.28;go(h,p,X+w*sd+sin(G.t*1.1)*44,Y+q/2+sin(G.t*1.7+1)*q*.34);if(M.sb.b.some(b=>b.m!==h.i&&hypot(b.x-h.x,b.y-h.y)<44&&b.vz<30)&&hash(floor(G.t*2),8)>.55){p.dodge=p.hit.dodge=1}else if(aiT<0){aiT=1+hash(G.frame,4)*.8;const e=[o,...G.ents.filter(e=>e.npc==='twin'+(h.i?1:2))][floor(hash(G.frame,6)*2)]||o;h.ax=e.x-h.x;h.ay=e.y-h.y;const l=hypot(h.ax,h.ay)||1;h.ax/=l;h.ay/=l;p.x=h.ax;p.y=h.ay;p.strike=p.hit.strike=1}return true}
 if(s.run)return true;
 const K=s.geese;if(K&&!has(K.flag)&&near(o,K.tear.x,o.y,150)){const side=o.x<K.tear.x?1:-1;if(o.brace&&across(K.tear)){p.thread=1;return true}const tx=K.tear.x+side*(K.tear.w/2+26);if((h.x-K.tear.x)*side>12)go(h,p,tx,clamp(o.y,200,350));else if(abs(h.y-K.tear.my)>7&&abs(h.x-K.tear.x)>K.tear.w/2+4)go(h,p,K.tear.x-side*(K.tear.w/2+18),K.tear.my,3);else go(h,p,K.tear.x+side*(K.tear.w/2+20),K.tear.my,3);return true}
 const V=s.heave;if(V&&!has(V.flag)&&V.when()&&V.at.some(q=>near(o,...q,46))&&hypot(o.pad?o.pad.x:0,o.pad?o.pad.y:0)<.3){const i=near(o,...V.at[0],hypot(o.x-V.at[1][0],o.y-V.at[1][1]))?1:0;h.hq=o.brace&&!prev[2]?.12:(h.hq||0);prev[2]=o.brace;if(abs(h.x-V.at[i][0])>90&&h.y<V.y+4)go(h,p,h.x,V.y+12);else if(go(h,p,...V.at[i],8)&&h.hq>0){h.hq-=dt;if(h.hq<=.04)p.thread=1}return true}
 if(h.ice||o.ice){const P_=s.pond;if(o.brace&&o.ice){const d=hypot(h.x-o.x,h.y-o.y)||1,nx=(h.x-o.x)/d,ny=(h.y-o.y)/d;h.wt=hypot(h.vx,h.vy)<60?(h.wt||0)+dt:0;if(h.wt>.7){h.wt=0;h.wy=-(h.wy||1)}const w=h.wy||1;p.x=-ny*w+nx*(d<100?.8:0);p.y=nx*w+ny*(d<100?.8:0);const l=hypot(p.x,p.y);p.x/=l;p.y/=l;return true}
  if(h.ice&&hypot(h.vx,h.vy)>170){const l=(s.lumps||[]).filter(l=>!has(l.id)).sort((a,b)=>hypot(a.x-h.x,a.y-h.y)-hypot(b.x-h.x,b.y-h.y))[0];if(l){go(h,p,l.x,l.y);return true}}
  if(h.ice&&o.ice&&!o.brace){const v=hypot(o.vx,o.vy);h.an=max(0,(h.an||0)-dt);h.rest=max(0,(h.rest||0)-dt);if(v>120&&G.thread.len>105&&!h.an&&!h.rest){h.an=1.7;h.rest=4}if(h.an>0){p.thread=1;return true}}
  if(!h.ice&&o.ice){go(h,p,P_.x,P_.y);return true}const d=hypot(o.x-h.x,o.y-h.y);if(d>85){p.x=(o.x-h.x)/d*.8;p.y=(o.y-h.y)/d*.8}else if(hypot(h.vx,h.vy)>50){p.x=-h.vx/260;p.y=-h.vy/260}return true}
 // the goose on the rock: go round by the cloth bridge, stand opposite and hold
 const I=s.isle;if(I&&!has(I.flag)&&has('z_mill')&&abs(o.x-I.x)<75&&abs(o.y-I.y)<34){const sd=o.x<I.x?1:-1,mine=(h.x-I.x)*sd>30;if(mine){if(go(h,p,I.x+sd*50,I.y,7)&&o.brace)p.thread=1}else if(abs(h.y-I.low)>8&&abs(h.x-I.x)>38)go(h,p,I.x-sd*50,I.low,6);else go(h,p,I.x+sd*50,I.low,4);return true}
 const E=s.stitch;if(E&&E.when()&&M.st&&M.st.n<3&&near(o,E.x,E.y,150)){if(o.brace&&hypot(o.x-E.x,o.y-E.y)>58){if(go(h,p,E.x,E.y,6)){if(M.st.w)p.thread=1;else{const c=abs(M.st.c*2-1);aiT-=dt;if(c<.16&&aiT<0){aiT=.5;p.strike=p.hit.strike=1}}}return true}if(near(o,E.x,E.y,32)){if(go(h,p,E.x-96,E.y+34,8))p.thread=1;return true}}
 for(const q of s.tears||[])if(!gapOpen(q)&&across(q)&&abs(o.x-q.x)<260&&q!==(K&&K.tear)){const sd=h.x>q.x?1:-1;go(h,p,q.x+sd*(q.w/2+20),clamp(o.y,q.y0+40,q.y1-30));return true}
 if((s.tears||[]).some(q=>!q.stone&&!gapOpen(q)&&abs(o.x-q.x)<110)&&o.brace){go(h,p,o.x-Math.sign(o.x-h.x||1)*62,o.y);return true}
 return false};
MOD.update.push(dt=>{const s=c6(),edge=[0,1].map(i=>{const n=H(i)&&H(i).pad&&H(i).pad.thread?1:0,e=n&&!prev[i];prev[i]=n;return e});if(!H(1))return;swapStep();if(!s)return;tearStep(s);geeseStep(s,dt);snowStep(s,dt);skateStep(s,dt);heaveStep(s,dt,edge);stitchStep(s,dt);carryStep(s);sledStep(s,dt);danceStep(s,dt);if(s.step)s.step(dt)});
MOD.enter.push(()=>{M={};prev=[0,0];if(c6()||G.reach>1)G.reach=1;const s=c6();if(s&&s.sync)s.sync()});
MOD.under.push((g,cx,cy)=>{const s=c6();if(!s)return;if(s.gnd&&G.fade<1)A.ahead(s.gnd,cx,cy,M.sl&&M.sl.on?520:0,G.fade?1:3);
 if(M.br&&s.geese){const[l,r]=line();A.ribbon(g,l.x+6-cx,l.y-4-cy,r.x-6-cx,r.y-4-cy,M.br,G.t)}
 if(s.pond){const t=s._tr||(s._tr=[]);for(const h of G.heroes)if(h.ice&&G.frame%2===0)t.push([h.x,h.y,G.t]);while(t.length>240||t.length&&G.t-t[0][2]>5)t.shift();for(const q of t){const u=(G.t-q[2])/5;rect(g,q[0]-3-cx,q[1]-cy,2,1,css(Q.ice[u<.5?5:4]));rect(g,q[0]+2-cx,q[1]+1-cy,2,1,css(Q.ice[u<.4?0:2]))}}});
MOD.over.push((g,cx,cy)=>{const s=c6();if(!s)return;if(M.sb)for(const b of M.sb.b||[]){const x=round(b.x-cx),y=round(b.y-cy);A.foot(g,x,y,4,2);disc(g,x,y-b.z,4,4,css(Q.sl[1]));disc(g,x,y-b.z,3,3,css(Q.sn[5]));rect(g,x,y-b.z+1,2,2,css(Q.sn[2]))}
 const E=M.st;if(E&&E.held&&E.n<3&&!G.busy){const K=s.stitch,x=round(K.x-cx)-34,y=round(K.y-cy)-76;rect(g,x-2,y-2,72,13,P.ink);rect(g,x,y,68,9,css(Q.nv[2]));rect(g,x+24,y,20,9,css(E.w?Q.pl[2]:Q.go[3]));for(let i=0;i<5;i++)rect(g,x+10+i*11,y+13,7,3,css(i<E.k?Q.cr[5]:Q.nv[1]));const c=round(E.c*66);rect(g,x+c,y-4,2,17,css(Q.cr[5]));if(E.w&&floor(G.t*8)%2)text(g,'GUST',x+22,y-16,{c:P.gold[4]})}});
MOD.hud.push(g=>{const s=c6();if(!s||G.dlg)return;if(M.sb&&M.sb.on){for(const i of[0,1]){const n=M.sb.s[i];for(let k=0;k<M.sb.to;k++){const x=i?W/2+18+k*13:W/2-18-k*13,y=22;disc(g,x,y,6,6,P.ink);disc(g,x,y,4,4,css(k<n?Q.sn[5]:Q.nv[2]))}}}
 if(M.sl&&M.sl.on){const u=clamp(M.sl.x/s.run.end);rect(g,W/2-81,14,162,6,P.ink);rect(g,W/2-80,15,160,4,css(Q.nv[2]));rect(g,W/2-80,15,160*u,4,css(Q.sn[4]));rect(g,W/2-80+160*u-2,12,5,10,css(Q.go[3]));text(g,'Buttons '+M.sl.n,W/2-22,26,{c:P.cream[4]})}
 if(M.da&&M.da.on){rect(g,W/2-61,H-34,122,8,P.ink);rect(g,W/2-60,H-33,120*M.da.k,6,css(Q.go[3]))}
 const h=s.hint&&s.hint();if(h&&(!G.busy||G.lock))KIT.hint(g,h[0],h[1])});
// beside a tear an unaimed throw goes over it, not into it
MOD.event.push((k,a)=>{if(k!=='sling'||!c6())return;const o=G.ents.find(e=>e.id===a[0]),h=G.ents.find(e=>e.id===a[1]);if(!o||!h||h.pad&&hypot(h.pad.x,h.pad.y)>.3)return;for(const q of c6().tears||[]){const s=Math.sign(q.x-h.x);if(!gapOpen(q)&&(q.x-o.x)*s>0&&abs(q.x-h.x)<q.w/2+60&&o.y>q.y0&&o.y<q.y1){o.vx=(q.x+s*(q.w/2+34)-o.x)/o.inv;o.vy=(h.y-o.y)/o.inv}}});
return{A,has,flag,checkpoint,coins,near,talk,once,both,boom,slip,ai,tearSolids,across,go,HY,NO,H,wrist,get M(){return M},set M(v){M=v}}})();
