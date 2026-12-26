// Chapter 2 machinery: lit thread and moth swarms, winding spools and silk bridges, crossing streams, villagers, area builder.
// Everything an area needs after loading is worked out from save.flags in sync().
const C2=(()=>{'use strict';
const X=ORCH,O=X.O,has=k=>!!G.save.flags[k],flag=(k,v=1)=>{G.save.flags[k]=v},here=()=>G.A&&G.A.c2;
let M={};G.sync.ch2=()=>here()?M:null;G.sync.ch2.skip=['wa','ww','snag','slip'];const LIT=()=>has('o_oil')?20:12;
const pd=(x,y,p)=>{let b=[1e9,x,y];for(let i=0;i+1<p.length;i++){const a=p[i],c=p[i+1],dx=c.x-a.x,dy=c.y-a.y,l=dx*dx+dy*dy||1,u=clamp(((x-a.x)*dx+(y-a.y)*dy)/l),qx=a.x+dx*u,qy=a.y+dy*u,d=hypot(x-qx,y-qy);if(d<b[0])b=[d,qx,qy]}return b};
const bridged=(x,y,m=0)=>(here()&&G.A.c2.reels||[]).some(r=>r.bridge&&has(r.id)&&x>r.bridge[0]-6-m&&x<r.bridge[1]+6+m&&y>r.bridge[2]-14-m&&y<r.bridge[2]+13+m);
const inStream=(x,y,pad=0)=>{for(const s of G.A.c2.streams||[]){if(s.when&&!s.when())continue;let b=1e9;for(const p of s.c){const d=abs(p[1]-y);if(d<9)b=min(b,hypot(p[0]-x,p[1]-y))}if(b<s.w+pad)return!bridged(x,y)}return false};
const streamRects=s=>{const o=[];let ly=-99;for(const p of s.c)if(abs(p[1]-ly)>=9){ly=p[1];const r=[p[0]-s.w-1,p[1]-6,s.w*2+2,12];r.stream=s;o.push(r)}return o};
/* ---------- area builder ---------- */
const far=(spec,x,y,m)=>{for(const p of spec.paths||[])for(const q of p.c)if(hypot(q[0]-x,(q[1]-y)*1.1)<(p.w||17)+m)return false;for(const p of spec.streams||[])for(const q of p.c)if(hypot(q[0]-x,q[1]-y)<p.w+m)return false;for(const c of spec.clear||[])if(hypot((x-c[0])/(c[2]+m),(y-c[1])/(c[3]+m))<1)return false;for(const c of spec.keep||[])if(abs(x-c[0])<c[2]+m*.5&&y>c[1]-c[3]-m*.4&&y<c[1]+18+m*.4)return false;return true};
const treeProp=(i,x,y)=>({x,y,solid:[-8,-7,16,9],draw:(g,a,b,t,p)=>{let hid=0;for(const h of G.heroes)if(h.y<y-2&&h.y>y-118&&abs(h.x-x)<64)hid=1;p.fa=(p.fa===undefined?1:p.fa)+((hid?.42:1)-(p.fa===undefined?1:p.fa))*.12;g.globalAlpha=p.fa;X.drawTree(g,i,a,b,t);g.globalAlpha=1}});
const sp=(c,ox,oy)=>(g,x,y)=>X.put(g,typeof c==='function'?c():c,x-ox,y-oy);
const fernP=(k,x,y,L=15,R=X.oF,n=9)=>({x,y,draw:(g,a,b)=>X.put(g,X.fern(k,k.length*3+k.charCodeAt(0),R,n,L),a-L-4,b-L-8)});
function build(id,s){
 // no tree stands in front of a person or anything you can use
 s.keep=[...(s.keep||[]),...[...(s.npcs||[]),...(s.props||[]).filter(p=>p.use),...(s.blooms||[])].map(n=>[n.x,n.y+92,40,104])];const props=[],solids=[[0,0,s.w,s.topY||74],...(s.solids||[])],r=rng(s.seed||5);
 for(const q of s.streams||[])solids.push(...streamRects(q));
 // hedges: lines of silk bushes that close the ways round
 for(const[x0,y0,x1,y1]of s.hedges||[]){const n=max(1,round(hypot(x1-x0,(y1-y0)*1.5)/27));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n)+(hash(i,x0)-.5)*6,y=lerp(y0,y1,i/n),k=floor(hash(i,y0+x0)*4);props.push({x,y,draw:(g,a,b,t)=>{X.foot(g,a,b-1,22,5);X.put(g,X.bush(k),a-28,b-43)}})}
  const hz=abs(x1-x0)>abs(y1-y0);for(let i=0;i<=n;i++)solids.push(hz?[lerp(x0,x1,i/n)-16,lerp(y0,y1,i/n)-11,32,14]:[lerp(x0,x1,i/n)-13,lerp(y0,y1,i/n)-14,26,24])}
 // trees on a loose grid wherever nothing else needs the ground, and never standing in front of a path
 if(s.trees!==0)for(let gy=0;gy<s.h/70;gy++)for(let gx=0;gx<s.w/84;gx++){const x=gx*84+20+r()*46+(gy%2)*34,y=104+gy*70+r()*30;if(y>s.h+20||x>s.w+10)continue;const open=far(s,x,y,30)&&[[0,-45],[-28,-60],[28,-60],[0,-90]].every(([a,b])=>far(s,x+a,y+b,6));if(open)props.push(treeProp(floor(r()*8),x,y));else if(far(s,x,y,20)&&r()<.5){const k=floor(r()*4);r()<.45?props.push({x,y,solid:[-17,-9,34,11],draw:(g,a,b)=>{X.foot(g,a,b-1,22,5);X.put(g,X.bush(k),a-28,b-43)}}):props.push(fernP('f'+k,x,y,14+k*2,k%2?X.oL:X.oF))}}
 for(let i=0;i<s.w*s.h/26000;i++){const x=r()*s.w,y=90+r()*(s.h-90);if(!far(s,x,y,4))continue;const k=floor(r()*4);props.push(r()<.7?fernP('g'+k,x,y,12+k*2,k%2?X.oL:X.oF):{x,y,draw:sp(X.shroom,9,14)})}
 for(const l of s.lamps||[])props.push({x:l[0],y:l[1],solid:[-4,-4,8,5],post:4,hgt:34,draw:(g,a,b,t)=>{const on=!l[2]||has(l[2]);X.foot(g,a,b,8,3);X.put(g,X.lampPost(on?1:0),a-11,b-56);if(on)X.halo(g,a,b-42,30,'#a5cf74',.75+.07*sin(t*3+l[0]))}});
 for(const b of s.blooms||[])props.push({x:b.x,y:b.y,draw:(g,x,y,t)=>{const o=M.bl&&M.bl[b.id]||0;X.foot(g,x,y,14,4);X.put(g,X.bloom(round(o*3)),x-23,y-39);if(o>.5){X.halo(g,x,y-20,38,'#c8d890',.7*o);X.swarm(g,x,y-14,round(o*9),t,b.x,17)}}});
 for(const q of s.reels||[])props.push({x:q.x,y:q.y,reel:q.id,solid:[-15,-9,30,13],post:14,hgt:18,draw:(g,x,y,t)=>{const d=has(q.id)?0:5-round(4*(M.rw&&M.rw[q.id]||0)),k=M.spin||0;X.foot(g,x,y,26,7);X.put(g,X.spool(d),x-29+(M.shk===q.id?round(sin(t*50)):0),y-56);if(!has(q.id)){const a=t*1.1;X.put(g,X.moth([0,1,2,1][floor(t*10)%4],'g'),x+cos(a)*50-3,y-14+sin(a)*26)}}});
 const A=AREAS[id]={amb:'#9a96d2',rim:'#a9c98c',music:'orchard',ch:2,place:'Moth Orchard',...s,c2:s,solids,props:[...props,...(s.props||[])],
  paint:X.ground(s),lights:[...(s.lamps||[]).map(l=>({x:l[0],y:l[1]-30,r:92,c:'#a8c878',k:.8,when:l[2],glow:0})),...(s.lights||[])],
  under:(g,cx,cy,t)=>{for(const q of s.reels||[])if(!q.noring)X.put(g,X.ring(),q.x-75-cx,q.y-50-cy);for(const q of s.reels||[])if(!has(q.id)&&M.rw&&M.rw[q.id]>.04)GUIDE.ring(g,q.x-cx,q.y-cy,46,M.rw[q.id]);for(const q of s.streams||[])X.flow(g,q,cx,cy,t);for(const q of s.reels||[])if(q.bridge){const k=M.k&&M.k[q.id]||0;if(k>0)X.bridge(g,q.bridge[0]-cx,q.bridge[1]-cx,q.bridge[2]-cy,k,t)}if(s.under2)s.under2(g,cx,cy,t);/* creatures shown while somebody talks about them, before the fight puts them there */for(const[k,x,y]of M.peek||[])FOES[k].draw(g,{k,flip:true,t,s0:0,d:1,st:'idle',vx:0,vy:0},round(x-cx),round(y-cy))},
  front:(g,cx,cy,t)=>{swarms(g,cx,cy,t);if(s.front2)s.front2(g,cx,cy,t)},
  fog:(g,cx,cy,t)=>{X.beams(g,t,[[214-cx*.12%160,34,.08],[366-cx*.12%160,52,.1]],'#6f86d8');X.veil(g,t);X.loose(g,cx,cy,t,s.moths===undefined?18:s.moths);if(M.cover>0)cover(g,cx,cy,t);if(s.fog2)s.fog2(g,cx,cy,t)}};
 return A}
