'use strict';
// Nine Knots core: state, input, heroes, the thread, areas, scripts, saving. Other modules hook in through MOD, AREAS, FOES, FILMS, SCRIPTS.
const AREAS={},FOES={},FILMS={},SCRIPTS={},ITEMS={},QUESTS={};
const MOD={update:[],under:[],over:[],hud:[],top:[],enter:[],event:[]}; // hook lists; hud/over/under get (g,camX,camY), top(g) draws over everything but the dialogue box, also during scripts
const STEP=1/60,NAMES=['rowan','wren'];
const newSave=()=>({v:1,ch:1,area:null,at:'start',knots:9,flags:{},inv:{},coins:0,charms:{rowan:[],wren:[]},look:{rowan:{},wren:{}},verbs:{trip:1},time:0,kept:null});
const G={mode:'title',t:0,frame:0,area:null,A:null,ents:[],heroes:[],cam:{x:0,y:0,shake:0},save:newSave(),slot:1,stop:0,slow:0,busy:0,players:1,lead:0,net:'off',lock:null,rand:rng(7),dlg:null,film:null,menu:null,thread:null,sync:{},kinds:{},fade:0,opt:{shake:1,flash:1,music:.7,sfx:.8,text:1,assist:0,hints:1}};

/* ---------- events: every visible or audible moment goes through emit, so an online partner can replay it ---------- */
const emit=(k,...a)=>{if(G.mute&&G.mute(k,a))return;for(const f of MOD.event)f(k,a)};
const sfx=(id,o)=>emit('sfx',id,o),fx=(id,x,y,o)=>emit('fx',id,x,y,o),shake=n=>emit('shake',n),music=(id,o)=>emit('music',id,o);
MOD.event.push((k,a)=>{if(k==='shake')G.cam.shake=max(G.cam.shake,a[0]*G.opt.shake)});

/* ---------- input: 2 pads of {x,y, strike,dodge,thread,act (held)} plus .hit.* (pressed this step) ---------- */
const KEYS=[{up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',strike:'KeyJ',dodge:'Space',thread:'KeyK',act:'KeyE',swap:'Tab',menu:'Escape'},{up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',strike:'Comma',dodge:'Period',thread:'Slash',act:'Enter',menu:'Escape'}];
const BTN={strike:[2,7],dodge:[0,1],thread:[5,4],act:[3],swap:[8],menu:[9]},ACTS=['strike','dodge','thread','act','swap','menu'];
const down=new Set,tapped=new Set,mkPad=()=>({x:0,y:0,hit:{},strike:0,dodge:0,thread:0,act:0,swap:0,menu:0,_q:{}}),PAD=[mkPad(),mkPad()],BOT=[null,null]; // BOT[i](pad) lets tests and AI drive
if(typeof addEventListener==='function'){addEventListener('keydown',e=>{if(/^(Arrow|Space|Tab|Slash)/.test(e.code)&&!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault();if(!e.repeat){down.add(e.code);tapped.add(e.code)}});addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>down.clear())}
function readInput(){const gp=typeof navigator!=='undefined'&&navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
 for(let i=0;i<2;i++){const p=PAD[i],was=ACTS.map(a=>p[a]);let x=0,y=0;const on={};const useK=i<G.players||i===0;
  if(useK){const k=KEYS[i],h=c=>down.has(c)||tapped.has(c);x=(h(k.right)?1:0)-(h(k.left)?1:0);y=(h(k.down)?1:0)-(h(k.up)?1:0);ACTS.forEach(a=>on[a]=k[a]&&h(k[a])?1:0)}
  // one controller: it is player 2 when two play on one screen, else player 1
  const c=G.players===2?(gp.length>1?gp[i]:i===1?gp[0]:null):i===0?gp[0]:null;
  if(c){const dx=c.axes[0]||0,dy=c.axes[1]||0;if(hypot(dx,dy)>.28){x=dx;y=dy}const b=n=>c.buttons[n]&&c.buttons[n].pressed;if(b(14))x=-1;if(b(15))x=1;if(b(12))y=-1;if(b(13))y=1;ACTS.forEach(a=>{if(BTN[a].some(b))on[a]=1})}
  const l=hypot(x,y);if(l>1){x/=l;y/=l}p.x=x;p.y=y;ACTS.forEach(a=>p[a]=on[a]||0);if(BOT[i])BOT[i](p);ACTS.forEach((a,j)=>p.hit[a]=p[a]&&!was[j]?1:0)}tapped.clear()}
const anyHit=a=>PAD[0].hit[a]||PAD[1].hit[a];

/* ---------- entities ---------- */
let _id=1;const spawn=o=>{o.id=_id++;o.vx=o.vx||0;o.vy=o.vy||0;o.z=o.z||0;o.t=0;G.ents.push(o);return o};
const mkHero=(i,x,y)=>spawn({k:'hero',who:NAMES[i],i,x,y,r:6,dir:'down',flip:false,pose:'idle',hp:100,max:100,vz:0,inv:0,st:'free',stT:0,buf:null,bufT:0,brace:0,trail:[],ko:0});
const foes=()=>G.ents.filter(e=>e.foe&&!e.dead);

