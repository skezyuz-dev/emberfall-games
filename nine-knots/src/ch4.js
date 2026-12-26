// Chapter 4: the Dye Works. Areas dye_gate, dye_yards, dye_split, dye_bridge, dye_hall.
// As in chapter 1, everything an area needs is worked out from save.flags on entry; M holds only what belongs to this visit.
// area.c4 = {canals, gates, plates, wheels, rains, cords, burners, split, reach, step(dt), sync(), hint()}, all run by one update().
const CH4=(()=>{'use strict';
const A=ART4,{P_,at,halo,shadow}=KIT,{WALL}=A,HY='rowan',NO='wren',H=i=>G.heroes[i];
const has=k=>!!G.save.flags[k],flag=(k,v=1)=>{G.save.flags[k]=v},c4=()=>G.A&&G.A.c4;
const checkpoint=a=>{if(!G.lock){G.save.at=a;autosave()}},coins=(n,x,y)=>{G.save.coins+=n;emit('got','coins',n);sfx('coin');fx('coin',x,y)};
const near=(h,x,y,r)=>hypot(h.x-x,(h.y-y)*1.3)<r,isAI=h=>G.net==='off'&&G.players===1&&h.i!==G.lead;
// the quarrel: from its end until the bridge the thread is grey and carries nothing
const dull=()=>has('d_dull')&&!has('d_spark');
let M={pl:{},up:{},mix:{},lit:{},cd:{}};const K={crumb:[],stuck:{}}; // M is copied to an online partner, K is not
const talk=async(S,ls)=>{for(const[w,s,m]of ls)if(w==='*'){if(S.emote)await S.emote(s,m)}else if(w==='~'){if(S.gesture)await S.gesture(s,m)}else await S.say(w,s,m?{mood:m}:undefined)};
const once=(id,x,y,w,h,run,o={})=>({x,y,w,h,...o,when:s=>!s.flags[id]&&(!o.when||o.when(s)),run:async S=>{await run(S);flag(id);autosave()}});
const kind=ks=>ks.split('|').find(k=>FOES[k])||Object.keys(FOES)[0];
const fight=async(S,waves,o)=>{const w=waves.map(q=>q.map(([k,x,y,m])=>({k:kind(k),x,y,...m})));if(typeof COMBAT!=='undefined')await COMBAT.waves(S,w,o);else for(const q of w)await S.fight(q,o)};
// foes that stand there while somebody talks about them, until the real ones arrive
const peek=(...L)=>L.forEach(([k,x,y])=>spawn({...G.kinds.peek,k:'peek',fk:kind(k),x,y}));
const both=(S,x,y,a,b,d)=>Promise.all([S.walk(HY,x,y),S.walk(NO,a,b)]).then(()=>{if(d){S.face(HY,d);S.face(NO,d)}});
const heal=()=>{for(const h of G.heroes){if(h.st==='down')revive(h);h.hp=h.max}};

/* ---------- one update for all five areas ---------- */
const TURN=.5,TELL=.55;
const wheelAt=w=>{if(w.stop&&w.stop())return['held',0];const u=(G.t+w.o)%w.per,r=w.per-TURN-TELL;return u<r?['rest',u/r]:u<r+TELL?['tell',(u-r)/TELL]:['turn',(u-r-TELL)/TURN]};
// a cloth on its rail: slides from a to b, waits, slides back
const clothX=c=>{const L=abs(c.b-c.a)/c.v,p=c.rest||1.2,u=(G.t+(c.o||0))%(2*L+2*p),k=u<p?0:u<p+L?(u-p)/L:u<2*p+L?1:1-(u-2*p-L)/L;return lerp(c.a,c.b,k)};
const dry=(r,x)=>r.off&&r.off(x)||(r.cloths||[]).some(c=>abs(x-clothX(c))<c.w/2-2)||(r.roof||[]).some(q=>x>q[0]&&x<q[1]);
const threadD=(x,y)=>{let d=1e9;const p=G.thread.path;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b.x-a.x,dy=b.y-a.y,u=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1));d=min(d,hypot(x-a.x-dx*u,y-a.y-dy*u))}return d};
const pullCord=(c,h)=>{if((M.cd[c.id]||0)>G.t)return;M.cd[c.id]=G.t+3.6;sfx('lever');sfx('pour');for(let i=0;i<5;i++)fx('splash',c.tx+(i-2)*20,c.ty+(i%2)*14-6,{c:c.id%3});shake(4);if(typeof COMBAT!=='undefined')for(const e of foes())if(hypot(e.x-c.tx,(e.y-c.ty)*.8)<88)COMBAT.hit(e,30,{dx:0,dy:-1,kb:90,stag:1.3,kind:'dye',by:h.i})};
function update(dt){const s=c4();if(!s||!H(1))return;const[a,b]=G.heroes;
 if(s.reach)G.reach=max(G.reach||1,s.reach);
 for(const m of s.mixers||[]){const k=m.ins.reduce((q,i)=>q|(i.on()?i.k:0),0),q=M.mix[m.id];if(k!==q.to){q.to=k;q.t=0;if(!G.busy)sfx('pour')}q.t+=dt;if(q.t>(m.lag||1.1)&&q.k!==q.to){q.k=q.to;sfx('recolour');fx('splash',m.bx,m.by,{c:0})}}
 for(const p of s.plates||[]){const on=!G.busy&&G.heroes.some(h=>h.st!=='down'&&near(h,p.x,p.y,17));if(on!==!!M.pl[p.id]){M.pl[p.id]=on?1:0;sfx(on?'lever':'creak')}}
 for(const g of s.gates||[]){const o=has(g.id)||g.open();if(o&&!has(g.id)&&!g.live){flag(g.id);sfx('gate');shake(3);if(g.done)run(g.done);else autosave()}
  const u=M.up[g.id]||0,v=clamp(u+(o?dt*1.8:-dt*2.6));if(o&&!u)sfx('chain');M.up[g.id]=v;g.F.off=v>.55}
 for(const w of s.wheels||[]){const[q]=wheelAt(w);if(q==='turn'){if(w.was!==q){sfx('wheel');shake(1)}if(!G.busy)for(const h of G.heroes)if(!isAI(h)&&abs(h.x-w.x)<27&&abs(h.y-w.y)<30&&h.st!=='dodge')if(hurtHero(h,8,h.x<w.x?-1:1,0)){h.vx*=2;fx('splash',h.x,h.y,{c:0})}}w.was=q}
 if(!G.busy)for(const r of s.rains||[])for(const h of G.heroes)if(!isAI(h)&&h.x>r.x0&&h.x<r.x1&&h.y>r.y0&&h.y<r.y1&&!dry(r,h.x)&&h.st!=='down')if(hurtHero(h,10,-1,0)){fx('splash',h.x,h.y,{c:1});sfx('dyed')}
 // a spark along the thread lights any burner it passes. Two players can span two vats at once
 if(s.burners)for(const h of G.heroes)if(!G.busy&&G.save.verbs.spark&&h.st==='brace'&&h.pad&&h.pad.hit.act)for(const q of s.burners)if(threadD(q.x,q.y)<28){M.lit[q.id]=G.t+s.burn;sfx('ignite');fx('spark',q.x,q.y-8,{n:12})}
 const L=H(G.lead),c=K.crumb;if(!c.length||hypot(c[c.length-1][0]-L.x,c[c.length-1][1]-L.y)>9){c.push([L.x,L.y]);if(c.length>50)c.shift()}
 if(s.split){const W_=s.split();if(W_)for(const h of G.heroes){// no throwing each other through a wall; a hero alone on a route gets up by themselves
   if(h.st==='sling'){h.st='free';h.stT=0;h.z=h.vz=h.vx=h.vy=0}
   if(h.st==='down'&&H(1-h.i).st!=='down'&&!G.busy){h.alone=(h.alone||0)+dt;if(h.alone>3){h.alone=0;revive(h)}}else h.alone=0}
  if(W_)for(const e of foes())e.y=clamp(e.y,s.foeY[0],s.foeY[1])}
 // a post outside the fight would pin both heroes to the edge of it
 if(G.lock)G.thread.wraps=G.thread.wraps.filter(w=>w.x>G.lock[0]&&w.x<G.lock[0]+G.lock[2]);
 if(G.lock)for(const e of foes())if(!e.boss){e.x=clamp(e.x,G.lock[0]+12,G.lock[0]+G.lock[2]-12)}
 if(s.step)s.step(dt)}
MOD.update.push(update);
MOD.enter.push(()=>{const s=c4();if(!s)return;for(const k of['pl','up','mix','lit','cd'])M[k]={};K.crumb=[];K.stuck={};
 for(const m of s.mixers||[]){const k=has(m.gate)?m.want:m.ins.reduce((q,i)=>q|(i.on()?i.k:0),0);M.mix[m.id]={k,to:k,t:9}}
 for(const g of s.gates||[]){M.up[g.id]=has(g.id)?1:0;g.F.off=has(g.id)}
 if(s.sync)s.sync();G.save.verbs.spark=dull()?0:G.save.verbs.spark;if(has('d_spark'))G.save.verbs.spark=1});
G.sync.c4=()=>c4()?M:null;
// a help picture appears once somebody has stood about in front of a puzzle for a while
const stuckFor=(id,s,on)=>{K.stuck[id]=on?(K.stuck[id]||0)+1:0;return K.stuck[id]>s*60};
MOD.hud.push(g=>{const s=c4();if(!s||!s.hint||G.dlg||G.busy)return;const h=s.hint();if(h)KIT.hint(g,h[0],h[1])});
// the grey thread
MOD.over.push((g,cx,cy)=>{if(!c4()||!dull()||!H(1))return;const R=G.thread,p=[hand(H(0)),...R.wraps.map(w=>({x:w.x,y:w.y-(w.post.hgt||12)})),hand(H(1))];for(let i=0;i<p.length-1;i++){const q=p[i],r=p[i+1],n=max(4,round(hypot(r.x-q.x,r.y-q.y))),sl=clamp((R.max-R.len)*.16,2,18);for(let j=0;j<=n;j++){const u=j/n,x=lerp(q.x,r.x,u)-cx,y=lerp(q.y,r.y,u)+4*u*(1-u)*sl-cy;rect(g,x,y+1,1,1,'#2a2238');rect(g,x,y,1,1,j%7<2?'#a497a8':'#786a80')}}});

