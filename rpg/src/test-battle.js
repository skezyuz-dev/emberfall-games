// node src/test-battle.js : plays whole battles through the public API with stub DOM, canvas and modules.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');

const FILE=process.argv[2]||path.join(__dirname,'battle.js'); // another file can be tested before it replaces battle.js
/* ---------- stubs ---------- */
let rects=0;
const bad=v=>typeof v==='number'&&!Number.isFinite(v);
const makeCtx=canvas=>new Proxy({canvas},{
  get:(o,k)=>k in o?o[k]:(...a)=>{rects++;assert(!a.some(bad),'non-finite argument to ctx.'+String(k));if(k==='drawImage')assert(a[0]&&a[0].tag==='canvas','drawImage needs a canvas');},
  set:(o,k,v)=>{assert(!bad(v)&&v!==undefined,'bad ctx.'+String(k));o[k]=v;return true;}});
class El{
  constructor(tag){this.tag=tag;this.kids=[];this.style={};this.className='';this.text='';}
  appendChild(c){this.kids.push(c);return c;}
  replaceChildren(){this.kids=[];this.text='';}
  setAttribute(){}
  scrollIntoView(){}
  getContext(){return this.ctx=this.ctx||makeCtx(this);}
  get textContent(){return this.text+this.kids.map(k=>k.textContent).join('');}
  set textContent(v){this.kids=[];this.text=String(v);}
  set innerHTML(v){throw Error('innerHTML must not be used');}
  all(cls,o=[]){if(this.className.split(' ').includes(cls))o.push(this);this.kids.forEach(k=>k.all(cls,o));return o;}
}
const root=new El('div'),head=new El('head'),log=[];
const document={head,createElement:t=>new El(t),getElementById:id=>id==='battleUI'?root:head.kids.find(k=>k.id===id)||null};
const mv=(kind,mult=1,weight=1)=>({name:kind+' move',kind,mult,weight,text:'It uses '+kind});
const foe=(name,hp,atk,moves,more)=>({name,hp,atk,def:1,spd:3,xp:8,gold:5,drop:[['ironore',1]],moves,intro:name+' appears',...more});
const STORY={
  items:{salve:{name:'Salve',desc:'x',type:'use',heal:30},tonic:{name:'Tonic',desc:'x',type:'use',mp:15},ironore:{name:'Iron <b>ore</b>',desc:'x',type:'mat'},sword_rust:{name:'Rusty',desc:'x',type:'weapon',atk:2},coat_wool:{name:'Wool',desc:'x',type:'armor',def:1}},
  skills:{embercut:{name:'Embercut',desc:'x',mp:4},rootmend:{name:'Rootmend',desc:'x',mp:6},forgeblow:{name:'Forgeblow',desc:'x',mp:9},tidemirror:{name:'Tidemirror',desc:'x',mp:5}},
  foes:{slime:foe('Slime',14,4,[mv('hit')]),dummy:foe('Dummy',9999,6,[mv('hit')]),brute:foe('Brute',900,90,[mv('hit')]),surger:foe('Surger',300,10,[mv('surge',2.5)]),
    trick:foe('Trickster',260,6,['hit','fire','multi','heal','guard','surge','drain'].map(k=>mv(k,k==='multi'?.5:1))),
    wolfish:foe('Wolfish',20,5,[mv('hit'),mv('multi',.5)]),
    thornmother:foe('Thornmother',90,9,[mv('hit'),mv('surge',2.4),mv('heal',2)],{boss:true,xp:200,gold:80})}
};
const sounds=new Set();let music;
const AUDIO={sfx:n=>sounds.add(n),music:n=>{music=n;}};
const ANIM={hero:/^(idle|attack|cast|guard|hurt|item|win|down)$/,foe:/^(idle|attack|hurt|die)$/};
const pose=(k,x,y,t,o)=>{assert(!bad(x)&&!bad(y)&&!bad(t));assert(ANIM[k].test(o.anim),'anim '+o.anim);assert(o.p>=0&&o.p<=1.0001,k+' p out of range: '+o.p);};
const drawn=new Set(),sizes=new Set(); // hero variants and foe sizes seen
const ARTC={icon(c,id){assert(id);},hero(c,x,y,t,o){pose('hero',x,y,t,o);assert(o.weapon);drawn.add(o.variant||'');},foe(c,id,x,y,t,o){assert(STORY.foes[id]||id==='small_hollow');sizes.add(o.size);pose('foe',x,y,t,o);}};
const ARTW={backdrop(c,b,w,h){assert(b&&w===480&&h===270);}};
// seeded random so a failure repeats; `force` pins it for one-sided checks
let seed=1,force=null;const math=Object.create(Math,Object.getOwnPropertyDescriptors(Math));
math.random=()=>force!==null?force:(seed=(seed*1664525+1013904223)>>>0)/4294967296;
const BATTLE=vm.runInNewContext(fs.readFileSync(FILE,'utf8')+';BATTLE',{document,STORY,AUDIO,ARTC,ARTW,Math:math,matchMedia:()=>({matches:false})});

/* ---------- driver ---------- */
const screen=new El('canvas'),ctx=screen.getContext('2d');
const state=o=>({hp:60,maxHp:60,mp:20,maxMp:20,atk:8,def:2,lvl:1,xp:0,gold:60,items:{salve:3,tonic:1,ironore:1},flags:{},weapon:'sword_rust',armor:'coat_wool',skills:['embercut','rootmend','forgeblow','tidemirror'],...o});
const buttons=()=>root.all('bt-b'),targets=()=>root.all('bt-t');
const pick=label=>{ // move the cursor with keys until the wanted entry is lit, then OK
  for(let i=0;i<12;i++){if(root.all('on')[0].textContent.startsWith(label))return BATTLE.key('ok');BATTLE.key('right');}
  throw Error('no menu entry '+label+' in '+buttons().map(b=>b.textContent));
};
function sane(S){
  for(const k of['hp','mp','maxHp','maxMp','atk','def','lvl','xp','gold'])assert(Number.isInteger(S[k])&&S[k]>=0,k+'='+S[k]);
  assert(S.hp<=S.maxHp&&S.mp<=S.maxMp);assert(S.xp<Math.round(20*S.lvl**1.5));
  for(const id in S.items)assert(S.items[id]>0&&STORY.items[id],'item '+id);
}
// turn(S) acts whenever the main menu is open. timing: 'good' presses on contact, 'mash' presses every frame.
function play(name,foes,S,turn,o={}){
  let ends=0,result,ms=0,left=0;const menus=()=>buttons().length||targets().length;
  BATTLE.start({foes,biome:'woods',S,boss:o.boss,onEnd:r=>{ends++;result=r;assert(!BATTLE.active);}});
  assert(BATTLE.active&&root.style.display==='block');
  while(BATTLE.active&&ms<9e5){
    BATTLE.update(16);ms+=16;if(ms%64===0)BATTLE.draw(ctx,ms);sane(S);
    if(!BATTLE.active)break;
    if(menus()&&!ends){turn(S,left++);sane(S);}
    else if(o.mash||root.all('go').length)BATTLE.key('ok');
  }
  assert.strictEqual(ends,1,name+': onEnd fired '+ends+' times after '+ms+'ms');
  BATTLE.update(16);BATTLE.draw(ctx,0);BATTLE.key('ok');assert.strictEqual(ends,1);
  assert.strictEqual(root.kids.length,0);assert.strictEqual(root.style.display,'none');
  console.log('ok  '+name.padEnd(28)+result.padEnd(6)+(ms/1000).toFixed(1)+'s, '+left+' turns');return result;
}
const attack=()=>{if(targets().length)return BATTLE.key('ok');pick('Attack');};