/* ---------- state ---------- */
function sync(){const s=here();if(!s)return;M={lit:0,bl:{},k:{},rw:{},wa:{},cover:0,idle:0,sw:(s.swarms||[]).map(q=>{const at=has(q.id)&&(s.blooms||[]).find(b=>b.id===G.save.flags[q.id]);return{...q,hx:q.x,hy:q.y,x:at?at.x:q.x,y:at?at.y:q.y,at}})};
 for(const b of s.blooms||[])M.bl[b.id]=M.sw.some(q=>q.at===b)?1:0;for(const r of s.reels||[])M.k[r.id]=has(r.id)?1:0;
 M.glow=[0,1,2].map(()=>({x:-999,y:0,r:70,c:'#c8d880',k:0,glow:0}));relight();solidsNow(false)}
const relight=()=>{const on=l=>!l.when||(typeof l.when==='function'?l.when():has(l.when));G.lights=(G.A.lights||[]).filter(on).concat(M.glow||[])};
function solidsNow(fly){for(const r of G.solids){if(r.stream)r.off=fly||r.stream.when&&!r.stream.when()||bridged(r[0]+r[2]/2,r[1]+6,-3)||0;else if(r.curtain){const q=M.sw.find(w=>w.id===r.curtain);if(!q)continue;const open=q.at||hypot(q.x-q.hx,q.y-q.hy)>44;r.off=open||r.off&&G.heroes.some(h=>h.x>r[0]-8&&h.x<r[0]+r[2]+8&&h.y>r[1]-6&&h.y<r[1]+r[3]+6)?1:0}else if(r.gate)r.off=has(r.gate)?1:0}for(const p of G.props)if(p._s&&p.from)p._s.off=has(p.from)?0:1}
MOD.enter.push(A=>{if(A.c2){sync();if(typeof document!=='undefined'){const c=memo('c2l_'+A.id,()=>({}));G.layer=c;for(let i=0;i*W<A.w;i++)for(let j=0;j*H<A.h;j++)c[i+','+j]=c[i+','+j]||layer(W,H,q=>{q.translate(-i*W,-j*H);A.paint(q,i*W,j*H,W,H)})}}});
MOD.update.push(dt=>{const s=here();if(!s||!G.heroes[1])return;
 // a foe that leaves the ring could never be beaten
 if(G.lock)for(const f of foes()){const[x,y,w,h]=G.lock;f.x=clamp(f.x,x+12,x+w-12);f.y=clamp(f.y,y+12,y+h-10)}
 const[a,b]=G.heroes,path=G.thread.path.length?G.thread.path:[a,b];
 // a thread caught hard round a post slips over it after a moment, so nobody is ever tethered; an empty spool holds nothing
 for(const p of G.props)if(p._p&&p.reel)p._p.off=has(p.reel)?1:0;
 const R=G.thread;M.snag=R.wraps.length&&R.len>R.max-4&&!a.brace&&!b.brace&&!G.busy&&(abs(a.vx)+abs(a.vy)>20||abs(b.vx)+abs(b.vy)>20)?(M.snag||0)+dt:0;if(M.slip>0&&(M.slip-=dt)<=0)for(const p of G.posts)if(p.slip)p.off=p.slip=0;if(M.snag>.9){for(const w of R.wraps){w.post.off=1;w.post.slip=1}M.slip=1.4;M.snag=0;sfx('unwind')}
 // fire runs along the thread when it touches a burning lamp
 for(const l of s.lamps||[])if((!l[2]||has(l[2]))&&!l[3]){const d=pd(l[0],l[1],path);if(d[0]<24){if(M.lit<LIT()-1){if(M.lit<=0)sfx('ignite');M.lit=LIT()}}}
 if(s.dark!==undefined)M.lit=0;const was=M.lit;M.lit=max(0,M.lit-dt);if(was>0&&!M.lit)sfx('snuff');
 M.glow.forEach((q,i)=>{if(M.lit>0){const u=(i+.5)/3*G.thread.len;let n=0,p=path[0];for(let j=0;j+1<path.length;j++){const L=hypot(path[j+1].x-path[j].x,path[j+1].y-path[j].y);if(n+L>=u){const v=(u-n)/(L||1);p={x:lerp(path[j].x,path[j+1].x,v),y:lerp(path[j].y,path[j+1].y,v)};break}n+=L}q.x=p.x;q.y=p.y-10;q.k=.8*min(1,M.lit/3)}else q.k=0,q.x=-999});
 for(const q of M.sw){if(q.at)continue;let tx=q.hx,ty=q.hy,v=24;if(M.lit>0){const d=pd(q.x,q.y,path);if(d[0]<150){const h=G.players===1&&G.net==='off'&&G.heroes[G.lead];tx=h?h.x:d[1];ty=h?h.y:d[2];v=66;q.on=1}/* alone: to the player, not the partner trailing behind */else q.on=0}else q.on=0;const d=hypot(tx-q.x,ty-q.y);if(d>4){q.x+=(tx-q.x)/d*min(v*dt,d);q.y+=(ty-q.y)/d*min(v*dt,d)}
  for(const w of s.blooms||[])if(hypot(w.x-q.x,(w.y-q.y))<34&&!M.sw.some(z=>z.at===w)){q.at=w;flag(q.id,w.id);sfx('bloom');fx('mend',w.x,w.y-16);if(q.done)run(q.done);break}
  if(!q.at&&!q.on)for(const h of G.heroes)if(hypot(h.x-q.x,h.y-q.y)<q.r+8&&h.st==='free'){h.slow=.45;M.slow=1}}
 if(M.slow&&!M.sw.some(q=>!q.at&&!q.on&&G.heroes.some(h=>hypot(h.x-q.x,h.y-q.y)<q.r+10))){M.slow=0;for(const h of G.heroes)h.slow=1}
 for(const w of s.blooms||[]){const on=M.sw.some(q=>q.at===w)?1:0;M.bl[w.id]+=(on-M.bl[w.id])*min(1,dt*3)}
 // spools: once round, together, lets out the silk
 M.shk=null;for(const r of s.reels||[]){if(has(r.id)){M.k[r.id]=min(1,M.k[r.id]+dt/1.3);continue}const near=G.heroes.every(h=>hypot(h.x-r.x,h.y-r.y)<(r.reach||125)),g=atan2(a.y-r.y,a.x-r.x)-atan2(b.y-r.y,b.x-r.x);if(near&&M.wa[r.id]!==undefined&&!G.busy){const d=atan2(sin(g-M.wa[r.id]),cos(g-M.wa[r.id]));M.ww=M.ww||{};M.ww[r.id]=((M.ww[r.id]||0)+d)*(1-dt*.05);if(abs(d)>.004)M.shk=r.id;const k=clamp(abs(M.ww[r.id])/(TAU*.93));if(floor(k*8)>floor((M.rw[r.id]||0)*8))sfx('creak',{n:floor(k*8)});M.rw[r.id]=k;if(k>=1){flag(r.id);G.save.verbs.bind=1;sfx('unwind');shake(2);if(r.done)run(r.done)}}M.wa[r.id]=near?g:undefined}
 // silk streams: walkable only by bridge, but a slung partner sails over
 const fly=G.heroes.some(h=>h.st==='sling');solidsNow(fly);if((s.streams||[]).length)for(const h of G.heroes){if(h.st==='sling'||h.z>0)continue;if(inStream(h.x,h.y,-7)){if(h.safe){fx('dust',h.x,h.y);sfx('splash');h.x=h.safe[0];h.y=h.safe[1];h.vx=h.vy=0;emit('swept',h.id)}}else if(!inStream(h.x,h.y,7))h.safe=[h.x,h.y]}
 if(M.gloss)relight()});
