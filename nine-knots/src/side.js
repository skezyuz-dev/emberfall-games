// SIDE: things to do between story events. Places itself through MOD.enter, so chapter files stay untouched.
// All progress sits in G.save.side = {fish:{id:n}, bag:{id:n}, thr:{id:1}, paid, meal, rank:{boss:{t,hurt,r}}, snap:{ch:json}, plus}.
const SIDE=(()=>{'use strict';
const HY='rowan',NO='wren',FIRST=['','ch1_low','orchard_gate','theatre_street','dye_gate','saltwick_return','quilt_gate','longsea_gate','loom_descent','highwater'];
const sd=()=>{const s=G.save.side&&typeof G.save.side==='object'?G.save.side:(G.save.side={});for(const k of['fish','bag','thr','rank','snap'])if(!s[k]||typeof s[k]!=='object')s[k]={};s.paid=s.paid||0;return s};
const count=()=>Object.keys(sd().thr).length;

/* ---------- finding a free spot. Reads the finished area, never its running state, so host and guest agree ---------- */
const box=p=>[p.x+p.solid[0],p.y+p.solid[1],p.solid[2],p.solid[3]],Z=12;
const flood=A=>{const S=(A.solids||[]).concat((A.props||[]).filter(p=>p.solid).map(box)),w=floor(A.w/Z),h=floor(A.h/Z),ok=(i,j)=>{const x=i*Z,y=j*Z;return x>12&&y>12&&x<A.w-12&&y<A.h-12&&!S.some(s=>x+9>s[0]&&x-9<s[0]+s[2]&&y+7>s[1]&&y-7<s[1]+s[3])},seen=new Uint8Array(w*h),q=[];
 const add=(i,j)=>{if(i>0&&j>0&&i<w&&j<h&&!seen[j*w+i]&&ok(i,j)){seen[j*w+i]=1;q.push([i,j])}};for(const s of Object.values(A.spawns||{}))for(const d of[0,1])add(round(s[0]/Z)+d,round(s[1]/Z));
 for(let n=0;n<q.length;n++){const[i,j]=q[n];add(i+1,j);add(i-1,j);add(i,j+1);add(i,j-1)}return q.filter(([i,j])=>seen[j*w+i-1]&&seen[j*w+i+1]&&seen[(j-1)*w+i]&&seen[(j+1)*w+i]).map(([i,j])=>[i*Z,j*Z])};
const cells={},free=A=>cells[A.id]||(cells[A.id]=flood(A));
// o.gap: distance to everything already there; o.quiet: not inside a story trigger
const spot=(A,seed,o={})=>{const sp=Object.values(A.spawns||{}),gap=o.gap||40,things=[...(A.props||[]),...(A.npcs||[]),...(A.posts||[]),...(o.also||[])];let best=null,bs=-1;
 for(const[x,y]of free(A)){let d=1e9;for(const s of sp)d=min(d,hypot(x-s[0],y-s[1]));if(d<60||d>420||(o.far||[]).some(p=>hypot(p.x-x,p.y-y)<(o.apart||220)))continue;if((A.exits||[]).some(e=>x>e.x-50&&x<e.x+e.w+50&&y>e.y-50&&y<e.y+e.h+50))continue;
  if(things.some(p=>abs(p.x-x)<gap&&abs(p.y-y)<gap*.8||p.solid&&p.y>y&&p.y-y<70&&abs(p.x-x)<30))continue;if(o.quiet&&(A.triggers||[]).some(q=>q.w<A.w*.5&&x>q.x-20&&x<q.x+q.w+20&&y>q.y-20&&y<q.y+q.h+20))continue;
  const s=hash(x,y,seed)+min(d,260)/400;if(s>bs){bs=s;best=[x,y]}}return best};
/* no kettles or loose threads in a chase or a boss room */const NOT=['saltwick_pier','loom_arena','theatre_stage','orchard_nest','dye_hall'];
const areasOf=ch=>Object.keys(AREAS).filter(id=>{const A=AREAS[id];A.id=id;return A.ch===ch&&!A.noSide&&!NOT.includes(id)&&!/^(mem_|side_)/.test(id)&&A.w*A.h>=480*400&&Object.keys(A.spawns||{}).length>1});

/* ================= FISHING =================
 The needle caster walks the plank and drops the needle; the other one hauls the thread. When a catch pulls: stop hauling, and walk the way it runs. */
const R6=k=>P[k],CATCH={
 button:{n:'Coat Button',d:'Off a very large coat. Nobody has asked for it back.',y:[215,236],v:14,s:.5,c:5,at:[1,5,6,7,9]},
 boot:{n:'Left Boot',d:'Somebody, somewhere, is hopping.',y:[222,238],v:7,s:1.1,c:4,at:[1,3,4,7,9]},
 sardine:{n:'Knitted Sardine',d:'Somebody worried it would be cold.',y:[128,170],v:46,s:.7,f:1,at:[1,2,5,6,7,9]},
 eel:{n:'Dye Eel',d:"It's a different colour when you look away.",y:[150,215],v:58,s:1.3,f:1,at:[2,3,4,9]},
 crab:{n:'Singing Crab',d:'A baritone. He only knows one song.',y:[236,240],v:20,s:1,at:[1,3,5,7,9]},
 teacup:{n:'Teacup Octopus',d:'Eight arms, and only one cup.',y:[190,228],v:18,s:1.1,f:1,at:[1,2,3,5,6,9]},
 umbrella:{n:'Umbrella Ray',d:'Opens indoors. Bad luck for everyone.',y:[140,190],v:34,s:1.4,at:[3,4,5,7,9]},
 watch:{n:'Pocket Snail',d:'Four minutes late, always, and sorry.',y:[238,241],v:5,s:.6,c:6,at:[3,4,5,7]},
 sock:{n:'Sock Eel',d:'There are always two until you wash them.',y:[135,200],v:50,s:.9,at:[2,4,5,6]},
 lamp:{n:'Lamp Angler',d:'Left the light on for you.',y:[205,232],v:22,s:1.6,f:1,at:[3,5,6,7,9]},
 bottle:{n:'Bottled Shrimp',d:"He's read the letter. He won't say.",y:[125,150],v:16,s:.6,f:1,at:[1,2,5,7,9]},
 key:{n:'Key Pike',d:'Opens one door. Not saying which.',y:[145,205],v:78,s:1.5,f:1,at:[3,4,6,7]},
 flounder:{n:'Patchwork Flounder',d:'Both sides are the good side.',y:[230,239],v:26,s:1.2,f:1,at:[2,4,6,9]},
 moon:{n:'Button Carp',d:'The moon is missing one of these.',y:[165,215],v:40,s:2,c:20,rare:1,at:[1,2,3,4,5,6,7,9]}},CID=Object.keys(CATCH);
const el=(x,y,a,b)=>g=>disc(g,x,y,a,b,'#fff'),pl=(...p)=>g=>poly(g,p,'#fff'),many=(...f)=>g=>f.forEach(q=>q(g)),band=(k,n)=>(x,y)=>((x+y*.3)/k|0)%n;
const eye=(g,x,y,r=2)=>{disc(g,x,y,r+1,r+1,P.ink);disc(g,x,y,r,r,P.cream[5]||P.cream[4]);rect(g,x-1,y-1,2,2,P.ink)};
// every picture is 40x30 and looks left
const ART={
 button:[[{m:el(20,15,11,11),r:'rust',b:4},{m:el(20,15,7,7),r:'rust',l:-.18,b:2}],g=>{for(const[a,b]of[[-3,-3],[2,-3],[-3,2],[2,2]])rect(g,20+a,15+b,2,2,P.ink);line(g,18,13,23,18,P.cream[3])}],
 boot:[[{m:pl([17,3],[28,3],[28,26],[8,26],[7,20],[17,16]),r:'wood',b:6},{m:g=>rect(g,7,24,22,3,'#fff'),r:'stone',l:-.2,b:2},{m:g=>rect(g,16,2,13,4,'#fff'),r:'gold',b:2}],g=>{for(let i=0;i<4;i++)line(g,16,9+i*3,20,8+i*3,P.cream[4])}],
 sardine:[[{m:pl([28,15],[37,8],[35,15],[37,22]),r:'night',b:3},{m:el(19,15,13,7),r:'night',b:5},{m:g=>rect(g,14,8,13,15,'#fff'),r:'teal',f:(x,y)=>(y>>1)%2?.12:-.08,b:5}],g=>{eye(g,10,14,1);for(let y=10;y<21;y+=3)for(let x=15;x<26;x+=4)px(g,x+(y%2),y,P.cream[4])}],
 eel:[[{m:g=>{for(let i=0;i<34;i++)disc(g,4+i,15+sin(i*.33)*6,3.5-i*.05,4-i*.06,'#fff')},r:'teal',c:x=>[P.rust,P.gold,P.teal,P.plum][floor(x/5)%4],b:4}],g=>{eye(g,6,16,1);line(g,2,19,5,19,P.ink)}],
 crab:[[{m:many(el(8,11,5,5),el(32,11,5,5)),r:'rust',b:3},{m:el(20,19,12,8),r:'rust',b:5},{m:g=>{for(const s of[-1,1])for(let i=0;i<3;i++)line(g,20+s*10,20+i*2,20+s*(16+i),25+i,'#fff',2)},r:'rust',l:-.2,b:2}],g=>{rect(g,3,7,5,3,P.ink);rect(g,32,7,5,3,P.ink);eye(g,16,14,1);eye(g,24,14,1);disc(g,20,21,4,3,P.ink);rect(g,18,22,4,1,P.rust[3]);rect(g,14,9,12,2,P.ink);rect(g,16,4,8,5,P.ink)}],
 teacup:[[{m:g=>{for(let i=0;i<6;i++)for(let k=0;k<8;k++)disc(g,9+i*4.4+sin(k*.8+i)*2,20+k,1.6,1.5,'#fff')},r:'plum',b:2},{m:el(20,10,9,8),r:'plum',b:5},{m:pl([9,12],[31,12],[28,22],[12,22]),r:'cream',b:5}],g=>{eye(g,16,8,1);eye(g,24,8,1);rect(g,9,12,22,1,P.gold[3]);disc(g,20,17,3,2,P.teal[3]);rect(g,31,14,3,1,P.cream[3]);rect(g,33,14,1,4,P.cream[3])}],
 umbrella:[[{m:g=>{line(g,20,10,20,27,'#fff',2);line(g,20,27,25,27,'#fff',2);line(g,25,24,25,27,'#fff',2)},r:'wood',b:2},{m:g=>{disc(g,20,16,17,13,'#fff');g.clearRect(0,16,40,14);for(const x of[8,20,32])disc(g,x-1,16,6,3,'#fff')},r:'plum',c:x=>floor((x+4)/8)%2?P.plum:P.rust,b:6}],g=>{eye(g,13,11,1);eye(g,26,11,1)}],
 watch:[[{m:g=>{rect(g,6,24,28,3,'#fff');disc(g,8,20,3,6,'#fff')},r:'moss',b:3},{m:el(23,14,10,10),r:'gold',b:4},{m:el(23,14,7,7),r:'cream',b:3}],g=>{line(g,23,14,23,9,P.ink);line(g,23,14,27,15,P.ink);px(g,7,13,P.moss[4]);px(g,10,13,P.moss[4]);line(g,7,14,8,17,P.moss[4]);px(g,6,19,P.ink);rect(g,21,3,4,2,P.gold[4])}],
 sock:[[{m:g=>{for(let i=0;i<30;i++)disc(g,8+i,14+sin(i*.3)*5,4,4.5,'#fff')},r:'cream',c:x=>floor(x/4)%3===1?P.rust:floor(x/4)%3===2?P.moss:P.cream,b:4},{m:el(8,14,6,6),r:'cream',b:4}],g=>{eye(g,6,12,1);line(g,2,17,7,18,P.ink)}],
 lamp:[[{m:pl([28,16],[38,9],[36,16],[38,24]),r:'stone',b:3},{m:el(20,17,13,10),r:'stone',b:6}],g=>{eye(g,14,13,2);poly(g,[[7,19],[18,17],[16,24],[9,23]],P.ink);for(let i=0;i<4;i++)px(g,9+i*2,19,P.cream[4]);line(g,18,7,12,2,P.stone[4]);line(g,12,2,6,4,P.stone[4]);disc(g,5,6,3,3,P.gold[4]);disc(g,5,6,2,2,P.gold[5])}],
 bottle:[[{m:g=>{disc(g,22,16,13,8,'#fff');rect(g,4,13,8,6,'#fff')},r:'teal',l:.1,b:3},{m:el(23,16,8,4),r:'rust',l:.15,b:3},{m:g=>rect(g,2,13,4,6,'#fff'),r:'wood',b:2}],g=>{eye(g,18,15,1);line(g,14,9,28,9,P.teal[5]);line(g,17,18,30,20,P.rust[5]);rect(g,25,12,6,7,P.cream[4]);rect(g,26,14,4,1,P.wood[3]);rect(g,26,16,3,1,P.wood[3])}],
 key:[[{m:g=>{disc(g,31,15,7,7,'#fff');rect(g,4,13,22,5,'#fff');rect(g,8,17,3,6,'#fff');rect(g,14,17,3,4,'#fff')},r:'gold',b:3}],g=>{disc(g,32,15,3,3,P.ink);eye(g,8,13,1);line(g,2,17,6,17,P.ink)}],
 flounder:[[{m:pl([30,15],[38,9],[38,21]),r:'moss',b:3},{m:el(19,16,15,9),r:'cream',c:(x,y)=>[P.rust,P.moss,P.gold,P.plum,P.teal][(floor(x/8)+floor(y/8)*2)%5],b:6}],g=>{eye(g,9,12,1);eye(g,14,10,1);for(let x=6;x<33;x+=3){px(g,x,16,P.cream[4])}for(let y=9;y<24;y+=3){px(g,16,y,P.cream[4]);px(g,24,y,P.cream[4])}}],
 moon:[[{m:pl([30,15],[39,5],[36,15],[39,25]),r:'cream',l:-.1,b:4},{m:many(el(19,15,13,12),pl([14,4],[24,1],[26,6])),r:'cream',b:7},{m:el(22,15,7,7),r:'cream',l:-.2,b:2}],g=>{for(const[a,b]of[[-3,-3],[2,-3],[-3,2],[2,2]])rect(g,22+a,15+b,2,2,P.night[2]);eye(g,11,12,2);line(g,6,18,9,18,P.night[2])}]};
const art=(id,flip,dark)=>memo('sd_'+id+(flip?1:0)+(dark?1:0),()=>{const[p,top]=ART[id],c=COMBAT.art.sculpt(40,30,p.map(q=>({...q,r:P[q.r]})));top(ctx(c));return layer(40,30,g=>{put(g,c,0,0,{flip});if(dark){g.globalCompositeOperation='source-in';rect(g,0,0,40,30,'#2a2550')}})});

const SURF=106,FLOOR=243,M={on:0,fish:[],bag:[],pop:[]};G.sync.side=()=>M; // plain state: an online partner draws the same picture
const TINT={1:['#2c7a80','#1c5668','#143a55','#0e2440'],2:['#a06fa8','#6b4a86','#432f66','#241c46'],3:['#6d3a5c','#4c2850','#301c42','#1a1232'],4:['#3f9aa0','#7a4a96','#a04a70','#33204a'],6:['#a4c8d8','#5d8fb0','#345f8a','#1b3560']};
let own={};const rr=(a,b)=>a+G.rand()*(b-a);
const addFish=(id,at)=>{const C=CATCH[id],d=G.rand()<.5?-1:1;M.fish.push({n:own.n++,id,x:at||(d>0?-20:W+20),y:rr(...C.y),v:C.v*d*rr(.8,1.2),o:rr(0,6)})};
const stock=()=>{const pool=CID.filter(k=>CATCH[k].at.includes(M.tb)&&!CATCH[k].rare),last=M.fish.map(f=>f.id),fresh=pool.filter(k=>!last.includes(k));return(fresh.length?fresh:pool)[floor(G.rand()*(fresh.length||pool.length))]};
const pop=(s,c,x,y)=>{M.pop=[...M.pop.filter(p=>M.time-p.t<1.4),{s,c,x,y,t:M.time}]};
const held=p=>p.thread||p.strike||p.act||p.dodge,tap=p=>p.hit.thread||p.hit.strike||p.hit.act||p.hit.dodge;
function fishStep(dt){M.time+=dt;const two=G.players===2||G.net==='host';if(!two&&PAD[0].hit.swap){G.lead=1-G.lead;sfx('swap')}
 if(M.ph==='end'){return G.skip||M.time>1&&[0,1].some(i=>tap(PAD[i]))||M.time>25}
 if(G.skip)M.t=0;const me=PAD[0],bot={x:0,y:0,hit:{}},H=two?PAD[0]:G.lead?null:me,N=two?PAD[1]:G.lead?me:null;let haul=H?held(H):0,cx=N?N.x:0,cy=N?N.y:0,drop=N?tap(N):0;const hk=M.hk;
 if(!N){ // the partner aims where the fish will be
  if(M.st==='up'){let b=null,bd=1e9;for(const f of M.fish){const tx=f.x+f.v*(f.y-SURF)/95,d=abs(tx-M.cx)+(CATCH[f.id].rare?-200:0)+(sd().fish[f.id]?0:-60);if(tx>125&&tx<435&&d<bd){bd=d;b=tx}}if(b!==null){cx=clamp((b-M.cx)/14,-1,1);if(abs(b-M.cx)<5&&M.time>own.wait)drop=1}}
  else if(M.st==='down'){const f=[...M.fish].filter(f=>f.y>M.ny-4).sort((a,b)=>abs(a.x-M.nx)-abs(b.x-M.nx))[0];if(f)cx=clamp((f.x-M.nx)/12,-1,1)}else if(hk&&hk.ph==='tug'&&hk.u>.16)cx=hk.dir}
 if(!H)haul=hk&&(hk.ph==='calm'||hk.ph==='tug'&&hk.u<.1);
 if(M.time<2.6){if(drop)M.time=2.6;else return false} // reading time
 M.t-=dt;M.haul=haul?1:0;const was=M.cx;M.cx=clamp(M.cx+cx*132*dt,122,438);M.wk=abs(M.cx-was)>.2?(cx>0?1:-1):0;M.nx+=(M.cx-M.nx)*min(1,dt*(M.st==='up'?14:4.5));
 if(M.st==='up'){M.ny=SURF-16;M.ten=0;if(drop){M.st='down';sfx('cast');own.wait=0}}
 else if(M.st==='down'){const v=cy>.4?165:95,y0=M.ny;M.ny+=v*dt;if(y0<SURF&&M.ny>=SURF){sfx('splash');M.rip=[M.nx,M.time]}
  for(const f of M.fish)if(abs(f.x-M.nx)<13&&abs(f.y-M.ny)<9){M.hk={id:f.id,ph:'calm',u:0,len:rr(.7,1.2),dir:1};M.fish=M.fish.filter(q=>q!==f);M.st='hook';M.nx=f.x;M.ten=.1;sfx('hook');pop('Got something!',4,f.x,f.y-16);break}
  if(M.st==='down'&&(M.ny>=FLOOR||H&&H.hit.thread&&M.ny>SURF+30))M.st='back'}
 else if(M.st==='back'){M.ny-=(haul?330:210)*dt;if(M.ny<=SURF-16){M.st='up';own.wait=M.time+.5}}
 else{const C=CATCH[hk.id];hk.u+=dt;if(hk.ph==='calm'){if(haul){M.ny-=58/(.6+C.s*.4)*dt;M.ten=max(.12,M.ten-dt*.25);if(floor(M.time*4)!==floor((M.time-dt)*4))sfx('creak',{n:floor(M.time*4)%3})}else{M.ny=min(FLOOR,M.ny+9*dt);M.ten=max(0,M.ten-dt*.8)}
   if(hk.u>hk.len){hk.ph='warn';hk.u=0;hk.dir=M.nx<170?1:M.nx>390?-1:G.rand()<.5?-1:1;sfx('warn',{v:.5})}}
  else if(hk.ph==='warn'){if(haul)M.ny-=30*dt;if(hk.u>.42){hk.ph='tug';hk.u=0;hk.good=1;sfx('tug')}}
  else{M.nx+=hk.dir*46*dt;M.ten+=dt*((haul?1.3+C.s*.25:.12)-(cx*hk.dir>.3?.35:cx*hk.dir<-.3?-.5:0));if(haul&&hk.u>.3||cx*hk.dir<=0&&hk.u>.45)hk.good=0;M.ten=max(0,M.ten);
   if(hk.u>.8){if(hk.good){M.ny-=20;M.n2=(M.n2||0)+1;pop('Together!',5,M.nx,M.ny-14);sfx('perfect',{v:.5})}hk.ph='calm';hk.u=0;hk.len=rr(.8,1.5)/sqrt(C.s)}}
  if(M.ten>=1){pop('It let go.',3,M.nx,M.ny-12);sfx('snap');addFish(hk.id,M.nx);const f=M.fish[M.fish.length-1];f.y=M.ny;f.v*=2.4;M.hk=null;M.st='back';M.ten=0}
  else if(M.ny<=SURF){const id=hk.id;M.bag=[...M.bag,id];pop(C.n+(sd().fish[id]||M.bag.indexOf(id)<M.bag.length-1?'':', a new one!'),4,M.nx,SURF-34);M.toss={id,x:M.nx,t:M.time};M.hk=null;M.st='up';M.rip=[M.nx,M.time];own.wait=M.time+.5;sfx('splash');sfx('got',{v:.6})}}
 for(const f of M.fish){const C=CATCH[f.id],dd=hypot(f.x-M.nx,f.y-M.ny);f.x+=f.v*dt*(C.s>1.2&&dd<44&&M.st==='down'?2.1:1);f.y+=sin(M.time*2+f.o)*6*dt}
 M.fish=M.fish.filter(f=>f.x>-40&&f.x<W+40);if(M.fish.length<6&&M.time>own.next){own.next=M.time+.55;addFish(!own.rare&&M.t<34&&M.bag.length>=3&&G.rand()<.22?(own.rare=1,'moon'):stock())}
 if(M.t<=0&&(!hk||M.t<-6)){M.t=0;M.ph='end';M.time=0;M.hk=null;settle()}return false}
const settle=()=>{const s=sd();M.fresh=[...new Set(M.bag)].filter(id=>!s.fish[id]);M.pay=0;for(const id of M.bag){s.fish[id]=(s.fish[id]||0)+1;if(CATCH[id].c)M.pay+=CATCH[id].c;else s.bag[id]=(s.bag[id]||0)+1}G.save.coins+=M.pay;sfx(M.bag.length?'win':'sigh');autosave()};
const AFTER=[["We are terrible at this.","We got a boot, Rowan. That's half a success."],["Did the crab just bow?","He's a professional."],["You pulled too early.","You pulled at all."],["Same time tomorrow?","It's always tonight."],["I think that one winked.","They don't have eyelids."]];
async function fish(S,o={}){const keep=G.lead;Object.assign(M,{on:1,ph:'play',time:0,t:60,cx:280,nx:280,ny:SURF-16,st:'up',hk:null,fish:[],bag:[],pop:[],ten:0,tb:o.table||clamp(G.save.ch,1,9),pl:o.place||'The Deep Puddle',toss:null,rip:null,n2:0,fresh:[],pay:0});if(!CID.some(k=>CATCH[k].at.includes(M.tb)))M.tb=1;own={n:1,wait:0,next:0};for(let i=0;i<5;i++)addFish(stock(),rr(90,440));
 S.music('shop');try{await S.until(()=>fishStep(STEP))}finally{M.on=0;G.lead=keep;if(G.A&&G.A.music)S.music(G.A.music)}
 const j=AFTER[Object.values(sd().fish).reduce((a,b)=>a+b,0)%AFTER.length];await S.say(HY,j[0]);await S.say(NO,j[1],{mood:'smile'});return M.bag.slice()}
const waterBack=tb=>memo('sd_w'+tb,()=>layer(W,H,g=>{const c=TINT[tb]||TINT[1];grad(g,0,0,W,SURF,['#0b0e26','#141a42','#263468','#3c4d80']);for(let i=0;i<90;i++)px(g,hash(i,1)*W,hash(i,2)*70,P.night[4+i%3]);if(KIT.moon)KIT.moon(g,300,34);
 for(let x=0;x<W;x++){const y=78+noise(x*.03,tb)*20;rect(g,x,y,1,SURF-y,'#121636');if(hash(x,3)<.5)px(g,x,y,'#33407a')}grad(g,0,SURF,W,H-SURF,c);
 for(let k=0;k<5;k++)poly(g,[[60+k*96,SURF],[88+k*96,SURF],[60+k*96-50,H],[16+k*96-50,H]],dither(c[0],.13));
 for(let y=SURF+6;y<H;y+=3)for(let x=0;x<W;x+=1)if(noise(x*.02,y*.11,tb)>.74)px(g,x,y,dither(c[0],.5));
 for(let x=0;x<W;x++){const y=FLOOR+4+noise(x*.025,tb+4)*12;for(let v=floor(y);v<H;v++)px(g,x,v,P[tb===6?'night':'stone'][clamp(floor(1.4+noise(x*.09,v*.25)*2-(v-y)*.08),0,4)])}
 // what was left down there
 for(let i=0;i<5;i++){const x=330+i*22;for(let v=0;v<52-abs(i-2)*7;v++)rect(g,x+sin(v*.05)*13,FLOOR+10-v,4,1,P.wood[v%7<2?1:2])}rect(g,318,FLOOR+3,118,5,P.wood[2]);rect(g,318,FLOOR+3,118,1,P.wood[4]);
 for(let i=0;i<22;i++){const x=hash(i,5)*W,y=FLOOR+10+hash(i,6)*12;disc(g,x,y,4+hash(i,7)*6,2+hash(i,8)*3,P.stone[1]);disc(g,x-1,y-1,3+hash(i,7)*4,2,P.stone[3])}
 // the plank they stand on
 for(const x of[24,150,300,452]){rect(g,x,92,7,H-110,P.wood[1]);rect(g,x+1,92,2,H-110,P.wood[3]);for(let y=SURF+4;y<H-20;y+=9)px(g,x+3+hash(x,y)*3,y,P.moss[3])}rect(g,0,88,W,7,P.wood[2]);for(let x=0;x<W;x+=26){rect(g,x,88,25,5,P.wood[4]);rect(g,x,88,25,1,P.wood[6]);px(g,x+3,90,P.wood[2]);px(g,x+21,90,P.wood[2])}}));
const keyOf=(i,a)=>typeof UI==='undefined'?'':UI.keyName(KEYS[i][a]);
function fishDraw(g){const t=M.time,c=TINT[M.tb]||TINT[1];put(g,waterBack(M.tb),0,0);
 for(let i=0;i<9;i++)for(let k=0;k<26;k++){const x=20+i*54+hash(i,2)*20;rect(g,x+sin(t*1.3+k*.2+i)*k*.22,FLOOR+9-k*(1+hash(i,3)),2,2,P[M.tb===6?'night':'moss'][k<8?1:k<18?2:3])}
 for(let i=0;i<14;i++){const u=(t*.12+hash(i,9))%1;disc(g,hash(i,8)*W+sin(t*2+i)*4,FLOOR-u*(FLOOR-SURF),1+i%2,1+i%2,c[0])}
 for(const f of M.fish){const dx=f.x-20,y=f.y-15+sin(t*3+f.o)*1.5;put(g,art(f.id,f.v>0),dx,y);if(f.id==='lamp')glow(g,f.x+(f.v>0?15:-15),y+6,20+sin(t*5)*2,'#ffcf6a',.6);if(f.id==='crab'&&floor(t*1.5+f.o)%3===0)X(g,'~',f.x+8,f.y-22-((t*12)%8),{c:P.gold[4]});if(f.id==='moon')glow(g,f.x,f.y,26,'#cfd8ff',.35)}
 for(let x=0;x<W;x+=2){const y=SURF+sin(x*.07+t*2)*1.6+sin(x*.19-t*1.3);rect(g,x,y,2,1,P.night[6]);rect(g,x,y+1,2,2,dither(c[0],.8))}if(M.rip&&t-M.rip[1]<.8){const u=(t-M.rip[1])/.8;for(const k of[1,.6])rect(g,M.rip[0]-u*30*k,SURF+1,u*60*k,1,P.cream[4]);for(let i=0;i<8;i++)px(g,M.rip[0]+(i-3.5)*u*8,SURF-sin(u*PI)*(8+hash(i,1)*12),P.night[6])}
 // the pair, their one thread, the needle
 const L=G.save.look,pull=M.hk&&M.haul,hx=64;CHARS.hero(g,HY,hx+(pull?-3+sin(t*18):0),90,{pose:M.haul?'pull':'idle',dir:'side',t,look:L[HY],rim:'#8fb0e0'});CHARS.hero(g,NO,M.cx,90,{pose:M.wk?'walk':M.st==='up'?'idle':'reach',dir:'side',flip:M.wk<0||!M.wk&&M.nx<M.cx,t,look:L[NO],rim:'#8fb0e0'});
 const tx=M.cx+(M.nx<M.cx?-6:6);thread(g,hx+8,77,M.cx-6,77,t,M.haul?2:9,{hum:M.ten>.6?1:0});if(M.st!=='up')thread(g,tx,78,M.nx,M.ny-6,t,M.st==='hook'?1:5,{hum:M.ten>.6?1:0});else thread(g,tx,78,M.nx,M.ny-6,t,2);
 if(M.hk){const h=M.hk,sh=h.ph==='calm'?0:round(sin(t*40)*1.5);put(g,art(h.id,h.dir>0),M.nx-20+sh,M.ny-10);if(h.ph!=='calm'&&(h.ph==='tug'||floor(t*8)%2)){const a=M.nx+h.dir*30;for(let i=0;i<7;i++)rect(g,a+h.dir*i,M.ny+4-(7-i),1,(7-i)*2,h.ph==='tug'?P.red[4]:P.gold[4]);X(g,h.ph==='tug'?'Let it run!':'!',a+h.dir*12,M.ny,{al:h.dir>0?0:1,c:P.gold[5]})}}
 rect(g,M.nx-1,M.ny-7,2,12,P.stone[5]);px(g,M.nx-1,M.ny+5,P.cream[4]);px(g,M.nx,M.ny-6,P.ink);
 if(M.toss&&t-M.toss.t<.8){const u=(t-M.toss.t)/.8;put(g,art(M.toss.id,1),lerp(M.toss.x,30,u)-20,SURF-26-sin(u*PI)*52)}
 // bucket, thread strain, time on a spool
 poly(g,[[18,72],[44,72],[41,89],[21,89]],P.wood[3]);rect(g,18,72,26,2,P.wood[5]);rect(g,20,80,23,2,P.stone[3]);disc(g,31,73,11,2,P.night[1]);if(M.bag.length)put(g,art(M.bag[M.bag.length-1]),12,55);X(g,M.bag.length,31,81,{al:.5,c:P.gold[5]});
 const B=M.ten;rect(g,96,14,104,9,P.ink);for(let i=0;i<20;i++)rect(g,98+i*5,16,4,5,i<B*20?i>14?P.red[4]:i>9?P.gold[3]:P.teal[4]:'#241d3c');X(g,'Strain',90,14,{al:1,c:P.cream[3]});
 const k=clamp(M.t/60);rect(g,436,8,24,3,P.wood[5]);rect(g,436,29,24,3,P.wood[4]);rect(g,448-4-7*k,11,8+14*k,18,P.red[2]);for(let y=12;y<29;y+=3)rect(g,448-4-7*k,y,8+14*k,1,P.red[3]);X(g,Math.ceil(M.t),430,16,{al:1,c:M.t<10?P.gold[4]:P.cream[4]});X(g,M.pl,14,250,{c:P.fog[3]});
 for(const p of M.pop){const u=t-p.t;if(u<1.3&&u>=0)X(g,p.s,clamp(p.x,60,W-60),p.y-u*14,{al:.5,c:p.c===3?P.fog[4]:P.gold[p.c]})}
 if(M.ph==='play'&&t<9&&typeof UI!=='undefined'){const two=G.players===2||G.net!=='off',y=196;UI.kit.panel(g,60,y,360,46);const n0=UI.name(HY),n1=UI.name(NO);const me=G.lead?NO:HY;X(g,(two?n1+': ':me===NO?'You: ':n1+': ')+'walk. Press ['+keyOf(two&&G.players===2?1:0,'strike')+'] to drop the needle. Follow it when it runs.',240,y+12,{al:.5,c:two||me===NO?P.cream[4]:P.fog[3]});X(g,(two?n0+': ':me===HY?'You: ':n0+': ')+'hold ['+keyOf(0,'thread')+'] to haul. Let go when it pulls.',240,y+27,{al:.5,c:two||me===HY?P.cream[4]:P.fog[3]})}
 if(M.ph==='end'&&typeof UI!=='undefined'){UI.kit.panel(g,90,46,300,176,'WHAT CAME UP');if(!M.bag.length)X(g,'Mostly water.',240,120,{al:.5});M.bag.slice(0,12).forEach((id,i)=>{if(t<.15+i*.12)return;const x=104+i%6*46,y=64+floor(i/6)*46;put(g,art(id),x,y);if((M.fresh||[]).includes(id)&&M.bag.indexOf(id)===i)X(g,'new',x+20,y+31,{al:.5,c:P.gold[4]})});
  if(M.pay)X(g,'Sold the odd bits for '+M.pay+' buttons',240,172,{al:.5,c:P.cream[3]});if(M.n2)X(g,'Pulled together '+M.n2+(M.n2===1?' time':' times'),240,186,{al:.5,c:P.fog[4]});if(t>1&&floor(t*2)%2)X(g,'Press ['+keyOf(0,'act')+']',240,202,{al:.5,c:P.fog[3]})}}
const X=(g,s,x,y,o)=>CHARS.text(g,s,x,y,o);

/* ================= COOKING ================= */
const MEALS={
 water:{n:'Hot Water',need:{},fx:{},d:'Nobody goes without. It heals you both.',c:'#8fb4c8',j:[[HY,"What's in it?"],[NO,"Confidence."],[HY,"It needs salt."]]},
 stew:{n:'Somebody Else\'s Stew',need:{sardine:2},fx:{hp:25},d:'25 more health.',c:'#c98a4a',j:[[NO,"I took their jumpers off first."],[HY,"Where are the jumpers?"],[NO,"I'm wearing one."]]},
 noodles:{n:'Dye Eel Noodles',need:{eel:1},fx:{speed:.1},d:'You move a tenth faster.',c:'#b05a9a',j:[[HY,"Mine's gone blue."],[NO,"Mine's gone. Did you eat it?"],[HY,"...Your tongue's green."]]},
 tea:{n:'Octopus Tea',need:{teacup:1},fx:{dodge:.35},d:'You can dodge again sooner.',c:'#a8743c',j:[[NO,"He only wants to hold the cup."],[HY,"He's holding eight cups."],[NO,"He's a good host."]]},
 fry:{n:'Lantern Fry',need:{lamp:1},fx:{wake:.8},d:'You help each other up faster.',c:'#ffcf6a',j:[[HY,"Can you read by it?"],[NO,"I can read you by it."],[HY,"What does it say?"]]},
 broth:{n:'Letter Broth',need:{bottle:2},fx:{meter:.3},d:'The cord between you fills a third faster.',c:'#6fb0a0',j:[[HY,"It tastes like bad news."],[NO,"That's the envelope."],[HY,"Oh. The news is lovely."]]},
 pike:{n:'Locked Pike',need:{key:1},fx:{guard:.15},d:'You take less from every hit.',c:'#dfa038',j:[[NO,"It won't open."],[HY,"Did you try the fish?"],[NO,"The fish IS the key, Rowan."]]},
 patch:{n:'Patchwork Pie',need:{flounder:1,sardine:1},fx:{mend:2,hp:10},d:'10 more health, and you slowly mend when you stand close together.',c:'#92ab53',j:[[HY,"Which side is up?"],[NO,"Both. He was very clear."],[HY,"You talked to it?"]]}};
let picked=null;
const cook=async S=>{const res=typeof UI==='undefined'?'water':await new Promise(r=>{picked=r;G.mode='menu';while(UI.top())UI.back();G.mode='menu';UI.go('cook')});if(!res||!MEALS[res])return null;const s=sd(),q=MEALS[res];for(const k in q.need)s.bag[k]=max(0,(s.bag[k]||0)-q.need[k]);s.now=res;
 S.music('campfire');await S.film('side_cook');s.meal=Object.keys(q.fx).length?res:null;for(const h of G.heroes)if(h.st==='down')revive(h);if(typeof UI!=='undefined')UI.fit();for(const h of G.heroes){h.hp=h.max;S.fx('mend',h.x,h.y)}S.sfx('eat');if(G.A.music)S.music(G.A.music);autosave();return res};
const meal=k=>{const m=G.save.side&&MEALS[G.save.side.meal];return m&&m.fx[k]||0},fed=()=>{const m=G.save.side&&MEALS[G.save.side.meal];return m?m.n:''};
const camp=()=>memo('sd_camp',()=>layer(W,H,g=>{grad(g,0,0,W,176,['#090b20','#10153a','#1e2857','#3a3a68']);for(let i=0;i<150;i++)px(g,hash(i,1)*W,hash(i,2)*130,P.night[3+i%4]);KIT.moon(g,240,40);
 for(const[b,c,e]of[[128,'#1a2048','#2d3768'],[146,'#131738','#252c58']])for(let x=0;x<W;x++){const y=b+noise(x*.018,b)*34;rect(g,x,y,1,200-y,c);px(g,x,y,e);if(hash(x,b)<.04){rect(g,x,y-7-hash(x,2)*9,1,16,c)}}
 for(let y=176;y<H;y++)for(let x=0;x<W;x++){const d=hypot((x-240)/190,(y-222)/50),q=1-d*.75+(noise(x*.06,y*.16)-.5)*.6+(bay(x,y)-.5)*.35;px(g,x,y,['#120f24','#241a34','#432840','#74403e','#a85f3e'][clamp(floor(q*4.4),0,4)])}
 for(let i=0;i<40;i++){const x=hash(i,11)*W,y=184+hash(i,12)*80;disc(g,x,y,3+hash(i,13)*3,2,'#1c1630');rect(g,x-2,y-2,3,1,hypot(x-240,y-222)<130?'#d08a4c':'#4a4468')}}));
const pot=()=>memo('sd_pot',()=>COMBAT.art.sculpt(84,54,[{m:g=>{disc(g,42,30,34,22,'#fff')},r:P.stone,l:-.12,b:14},{m:g=>{disc(g,42,14,36,7,'#fff')},r:P.stone,l:.1,b:3}]));
FILMS.side_cook={title:'Supper',hidden:1,dur:9.6,cues:[[.1,'sfx','campfire'],[.7,'sfx','plop'],[1.3,'sfx','splash'],[1.9,'sfx','splash'],[3,'sfx','stir'],[4,'sfx','campfire'],[4.6,'sfx','stir'],[5.7,'sfx','puff'],[6.1,'sfx','perfect'],[8.4,'sfx','laugh']],draw(g,t){
 const q=MEALS[sd().now]||MEALS.water,L=G.save.look,li=t<1?-1:t<3.2?0:t<5.5?1:t<6.4?-1:t<9.1?2:-1,sp=li>=0?q.j[li]:0,talk=w=>sp&&sp[0]===w&&t-[1,3.2,6.4][li]<1.4,md=t>8?'smile':t>5.6?'smile':sp&&li===1?'worried':'calm';
 const py=round(ease(t/9.6)*8);put(g,camp(),0,0);glow(g,240,214,84+sin(t*9)*3,'#c8602c',.5);
 CHARS.big(g,HY,92+round((1-ease(t/.7))*-60),260-py/2,{t,look:L[HY],mood:sp&&li===2&&t<7.8&&q.j[2][0]===HY?'shock':md,talk:talk(HY),rim:{c:'#ff9a48',dir:1}});CHARS.big(g,NO,388+round((1-ease(t/.7))*60),260-py/2,{t:t+1.3,look:L[NO],mood:md,talk:talk(NO),flip:true,rim:{c:'#ff9a48',dir:-1}});
 for(const[a,b]of[[206,236],[274,236]])line(g,a,b,240+(a<240?-26:26),150,P.wood[2],3);line(g,214,150,266,150,P.wood[4],3);line(g,240,150,240,176,P.stone[2]);
 for(let i=-15;i<=15;i++){const h=(24-abs(i)*1.2+sin(t*9+i*.9)*5+sin(t*17+i*.5)*3);for(const[k,c]of[[1,P.rust[3]],[.72,P.gold[2]],[.46,P.gold[4]],[.22,P.gold[5]]])rect(g,240+i*2,244-h*k,2,h*k,c)}for(let i=0;i<5;i++)rect(g,206+i*13,240+i%2*3,16,5,P.wood[2+i%2]);
 const wob=round(sin(t*7));put(g,pot(),198,172+wob);disc(g,240,186+wob,32,5,P.ink);disc(g,240,187+wob,30,4,t>1.9?q.c:'#51708a');for(let i=0;i<6;i++){const u=(t*1.3+i*.37)%1;if(t>2)disc(g,218+i*9,187+wob-u*3,1+u*3,1+u*2,u>.8?P.cream[4]:q.c)}
 // into the pot, one after another
 const N=Object.entries(q.need).flatMap(([k,n])=>Array(n).fill(k));(N.length?N:['boot']).forEach((id,i)=>{const s=.5+i*.6,u=(t-s)/.75;if(u>0&&u<1&&N.length)put(g,art(id,u>.5),lerp(i%2?380:100,240,u)-20,lerp(190,178,u)-sin(u*PI)*92-15)});
 if(t>2.6&&t<5.6){const a=t*5;line(g,240+cos(a)*20,186+sin(a)*3,262+cos(a)*8,146,P.wood[5],3);line(g,240+cos(a)*20,186+sin(a)*3,262+cos(a)*8,146,P.wood[3],1)}
 for(let i=0;i<16;i++){const u=(t*.33+hash(i,1))%1,x=240+(hash(i,2)-.5)*44+sin(u*6+i)*10;g.globalAlpha=(1-u)*.55;disc(g,x,176-u*80,3+u*8,3+u*6,i%3?P.fog[4]:P.fog[3]);g.globalAlpha=1}for(let i=0;i<22;i++){const u=(t*.5+hash(i,6))%1;px(g,240+(hash(i,7)-.5)*70+sin(u*9+i)*9,236-u*150,P.gold[u<.6?5:3])}
 if(t>5.7){const u=clamp((t-5.7)/.5),y=lerp(180,112,ease(u))+sin(t*2)*2;if(t<6.3)for(let i=0;i<14;i++){const a=i/14*TAU;disc(g,240+cos(a)*u*56,146+sin(a)*u*34,9*(1-u)+1,8*(1-u)+1,P.cream[4])}glow(g,240,y,38,q.c,.45);disc(g,240,y+9,21,10,P.ink);disc(g,240,y+8,20,9,P.wood[3]);disc(g,240,y+3,20,7,P.wood[5]);disc(g,240,y+3,17,5,q.c);for(let i=0;i<5;i++)disc(g,230+i*5,y+2+i%2*2,2,1,i%2?P.cream[4]:P.moss[4]);const w=textW(q.n,2);rect(g,240-w/2-8,72,w+16,22,P.ink);X(g,q.n,240,76,{k:2,al:.5,c:P.gold[4]})}
 // both wrists and the thread, in front of the fire
 {const b=CINE.B(),e=ease(t/.7),y=219+(1-e)*8,o=[{x:134-(1-e)*60-(talk(HY)?-3:0),y:y+sin(t*1.5)-(talk(HY)?4:0),s:.58,r:-.45,t},{x:346+(1-e)*60-(talk(NO)?3:0),y:y+sin(t*1.5+2)-(talk(NO)?4:0),s:.58,r:.45,flip:1,t}];[HY,NO].forEach((w,i)=>{CINE.hand(b,w,'fist',o[i]);CINE.bind(b,o[i],t)});const p=[o[0].x+15,o[0].y+10],q=[o[1].x-15,o[1].y+10];CINE.cord(b,[p,[190,y+13],[240,y+15+sin(t*1.7)],[290,y+13],q],1.6,t,{pulse:(t*.35)%1});b.put(g)}
 rect(g,0,0,W,14,P.ink);rect(g,0,H-26,W,26,P.ink);if(sp){const s=(CINE.PEOPLE[sp[0]].name)+'  ';X(g,s,240-textW(s+sp[1])/2,H-18,{c:CINE.PEOPLE[sp[0]].c});X(g,sp[1],240-textW(s+sp[1])/2+textW(s)+3,H-18)}}};

/* ================= 27 LOOSE THREADS ================= nine ideas, each used three times */
const mate=h=>G.heroes[1-h.i],segNear=(p,m=7)=>{const N=G.thread.path||[];for(let i=0;i<N.length-1;i++){const a=N[i],b=N[i+1],dx=b.x-a.x,dy=b.y-a.y,u=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1));if(hypot(p.x-a.x-dx*u,p.y-a.y-dy*u)<m&&u>.04&&u<.96)return true}return false};
const close=(p,r)=>G.heroes.filter(h=>h.st!=='down'&&hypot(h.x-p.x,h.y-p.y)<r),swing=[];
// each returns how far along it is, 0..1
const IDEA=[
 {h:"It's caught. Our thread might lift it, if we pull it tight.",f:(p,dt)=>segNear(p)&&(G.solo?G.thread.len>40:G.thread.taut)?p.k+dt/.7:max(0,p.k-dt)},
 {h:"It's wound on tight. Somebody should walk it off.",f:(p,dt)=>{const h=close(p,64)[0];if(!h){p._a=undefined;return max(0,p.k-dt*.3)}const a=atan2(h.y-p.y,h.x-p.x),d=p._a===undefined||p._h!==h.i?0:atan2(sin(a-p._a),cos(a-p._a));p._a=a;p._h=h.i;p._w=(p._w||0)+d;return min(1,abs(p._w)/TAU)}},
 {h:"It's shy. If we stood quite still...",f:(p,dt)=>{const L=close(p,58);return L.length>(G.solo?0:1)&&L.every(h=>hypot(h.vx,h.vy)<8)?p.k+dt/2.2:max(0,p.k-dt*2)}},
 {h:"It runs. One of us on each side, then.",f:(p,dt)=>{const L=close(p,70);if(L.some(h=>hypot(h.x-p.x,h.y-p.y)<13))return 1;let vx=0,vy=0;for(const h of L){const d=hypot(p.x-h.x,p.y-h.y)||1;vx+=(p.x-h.x)/d;vy+=(p.y-h.y)/d}if(L.length){const d=hypot(vx,vy)||1,sp=L.length>1?34:78,x=p.x+vx/d*sp*dt,y=p.y+vy/d*sp*dt;if(hypot(x-p.hx,y-p.hy)<54&&!solidAt(x,y,6)){p.x=x;p.y=y}p.run=1}else p.run=0;return p.k}},
 {h:"It's sewn under. A few good cuts would free it.",f:p=>{for(const s of swing)if(hypot(s.x-p.x,s.y-p.y)<32){p.k+=.26;fx('dust',p.x,p.y);sfx('cut')}return p.k}},
 {h:"Two stitches hold it. We have to cut both at once.",f:p=>{const a=swing.filter(s=>hypot(s.x-p.x,s.y-p.y)<40);for(const s of a)p['s'+s.i]=G.t;if(!a.length)return p.k;return G.solo?close(p,80).length>1?1:0:abs((p.s0||-9)-(p.s1||-8))<.45?1:0}},
 {h:"It's a seam. Follow the stitches, quickly.",f:(p,dt)=>{const L=p.st;if(!L||!L.length)return close(p,16).length?1:0;const n=floor(p.k*L.length+.01);if(n&&(p.lim=(p.lim||0)-dt)<0)return 0;if(n<L.length&&G.heroes.some(h=>hypot(h.x-L[n][0],h.y-L[n][1])<14)){p.lim=2.6;sfx('stitch');return(n+1)/L.length}return p.k}},
 {h:"It's too deep to reach. One of us could jump on it.",f:p=>{if(p.hit||G.solo&&G.heroes.some(h=>h.st==='dodge'&&hypot(h.x-p.x,h.y-p.y)<18)){p.hit=0;return 1}return p.k}},
 {h:"It gives a little. Plant your feet and hold the thread.",f:(p,dt)=>{const h=close(p,34).find(h=>h.brace);return h&&(G.solo||hypot(mate(h).x-h.x,mate(h).y-h.y)>70)?p.k+dt/1.4:max(0,p.k-dt)}}];