/* collision: axis-separated circle against solid rects [x,y,w,h] */
const solidAt=(x,y,r)=>{const A=G.A;if(x<r||y<r||x>A.w-r||y>A.h-r)return true;for(const s of G.solids)if(!s.off&&x+r>s[0]&&x-r<s[0]+s[2]&&y+r*.6>s[1]&&y-r*.6<s[1]+s[3])return true;return false};
function move(e,dx,dy){const n=Math.ceil(max(abs(dx),abs(dy))/4)||1;let hit=0;for(let i=0;i<n;i++){const x=e.x+dx/n,y=e.y+dy/n;if(!solidAt(x,e.y,e.r))e.x=x;else{hit=1;if(abs(dy)<.02)for(const s of[-1,1])if(!solidAt(x,e.y+s*8,e.r)&&!solidAt(e.x,e.y+s*.7,e.r)){e.y+=s*.7;break}}if(!solidAt(e.x,y,e.r))e.y=y;else{hit=1;if(abs(dx)<.02)for(const s of[-1,1])if(!solidAt(e.x+s*8,y,e.r)&&!solidAt(e.x+s*.7,e.y,e.r)){e.x+=s*.7;break}}}return hit}

// a hero left inside something solid (a scene, a thrown landing, a gate that shut) could never walk again: slide to the nearest free ground
const unstick=e=>{for(let r=2;r<=80;r+=2)for(let i=0;i<16;i++){const x=cos(i*TAU/16),y=sin(i*TAU/16);if(!solidAt(e.x+x*r,e.y+y*r,e.r)){const k=min(r,3);e.x+=x*k;e.y+=y*k;return}}};

/* ---------- heroes. Numbers live in T so tuning is in one place ---------- */
const T={walk:92,run:132,accel:14,dodge:270,dodgeT:.24,dodgeCd:.42,inv:.3,buffer:.13,strike:[.22,.22,.34],lunge:[70,80,150],reach:120,max:168,pull:9,sling:430,g:900};
const faceOf=(h,x,y)=>{if(abs(x)>abs(y)*.9){h.dir='side';h.flip=x<0}else if(y)h.dir=y<0?'up':'down'};
const setSt=(h,s,t=0)=>{h.st=s;h.stT=t;h.sT=0};
function heroStep(h,p,dt){h.t+=dt;h.sT=(h.sT||0)+dt;h.inv=max(0,h.inv-dt);h.cd=max(0,(h.cd||0)-dt);h.stT-=dt;h.bufT-=dt;
 if(h.z>0||h.vz){h.z+=h.vz*dt;h.vz-=T.g*dt;if(h.z<=0){h.z=0;h.vz=0;if(h.st==='sling'){setSt(h,'land',.16);fx('dust',h.x,h.y);sfx('land');emit('landed',h.id)}}}
 if(h.st==='down'){h.vx*=.8;h.vy*=.8;h.pose='sit';return}
 if(h.act){h.act(dt);return} // a script is walking this hero
 for(const a of['strike','dodge'])if(p.hit[a]){h.buf=a;h.bufT=T.buffer}
 if(h.st!=='sling'&&solidAt(h.x,h.y,h.r))unstick(h);
 const mv=hypot(p.x,p.y)>.1,free=h.st==='free';
 if(mv&&(free||h.st==='brace'))faceOf(h,p.x,p.y),h.ax=p.x/hypot(p.x,p.y),h.ay=p.y/hypot(p.x,p.y);
 if(h.bufT>0&&!G.busy){const cancel=free||h.st==='brace'||(h.st==='strike'&&h.stT<.12);
  if(h.buf==='dodge'&&cancel&&!h.cd){h.bufT=0;setSt(h,'dodge',T.dodgeT);h.inv=T.inv;h.cd=T.dodgeCd;h.vx=(mv?p.x:h.ax||0)*T.dodge;h.vy=(mv?p.y:h.ay||1)*T.dodge;sfx('dodge',{who:h.i});fx('dust',h.x,h.y)}
  else if(h.buf==='strike'&&(free||(h.st==='strike'&&h.stT<.09))){h.bufT=0;h.combo=h.st==='strike'||h.sT<.25?((h.combo||0)+1)%3:0;setSt(h,'strike',T.strike[h.combo]);h.vx=(h.ax||0)*T.lunge[h.combo];h.vy=(h.ay||1)*T.lunge[h.combo];h.struck=[];emit('strike',h.id,h.combo);sfx('swing',{n:h.combo,who:h.i})}}
 h.brace=0;
 if(free||h.st==='brace'){if(p.thread&&!G.busy){if(h.st!=='brace')setSt(h,'brace');h.brace=1;h.vx*=.7;h.vy*=.7;h.pose='pull'}else{if(h.st==='brace')setSt(h,'free');
   const s=(G.lock||p.run||h.sT>.6&&mv?T.run:T.walk)*(h.slow||1),k=min(1,T.accel*dt);h.vx+=(p.x*s-h.vx)*k;h.vy+=(p.y*s-h.vy)*k;const v=hypot(h.vx,h.vy);h.pose=v<12?'idle':v<108?'walk':'run';if(!mv)h.sT=0;h.f=(h.f||0)+v*dt/34}}
 else{if(h.st!=='sling'){const k=h.st==='dodge'?.97:.86;h.vx*=k;h.vy*=k}h.pose={strike:'attack',dodge:'run',hurt:'hurt',land:'kneel',sling:'reach'}[h.st]||'idle';if(h.stT<=0&&h.st!=='sling')setSt(h,'free')}
 if(h.st==='sling'&&move(h,h.vx*dt,h.vy*dt)){h.vx*=-.2;h.vy*=-.2}else if(h.st!=='sling')move(h,h.vx*dt,h.vy*dt)}
const hurtHero=(h,n,fx0=0,fy0=0)=>{if(h.inv>0||h.st==='down'||h.st==='sling'||G.busy)return false;n=round(n*(G.opt.assist?.4:.75));h.hp=max(0,h.hp-n);h.inv=.8;const d=hypot(fx0,fy0)||1;h.vx=fx0/d*170;h.vy=fy0/d*170;setSt(h,'hurt',.26);G.stop=4;shake(3);sfx('hurt',{who:h.i});emit('num',h.x,h.y-34,n,'hurt');if(!h.hp){setSt(h,'down',1e9);h.ko=0;emit('down',h.id)}return true};
const revive=h=>{if(h.st!=='down')return;setSt(h,'free');h.hp=round(h.max*.4);h.inv=1.5;sfx('revive');fx('mend',h.x,h.y)};