/* ---------- the partner when one person plays ---------- */
const clear=(x0,y0,x1,y1)=>{const n=Math.ceil(hypot(x1-x0,y1-y0)/6);for(let i=1;i<=n;i++)if(solidAt(lerp(x0,x1,i/n),lerp(y0,y1,i/n),7))return false;return true};
const go=(h,p,x,y,r=5)=>{const d=hypot(x-h.x,y-h.y);if(d>r){const k=min(1,d/14);p.x=(x-h.x)/d*k;p.y=(y-h.y)/d*k;return false}return true};
const follow=(h,o,p)=>{if(foes().length||hypot(o.x-h.x,o.y-h.y)<44||clear(h.x,h.y,o.x,o.y))return false;for(let i=K.crumb.length-1;i>=0;i--){const c=K.crumb[i];if(clear(h.x,h.y,c[0],c[1]))return!go(h,p,c[0],c[1],3)}return false};
const ai=(h,o,p)=>{const s=c4();if(!s||G.busy)return false;
 if(s.split&&s.split()){const up_=h.i===0;
  if(foes().length&&up_)return false; // Rowan's route has the fighting
  if(foes().length){const e=foes()[0],c=s.cords.slice().sort((q,r)=>abs(q.tx-e.x)-abs(r.tx-e.x))[0];if(go(h,p,c.x,c.y+12,7)&&abs(e.x-c.tx)<86)pullCord(c,h);return true}
  const P1=(s.plates||[]).find(q=>q.lane===h.i&&near(h,q.x,q.y,20)&&q.need(o));if(P1){go(h,p,P1.x,P1.y,3);return true}
  // otherwise keep level with the leader, stopping where the route is shut
  const y=s.path[h.i],tx=min(o.x-6,...(s.gates||[]).filter(q=>q.lane===h.i&&h.x<q.x&&!q.F.off).map(q=>q.x-34),...(s.rains||[]).filter(q=>q.lane===h.i&&h.x<q.x0&&!q.off(q.x0+20)).map(q=>q.x0-26));if(abs(tx-h.x)>14)go(h,p,tx,y);else go(h,p,h.x,y);return true}
 if(foes().length||o.st==='down')return false;
 // two plates that must be held together: take the other one
 const L=(s.plates||[]).filter(q=>q.need()),q=L.find(q=>near(o,q.x,q.y,24));if(q){const r=L.find(z=>z!==q&&z.g===q.g);if(r){if(clear(h.x,h.y,r.x,r.y))go(h,p,r.x,r.y,3);else if(abs(h.y-r.via)>5)go(h,p,h.x,r.via,2);else go(h,p,r.x,r.via,2);return true}}
 return follow(h,o,p)};

/* ---------- makers ---------- */
const LOOK={Weld:{hair:3,hairC:4,skin:1,coat:2,coatC:3,scarfC:5},Woad:{hair:0,hairC:4,skin:0,coat:1,coatC:4,scarfC:1},Fen:{hair:2,hairC:3,skin:4,coat:3,coatC:6,scarfC:6}};
const N=n=>LOOK[n]?{id:n,name:n,look:LOOK[n],body:HY}:{name:n};
const folk=(name,x,y,f,o={})=>({npc:name,name,x,y,talk:async(S,n)=>{await C3.beside(S,n);await f(S,n)},draw:(g,X,Y,e)=>{shadow(g,X,Y,7,2);CHARS.hero(g,HY,X,Y,{look:LOOK[name],bare:1,pose:e.pose,dir:e.dir,flip:e.flip,t:e.pose==='walk'?(e.f||0)*.62:e.t})},...o});
const madder=(x,y,f,o={})=>({npc:'dyer',x,y,talk:async(S,n)=>{await C3.beside(S,n);await f(S,n)},...o});
const cycle=(id,sets)=>async S=>{const k=G.save.flags[id]||0;flag(id,k+1);await talk(S,sets[min(k,sets.length-1)])};
const vatP=(k,x,y,o={})=>({x,y,solid:[-32,-22,64,20],draw:(g,X,Y,t)=>A.vatRow(g,typeof k==='function'?k():k,X,Y,t),...o});
const potP=(k,x,y)=>({x,y,solid:[-7,-6,14,7],draw:(g,X,Y)=>{shadow(g,X,Y,8,2);put(g,A.pot(k),X-10,Y-18)}});
const rackP=(x,y,o={})=>({x,y,solid:[-30,-6,60,7],draw:(g,X,Y)=>{shadow(g,X,Y,32,3);put(g,A.skeins(),X-33,Y-44)},...o});
const hangP=(k,w,h,x,y,o=0,z={})=>({x,y,...z,draw:(g,X,Y,t)=>{rect(g,X-w/2-4,Y-h-13,2,h+13,'#1a1028');rect(g,X+w/2+3,Y-h-13,2,h+13,'#1a1028');rect(g,X-w/2-3,Y-h-13,1,h+13,P.wood[4]);rect(g,X+w/2+4,Y-h-13,1,h+13,P.wood[4]);rect(g,X-w/2-6,Y-h-14,w+13,3,P.wood[2]);rect(g,X-w/2-6,Y-h-14,w+13,1,P.wood[5]);A.hang(g,k,w,h,X,Y-h-11,t,o)}});
// falls in the wall arches; k() 0 leaves a drip
const fallP=(x,k)=>({x,y:WALL+2,sort:-30,draw:(g,X,Y,t)=>{const q=k();if(q)put(g,A.fall(q,A.fr(t,6,8)),X-23,Y-44);else{const u=(t*1.4+x)%1;rect(g,X-3,Y-40+u*u*34,2,3,'#6a5a80')}}});
const bridgeP=(x,y,w,n=36)=>[{x,y,sort:-1e3,draw:(g,X,Y)=>put(g,A.planksV(w,n),X-w/2-2,Y-n/2-2)},{x,y:y+n/2+3,draw:(g,X,Y)=>put(g,A.rail(w),X-w/2-2,Y-20)}];
const leverP=(id,k,x,y,o={})=>({x,y,solid:[-8,-6,16,7],verb:'Pull',hgt:44,draw:(g,X,Y)=>{shadow(g,X,Y,10,2);put(g,A.lever(has(id)?1:0,k),X-13,Y-38)},use:async S=>{flag(id,has(id)?0:1);sfx('lever');autosave()},...o});
const plateP=p=>({x:p.x,y:p.y,sort:-60,draw:(g,X,Y)=>put(g,A.plate(M.pl[p.id]?1:0,p.k),X-20,Y-12)});
// a cloth gate across a bridge. The lamp on its post shows the colour it wants
const gate=g=>{g.F=[g.x-7,g.y-(g.s||26),14,(g.s||26)*2];return g};
const gateP=g=>[{x:g.x,y:g.y-24,draw:(q,X,Y)=>{shadow(q,X,Y,8,2);put(q,A.post4(),X-7,Y-92)}},{x:g.x,y:g.y+25,draw:(q,X,Y)=>{const u=M.up[g.id]||0,h=max(12,round((1-u)*15)*8);rect(q,X-3,Y-138,7,52,'#1a1028');rect(q,X-2,Y-138,5,51,P.wood[3]);rect(q,X-2,Y-138,2,51,P.wood[5]);put(q,A.gateS(g.k,h),X-9,Y-134+(u>.9?2:0));shadow(q,X,Y,8,2);put(q,A.post4(),X-7,Y-92);put(q,A.glass(g.k),X-12,Y-108);halo(q,X,Y-96,16,A.css(A.RM[g.k][4]),.55+.15*sin(G.t*2.4))}}];
const wheelP=w=>({x:w.x,y:w.y-19,draw:(g,X,Y)=>{const[q,u]=wheelAt(w),f=q==='turn'?floor(u*36)%12:0,j=q==='tell'?round(sin(G.t*50)*1.5):0;put(g,A.wheel(f),X-52+j,Y-76);if(q==='tell'||q==='turn')for(let i=0;i<12;i++){const z=(G.t*2.4+hash(i,3))%1;rect(g,X-40+hash(i,4)*80,Y-60+z*z*66,2,3,i%2?'#9be4cc':'#6fd3b8')}
  // a lamp says when it is about to turn
  const c=q==='rest'||q==='held'?A.RM[6][4]:A.RM[5][4];rect(g,X-5,Y-99,11,11,'#1a1028');rect(g,X-3,Y-97,7,7,A.css(c));halo(g,X,Y-94,14,A.css(c),q==='tell'?.9:.5)}});