/* ---------- the partner, when one person plays: stand still by a spool, wait at a bank ---------- */
{const th=AI.think;AI.think=(h,o,p,dt)=>{const s=here();if(s){if(M.hold)return true;if(o.brace&&!foes().length&&(s.streams||[]).length){const d=hypot(h.x-o.x,h.y-o.y),q=PAD[0],l=hypot(q.x,q.y);if(d<76){const ax=l>.3?-q.x/l:(h.x-o.x)/(d||1),ay=l>.3?-q.y/l:(h.y-o.y)/(d||1);const tx=o.x+ax*92-h.x,ty=o.y+ay*92-h.y,k=hypot(tx,ty)||1;p.x=tx/k;p.y=ty/k}return true}for(const r of s.reels||[])if(!has(r.id)&&hypot(o.x-r.x,o.y-r.y)<84&&hypot(h.x-r.x,h.y-r.y)<118){const d=hypot(h.x-r.x,h.y-r.y);if(d<34){p.x=(h.x-r.x)/d||1;p.y=(h.y-r.y)/d}return true}
 if(!foes().length&&(s.streams||[]).length)for(let i=1;i<9;i++)if(inStream(lerp(h.x,o.x,i/9),lerp(h.y,o.y,i/9)))return hypot(h.x-o.x,h.y-o.y)<150}return th?th(h,o,p,dt):false}}
