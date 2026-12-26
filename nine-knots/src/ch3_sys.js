// Chapter 3 machinery. An area puts what it needs under `c3`; progress lives in save.flags (t_*), M holds only this visit.
//   pits:[{r:[x,y,w,h],flag,lane:[y0,y1]} or {r,cloud:{y,per}}]   rigs:[{id,x,y,dx,len,flag,w:2 both needed,hold:1 falls back,zone:[x0,x1],done}]
//   lamps:[{id,x,y}] doors:[{flag,x,y,need,done}] lift:{x,y,w,h,need,flag,done} bags:[[id,x,y]] swings traps cues horse play: see each block in update()
//   haul = take the rope at a rail (act) and walk away with it.
const C3=(()=>{'use strict';
const A=ART3,{P_,shadow,halo}=KIT,HY='rowan',NO='wren',has=k=>!!G.save.flags[k],flag=(k,v=1)=>{G.save.flags[k]=v},c3=()=>G.A&&G.A.c3,H=i=>G.heroes[i];
let M={};const near=(h,x,y,r)=>hypot(h.x-x,h.y-y)<r,ck=a=>{G.save.at=a;autosave()},coins=(n,x,y)=>{G.save.coins+=n;emit('got','coins',n);sfx('coin');fx('coin',x,y)};
const NAME={stagehand:'Marlo',understudy:'The Understudy'},who3=w=>typeof w==='string'&&(A.PUP[w]||NAME[w])?{id:w,name:NAME[w]||A.PUP[w][0]}:w;
// a line is [who, words, mood]; ['*',who,kind] is an emote, ['~',who,kind] a gesture, a number is a pause
const talk=async(S,ls)=>{for(const l of ls){if(typeof l==='number'){await S.wait(l);continue}const[w,s,m]=l;if(w==='*'){if(S.emote)await S.emote(s,m)}else if(w==='~'){if(S.gesture)await S.gesture(s,m)}else await S.say(who3(w),s,m?{mood:m}:undefined)}};
const both=(S,x,y,x2,y2,d,o={})=>Promise.all([S.walk(HY,x,y,{dir:d,...o}),S.walk(NO,x2,y2,{dir:o.d2||d,...o})]);
const fight=async(S,w,o)=>{const L=w.map(q=>q.map(([k,x,y])=>({k:FOES[k]?k:'crab',x,y})));await COMBAT.waves(S,L,{music:'battle1',...o})};
// once(flag, script): counts as done only when its script reaches the end, so a lost fight can be tried again
const once=(id,x,y,w,h,run,o={})=>({x,y,w,h,...o,when:s=>!s.flags[id]&&(!o.when||o.when(s)),run:async S=>{await run(S);flag(id);autosave()}});
const wall=(x,y,w,h,f)=>Object.assign([x,y,w,h],typeof f==='function'?{fn:f}:f?{flag:f}:{});

/* ---------- pits ---------- */
const isOpen=g=>g.flag&&has(g.flag),mid=g=>g.r[0]+g.r[2]/2;
const inPit=(h,g)=>{const[x,y,w,q]=g.r;if(h.x<x+4||h.x>x+w-4||h.y<y||h.y>y+q)return false;if(isOpen(g)&&h.y>g.lane[0]-5&&h.y<g.lane[1]+5)return false;return!(g.cloud&&abs(h.x-M.cx)<46&&abs(h.y-g.cloud.y)<30)};
const pitSolids=g=>{const[x,y,w,h]=g.r;if(g.cloud)return[];return[Object.assign([x,y,w,h],{pit:g,m:0}),Object.assign([x,y,w,g.lane[0]-y],{pit:g,m:1}),Object.assign([x,g.lane[1],w,y+h-g.lane[1]],{pit:g,m:1})]};
function solids(){const fly=G.heroes.some(h=>h.st==='sling');for(const r of G.solids)if(r.pit)r.off=fly||(r.m?!isOpen(r.pit):isOpen(r.pit))?1:0;else if(r.flag)r.off=has(r.flag)?1:0;else if(r.fn)r.off=r.fn()?1:0}
const fall=(h,g)=>{const L=H(G.lead),ai=G.solo&&h.i!==G.lead;fx('fall',h.x,h.y);sfx('fall');const o=G.heroes[1-h.i];let q=ai?[L.x-10,L.y+4]:M.safe[h.i]||[h.x,h.y];if(G.solo&&!ai&&g&&g.cloud){o.x=q[0]-10;o.y=q[1]+4;o.vx=o.vy=o.z=0;setSt(o,'free')}/* the partner comes along, or the cloud would drag the player in again */else if(!ai&&o&&M.safe[o.i]&&hypot(q[0]-o.x,q[1]-o.y)>150)q=M.safe[o.i];/* never back on the far side of the gap: the thread would pull them both in for ever */h.x=q[0];h.y=q[1];h.vx=h.vy=0;if(!ai){h.hp=max(1,h.hp-6);h.inv=1;shake(3)}G.thread.last=null;G.thread.wraps=[];fx('dust',h.x,h.y)};
/* ---------- ropes ---------- */
const drop=h=>{if(h.lamp)h.act=null;h.rope=0;h.lamp=0;h.slow=1;if(h.pose==='pull')h.pose='idle'},take=(h,r)=>{h.rope=r.id;h.rt=G.t;sfx('rope')},done=r=>has(r.flag);
const swingX=q=>q.x+sin((M.t/q.per+(q.o||0))*TAU)*q.amp,trapU=q=>(M.t+q.o)%3.4; // shut 0..1.7, rattling to 2.4, open to 3.4
function update(dt){const s=c3();if(!s||!H(1))return;const[a,b]=G.heroes,L=H(G.lead);if(!G.busy)M.t+=dt;solids(); // cloud, sandbags and lids wait while people talk

 const c=M.crumb;if(!c.length||hypot(c[c.length-1][0]-L.x,c[c.length-1][1]-L.y)>9){c.push([round(L.x),round(L.y)]);if(c.length>50)c.shift()}
 for(const g of s.pits||[]){if(g.cloud){const u=M.t/g.cloud.per%1,k=ease(clamp(u<.5?u/.36:(1-u)/.36)),n=lerp(g.r[0]+26,g.r[0]+g.r[2]-26,k),d=n-M.cx;for(const h of G.heroes)if(!h.z&&h.x>g.r[0]+2&&h.x<g.r[0]+g.r[2]-2&&abs(h.x-M.cx)<46&&abs(h.y-g.cloud.y)<30)h.x+=d;M.cx=n;M.dock=k<.04?-1:k>.96?1:0}
  for(const h of G.heroes)if(!h.z&&h.st!=='sling'&&!h.act&&inPit(h,g))fall(h,g)}
 for(const h of G.heroes)if(!h.z&&h.st==='free'&&!(s.pits||[]).some(g=>h.x>g.r[0]-3&&h.x<g.r[0]+g.r[2]+3)&&!(s.traps||[]).some(q=>h.x>q.x-6&&h.x<q.x+q.w+6&&h.y>q.y-6&&h.y<q.y+q.h+6))M.safe[h.i]=[h.x,h.y];
 M.bz=G.busy?(M.bz||0)+dt:0;
 for(const h of G.heroes)if((h.rope||h.lamp)&&(h.pad&&G.t-h.rt>.25&&(h.pad.hit.act||h.pad.hit.dodge)||!/free|brace/.test(h.st)||M.bz>.1))drop(h); // taking hold is itself a one-frame script: only a longer one makes them let go
 for(const r of s.rigs||[]){let k=M.rg[r.id]||0;const on=G.heroes.filter(h=>h.rope===r.id);if(done(r)){M.rg[r.id]=min(1,k+dt*1.2);on.forEach(drop);continue}
  const out=on.map(h=>clamp(((h.x-r.x)*r.dx-14)/r.len)),need=r.w||1;let want=on.length>=need?min(...out):on.length?min(.14,out[0]):0;if(r.keep&&r.keep())want=max(want,.75);const k0=k;k+=clamp(want-k,-dt*.8,dt*(need>1?.42:.8));M.rg[r.id]=k;if(floor(k*7)!==floor(k0*7))sfx('creak',{n:floor(k*7)});
  on.forEach((h,i)=>{h.x=clamp(h.x,min(r.x,r.x+r.dx*(16+r.len*min(1,k+.12))),max(r.x,r.x+r.dx*(16+r.len*min(1,k+.12))));h.y+=(r.y+14+i*13-h.y)*min(1,dt*9);h.slow=.62;h.pose='pull';h.dir='side';h.flip=r.dx>0});
  if(k>=.985&&!r.hold){flag(r.flag);G.save.verbs.haul=1;on.forEach(drop);shake(4);sfx('thunk');if(r.done)run(r.done);else autosave()}}
 for(const q of s.swings||[]){const x=swingX(q);for(const h of G.heroes)if(!h.z&&abs(h.x-x)<12&&abs(h.y-q.y)<13&&!(G.solo&&h.i!==G.lead))hurtHero(h,8,x>q.x?1:-1,0)}
 for(const q of s.traps||[]){const u=trapU(q);if(u>2.4)for(const h of G.heroes)if(!h.z&&h.st!=='dodge'&&!h.act&&h.x>q.x+3&&h.x<q.x+q.w-3&&h.y>q.y+2&&h.y<q.y+q.h-2)fall(h)}
 // spotlights: whoever holds a lamp stays put and steers its light; a painted door that is lit long enough is a door
 for(const l of s.lamps||[]){const h=G.heroes.find(h=>h.lamp===l.id),q=M.sp[l.id];if(h){const p=h.pad||{x:0,y:0};q[0]=clamp(q[0]+p.x*150*dt,l.box[0],l.box[2]);q[1]=clamp(q[1]+p.y*110*dt,l.box[1],l.box[3]);h.x=l.x;h.y=l.y+11;h.vx=h.vy=0;h.dir='up';h.pose='reach'}}
 // the view leans toward the lights, or a door off the edge would never be seen
 {const q=(s.lamps||[]).filter(l=>G.heroes.some(h=>h.lamp===l.id)).map(l=>M.sp[l.id]);if(q.length&&!G.busy)G.camTo=M.look={x:(q.reduce((n,p)=>n+p[0],0)/q.length+1155)/2,y:350};else if(M.look){if(G.camTo===M.look)G.camTo=null;M.look=null}}
 for(const d of s.doors||[]){const n=Object.values(M.sp).filter(q=>abs(q[0]-d.x)<17&&abs(q[1]-(d.y-20))<24).length,k=M.dr[d.flag]||0;if(has(d.flag)){M.dr[d.flag]=min(1,k+dt);continue}const on=n>=d.need&&!G.busy;M.dr[d.flag]=clamp(k+(on?dt/1.3:-dt*1.5));if(on&&!k)sfx('light');if(M.dr[d.flag]>=1){flag(d.flag);sfx('door');G.heroes.forEach(drop);run(d.done)}}
 // counterweight: people and sandbags on the platform against the flat on the other end of the rope
 for(const q of s.bags||[]){const e=M.bg[q[0]],h=G.heroes.find(h=>h.bag===q[0]);if(h){e[0]=h.x;e[1]=h.y+1;h.slow=.72;if(h.pad&&h.pad.hit.act&&G.t-h.rt>.25&&!G.busy){h.bag=0;h.slow=1;sfx('drop');fx('dust',h.x,h.y)}}const p=G.props.find(p=>p.bag===q[0]);if(p){p.x=e[0];p.y=e[1];p.hid=h?1:0}}
 const K=s.lift;if(K){const on=(x,y)=>abs(x-K.x)<K.w/2&&abs(y-K.y)<K.h/2,n=G.heroes.filter(h=>!h.z&&on(h.x,h.y)).length+(s.bags||[]).filter(q=>on(...M.bg[q[0]])).length;M.wt=n;const w=has(K.flag)?1:clamp(n/K.need),k0=M.lf;M.lf+=clamp(w-M.lf,-dt*.8,dt*.8);if(floor(M.lf*6)!==floor(k0*6))sfx('creak',{n:floor(M.lf*6)});if(!has(K.flag)&&M.lf>=.99&&n>=K.need){flag(K.flag);shake(4);sfx('thunk');run(K.done)}}
 if(s.cues&&M.cue)cues(s,dt);if(s.step)s.step(dt,M);for(const m in M.hit)M.hit[m]=max(0,M.hit[m]-dt)}
/* ---------- the prompter's cues: machines struck when the play above needs them; a pair must go together ---------- */
const strikeM=id=>{const s=c3();if(!M||!s||!s.mach)return;const m=s.mach.find(m=>m.id===id);if(M.hit[id]>.4)return;M.hit[id]=1.1;sfx(m.sfx);shake(id==='thunder'?5:2);fx('dust',m.x,m.y);const c=M.cue&&s.cues[M.cue.i];if(!c||M.cue.gap>0||G.busy)return;if(!c.hit.includes(id)){emit('num',m.x,m.y-66,'Not this one','weak');M.cue.bad=1;return}if(M.cue.got[id]===undefined)emit('num',m.x,m.y-66,c.hit.length>1&&!c.hit.every(h=>h===id||M.cue.got[h]!==undefined)?'Yes! Now the other one':'Yes!','good');M.cue.got[id]=G.t};
function cues(s,dt){const q=M.cue,c=s.cues[q.i];if(!c)return;if(q.gap>0){q.gap-=dt;return}if(G.busy)return;q.t+=dt;const all=c.hit.every(h=>q.got[h]!==undefined&&G.t-q.got[h]<4);
 if(all){sfx('clap');q.i++;q.t=0;q.got={};q.bad=0;q.gap=1.5;if(q.i>=s.cues.length){M.cue=null;run(s.cueDone)}return}
 if(q.bad||q.t>c.win*2){sfx('laugh');M.oops=G.t;q.t=0;q.got={};q.bad=0;q.gap=1.3;q.miss=(q.miss||0)+1}}
MOD.event.push((k,a)=>{if(k!=='strike'||G.net==='guest')return;const s=c3(),h=G.heroes.find(h=>h.id===a[0]);if(!s||!h)return;for(const m of s.mach||[])if(near(h,m.x,m.y+8,40))strikeM(m.id);if(s.onStrike)s.onStrike(h,M)});
MOD.update.push(update);
MOD.enter.push((_,at)=>{const s=c3();G.reach=1;if(!s)return;M={t:0,safe:{},crumb:[],rg:{},sp:{},dr:{},bg:{},hit:{},lf:0,cx:0,horse:0,card:null};for(const g of s.pits||[])if(g.cloud)M.cx=g.r[0]+26;for(const r of s.rigs||[])M.rg[r.id]=done(r)?1:0;for(const l of s.lamps||[])M.sp[l.id]=[...l.at];for(const d of s.doors||[])M.dr[d.flag]=has(d.flag)?1:0;for(const q of s.bags||[])M.bg[q[0]]=[q[1],q[2]];if(s.lift&&has(s.lift.flag))M.lf=1;if(s.sync)s.sync(M,at);solids()});
G.sync.ch3=()=>c3()?M:null;G.sync.ch3.skip=['crumb','safe'];

/* ---------- the partner, when one person plays ---------- */
const clear=(x0,y0,x1,y1)=>{const n=Math.ceil(hypot(x1-x0,y1-y0)/6);for(let i=1;i<=n;i++)if(solidAt(lerp(x0,x1,i/n),lerp(y0,y1,i/n),5))return false;return true};
const go=(h,p,x,y,r=5)=>{const d=hypot(x-h.x,y-h.y);if(d>r){const k=min(1,d/12);p.x=(x-h.x)/d*k;p.y=(y-h.y)/d*k;return false}return true};
const ai=(h,o,p)=>{const s=c3();if(!s||foes().length||o.st==='down'||h.st==='down'){if(s)drop(h);return false}
 const inZ=(e,r)=>!r.zone||e.x>r.zone[0]&&e.x<r.zone[1],pull=r=>{if(h.rope!==r.id){if(go(h,p,r.x+r.dx*8,r.y+14,9))take(h,r)}else go(h,p,r.x+r.dx*(r.len+30),h.y,2);return true};
 if(M.horse){const q=o.pad||p,m=hypot(q.x,q.y)>.1;if(M.trick)p.strike=p.hit.strike=o.st==='strike'&&h.st==='free'?1:0;else if(m)go(h,p,o.x-24,o.y,3);return true}
 for(const r of s.rigs||[]){if(done(r)||r.when&&!r.when())continue;const pair=(s.rigs||[]).find(q=>q!==r&&q.flag===r.flag);
  if(o.rope===r.id){if(r.w===2)return pull(r);if(r.hold&&pair&&(M.rg[r.id]>.8||inZ(h,pair)))return pull(pair)}
  else if(r.far&&inZ(h,r)&&!inZ(o,r))return pull(r);else if(r.hold&&inZ(h,r)&&(near(o,r.x,r.y,120)||h.rope===r.id&&hypot(h.x-o.x,h.y-o.y)<260)&&!(pair&&o.rope===pair.id))return pull(r)}
 const g=(s.pits||[]).find(g=>g.cloud);if(g){const on=e=>e.x>g.r[0]&&e.x<g.r[0]+g.r[2];if(on(o)){if(on(h))return go(h,p,M.cx-16,g.cloud.y+6,4),true;if(hypot(h.x-o.x,h.y-o.y)>86){h.x=o.x-14;h.y=o.y+4;fx('dust',h.x,h.y);return true}}else if(on(h)&&(o.x>mid(g)?M.dock!==1:M.dock!==-1))return go(h,p,M.cx,g.cloud.y,6),true;else if(!on(h)&&(h.x-mid(g))*(o.x-mid(g))<0){h.x=o.x-14;h.y=o.y+4;fx('dust',h.x,h.y);return true}}
 for(const q of s.pits||[])if(!q.cloud&&!isOpen(q)&&(h.x-mid(q))*(o.x-mid(q))>0&&abs(o.x-mid(q))<q.r[2]/2+44&&o.brace){go(h,p,o.x+(o.x<mid(q)?-78:78),o.y);return true}
 for(const q of s.pits||[])if(!q.cloud&&!isOpen(q)&&(h.x-mid(q))*(o.x-mid(q))<0)return true;
 for(const l of s.lamps||[])if(o.lamp&&o.lamp!==l.id){const t=M.sp[o.lamp],d=(s.doors||[]).filter(d=>d.need>1&&!has(d.flag)&&hypot(t[0]-d.x,t[1]-d.y+20)<110)[0];if(!d){if(h.lamp)drop(h);break}if(h.lamp!==l.id){if(go(h,p,l.x,l.y+13,8)){h.lamp=l.id;h.act=()=>{};h.rt=G.t}return true}const q=M.sp[l.id];p.x=clamp((d.x-q[0])/16,-1,1);p.y=clamp((d.y-20-q[1])/16,-1,1);return true}if(h.lamp)drop(h);
 const K=s.lift;if(K&&!has(K.flag)&&abs(o.x-K.x)<K.w/2+4&&abs(o.y-K.y)<K.h/2+4)return go(h,p,K.x+(o.x>K.x?-20:20),K.y,4),true;
 const q=M.cue&&!(M.cue.gap>0)&&s.cues[M.cue.i];if(q&&q.hit.length>1){const m=q.hit.map(i=>s.mach.find(m=>m.id===i)).sort((a,b)=>hypot(o.x-b.x,o.y-b.y)-hypot(o.x-a.x,o.y-a.y))[0];if(h.y<m.y+6&&abs(h.x-m.x)<40)go(h,p,m.x+(h.x<m.x?-46:46),m.y+16);/* round the machine, not into its back */else if(go(h,p,m.x+4,m.y+14,9)&&q.hit.some(i=>i!==m.id&&M.hit[i]>.2))p.strike=p.hit.strike=1;return true}
 if(s.ai){const r=s.ai(h,o,p,M);if(r!==undefined)return r}
 if(hypot(o.x-h.x,o.y-h.y)<44||clear(h.x,h.y,o.x,o.y))return false;for(let i=M.crumb.length-1;i>=0;i--){const c=M.crumb[i];if(clear(h.x,h.y,c[0],c[1]))return!go(h,p,c[0],c[1],3)}return false};

/* ---------- ready props ---------- */
const thing=(c,x,y,o={})=>({x,y,draw:(g,X,Y)=>{const k=c();shadow(g,X,Y-1,k.width*.38,3,.45);put(g,k,X-k.width/2,Y-k.height+3)},...o});
const look=(x,y,verb,ls,o={})=>({x,y,verb,hgt:34,use:async S=>talk(S,ls),...o});
const stash=(id,n,ls)=>async(S,p)=>{await talk(S,ls);if(!has(id)){flag(id);coins(n,p.x,p.y);autosave()}};
const chest=(id,x,y,n,ls)=>({x,y,solid:[-15,-10,30,12],verb:'Open',hgt:34,when:s=>!s.flags[id],draw:(g,X,Y)=>{const c=A.trunk(has(id)?1:0);shadow(g,X,Y-1,17,4);put(g,c,X-19,Y-31)},use:async S=>{flag(id);sfx('chest');await S.wait(.3);coins(n,x,y-12);await talk(S,ls);autosave()}});
const house=(k,x,y,o={})=>({x,y,solid:[-49,-12,98,14],draw:(g,X,Y)=>{shadow(g,X,Y-1,50,4,.5);put(g,A.house(k,o),X-52,Y-115)},...(o.p||{})});
// nobody stands on top of the person they are talking to: a hero closer than that takes a step to one side
const beside=async(S,n)=>{const[a,b]=G.heroes;if(!b)return;const l=a.x<=b.x?a:b;await Promise.all(G.heroes.map(h=>{const s=h===l?-1:1,y=n.y+12;let x=n.x+s*28;for(let i=0;i<3&&G.ents.some(e=>e.k==='npc'&&!e.gone&&e!==n&&hypot(e.x-x,e.y-y)<26);i++)x+=s*14;if(hypot(h.x-n.x,h.y-n.y)>90||(h.x-n.x)*s>22||solidAt(x,y,7))return;const w=h===a?HY:NO;return S.walk(w,x,y).then(()=>S.face(w,s<0?'right':'left'))}))};
const pup=(id,x,y,ls,o={})=>({npc:id,name:A.PUP[id][0],x,y,talk:async(S,n)=>{await beside(S,n);n.said=n.said||0;const l=typeof ls==='function'?ls:ls[min(n.said,ls.length-1)];n.said++;if(typeof l==='function'){const r=l(S,n);await(typeof r==='function'?r(S,n):r)}else await talk(S,l)},draw:(g,X,Y,e)=>A.pup(g,id,X,Y,{t:e.t,dir:e.dir,flip:e.flip,pose:e.pose,slack:e.slack,len:120,talk:G.dlg&&G.dlg.w&&G.dlg.w.id===id&&G.dlg.t*42<G.dlg.text.length}),...o});
const rail=r=>({x:r.x,y:r.y,solid:[-14,-8,28,10],hgt:34,verb:'Haul',when:s=>!done(r)&&(!r.when||r.when()),use:async(S,p,h)=>{if(h.rope)drop(h);else take(h,r)},
 draw:(g,X,Y,t)=>{shadow(g,X,Y-1,15,4);put(g,A.pinrail(),X-17,Y-38);const k=M.rg&&M.rg[r.id]||0,o=round(k*40);for(const d of[-3,3]){for(let y=Y-24;y>-4;y--)rect(g,X+d,y,2,1,(y+(d<0?o:-o)+4000)%6<3?A.CV[3]:A.CV[1])}if(!done(r)&&!G.heroes.some(h=>h.rope===r.id)){halo(g,X,Y-18,16,'#e0a850',.25+.12*sin(t*3))}}});
const lampP=l=>({x:l.x,y:l.y,solid:[-7,-6,14,8],hgt:40,verb:'Aim',use:async(S,p,h)=>{if(G.heroes.some(o=>o.lamp===l.id))return;h.lamp=l.id;h.act=()=>{};h.rt=G.t},draw:(g,X,Y)=>{shadow(g,X,Y,12,4);rect(g,X-2,Y-22,4,22,P.ink);rect(g,X-1,Y-22,2,21,'#565a78');for(const d of[-1,1])line(g,X,Y-8,X+d*9,Y,'#353450',2);const q=M.sp&&M.sp[l.id]||l.at;put(g,A.lamp(),X-17,Y-42,{flip:q[0]<l.x})}});
const bagP=q=>({x:q[1],y:q[2],bag:q[0],hgt:26,verb:'Lift',when:()=>!G.heroes.some(h=>h.bag===q[0]),use:async(S,p,h)=>{if(h.bag||has(c3().lift.flag))return;h.bag=q[0];h.rt=G.t;sfx('lift')},draw:(g,X,Y,t,p)=>{if(p.hid)return;shadow(g,X,Y,9,3);put(g,A.sandbag(),X-11,Y-30)}});
/* ---------- drawing shared by all areas ---------- */
MOD.over.push((g,cx,cy)=>{const s=c3();if(!s||!M.rg)return;
 for(const r of s.rigs||[])for(const h of G.heroes)if(h.rope===r.id){const x0=r.x-cx,y0=r.y-20-cy,x1=h.x-cx-r.dx*4,y1=h.y-14-cy;for(let i=0;i<=24;i++){const u=i/24;rect(g,lerp(x0,x1,u),lerp(y0,y1,u)+sin(u*PI)*3,3,2,i%2?A.CV[3]:A.CV[1])}}
 for(const h of G.heroes)if(h.bag)put(g,A.sandbag(),h.x-cx-11,h.y-cy-64+(h.pose==='walk'?abs(sin(G.t*9))*2:0));
 for(const q of s.swings||[]){const x=swingX(q)-cx,y=q.y-cy,a=(swingX(q)-q.x)/q.amp;if(x<-60||x>W+60)continue;disc(g,x,y,10,4,dither(P.ink,.6));line(g,q.x-cx,-6,x,y-36,A.WD[1],2);line(g,q.x-cx,-6,x,y-36,A.CV[2]);put(g,A.sandbag(),x-11+a*2,y-40)}
 for(const l of s.lamps||[]){const q=M.sp[l.id];A.beam(g,l.x-cx+(q[0]<l.x?-8:8),l.y-cy-30,q[0]-cx,q[1]-cy,26,1);if(typeof LITE==='function')LITE(q[0],q[1],52,'#ffdf9a',1)}});
MOD.under.push((g,cx,cy)=>{const s=c3();if(!s)return;
 // inside the horse nobody is drawn
 if(M.horse||M.hidH){for(const h of G.heroes)h.gx=M.horse?-9999:0;G.A.noThread=M.horse?1:0;M.hidH=M.horse?1:0}
 for(const q of s.traps||[]){const u=trapU(q),X=q.x-cx,Y=q.y-cy;if(X<-90||X>W)continue;const o=u<1.7?0:u<2.4?.06+.05*abs(sin(u*40)):u<2.6?(u-2.4)/.2:u<3.2?1:1-(u-3.2)/.2;rect(g,X,Y,q.w,q.h,'#07060f');const w=round(q.w/2*(1-o));for(const d of[0,1]){const x=d?X+q.w-w:X;for(let i=0;i<w;i++)for(let j=0;j<q.h;j+=1){if(j%9===8)continue;}if(w>0){rect(g,x,Y,w,q.h,A.FL[1]);for(let j=0;j<q.h;j+=9){rect(g,x,Y+j,w,8,A.FL[u>1.7&&u<2.4?3:2]);rect(g,x,Y+j,w,1,A.FL[4])}rect(g,d?x:x+w-1,Y,1,q.h,P.ink);rect(g,d?X+q.w-3:X,Y+5,3,5,P.gold[2]);rect(g,d?X+q.w-3:X,Y+q.h-11,3,5,P.gold[2])}}for(const e of[[X-1,Y-1,q.w+2,1],[X-1,Y+q.h,q.w+2,1],[X-1,Y,1,q.h],[X+q.w,Y,1,q.h]])rect(g,...e,u>1.7?P.red[3]:P.gold[1])}});
// stage directions and prompts on a card at the top of the picture
const wrapT=(t,w)=>{const o=[];let l='';for(const q of t.split(' ')){if(l&&textW(l+' '+q)>w){o.push(l);l=q}else l=l?l+' '+q:q}if(l)o.push(l);return o};
const card=(g,t,k,head)=>{const L=wrapT(t,270),w=max(150,...L.map(l=>textW(l)))+36,h=L.length*12+24,x=round(W/2-w/2),y=8;GUIDE.low=[G.t,y+h+6];g.drawImage(memo('t3_card'+w+'_'+h,()=>layer(w,h,q=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=min(i,w-1-i,j,h-1-j);if(e<2&&hash(i>>1,j>>1,5)<.35)continue;px(q,i,j,COMBAT.art.pick(A.CV,(e<2?1.2:3.4)+noise(i/9,j/5,3)*.8-.3+(j>h-4?-.8:0)))}rect(q,8,14,w-16,1,A.CV[1])},P.ink)),x,y);
 text(g,head,W/2,y+4,{al:.5,c:'#6d2737',ol:null});L.forEach((l,i)=>text(g,l,W/2,y+18+i*12,{al:.5,c:'#2a1826',ol:null}));if(k!==undefined){rect(g,x+8,y+h-4,w-16,2,A.CV[1]);rect(g,x+8,y+h-4,round((w-16)*clamp(k)),2,'#94403f')}};