const cordP=c=>({x:c.x,y:c.y,verb:'Pull',hgt:62,draw:(g,X,Y)=>{const u=max(0,(M.cd[c.id]||0)-G.t);put(g,A.cord(),X-6,Y-64+(u>3.2?14:u>0?-8:0));if(u>0){rect(g,X-9,Y-4,18,3,'#1a1028');rect(g,X-8,Y-3,round(16*(1-u/3.6)),1,P.gold[4])}},when:()=>!(M.cd[c.id]>G.t),use:async(S,p,h)=>pullCord(c,h)});
const tipP=c=>({x:c.tx,y:c.ty-38,sort:0,draw:(g,X,Y,t)=>{const u=max(0,(M.cd[c.id]||0)-G.t),tip=u>2.9;g.save();if(tip){g.translate(X,Y-28);g.rotate(PI/2);g.translate(-X,-Y+28)}put(g,A.vat(c.k),X-38,Y-68);g.restore();if(!tip)put(g,A.vatTop(c.k,A.fr(t,12,2)),X-31,Y-61);else for(let i=0;i<30;i++)rect(g,X-26+hash(i,1)*52,Y-20+((t*3+hash(i,2))%1)*58,3,9,A.css(A.RM[c.k][3+i%3]))}});
const burnerP=q=>[{...vatP(q.k,q.x,q.y-10),draw:(g,X,Y,t)=>A.vatRow(g,q.k,X,Y,t,M.lit[q.id]>G.t||has('d_steam')?0:'cold')},{x:q.x,y:q.y+3,draw:(g,X,Y,t)=>{const on=M.lit[q.id]>G.t||has('d_steam');put(g,A.burner(on?1:0),X-15,Y-16);if(on){KIT.flame(g,X,Y-10,t);halo(g,X,Y-14,30,'#e8742c',.8);const u=has('d_steam')?1:(M.lit[q.id]-G.t)/c4().burn;rect(g,X-13,Y+3,26,3,'#1a1028');rect(g,X-12,Y+4,round(24*clamp(u)),1,P.gold[4])}}}];
const hanky=(id,k,x,y,ls)=>({x,y,verb:'Pick up',hgt:22,when:s=>s.flags.d_fen&&!s.flags[id]&&!s.flags.helped_fen,draw:(g,X,Y,t)=>{shadow(g,X,Y,8,2);if(K.up===id)Y-=34;const c=A.RM[k].map(A.css);for(let i=0;i<13;i++){const v=round(sin(t*3+i*.6)*1.5);rect(g,X-7+i,Y-11+v,1,10,i%12?c[3]:c[1]);rect(g,X-7+i,Y-11+v,1,2,c[4])}rect(g,X-2,Y-7,3,3,P.cream[4])},use:async S=>{K.up=id;sfx('got');await S.cam(x,y-50,.5);await talk(S,ls);flag(id);K.up=0;S.cam(null,0,0);autosave()}});
const buttons=(id,x,y,n,ls)=>({x,y,verb:'Look in',when:s=>!s.flags[id],solid:[-10,-8,20,9],draw:(g,X,Y)=>{shadow(g,X,Y,12,3);at(g,KIT.barrel(),X,Y)},use:async S=>{flag(id);coins(n,x,y-8);await talk(S,ls);autosave()}});
// something worth having, kept in a tin
const tin=(id,item,x,y,ls)=>({x,y,verb:'Open',hgt:22,when:s=>!s.flags[id],draw:(g,X,Y)=>{shadow(g,X,Y,11,3);rect(g,X-10,Y-13,20,13,'#1a1028');rect(g,X-9,Y-12,18,11,P.gold[2]);rect(g,X-9,Y-12,18,4,P.gold[4]);rect(g,X-9,Y-8,18,1,P.gold[1]);rect(g,X-2,Y-9,4,4,P.cream[4])},use:async S=>{flag(id);S.give(item);await talk(S,ls);autosave()}});
// a plain cloth on a line by the violet channel: dip it while violet runs
const plain={x:1290,y:358,verb:'Dip the cloth',hgt:70,when:s=>!s.flags.d_plum,draw:(g,X,Y,t)=>{rect(g,X-26,Y-60,2,60,'#1a1028');rect(g,X+24,Y-60,2,60,'#1a1028');rect(g,X-27,Y-60,54,2,P.wood[4]);for(let i=0;i<44;i++){const v=round(sin(t*2+i*.18)*2);const q=i%11<2?2:i%11<6?4:3;rect(g,X-22+i,Y-57+v,1,38,M.plum?A.css(A.RM[3][q]):P.cream[q]);rect(g,X-22+i,Y-21+v,1,2,M.plum?A.css(A.RM[3][1]):P.cream[2])}},
 use:async S=>{const k=mxAt('m1');await both(S,1246,358,1334,358);S.face(HY,'right');S.face(NO,'left');await S.cam(1290,340,.6);if(k!==3){await talk(S,[[HY,"A plain cloth. Nobody's picked a colour for it yet."],[NO,k?"If we dip it now, it'll come out like that channel. No, thank you.":"The channel's empty. There's no dye to dip it in."]]);return S.cam(null,0,.3)}sfx('dyed');fx('splash',1290,322,{c:0});await S.wait(.3);M.plum=1;await S.wait(.5);await talk(S,[[HY,"It's come out purple."],[NO,"Say 'plum'. Madder might hear you.",'smile']]);flag('d_plum');S.give('cloth_plum');S.cam(null,0,0);autosave()}};
const mxAt=id=>M.mix[id]?M.mix[id].k:0;
const look=(x,y,verb,ls,o)=>P_.look(x,y,verb,ls,o);
/* a mixing basin: falls in the wall, a basin, a channel to the gate's canal. Colours add. */
const mixer=o=>{const mx=()=>M.mix[o.id]?M.mix[o.id].k:0,c=[];o.by=o.by||300;for(const i of o.ins){const to=o.bx+(i.x-o.bx)*.72;c.push({v:1,hw:18,a:WALL,b:o.by-14,tint:i.k,f:y=>lerp(i.x,to,ease(seg(y,232,o.by-10))),col:()=>i.on()?i.k:0,cross:1})}
 c.push({v:0,hw:24,a:o.bx+70,b:o.gx,tint:o.want,f:()=>o.by,col:mx},{v:1,hw:24,a:WALL,b:o.h||400,tint:o.want,f:y=>o.gx+round(sin(y/40)*3),col:mx,cross:1},{e:1,x:o.bx,y:o.by,rx:o.rx||110,ry:40,tint:o.want,col:mx});
 o.canals=c;o.gateO=gate({id:o.gate,x:o.gx,y:o.y,k:o.want,open:()=>mx()===o.want,done:o.done});return o};
// below the path each channel has straight sides: the painted curve left ledges that a hero got caught under
const mixSolids=o=>o.canals.flatMap(c=>{const L=A.blocks(c,c.cross?[[o.y-19,o.y+19]]:[]);if(c.e||!c.cross)return L;const low=L.filter(q=>q[1]>o.y);if(!low.length)return L;const x=min(...low.map(q=>q[0])),X=max(...low.map(q=>q[0]+q[2]));return[...L.filter(q=>q[1]<=o.y),...low.map(q=>[x,q[1],X-x,q[3]])]});
const mixProps=o=>[...o.ins.flatMap(i=>[fallP(i.x,()=>i.on()?i.k:0),...bridgeP(i.x,o.y,42)]),...bridgeP(o.gx,o.y,56),...gateP(o.gateO)];
const archAt=(x,k)=>[x-42,84,[['arch',42,k,26]]];
const river=(x,k,o={})=>({v:1,hw:24,a:WALL,b:o.h||400,tint:k,f:y=>x+round(sin(y/46+x)*7),col:()=>k,...o});
const under=(g,cx,cy,t)=>{const s=c4();for(const c of s.canals){const x0=c.e?c.x-c.rx:c.v?c.f(c.a)-90:c.a,x1=c.e?c.x+c.rx:c.v?c.f(c.a)+90:c.b;if(x1>cx&&x0<cx+W)A.drawCanal(g,c,cx,cy,t)}
 for(const r of s.rains||[]){if(r.x1<cx||r.x0>cx+W)continue;for(let i=0;i<70;i++){const u=(t*2.2+hash(i,5))%1,x=r.x0+hash(i+floor(t*2.2+hash(i,5))*7,6)*(r.x1-r.x0),y=lerp(r.y0,r.y1,hash(i,floor(t*2.2+hash(i,5)),8));if(dry(r,x))continue;const k=1+floor(u*4);rect(g,x-k-cx,y-cy,2,1,A.css(A.RM[r.k][4]));rect(g,x+k-cx,y-cy,2,1,A.css(A.RM[r.k][4]));if(u<.3)rect(g,x-cx,y-2-cy,1,2,A.css(A.RM[r.k][5]))}
  pipe(g,r,cx,cy);g.globalAlpha=.4;for(const c of r.cloths||[])rect(g,clothX(c)-c.w/2-cx,r.y0-cy,c.w,r.y1-r.y0,'#120c22');for(const q of r.roof||[])rect(g,q[0]-cx,r.y0-cy,q[1]-q[0],r.y1-r.y0,'#120c22');g.globalAlpha=1}};
// pipes with holes in them, and the cloths that slide in front
const front=(g,cx,cy,t)=>{const s=c4();for(const r of s.rains||[]){if(r.x1<cx-60||r.x0>cx+W+60)continue;const top=r.pipe;for(let x=r.x0;x<r.x1;x+=5){if(dry(r,x))continue;for(let j=0;j<4;j++){const u=(t*1.9+hash(x,j,7))%1,y=lerp(top+6,lerp(r.y0,r.y1,hash(x,j,9)),u*u),X=x+u*9-cx;if(X>-4&&X<W+4)rect(g,X,y-cy,1,5+u*5,A.css(A.RM[r.k][j%2?4:3]))}}
  for(const c of r.cloths||[]){const x=clothX(c)-cx;A.hang(g,c.k,c.w,c.h||62,x,top-4-cy,t)}}};
