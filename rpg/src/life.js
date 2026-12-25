// EMBERFALL everyday life: fishing, cooking and the villagers' daily requests. Extends STORY; the engine draws and times it.
const LIFE=(()=>{
const FISH={ // where: biomes or map ids; hard: 1..4; rare: weight; night/day: only then
  minnow:{name:'Tin Minnow',desc:'Small, silver, and gone before it was here.',price:14,where:['garden','village','woods','snow'],hard:1,w:6},
  mudcat:{name:'Mudcat',desc:'All whiskers. It looks at you as if you owe it money.',price:24,where:['marsh','garden'],hard:1,w:5},
  duskperch:{name:'Dusk Perch',desc:'Striped like a sunset that somebody remembered.',price:32,where:['village','garden','woods'],hard:2,w:4},
  lanternfish:{name:'Lanternfish',desc:'It carries its own light. Sensible, down there.',price:55,where:['marsh','village'],hard:2,w:4,when:'night'},
  glasseel:{name:'Glass Eel',desc:'You can read a letter through it. You should not, but you can.',price:70,where:['cave','woods'],hard:3,w:3},
  icetrout:{name:'Ice Trout',desc:'It is colder than the water. Nobody can explain this.',price:64,where:['high_meadow','pass'],hard:3,w:4},
  ashcarp:{name:'Ash Carp',desc:'Grey as a grate, with one ember still going on each side.',price:90,where:['greenhouse','cave','sunken_shrine'],hard:3,w:3},
  moonfish:{name:'Moonfish',desc:'Round and white. In thirty years it is the nearest thing to a moon.',price:150,where:['lakeshore','high_meadow'],hard:3,w:2,when:'night'},
  oldgregor:{name:'Old Gregor',desc:'Older than the lamps. He has let you win, and he wants you to know that.',price:400,where:['lakeshore'],hard:4,w:1},
  boot:{name:'Soggy Boot',desc:'A left one. Somewhere, somebody is hopping.',price:1,where:['garden','village','woods','marsh'],hard:1,w:1}};
const DISH={
  emberroast:{name:'Roast Emberroot',desc:'Sweet, smoky, slightly too hot. Restores 60 HP.',heal:60,price:62,needs:{emberroot:1}},
  bakedfish:{name:'Baked Fish',desc:'Plain, crisp, and gone in four bites. Restores 90 HP.',heal:90,price:60,needs:{fish:1}},
  gourdpie:{name:'Gourd Pie',desc:'The crust is a bit wonky. That is where the love got in. Restores 110 HP and 20 MP.',heal:110,mp:20,price:150,needs:{gourd:1,emberroot:1}},
  chowder:{name:'Lakeside Chowder',desc:'Two fish and a root, and a long quiet hour. Restores 170 HP and 20 MP.',heal:170,mp:20,price:140,needs:{fish:2,emberroot:1}},
  moonjam:{name:'Moonberry Jam',desc:'It glows in the jar. Restores 60 MP.',mp:60,price:170,needs:{moonberry:1}},
  feast:{name:'A Table Laid for Everyone',desc:'Every plate you own. Restores 400 HP and 80 MP.',heal:400,mp:80,price:420,needs:{fish:2,gourd:1,moonberry:1}}};
for(const id in FISH){const{name,desc,price}=FISH[id];STORY.items[id]={name,desc,type:'crop',price};}
for(const id in DISH){const{name,desc,price,heal,mp}=DISH[id];STORY.items[id]={name,desc,price,type:'use',...(heal&&{heal}),...(mp&&{mp})};}
const isFish=id=>!!FISH[id]&&id!=='boot';
const book=S=>S.book||={fish:{},dish:{}};
const night=S=>S.time>=1110||S.time<360;
const pool=(map,biome,S)=>Object.keys(FISH).filter(id=>{const f=FISH[id];return(f.where.includes(map)||f.where.includes(biome))&&(!f.when||(f.when==='night')===night(S));});
function pick(map,biome,S,r){
  const p=pool(map,biome,S);if(!p.length)return'minnow';let n=r*p.reduce((a,id)=>a+FISH[id].w,0);for(const id of p)if((n-=FISH[id].w)<0)return id;return p[0];
}
function caught(S,id){ // returns a line for a first catch or a milestone
  const b=book(S).fish,first=!b[id];b[id]=(b[id]||0)+1;if(!first||id==='boot')return null;
  const n=Object.keys(b).filter(isFish).length,all=Object.keys(FISH).filter(isFish).length;
  return n===all?{text:'Every fish in the valley!',gold:1000}:n===5?{text:'Five kinds of fish!',gold:200}:{text:'New: '+FISH[id].name,gold:0};
}
// the cheapest fish go into the pot first; Old Gregor never does
const potFish=S=>Object.keys(S.items).filter(i=>isFish(i)&&i!=='oldgregor').sort((a,b)=>FISH[a].price-FISH[b].price).flatMap(i=>Array(S.items[i]).fill(i));
const can=(S,d)=>Object.entries(DISH[d].needs).every(([k,n])=>k==='fish'?potFish(S).length>=n:(S.items[k]||0)>=n);
const needs=d=>Object.entries(DISH[d].needs).map(([k,n])=>n+' '+(k==='fish'?'fish':STORY.items[k].name)).join(', ');
function cook(S){
  const ok=Object.keys(DISH).filter(d=>can(S,d)).slice(-4);
  if(!ok.length)return[{who:null,say:'The fire is ready. You need something to put on it: a fish, an Emberroot, a Dusk Gourd or a Moonberry.'}];
  return[{who:null,q:'What will you cook?',choice:[...ok.map(d=>({t:DISH[d].name+' ('+needs(d)+')',go:[{fn(){if(!can(S,d))return;const f=potFish(S);for(const[k,n]of Object.entries(DISH[d].needs))for(let i=0;i<n;i++){const id=k==='fish'?f.shift():k;if(!--S.items[id])delete S.items[id];}const b=book(S).dish;b[d]=(b[d]||0)+1;}},{sfx:'fire'},{wait:500},{give:d}]})),{t:'Not now',go:[]}]}];
}
// Two villagers ask for something each day. Helping is remembered.
const FOLK={mara:'Mara',odette:'Odette',bram:'Bram',ilse:'Ilse',wren:'Wren',fenn:'Fenn',rowan:'Elder Rowan',pip:'Pip'};
const WANT=[['emberroot',2],['gourd',1],['minnow',2],['mudcat',1],['duskperch',1],['ironore',2],['emberroast',1],['bakedfish',1],['moonberry',1],['gourdpie',1],['chowder',1],['lanternfish',1]];
const THANKS={
  mara:['On the counter. Not on the ledger. On the COUNTER. ...Thank you.','I had it down as a loss. You keep ruining my books.','I put your name on a shelf. It is only a small shelf. Do not make a fuss.'],
  odette:['Sit. Eat something. You bring me food and you look like that?','You are on the list of people who do not pay. It is a short list.','I set your place before you came in, now. I did not decide to. My hands did.'],
  bram:['Hm. Good.','Hm. Very good.','I made a hook by the door. For your coat. If you like. It is only a hook.'],
  ilse:['Oh, that is exactly the thing. How did you know? I told you. Of course I did.','I wrote you down in the book. Under "reliable".','I crossed out "reliable" and wrote "family". I hope that is not too forward.'],
  wren:['You did not even haggle. Who raised you?','I owe you one. I do not SAY that, so enjoy it.','If you ever need somebody at the bottom of a very dark hole, I am your person.'],
  fenn:['That will do nicely. The marsh says thank you. I am translating.','You walk quieter than you did. That is a compliment.','I named a frog after you. A good one.'],
  rowan:["You didn't have to do that. That's what makes it worth having.",'You remind me of somebody. I shall not say who. He would be unbearable.','There is a chair by my fire. It has been empty a long while. It would be glad of you.'],
  pip:['WOW. Is it for KEEPS?','I told everyone you are my best friend. I told the well, as well.','I drew you. You are the big one. I am on your shoulders. We are both waving.']};
const roll=(day,n)=>{let x=(day*7919+n*104729)%2147483647;x=(x*48271)%2147483647;return x/2147483647;};
function requests(S){
  if(!S.flags.met_rowan||S.vigil)return[];const ids=Object.keys(FOLK),late=S.flags.spark_grove?WANT.length:7;
  const a=Math.floor(roll(S.day,1)*ids.length),b=(a+1+Math.floor(roll(S.day,2)*(ids.length-1)))%ids.length;
  return[a,b].map((i,k)=>{const[item,n]=WANT[Math.floor(roll(S.day,3+k)*late)];return{who:ids[i],item,n,gold:Math.round((STORY.items[item].price*n*1.7+15)/5)*5,done:S.asked?.[ids[i]]===S.day};});
}
const talk=STORY.talk.bind(STORY);
STORY.talk=(id,S)=>{
  const r=requests(S).find(r=>r.who===id&&!r.done);if(!r||(S.items[r.item]||0)<r.n)return talk(id,S);
  const it=STORY.items[r.item].name;
  return[{who:id,mood:'happy',q:'You have '+(r.n>1?r.n+' '+it:'a '+it)+'? I was just asking for that.',choice:[
    {t:'Hand it over (+'+r.gold+' gold)',go:[{fn(){(S.asked||={})[id]=S.day;const h=S.hearts||={};h[id]=(h[id]||0)+1;}},{take:r.item,n:r.n},{gold:r.gold},{fn(){}},{who:id,mood:'happy',say:THANKS[id][Math.min(2,Math.floor((S.hearts?.[id]||0)/2))]},...((S.hearts?.[id]||0)===4?[{who:null,say:FOLK[id]+' presses something into your hand, and will not discuss it.'},{give:'greatsalve',n:3}]:[])]},
    {t:'Not today',go:[]},{t:'Talk about something else',go:talk(id,S)||[]}]}];
};
return{FISH,DISH,FOLK,isFish,book,pick,pool,caught,cook,can,needs,requests};
})();