/* ---------- the thread: one line hand to hand that wraps round posts; taut, sling, bind ---------- */
const hand=h=>({x:h.x+(h.dir==='side'?(h.flip?-6:6):h.i?-6:6),y:h.y-13-h.z});
const cross=(ax,ay,bx,by)=>ax*by-ay*bx;
function threadStep(dt){const[a,b]=G.heroes,R=G.thread;if(!a||!b)return;R.t+=dt;
 // wraps: posts are {x,y,r} on the ground. A post swept by a segment is inserted; it leaves when the bend opens again
 const P=[a,...R.wraps,b],Q=R.last||[{x:a.x,y:a.y},{x:b.x,y:b.y}];
 const out=q=>{const k=G.lock;return k&&(q.x<k[0]||q.x>k[0]+k[2]||q.y<k[1]||q.y>k[1]+k[3])}; // nobody can walk round a post outside the arena, so it cannot hold the thread
 for(const post of G.posts){if(post.off||out(post)||R.wraps.some(w=>w.post===post))continue;for(let i=0;i<P.length-1;i++){const p0=P[i],p1=P[i+1],o0=i===0?Q[0]:p0,o1=i===P.length-2?Q[1]:p1;const s=(m,n)=>cross(n.x-m.x,n.y-m.y,post.x-m.x,post.y-m.y),was=s(o0,o1),now=s(p0,p1),L=(p1.x-p0.x)**2+(p1.y-p0.y)**2,u=((post.x-p0.x)*(p1.x-p0.x)+(post.y-p0.y)*(p1.y-p0.y))/(L||1);if(was*now<0&&u>.02&&u<.98){R.wraps.splice(i,0,{x:post.x,y:post.y,post,side:Math.sign(was),born:G.t});P.splice(i+1,0,R.wraps[i]);sfx('wrap');emit('wrap',post.id||0,1);break}}}
 for(let i=R.wraps.length-1;i>=0;i--){const w=R.wraps[i];w.x=w.post.x;w.y=w.post.y;const p0=i?R.wraps[i-1]:a,p1=R.wraps[i+1]||b,ux=w.x-p0.x,uy=w.y-p0.y,vx=p1.x-w.x,vy=p1.y-w.y,q=atan2(cross(ux,uy,vx,vy),ux*vx+uy*vy)*w.side,o=w.turn||0;w.turn=q+TAU*round((o-q)/TAU);/* counted past half a turn, so walking all the way round keeps the loop */if(w.post.off||w.turn<0||out(w.post)){R.wraps.splice(i,1);emit('wrap',w.post.id||0,0)}}
 R.last=[{x:a.x,y:a.y},{x:b.x,y:b.y}];
 const N=[a,...R.wraps,b];let len=0;for(let i=0;i<N.length-1;i++)len+=hypot(N[i+1].x-N[i].x,N[i+1].y-N[i].y);R.len=len;R.path=N.map(n=>({x:n.x,y:n.y}));const mx=R.max=T.max*(G.save.flags.longThread?1.25:1)*(G.reach||1);
 const was=R.taut;R.taut=len>T.reach;R.tension=clamp((len-T.reach)/(mx-T.reach));if(R.taut&&!was)sfx('taut');
 // over the limit: the lighter side gives way. Bracing doubles your weight; a dodge or sling can haul the partner
 if(len>mx){const ov=len-mx,wa=a.brace?6:a.st==='down'?.4:1,wb=b.brace?6:b.st==='down'?.4:1,ka=wb/(wa+wb),kb=wa/(wa+wb),na=N[1],nb=N[N.length-2],pl=(h,n,k)=>{const d=hypot(n.x-h.x,n.y-h.y)||1;move(h,(n.x-h.x)/d*ov*k,(n.y-h.y)/d*ov*k)};pl(a,na,ka);pl(b,nb,kb)}
 // yank and sling: partner braces while you run at the end of a taut thread -> tap thread near full stretch launches the free one past the bracer
 // two players: caught on a plain post (no id, so no puzzle) with nobody bracing, a second's pull slips it off
 const tug=h=>h.pad&&h.st!=='brace'&&hypot(h.pad.x,h.pad.y)>.3;R.tug=(G.players===2||G.net==='host')&&!G.busy&&len>mx*.97&&a.st!=='brace'&&b.st!=='brace'&&(tug(a)||tug(b))&&R.wraps.length&&R.wraps.every(w=>!w.post.id)?(R.tug||0)+dt:0;if(R.tug>1){R.tug=0;R.wraps=[];R.last=null;sfx('unwind')}
 for(const[h,o]of[[a,b],[b,a]]){const p=h.pad;if(!p||G.busy)continue;if(h.st==='brace'&&p.hit.strike&&/* the AI partner walks at your heel, so alone you may throw from close by */len>(G.solo&&h.i===G.lead?8:40)&&o.st!=='sling'&&!(o.st==='brace'&&G.meter>=100)){const n=h===a?N[1]:N[N.length-2],m=h===a?N[N.length-2]:N[1],d=hypot(m.x-o.x,m.y-o.y)||1,k=clamp(len/mx,.45,1),over=o.st==='down'?.55:1,ang=hypot(p.x,p.y)>.3&&!R.wraps.length?atan2(p.y,p.x):null;if(o.st!=='down'){setSt(o,'sling',9);o.vz=150+120*k;const air=2*o.vz/T.g;if(ang!==null){const tx=h.x+cos(ang)*mx*.8,ty=h.y+sin(ang)*mx*.8;o.vx=(tx-o.x)/air;o.vy=(ty-o.y)/air}else{o.vx=(m.x-o.x)/d*T.sling*k;o.vy=(m.y-o.y)/d*T.sling*k}o.inv=air;o.slung=[];emit('sling',o.id,h.id);sfx('sling')}else{o.vx=(n.x-o.x)*over;move(o,(h.x-o.x)*.5,(h.y-o.y)*.5)}h.bufT=0;p.hit.strike=0}else if(h.st==='brace'&&p.hit.strike&&o.st!=='sling'&&!(o.st==='brace'&&G.meter>=100)&&!foes().length){emit('num',h.x,h.y-44,'Too close. Step apart first','weak');sfx('deny')}}
 // bind: how far the pair has gone round each foe, one full loop closes it
 for(const f of foes()){if(min(hypot(a.x-f.x,a.y-f.y),hypot(b.x-f.x,b.y-f.y))<f.r+3){f._a=undefined;continue}const ang=atan2(a.y-f.y,a.x-f.x)-atan2(b.y-f.y,b.x-f.x);if(f._a!==undefined&&len<mx*1.02&&hypot(a.x-f.x,a.y-f.y)<mx&&hypot(b.x-f.x,b.y-f.y)<mx){f.wind=(f.wind||0)+atan2(sin(ang-f._a),cos(ang-f._a));f.wind*=1-dt*.12}else f.wind=0;f._a=ang;if(abs(f.wind)>TAU*.93&&G.save.verbs.bind){f.wind=0;emit('bind',f.id);if(FOES[f.k]&&FOES[f.k].bind)FOES[f.k].bind(f);else f.bound=3.2;sfx('bind')}}}