const pipe=(g,r,cx,cy)=>{const Y=r.pipe+12-cy,a=r.x0-cx,b=r.x1-cx;for(let x=a-10+max(0,floor(-a/24)*24);x<min(W+4,b+10);x+=24){const n=min(24,b+10-x);rect(g,x,Y-14,n,10,'#1a1028');rect(g,x,Y-13,n,8,'#8c4532');rect(g,x,Y-12,n,2,'#e69d60');rect(g,x,Y-7,n,2,'#58282e');rect(g,x,Y-14,4,10,'#bf6d40')}for(let x=a+20;x<b;x+=60)if(x>-30&&x<W+30)put(g,A.spout(),x-15,Y-14)};
const amb='#c9bcd6',RAIN=[{k:'rain',n:.45}],P1=(x,y,r,c,k)=>({x,y,r,c,k,glow:0});
const make=(id,o)=>{const s=o.c4,S_=A.street(o.w,o.seed,o.arches||[]);s.canals=s.canals||[];AREAS[id]={place:o.name,ch:4,h:400,camDy:-70,music:'dyeworks',amb,rim:'#cdbfe8',weather:RAIN,back:A.back,ai,...o,
  paint:(g,x,y,w,h)=>{A.ground(g,x,y,w,h,{canals:s.canals,seed:o.seed,lane:o.lane});A.wall(g,x,y,w,h,S_)},under:(g,cx,cy,t)=>{under(g,cx,cy,t);if(o.under)o.under(g,cx,cy,t)},front:(g,cx,cy,t)=>{front(g,cx,cy,t);if(o.front)o.front(g,cx,cy,t)},
  solids:[[0,0,o.w,WALL+8],[0,(o.h||400)-10,o.w,20],...(s.gates||[]).map(q=>q.F),...(o.solids||[])],lights:[...A.segLights(S_),...(o.lights||[])],props:[...(s.gates||[]).filter(q=>!q.mix).flatMap(gateP),...(s.plates||[]).map(plateP),...(s.wheels||[]).map(wheelP),...(o.props||[])]};
 Object.defineProperty(AREAS[id],'noThread',{get:dull})};

/* ================= 1. THE GATE: mixing dyes through the locks ================= */
const mx1=mixer({id:'m1',gate:'d_g1',want:3,bx:1100,gx:1430,y:212,ins:[{x:1008,k:4,on:()=>has('d_l1')},{x:1100,k:1,on:()=>has('d_l2')},{x:1192,k:2,on:()=>has('d_l3')}],done:async S=>{await S.wait(.5);await talk(S,[[HY,"We made a colour!",'smile'],[NO,"We opened a gate. The colour helped."],[HY,"You pulled my lever."],[NO,"You'd picked the wrong lever."]]);checkpoint('mid')}});
const pl2=(id,x,k)=>({id,x,y:172,k,g:'m2',via:212,need:()=>!has('d_g2')});
const mx2=mixer({id:'m2',gate:'d_g2',want:6,lag:1.7,bx:2170,gx:2480,y:212,ins:[{x:2100,k:2,on:()=>!!M.pl.p1||has('d_g2')},{x:2240,k:4,on:()=>!!M.pl.p2||has('d_g2')}],done:async S=>{await S.wait(.4);await talk(S,[[NO,"Green!"],[HY,"And all we had to do was stand still."],[NO,"I know. I was very impressed with you.",'smile']]);checkpoint('late')}});
const g1Canals=[river(600,1),...mx1.canals,river(1800,2),...mx2.canals];
make('dye_gate',{name:'The Dye Works',w:2880,seed:21,spawns:{start:[70,270],mid:[1520,230],late:[2560,230]},
 arches:[archAt(600,1),archAt(1008,4),archAt(1100,1),archAt(1192,2),archAt(1800,2),archAt(2100,2),archAt(2240,4)],
 c4:{canals:g1Canals,mixers:[mx1,mx2],gates:[mx1.gateO,mx2.gateO],plates:[pl2('p1',2062,2),pl2('p2',2202,4)],
  sync(){if(!has('d_l0')){flag('d_l0');flag('d_l1')}},
  hint(){const h=H(G.lead);if(stuckFor('m1',16,!has('d_g1')&&h.x>880&&h.x<1400))return['act','Pull the levers. Two dyes make the lamp\'s colour'];if(stuckFor('m2',12,!has('d_g2')&&h.x>1960&&h.x<2460))return['move','One of you on each plate. Stay there']}},
 solids:[...A.blocks(g1Canals[0],[[212,252]]),...mixSolids(mx1),...A.blocks(g1Canals.find(c=>c.f&&c.v&&abs(c.f(200)-1800)<9),[[193,231]]),...mixSolids(mx2)],
 props:[fallP(600,()=>1),...bridgeP(600,232,64,36),...mixProps(mx1),fallP(1800,()=>2),...bridgeP(1800,212,64),...mixProps(mx2),
  leverP('d_l1',4,966,176),leverP('d_l2',1,1054,176),leverP('d_l3',2,1146,176),
  P_.sign(200,246,[[HY,"'Dye Works. Wipe your feet.'"],[NO,"'Now wipe them again. You made it worse.'"]]),
  vatP(1,330,226),vatP(4,440,350),potP(1,380,232),potP(2,392,238),rackP(720,376),vatP(2,780,214),potP(4,836,168),
  P_.save(1556,196,'mid'),vatP(8,1660,350),rackP(1600,376),potP(8,1712,356),plain,buttons('d_c1',1350,372,8,[[NO,"Buttons. Blue ones."],[HY,"They were white this morning, I bet."]]),
  hangP(5,64,84,868,226,2),{x:868,y:227,draw:(g,X,Y,t)=>{if(!K.eyes)return;const o=t%1.9<.14?1:7;for(const d of[-11,11]){disc(g,X+d,Y-56,8,o+1,'#1a1028');disc(g,X+d,Y-56,7,o,P.cream[4]);if(o>1)disc(g,X+d-3,Y-54,3,4,'#1a1028')}}},hangP(6,58,66,1905,206,3),vatP(1,2360,372),potP(1,2410,368),rackP(1960,384),vatP(4,2690,212),potP(4,2740,218),hangP(8,62,70,2640,380,2,{verb:'Look',hgt:86,use:KIT.talk([[HY,"That one's a moon."],[NO,"It's a plate. With a bite out of it."],[HY,"You must be great fun at night."]])})],
 npcs:[madder(296,268,cycle('d_md',[[['dyer',"The locks are easy. Mix two dyes and you get a new colour."],['dyer',"Magenta and teal make violet. Teal and mustard make green."],['dyer',"All of them together make the King's trousers."]],[['dyer',"It is not purple."],[HY,"I didn't say anything."],['dyer',"You were about to."]]]),{dir:'down'}),
  folk('Woad',1740,250,S=>woad(S),{dir:'side',flip:false,when:s=>!s.flags.d_spark}),folk('Weld',1866,252,S=>weld(S),{dir:'side',flip:true,when:s=>!s.flags.d_spark})],
 exits:[{x:2856,y:WALL,w:24,h:260,to:'dye_yards',at:'start'}],
 triggers:[once('d_in',120,WALL,60,260,async S=>{await both(S,226,282,196,290);S.face(HY,'right');S.face(NO,'up');await talk(S,[[HY,"It's raining."],[NO,"It's raining purple."]]);await S.walk('dyer',262,276);S.face('dyer','left');
   await talk(S,[['*','dyer','!'],['dyer',"Magenta! This is MAGENTA. Purple is just blue showing off.",'angry'],[HY,"Sorry. It's very nice... that."],['dyer',"Madder. That's my name. I'm the dyer. I'm also quite cross."]]);
   await talk(S,[[NO,"What happened to everybody's clothes?"],['dyer',"The Dyer King. He wants the whole town to match him."],['dyer',"But his own clothes never match. Not once.",'sad'],[HY,"So nobody can..."],['dyer',"Nobody can finish even a sock. We dye it, he changes, and we dye it again."]]);
   S.face('dyer','right');await S.cam(1430,230,1.2);await S.say('dyer',"His gates only open for the right colour. The lamp shows you which one to pour.");await S.cam(null,0,.4);S.face('dyer','down')}),
  once('d_f1',690,WALL,60,260,async S=>{S.sfx('growl');K.eyes=1;await S.cam(800,240,.7);await S.say(NO,"The laundry's looking at us.");K.eyes=0;await S.cam(null,0,.3);await fight(S,[[['glove',860,200],['glove',880,320]],[['pin|crab',870,260],['imp|crab',820,350]]],{box:[640,150,300,240],music:'battle1'});await S.wait(.4);await both(S,776,262,812,264);S.face(HY,'right');S.face(NO,'left');await talk(S,[[HY,"I got slapped by a glove. There wasn't even a hand in it."],[NO,"That means it wanted a duel. I think you lost.",'smile']])}),
  once('d_lk1',884,WALL,40,260,async S=>{await S.cam(1430,230,1);await talk(S,[[NO,"That lamp wants violet. But we haven't got any violet dye."],[HY,"We could mix two of the others."]]);await S.cam(null,0,.4)},{when:s=>!s.flags.d_g1}),
  once('d_ww0',1690,WALL,30,260,async S=>{await S.cam(1840,240,.8);await talk(S,[[N('Woad'),"Would you tell the person over there that this cloth is BLUE?"],[N('Weld'),"Would you tell HIM that it's GREEN?"],[HY,"They're only about eight feet apart."],[NO,"It looks like more."]]);await S.cam(null,0,.4)}),
  once('d_lk2',1990,WALL,40,260,async S=>{await both(S,2044,222,2012,226,'right');await S.cam(2120,212,.7);await talk(S,[[NO,"No levers this time. Just two plates, and they spring back up."],[HY,"So somebody has to stay standing on them."],[NO,"Both of us. One each."]]);await S.cam(null,0,.3)},{when:s=>!s.flags.d_g2}),
  once('d_f2',2590,WALL,40,260,async S=>{await both(S,2630,262,2594,268,'right');peek(['nobody|crab',2780,220],['pin|crab',2790,270],['glove',2760,330]);await S.cam(2700,260,.5);await S.say(HY,"Why does nobody ever just wave?");S.cam(null,0,.3);await fight(S,[[['nobody|crab',2780,220],['pin|crab',2790,270],['glove',2760,330]]],{box:[2510,150,340,240],music:'battle1'});checkpoint('late')})]});