/* ---------- drawing on top ---------- */
const swarms=(g,cx,cy,t)=>{if(!M.sw)return;for(const q of M.sw)if(!q.at&&abs(q.x-cx-W/2)<W/2+60)X.swarm(g,q.x-cx,q.y-cy,q.n||26,t,q.hx,q.r||34);
 if(M.lit>0&&G.thread.path.length){const p=G.thread.path,a=.75*min(1,M.lit/3)*(M.lit<3?.7+.3*sin(t*14):1);for(let i=0;i+1<p.length;i++){const L=hypot(p[i+1].x-p[i].x,p[i+1].y-p[i].y);for(let j=0;j<=L;j+=16){const u=j/(L||1),sl=4*u*(1-u)*6;X.halo(g,lerp(p[i].x,p[i+1].x,u)-cx,lerp(p[i].y,p[i+1].y,u)-12+sl-cy,15,'#d8c860',a);if((j+floor(t*30))%48<16)rect(g,lerp(p[i].x,p[i+1].x,u)-cx,lerp(p[i].y,p[i+1].y,u)-14+sl-cy,2,2,'#fff3b5')}}}
 if(M.land)for(const l of M.land){l.t+=.016;const e=typeof l.to==='string'?G.heroes.find(h=>h.who===l.to)||G.ents.find(n=>n.npc===l.to):l.to;if(!e)continue;const k=ease(min(1,l.t/1.1))*(1-ease(seg(l.t,l.off||1e9,(l.off||1e9)+1)));const x=e.x-cx+lerp(70,0,k)+sin(t*5)*(1-k)*18,y=e.y-cy-36-lerp(50,0,k)+cos(t*4)*(1-k)*10;X.put(g,X.bigMothS([0,1,2,3][floor(t*(k>.98?2.5:10))%4]),x-11,y-10)}};