/* ---------- partner AI for one player ---------- */
const AI={think:null};function aiPad(h,o,p,dt){p.x=p.y=0;ACTS.forEach(a=>{p.hit[a]=0;p[a]=0});if(G.busy){h.go=h.lost=0;return}
 const mvd=hypot(h.x-(h.ox0??1e9),h.y-(h.oy0??1e9)),R=G.thread,end=!G.lock&&R.len>R.max*.97,free=()=>{G.thread.wraps=[];G.thread.last=null};h.ox0=h.x;h.oy0=h.y; // really moved, not just pushing at a wall
 // the thread is at its end and the partner is pushing at something: bring them over. One who stands still does so on purpose
 if(G.A.ai&&G.A.ai(h,o,p,dt)||AI.think&&AI.think(h,o,p,dt)){if((h.hung=end&&mvd<14*dt&&hypot(p.x,p.y)>.4?(h.hung||0)+dt:0)>2){h.x=o.x;h.y=o.y;h.hung=0;free()}return}
 const d=hypot(o.x-h.x,o.y-h.y);
 // both on the same side of a post, thread round the back of it, leader pulling: it slips off. Posts with an id belong to puzzles
 if((h.hung=end&&d<=58&&R.wraps.length&&R.wraps.every(w=>!w.post.id)&&o.pad&&hypot(o.pad.x,o.pad.y)>.3?(h.hung||0)+dt:0)>1){h.hung=0;free()}
 if(d>58||h.go&&d>34){h.go=1;p.x=(o.x-h.x)/d;p.y=(o.y-h.y)/d;if(d<92){p.x*=.72;p.y*=.72}}else h.go=0;
h.stuck=h.go&&mvd<14*dt?(h.stuck||0)+dt:0;if(h.stuck>.3){h.side=-(h.side||-1);h.slide=.55;h.stuck=0}if(h.slide>0&&h.go){h.slide-=dt;[p.x,p.y]=[-p.y*h.side+p.x*.2,p.x*h.side+p.y*.2]}
 if(h.go&&!G.lock&&(d>T.max*.9||G.thread.len>T.max*.97)){if((h.lost=(h.lost||0)+dt)>2){h.x=o.x;h.y=o.y;h.lost=0;G.thread.wraps=[];G.thread.last=null}}else h.lost=0}

/* ---------- areas ---------- */
function openArea(id,at='start'){const A=AREAS[id];if(!A)throw Error('no area '+id);emit('area',id,at);G.area=id;G.A=A;A.id=id;G.ents=[];G.lock=G.camTo=null;/* a shot set in the last area must not hold the camera in this one */G.solids=(A.solids||[]).slice();G.posts=(A.posts||[]).slice();G.props=(A.props||[]).slice();G.lights=(A.lights||[]).slice();G.trig=(A.triggers||[]).filter(q=>(q.done=0,!(q.id&&G.save.flags[q.id])));
 for(const p of G.props){if(p.solid){const s=[p.x+p.solid[0],p.y+p.solid[1],p.solid[2],p.solid[3]];p._s=s;G.solids.push(s)}if(p.post){p._p={x:p.x,y:p.y,r:p.post,id:p.id};G.posts.push(p._p)}}
 const s=(A.spawns||{})[at]||(A.spawns||{}).start||[60,60];G.heroes=[mkHero(0,s[0]-10,s[1]),mkHero(1,s[0]+10,s[1]+2)];G.thread={wraps:[],t:0,len:0,taut:false,path:[],tension:0};
 for(const n of A.npcs||[])if(!n.when||n.when(G.save))spawn({k:'npc',r:6,dir:'down',pose:'idle',home:[n.x,n.y],...n});for(const f of A.foes||[])if(!f.when||f.when(G.save))spawnFoe(f.k,f.x,f.y,f);
 G.save.area=id;G.save.at=at;G.save.ch=A.ch||G.save.ch;G.layer=null;snapCam();warm();if(A.music)music(A.music);MOD.enter.forEach(f=>f(A,at));autosave();if(A.enter&&G.net!=='guest')run(A.enter)}
