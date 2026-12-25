// node src/test-net.js : link logic against a fake PeerJS (real service was checked in the browser)
const assert=require('assert'),fs=require('fs'),vm=require('vm');
const E=()=>{const h={};return{on(k,f){(h[k]??=[]).push(f);},emit(k,...a){(h[k]||[]).forEach(f=>f(...a));}};};
const rooms={},tick=()=>new Promise(r=>setTimeout(r,5));
class Peer{constructor(id){Object.assign(this,E());this.id=id;this.cs=[];if(id)rooms[id]=this;setTimeout(()=>this.emit('open'));}
 connect(id){const a=E(),b=E(),t=rooms[id];if(!t){setTimeout(()=>this.emit('error',{type:'peer-unavailable'}));return a;}
  const link=(x,y)=>{x.open=true;x.send=d=>{assert(JSON.stringify(d).length<16300);const j=JSON.stringify(d);setTimeout(()=>y.open&&y.emit('data',JSON.parse(j)));};x.close=()=>{if(!x.open)return;x.open=y.open=false;setTimeout(()=>{x.emit('close');y.emit('close');});};};
  link(a,b);link(b,a);this.cs.push(a);this.raw=a;t.cs.push(b);setTimeout(()=>{t.emit('connection',b);b.emit('open');a.emit('open');});return a;}
 destroy(){this.destroyed=true;if(this.id)delete rooms[this.id];this.cs.forEach(c=>c.close());}}
let last;const src=fs.readFileSync(__dirname+'/net.js','utf8')+';NET';
const make=()=>vm.runInNewContext(src,{Peer:class extends Peer{constructor(i){super(i);last=this;}},crypto:globalThis.crypto,setTimeout:(f,ms)=>{const t=setTimeout(f,ms);if(ms>500)t.unref();return t;},clearTimeout,setInterval:(f,ms)=>{const t=setInterval(f,ms);t.unref();return t;},clearInterval,console:{warn(){}},document:{}});
(async()=>{
 const H=make(),G=make(),X=make(),hg=[],gg=[],xg=[];let hc=0,gc=0;
 const id=await H.host({data:m=>hg.push(m),close:()=>hc++});assert(/^[A-HJKMNP-Z2-9]{6}$/.test(id));
 await assert.rejects(G.join('ZZZZZZ',{}),e=>/No open game/.test(e.message));
 await G.join(id,{data:m=>gg.push(m),close:()=>gc++});const raw=last.raw;await tick();
 H.send({t:'big',x:'é"'.repeat(30000)});for(let i=0;i<20;i++)H.send({t:'n',i});G.send({t:'hi'});await tick();await tick();
 assert.equal(gg[0].x.length,60000);assert.deepEqual(gg.slice(1).map(m=>m.i),[...Array(20).keys()]);assert.equal(hg.length,1);
 for(const bad of[null,5,'x',{},{s:7,end:1},{s:'{bad',end:true},{s:'[]',end:true},{s:'{"t":4}',end:true},{s:'null',end:true}])raw.send(bad);await tick();assert.equal(hg.length,1);assert.equal(hc,0);
 await X.join(id,{data:m=>xg.push(m),close(){}});await tick();assert.equal(xg[0].t,'full');assert.equal(hc,0);
 G.close();await tick();assert.equal(hc,1);assert.equal(gc,0);
 await G.join(id,{data:m=>gg.push(m),close:()=>gc++});await tick();G.send({t:'again'});await tick();assert.equal(hg.at(-1).t,'again');
 for(let i=0;i<60;i++)last.raw.send({s:'y'.repeat(5000)});await tick();await tick();assert.equal(hc,2); // flood is cut off
 H.close();await tick();assert.equal(gc,1);console.log('net ok');
})().catch(e=>{console.error(e);process.exit(1);});
