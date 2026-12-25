const GAME=(()=>{
const $=id=>document.getElementById(id);
let W=384,H=216; // the visible part of the map; title and fights always use 384x216
const TS=16,SAVE='emberfall_lamp_save_v1';
const GROW={emberroot:2,gourd:3,moonberry:3};
const NAMES={rowan:'Elder Rowan',wren:'Wren',mara:'Mara',bram:'Bram',odette:'Odette',fenn:'Fenn',ilse:'Ilse',pip:'Pip',aldric:'Aldric',young_rowan:'Rowan',young_aldric:'Aldric',tamsin:'Nell',oswin:'Oswin',della:'Della',quill:'Quill',tobin:'Tobin',get player1(){return S?.name1||'Traveller';},get guest(){return S?.name2||'Your friend';},soot:'Soot',king:'The Ashen King',hollow:'The Hollow'};
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const TREES=new Set(['oak','maple','pine','birch','snowpine','giantoak','deadtree']);
// light: [radius, height above baseline, tint warm/cool]
const LIGHTS={lamp:[58,26,'w'],campfire:[66,8,'w'],brazier:[52,16,'w'],fireplace:[80,10,'w'],candle:[40,12,'w'],forge:[70,12,'w'],stove:[40,8,'w'],crystal:[44,10,'c'],window:[46,6,'w'],cottage:[70,16,'w'],house:[66,16,'w'],shop:[76,16,'w'],inn:[86,16,'w'],smithy:[76,16,'w'],chapel:[66,20,'c'],shrine:[90,20,'c']};
const SHRINE={deepgrove:'spark_grove',deep_forge:'spark_deep',sunken_shrine:'spark_tide'};

let ctx,mini,S=null,mode='title',map=null,solid=null,mw=0,mh=0,keys={};
let hero={},npcs=[],foes=[],lastTile='',inTrig=new Set(),cam={x:0,y:0},shake=0,safe=0,parts=[],motes=[],hudT=0;
let queue=[],typing=null,onOk=null,done=null,scene=false,closeMenu=null;
// co-op: the host runs the world and the story, the guest mirrors it and sends requests
const VER='__VER__';
let net=null,mate=null,pending=false,byMate=false,lineNo=0,picks=[],sentS='',netT=0,syncT=0,inbox=[],fightNo=0,shopFor=null,refresh=null,lamps=new Map();
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tell=m=>{if(net==='host'&&mate)NET.send(m);},ask=m=>{if(net==='guest')NET.send(m);};
const snd=n=>{AUDIO.sfx(n);tell({t:'fx',sfx:n});};
const announce=(text,id)=>{toast(text,id);tell({t:'fx',toast:text,id});};
const boom=(x,y,c,n)=>{burst(x,y,c,n);tell({t:'fx',burst:[x,y,c,n]});};
const healAll=()=>{S.hp=S.hp2=S.maxHp;S.mp=S.mp2=S.maxMp;};
const mine=()=>net==='guest'?[S.hp2,S.mp2]:[S.hp,S.mp];

/* ---------- state ---------- */
function fresh(){return{diff:diff0,hp2:60,mp2:20,hp:60,maxHp:60,mp:20,maxMp:20,atk:8,def:2,lvl:1,xp:0,gold:60,items:{salve:3,seed_emberroot:5},flags:{},quests:{},weapon:'sword_rust',armor:'coat_wool',skills:['embercut'],day:1,time:480,map:'home',x:0,y:0,plots:{},chests:{},dead:{},steps:0,up:{}};}
// upgrading a move: one point per level, and each rank costs one more than the last
const rankOf=id=>S.up?.[id]|0,points=()=>S.lvl-1-Object.values(S.up||{}).reduce((n,r)=>n+r*(r+1)/2,0);
function upgrade(id){
  if(id!=='strike'&&!S.skills.includes(id)||rankOf(id)>2||points()<=rankOf(id))return false;
  S.up={...S.up,[id]:rankOf(id)+1};snd('spark');announce((STORY.skills[id]?.name||'Strike')+' is now rank '+(rankOf(id)+1)+'!',STORY.skills[id]?id:S.weapon);return true;
}
function save(){if(net==='guest')return false;try{S.x=hero.x;S.y=hero.y;localStorage.setItem(SAVE,JSON.stringify(S));return true;}catch(e){return false;}}
// player settings, kept apart from the save; difficulty lives in the save, because co-op shares it
const OPT=Object.assign({cam:1,ui:1,name:'',music:.8,sfx:.8,text:1,shake:true,flash:true,crisp:false,plain:false,goal:true,mini:true,bark:true},(()=>{try{return JSON.parse(localStorage.getItem('emberfall_lamp_options'))||{};}catch(e){return{};}})());
const TEXT=[['Slow',38],['Normal',22],['Fast',9],['Instant',0]],DIFF={easy:'Story',normal:'Normal',hard:'Hard'};
const CAM=[['Close',1],['Normal',.6],['Far',.4]],SIZE=[['Small',.6],['Normal',.75],['Large',1]];
let diff0='normal';
// every player gets a made-up name until they type their own
const POOL='Emery Robin Clover Ellis Finch Hazel Indigo Jules Kit Sorrel Marlow Nico Perrin Quinn Tarn Sable Teal Vale Yarrow Lark'.split(' '),anyName=not=>{const p=POOL.filter(n=>n!==not);return p[Math.floor(Math.random()*p.length)];};
const cleanName=v=>String(v||'').replace(/[^\p{L}\p{N} '-]/gu,'').trim().slice(0,12);
OPT.name=cleanName(OPT.name)||anyName();
function applyOpt(){
  try{localStorage.setItem('emberfall_lamp_options',JSON.stringify(OPT));}catch(e){}
  AUDIO.volume?.(OPT.music,OPT.sfx);const c=document.body.classList;c.toggle('plain',OPT.plain);c.toggle('nogoal',!OPT.goal);c.toggle('nomini',!OPT.mini);c.toggle('noflash',!OPT.flash);c.toggle('noshake',!OPT.shake);resize();
}
function optionRows(tab,list,info,draw){
  const row=(name,val,help,f)=>{const n=list.children.length;list.append(rowBtn(null,name,val,()=>{f();applyOpt();AUDIO.sfx('sel');draw(n);},()=>info(name,help)));};
  const vol=(k,name,help)=>{
    row(name,OPT[k]?'\u2588'.repeat(Math.round(OPT[k]*10)).padEnd(10,'\u2591'):'off',help+' Use the left and right arrows, or click on the bar.',()=>{});
    const b=list.lastChild,n=list.children.length-1,set=v=>{OPT[k]=clamp(Math.round(v*10)/10,0,1);applyOpt();AUDIO.sfx('sel');draw(n);};b.slide=d=>set(OPT[k]+d);
    b.lastChild.classList.add('vol');b.lastChild.style.setProperty('--v',OPT[k]);b.lastChild.textContent=Math.round(OPT[k]*100)+'%';
    b.onclick=e=>{const r=b.lastChild.getBoundingClientRect();if(e.clientX)set((e.clientX-r.left)/r.width);};
  };
  const on=(k,name,help)=>row(name,OPT[k]?'on':'off',help,()=>{OPT[k]=!OPT[k];});
  if(tab==='Controls'){for(const[k,d]of[['WASD or arrows','Walk'],['Shift','Run'],['E, Space or Enter','Talk, look, open, confirm'],['Q','Talk to Tobin'],['I or Tab','Satchel, journal, book'],['Esc','Back'],['F','Full screen'],['M','Sound on or off']])list.append(rowBtn(null,k,d,()=>{},()=>info(k,d+'.','In a fight: press E just as a blow lands, yours or theirs.')));return;}
  if(tab==='Sound'){vol('music','Music','How loud the music is.');vol('sfx','Effects','How loud steps, blows and voices are.');row('Everything',AUDIO.muted?'off':'on','M does this anywhere.',()=>AUDIO.setMute(!AUDIO.muted));return;}
  const guest=net==='guest',d=S?S.diff||'normal':diff0;
  row('Difficulty',DIFF[d],guest?'Your friend sets this, because you share one story.':'Story: enemies hit much softer. Normal: bosses take practice. Hard: enemies hit a quarter harder. You can change it at any time.',()=>{if(guest)return;const k=Object.keys(DIFF);diff0=k[(k.indexOf(d)+1)%3];if(S)S.diff=diff0;});
  row('Text speed',TEXT[OPT.text][0],'How fast people talk.',()=>{OPT.text=(OPT.text+1)%4;});
  row('Camera',CAM[OPT.cam][0],'How much of the map you see at once. Small rooms always fill the screen.',()=>{OPT.cam=(OPT.cam+1)%3;});
  row('Panel size',SIZE[OPT.ui][0],'How big the text boxes and menus are.',()=>{OPT.ui=(OPT.ui+1)%3;});
  on('plain','Easy-to-read font','Swaps the pixel font for a plain one.');
  row('Full screen',document.fullscreenElement?'on':'off','Fill the whole screen. F does this anywhere, and Esc leaves it.',()=>{fullscreen();setTimeout(()=>draw(5),250);});
  on('crisp','Even pixels','On: every pixel is the same size, with a small border at some window sizes. Off: the picture always fills the window.');
  on('shake','Screen shake','Shakes the picture on heavy blows and big moments.');on('flash','Flashes','Bright flashes in big scenes.');
  on('goal','Goal box','Shows what to do next, at the bottom left.');on('mini','Mini-map','Shows the map at the top right.');on('bark','Tobin\'s comments','Small remarks while you walk.');
}
function readSave(){try{const s=JSON.parse(localStorage.getItem(SAVE));return s&&MAPS[s.map]&&Number.isFinite(s.x)&&Number.isFinite(s.y)&&['items','flags','quests'].every(k=>s[k]===undefined||s[k]&&typeof s[k]==='object')?Object.assign(fresh(),s):null;}catch(e){return null;}}
function give(id,n=1){S.items[id]=(S.items[id]||0)+n;announce((STORY.items[id]||{name:id}).name+(n>1?' x'+n:''),id);}
function take(id,n=1){S.items[id]=Math.max(0,(S.items[id]||0)-n);if(!S.items[id])delete S.items[id];}

/* ---------- map ---------- */
const get=(x,y)=>map.tiles[y]?.[x]??' ';
const blocked=(x,y)=>x<0||y<0||x>=mw||y>=mh||solid[y*mw+x]===1;
function loadMap(id,x,y,dir){
  map={...MAPS[id],props:MAPS[id].props.filter(p=>(!p.if||S.flags[p.if])&&(!p.unless||!S.flags[p.unless]))};S.map=id;mh=map.tiles.length;mw=map.tiles[0].length;solid=new Uint8Array(mw*mh);
  const block=(x,y,v)=>{if(x>=0&&y>=0&&x<mw&&y<mh)solid[y*mw+x]=v;};
  map.tiles.forEach((r,j)=>{for(let i=0;i<mw;i++)if(ARTW.TILE_SOLID.has(r[i]))solid[j*mw+i]=1;});
  for(const p of map.props){const d=ARTW.PROPS[p.id];if(d?.solid)for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++)block(p.x+i,p.y+j,1);}
  for(const c of map.chests||[])block(c.x,c.y,1);
  for(const w of map.warps)block(w.x,w.y,0);
  hero={x:x*TS+8,y:y*TS+13,dir:dir||'down',phase:0,act:null,actT:0};
  npcs=(map.npcs||[]).map(n=>({...n,seed:n.x,x:n.x*TS+8,y:n.y*TS+13,hx:n.x*TS+8,hy:n.y*TS+13,phase:0,think:rnd(500,2500),vx:0,vy:0}));
  foes=(map.foes||[]).map((f,i)=>({i,ids:f.ids,key:id+':'+i,x:f.x*TS+8,y:f.y*TS+13,hx:f.x*TS+8,hy:f.y*TS+13,think:0,vx:0,vy:0})).filter(f=>S.dead[f.key]!==S.day&&f.ids.every(i=>STORY.foes[i]));
  lamps=new Map();for(const p of map.props){const g=(map.signs||[]).find(g=>g.x===p.x&&g.y===p.y&&g.key.startsWith('mem_lamp_'));if(g)lamps.set(p,g.key.replace('lamp_',''));}
  if(mate){mate.x=mate.tx=hero.x;mate.y=mate.ty=hero.y;mate.trig=new Set();}
  callBuddy();clearStage();
  lastTile=x+','+y;inTrig.clear();parts=[];motes=[];safe=900;
  buildMini();tune();
  const pl=$('place');pl.textContent=map.name;pl.classList.remove('on');void pl.offsetWidth;pl.classList.add('on');
}
function fade(on,cb){$('fade').style.opacity=on?1:0;if(cb)setTimeout(cb,300);}
// the Long Night: every lamp in the village dies but the one in the inn window
const night=()=>S.map==='village'&&!!S.flags.seen_long_night&&!S.flags.long_night_done;
const tune=()=>AUDIO.music(night()?'longnight':S.vigil?'vigil':S.flags.tobin_gone&&['home','hearthgarden','high_meadow'].includes(S.map)?'tobin_gone':S.map==='high_meadow'?'tobin_theme':map.music);
// the world loses colour with every memory Aldric gives up
let mood='';
function setMood(){const m=!S||scene?'':S.vigil?'saturate('+(.2+.16*S.vigil.left.length)+')':mode==='battle'&&night()?'brightness(.6) saturate(.75)':'';if(m!==mood)ctx.canvas.style.filter=mood=m;}
const ghost=()=>!!(S.vigil&&S.flags.vigil_alone); // co-op: Rowan has been forgotten, so the partner is gone
// the host is always the player, a joining friend plays a hero of their own, and nobody controls Tobin
const own=()=>net==='guest'?'guest':'player1',pal=()=>net==='guest'?'player1':mate?'guest':'tobin';
const cast=who=>who==='hero'?'player1':who==='partner'||who==='friend'?'tobin':who;
const here=()=>!!S&&!S.flags.tobin_gone&&!S.vigil;
// staging for big scenes: gloom (0..1) dims the world, lamp (0..1) is Tobin's own light, text replaces the goal
let stage;
const clearStage=()=>{stage={gloom:0,g:0,gs:0,lamp:1,l:1,ls:0,text:'',reach:null,keep:null,cam:null,cx:0,cy:0};$('bars').className='';barkT=0;$('bark').hidden=true;hero.pose=null;if(mate)mate.pose=null;if(buddy)buddy.pose=null;};
function setStage(q){
  if(q.beat){stage.beat=q.beat;stage.age=0;}
  if(q.gloom!==undefined){stage.gloom=clamp(+q.gloom||0,0,1);stage.gs=Math.abs(stage.gloom-stage.g)/Math.max(1,+q.ms||900);}
  if(q.lamp!==undefined){stage.lamp=clamp(+q.lamp||0,0,1);stage.ls=Math.abs(stage.lamp-stage.l)/Math.max(1,+q.ms||900);}
  if(q.pose!==undefined){const e=q.who==='hero'?selfAt():friendAt();if(e)e.pose=q.pose;}
  if(q.move){const m=q.move,e=m.who==='hero'?selfAt():friendAt();if(e){const x=m.x*TS+8,y=m.y*TS+13;e.pose=null;if(m.dir)e.dir=m.dir;else face(e,x-e.x,y-e.y);e.tw={sx:e.x,sy:e.y,x,y,t:0,ms:Math.max(1,+m.ms||600),slide:!!m.slide};if(e===buddy)buddy.held=true;}}
  if(q.cam!==undefined)stage.cam=q.cam?{x:q.cam.x*TS+8,y:q.cam.y*TS+8}:null;
  if(q.bars!==undefined){
    $('bars').className=q.bars?'on':'';hud();
    if(q.bars&&mate&&net!=='guest'){const p=[[-30,8],[30,8],[0,30]].map(([x,y])=>[hero.x+x,hero.y+y]).find(p=>!hit(...p));if(p){mate.x=mate.tx=p[0];mate.y=mate.ty=p[1];tell({t:'put',x:p[0],y:p[1],dir:hero.dir});}} // the friend stands back
  }
  if(q.flash){const f=$('flash');f.className='';void f.offsetWidth;f.style.background=/^#[0-9a-f]{3,6}$/i.test(q.flash)?q.flash:'#fff';f.className='on';}
  if(q.burst){const b=q.burst;burst(b.x*TS+8,b.y*TS+8,/^#[0-9a-f]{3,6}$/i.test(b.c)?b.c:'#a08a90',Math.min(40,+b.n||12));}
  if(q.text!==undefined)stage.text=String(q.text).slice(0,120);
}
const cue=q=>{setStage(q);tell({t:'fx',stage:q});};
const tend=(v,to,d)=>v<to?Math.min(to,v+d):Math.max(to,v-d);
const ART={tobin:'hero',player1:'partner'}; // portraits that go by another name
const amNoh=()=>net!=='guest'; // is the player the one on this keyboard?
const selfAt=()=>amNoh()?hero:mate;
function walkSlow(dt){
  const dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0),v=.076*(stage.aid?1.35:1)*stage.reach.slow*dt*(dx&&dy?.72:1);
  if(dx||dy){if(!(dx&&dy))face(hero,dx,dy);if(move(hero,dx*v,dy*v,true)){hero.phase=(hero.phase||.01)+dt/190;return;}}
  hero.phase=0;
}
function stageTick(dt){
  if(stage.beat)stage.age+=dt;
  for(const e of [hero,mate,buddy])if(e?.tw){const w=e.tw,k=Math.min(1,(w.t+=dt)/w.ms);e.x=e.tx=w.sx+(w.x-w.sx)*k;e.y=e.ty=w.sy+(w.y-w.sy)*k;e.phase=k<1&&!w.slide?(e.phase||.01)+dt/110:0;if(k===1)e.tw=null;}
  stage.g=tend(stage.g,stage.gloom,stage.gs*dt);stage.l=tend(stage.l,stage.lamp,stage.ls*dt);
  if(mode==='reach'){
    if(net==='guest'&&!!keys.ok!==!!stage.aid){stage.aid=!!keys.ok;ask({t:'aid',on:stage.aid});}
    const R=stage.reach;if(amNoh()&&R.t<=20000)walkSlow(dt);
    if(net==='guest'){if(mate)follow(mate,dt);return;}
    if(mate)follow(mate,dt);
    const e=selfAt();R.t+=dt;
    // the time limit is only there so that nobody can get stuck
    if(R.t>20000){
      // Guide a lost or stationary keeper back to the next pool of light.
      e.x=tend(e.x,R.x,.055*dt);e.y=tend(e.y,R.y,.055*dt);
    }
    if(R.t>30000||Math.hypot(e.x-R.x,e.y-R.y)<18){hero.phase=0;stage.reach=null;mode='script';cue({text:''});step();}
  }else if(mode==='keep'){
    const K=stage.keep;K.v-=dt/K.ms*(keys.ok?1:2.6);K.n+=dt;
    if(K.n>200){K.n=0;const lamp=clamp(K.v+(keys.ok?rnd(0,.16):0),0,1);cue({lamp,ms:180});}
    if(K.v<=0){stage.keep=null;mode='script';keys.ok=false;cue({lamp:0,ms:900,text:'',beat:'out'});setTimeout(step,1400);}
  }
}
let barkT=0;
function barkTick(dt){
  const b=$('bark');if(!OPT.bark||!buddy||mode!=='world'){b.hidden=true;return;}
  barkT+=dt;if(b.hidden){if(barkT<22000||!buddy.moving||foes.some(f=>f.seen))return;const l=STORY.bark?.(S);barkT=0;if(!l)return;b.textContent=blank(l);b.hidden=false;return;}
  if(barkT>4200){b.hidden=true;barkT=0;return;}
  b.style.left=`${clamp((Math.round(buddy.x)-cam.x)/W*100,17,83)}%`;b.style.top=`${Math.max(9,(Math.round(buddy.y)-cam.y-36)/H*100)}%`;
}
let buddy=null; // Tobin: walks in the player's footsteps; a guest copies him from the host
const callBuddy=()=>{buddy=here()?{id:'friend',x:hero.x,y:hero.y,dir:hero.dir,phase:0,trail:[],held:false}:null;};
function walkBuddy(dt){
  const b=buddy;if(b&&net==='guest'){follow(b,dt);return;}if(!b||b.held)return;const T=b.trail,last=T[T.length-1]||b;
  if(Math.hypot(hero.x-last.x,hero.y-last.y)>2)T.push({x:hero.x,y:hero.y});
  let left=dt*.13;const far=Math.hypot(hero.x-b.x,hero.y-b.y);b.moving=false;
  if(far>120){b.x=hero.x;b.y=hero.y;b.trail=[];return;}
  while(T.length>9&&left>0){const d=Math.hypot(T[0].x-b.x,T[0].y-b.y);if(d<=left){b.x=T[0].x;b.y=T[0].y;left-=d;T.shift();if(d)b.moving=true;}else{face(b,T[0].x-b.x,T[0].y-b.y);b.x+=(T[0].x-b.x)/d*left;b.y+=(T[0].y-b.y)/d*left;left=0;b.moving=true;}}
  b.phase=b.moving?(b.phase||.01)+dt/125:0;
}
const friendAt=()=>buddy;
function drawChar(id,e,o){
  const w=e.tw,lift=w?.slide&&OPT.shake?Math.sin(Math.PI*w.t/w.ms)*(e===buddy?34:13):0;
  const x=Math.round(e.x)-cam.x,y=Math.round(e.y-lift)-cam.y;
  ARTC.actor(ctx,id,e.dir,e.phase,x,y,e.pose?{...o,act:e.pose,p:1,lamp:stage.l}:o);
}
const look=host=>S.vigil?host?S.vigil.night>=5000?'aldric':'young_aldric':'young_rowan':host?'partner':'guest';
const blank=t=>{if(!t||!S)return t;t=t.replace(/\{me\}/g,()=>NAMES.player1).replace(/\{friend\}|[Yy]our partner/g,'Tobin');if(S.vigil)for(const w of STORY.forgotten(S))t=t.split(w).join('____');return t;};
function throneLight(p){
  if(S.map!=='throne'||!stage.beat)return true;
  if(p.id==='brazier'&&p.y===6)return stage.gloom<(p.x===10?.25:.38);
  return stage.gloom<(p.x<12?.5:.62);
}
const litOf=p=>!throneLight(p)?false:p.id==='grave'?true:night()?p.id==='inn':p.id==='shrine'?!!S.flags[SHRINE[S.map]]:lamps.has(p)?!!S.flags[lamps.get(p)]:p.lit!==false;
function travel(to,x,y,dir,cb){mode='wait';tell({t:'map',to,x,y,dir});fade(true,()=>{loadMap(to,x,y,dir);fade(false);if(cb)cb();else{mode='world';save();checkTriggers();}});}
const visible=n=>!(n.id==='friend'&&(S.coop||S.vigil))&&(!n.if||S.flags[n.if])&&(!n.unless||!S.flags[n.unless]);

const MINI={'.':'#6d8a42',',':'#5d7a3a','*':'#7d9a4a',':':'#c09a5c',p:'#a08c80',o:'#6a4030',s:'#dcc088',w:'#2f7f86',d:'#9a6a40',m:'#5a5040',n:'#e6e0ea',i:'#a8d0dc',c:'#5a4656',X:'#33213a',K:'#5c4a5e',l:'#e0662c',f:'#a8703e',W:'#4a3048',b:'#7a6a80',B:'#40304c',r:'#a83a38',a:'#70606a',S:'#8c7c8c'};
function buildMini(){
  const c=mini.canvas;c.width=mw;c.height=mh;c.style.width=`calc(var(--u)*${mw})`;
  for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){mini.fillStyle=solid[y*mw+x]&&!ARTW.TILE_SOLID.has(get(x,y))?'#3d4a2c':MINI[get(x,y)]||'#160e19';mini.fillRect(x,y,1,1);}
  c._base=mini.getImageData(0,0,mw,mh);
}

/* ---------- movement ---------- */
const hit=(x,y)=>{for(const[a,b]of[[-5,-1],[4,-1],[-5,-6],[4,-6]])if(blocked(Math.floor((x+a)/TS),Math.floor((y+b)/TS)))return true;return false;};
function move(e,dx,dy,slide){
  const ox=e.x,oy=e.y;
  if(dx&&!hit(e.x+dx,e.y))e.x+=dx;
  if(dy&&!hit(e.x,e.y+dy))e.y+=dy;
  if(slide&&e.x===ox&&e.y===oy){ // nudge toward the tile centre so doors and gaps are easy to enter
    const s=Math.abs(dx||dy),tx=Math.floor(e.x/TS),ty=Math.floor((e.y-3)/TS);
    const near=e.x<tx*TS+8?tx-1:tx+1,col=!blocked(tx,ty+Math.sign(dy))?tx:near;
    if(dy&&!dx&&!blocked(col,ty+Math.sign(dy))&&Math.abs(col*TS+8-e.x)<14){const d=col*TS+8-e.x,m=Math.sign(d)*Math.min(Math.abs(d),s);if(!hit(e.x+m,e.y))e.x+=m;}
    if(dx&&!dy&&!blocked(tx+Math.sign(dx),ty)){const d=ty*TS+12-e.y,m=Math.sign(d)*Math.min(Math.abs(d),s);if(!hit(e.x,e.y+m))e.y+=m;}
  }
  return e.x!==ox||e.y!==oy;
}
const face=(e,dx,dy)=>{e.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');};
function wander(e,dt,speed,range){
  e.think-=dt;
  if(e.think<=0){
    const go=Math.random()<.6,a=rnd(0,Math.PI*2);e.vx=go?Math.cos(a):0;e.vy=go?Math.sin(a):0;e.think=rnd(600,2200);
    const m=Math.hypot(e.hx-e.x,e.hy-e.y);if(m>range){e.vx=(e.hx-e.x)/m;e.vy=(e.hy-e.y)/m;}
  }
  if((e.vx||e.vy)&&move(e,e.vx*speed*dt,e.vy*speed*dt)){face(e,e.vx,e.vy);e.phase=(e.phase||0)+dt/140;}else e.phase=0;
}
function npcInWay(dx,dy){
  return npcs.some(n=>{if(!visible(n))return false;const d=Math.hypot(n.x-hero.x-dx,n.y-hero.y-dy);return d<9&&d<Math.hypot(n.x-hero.x,n.y-hero.y);});
}
function updateWorld(dt){
  let dx=(keys.right?1:0)-(keys.left?1:0),dy=(keys.down?1:0)-(keys.up?1:0);
  if(hero.act){hero.actT+=dt;if(hero.actT>320)hero.act=null;dx=dy=0;}
  let moved=false;
  if(dx||dy){
    if(!(dx&&dy))face(hero,dx,dy);else if(DIR[hero.dir][0]!==dx&&DIR[hero.dir][1]!==dy)face(hero,dx,0);
    const sp=(keys.run?.118:.076)*dt*(dx&&dy?.72:1);
    moved=!npcInWay(dx*sp,dy*sp)&&move(hero,dx*sp,dy*sp,true);
  }
  if(moved){
    const old=Math.floor(hero.phase/2);hero.phase=(hero.phase||.01)+dt/(keys.run?85:125);
    if(Math.floor(hero.phase/2)!==old){AUDIO.sfx('step');dust(hero.x,hero.y);S.steps++;}
  }else hero.phase=0;
  if(mate)follow(mate,dt);walkBuddy(dt);
  if(net==='guest'){npcs.forEach(n=>follow(n,dt));foes.forEach(f=>follow(f,dt));guestTile();return;}
  S.time=Math.min(1439,S.time+dt/700);
  safe=Math.max(0,safe-dt);
  for(const n of npcs)if(n.wander&&visible(n))wander(n,dt,.022,(+n.wander||2)*TS);
  for(const f of foes){
    let p=hero,d=Math.hypot(hero.x-f.x,hero.y-f.y);
    if(mate){const e=Math.hypot(mate.x-f.x,mate.y-f.y);if(e<d){p=mate;d=e;}}
    f.seen=safe<=0&&d<78&&d>1;
    if(f.seen){f.think=300;move(f,(p.x-f.x)/d*.05*dt,(p.y-f.y)/d*.05*dt);}else wander(f,dt,.02,48);
    if(safe<=0&&d<14){fight(f.ids,false,()=>{S.dead[f.key]=S.day;foes=foes.filter(o=>o!==f);mode='world';});return;}
  }
  checkTile();if(mode==='world')checkTriggers();if(mode==='world'&&mate&&!ghost())checkTriggers(mate,mate.trig,true);
}
// glide a remote character toward its last reported spot
function follow(e,dt){
  if(e.tx===undefined)return;
  const k=Math.hypot(e.tx-e.x,e.ty-e.y)>64?1:Math.min(1,dt/90);e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;
  e.phase=e.moving?(e.phase||.01)+dt/125:0;
}
function guestTile(){
  const tx=Math.floor(hero.x/TS),ty=Math.floor((hero.y-3)/TS),k=tx+','+ty;if(k===lastTile)return;
  const i=map.warps.findIndex(w=>w.x===tx&&w.y===ty);if(i<0){lastTile=k;return;}
  const[x,y]=lastTile.split(',').map(Number);hero.x=x*TS+8;hero.y=y*TS+13;ask({t:'warp',i});
}
function checkTile(){
  const tx=Math.floor(hero.x/TS),ty=Math.floor((hero.y-3)/TS),k=tx+','+ty;
  if(k===lastTile)return;
  const prev=lastTile;lastTile=k;
  const w=map.warps.find(w=>w.x===tx&&w.y===ty);if(!w)return;
  if(w.need&&!S.flags[w.need]){const[x,y]=prev.split(',').map(Number);hero.x=x*TS+8;hero.y=y*TS+13;lastTile=prev;run(STORY.sign(w.deny,S));return;}
  if(!!map.indoor!==!!MAPS[w.to].indoor)AUDIO.sfx('door');
  travel(w.to,w.tx,w.ty,w.dir);
}
function checkTriggers(e=hero,seen=inTrig,m=false){
  const tx=Math.floor(e.x/TS),ty=Math.floor((e.y-3)/TS);
  for(const r of map.triggers||[]){
    if(tx<r.x||ty<r.y||tx>=r.x+r.w||ty>=r.y+r.h){seen.delete(r);continue;}
    if(seen.has(r))continue;
    seen.add(r);const s=STORY.trigger(r.key,S);if(s?.length){byMate=m;run(s);return;}
  }
}

/* ---------- interaction & farming ---------- */
function target(){
  const[fx,fy]=DIR[hero.dir],tx=Math.floor(hero.x/TS),ty=Math.floor((hero.y-3)/TS),px=hero.x+fx*14,py=hero.y+fy*14;
  let best=null,bd=20;
  for(const n of npcs)if(visible(n)&&!STORY.foes[n.id]){const d=Math.hypot(n.x-px,n.y-py);if(d<bd){bd=d;best={k:'npc',n,x:n.x,y:n.y-26};}}
  if(best)return best;
  for(const[x,y]of[[tx+fx,ty+fy],[tx,ty],[tx+fx*2,ty+fy*2]]){
    const at={x:x*TS+8,y:y*TS-8,tx:x,ty:y},c=(map.chests||[]).find(c=>c.x===x&&c.y===y),s=(map.signs||[]).find(s=>s.x===x&&s.y===y);
    if(c&&!S.chests[c.id])return{k:'chest',c,...at};
    if(s)return{k:'sign',s,...at};
  }
  for(const[x,y]of[[tx+fx,ty+fy],[tx,ty]])if(get(x,y)==='o')return{k:'plot',tx:x,ty:y,x:x*TS+8,y:y*TS-8};
  if(buddy&&Math.hypot(buddy.x-px,buddy.y-py)<14)return{k:'npc',n:buddy,x:buddy.x,y:buddy.y-26};
  if(!S.vigil&&S.map!=='dream'){
    const f=map.props.find(p=>HEAT.has(p.id)&&litOf(p)&&tx+fx>=p.x&&tx+fx<p.x+ARTW.PROPS[p.id].w&&ty+fy>=p.y&&ty+fy<p.y+ARTW.PROPS[p.id].h);
    if(f&&!(STORY.looks?.[f.id]&&!S.seen?.[lookKey(f)]))return{k:'cook',tx:tx+fx,ty:ty+fy,x:(f.x+ARTW.PROPS[f.id].w/2)*TS,y:f.y*TS-4};
    if(get(tx+fx,ty+fy)==='w')return{k:'fish',tx:tx+fx,ty:ty+fy,x:(tx+fx)*TS+8,y:(ty+fy)*TS-2};
  }
  const p=S.vigil?null:propAt(tx+fx,ty+fy);
  return p?{k:'look',p,tx:tx+fx,ty:ty+fy,x:(p.x+ARTW.PROPS[p.id].w/2)*TS,y:p.y*TS-4}:null;
}
const HEAT=new Set(['stove','fireplace','campfire']);
const propAt=(x,y)=>map.props.find(p=>{const d=ARTW.PROPS[p.id];return STORY.looks?.[p.id]&&x>=p.x&&x<p.x+d.w&&y>=p.y&&y<p.y+d.h;});
const lookKey=p=>S.map+':'+p.id;
/* ---------- fishing: wait for the float to go under, then hold E to keep the green bar on the fish ---------- */
let F=null,lastCatch=0;
function castLine(g){
  const[dx,dy]=DIR[hero.dir];let n=0;while(n<2&&get(g.tx+dx*(n+1),g.ty+dy*(n+1))==='w')n++;
  F={x:(g.tx+dx*n)*TS+8,y:(g.ty+dy*n)*TS+9,phase:'wait',t:0,n:rnd(1300,4600),id:LIFE.pick(S.map,map.biome,S,Math.random())};
  mode='fish';keys={};hero.phase=0;hero.pose='fish';AUDIO.sfx('miss');setTimeout(()=>AUDIO.sfx('plant'),220);
}
function endFishing(text){if(text)toast(text);F=null;hero.pose=null;if(mode==='fish')mode='world';}
function fishKey(k){
  if(k==='back'||F.phase!=='reel'&&['up','down','left','right'].includes(k)){endFishing();return;}
  if(k!=='ok')return;
  if(F.phase==='wait')endFishing('Too soon. Wait until the float goes under.');
  else if(F.phase==='bite'){const h=LIFE.FISH[F.id].hard;F={...F,phase:'reel',t:0,bar:.3,v:0,fish:.4,to:.6,think:0,got:.35,h,size:.34-h*.035};AUDIO.sfx('surge');}
}
function fishTick(dt){
  if(mate)follow(mate,dt);if(!F)return;F.t+=dt;
  if(F.phase==='wait'&&F.t>F.n){F.phase='bite';F.t=0;AUDIO.sfx('water');burst(F.x,F.y,'#cfeaf2',8);}
  else if(F.phase==='bite'&&F.t>1050-LIFE.FISH[F.id].hard*130)endFishing('It got away with the bait.');
  else if(F.phase==='reel'){
    F.v+=(keys.ok?.0000032:-.0000028)*dt;F.v*=.985;F.bar+=F.v*dt;if(F.bar<0){F.bar=0;F.v*=-.3;}if(F.bar>1-F.size){F.bar=1-F.size;F.v=0;}
    if((F.think-=dt)<0){F.think=rnd(420,1500-F.h*220);F.to=rnd(.04,.96);}
    const k=F.to-F.fish;F.fish+=Math.sign(k)*Math.min(Math.abs(k),(.00022+F.h*.00012)*dt);
    const on=F.fish>=F.bar&&F.fish<=F.bar+F.size;F.got=Math.min(1,F.got+(on?.00030:-.00021-F.h*.00002)*dt);
    if(F.got>=1){const id=F.id;endFishing();burst(hero.x,hero.y-16,'#cfeaf2',12);if(net==='guest')ask({t:'catch',id});else landFish(id);}
    else if(F.got<=0)endFishing('It slipped the hook.');
  }
}
function landFish(id){give(id);snd('harvest');const r=LIFE.caught(S,id);if(r){announce(r.text+(r.gold?' +'+r.gold+' gold':''),id);S.gold+=r.gold;snd('quest');}}
function drawFishing(t){
  if(!F||mode!=='fish')return;const hx=Math.round(hero.x)-cam.x+DIR[hero.dir][0]*14,hy=Math.round(hero.y)-cam.y-14+DIR[hero.dir][1]*14,x=Math.round(F.x)-cam.x,y=Math.round(F.y)-cam.y+(F.phase==='wait'?Math.round(Math.sin(t/350)):F.phase==='bite'?4:2);
  ctx.fillStyle='#e8e0d0';for(let i=0;i<=16;i++){const k=i/16;ctx.fillRect(Math.round(hx+(x-hx)*k),Math.round(hy+(y-hy)*k+Math.sin(k*Math.PI)*(F.phase==='wait'?5:0)),1,1);}
  ctx.fillStyle='#d8503c';ctx.fillRect(x-1,y-3,3,2);ctx.fillStyle='#f6e7c8';ctx.fillRect(x-1,y-1,3,2);
  if(F.phase==='bite'){ctx.fillStyle='#2a1a2e';ctx.fillRect(hx-3,hy-26,6,13);ctx.fillStyle='#ffd35a';ctx.fillRect(hx-1,hy-24,2,6);ctx.fillRect(hx-1,hy-17,2,2);}
  if(F.phase!=='reel')return;
  const bx=clamp(Math.round(hero.x)-cam.x+(hero.dir==='right'?-34:26),4,W-22),by=clamp(Math.round(hero.y)-cam.y-52,4,H-78),L=70;
  ctx.fillStyle='#2a1a2e';ctx.fillRect(bx-3,by-3,19,L+6);ctx.fillStyle='#8a5a3c';ctx.fillRect(bx-2,by-2,17,L+4);ctx.fillStyle='#27506a';ctx.fillRect(bx,by,8,L);ctx.fillStyle='#1b1220';ctx.fillRect(bx+10,by,3,L);
  const on=F.fish>=F.bar&&F.fish<=F.bar+F.size;ctx.fillStyle=on?'#9bd45a':'#5f8a4a';ctx.fillRect(bx,by+Math.round((1-F.bar-F.size)*L),8,Math.round(F.size*L));
  const fy=by+Math.round((1-F.fish)*L);ctx.fillStyle='#f6e7c8';ctx.fillRect(bx+1,fy-1,5,3);ctx.fillRect(bx+6,fy-2,1,5);ctx.fillStyle='#2a1a2e';ctx.fillRect(bx+2,fy-1,1,1);
  const g=Math.round(F.got*L);ctx.fillStyle=F.got>.6?'#9bd45a':F.got>.3?'#f2b84b':'#d8503c';ctx.fillRect(bx+10,by+L-g,3,g);
}
function interact(){
  const g=target();if(!g)return;
  if(ghost()&&net==='guest')return;
  if(g.k==='fish'){castLine(g);return;}
  if(net==='guest'){if(g.k==='chest'||g.k==='plot')use();ask({t:'act',k:g.k,id:g.n?.id,x:g.tx,y:g.ty});return;}
  doAct(g,hero);
}
function doAct(g,who){
  byMate=who===mate;
  if(g.k==='npc'){face(g.n,who.x-g.n.x,who.y-g.n.y);g.n.phase=0;AUDIO.sfx('talk');run(STORY.talk(g.n.id,S));}
  else if(g.k==='sign'){if(g.s.key==='bed')run([{who:null,q:'Bank the lantern and sleep until morning?',choice:[{t:'Sleep',go:[{fn:sleep}]},{t:'Not yet',go:[]}]}]);else run(STORY.sign(g.s.key,S));}
  else if(g.k==='chest'){S.chests[g.c.id]=true;snd('open');boom(g.x,g.y+12,'#f2b84b',14);give(g.c.item,g.c.n||1);use();}
  else if(g.k==='cook')run(LIFE.cook(S));
  else if(g.k==='look'){const L=STORY.looks[g.p.id],k=lookKey(g.p);S.seen||={};const n=S.seen[k]||0;S.seen[k]=n+1;run(typeof L==='function'?L(S,S.map,n):L[n%L.length]);}
  else plot(g);
}
const use=()=>{if(byMate&&net==='host')return;hero.act='use';hero.actT=0;};
const hint=text=>byMate?tell({t:'fx',toast:text}):toast(text);
function plot(g){
  const k=g.tx+','+g.ty,p=S.plots[k]||(S.plots[k]={tilled:false,watered:false,crop:null,days:0}),x=g.x,y=g.y+18;
  if(!p.tilled){p.tilled=true;use();snd('plant');boom(x,y,'#6a4030',8);return;}
  if(p.crop&&p.days>=GROW[p.crop]){give(p.crop,2);p.crop=null;p.days=0;p.watered=false;use();snd('harvest');boom(x,y,'#f2b84b',14);return;}
  if(p.crop){if(p.watered){hint('Growing nicely. Sleep to pass a day.');return;}p.watered=true;use();snd('water');boom(x,y,'#7fd6c8',12);return;}
  const seeds=Object.keys(S.items).filter(i=>STORY.items[i]?.type==='seed');
  const sow=s=>{take(s);p.crop=s.slice(5);p.days=0;use();snd('plant');boom(x,y,'#7f9a4a',8);};
  if(!seeds.length)hint('No seeds. Mara sells them in the village.');
  else if(seeds.length===1)sow(seeds[0]);
  else run([{who:null,q:'Plant which seeds?',choice:seeds.map(s=>({t:STORY.items[s].name+' x'+S.items[s],go:[{fn:()=>sow(s)}]})).concat({t:'Never mind',go:[]})}]);
}
function sleep(){
  queue.unshift({fade:'out'},{fn(){
    for(const p of Object.values(S.plots)){if(p.crop&&p.watered)p.days++;p.watered=false;}
    for(const k in S.dead)if(S.dead[k]<S.day)delete S.dead[k];
    S.day++;S.time=420;healAll();snd('heal');
    announce(save()?'Day '+S.day+' - game saved':'Day '+S.day+' (saving is blocked in this browser)');
  }},{wait:500},{fade:'in'});
}

/* ---------- script runner ---------- */
function run(s){if(!s?.length){mode='world';return;}queue=s.slice();mode='script';step();}
function step(){
  $('dlg').hidden=true;onOk=null;picks=[];clearInterval(typing);typing=null;tell({t:'hide'});
  while(queue.length){
    const q=queue.shift();if(!q)continue;
    if(q.say!==undefined){say(q);return;}
    if(q.choice){choose(q);return;}
    if(q.fn)q.fn();
    if(q.give)give(q.give,q.n||1);
    if(q.take)take(q.take,q.n||1);
    if(q.gold){S.gold=Math.max(0,S.gold+q.gold);announce((q.gold>0?'+':'')+q.gold+' gold','coin');snd('coin');}
    if(q.friend){const f=friendAt(),p=q.friend;if(p==='gone')buddy=null;else if(p==='follow'){if(buddy){buddy.held=false;buddy.trail=[];}else callBuddy();}else if(f){f.x=f.tx=p.x*TS+8;f.y=f.ty=p.y*TS+13;f.dir=p.dir||f.dir;f.phase=0;buddy.held=true;}}
    if(q.flag){S.flags[q.flag]=true;if(q.flag==='tobin_gone')buddy=null;if(!scene&&q.flag.includes('long_night'))tune();}
    if(q.quest&&S.quests[q.quest]!==q.stage){S.quests[q.quest]=q.stage;announce(q.stage==='done'?'Quest complete!':'Journal updated');snd('quest');}
    if(q.quest==='main'&&q.stage===9&&!save())toast('Could not save the final choice.');
    if(q.skill&&!S.skills.includes(q.skill)){S.skills.push(q.skill);announce('Learned '+STORY.skills[q.skill].name,q.skill);snd('spark');}
    if(q.heal){healAll();snd('heal');}
    if(q.sfx)snd(q.sfx);
    if(q.music){const m=q.music==='none'?null:q.music;AUDIO.music(m);tell({t:'fx',music:q.music});}
    if(q.beat)cue({beat:q.beat});
    if(q.move||q.cam!==undefined||q.bars!==undefined||q.flash||q.burst){cue({move:q.move,cam:q.cam,bars:q.bars,flash:q.flash,burst:q.burst});if(q.move&&!q.go){setTimeout(step,(q.move.ms||600)+30);return;}}
    if(q.gloom!==undefined||q.lamp!==undefined||q.pose!==undefined)cue({gloom:q.gloom,lamp:q.lamp,ms:q.ms,pose:q.pose,who:q.who});
    if(q.drain){const k=mate?'hay':'hp2',from=mate?S.hay??S.maxHp:S.hp2;for(let i=1;i<=12;i++)setTimeout(()=>{S[k]=Math.round(from*(1-i/12));hud();},q.drain*i/12);}
    if(q.reach){const r=q.reach;stage.aid=false;stage.reach={x:r.x*TS+8,y:r.y*TS+13,slow:r.slow||.4,t:0};keys={};cue({text:r.text||'Get to Tobin.'});mode='reach';tell({t:'fx',reach:stage.reach});return;}
    if(q.keep){stage.keep={ms:q.keep.ms||9000,v:1,n:0};keys.ok=false;cue({text:q.keep.text||'Hold E.'});mode='keep';return;}
    if(q.shake){shake=q.shake;tell({t:'fx',shake});}
    if(q.fade){tell({t:'fx',fade:q.fade});fade(q.fade==='out');setTimeout(step,320);return;}
    if(q.wait){setTimeout(step,q.wait);return;}
    if(q.warp){travel(q.warp,q.x,q.y,q.dir,()=>{mode='script';setTimeout(step,300);});return;}
    if(q.shop){if(byMate&&mate){shopFor=q.shop;continue;}tell({t:'end'});shop(q.shop,()=>{mode='script';step();});return;}
    if(q.battle){fight([q.battle],true,()=>{queue=(q.win||[]).concat(queue);mode='script';step();});return;}
    if(q.ending){ending(q.ending);return;}
    if(q.night){nightCard(q.night);return;}
    if(q.forget&&S.vigil){S.vigil.left=S.vigil.left.filter(i=>i!==q.forget);snd('surge');shake=300;}
    if(q.vigil==='start'){vigilStart();return;}
    if(q.vigil==='end'){vigilEnd();travel('hollow',16,27,'up',()=>{mode='script';save();setTimeout(step,300);});return;}
  }
  mode='world';byMate=false;tell({t:'end'});if(shopFor){tell({t:'shop',id:shopFor});shopFor=null;}
  const cb=done;done=null;if(cb)cb();
}
function portrait(who,mood){
  who=cast(who);
  const f=$('face'),show=!!NAMES[who];f.style.display=show?'':'none';
  $('who').textContent=who?blank(NAMES[who]||STORY.foes[who]?.name||who):'';
  const g=f.getContext('2d');g.clearRect(0,0,48,48);
  if(show)ARTC.portrait(g,ART[who]||who,0,0,mood||'neutral');
}
function say(q){
  if(net!=='guest'){q={...q,say:blank(q.say),n:++lineNo};pushS();tell({t:'say',n:q.n,who:q.who,mood:q.mood,say:q.say});}
  portrait(q.who,q.mood);$('picks').textContent='';$('dlg').hidden=false;$('more').hidden=true;
  let i=0;const el=$('txt');el.textContent='';clearInterval(typing);
  const end=()=>{clearInterval(typing);typing=null;el.textContent=q.say;$('more').hidden=false;};
  typing=setInterval(()=>{el.textContent=q.say.slice(0,++i);if(i%3===0&&q.who)AUDIO.sfx('talk');if(i>=q.say.length)end();},TEXT[OPT.text][1]||1);if(!TEXT[OPT.text][1])end();
  onOk=()=>{if(typing)end();else if(net==='guest')ask({t:'ok',n:q.n});else step();};
}
function choose(q){
  if(net!=='guest'){q={...q,q:blank(q.q),choice:q.choice.map(c=>({...c,t:blank(c.t)})),n:++lineNo};pushS();tell({t:'choice',n:q.n,who:q.who,mood:q.mood,q:q.q,opts:q.choice.map(c=>c.t)});}
  portrait(q.who,q.mood);$('txt').textContent=q.q||'';$('dlg').hidden=false;$('more').hidden=true;
  const box=$('picks');box.textContent='';
  for(const c of q.choice){const b=document.createElement('button');b.textContent=c.t;const go=()=>{box.textContent='';if(net==='guest'){ask({t:'pick',n:q.n,i:c.i});return;}queue=(c.go||[]).concat(queue);step();};picks.push(go);b.onclick=e=>{e.stopPropagation();AUDIO.sfx('sel');go();};b.onmouseenter=()=>b.focus();box.append(b);}
  box.firstChild.focus();
}

/* ---------- battle, defeat, endings ---------- */
function fight(ids,boss,win){
  const was=JSON.stringify([S.hp,S.mp,S.hp2,S.mp2,S.items]);
  mode='battle';keys={};$('hud').hidden=true;$('dlg').hidden=true;pushS();
  const no=++fightNo,lvl=S.lvl;if(!ghost())tell({t:'fight',no,ids,boss});
  BATTLE.start({foes:ids,biome:map.biome,S,boss,party:mate&&!ghost()?{role:'host',hay:here(),send:m=>tell({t:'b',no,m})}:here()&&BATTLE.ai?{role:'ai'}:undefined,onEnd(r){
    if(!mate&&here()){S.hp2=S.maxHp;S.mp2=S.maxMp;}
    if(S.lvl>lvl&&!S.vigil)announce('Move upgrade ready: press I, then Keeper',S.weapon);
    $('hud').hidden=false;tune();safe=2200;
    if(r==='win')win();else if(r==='flee')mode='world';else fallen(()=>{[S.hp,S.mp,S.hp2,S.mp2,S.items]=JSON.parse(was);fight(ids,boss,win);});
  }});
}
function overlay(title,text,btns){
  const o=$('over');o.hidden=false;o.className='';o.innerHTML='<h1></h1><p></p><div class="big"></div>';
  o.children[0].textContent=title;o.children[1].textContent=text;
  for(const[t,f]of btns){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{o.hidden=true;f();};o.children[2].append(b);}
  o.querySelector('button').focus();
}
function fallen(again){
  mode='menu';AUDIO.sfx('lose');const lost=Math.floor(S.gold*.1);
  overlay('YOU FELL','Try again with items restored, or go home to change gear and upgrade moves in Keeper. The trip costs '+lost+' gold.',[['Try again',again],['Wake at home',()=>{queue=[];S.gold-=lost;healAll();const w=homeDoor();travel('home',w.tx,w.ty,'down');}]]);
}
/* ---------- the Vigil: a false ending, then thirty years as Aldric ---------- */
let dark=false;
const OWN=['hp','maxHp','mp','maxMp','atk','def','lvl','xp','gold','items','weapon','armor','skills'];
const nightName=n=>'Night '+n.toLocaleString('en-US');
const saveVigil=()=>{if(net!=='guest')try{S.map='vigil';S.x=S.y=0;localStorage.setItem(SAVE,JSON.stringify(S));}catch(e){}};
function theEnd(next){
  scene=true;dark=false;mode='menu';closeUI();$('toasts').textContent='';$('hud').hidden=true;AUDIO.music('ending');
  overlay('THE END','Day '+S.day+', level '+S.lvl+', '+S.steps+' steps. Thank you for playing Emberfall.',[['Return to title',()=>darkTitle(next)]]);
}
function darkTitle(next){
  scene=dark=true;mode='title';$('hud').hidden=true;$('title').hidden=false;AUDIO.music(null);
  const b=document.createElement('button');b.textContent='Continue - Night 1, Aldric';b.onclick=()=>{b.disabled=true;next(b);};$('titleBtns').replaceChildren(b);$('title').classList.add('dark');b.focus();
}
function vigilStart(){
  S.coop=!!mate;queue=[];done=null;byMate=false;
  theEnd(enterVigil);tell({t:'end30',day:S.day,lvl:S.lvl,steps:S.steps});
  S.stash={};for(const k of OWN)S.stash[k]=S[k];
  Object.assign(S,{hp:90,maxHp:90,mp:0,maxMp:0,atk:10,def:3,lvl:1,xp:0,gold:0,items:{},weapon:'sword_rust',armor:'coat_wool',skills:[]});if(S.coop){S.hp2=90;S.mp2=0;}
  S.vigil={night:1,left:Object.keys(STORY.memories)};S.flags.vigil_on=true;delete S.flags.vigil_alone;saveVigil();
}
function enterVigil(){
  scene=dark=false;$('title').hidden=true;$('hud').hidden=false;const p=MAPS.vigil.start;
  travel('vigil',p.x,p.y,p.dir,()=>{saveVigil();run(STORY.vigil(S));});
}
function nightCard(n){
  mode='wait';S.vigil.night=n;healAll();const p=MAPS.vigil.start,card=nightName(n);tell({t:'map',to:'vigil',x:p.x,y:p.y,dir:p.dir,card});
  showCard(card,()=>{loadMap('vigil',p.x,p.y,p.dir);saveVigil();mode='script';setTimeout(step,300);});
}
function showCard(text,cb){fade(true,()=>{$('fade').textContent=text;setTimeout(()=>{$('fade').textContent='';cb();fade(false);},2000);});}
function vigilEnd(){
  for(const id of S.vigil.left)S.flags['kept_'+id]=true;
  Object.assign(S,S.stash);S.coop=false;delete S.stash;delete S.vigil;delete S.flags.vigil_alone;S.flags.vigil_done=true;healAll();
}
const homeDoor=()=>MAPS.hearthgarden.warps.find(w=>w.to==='home');
function ending(id){
  scene=true;tell({t:'ending'});$('hud').hidden=true;AUDIO.music('ending');mode='script';
  done=()=>{tell({t:'credits',id});credits(id);};
  queue=(STORY.ending(id,S)||[]).slice();step();
}
function credits(id){
  mode='menu';overlay({dawn:'DAWN',vigil:'THE LONG VIGIL',hearth:'HEARTH AND HOME'}[id]||'THE END','Day '+S.day+', level '+S.lvl+', '+S.steps+' steps. Thank you for playing Emberfall.',[['Return to title',showTitle]]);
}

/* ---------- menus ---------- */
function icon(id){const c=document.createElement('canvas');c.width=c.height=16;ARTC.icon(c.getContext('2d'),id,0,0);return c;}
function rowBtn(id,label,right,click,info){
  const b=document.createElement('button'),a=document.createElement('span'),r=document.createElement('span');a.textContent=label;r.textContent=right;
  b.append(id?icon(id):document.createElement('span'),a,r);b.onclick=click;b.onfocus=info;b.onmouseenter=()=>b.focus();return b;
}
function panel(tabs,render,close){
  const m=$('menu');m.hidden=false;m.innerHTML='<div class="tabs"></div><div class="panes"><div class="list"></div><div class="info"></div></div>';mode='menu';
  closeMenu=()=>{m.hidden=true;closeMenu=refresh=null;AUDIO.sfx('sel');close();};
  let cur=0;const list=m.querySelector('.list'),info=m.querySelector('.info'),bar=m.querySelector('.tabs');
  const setInfo=(h,...ps)=>{info.textContent='';const t=document.createElement('h3');t.textContent=h;info.append(t);for(const p of ps)if(p){const e=document.createElement('p');e.textContent=p;info.append(e);}};
  const draw=(keep=0)=>{list.textContent='';info.textContent='';[...bar.children].forEach((b,i)=>b.classList.toggle('sel',i===cur));render(tabs[cur],list,setInfo,draw);(list.children[clamp(keep,0,list.children.length-1)]||bar.children[cur]).focus();};
  tabs.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{cur=i;AUDIO.sfx('sel');draw();};bar.append(b);});
  const x=document.createElement('button');x.textContent='Close';x.style.marginLeft='auto';x.onclick=()=>closeMenu();bar.append(x);
  refresh=()=>draw(Math.max(0,[...list.children].indexOf(document.activeElement)));
  panel.turn=d=>{cur=(cur+d+tabs.length)%tabs.length;AUDIO.sfx('sel');draw();};draw();
}
const stat=it=>[it.atk&&'Attack +'+it.atk,it.def&&'Defence +'+it.def,it.heal&&'Restores '+it.heal+' HP',it.mp&&'Restores '+it.mp+' MP'].filter(Boolean).join(', ');
const need=()=>Math.round(20*Math.pow(S.lvl,1.5));
const canSell=i=>S.items[i]>0&&STORY.items[i]?.price>1&&STORY.items[i].type!=='key'&&i!==S.weapon&&i!==S.armor;
function buy(sh,i){const p=STORY.items[i].price;if(!STORY.shops[sh].includes(i)||S.gold<p)return false;S.gold-=p;give(i);snd('coin');return true;}
function sell(i){if(!canSell(i))return;take(i);S.gold+=Math.floor(STORY.items[i].price/2);snd('coin');}
function useItem(id,m){
  const it=STORY.items[id],hp=m?'hp2':'hp',mp=m?'mp2':'mp';if(!it||!(S.items[id]>0))return;
  if(it.type==='weapon'||it.type==='armor'){
    if(S[it.type]===id)return;
    if(!S.items[S[it.type]])S.items[S[it.type]]=1; // starting gear is worn but never listed in items
    S[it.type]=id;snd('guard');
  }else if(it.heal&&S[hp]<S.maxHp||it.mp&&S[mp]<S.maxMp){take(id);S[hp]=Math.min(S.maxHp,S[hp]+(it.heal||0));S[mp]=Math.min(S.maxMp,S[mp]+(it.mp||0));snd('heal');}
  else if(m)tell({t:'fx',toast:'No use for that right now.'});else toast('No use for that right now.');
}
function settings(close){panel(['Game','Sound','Controls'],optionRows,close);}
function satchel(){
  AUDIO.sfx('open');
  panel(['Satchel','Journal','Book','Keeper','Options'],(tab,list,info,draw)=>{
    if(tab==='Satchel'){
      const worn=[S.weapon,S.armor];
      [...worn,...Object.keys(S.items).filter(i=>!worn.includes(i))].filter(id=>STORY.items[id]).forEach((id,n)=>{const it=STORY.items[id];
        list.append(rowBtn(id,it.name,worn.includes(id)?'worn':'x'+S.items[id],()=>{if(net==='guest'){ask({t:'use',id});return;}useItem(id);hud();draw(n);},()=>info(it.name,it.desc,stat(it))));});
    }else if(tab==='Journal'){
      for(const r of LIFE.requests(S))list.append(rowBtn(r.item,LIFE.FOLK[r.who]+' asks',r.done?'done':(S.items[r.item]||0)+'/'+r.n,()=>{},()=>info(LIFE.FOLK[r.who]+' asks for '+r.n+' '+STORY.items[r.item].name,r.done?'Done. Somebody will need something else tomorrow.':'Bring it today and talk to them. They pay '+r.gold+' gold, and they remember who helps.')));
      const qs=Object.keys(S.quests).filter(q=>STORY.quests[q]);if(!qs.length)info('Nothing yet','Talk to people in Hollowmere.');
      for(const q of qs){const d=STORY.quests[q],st=S.quests[q],fin=st==='done';list.append(rowBtn(null,d.name,fin?'done':d.main?'main':'',()=>{},()=>info(d.name,fin?'Finished.':q==='main'?STORY.goal(S):d.stages[st])));}
    }else if(tab==='Book'){
      const B=LIFE.book(S);
      for(const id in LIFE.FISH){const n=B.fish[id],f=LIFE.FISH[id];list.append(rowBtn(n?id:null,n?f.name:'? ? ?',n?'x'+n:'fish',()=>{},()=>n?info(f.name,f.desc):info('Not caught yet',f.when==='night'?'It only comes up after dark.':'Face the water and press E.','Look in: '+[...new Set(f.where)].map(w=>MAPS[w]?.name||{garden:'gardens',village:'the village',woods:'the woods',marsh:'the marsh',cave:'caves',snow:'the snow'}[w]).join(', '))));}
      for(const id in LIFE.DISH){const n=B.dish[id],d=LIFE.DISH[id];list.append(rowBtn(id,d.name,n?'x'+n:'recipe',()=>{},()=>info(d.name,d.desc,'Needs: '+LIFE.needs(id)+'. Cook at any stove or fire.')));}
    }else if(tab==='Keeper'){
      const w=STORY.items[S.weapon],a=STORY.items[S.armor];
      list.append(rowBtn(null,'Level '+S.lvl,'',()=>{},()=>info('Lampkeeper','HP '+mine()[0]+' / '+S.maxHp+', MP '+mine()[1]+' / '+S.maxMp,'Attack '+(S.atk+(w?.atk||0))+', Defence '+(S.def+(a?.def||0)),'XP '+S.xp+' / '+need())));
      if(!S.vigil)for(const k of['strike',...S.skills]){
        const d=STORY.skills[k]||{name:'Strike',desc:'Your plain attack, and your half of a Twin Flame.'},r=rankOf(k),p=points(),n=list.children.length;
        list.append(rowBtn(k==='strike'?S.weapon:k,d.name+(p>r&&r<3?'  +':''),'rank '+(r+1),()=>{if(net==='guest')ask({t:'up',id:k});else if(upgrade(k))draw(n);else AUDIO.sfx('step');},
          ()=>info(d.name+', rank '+(r+1)+' of 4',(k==='tidemirror'?'Halves the next '+(2+r)+' hits and reflects the other half.':k==='rootmend'?'Restores '+(35+7*r)+'% HP to everyone standing.':d.desc)+(d.mp?' Costs '+d.mp+' MP.':''),k==='tidemirror'?'Each upgrade protects against one more hit.':k==='rootmend'?'Each upgrade restores another 7% of max HP.':'Each upgrade adds 20% of the base damage.',r>2?'This move is fully upgraded.':'Next rank: '+(r+1)+' point'+(r?'s':'')+'. You have '+p+'. You earn one with every level.')));
      }
    }else list.append(...(net==='guest'?[]:[
      rowBtn(null,'Save game','',()=>toast(save()?'Game saved':'Saving is blocked in this browser'),()=>info('Save','The game also saves when you sleep and when you change areas.')),
      rowBtn(null,'Invite a friend',mate?'joined':net?'open':'',()=>{closeMenu();invite();},()=>info('Co-op','Opens a room and shows a code. Your friend picks Join a friend on their title screen. You share one story, one satchel and one purse, and this save stays with you.'))]),
      rowBtn(null,'Settings','',()=>{closeMenu();settings(()=>{mode='world';});},()=>info('Settings','Sound, difficulty, text, picture and controls.')),
      rowBtn(null,'Sound',AUDIO.muted?'off':'on',()=>{AUDIO.setMute(!AUDIO.muted);draw(1);},()=>info('Sound','Turn music and effects on or off. M does this anywhere.')),
      rowBtn(null,'Quit to title','',()=>{save();closeMenu();showTitle();},()=>info('Quit',net==='guest'?'Leaves your friend\'s game.':'Saves first.')));
  },()=>{mode='world';});
}
function shop(id,close){
  panel(['Buy','Sell'],(tab,list,info,draw)=>{
    const isBuy=tab==='Buy',ids=isBuy?STORY.shops[id]||[]:Object.keys(S.items).filter(canSell);
    if(!ids.length)info('Nothing to '+tab.toLowerCase());
    ids.forEach((i,n)=>{const it=STORY.items[i],p=isBuy?it.price:Math.floor(it.price/2),b=rowBtn(i,it.name+(isBuy?'':' x'+S.items[i]),p+'g',()=>{
      if(isBuy&&S.gold<p){toast('Not enough gold.');AUDIO.sfx('miss');return;}
      if(net==='guest'){ask({t:isBuy?'buy':'sell',shop:id,id:i});return;}
      if(isBuy)buy(id,i);else sell(i);hud();draw(n);
    },()=>info(it.name,it.desc,stat(it),'You have '+(S.items[i]||0)+'. Gold: '+S.gold));if(isBuy&&S.gold<p)b.setAttribute('aria-disabled','true');list.append(b);});
  },close);
}
function toast(text,id){const d=document.createElement('div');d.className='toast plate';if(id)d.append(icon(id));d.append(text);$('toasts').append(d);while($('toasts').children.length>4)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),2800);}

/* ---------- HUD ---------- */
const filming=()=>$('bars').className==='on'||mode==='reach'||mode==='keep'; // a scene about the player and Tobin
function hud(){
  $('hud').classList.toggle('vigil',!!S.vigil);
  const[hp,mp]=mine();$('hpB').style.width=hp/S.maxHp*100+'%';$('mpB').style.width=mp/S.maxMp*100+'%';
  $('hpT').textContent=hp;$('mpT').textContent=mp;$('mateR').hidden=!!S.vigil&&(!mate||ghost());const film=mate&&buddy&&filming();$('mateB').style.width=(film?S.hay??S.maxHp:net==='guest'?S.hp:mate||here()?S.hp2:0)/S.maxHp*100+'%';$('mateN').textContent=S.vigil?net==='guest'?'Aldric':'Rowan':film?'Tobin':NAMES[pal()];$('lvT').textContent=NAMES[own()]+' Lv '+S.lvl;$('xpT').textContent=S.xp+'/'+need()+' xp';
  const h=Math.floor(S.time/60),m=Math.floor(S.time%60/10)*10;
  $('dayT').textContent='Day '+S.day+'  '+(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm');$('goldT').textContent=S.gold+' gold';
  const st=stage.text?blank(net==='guest'&&stage.text==='Hold E to keep his lantern lit.'?NAMES.player1+' is holding his lantern.':stage.text):blank(STORY.goal(S)),g=$('goal');g.classList.toggle('urgent',!!stage.text);g.textContent='';if(st){const b=document.createElement('b');b.textContent=stage.text?'':'Goal: ';g.append(b,st);}
  g.style.opacity=!stage.text&&hero.y-cam.y>H*.79&&hero.x-cam.x<W*.66?.2:1;
  mini.putImageData(mini.canvas._base,0,0);
  const dot=(x,y,c)=>{mini.fillStyle=c;mini.fillRect(Math.floor(x/TS),Math.floor((y-3)/TS),1,1);};
  for(const w of map.warps)dot(w.x*TS,w.y*TS+4,'#f2b84b');
  for(const n of npcs)if(visible(n))dot(n.x,n.y,'#7fd6c8');
  for(const f of foes)dot(f.x,f.y,'#ff5a3c');
  if(mate&&!ghost())dot(mate.x,mate.y,'#f2b84b');dot(hero.x,hero.y,'#fff');
}

/* ---------- particles, light, drawing ---------- */
function burst(x,y,c,n){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-.05,.05),vy:rnd(-.1,-.02),g:.00018,l:rnd(300,700),c});}
function dust(x,y){for(let i=0;i<2;i++)parts.push({x:x+rnd(-3,3),y,vx:rnd(-.012,.012),vy:-.012,g:0,l:260,c:map.biome==='snow'?'#fff':'#cbb08c'});}
const MOTE={garden:['leaf',22],village:['leaf',16],woods:['leaf',30],marsh:['fly',22],cave:['dust',16],snow:['snow',80],citadel:['ash',36],hollow:['void',40]};
function drawMotes(dt,t){
  if(map.indoor)return;
  const[kind,n]=MOTE[map.biome]||['dust',10],night=S.time>1140;
  while(motes.length<n)motes.push({x:rnd(0,W),y:rnd(0,H),s:rnd(.5,1.4),p:rnd(0,9),c:['#e08a3c','#c8562c','#f2b84b'][Math.floor(rnd(0,3))]});
  for(const m of motes){
    const w=Math.sin(t/900+m.p);let c=m.c,vx=0,vy=0,sz=1;
    if(kind==='leaf'){if(night){c=Math.sin(t/300+m.p*3)>0?'#ffe98a':'#7f7a3a';vx=w*.006;vy=Math.cos(t/700+m.p)*.006;}else{vx=.014+w*.012;vy=.014*m.s;sz=2;}}
    else if(kind==='fly'){c=Math.sin(t/260+m.p*3)>0?'#a8ffd8':'#3f8a78';vx=w*.008;vy=Math.cos(t/600+m.p)*.007;}
    else if(kind==='snow'){c='#f4f0fa';vx=-.012+w*.006;vy=.03*m.s;sz=m.s>1.1?2:1;}
    else if(kind==='ash'){c=m.p>5?'#ff9a4a':'#b09aa8';vx=w*.008;vy=-.02*m.s;}
    else if(kind==='void'){c=m.p>5?'#8ad0ff':'#6a4a9a';vy=-.012*m.s;vx=w*.01;}
    else{c='#a08a90';vy=.004;vx=w*.004;}
    m.x=(m.x+vx*dt+W)%W;m.y=(m.y+vy*dt+H)%H;
    const x=((m.x-cam.x)%W+W)%W,y=((m.y-cam.y)%H+H)%H;ctx.fillStyle=c;ctx.fillRect(x|0,y|0,sz,kind==='leaf'&&!night&&w>0?1:sz);
  }
}
let lm,lctx;const glows={};
function glow(r,tint){
  const k=r+tint;if(glows[k])return glows[k];
  const c=document.createElement('canvas');c.width=c.height=r*2;const g=c.getContext('2d'),rgb=tint==='c'?[70,150,160]:[190,128,66],im=g.createImageData(r*2,r*2);
  for(let y=0;y<r*2;y++)for(let x=0;x<r*2;x++){const d=Math.hypot(x-r+.5,y-r+.5)/r,a=Math.ceil((1-d)*7+((x+y)&1?.35:-.15))/7,i=(y*r*2+x)*4;if(d>=1||a<=0)continue;im.data[i]=rgb[0]*a;im.data[i+1]=rgb[1]*a;im.data[i+2]=rgb[2]*a;im.data[i+3]=255;}
  g.putImageData(im,0,0);return glows[k]=c;
}
const KEYT=[[0,[78,72,132]],[330,[92,80,136]],[450,[255,214,196]],[600,[255,244,222]],[960,[255,232,196]],[1110,[246,172,124]],[1230,[128,98,150]],[1320,[82,76,138]],[1440,[78,72,132]]];
function ambient(){
  let c=[232,206,188];
  if(night())return[46,38,78];
  if(!map.indoor){
    if(map.dark>.25||S.map==='dream')c=[255,240,226];
    else{let i=0;while(i<KEYT.length-2&&KEYT[i+1][0]<=S.time)i++;const[a,ca]=KEYT[i],[b,cb]=KEYT[i+1],f=(S.time-a)/(b-a);c=ca.map((v,j)=>v+(cb[j]-v)*f);}
  }
  const d=map.dark||0;return c.map((v,j)=>Math.round((v*(1-d)+[34,26,56][j]*d)*(1-stage.g*.92)));
}
function drawLight(t){
  const a=ambient();
  lctx.globalCompositeOperation='source-over';lctx.fillStyle=`rgb(${a})`;lctx.fillRect(0,0,W,H);lctx.globalCompositeOperation='lighter';
  const put=(x,y,r,c)=>{x=Math.round(x-cam.x);y=Math.round(y-cam.y);if(x<-r||y<-r||x>W+r||y>H+r)return;lctx.drawImage(glow(r,c),x-r,y-r);};
  lctx.globalAlpha=Math.min(1,(255-a[0])/150);
  if(a[0]<240)for(const p of map.props){const l=LIGHTS[p.id];if(!l||!litOf(p)||stage.g>.5&&(p.x*7+p.y*3)%10/10<(stage.g-.5)*2)continue;const d=ARTW.PROPS[p.id];put((p.x+d.w/2)*TS,(p.y+d.h)*TS-l[1],l[0]+(Math.sin(t/130+p.x*7)>.4?2:0),l[2]);}
  lctx.globalAlpha=1;
  if(a[0]<200)for(const e of (ghost()?[net==='guest'?mate:hero]:[hero,mate,buddy]).filter(Boolean)){const r=Math.round((e===friendAt()?stage.l:stage.aid&&mode==='reach'?1.5:1)*(64-stage.g*22)/4)*4+(Math.sin(t/170+(e===mate?2:0))>.3?2:0);if(r>6)put(e.x,e.y-8,r,'w');}
  ctx.globalCompositeOperation='multiply';ctx.drawImage(lm,0,0);ctx.globalCompositeOperation='source-over';
}
function camera(dt){
  const ax=mw*TS,ay=mh*TS,at=net==='guest'&&mate&&filming()?mate:hero;
  cam.x=Math.round(ax<=W?(ax-W)/2:clamp(at.x-W/2,0,ax-W));cam.y=Math.round(ay<=H?(ay-H)/2:clamp(at.y-10-H/2,0,ay-H));
  if(stage.cam){const k=Math.min(1,dt/350);stage.cx+=(clamp(stage.cam.x-at.x,-150,150)-stage.cx)*k;stage.cy+=(clamp(stage.cam.y-at.y,-80,80)-stage.cy)*k;}else{const k=Math.min(1,dt/350);stage.cx-=stage.cx*k;stage.cy-=stage.cy*k;}
  if(ax>W)cam.x=clamp(cam.x+Math.round(stage.cx),0,ax-W);if(ay>H)cam.y=clamp(cam.y+Math.round(stage.cy),0,ay-H);
  if(shake>0&&!OPT.shake)shake=0;
  if(shake>0){shake-=dt;cam.x+=Math.round(rnd(-3,3));cam.y+=Math.round(rnd(-2,2));}
}
// The broken floor stays behind the actors. The scarf, shock wave and last spark catch the light.
function fallenKing(x,y,t){
  ARTC.actor(ctx,'aldric','left',0,x,y,{t,act:'fallen',lamp:0});
  const u=stage.beat==='crown'&&OPT.shake?Math.min(1,stage.age/1280):1;
  const a=x+Math.round(38*u),b=y-Math.round(28*(1-u)+Math.abs(Math.sin(3*Math.PI*u))*14*(1-u));
  const h=Math.round(1+4*(1-u));
  for(let i=0;i<32;i++){
    const r=i*Math.PI/16;
    ctx.fillStyle=i%8===0?'#352734':i<16?'#bb8053':'#ffd47e';
    ctx.fillRect(a+Math.round(Math.cos(r)*6),b+Math.round(Math.sin(r)*h),2,2);
  }
}
function throneScene(front,t){
  const {beat,age}=stage;
  if(!beat||beat==='crown'||S.map!=='throne')return;
  const x=12*TS+8-cam.x,y=14*TS-cam.y,px=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a),Math.round(y+b),w,h);};
  const p=clamp(age/900,0,1),moving=OPT.shake&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!front){
    const k=beat==='split'?p:1;
    for(let i=0;i<24*k;i++){
      const w=Math.ceil(Math.sin(i*Math.PI/24)*18*k),a=-w+Math.round(Math.sin(i*3)*3);
      px(a-2,2*i-26,2*w+5,3,'#8c718c');px(a,2*i-26,2*w+1,3,'#080512');
    }
    for(let j=0;j<9;j++)for(let i=0;i<40*k;i++){
      const a=j*2.4,r=i+11;
      px(Math.cos(a)*r+Math.sin(i*.6)*2,Math.sin(a)*r+Math.cos(i*.75)*2,2,2,'#150c25');
    }
    if(beat==='rise'||beat==='impact'){
      const lift=beat==='rise'?p:1-p;
      for(let j=-3;j<=3;j++)for(let i=0;i<(84-12*Math.abs(j))*lift;i+=2){
        const a=j*(4+i*.13)+Math.sin(i*.09+j+(moving?t/230:0))*6,w=11-Math.floor(i/9);
        px(a,-i,w+2,3,'#855583');px(a+1,-i,w,3,'#13091f');
      }
      for(const a of [-6,6])px(a,-49*lift,4,2,'#fff0c9');
    }
    return;
  }
  if(beat==='impact'&&moving){
    for(let i=0;i<48;i++){
      const r=(30+i%7*14)*p,a=i*2.4;
      px(r*Math.cos(a),36+r*Math.sin(a)*.6-70*p*(1-p),3,2,['#ffd35a','#fff0c9','#a1819a'][i%3]);
    }
  }
  if(beat==='fall'||beat==='out'){
    const u=beat==='fall'&&moving?Math.min(1,age/1800):1;
    for(let i=0;i<21;i++){
      const a=12+27*u+i,b=-48+38*u-100*u*(1-u)+Math.sin(i*.44-u*8)*(5-4*u);
      px(a,b,2,3,i%8===2?'#ffb463':'#ba4641');
    }
    if(beat==='out'&&age<3600){
      const q=age/3600;
      for(let i=0;i<14;i++){
        const d=Math.max(0,q-i*.014);
        px(30+Math.sin(d*11)*8,-35-d*69,2,2,i<3?'#e0ffff':'#6596b8');
      }
    }
  }
  if(stage.reach&&mode==='reach'){
    const a=stage.reach.x-200,b=stage.reach.y-224;
    for(let i=0;i<12;i++)px(a+Math.cos(i*.524)*9,b+Math.sin(i*.524)*4,2,1,stage.aid?'#95fff6':'#ffe09c');
    if(stage.aid)for(let i=0;i<22;i++)px(a+Math.sin(t/300+i)*4,b-i*2,1,1,'#95fff6');
  }
}
function drawWorld(dt,t){
  camera(dt);ctx.fillStyle='#160e19';ctx.fillRect(0,0,W,H);
  const x0=Math.floor(cam.x/TS),y0=Math.floor(cam.y/TS),farm=S.map==='hearthgarden';
  for(let y=Math.max(0,y0);y<=Math.min(mh-1,y0+(H>>4)+1);y++)for(let x=Math.max(0,x0);x<=Math.min(mw-1,x0+(W>>4)+1);x++){
    const c=get(x,y),px=x*TS-cam.x,py=y*TS-cam.y;if(c===' ')continue;ARTW.tile(ctx,c,px,py,x,y,t,get);
    if(c==='o'&&farm){const p=S.plots[x+','+y];if(p?.tilled)ARTW.plot(ctx,px,py,p);}
  }
  throneScene(false,t);
  const list=[];
  for(const p of map.props){
    const d=ARTW.PROPS[p.id],base=(p.y+d.h)*TS,px=p.x*TS-cam.x,py=base-cam.y;if(px<-150||px>W+60||py<-10||py>H+130)continue;
    const opt={lit:litOf(p)};
    const draw=()=>{if(TREES.has(p.id)&&hero.y<base-2&&hero.y>base-46&&Math.abs(hero.x-(p.x+d.w/2)*TS)<18+d.w*4)ctx.globalAlpha=.55;ARTW.prop(ctx,p.id,px,py,t,opt);ctx.globalAlpha=1;};
    if(p.id==='rug')draw();else list.push([base-(d.solid?0:10),draw]);
  }
  if(farm)for(const k in S.plots){const p=S.plots[k];if(!p.crop)continue;const[x,y]=k.split(',').map(Number),st=p.days>=GROW[p.crop]?3:Math.min(p.days,2);list.push([(y+1)*TS-4,()=>ARTW.crop(ctx,p.crop,st,x*TS-cam.x,y*TS-cam.y,t)]);}
  for(const c of map.chests||[])list.push([(c.y+1)*TS,()=>ARTW.chest(ctx,c.x*TS-cam.x,c.y*TS-cam.y,!!S.chests[c.id])]);
  for(const n of npcs)if(visible(n))list.push([n.y,()=>{const x=Math.round(n.x)-cam.x,y=Math.round(n.y)-cam.y;if(n.id==='king'&&stage.beat)fallenKing(x,y,t);else if(STORY.foes[n.id])ARTC.foe(ctx,n.id,x,y,t,{small:true,anim:'idle'});else ARTC.actor(ctx,n.id==='friend'?'hero':n.id,n.dir||'down',n.phase,x,y,{t:t+n.seed*300});}]);
  for(const f of foes)list.push([f.y,()=>{const x=Math.round(f.x)-cam.x,y=Math.round(f.y)-cam.y;ARTC.foe(ctx,f.ids[0],x,y,t,{small:true,anim:'idle'});if(f.seen){ctx.fillStyle='#2a1a2e';ctx.fillRect(x-2,y-31,4,9);ctx.fillStyle='#ffd35a';ctx.fillRect(x-1,y-30,2,4);ctx.fillRect(x-1,y-25,2,2);}},1]);
  list.push([hero.y,()=>{if(mode==='world'&&safe>900&&Math.floor(t/90)%2)return;if(ghost()&&net==='guest')return;drawChar(look(net!=='guest'),hero,{t,act:hero.act,p:hero.actT/320});},1]);
  if(mate)list.push([mate.y-.5,()=>{if(ghost()&&net!=='guest')return;drawChar(look(net==='guest'),mate,{t:t+700});},1]);
  if(buddy)list.push([buddy.y-.5,()=>drawChar('hero',buddy,{t:t+700}),1]);
  list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  for(const e of list)if(e[2]){ctx.globalAlpha=.4;e[1]();}ctx.globalAlpha=1; // you and your foes show faintly through whatever stands in front
  parts=parts.filter(p=>(p.l-=dt)>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;const z=p.l>200?2:1;ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x)-cam.x,Math.round(p.y)-cam.y,z,z);}
  drawLight(t);drawMotes(dt,t);throneScene(true,t);
  drawFishing(t);
  const g=mode==='world'&&target();if(!g||g.k==='look'&&S.seen?.[lookKey(g.p)]||g.k==='fish'&&S.book&&Object.keys(S.book.fish).length>2)return;
  if(g.k==='plot'){ctx.fillStyle='#f6e7c8';const x=g.tx*TS-cam.x,y=g.ty*TS-cam.y;for(const[a,b]of[[0,0],[12,0],[0,15],[12,15]])ctx.fillRect(x+a,y+b,4,1);for(const[a,b]of[[0,0],[15,0],[0,12],[15,12]])ctx.fillRect(x+a,y+b,1,4);}
  else{const x=Math.round(g.x)-cam.x,y=Math.round(g.y)-cam.y-(Math.floor(t/350)%2);ctx.fillStyle='#2a1a2e';ctx.fillRect(x-5,y-6,11,10);ctx.fillStyle='#f2b84b';ctx.fillRect(x-4,y-5,9,8);ctx.fillStyle='#2a1a2e';ctx.fillRect(x-1,y-4,1,6);ctx.fillRect(x,y-4,3,1);ctx.fillRect(x,y-2,2,1);ctx.fillRect(x,y+1,3,1);}
}

