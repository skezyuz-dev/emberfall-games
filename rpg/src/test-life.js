const vm=require('vm'),fs=require('fs'),assert=require('assert');
const c={console,Math};vm.createContext(c);vm.runInContext(['art-world','story','life','maps'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+';this.L=LIFE;this.STORY=STORY;this.MAPS=MAPS',c);
const{L,STORY,MAPS}=c,S=()=>({day:1,time:700,flags:{met_rowan:true},items:{},quests:{},chests:{},skills:[],plots:{},lvl:1,who:'player1'});
const wet=Object.entries(MAPS).filter(([,m])=>m.tiles.join('').includes('w'));
const seen=new Set();for(const[id,m]of wet)for(const time of[700,1200])for(const f of L.pool(id,m.biome,{time}))seen.add(f);
for(const f in L.FISH)assert(seen.has(f),f+' can never be caught');
for(const[id,m]of wet)for(let r=0;r<1;r+=.05)assert(L.FISH[L.pick(id,m.biome,S(),r)],id);
let s=S();assert(/need something/.test(L.cook(s)[0].say));
s.items={minnow:2,oldgregor:1,emberroot:1};let q=L.cook(s)[0];assert.deepStrictEqual([...q.choice].map(c=>c.t.split(' (')[0]),['Roast Emberroot','Baked Fish','Lakeside Chowder','Not now']);
q.choice[2].go[0].fn();assert.deepStrictEqual({...s.items},{oldgregor:1});assert.strictEqual(s.book.dish.chowder,1);
s=S();for(const f of Object.keys(L.FISH).filter(L.isFish).slice(0,4))L.caught(s,f);assert.strictEqual(L.caught(s,Object.keys(L.FISH)[4]).gold,200);assert.strictEqual(L.caught(s,'minnow'),null);
for(let d=1;d<200;d++){s=S();s.day=d;const r=L.requests(s);assert(r.length===2&&r[0].who!==r[1].who&&r.every(x=>x.gold>0&&STORY.items[x.item]),'day '+d);}
s=S();const r=L.requests(s)[0];s.items[r.item]=r.n;const t=STORY.talk(r.who,s)[0];assert(/Hand it over/.test(t.choice[0].t));t.choice[0].go[0].fn();assert(L.requests(s)[0].done&&s.hearts[r.who]===1);assert(!/Hand it over/.test(JSON.stringify(STORY.talk(r.who,s)?.[0]?.choice||'')));
assert.strictEqual(L.requests({...S(),flags:{}}).length,0);
console.log('life ok');