const COLS=['','gold','gold','cream','cream','gold','plum','gold','gold','cream'];
const thrDraw=(g,x,y,t,p)=>{const R=P[COLS[p.ch]]||P.gold,s=sin(t*2.4+p.n),k=clamp(p.k||0),up=5+k*9;if(p.st)p.st.forEach(([a,b],i)=>{const on=i<floor(p.k*p.st.length+.01),X0=round(x+a-p.x),Y0=round(y+b-p.y);rect(g,X0-4,Y0,8,2,P.ink);rect(g,X0-3,Y0-(on?1:0),6,1,on?P.gold[5]:R[3])});
 disc(g,x,y,7,3,dither(P.ink,.5));for(let i=0;i<16;i++){const u=i/15,X0=x+(u-.5)*13+sin(u*5+t*3+p.n)*2,Y0=y-1-sin(u*PI)*up*.5+(p.run?sin(t*20+i)*1.5:0);rect(g,X0,Y0-1,2,3,P.ink);rect(g,X0,Y0,2,1,R[i%3?5:4]||R[4])}line(g,x+6,y-2,x+8+s*2,y-8-k*5,R[4]);px(g,x+8+s*2,y-9-k*5,P.cream[4]);if(p.i===1||p.i===8){rect(g,x-2,y-9,4,9,P.wood[3]);rect(g,x-3,y-10,6,2,P.wood[5])}
 if((t+p.n)%2.6<.35)for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])px(g,x+3+a,y-6+b,P.cream[4])};
