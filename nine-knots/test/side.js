// logic of src/side.js without a browser: fishing, cooking, the nine thread ideas, tailor, one heart, chapter snapshots, replays leave the finished save alone
const assert=require('assert'),E=require('./env')(['src/ui.js','src/side.js'],'SIDE,UI,MENU,CHARS,KEY,BOT,down,localStorage');const{G,AREAS,SIDE,UI,FOES,S,step,openArea,run,BOT,PAD,hypot}=E;
CHARS=E.CHARS;Object.assign(CHARS,{opts:{},rows:[],warm(){}});const LS=E.localStorage,tick=()=>new Promise(r=>setImmediate(r)),go=async(n,f)=>{for(let i=0;i<n;i++){step();if(i%8===0)await tick();if(f&&f())return i}return n};
const mkA=(id,ch,o={})=>AREAS[id]={name:id,ch,w:1200,h:500,spawns:{start:[200,250],mid:[700,250]},solids:[[400,0,60,200]],paint(){},...o};
for(const[c,id]of['ch1_low','orchard_gate','theatre_street','dye_gate'].entries())mkA(id,c+1);mkA('ch1_b',1);mkA('mem_1',1);
E.ITEMS.patch={name:'Patch'};
(async()=>{
// solo, the game plays the other part: both ways round must bring things up
G.mode='play';G.test=1;openArea('ch1_low');let out;
for(const lead of[0,1]){G.lead=lead;out=null;BOT[0]=p=>{const M=SIDE.M,h=M.hk;for(const k of['strike','dodge','thread','act'])p[k]=0;p.x=p.y=0;if(!M.on||M.ph==='end'||G.dlg){p.act=G.frame%20<3?1:0;return}if(lead===0)p.thread=h&&h.ph==='calm'?1:0;else{if(M.st==='up'){const f=M.fish[0];if(f){p.x=Math.sign(f.x-M.cx);p.strike=Math.abs(f.x-M.cx)<20&&G.frame%16<3?1:0}}else if(h&&h.ph==='tug')p.x=h.dir}};
 run(async S=>{out=await SIDE.fish(S,{table:1})});const n=await go(9000,()=>out);assert(out,'fishing ends');assert(out.length>=3&&out.length<=22,'catches '+out.length);console.log('fishing as',lead?'needle':'hauler',out.length,'caught in',(n/60).toFixed(0)+'s',out.join(' '));assert.equal(G.busy,0)}
// hauling through every pull loses the catch
BOT[0]=p=>{for(const k of['strike','dodge','thread','act'])p[k]=0;p.x=p.y=0;if(SIDE.M.ph==='end'||G.dlg)p.act=G.frame%20<3?1:0;else p.thread=1};G.lead=0;out=null;const n0=SIDE.M;run(async S=>{out=await SIDE.fish(S,{table:3})});await go(9000,()=>out);assert(out,'ends');BOT[0]=null;console.log('hauling blindly',out.length);
// supper
G.save.side.bag={sardine:2};let ate;run(async S=>{ate=await SIDE.cook(S)});await go(5);assert.equal(UI.screen(),'cook');UI.press('down');UI.press('ok');await go(900,()=>ate);assert.equal(ate,'stew');assert.equal(G.save.side.bag.sardine,0);assert.equal(G.heroes[0].max,125);assert.equal(G.heroes[0].hp,125);assert.equal(UI.charm('rowan','hp'),25);E.emit('sfx','save');assert.equal(SIDE.meal('hp'),0);assert.equal(G.heroes[0].max,100);
ate=1;run(async S=>{ate=await SIDE.cook(S)});await go(5);UI.press('back');await go(30);assert.equal(ate,null);assert.equal(G.mode,'play');assert.equal(G.busy,0);
// three threads in a chapter, on free ground, the same every time
const hid=JSON.stringify(SIDE.hidden(1)),L=Object.values(SIDE.hidden(1)).flat();assert.equal(L.length,3);assert.equal(hid,JSON.stringify(SIDE.hidden(1)));
// every idea can be done by two, and by one with the partner AI's help
G.net='off';for(const solo of[0,1])for(let i=0;i<9;i++){G.players=solo?1:2;BOT[0]=BOT[1]=null;openArea('ch1_b');const[a,b]=G.heroes,p={i,x:700,y:300,hx:700,hy:300,k:0,side:'thr',tid:'x'+solo+i,ch:1,n:0,st:[[720,300],[750,300],[780,300]]};if(solo)G.A.ai=()=>1;else delete G.A.ai;G.props=[p];const P=(h,x,y)=>{h.x=x;h.y=y};
 const cut=n=>{for(let k=0;k<n;k++)for(const h of solo?[a]:[a,b])E.emit('strike',h.id,0)};let f=()=>{};P(a,650,300);P(b,solo?665:750,300);
 if(i===0)P(b,solo?750:780,300);if(i===1)f=k=>P(a,700+Math.cos(k/20)*40,300+Math.sin(k/20)*40);if(i===3)f=()=>{const d=hypot(p.x-a.x,p.y-a.y)||1;P(a,a.x+(p.x-a.x)/d*2,a.y+(p.y-a.y)/d*2);P(b,735,300)};if(i===4||i===5){P(a,690,300);P(b,712,300);f=k=>k%30===0&&cut(1)}if(i===6)f=k=>{const q=p.st[Math.min(2,k/20|0)];P(a,q[0],q[1])};
 if(i===7)f=()=>{if(solo){P(a,700,300);a.st='dodge';a.stT=1}else{P(b,700,300);E.emit('landed',b.id)}};if(i===8){P(a,690,300);P(b,solo?720:780,300);BOT[0]=q=>{q.thread=1}}
 const k=await go(400,((c)=>()=>{f(c++);return G.save.side.thr[p.tid]})(0));assert(k<400,'idea '+i+(solo?' alone':' together'))}
delete AREAS.ch1_b.ai;BOT[0]=null;
// the tailor pays once
G.players=1;G.save.side.thr={};for(let i=0;i<18;i++)G.save.side.thr['a'+i]=1;BOT[0]=p=>{p.act=G.frame%10<3?1:0};let ok=0;run(async S=>{await SIDE.tailor(S);ok=1});await go(4000,()=>ok);assert(ok&&G.save.flags.third_charm&&G.save.inv.patch===5);const c0=G.save.coins;ok=0;run(async S=>{await SIDE.tailor(S);ok=1});await go(2000,()=>ok);assert.equal(G.save.coins,c0);BOT[0]=null;
// one heart
openArea('ch1_b');G.save.side.plus=1;await go(2);let[a,b]=G.heroes;E.hurtHero(a,30);await go(8);assert.equal(b.hp,77);b.hp+=10;await go(1);assert.equal(a.hp,87);a.inv=0;await go(60);a.inv=0;E.hurtHero(a,130);await go(8);assert.equal(b.st,'down');G.save.side.plus=0;
// snapshots, then a replay that must not touch the finished story
await go(400);G.save=E.newSave();G.slot=2;G.test=0;openArea('ch1_low');G.save.flags.a=1;G.save.flags.q=1;G.save.knots=8;openArea('orchard_gate');G.save.flags.q=2;G.save.flags.done=1;G.save.flags.end=1;G.save.coins=50;E.saveGame();assert.deepEqual(SIDE.flagsAt(G.save.side,2),{a:1,q:1});
assert(SIDE.done());UI.title();const before=JSON.parse(LS.getItem(E.KEY(2)));SIDE.chapter(2);assert.equal(G.area,'orchard_gate');assert.equal(G.slot,0);assert.deepEqual({...G.save.flags},{a:1,q:1});assert.equal(G.save.knots,8);G.save.side.fish.crab=3;G.save.flags.a=9;E.saveGame();const after=JSON.parse(LS.getItem(E.KEY(2)));assert.equal(after.side.fish.crab,3);assert.deepEqual(after.flags,before.flags);assert.equal(after.coins,50);
assert.deepEqual(UI.unpack(UI.pack(after)).side.fish,{crab:3});
// new game plus keeps the wardrobe and charms, not the story
after.inv={cork:1,letter:1};after.side.rank={x:{t:1,hurt:0,r:'S'}};G.save=E.newSave();SIDE.carry(after);assert.deepEqual(G.save.inv,{cork:1});assert.equal(G.save.side.plus,1);assert(!G.save.flags.a);assert.equal(SIDE.rankOf('hollis',100,10),'S');assert.equal(SIDE.rankOf('hollis',400,10),'C');
console.log('side ok')})().catch(e=>{console.error(e);process.exit(1)});