/* ---------- battles ---------- */
let S=state();
assert.strictEqual(play('win',['slime'],S,attack),'win');
assert.deepStrictEqual([S.xp,S.gold,S.items.ironore,S.lvl],[8,65,2,1]);assert(music===null&&sounds.has('win'));

S=state({xp:15,hp:40,mp:7,items:{salve:30}});play('level-up twice',['thornmother'],S,()=>{if(S.hp<30&&S.items.salve){pick('Item');pick('Salve');}else attack();},{boss:true});
{ // 215 xp: 20 -> 2, 57 -> 3, 104 -> 4, 34 left
  assert.deepStrictEqual([S.lvl,S.xp,S.maxHp,S.maxMp,S.atk,S.def],[4,34,90,32,14,5]);assert(sounds.has('level')&&sounds.has('roar'));
}
S=state({hp:20});assert.strictEqual(play('lose',['brute'],S,attack),'lose');assert.strictEqual(S.hp,0);assert(S.xp===0&&S.gold===60);

force=.5;S=state();assert.strictEqual(play('flee',['slime','slime'],S,()=>pick('Flee')),'flee');assert(S.gold===60);
let tries=0;force=null;S=state({hp:500,maxHp:500});
play('flee after being blocked',['dummy'],S,()=>{force=tries++?.5:.7;pick('Flee');});assert.strictEqual(tries,2);force=null;

S=state({maxHp:900,hp:900});let aimed=false;
play('three foes, aimed by mouse',['slime','slime','surger'],S,()=>{
  const t=targets();if(!t.length)return pick('Attack');
  if(!aimed){aimed=true;assert.deepStrictEqual(t.map(b=>b.textContent),['Slime A','Slime B','Surger']);BATTLE.key('back');assert.strictEqual(targets().length,0);return;}
  t[0].onclick({stopPropagation(){}});
});
assert(aimed&&S.xp+20*(S.lvl>1)===24);