// Woad and Weld: thirty years, one cloth, two opinions. d_ww counts the messages carried
const woad=async S=>{const k=G.save.flags.d_ww||0;if(k===0){await talk(S,[[N('Woad'),"It was blue the day we hung it up. It's been blue for thirty years."],[NO,"When did you last speak to her?"],[N('Woad'),"Tuesday.",],[HY,"That's not so bad."],[N('Woad'),"A Tuesday thirty years ago."],[N('Woad'),"Give her these. She left her good gloves here. Don't say I miss her."]]);flag('d_ww',1);S.give('gloves');autosave()}
 else if(k===1)await S.say(N('Woad'),"She's just over there. You can't miss her. I do, though.");else if(k===2){await talk(S,[[HY,"She sent your lunch."],[N('Woad'),"...What's in it?"],[HY,"Cheese."],['*','Woad','...'],[N('Woad'),"She remembered the pickle.",'sad'],[N('Woad'),"I'll have to talk to her now. I'll need a bridge. And a day or two."]]);delete G.save.inv.lunch;flag('d_ww',3);autosave()}else await S.say(N('Woad'),"I'm working on it. So far I've got 'hello'.")};
const weld=async S=>{const k=G.save.flags.d_ww||0;if(k===1){await talk(S,[[NO,"He says you left your gloves."],[N('Weld'),"I left them on purpose, so he'd have to bring them back.",'sad'],[N('Weld'),"That was in March."],[NO,"Well, he sent us with them."],[N('Weld'),"That's almost the same. Give him this lunch. He forgets to eat when he's cross."]]);delete G.save.inv.gloves;S.give('lunch');flag('d_ww',2);autosave()}else await talk(S,k===0?[[N('Weld'),"It's green! Look at it! There's yellow in there. I put it in myself!"],[N('Weld'),"Don't tell him I was looking at him."]]:[[N('Weld'),"Did he notice the pickle?"]])};

/* ================= 2. THE DRYING YARDS: cloths for cover, a wheel to time, and the quarrel ================= */
const y2Canals=[river(1590,2),river(420,4)],whl=(x,y,per,o,z={})=>({x,y,per,o,...z});
const rA={x0:930,x1:1230,y0:250,y1:392,pipe:182,k:1,cloths:[{k:4,w:112,a:966,b:1196,v:46}]};
const DOORQ=i=>({x:[2885,2975][i],y:WALL+16,sort:-19,draw:(...a)=>DOORS[i].draw(...a)});
make('dye_yards',{name:'The Drying Yards',w:3120,seed:33,spawns:{start:[60,250],mid:[1290,300],late:[2260,300],fork:[2850,270]},arches:[archAt(420,4),archAt(1590,2)],
 c4:{canals:y2Canals,rains:[rA],wheels:[whl(1590,262,2.5,0)],
  hint(){const h=H(G.lead);if(stuckFor('ra',9,h.x>860&&h.x<960&&!has('d_ra')))return['move','Walk in the dry patch in front of the cloth'];if(stuckFor('wh',10,h.x>1500&&h.x<1580))return['move','Cross while the lamp is green']},step(){if(H(G.lead).x>1240&&!has('d_ra'))flag('d_ra')}},
 solids:[...A.blocks(y2Canals[0],[[243,281]]),...A.blocks(y2Canals[1],[[232,270]]),[930,148,300,98],[3020,148,100,82],[3020,270,100,40],[3020,350,100,60]],
 props:[fallP(420,()=>4),fallP(1590,()=>2),...bridgeP(420,251,64),...bridgeP(1590,262,64),P_.save(1330,196,'mid'),P_.save(2280,196,'late'),
  hangP(1,64,96,160,226,0),hangP(2,60,84,262,214,4),hangP(8,64,92,350,390,7),hangP(4,60,88,560,230,2),hangP(5,64,90,860,226,5),hangP(3,60,86,806,392,9),hangP(6,62,92,1510,392,1),hangP(8,60,84,1700,226,6),hangP(1,64,96,2420,226,3),hangP(2,62,88,2560,392,8),hangP(4,64,96,2720,226,1),hangP(3,60,90,2790,392,4),DOORQ(0),DOORQ(1),
  tin('d_wax','beeswax',1081,384,[[NO,"Beeswax. Somebody hid it where nobody would ever stand."],[HY,"We're standing there."]]),vatP(4,620,376),vatP(1,1690,388),vatP(2,2360,384),potP(2,2310,388),rackP(480,376),rackP(1450,210),rackP(2640,214),buttons('d_c2',1720,372,10,[[HY,"Eleven buttons and a spoon."],[NO,"Leave the spoon. Somebody's looking for that."]]),
  hanky('d_h1',4,700,330,[[NO,"A handkerchief. It's a bit damp."],[HY,"It says 'Fen' on it. And 'If you found this, sorry.'"]]),hanky('d_h2',1,1420,350,[[HY,"That's the second handkerchief. It's gone a bit pink."],[NO,"Don't let Madder hear you say pink."]]),
  // the wall where everybody who ever worked here left a hand
  {x:1400,y:WALL+12,verb:'Look',hgt:70,draw:(g,X,Y)=>{for(let i=0;i<22;i++)put(g,A.prints([1,2,4,8,6,3][i%6],i),X-62+(i%8)*16+hash(i,4)*5,Y-66+floor(i/8)*18+hash(i,5)*4);if(has('kept_prints')){put(g,A.prints(5,40),X+44,Y-28);put(g,A.prints(2,41),X+58,Y-27)}},use:async S=>{if(has('kept_prints'))return talk(S,[[NO,"Our handprints are still there."],[HY,"It's only been ten minutes."],[NO,"I like checking."]]);await prints(S)}}],
 npcs:[folk('Fen',226,300,S=>fen(S),{dir:'side',flip:true,when:s=>!s.flags.d_spark})],
 lights:[P1(1080,300,120,'#6a4a80',.5),P1(2885,150,70,'#c08a40',1),P1(2975,150,70,'#4a78b0',1)],
 front:(g,cx,cy,t)=>{for(const[x,k]of[[250,8],[1500,4],[2500,1]]){const X=round((x-cx)*1.3+60);if(X>-90&&X<W+90)A.hang(g,k,74,176,X,-60-cy*.2,t,k)}},
 triggers:[once('d_y1',500,WALL,40,260,async S=>{await fight(S,[[['nobody|crab',760,250],['glove',740,340]],[['heron|crab',800,230],['pin|crab',780,320],['glove',520,350]]],{box:[466,150,370,240],music:'battle1'});checkpoint('start')}),
  once('d_y2',858,WALL,40,260,async S=>{S.sfx('pour');await S.cam(1080,270,.9);await talk(S,[[HY,"The pipes are leaking."],[NO,"They're not leaking. They're AIMING."],[NO,"The dye can't get through that cloth. Let's walk along with it."]]);await S.cam(null,0,.4)}),
  once('d_y3',1262,WALL,40,260,async S=>{await S.wait(.3);await talk(S,[[HY,"You went on without me back there."],[NO,"The cloth moved. I moved with it."],[HY,"I noticed. I was the one who got wet.",'worried']]);checkpoint('mid')}),
  once('d_y4',1500,WALL,30,260,async S=>{await both(S,1500,262,1470,268,'right');await S.cam(1560,225,.7);await S.say(NO,"The wheel turns, then it stops. Cross when the lamp's green.");await S.cam(null,0,.3)}),
  once('d_y5',1700,WALL,40,260,async S=>{await both(S,1716,276,1756,276);S.face(HY,'right');S.face(NO,'left');await talk(S,[[NO,"In the storm. Why did you have the shears out?"],[HY,"I always have them out. It's how I open things."],['~',NO,'look'],[NO,"You know what I mean."],[HY,"I don't, actually. I was hoping you did."]])}),
  once('d_y6',2300,WALL,40,260,async S=>{peek(['knight|crab',2620,270],['imp|crab',2590,350]);S.cam(2500,270,.7);await both(S,2350,262,2314,268,'right');await S.say(HY,"Careful, there's a... oh. It's a knight.");S.cam(null,0,.3);await fight(S,[[['knight|crab',2620,270],['imp|crab',2590,350]],[['pin|crab',2400,220],['pin|crab',2620,340],['glove',2520,280]]],{box:[2262,150,400,240],music:'battle2'});await S.wait(.4);await both(S,2440,262,2480,262);S.face(HY,'right');S.face(NO,'left');await talk(S,[[NO,"You were supposed to hold the thread tight."],[HY,"I was holding it! You pulled it out of my hand!",'angry'],[NO,"I pulled it because you let go."]]);checkpoint('late')}),
  {x:2820,y:WALL,w:60,h:260,when:s=>!s.flags.d_dull,run:S=>quarrel(S)}],
 enter:async S=>{if(has('d_dull')&&!has('d_spark'))await S.goto('dye_split','start')}});