const spawnFoe=(k,x,y,o={})=>{const F=FOES[k];if(!F)throw Error('no foe '+k);const e=spawn({hp:F.hp,max:F.hp,r:F.r||8,st:'idle',stT:0,flip:false,...o,k,foe:1,x,y});if(F.init)F.init(e);return e};
const goto=async(id,at)=>{G.busy++;await fadeTo(1,.28);openArea(id,at);await fadeTo(0,.32);G.busy--};
const camTarget=()=>{const f=G.camTo;if(f)return[f.x,f.y];const[a,b]=G.heroes;if(!a)return[W/2,H/2];const k=G.players===1&&G.net==='off'?.72:.5,l=G.heroes[G.lead],o=G.heroes[1-G.lead];return[l.x*k+o.x*(1-k),l.y*k+o.y*(1-k)-8+(G.A.camDy||0)]};
const camClamp=c=>{c.x=G.A.w<W?(G.A.w-W)/2:clamp(c.x,0,G.A.w-W);c.y=G.A.h<H?(G.A.h-H)/2:clamp(c.y,0,G.A.h-H)};
const snapCam=()=>{const[x,y]=camTarget();G.cam.x=x-W/2;G.cam.y=y-H/2;camClamp(G.cam)};

/* ---------- scripts: async functions that get S. Everything waits on game time, never on wall time ---------- */
const waits=[];const until=f=>new Promise(r=>waits.push([f,r])),wait=s=>{let t=0;return until(()=>(t+=STEP)>=s||G.skip)};
// a new area's screens are drawn once out of sight, nearest first, while the picture is black (at most a second or so, the rest behind speech): the first real look must not stutter
let warmL=[],warmC=null,warmT=0;const warm=()=>{const c=G.cam;warmL=[];warmT=0;if(typeof document==='undefined')return;for(let y=0;y<G.A.h;y+=H)for(let x=0;x<G.A.w;x+=W)warmL.push([clamp(x,0,max(0,G.A.w-W)),clamp(y,0,max(0,G.A.h-H))]);warmL.sort((a,b)=>hypot(b[0]-c.x,b[1]-c.y)-hypot(a[0]-c.x,a[1]-c.y))};
const warmStep=()=>{const t=performance.now();while(warmL.length&&G.A&&performance.now()-t<12){const[x,y]=warmL.pop(),c=G.cam,o=[c.x,c.y];c.x=x;c.y=y;try{drawWorld(warmC||(warmC=ctx(mk(W,H))))}catch(e){console.error('warm',e)}finally{c.x=o[0];c.y=o[1]}}warmT+=performance.now()-t;return warmL.length};
const fadeTo=(v,s)=>until(()=>{if(G.fade>=1&&v<1&&warmL.length&&warmT<1100){warmStep();return false}const d=STEP/s;G.fade=v>G.fade?min(v,G.fade+d):max(v,G.fade-d);return G.fade===v});
// G.runs: scripts under way. A save made in the middle of one would keep its first flags and lose the rest
const run=async f=>{G.busy++;G.runs=(G.runs||0)+1;try{await f(S)}catch(e){console.error('script',e);G.err=e}finally{G.busy--;G.runs=max(0,G.runs-1)}};
const who=w=>w===undefined?null:typeof w==='object'?w:G.heroes.find(h=>h.who===w)||G.ents.find(e=>e.id===w||e.k==='npc'&&(e.npc===w));
const S={wait,until,fade:fadeTo,sfx,music,shake,fx,goto,
 flag:(k,v=1)=>{G.save.flags[k]=v},has:k=>!!G.save.flags[k],
 say:(w,text,o={})=>{G.dlg={w,text:named(text),t:0,...o};emit('say',w,text,o);return until(()=>!G.dlg)},
 choose:(w,text,opts)=>{G.dlg={w,text:named(text),t:0,opts:opts.map(named),sel:0};emit('say',w,text,{opts});return until(()=>!G.dlg).then(()=>G.pick)},
 walk:(w,x,y,o={})=>{const e=who(w),sp=o.run?T.run:o.v||T.walk*.8;let n=0;return new Promise(r=>{const step=dt=>{const dx=x-e.x,dy=y-e.y,d=hypot(dx,dy);n+=dt;if(d<sp*dt*1.5||n>12||G.skip){e.x=x;e.y=y;e.pose='idle';e.vx=e.vy=0;e.act=null;if(o.dir)S.face(w,o.dir);r();return}faceOf(e,dx,dy);e.ax=dx/d;e.ay=dy/d;e.pose=o.run?'run':'walk';e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;e.f=(e.f||0)+sp*dt/34;e.t+=dt};e.act=step})},
 face:(w,d)=>{const e=who(w);if(!e)return;/* a strike goes the way a scene left them looking */e.ax=d==='left'?-1:d==='right'?1:0;e.ay=d==='up'?-1:d==='down'?1:0;if(d==='left'||d==='right'){e.dir='side';e.flip=d==='left'}else e.dir=d},pose:(w,p)=>{const e=who(w);if(e){e.pose=p;e.act=p==='idle'?null:dt=>{e.t+=dt}}},
 cam:(x,y,s=1)=>{G.camTo=x===null?null:{x,y};return wait(s)},give:(k,n=1)=>{G.save.inv[k]=(G.save.inv[k]||0)+n;emit('got',k,n);sfx('got')},
 film:id=>{const f=FILMS[id];if(!f)throw Error('no film '+id);G.film={id,t:0,f};G.mode='film';emit('film',id);return until(()=>!G.film).then(()=>{G.mode='play'})},
 fight:(list,o={})=>{G.lock=o.box||[0,0,G.A.w,G.A.h];G.busy--;const es=list.map(f=>spawnFoe(f.k,f.x,f.y,f));emit('lock',G.lock);if(o.music)music(o.music);return until(()=>es.every(e=>e.dead)).then(()=>{G.busy++;G.lock=null;emit('lock',null);if(o.music&&G.A.music)music(G.A.music)})},
 free:f=>{G.busy--;return until(f).then(()=>{G.busy++})}, // let the players move until f() is true
 knot:()=>{G.save.knots--;emit('knot',G.save.knots)}};