const thrProp=(ch,n,A,x,y)=>{const i=(ch-1+n*3)%9,id='t'+ch+'_'+n,p={side:'thr',tid:id,ch,n,i,x,y,hx:x,hy:y,k:0,draw:thrDraw,verb:'Look',hgt:30,hide:()=>!!sd().thr[id],when:s=>!(s.side&&s.side.thr&&s.side.thr[id]),use:async S=>{await S.say(G.heroes[n%2].who,IDEA[i].h)}};
 if(i===6){const F=free(A).filter(([a,b])=>hypot(a-x,b-y)<110&&hypot(a-x,b-y)>26);let c=[x,y];p.st=[];for(let j=0;j<4&&F.length;j++){const q=F.filter(f=>hypot(f[0]-c[0],f[1]-c[1])<46&&hypot(f[0]-c[0],f[1]-c[1])>26&&!p.st.some(s=>hypot(s[0]-f[0],s[1]-f[1])<24)).sort((a,b)=>hash(a[0],a[1],n)-hash(b[0],b[1],n))[0];if(!q)break;p.st.push(q);c=q}}return p};
const hidden=ch=>{const L=areasOf(ch),o={};if(!L.length)return o;for(let n=0;n<3;n++)/* a crowded street gets them closer together */tight:for(const[gap,apart,quiet]of[[34,220,1],[26,120,1],[20,70,0]])for(let q=0;q<L.length;q++){const id=L[(floor(n*L.length/3)+q)%L.length],A=AREAS[id],s=spot(A,ch*10+n,{gap,quiet,apart,far:o[id]});if(s){(o[id]=o[id]||[]).push(thrProp(ch,n,A,s[0],s[1]));break tight}}return o};
const loose=p=>{const s=sd();if(s.thr[p.tid])return;s.thr[p.tid]=1;fx('mend',p.x,p.y);fx('stars',p.x,p.y-10);sfx('got');emit('got','loose_thread',1);autosave()};
Object.assign(ITEMS,{loose_thread:{name:'Loose Thread',get desc(){const n=count();return n+' of 27. '+(n<3?'A tailor might want these.':'Mr Purl will want these.')},icon:(g,x,y)=>{for(let i=0;i<12;i++)rect(g,x+2+i,y+8+sin(i*.9)*4,2,2,P.gold[i%3?4:3])}},
 tassel:{kind:'charm',name:'Twenty-Seven Tassel',desc:'Every loose end in the world, tied off. Faster, tougher, closer.',fx:{speed:.1,hp:15,meter:.25,mend:2}}});

