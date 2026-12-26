// NET: online play for two homes. The host runs the game, the guest (always wren) sends input and draws what comes back.
/* FOR THE MENU
 NET.host()        open a room. NET.code is the 5 letter code to read out. Works from the title or in the middle of a game.
 NET.join(code)    join a room (small letters are fine). The same code works again after a lost connection, and the guest retries alone for 90 s.
 NET.leave()       leave or close the room. A guest lands on the title (G.mode='title').
 NET.state         'off' | 'opening' | 'waiting' (host: room open, nobody in it) | 'joining' | 'on' | 'lost' (guest: trying again)
 NET.msg           one plain sentence to show under the menu, '' when there is nothing to say
 NET.watch.push(f) f(NET) runs whenever state, code or msg changes
 G.net             'off' | 'host' | 'guest' (host only while the partner is connected; otherwise the AI plays wren)
 Guest menus: no save, load or chapter items when G.net==='guest'. Wardrobe on the guest: write G.save.look.wren and G.save.charms.wren, NET notices and sends them.
 Opening any menu (G.mode='menu') pauses both. On join NET sets G.mode='play' and G.menu=null, so close your panels when state becomes 'on'.
 Saves: the guest keeps a copy after every host save, in the slot of the same shared story or the first empty one (NET.copySlot). With slots 1 to 3 full it goes to 4 or higher: list those too when readSave(n) finds one.
 FOR AREA AND FOE BUILDERS
 Entities, props, lights, solids[].off, the thread, dialogue, films, fades and save.flags are copied by themselves: plain values on the object travel, functions and names starting with _ do not.
 State kept in your own variable: G.sync.myname=()=>M (return the live plain object, or null). The guest's own object receives the values. G.sync.myname.skip=['key'] leaves out large things the guest never draws.
 spawn({k:'thing',draw}) needs G.kinds.thing={draw} so that the guest can draw it too. MOD.update never runs on the guest. */