/* ---------- interaction, triggers, dialogue ---------- */
const target=h=>{let b=null,m=26;for(const e of[...G.ents.filter(e=>e.k==='npc'&&e.talk),...G.props.filter(p=>p.use&&(!p.when||p.when(G.save)))]){const d=hypot(e.x-h.x,(e.y-h.y)*1.2);if(d<m){m=d;b=e}}return b};
function playStep(dt){if(!G.A)return;G.save.time+=dt;
 for(const h of G.heroes){const o=G.heroes[1-h.i],ai=G.net==='off'&&G.players===1&&h.i!==G.lead,p=ai?PAD[1]:G.players===1&&G.net==='off'?PAD[0]:PAD[h.i];if(ai)aiPad(h,o,p,dt);const q=G.busy?{x:0,y:0,hit:{}}:p;
  h.pad=p;if(h.st==='down'){if(o.st!=='down'&&hypot(o.x-h.x,o.y-h.y)<24&&!G.busy)h.ko+=dt;else h.ko=max(0,h.ko-dt);if(h.ko>1.1)revive(h)}heroStep(h,q,dt);h.near=G.busy||ai?null:target(h);
  if(h.near&&q.hit.act){const n=h.near;if(n.k==='npc'&&n.face!==0)faceOf(n,h.x-n.x,h.y-n.y);sfx('act');if(n.now)n.use();/* no script, so two players may press in the same instant */else run(s=>(n.talk||n.use)(s,n,h))}}
 if(G.net==='off'&&G.players===1){PAD[1].hit.thread=0;if(PAD[0].hit.swap&&!G.busy){G.lead=1-G.lead;sfx('swap');emit('swap',G.lead)}}
 G.solo=G.net==='off'&&G.players===1;threadStep(dt);
 for(const e of G.ents){if(e.k==='npc'){e.t+=dt;if(e.act)e.act(dt);else if(e.step)e.step(e,dt)}else if(e.foe)foeStep(e,dt)}
 G.ents=G.ents.filter(e=>!e.gone);for(const f of MOD.update){f(dt);if(!G.A)return}
 if(!G.busy)for(const q of G.trig)if(!q.done&&(!q.when||q.when(G.save))&&G.heroes.some(h=>h.st!=='down'&&(q.both?1:1)&&h.x>q.x&&h.x<q.x+q.w&&h.y>q.y&&h.y<q.y+q.h)&&(!q.both||G.heroes.every(h=>h.x>q.x&&h.x<q.x+q.w&&h.y>q.y&&h.y<q.y+q.h))){if(q.once!==false){q.done=1;if(q.id)G.save.flags[q.id]=1}run(q.run);break}
 if(!G.busy&&!G.lock)for(const x of G.A.exits||[])if((!x.when||x.when(G.save))&&G.heroes.some(h=>(!G.solo||h.i===G.lead)&&h.x>x.x&&h.x<x.x+x.w&&h.y>x.y&&h.y<x.y+x.h)){goto(x.to,x.at);break}
 if(G.heroes.length&&G.heroes.every(h=>h.st==='down')&&!G.busy)run(async s=>{await s.wait(1);await s.fade(1,.6);G.save.flags._falls=(G.save.flags._falls||0)+1;G.runs=1;openArea(G.area,G.save.at);G.waitsLost=1;await s.fade(0,.4)});
 const[x,y]=camTarget(),c=G.cam,k=1-Math.pow(.0016,dt);c.x+=(x-W/2-c.x)*k;c.y+=(y-H/2-c.y)*k;camClamp(c)}
// foes: FOES[k]={hp,r,draw(g,e,x,y),step(e,dt),bind?(e),die?(e)}; combat.js replaces foeStep's hook with stagger, bound, knockback
let foeStep=(e,dt)=>{e.t+=dt;if(e.dead)return;const F=FOES[e.k];if(e.bound>0){e.bound-=dt;return}if(F.step)F.step(e,dt)};
const setFoeStep=f=>{foeStep=f};
function dlgStep(dt){const d=G.dlg;d.t+=dt*G.opt.text;const n=d.text.length,full=d.t*42>=n;if(d.opts&&full){const m=PAD[0].y||PAD[1].y;if(m&&!d.mv){d.sel=(d.sel+(m>0?1:-1)+d.opts.length)%d.opts.length;sfx('move')}d.mv=!!m}
 if((anyHit('act')||anyHit('strike')||anyHit('dodge')||G.skip)&&d.t>.08){if(!full&&!G.skip)d.t=n/42+1;else{G.pick=d.opts?d.sel:0;G.dlg=null;emit('said',G.pick)}}}