/* ---------- Mr Purl, who buys loose ends ---------- */
const PURL={id:'tailor',name:'Mr Purl'},PAY=[[3,'coins',12,"Three. You'd be amazed what I can mend with three."],[6,'patch',2,"Six. Here, I ran these up from the last lot."],[9,'coins',20,"Nine. A nice number. Don't tell anyone I said so."],[12,'patch',3,"Twelve. That's a cuff. That's nearly a sleeve."],[15,'coins',30,"Fifteen. I've stopped sleeping. It's going very well."],[18,'third',1,"Eighteen! Hold still, both of you. I'm adding a pocket."],[21,'coins',40,"Twenty-one. I can hear it humming in the drawer."],[24,'patch',4,"Twenty-four. Three short. I'm not crying, it's lint."],[27,'tassel',1,"Twenty-seven. All of it. Nothing in the world is loose."]];
const tailor=async S=>{const s=sd(),n=count(),due=PAY.filter(p=>p[0]<=n&&p[0]>s.paid);if(!s.met){s.met=1;await S.say(PURL,'Purl. Tailor. I buy loose threads.');await S.say(HY,'Loose how?');await S.say(PURL,"Off the world. Three in each place, and nine places. They don't like being looked for.")}
 if(!due.length){const nx=PAY.find(p=>p[0]>n);return S.say(PURL,nx?`You've got ${n}. Come back with ${nx[0]}.`:"There's nothing left to fix. I might take up fishing.")}
 for(const[k,id,q,l]of due){await S.say(PURL,l,{mood:'smile'});s.paid=k;if(id==='coins'){G.save.coins+=q;emit('got','coins',q);S.sfx('coin')}else if(id==='third'){S.flag('third_charm');S.sfx('win');await S.say(PURL,'There. Room for a third charm each.')}else S.give(id,q)}autosave()};