const prints=async S=>{await both(S,1392,172,1424,172,'up');await talk(S,[[NO,"Everybody who ever worked here left a handprint."],[HY,"We've worked here. We opened two gates."]]);S.pose(HY,'reach');S.pose(NO,'reach');await S.wait(.8);S.sfx('dyed');S.fx('splash',1452,136,{c:2});await S.wait(.6);S.pose(HY,'idle');S.pose(NO,'idle');flag('kept_prints');await talk(S,[[HY,"Your hand's smaller."],[NO,"Mine is neater.",'smile']]);autosave()};
const fen=async S=>{if(has('d_fen'))return talk(S,[[N('Fen'),"I've lost three handkerchiefs. The wind blew them towards the bridge."],[N('Fen'),"If you find any, I'll be at the bridge too."]]);await talk(S,[[NO,"You're not wearing any colours."],[N('Fen'),"I'm Fen, the apprentice. You get your own colour when you've dyed your first cloth."],[HY,"Where's your cloth?"],[N('Fen'),"I dyed three handkerchiefs. I thought I'd start small."],[N('Fen'),"Then the wind blew them all away.",'sad']]);flag('d_fen');autosave()};
const DOORS=[[2885,'#c08a40',P.gold],[2975,'#4a78b0',P.night]].map(([x,c,R],i)=>({x,y:WALL+16,sort:-19,draw:(g,X,Y,t)=>{const o=K.door,q=K.door?'#07050f':0;rect(g,X-27,Y-76,54,76,'#1a1028');for(let j=0;j<9;j++)for(const d of[-26,17])rect(g,X+d,Y-67+j*8,9,7,P.rust[j%3?2:1]);rect(g,X-29,Y-76,58,10,'#1a1028');rect(g,X-28,Y-75,56,8,P.wood[3]);rect(g,X-28,Y-75,56,2,P.wood[5]);rect(g,X-16,Y-65,32,65,q||c);if(!o){for(let j=0;j<4;j++){rect(g,X-16+j*8,Y-65,1,65,'#1a1028');rect(g,X-15+j*8,Y-65,2,65,i?'#6f9fd4':'#e2ae58')}rect(g,X-16,Y-52,32,3,'#1a1028');rect(g,X-16,Y-16,32,3,'#1a1028');rect(g,X+9,Y-34,4,4,P.gold[5]||P.gold[4])}rect(g,X-20,Y,40,3,P.wood[2]);rect(g,X-5,Y-90,10,14,'#1a1028');rect(g,X-3,Y-88,6,10,i?'#a8ccf4':'#ffd890');halo(g,X,Y-83,26,c,.7+.1*sin(t*3+i))}}));
const quarrel=async S=>{K.door=0;await both(S,2912,232,2950,232);S.face(HY,'right');S.face(NO,'left');S.music('argument');await S.cam(2930,190,.8);
 await talk(S,[[HY,"Two doors. We take the blue one, on the left."],[NO,"The blue one's on the RIGHT."],[HY,"It's on the left if you turn round."],[NO,"Then you'd have your back to it!"],['*',HY,'sweat']]);await S.wait(.5);await S.say(NO,"You always do this. You guess wrong, and then you won't let it go.");await S.wait(.6);await S.say(HY,"At least I hold on.",{mood:'angry'});await S.wait(1);
 await S.film('argument');flag('d_dull');G.save.verbs.spark=0;S.music(null);S.pose(HY,'idle');S.pose(NO,'idle');S.sfx('dull');K.door=1;S.sfx('door');await Promise.all([S.walk(HY,2885,162,{v:50}),S.walk(NO,2975,162,{v:50})]);S.face(HY,'right');await S.wait(.8);S.face(HY,'up');S.face(NO,'up');await S.wait(.4);autosave();await S.goto('dye_split','start')};

/* ================= 3. TWO ROUTES: one wall, two people, no talking ================= */
const LW=[232,290],YT=192,YB=348,riv2=(x,k,kb=k)=>[{...river(x,k),b:LW[0]},{...river(x,kb),a:LW[1],b:410}],m3=()=>M.mix.m3?M.mix.m3.k:0;
const topOnly=x=>({...river(x,0),b:LW[0],tint:1,col:m3});
const r3=[riv2(520,2),riv2(740,4),riv2(1250,2),riv2(1400,1),[topOnly(2240)],[topOnly(2360)],[topOnly(2480)],riv2(2620,3)].flat();
const lane=(x,y)=>x*0+[y-19,y+19],s3Solids=r3.flatMap(c=>A.blocks(c,[[YT-19,YT+19],[YB-19,YB+19]]));
const gt=(id,x,y,k,ln,open,z={})=>gate({id,x,y,k,lane:ln,open,...z});
const g3=[gt('d_s1',520,YT,2,0,()=>has('d_sa')),gt('d_s2',740,YB,4,1,()=>has('d_sb')),gt('d_s3',2240,YT,3,0,()=>m3()===3,{live:1}),gt('d_s4',2360,YT,6,0,()=>m3()===6,{live:1}),gt('d_s5',2480,YT,5,0,()=>m3()===5,{live:1}),gt('d_s6',2620,YB,3,1,()=>has('d_sc'))];
const r3a={x0:820,x1:1120,y0:304,y1:408,pipe:262,k:1,lane:1,cloths:[],roof:[[952,988]],off:x=>x<970?!!M.pl.r1:!!M.pl.r2};
const cords=[1600,1770,1940].map((x,i)=>({id:'c'+i,x,y:312,tx:x,ty:196,k:[1,2,4][i]}));
// a lever that stays down
const switchP=(id,k,x,y,done)=>({x,y,solid:[-8,-5,16,6],verb:'Pull',hgt:44,when:s=>!s.flags[id],draw:(g,X,Y)=>{shadow(g,X,Y,10,2);put(g,A.lever(has(id)?1:0,k),X-13,Y-38)},use:async S=>{flag(id);sfx('lever');if(done)await done(S);autosave()}});
make('dye_split',{name:'Two Routes',w:3000,h:420,camDy:-14,seed:44,lane:LW,music:'dyeworks',spawns:{start:[70,YT],mid:[1180,YT],late:[2080,YT],end:[2700,YT]},arches:[520,740,1250,1400,2240,2360,2480,2620].map((x,i)=>archAt(x,[2,4,2,1,1,2,4,1][i])),
 c4:{canals:r3,gates:g3,reach:1.65,split:()=>true,foeY:[160,222],path:[YT,YB],rains:[r3a],cords,mixers:[{id:'m3',gate:'d_s5',want:5,lag:.45,bx:2360,by:200,ins:[{k:1,on:()=>has('d_v1')},{k:2,on:()=>has('d_v2')},{k:4,on:()=>has('d_v3')}]}],
  plates:[{id:'r1',x:880,y:YT,k:1,lane:0,need:o=>o.x<1140},{id:'r2',x:1050,y:YT,k:1,lane:0,need:o=>o.x<1140},{id:'b1',x:1192,y:YB+28,k:6,lane:1,need:o=>o.x<1290},{id:'b2',x:1340,y:YB+28,k:6,lane:1,need:o=>o.x<1440}],
  wheels:[whl(1250,YT,1.3,0,{stop:()=>!!M.pl.b1}),whl(1400,YT,1.3,.5,{stop:()=>!!M.pl.b2})],
  sync(){if(!has('d_dull'))flag('d_dull');const a=H(0),b=H(1);a.y=YT;b.y=YB;a.x=b.x=(AREAS.dye_split.spawns[G.save.at]||[70])[0];a.dir=b.dir='side';a.flip=b.flip=false;snapCam()},
  step(){const a=H(0);for(const g of g3)if(g.live&&!has(g.id)&&M.up[g.id]>.6&&a.x>g.x+22){flag(g.id);autosave()}},
  hint(){const h=H(G.lead),sw=G.solo?'Be the other one':'Look at what your partner needs';const k=G.solo?'swap':'act';
   if(!has('d_sa')&&stuckFor('s1',7,h.i===0&&h.x>440||h.i===1&&h.x>400))return h.i===0?[k,sw]:['act','Pull it. It opens the other route'];if(has('d_s1')&&!has('d_sb')&&stuckFor('s2',9,h.x>600))return h.i===1?[k,sw]:['act','Pull the lever for the other route'];
   if(stuckFor('s3',9,h.x>760&&h.x<830&&h.i===1||h.i===0&&h.x>820&&h.x<1100&&H(1).x<1120))return h.i===0?['move','Stand on the plate. It stops the pipe below']:[k,G.solo?'Hold the plate for yourself':sw];
   if(stuckFor('s4',9,h.x>1160&&h.x<1240&&h.i===0))return[k,G.solo?'Stand on the brake below':'The brake is on the lower route'];if(G.lock&&h.i===1)return['act','Pull a cord. It tips the vat above'];
   if(stuckFor('s5',10,h.x>2100&&!has('d_s5')))return h.i===1?['act','Mix the colour on the next lamp']:[k,G.solo?'The levers are below':sw]}},
 solids:[[0,LW[0]+1,3000,LW[1]-LW[0]+3],...s3Solids,[2960,150,40,82],[2960,290,40,120]],
 props:[...[520,740,1250,1400,2620].flatMap(x=>bridgeP(x,YB,64)),...[520,740,1250,1400,2240,2360,2480,2620].flatMap((x,i)=>[fallP(x,()=>[2,4,2,1][i]||(x<2600?m3():3)),...bridgeP(x,YT,64)]),
  switchP('d_sa',2,440,316,async S=>{if(!has('d_nod')){S.emote(NO,'!');await S.wait(.6);await S.emote(HY,'?');flag('d_nod')}}),switchP('d_sb',4,650,172,async S=>{S.emote(HY,'...')}),
  leverP('d_v1',1,2300,314),leverP('d_v2',2,2360,314),leverP('d_v3',4,2420,314),switchP('d_sc',3,2560,172),
  ...cords.map(cordP),...cords.map(tipP),
  vatP(2,250,176),vatP(1,300,400),rackP(180,396),potP(1,380,398),vatP(4,640,398),rackP(1520,400),potP(2,1150,178),hangP(8,58,62,2110,400,3),vatP(8,2750,398),potP(4,2800,402),rackP(2130,176),buttons('d_c3',2020,392,8,[[NO,"..."],['*',NO,'...']]),
  hanky('d_h3',2,1480,372,[['*',NO,'!'],[NO,"That's the third one. I'd tell him, but..."]])],
 lights:[P1(70,YT,80,'#c08a40',.6),P1(70,YB,80,'#4a78b0',.6),P1(1770,190,150,'#a05030',.5),P1(2800,YT,90,'#c08a40',.6),P1(2800,YB,90,'#4a78b0',.6)],
 triggers:[once('d_t1',90,150,70,260,async S=>{const a=S.emote(HY,'anger');await S.emote(NO,'anger');await a;await S.wait(.3);S.face(HY,'down');S.face(NO,'up');await S.wait(.8);S.face(HY,'right');S.face(NO,'right')}),
  {x:1130,y:150,w:60,h:260,both:1,when:s=>!s.flags.d_t2,run:async()=>{flag('d_t2');checkpoint('mid')}},
  once('d_f3',1540,150,60,260,async S=>{await S.wait(.2);S.sfx('growl');await S.emote(HY,'!');await fight(S,[[['glove',1720,190],['nobody|crab',1860,200]],[['pin|crab',1640,200],['pin|crab',1900,180],['imp|crab',1780,210]],[['knight|crab',1880,196],['glove',1600,200]]],{box:[1500,150,520,258],music:'battle2'});await S.wait(.5);S.face(HY,'down');S.face(NO,'up');await S.emote(HY,'...');await S.emote(NO,'...');checkpoint('late')},{when:()=>H(0).x>1520&&H(1).x>1500}),
  {x:2690,y:150,w:300,h:260,both:1,when:s=>!s.flags.d_tug,run:S=>tug(S)},
  {x:2900,y:150,w:100,h:260,both:1,when:s=>s.flags.d_tug,once:false,run:async S=>{await S.goto('dye_bridge','start')}}]});
