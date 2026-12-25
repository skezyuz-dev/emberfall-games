const MAPS=(()=>{
  'use strict';
  const out={};
  // footprints larger than 1x1 (must match the prop table in CONTRACT.md)
  const SIZE={giantoak:[3,2],log:[2,1],boulder:[2,1],well:[2,2],cottage:[5,3],house:[5,3],shop:[6,3],inn:[7,3],smithy:[6,3],chapel:[5,3],mine_mouth:[3,2],citadel_gate:[5,3],shrine:[3,2],stall:[3,1],cart:[2,1],boat:[2,1],forge:[2,1],table:[2,1],bed:[1,2],bookshelf:[2,1],fireplace:[2,1],rug:[3,2],shelf:[2,1],windmill:[5,4],telescope:[3,2],millstone:[2,2],ciderpress:[2,2]};
  const FLAT=new Set(['mushroom','fern','reeds','chair','rug','banner','window']);
  const BUILDING=new Set(['cottage','house','shop','inn','smithy','chapel','mine_mouth','citadel_gate','windmill']);
  const VEC={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const BACK={up:'down',down:'up',left:'right',right:'left'};

  const hash=(x,y,s)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177);n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296;};
  // smooth value noise, 0..1
  const noise=(x,y,s,scale)=>{
    x/=scale;y/=scale;
    const X=Math.floor(x),Y=Math.floor(y),f=v=>v*v*(3-2*v),u=f(x-X),v=f(y-Y),mix=(a,b,t)=>a+(b-a)*t;
    return mix(mix(hash(X,Y,s),hash(X+1,Y,s),u),mix(hash(X,Y+1,s),hash(X+1,Y+1,s),u),v);
  };

  function build(id,name,biome,music,dark,w,h,base,indoor){
    const seed=[...id].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,7);
    let r=seed>>>0;
    const rnd=()=>{r=r+0x6D2B79F5>>>0;let t=Math.imul(r^r>>>15,1|r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const g=Array.from({length:h},()=>Array(w).fill(base));
    const held=new Set(),used=new Set(); // held: auto-planting keeps out; used: something stands here
    const k=(x,y)=>y*w+x,inside=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
    const set=(x,y,c)=>{if(inside(x,y))g[y][x]=c;};
    const m={name,biome,music,indoor:!!indoor,dark,tiles:null,props:[],warps:[],npcs:[],foes:[],chests:[],signs:[],triggers:[]};
    out[id]=m;
    const b={m,
      fill(c,x,y,W=1,H=1){for(let j=y;j<y+H;j++)for(let i=x;i<x+W;i++)set(i,j,c);},
      hold(x,y,W=1,H=1){for(let j=y;j<y+H;j++)for(let i=x;i<x+W;i++)if(inside(i,j))held.add(k(i,j));},
      // organic ellipse; keep=true reserves it as an open clearing
      ell(c,cx,cy,rx,ry,keep){
        for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){
          const d=((x-cx)/rx)**2+((y-cy)/ry)**2;
          if(d<=.85+noise(x,y,seed,2.5)*.4){set(x,y,c);if(keep)b.hold(x,y);}
        }
      },
      // winding trail through the points; turns water into a boardwalk (sand fills it in) and lava into a stone bridge
      path(c,W,...pts){
        const P=i=>pts[Math.max(0,Math.min(pts.length-1,i))],o=(W-1)/2;let lx,ly;
        const stamp=(px,py)=>{for(let j=0;j<W;j++)for(let i=0;i<W;i++)if((i-o)**2+(j-o)**2<=W*W/4+.1){
          const x=px+i,y=py+j;if(!inside(x,y))continue;
          const was=g[y][x];if(was!=='d'&&was!=='b')g[y][x]=c===was||c==='s'?c:was==='w'?'d':was==='l'?'b':c;b.hold(x,y);
          if((c===':'||c==='p')&&x&&x<w-1)b.hold(x,y+1,1,Math.max(0,Math.min(2,h-2-y)));}}; // main trails stay clear of canopies
        for(let i=0;i<pts.length-1;i++)for(let s=0;s<=60;s++){
          const t=s/60,[p0,p1,p2,p3]=[P(i-1),P(i),P(i+1),P(i+2)];
          const q=n=>.5*(2*p1[n]+(p2[n]-p0[n])*t+(2*p0[n]-5*p1[n]+4*p2[n]-p3[n])*t*t+(3*p1[n]-p0[n]-3*p2[n]+p3[n])*t*t*t);
          const x=Math.round(q(0)-o),y=Math.round(q(1)-o);
          if(lx!==undefined&&x!==lx&&y!==ly)stamp(x,ly);
          stamp(x,y);lx=x;ly=y;
        }
      },
      // put(id, x,y, x,y, ...)
      put(pid,...xy){
        const [W,H]=SIZE[pid]||[1,1];
        for(let n=0;n<xy.length;n+=2){
          const x=xy[n],y=xy[n+1];m.props.push({id:pid,x,y});
          for(let j=0;j<H;j++)for(let i=0;i<W;i++)used.add(k(x+i,y+j));
          if(BUILDING.has(pid)){b.hold(x-1,y-3,W+2,H+3);b.hold(x,y+H,W,1);b.clear(x+(W>>1),y+H-1);b.clear(x+(W>>1),y+H);}
          if(pid==='lamp'||pid==='campfire')b.clear(x,y);
        }
      },
      disc(c,cx,cy,rx,ry){for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)set(x,y,c);}, // clean round
      fit(pid,x,y){if(!held.has(k(x,y))&&!used.has(k(x,y)))b.put(pid,x,y);},                                       // only if the spot is open
      unlit(pid,x,y){b.put(pid,x,y);m.props[m.props.length-1].lit=false;},
      // canopies rise 4 tiles above their trunk: no auto-planted trees where one would cover this tile
      clear(x,y){b.hold(x-1,y-1,3,5);},
      row(pid,x,y,n,step=1){for(let i=0;i<n;i++)b.put(pid,x+i*step,y);},
      col(pid,x,y,n,step=1){for(let i=0;i<n;i++)b.put(pid,x,y+i*step);},
      // pid=null: the sign sits on an object that is already there
      sign(key,x,y,pid='signpost'){if(pid)b.put(pid,x,y);m.signs.push({x,y,key});b.clear(x,y);},
      chest(x,y,item,n=1){m.chests.push({id:id+'_'+(m.chests.length+1),x,y,item,n});used.add(k(x,y));b.clear(x,y);},
      npc(nid,x,y,dir='down',extra){m.npcs.push({id:nid,x,y,dir,...extra});used.add(k(x,y));b.clear(x,y);},
      foe(x,y,...ids){m.foes.push({ids,x,y});used.add(k(x,y));b.hold(x-2,y-2,5,5);},
      trigger(key,x,y,W,H){m.triggers.push({x,y,w:W,h:H,key});},
      start(x,y,dir){m.start={x,y,dir};}, // landing spot of maps that story scripts warp into
      // cold memory lamp
      memory(n,x,y){b.unlit('brazier',x,y);b.sign('mem_lamp_'+n,x,y,null);},
      // drifts of tall grass and flowers
      mottle(){for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]==='.')g[y][x]=noise(x,y,seed+1,4)>.66?',':noise(x,y,seed+2,3)>.76?'*':'.';},
      // Woods: a solid outer ring, then a checkerboard (cannot be walked through) whose depth wanders.
      // inner 0..1 = how much of the interior also grows over.
      plant(kinds,edge,inner,on='.,*n'){
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          if(!on.includes(g[y][x])||held.has(k(x,y))||used.has(k(x,y)))continue;
          const d=Math.min(x,y,w-1-x,h-1-y);
          if(d&&((x+y)%2||(d>=edge+noise(x,y,seed+3,5)*2.5&&noise(x,y,seed+4,4)>=inner)))continue;
          // low growth now and then, and well mixed kinds, so that big woods never look stamped
          b.put(d>1&&rnd()<.09?(g[y][x]==='n'?'rock':rnd()<.7?'bush':'stump'):kinds[Math.min(kinds.length-1,Math.floor((noise(x,y,seed+5,4)*.5+rnd()*.5)*kinds.length))],x,y);
        }
      },
      // loose single props; solid ones stay off trails and never touch each other
      scatter(ids,n,on='.,*'){
        for(let tries=n*30;n>0&&tries>0;tries--){
          const x=1+Math.floor(rnd()*(w-2)),y=1+Math.floor(rnd()*(h-2)),pid=ids[Math.floor(rnd()*ids.length)];
          if(!on.includes(g[y][x])||used.has(k(x,y)))continue;
          if(!FLAT.has(pid)){
            if(held.has(k(x,y)))continue;
            let near=false;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)near=near||used.has(k(x+i,y+j));
            if(near)continue;
          }
          b.put(pid,x,y);n--;
        }
      },
      // props leaning on the foot of a wall
      trim(ids,chance,floor,wall){
        for(let y=1;y<h;y++)for(let x=1;x<w-1;x++)
          if(floor.includes(g[y][x])&&wall.includes(g[y-1][x])&&!held.has(k(x,y))&&!used.has(k(x,y))&&!used.has(k(x-1,y))&&rnd()<chance)b.put(ids[Math.floor(rnd()*ids.length)],x,y);
      },
      swap(from,to,test){for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]===from&&test(x,y))g[y][x]=to;},
      done(){m.tiles=g.map(l=>l.join(''));},
    };
    return b;
  }
  // furnished room: two rows of wall on top, door gap in the bottom row
  function room(id,name,w,h,floor,door,dark=.2,biome='village'){
    const b=build(id,name,biome,'indoor',dark,w,h,'W',true);
    b.fill(floor,1,2,w-2,h-3);b.fill(floor,door,h-1);
    return b;
  }
  // Two-way passage. side = direction walked to leave through it; n tiles wide from (x,y).
  function link(A,ax,ay,as,an,B,bx,by,bs,bn,need,deny){
    const one=(M,x,y,s,n,T,tx,ty,ts,tn,gate)=>{
      for(let i=0;i<n;i++){
        const c=Math.min(i,tn-1),side=s==='up'||s==='down',tside=ts==='up'||ts==='down',[vx,vy]=VEC[ts];
        out[M].warps.push({x:x+(side?i:0),y:y+(side?0:i),to:T,tx:tx+(tside?c:0)-vx,ty:ty+(tside?0:c)-vy,dir:BACK[ts],...(gate&&{need,deny})});
      }
    };
    one(A,ax,ay,as,an,B,bx,by,bs,bn,!!need);one(B,bx,by,bs,bn,A,ax,ay,as,an,false);
  }
  let b;

  // ---------------------------------------------------------------- home farm
  b=build('hearthgarden','Hearthgarden','garden','village',.15,42,31,'.');
  b.path('w',3,[29,0],[27,6],[31,12],[29,19],[33,25],[31,30]);            // creek
  b.ell('w',9,23,5,2.8);b.path('d',2,[9,18],[9,22]);b.put('boat',11,23);  // duck pond and jetty
  b.path(':',2,[11,9],[11,13],[16,16],[24,15],[32,16],[38,16]);
  b.path(':',3,[37,16],[41,16]);
  b.path(':',2,[11,13],[8,16],[9,18]);
  b.path(':',1,[24,15],[23,20],[21,23]);b.path(':',2,[8,16],[5,16]);b.path(':',3,[5,16],[0,16]);b.sign('orchard_sign',3,13);
  b.path(',',1,[7,8],[5,6],[4,4],[8,3],[14,3]);                           // overgrown way behind the cottage
  b.put('cottage',9,6);b.put('well',5,10);
  b.sign('home_mail',13,9);b.put('lamp',9,10);b.put('barrel',8,8);b.put('crate',14,8);b.put('pot',14,7);
  b.fill('o',17,9,6,4);b.hold(15,8,9,6);
  b.row('fence_h',16,8,8);b.col('fence_v',24,8,3);b.col('fence_v',24,12,2);
  b.sign('garden_help',16,14);b.fill('o',16,11,1,2);b.sign('hearthgarden_tobin',15,12,'sign_crooked');b.put('scarecrow',16,10);b.put('hay',23,14);
  b.ell('*',21,24,5.5,3.5,true);b.put('giantoak',21,20);b.put('log',18,24);b.put('campfire',21,25);b.put('stump',24,24); // picnic oak
  for(const y of [6,9,12])b.put(y===9?'birch':'maple',34,y,37,y);          // little orchard over the creek
  b.hold(33,4,6,9);b.put('hay',35,12);b.put('cart',35,13);b.put('crate',38,12);
  b.put('lamp',26,13,36,18);b.put('rock',12,20);b.put('stump',8,13);
  b.chest(15,3,'salve',2);b.chest(37,24,'seed_moonberry',3);b.path(',',1,[37,18],[36,21],[37,23]);
  b.path(',',1,[36,9],[39,6],[38,3]);b.ell('*',37,3,2.4,1.5,true);b.put('statue',36,2);b.put('candle',35,3);b.chest(38,2,'seed_gourd',2); // wayside statue
  b.mottle();b.plant(['maple','oak','maple','birch','oak'],2,.3);
  b.scatter(['bush','bush','rock','stump'],12);b.scatter(['fern','mushroom','reeds'],28);b.done();

  // ---------------------------------------------------------------- village
  b=build('village','Hollowmere','village','village',.15,48,38,'.');
  b.path('w',4,[42,0],[44,8],[43,16],[45,24],[43,31],[44,37]);
  b.path(':',3,[0,19],[5,19],[11,18],[18,18]);
  b.path(':',3,[23,37],[23,33],[25,28],[24,22]);
  b.path(':',3,[29,19],[35,22],[41,23],[47,23]);
  b.path(':',3,[31,0],[31,4],[29,10],[26,14]);
  b.path(':',2,[11,14],[11,18]);b.path(':',2,[37,15],[37,21]);
  b.path(':',2,[11,27],[14,30],[19,28],[24,28]);
  b.path(':',2,[36,30],[33,32],[28,29],[25,28]);
  b.ell('p',24,18,7.5,5,true);b.fill('p',23,9,3,5);b.hold(23,9,3,5);
  b.put('chapel',22,6);b.put('house',9,11);b.put('shop',34,12);b.put('inn',8,24);b.put('smithy',33,27);
  b.fill('*',23,16,3,3);b.put('statue',24,17);b.put('lamp',19,15,29,15,19,21,29,21); // plaza of the first keeper
  b.sign('village_board',21,14);b.put('stall',26,22);b.put('stall',20,23);b.put('crate',30,22);b.put('barrel',19,23);
  b.sign('woods_warn',26,33);b.put('lamp',21,32);
  b.hold(14,5,7,7);b.row('fence_h',14,5,7);b.col('fence_v',14,6,5);b.col('fence_v',20,6,4);b.row('fence_h',15,11,3); // chapel yard
  b.sign('grave',17,7,'statue');b.put('rock',15,7,19,7,15,9,17,9);b.put('candle',18,7);b.path(':',1,[23,11],[19,11],[18,9]);
  b.put('well',5,14);b.put('bush',8,14,14,14,13,10);b.put('lamp',13,15);b.put('plant',9,14);
  b.put('barrel',33,15,34,15);b.put('crate',39,15,40,14);b.put('lamp',35,16);b.put('cart',39,17);
  b.put('barrel',8,27,15,26);b.put('table',5,28);b.put('lamp',9,28);b.put('hay',16,26);
  b.put('anvil',34,30);b.put('minecart',39,29);b.put('barrel',38,30);b.put('crate',32,29);b.put('lamp',38,31);
  b.put('lamp',7,17,33,20,40,21,28,8);b.put('boat',44,18);
  b.npc('wren',28,18,'down',{wander:2});b.npc('pip',20,18,'right',{wander:3});b.npc('soot',30,17,'up',{if:'q_cat_done'}); // home again, watching the mountain
 
  b.trigger('long_night',14,12,20,15);
  b.path(':',1,[38,8],[40,10],[41,12]);b.path('d',2,[41,12],[44,12]);b.put('log',39,11);b.put('lamp',39,10);b.put('crate',44,11);b.put('reeds',41,14,40,13); // river jetty
  b.path(',',1,[9,30],[6,32],[4,32]);b.chest(4,33,'gourd',1);
  b.path(',',1,[31,8],[33,8],[37,7],[39,8]);b.chest(40,8,'tonic',1);
  b.path(',',1,[33,32],[36,33],[39,33]);b.chest(40,33,'salve',1);
  b.mottle();b.plant(['oak','maple','birch','oak'],2,.3);
  b.scatter(['bush','bush','rock'],14);b.scatter(['fern','mushroom','reeds'],18);b.done();

  // ---------------------------------------------------------------- whisperwood
  b=build('whisperwood','Whisperwood','woods','woods',.35,44,40,'.');
  b.ell('.',34,13,6.5,4.5,true);b.ell('w',35,10.5,4,2);                   // mirror pond
  b.ell('*',8,11,4,3,true);                                               // cat's clearing
  b.ell('.',29,5,3.5,2.6,true);                                           // forager's camp
  b.ell(',',36,32,5,3.6,true);                                            // hollow oak
  b.ell('.',19,34,5,3.6,true);                                            // stone ring
  b.path('w',2,[43,24],[33,23],[30,30],[27,39]);                          // brook
  b.path(':',3,[21,0],[21,5]);
  b.path(':',2,[21,5],[17,10],[21,15],[29,18],[26,24],[17,26],[10,29],[5,31]);
  b.path(':',3,[6,31],[0,31]);
  b.path(':',1,[21,6],[25,6],[29,6]);b.path(':',2,[17,10],[12,12],[9,11]);b.path(':',2,[29,18],[32,16],[33,14]);
  b.path(',',1,[38,16],[40,20],[39,26],[37,30]);b.path(',',2,[17,26],[19,31]);
  b.path(':',2,[33,14],[38,15]);b.path(':',3,[38,14],[43,14]);b.sign('old_road_sign',41,11);
  b.put('giantoak',35,27);b.fill(':',36,29);b.hold(34,29,5,3);b.put('mushroom',34,29,38,30,33,32);b.put('candle',38,29);b.put('stump',33,31);
  b.put('campfire',29,4);b.put('log',27,3);b.put('crate',31,4);b.put('barrel',31,5);
  b.npc('soot',7,10,'right',{unless:'cat_found'});b.trigger('cat',6,9,4,4);b.put('log',5,9);b.put('stump',10,9);
  b.put('pillar',16,32,19,31,22,32,15,35,23,35,17,37,21,37);b.memory(1,19,34);b.put('candle',18,33,20,33);
  b.put('boulder',38,13);b.put('log',30,11);b.put('reeds',31,9,38,12,33,12,37,8);
  b.chest(32,3,'seed_emberroot',4);b.chest(39,33,'moonberry',2);
  b.put('lamp',19,4,8,28);b.put('statue',24,17);
  b.path(',',1,[12,30],[10,34],[6,36]);b.ell('*',5,36,2.6,1.6,true);b.put('log',3,37);b.chest(4,35,'greatsalve',1);          // charcoal burner's corner
  b.path(',',1,[31,6],[36,4],[39,5]);b.ell(',',39,5,2.6,2,true);b.put('mushroom',38,4,40,4,37,5,41,5,38,7,40,7);b.chest(39,4,'tonic',1); // mushroom ring
  b.trigger('enter_woods',19,3,5,1);
  b.foe(20,14,'slime');b.foe(33,15,'slime','slime');b.foe(27,22,'wolf');b.foe(19,28,'sporecap');b.foe(11,28,'thornling','slime');b.foe(38,20,'sporecap','thornling');b.foe(13,12,'slime');
  b.mottle();b.plant(['oak','pine','oak','maple','pine','birch'],3,.62);
  b.scatter(['bush','stump','rock'],16);b.scatter(['fern','fern','mushroom'],60);b.done();

  b=room('hollow_oak','The Hollow Oak',13,11,'f',6,.45,'woods');
  b.fill('W',1,2,1,2);b.fill('W',11,2,1,2);b.fill('W',1,8,2,2);b.fill('W',10,8,2,2); // rounded trunk
  b.put('rug',5,5);b.put('bookshelf',3,2);b.put('candle',2,3,9,2);b.put('shelf',7,2);b.put('plant',10,3);
  b.sign('oak_note',2,6,'table');b.put('chair',2,7);b.put('mushroom',1,4,11,5,10,7,3,9,8,9);b.put('pot',1,5);b.put('stump',11,6);b.put('window',5,1);
  b.chest(6,3,'page',1);b.chest(9,4,'tonic',1);b.done();

  b=build('deepgrove','Deepgrove','woods','woods',.45,32,34,'.');
  b.ell('.',16,8,7,5,true);b.ell('*',10,24,6,4,true);b.ell('.',23,18,3.5,2.6,true);
  b.ell('w',7,25.5,2.6,1.6);b.ell('w',26,9,2,3.5);b.ell('w',4,11,2,3);
  b.path(':',3,[31,27],[26,27]);b.path(':',2,[27,27],[20,29],[12,26],[10,21],[14,18]);b.path(':',3,[14,18],[16,15],[16,11]);
  b.path(',',1,[14,19],[19,20],[23,18]);b.path(',',1,[12,26],[8,29],[5,29]);
  b.put('shrine',15,3);b.sign('shrine_grove',16,4,null);b.npc('thornmother',16,8,'down',{unless:'spark_grove'});
  b.put('pillar',12,5,20,5,11,9,21,9);b.put('brazier',14,5,18,5);b.trigger('boss_grove',12,14,9,1);
  b.put('stump',14,24);b.put('log',12,21);b.put('mushroom',7,22,14,26,22,17,25,19,10,9,20,7,13,11);
  b.chest(24,17,'greatsalve',1);b.chest(4,29,'seed_gourd',3);
  b.path(',',1,[24,28],[26,24],[27,22]);b.ell('*',27,22,2.2,1.6,true);b.put('statue',28,21);b.chest(26,21,'tonic',1);
  b.foe(20,28,'thornling');b.foe(10,24,'sporecap','thornling');
  b.mottle();b.plant(['oak','pine','deadtree','oak','pine'],3,1);b.scatter(['fern','mushroom'],30);b.done();

  // ---------------------------------------------------------------- marsh
  b=build('marsh','Lantern Marsh','marsh','marsh',.3,46,36,'w');
  for(const [x,y,rx,ry] of [[6,17,4.5,4],[14,25,6,4.5],[20,13,6,4.5],[31,20,6,4.5],[37,9,7,4.5],[38,29,5,3],[8,6,4,2.6],[25,30,5,3],[42,21,2.8,2.4],[6,30,3.6,2.2]])b.ell('m',x,y,rx,ry);
  b.ell('.',14,25,4,2.6);b.ell('.',20,12,3,2);b.ell('.',38,29,3,1.7);b.ell('.',32,21,3,2);b.ell(',',25,30,3,1.6);b.ell('w',21,15.5,1.8,1);
  b.path('d',3,[0,17],[3,17]);b.path('m',3,[3,17],[6,17]);b.path('m',2,[6,17],[9,22],[13,25]);
  b.path('m',2,[6,17],[13,15],[18,13]);b.path('m',2,[20,13],[26,17],[31,20]);b.path('m',2,[31,20],[36,15],[37,9]);
  b.path('m',2,[14,25],[20,30],[25,30]);b.path('m',2,[25,30],[31,32],[38,29]);b.path('m',1,[18,12],[13,8],[8,6]);b.path('m',2,[25,30],[29,25],[31,20]);
  b.fill('B',33,3,9,3);b.fill('S',36,4,3,3);b.fill('b',34,6,7,2);b.hold(33,6,9,4);                       // drowned chapel ruin
  b.put('pillar',33,7,41,7);b.put('brazier',35,6,39,6);b.put('statue',33,10);b.put('boulder',40,10);
  b.path('m',1,[33,20],[38,22],[42,21]);b.memory(2,42,20);b.put('reeds',40,20,43,22,41,23);b.put('lamp',36,20);              // lamp isle
  b.path('m',1,[12,27],[9,28],[6,30]);b.put('boat',4,31);b.put('boat',6,29);b.put('barrel',8,31);b.chest(4,29,'tonic',1);     // wreckers' isle
  b.path('m',2,[22,30],[21,33]);b.path('m',3,[21,32],[21,35]);b.sign('lakeshore_sign',23,29);
  b.sign('marsh_warn',5,14);b.put('lamp',4,19,24,14,34,17);b.trigger('enter_marsh',3,12,1,11);
  b.npc('fenn',13,24,'down');b.put('campfire',15,25);b.put('boat',18,23);b.put('barrel',11,23,10,24);b.put('stall',13,22);b.put('crate',12,22);b.put('log',14,27);b.put('hay',17,26); // Fenn's camp
  b.chest(41,28,'bellclapper',1);b.put('statue',38,27);b.put('candle',37,27,39,27);b.put('lamp',35,29);
  b.chest(6,6,'greatsalve',1);b.put('deadtree',8,4,10,5);b.chest(25,28,'seed_moonberry',4);b.chest(35,21,'ironore',1);
  b.put('stump',18,10);b.put('log',22,10);b.put('maple',30,17);
  b.foe(19,13,'slime','slime');b.foe(31,21,'wisp');b.foe(27,30,'crab');b.foe(37,30,'wisp','crab');b.foe(37,11,'crab','slime');
  b.plant(['deadtree','deadtree','birch'],0,.45,'m.,');b.scatter(['reeds','reeds','fern','mushroom'],70,'m.,');b.scatter(['rock','stump','bush'],8,'m.');b.done();

  b=build('sunken_shrine','The Sunken Shrine','marsh','cave',.5,31,34,'B',true);
  b.fill('b',10,27,11,6);b.fill('b',14,23,3,11);b.fill('b',5,18,21,5);b.fill('b',14,15,3,3);b.fill('b',5,5,21,10);
  b.fill('b',3,25,5,6);b.fill('b',5,23,2,2);b.fill('b',23,25,5,6);b.fill('b',24,23,2,2);
  b.fill('S',14,33,3);b.fill('S',14,16,3);
  b.ell('w',6.5,12,2.4,2.4);b.ell('w',23.5,12,2.4,2.4);b.ell('w',7,7,2.2,1.5);b.ell('w',23,7,2.2,1.5);         // flooded corners
  b.fill('w',11,28,2,3);b.fill('w',18,28,2,3);b.ell('w',10.5,20,1.4,.8);b.ell('w',20.5,20,1.4,.8);b.fill('w',26,29,2,2);b.fill('m',3,29,2,2);
  b.put('shrine',14,5);b.sign('shrine_tide',15,6,null);b.npc('drownedbell',15,10,'down',{unless:'spark_tide'});b.trigger('boss_tide',14,16,3,1);
  b.put('brazier',12,6,18,6,13,18,17,18);b.put('pillar',10,9,20,9,10,14,20,14,13,27,17,27,5,18,25,18);b.put('statue',12,18,18,18);
  b.put('banner',8,18,22,18);b.put('candle',4,25,26,25);b.put('reeds',4,30,3,28,13,30,25,30,8,13,22,13,12,21,19,21);b.put('pot',7,25,23,25);b.put('crystal',23,27);
  b.chest(4,27,'page',1);b.chest(27,27,'greatsalve',1);b.foe(7,20,'wisp','crab');b.foe(23,20,'crab','slime');b.done();

  // ---------------------------------------------------------------- mountain pass
  b=build('pass','Lanternfall Pass','woods','village',.2,40,34,'K');
  b.ell('.',19,27,8,4);b.ell('.',9,20,6.5,4.5);b.ell('.',20,18,6,4);b.ell('.',31,16,6,3.4);b.ell('.',14,7,5.5,3.6);
  b.path('.',4,[13,24],[10,21]);b.path('.',5,[20,26],[21,19]);b.path('.',5,[22,18],[31,16]);b.path('.',4,[18,17],[16,12],[14,7]);b.path('.',3,[14,20],[17,19]);
  b.ell('.',34,25,3.5,2.4);b.path('.',3,[35,25],[39,25]);b.path(',',2,[34,18],[36,21],[34,24]);b.ell('.',4.5,11,3.2,2.3);b.ell('.',28,7,7,2.4);b.path('.',3,[16,8],[21,6],[27,7]);b.path(',',1,[12,20],[11,17],[7,16],[4,14],[4,12]);
  b.swap('.','n',(x,y)=>y+noise(x,y,3,3)*4<11);
  b.ell('w',6.5,20.5,3,2.4);b.fill('w',5,17,2,3);                        // tarn under the falls
  b.path(':',3,[19,33],[19,28]);b.path(':',2,[19,28],[21,23],[20,18]);b.path(':',2,[20,18],[26,18],[31,15],[31,13]);b.path(':',2,[20,18],[16,13],[13,7]);b.path(':',3,[13,7],[13,0]);
  b.fill(':',30,13,3,1);b.fill(':',31,12);b.put('mine_mouth',30,11);
  b.put('lamp',29,14,33,14,22,20,11,5);b.put('minecart',28,16);b.put('crate',35,15,34,14);b.put('barrel',35,16);b.put('cart',33,18);
  b.sign('high_meadow_sign',36,23);b.sign('pass_sign',18,19);b.put('campfire',14,26);b.put('log',13,28);b.put('hay',16,25);b.put('boulder',23,26);b.put('statue',10,9);
  b.chest(35,26,'ironore',1);b.chest(3,11,'greatsalve',1);b.memory(3,5,10);b.put('reeds',9,22,9,19,4,23);
  b.path(':',1,[14,8],[21,7],[29,7],[29,6]);b.put('house',27,3);b.unlit('lamp',26,6);b.put('fence_h',23,5,24,5,25,5);b.put('well',32,6);b.put('stump',25,8);b.put('hay',22,5); // the lamphouse
  b.foe(11,21,'slime');b.foe(15,10,'wolf');
  b.mottle();b.plant(['pine','birch','pine','maple'],0,.36,'.,*');b.plant(['snowpine'],0,.4,'n');
  b.trim(['rock','bush','fern','rock'],.3,'.,*','K');b.scatter(['fern','mushroom'],16);b.scatter(['rock'],6);b.done();

  // ---------------------------------------------------------------- mines
  b=build('mine1','Oldlamp Mine','cave','cave',.55,36,30,'X',true);
  b.ell('c',9,21,5.5,3.5);b.ell('c',27,21,6,4);b.ell('c',18,12,5.5,3.6);b.ell('c',6,9,3.6,3);b.ell('c',28,8,5,3.4);
  b.path('c',4,[8,26],[9,21],[17,23],[27,21]);b.path('c',4,[27,20],[30,14],[28,8]);b.path('c',3,[27,20],[21,16],[18,12]);b.path('c',3,[17,12],[11,11],[6,9]);b.path('c',3,[20,11],[27,8]);
  b.ell('c',14,5,3.4,1.8);b.path('c',1,[11,11],[10,8],[12,6]);b.chest(15,4,'ironore',1);b.put('crystal',17,5);        // forgotten vein
  b.fill('c',8,25,2,5);b.fill('S',8,29,2);b.fill('S',28,2,2,3);b.hold(27,2,4,5);b.fill('S',13,2,2,3);b.sign('glass_cave_sign',12,5);
  b.ell('w',18,12.5,2,1.2);b.put('crystal',16,9,21,13,4,7);b.trigger('enter_mine',6,25,6,1);
  b.put('lamp',7,24,25,18,26,6,31,18);b.put('minecart',12,19,24,24);b.put('crate',6,19,7,18,31,22);b.put('barrel',5,20,30,23);b.put('anvil',30,19);
  b.put('boulder',24,10);b.put('stalagmite',14,14,31,10,7,11);
  b.chest(4,9,'ironore',1);b.chest(32,21,'tonic',1);b.chest(25,6,'ironore',1);
  b.foe(18,22,'bat');b.foe(28,21,'bat','bat');b.foe(9,10,'golem');b.foe(29,13,'golem');
  b.trim(['rock','stalagmite','mushroom','crystal'],.2,'c','X');b.done();

  b=build('mine2','The Underglow','cave','cave',.6,38,32,'X',true);
  b.ell('l',20,15,6,4.5);b.path('l',3,[25,15],[31,17],[37,15]);b.ell('l',28,27,2.6,1.5);
  b.ell('c',7,7,5,3.4);b.ell('c',9,18,4.5,4);b.ell('c',17,25.5,7,3.2);b.ell('c',31,22.5,4,3);b.ell('c',31,8,5,3.6);b.ell('c',19,6.5,4,2.4);b.ell('c',5,28,3.8,2.4);
  b.path('c',4,[7,8],[7,13],[9,18],[13,25],[17,25]);b.path('c',3,[17,25],[25,24],[31,22]);b.path('c',3,[31,22],[32,15],[31,8]);b.path('c',2,[10,7],[19,7]);b.path('c',1,[12,27],[9,29],[6,28]);
  b.fill('S',6,2,2,3);b.fill('S',31,2,2,3);b.hold(5,2,4,5);b.hold(30,2,4,5);
  b.put('lamp',4,7,29,7,14,23,33,21);b.put('minecart',11,16,20,27);b.put('crate',6,17,33,24);b.put('barrel',7,16);b.put('crystal',17,5,21,8,2,28,7,26);b.memory(4,5,27);b.put('boulder',19,24);b.put('stalagmite',28,9,34,10,5,20);
  b.chest(4,28,'locket',1);b.chest(21,6,'ironore',2);b.chest(34,22,'greatsalve',1);
  b.foe(9,18,'bat','emberling');b.foe(17,26,'golem');b.foe(31,22,'emberling','emberling');b.foe(18,7,'bat','bat');
  b.trim(['rock','stalagmite','crystal','rock'],.2,'c','X');b.done();

  b=build('deep_forge','The Deep Forge','cave','cave',.55,31,32,'X',true);
  b.ell('c',15,26,8,3.6);b.ell('c',15,10,10.5,6);b.fill('l',2,17,27,4);b.ell('l',6,10,2,3);b.ell('l',24,10,2,3);
  b.fill('b',14,15,3,9);b.fill('b',12,5,7,8);b.fill('c',14,29,3,3);b.fill('S',14,31,3);
  b.put('shrine',14,4);b.sign('shrine_deep',15,5,null);b.npc('cinderwyrm',15,9,'down',{unless:'spark_deep'});b.trigger('boss_deep',14,18,3,1);
  b.put('forge',9,24);b.put('forge',20,24);b.put('anvil',11,25,19,25,10,13,20,13);b.put('brazier',13,22,17,22,12,5,18,5);b.put('pillar',11,7,19,7,11,11,19,11);
  b.put('minecart',8,27);b.put('barrel',22,26,21,27);b.put('crate',9,28);b.chest(22,27,'tonic',2);b.chest(8,26,'salve',3);
  b.trim(['rock','stalagmite','crystal'],.18,'c','X');b.done();

  // ---------------------------------------------------------------- frostpeak
  b=build('frostpeak','Frostpeak','snow','snow',.25,40,38,'n');
  b.fill('K',0,0,40,4);b.fill('K',10,4,8,3);b.fill('K',23,4,8,3);b.ell('K',4,13,5,6);b.ell('K',36,10,5,5);b.fill('K',26,27,6,2);b.ell('K',5,24,3.5,2);b.fill('K',30,28,2,6);
  b.ell('a',20,10,7,3.6,true);b.ell('i',28,20,7.5,4.2,true);b.ell('n',11,30,4.5,3,true);b.ell('n',35,31,3,2.6,true);b.ell('i',12,18,3,1.8,true);
  b.path('n',2,[33,22],[36,26],[35,30]);
  b.path(':',3,[19,37],[19,32]);b.path(':',2,[19,32],[15,26],[20,21],[19,15],[20,12]);b.path(':',2,[17,30],[12,30]);
  b.fill('p',19,7,3,5);b.put('citadel_gate',18,4);b.sign('citadel_plaque',23,8,'statue');b.put('statue',17,8);b.put('brazier',18,8,22,8);b.put('banner',17,7,23,7);b.put('pillar',15,10,25,10);
  b.put('campfire',11,30);b.put('log',9,29);b.put('hay',13,28);b.put('crate',8,31);b.put('lamp',21,33,17,22,18,14);
  b.fill('S',28,4,2,3);b.put('statue',27,7,30,7);b.sign('observatory_sign',31,8);
  b.put('crystal',24,18,33,18,29,23,10,17);b.put('boulder',22,25);b.put('deadtree',33,29,14,12,26,12);
  b.chest(36,32,'coat_dawn',1);b.chest(7,30,'greatsalve',1);b.chest(9,18,'tonic',2);
  b.ell('n',5,20.5,3,1.6,true);b.path('n',1,[10,19],[7,20],[5,21]);b.memory(5,4,20);
  b.path('n',1,[34,20],[36,18]);b.ell('n',36,18,2.4,1.6,true);b.put('log',36,17);b.chest(35,17,'stew',1);
  b.trigger('enter_frost',16,34,7,1);
  b.foe(16,25,'wolf');b.foe(27,20,'frostling','frostling');b.foe(19,17,'frostling');b.foe(35,29,'wolf','frostling');b.foe(13,18,'wolf','wolf');
  b.plant(['snowpine'],3,.4,'n');b.scatter(['rock','stump'],10,'n');b.done();

  // ---------------------------------------------------------------- citadel
  b=build('citadel_hall','Citadel of Ash','citadel','citadel',.4,36,34,'B',true);
  b.fill('b',12,6,12,23);b.fill('b',15,29,6,5);b.fill('b',2,14,8,10);b.fill('b',10,18,2,2);b.fill('b',26,7,8,9);b.fill('b',24,11,2,2);b.fill('b',26,20,8,9);b.fill('b',24,24,2,2);
  b.fill('r',17,6,2,28);b.fill('S',17,3,2,3);b.fill('r',2,18,15,2);b.fill('b',0,18,2,2);b.fill('S',0,18,1,2);
  b.fill('B',15,33,2);b.fill('B',19,33,2);
  b.fill('l',12,8,1,4);b.fill('l',23,14,1,8);b.fill('l',12,22,1,5);b.fill('l',2,14,2,2);b.fill('l',8,22,2,2);
  b.col('pillar',14,8,3,4);b.col('pillar',21,8,6,4);b.put('pillar',14,24,14,28);
  b.put('brazier',15,6,20,6,16,29,19,29,5,14,5,23,26,7,33,7);b.put('banner',13,6,22,6,16,6,19,6,4,14,7,14,29,20,31,20);
  b.sign('hall_plaque',15,26,'statue');b.put('statue',20,26,20,18,15,14,20,14);b.trigger('enter_citadel',15,30,6,1);
  b.put('anvil',27,10);b.put('forge',28,7);b.put('crate',33,9,33,15,32,15);b.put('barrel',26,15,33,10);b.put('table',29,13);b.chest(31,7,'sword_ember',1);           // armoury
  b.put('bed',27,20,33,20);b.put('table',29,25);b.put('chair',29,26,30,24);b.put('barrel',33,28,32,28);b.put('crate',26,28);b.chest(33,24,'greatsalve',2);        // barracks
  b.put('plant',9,14,2,23);b.put('candle',6,17,6,20);
  b.fill('b',29,29,2,3);b.put('candle',30,30);b.chest(29,31,'tonic',2);                                              // guards' hidden niche
  b.foe(18,20,'guard');b.foe(8,16,'wraith');b.foe(30,11,'guard','emberling');b.foe(29,23,'guard','guard');b.foe(18,10,'guard','wraith');b.done();

  b=build('citadel_library','The Cinder Library','citadel','citadel',.45,30,23,'B',true);
  b.fill('b',2,3,25,17);b.fill('r',5,10,25,2);b.fill('S',29,10,1,2);
  b.fill('B',2,15,7,1);b.fill('b',7,15);                                                      // walled reading cell
  b.row('bookshelf',3,3,3,3);b.row('bookshelf',14,3,4,3);
  b.row('bookshelf',4,6,3,3);b.row('bookshelf',16,6,3,3);b.row('bookshelf',12,14,3,3);b.row('bookshelf',11,17,4,3);
  b.put('table',18,8);b.put('table',12,9);b.put('table',22,13);b.sign('lib_book1',19,8,null);b.sign('lib_book2',12,9,null);b.sign('lib_book3',6,3,null);
  b.put('chair',18,9,12,10,23,14,3,18);b.put('candle',13,3,12,3,14,9,24,13,26,3,2,16);
  b.put('rug',3,17);b.put('pillar',9,12,25,8,9,8,25,13);b.put('brazier',26,8,26,13);b.put('banner',25,3,11,3);b.put('window',5,2,16,2,22,2);b.put('statue',3,10);b.put('plant',2,3,26,19);b.put('shelf',5,16);
  b.memory(6,2,18);
  b.fill('b',0,11,2,2);b.fill('S',0,11,1,2);b.sign('greenhouse_sign',2,13,'plant');
  b.chest(3,16,'page',1);b.chest(26,17,'tonic',2);b.foe(8,10,'wraith');b.foe(20,11,'wraith','emberling');b.done();

  b=build('throne','The Ashen Throne','citadel','citadel',.45,25,25,'B',true);
  b.fill('b',5,18,15,6);b.fill('b',10,15,5,3);b.fill('b',3,4,19,11);b.fill('b',7,15,11,1);b.fill('r',11,5,3,20);b.fill('S',11,2,3,2);b.fill('S',11,24,3);
  b.fill('l',3,5,1,9);b.fill('l',21,5,1,9);b.fill('S',9,9,7,1);b.fill('r',9,5,7,4);
  b.put('throne',12,6);b.npc('king',12,8,'down',{unless:'king_down'});b.trigger('boss_king',10,16,5,1);
  b.put('brazier',10,6,14,6,6,18,18,18,3,14,21,14);b.col('pillar',6,6,3,3);b.col('pillar',18,6,3,3);b.put('pillar',7,21,17,21);b.put('banner',5,4,8,4,16,4,19,4,8,18,16,18);
  b.put('statue',9,20,15,20);b.put('candle',9,5,15,5);b.put('window',7,3,17,3);b.chest(5,21,'greatsalve',1);b.chest(19,21,'tonic',1);b.done();

  b=build('hollow','The Hollow','hollow','citadel',.7,33,31,' ',true);
  b.ell('a',16,25,7,3.6);b.ell('a',16,9,11,6);b.path('a',3,[16,22],[15,18],[16,13]);b.ell('a',27,22,3,2);b.path('a',2,[21,25],[27,22]);b.ell('c',16,8,5,2.8);b.ell('a',5,20,2.4,1.8);b.path('a',1,[11,24],[7,22],[5,20]);
  b.fill('a',15,26,3,5);b.fill('S',15,30,3);
  b.start(16,27,'up');
  b.npc('hollow',16,7,'down',{unless:'hollow_down'});b.npc('aldric',13,25,'right',{if:'king_down'});b.trigger('boss_hollow',12,18,8,1);
  b.put('brazier',13,22,19,22);b.put('crystal',8,6,24,6,7,11,25,11,28,21);b.put('stalagmite',10,4,22,4,12,13,21,13,4,19);b.put('deadtree',6,8,26,8,10,26,22,24);b.put('statue',12,4,20,4);
  b.chest(28,22,'greatsalve',2);b.chest(5,19,'stew',1);b.done();

  // ---------------------------------------------------------------- interiors
  b=room('home',"Keeper's Cottage",14,11,'f',6,.2,'garden');
  b.put('stove',1,2);b.put('counter',2,2);b.put('fireplace',4,2);b.put('bookshelf',7,2);b.put('candle',10,2);b.put('bed',9,2);b.put('window',3,1,9,1);
  b.put('bed',11,2);b.sign('bed',11,2,null);b.sign('bed',11,3,null);b.put('rug',5,4);b.put('table',9,6);b.put('chair',8,6,11,6);
  b.put('plant',12,5,8,9);b.put('shelf',1,5);b.put('barrel',12,9);b.put('crate',11,9);b.put('pot',1,9,2,9);b.chest(1,7,'seed_gourd',2);b.done();

  b=room('rowan_house',"Elder Rowan's House",15,11,'f',7);
  b.put('bookshelf',1,2,3,2,11,2);b.put('fireplace',6,2);b.put('window',5,1,9,1);b.put('candle',5,2,10,2);b.put('plant',9,2);b.put('bed',13,2);
  b.put('rug',6,4);b.npc('rowan',7,4,'down');b.put('table',2,6);b.put('chair',2,7,4,6);b.put('bookshelf',1,9);b.put('candle',3,9);
  b.put('table',11,6);b.put('chair',11,7);b.put('statue',13,6);b.put('shelf',11,9);b.put('pot',13,9);b.chest(1,4,'salve',2);b.done();

  b=room('shop',"Mara's Sundries",17,11,'f',8);
  b.put('shelf',1,2,3,2,6,2,9,2,12,2);b.put('plant',5,2,15,2,1,9);b.put('candle',8,2);b.put('window',5,1,11,1);
  b.row('counter',5,5,3);b.row('counter',9,5,3);b.npc('mara',8,5,'down');b.put('rug',7,7);                          // she stands in the gap
  b.put('crate',1,4,2,4,1,5);b.put('barrel',15,4,15,5,14,4);b.put('table',2,7);b.put('table',13,7);b.put('pot',12,9,13,9,4,9);b.put('hay',15,9);b.done();

  b=room('inn','The Warm Wick',18,14,'f',9);
  b.put('stove',1,2,2,2);b.put('shelf',3,2,5,2);b.put('barrel',7,2,8,2);b.row('counter',1,5,3);b.npc('odette',4,5,'down');b.row('counter',5,5,3); // kitchen bar
  b.put('fireplace',10,2);b.put('window',9,1,13,1,4,1);b.put('banner',12,2);b.put('rug',10,4);b.put('chair',9,4,13,4);
  b.fill('W',14,2,1,4);b.fill('W',15,5,2,1);b.fill('f',14,3);b.put('bed',16,2);b.put('candle',15,2);                // snug guest room
  b.put('table',2,8,7,8,13,8,2,11,13,11);b.put('chair',2,9,3,7,7,9,8,7,13,9,14,7,2,12,3,10,13,12,14,10);
  b.put('candle',5,8,16,8);b.put('plant',1,12,16,12,16,6);b.put('barrel',16,10,6,12);b.put('bookshelf',11,12);b.done();

  b=room('smithy',"Bram's Smithy",16,11,'b',7,.3);
  b.put('forge',2,2,5,2);b.put('barrel',1,2);b.put('shelf',9,2);b.put('banner',8,2,12,2);b.put('brazier',4,2,13,2);b.put('window',11,1);
  b.put('anvil',5,5);b.npc('bram',6,5,'down');b.put('table',11,5);b.row('counter',11,7,3);b.put('minecart',1,5);b.put('rock',1,6,2,6);
  b.put('crate',14,9,13,9,14,8);b.put('barrel',1,9,2,9);b.put('pot',14,2);b.put('stump',3,8);b.chest(14,5,'ironore',1);b.done();

  b=room('chapel','Chapel of the First Flame',15,14,'b',7,.3);
  b.fill('r',6,5,3,9);b.fill('W',6,13);b.fill('W',8,13);b.fill('r',4,3,7,2);
  b.put('table',6,3);b.put('candle',5,3,8,3,4,2,10,2);b.put('statue',7,2);b.put('window',3,1,5,1,9,1,11,1);b.put('banner',2,2,12,2);b.put('pillar',3,4,11,4,3,11,11,11);
  b.npc('ilse',9,5,'down');for(const y of [7,9])b.put('log',2,y,4,y,9,y,11,y);                                      // split-log pews
  b.put('bookshelf',1,12,12,12);b.put('plant',1,2,13,2);b.put('brazier',5,12,9,12);b.chest(13,5,'tonic',1);b.done();

  b=room('lamphouse','The Lamphouse',15,11,'f',7,.4);
  b.put('bed',1,2,3,2);b.sign('lamphouse_bed',3,3,null);b.put('pot',2,2);b.put('window',2,1,12,1);                       // two beds under one window
  b.fill('W',5,2,1,3);b.sign('lamphouse_height',5,5,'fence_v');b.put('shelf',3,6);                                      // height marks on the bedroom door post
  b.unlit('fireplace',9,2);b.trigger('dream',9,3,2,1);b.put('bookshelf',6,2);b.put('plant',12,2);b.put('crate',13,2);
  b.put('table',9,7);b.sign('lamphouse_table',9,7,null);b.put('chair',8,7,11,7);b.put('rug',9,5);
  b.put('counter',13,5,13,6,13,7);b.put('pot',13,8,1,9);b.put('barrel',12,9);b.put('stump',1,6);b.done();

  // ---------------------------------------------------------------- the dream
  b=build('dream','Hollowmere, Thirty Years Ago','village','ending',0,31,34,'.');
  b.path('w',3,[0,25],[6,24],[10,26],[17,25],[24,27],[30,25]);                                                          // brook with a footbridge
  b.path(':',3,[15,30],[15,26],[14,22],[15,18]);b.path(':',3,[15,15],[16,11],[15,7],[15,3]);
  b.ell('p',15,17,6.5,4,true);b.ell('*',15,30,4.5,2,true);
  b.fill('*',14,16,3,3);b.put('brazier',15,17);b.put('candle',14,16,16,16,14,18,16,18);                                          // the great lamp, burning
  b.put('giantoak',25,30);
  b.put('cottage',3,16);b.put('house',22,15);b.put('chapel',21,7);b.path(':',2,[5,19],[9,19]);b.path(':',2,[24,18],[21,19]);b.path(':',2,[23,10],[17,11]);
  b.put('stall',8,21);b.put('table',18,21);b.put('chair',20,21,18,22);b.put('banner',9,14,21,14,11,21,17,21);
  b.put('lamp',10,15,20,15,10,20,20,19,13,28,18,28,13,12,18,12);b.put('lamp',13,5,17,5);b.put('pillar',13,3,17,3);
  b.put('hay',9,18);b.put('cart',26,19);b.put('barrel',8,17,27,17);b.put('well',5,21);b.row('fence_h',3,20,2);b.put('scarecrow',4,10);b.put('log',9,30);
  b.ell('*',6,10,4,2.6,true);b.ell('*',25,22,3.5,2,true);
  b.npc('young_rowan',14,8,'right');b.npc('young_aldric',17,8,'left');b.row('fence_h',1,5,12);b.row('fence_h',18,5,12);b.trigger('dream_end',14,4,3,1);b.start(15,30,'up');
  b.mottle();b.plant(['maple','birch','maple','birch','oak'],2,.3);b.scatter(['bush'],8);b.scatter(['fern','reeds'],14);b.done();

  // ---------------------------------------------------------------- the vigil: a camp at the lip of the dark
  b=build('vigil','The Edge of the Dark','hollow','citadel',.6,17,14,' ',true);
  b.fill('X',0,4,17,10);b.fill('c',1,7,15,5);b.fill(' ',4,4,7,2);b.fill('a',4,6,7);b.fill('a',5,7,6);b.fill(' ',4,6);b.fill('a',6,5,5);
  b.fill('a',7,3,3,2);b.trigger('vigil_edge',7,3,3,2);                                        // a tongue of rock out into nothing
  b.fill('S',13,5,2,2);b.put('boulder',13,6);b.put('rock',12,7,15,7,14,7);                   // the stair up, fallen in
  b.put('lamp',5,7);b.sign('vigil_lamp',5,7,null);
  b.put('bed',1,9);b.sign('vigil_bed',1,10,null);b.put('shelf',2,7);b.sign('vigil_shelf',2,7,null);
  b.put('table',10,9);b.sign('vigil_table',10,9,null);b.put('chair',9,9);
  b.put('crate',15,11);b.put('barrel',14,11);b.put('pot',1,11);b.put('stalagmite',15,9);
  b.start(3,10,'up');b.done();

  // ================================================================ ten places to roam
  // ---------------------------------------------------------------- windfall orchard
  b=build('orchard','Windfall Orchard','garden','village',.1,52,36,'.');
  b.path('w',3,[9,0],[11,8],[6,17],[10,26],[8,35]);b.ell('w',41,29,5.5,3);                                               // millrace and pond
  b.fill('K',36,3,1,8);b.fill('K',37,10,15);b.fill('S',43,10,2);b.hold(37,7,13,3);                                      // the terrace of the oldest tree
  b.path(':',3,[51,17],[46,17]);
  b.path(':',2,[46,17],[42,16],[36,13],[28,13],[18,13],[13,16],[13,23],[18,29],[28,30],[36,26],[42,20],[46,17]);        // lane all the way round the rows
  b.path(':',2,[32,11],[32,13]);b.path(':',2,[43,11],[43,16]);b.path(':',2,[13,16],[9,15],[4,14]);b.path('d',2,[41,24],[41,29]);
  for(const [y,k] of [[17,'maple'],[21,'birch'],[25,'maple']]){b.fill('*',16,y+1,20,2);for(let x=17;x<37;x+=4)b.fit(k,x,y);}
  b.put('cottage',30,8);b.put('hay',28,10,27,10);b.put('cart',25,11);b.put('barrel',29,10,35,10);b.put('crate',35,11,22,11);b.put('stall',38,13);
  b.put('giantoak',43,4);b.sign('orchard_tree',44,5,null);b.put('log',47,8);b.put('candle',42,6,46,6);b.chest(39,8,'greatsalve',1);b.put('lamp',42,12);
  b.sign('orchard_gate',48,14);b.put('lamp',49,19);b.sign('orchard_scarecrow',27,19,'scarecrow');b.put('hay',23,24,31,20);b.put('crate',27,24);b.put('scarecrow',19,27,34,16);
  b.hold(15,15,23,14);b.npc('tamsin',30,12,'down');b.trigger('orchard_rows',22,18,7,3);
  b.ell('*',4,13,3,2.6,true);b.put('statue',3,11);b.put('barrel',2,13,2,14);b.put('stump',6,12);b.chest(5,11,'moonberry',2);                // the bee garden over the race
  b.path(',',2,[28,31],[31,32],[34,31]);b.chest(35,31,'seed_gourd',4);b.put('boat',43,29);b.put('reeds',37,27,46,28,38,32);
  b.path(',',2,[13,24],[14,29],[13,31]);b.ell('*',13,31,2,1.2,true);b.chest(14,30,'stew',1);
  b.foe(23,19,'scarecrow');b.foe(19,23,'slime','slime');b.foe(31,23,'scarecrow','slime');
  b.mottle();b.plant(['maple','birch','oak','maple','birch'],2,.3);b.scatter(['bush','stump','rock'],14);b.scatter(['mushroom','fern','reeds'],30);b.done();

  b=room('cider_barn','The Cider Barn',18,13,'f',8,.25,'garden');
  b.put('hay',1,2,2,2,1,3,4,2);b.put('shelf',5,2);b.row('barrel',8,2,4);b.col('barrel',16,2,4);b.put('barrel',15,2,15,3);b.put('window',3,1,7,1,13,1);
  b.put('ciderpress',5,5);b.sign('cider_barn_press',5,6,null);b.put('crate',4,6,7,5);b.trigger('cider_barn_press',4,7,5,1);                       // the great press
  b.put('table',11,6);b.sign('cider_barn_ledger',11,6,null);b.put('chair',11,7,13,6);b.put('candle',10,6);
  b.fill('W',12,9,1,3);b.fill('W',13,9,2,1);b.put('barrel',16,8);b.chest(14,11,'stew',2);b.put('hay',13,10);                                // snug behind the casks
  b.put('cart',1,9);b.put('pot',1,11,2,11);b.put('hay',4,11,5,11);b.sign('cider_barn_cask',16,7,'barrel');b.put('plant',10,11);b.chest(2,3,'seed_moonberry',3);b.done();

  // ---------------------------------------------------------------- the old post road
  b=build('old_road','The Old Post Road','woods','woods',.4,60,34,'.');
  b.path('w',3,[31,0],[34,8],[31,16],[32,24],[29,33]);
  b.ell(',',53,24,5.4,4.6,true);b.ell('.',18,11,4,2.4,true);b.ell('*',8,26,4,2.6,true);
  b.path('p',3,[0,15],[6,15],[12,9],[20,8],[25,14],[21,21],[28,27],[37,27],[43,21],[42,12],[47,6],[54,9],[53,15],[52,19]);
  b.path(',',2,[26,14],[34,13],[42,14]);b.path(',',2,[7,16],[5,21],[8,26],[15,27],[21,22]);b.path(',',2,[48,5],[41,4],[37,5]);
  b.swap('p',':',(x,y)=>noise(x,y,11,3)>.58);                                                                            // cobbles worn through to dirt
  b.fill('B',35,16,7,6);b.fill('b',36,17,5,4);b.fill('b',38,21,2);b.fill('.',41,17,1,2);b.hold(34,15,9,11);                // roofless post-house
  b.put('table',36,17);b.sign('old_road_posthouse',36,17,null);b.put('fireplace',38,17);b.m.props[b.m.props.length-1].lit=false;b.put('crate',36,20,36,19);b.put('letters',37,20);b.chest(40,19,'greatsalve',1);
  b.put('cart',16,11);b.sign('old_road_coach',17,11,null);b.put('crate',15,13,19,12);b.put('barrel',20,11);b.put('pot',18,13);b.chest(14,12,'tonic',1); // the coach that never arrived
  b.sign('old_road_mile1',4,12,'pillar');b.sign('old_road_mile2',27,11,'pillar');b.sign('old_road_mile3',50,10,'pillar');b.put('lamp',9,14,30,24,41,24,56,12);
  b.put('campfire',8,25);b.put('log',6,28);b.put('stump',10,24);b.chest(5,25,'seed_emberroot',5);b.put('mushroom',10,27,7,24,11,25);
  b.ell(',',36,5,2.6,1.6,true);b.put('statue',36,4);b.chest(38,4,'ironore',1);b.put('candle',35,5);                       // a wayside saint nobody visits
  b.npc('stagmaw',52,24,'down',{unless:'stagmaw_down'});b.trigger('old_road_stagmaw',48,18,9,1);
  b.put('pillar',49,22,57,22,50,27,56,27);b.put('statue',53,28);b.put('deadtree',47,25,58,25);b.chest(54,26,'greatsalve',2);b.put('stump',51,21);b.put('log',54,21);
  b.foe(23,19,'scarecrow');b.foe(14,27,'sporecap','sporecap');b.foe(35,28,'wolf','wolf');b.foe(44,17,'scarecrow','thornling');b.foe(50,7,'wolf','scarecrow');
  b.mottle();b.plant(['oak','deadtree','pine','maple','oak','birch','pine'],3,.62);b.scatter(['bush','stump','rock'],18);b.scatter(['fern','fern','mushroom','reeds'],70);b.done();

  // ---------------------------------------------------------------- lakeshore
  b=build('lakeshore','Stillwater Shore','marsh','marsh',.2,58,40,'w');
  b.ell('.',25,6,14,4.6);b.path('s',6,[14,8],[8,15],[8,24],[15,31]);b.path('s',6,[36,7],[45,11],[49,18],[46,29]);b.path('s',3,[15,31],[24,34],[34,34],[45,30]); // a ring of sand
  b.ell('.',7,17,2.4,3);b.ell('.',46,12,3,2);b.ell('.',27,20,5.4,3.4);b.ell('s',27,22,5,2);
  b.path(':',3,[25,0],[25,4]);b.path(':',2,[25,4],[20,7],[14,9]);b.path(':',2,[25,5],[33,7],[38,8]);b.path('d',2,[26,9],[27,17]);b.path('d',2,[33,21],[38,22],[46,20]);
  b.fill('d',44,22,9);b.fill('d',42,23,13,2);b.fill('d',43,25,11);b.fill('d',45,26,8);b.hold(42,21,13,7);b.fill('S',48,23);                        // the ferry, run aground
  b.row('fence_h',45,22,3);b.row('fence_h',49,22,3);b.put('pillar',45,24);b.put('banner',46,23);b.sign('lakeshore_deck',52,24,'barrel');b.put('crate',44,25,51,26);b.trigger('lakeshore_deck',47,24,3,2);
  b.npc('oswin',47,16,'down');b.put('campfire',49,16);b.put('log',46,14);b.put('boat',41,12);b.put('barrel',51,17);b.put('hay',50,14);b.put('lamp',40,9);
  b.sign('lakeshore_board',22,3);b.put('lamp',28,3,12,30);b.sign('lakeshore_isle',27,19,'statue');b.put('candle',26,19,28,19);b.chest(30,20,'greatsalve',1);b.put('birch',24,21,23,19);b.put('maple',31,18);
  b.path('d',2,[7,26],[3,31],[4,37]);b.sign('lakeshore_pier',5,38,'crate');b.put('boat',1,35);b.chest(4,38,'tonic',2);                                // the broken pier
  b.put('boat',9,14,33,35);b.put('boulder',10,28,47,30);b.put('rock',20,35,28,33,50,20,6,21);b.chest(46,33,'moonberry',2);b.ell('s',47,32,3,2);
  b.ell('.',13,3,4,2.6);b.path('.',2,[17,6],[14,3]);b.put('statue',12,3);b.chest(13,3,'ironore',1);
  b.foe(9,20,'crab','slime');b.foe(16,31,'crab','crab');b.foe(45,11,'crab');b.foe(28,22,'wisp');b.foe(44,30,'wisp','crab');
  b.mottle();b.plant(['birch','maple','oak','deadtree','birch'],0,.5,'.,*');b.scatter(['reeds','reeds','fern'],46,'.,s');b.scatter(['rock','stump','bush'],10,'.,s');b.done();

  // tilted hold: every four paces the whole room drops a step
  b=build('ferry','The Beached Ferry','marsh','indoor',.45,21,15,'W',true);
  for(let x=1;x<20;x++)b.fill('f',x,2+(x-1>>2),1,7);
  for(let x=11;x<20;x++)b.fill('w',x,6+(x-1>>2),1,3);b.path('f',1,[10,9],[13,10],[16,11],[18,11]);b.fill('f',18,12);b.fill('S',2,1);
  b.put('crate',4,2,5,3,8,3,1,8);b.put('barrel',6,3,4,8,3,8);b.put('bed',1,4);b.sign('ferry_bunk',1,5,null);b.put('table',6,6);b.sign('ferry_log',6,6,null);b.put('chair',5,6);b.put('candle',8,6);
  b.put('shelf',9,4);b.put('window',7,2,11,3,15,4);b.put('barrel',12,4,13,5,16,5);b.put('crate',17,6,19,7);b.put('boat',14,7);b.sign('ferry_wheel',18,7,'shipwheel');b.trigger('ferry_hold',10,4,1,6);
  b.put('reeds',12,8,15,9,19,10);b.chest(2,8,'tonic',1);b.chest(19,8,'greatsalve',1);b.chest(18,12,'moonberry',1);b.done();

  // ---------------------------------------------------------------- high meadow: flowers combed by wind, and the lake far below the cliff
  b=build('high_meadow','The High Meadow','village','village',.05,56,43,'.');
  b.fill('w',0,33,56,10);b.fill('K',0,31,56,2);b.fill('K',0,0,56,4);b.ell('K',7,4,9,4);b.ell('K',34,3,5,3);
  for(const [x,y,rx,ry] of [[8,38,4,2],[21,40,3,1.4],[33,37,5,2],[48,39,4,2.2]])b.ell('.',x,y,rx,ry);                          // islands in the lake below
  b.put('cottage',31,36);b.put('lamp',36,37,9,38,47,40);b.put('maple',7,39,49,39,21,40,50,40);b.put('birch',6,38,46,39,34,39,22,41);b.put('pine',10,38,48,38);b.put('boat',26,38,14,36,41,40);
  b.path('w',3,[27,3],[27,9],[29,16]);b.ell('w',28,19,7.5,4);b.path('w',3,[27,22],[24,28],[25,34]);                              // falls, tarn, brook, and falls again
  b.fill('K',40,4,1,8);b.fill('K',40,11,16);b.fill('S',46,11,2);b.hold(41,8,14,3);                                             // mill terrace
  b.path(':',3,[0,19],[5,19]);b.path(':',2,[5,19],[11,17],[18,12],[27,11],[37,14],[45,18],[42,24],[33,26],[24,26],[16,24],[9,22],[7,19]);
  b.path(':',2,[46,7],[46,12],[45,18]);b.path('d',2,[19,18],[26,18]);
  b.unlit('windmill',44,3);b.put('hay',42,8,43,8);b.put('cart',50,8);b.put('barrel',49,6,50,6);b.row('fence_h',51,10,3);b.row('fence_h',41,10,3);b.put('lamp',49,9,3,16);
  b.ell('*',12,28,6,2.4,true);b.path(':',2,[13,24],[12,27]);b.put('maple',5,27);b.sign('high_meadow_view',12,30,'log');b.put('lamp',16,29);b.put('candle',9,30);b.hold(6,25,13,6);b.put('fence_h',7,30,8,30,15,30,17,30); // the view
  b.ell('*',45,27,5.5,3,true);b.put('pillar',41,26,43,24,47,24,49,26,42,29,48,29);b.put('banner',42,25,45,24,48,25);b.sign('high_meadow_stones',45,27,'statue');b.trigger('high_meadow_wind',42,26,7,3); // the singing stones
  b.sign('high_meadow_post',6,16);b.sign('high_meadow_tarn',19,20,'log');b.put('boat',28,20);b.put('reeds',21,16,35,17,34,21,24,22);
  b.path(',',2,[22,12],[21,8],[20,6]);b.ell('.',20,6,3.4,2,true);b.put('statue',19,5);b.chest(21,6,'greatsalve',1);                             // hollow beside the falls
  b.chest(53,8,'tonic',1);b.path(',',2,[48,20],[52,23],[52,28]);b.chest(52,28,'seed_moonberry',4);b.chest(32,29,'gourd',2);b.put('stump',34,29);
  b.put('scarecrow',12,21);b.put('hay',16,20,36,24,37,20);b.row('fence_h',14,15,3);b.put('boulder',33,14);
  b.foe(16,21,'slime','slime');b.foe(39,20,'wolf');b.foe(33,24,'wolf','slime');b.foe(18,15,'slime');
  b.swap('.','*',(x,y)=>Math.sin(x*.33+y*.75+noise(x,y,5,6)*5)>.55);b.swap('.',',',(x,y)=>Math.sin(x*.33+y*.75+noise(x,y,5,6)*5)<-.35);
  b.plant(['pine','birch','maple','pine','oak'],1,.2);b.scatter(['rock','bush'],14);b.scatter(['fern','reeds'],16);b.done();

  b=room('windmill','The Stopped Mill',16,14,'f',7,.3);
  b.put('window',2,1,8,1,12,1);b.put('shelf',1,2);b.put('barrel',3,2,4,2);b.put('stove',9,2);b.put('counter',10,2);b.put('bed',14,2);b.put('candle',13,2);b.put('crate',6,2);
  b.put('pillar',7,4);b.put('millstone',6,5);b.put('minecart',5,5);b.sign('windmill_stone',7,6,null);b.trigger('windmill_gears',5,7,4,1);b.put('anvil',10,5);b.put('pillar',11,5);b.sign('windmill_gear',10,5,null); // shaft, millstone, gearbox
  b.put('table',2,6);b.sign('windmill_table',2,6,null);b.put('chair',2,7,1,6);b.npc('della',4,8,'right');
  b.put('hay',1,10,1,11,1,12);b.put('pot',14,12,13,12,14,11);b.put('crate',12,8,13,8,14,8);b.put('barrel',14,7);b.fill('W',9,10,1,3);b.fill('W',10,10,2,1);b.chest(10,12,'tonic',1);b.put('rug',11,6);b.chest(1,4,'seed_gourd',3);b.done();

  // ---------------------------------------------------------------- the glass cave
  b=build('glass_cave','The Glass Cave','cave','cave',.6,46,36,'X',true);
  b.ell('c',23,18,17,11);b.ell('X',23,18,11,7);b.ell('c',23,18,7,4.2);                                                 // a ring of tunnel round a glass heart
  b.path('c',3,[23,33],[21,30],[23,27]);b.fill('c',22,32,2,4);b.fill('S',22,35,2);b.path('c',2,[23,8],[25,11],[23,14]);
  b.ell('c',5,9,3.4,2.6);b.path('c',2,[6,10],[10,13]);b.ell('c',40,7,3.4,2.6);b.path('c',2,[39,8],[35,12]);b.ell('c',40,30,3.6,2.4);b.path('c',2,[38,29],[34,27],[32,26]);
  b.ell('w',8,20,1.3,3);b.ell('i',37,18,2.6,5);b.ell('i',22,28,4,1.6);b.ell('i',23,18,4,2.2);b.ell('w',29,7.5,3,.9);
  b.put('crystal',17,17,29,17,18,20,28,20,19,15,27,15);b.sign('glass_cave_heart',23,17,'statue');b.trigger('glass_cave_heart',21,18,5,2);
  b.sign('glass_cave_wall',20,24,'crystal');b.sign('glass_cave_camp',5,8,'crate');b.put('minecart',7,8);b.put('lamp',24,32,9,14,34,10);b.put('campfire',4,10);b.put('statue',41,29);
  b.chest(6,11,'ironore',2);b.chest(41,6,'greatsalve',1);b.chest(42,30,'moonberry',2);b.chest(26,19,'tonic',2);
  b.foe(12,14,'glassback');b.foe(34,24,'glassback','bat');b.foe(17,8,'bat','bat');b.foe(13,25,'glassback');
  b.trim(['crystal','stalagmite','crystal','rock'],.4,'ci','X');b.scatter(['crystal','stalagmite','crystal'],22,'c');b.done();

  // ---------------------------------------------------------------- the blind observatory: a round tower room, snow all about it
  b=build('observatory','The Blind Observatory','snow','indoor',.35,25,20,'n',true);
  b.disc('B',12,9,10.6,8.8);b.disc('b',12,9.5,8.6,6.9);b.fill('B',10,16,5,4);b.fill('b',12,15,1,5);b.fill('S',12,19);
  b.ell('n',17.5,6,2.6,1.8);b.put('stump',19,7);b.put('rock',17,5);                                                       // where the dome has come down
  b.fill('r',10,8,5,4);b.put('telescope',11,7);b.sign('observatory_lens',12,8,null);b.put('pillar',10,7,14,7);b.trigger('observatory_lens',11,9,3,2);
  b.put('bookshelf',8,4,13,3);b.put('table',5,8);b.sign('observatory_charts',5,8,null);b.put('chair',7,8);b.put('bed',4,10);b.sign('observatory_wall',11,3,'statue');b.put('brazier',7,13,17,13);
  b.npc('quill',9,11,'right');b.put('barrel',18,12);b.put('crate',19,11);b.put('banner',10,3);b.chest(19,9,'greatsalve',1);b.chest(6,12,'tonic',1);b.foe(16,9,'moth','moth');
  b.put('snowpine',1,3,0,8,1,14,4,18,7,19,17,18,21,17,24,13,23,8,24,4,22,1,2,18,20,19,3,0);b.done();

  // ---------------------------------------------------------------- the winter garden
  b=build('greenhouse','The Winter Garden','garden','citadel',.2,48,34,'B',true);
  b.fill('.',2,3,43,28);b.ell('w',23,16,7.5,5);                                                                         // a moat round the great tree
  b.path('b',3,[45,16],[2,16]);b.path('b',3,[23,4],[23,30]);b.fill('b',45,15,3,3);b.fill('S',47,15,1,3);b.ell(',',23,16,4.6,2.8,true);b.path('b',2,[8,16],[9,8],[23,6],[37,8],[38,16],[37,25],[23,28],[9,25],[8,16]);
  b.put('giantoak',22,15);b.sign('greenhouse_tree',23,16,null);b.trigger('greenhouse_heart',20,17,7,2);
  b.col('pillar',4,6,3,8);b.col('pillar',42,6,3,8);b.put('pillar',17,4,29,4,17,29,29,29);b.put('brazier',21,4,25,4,42,13,42,19);b.put('statue',20,30,26,30,23,4);b.put('well',22,29);
  b.fill('o',11,20,6,2);b.fill('o',11,23,6,2);b.hold(10,19,8,7);b.sign('greenhouse_beds',18,21);b.put('scarecrow',10,22);b.put('crate',9,20);     // kitchen beds
  b.ell('w',33,22,3.6,1.8);b.put('reeds',30,21,36,23,33,24);b.put('log',31,25);                                          // lily pool
  b.row('bush',12,10,7);b.put('bush',12,11,18,11,12,12,13,12,14,12,16,12,17,12,18,12);b.chest(17,11,'greatsalve',1);b.hold(12,11,7,3);b.put('candle',13,11);  // hedge room, way in from the south
  b.ell('*',32,11,5,2.4,true);b.put('log',30,11);b.sign('greenhouse_bench',31,11,null);b.put('candle',29,11);
  b.path(',',2,[37,25],[41,27],[42,28]);b.chest(43,28,'moonberry',3);b.path(',',2,[9,8],[5,5],[3,4]);b.chest(3,4,'tonic',2);b.path(',',2,[9,25],[5,27],[4,28]);b.chest(3,28,'stew',2);
  b.foe(12,16,'moth');b.foe(32,8,'moth','thornling');b.foe(36,20,'moth','moth');b.foe(23,25,'thornling','moth');
  b.mottle();b.plant(['oak','birch','maple','oak','pine'],0,.36,'.,*');b.scatter(['plant','bush','plant'],16,'.,*');b.scatter(['fern','fern','mushroom','reeds'],60);b.done();

  // ---------------------------------------------------------------- lived in: small scenes for the player to examine
  // Set down after the woods have grown, so nothing else moves. 'prop x y'; prop! = unlit. Low growth underneath is cleared.
  function dress(id,...scenes){
    const m=out[id];
    for(const s of scenes.join().split(',')){
      const [p,x,y]=s.split(' '),q={id:p.replace('!',''),x:+x,y:+y,...(p.endsWith('!')&&{lit:false})},[W,H]=SIZE[q.id]||[1,1];
      m.props=m.props.filter(o=>!(/^(fern|reeds|mushroom)$/.test(o.id)&&o.x>=q.x&&o.x<q.x+W&&o.y>=q.y&&o.y<q.y+H));m.props.push(q);
    }
  }
  dress('home',
    'crate 8 3,pot 1 4', // a suitcase never quite unpacked
    'stump 3 4,log 3 9,window 11 1', // stool by the fire, firewood by the door
    'scarecrow 12 7,crate 10 9'); // a second scarecrow, begun
  dress('rowan_house',
    'chair 5 4,chair 9 4', // two chairs at the fire, one of them dusty
    'crate 8 9,pot 1 7,lamp! 4 9,barrel 10 9'); // a lantern on its post, brought indoors
  dress('shop',
    'scarecrow 15 7,crate 14 9', // the coat for sale, and who is wearing it
    'barrel 3 9,crate 2 9,stump 10 8');
  dress('inn',
    'pot 1 4,crate 2 4,pot 7 4', // the kitchen side of the bar
    'log 12 5,pot 16 4,stump 6 10,crate 5 12,window 16 1');
  dress('smithy',
    'barrel 8 5,crate 12 9,lamp! 3 9,lamp! 5 9', // lamps in for repair
    'cart 10 9,pot 1 7,stump 9 9'); // a cart waiting on its wheel
  dress('chapel',
    'candle 1 4,candle 13 4,pot 1 10,barrel 13 8,candle 13 9,crate 11 12,chair 3 12');
  dress('hollow_oak',
    'bed 9 6,candle 11 4', // a bed made up with moss
    'crate 3 8,pot 3 5,barrel 9 9');
  dress('lamphouse',
    'lamp! 5 9', // a lamp nobody came back to light
    'crate 4 9,pot 2 9,stump 1 4,barrel 11 9');
  dress('cider_barn',
    'scarecrow 1 5,crate 13 3,pot 12 3,crate 12 2,crate 13 2,crate 14 2', // the spare scarecrow
    'log 3 8,stump 7 9,lamp! 11 11');
  dress('ferry',
    'pot 1 2,crate 1 3,crate 1 6', // a ferryman's shelf
    'log 5 9,pot 15 6,window 4 2');
  dress('windmill',
    'cart 4 10,hay 2 10,barrel 5 12,crate 4 12', // the last sacks to go out
    'candle 1 5,stump 7 9');
  dress('observatory',
    'table 14 12,chair 13 12,candle 16 12', // thirty years of notes on a sky that is not there
    'bookshelf 16 4,pot 7 14,crate 6 14,stump 6 10,lamp! 9 15,barrel 15 15');
  dress('throne',
    'lamp 4 6,lamp 4 10,lamp 4 13,lamp 20 6,lamp 20 10,lamp 20 13', // the king's own lamps; the last scene puts them out
    'bed 5 22,chair 6 23,pot 7 23', // where he really slept
    'table 17 23,chair 16 23,pot 19 23'); // one place laid
  dress('citadel_hall',
    'scarecrow 32 13,barrel 26 14,crate 26 8,shelf 27 15', // armoury: a dummy to practise on
    'bed 29 20,bed 31 20,crate 30 20,stump 27 26,pot 26 27', // barracks: four beds
    'table 4 22,chair 6 22,pot 7 14,crate 6 14', // the porter's lodge
    'rock 13 13,rock 22 27,lamp! 13 25,lamp! 22 6');
  dress('citadel_library',
    'minecart 8 8,crate 10 13', // the book trolley
    'table 4 13,chair 6 13,pot 10 19,crate 21 19,crate 22 19,lamp! 25 19,stump 2 5');
  dress('sunken_shrine',
    'boat 10 32,crate 19 32,barrel 20 32', // somebody rowed in, and left on foot
    'pot 9 18,pot 21 18,candle 10 18,candle 20 18,log 5 28,crate 25 27');
  dress('deep_forge',
    'barrel 12 23,pot 18 23,table 11 28,chair 13 28,crate 13 24', // the forge crew's supper
    'minecart 12 26,lamp! 10 28');
  dress('hearthgarden',
    'log 5 6,stump 7 6,log 5 7', // where the firewood is split
    'table 17 21,chair 16 21,chair 19 21,pot 20 21', // tea under the trees
    'stump 26 21,pot 27 21', // somebody fishes here
    'scarecrow 20 5,hay 21 5,scarecrow 22 5', // two scarecrows, sharing a bale
    'pot 6 12,pot 7 12,pot 8 12', // pots in order of size
    'fence_h 33 19,log 34 19,crate 36 19'); // a fence, half mended
  dress('village',
    'stump 34 8,rock 35 8,rock 36 8,rock 37 8,crate 38 8', // the finish line of a children's game
    'crate 29 24,crate 30 24,hay 31 24,pot 32 24', // market goods nobody came back for
    'cart 15 21,rock 17 21,barrel 15 22', // the cart that lost a wheel
    'table 18 26,chair 17 26,chair 20 26', // the inn's outdoor table
    'boat 39 25,barrel 41 25,crate 41 26', // a boat hauled out for tarring
    'hay 8 30,log 9 30,hay 11 30', // seats for a story
    'cart 33 5,crate 35 5', // packed for the pass, never sent
    'plant 18 12,pot 19 12,plant 20 12', // a kitchen bed, still tended
    'table 39 20,anvil 41 20'); // the bridge builder's bench
  dress('whisperwood',
    'campfire! 26 15,log 27 15,pot 29 15', // a cold camp
    'candle 25 26,rock 26 26,candle 27 26', // a small grave
    'fence_h 37 17,fence_h 38 17,crate 39 17', // a hide for watching owls
    'lamp! 28 7,crate 29 7', // a waylight run dry
    'log 5 28,stump 7 28', // the woodcutter stopped halfway
    'stump 26 19,pot 27 19,stump 28 19'); // a den with a front door
  dress('deepgrove',
    'pot 11 6,pot 12 6,candle 13 6', // offerings
    'stump 7 20,stump 9 20,campfire! 8 21', // seats for three
    'cart 24 27'); // a cart the roots have hold of
  dress('marsh',
    'crate 19 10,barrel 20 10', // caught by the last flood
    'fence_h 8 19,fence_h 9 19,fence_h 10 19,pot 8 20', // net rack
    'lamp! 30 18,lamp! 32 18,lamp! 34 18', // three lanterns, all out
    'campfire! 21 31,log 22 31,pot 24 31', // a wet camp
    'candle 36 8,candle 37 8,pot 38 8', // somebody still says prayers here
    'table 11 27,crate 13 27', // gutting table
    'stump 7 7,crate 8 7'); // a lookout's seat
  dress('pass',
    'cart 15 29,rock 17 29,crate 15 30', // the cart that lost a wheel on the hill
    'table 25 15,chair 27 15,crate 24 15,barrel 28 15', // the miners' dinner table
    'pot 17 6,pot 18 6,pot 19 6,plant 20 6', // the lamphouse's pots, set out by size
    'fence_h 32 25,fence_h 33 25,stump 34 25', // the end of the wall
    'crate 12 24,pot 13 24'); // a camp's stores
  dress('frostpeak',
    'campfire! 24 14,log 25 14,crate 27 14', // a fire that did not last the night
    'cart 23 27,hay 25 27', // a sledge, more or less
    'stump 31 15,barrel 32 15,pot 33 15', // ice fisher's seat
    'lamp! 12 7,lamp! 13 7,candle 14 7,pot 15 7', // lamps left for the king to light
    'rock 11 14,rock 13 14,rock 15 14,candle 12 14', // a row of stones, one still visited
    'fence_h 7 28,fence_h 8 28,stump 9 28'); // windbreak
  dress('mine1',
    'table 9 20,chair 8 20,barrel 11 20', // where the shift ate
    'rock 21 23,rock 22 23,crate 23 23', // sorted ore
    'campfire! 18 15,log 19 15,pot 21 15', // a cold brew-up
    'barrel 28 7,pot 29 7,lamp! 30 7', // lamp oil
    'bed 5 10,crate 6 10'); // a night watchman's bed
  dress('mine2',
    'bed 5 6,candle 6 6,pot 7 6', // somebody slept down here
    'anvil 8 15,crate 9 15', // pick sharpener's pitch
    'log 21 24,rock 23 24', // a pit prop, down
    'lamp! 31 6,barrel 32 6', // the last lamp of the shift
    'table 29 25,chair 31 25'); // a hand of cards, dealt
  dress('hollow',
    'lamp! 10 27,lamp! 11 27,lamp! 12 27', // those who came before
    'bed 24 22,chair 25 23', // a bed
    'table 10 23,chair 12 23,crate 20 26'); // a table laid for one, and what they carried
  dress('dream',
    'hay 8 22,pot 9 22,hay 10 22', // seats for the feast
    'crate 19 13,barrel 20 13,pot 21 13', // tomorrow's lamp oil
    'table 19 12,chair 21 12', // a table carried out
    'stump 7 12,rock 8 12,rock 9 12,rock 10 12'); // a game with stones
  dress('orchard',
    'barrel 18 11,crate 19 11,crate 20 11,barrel 21 11', // today's picking
    'log 36 22,pot 38 22', // lunch stop
    'cart 18 17,hay 20 17', // the cart that never got to the barn
    'pot 40 9,pot 41 9,pot 42 9,pot 43 9', // a row somebody arranged
    'stump 45 25,pot 46 25', // fishing seat
    'table 28 28,chair 27 28,chair 30 28', // table for two at the end of the row
    'barrel 5 9,barrel 7 9,crate 8 9', // more hives
    'fence_h 42 23,log 43 23,crate 45 23'); // a fence, half mended
  dress('old_road',
    'cart 34 24,rock 36 24,barrel 34 25', // broken axle
    'campfire! 37 22,log 38 22,crate 40 22', // a cold camp outside a warm-looking ruin
    'scarecrow 44 14,crate 45 14', // a sentry made of straw
    'pot 14 14,candle 15 14,pot 16 14', // flowers for the coach
    'lamp! 50 15,rock 51 15', // the last lamp on the road
    'barrel 6 22,crate 7 22,crate 6 23', // toll goods
    'log 25 9'); // rest here, says nobody
  dress('lakeshore',
    'fence_h 7 23,fence_h 8 23,fence_h 9 23,crate 7 24', // nets, drying since autumn
    'rock 35 32,rock 36 32,rock 37 32,pot 38 32', // a sandcastle's walls
    'campfire! 11 11,log 12 11,pot 14 11', // a cold camp
    'table 38 10,chair 40 10,barrel 41 10', // the fish seller's table
    'crate 19 33,barrel 21 34,log 22 33', // wreckage, sorted
    'pot 46 18,pot 47 18', // Oswin's kettle collection
    'stump 14 5,candle 15 5'); // a seat that faces the water
  dress('high_meadow',
    'log 32 8,pot 34 8,crate 35 8', // a picnic, packed in a hurry
    'fence_v 7 12,fence_h 8 12,fence_h 9 12,hay 8 13,hay 9 13', // lambing pen
    'cart 47 14,rock 49 14', // flour cart, one wheel short
    'rock 17 9,boulder 18 9,rock 20 9', // shepherd's cairn
    'barrel 48 19,barrel 50 19,barrel 52 19', // hives
    'scarecrow 36 23,scarecrow 38 23', // two scarecrows holding hands
    'fence_h 6 27,fence_h 7 27,log 9 27,fence_h 11 27', // a fence, half mended
    'pot 49 12,pot 50 12,pot 51 12'); // the miller's herbs
  dress('glass_cave',
    'table 7 13,candle 9 13', // the prospector's desk
    'anvil 34 12,crate 35 12', // glass cutter's pitch
    'lamp! 17 26,lamp! 18 26,pot 19 26', // lamps brought here to be filled
    'minecart 30 24,barrel 31 24', // the last load
    'bed 39 8,crate 40 8'); // a bed with a view of nothing else
  dress('greenhouse',
    'table 12 28,pot 14 28,pot 15 28,crate 11 28', // potting bench
    'barrel 31 5,pot 32 5,pot 33 5,plant 34 5', // seedlings
    'table 35 13,chair 34 13,chair 37 13', // tea for the king's gardener
    'cart 4 18,hay 6 18', // leaf mould
    'lamp! 32 26,crate 33 26,barrel 34 26'); // winter lamps

  // ---------------------------------------------------------------- passages
  link('hearthgarden',41,15,'right',3,'village',0,18,'left',3);
  link('hearthgarden',11,8,'up',1,'home',6,10,'down',1);
  link('village',11,13,'up',1,'rowan_house',7,10,'down',1);
  link('village',37,14,'up',1,'shop',8,10,'down',1);
  link('village',11,26,'up',1,'inn',9,13,'down',1);
  link('village',36,29,'up',1,'smithy',7,10,'down',1);
  link('village',24,8,'up',1,'chapel',7,13,'down',1);
  link('village',22,37,'down',3,'whisperwood',20,0,'up',3,'met_rowan','woods_locked');
  link('village',47,22,'right',3,'marsh',0,16,'left',3,'bridge_fixed','marsh_locked');
  link('village',30,0,'up',3,'pass',18,33,'down',3);
  link('whisperwood',36,29,'up',1,'hollow_oak',6,10,'down',1);
  link('whisperwood',0,30,'left',3,'deepgrove',31,26,'right',3);
  link('marsh',36,4,'up',3,'sunken_shrine',14,33,'down',3);
  link('pass',31,12,'up',1,'mine1',8,29,'down',2,'mine_open','mine_locked');
  link('pass',12,0,'up',3,'frostpeak',18,37,'down',3);
  link('pass',29,5,'up',1,'lamphouse',7,10,'down',1,'long_night_done','lamphouse_locked');
  link('mine1',28,2,'up',2,'mine2',6,2,'up',2);
  link('mine2',31,2,'up',2,'deep_forge',14,31,'down',3);
  link('frostpeak',20,6,'up',1,'citadel_hall',17,33,'down',2,'gate_open','citadel_locked');
  link('citadel_hall',0,18,'left',2,'citadel_library',29,10,'right',2);
  link('citadel_hall',17,3,'up',2,'throne',11,24,'down',3);
  link('throne',11,2,'up',3,'hollow',15,30,'down',3);
  link('hearthgarden',0,15,'left',3,'orchard',51,16,'right',3);
  link('orchard',32,10,'up',1,'cider_barn',8,12,'down',1);
  link('whisperwood',43,13,'right',3,'old_road',0,14,'left',3);
  link('marsh',20,35,'down',3,'lakeshore',24,0,'up',3);
  link('lakeshore',48,23,'up',1,'ferry',2,1,'up',1);
  link('pass',39,24,'right',3,'high_meadow',0,18,'left',3);
  link('high_meadow',46,6,'up',1,'windmill',7,13,'down',1);
  link('mine1',13,2,'up',2,'glass_cave',22,35,'down',2);
  link('frostpeak',28,4,'up',2,'observatory',12,19,'down',1);
  link('citadel_library',0,11,'left',2,'greenhouse',47,15,'right',3);
  return out;
})();