const cover=(g,cx,cy,t)=>{for(const h of G.heroes)X.swarm(g,h.x-cx,h.y-cy-6,round(M.cover*46),t,h.i,24)};
// a moth settles on somebody; off() sends it away
const land=(to,s)=>{M.land=M.land||[];const l={to,t:0};M.land.push(l);sfx('flutter');return{off:()=>{l.off=l.t;sfx('flutter')}}};
/* ---------- villagers: hero rig with other hair, clothes and hats ---------- */
const HATS={lamp:(g,x,y)=>{rect(g,x-6,y-1,13,3,P.ink);rect(g,x-5,y,11,1,css2(O.bark[4]));rect(g,x-4,y-9,9,9,P.ink);rect(g,x-3,y-8,7,7,css2(O.glow[2]));rect(g,x-1,y-7,3,5,css2(O.glow[4]));rect(g,x-3,y-5,7,1,css2(O.glow[1]))},
 post:(g,x,y)=>{rect(g,x-7,y-1,15,3,P.ink);rect(g,x-6,y-6,13,6,P.ink);rect(g,x-5,y-5,11,4,P.night[3]);rect(g,x-5,y-5,11,1,P.night[4]);rect(g,x-1,y-4,3,2,P.gold[4])},
 chef:(g,x,y)=>{rect(g,x-6,y-7,13,8,P.ink);rect(g,x-5,y-6,11,5,P.cream[4]);rect(g,x-4,y-9,4,4,P.cream[4]);rect(g,x+1,y-9,4,4,P.cream[3]);rect(g,x-4,y-1,9,1,P.cream[2])},
 bow:(g,x,y)=>{rect(g,x-6,y-4,13,5,P.ink);rect(g,x-5,y-3,4,3,P.gold[3]);rect(g,x+2,y-3,4,3,P.gold[3]);rect(g,x-1,y-3,3,3,P.gold[2])},
 top:(g,x,y)=>{rect(g,x-8,y-1,17,3,P.ink);rect(g,x-7,y,15,1,P.plum[2]);rect(g,x-5,y-10,11,10,P.ink);rect(g,x-4,y-9,9,9,P.plum[2]);rect(g,x-4,y-9,3,9,P.plum[3]);rect(g,x-4,y-3,9,2,P.gold[3])},
 straw:(g,x,y)=>{rect(g,x-10,y-1,21,4,P.ink);rect(g,x-9,y,19,2,P.gold[3]);rect(g,x-9,y,19,1,P.gold[4]);rect(g,x-5,y-6,11,6,P.ink);rect(g,x-4,y-5,9,5,P.gold[3]);rect(g,x-4,y-2,9,1,P.teal[3])}};