// each sits down against their own side of the wall. Nobody says anything
const tug=async S=>{S.music('memory');await Promise.all([S.walk(HY,2790,216),S.walk(NO,2790,310)]);S.face(HY,'down');S.face(NO,'down');S.pose(HY,'sit');S.pose(NO,'sit');G.camTo={x:2790,y:262};await S.wait(1.8);S.sfx('hum1');await S.wait(2);S.pose(HY,'pull');S.sfx('taut');S.shake(1);await S.wait(.5);S.pose(HY,'sit');await S.wait(1);await S.emote(NO,'?');
 const k=await S.choose(NO,'(You feel one small tug on the thread.)',['Tug back','Leave it a while']);if(k===0){S.pose(NO,'pull');S.sfx('taut');await S.wait(.5);S.pose(NO,'sit');flag('kept_tug');await S.wait(.7);await S.emote(HY,'note')}else{await S.wait(1.6);S.pose(NO,'pull');S.sfx('taut');await S.wait(.5);S.pose(NO,'sit');await S.emote(HY,'!')}
 await S.wait(.8);S.pose(HY,'idle');S.pose(NO,'idle');G.camTo=null;S.music('dyeworks');flag('d_tug');checkpoint('end')};

/* ================= 4. THE BRIDGE: two halves, then fires lit along the thread ================= */
const LC={v:0,hw:29,a:0,b:660,tint:3,f:()=>261,col:()=>3},LB={e:1,x:700,y:261,rx:84,ry:44,tint:3,col:()=>3},r4=[river(560,3),river(1270,1),river(1980,2),river(2270,4),river(2400,1)];
const cut4=[{...r4[0],b:236},{...r4[0],a:286}],brF=[398,238,44,46],plankF=[1954,312,52,38];
const g4=[gt('d_b1',560,YT,3,0,()=>has('d_spark')),gt('d_b2',560,YB,3,1,()=>has('d_spark')),gt('d_b3',1270,252,8,2,()=>has('d_steam'),{done:async S=>{S.sfx('steam');for(const q of burn4)S.fx('steam',q.x,q.y-60);await S.cam(1200,260,.6);await S.wait(.4);await talk(S,[[NO,"We opened a gate with boiling water."],[HY,"We're very good at doors now.",'smile']]);await S.cam(null,0,.4);checkpoint('fires')}})];
const burn4=[{id:'f1',x:890,y:290,k:1},{id:'f2',x:1010,y:226,k:2},{id:'f3',x:1130,y:300,k:4}];
make('dye_bridge',{name:'The Bridge',w:2560,h:420,camDy:-14,seed:55,spawns:{start:[70,YT],mid:[640,196],fires:[1340,252],late:[2140,260]},arches:[archAt(560,3),archAt(1270,1),archAt(1980,2),archAt(2270,4),archAt(2400,1)],
 c4:{canals:[LC,...cut4,LB,...r4.slice(1)],gates:g4,burners:burn4,burn:14,split:()=>!has('d_spark'),reach:1.4,foeY:[160,222],path:[YT,YB],cords:[],plates:[{id:'t1',x:330,y:YT,k:1,g:'br',lane:0,need:()=>!has('d_br')},{id:'t2',x:330,y:YB,k:2,g:'br',lane:1,need:()=>!has('d_br')}],
  sync(){M.br=has('d_br')?1:0;brF.off=has('d_br');plankF.off=has('d_plank');if(!has('d_spark')){if(!has('d_dull'))flag('d_dull');const a=H(0),b=H(1);a.y=YT;b.y=YB;a.x=b.x=70;a.dir=b.dir='side';snapCam()}},
  step(dt){if(!has('d_br')&&!G.busy){const on=M.pl.t1&&M.pl.t2;M.br=clamp(M.br+(on?dt/2.4:-dt*1.5));if(on&&!K.brOn)sfx('chain');K.brOn=on;if(M.br>=1){flag('d_br');brF.off=true;sfx('thunk');shake(4);run(reunion)}}
   if(has('d_spark')&&!has('d_steam')&&burn4.every(q=>M.lit[q.id]>G.t))flag('d_steam')},
  hint(){const h=H(G.lead);if(!has('d_br'))return stuckFor('b1',6,h.x>200)?['move','A plate each. Both at once']:null;if(has('d_spark')&&!has('d_steam')&&h.x>760&&h.x<1240)return Object.keys(M.lit).length<2||stuckFor('b2',14,true)?['thread+act','Thread across a burner, then send a spark']:null}},
 solids:[...A.blocks(LC,[[398,442]]),brF,...A.blocks(LB),...cut4.flatMap(c=>A.blocks(c,[[YT-19,YT+19],[YB-19,YB+19]])),...A.blocks(r4[1],[[233,271]]),...A.blocks(r4[2],[[193,231],[312,350]]),plankF,...A.blocks(r4[3],[[233,271]]),...A.blocks(r4[4],[[233,271]])],
 props:[fallP(560,()=>3),...bridgeP(560,YT,64),...bridgeP(560,YB,64),{x:420,y:261,sort:-1e3,draw:(g,X,Y)=>{const n=round(32*M.br);if(n<2)return;const c=A.planksH(64);g.drawImage(c,0,0,44,n,X-22,Y-33,44,n);g.drawImage(c,0,66-n,44,n+8,X-22,Y+33-n,44,n+8)}},
  ...[1270,2270,2400].flatMap((x,i)=>[fallP(x,()=>[1,4,1][i]),...bridgeP(x,252,64)]),fallP(1980,()=>2),...bridgeP(1980,212,64),{x:1980,y:331,sort:-1e3,draw:(g,X,Y)=>{const k=has('d_plank')?1:K.pk?ease(clamp((G.t-K.pk)/.7)):0;put(g,A.planksV(64),X-34-round(62*(1-k)),Y-20+round(20*(1-k)))}},
  ...burn4.flatMap(burnerP),{x:1352,y:333,draw:(g,X,Y,t)=>{if(!K.hk)return;for(let i=0;i<30;i++){const v=round(sin(t*3+i*.4)*1.5);for(let j=0;j<20;j+=2)rect(g,X-15+i,Y-24+j+v,1,2,A.css(A.RM[[4,3,1,2][floor((i+j+sin(i*.7)*4)/9+4)%4]][3+(i%9<2?-1:0)]));rect(g,X-15+i,Y-25+v,1,1,P.cream[4])}}},P_.save(1380,196,'fires'),P_.save(2150,196,'late'),
  vatP(2,200,176),vatP(1,240,398),rackP(120,398),potP(2,150,172),hangP(3,60,84,740,206,2),hangP(1,64,92,1450,392,5),hangP(6,60,86,1700,210,0),vatP(8,1620,392),rackP(1840,398),hangP(4,62,88,2200,396,7),buttons('d_c4',820,390,12,[[HY,"More buttons."],[NO,"At some point we should buy a shirt."]])],
 npcs:[folk('Fen',1350,330,S=>fen2(S),{dir:'side',flip:true}),folk('Woad',1910,332,S=>ww2(S),{dir:'side',flip:false}),folk('Weld',2052,334,S=>ww2(S),{dir:'side',flip:true})],
 lights:[P1(420,261,130,'#7a5ab0',.6),P1(1010,250,150,'#905030',.4)],exits:[{x:2536,y:150,w:24,h:260,to:'dye_hall',at:'start'}],
 triggers:[{x:760,y:150,w:60,h:260,when:s=>!s.flags.d_bk&&s.flags.d_spark,run:async S=>{flag('d_bk');await S.cam(1240,250,.9);await S.say(HY,"That gate must run on steam.");await S.cam(1010,250,.8);await talk(S,[[NO,"Then we need all three vats boiling at once."],[HY,"And our thread can carry sparks again!",'smile']]);await S.cam(null,0,.3)}},
  once('d_f4',1500,150,60,260,async S=>{await both(S,1520,266,1556,268);S.face(HY,'right');S.face(NO,'left');await S.say(NO,"Together, this time?");await S.say(HY,"Together, this time.",{mood:'smile'});await fight(S,[[['nobody|crab',1760,230],['nobody|crab',1780,340]],[['knight|crab',1800,280],['pin|crab',1620,220],['glove',1560,340],['heron|crab',1810,340]]],{box:[1460,150,420,258],music:'battle1'});await S.wait(.4);await talk(S,[['~',HY,'look'],[HY,"You didn't pull."],[NO,"You didn't let go."]]);checkpoint('fires')}),
  once('d_ww9',1880,150,30,260,async S=>{await both(S,1896,258,1860,264,'right');await S.cam(1980,300,.8);await talk(S,[[N('Woad'),"This is as far as I've got."],[N('Weld'),"He's been there since breakfast."]]);await S.cam(null,0,.4)},{when:s=>s.flags.d_spark&&(s.flags.d_ww||0)>=3})],
 enter:async S=>{if(has('d_br')&&!has('d_spark'))await reunion(S)}});