/* ---------- co-op link ---------- */
const pub=()=>JSON.stringify(S,(k,v)=>k==='time'||k==='steps'||k==='x'||k==='y'?undefined:v);
const pushS=()=>{if(net!=='host'||!mate)return;const s=pub();if(s!==sentS){sentS=s;tell({t:'s',s:JSON.parse(s)});}};
const pack=e=>[Math.round(e.x*10)/10,Math.round(e.y*10)/10,e.dir,e.phase>0?1:0];
function unpack(e,a){
  if(!Array.isArray(a)||!Number.isFinite(a[0])||!Number.isFinite(a[1]))return;
  e.tx=clamp(a[0],0,mw*TS);e.ty=clamp(a[1],0,mh*TS);if(DIR[a[2]])e.dir=a[2];e.moving=!!a[3];
}
const newMate=()=>({x:hero.x,y:hero.y,tx:hero.x,ty:hero.y,dir:'down',phase:0,trig:new Set()});
function netTick(dt){
  if(!net)return;netT+=dt;syncT+=dt;
  if(net==='guest'){if(mate&&map&&netT>80){netT=0;ask({t:'p',map:S.map,p:pack(hero)});}return;}
  if(pending&&lobby){S.coop=!!S.vigil;const go=lobby;if(!map){lobby=null;$('over').hidden=true;go();}else{lobby=null;$('over').hidden=true;mode='world';setTimeout(go,400);}}
  if(pending&&mode==='world'){
    pending=false;S.coop=!!S.vigil;S.hp2=S.maxHp;S.mp2=S.maxMp;mate=newMate();sentS=pub();
    tell({t:'welcome',s:JSON.parse(sentS),time:S.time,x:hero.x,y:hero.y});hud();toast(NAMES.guest+' has arrived!');AUDIO.sfx('quest');
  }
  if(!mate||!map)return;
  if(netT>80){netT=0;tell({t:'w',map:S.map,time:S.time,h:pack(hero),b:buddy&&pack(buddy),f:foes.map(f=>[f.i,...pack(f),f.seen?1:0]),n:npcs.map(pack)});}
  if(syncT>200&&mode!=='battle'){syncT=0;pushS();}
}
// requests from the partner's browser: checked here, never trusted
function fromGuest(m){
  if(m.t==='hi'){if(m.v!==VER)NET.send({t:'no'});else if(!mate){S.name2=cleanName(m.name);if(!S.name2||S.name2===S.name1)S.name2=anyName(S.name1);pending=true;}return;}
  if(!mate)return;
  if(ghost()&&m.t!=='p')return;
  const near=(x,y)=>Math.hypot(mate.tx-x,mate.ty-y)<56;
  switch(m.t){
    case'b':if(m.no===fightNo&&mode==='battle')BATTLE.net(m.m);return;
    case'p':if(m.map===S.map)unpack(mate,m.p);return;
    case'ok':if(mode==='script'&&m.n===lineNo&&onOk&&!picks.length)step();return;
    case'pick':if(mode==='script'&&m.n===lineNo&&Number.isInteger(m.i)&&picks[m.i])picks[m.i]();return;
  }
  if(mode==='battle')return;
  if(m.t==='aid'&&mode==='reach'){stage.aid=m.on===true;return;}
  if(m.t==='use'){useItem(m.id,true);return;}
  if(m.t==='up'){upgrade(String(m.id));return;}
  if(m.t==='buy'){buy(m.shop,m.id);return;}
  if(m.t==='sell'){sell(m.id);return;}
  if(m.t==='catch'){if(LIFE.pool(S.map,map.biome,S).includes(m.id)&&performance.now()-lastCatch>2500){lastCatch=performance.now();landFish(m.id);}return;}
  if(mode!=='world'){if(m.t==='act'||m.t==='warp')tell({t:'fx',toast:NAMES.player1+' is busy.'});return;}
  if(m.t==='warp'){
    const w=map.warps[m.i];if(!w||!near(w.x*TS+8,w.y*TS+8))return;byMate=true;
    if(w.need&&!S.flags[w.need])run(STORY.sign(w.deny,S));else travel(w.to,w.tx,w.ty,w.dir);
  }else if(m.t==='act'){
    const x=m.x,y=m.y,at={tx:x,ty:y,x:x*TS+8,y:y*TS-8};let g=null;
    if(m.k==='npc'){const n=[...npcs,buddy].find(n=>n&&n.id===m.id&&visible(n)&&!STORY.foes[n.id]&&near(n.x,n.y));if(n)g={k:'npc',n};}
    else if(Number.isInteger(x)&&Number.isInteger(y)&&near(at.x,y*TS+8)){
      const c=(map.chests||[]).find(c=>c.x===x&&c.y===y&&!S.chests[c.id]),s=(map.signs||[]).find(s=>s.x===x&&s.y===y);
      if(m.k==='chest'&&c)g={k:'chest',c,...at};else if(m.k==='sign'&&s)g={k:'sign',s,...at};else if(m.k==='plot'&&get(x,y)==='o')g={k:'plot',...at};else if(m.k==='cook'&&map.props.some(p=>HEAT.has(p.id)&&x>=p.x&&x<p.x+ARTW.PROPS[p.id].w&&y>=p.y&&y<p.y+ARTW.PROPS[p.id].h))g={k:'cook',...at};else if(m.k==='look'&&propAt(x,y))g={k:'look',p:propAt(x,y),...at};
    }
    if(g)doAct(g,mate);
  }
}
const closeUI=()=>{if(closeMenu)closeMenu();$('dlg').hidden=true;$('picks').textContent='';onOk=null;clearInterval(typing);typing=null;};
const text=v=>String(v??'').slice(0,400);
function fromHost(m){
  if(mode==='battle'&&!(m.t==='b'&&m.no===fightNo)){if(m.t!=='w'&&inbox.length<2000)inbox.push(m);return;}
  switch(m.t){
    case'b':if(mode==='battle')BATTLE.net(m.m);return;
    case'full':lostHost('That game already has two players.');return;
    case'no':lostHost('Your copies of the game are different versions. Ask your friend to send you their file.');return;
    case'welcome':
      if(!Object.hasOwn(MAPS,m.s.map))return;
      S=Object.assign(fresh(),m.s,{time:m.time});scene=false;$('over').hidden=$('title').hidden=true;$('hud').hidden=false;
      loadMap(S.map,Math.floor(m.x/TS),Math.floor((m.y-3)/TS),'down');mate=newMate();mode='world';hud();toast('Welcome, '+NAMES.guest+'!');AUDIO.sfx('quest');return;
  }
  if(!S||!mate)return;
  switch(m.t){
    case'w':if(m.map!==S.map||!Array.isArray(m.f)||!Array.isArray(m.n))return;
      if(Number.isFinite(m.time))S.time=clamp(m.time,0,1439);unpack(mate,m.h);npcs.forEach((n,i)=>unpack(n,m.n[i]));
      if(!Array.isArray(m.b))buddy=null;else{if(!buddy)buddy={id:'friend',x:+m.b[0]||0,y:+m.b[1]||0,trail:[]};if(!buddy.tw){unpack(buddy,m.b);if(mode!=='world'){buddy.x=buddy.tx;buddy.y=buddy.ty;}}}
      foes=m.f.filter(a=>map.foes?.[a[0]]).map(a=>{const d=map.foes[a[0]],f=foes.find(f=>f.i===a[0])||{i:a[0],ids:d.ids,x:a[1],y:a[2]};unpack(f,a.slice(1));f.seen=!!a[5];return f;});return;
    case's':{const keep={time:S.time,steps:S.steps};for(const k in S)delete S[k];Object.assign(S,fresh(),m.s,keep);if(!scene&&mode!=='battle')tune();if(refresh)refresh();return;}
    case'map':{if(!Object.hasOwn(MAPS,m.to))return;closeUI();mode='wait';const go=()=>{scene=dark=false;$('title').hidden=$('over').hidden=true;$('hud').hidden=false;loadMap(m.to,m.x,m.y,m.dir);if(mode==='wait')mode='world';};
      if(m.card)showCard(text(m.card),go);else fade(true,()=>{go();fade(false);});return;}
    case'put':hero.x=+m.x||hero.x;hero.y=+m.y||hero.y;if(DIR[m.dir])hero.dir=m.dir;return;
    case'end30':theEnd(b=>{b.textContent='Waiting for your friend...';});return;
    case'say':closeUI();mode='script';say({n:m.n,who:m.who,mood:m.mood,say:text(m.say)});return;
    case'choice':closeUI();mode='script';choose({n:m.n,who:m.who,mood:m.mood,q:text(m.q),choice:m.opts.slice(0,20).map((t,i)=>({t:text(t),i}))});return;
    case'hide':if(!closeMenu){closeUI();if(mode==='world'||mode==='reach')mode='script';}return;
    case'end':if(!closeMenu)closeUI();if(mode==='script')mode='world';return;
    case'shop':if(mode==='world')shop(m.id,()=>{mode='world';});return;
    case'fx':
      if(m.sfx)AUDIO.sfx(m.sfx);if(m.toast)toast(text(m.toast),Object.hasOwn(STORY.items,m.id)||Object.hasOwn(STORY.skills,m.id)||m.id==='coin'?m.id:undefined);
      if(m.music)AUDIO.music(m.music==='none'?null:String(m.music));if(m.stage)setStage(m.stage);if(m.reach){stage.reach=m.reach;stage.aid=false;stage.text='Hold E to light the way for '+NAMES.player1+'.';keys={};mode='reach';}
      if(m.shake)shake=Math.min(3000,+m.shake||0);if(m.fade)fade(m.fade==='out');if(Array.isArray(m.burst))burst(+m.burst[0],+m.burst[1],String(m.burst[2]),Math.min(30,+m.burst[3]||0));return;
    case'fight':{
      closeUI();mode='battle';keys={};$('hud').hidden=true;const no=fightNo=m.no;
      BATTLE.start({foes:m.ids,biome:map.biome,S,boss:!!m.boss,party:{role:'guest',hay:here(),send:b=>ask({t:'b',no,m:b})},onEnd(r){
        $('hud').hidden=false;tune();mode=r==='lose'?'wait':'world';if(r==='lose')toast('Your lanterns went out. Your friend is choosing what to do.');
        const q=inbox;inbox=[];q.forEach(fromHost);
      }});return;}
    case'ending':scene=true;$('hud').hidden=true;AUDIO.music('ending');mode='script';return;
    case'credits':closeUI();credits(m.id);return;
  }
}
function lostMate(){if(!mate){pending=false;return;}mate=null;pending=false;if(stage)stage.aid=false;S.coop=false;if(mode==='battle')BATTLE.leave();toast(NAMES.guest+' left. The room is still open.');}
function lostHost(why){if(mode==='battle')BATTLE.leave();closeUI();showTitle();overlay('CONNECTION LOST',why||'The link to your friend\'s game ended. Their game is saved on their computer.',[['Back to title',()=>showTitle()]]);}
let room='';
const invite=()=>openRoom();
function copyRow(){
  const link=/^http/.test(location.protocol),text=link?location.origin+location.pathname+'#join='+room:room,b=document.createElement('button');b.textContent=link?'Copy invite link':'Copy code';
  b.onclick=async()=>{try{await navigator.clipboard.writeText(text);}catch(e){const i=document.createElement('textarea');i.value=text;document.body.append(i);i.select();document.execCommand('copy');i.remove();b.focus();}b.textContent='Copied! Send it to your friend';};
  const box=$('over').querySelector('.big');box.prepend(b);b.focus();$('over').classList.add('room');
}
async function openRoom(wait){
  if(typeof NET==='undefined'){toast('Online play is not switched on in this build.');return;}
  if(!net){
    toast('Opening a room...');
    try{room=await NET.host({data:fromGuest,close:lostMate});}catch(e){toast(e.message);return;}
    if(!S){NET.close();return;}net='host';
  }
  if(wait){overlay(room,'Send this code to your friend. They open the game, pick Play together, then Join with a code. The story starts as soon as they arrive.',[['Start without them',()=>{const go=lobby;lobby=null;go?.();}],['Cancel',()=>{lobby=null;showTitle();}]]);copyRow();return;}
  const back=mode;mode='menu';overlay(room,'Send this code to your friend. They open the game, pick Play together, then Join with a code. Keep this window open while you play.',[['Keep playing',()=>{mode=back;}]]);copyRow();
}
function joinFriend(code){
  if(typeof NET==='undefined'){toast('Online play is not switched on in this build.');return;}
  overlay('JOIN A FRIEND','Type your name, and the code that your friend sees.',[['Join',go],['Back',()=>showTitle()]]);
  const o=$('over'),i=document.createElement('input');i.maxLength=8;i.autocomplete='off';i.spellcheck=false;i.setAttribute('aria-label','Room code');const w=i.cloneNode();w.maxLength=12;w.className='name';w.placeholder='Your name';w.setAttribute('aria-label','Your name');w.value=OPT.name||'';o.insertBefore(w,o.children[2]);o.insertBefore(i,o.children[3]);i.placeholder='Code';(OPT.name?i:w).focus();
  i.onpaste=e=>{e.preventDefault();i.value=NET.clean(e.clipboardData.getData('text').replace(/.*#join=/s,''));};
  if(code){i.value=NET.clean(code);if(OPT.name)o.querySelector('button').focus();}
  w.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')(i.value?o.querySelector('button'):i).focus();if(e.key==='Escape')showTitle();};
  i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')o.querySelector('button').click();if(e.key==='Escape')o.querySelectorAll('button')[1].click();};
  async function go(){
    OPT.name=cleanName(w.value)||OPT.name;applyOpt();const c=NET.clean(i.value);overlay('CONNECTING','Looking for room '+c+'...',[['Cancel',()=>{net=null;NET.close();showTitle();}]]);
    try{await NET.join(c,{data:fromHost,close:lostHost});net='guest';NET.send({t:'hi',v:VER,name:OPT.name});overlay('CONNECTED','Waiting for your friend to be free. You will join as soon as they are out of battle or conversation.',[['Cancel',()=>showTitle()]]);}
    catch(e){overlay('NO LUCK',e.message,[['Try again',joinFriend],['Back',()=>showTitle()]]);}
  }
}

/* ---------- title, input, loop ---------- */
let lobby=null; // set while the host waits for a friend before the story begins
function hostGame(){
  const s=readSave(),go=async save=>{
    start(save,true);if(!lobby){lobby=()=>{mode='world';};mode='menu';}
    await openRoom(true);if(net!=='host'){lobby=null;showTitle();toast('Could not reach the online service. Check your internet and try again.');}
  };
  if(s)overlay('HOST A GAME','Your friend joins your story.',[['Continue my story',()=>go(s)],['Start a new story',()=>go(null)],['Back',playTogether]]);else go(null);
}
function playTogether(){overlay('PLAY TOGETHER','One of you hosts and gets a code. The other one joins with it. You share the whole story.',[['Host a game',hostGame],['Join with a code',()=>joinFriend()],['Back',()=>showTitle()]]);}
function start(s,wait){
  scene=false;$('title').hidden=true;$('hud').hidden=false;AUDIO.unlock();S=s||fresh();S.name1=cleanName(S.name1)||OPT.name;S.coop=false;
  if(S.vigil){if(wait){mode='menu';lobby=enterVigil;}else enterVigil();return;}
  if(wait&&!s){const w=homeDoor();loadMap('home',w.tx,w.ty,'down');mode='menu';lobby=()=>{S.flags.intro_done=true;run(STORY.intro(S));};return;}
  if(s){loadMap(S.map,Math.floor(s.x/TS),Math.floor((s.y-3)/TS),'down');if(hit(hero.x,hero.y)){const w=homeDoor();loadMap('home',w.tx,w.ty,'down');}mode='world';}
  else{const w=homeDoor();loadMap('home',w.tx,w.ty,'down');S.flags.intro_done=true;run(STORY.intro(S));}
  hud();
}
function nameMe(){
  const done=()=>{OPT.name=cleanName(i.value)||anyName(OPT.name);applyOpt();showTitle();};
  overlay('YOUR NAME','For new stories, and when you join a friend. Leave it empty for a random one.',[['Save',done],['Back',showTitle]]);
  const i=document.createElement('input');i.maxLength=12;i.className='name';i.autocomplete='off';i.spellcheck=false;i.setAttribute('aria-label','Your name');i.value=OPT.name;$('over').insertBefore(i,$('over').children[2]);i.focus();i.select();
  i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')done();if(e.key==='Escape')showTitle();};
}
function showTitle(){
  lobby=null;if(net){net=null;NET.close();}mate=null;pending=false;inbox=[];
  scene=dark=false;S=null;map=null;mode='title';$('hud').hidden=true;$('title').hidden=false;AUDIO.music('title');$('title').classList.remove('dark');
  const box=$('titleBtns'),s=readSave();box.textContent='';
  const add=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;b.onmouseenter=()=>b.focus();box.append(b);};
  dark=!!s?.vigil;
  if(s)add(s.flags.hollow_down&&s.quests.main===9?'Continue - Final choice':dark?'Continue - '+nightName(s.vigil.night)+', Aldric':'Continue - Day '+s.day+', Lv '+s.lvl,()=>start(readSave()));
  add('New game',()=>{if(s)overlay('START OVER?','Your saved game will be replaced the next time the game saves.',[['Keep my save',showTitle],['Start new game',()=>start()]]);else start();});
  add('Play together',playTogether);
  add('Your name: '+OPT.name,nameMe);
  add('Options',()=>settings(()=>showTitle()));
  add('Full screen',fullscreen);
  box.firstChild.focus();
}
const KEY={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyE:'ok',KeyQ:'friend',Space:'ok',Enter:'ok',Escape:'back',Backspace:'back',KeyI:'menu',Tab:'menu',ShiftLeft:'run',ShiftRight:'run'};
function moveFocus(d){
  const root=!$('over').hidden?$('over'):mode==='menu'?$('menu').querySelector('.list'):mode==='title'?$('title'):$('picks'),b=[...root.querySelectorAll('button')];if(!b.length)return;
  b[(b.indexOf(document.activeElement)+d+b.length)%b.length].focus();document.activeElement.scrollIntoView({block:'nearest'});AUDIO.sfx('step');
}
function onKey(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  AUDIO.unlock();
  if(e.code==='KeyF'&&!e.repeat){fullscreen();return;}
  if(e.code==='KeyM'&&!e.repeat){AUDIO.setMute(!AUDIO.muted);toast(AUDIO.muted?'Sound off':'Sound on');return;}
  const k=KEY[e.code];if(!k)return;e.preventDefault();
  if(mode==='battle'){if(!e.repeat||k!=='ok')BATTLE.key(k);return;}
  if(!e.repeat)keys[k]=true;
  if(!$('over').hidden||mode==='menu'||mode==='title'||mode==='script'&&$('picks').children.length){
    if(k==='up')moveFocus(-1);else if(k==='down')moveFocus(1);
    else if((k==='left'||k==='right')&&document.activeElement.slide)document.activeElement.slide(k==='left'?-.1:.1);
    else if((k==='left'||k==='right')&&closeMenu)panel.turn(k==='left'?-1:1);
    else if(k==='ok'&&!e.repeat){if(document.activeElement.tagName!=='BUTTON')moveFocus(1);else document.activeElement.click();}
    else if((k==='back'||k==='menu')&&closeMenu)closeMenu();
    return;
  }
  if(e.repeat)return;
  if(mode==='fish'){fishKey(k);return;}
  if(mode==='script'){if(k==='ok'&&onOk)onOk();}
  else if(mode==='world'){if(k==='ok')interact();else if(k==='friend'){if(here()&&buddy){if(net==='guest')ask({t:'act',k:'npc',id:'friend'});else{byMate=false;run(STORY.talk('friend',S));}}}else if((k==='menu'||k==='back')&&!S.vigil)satchel();}
}
let fit=1;
function resize(){
  const s=Math.min(innerWidth/384,innerHeight/216),r=document.documentElement.style;fit=s>=2&&OPT.crisp?Math.floor(s):s;
  r.setProperty('--g',fit+'px');r.setProperty('--u',Math.max(Math.min(fit,1.9),fit*SIZE[OPT.ui][1])+'px');
}
// whole screen pixels per game pixel, and never further back than the map is big
function wide(){return Math.max(1,Math.min(fit/Math.max(1,Math.ceil(fit*CAM[OPT.cam][1]-.01)),Math.max(mw*TS/384,mh*TS/216)));}
function canvasSize(z){
  const w=Math.round(192*z)*2,h=Math.round(108*z)*2;if(w===W&&h===H&&ctx.canvas.width===w)return;
  W=lm.width=ctx.canvas.width=w;H=lm.height=ctx.canvas.height=h;ctx.imageSmoothingEnabled=false;
}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('This browser did not allow full screen. Try F11.'));}
let last=0;
function loop(t){
  requestAnimationFrame(loop);const dt=clamp(t-last,0,50);netTick(t-last);last=t;setMood();
  canvasSize(mode==='battle'?1.25:!map||scene?1:wide());
  if(mode==='battle'){BATTLE.update(dt);if(mode==='battle'){BATTLE.draw(ctx,t);return;}}
  if(!map||scene){ARTW.title(ctx,W,H,t,{dark});return;}
  stageTick(dt);if(mode==='world')updateWorld(dt);
  if(mode==='fish')fishTick(dt);
  if(mode!=='reach'&&mode!=='keep'&&mode!=='script')barkTick(dt);
  if(mode==='battle')return;
  drawWorld(dt,t);if((hudT+=dt)>200){hudT=0;hud();}
}
function boot(){
  ctx=$('cv').getContext('2d');ctx.imageSmoothingEnabled=false;mini=$('mini').getContext('2d',{willReadFrequently:true});
  lm=document.createElement('canvas');lm.width=W;lm.height=H;lctx=lm.getContext('2d');
  ARTW.init();ARTC.init();resize();addEventListener('resize',resize);addEventListener('fullscreenchange',resize);
  addEventListener('keydown',onKey);addEventListener('keyup',e=>{const k=KEY[e.code];if(k)keys[k]=false;});addEventListener('blur',()=>{keys={};});
  addEventListener('pointerdown',()=>AUDIO.unlock());$('dlg').addEventListener('click',()=>{if(onOk)onOk();});
  applyOpt();showTitle();requestAnimationFrame(loop);
  const j=/^#join=([\w-]{3,12})/.exec(location.hash);if(j){history.replaceState(null,'',location.pathname);joinFriend(j[1]);}
}
return{boot,get mate(){return mate;},get net(){return net;},invite,get S(){return S;},get mode(){return mode;},get hero(){return hero;},get foes(){return foes;},run,travel,fight,give};
})();
if(typeof document!=='undefined')GAME.boot();
