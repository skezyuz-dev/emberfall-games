// Peer-to-peer link for two players. PeerJS is fetched only when co-op is used; its public server matches the room code, then the browsers talk directly.
const NET=(()=>{
const LIB='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',SRI='sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR';
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='emberfall-lampkeepers-',PIECE=5000,MAX=200000;
const WHY={'peer-unavailable':'No open game has that code. Check it with your friend.','browser-incompatible':'This browser does not support online play.',network:'Lost contact with the co-op service. Check your internet connection.','server-error':'The co-op service is not answering. Try again soon.'};
let peer=null,conn=null,seen=0,beat=null,ev={},part='',hosting=false;
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>ABC[n%ABC.length]).join('');
const load=()=>typeof Peer!=='undefined'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.integrity=SRI;s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{s.remove();no(Error('Could not reach the co-op service. Check your internet connection.'));};document.head.append(s);});
function drop(c){
  if(!c||c!==conn)return;
  clearInterval(beat);conn=null;part='';c.close();const f=ev.close;
  if(!hosting)close(); // a host keeps the room open for the partner to come back
  if(f)f();
}
// everything received is untrusted: only sized strings that parse to {t:string,...} get through
function receive(c,d){
  if(c!==conn)return;seen=Date.now();
  if(!d||typeof d.s!=='string')return;
  part+=d.s;if(part.length>MAX){drop(c);return;}
  if(!d.end)return;
  const j=part;part='';
  try{const m=JSON.parse(j);if(m&&typeof m.t==='string'&&ev.data)ev.data(m);}catch(e){console.warn('Ignored a bad co-op message',e);}
}
function wire(c){
  conn=c;seen=Date.now();part='';
  c.on('data',d=>receive(c,d));c.on('close',()=>drop(c));c.on('error',()=>drop(c));
  clearInterval(beat);beat=setInterval(()=>{if(Date.now()-seen>30000)drop(c);else if(c.open)c.send({});},3000);
}
function send(m){
  if(!conn||!conn.open)return;
  const j=JSON.stringify(m); // PeerJS refuses JSON messages over 16 KB, so long ones go in pieces
  for(let i=0;i<j.length;i+=PIECE)conn.send({s:j.slice(i,i+PIECE),end:i+PIECE>=j.length});
}
function close(){clearInterval(beat);const p=peer;peer=conn=null;ev={};part='';hosting=false;if(p)p.destroy();}
async function host(on){
  close();await load();
  for(let i=0;i<4;i++){
    const id=code(),p=new Peer(PRE+id);
    const err=await new Promise(r=>{p.on('open',()=>r(null));p.on('error',r);setTimeout(()=>r({type:'server-error'}),20000);});
    if(err){p.destroy();if(err.type==='unavailable-id')continue;throw Error(WHY[err.type]||'Could not open a room. Try again.');}
    peer=p;ev=on;hosting=true;
    p.on('connection',c=>c.on('open',()=>{if(conn||p!==peer){c.send({s:'{"t":"full"}',end:true});setTimeout(()=>c.close(),1000);return;}wire(c);}));
    p.on('disconnected',()=>setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)p.reconnect();},3000));
    return id;
  }
  throw Error('Could not open a room. Try again.');
}
async function join(id,on){
  close();await load();const p=peer=new Peer();
  return new Promise((ok,no)=>{
    const fail=t=>{clearTimeout(late);if(p===peer&&!conn)close();no(Error(t));};
    const late=setTimeout(()=>fail('Could not connect. One of your networks may block direct connections; try another one, such as a phone hotspot.'),25000);
    p.on('error',e=>{if(!conn)fail(WHY[e.type]||'Could not connect. Try again.');});
    p.on('open',()=>{const c=p.connect(PRE+id,{serialization:'json',reliable:true});c.on('open',()=>{if(p!==peer)return;clearTimeout(late);ev=on;wire(c);ok();});});
  });
}
if(typeof addEventListener==='function')addEventListener('pagehide',close); // tell the other side at once
return{host,join,send,close,clean:s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)};
})();