const NET=(()=>{'use strict';
const PRE='nineknots-',ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',SNAP=3,now=()=>performance.now()/1000,has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const VER=(()=>{let h=2166136261;const s=typeof document!=='undefined'&&document.currentScript?document.currentScript.textContent:'';for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)+'.'+s.length.toString(36)})();
const N={state:'off',msg:'',code:'',watch:[],copySlot:0,ver:VER,stat:{out:0,snaps:0,err:0}};let role=null,room=null,lk=null,heard=0,peerHid=0,hold=0,couch=1,timer=0;
const set=(state,msg)=>{N.state=state;if(msg!==undefined)N.msg=msg;for(const f of N.watch)try{f(N)}catch(e){console.error('net watch',e)}};

/* ---------- transport: anything with send(string), close(), buffered(), and data/gone callbacks. Tests swap N.transport ---------- */
N.transport=(asHost,code,cb)=>{const p=asHost?new Peer(PRE+code,{debug:0}):new Peer({debug:0});
 const wire=c=>{const t={send:s=>{if(c.open)c.send(s)},close:()=>c.close(),buffered:()=>c.dataChannel?c.dataChannel.bufferedAmount:0};c.on('data',d=>t.data&&t.data(d));c.on('close',()=>t.gone&&t.gone());c.on('error',()=>t.gone&&t.gone());c.on('open',()=>cb.peer(t))};
 p.on('open',()=>{cb.ready();if(!asHost)wire(p.connect(PRE+code,{reliable:true,serialization:'raw'}))});
 p.on('connection',c=>{if(asHost&&c.serialization==='raw')wire(c);else c.close()});p.on('error',e=>cb.fail(String(e.type)));
 p.on('disconnected',()=>setTimeout(()=>{if(!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},3000));return{close:()=>p.destroy()}};

/* ---------- link: numbered messages, put back in order, asked for again when missing, long ones cut up. Received text is only ever parsed as JSON ---------- */
const clean=(k,v)=>{if(k==='__proto__'||k==='constructor'||k==='prototype')return undefined;if(typeof v==='number'&&!(abs(v)<=1e12))return 0;return typeof v==='string'&&v.length>4000?v.slice(0,4000):v};
const link=(tr,limit,onmsg,dead)=>{let out=0,want=0,buf='',gap=0,asked=0,over=false;const log=new Map,held=new Map;const L={
 send(o){const s=JSON.stringify(o);for(let i=0;i<s.length||!i;i+=15000){const m=out+(i+15000<s.length?'+':'|')+s.slice(i,i+15000);log.set(out,m);log.delete(out-600);out++;N.stat.out+=m.length;tr.send(m)}},
 buffered:()=>tr.buffered(),close(){over=true;tr.data=tr.gone=null;try{tr.close()}catch(e){}},
 check(){if(!held.size){gap=0;return}const t=now();if(!gap)gap=t;if(t-gap<.15)return;if(t-gap>10)return dead();if(t-asked>.2){asked=t;const miss=[];for(let n=want;miss.length<40&&n<want+400&&held.size;n++){if(!held.has(n))miss.push(n);if(n>max(...held.keys()))break}tr.send('?'+miss.join(','))}}};
 tr.gone=()=>{if(!over)dead()};
 tr.data=d=>{if(over)return;if(typeof d!=='string'||d.length>15020)return dead();heard=now();
  if(d[0]==='?'){d.slice(1).split(',').slice(0,40).forEach(n=>{if(log.has(+n))tr.send(log.get(+n))});return}
  const m=/^(\d{1,9})([|+])/.exec(d);if(!m)return dead();const n=+m[1];if(n<want||held.has(n)||n>want+600)return;held.set(n,[m[2],d.slice(m[0].length)]);
  while(!over&&held.has(want)){const[c,s]=held.get(want);held.delete(want);want++;gap=0;buf+=s;if(buf.length>limit)return dead();if(c==='|'){let o=null;try{o=JSON.parse(buf,clean)}catch(e){return dead()}buf='';if(!o||typeof o!=='object'||typeof o.k!=='string')return dead();onmsg(o)}}
  if(held.size)L.check()};return L};

/* ---------- plain copies of live state, and putting them back ---------- */
const entRef=v=>v.id!==undefined&&G.ents.includes(v),SKIP=new Set(['id','pad','act','stuck','lost']);
const pack=(v,d=3)=>{const t=typeof v;if(t==='number')return v!==v?0:abs(v)>1e9?Math.sign(v)*1e9:Math.round(v*1000)/1000;if(t==='string'||t==='boolean')return v;if(v===null)return null;if(t!=='object')return undefined;
 if(entRef(v))return{$e:v.id};const pi=G.props?G.props.indexOf(v):-1;if(pi>=0)return{$p:pi};if(d<=0)return undefined;if(Array.isArray(v))return v.length>300?undefined:v.map(x=>{const q=pack(x,d-1);return q===undefined?null:q});
 const c=Object.getPrototypeOf(v);if(c&&c!==Object.prototype)return undefined;const o={};for(const k in v)if(k[0]!=='_'){const q=pack(v[k],d-1);if(q!==undefined)o[k]=q}return o};
// a value that went away travels as GONE and is deleted there too: null and undefined are not the same to the code that draws
const GONE={$u:1},gone=v=>!!v&&typeof v==='object'&&has(v,'$u');
// changes(live, seen, skip) -> {key:new value} or null; seen remembers what the partner already has
const changes=(o,seen,d)=>{let r=null;for(const k in o){if(k[0]==='_'||SKIP.has(k)||typeof o[k]==='function')continue;const v=pack(o[k],d),s=v&&typeof v==='object'?JSON.stringify(v):v;if(v===undefined?seen[k]!=null:seen[k]!==s){if(v===undefined&&!has(seen,k))continue;seen[k]=v===undefined?null:s;(r=r||{})[k]=v===undefined?GONE:v}}
 for(const k in seen)if(seen[k]!==null&&!has(o,k)){seen[k]=null;(r=r||{})[k]=GONE}return r};
const NUM=new Set(['x','y','z','vx','vy','vz','hp','max','r','t','f','sT','stT','i']);
const put=(o,k,v)=>{if(typeof o[k]==='function'||typeof k==='string'&&k[0]==='_')return;const own=o.k===undefined;if(gone(v)){if(own||!NUM.has(k))delete o[k];return}if(NUM.has(k)&&typeof v!=='number'&&!Array.isArray(o)&&!(own&&v===null))return;
 if(v&&typeof v==='object'){if(has(v,'$e')){o[k]=G.ents.find(e=>e.id===v.$e)||null;return}if(has(v,'$p')){o[k]=G.props[v.$p]||null;return}
  if(Array.isArray(v)){const a=Array.isArray(o[k])?o[k].slice(0,v.length):[];v.forEach((x,i)=>put(a,i,x));o[k]=a}else{const b={},c=o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?o[k]:{};for(const q in c)if(has(v,q)||typeof c[q]==='function')b[q]=c[q];for(const q in v)put(b,q,v[q]);o[k]=b}}else o[k]=v};
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=(v,d=0)=>typeof v==='number'?v:d;

/* ---------- host ---------- */
let ev=[],seen=null,serial=0,dlgN=0,dlgO=null,filmN=0,filmO=null,tick=0,inQ=[],inLast=[0,0,0],inAck=0,inAt=0,lastMusic=null,rate=0,rateAt=0;
const known=()=>{seen={e:new Map,p:[],l:[],o:[],g:{},y:{},s:''}};
MOD.event.push((k,a)=>{if(k==='music')lastMusic=a;if(k==='area'){serial++;if(seen){seen.p=[];seen.l=[];seen.o=[]}}if(G.net==='host'&&G.mode!=='menu'&&ev.length<2000)ev.push([k,...a.map(v=>{const q=pack(v,4);return q===undefined?null:q})])});
const byIdx=(list,mem)=>{const r=[];list.forEach((o,i)=>{const c=changes(o,mem[i]||(mem[i]={}),2);if(c)r.push([i,c])});return r};
const snapshot=()=>{const m={k:'s',t:Math.round(G.t*1e4)/1e4,a:inAck},g={},R=G.thread;
 if(G.A&&G.mode!=='title'&&!G.save.pair)G.save.pair=Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(36)).join('');
 const s=JSON.stringify({...G.save,time:0});if(G.A&&G.mode!=='title'&&(s!==seen.s||ev.some(e=>e[0]==='saved'))){seen.s=s;m.v={...G.save}}
 const e=[],live=new Set;for(const o of G.ents){live.add(o.id);let q=seen.e.get(o.id);if(!q)seen.e.set(o.id,q={});if(o.k==='hero')o.acting=!!o.act;const c=changes(o,q,3);if(c)e.push([o.id,c])}const x=[];for(const id of seen.e.keys())if(!live.has(id)){x.push(id);seen.e.delete(id)}if(e.length)m.e=e;if(x.length)m.x=x;
 if(G.A){const p=byIdx(G.props,seen.p),l=byIdx(G.lights,seen.l);if(p.length)m.p=p;if(l.length)m.l=l;const o=byIdx(G.solids.map(s=>({a:s[0],b:s[1],c:s[2],d:s[3],off:s.off?1:0})),seen.o);if(o.length)m.o=o}
 if(G.dlg!==dlgO){dlgO=G.dlg;dlgN++}if(G.film!==filmO){filmO=G.film;filmN++}
 Object.assign(g,{area:G.A&&G.mode!=='title'?G.area:null,at:G.save.at,sn:serial,mode:G.mode,busy:G.busy>0,lock:G.lock,camTo:G.camTo||null,fade:G.fade,stop:G.stop,weather:G.weather||null,nl:G.lights?G.lights.length:0,ns:G.A?G.solids.length:0,
  dn:dlgN,fn:filmN,film:G.film?G.film.id:null,ft:G.film?G.film.t:0,dt:G.dlg?G.dlg.t:0,ds:G.dlg&&G.dlg.sel||0,meter:G.meter||0,hid:hold});
 if(G.dlg){const{t,sel,...d}=G.dlg;g.dlg=d}else g.dlg=null;if(R){const{wraps,path,last,t,...f}=R;g.th=f;g.wr=wraps.map(w=>[w.x,w.y,w.post&&w.post.hgt||12,w.post&&w.post.r||4,w.side||1,round((w.turn||0)*10)/10])}
 const c=changes(g,seen.g,4);if(c)m.g=c;let y=null;for(const n in G.sync){const o=G.sync[n]();if(!o)continue;const no=G.sync[n].skip,q=changes(no?Object.fromEntries(Object.entries(o).filter(([k])=>!no.includes(k))):o,seen.y[n]||(seen.y[n]={}),4);if(q)(y=y||{})[n]=q}if(y)m.y=y;
 if(ev.length){m.w=ev;ev=[]}N.stat.snaps++;lk.send(m)};
const calm=p=>{p.x=p.y=0;for(const a of ACTS){p[a]=0;p.hit[a]=0}};
const hostTick=()=>{const p=PAD[1],t=now();calm(p);if(t-inAt>.5){inLast=[0,0,0];inQ.length=0}let hits=0;
 for(let n=inQ.length>4?2:1;n&&inQ.length;n--){const q=inQ.shift();inLast=[q[1],q[2],q[3]&63];hits|=q[3]>>6;inAck=q[0]}
 if(G.mode==='play'||G.film){p.x=inLast[0];p.y=inLast[1];ACTS.forEach((a,i)=>{const h=hits>>i&1;p.hit[a]=h;p[a]=h||inLast[2]>>i&1});p.hit.swap=p.swap=0;if(!G.film)p.hit.menu=p.menu=0}
 G.lead=0;G.players=1;if(++tick%SNAP===0&&lk.buffered()<250000)snapshot();return hold&&G.mode==='play'};
// everything the guest may say: hello, input, look, pause, ping, goodbye
const fromGuest=m=>{const t=now();if(t-rateAt>1){rateAt=t;rate=0}if(++rate>240)return drop();
 if(m.k==='i'){if(!Number.isInteger(m.n)||!Array.isArray(m.q)||m.q.length>40)return;inAt=t;m.q.forEach((q,j)=>{const n=m.n+j;if(!Array.isArray(q)||q.length!==3||q.some(v=>typeof v!=='number'))return;if(n<=(inQ.length?inQ[inQ.length-1][0]:inAck))return;const l=max(1,hypot(q[0],q[1]));inQ.push([n,q[0]/l,q[1]/l,q[2]&4095])});if(inQ.length>40)inQ.splice(0,inQ.length-40)}
 else if(m.k==='look'){if(isObj(m.look)){const o={...G.save.look.wren};for(const k in CHARS.opts)if(Number.isInteger(m.look[k])&&m.look[k]>=0&&m.look[k]<CHARS.opts[k].length)o[k]=m.look[k];G.save.look.wren=o}
  // only charms the pair owns, each worn once
  if(Array.isArray(m.charms)&&m.charms.length<=(G.save.flags.third_charm?3:2)){const other=G.save.charms.rowan;G.save.charms.wren=[...new Set(m.charms)].filter(c=>typeof c==='string'&&has(ITEMS,c)&&ITEMS[c].kind==='charm'&&num(+(G.save.inv[c]||G.save.flags[c]))>(other.includes(c)?1:0))}}
 else if(m.k==='pause')hold=m.v===true?1:0;else if(m.k==='p')peerHid=m.h===true;else if(m.k==='bye')drop('Your partner left. The room is still open: '+N.code)};
const hostStart=l=>{lk=l;heard=inAt=now();inQ=[];inLast=[0,0,0];inAck=0;hold=peerHid=0;known();ev=lastMusic?[['music',...lastMusic.map(v=>v===undefined?null:v)]]:[];couch=G.players;G.players=1;G.lead=0;G.net='host';l.send({k:'ok'});set('on','Your partner is here.')};
const drop=why=>{if(lk){lk.close();lk=null}hold=peerHid=0;if(role==='host'){if(G.net==='host'){G.net='off';G.players=couch;calm(PAD[1])}set('waiting',why||'Connection lost. Your partner can join again with '+N.code)}else if(role==='guest')lost()};
const code5=()=>Array.from(crypto.getRandomValues(new Uint32Array(5)),n=>ABC[n%24]).join('');
N.host=()=>{if(role==='host')return N.code;N.leave();role='host';let c=null;try{c=sessionStorage.getItem('nk:room')}catch(e){}openRoom(/^[A-Z]{5}$/.test(c||'')?c:code5(),0);return N.code};
const openRoom=(code,tries)=>{N.code=code;set('opening','Opening a room...');let mine=null;const old=()=>role!=='host'||room!==mine;
 mine=room=N.transport(true,code,{ready:()=>{if(old())return;try{sessionStorage.setItem('nk:room',code)}catch(e){}if(N.state==='opening')set('waiting','Your code is '+code+'. Waiting for your partner.')},
  peer:tr=>{if(old()){tr.close();return}let ok=false,l=null;l=link(tr,8000,m=>{if(ok){if(lk===l)fromGuest(m);return}if(m.k!=='hi')return l.close();const no=lk&&now()-heard<3&&N.state==='on'?'full':m.v!==VER?'version':null;if(no){l.send({k:'no',r:no});setTimeout(l.close,1500);if(no==='version')set(N.state,'Your partner has a different version of the game. Send them your file.');return}if(lk)lk.close();ok=true;hostStart(l)},()=>{l.close();if(lk===l)drop()})},
  fail:t=>{if(old())return;if(t==='unavailable-id'&&tries<4){room.close();openRoom(code5(),tries+1)}else if(t!=='peer-unavailable'&&N.state==='opening'){N.leave();set('off','Could not reach the co-op service. Check the internet connection.')}}})};

/* ---------- guest ---------- */
let Q=[],cur=0,clk=0,base=null,jit=.02,me=null,off=[0,0],inp=[],inN=0,sent=0,area=-1,gs={},lookSent='',lookAt=0,since=0,retry=0,pend={},pausedSent=false,slot=0;
N.join=code=>{code=String(code||'').trim().toUpperCase();if(!/^[A-Z]{5}$/.test(code)){set(N.state,'A code is five letters.');return false}N.leave();role='guest';N.code=code;set('joining','Looking for the room...');since=now();dial();return true};
const dial=()=>{if(room)room.close();retry=now();let mine=null;const old=()=>role!=='guest'||room!==mine;mine=room=N.transport(false,N.code,{ready(){},
  peer:tr=>{if(old()){tr.close();return}let l=null;l=lk=link(tr,2e6,fromHost,()=>{l.close();if(lk===l)drop()});heard=now();l.send({k:'hi',v:VER})},
  fail:t=>{if(old()||N.state==='on')return;if(N.state==='joining'){N.leave();set('off',t==='peer-unavailable'?'No room with that code. Check the letters, and that the room is still open.':'Could not reach the co-op service. Check the internet connection.')}}})};
const lost=()=>{if(N.state==='joining'){N.leave();set('off','The room did not answer.');return}if(N.state!=='lost'){since=now();retry=since-2}set('lost','Connection lost. Trying again...')};
const begin=()=>{Q=[];base=null;inp=[];pend={};area=-1;gs={};me=null;off=[0,0];inN=0;pausedSent=false;hold=peerHid=0;slot=0;waits.length=0;G.net='guest';G.players=1;G.lead=1;G.busy=G.runs=0;G.stop=G.slow=0;G.film=G.dlg=G.menu=G.camTo=null;G.fade=0;G.A=G.area=null;G.ents=[];G.heroes=[];G.mode='play';set('on','Connected.')};
const fromHost=m=>{if(m.k==='ok')begin();else if(m.k==='no'&&m.r==='full'&&N.state==='lost')drop();else if(m.k==='no'){N.leave();set('off',m.r==='full'?'That room already has two players.':'You have different versions of the game. Ask your partner to send you their file.')}else if(N.state!=='on')return;
 else if(m.k==='bye'){N.leave();set('off','Your partner closed the room.')}else if(m.k==='p')peerHid=m.h===true;
 else if(m.k==='s'&&typeof m.t==='number'){const d=now()-m.t;if(base===null||abs(d-base)>.6)base=d;else{jit=lerp(jit,abs(d-base),.08);base=lerp(base,d,.06)}m.next=new Map;if(Array.isArray(m.e))for(const q of m.e)if(Array.isArray(q)&&isObj(q[1]))m.next.set(q[0],q[1]);Q.push(m)}};
const LERP=['x','y','z','t','f','sT'];
const openHere=(id,at)=>{if(typeof id!=='string'||!has(AREAS,id))return false;G.mute=()=>true;try{openArea(id,typeof at==='string'?at:'start')}finally{G.mute=0}G.lights=G.lights.map(l=>({...l,when:null}));G.ents=[];G.heroes=[];me=null;off=[0,0];return true};
const apply=m=>{const g=isObj(m.g)?m.g:{};
 if(isObj(m.v)&&m.v.v===1){const mine=G.save&&G.save.look?JSON.stringify([G.save.look.wren,G.save.charms.wren]):'',n=newSave(),s={...n};for(const k in m.v)if(!has(n,k)||n[k]===null||typeof n[k]===typeof m.v[k]&&Array.isArray(n[k])===Array.isArray(m.v[k]))s[k]=m.v[k];
  for(const k of['look','charms'])for(const w of NAMES)if(k==='look'?!isObj(s.look[w]):!Array.isArray(s.charms[w]))s[k][w]=k==='look'?{}:[];
  if(now()-lookAt<1.5&&mine)[s.look.wren,s.charms.wren]=JSON.parse(mine);else lookSent=JSON.stringify([s.look.wren,s.charms.wren]);G.save=s}
 for(const k in g)gs[k]=gone(g[k])?null:g[k];if(gs.area===null){G.A=G.area=null;G.ents=[];G.heroes=[];me=null;area=-1}else if(num(gs.sn)!==area&&openHere(gs.area,gs.at))area=gs.sn;
 if(!G.A)return;
 if(Array.isArray(m.x))G.ents=G.ents.filter(e=>!m.x.includes(e.id));
 const fresh=[];for(const[id,c]of m.next){let e=G.ents.find(e=>e.id===id);if(!e){if(typeof c.k!=='string'||c.foe&&!has(FOES,c.k))continue;const def=c.k==='npc'?(G.A.npcs||[]).find(n=>n.npc===c.npc&&Array.isArray(c.home)&&n.x===c.home[0]&&n.y===c.home[1]):has(G.kinds,c.k)?G.kinds[c.k]:null;if(!c.foe&&c.k!=='hero'&&c.k!=='npc'&&!def)continue;e={...(def||{}),id,x:0,y:0,z:0,vx:0,vy:0,t:0,r:6};G.ents.push(e)}fresh.push([e,c])}
 // positions snap to the last snapshot before the new values go in; the drawing in between is only interpolation
 for(const e of G.ents)if(e._a)for(const k in e._a)e[k]=e._a[k];
 if(me&&me._s){me.x=me._s[0];me.y=me._s[1]}const px=me?me.x+off[0]:0,py=me?me.y+off[1]:0;if(me&&me._h){const h=me._h;for(const k in me)if(k[0]!=='_'&&!has(h,k))delete me[k];Object.assign(me,h)}
 for(const[e,c]of fresh)for(const k in c)if(k!=='id')put(e,k,c[k]);
 for(const[list,q]of[[G.props,m.p],[G.lights,m.l]])if(Array.isArray(q))for(const[i,c]of q)if(Number.isInteger(i)&&i>=0&&i<2000&&isObj(c)){if(!list[i]){if(list===G.props||i>list.length)continue;list[i]={x:0,y:0,r:1,c:'#000000',k:0}}for(const k in c)put(list[i],k,c[k])}
 G.lights.length=min(G.lights.length,num(gs.nl));for(const l of G.lights){if(!/^#[0-9a-f]{6}$/i.test(l.c))l.c='#000000';l.r=max(1,num(l.r))}
 G.heroes=G.ents.filter(e=>e.k==='hero'&&NAMES[e.i]===e.who).sort((a,b)=>a.i-b.i).slice(0,2);const was=me;me=G.heroes[1]||null;if(me){me._h={};for(const k in me)if(k[0]!=='_')me._h[k]=me[k]}for(const e of G.ents){e._a={};for(const k of LERP)if(typeof e[k]==='number')e._a[k]=e[k]}
 if(Array.isArray(m.o))for(const[i,c]of m.o)if(Number.isInteger(i)&&i>=0&&i<4000&&i<=G.solids.length&&isObj(c)){const s=G.solids[i]||(G.solids[i]=[0,0,0,0]);['a','b','c','d'].forEach((k,j)=>{if(typeof c[k]==='number')s[j]=c[k]});if(has(c,'off'))s.off=c.off?1:0}G.solids.length=min(G.solids.length,num(gs.ns));
 G.busy=gs.busy?1:0;G.lock=Array.isArray(gs.lock)?gs.lock:null;G.camTo=isObj(gs.camTo)&&typeof gs.camTo.x==='number'?gs.camTo:null;G.weather=gs.weather||null;G.meter=num(gs.meter);G.stop=num(gs.stop);hold=gs.hid?1:0;
 if(gs.dlg&&isObj(gs.dlg)){if(!G.dlg||G.dlg._n!==gs.dn){const d=gs.dlg;G.dlg={...d,text:String(d.text||''),w:typeof d.w==='string'||typeof d.w==='number'?d.w:isObj(d.w)?(has(d.w,'$e')?d.w.$e:d.w):null,_n:gs.dn};if(!Array.isArray(d.opts))delete G.dlg.opts;else G.dlg.opts=d.opts.map(String)}G.dlg.t=num(gs.dt);G.dlg.sel=num(gs.ds)}else G.dlg=null;
 if(typeof gs.film==='string'&&has(FILMS,gs.film)){if(!G.film||G.film._n!==gs.fn)G.film={id:gs.film,t:num(gs.ft),f:FILMS[gs.film],_n:gs.fn};else if(abs(G.film.t-num(gs.ft))>.12)G.film.t=num(gs.ft)}else if(G.film&&G.film._n!==undefined)G.film=null;
 if(isObj(gs.th))for(const k in gs.th)if(typeof gs.th[k]!=='object')G.thread[k]=gs.th[k];G.thread.wraps=(Array.isArray(gs.wr)?gs.wr:[]).filter(Array.isArray).map(w=>({x:num(w[0]),y:num(w[1]),post:G.posts.find(p=>abs(p.x-num(w[0]))<3&&abs(p.y-num(w[1]))<3)||{x:num(w[0]),y:num(w[1]),hgt:num(w[2],12),r:num(w[3],4)},side:num(w[4],1),turn:num(w[5])}));
 if(isObj(m.y))for(const n in m.y)if(has(G.sync,n)&&isObj(m.y[n])){const o=G.sync[n]();if(o)for(const k in m.y[n])put(o,k,m.y[n][k])}
 // replay the steps the host has not seen yet, then hide the difference by easing it away
 inp=inp.filter(q=>q.n>num(m.a));if(me){if(canPredict())for(const q of inp)predict(q,()=>true);me._s=[me.x,me.y];if(was===me){off=[px-me.x,py-me.y];if(hypot(off[0],off[1])>56)off=[0,0]}}};
const LOUD=new Set(['sfx','fx','num','shake','strike']);
const events=(m,late)=>{if(Array.isArray(m.w))for(const e of m.w){if(!Array.isArray(e)||typeof e[0]!=='string'||!/^[a-zA-Z]{1,24}$/.test(e[0]))continue;const[k,...a]=e.map(v=>v===null?undefined:v);if(late&&LOUD.has(k))continue;const id=heardKey(k,a);if(id&&pend[id]&&now()-pend[id][0]<1){pend[id].shift();if(!pend[id].length)delete pend[id];continue}
  try{emit(k,...(k==='lock'?e.slice(1):a))}catch(x){console.error('net event',k,x)}if(k==='saved')copySave()}};
const heardKey=(k,a)=>k==='strike'&&me&&a[0]===me.id?'strike':k==='sfx'&&(a[0]==='swing'||a[0]==='dodge')&&a[1]&&a[1].who===1?a[0]:'';
const canPredict=()=>!!me&&!G.busy&&!me.acting&&!G.film&&!hold&&gs.mode==='play'&&G.mode!=='menu'&&me.st!=='down';
const predict=(q,mute)=>{const p={x:q.x,y:q.y,hit:{}};ACTS.forEach((a,i)=>{p[a]=q.b>>i&1;p.hit[a]=q.b>>i+6&1});const act=me.act;me.act=null;G.mute=mute;try{heroStep(me,p,STEP)}finally{G.mute=0;me.act=act}
 // the thread holds: same rule as threadStep, for this end only
 const o=G.heroes[0],R=G.thread,w=R.wraps;if(!o||me.st==='sling')return;const P=[me,...[...w].reverse(),o];let len=0;for(let i=0;i+1<P.length;i++)len+=hypot(P[i+1].x-P[i].x,P[i+1].y-P[i].y);const ov=len-(R.max||T.max);if(ov>0){const a=o.brace?6:o.st==='down'?.4:1,b=me.brace?6:1,d=hypot(P[1].x-me.x,P[1].y-me.y)||1,k=ov*a/(a+b);move(me,(P[1].x-me.x)/d*k,(P[1].y-me.y)/d*k)}};
// a copy of the shared story: over the older copy of the same story, else in the first empty slot. Nothing of the guest's own is ever replaced
const copySave=()=>{try{if(!slot)for(slot=1;slot<50;slot++){if(localStorage.getItem(KEY(slot))===null)break;const s=readSave(slot);if(s&&s.pair&&s.pair===G.save.pair&&num(s.time)<=num(G.save.time)+1)break}localStorage.setItem(KEY(slot),JSON.stringify({...G.save,when:Date.now()}));N.copySlot=slot}catch(e){N.copySlot=0}};
// a film without _n is one the guest replays alone from the memories menu: the core runs it, the host waits
const guestTick=()=>{if(G.film&&G.film._n===undefined)return false;const wasMenu=G.mode==='menu';if(wasMenu)MENU.step(STEP);if(G.net!=='guest')return true;if(N.state!=='on'){calm(PAD[0]);return true}
 const p=PAD[0];if(p.hit.menu&&!wasMenu&&G.mode==='play'&&!G.film&&!G.dlg&&G.A)MENU.open('pause');const menu=G.mode==='menu';if(menu!==pausedSent){pausedSent=menu;lk.send({k:'pause',v:menu})}
 let b=0;if(!menu)ACTS.forEach((a,i)=>{if((a==='menu'&&!G.film)||a==='swap')return;if(p[a])b|=1<<i;if(p.hit[a])b|=64<<i});const q={n:++inN,x:menu?0:Math.round(p.x*100)/100,y:menu?0:Math.round(p.y*100)/100,b};inp.push(q);if(inp.length>90)inp.shift();
 if(b>>6||inN-sent>=2){const l=inp.filter(q=>q.n>sent);sent=inN;lk.send({k:'i',n:l[0].n,q:l.map(q=>[q.x,q.y,q.b])})}
 const w=JSON.stringify([G.save.look.wren,G.save.charms.wren]);if(G.A&&w!==lookSent){lookSent=w;lookAt=now();lk.send({k:'look',look:G.save.look.wren,charms:G.save.charms.wren})}
 // playback clock: a little behind the newest snapshot, more when the line is shaky
 if(!Q.length&&!cur)return true;const newest=Q.length?Q[Q.length-1].t:cur.t,goal=min(newest,now()-base-clamp(.05+jit*2.2,.06,.25));if(!cur||abs(goal-clk)>.5)clk=goal;else clk+=STEP*(1+clamp((goal-clk)*2.5,-.25,.25));clk=min(clk,newest);
 let did=false;while(Q.length&&(Q[0].t<=clk+1e-6||!cur)){cur=Q.shift();try{apply(cur)}catch(e){N.stat.err++;console.error('net apply',e)}events(cur,clk-cur.t>1);did=true}G.t=max(clk,0);
 const n=Q[0],k=n?clamp((clk-cur.t)/(n.t-cur.t||1)):0;for(const e of G.ents){const a=e._a;if(!a)continue;const c=n&&n.next.get(e.id);if(e===me&&canPredict())continue;for(const f in a)e[f]=c&&typeof c[f]==='number'&&(f!=='x'&&f!=='y'||abs(c[f]-a[f])<64)&&!(f==='sT'&&c[f]<a[f])?lerp(a[f],c[f],k):a[f]}
 off[0]*=.86;off[1]*=.86;if(me){if(canPredict()){if(me._s){me.x=me._s[0];me.y=me._s[1]}if(!G.stop)predict(q,(k,a)=>{const id=heardKey(k,a);if(!id)return true;(pend[id]=pend[id]||[]).push(now());return false});me._s=[me.x,me.y]}else me._s=[me.x,me.y];me.x+=off[0];me.y+=off[1]}
 if(!did){if(G.dlg)G.dlg.t+=STEP;if(G.film)G.film.t=min(G.film.t+STEP,G.film.f.dur)}else if(G.film)G.film.t+=STEP;
 const fv=num(gs.fade);G.fade=G.fade<fv?min(fv,G.fade+STEP*5):max(fv,G.fade-STEP*5);G.cam.shake=max(0,G.cam.shake-STEP*14);
 if(G.A&&G.heroes.length===2){const a=G.heroes[0],b=G.heroes[1];G.thread.path=[a,...G.thread.wraps,b].map(n=>({x:n.x,y:n.y}));const[x,y]=camTarget(),c=G.cam,s=1-Math.pow(.0016,STEP);if(area!==N._cam){N._cam=area;snapCam()}c.x+=(x-W/2-c.x)*s;c.y+=(y-H/2-c.y)*s;camClamp(c)}return true};

/* ---------- both ---------- */
N.leave=()=>{const r=role,l=lk;role=null;lk=null;if(l){try{l.send({k:'bye'})}catch(e){}setTimeout(l.close,250)}if(room){const q=room;room=null;setTimeout(()=>q.close(),l?350:0)}hold=peerHid=0;Q=[];cur=0;
 if(r==='host'){try{sessionStorage.removeItem('nk:room')}catch(e){}if(G.net==='host'){G.net='off';G.players=couch;calm(PAD[1])}}
 if(G.net==='guest'){G.net='off';G.mode='title';G.A=G.area=null;G.ents=[];G.heroes=[];G.film=G.dlg=G.menu=G.lock=G.camTo=G.weather=null;G.busy=G.fade=G.runs=0;G.lead=0;G.save=newSave()}N.code='';set('off','')};
N.tick=()=>G.net==='guest'?guestTick():G.net==='host'&&lk?hostTick():false;
N.hold=()=>!!hold;
const beat=()=>{if(lk){const h=typeof document!=='undefined'&&document.hidden;try{lk.check();if(N.state==='on')lk.send({k:'p',h})}catch(e){}if(lk&&now()-heard>(N.state==='on'?12:15))drop()}
 if(role==='guest'&&N.state==='joining'&&now()-since>25){N.leave();set('off','The room did not answer.')}
 if(role==='guest'&&N.state==='lost'){if(now()-since>90){N.leave();set('off','The connection did not come back. Join again with the same code.')}else if(!lk&&now()-retry>6)dial()}};
if(typeof window!=='undefined'){timer=setInterval(beat,500);addEventListener('pagehide',()=>{if(lk)try{lk.send({k:'bye'})}catch(e){}})}
const line=()=>{if(N.state==='lost')return N.msg;if(G.net==='off')return'';if(peerHid)return"Your partner's window is in the background";if(G.net==='host')return hold&&G.mode==='play'?'Your partner paused':'';if(!G.A)return gs.mode==='title'||gs.mode===undefined?'Connected. Your partner is choosing a story.':'';return gs.mode==='menu'&&G.mode!=='menu'?'Your partner paused':now()-heard>2?'Waiting for your partner...':''};
N.draw=g=>{if(G.net==='off')return;if(G.net==='guest'&&!G.A&&!G.film)rect(g,0,0,W,H,P.ink);const s=line();if(!s)return;const w=textW(s)+16;rect(g,W/2-w/2-1,17,w+2,17,P.gold[2]);rect(g,W/2-w/2,18,w,15,P.ink);text(g,s,W/2,22,{al:.5,c:P.cream[4]})};
return N})();