/* ---------- where things stand ---------- */
const WATER={1:'ch1_low',2:'orchard_stream',3:'theatre_under',4:'dye_gate',5:'saltwick_return',6:'quilt_home',7:'longsea_gate'},PLACE={1:'The Deep Puddle',2:'The Silk Shallows',3:'The Orchestra Pit',4:'The Rinse',5:'What the Pier Kept',6:'The Ice Hole',7:'The Last Pool',9:'The Edge of It'},SHOPS=['ch1_walk','orchard_village','theatre_street','dye_yards','quilt_home','longsea_gate','loom_causeway'];
const poolDraw=(g,x,y,t,p)=>{const c=TINT[p.tb]||TINT[1];disc(g,x,y,27,11,P.ink);disc(g,x,y,26,10,P[p.tb===6?'night':'stone'][p.tb===6?6:2]);disc(g,x,y+1,23,8,c[2]);disc(g,x-2,y+2,18,5,c[3]);for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;g.globalAlpha=1-u;rect(g,x-5+i*5-u*8,y-3+i*3,6+u*12,1,c[0]);g.globalAlpha=1}rect(g,x-16,y-3,7,1,P.night[6]);rect(g,x-13,y-1,3,1,P.night[6]);const u=t%5;if(u<1.2)poly(g,[[x-8+u*14,y+2],[x-4+u*14,y-4-sin(u/1.2*PI)*4],[x-2+u*14,y+2]],P.ink);rect(g,x+22,y-24,2,25,P.wood[3]);rect(g,x+13,y-26,20,9,P.ink);rect(g,x+14,y-25,18,7,P.wood[4]);put(g,memo('sd_mini',()=>layer(12,6,q=>{disc(q,5,3,4,2,P.wood[1]);poly(q,[[8,3],[12,0],[12,6]],P.wood[1]);px(q,3,2,P.wood[5])})),x+17,y-24)};
const kettleDraw=(g,x,y,t)=>{disc(g,x,y,9,3,dither(P.ink,.55));for(let i=0;i<4;i++){const u=(t*.4+i/4)%1;g.globalAlpha=(1-u)*.6;disc(g,x+sin(u*5+i)*3,y-16-u*18,2+u*3,2+u*2,P.fog[4]);g.globalAlpha=1}put(g,memo('sd_kt',()=>COMBAT.art.sculpt(22,18,[{m:q=>disc(q,11,10,9,7,'#fff'),r:P.stone,b:6},{m:q=>disc(q,11,5,8,2,'#fff'),r:P.rust,b:2}])),x-11,y-16)};
const plan={};const props=A=>{if(plan[A.id])return plan[A.id];const o=[],ch=A.ch,at=(seed,gap)=>spot(A,seed,{gap,quiet:1,also:o.map(f=>f.at)}),put_=(at,make)=>at&&o.push({at:{x:at[0],y:at[1]},make:()=>make(at[0],at[1])});
 const T=(hidden(ch)[A.id]||[]);for(const p of T)o.push({at:{x:p.x,y:p.y},make:()=>({...p,k:0})});
 const isFire=p=>/campfire\(\)/.test(String(p.draw)),L=areasOf(ch),fires=(A.props||[]).filter(isFire);for(const f of fires)put_([f.x+27,f.y+3],(x,y)=>({side:'cook',x,y,hgt:34,verb:'Cook',draw:kettleDraw,use:S=>cook(S)}));
 if(ch<9&&L.length&&!L.some(id=>(AREAS[id].props||[]).some(isFire))&&A.id===L[floor(L.length/2)])put_(at(90,52),(x,y)=>({side:'cook',x,y,hgt:34,verb:'Cook',draw:(g,X0,Y0,t)=>{KIT.at(g,KIT.campfire(),X0-20,Y0);KIT.flame(g,X0-20,Y0-6,t);KIT.halo(g,X0-20,Y0-10,34,'#e8742c',.8+.07*sin(t*7));kettleDraw(g,X0+8,Y0+2,t)},use:S=>cook(S)}));
 if(A.id===(AREAS[WATER[ch]]?WATER[ch]:ch>7?'':L[0]))put_(at(70,54),(x,y)=>water(x,y,{table:ch,place:PLACE[ch]}));if(SHOPS.includes(A.id))put_(at(50,50),(x,y)=>({purl:1,x,y}));return plan[A.id]=o};