MOD.hud.push(g=>{const s=c3();if(!s||G.dlg)return;if(s.cues&&M.cue){const q=M.cue,c=s.cues[q.i];if(q.gap>0)card(g,M.oops&&G.t-M.oops<1.5?'(Laughter. They will ask again.)':'(Applause, muffled by a floor.)',undefined,'PROMPT');else if(c)card(g,c.t+(q.miss||q.t>9?' ('+c.hit.map(h=>MN[h]).join(' and ')+')':''),1-q.t/c.win/2,c.hit.length>1?'PROMPT: BOTH TOGETHER':'PROMPT')}else if(M.card)card(g,M.card,M.ck,'STAGE DIRECTION');
 if(s.hint){const h=s.hint(M);if(h)KIT.hint(g,h[0],h[1])}});
const MN={thunder:'The thunder sheet, top left',sea:'the sea crank, bottom left',wind:'the wind wheel, top right',moon:'the moon rope, bottom right'};
// a rig's own hint, for anybody standing about near it
const hintRig=()=>{const s=c3();for(const r of s.rigs||[])if(!done(r)&&(!r.when||r.when())){const h=G.heroes.find(h=>h.rope===r.id);if(h)return(r.w===2&&G.heroes.filter(h=>h.rope===r.id).length<2)?['act','Too heavy for one. Both take the rope']:['move','Walk back with the rope'];if(near(H(G.lead),r.x,r.y,60))return['act','Take the rope']}return null};
const area=(id,o)=>{const s=o.c3||(o.c3={});for(const r of s.rigs||[])if(r.w!==0)o.props.push(rail(r));for(const l of s.lamps||[])o.props.push(lampP(l));for(const q of s.bags||[])o.props.push(bagP(q));o.solids=[...(o.solids||[]),...(s.pits||[]).flatMap(pitSolids)];return AREAS[id]={ch:3,place:'The Theatre',music:'theatre',rim:'#f0b27a',ai,...o}};
return{get M(){return M},area,talk,both,fight,once,wall,thing,look,stash,chest,house,pup,beside,card,has,flag,ck,coins,near,strikeM,drop,go,hintRig,who3,H,trapU,swingX,mid,isOpen}})();