const css2=c=>'#'+c.toString(16).padStart(6,'0');
// name shown, body, look, hat, height of the hat above the feet
const V={wick:['Wick','rowan',{hair:3,hairC:4,skin:3,coat:1,coatC:5,scarfC:3,acc:0},'lamp'],dot:['Dot','wren',{hair:4,hairC:4,skin:2,coat:2,coatC:4,scarfC:0,acc:0},'straw'],bram:['Bram','rowan',{hair:2,hairC:0,skin:2,coat:0,coatC:4,scarfC:6,acc:0},'post'],dov:['Dov','rowan',{hair:0,hairC:4,skin:1,coat:1,coatC:2,scarfC:3,acc:4},'top'],
 hobb:['Hobb','rowan',{hair:3,hairC:3,skin:0,coat:3,coatC:6,scarfC:6,acc:0},'chef'],odalys:['Linnet','wren',{hair:3,hairC:4,skin:1,coat:3,coatC:3,scarfC:2,acc:5}],perrin:['Perrin','rowan',{hair:4,hairC:2,skin:3,coat:0,coatC:5,scarfC:4,acc:3}],tansy:['Tansy','wren',{hair:2,hairC:3,skin:2,coat:1,coatC:0,scarfC:6,acc:0},'bow'],isolde:['Isolde','wren',{hair:1,hairC:3,skin:2,coat:0,coatC:6,scarfC:1,acc:0}],pim:['Tuck']};