const water=(x,y,o={})=>({side:'fish',x,y,hgt:32,tb:o.table||1,verb:'Fish',draw:poolDraw,use:S=>fish(S,o),sort:-14});
MOD.enter.push(A=>{if(!A.ch||A.noSide||NOT.includes(A.id)||/^(mem_|side_)/.test(A.id))return;for(const p of props(A)){const m=p.make();if(m.purl){if(G.net!=='guest'&&(count()||G.save.flags.granny_done||G.save.ch>1))spawn({k:'npc',npc:'tailor',r:6,dir:'down',pose:'idle',home:[m.x,m.y],x:m.x,y:m.y,talk:tailor})}else G.props.push(m)}});
MOD.event.push((k,a)=>{if(k==='strike'){const h=G.heroes.find(h=>h.id===a[0]);if(h)swing.push({x:h.x+(h.ax||0)*10,y:h.y+(h.ay||0)*10,i:h.i})}else if(k==='landed'){const h=G.heroes.find(h=>h.id===a[0]);if(h)for(const p of G.props||[])if(p.side==='thr'&&p.i===7&&hypot(h.x-p.x,h.y-p.y)<34)p.hit=1}
 else if(k==='sfx'&&a[0]==='save'&&G.save.side&&G.save.side.meal&&!M.on){G.save.side.meal=null;if(typeof UI!=='undefined')UI.fit()} // a rest ends the meal
 else if(k==='area')snapshot(a[0]);else if(k==='saved'&&G.slot===0)bringHome();else if(k==='num'&&a[3]==='hurt'&&ring.on)ring.hurt+=a[2]});
