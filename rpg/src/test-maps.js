// node src/test-maps.js - structural checks for maps.js; ids, props and keys are read from CONTRACT.md, chapter names from CONTRACT2.md and CONTRACT3.md
const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const MAPS=new Function(read('maps.js')+';return MAPS')(),doc=read('CONTRACT.md'),doc2=read('CONTRACT2.md'),doc3=read('CONTRACT3.md');
// the ten places to roam (CONTRACT4.md) and the foes that may live there
const ROAM={orchard:'scarecrow slime',cider_barn:'',old_road:'scarecrow wolf sporecap thornling',lakeshore:'crab wisp slime',ferry:'',high_meadow:'slime wolf',windmill:'',glass_cave:'glassback bat',observatory:'moth',greenhouse:'moth thornling'};
const line=s=>doc.split('\n').find(l=>l.startsWith(s))||(()=>{throw Error('CONTRACT.md lost line: '+s)})();
const words=s=>line(s).slice(s.length).replace(/\([^)]*\)/g,' ').match(/\w+/g);

const PROPS={};for(const [,id,flat,w,h] of line('oak 1x1').matchAll(/(\w+)(~?) (\d)x(\d)/g))PROPS[id]={w:+w,h:+h,solid:!flat};
// later props, sizes as in art-world.js
for(const [id,w,h] of [['windmill',5,4],['telescope',3,2],['millstone',2,2],['ciderpress',2,2],['shipwheel',1,1],['sign_crooked',1,1],['letters',1,1]])PROPS[id]={w,h,solid:true};
const TILES={};for(const [,c,s] of line("'.' grass").matchAll(/'(.)' [^'*]*(\*?)/g))TILES[c]=!!s;
const ITEMS=new Set(words('ITEMS:')),ACTORS=new Set(words('ACTORS:')),FOES=new Set(words('FOES:').filter(x=>x!=='bosses'));
const SIGNS=words('SIGN KEYS:'),TRIGGERS=words('TRIGGER KEYS:'),FLAGS=new Set(words('Flags (S.flags.X=true):'));
const BIOMES=new Set(words('BIOMES (battle backdrops & music):')),MUSIC=new Set(words('MUSIC:'));
const IDS='hearthgarden home village rowan_house shop inn smithy chapel whisperwood hollow_oak deepgrove marsh sunken_shrine pass mine1 mine2 deep_forge frostpeak citadel_hall citadel_library throne hollow lamphouse dream vigil'.split(' ').concat(Object.keys(ROAM));
const OUTDOOR='hearthgarden village whisperwood deepgrove marsh pass frostpeak dream orchard old_road lakeshore high_meadow'.split(' ');
const ALLOWED={pass:'slime wolf',whisperwood:'slime wolf sporecap thornling',deepgrove:'slime wolf sporecap thornling',marsh:'wisp crab slime',sunken_shrine:'wisp crab slime',mine1:'bat golem emberling',mine2:'bat golem emberling',deep_forge:'bat golem emberling',frostpeak:'frostling wolf',citadel_hall:'guard wraith emberling',citadel_library:'guard wraith emberling',...ROAM};
for(const a of ['tamsin','oswin','della','quill'])ACTORS.add(a);
for(const f of ['scarecrow','glassback','moth','stagmaw'])FOES.add(f);
FLAGS.add('stagmaw_down');
SIGNS.push('hearthgarden_tobin');
// keys of the ten places are named <mapid>_<thing>; <mapid>_sign may stand on the map before it
const roamKey=k=>Object.keys(ROAM).some(r=>k.startsWith(r+'_'));
// chapter 2: names, and where each cold memory lamp stands
const MEMORY=['whisperwood','marsh','pass','mine2','frostpeak','citadel_library'];
SIGNS.push(...MEMORY.map((_,i)=>'mem_lamp_'+(i+1)),'lamphouse_locked','lamphouse_table','lamphouse_height','lamphouse_bed');
TRIGGERS.push('long_night','dream','dream_end','vigil_edge');
const VIGIL=['vigil_lamp','vigil_table','vigil_bed','vigil_shelf'];SIGNS.push(...VIGIL);
for(const a of ['young_rowan','young_aldric'])ACTORS.add(a);
for(const f of ['long_night_done','dream_done'])FLAGS.add(f);
// Pixels each tall prop rises above the bottom of its footprint, and how many columns its canopy spreads sideways (from art-world.js).
// lamp is left out: its post is only a few pixels wide.
const TALL={oak:[62,1],maple:[62,1],birch:[64,1],pine:[64,1],snowpine:[64,1],deadtree:[50,1],giantoak:[112,1],mine_mouth:[58],statue:[42],bookshelf:[42],shrine:[62],cottage:[90],house:[94],shop:[92],inn:[122],smithy:[104],chapel:[126],citadel_gate:[128],well:[50],stall:[46],pillar:[46],throne:[44],fireplace:[46],forge:[44],scarecrow:[38],cart:[34],shelf:[34],bed:[40],stove:[38],plant:[32],crystal:[30],stalagmite:[30],windmill:[138],telescope:[74],millstone:[36],ciderpress:[58],shipwheel:[36],sign_crooked:[28],letters:[26]};
// the prop that hides tile x,y (drawn in front of it and covering more than half of it), if any
const hider=(m,x,y)=>m.props.find(p=>{
  const [top,side=0]=TALL[p.id]||[0],d=PROPS[p.id],rows=p.y+d.h-1-y,over=top-rows*16;
  if(rows<=0||over<=8||(x>=p.x&&x<p.x+d.w&&y>=p.y))return false;
  return x>=p.x-side&&x<p.x+d.w+side;
});
const VEC={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},AROUND=Object.values(VEC);

let fails=0,checks=0;
const ok=(c,msg)=>{checks++;if(!c){fails++;console.log('FAIL '+msg);}};
const key=(x,y)=>x+','+y;
const grid={};

ok(['oak','giantoak','candle','citadel_gate'].every(p=>PROPS[p])&&PROPS.rug.solid===false&&PROPS.bed.h===2,'prop table parsed');
ok([...'.,*:poswdmnicXKlfWbBraS '].every(c=>c in TILES)&&[...'wXKlWB '].every(c=>TILES[c])&&Object.values(TILES).filter(Boolean).length===7,'tile table parsed '+JSON.stringify(TILES));
ok(IDS.slice().sort().join()===Object.keys(MAPS).sort().join(),'map list '+Object.keys(MAPS));
for(const [id,m] of Object.entries(MAPS)){
  const w=m.tiles[0].length,h=m.tiles.length,blocked=new Set(),covered=new Set(),warp=new Set(m.warps.map(p=>key(p.x,p.y)));
  const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
  ok(m.tiles.every(r=>r.length===w),id+' row widths');
  for(const r of m.tiles)for(const c of r)if(!(c in TILES))ok(false,id+' unknown tile '+c);
  ok(m.name&&BIOMES.has(m.biome)&&MUSIC.has(m.music)&&typeof m.indoor==='boolean'&&m.dark>=0&&m.dark<=1,id+' header');
  for(const p of m.props){
    const d=PROPS[p.id];ok(d,id+' unknown prop '+p.id);if(!d)continue;
    ok(at(p.x,p.y)&&at(p.x+d.w-1,p.y+d.h-1),`${id} ${p.id} ${p.x},${p.y} outside`);
    for(let j=0;j<d.h;j++)for(let i=0;i<d.w;i++){const q=key(p.x+i,p.y+j);covered.add(q);
      if(d.solid){ok(!blocked.has(q),`${id} ${p.id} overlaps another solid prop at ${q}`);blocked.add(q);}}
  }
  const things=[...m.npcs.map(n=>['npc '+n.id,n]),...m.chests.map(c=>['chest '+c.id,c]),...m.foes.map(f=>['foe '+f.ids,f])];
  for(const [n,p] of things)ok(at(p.x,p.y)&&!TILES[m.tiles[p.y][p.x]]&&!blocked.has(key(p.x,p.y))&&!warp.has(key(p.x,p.y)),`${id} ${n} ${p.x},${p.y} stands in something`);
  ok(new Set(things.map(([,p])=>key(p.x,p.y))).size===things.length,id+' two things share a tile');
  for(const c of m.chests)blocked.add(key(c.x,c.y));
  for(const n of m.npcs)if(!FOES.has(n.id))blocked.add(key(n.x,n.y)); // bosses leave, people stay
  for(const n of m.npcs){ok(ACTORS.has(n.id)||FOES.has(n.id),id+' npc '+n.id);for(const f of [n.if,n.unless])ok(!f||FLAGS.has(f),id+' npc flag '+f);ok(n.dir in VEC,id+' npc dir');}
  const free=(x,y)=>at(x,y)&&(warp.has(key(x,y))||!TILES[m.tiles[y][x]]&&!blocked.has(key(x,y)));
  const flood=(x,y,shut=new Set())=>{ // warps are entered but never walked across
    const seen=new Set([key(x,y)]),q=[[x,y]];
    while(q.length){const [a,b]=q.pop();if(warp.has(key(a,b)))continue;
      for(const [dx,dy] of AROUND){const k=key(a+dx,b+dy);if(!seen.has(k)&&!shut.has(k)&&free(a+dx,b+dy)){seen.add(k);q.push([a+dx,b+dy]);}}}
    return seen;
  };
  grid[id]={w,h,warp,free,flood,covered};
}

const chestIds=new Set(),count={},usedSigns=new Set(),usedTriggers=new Set(),arrivals={};
for(const [id,m] of Object.entries(MAPS))for(const p of m.warps){
  const T=MAPS[p.to],at=`${id} warp ${p.x},${p.y}->${p.to} ${p.tx},${p.ty}`;
  ok(T,at+' unknown map');if(!T)continue;
  const G=grid[p.to];(arrivals[p.to]=arrivals[p.to]||[]).push([p.tx,p.ty]);
  ok(!TILES[m.tiles[p.y][p.x]],at+' starts on a solid tile');
  ok(G.free(p.tx,p.ty)&&!G.warp.has(key(p.tx,p.ty)),at+' lands badly');
  const [vx,vy]=VEC[p.dir],back=T.warps.find(q=>q.x===p.tx-vx&&q.y===p.ty-vy);
  ok(back&&back.to===id&&Math.abs(back.tx-p.x)+Math.abs(back.ty-p.y)<=3,at+' has no matching way back');
  ok(!p.need||FLAGS.has(p.need)&&SIGNS.includes(p.deny),at+' gate');if(p.deny)usedSigns.add(p.deny);
}
// maps entered by a story script have a start instead of (or besides) a warp
for(const [id,m] of Object.entries(MAPS))if(m.start){
  const {x,y,dir}=m.start;ok(grid[id].free(x,y)&&!grid[id].warp.has(key(x,y))&&dir in VEC,id+' start');(arrivals[id]=arrivals[id]||[]).push([x,y]);
}
for(const [id,m] of Object.entries(MAPS)){
  const seeable=(what,x,y)=>{const p=hider(m,x,y);ok(!p,`${id} ${what} ${x},${y} hidden behind ${p&&p.id} ${p&&p.x},${p&&p.y}`);};
  for(const c of m.chests)seeable('chest '+c.item,c.x,c.y);
  for(const n of m.npcs)seeable('npc '+n.id,n.x,n.y);
  for(const q of m.signs)seeable('sign '+q.key,q.x,q.y);
  for(const p of m.warps)if(p.x&&p.y&&p.x<grid[id].w-1&&p.y<grid[id].h-1){seeable('door',p.x,p.y);seeable('doorstep',p.x,p.y+1);}
  const G=grid[id],from=arrivals[id]||[];ok(from.length,id+' cannot be entered');if(!from.length)continue;
  const seen=G.flood(...from[0]),beside=(p,s=seen)=>s.has(key(p.x,p.y))||AROUND.some(([dx,dy])=>s.has(key(p.x+dx,p.y+dy))&&!G.warp.has(key(p.x+dx,p.y+dy)));
  for(const a of from)ok(seen.has(key(...a)),`${id} arrival ${a} cut off`);
  for(const p of m.warps)ok(seen.has(key(p.x,p.y)),`${id} warp ${p.x},${p.y} unreachable`);
  for(const n of m.npcs)ok(beside(n),`${id} npc ${n.id} unreachable`);
  for(const c of m.chests){ok(beside(c),`${id} chest ${c.item} ${c.x},${c.y} unreachable`);ok(!chestIds.has(c.id)&&chestIds.add(c.id),'chest id '+c.id);ok(ITEMS.has(c.item)&&c.n>0,id+' chest item '+c.item);count[c.item]=(count[c.item]||0)+c.n;}
  for(const s of m.signs){usedSigns.add(s.key);ok(SIGNS.includes(s.key)||roamKey(s.key)&&(s.key.startsWith(id+'_')||s.key.endsWith('_sign')),id+' sign key '+s.key);ok(G.covered.has(key(s.x,s.y)),`${id} sign ${s.key} has no object`);ok(beside(s),`${id} sign ${s.key} unreachable`);}
  for(const s of seen){const [x,y]=s.split(',').map(Number);if(x===0||y===0||x===G.w-1||y===G.h-1)ok(G.warp.has(s),`${id} open edge at ${s}`);}
  m.tiles.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='d'&&G.free(x,y))ok(seen.has(key(x,y)),`${id} boardwalk ${x},${y} leads nowhere`);}));
  for(const t of m.triggers){
    usedTriggers.add(t.key);ok(TRIGGERS.includes(t.key)||roamKey(t.key)&&t.key.startsWith(id+'_'),id+' trigger key '+t.key);
    const zone=new Set();for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){zone.add(key(t.x+i,t.y+j));ok(t.x+i<G.w&&t.y+j<G.h,id+' trigger outside');}
    ok([...zone].some(z=>seen.has(z)),`${id} trigger ${t.key} unreachable`);
    if(roamKey(t.key))continue;
    if(['cat','long_night','dream','dream_end','vigil_edge'].includes(t.key))continue;
    ok(!from.some(a=>zone.has(key(...a))),`${id} arrival inside trigger ${t.key}`);
    if(t.key.startsWith('boss_')){
      const boss=m.npcs.find(n=>FOES.has(n.id)&&n.unless),s=G.flood(...from[0],zone);ok(boss&&!beside(boss,s),`${id} ${t.key} can be walked around`);
      for(const p of [...m.signs.filter(q=>/^shrine/.test(q.key)),...m.props.filter(q=>q.id==='throne')])ok(!beside(p,s),`${id} goal reachable without ${t.key}`);
    }else ok(from.some(a=>{const s=G.flood(...a,zone);return s.size<seen.size*.2;}),`${id} ${t.key} can be walked around`);
  }
  for(const f of m.foes){
    ok(f.ids.length>0&&f.ids.length<4&&f.ids.every(i=>(ALLOWED[id]||'').split(' ').includes(i)),`${id} foes ${f.ids}`);
    ok(seen.has(key(f.x,f.y)),`${id} foe ${f.ids} ${f.x},${f.y} unreachable`);
    for(const [x,y] of from)ok(Math.hypot(x-f.x,y-f.y)>=6,`${id} foe ${f.x},${f.y} too near arrival ${x},${y}`);
    let room=0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)room+=seen.has(key(f.x+i,f.y+j));ok(room>=15,`${id} foe ${f.x},${f.y} has room ${room}/25`);
  }
}
for(const s of SIGNS)ok(usedSigns.has(s),'sign key unused: '+s);
for(const t of TRIGGERS)ok(usedTriggers.has(t),'trigger key unused: '+t);
const inMap=(id,item)=>MAPS[id].chests.filter(c=>c.item===item).reduce((a,c)=>a+c.n,0);
for(const [id,item] of [['hollow_oak','page'],['sunken_shrine','page'],['citadel_library','page'],['mine2','locket'],['marsh','bellclapper'],['citadel_hall','sword_ember'],['frostpeak','coat_dawn']])ok(inMap(id,item)===1,`${item} in ${id}`);
ok(count.page===3,'3 pages in total');ok(count.ironore>=3,'ore quest needs 3 ironore');
// chapter 2
for(const k of [...SIGNS,...TRIGGERS,...IDS].filter(k=>/^(lamphouse|dream|long)/.test(k)))ok(doc2.includes(k),'CONTRACT2.md no longer names '+k);
MEMORY.forEach((id,i)=>{
  const m=MAPS[id],spots=Object.entries(MAPS).flatMap(([n,q])=>q.signs.filter(s=>s.key==='mem_lamp_'+(i+1)).map(s=>[n,s]));
  ok(spots.length===1&&spots[0][0]===id,'one memory lamp '+(i+1)+' in '+id);if(spots.length!==1)return;
  const s=spots[0][1];ok(m.props.some(p=>p.id==='brazier'&&p.x===s.x&&p.y===s.y&&p.lit===false),id+' memory lamp is an unlit brazier');
});
{
  const L=MAPS.lamphouse,D=MAPS.dream,V=MAPS.village,count=(m,p)=>m.props.filter(q=>q.id===p).length,trig=(m,k)=>m.triggers.find(t=>t.key===k);
  ok(MAPS.pass.warps.some(w=>w.to==='lamphouse'&&w.need==='long_night_done'&&w.deny==='lamphouse_locked'),'lamphouse gate');
  ok(count(L,'bed')===2&&count(L,'chair')===2,'two beds and two chairs');
  const f=L.props.find(p=>p.id==='fireplace'),t=trig(L,'dream');ok(f&&f.lit===false&&t&&t.y===f.y+1&&t.x<=f.x+1&&t.x+t.w>f.x,'dream trigger before the cold hearth');
  ok(D.biome==='village'&&D.music==='ending'&&!D.foes.length&&!D.chests.length&&!D.warps.length&&D.start,'dream header');
  const e=trig(D,'dream_end');ok(e&&D.start.y-e.y>=18,'dream_end at the far end');
  const zone=new Set();for(let i=0;i<e.w;i++)for(let j=0;j<e.h;j++)zone.add(key(e.x+i,e.y+j));
  const all=grid.dream.flood(D.start.x,D.start.y),south=grid.dream.flood(D.start.x,D.start.y,zone);
  ok(![...all].some(k=>+k.split(',')[1]<e.y&&south.has(k)),'dream_end can be walked around');
  for(const n of ['young_rowan','young_aldric']){const q=D.npcs.find(c=>c.id===n);ok(q&&AROUND.some(([a,b])=>south.has(key(q.x+a,q.y+b))),n+' met before dream_end');}
  const n=trig(V,'long_night');ok(n&&n.w>=16&&n.h>=10&&n.x<24&&n.x+n.w>24&&n.y<18&&n.y+n.h>18,'long_night covers the square');
  // coming home by any road, the way to Rowan's door leads through it
  const night=new Set();for(let i=0;i<n.w;i++)for(let j=0;j<n.h;j++)night.add(key(n.x+i,n.y+j));
  const roads=V.warps.filter(w=>!MAPS[w.to].indoor);
  for(const a of roads){const [dx,dy]=[a.x===0?1:a.x===47?-1:0,a.y===0?1:a.y===37?-1:0],s=grid.village.flood(a.x+dx,a.y+dy,night);ok(a.to==='hearthgarden'||!V.warps.some(b=>b.to==='rowan_house'&&s.has(key(b.x,b.y))),'long_night avoidable from '+a.to);}
}
// chapter 3: the vigil
for(const k of [...VIGIL,'vigil_edge'])ok(doc3.includes(k),'CONTRACT3.md no longer names '+k);
{
  const m=MAPS.vigil,G=grid.vigil,{x,y}=m.start,t=m.triggers.find(q=>q.key==='vigil_edge');
  ok(m.music==='citadel'&&!m.foes.length&&!m.chests.length&&!m.npcs.length&&!m.warps.length,'vigil header');
  ok(G.w<=24&&G.h<=14,'vigil fits one screen');
  ok(VIGIL.every(k=>m.signs.filter(s=>s.key===k).length===1),'vigil signs');
  ok(m.props.filter(p=>p.id==='lamp').length===1&&!m.props.some(p=>['candle','brazier','campfire','fireplace','stove','forge','crystal'].includes(p.id)),'vigil has one light');
  const edge=new Set();for(let i=0;i<t.w;i++)for(let j=0;j<t.h;j++)edge.add(key(t.x+i,t.y+j));
  // shortest walk from waking to the edge
  const dist={[key(x,y)]:0},q=[[x,y]];let steps=Infinity;
  for(const [a,b] of q){const d=dist[key(a,b)];if(edge.has(key(a,b)))steps=Math.min(steps,d);for(const [i,j] of AROUND)if(G.free(a+i,b+j)&&!(key(a+i,b+j) in dist)){dist[key(a+i,b+j)]=d+1;q.push([a+i,b+j]);}}
  ok(steps>=5&&steps<12,'vigil walk is '+steps+' tiles');
  const camp=G.flood(x,y,edge);
  for(const s of m.signs)ok(AROUND.some(([i,j])=>camp.has(key(s.x+i,s.y+j))),s.key+' readable before the edge');
  ok(camp.has(key(x-1,y))&&camp.has(key(x+1,y)),'room beside the start for a second character');
  ok(t.w>=2&&[...edge].every(k=>k in dist),'two can stand at the edge');
  ok(m.tiles[t.y-1].slice(t.x-1,t.x+t.w+1).trim()==='','the edge looks into the void');
}
// chapters 4 and 5
for(const id in ROAM){
  const m=MAPS[id],own=m.signs.filter(s=>s.key.startsWith(id+'_'));
  ok(m.chests.length>=2&&m.chests.length<=5&&own.length>=2&&new Set(own.map(s=>s.key)).size===own.length&&m.triggers.length>=1,id+' chests, signs, trigger');
  if(OUTDOOR.includes(id))ok(grid[id].w>=40&&grid[id].w<=60&&grid[id].h>=30&&grid[id].h<=43,id+' roaming size');
  for(const s of m.signs)ok(Object.entries(MAPS).flatMap(([,q])=>q.signs).filter(q=>q.key===s.key).length===1,s.key+' placed once');
}
for(const [who,id] of Object.entries({tamsin:'orchard',oswin:'lakeshore',della:'windmill',quill:'observatory',stagmaw:'old_road'}))ok(MAPS[id].npcs.some(n=>n.id===who),who+' in '+id);
ok(!Object.values(MAPS).some(m=>m.npcs.some(n=>n.id==='friend')),'Tobin walks with the player and is no npc');
{ // nothing worth having behind the stag may be had without it
  const G=grid.old_road,t=MAPS.old_road.triggers.find(q=>q.key==='old_road_stagmaw'),z=new Set();for(let i=0;i<t.w;i++)for(let j=0;j<t.h;j++)z.add(key(t.x+i,t.y+j));
  const s=G.flood(...arrivals.old_road[0],z),b=MAPS.old_road.npcs.find(n=>n.id==='stagmaw');ok(!AROUND.some(([i,j])=>s.has(key(b.x+i,b.y+j))),'stagmaw can be walked around');
}
{
  const H=MAPS.home,V=MAPS.high_meadow,n=p=>H.props.filter(q=>q.id===p).length;ok(n('bed')===2&&n('chair')>=2,'two beds and two chairs at home');
  const v=V.signs.find(s=>s.key==='high_meadow_view'),h=MAPS.hearthgarden.signs.find(s=>s.key==='hearthgarden_tobin');
  let room=0;const seen=grid.high_meadow.flood(...arrivals.high_meadow[0]);if(v)for(let j=-4;j<0;j++)for(let i=-3;i<5;i++)room+=seen.has(key(v.x+i,v.y+j));
  ok(v&&room>=26,'high_meadow_view has room for a gathering: '+room);
  ok(v&&V.tiles.slice(v.y+3,v.y+9).every(r=>r.slice(v.x-6,v.x+8).includes('w')),'high_meadow_view looks over water');
  ok(h&&AROUND.some(([i,j])=>MAPS.hearthgarden.tiles[h.y+j][h.x+i]==='o'),'hearthgarden_tobin stands at the plot');
}
{ // contract 6 B is staged south of the throne: a floor 11 wide and 8 deep with nothing on it but the king
  const m=MAPS.throne,G=grid.throne;for(let y=8;y<16;y++)for(let x=7;x<18;x++)ok(G.free(x,y),`throne floor ${x},${y} is not clear`);
  ok(m.props.filter(p=>['lamp','brazier'].includes(p.id)&&p.lit!==false).length>=8,'throne room has lamps to go out');
}
// contract 7: something to look at everywhere (the vigil is bare on purpose)
for(const [id,m] of Object.entries(MAPS))if(id!=='vigil'){const n=new Set(m.props.filter(p=>PROPS[p.id]?.solid).map(p=>p.id)).size;ok(n>=9,id+' has only '+n+' kinds of things');}
for(const [who,flag] of Object.entries({soot:'cat_found',thornmother:'spark_grove',drownedbell:'spark_tide',cinderwyrm:'spark_deep',king:'king_down',hollow:'hollow_down'}))ok(Object.values(MAPS).some(m=>m.npcs.some(n=>n.id===who&&n.unless===flag)),who+' unless '+flag);
for(const [n,id] of Object.entries({rowan:'rowan_house',mara:'shop',bram:'smithy',odette:'inn',ilse:'chapel',wren:'village',pip:'village',fenn:'marsh',aldric:'hollow',soot:'whisperwood'}))ok(MAPS[id].npcs.some(q=>q.id===n),n+' lives in '+id);
for(const id of IDS)ok(MAPS[id].indoor!==OUTDOOR.includes(id),id+' indoor flag');
ok(MAPS.hearthgarden.tiles.join('').split('o').length-1>=24,'farm plots');
console.log(`${checks} checks, ${fails} failed, ${Object.keys(MAPS).length} maps`);
process.exitCode=fails?1:0;
