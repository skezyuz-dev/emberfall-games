// Two separate Chrome profiles play together through the real online service. Needs Chrome and the internet.
// node tests/coop.js skyfall | sun     (the RPG has its own: node rpg/src/test-rejoin.js)
const chrome=require('../rpg/src/test-play'),assert=require('assert'),path=require('path'),{pathToFileURL}=require('url');
const url=(p,q='')=>pathToFileURL(path.resolve(__dirname,'..',p,'index.html')).href+q;
const until=async(p,x,ms=40000)=>{for(let i=0;i<ms;i+=200){if(await p.ev(x))return;await p.sleep(200);}throw Error('timed out: '+x);};
const two=f=>chrome(a=>chrome(b=>f(a,b)));
const T={
 skyfall:()=>two(async(a,b)=>{
  await a.open(url('skyfall'));await b.open(url('skyfall'));
  await until(a,"typeof G==='object'&&typeof NET==='object'&&!!G.save");await until(b,"typeof G==='object'&&typeof NET==='object'&&!!G.save");
  const names=[await a.ev('G.save.h.map(h=>h.name)'),await b.ev('G.save.h.map(h=>h.name)')];console.log('random names:',names.join(' | '));
  assert(names.flat().every(n=>RegExp('^[A-Z][a-z]+$').test(n)));
  await b.ev("G.save.h[1].name='Guesty';1");await b.ev('window.shipBefore=JSON.stringify(G.save.ship)');
  await a.ev("NET.hostRoom();1");await until(a,"/^[A-Z]{6}$/.test(NET.code||'')");
  await b.ev("NET.join('"+await a.ev('NET.code')+"');1");await until(a,'NET.host===1');await until(b,'NET.guest===1');
  await until(a,"G.save.h[1].name==='Guesty'");console.log('joined, host sees the guest name');
  await a.ev('closeMenu(1);play(0,0);1');
  // skip the opening scenes until both can walk
  await a.ev("window.sk=setInterval(()=>{if(G.mode==='cut')G.skip=true},100);1");
  await until(a,"G.mode==='play'&&G.heroes.length===2",60000);await a.ev('clearInterval(sk);1');
  await until(b,"G.lvl&&G.heroes.length===2&&G.lvl.id==='"+await a.ev('G.lvl.id')+"'");console.log('same level on both:',await b.ev('G.lvl.id'));
  const pos="[G.heroes[1].x,G.heroes[1].y]",p0=await a.ev(pos);
  for(const k of['KeyD','KeyS','KeyA','KeyW']){await b.ev(`dispatchEvent(new KeyboardEvent('keydown',{code:'${k}'}));1`);await b.sleep(500);const p=await a.ev(pos);await b.ev(`dispatchEvent(new KeyboardEvent('keyup',{code:'${k}'}));1`);if(Math.hypot(p[0]-p0[0],p[1]-p0[1])>8){var moved=1;break;}}
  assert(moved,'guest keys move hero two on the host');console.log('guest controls their own hero');
  // rubbish from a hostile partner
  await b.ev("for(const m of [5,'x',{t:'in'},{t:'in',h:5,d:{},x:1e9,y:NaN},{t:'in',h:Array(5000).fill('atk'),d:[],x:0,y:0},{t:'look'},{t:'look',v:{w:'constructor',sk:['constructor','toString','valueOf'],name:'<img src=x onerror=boom>',look:{skin:1e9}}},{t:'ready',v:1e9}])NET.c.send(m);1");
  await a.sleep(1200);const h=await a.ev("({w:G.save.h[1].w,n:G.save.h[1].name,x:NET.inb.x,q:NET.inb.q.length,on:NET.host,e:G.errors})");
  assert(h.w==='twins'&&!/[<>=]/.test(h.n)&&Math.abs(h.x)<=1&&h.q<=64&&h.on===1&&!h.e.length,JSON.stringify(h));console.log('hostile messages ignored');
  await b.ev("NET.close();1");await until(a,'!NET.host');assert.strictEqual(await b.ev('JSON.stringify(G.save.ship)'),await b.ev('shipBefore'));
  await b.ev("NET.join('"+await a.ev('NET.code')+"');1");await until(a,'NET.host===1');console.log('left and rejoined with the same code');
  assert.deepStrictEqual([await a.ev('G.errors'),await b.ev('G.errors')],[[],[]]);
 }),
 sun:()=>two(async(a,b)=>{
  await a.open(url('dont-drop-the-sun'));await b.open(url('dont-drop-the-sun'));await until(a,"NET.state==='code'");await until(b,"NET.state==='code'");
  await a.ev("NET.openRoom('host',LINK.code());NET.host(0);go({k:'lobby',online:1});1");const code=await a.ev('NET.code()');assert(/^[2-9A-Z]{6}$/.test(code));
  await b.ev("SAVE.d.h=2;NET.openRoom('guest','"+code+"');go({k:'online',look:'"+code+"'},1);1");
  await until(a,'NET.guests().length===1');await until(b,"NET.role==='guest'");console.log('joined by code, link:',await a.ev('NET.room.how()'));
  await until(a,"SC.k==='lobby'");
  await a.ev("startRun({diff:0,endless:1,pl:[{hero:0,ctl:'local',dev:'solo',peer:NET.me},{hero:2,ctl:'net',peer:NET.guests()[0].peer}]},false);1");
  await until(b,"!!RUN&&!!W&&W.pl.length===2");assert.deepStrictEqual(await b.ev('RUN.pl.map(p=>[p.hero,p.ctl])'),[[0,'net'],[2,'local']]);console.log('both in the same room, each with their own hero');
  await until(a,"W.st==='fight'",30000);const x0=await a.ev('[W.pl[1].x,W.pl[1].y]');let moved=0;
  for(const k of['KeyD','KeyS','KeyA','KeyW']){await b.ev(`for(const t of[document,window])t.dispatchEvent(new KeyboardEvent('keydown',{code:'${k}',key:'${k[3].toLowerCase()}'}));1`);await b.sleep(600);const p=await a.ev('[W.pl[1].x,W.pl[1].y]');await b.ev(`for(const t of[document,window])t.dispatchEvent(new KeyboardEvent('keyup',{code:'${k}',key:'${k[3].toLowerCase()}'}));1`);if(Math.hypot(p[0]-x0[0],p[1]-x0[1])>5){moved=1;break;}}
  assert(moved,'the guest moves their hero on the host screen');console.log('guest controls their own hero');
  await b.ev("NET.put({p:[NaN,1e99,'x',{},null,NET.rs],ac:[5,null,[1e8,'constructor'],[1e8+1,'card',0,0,'__proto__']]});1");await a.sleep(800);
  assert(await a.ev("W.pl.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))"));console.log('hostile messages ignored');
  await b.ev('NET.leave();goTitle();1');await until(a,"RUN.pl[1].ctl==='ai'");console.log('guest left, the AI took over');
 })};
const k=process.argv[2];if(!T[k])throw Error('say skyfall or sun');
T[k]().then(()=>console.log(k,'co-op ok')).catch(e=>{console.error(k,'FAILED',e.message);process.exitCode=1;});