// a press during a frozen picture counts as soon as the picture moves again
const LATE=[{},{}],keepHits=()=>PAD.forEach((p,i)=>{for(const a of['strike','dodge','thread','act'])if(p.hit[a]&&!G.dlg&&!G.busy)LATE[i][a]=1});
function step(){G.frame++;G.t+=STEP;readInput();if(typeof NET!=='undefined'&&NET.tick())return;if(G.mode==='menu'||G.mode==='title'){const m=G.mode;MENU.step(STEP);return m==='menu'&&G.mode===m?0:pump()}
 if(G.film){const t0=G.film.t;G.film.t+=STEP;if(G.net!=='guest')for(const c of G.film.f.cues||[])if(c[0]>=t0&&c[0]<G.film.t)emit(...c.slice(1));if(anyHit('menu'))G.film.skip=(G.film.skip||0)+1;if(G.film.t>=G.film.f.dur||G.film.skip>1||G.skip){G.film=null;emit('filmEnd')}return pump()}
 if(anyHit('menu')&&!G.dlg&&G.mode==='play'){MENU.open('pause');return}
 if(G.dlg){dlgStep(STEP);if(warmL.length&&G.frame%10===0)warmStep()}if(G.stop>0){G.stop--;keepHits();return pump()}if(G.slow>0){G.slow-=STEP;if(G.frame%3){keepHits();return pump()}}
 if(G.mode==='play'&&G.A){PAD.forEach((p,i)=>{for(const a in LATE[i])if(!p.hit[a])p.hit[a]=1;LATE[i]={}});playStep(STEP)}G.cam.shake=max(0,G.cam.shake-STEP*14);pump()}
const pump=()=>{for(let i=waits.length-1;i>=0;i--)if(waits[i][0]()){const r=waits[i][1];waits.splice(i,1);r()}};

/* ---------- saving ---------- */
const KEY=n=>'nineknots-open:'+n,saveGame=()=>{try{localStorage.setItem(KEY(G.slot),JSON.stringify({...G.save,when:Date.now()}));emit('saved');return true}catch(e){return false}},readSave=n=>{try{const s=JSON.parse(localStorage.getItem(KEY(n)));return s&&s.v===1?{...newSave(),...s}:null}catch(e){return null}};
const autosave=()=>{if(G.net!=='guest'&&!G.test)saveGame()};
const newGame=(slot=1)=>{G.slot=slot;G.save=newSave();G.mode='play';G.lead=0;run(SCRIPTS.begin||(async()=>openArea(Object.keys(AREAS)[0])))};
const loadGame=slot=>{const s=readSave(slot);if(!s)return false;G.slot=slot;G.save=s;G.mode='play';openArea(s.area,s.at);return true};
let MENU={step(){},draw(){},open(){}};const setMenu=m=>{MENU=m};

/* ---------- drawing the world ---------- */
const drawHero=(g,h,cx,cy)=>{const x=round(h.x-cx)+(h.gx||0),y=round(h.y-cy)+(h.gy||0);if(h.inv>0&&h.st!=='sling'&&h.st!=='dodge'&&G.frame%8<3)return;if(G.A.hero&&G.A.hero(g,h,x,y))return;disc(g,x,y,8-min(4,h.z/14),3,dither(P.ink,.55));CHARS.hero(g,h.who,x,y-round(h.z),{pose:h.pose,dir:h.dir,flip:h.flip,t:h.pose==='walk'||h.pose==='run'?(h.f||0)*.62:h.pose==='attack'?h.sT:h.t,look:G.save.look[h.who],rim:G.A.rim})};
// where the thread meets a post, and the turns it takes round it. Each full time round lies a little lower on the post, so they can be counted
const coilEnds=(w,n,p,q)=>{const r=max(7,(w.post&&w.post.r||4)+3),s=w.side||1,a0=atan2((n.y-p.y)*2,n.x-p.x),b=atan2((q.y-n.y)*2,q.x-n.x);let d=(b-a0)*s;d=((d%TAU)+TAU)%TAU;const full=max(0,round(((w.turn||0)-d)/TAU)),turn=d+full*TAU,pt=u=>{const a=a0+s*u;return{x:n.x+s*r*sin(a),y:n.y-s*r*.42*cos(a)+u/TAU*4-turn/TAU*2,back:s*cos(a)>.12}};return[pt(0),pt(turn),{pt,turn,r,n,t:w.born}]};
const coil=(g,c,cx,cy)=>{const k=max(6,Math.ceil(c.turn*c.r*1.4));for(const back of[1,0])for(let i=0;i<=k;i++){const q=c.pt(c.turn*i/k);if((q.back?1:0)!==back)continue;const x=round(q.x-cx),y=round(q.y-cy);if(back){if(abs(q.x-c.n.x)>c.r*.72)rect(g,x-1,y,2,2,P.red[1]);continue}rect(g,x-1,y-1,3,5,P.ink);rect(g,x-1,y,3,3,P.red[2]);rect(g,x-1,y,3,1,(i+floor(G.t*20))%18<3?P.cream[4]:P.red[4]);px(g,x,y+1,P.red[3])}
 const u=(G.t-(c.t||-9))/.6;if(u>=0&&u<1){const R=c.r+u*16;for(let a=0;a<TAU;a+=.16)px(g,c.n.x-cx+cos(a)*R,c.n.y-cy+sin(a)*R*.5,P.red[u<.5?5:3])}};