const P1=id=>({name:id==='door'?'The door':V[id][0],id:id==='pim'?'kid':id,look:V[id]&&V[id][2],body:V[id]&&V[id][1]});
// whoever comes to talk stands next to the villager, not in front of them
const aside=(S,n)=>{const H=G.heroes;if(!H.some(h=>h.st!=='down'&&abs(h.x-n.x)<24&&abs(h.y-n.y)<28))return;const s0=H[G.lead].x<n.x?-1:1,ok=(x,y)=>!solidAt(x,y,7)&&!(here()&&inStream(x,y,4)),alone=(x,y)=>!G.ents.some(e=>e.k==='npc'&&e!==n&&!e.gone&&abs(e.x-x)<22&&abs(e.y-y)<26);for(const[d,s,o]of[[28,s0,1],[28,-s0,1],[23,s0],[23,-s0]]){const A=n.x+s*d,B=n.x+s*d*2,y=n.y+4;if(!ok(A,y)||!ok(B,n.y+2)||o&&!(alone(A,y)&&alone(B,y)))continue;const near=H[0].x*s<H[1].x*s?0:1;return Promise.all([S.walk(H[near].who,A,y,{dir:s<0?'right':'left'}),S.walk(H[1-near].who,B,n.y+2,{dir:s<0?'right':'left'})])}};
const asideFirst=q=>{const f=q.talk;return f?{...q,talk:async(S,n,h)=>{await aside(S,n);return f(S,n,h)}}:q};
const vill=(id,x,y,o={})=>asideFirst({npc:id,x,y,...o,draw:(g,a,b,e)=>{disc(g,a,b,7,3,dither(P.ink,.5));const t=e.pose==='walk'||e.pose==='run'?(e.f||0)*.62:e.t,q={t,dir:e.dir,flip:e.flip,pose:e.pose,bare:1,shadow:false,rim:G.A.rim};if(id==='pim'){CHARS.npc(g,'kid',a,b,q);HATS.post(g,a,b-24);return}const v=V[id];CHARS.hero(g,v[1],a,b,{...q,look:v[2]});if(v[3]){const bob=e.pose==='sit'||e.pose==='kneel'?9:0;HATS[v[3]](g,a,b-38+bob)}}});
const say=async(S,id,text,o)=>{await CH1.apart(S);return S.say(V[id]||id==='door'?P1(id):id,text,o)};
const talk=async(S,ls)=>{for(const[w,t,m]of ls)await say(S,w,t,m?{mood:m}:undefined)};
const emote=(S,w,k)=>S.emote?S.emote(w,k):S.wait(.5);
const both=(S,x,y,x2,y2,d,d2)=>Promise.all([S.walk('rowan',x,y,{dir:d}),S.walk('wren',x2,y2,{dir:d2||d})]);
const curtain=(id,x,y,w,h)=>{const r=[x,y,w,h];r.curtain=id;return r},gate=(id,x,y,w,h)=>{const r=[x,y,w,h];r.gate=id;return r};
const fk=(k,...alt)=>[k,...alt,'husk'].find(q=>FOES[q]);
if(AREAS.ch1_walk)AREAS.ch1_walk.npcs=AREAS.ch1_walk.npcs.map(n=>n.npc==='captain'||n.npc==='seller'?n:asideFirst(n));
return{build,sync,relight,land,vill,say,talk,both,emote,curtain,gate,fk,sp,fernP,treeProp,has,flag,V,P1,HATS,inStream,get M(){return M}}})();
