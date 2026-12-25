// node src/test-story.js   Validates every script, plays the quests to all endings, simulates the fights, and times a first playthrough.
const fs=require('fs'),path=require('path'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const load=(...f)=>new Function(f.filter(x=>fs.existsSync(path.join(__dirname,x))).map(read).join('\n')+';return{STORY,MAPS}')();
const {STORY,MAPS}=load('story.js','maps.js');
// the ten optional places belong to side.js and have their own test: leave them out of the main story's play
const EXTRA_MAPS='orchard cider_barn old_road lakeshore ferry high_meadow windmill glass_cave observatory greenhouse'.split(' ');
for(const id of EXTRA_MAPS)delete MAPS[id];
for(const m of Object.values(MAPS))m.warps=m.warps.filter(w=>MAPS[w.to]);
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const any=a=>a[rnd()*a.length|0];
const words=s=>s.trim().split(/\s+/);

/* ---------- ids from CONTRACT.md and CONTRACT2.md ---------- */
const NPCS=words('rowan wren mara bram odette fenn ilse pip aldric soot young_rowan young_aldric'),SPEAKERS=[...NPCS,'hero','king','hollow','partner','friend'];
const ITEMS=words('salve greatsalve tonic stew emberroot gourd moonberry seed_emberroot seed_gourd seed_moonberry ironore mine_key locket page bellclapper sword_rust sword_iron sword_ember coat_wool coat_mail coat_dawn spark_grove spark_deep spark_tide letter_home');
const BOSSES=words('thornmother cinderwyrm drownedbell king hollow'),FOES=[...words('slime wolf sporecap thornling bat golem emberling wisp crab frostling guard wraith small_hollow'),...BOSSES];
const SKILLS=words('embercut rootmend forgeblow tidemirror');
const FLAGS=words('intro_done met_rowan spark_grove spark_deep spark_tide mine_open bridge_fixed gate_open king_down hollow_down cat_found q_cat_done q_ore_done q_stew_done q_bell_done q_pages_done mem_1 mem_2 mem_3 mem_4 mem_5 mem_6 long_night_done dream_done');
const SIGNS=words('home_mail garden_help village_board woods_warn woods_locked marsh_locked marsh_warn mine_locked pass_sign citadel_locked citadel_plaque hall_plaque lib_book1 lib_book2 lib_book3 shrine_grove shrine_deep shrine_tide grave oak_note bed mem_lamp_1 mem_lamp_2 mem_lamp_3 mem_lamp_4 mem_lamp_5 mem_lamp_6 lamphouse_locked lamphouse_table lamphouse_height lamphouse_bed vigil_lamp vigil_table vigil_bed vigil_shelf');
const ONCE=words('enter_woods enter_marsh enter_mine enter_frost enter_citadel'),TRIGGERS=[...words('boss_grove boss_tide boss_deep boss_king boss_hollow cat long_night dream dream_end vigil_edge'),...ONCE];
// story.js's own bookkeeping flags, beyond the contract
const EXTRA=[...words('met_odette supper told_rowan rowan_alive rowan_locket rowan_lamps pip_asked promised_pip told_odette night_1 night_2 night_inn night_chapel dream_lamp dream_truth dream_stay wren_go wren_stay pip_told pip_keeps marked_door after_mara after_bram after_odette after_ilse after_fenn met_young_rowan met_young_aldric seen_long_night tobin_gone vigil_on vigil_done vigil_alone seen_present sign_crooked tobin_cook grief_rowan grief_odette grief_pip grief_wren grief_bram grief_mara grief_fenn grief_ilse kept_song kept_bowls kept_snow kept_window kept_name'),...ONCE.map(k=>'seen_'+k),...BOSSES.map(k=>'seen_'+k)];
const SFX=words('sel talk open step hit crit hurt heal fire root mirror guard miss coin plant water harvest door level win lose quest spark roar surge parry heart crack snuff');
const ENDINGS=['dawn','vigil','hearth'],MOODS=words('neutral happy sad angry surprised hurt cry');
const same=(a,b,m)=>assert.deepStrictEqual([...a].sort(),[...b].sort(),m);

/* ---------- static data ---------- */
same(Object.keys(STORY.items),ITEMS,'items');same(Object.keys(STORY.foes),FOES,'foes');same(Object.keys(STORY.skills),SKILLS,'skills');
same(Object.keys(STORY.quests),words('main lamps cat ore stew bell pages'),'quests');same(Object.keys(STORY.shops),words('mara bram odette'),'shops');
for(const[id,i]of Object.entries(STORY.items)){
  assert(i.name&&i.desc&&words('use seed crop weapon armor key mat').includes(i.type)&&i.price>=0,id);
  if(i.type==='use')assert(i.heal||i.mp,id);if(i.type==='weapon')assert(i.atk,id);if(i.type==='armor')assert(i.def,id);
}
for(const c of words('emberroot gourd moonberry'))assert(Math.floor(STORY.items[c].price/2)>STORY.items['seed_'+c].price,'farming '+c+' must turn a profit');
for(const[id,f]of Object.entries(STORY.foes)){
  for(const k of words('hp atk spd'))assert(f[k]>0&&f.def>=0,id+' '+k);
  assert(f.name&&f.intro&&f.xp>=0&&f.gold>=0&&!!f.boss===BOSSES.includes(id),id);
  for(const[i,c]of f.drop)assert(ITEMS.includes(i)&&c>0&&c<=1,id);
  assert(f.moves.length>1,id);
  for(const m of f.moves)assert(m.name&&m.text&&m.mult>0&&m.weight>0&&words('hit fire multi heal guard surge drain').includes(m.kind),id+' '+m.name);
}
for(const id of Object.values(STORY.shops).flat())assert(STORY.items[id].price>0,'shop '+id);
for(const q of Object.values(STORY.quests))assert(q.name&&q.stages.length);

/* ---------- step shapes ---------- */
const ACTIONS=words('say choice give take gold flag quest skill heal shop sfx shake fade wait warp battle ending vigil night forget friend music gloom lamp pose drain reach keep move cam bars flash burst');
const said=new Set();let checked=0;
const text=(s,at)=>{s=s.replace(/\{me\}/g,'Lampkeeper').replace(/\{friend\}/g,'Tobin');assert(!/tamsin|partner|[{}]/i.test(s),at+' '+s);assert(typeof s==='string'&&s.length&&/^[\x20-\x7e]+$/.test(s),at+' bad text: '+s);assert(s.length<=150&&!/undefined|NaN|null/.test(s),at+' ('+s.length+') '+s);};
function check(script,at){
  assert(Array.isArray(script),at+' is not a script');
  script.forEach((s,i)=>{
    const here=at+'['+i+']',act=Object.keys(s).filter(k=>ACTIONS.includes(k)),last=i===script.length-1;checked++;
    assert.strictEqual(act.length,1,here+' '+JSON.stringify(s));
    switch(act[0]){
      case'say':said.add(s.say);text(s.say,here);assert(s.who===null||SPEAKERS.includes(s.who),here);assert(s.mood===undefined||MOODS.includes(s.mood),here+s.mood);break;
      case'choice':if(s.q)text(s.q,here);assert(s.choice.length>0,here);s.choice.forEach(c=>{text(c.t,here);assert(c.t.length<=36,here+c.t);check(c.go,here+'>'+c.t);});break;
      case'give':case'take':assert(ITEMS.includes(s.give||s.take)&&s.n>0,here);break;
      case'gold':assert(s.gold>0,here);break;
      case'flag':assert(FLAGS.includes(s.flag)||EXTRA.includes(s.flag),here+s.flag);break;
      case'quest':assert(s.stage==='done'||STORY.quests[s.quest].stages[s.stage],here);break;
      case'skill':assert(SKILLS.includes(s.skill),here);break;
      case'shop':assert(STORY.shops[s.shop],here);break;
      case'sfx':assert(SFX.includes(s.sfx),here);break;
      case'fade':assert(['in','out'].includes(s.fade),here);break;
      case'warp':{const m=MAPS[s.warp];assert(m&&m.tiles[s.y]?.[s.x],here);assert(!m.warps.some(w=>w.x===s.x&&w.y===s.y),here+' lands on a warp');break;}
      case'battle':assert([...BOSSES,'wraith','guard','small_hollow'].includes(s.battle),here);check(s.win,here+'>win');break;
      case'vigil':assert(['start','end'].includes(s.vigil)&&(s.vigil==='end'||last),here);break;
      case'night':assert([40,1200,5000,10957].includes(s.night),here);break;
      case'pose':assert([null,'kneel','fallen','hold'].includes(s.pose)&&['hero','friend'].includes(s.who),here);break;
      case'gloom':case'lamp':assert(s[act[0]]>=0&&s[act[0]]<=1&&s.ms>0,here);break;
      case'flash':assert(/^#[0-9a-f]{6}$/.test(s.flash),here);break;
      case'keep':text(s.keep.text,here);break;
      case'music':assert(s.music==='none'||words('title village woods marsh cave snow citadel battle boss ending indoor tobin_gone').includes(s.music),here);break;
      case'ending':assert(ENDINGS.includes(s.ending)&&last,here);break;
    }
  });
}
const fresh=()=>({hp:60,maxHp:60,mp:20,maxMp:20,atk:8,def:2,lvl:1,xp:0,gold:60,items:{salve:3,seed_emberroot:5},flags:{},quests:{},weapon:'sword_rust',armor:'coat_wool',skills:['embercut'],day:1,time:480,map:'home',x:0,y:0,plots:{},chests:{},dead:{},steps:0});
function checkAll(S,at){
  const before=JSON.stringify(S),solo=s=>{if(S.flags.tobin_gone)assert(!/"who":"partner"/.test(JSON.stringify(s)),at+' Tobin speaks after his death: '+JSON.stringify(s).match(/.{0,80}"who":"partner".{0,120}/));};
  for(const id of[...NPCS,...BOSSES]){const s=STORY.talk(id,S);check(s,at+' talk '+id);solo(s);assert(s.length,id);}
  for(const k of SIGNS){const s=STORY.sign(k,S);check(s,at+' sign '+k);solo(s);assert(s.length,k);}
  for(const k of TRIGGERS){const s=STORY.trigger(k,S);if(s!==null){check(s,at+' trigger '+k);solo(s);}}
  for(const e of ENDINGS){check(STORY.ending(e,S),at+' ending '+e);solo(STORY.ending(e,S));}
  assert.strictEqual(JSON.stringify(S),before,at+' story functions must not change S');
}
check(STORY.intro(fresh()),'intro');
for(let i=0;i<4000;i++){ // random flag, item, quest and day mixes, possible or not
  const S=fresh(),p=rnd();S.day=1+(rnd()*9|0);if(i%3===0)S.coop=true;
  for(const f of[...FLAGS,...EXTRA])if(rnd()<p)S.flags[f]=true;
  for(const it of words('page gourd ironore bellclapper locket'))if(rnd()<.6)S.items[it]=1+(rnd()*4|0);
  if(S.flags.tobin_gone||S.flags.hollow_down)for(const k of[...words('king_down tobin_gone vigil_done met_rowan spark_grove spark_deep spark_tide long_night_done dream_done gate_open'),...ONCE.map(k=>'seen_'+k)])S.flags[k]=true; // these only ever come in this order
  if(i%5===0)S.vigil={night:any([1,40,1200,5000,10957]),left:Object.keys(STORY.memories).filter(()=>rnd()<.5)};
  for(const q in STORY.quests)if(rnd()<.6)S.quests[q]=S.flags['q_'+q+'_done']?'done':0;
  checkAll(S,'fuzz '+i);
}

/* ---------- villagers change with the story and rotate by day ---------- */
const ERAS=[[],['met_rowan'],['spark_grove','bridge_fixed','mine_open'],['spark_deep','spark_tide','long_night_done','dream_done','gate_open','night_inn','wren_go','pip_keeps','after_mara','after_bram','after_odette','after_ilse','after_fenn'],['king_down','told_rowan','rowan_alive','tobin_gone','vigil_done','seen_present',...words('rowan odette pip wren bram mara fenn ilse').map(k=>'grief_'+k)],['hollow_down']];
for(const id of NPCS.filter(n=>!['aldric','soot','young_rowan','young_aldric'].includes(n))){
  const f={intro_done:true,rowan_locket:true,rowan_lamps:true,met_odette:true,pip_asked:true,...Object.fromEntries(words('cat ore stew bell pages').map(q=>['q_'+q+'_done',true])),cat_found:true},seen=new Set();
  ERAS.forEach((add,era)=>{
    add.forEach(k=>f[k]=true);const lines=new Set();
    for(let day=1;day<=6;day++)lines.add(STORY.talk(id,{...fresh(),day,flags:f,quests:{},items:{locket:1}})[0].say);
    for(const l of lines){assert(!seen.has(l),id+' repeats across story states: '+l);seen.add(l);}
    if(era>=1&&era<=4)assert(lines.size>1||id==='fenn',id+' has no rotation in state '+era);
  });
}

/* ---------- choices are remembered, and the partner speaks in every major scene ---------- */
const everything=S=>JSON.stringify([...NPCS.map(id=>[1,2,3,4,5,6].map(day=>STORY.talk(id,{...S,day}))),TRIGGERS.map(k=>STORY.trigger(k,S)),SIGNS.map(k=>STORY.sign(k,S)),ENDINGS.map(e=>STORY.ending(e,S))]);
const LATE={...Object.fromEntries(FLAGS.filter(f=>!['king_down','hollow_down'].includes(f)).map(f=>[f,true])),...Object.fromEntries(words('pip_asked wren_stay night_1 night_2 after_mara after_bram after_odette after_ilse after_fenn rowan_lamps rowan_locket').map(f=>[f,true]))};
for(const c of words('promised_pip told_rowan told_odette night_chapel dream_lamp dream_truth dream_stay wren_go pip_keeps marked_door sign_crooked tobin_cook kept_song kept_bowls kept_snow kept_window kept_name')){
  const base={...fresh(),flags:{...LATE,pip_told:true}},alt={...base,flags:{...base.flags,[c]:true}};
  const eras=[{},{king_down:true,tobin_gone:true},{king_down:true,tobin_gone:true,hollow_down:true}],differs=eras.filter(e=>everything({...base,flags:{...base.flags,...e}})!==everything({...alt,flags:{...alt.flags,...e}}));
  assert(differs.length,'the choice '+c+' is forgotten');
}
{
  const coop=(...flags)=>({...fresh(),coop:flags.includes('tobin_gone'),flags:Object.fromEntries(flags.map(f=>[f,true]))}),spoke=(s,at)=>assert(/"who":"partner"|Tobin/.test(JSON.stringify(s)),'Tobin says nothing: '+at);
  const three=words('spark_grove spark_deep spark_tide met_rowan');
  spoke(STORY.intro(coop()),'intro');spoke(STORY.talk('rowan',coop()),'meeting Rowan');spoke(STORY.talk('bram',coop('spark_grove','met_rowan')),'bridge');
  spoke(STORY.talk('rowan',coop(...three,'long_night_done','dream_done')),'gate');
  for(const k of words('boss_grove boss_deep boss_tide'))spoke(STORY.trigger(k,coop()),k);
  spoke(STORY.trigger('long_night',coop(...three)),'long night');spoke(STORY.trigger('dream',coop('long_night_done')),'dream');spoke(STORY.trigger('dream_end',coop()),'dream end');
  spoke(STORY.trigger('boss_king',coop()),'king');spoke(STORY.trigger('boss_hollow',coop('king_down','tobin_gone')),'hollow');spoke(STORY.sign('mem_lamp_1',coop()),'memory lamp');
  for(const e of ENDINGS)spoke(STORY.ending(e,coop('king_down','tobin_gone')),e);
  for(const k of ONCE)spoke(STORY.trigger(k,coop()),k);
  assert(STORY.talk('aldric',coop('king_down','tobin_gone','vigil_done')).length>20,'an interrupted return is offered again');
}

/* ---------- playing the quests ---------- */
const DONE=new Set();
const OWN=words('hp maxHp mp maxMp atk def lvl xp gold items weapon armor skills'),NIGHT=[1,40,1200,5000,10957];let resumed=0,burnt=null;
const LETTER=STORY.sign('home_mail',fresh()).map(x=>x.say).filter(t=>/KEEPER WANTED|Duties|Come soon/.test(t));assert.strictEqual(LETTER.length,3);
const plain=q=>JSON.stringify(q,(k,v)=>k==='win'?undefined:v);
function exec(script,S,choose,log){
  let q=script.slice();
  while(q.length){
    const s=q.shift();
    if(s.choice){const i=choose(s,S);q=s.choice[i].go.concat(q);}
    if(s.give)S.items[s.give]=(S.items[s.give]||0)+s.n;
    if(s.take){S.items[s.take]=(S.items[s.take]||0)-s.n;assert(S.items[s.take]>=0,'took a missing '+s.take);if(!S.items[s.take])delete S.items[s.take];}
    if(s.gold)S.gold+=s.gold;
    if(s.flag){if(FLAGS.includes(s.flag)){assert(!S.flags[s.flag],s.flag+' granted twice');DONE.add(s.flag);}S.flags[s.flag]=true;
      if(s.flag==='long_night_done')assert(S.flags.spark_deep&&S.flags.spark_tide);if(s.flag==='gate_open')assert(S.flags.long_night_done&&S.flags.dream_done);}
    if(s.quest){if(s.stage!=='done')assert(!(S.quests[s.quest]>s.stage),s.quest+' goes backwards');S.quests[s.quest]=s.stage;}
    if(s.warp){S.map=s.warp;S.x=s.x;S.y=s.y;}
    if(log.read)log.read(s);
    if(s.skill&&!S.skills.includes(s.skill))S.skills.push(s.skill);
    if(s.heal){S.hp=S.maxHp;S.mp=S.maxMp;}
    if(s.vigil==='start'){ // the engine drops whatever is queued behind it
      assert(!q.length&&S.flags.tobin_gone&&S.flags.king_down);S.stash=Object.fromEntries(OWN.map(k=>[k,S[k]]));log.stash=JSON.stringify(S.stash);
      Object.assign(S,{hp:90,maxHp:90,mp:0,maxMp:0,atk:10,def:3,lvl:1,xp:0,gold:0,items:{},skills:[]});S.vigil={night:1,left:Object.keys(STORY.memories)};S.flags.vigil_on=true;S.map='vigil';S.x=MAPS.vigil.start.x;S.y=MAPS.vigil.start.y;
      q=STORY.vigil(S);log.nights=[1];log.lines=[];
    }
    if(s.night){assert.strictEqual(s.night,NIGHT[log.nights.length]);log.nights.push(s.night);S.vigil.night=s.night;S.map='vigil';S.x=MAPS.vigil.start.x;S.y=MAPS.vigil.start.y;
      assert.strictEqual(plain(q),plain(STORY.vigil(S)),'a save made on night '+s.night+' resumes at the same words');resumed++;}
    if(s.vigil==='end'){
      assert(log.nights.length===5&&!S.items.letter_home);const at=LETTER.map(l=>log.lines.indexOf(l));assert(at[0]>0&&at[1]===at[0]+1&&at[2]===at[1]+1,'the letter that he writes is the letter that came');
      for(const l of LETTER)assert.strictEqual(STORY.forgotten(S).reduce((t,w)=>t.split(w).join('____'),l),l,'the letter must never have a gap in it');
      for(const id of S.vigil.left)S.flags['kept_'+id]=true;assert.strictEqual(JSON.stringify(S.stash),log.stash);Object.assign(S,S.stash);delete S.stash;delete S.vigil;delete S.flags.vigil_alone;S.flags.vigil_done=true;S.map='hollow';S.x=16;S.y=27;S.hp=S.maxHp;S.mp=S.maxMp;
    }
    if(S.vigil&&s.say)log.lines.push(s.say);
    if(S.vigil&&(s.give||s.take||s.gold||s.skill||s.quest))assert.fail('nothing may be won or lost inside the Vigil: '+JSON.stringify(s));
    if(s.battle==='small_hollow'){ // burn something, then read win: that is the order in the engine
      const k=NIGHT.indexOf(S.vigil.night),gone=burnt?burnt[k]||[]:S.vigil.left.filter(()=>rnd()<.25);S.vigil.left=S.vigil.left.filter(i=>!gone.includes(i));q=s.win.concat(q);continue;
    }
    if(s.battle){log.push(s.battle);if(!log.read&&rnd()<.2)return;q=s.win.concat(q);log.won.add(s.battle);} // a lost fight just ends the script
    if(s.ending)return s.ending;
  }
}
function reachable(S){ // maps open from home under the current flags
  if(S.map==='dream'||S.vigil)return[S.map]; // no way out but the end of it
  const seen=new Set(['home']),todo=['home'];
  while(todo.length)for(const w of MAPS[todo.pop()].warps)if(!seen.has(w.to)&&(!w.need||S.flags[w.need])){seen.add(w.to);todo.push(w.to);}
  return[...seen];
}
const present=(o,S)=>(!o.if||S.flags[o.if])&&(!o.unless||!S.flags[o.unless]);
const complete=S=>FLAGS.every(f=>S.flags[f])&&S.items.locket;
// A blind bot: wanders to anything it can reach and picks replies at random. thorough: refuses to end until everything is done.
const ENDS={boss_grove:'spark_grove',boss_deep:'spark_deep',boss_tide:'spark_tide',boss_king:'king_down',boss_hollow:'hollow_down',vigil_edge:'never',cat:'cat_found',long_night:'long_night_done',dream:'dream_done',dream_end:'dream_done',...Object.fromEntries(ONCE.map(k=>[k,'seen_'+k]))};
function play(thorough){
  const S=fresh(),log=[];log.won=new Set();
  const choose=(s,S)=>{
    const ends=s.choice.findIndex(c=>c.t.startsWith('Not yet. I need'));
    if(ends>=0&&thorough)return complete(S)?s.choice.findIndex(c=>c.t==='Ask the village for help'):ends;
    return rnd()*s.choice.length|0;
  };
  exec(STORY.intro(S),S,choose,log);
  for(let n=0;n<25000;n++){
    const m=MAPS[any(reachable(S))],kind=rnd();let script=null;
    if(kind<.4){const p=m.npcs.filter(o=>present(o,S)&&!STORY.foes[o.id]);if(p.length)script=STORY.talk(any(p).id,S);}
    else if(kind<.7){
      if(m.triggers.length){const k=any(m.triggers).key;script=STORY.trigger(k,S);if(script){check(script,k);const won=log.won.size,e=exec(script,S,choose,log);
        if(e)return{S,end:e,n};if(S.vigil||S.flags[ENDS[k]]&&k==='vigil_edge')continue;if(S.flags[ENDS[k]])assert.strictEqual(STORY.trigger(k,S),null,k+' fires again');if(k.startsWith('boss')&&log.won.size>won&&!log.won.has('king'))assert(S.flags[ENDS[k]],k);script=null;}}
    }else if(kind<.87){if(m.signs.length)script=STORY.sign(any(m.signs).key,S);
    }else if(kind<.96){for(const c of m.chests)if(!S.chests[c.id]&&rnd()<.5){S.chests[c.id]=true;S.items[c.item]=(S.items[c.item]||0)+c.n;}}
    else{S.day++;if(S.items.seed_gourd){S.items.gourd=(S.items.gourd||0)+1;if(!--S.items.seed_gourd)delete S.items.seed_gourd;}else S.items.seed_gourd=1;}
    if(script){check(script,'play');const e=exec(script,S,choose,log);if(e)return{S,end:e,n};}
  }
  assert.fail('dead end: missing '+FLAGS.filter(f=>!S.flags[f])+' '+JSON.stringify(S.items));
}
const ends={};let early=0;
for(let i=0;i<300;i++){
  const{S,end}=play(i%2);ends[end]=(ends[end]||0)+1;
  if(i%2)assert.strictEqual(end,'hearth');
  if(end==='hearth')assert(S.items.locket&&S.flags.q_pages_done,'hearth ending without its keys');else if(!S.flags.q_pages_done||!S.items.locket)early++;
  assert.strictEqual(S.quests.main,'done');for(const s of words('embercut rootmend forgeblow tidemirror'))assert(S.skills.includes(s),s);
  check(STORY.ending(end,S),'ending');
  if(i%2)for(let day=1;day<=6;day++)for(const id of NPCS.filter(n=>n!=='aldric')) // everything finished: nobody pays out again
    assert(!/"(give|gold)":/.test(JSON.stringify(id.startsWith('young')?[]:STORY.talk(id,{...S,day,items:{...S.items,page:3,gourd:9,ironore:9,bellclapper:1}}))),id+' pays twice');
}
assert(resumed>=4*300,'every night was resumed');
/* every set of kept memories, through all five nights and all three endings */
for(let mask=0;mask<32;mask++)for(const coop of[false,true]){
  const ids=Object.keys(STORY.memories),lose=ids.filter((_,i)=>!(mask>>i&1));burnt=[0,1,2,3,4].map(k=>lose.filter((_,i)=>(i+mask)%5===k));
  const S={...fresh(),coop,flags:{tobin_gone:true,king_down:true}},log=[];log.won=new Set();const own=JSON.stringify(OWN.filter(k=>!['hp','mp','items'].includes(k)).map(k=>S[k]));
  exec([{vigil:'start'}],S,(q)=>mask%q.choice.length,log);
  for(let k=0;k<5;k++){for(const g of words('vigil_lamp vigil_table vigil_bed vigil_shelf'))check(STORY.sign(g,S),g);
    const goal=STORY.goal(S);assert(goal&&goal.length<=150);const words2=STORY.forgotten(S);assert(Array.isArray(words2)&&words2.every(w=>w.length>2));
    const script=STORY.trigger('vigil_edge',S);check(script,'edge');exec(script,S,(q)=>mask%q.choice.length,log);}
  assert(!S.vigil&&S.flags.vigil_done&&S.items.letter_home===1&&S.items.salve===3);assert.deepStrictEqual(ids.filter(i=>S.flags['kept_'+i]),ids.filter(i=>!lose.includes(i)));
  assert.strictEqual(JSON.stringify(OWN.filter(k=>!['hp','mp','items'].includes(k)).map(k=>S[k])),own,'the stash gives back everything');
  for(const e of ENDINGS){const t=JSON.stringify(check(STORY.ending(e,S),e)||STORY.ending(e,S));assert(t.includes('Tell Posy and Arlo I love them.')&&t.includes('FRONT ROW')&&t.includes('sunflower'),e);}
}
burnt=null;
{ // his death: the last thing that he says in solo, and a floor that can be walked
  const S=fresh(),d=STORY.trigger('boss_king',{...S,flags:{}}).find(x=>x.battle).win,said1=d.filter(x=>x.who==='partner'&&x.say).map(x=>x.say);
  for(const coop of [false,true]){
    const scene=STORY.trigger('boss_king',{...S,coop,flags:{}}).find(x=>x.battle).win;
    const last=scene.findIndex(x=>x.say==='Tell Posy and Arlo I love them.');
    assert(last>=0&&!JSON.stringify(scene.slice(last+1)).includes('"who":"partner"'));
  }
  assert.strictEqual(said1.pop(),'Tell Posy and Arlo I love them.');
  const m=MAPS.throne,PR={brazier:1,pillar:1,statue:1,throne:1},solid=new Set(m.props.filter(p=>PR[p.id]).map(p=>p.x+','+p.y)),open=(x,y)=>m.tiles[y]?.[x]&&!'BX '.includes(m.tiles[y][x])&&!solid.has(x+','+y);
  const seen=new Set(['12,16']),todo=[[12,16]];while(todo.length){const[x,y]=todo.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(open(x+a,y+b)&&!seen.has(k)){seen.add(k);todo.push([x+a,y+b]);}}}
  let reaches=0;for(const x of d)for(const p of[x.reach,x.move,x.friend])if(p&&p.x){assert(seen.has(p.x+','+p.y),'not walkable '+p.x+','+p.y);if(p===x.reach)reaches++;}
  const iKeep=d.findIndex(x=>x.keep),iSay=d.findIndex(x=>x.say==='Tell Posy and Arlo I love them.');assert(reaches===3&&iKeep>iSay&&d.filter(x=>x.keep).length===1);
  let quiet=0;for(let i=iKeep+1;!d[i].choice;i++){assert(!d[i].say);quiet+=d[i].wait||0;}assert(quiet>=4000);
}
same(Object.keys(ends),ENDINGS,'endings reached');same(DONE,FLAGS,'flags reached');assert(early,'dawn/vigil must be open without the side quests');
// the ending menu offers hearth only when earned
for(const[locket,pages]of[[0,0],[1,0],[0,1],[1,1]]){
  const S=fresh();for(const f of FLAGS)S.flags[f]=true;S.flags.tobin_gone=S.flags.vigil_done=S.flags.seen_present=true;S.flags.q_pages_done=!!pages;if(locket)S.items.locket=1;
  const opts=STORY.talk('aldric',S).find(s=>s.choice).choice.filter(c=>JSON.stringify(c.go).includes('"ending"'));assert.strictEqual(opts.length,locket&&pages?3:2);
}
// every id the main maps use exists here, or is one of side.js's
const SIDE_KEY=k=>/^hearthgarden_/.test(k)||EXTRA_MAPS.some(m=>k.startsWith(m));
for(const[id,m]of Object.entries(MAPS)){
  m.signs.forEach(s=>assert(SIGNS.includes(s.key)||SIDE_KEY(s.key),id+' sign '+s.key));m.triggers.forEach(s=>assert(TRIGGERS.includes(s.key)||SIDE_KEY(s.key),id+' trigger '+s.key));
  m.npcs.forEach(n=>assert(NPCS.includes(n.id)||BOSSES.includes(n.id),id+' npc '+n.id));m.warps.forEach(w=>w.deny&&assert(SIGNS.includes(w.deny)));m.chests.forEach(c=>assert(ITEMS.includes(c.item)));m.foes.forEach(f=>f.ids.forEach(x=>assert(FOES.includes(x))));
}

/* ---------- the real battle.js, played by three kinds of player ---------- */
const {K,KIT,SK,rate,duel,hero}=require('./sim')(STORY,rnd,read);
const pc=x=>(x*100).toFixed(0).padStart(3)+'%',bad=[],firstTry={};
for(const id in K){
  const s=rate([id],K[id],'skilled',80),a=firstTry[id]=rate([id],K[id],'average',80),m=rate([id],K[id],'masher',30);
  console.log(id.padEnd(12),STORY.foes[id].hp+' HP',STORY.foes[id].atk+' attack | skilled',pc(s.win),'| average',pc(a.win),(a.sec|0)+'s,',a.used.toFixed(1),'items, left',pc(a.left),'| masher',pc(m.win));
  if(s.win<.8||a.win<.35||a.win>.7||m.win>.1)bad.push(id);
}
const AREA={whisperwood:[2,K.thornmother],deepgrove:[3,K.thornmother],marsh:[5,K.drownedbell],sunken_shrine:[6,K.drownedbell],pass:[6,K.drownedbell],mine1:[7,K.drownedbell],mine2:[7,K.cinderwyrm],frostpeak:[9,K.cinderwyrm],citadel_hall:[9,K.king],citadel_library:[9,K.king]},MOBS={};
const mob=(id,ids)=>{assert(AREA[id],'no expected level for '+id);const[lvl,kit]=AREA[id];return MOBS[id+ids]??=rate(ids,{...kit,lvl,items:{salve:2}},'average',40);};
let worst=1;for(const[id,m]of Object.entries(MAPS))for(const f of m.foes){const r=mob(id,f.ids);worst=Math.min(worst,r.left);if(r.win<.9||r.left<.4||r.sec>40)bad.push(id+' '+f.ids.join('+')+' '+pc(r.win)+pc(r.left));}
console.log('roaming foes: average wins 90% or more of every kind; the hardest leaves',pc(worst),'health');if(worst>.8)bad.push('roaming foes are too soft');
{ // the Long Night: three fights on one bar of health, except that Mara's fire heals after the first
  let w=0;for(let i=0;i<60;i++){const S=hero({...K.cinderwyrm,armor:'coat_wool',skills:SK});if(duel(['wraith'],S,'average').win){S.hp=S.maxHp;S.hp2=S.maxHp;if(duel(['wraith'],S,'average').win&&duel(['guard'],S,'average').win)w++;}}
  console.log('long night   average',pc(w/60));if(w/60<.75)bad.push('long night');
}
for(const who of['skilled','average']){ // what the Vigil costs: nobody loses it, but falling burns a memory
  let kept=0;for(let i=0;i<40;i++){let left=Object.keys(STORY.memories);for(const night of NIGHT){const S={...hero(KIT(1,'sword_rust','coat_wool',0,0,0,0)),hp:90,maxHp:90,atk:10,def:3,vigil:{night,left:[...left]}};S.flags.vigil_on=true;S.items={};assert(duel(['small_hollow'],S,who).win);left=[...S.vigil.left];}kept+=left.length;}
  kept/=40;console.log('the Vigil   ',who,'keeps',kept.toFixed(1),'of 5 memories');if(who==='skilled'?kept<4:kept<2.2||kept>4)bad.push('vigil '+who);
}
assert.deepStrictEqual(bad,[],'out of balance');

/* ---------- a timed first playthrough: the main story and about half the side content ---------- */
const A={wpm:200,walk:76,run:118,running:.4,detour:1.3,fights:.75,think:3.2,warp:.7}; // assumptions: 40% of the way run, 30% wandering, 3 of 4 roaming foes fought
const ink=new Proxy({},{get:()=>()=>({data:[],addColorStop(){}}),set:()=>true}),{PROPS,TILE_SOLID:SOLID}=new Function('document',read('art-world.js')+';return ARTW')({createElement:()=>({getContext:()=>ink})}),wall={};
for(const[id,m]of Object.entries(MAPS)){const b=wall[id]=m.tiles.map(row=>[...row].map(c=>SOLID.has(c)));for(const p of m.props)if(PROPS[p.id].solid)for(let y=0;y<PROPS[p.id].h;y++)for(let x=0;x<PROPS[p.id].w;x++)if(b[p.y+y])b[p.y+y][p.x+x]=true;for(const w of m.warps)b[w.y][w.x]=false;}
function route(S,goal){ // breadth-first over every open map
  const key=(m,x,y)=>m+','+x+','+y,start=[S.map,S.x,S.y],prev=new Map([[key(...start),null]]);let q=[start];
  while(q.length){const next=[];for(const c of q){
    if(goal(...c)){const path=[];for(let p=c;p;p=prev.get(key(...p)))path.unshift(p);return path;}
    const[m,x,y]=c;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){let n=[m,x+dx,y+dy];if(wall[m][n[2]]?.[n[1]]!==false)continue;
      const w=MAPS[m].warps.find(w=>w.x===n[1]&&w.y===n[2]);if(w){if(w.need&&!S.flags[w.need])continue;n=[w.to,w.tx,w.ty];}
      if(!prev.has(key(...n))){prev.set(key(...n),c);next.push(n);}}}
    q=next;}
}
const TIME={},LEVEL={},S1=fresh(),visited=new Set(),reading={say:0},log1=[];log1.won=new Set();let chapter='',readWords=0,fightsWon=0,ended='';
let aside=0,optional=false;const add=(kind,sec)=>{if(optional)aside+=sec;(TIME[chapter]??={read:0,walk:0,fight:0,other:0})[kind]+=sec;};
const count=t=>t?words(t).length:0;
const lvlUp=xp=>{S1.xp+=xp;for(let n;S1.xp>=(n=Math.round(20*S1.lvl**1.5));){S1.xp-=n;S1.lvl++;}};
// seconds: the fight as battle.js plays it, and the player's thinking time at each menu
const fightTime=t=>t.sec+t.rounds*A.think;
log1.read=s=>{
  const w=count(s.say)+count(s.q)+(s.choice||[]).reduce((n,c)=>n+count(c.t),0);readWords+=w;add('read',w/A.wpm*60);
  if(s.wait)add('read',s.wait/1000);if(s.move&&!s.go)add('read',(s.move.ms||600)/1000);if(s.reach)add('read',4.5);if(s.keep)add('read',10);if(s.night)add('other',5);if(s.vigil)add('other',12);if(s.battle==='small_hollow')add('fight',37+5*A.think);
  if(s.battle&&s.battle!=='small_hollow'){const boss=BOSSES.includes(s.battle),t=boss?firstTry[s.battle]:rate([s.battle],K.cinderwyrm,'average',30);LEVEL[s.battle]=S1.lvl;
    add('fight',fightTime(t)*(1/t.win)+(1/t.win-1)*60);lvlUp(STORY.foes[s.battle].xp);S1.gold+=STORY.foes[s.battle].gold;fightsWon++;} // losing costs the fight again and a minute's walk
};
const pickFirst=()=>0;
function runScript(s){if(s?.length&&(ended=exec(s,S1,pickFirst,log1)||ended));}
function enter(m){if(visited.has(m))return;visited.add(m);MAPS[m].foes.forEach((f,i)=>{if((i+1)%4===0)return;const t=mob(m,f.ids);add('fight',fightTime(t));f.ids.forEach(id=>lvlUp(STORY.foes[id].xp));fightsWon++;});}
let go=function(kind,key,map){
  for(let tries=0;tries<6;tries++){
    const inside=(o,x,y)=>x>=o.x&&x<o.x+(o.w||1)&&y>=o.y&&y<o.y+(o.h||1),near=(o,x,y)=>Math.abs(o.x-x)+Math.abs(o.y-y)<=(kind==='npc'?2:1);
    const at=(m,x,y)=>(!map||m===map)&&({npc:()=>MAPS[m].npcs.some(o=>o.id===key&&present(o,S1)&&near(o,x,y)),sign:()=>MAPS[m].signs.some(o=>o.key===key&&near(o,x,y)),chest:()=>MAPS[m].chests.some(o=>o.item===key&&!S1.chests[o.id]&&near(o,x,y)),trigger:()=>MAPS[m].triggers.some(o=>o.key===key&&inside(o,x,y)),map:()=>m===key})[kind]();
    const path=route(S1,at);assert(path,'cannot walk to '+kind+' '+key);
    let steps=0,hit=false;
    for(const[m,x,y]of path){
      if(m!==S1.map)add('other',A.warp);else steps++;
      S1.map=m;S1.x=x;S1.y=y;enter(m);
      const t=MAPS[m].triggers.find(o=>inside(o,x,y)&&STORY.trigger(o.key,S1));
      if(t){const won=log1.won.size;runScript(STORY.trigger(t.key,S1));hit=t.key===key?'done':true;break;}
    }
    add('walk',steps*16*A.detour/(A.walk*(1-A.running)+A.run*A.running));
    if(hit==='done')return;if(hit)continue;
    if(kind==='npc')runScript(STORY.talk(key,S1));
    if(kind==='sign')runScript(STORY.sign(key,S1));
    if(kind==='chest'){const c=MAPS[S1.map].chests.find(o=>o.item===key&&!S1.chests[o.id]&&near(o,S1.x,S1.y));S1.chests[c.id]=true;S1.items[c.item]=(S1.items[c.item]||0)+c.n;add('other',1.5);}
    return;
  }
  assert.fail('kept being interrupted on the way to '+key);
};
const other=sec=>add('other',sec),npc=(...ids)=>ids.forEach(i=>go('npc',i)),sign=(...k)=>k.forEach(i=>go('sign',i)),chest=(...k)=>k.forEach(([i,m])=>go('chest',i,m)),trig=k=>go('trigger',k);
const walkTo=go;go=(kind,key,map)=>{optional=/^(mem_lamp_\d|page|bellclapper|ironore|locket|cat|lib_book\d|mara|fenn|ilse|garden_help|village_board|woods_warn|marsh_warn|shrine_\w+|lamphouse_(height|bed|table)|hall_plaque|citadel_plaque|grave|pass_sign)$/.test(key);walkTo(kind,key,map);optional=false;};
const PLAN={
  '1 Arrival':()=>{const w=MAPS.hearthgarden.warps.find(w=>w.to==='home');S1.x=w.tx;S1.y=w.ty;runScript(STORY.intro(S1));other(45);sign('home_mail','garden_help');other(50);npc('pip','wren','rowan');sign('village_board');npc('mara');other(40);npc('odette');},
  '2 The Grove':()=>{sign('woods_warn','mem_lamp_1');trig('cat');chest(['greatsalve','whisperwood']);sign('shrine_grove');trig('boss_grove');other(20);},
  '3 Mending':()=>{npc('wren','pip','bram','bram');other(35);npc('rowan','ilse','mara');other(40);go('map','home');other(45);},
  '4 The Tide':()=>{npc('fenn');sign('marsh_warn','mem_lamp_2');chest(['bellclapper']);npc('fenn');chest(['page','sunken_shrine']);trig('boss_tide');sign('shrine_tide');other(20);},
  '5 The Deep':()=>{npc('fenn','odette');sign('pass_sign','mem_lamp_3');chest(['ironore','mine1'],['ironore','mine1']);sign('mem_lamp_4');chest(['ironore','mine2'],['locket']);trig('boss_deep');other(20);},
  '6 The Long Night':()=>{trig('long_night');},
  '7 The Morning After':()=>{npc('pip','wren','odette');other(25);npc('bram','bram');other(25);npc('mara');other(40);npc('ilse','rowan','rowan');sign('village_board','grave');go('map','home');other(45);sign('home_mail');},
  '8 Lamphouse, Dream':()=>{sign('lamphouse_table','lamphouse_height','lamphouse_bed');trig('dream');npc('young_rowan','young_aldric');trig('dream_end');npc('rowan','rowan','odette');},
  '9 The Citadel, his death':()=>{sign('mem_lamp_5');chest(['coat_dawn']);sign('citadel_plaque','hall_plaque');chest(['sword_ember']);other(20);sign('lib_book1','lib_book2','lib_book3','mem_lamp_6');chest(['greatsalve','throne']);trig('boss_king');},
  '10 The Vigil':()=>{burnt=[[],['song'],[],['snow'],['bowls']];for(let k=0;k<5;k++){sign('vigil_lamp','vigil_shelf',...(k%2?['vigil_bed']:['vigil_table']));trig('vigil_edge');}},
  '11 The Hollow':()=>{npc('aldric');trig('boss_hollow');},
  '12 Epilogue':()=>{runScript(STORY.ending('dawn',S1));},
};
for(const c in PLAN){chapter=c;PLAN[c]();}
assert.strictEqual(ended,'dawn');
const min=x=>(x/60).toFixed(1).padStart(6),sum={read:0,walk:0,fight:0,other:0};
console.log('\nfirst playthrough, minutes'.padEnd(28)+'  read  walk fight other total');
for(const[c,t]of Object.entries(TIME)){for(const k in t)sum[k]+=t[k];console.log('  '+c.padEnd(24)+min(t.read)+min(t.walk)+min(t.fight)+min(t.other)+min(t.read+t.walk+t.fight+t.other));}
const total=Object.values(sum).reduce((a,b)=>a+b)/60;
console.log('  '+'total'.padEnd(24)+min(sum.read)+min(sum.walk)+min(sum.fight)+min(sum.other)+total.toFixed(1).padStart(6),' ',readWords,'words,',fightsWon,'fights, levels at bosses',JSON.stringify(LEVEL));
for(const id in K)assert(LEVEL[id]>=K[id].lvl-1,'too low for '+id+' without grinding: '+LEVEL[id]);
const main=total-aside/60;console.log('  the main story alone: '+main.toFixed(1));assert(main>=85&&main<=108,'pacing: '+main.toFixed(1)+' minutes');
console.log('ok:',checked,'steps checked,',said.size,'distinct lines, endings',ends);
