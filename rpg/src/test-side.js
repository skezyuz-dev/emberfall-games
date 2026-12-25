// node src/test-side.js: the side stories. Every key answers, every line fits, every quest ends however you play it, and no fight there is unfair.
const fs=require('fs'),path=require('path'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const{STORY,SIDE,MAPS,NPCS}=new Function('module',['story.js','side.js','maps.js'].map(read).join('\n')+';return{STORY,SIDE,MAPS}')(undefined);
const words=s=>s.split(' '),AREAS=words('orchard cider_barn old_road lakeshore ferry high_meadow windmill glass_cave observatory greenhouse'),QUESTS=words('q_friend q_orchard q_ferry q_mill q_stars');
const PEOPLE=words('tamsin oswin della quill'),COMES=PEOPLE.map(p=>'side_'+p+'_comes');
const SPEAKERS=[null,'friend','partner','tobin',...PEOPLE,...words('mara fenn rowan aldric')],MOODS=words('neutral happy sad angry surprised hurt cry');
const SFX=words('sel talk open step hit crit hurt heal fire root mirror guard miss coin plant water harvest door level win lose quest spark roar surge heart crack snuff');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const fresh=(coop,flags={})=>({hp:60,maxHp:60,mp:20,maxMp:20,atk:8,def:2,lvl:1,xp:0,gold:60,items:{salve:3},flags:{intro_done:1,met_rowan:1,...flags},quests:{main:1},weapon:'sword_rust',armor:'coat_wool',skills:['embercut'],day:1,map:'home',coop});

/* ---------- every step is well formed ---------- */
const heard=new Set(),flagsSet=new Set();
const line=(s,at)=>{const t=s.replace(/\{me\}/g,'Lampkeeper').replace(/\{friend\}/g,'Tobin');assert(/^[\x20-\x7e]+$/.test(t)&&t.length<=150&&!/undefined|NaN|null|tamsin|[{}]/i.test(t),at+' ('+t.length+') '+t);heard.add(t);};
function check(script,at){
  assert(Array.isArray(script)&&script.length,at+' is empty');
  script.forEach((s,i)=>{
    const w=at+'['+i+'] '+JSON.stringify(s).slice(0,90),last=i===script.length-1;
    if('say'in s){assert(SPEAKERS.includes(s.who)&&(!s.mood||MOODS.includes(s.mood)),w);line(s.say,at);}
    else if(s.choice){if(s.q)line(s.q,at);assert(s.choice.length>1&&s.choice.length<5,w);for(const c of s.choice){line(c.t,at);assert(c.t.length<=36,w+c.t);if(c.go.length)check(c.go,at+'>'+c.t);}}
    else if(s.give||s.take)assert(STORY.items[s.give||s.take]&&s.n>0,w);
    else if(s.battle){assert(STORY.foes[s.battle]&&last,w+' a battle must come last');check(s.win,at+'>win');}
    else if(s.quest)assert(s.stage==='done'||STORY.quests[s.quest].stages[s.stage],w);
    else if(s.shop)assert(STORY.shops[s.shop],w);
    else if(s.sfx)assert(SFX.includes(s.sfx),w);
    else if(s.flag)flagsSet.add(s.flag);
    else if('pose'in s)assert([null,'kneel','fallen','hold'].includes(s.pose)&&['hero','friend'].includes(s.who),w);
    else assert(s.gold>0||s.heal||s.wait>0||s.shake>0||['in','out'].includes(s.fade)||'bars'in s||/^#[0-9a-f]{6}$/.test(s.flash)||s.music==='none',w);
  });
}
/* ---------- play a script on a save ---------- */
let read_=0,known=new Set(); // words, each line counted the first time that it is read
function exec(script,S,choose){
  for(const s of script){
    if(s.say){if(!known.has(s.say))read_+=words(s.say).length;known.add(s.say);}
    else if(s.choice){if(!known.has(s.q))read_+=words(s.q||'').length+8;known.add(s.q);exec(s.choice[choose(s.choice.length)].go,S,choose);}
    else if(s.give)S.items[s.give]=(S.items[s.give]||0)+s.n;
    else if(s.take){assert((S.items[s.take]||0)>=s.n,'takes '+s.take+' from somebody who has none');S.items[s.take]-=s.n;if(!S.items[s.take])delete S.items[s.take];}
    else if(s.gold)S.gold+=s.gold;else if(s.flag)S.flags[s.flag]=true;
    else if(s.quest){const o=S.quests[s.quest],r=x=>x===undefined?-1:x==='done'?99:x;assert(r(s.stage)>=r(o),s.quest+' goes backwards, '+o+' to '+s.stage);S.quests[s.quest]=s.stage;}
    else if(s.battle)exec(s.win,S,choose);
  }
}
/* ---------- everything you can touch in the new places, and in the old ones that changed ---------- */
const acts=[];
for(const id of AREAS){const m=MAPS[id];assert(m,'no map '+id);
  for(const s of m.signs)acts.push([id,'sign',s.key]);for(const t of m.triggers)acts.push([id,'trigger',t.key]);for(const p of m.npcs||[])acts.push([id,'talk',p.id,p]);acts.push([id,'talk','friend']);
  for(const f of m.foes)for(const x of f.ids)assert(STORY.foes[x],id+' foe '+x);}
for(const k of words('orchard_sign old_road_sign lakeshore_sign high_meadow_sign glass_cave_sign observatory_sign greenhouse_sign hearthgarden_tobin'))acts.push(['village','sign',k]);
for(const p of words('mara fenn'))acts.push(['village','talk',p]);acts.push(['rowan_house','talk','rowan'],['hollow','talk','aldric'],['village','talk','friend']);
const call=([map,kind,key],S)=>{S.map=map;const was=JSON.stringify(S),s=STORY[kind](key,S);assert.strictEqual(JSON.stringify(S),was,kind+' '+key+' changes the save by being read');return s;};
const present=(p,S)=>!p||(!p.if||S.flags[p.if])&&(!p.unless||!S.flags[p.unless]);
const STATES=[{},{spark_grove:1},{long_night_done:1},{long_night_done:1,dream_done:1},{king_down:1,long_night_done:1,rowan_alive:1},{king_down:1,long_night_done:1,rowan_alive:1,tobin_gone:1},{king_down:1,hollow_down:1,long_night_done:1,rowan_alive:1,tobin_gone:1}];
for(const f of STATES)for(const coop of [false,true]){const S=fresh(coop,f);for(const a of acts){const s=call(a,S),at=a.join(' ')+' '+JSON.stringify(f);
  if(a[1]==='sign')assert(s?.length&&!/worn away/.test(s[0].say||''),at);if(a[1]==='talk'&&present(a[3],S))assert(s?.length&&!/^Nothing answers/.test(s[0].say||''),at);
  if(s?.length&&!['mara','rowan','aldric','fenn'].includes(a[2]))check(s,at);}}

/* ---------- whatever order you do it in, everything can be finished ---------- */
let runs=0,longest=0;const ends={};
function wander(S,after,choose){ // after: at which step Tobin dies (Infinity: never)
  const done=()=>QUESTS.every(q=>S.quests[q]==='done');let step=0;
  for(;step<6000&&!done();step++){
    if(step===after)Object.assign(S.flags,{tobin_gone:true,king_down:true,long_night_done:true,rowan_alive:true});
    if(step%97===0)S.day++;
    const a=acts[Math.floor(rnd()*acts.length)];if(!present(a[3],S)||a[2]==='friend'&&a[1]==='talk'&&S.flags.tobin_gone&&!S.coop)continue;
    const s=call(a,S);if(!s?.length)continue;
    if(/^grief_/.test(s[0].flag)){exec(s,S,choose);continue;} // they are told first
    if(!['mara','rowan','aldric'].includes(a[2])||JSON.stringify(s).includes('"take"'))check(s,a.join(' '));else continue; // story.js looks after its own
    exec(s,S,choose);
  }
  assert(done(),'stuck: '+JSON.stringify({q:S.quests,f:Object.keys(S.flags),coop:S.coop}));
  assert(COMES.every(f=>S.flags[f]),'somebody cannot come');assert(S.flags.bench_built||S.flags.bench_alone);
  for(const q of QUESTS)assert(S.flags[q+'_done'],q);
  for(let i=0;i<4000;i++){const a=acts[Math.floor(rnd()*acts.length)];if(!present(a[3],S)||['mara','rowan','aldric'].includes(a[2])&&!S.items.postbag&&!S.items.other_apple)continue;const s=call(a,S);if(s?.length&&/^grief_/.test(s[0].flag))exec(s,S,choose);else if(s?.length&&(!['mara','rowan','aldric'].includes(a[2])||JSON.stringify(s).includes('"take"'))){check(s,a.join(' '));exec(s,S,choose);}}
  assert(S.flags.stagmaw_down&&!S.items.postbag&&S.flags.post_delivered&&S.flags.linnet_letters&&S.flags.miners_met,'left over: '+Object.keys(S.flags));
  longest=Math.max(longest,step);runs++;return S;
}
for(const coop of [false,true])for(const after of [0,40,200,600,Infinity])for(let i=0;i<12;i++)wander(fresh(coop,i%2?{long_night_done:true,spark_grove:true}:{}),after,n=>i<2&&rnd()>.5?i%n:Math.floor(rnd()*n));

/* ---------- the endings pick it all up, once, and stay well formed ---------- */
for(const id of ['dawn','vigil','hearth'])for(const alone of [false,true]){
  const S=fresh(false,{tobin_gone:true,king_down:true,hollow_down:true,rowan_alive:true}),plain=STORY.ending(id,S).length;
  for(const f of [...COMES,'linnet_letters','hy_toast','bench_promise','button_won','kept_stone',alone?'bench_alone':'bench_built'])S.flags[f]=true;
  const e=STORY.ending(id,S),said=e.map(x=>x.say||'');assert(e.length>=plain+14,id+' does not mention the side stories: has the line about the high meadow changed?');
  assert.strictEqual(said.filter(l=>/^The bench is there already/.test(l)).length,1);assert(!said.some(l=>/sit down on the grass/.test(l)),id);said.forEach(l=>l&&line(l,'ending '+id));
}

/* ---------- the flags at the top of side.js are real ---------- */
const head=read('side.js').split('*/')[0];
for(const f of [...COMES,...words('nell_act oswin_act della_act quill_act bench_built bench_alone bench_promise bench_tease bench_afraid bench_quiet bench_list hy_rung hy_vinegar hy_gerald coat_left hy_stone stone_lie button_won hy_hand mill_stopped hy_toast hy_face glass_goodbye hy_weed glass_cross glass_thanks stagmaw_down post_found post_delivered linnet_letters miners_met names_back apple_aldric apple_rowan hy_corner hy_tune hy_notch')])assert(head.includes(f)&&(flagsSet.has(f)),'flag '+f+(head.includes(f)?' is never set':' is not listed'));

/* ---------- Tobin: what he says as he walks, and what he adds to a stump ---------- */
const barked=new Set();
for(const map in MAPS)for(const f of STATES.slice(0,5))for(let i=0;i<200;i++){const S={...fresh(false,f),map,hp:i%9?60:10},l=SIDE&&STORY.bark(S);assert(typeof l==='string'&&l.length<=60&&/^[\x20-\x7e]+$/.test(l),l);assert(!(barked.last===l),'said twice running: '+l);barked.last=l;barked.add(l);}
assert(barked.size>=60);assert.strictEqual(STORY.bark(fresh(false,{tobin_gone:1})),null);
const props=new Set(Object.values(MAPS).flatMap(m=>m.props.map(p=>p.id)));let looksN=0;
for(const id in STORY.looks){assert(props.has(id),'nobody can look at a '+id);for(const map in MAPS)for(const f of [{},{tobin_gone:1}])for(let t=0;t<4;t++){const S=fresh(false,f),s=STORY.looks[id](S,map,t);check(s,'look '+id);looksN++;}}
for(const map in MAPS){const S=fresh(false,{tobin_gone:1});S.map=map;check(STORY.talk('friend',S),map);S.flags={met_rowan:1};S.quests.q_friend='done';const a=JSON.stringify(STORY.talk('friend',S)),b=JSON.stringify(STORY.talk('friend',S));assert(a!==b,'Tobin repeats himself in '+map);}

/* ---------- fights: no harder and no softer than what the main story puts at the same level ---------- */
const bad=[];
for(const[id,near]of Object.entries({scarecrow:'thornling',glassback:'golem',moth:'frostling',stagmaw:'cinderwyrm'})){
  const f=STORY.foes[id],o=STORY.foes[near];
  for(const k of ['hp','atk'])if(!(f[k]>=o[k]*.75&&f[k]<=o[k]*1.25))bad.push(id+' '+k+' '+f[k]+' against '+near+' '+o[k]);
  assert(f.moves.length>1&&f.moves.every(m=>m.name&&m.text&&m.weight>0&&m.mult>0)&&f.drop.every(d=>STORY.items[d[0]]),id);
}

/* ---------- how long it is ---------- */
{read_=0;known=new Set();const S=fresh(false);wander(S,Infinity,n=>Math.floor(rnd()*n));
  const foes=AREAS.reduce((n,id)=>n+MAPS[id].foes.length,0),size=id=>MAPS[id].tiles.length+MAPS[id].tiles[0].length;
  const r=read_/200,f=foes*.75*32/60+3,w=AREAS.reduce((n,id)=>n+size(id)*16*1.6/95/60,0)*2; // there and back, at a mix of walking and running
  console.log('if you do all of it: about',Math.round(r+f+w),'minutes (reading '+r.toFixed(0)+', fighting '+f.toFixed(0)+', walking '+w.toFixed(0)+')');}
assert(!bad.length,'unfair: '+bad.join(' | '));
console.log('side stories ok:',runs,'playthroughs, slowest',longest,'steps,',heard.size,'different lines,',barked.size-0,'barks,',Object.keys(STORY.looks).length,'things to look at');
{ // every item has a picture, its own or a borrowed one
  const src=require('fs').readFileSync(__dirname+'/art-chars.js','utf8'),v=require('vm'),c={console,Math};v.createContext(c);
  v.runInContext(['story','side','life'].map(f=>require('fs').readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+';this.ids=Object.keys(STORY.items)',c);
  const same=src.match(/const SAME=\{(.*?)\};/)[1],none=[...c.ids].filter(id=>!new RegExp('\\b'+id+'\\b').test(src.replace(/const SAME=.*/,''))&&!new RegExp('\\b'+id+':').test(same));
  require('assert').deepStrictEqual(none,[]);
}
