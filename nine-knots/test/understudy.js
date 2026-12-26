// the Understudy: every attack runs, both hands bound stuns him, half health changes him, and he can be beaten
const assert=require('assert'),E=require('./env')(['src/combat.js','src/boss_understudy.js'],'COMBAT');
const{G,AREAS,FOES,step,openArea,run,MOD,COMBAT:C}=E,seen=new Set;let won=0,stun=0,half=0;
AREAS.a={w:560,h:300,spawns:{start:[280,240]},paint(){}};G.mode='play';G.players=2;G.test=1;G.busy=0;G.save.verbs.bind=1;openArea('a');
MOD.event.push((k,a)=>{if(k==='num'&&a[2]==='Strings down!')stun++;if(k==='half')half++});
const boss=()=>G.ents.find(e=>e.k==='understudy'),tick=async()=>{for(const h of G.heroes){h.hp=100;h.inv=1}step();for(let i=0;i<4;i++)await null;const b=boss();if(b&&b.atk)seen.add(b.atk)};
const until=async(f,s,why)=>{for(let i=0;i<s*60;i++){if(f())return;await tick()}assert(f(),why)};
(async()=>{
run(async S=>{await C.boss(S,{k:'understudy',x:280,y:140,box:[60,148,440,146]});won=1});
const all=FOES.understudy.brain.attacks,ids=p=>all.filter(a=>a.ph===undefined||a.ph===p).map(a=>a.id);
await until(()=>ids(0).every(i=>seen.has(i)),180,'act one attacks');
await until(()=>{const L=G.ents.filter(e=>e.k==='understudy_hand'&&!e.gone);if(L.length>1)L.forEach(h=>{if(!(h.bound>0))FOES.understudy_hand.bind(h);h.bound=Math.max(h.bound||0,1)});return stun},90,'both hands bound stuns him');
boss().hp=boss().max/2-1;await until(()=>half,30,'half health');
await until(()=>all.every(a=>seen.has(a.id)),240,'act two attacks');
boss().inv=0;C.hit(boss(),9999,{kind:'super'});await until(()=>won,30,'death ends the fight');
assert(!G.err,G.err);assert(!G.lock);console.log('understudy ok')})().catch(e=>{console.error(e);process.exit(1)});