MOD.update.push(dt=>{if(!G.busy)for(const p of G.props)if(p.side==='thr'&&!sd().thr[p.tid]){const near=G.heroes.some(h=>hypot(h.x-p.x,h.y-p.y)<150);if(!near)continue;p.k=IDEA[p.i].f(p,dt);if(p.k>=1)loose(p)}swing.length=0;oneHeart();if(ring.out&&!G.busy&&typeof UI!=='undefined'){const o=ring.out;ring.out=0;setTimeout(()=>{UI.title();G.fade=0;UI.go('after');UI.go('rematch',o)})}});
MOD.top.push(g=>{if(M.on)fishDraw(g)});

/* ================= AFTER THE ENDING ================= the last chapter sets flags done and end_letgo, end_holdon, end_tenth */
const slotDone=()=>typeof localStorage==='undefined'?[]:[1,2,3,4,5,6,7,8,9].map(n=>[n,readSave(n)]).filter(q=>q[1]&&q[1].flags&&q[1].flags.done).sort((a,b)=>(b[1].when||0)-(a[1].when||0));
const done=()=>slotDone().length>0,home=()=>slotDone()[0];
// on first arriving in a chapter: remember what changed since the last one, so that chapter can be played again exactly as it was
const read=j=>{try{const o=JSON.parse(j);return o&&typeof o==='object'?o:{}}catch(e){return{}}};
const flagsAt=(s,ch)=>{const f={};for(let i=1;i<=ch;i++)Object.assign(f,read((s.snap||{})[i]).f);return f};
const snapshot=id=>{const ch=FIRST.indexOf(id);if(ch<1||G.slot===0||G.test&&!G.testSide||G.net==='guest')return;const s=sd();if(s.snap[ch])return;const was=flagsAt(s,ch-1),f={};for(const k in G.save.flags)if(was[k]!==G.save.flags[k])f[k]=G.save.flags[k];s.snap[ch]=JSON.stringify({k:G.save.knots,v:G.save.verbs,f})};
const KN=[9,9,8,7,6,5,5,4,2,1];
const copy=ch=>{const[n,v]=home(),s=JSON.parse(JSON.stringify(v)),q=read(((s.side||{}).snap||{})[ch]);s.flags={...flagsAt(s.side||{},ch)};if(v.flags.third_charm)s.flags.third_charm=1;delete s.flags.done;s.verbs=q.v||{trip:1,bind:1,spark:1,haul:1,swap:1,bridge:1,mend:1};s.knots=q.k===undefined?KN[ch]:q.k;s.ch=ch;s.at='start';s.pair=undefined;return[n,s]};
// a replay runs in slot 0, which no menu lists; fish, threads and best times go home to the finished story
let from=0;const bringHome=()=>{const h=from&&readSave(from);if(!h)return;const s=sd(),o=h.side||{};h.side={...o,fish:s.fish,bag:s.bag,thr:s.thr,paid:s.paid,rank:s.rank};for(const k of['third_charm','end_letgo','end_holdon','end_tenth'])if(G.save.flags[k])h.flags[k]=1;if(G.save.inv.tassel)h.inv.tassel=1;try{localStorage.setItem(KEY(from),JSON.stringify(h))}catch(e){}};
const enter=(ch,area)=>{const[n,s]=copy(ch);UI.fresh();from=n;G.slot=0;G.save=s;G.lead=0;if(G.net==='off')G.players=s.players===2?2:1;G.mode='play';openArea(area,'start')};
const chapter=ch=>{if(AREAS[FIRST[ch]])enter(ch,FIRST[ch])};
const ring={on:0,k:'',t:0,hurt:0},RING={wrecksinger:{x:590,y:250,box:[130,130,590,250]},understudy:{x:360,y:150,box:[150,130,420,250]}},PAR={wrecksinger:95,mothmother:100,understudy:105,dyerking:120,hollis:120,tenthnight:240};
const ORD=['wrecksinger','mothmother','understudy','dyerking','hollis','tenthnight'],bosses=()=>Object.keys(FOES).filter(k=>FOES[k].boss&&!FOES[k].part&&FOES[k].hp&&FOES[k].rematch!==0).sort((a,b)=>(ORD.indexOf(a)+99)%99-(ORD.indexOf(b)+99)%99);
const rankOf=(k,t,hurt)=>{const p=t/(FOES[k]&&FOES[k].par||PAR[k]||120);return p<=1&&hurt<=60?'S':p<=1.4&&hurt<=140?'A':p<=2?'B':'C'};
AREAS.side_ring={name:'The Button Ring',place:'Nowhere in particular',w:720,h:430,noSide:1,amb:'#a9a4cc',spawns:{start:[330,318]},lights:[{x:200,y:120,r:150,c:'#ffb060',k:.8},{x:520,y:120,r:150,c:'#ffb060',k:.8},{x:360,y:330,r:190,c:'#8fb0ff',k:.5}],
 solids:(()=>{const o=[];for(let y=0;y<430;y+=20){const k=1-((y+10-250)/160)**2,w=k>0?330*sqrt(k):0;o.push([0,y,360-w,20],[360+w,y,360-w,20])}return o})(),
 paint(g,x0,y0,w,h){for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const d=hypot((x-360)/344,(y-250)/174),e=d*344,n=noise(x*.05,y*.09)-.5,b=bay(x,y)-.5;let c;
   if(d<1){const rim=d>.88,q=rim?3.1-(d-.88)*16+(y<250?.7:-.5):2.5+n*1.5+(250-y)*.0022-(d>.84?1.3:0)+(noise(x*.012,y*.2,4)-.5)*.9;c=P.wood[clamp(floor(q+b),0,6)]}else if((y-250)>0&&hypot((x-360)/344,(y-268)/174)<1)c=P.wood[clamp(floor(1+b),0,1)];else{c=(x+y*2)%9===0&&hash(x>>1,y>>1)<.5?'#1b2148':noise(x*.02,y*.03,8)>.6?'#12163a':'#0d1030'}px(g,x,y,c)}
  for(const[a,b]of[[-62,-30],[62,-30],[-62,34],[62,34]]){disc(g,360+a,250+b,27,16,P.wood[1]);disc(g,360+a,252+b,24,13,P.ink)}for(const[a,b]of[[-1,-1],[1,-1]])for(let i=-62;i<=62;i++){const X0=360+i,Y0=250+(a*b)*i*.52+2;rect(g,X0,Y0-5,1,11,P.gold[1]);rect(g,X0,Y0-4,1,8,P.gold[(i+80)%7<2?2:3]);px(g,X0,Y0-4,P.gold[4])}
  for(let i=0;i<120;i++){const a=i/120*TAU;if(i%3)rect(g,360+cos(a)*318,250+sin(a)*157,4,2,P.gold[i%2?3:2])}},
 enter:S=>bout(S,k=>COMBAT.boss(S,{k,music:FOES[k].music||k,...(RING[k]||{x:360,y:220,box:[90,130,540,215]})}))};
