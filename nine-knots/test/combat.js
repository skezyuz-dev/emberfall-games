const assert=require('assert'),E=require('./env')(['src/combat.js'],'COMBAT,PAD');const{G,AREAS,FOES,BOT,step,openArea,T,hypot,COMBAT:C,spawnFoe,MOD,S,run}=E;
AREAS.a={w:900,h:600,spawns:{start:[200,300]},paint(){}};FOES.dummy={name:'Dummy',hp:200,r:8,touch:0,step(){}};
let ran=0;FOES.biter={name:'Biter',hp:60,r:8,touch:8,brain:{gap:[.1,.2],idle(){},attacks:[{id:'a',*run(e){ran++;const q=C.tele({k:'circle',x:e.x,y:e.y,r:40,t:.1,dmg:10,by:e.id});assert(q.t>=.5);yield q}}]}};
FOES.big={name:'Big',hp:300,r:14,touch:0,boss:1,heavy:2,step(){},*half(e){yield .5;e.halfDone=1}};
const tape=[];MOD.event.push((k,a)=>tape.push(JSON.stringify([k,...a])));const seen=[];MOD.event.push((k,a)=>{assert.deepEqual(JSON.parse(JSON.stringify(a.filter(v=>v!==undefined))),a.filter(v=>v!==undefined),'plain args '+k);seen.push(k)});
const pad=a=>p=>{p.x=a.x||0;p.y=a.y||0;for(const k of['strike','dodge','thread','act'])p[k]=a[k]?1:0};const go=(n,a={},b={})=>{BOT[0]=pad(a);BOT[1]=pad(b);for(let i=0;i<n;i++)step()};
const fresh=()=>{openArea('a');G.lock=null;G.meter=G.slow=G.stop=0;go(1);return G.heroes};const put=(h,x,y)=>{h.x=x;h.y=y;h.hp=100;h.inv=0};
(async()=>{G.mode='play';G.players=2;G.test=1;
let[h,o]=fresh();h.ax=1;h.ay=0;let f=spawnFoe('dummy',h.x+28,h.y);go(1,{strike:1});go(20);assert(f.hp<200,'strike hurts');assert(f.x>h.x+28,'knocked back');
[h,o]=fresh();f=spawnFoe('dummy',h.x-40,h.y);h.ax=1;h.ay=0;go(1,{strike:1});go(20);assert.equal(f.hp,200,'no hit behind');
// taut thread sweeping sideways trips
[h,o]=fresh();put(h,200,200);put(o,340,200);f=spawnFoe('dummy',270,225);go(60,{y:1},{y:1});assert(f.hp<200&&f.tripT!==undefined,'tripped');
[h,o]=fresh();put(h,200,200);put(o,260,200);f=spawnFoe('dummy',230,225);go(60,{y:1},{y:1});assert.equal(f.hp,200,'slack thread does nothing');
// sling through a foe
[h,o]=fresh();put(h,200,300);put(o,320,300);f=spawnFoe('dummy',235,300);go(3,{thread:1});go(1,{thread:1,strike:1});go(50);assert(f.hp<=176,'sling hits');
// finisher on a bound foe needs both
[h,o]=fresh();f=spawnFoe('dummy',300,300);put(h,274,300);put(o,330,300);f.bound=3;h.ax=1;h.ay=0;o.ax=-1;o.ay=0;go(1,{strike:1},{strike:1});go(12);assert(f.hp<=200-48,'finisher '+f.hp);assert(G.meter>=20);
// spark
[h,o]=fresh();put(h,200,300);put(o,330,300);f=spawnFoe('dummy',265,302);go(3,{thread:1});go(1,{thread:1,act:1});go(40,{thread:1});assert.equal(f.hp,200,'locked verb');G.save.verbs.spark=1;go(1,{thread:1,act:1});go(40,{thread:1});assert(f.hp<200,'spark');
// telegraphs: hurt inside, not outside, dodge is perfect, stagger cancels
[h,o]=fresh();put(h,200,300);put(o,300,300);C.tele({k:'circle',x:200,y:300,r:30,t:.5,dmg:20});go(29);assert.equal(h.hp,100,'not early');go(6);assert.equal(h.hp,85);assert.equal(o.hp,100);
[h,o]=fresh();put(h,200,300);C.tele({k:'line',x:150,y:300,a:0,len:300,w:20,t:.5,dmg:20});go(24);go(1,{dodge:1});go(12);assert.equal(h.hp,100);assert(G.meter>=14,'perfect dodge');
[h,o]=fresh();put(h,200,300);put(o,260,300);C.tele({k:'ring',x:200,y:300,r0:40,r:120,t:.5,dmg:20});go(40);assert.equal(h.hp,100);assert.equal(o.hp,85,'ring');
[h,o]=fresh();f=spawnFoe('biter',240,300);f.awake=1;for(let i=0;i<120&&!C.live.length;i++)go(1);assert(ran&&C.live.length,'attacks');C.stagger(f,1);go(2);assert.equal(C.live.length,0,'cancelled');
// shots can be cut, and hurt
[h,o]=fresh();put(h,200,300);put(o,200,360);h.ax=1;h.ay=0;C.shoot({x:300,y:300,vx:-200,vy:0,dmg:9,life:3});go(40);assert.equal(h.hp,93);
[h,o]=fresh();put(h,200,300);put(o,200,360);h.ax=1;h.ay=0;C.shoot({x:290,y:300,vx:-200,vy:0,dmg:9,life:3});go(14);go(1,{strike:1});go(30);assert.equal(h.hp,100,'cut');
// duo super
[h,o]=fresh();put(h,200,300);put(o,300,300);f=spawnFoe('dummy',250,340);G.meter=100;go(4,{thread:1},{thread:1});go(1,{thread:1,strike:1},{thread:1,strike:1});go(260,{thread:1},{thread:1});assert(f.hp<=200-9*14,'super '+f.hp);assert(G.meter<30);
// a foe cannot leave the fence; a boss camera gives way to one the chapter has set, and lets go afterwards
[h,o]=fresh();G.lock=[100,200,200,200];f=spawnFoe('dummy',600,300);go(1);assert(f.x<=300,'fenced in');G.lock=null;
[h,o]=fresh();f=spawnFoe('big',300,300);G.camTo={x:5,y:6};go(2);assert.equal(G.camTo.x,5,'chapter camera');G.camTo=null;go(2);assert(G.camTo,'boss camera');f.dead=1;go(2);assert(!G.camTo,'camera let go');
// boss: half phase, slow death, script resolves; coins arrive
[h,o]=fresh();let won=0;run(async S=>{await C.boss(S,{k:'big',x:260,y:300});won=1});for(let i=0;i<200;i++){go(1);await null}const b=G.ents.find(e=>e.k==='big');assert(b,'boss there');C.hit(b,160);go(12);assert(b.ph&&b.inv>0);go(60);assert(b.halfDone&&!(b.inv>0));C.hit(b,999);go(30);assert(!b.dead&&b.dying);for(let i=0;i<500;i++){go(1);await null}assert(b.dead&&won&&!G.lock&&!G.busy,'won');assert(seen.includes('bossEnd'));assert(G.save.coins>0,'buttons');
[h,o]=fresh();let w=0;run(async S=>{await C.waves(S,[[{k:'dummy',x:300,y:300}],[{k:'dummy',x:300,y:320}]],{box:[100,200,300,200]});w=1});for(let i=0;i<400&&!w;i++){go(1,{x:-1},{x:-1});for(const e of E.foes())C.hit(e,99);await null;await null}for(let i=0;i<9;i++)await null;assert(w&&!G.busy,'waves');
// one player: partner must win alone while the player only stands there
G.players=1;[h,o]=fresh();put(h,300,300);f=spawnFoe('biter',360,300);let n=0;while(!f.dead&&n++<3600){h.inv=1;go(1)}assert(f.dead,'partner fights');assert(o.st!=='down','partner lives');console.log('  partner beat a biter in',(n/60).toFixed(1)+'s, hp',Math.round(o.hp));
[h,o]=fresh();h.inv=0;E.hurtHero(h,999);go(300);assert.equal(h.st,'free','partner revives');
// an online guest only replays the tape: same telegraphs and shots appear, and it never hurts anyone itself
{const X=require('./env')(['src/combat.js'],'COMBAT');X.AREAS.a=AREAS.a;X.G.mode='play';X.G.test=1;X.G.net='guest';X.G.players=2;Object.assign(X.FOES,FOES);X.openArea('a');let tl=0,sh=0;for(const s of tape){const[k,...a]=JSON.parse(s);if(k==='area')continue;X.emit(k,...a);tl=Math.max(tl,X.COMBAT.tl.length);sh=Math.max(sh,X.COMBAT.shot.length)}for(let i=0;i<60;i++)X.step();assert(tl>0&&sh>0,'guest sees danger');assert.equal(X.G.heroes[0].hp,100)}
assert(!G.err,G.err);console.log('combat ok')})().catch(e=>{console.error(e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)});
