const assert=require('assert'),E=require('./env')([],'solidAt');const{G,AREAS,FOES,BOT,step,openArea,S,run,T,hypot}=E;
AREAS.a={w:800,h:500,spawns:{start:[200,200],east:[60,60]},solids:[[300,100,40,200]],posts:[{x:200,y:300,r:5}],exits:[{x:760,y:0,w:40,h:500,to:'b',at:'start'}],paint(){},triggers:[{id:'t1',x:380,y:0,w:20,h:90,run:async s=>{s.flag('hit');await s.say('rowan','Hi there');await s.walk('wren',420,60)}}]};
AREAS.b={w:480,h:270,paint(){}};FOES.dummy={hp:50,r:8};
const go=(n,a={},b={})=>{BOT[0]=p=>{p.x=a.x||0;p.y=a.y||0;for(const k of['strike','dodge','thread','act'])p[k]=a[k]?1:0};BOT[1]=p=>{p.x=b.x||0;p.y=b.y||0;for(const k of['strike','dodge','thread','act'])p[k]=b[k]?1:0};for(let i=0;i<n;i++)step()};
(async()=>{G.mode='play';G.players=2;G.test=1;openArea('a');const[a,b]=G.heroes;
go(180,{x:1},{x:1});assert(a.x<=300-6+1&&b.x<=300,'wall stops heroes');
openArea('a');let[h,o]=G.heroes;go(200,{x:-1},{x:0});assert(hypot(h.x-o.x,h.y-o.y)<=T.max+3,'thread limits distance');assert(o.x<205,'pulled partner');
// wrap round the post
openArea('a');[h,o]=G.heroes;h.x=150;h.y=300;o.x=250;o.y=302;go(1);h.y=280;o.y=282;go(1);assert.equal(G.thread.wraps.length,1,'wraps post');h.y=330;o.y=330;go(2);assert.equal(G.thread.wraps.length,0,'unwraps');
// one player: a thread left round a post must not hold a leader whose partner stands beside them
openArea('a');G.players=1;BOT[1]=null;[h,o]=G.heroes;go(1);G.thread.wraps=[{x:200,y:300,post:G.posts[0],side:1,turn:3}];h.x=284;h.y=294;o.x=284;o.y=306;const hx=h.x;BOT[0]=p=>{p.x=0;p.y=1;p.strike=p.dodge=p.thread=p.act=0};for(let i=0;i<240;i++){step();BOT[1]=null}assert.equal(G.thread.wraps.length,0,'slips off');assert(h.y>380,'leader walks on '+h.y);
// and a partner whose own area AI pushes at a wall is brought over
openArea('a');[h,o]=G.heroes;AREAS.a.ai=(q,l,p)=>{p.x=1;return true};h.x=360;h.y=200;o.x=290;o.y=200;BOT[0]=p=>{p.x=1;p.y=0};for(let i=0;i<300;i++)step();assert(o.x>345,'partner brought over '+o.x);delete AREAS.a.ai;G.players=2;
// sling
openArea('a');[h,o]=G.heroes;h.x=150;o.x=260;h.y=o.y=350;go(3);go(5,{thread:1});const x0=o.x;go(2,{thread:1,strike:1});assert.equal(o.st,'sling');go(60);assert(o.x<x0-60,'slung past');assert.equal(o.z,0);
// alone, the partner at your heel can be thrown too; two people still need a stretched thread
for(const n of[1,2]){G.players=n;openArea('a');[h,o]=G.heroes;h.x=200;o.x=172;h.y=o.y=350;go(2);go(3,{thread:1});go(2,{thread:1,strike:1,y:-1});assert.equal(o.st==='sling',n===1,'near throw, players '+n);go(60)}
G.players=2;
// bind
openArea('a');[h,o]=G.heroes;h.x=150;h.y=300;o.x=250;o.y=302;go(1);h.y=280;o.y=282;go(1);assert.equal(G.thread.wraps.length,1);G.lock=[300,200,300,300];go(1);assert.equal(G.thread.wraps.length,0,'a post outside the arena lets go');G.lock=null;
for(const id of[undefined,'puzzle']){openArea('a');[h,o]=G.heroes;G.posts[0].id=id;G.thread.wraps=[{x:200,y:300,post:G.posts[0],side:1,turn:3}];h.x=284;h.y=294;o.x=284;o.y=306;let n=0;for(;n<150&&G.thread.wraps.length;n++)go(1,{x:1},{x:1});assert.equal(n<150,!id,'two players pulling, post '+id);if(!id)assert(n>45,'not at once')}G.posts[0].id=undefined;
openArea('a');G.save.verbs.bind=1;[h,o]=G.heroes;const f=E.spawnFoe('dummy',520,400);for(let i=0;i<120&&!f.bound;i++){const t=i/110*Math.PI;h.x=520+50*Math.cos(t);h.y=400+50*Math.sin(t);o.x=520-50*Math.cos(t)*-1;o.y=400-50*Math.sin(t);go(1)}assert(f.bound>0,'bound');
// trigger, dialogue, script walk, area change
openArea('a');[h,o]=G.heroes;h.x=370;h.y=60;o.x=360;o.y=60;go(1);h.x=390;go(3);assert(G.dlg,'dialogue');for(let i=0;i<400&&G.busy;i++){go(1,{act:i%6<3?1:0});await null}assert(G.save.flags.hit&&!G.busy,'script done');assert(Math.abs(o.x-420)<2,'walked');
h.x=770;o.x=750;h.y=o.y=300;for(let i=0;i<80;i++){go(1);await null;await null}assert.equal(G.area,'b');
// left inside a wall, a hero gets out by itself and can walk
openArea('a');[h,o]=G.heroes;h.x=o.x=330;h.y=o.y=200;go(40);assert(!E.solidAt(h.x,h.y,h.r)&&!E.solidAt(o.x,o.y,o.r),'free again');{const y=h.y;go(20,{y:1},{y:1});assert(h.y>y+10,'walks')}
// down, revive, save
openArea('a');[h,o]=G.heroes;h.inv=0;E.hurtHero(h,999);assert.equal(h.st,'down');go(110);assert.equal(h.st,'free','revived by partner');
G.test=0;G.save.coins=7;assert(E.saveGame());G.save=E.newSave();assert(E.loadGame(1));assert.equal(G.save.coins,7);assert(!G.err,G.err);console.log('core ok')})().catch(e=>{console.error(e.message);process.exit(1)});