// ring.t keeps running when the pair falls and the fight starts over
const bout=async(S,fight)=>{const k=ring.k,me=ring.on={};S.until(()=>{if(ring.on===me&&!G.busy&&G.ents.some(e=>e.foe&&e.awake&&!e.dead))ring.t+=STEP;return ring.on!==me});await fight(k);if(ring.on!==me)return;ring.on=0;const s=sd(),r={t:round(ring.t*10)/10,hurt:round(ring.hurt),r:rankOf(k,ring.t,ring.hurt)},b=s.rank[k],best=!b||r.t<b.t;s.rank[k]={t:best?r.t:b.t,hurt:best?r.hurt:b.hurt,r:!b||'SABC'.indexOf(r.r)<'SABC'.indexOf(b.r)?r.r:b.r};S.sfx('win');bringHome();await S.wait(1);await S.fade(1,.6);ring.out={sel:max(0,bosses().indexOf(k)),res:{k,best,...r}}};
// the last boss brings its own stage
if(AREAS.loom_arena&&typeof TENTH!=='undefined'){const Z=AREAS.loom_arena;AREAS.side_night={...Z,id:undefined,noSide:1,exits:[],triggers:[],enter:S=>{G.save.flags.l8_film=1;return bout(S,()=>TENTH.fight(S))}}}
const rematch=k=>{Object.assign(ring,{k,on:0,t:0,hurt:0});enter(9,k==='tenthnight'&&AREAS.side_night?'side_night':'side_ring')};
// New Game Plus, one new rule: one heart. What hits one hits both, what mends one mends both
const carry=v=>{const s=sd(),o=v.side||{};Object.assign(s,JSON.parse(JSON.stringify({fish:o.fish||{},bag:o.bag||{},rank:o.rank||{},plus:(o.plus||0)+1})));for(const k in v.inv)if(ITEMS[k]&&/charm|cloth|pattern|trinket/.test(ITEMS[k].kind))G.save.inv[k]=v.inv[k];for(const l of['cloth_plum','cloth_navy','cloth_moss','cloth_charcoal','pattern_poncho','pattern_vest'])if(v.flags[l])G.save.flags[l]=1;if(v.flags.third_charm)G.save.flags.third_charm=1;G.save.coins=v.coins||0;G.save.charms=JSON.parse(JSON.stringify(v.charms))};
const oneHeart=()=>{if(!G.save.side||!G.save.side.plus)return;const[a,b]=G.heroes;if(!a||!b)return;const mx=min(a.max,b.max);if(a._one===undefined||b._one===undefined){a._one=b._one=min(a.hp,b.hp,mx)}else{const v=clamp(a._one+(a.hp-a._one)+(b.hp-b._one),0,mx);a._one=b._one=v}
 for(const h of[a,b]){h.hp=h.uiHp=a._one;if(h.hp<=0&&h.st!=='down'&&!G.busy){setSt(h,'down',1e9);h.ko=0;emit('down',h.id)}}};

/* ---------- screens, in the frame of src/ui.js ---------- */
if(typeof UI!=='undefined'){const K=UI.kit,D=UI.screens,GO=P.gold,CR=P.cream,FO=P.fog;
 D.catch={open(s){s.sel=0},nav(s,k){const d={left:-1,right:1,up:-7,down:7}[k];if(d){if(CID[s.sel+d]){s.sel+=d;sfx('move')}return 1}if(k==='tab'||k==='ok'){UI.back();return 1}return 0},draw(g,s){K.dimmed(g);K.panel(g,40,26,400,218,'THINGS THAT CAME UP');const F=sd().fish,B=sd().bag;CID.forEach((id,i)=>{const x=54+i%7*54,y=44+floor(i/7)*46,f=F[id];K.zone(x,y,50,42,()=>{s.sel=i});rect(g,x,y,48,42,i===s.sel?GO[3]:P.ink);rect(g,x+1,y+1,46,40,f?'#1c2a55':'#14152f');put(g,art(id,0,!f),x+4,y+5);if(f)K.X(g,f,x+45,y+31,{al:1,c:GO[4]})});
  const id=CID[s.sel],C=CATCH[id];if(F[id]){put(g,memo('sd_big'+id,()=>{const c=art(id);return layer(80,60,q=>{q.imageSmoothingEnabled=false;q.drawImage(c,0,0,80,60)})}),64,152);K.X(g,C.n,160,156,{c:GO[4]});K.para(g,C.d,160,172,250,{c:CR[3]});K.X(g,B[id]?B[id]+' in the bucket, for the pot':C.c?'Sells for '+C.c+' buttons':'',160,200,{c:FO[3]})}else K.X(g,'Something is still down there.',240,172,{al:.5,c:FO[2]});K.X(g,CID.filter(k=>F[k]).length+' of '+CID.length,54,226,{c:FO[3]});K.hints(g,[['Esc','back']],370,222)}};
 const can=m=>Object.entries(m.need).every(([k,n])=>(sd().bag[k]||0)>=n);
 D.cook={items:()=>[...Object.entries(MEALS).map(([id,m])=>({id,m,ok:()=>{if(!can(m)){sfx('deny');return}const f=picked;picked=null;UI.back();f(id)}})),{n:'Not hungry',ok:UI.back}],close(){G.mode='play';if(picked){const f=picked;picked=null;f(null)}},draw(g,s,L){K.dimmed(g);K.panel(g,60,14,360,242,'WHAT SHALL WE HAVE?');L.forEach((it,i)=>{const y=28+i*21,on=i===s.sel;K.zone(70,y,340,20,k=>{if(k==='hover')s.sel=i;else UI.press('ok')});if(on)K.bar(g,70,y,340,19);if(on)K.bead(g,79,y+9);if(!it.m)return K.X(g,it.n,94,y+5,{c:on?GO[5]:CR[3]});const c=can(it.m);K.X(g,it.m.n,94,y+5,{c:c?on?GO[5]:CR[3]:FO[1]});let x=400;for(const[k,n]of Object.entries(it.m.need).reverse()){const h=sd().bag[k]||0;K.X(g,h+'/'+n,x,y+6,{al:1,c:h>=n?P.moss[5]:FO[2]});x-=18;const kn=sd().fish[k];put(g,memo('sd_s'+k+(kn?1:0),()=>layer(27,20,q=>{q.imageSmoothingEnabled=false;q.drawImage(art(k,0,!kn),0,0,27,20)})),x-28,y);x-=36}});const m=L[s.sel].m;K.para(g,m?m.d:'The fire will still be here later.',240,226,330,{al:.5,c:CR[3]})}};
 D.after={items:()=>[{n:'Choose Again',d:'Back to the end of the pier, for the last choice.',ok:()=>{const[n,v]=home();UI.fresh();if(G.net==='off')G.players=v.players===2?2:1;loadGame(n)}},{n:'Choose a Chapter',d:'Any chapter, as you first walked into it. Your finished story stays as it is.',ok:()=>UI.go('chapters')},{n:'Boss Rematches',d:'Best times and ranks, in the Button Ring.',ok:()=>UI.go('rematch')},{n:'New Game Plus',d:'From the start, with your clothes, charms and buttons. One new rule: one heart. What hits one of you hits you both.',ok:()=>{const v=home()[1];UI.go('slots',{fresh:1,plus:v,sel:max(0,UI.slots().findIndex(s=>!s)),keep:{names:v.names,look:v.look}})}},{n:'Back',ok:UI.back}],draw(g,s,L){K.backdrop(g,s.t);K.panel(g,112,82,256,164,'AFTER THE END');K.list(g,s,L,124,96,232,{rh:20});const d=L[s.sel].d;if(d)K.para(g,d,240,200,232,{al:.5,c:FO[4]})}};
 D.chapters={items:()=>FIRST.slice(1).map((id,i)=>({n:(i+1)+'  '+UI.CHN[i+1],off:!AREAS[id],ok:()=>chapter(i+1)})),draw(g,s,L){K.backdrop(g,s.t,1);K.panel(g,110,22,260,226,'CHOOSE A CHAPTER');K.list(g,s,L,122,38,236,{rh:21,left:1});K.X(g,sd2().filter(k=>k.startsWith('t'+(s.sel+1)+'_')).length+' of 3 loose threads found',240,232,{al:.5,c:FO[3]})}};
 const sd2=()=>{const h=home();return Object.keys((h&&h[1].side||{}).thr||{})},mmss=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');
 D.rematch={items:()=>[...bosses().map(k=>({k,n:FOES[k].name||k,ok:()=>rematch(k)})),{n:'Back',ok:UI.back}],draw(g,s,L){K.backdrop(g,s.t,1);K.panel(g,50,22,380,226,'THE BUTTON RING');const h=home(),R=(h&&h[1].side||{}).rank||{};L.forEach((it,i)=>{const y=38+i*21,on=i===s.sel,r=R[it.k];K.zone(62,y,356,20,k=>{if(k==='hover')s.sel=i;else UI.press('ok')});if(on)K.bar(g,62,y,356,19);if(on)K.bead(g,71,y+9);K.X(g,it.n,86,y+5,{c:on?GO[5]:CR[3]});if(it.k){K.X(g,r?mmss(r.t):'not yet',360,y+5,{al:1,c:r?CR[4]:on?CR[3]:FO[1]});if(r)K.X(g,r.r,396,y+2,{k:2,al:.5,c:r.r==='S'?GO[5]:r.r==='A'?P.teal[5]:CR[3]})}});if(s.res)K.X(g,`${mmss(s.res.t)}, ${s.res.hurt} damage taken: ${s.res.r}${s.res.best?'. Best time!':''}`,240,226,{al:.5,c:GO[4]});else K.X(g,'Be quick and do not get hurt to earn an S.',240,226,{al:.5,c:FO[3]})}}}
return{fish,cook,hidden,tailor,water,spot,meal,fed,done,carry,chapter,rematch,count,rankOf,snapshot,flagsAt,M,CATCH,MEALS,IDEA,plan:props,areasOf,bosses,ring}})();
S.fish=o=>SIDE.fish(S,o);S.cook=()=>SIDE.cook(S);
