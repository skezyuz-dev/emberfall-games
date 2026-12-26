// creatures: one rule each, every boss attack runs, and two bots win every fight
const assert=require('assert'),E=require('./env')(['src/foes.js','src/combat.js','src/bosses.js'],'COMBAT');const{G,AREAS,FOES,BOT,step,openArea,spawnFoe,AI,STEP,hypot,COMBAT:C}=E;
AREAS.lab={w:640,h:360,spawns:{start:[240,220]},paint(){}};const go=n=>{for(let i=0;i<n;i++)step()};
const set=(k,x=320,y=200)=>{G.test=1;G.mode='play';G.players=2;Object.assign(G.save.verbs,{bind:1,trip:1,spark:1});openArea('lab');G.fade=0;G.lock=[80,60,480,250];BOT[0]=BOT[1]=p=>{};const[a,b]=G.heroes;a.x=120;a.y=280;b.x=150;b.y=290;const e=spawnFoe(k,x,y);e.gap=99;return[e,a,b]};
const hit=(e,o,n=10)=>{const h=e.hp;C.hit(e,n,{dx:1,dy:0,kind:'strike',...o});return h-e.hp};const use=(e,id)=>C.run.set(e.id,{w:0,g:FOES[e.k].brain.attacks.find(q=>q.id===id).run(e)});
const plain=e=>{for(const k in e)assert(typeof e[k]!=='function',e.k+'.'+k+' must be plain')};
(async()=>{let e,a,b;
[e]=set('crab');e.flip=false;assert.equal(hit(e,{dx:1}),0,'shell');assert(hit(e,{dx:-1})>0,'behind');hit(e,{kind:'trip'});assert(e.stag>1.5,'tripped over');assert(hit(e,{dx:1})>0,'belly');
[e]=set('knight');e.flip=false;assert.equal(hit(e,{dx:1}),0,'shield');assert(hit(e,{dx:-1})<5,'armour');e.bound=3;assert(hit(e,{dx:1})>=10,'bound');
[e]=set('eel');assert.equal(hit(e,{}),0,'under the floor');assert(hit(e,{kind:'trip'})>0&&!e.hid&&e.stag>0,'hooked out');
// nobody holds one until the other pulls
[e,a,b]=set('nobody',150,280);use(e,'embrace');for(let i=0;i<300&&e.grab===undefined;i++)step();assert.notEqual(e.grab,undefined,'grabbed');const h=G.heroes[e.grab],o=G.heroes[1-e.grab];go(5);assert.equal(h.st,'held');BOT[o.i]=p=>{p.x=1};for(let i=0;i<220&&e.grab!==undefined;i++)step();assert.equal(e.grab,undefined);assert(e.hp<e.max,'yanked, not timed out');
[e,a]=set('nobody',150,280);use(e,'embrace');for(let i=0;i<300&&e.grab===undefined;i++)step();go(300);assert.equal(e.grab,undefined,'always lets go');assert(G.heroes.every(h=>h.st!=='held'));
// the imp's cord
[e,a]=set('imp');const x=spawnFoe('hound',300,160),y=spawnFoe('hound',400,160);x.gap=y.gap=99;use(e,'tie');go(55);assert(x.tied&&y.tied,'tied');assert.equal(hit(x,{}),0);a.x=(x.x+y.x)/2-18;a.y=(x.y+y.y)/2;a.ax=1;a.ay=0;a.inv=9;for(let i=0;i<40&&x.tied;i++){a.x=(x.x+y.x)/2-18;a.y=(x.y+y.y)/2;BOT[0]=p=>{p.strike=i===0?1:0};step()}assert(!x.tied&&x.stag>0,'cut');
// the glove gives back more than it took
[e,a,b]=set('glove',185,290);G.save.coins=20;use(e,'snatch');go(60);assert(e.loot>1&&G.save.coins<20,'stole');hit(e,{},99);go(1);assert(G.save.coins>=20,'returned');
// wisp drinks the meter, pin cushion is soft once spent
[e,a,b]=set('wisp',135,285);G.meter=50;use(e,'sip');go(120);assert(G.meter<50,'drank');
[e]=set('pin');const hard=hit(e,{});use(e,'burst');go(75);assert.equal(e.st,'spent');assert(hit(e,{})>hard*1.5);
for(const k of['crab','hound','heron','nobody','pin','wisp','imp','eel','glove','knight'])for(const A of FOES[k].brain.attacks){[e,a,b]=set(k,200,250);use(e,A.id);go(400);plain(e)}
// bosses
for(const k of['wrecksinger','mothmother','dyerking','hollis']){const B=FOES[k].brain,L=B.attacks,gap=B.gap;B.gap=[99,99];assert(L.filter(q=>q.id!=='shed').length>=5,k);for(const A of L){[e,a,b]=set(k,k==='wrecksinger'?448:320,190);a.hp=b.hp=1e4;e.ph=A.ph||0;use(e,A.id);go(480);plain(e);assert.equal(a.st==='held'||b.st==='held',false,k+' '+A.id+' let go')}B.gap=gap}
[e]=set('wrecksinger',448,200);use(e,'charge');go(100);assert(e.lunge);hit(e,{kind:'trip'});assert(e.open,'tripped');
[e]=set('wrecksinger',448,200);go(2);const lamp=G.ents.find(q=>q.k==='singerlamp');assert.equal(hit(lamp,{}),0);hit(lamp,{kind:'sling'},24);assert(e.dark>0&&e.open,'lamp out');
[e,a]=set('mothmother');assert.equal(hit(e,{}),0,'never hurt');
[e,a,b]=set('dyerking');go(1);const un=hit(e,{by:0});a.dye=e.col;const m=hit(e,{by:0});assert(un>0&&m>un*2.5,'his colour counts');a.dye=(e.col+1)%3;assert(hit(e,{by:0})<m/2.5,'wrong');use(e,'waddle');go(80);assert(e.lunge);hit(e,{kind:'trip'});assert(e.open);assert(hit(e,{by:0})>0,'open to all');
[e]=set('hollis');e.hp=e.max*.7;hit(e,{});assert(e.shed);use(e,'shed');go(90);assert.equal(e.bare,1);assert(G.ents.some(q=>q.k==='coat'),'coats stand');
// whole fights, both heroes on the partner's brain (hero 0 fetches cocoons)
const T={};for(const[k,lo,hi]of[['wrecksinger',60,420],['mothmother',60,420],['dyerking',45,420],['hollis',60,420]]){[e]=set(k,k==='wrecksinger'?448:320,190);delete e.gap;e.awake=1;for(const i of[0,1]){const h=G.heroes[i],o=G.heroes[1-i];BOT[i]=p=>{if(k==='mothmother'&&!i&&h.st!=='down'&&o.st!=='down'&&!C.live.some(q=>!q.done&&C.inside(C.shape(q),h.x,h.y))&&!G.ents.some(q=>q.k==='silk'&&!q.dead)){const L=G.ents.filter(q=>q.k==='cocoon'&&!q.dead&&!q.shut),c=L.find(q=>q.hook)||L.sort((a,b)=>hypot(a.x-h.x,a.y-h.y)-hypot(b.x-h.x,b.y-h.y))[0];if(c){const t=c.hook?e:c,d=hypot(t.x-h.x,t.y-h.y)||1;if(d>18){p.x=(t.x-h.x)/d;p.y=(t.y-h.y)/d}return}}AI.think(h,o,p,STEP)}}
 let t=0,ph=0;while(t<hi&&!e.dead&&G.mode==='play'){step();t+=STEP;ph=ph||e.ph;if(!(t*60%8|0))await null}T[k]=t|0;assert(e.dead,k+' not finished, hp '+e.hp);assert(ph,k+' half');assert(t>lo,k+' too short '+t)}
console.log('foes ok',JSON.stringify(T));process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