const reunion=async S=>{brF.off=true;M.br=1;S.face(HY,'down');S.face(NO,'up');await S.wait(.7);G.camTo={x:420,y:256};await Promise.all([S.walk(HY,420,206,{v:60}),S.walk(NO,420,322,{v:60})]);await S.wait(.8);await Promise.all([S.walk(HY,420,250,{v:46}),S.walk(NO,420,276,{v:46})]);await S.film('reunion');H(0).y=238;H(1).y=286;
 S.face(HY,'down');S.face(NO,'up');flag('d_spark');G.save.verbs.spark=1;S.sfx('ignite');S.fx('spark',420,250,{n:20});S.shake(3);S.music('dyeworks');await S.wait(.5);heal();await talk(S,[[NO,"The thread's warm again."],[HY,"It was cold the whole way. I kept checking."],[NO,"So did I."]]);await both(S,460,192,486,192,'right');G.camTo=null;checkpoint('mid')};
const fen2=async S=>{const F=N('Fen'),n=['d_h1','d_h2','d_h3'].filter(has).length;if(has('helped_fen'))return S.say(F,"I've got a colour. I keep looking at it.");if(!has('d_fen')){await talk(S,[[F,"I'm the apprentice. You get your own colour when you've dyed your first cloth."],[F,"I dyed three handkerchiefs, but they blew away."],[HY,"We'll keep an eye out."]]);return}
 if(!n)return talk(S,[[F,"No handkerchiefs? They might turn up. Or they might not."],[F,"I'm fine with it. I've said I'm fine with it."]]);
 K.hk=1;await talk(S,[[NO,n===3?"We found all three handkerchiefs.":n===2?"We found two of your handkerchiefs.":"We found one of your handkerchiefs."],...(n<3?[[F,"I found the rest in a gutter! That's all of them!"]]:[]),['*','Fen','!'],[F,"Oh no. The colours have all run into each other.",'sad'],[HY,"I've never seen that colour before."],[F,"No. Neither have I!"]]);
 const k=await S.choose(F,"What would you call it?",['Fen','Nearly blue','Wet Tuesday']);flag('d_fencol',k+1);await talk(S,[[F,["You'd name it after ME?","Nearly blue. That's exactly how I feel.","Wet Tuesday. Madder will hate that."][k]],[F,"Take my goggles. They're for learners, and I'm a real dyer now.",'smile']]);K.hk=0;S.give('trinket_goggles');coins(12,1350,320);flag('helped_fen');autosave()};
const ww2=async S=>{const a=N('Woad'),b=N('Weld'),k=G.save.flags.d_ww||0;if(has('helped_weld'))return talk(S,[[b,"Green."],[a,"Blue."],[b,"Pass the pickle.",'smile']]);if(k<3){return k===2||k===0?woad(S):weld(S)}
 await talk(S,[[a,"There's a plank, but it isn't long enough. I looked."],[HY,"Have you tried pushing it across?"],[a,"...No."],[NO,"We're good at bridges now. Everybody push!"]]);S.shake(3);S.sfx('chain');K.pk=G.t;await S.wait(.7);flag('d_plank');plankF.off=true;S.sfx('thunk');S.fx('dust',1980,331);await S.wait(.8);await S.walk('Woad',1964,332,{v:40});await S.wait(.7);await S.say(a,"Hello.");await S.wait(.8);await S.walk('Weld',1996,333,{v:60});await talk(S,[[b,"You had thirty years to think, and you came up with 'hello'?"],[a,"There was more. It was mostly about the pickle."],['*','Weld','laugh'],[b,"It's still green."],[a,"I know. I've known since the second week.",'sad'],[HY,"Then why didn't you say so?"],[a,"I'd already said blue."]]);coins(12,1980,320);flag('helped_weld');autosave()};

/* ================= 5. THE KING'S HALL ================= */
const BOX=[700,150,520,240];
make('dye_hall',{name:"The King's Hall",w:1560,seed:66,spawns:{start:[70,270],door:[610,270],after:[960,300]},arches:[],music:'dyeworks',weather:null,amb:'#a99cc8',
 c4:{canals:[]},solids:[[430,148,20,60],[430,330,20,70]],
 props:[P_.save(560,196,'door'),vatP(1,150,212),vatP(4,300,212),vatP(2,1330,212),vatP(1,1440,390),potP(2,360,216),rackP(230,388),...[[90,1],[210,2],[380,4],[500,3],[640,6],[790,1],[930,4],[1070,2],[1210,5],[1350,3],[1480,1]].map(([x,k],i)=>({x,y:WALL+12,sort:-20,draw:(g,X,Y,t)=>A.hang(g,k,58,84,X,Y-104,t,i*2)})),
  {x:960,y:246,when:s=>s.flags.d_done,verb:'Look',draw:(g,X,Y)=>{if(!has('d_kdead'))return;shadow(g,X,Y,18,4);for(let i=0;i<26;i++)rect(g,X-13+i,Y-7+abs(sin(i*.5))*3,1,7,i%6?P.cream[4]:P.cream[2]);put(g,A.crown(),X-11,Y-20)},use:KIT.talk([[HY,"A plain white shirt."],[NO,"Size small."]])}],
 npcs:[folk('Woad',250,300,cycle('d_hw',[[[N('Woad'),"He asked me for blue. Then he asked me what I MEANT by blue."]]]),{when:s=>!s.flags.helped_weld,dir:'side'}),madder(200,280,cycle('d_hm',[[['dyer',"We're queueing to complain."],[HY,"How long have you been here?"],['dyer',"I've gone through two pairs of shoes. He dyed them both."]],[['dyer',"You go in first. We'll save your place in the queue."]]]),{dir:'side',flip:false}),
  {...folk('Fen',330,320,cycle('d_hf',[[[N('Fen'),"He was nice to me once. He said I was like a blank page."],[NO,"That's not very nice."],[N('Fen'),"I think he was jealous."]]]))}],
 lights:[P1(120,300,120,'#c08a40',.6),P1(360,300,120,'#c08a40',.5),P1(560,240,80,'#c86a4a',.5),P1(780,220,130,'#2fa79a',.6),P1(960,330,150,'#c0469a',.6),P1(1140,220,130,'#e2a936',.6),P1(1450,280,120,'#c08a40',.6)],
 under:(g,cx,cy)=>{for(let x=max(450,floor(cx/12)*12);x<min(1500,cx+W);x+=12){const R=A.RM[[1,2,4][floor(x/84)%3]],e=round(sin(x*.05)*2);rect(g,x-cx,238+e-cy,12,74,A.css(R[1]));rect(g,x-cx,241+e-cy,12,68,A.css(R[2]));if(floor(x/12)%2)rect(g,x-cx+3,270+e-cy,6,10,A.css(R[3]));rect(g,x-cx,246+e-cy,12,2,A.css(R[4]));rect(g,x-cx,302+e-cy,12,2,A.css(R[4]))}},
 exits:[{x:1536,y:WALL,w:24,h:260,to:'saltwick_return',at:'start',when:s=>s.flags.d_done&&!!AREAS.saltwick_return}],
 triggers:[{x:690,y:WALL,w:60,h:260,when:s=>!s.flags.d_kdead,run:S=>king(S)}],
 enter:async S=>{if(has('d_kdead')&&!has('d_done'))await after(S)}});
const king=async S=>{await both(S,790,290,766,306,'right');S.music('dyerking');if(!has('d_kfilm')){await S.film('dyerking');flag('d_kfilm');checkpoint('door')}
 if(FOES.dyerking&&typeof COMBAT!=='undefined')await COMBAT.boss(S,{k:'dyerking',x:1010,y:270,box:BOX,music:'dyerking'});else await S.fight([{k:kind('crab'),x:960,y:260}],{box:BOX,music:'dyerking'});
 flag('d_kdead');checkpoint('after');await after(S)};
const after=async S=>{heal();for(const h of G.heroes)h.dye=undefined;if(!has('knot4')){await S.wait(.6);S.music('memory');await both(S,936,300,990,302,'up');await S.wait(.6);await S.film('memory4');S.pose(HY,'kneel');S.pose(NO,'kneel');flag('knot4');S.knot();S.sfx('knot');S.fx('undone',963,290);S.shake(3);G.save.at='after';autosave();await S.wait(1.6);S.pose(HY,'idle');S.pose(NO,'idle')}else await both(S,936,300,990,302);
 S.face(HY,'right');S.face(NO,'left');await talk(S,[[HY,"I remembered it all wrong.",'sad'],[NO,"So did I. We could have gone on being wrong for thirty years."],[HY,"Like Woad and Weld."],['*',NO,'laugh'],[NO,"Next time you want to be noble, ask me first."],[HY,"Next time I'll ask."]]);
 let m=G.ents.find(e=>e.npc==='dyer');m.x=720;m.y=300;S.sfx('steps');await S.walk('dyer',890,304);S.face(HY,'left');S.face(NO,'left');S.face('dyer','right');await talk(S,[['dyer',"Is he... Oh. He was only ever a shirt."],['dyer',"He came here to be dyed, and nobody asked him what colour.",'sad'],['dyer',"I'll do it properly this time. I'll ask him."],[NO,"Which way is Saltwick from here?"],['dyer',"Straight on. But it's dark. Your captain usually lights the lamps, and nobody has."],['*',HY,'...']]);
 flag('d_done');S.music('dyeworks');autosave();if(!AREAS.saltwick_return)await S.say(HY,"Let's get home. Quickly.")};

const item=(k,name,desc)=>{if(!ITEMS[k])ITEMS[k]={name,desc}};item('gloves',"Weld's gloves",'She left them behind on purpose, in March.');item('lunch',"Woad's lunch",'A cheese sandwich and a pickle. The pickle is important.');
QUESTS.weld={name:'Blue or green',ch:4,who:'dyer',steps:[['d_ww','Woad and Weld are not speaking to each other. Carry their messages.'],['helped_weld','It was green all along. Woad knew.']],done:'helped_weld'};
QUESTS.fen={name:'A colour of my own',ch:4,who:'dyer',steps:[['d_fen','Find Fen\'s three handkerchiefs. Fen will be waiting past the bridge.'],['helped_fen','Fen has a new colour, and you named it.']],done:'helped_fen'};
return{get M(){return M},mx1,mx2,r3a,cords,burn4,wheelAt,clothX,dull}})();