function drawWorld(g){const A=G.A,s=G.cam.shake,cx=round(G.cam.x+(s?(hash(G.frame,1)-.5)*s*2:0)),cy=round(G.cam.y+(s?(hash(G.frame,2)-.5)*s*2:0));
 g.fillStyle=P.ink;g.fillRect(0,0,W,H);if(A.back)A.back(g,cx,cy,G.t);
 if(!G.layer){G.layer={};}for(let i=floor(cx/W);i<=floor((cx+W-1)/W);i++)for(let j=floor(cy/H);j<=floor((cy+H-1)/H);j++){if(i<0||j<0||i*W>=A.w||j*H>=A.h)continue;const k=i+','+j;const c=G.layer[k]||(G.layer[k]=layer(W,H,q=>{q.translate(-i*W,-j*H);A.paint(q,i*W,j*H,W,H)}));g.drawImage(c,i*W-cx,j*H-cy)}
 if(A.under)A.under(g,cx,cy,G.t);for(const f of MOD.under)f(g,cx,cy);
 const L=[];for(const p of G.props)if(p.draw&&(!p.hide||!p.hide())&&p.x-cx>-140&&p.x-cx<W+140&&p.y-cy>-30&&p.y-cy<H+220)L.push([p.y+(p.sort||0),()=>p.draw(g,round(p.x-cx),round(p.y-cy),G.t,p)]);
 for(const e of G.ents)L.push([e.y,()=>{if(e.k==='hero')drawHero(g,e,cx,cy);else if(e.k==='npc'){const x=round(e.x-cx)+(e.gx||0),y=round(e.y-cy)+(e.gy||0);if(e.draw)e.draw(g,x,y,e);else{disc(g,x,y,7,3,dither(P.ink,.5));CHARS.npc(g,e.npc,x,y,{t:e.pose==='walk'?(e.f||0)*.62:e.t,dir:e.dir,flip:e.flip,pose:e.pose})}}else if(e.foe)FOES[e.k].draw(g,e,round(e.x-cx),round(e.y-cy-e.z));else if(e.draw)e.draw(g,round(e.x-cx),round(e.y-cy-e.z),e)}]);
 L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
 if(G.heroes[1]&&!A.noThread){const R=G.thread,ha=hand(G.heroes[0]),hb=hand(G.heroes[1]),N=[ha,...R.wraps.map(w=>({x:w.x,y:w.y-(w.post.hgt||12)})),hb],sl=(R.max||T.max)-R.len;const E=N.map((n,i)=>{const w=R.wraps[i-1];return w&&i<N.length-1?coilEnds(w,n,N[i-1],N[i+1]):[n,n]});for(let i=0;i<N.length-1;i++)thread(g,E[i][1].x-cx,E[i][1].y-cy,E[i+1][0].x-cx,E[i+1][0].y-cy,G.t,clamp(sl*.13/(N.length-1),0,15),{hum:R.taut?1:0});for(let i=1;i<N.length-1;i++)coil(g,E[i][2],cx,cy)}
 for(const f of MOD.over)f(g,cx,cy);if(A.front)A.front(g,cx,cy,G.t);g=LIGHT(g,cx,cy)||g;if(A.fog)A.fog(g,cx,cy,G.t);
 for(const h of G.heroes)if(h.near&&!G.busy){const n=h.near;prompt(g,n.x-cx,n.y-cy-(n.hgt||44)-(h.i&&G.heroes[0].near===n?15:0),n.verb||(n.k==='npc'?'Talk':'Look'),h.i)}return g}
let LIGHT=(g,cx,cy)=>{const A=G.A;if(A.amb)lit(g,A.amb,G.lights.filter(l=>abs(l.x-cx-W/2)<W/2+l.r&&abs(l.y-cy-H/2)<H/2+l.r).map(l=>({...l,x:l.x-cx,y:l.y-cy})).concat(G.heroes.map(h=>({x:h.x-cx,y:h.y-cy-12,r:58,c:'#8a7a90',k:.55}))));for(const l of G.lights)if(l.glow!==0&&abs(l.x-cx-W/2)<W/2+40&&abs(l.y-cy-H/2)<H/2+40)glow(g,l.x-cx,l.y-cy,l.r*.3,l.c,.4)};const setLight=f=>{LIGHT=f};
let prompt=(g,x,y,s,i)=>{const k=GUIDE.keyLab(i&&G.players===2?1:0,'act'),q=textW(k)+4,w=textW(s)+q+10;rect(g,x-w/2,y-7,w,14,P.ink);text(g,s,x-w/2+5+q,y-4);text(g,k,x-w/2+5,y-4,{c:P.gold[4]})};const setPrompt=f=>{prompt=f};
let drawDlg=g=>{const d=G.dlg;rect(g,20,H-66,W-40,56,P.ink);text(g,d.text.slice(0,floor(d.t*42)),32,H-52);if(d.opts)d.opts.forEach((o,i)=>text(g,(i===d.sel?'> ':'  ')+o,40,H-38+i*10,{c:i===d.sel?P.gold[4]:P.cream[3]}))};const setDlg=f=>{drawDlg=f};
function draw(g){g.globalAlpha=1;g.globalCompositeOperation='source-over';if(G.film)G.film.f.draw(g,min(G.film.t,G.film.f.dur-.001));else if(G.mode==='title')MENU.draw(g);else if(G.A){g=drawWorld(g);if(!G.busy||G.lock)for(const f of MOD.hud)f(g,G.cam.x,G.cam.y);for(const f of MOD.top)f(g);if(G.dlg)drawDlg(g);if(G.mode==='menu')MENU.draw(g)}
 if(G.fade>0){g.fillStyle=G.fade>=1?P.ink:dither(P.ink,G.fade);g.fillRect(0,0,W,H)}if(typeof NET!=='undefined')NET.draw(g)}
const start=cv=>{const g=ctx(cv);let last=0,acc=0;const loop=now=>{requestAnimationFrame(loop);acc=min(.1,acc+(now-last)/1000);last=now;while(acc>=STEP){step();acc-=STEP}if(typeof PRESENT==='function')PRESENT(draw);else draw(g)};requestAnimationFrame(loop)};