{ // every skill, both consumables, guard, and refusals
  S=state({maxHp:400,hp:120,maxMp:60,mp:60});const plan=['embercut','rootmend','forgeblow','tidemirror','guard','salve','tonic','flee'];let hp0;
  const names={embercut:'Embercut',rootmend:'Rootmend',forgeblow:'Forgeblow',tidemirror:'Tidemirror'};
  force=.5;
  play('skills, guard and items',['dummy'],S,()=>{
    const a=plan.shift(),mp=S.mp,hp=S.hp;
    if(names[a]){pick('Skill');assert.strictEqual(buttons().length,4);pick(names[a]);assert.strictEqual(S.mp,mp);}
    else if(a==='salve'||a==='tonic'){pick('Item');assert.strictEqual(buttons().length,2,'materials are not usable');if(a==='tonic')hp0=mp;pick(a==='salve'?'Salve':'Tonic');}
    else pick(a==='guard'?'Guard':'Flee');
  });
  assert.strictEqual(S.items.salve,2);assert(!('tonic'in S.items));
  // 60-4-6-9-5 = 36, guard +2, tonic +15
  assert.strictEqual(S.mp,53);
  // foe deals 6*1-3=3 a turn at force .5; heal 35% of 400, salve 30; two mirrored hits of 1.5 -> 2 (the second also guarded -> 1)
  assert.strictEqual(S.hp,120-3+140-3-3-2-1+30-3-3);
  for(const s of['fire','root','heal','surge','mirror','guard'])assert(sounds.has(s),s);
}
{ // off entries are refused
  S=state({mp:0,items:{}});let n=0;
  play('refusals',['dummy'],S,()=>{
    if(n++){force=.5;return pick('Flee');}
    pick('Item');assert(root.all('main').length);pick('Skill');pick('Embercut');assert(buttons().length===4,'too little MP must not cast');BATTLE.key('back');assert(root.all('main').length);
  });force=null;
  S=state();let boss=0;STORY.foes.thornmother.hp=1;play('no fleeing a boss',['thornmother'],S,()=>{if(!boss++){pick('Flee');assert(root.all('main').length);return;}attack();});
}
{ // exact timing and guard maths, with random pinned: no crit, no spread
  const hit=(timing,act)=>{ // returns [damage dealt in one attack, damage taken]
    force=.5;const S=state({hp:200,maxHp:200});let ends=0,ms=0;STORY.foes.dummy.atk=43;
    BATTLE.start({foes:['dummy'],biome:'cave',S,onEnd:()=>ends++});
    const run=stop=>{let k=0;while(!stop()&&k++<2000)BATTLE.update(10);assert(k<2000);};
    run(()=>buttons().length);pick(act);
    // times are ms from choosing the command
    sounds.clear();let good=0;
    for(;!buttons().length&&ms<20000;ms+=10){
      BATTLE.update(10);
      if(timing!==null&&ms>=timing&&!buttons().length){timing=null;BATTLE.key('ok');if(sounds.has('coin'))good=1;}
    }
    const hp=S.hp;while(BATTLE.active){if(buttons().length)pick('Flee');BATTLE.update(16);}assert.strictEqual(ends,1);STORY.foes.dummy.atk=6;
    return{taken:200-hp,good};
  };
  assert.deepStrictEqual(hit(null,'Attack'),{taken:40,good:0});
  assert.deepStrictEqual(hit(null,'Guard'),{taken:20,good:0});
  assert.deepStrictEqual(hit(450,'Attack'),{taken:40,good:1},'player hit timed at 70ms before contact');
  assert.deepStrictEqual(hit(250,'Attack'),{taken:40,good:0},'an early press does not count');
  // sweep one press across the foe turn: some press must block 60% of it
  let braced=0;for(let t=900;t<2600;t+=60){const r=hit(t,'Guard');assert(r.taken===(r.good?8:20),JSON.stringify(r));braced+=r.good;}
  assert(braced>=2,'brace window too small');force=null;
}
{ // 10 attack - 1 defence = 9: leaves a 10 hp foe standing, while a timed 13.5 fells it
  STORY.foes.slime.hp=10;const turns=press=>{force=.5;let n=0,e=0;const S=state({hp:200,maxHp:200});BATTLE.start({foes:['slime'],biome:'cave',S,onEnd:()=>e++});
    for(let ms=0,k=0;!e&&k<4000;k++){BATTLE.update(10);ms+=10;if(buttons().length){n++;ms=0;pick('Attack');}else if(ms===press||root.all('go').length)BATTLE.key('ok');}force=null;assert.strictEqual(e,1);return n;};
  assert.strictEqual(turns(-1),2);assert.strictEqual(turns(450),1);STORY.foes.slime.hp=14;
}
{ // tricks: every pattern is legal, a masher blocks almost nothing, and falling for a feint wastes the block behind it
  const T=vm.runInNewContext(fs.readFileSync(FILE,'utf8').replace('get active','get B(){return B;},get active')+';BATTLE',{document,STORY,AUDIO,ARTC,ARTW,Math:math,matchMedia:()=>({matches:false})}),kinds=['hit','drain','fire','multi','surge'];
  const FOES='slime wolf sporecap thornling bat golem emberling wisp crab frostling guard wraith scarecrow glassback moth stagmaw thornmother cinderwyrm drownedbell king hollow'.split(' ');
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  for(const id of FOES)for(const late of[false,true])for(const k of kinds)for(const plan of T.rules.plans(id,k,late)){
    const hits=plan.filter(s=>!s.fake);assert(hits.length>0&&hits.length<=10,id+' '+k+': 1 to 10 contacts');assert(!plan[plan.length-1].fake,id+': a feint must lead to a blow');
    for(const s of plan){const ms=s.ms||s;assert(ms>=250&&ms<=1300&&(s.hold||0)<=620,id+' swing length');assert(!s.hold||ms>=400,id+' hangs too early');}
  }
  for(const id of FOES)assert(T.rules.barbed(id)||kinds.some(k=>!same(T.rules.plans(id,k),T.rules.plans('nobody',k))),id+' has a trick');
  for(const id of FOES.slice(-6))assert(kinds.filter(k=>!same(T.rules.plans(id,k,true),T.rules.plans(id,k,false))).length>=3,id+' changes at half health');
  // each player answers every swing of every foe; returns the share of real contacts blocked
  const keep=STORY.foes,share=player=>{let n=0,ok=0;
    for(const id of FOES)for(const kind of kinds){
      STORY.foes={...keep,[id]:foe(id,99999,4,[mv(kind)],{boss:FOES.indexOf(id)>14})};
      const S=state({hp:9000,maxHp:9000});let end=0,turns=0,gap=0,last;T.start({foes:[id],biome:'cave',S,onEnd:()=>end++});
      while(turns<9&&!end){T.update(16);const b=T.B,t=b.tm;if(b.menu){if(++turns===5)b.foes[0].hp=40000;b.menu.i=2;T.key('ok');continue;} // always Guard; the later half of the turns is past half health
        if(!t)continue;if(t!==last){last=t;if(!t.fake)n++;}
        if(player==='mash'){if((gap-=16)<=0){gap=90+math.random()*160;T.key('ok');}}
        else if(t.fake?player==='fooled'&&t.see<200:t.left<60)if(!t.res)T.key('ok');
        if(t.res==='good'&&!t.told){t.told=1;ok++;}
      }
      STORY.foes=keep;force=.5;T.B.boss=false;if(T.B.menu)T.B.menu.opts[4].off=false;while(T.active){if(T.B.menu){T.B.menu.i=4;T.key('ok');}T.update(16);}force=null;
    }return ok/n;};
  seed=5;const mash=share('mash'),fair=share('fair'),fooled=share('fooled');
  assert(mash<.12,'mashing blocks '+mash);assert.strictEqual(fair,1,'every contact can be blocked by one press on time');assert(fooled<.95,'feints cost something: '+fooled);
  console.log('ok  tricks: masher blocks '+(mash*100).toFixed(1)+'%, fooled by every feint '+(fooled*100).toFixed(0)+'%, on time 100%');
}
S=state({hp:60,maxHp:60});let warned=0;
play('surge hint',['surger'],S,()=>{if(targets().length)return attack();if(root.textContent.includes('about to surge')){warned++;assert(root.all('hint').length);pick('Guard');}else attack();});
assert(warned>0);
for(let i=0;i<12;i++){ // soak every move kind with random play
  seed=100+i;S=state({hp:150,maxHp:150,mp:60,maxMp:60});
  play('soak '+i,['trick','thornmother','slime'].slice(0,1+i%3),S,()=>{const b=root.all('main').length?buttons()[math.random()*4|0]:[...buttons(),...targets()][math.random()*(buttons().length+targets().length)|0];b.onclick({stopPropagation(){}});if(!root.all('main').length&&buttons().length&&buttons().every(x=>x.className.includes('off')))BATTLE.key('back');},{mash:i%2===1});
}
STORY.foes.thornmother.hp=90;
/* ---------- Tobin, the Vigil and the last fight: one instance whose state can be read ---------- */
const inner=()=>vm.runInNewContext(fs.readFileSync(FILE,'utf8').replace('get active','get B(){return B;},get active')+';BATTLE',{document,STORY,AUDIO,ARTC,ARTW,Math:math,matchMedia:()=>({matches:false})});
/* o: party, turn(B,choose,n) at every menu, each(B) every frame, press 'good' to time everything. Returns what happened. */
function watch(foes,S,o){
  const T=inner(),said=[],beats=[],r={T,S,said,beats,end:null,ms:0};let last='',beat=0,n=0;drawn.clear();
  T.start({foes,biome:'hollow',S,boss:o.boss,party:o.party,onEnd:x=>{r.end=x;}});
  const choose=label=>{const m=T.B.menu,i=m.opts.findIndex(q=>q.label===label);assert(i>=0,'no '+label+' in '+m.opts.map(q=>q.label));m.i=i;T.key('ok');};
  for(;!r.end&&r.ms<9e5;r.ms+=16){
    T.update(16);if(r.ms%96===0)T.draw(ctx,r.ms);sane(S);const b=T.B;if(!b||r.end)break;
    const s=root.all('bt-msg')[0].textContent;assert(!/artner|Lampkeeper/.test(s),s);if(s!==last)said.push(last=s);
    if(o.each)o.each(b,r);if(!T.B)break;
    if(b.menu){assert(n++<400,'too many turns');if(b.menu.opts[0].at)T.key('ok');else o.turn(b,choose,n);}
    else if(b.over)T.key('ok');
    else if(o.press&&b.tm&&!b.tm.fake&&b.tm.left<50&&!b.tm.res)T.key('ok');
  }
  assert(r.end,'the fight never ended');T.update(16);assert.strictEqual(root.kids.length,0);return r;
}
STORY.memories={song:{name:'The lamp song',line:'There was a wrong word in it.',kind:'still',answer:'I will leave a ham.'},bowls:{name:'Two bowls',line:'She laughed.',kind:'heal'},snow:{name:'The day it snowed',line:'I was too hot.',kind:'ward'},window:{name:'The lamp on the sill',line:'I am not there.',kind:'burst'},name:{name:'My name',line:'It was two notes.',kind:'blaze'}};
STORY.forgotten=S=>S.vigil&&!S.vigil.left.includes('name')?['Aldric']:[];
STORY.foes.hollow=foe('The Hollow',1000,12,[mv('hit')],{boss:true});STORY.foes.surgeling=foe('Surgeling',900,30,[mv('surge',2)]);
const IDS=Object.keys(STORY.memories),keeper=(night,left=IDS,o)=>state({hp:90,maxHp:90,mp:0,maxMp:0,atk:10,def:3,items:{},skills:[],gold:0,vigil:{night,left:[...left]},...o});
{ // Tobin fights beside the player on his own
  assert(BATTLE.ai===true,'the engine looks for this');const ai={role:'ai'};let r,S=state({hp:300,maxHp:300,hp2:300,mp2:20,items:{}});let twins=0,singles=0;
  r=watch(['slime','slime'],S,{party:ai,turn:(b,c)=>{assert.strictEqual(b.foes[0].maxHp,19,'14 x 1.35');assert(!b.asking||!root.textContent.includes('Waiting'));assert(root.textContent.includes('Tobin '+S.hp2+'/300'));c('Twin Flame');}});
  assert.strictEqual(r.end,'win');assert(r.said.some(s=>s.startsWith('Twin Flame!')));assert(!('hp2'in S)===false&&S.hp2>0);
  assert(drawn.has('partner')&&drawn.has(''),'The first hero and Tobin are both drawn');
  // every attack of the player's becomes a Twin Flame; his timing succeeds about 60% of the time
  let good=0,all=0;S=state({hp:3000,maxHp:3000,hp2:3000,items:{}});STORY.foes.dummy.hp=90000;
  watch(['dummy'],S,{party:ai,turn:(b,c,n)=>{if(n>70){b.boss=false;force=.5;return c('Flee');}c('Twin Flame');},each:b=>{for(const q of b.nums)if(!q.seen&&q.s==='TIMED!'){q.seen=true;good++;}if(b.beat!==all.b&&b.tm){}}});force=null;STORY.foes.dummy.hp=9999;
  assert(good/70>.45&&good/70<.75,'Tobin times '+good+' of 70');
  // a surge aimed at him: he guards, and the menu does not promise a Twin Flame that round
  S=state({hp:900,maxHp:900,hp2:900,atk:30,items:{}});let braced=0;
  watch(['surgeling'],S,{party:ai,turn:(b,c)=>{const f=b.foes[0];if(f.charge&&f.aim===1){braced++;assert(!b.menu.opts.some(q=>q.label==='Twin Flame'));assert(root.textContent.includes('Tobin is bracing'));c('Attack');return;}c('Twin Flame');},each:b=>{if(b.foes[0].charge&&b.foes[0].aim===1&&b.tm&&b.tm.y<140)assert(b.tm);}});assert(braced>0);
  // the player falls: he spends a salve on them, never more than one in three rounds; without any he fights on alone
  S=state({hp:1,maxHp:200,hp2:200,def:0,items:{salve:9}});STORY.foes.biter=foe('Biter',700,30,[mv('hit')]);const used=[];let salves=9;
  watch(['biter'],S,{party:ai,turn:(b,c)=>c('Guard'),each:b=>{const q=S.items.salve||0;if(q<salves){salves=q;used.push(b.round);}}});
  assert(used.length>1,'salves used');used.reduce((a,b)=>{assert(b-a>=3,'rounds '+used);return b;});
  S=state({hp:1,maxHp:400,hp2:400,atk:40,def:20,items:{}});r=watch(['biter'],S,{party:ai,turn:(b,c)=>c('Guard')});assert.strictEqual(r.end,'win');assert(S.hp>=100&&S.hp2>0,'the fallen hero stands after a win');
  S=state({hp:9,hp2:9,items:{}});r=watch(['brute'],S,{party:ai,turn:(b,c)=>c(b.menu.opts[0].label)});assert.strictEqual(r.end,'lose');assert(S.hp===0&&S.hp2===0,'lost only when both are down');
  console.log('ok  Tobin as the second hero');
}
{ // after he is gone: the entry stays, grey, and his lantern answers once
  const gone={tobin_gone:true};let S=state({hp:200,maxHp:200,flags:{...gone}}),n=0;
  let r=watch(['slime'],S,{turn:(b,c)=>{const o=b.menu.opts[0];assert(o.label==='Twin Flame'&&o.off&&b.menu.opts.length===6&&b.menu.i===1);if(!n++){c('Twin Flame');assert(b.menu,'it cannot be chosen');}c('Attack');}});
  assert(!r.said.some(s=>s.includes('Three'))&&root.textContent==='');
  for(const[name,o,test]of[['a fall',{hp:1,maxHp:200},s=>s.hp>0],['a win in sight',{hp:900,maxHp:900,atk:200},()=>true]]){
    S=state({...o,flags:{...gone},items:{}});let lit=0,was=false;
    r=watch(['hollow'],S,{boss:true,turn:(b,c)=>c(b.lit&&name==='a fall'?'Attack':'Attack'),each:b=>{if(b.ghost&&!was)lit++;was=!!b.ghost;}});
    assert.strictEqual(lit,1,'his lantern answers once after '+name);assert(test(S)||r.end==='lose');assert(r.said.some(s=>s.includes('Tobin')));
  }
  S=state({hp:1,maxHp:200,items:{}});r=watch(['hollow'],S,{boss:true,turn:(b,c)=>c('Attack')});assert.strictEqual(r.end,'lose','no lantern while he lives');
  console.log('ok  after Tobin');
}
{ // the last fight: kept memories answer once each, at fixed points, and lost ones do not
  const run=ids=>{const S=state({hp:4000,maxHp:4000,mp:0,atk:40,def:0,items:{},flags:Object.fromEntries(ids.map(k=>['kept_'+k,true]))}),at=[];
    const r=watch(['hollow'],S,{boss:true,turn:(b,c)=>c('Attack'),each:b=>{for(const k in b.answered)if(!at.some(a=>a[0]===k))at.push([k,b.foes[0].hp/1000]);}});assert.strictEqual(r.end,'win');return{at,r};};
  const a=run(IDS);assert.deepStrictEqual(a.at.map(x=>x[0]),IDS);a.at.forEach(([,hp],i)=>assert(hp<=[.85,.7,.55,.4,.25][i]&&hp>0,IDS[i]+' at '+hp));
  assert(a.r.said.some(s=>s.startsWith('I will leave a ham.')&&s.includes('loses its turn'))&&a.r.said.some(s=>s.startsWith('It was two notes.')));
  assert.deepStrictEqual(run(['snow','name']).at.map(x=>x[0]),['snow','name']);assert.deepStrictEqual(run([]).at,[]);
  console.log('ok  kept memories answer');
}
{ // the Vigil
  const counts=[[1,4,0],[40,5,1],[1200,5,2],[5000,6,3],[10957,6,4]];
  for(const[night,rounds,size]of counts){
    const S=keeper(night);let n=0;const r=watch(['small_hollow'],S,{press:true,turn:(b,c)=>{n++;assert.deepStrictEqual([...b.menu.opts.map(o=>o.label)],['Strike','Hold','Remember']);assert.strictEqual(b.vigil.until,rounds-n+1);c(b.foes[0].charge?'Hold':'Strike');}});
    assert.strictEqual(r.end,'win');assert.strictEqual(n,rounds);assert.strictEqual(S.vigil.left.length,5,'a player who times everything keeps everything');assert(sizes.has(size)&&drawn.has('aldric'));sizes.clear();
    assert(S.xp===0&&S.gold===0&&S.lvl===1&&music===null===false);
  }
  // each memory burned from the menu: gone for good, an empty place in the list, and its own effect
  for(const id of IDS){
    const S=keeper(1200);let n=0,b0,hp=0,line=0;const m=STORY.memories[id];
    const r=watch(['small_hollow'],S,{press:true,turn:(b,c)=>{n++;b0=b;
      if(b.menu.mem){if(!b.burned){b.burned=1;c(m.name);}else{assert.deepStrictEqual([...b.menu.opts.map(o=>o.label)],IDS.map(k=>k===id?'':STORY.memories[k].name));assert(b.menu.opts[IDS.indexOf(id)].off);b.menu.i=IDS.indexOf(id);b.seen=true;b.menu.back();}return;}
      if(n===1){if(id==='bowls')S.hp=30;return c('Remember');}if(b.burned&&!b.seen)return c('Remember');c('Hold');},
      each:b=>{if(root.all('bt-msg')[0].textContent===m.line)line+=16;hp=Math.max(hp,S.hp);}});
    assert.strictEqual(r.end,'win');assert(!S.vigil.left.includes(id)&&S.vigil.left.length===4);assert(line>=1500,'the line can be read: '+line);
    const rounds=b0.round;if(id==='name')assert.strictEqual(rounds,1);if(id==='window')assert.strictEqual(rounds,3);if(id==='bowls')assert.strictEqual(hp,90);if(id==='snow')assert(r.said.some(s=>s.includes('too warm')));if(id==='song')assert(r.said.filter(s=>s.includes('listening')).length>=1);
  }
  // it never ends in defeat: each fall costs one memory, chosen by the player, and then there is nothing to pay with
  // whether the last fall comes before the night ends is luck, so look for a seed where it does
  let S,r,picks,label='HP';STORY.foes.small_hollow={atk:900};
  for(let i=1;label==='HP'&&i<60;i++){seed=i;picks=0;S=keeper(10957,IDS,{});
  r=watch(['small_hollow'],S,{turn:(b,c)=>{if(b.menu.mem){assert(!b.menu.back);picks++;return c(b.menu.opts.filter(o=>!o.off).pop().label);}c('Hold');},each:b=>{if(b.vigil.blank){label=root.all('bt-g')[0].textContent;assert.strictEqual(S.vigil.left.length,0);}}});}
  assert.strictEqual(r.end,'win');assert.strictEqual(picks,5);assert.strictEqual(S.vigil.left.length,0);assert.strictEqual(label,'','the HP label and number go blank');assert(r.said.some(s=>s.includes('nothing left to burn')));
  assert(r.said.every(s=>!s.includes('Aldric')));delete STORY.foes.small_hollow;
  console.log('ok  the Vigil, five nights, five memories');
}
/* ---------- co-op: two separate BATTLE instances joined by a delayed, ordered link ---------- */
force=null;
const CODE=fs.readFileSync(FILE,'utf8')+';BATTLE',KEEP=['hp','mp','hp2','mp2','maxHp','maxMp','atk','def','lvl','xp','gold'];
const clone=o=>JSON.parse(JSON.stringify(o));
function makeSide(role){
  const root=new El('div'),head=new El('head'),screen=new El('canvas'),heard=new Set();
  const document={head,createElement:t=>new El(t),getElementById:id=>id==='battleUI'?root:head.kids.find(k=>k.id===id)||null};
  const T=vm.runInNewContext(CODE,{document,STORY,AUDIO:{sfx:n=>heard.add(n),music(){}},ARTC,ARTW,Math:math,matchMedia:()=>({matches:false})});
  return{role,T,root,heard,ctx:screen.getContext('2d'),box:[],ends:[],turns:0,sent:[],last:0,
    menu:()=>root.all('main').length>0&&root.all('bt-b').length>0,targets:()=>root.all('bt-t'),
    pick(label){for(let i=0;i<12;i++){if(root.all('on')[0].textContent.startsWith(label))return T.key('ok');T.key('right');}throw Error(role+': no entry '+label);}};
}
const act=(p,...labels)=>{for(const l of labels)if(p.menu()||root0(p))p.pick(l);};const root0=p=>p.root.all('on').length>0;
/* o: S fields, foes, delay (ms or fn), guestLate (ms the guest's start trails the host's; negative = leads), turn(p,n,o), each(ms,h,g), press */
function duo(name,foes,o={}){
  const h=makeSide('host'),g=makeSide('guest'),S=state({hp2:60,mp2:20,...o.S}),delay=o.delay||(()=>50+math.random()*250);h.S=S;g.S=clone(S);h.mate=g;g.mate=h;
  const late=o.guestLate||0;let ms=0,started=0;
  const link=(from,to)=>m=>{assert(JSON.stringify(m).length<1500,'message too big');const at=Math.max(from.last,ms+(typeof delay==='function'?delay():delay));from.last=at;from.sent.push(clone(m));to.box.push([at,clone(m)]);};
  const begin=p=>{started++;p.T.start({foes,biome:'woods',S:p.S,boss:o.boss,party:{role:p.role,hay:o.hay,send:link(p,p.mate)},onEnd:r=>{p.ends.push(r);assert(!p.T.active);}});};
  const turn=o.turn||(p=>act(p,'Attack'));
  for(;ms<6e5;ms+=16){
    if(ms===Math.max(0,-late))begin(h);if(ms===Math.max(0,late))begin(g);
    for(const p of[h,g]){
      while(p.box.length&&p.box[0][0]<=ms)p.T.net(p.box.shift()[1]);
      if(!p.T.active||p.frozen)continue;
      p.T.update(16);if(!p.T.active)continue;
      if(ms%160===0)p.T.draw(p.ctx,ms);
      assert(!/artner|Lampkeeper/.test(p.root.textContent),p.root.textContent);
      if(p.menu()){turn(p,p.turns++,o);if(!p.T.active)continue;}
      if(p.targets().length&&!o.manual)p.T.key('ok');
      if(p.root.all('go').length&&!o.noOk)p.T.key('ok');else if(o.mash&&!p.menu()&&ms%o.mash===0)p.T.key('ok');
    }
    sane(S);for(const k of['hp2','mp2'])assert(Number.isInteger(S[k])&&S[k]>=0&&S[k]<=S[k==='hp2'?'maxHp':'maxMp'],k+'='+S[k]);
    if(o.each&&o.each(ms,h,g)==='stop')break;
    if(started===2&&!h.T.active&&!g.T.active&&!h.box.length&&!g.box.length)break;
  }
  assert(ms<6e5,name+' never ended');
  if(!o.cut){
    assert.strictEqual(h.ends.length,1,name+': host onEnd');assert.strictEqual(g.ends.length,1,name+': guest onEnd');assert.strictEqual(h.ends[0],g.ends[0]);same(h.S,g.S,name);
  }
  for(const p of[h,g])if(!p.T.active){p.T.update(16);p.T.key('ok');p.T.leave();assert(p.ends.length<=1);assert.strictEqual(p.root.kids.length,0);}
  console.log('ok  co-op '+name.padEnd(34)+(h.ends[0]||'-').padEnd(6)+(ms/1000).toFixed(1)+'s');return{h,g,ms};
}
const same=(a,b,name)=>{for(const k of KEEP)assert.strictEqual(b[k],a[k],name+': '+k+' differs');assert.strictEqual(JSON.stringify(Object.entries(b.items).sort()),JSON.stringify(Object.entries(a.items).sort()),name+': items differ');};
const kinds=p=>p.sent.filter(m=>m.t==='ev').map(m=>m.k);
{
  let r=duo('win and level-up',['slime','wolfish','slime'],{S:{xp:12},mash:176});assert.strictEqual(r.h.ends[0],'win');assert(r.h.S.lvl>1&&r.g.S.items.ironore===4);
  // the guest only ever sends commands, timing results and ping replies
  assert(r.g.sent.length&&r.g.sent.every(m=>['cmd','tm','pong'].includes(m.t)));
  // foes have 1.6 times their HP
  assert.deepStrictEqual(r.h.sent[0].s.f,[22,32,22]);
  duo('guest starts 900 ms late',['slime','slime'],{guestLate:912});duo('guest starts 400 ms early',['slime'],{guestLate:-400});duo('300 ms each way',['slime','slime'],{delay:300,mash:208});
  duo('panel closes without OK',['slime'],{noOk:true});

  // both attack one target: Twin Flame; different targets: two single attacks
  force=.5;r=duo('Twin Flame',['dummy'],{turn:(p,n)=>n?p.role==='host'?act(p,'Flee'):act(p,'Guard'):act(p,'Attack')});force=null;
  assert(kinds(r.h).includes('twin')&&!kinds(r.h).includes('attack'));
  assert.deepStrictEqual(r.h.sent.filter(m=>m.k==='hit').map(m=>m.n),[11,11],'9 damage, 1.25 times each'); // (8+2)*1-1=9
  force=.5;r=duo('separate targets',['dummy','dummy'],{manual:true,turn:(p,n)=>{if(n)return act(p,p.role==='host'?'Flee':'Guard');act(p,'Attack');if(p.role==='guest')p.T.key('left');p.T.key('ok');}});force=null;
  assert.strictEqual(kinds(r.h).filter(k=>k==='attack').length,2);assert(!kinds(r.h).includes('twin'));

  // timing: each player's press changes only their own blow, across a slow link
  const timed=(who,delay)=>{force=.5;const q=duo('press by '+who+' at '+delay+' ms',['dummy'],{delay,turn:(p,n)=>{p.at=0;act(p,n?p.role==='host'?'Flee':'Guard':'Attack');},each:(ms,h,g)=>{
      for(const p of[h,g])if(p.role===who&&!p.done&&p.root.textContent.includes('Twin Flame!')){p.at=(p.at||0)+16;if(p.at>=1010){p.done=true;p.T.key('ok');}}}});force=null;
    assert((who==='host'?q.h:q.g).heard.has('coin'),who+' pressed in time');return q.h.sent.filter(m=>m.k==='hit').map(m=>[m.n,m.g]);};
  for(const d of[50,300]){assert.deepStrictEqual(timed('host',d),[[17,true],[11,false]]);assert.deepStrictEqual(timed('guest',d),[[11,false],[17,true]]);}

  // one hero falls and is revived with an item, whichever side falls
  for(const down of['host','guest']){
    const k=down==='host'?'hp':'hp2',o=down==='host'?'hp2':'hp';let revived=false;
    r=duo(down+' falls and is revived',['brute'],{S:{[k]:1,[o]:900,maxHp:900,mp:900,mp2:900,maxMp:900,atk:200,def:89},manual:true,turn:(p,n)=>{
      const S=p.S;
      if(p.role===down){assert(S[k]>0,'a fallen hero must not choose');return S.revivedOnce?hit(p):act(p,'Guard');}
      if(S[k]===0){revived=true;act(p,'Item','Salve');assert(p.targets().length===2);return p.T.key('ok');} // the fallen partner is preselected
      if(revived)return hit(p);act(p,'Guard');
    }});
    assert(revived&&r.h.ends[0]==='win',down);assert(r.h.sent.some(m=>m.k==='item'&&m.at===(down==='host'?0:1)));
  }
  function hit(p){act(p,'Attack');if(p.targets().length)p.T.key('ok');}
  r=duo('fallen hero stands after a win',['slime','brute'],{S:{hp:1,maxHp:400,hp2:400,atk:2000,def:60},manual:true,turn:(p,n)=>{if(p.S.hp>0)return act(p,'Guard');hit(p);}});
  assert.strictEqual(r.h.ends[0],'win');assert(r.h.S.hp>=100);
  r=duo('both down',['brute'],{S:{hp:20,hp2:20}});assert.strictEqual(r.h.ends[0],'lose');assert(r.g.S.hp===0&&r.g.S.hp2===0);

  // skills: rootmend heals both, tidemirror covers both, costs come from the caster
  force=.5;r=duo('guest skills',['dummy'],{S:{hp:100,hp2:50,maxHp:400,mp2:20},turn:(p,n)=>{
    if(n===2)return act(p,p.role==='host'?'Flee':'Guard');if(p.role==='host')return act(p,'Guard');act(p,'Skill',n?'Tidemirror':'Rootmend');}});force=null;
  const mended=r.h.sent.find(m=>m.k==='mend'&&m.l.length===2);assert.deepStrictEqual(mended.l.map(v=>v[2]),[140,140]);
  assert(r.h.sent.some(m=>m.t==='ev'&&m.k==='mend'&&m.s.h[0][2]===2&&m.s.h[1][2]===2)||r.h.sent.some(m=>m.k==='foe'&&m.s.h.every(v=>v[2]===2)));
  assert.strictEqual(r.h.S.mp2,20-6-5);
  r=duo('boss with a half-health phase',['thornmother'],{boss:true,S:{maxHp:400,hp:400,hp2:400,maxMp:80,mp:80,mp2:80},turn:(p,n)=>n%2?act(p,'Attack'):act(p,'Skill','Embercut'),mash:240});
  assert.strictEqual(kinds(r.h).filter(k=>k==='phase').length,1);assert(r.g.heard.has('roar'));
  // foes choose between living heroes
  r=duo('foe targets',['dummy'],{S:{maxHp:900,hp:900,hp2:900},turn:(p,n)=>act(p,n>14&&p.role==='host'?'Flee':'Guard')});
  const at=r.h.sent.filter(m=>m.k==='foe').map(m=>m.at);assert(at.includes(0)&&at.includes(1));

  // silence: the host stands in with Guard after 25 s, for either player
  for(const quiet of['guest','host']){
    let first;force=.5;r=duo(quiet+' is silent',['dummy'],{delay:80,turn:(p,n)=>{if(p.role===quiet&&!first)return;act(p,p.role!==quiet&&!n?'Attack':p.role==='host'?'Flee':'Guard');},each:(ms,h)=>{if(!first&&kinds(h).includes('guard'))first=ms;}});force=null;
    assert(first>25000&&first<31000,'guard fallback at '+first);
  }
  { // a guest whose page freezes does not stall the host, and catches up afterwards
    r=duo('guest frozen for 40 s',['dummy'],{S:{maxHp:900,hp:900,hp2:900},turn:(p,n)=>act(p,p.role==='host'&&n>5?'Flee':'Attack'),each:(ms,h,g)=>{g.frozen=ms>6000&&ms<46000;}});
  }
  // the partner disconnects mid-battle, seen from each side
  for(const when of[3000,5200,7000,9300]){
    r=duo('disconnect at '+when+' ms',['slime','surger'],{cut:true,S:{hp:300,maxHp:300,hp2:300,atk:60},each:(ms,h,g)=>{
      if(ms===when-when%16){g.T.leave();assert(!g.T.active&&g.root.kids.length===0);h.T.leave();h.sentAt=h.sent.length;}}});
    assert.deepStrictEqual([r.h.ends,r.g.ends],[['win'],[]]);assert.strictEqual(r.h.sent.length,r.h.sentAt,'nothing is sent after leave()');
  }
  r=duo('disconnect while the host is down',['dummy'],{cut:true,S:{hp:1,hp2:300,maxHp:300},turn:(p,n)=>{if(p.S.hp===0)return;act(p,p.gone?'Flee':'Attack');},each:(ms,h,g)=>{
    if(!h.gone&&h.S.hp===0&&ms%4000===0){h.gone=true;g.T.leave();h.T.leave();assert(h.T.active&&h.S.hp===75);}}});assert.strictEqual(r.h.ends.length,1);
  { // the link dies without notice: sending throws, and the host still carries on
    const h=makeSide('host');h.S=state({hp2:60,mp2:20});h.T.start({foes:['slime'],biome:'cave',S:h.S,party:{role:'host',send(){throw Error('closed');}},onEnd:x=>h.ends.push(x)});
    for(let i=0;i<9000&&!h.ends.length;i++){h.T.update(16);if(h.menu())act(h,'Attack');if(h.root.all('go').length)h.T.key('ok');}assert.deepStrictEqual(h.ends,['win']);
  }

  // hostile traffic: random damage to real messages plus plain junk, at both ends, must not throw, drift or reach the page
  const junk=[null,undefined,0,'x',[],{},{t:'ev'},{t:'cmd'},{b:1},{t:'hi',b:NaN},{t:'hi',b:5,s:{},z:{}},{t:'hi',b:5,s:{h:[[1,1,0],[1,1,0]],f:[1]}},{t:'__proto__',b:2}],HTML='<img src=x onerror=1>';
  const values=[null,-1,1.5,NaN,Infinity,1e12,'0',HTML,[],{},true,'__proto__','constructor','toString',[[[]]]];
  const damage=m=>{m=clone(m);let o=m;const path=[];for(;;){const ks=Object.keys(o);if(!ks.length)break;const k=ks[math.random()*ks.length|0];path.push(k);if(o[k]&&typeof o[k]==='object'&&math.random()<.7){o=o[k];continue;}if(k==='b'&&o===m)break;if(math.random()<.2)delete o[k];else o[k]=values[math.random()*values.length|0];break;}return m;};
  for(let i=0;i<8;i++){
    seed=900+i;let n=0;
    r=duo('malformed traffic '+i,i%2?['trick','slime']:['thornmother'],{S:{maxHp:300,hp:300,hp2:300,maxMp:90,mp:90,mp2:90,atk:20},mash:192,
      turn:(p,k)=>act(p,...[['Attack'],['Skill','Embercut'],['Guard'],['Attack']][(k+(p.role==='host'))%4]),
      each:(ms,h,g)=>{for(const[to,from]of[[g,h],[h,g]]){to.T.net(junk[n++%junk.length]);assert(!to.root.textContent.includes('<img'));
        const m=from.sent[math.random()*from.sent.length|0];if(m){const x=damage(m);
          // an altered message that is still well formed is a lie, not damage; only send the ones that differ in type
          if(x.t!==m.t||ms%3===0)to.T.net({...x,b:HTML});if(x.k==='bye'||x.t==='ping'||x.t==='pong')continue;const bad=Object.keys(m).find(k=>k!=='b'&&(!(k in x)||typeof x[k]!==typeof m[k]));if(bad&&!(m.t==='cmd'&&['target','skill','item'].includes(bad))&&!(m.t==='rdy'))to.T.net(x);}}}});
  }
  { // commands the host must refuse: wrong round, unknown or unlearned skill, no MP, not owned, dead or absent target, fleeing a boss
    const h=makeSide('host'),sent=[];h.S=state({hp2:60,mp2:3,skills:['embercut'],items:{salve:1,ironore:1}});force=.5;
    h.T.start({foes:['slime','thornmother'],biome:'cave',S:h.S,boss:true,party:{role:'host',send:m=>sent.push(clone(m))},onEnd(){}});
    for(let i=0;i<400&&!h.menu();i++)h.T.update(16);
    const b=sent[0].b,base={t:'cmd',b,r:1};
    for(const c of[{},{act:'attack'},{act:'attack',target:2},{act:'attack',target:'0'},{act:'attack',target:0,r:2},{act:'attack',target:0,b:b+1},{act:'skill',skill:'embercut',target:0},{act:'skill',skill:'rootmend'},{act:'skill',skill:'constructor',target:0},{act:'skill',skill:HTML},{act:'item',item:'ironore',target:0},{act:'item',item:'tonic',target:1},{act:'item',item:'salve',target:0},{act:'item',item:'__proto__',target:0},{act:'flee'},{act:'toString'}])h.T.net({...base,...c});
    act(h,'Guard');for(let i=0;i<60;i++)h.T.update(16);
    assert(!sent.some(m=>m.k==='guard'),'the host must still be waiting');assert(h.root.textContent.includes('Waiting for Your friend'));
    h.T.net({...base,act:'attack',target:1});for(let i=0;i<200;i++)h.T.update(16);assert(sent.some(m=>m.k==='attack'&&m.h===1&&m.f===1));force=null;
  }
  { // seats: a friend has a hero of their own; Tobin fights as himself, and after his death his lantern answers in co-op too
    drawn.clear();const saw=new Set();r=duo('three of them',['slime','slime'],{hay:true,S:{name2:'Sam'},turn:(p,n)=>act(p,n<2?'Guard':'Attack'),each:(ms,h,g)=>{if(h.root.textContent.includes('Sam 60'))saw.add('h');if(g.root.textContent.includes('Traveller 60'))saw.add('g');}});
    assert.strictEqual(saw.size,2,'each sees the other by name');assert(drawn.has('')&&drawn.has('partner')&&drawn.has('guest'));assert(kinds(r.h).includes('aid'));assert.deepStrictEqual(r.h.ends,['win']);assert.deepStrictEqual(r.g.ends,['win']);
    r=duo('after Tobin, together',['hollow'],{boss:true,S:{maxHp:900,hp:900,hp2:900,atk:60,flags:{tobin_gone:true,kept_song:true,kept_bowls:true,kept_snow:true,kept_window:true,kept_name:true}},mash:208});
    assert.deepStrictEqual(r.h.sent.filter(m=>m.k==='answer').map(m=>m.id),IDS);assert.strictEqual(kinds(r.h).filter(k=>k==='lantern').length,1);assert(!kinds(r.h).includes('aid'));
  }
  { // the Vigil together: Rowan has two choices, Aldric pays, both sides agree on what is left
    drawn.clear();const lost=()=>r.h.sent.filter(m=>m.k==='burn').length,V=(name,night,o)=>duo(name,['small_hollow'],{...o,S:{hp:90,hp2:90,maxHp:90,mp:0,mp2:0,maxMp:0,atk:10,def:3,items:{},skills:[],gold:0,vigil:{night,left:[...IDS]},...o.S},
      turn:(p,n)=>{const l=p.root.all('bt-b').map(b=>b.textContent);if(p.role==='guest')assert.deepStrictEqual(l,['Strike','Hold']);act(p,l.includes('Hold')?n%2?'Strike':'Hold':'');},
      each:(ms,h,g)=>{if(o.junk)o.junk(ms,h,g);const p=h;if(p.T.active&&!p.menu()&&p.root.all('bt-b').length){const b=p.root.all('bt-b').filter(x=>!x.className.includes('off'));b[0].onclick({stopPropagation(){}});}}});
    const agree=()=>{assert.strictEqual(r.h.ends[0],'win');assert.deepStrictEqual(r.g.S.vigil.left,r.h.S.vigil.left);assert.strictEqual(r.h.S.vigil.left.length,5-lost());assert.strictEqual(r.h.S.gold,0);};
    r=V('vigil, night 1',1,{});agree();assert(drawn.has('aldric')&&drawn.has('young_rowan'));
    STORY.foes.small_hollow={atk:140};r=V('vigil, falling',10957,{});agree();assert(lost()>0&&kinds(r.h).includes('kneel')&&r.h.sent.some(m=>m.k==='rise'&&m.h===1),'both have fallen');
    for(let i=0;i<4;i++){seed=300+i;r=V('vigil, malformed traffic '+i,5000,{mash:192,junk:(ms,h,g)=>{for(const[to,from]of[[g,h],[h,g]]){to.T.net(junk[(ms>>4)%junk.length]);const m=from.sent[math.random()*from.sent.length|0];if(!m||m.k==='bye'||m.t==='ping'||m.t==='pong'||m.t==='rdy')continue;
      const x=damage(m),bad=Object.keys(m).find(k=>k!=='b'&&(!(k in x)||typeof x[k]!==typeof m[k]));if(bad&&!(m.t==='cmd'&&bad==='target'))to.T.net(x);
      if(m.k==='burn')for(const id of['__proto__','constructor',HTML,7,null])to.T.net({...m,id});}
      assert(!g.root.textContent.includes('<img'));}});agree();}
    delete STORY.foes.small_hollow;
    // Rowan cannot burn, flee, cast or use an item
    const h=makeSide('host'),sent=[];h.S=state({hp2:60,mp2:9,vigil:{night:1,left:[...IDS]}});h.T.start({foes:['small_hollow'],biome:'cave',S:h.S,party:{role:'host',send:m=>sent.push(clone(m))},onEnd(){}});
    for(let i=0;i<400&&!h.menu();i++)h.T.update(16);const base={t:'cmd',b:sent[0].b,r:1};
    for(const c of[{act:'burn',id:'song'},{act:'flee'},{act:'item',item:'salve',target:0},{act:'skill',skill:'embercut',target:0},{act:'attack',target:1}])h.T.net({...base,...c});
    act(h,'Hold');for(let i=0;i<60;i++)h.T.update(16);assert(h.root.textContent.includes('Waiting for Rowan')&&h.S.vigil.left.length===5);h.T.net({...base,act:'attack',target:0});for(let i=0;i<300;i++)h.T.update(16);assert(sent.some(m=>m.k==='attack'&&m.h===1));
  }
  { // three fights back to back, the next one starting while the guest still has the last panel open
    const h=makeSide('host'),g=makeSide('guest'),q=[];h.S=state({hp2:60,mp2:20,maxHp:300,hp:300});g.S=clone(h.S);let ms=0,fights=0;
    const begin=p=>p.T.start({foes:['slime'],biome:'cave',S:p.S,party:{role:p.role,send:m=>q.push([ms+90,p===h?g:h,clone(m)])},onEnd:x=>{p.ends.push(x);if(p===h&&++fights<3){q.push([ms+90,g,null]);begin(h);}}});
    begin(h);q.unshift([90,g,null]);
    for(;ms<3e5&&(h.T.active||g.T.active||!ms);ms+=16){
      while(q.length&&q[0][0]<=ms){const[,to,m]=q.shift();if(m)to.T.net(m);else begin(to);}
      for(const p of[h,g])if(p.T.active){p.T.update(16);if(p.T.active&&p.menu())act(p,'Attack');if(p===h&&p.T.active&&p.root.all('go').length)p.T.key('ok');}
    }
    assert.deepStrictEqual([h.ends.length,g.ends.length],[3,3]);same(h.S,g.S,'three fights');console.log('ok  co-op three fights in a row');
  }
}
assert(rects>1e5);console.log('all battle tests passed');
{ // an upgraded strike hits a fifth harder per rank
  const hits=up=>{const h=makeSide('host'),sent=[];force=.5;h.S=state({hp2:60,mp2:20,up});h.T.start({foes:['dummy'],biome:'cave',S:h.S,party:{role:'host',send:m=>sent.push(clone(m))},onEnd(){}});
    for(let i=0;i<4000&&!sent.some(m=>m.k==='hit');i++){h.T.update(16);if(!h.T.active)break;if(h.menu())h.pick('Attack');if(i===300)h.T.net({t:'cmd',b:sent[0].b,r:1,act:'guard'});}force=null;return sent.find(m=>m.k==='hit').n;};
  const a=hits({}),b=hits({strike:3});assert(Math.abs(b/a-1.6)<.12,'rank 4 over rank 1: '+a+' '+b);console.log('ok  upgraded strike '+a+' -> '+b);
}
