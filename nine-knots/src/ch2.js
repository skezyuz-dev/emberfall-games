// Chapter 2, Moth Orchard. Five areas: orchard_gate, orchard_stream, orchard_village, orchard_shrine, orchard_nest.
// Flags o_* are progress here. helped_* = somebody helped in a side story, kept_* = a small shared moment (the last ending can count them).
{const X=ORCH,{build,vill,talk,say,both,emote,curtain,gate,fk,sp,has,flag,land,relight,P1}=C2,cv=X.curve;
const P_=KIT.P_,ck=at=>{if(!G.lock){G.save.at=at;autosave()}},near=(x,y,r)=>G.heroes.some(h=>hypot(h.x-x,h.y-y)<r);
const fight=async(S,L,o={})=>{const w=L.map(q=>q.map(([k,x,y])=>({k:fk(...k.split('|')),x,y})));if(typeof COMBAT!=='undefined')await COMBAT.waves(S,w,{music:'battle1',...o});else for(const q of w)await S.fight(q,o)};
const other=h=>h.who==='rowan'?'wren':'rowan';
const look=(x,y,verb,ls,o)=>({x,y,verb,hgt:30,use:async S=>{await talk(S,ls)},...o});
const owns=id=>G.save.inv[id];
const coins=(id,x,y,n)=>({x,y,verb:'Look',hgt:26,when:s=>!s.flags[id],draw:(g,a,b)=>{X.foot(g,a,b,10,3);const c=X.basket();X.put(g,c,a-c.width/2,b-c.height+3)},use:async S=>{S.flag(id);G.save.coins+=n;S.sfx('coin');await say(S,{name:'Basket'},`You find some fallen apples, a mitten and ${n} buttons.`)}});
// hint pictures appear only when somebody has been stuck for a while
let stuck={};const hintAfter=(id,s,keys,label,on)=>{stuck[id]=on?(stuck[id]||0)+1:0;if(stuck[id]>s*60)return[keys,label]};
MOD.hud.push(g=>{const A=G.A;if(!A.hintNow||G.dlg||G.busy)return;const q=A.hintNow();if(q)KIT.hint(g,q[0],q[1])});
const hintLit=()=>hintAfter('lit',26,'thread','Hold the thread to a lamp. Moths follow it',C2.M.sw&&C2.M.sw.some(q=>!q.at&&near(q.x,q.y,170))&&!C2.M.lit);

for(const[k,name,desc]of[['spoon','Dot\'s spoon','It has "spoon" written on it. At least it knows its name.'],['nametags','Name tags','Hobb, Dov and Linnet. Somebody should be wearing these.'],['pierletter','The last letter','"To the two at the end of the pier." Still sealed.']])if(!ITEMS[k])ITEMS[k]={name,desc};
/* ================= 1. THE GATE ================= */
build('orchard_gate',{name:'The Moth Orchard',w:1440,h:540,seed:11,spawns:{start:[60,300],back:[1370,270],gate:[1235,285]},weather:{k:'moths',n:.8},
 paths:[{c:cv([[-30,300],[170,310],[340,330],[560,262],[800,270],[1000,300],[1180,264],[1480,268]]),w:20},{c:cv([[690,270],[720,360],[660,450]]),w:10}],
 clear:[[330,320,78,50],[640,262,120,62],[1010,330,130,110],[655,458,56,34],[1290,275,70,44]],
 drifts:[[120,350,30],[480,300,34],[860,240,30],[1120,340,30]],
 lamps:[[366,286],[945,262],[1230,226]],blooms:[{id:'b1',x:1035,y:438}],
 swarms:[{id:'o_g1',x:1180,y:264,r:36,n:34,done:async S=>{S.sfx('gate');await say(S,'wren','They like that light better.');await say(S,'rowan','Everybody likes a lit window.');ck('gate')}}],
 hedges:[[1180,96,1180,214],[1180,332,1180,560]],solids:[curtain('o_g1',1166,214,28,112)],
 exits:[{x:1424,y:200,w:16,h:140,to:'orchard_stream',at:'start'}],
 props:[coins('o_c1',655,452,14),P_.save(1290,262,'gate'),
  {x:408,y:318,solid:[-22,-6,44,9],draw:sp(X.bench,24,20),verb:'Look',hgt:26,use:async S=>talk(S,[['rowan','Somebody carved a name here.'],['rowan','Then somebody carved a question mark.']])},
  look(200,322,'Look',[['wren','The seabed stops, and an orchard starts.'],['rowan','This root has salt on one side and silk on the other.']]),
  {x:840,y:318,solid:[-4,-3,8,5],draw:sp(()=>X.scrawl('txt'),22,38),verb:'Read',hgt:44,use:async S=>talk(S,[[{name:'Sign'},'WELCOME TO THE ORCHARD.'],[{name:'Sign'},'IF A MOTH LANDS ON YOU, INTRODUCE YOURSELF.']])}],
 npcs:[vill('wick',330,312,{dir:'side',flip:true,talk:async(S,n)=>{const k=(G.save.flags.o_wk||0)+1;S.flag('o_wk',k);
   if(has('o_g1'))return talk(S,[['wick','Good evening! I\'m the gatekeeper. My name is Wick.'],['wick','It says so inside my hat. I checked.']]);
   if(k%2)await talk(S,[['wick','Visitors! You\'re the first I\'ve ever had.'],['rowan','We spoke a minute ago.'],['wick','Then you\'re also my second.']]);
   else await talk(S,[['wick','Are the moths blocking the gate?'],['wick','They go where the light goes. So do I.'],['wick','Following a lamp is most of my job.']])}})],
 triggers:[
 {id:'o_meet',x:225,y:200,w:30,h:300,run:async S=>{const w=G.ents.find(e=>e.npc==='wick');S.cam(300,290,.7);await both(S,274,316,244,332,'right');
   await say(S,'wick','Halt! Or don\'t. I\'m Wick. I look after the gate.');await say(S,'wren','I\'m Wren. This is Rowan.');await say(S,'wick','Wren and Rowan. Lovely. I never forget a');
   const a=land('rowan'),b=land('wren');await S.wait(1.4);S.face('wick','right');await S.wait(.9);S.face('wick','left');await S.wait(.5);
   await say(S,'wick','Halt! Or don\'t. I\'m Wick.');await S.wait(.4);S.face('rowan','down');await say(S,'rowan','There\'s something on your head.');S.face('wren','up');await say(S,'wren','There\'s something on YOUR head.');
   a.off();b.off();S.sfx('flutter');await S.wait(1);S.face('rowan','right');S.face('wren','right');
   await say(S,'wick','Ah. Those are the moths. If one lands on you, people forget you.');await say(S,'wick','It\'s like forgetting a tune. It usually comes back.');await say(S,'wren','Usually?');
   await say(S,'wick','The village is past the stream. Ask for my sister.');await say(S,'rowan','What is her name?');await S.wait(.8);S.face('wick','down');await S.wait(.8);await emote(S,'wick','...');await say(S,'wick','...Just ask anyway.');S.cam(null,0,0)}},
 {x:600,y:150,w:30,h:260,when:s=>!s.flags.o_f1,run:async S=>{S.sfx('flutter');S.shake(2);C2.M.peek=[[fk('wisp','crab'),780,220],[fk('wisp','crab'),800,300]];await S.cam(740,265,.8);await say(S,'wren','Those two aren\'t looking at the lamps. They\'re looking at us.');await S.cam(null,0,.2);C2.M.peek=null;await fight(S,[[['wisp|crab',780,220],['wisp|crab',800,300]],[['imp|crab',500,230],['wisp|crab',790,250],['wisp|crab',760,330]]],{box:[440,90,480,300]});flag('o_f1');ck('mid');await S.wait(.8);await say(S,'rowan','Do you still know who I am?');await say(S,'wren','You\'re Rowan. You wear a scarf and you worry about bridges.');await say(S,'rowan','I haven\'t said anything about bridges.')}},
 {id:'o_g0',x:1050,y:150,w:30,h:260,run:async S=>{S.cam(1130,264,.8);await emote(S,'rowan','!');await say(S,'rowan','That isn\'t fog.');S.sfx('flutter');await S.wait(.9);await say(S,'wren','No. Fog doesn\'t have eyes.');await S.cam(945,250,.9);await S.wait(.6);S.cam(null,0,0)}}]});
AREAS.orchard_gate.spawns.mid=[700,275];AREAS.orchard_gate.hintNow=hintLit;

/* ================= 2. THE SILK STREAM ================= */
const st1=cv([[470,40],[462,170],[486,300],[470,420],[480,580]]),st2=cv([[1010,40],[1000,160],[1020,290],[1004,430],[1012,580]]),st3=cv([[1560,40],[1570,180],[1552,300],[1568,430],[1556,580]]);
const pull=(id)=>({x:1104,y:300,verb:'Pull',hgt:40,when:s=>!s.flags[id],solid:[-5,-4,10,6],post:4,draw:(g,x,y)=>{X.foot(g,x,y,10,3);X.put(g,X.spool(has(id)?0:4),x-29,y-56)}});
build('orchard_stream',{name:'The Silk Stream',w:1920,h:540,seed:23,spawns:{start:[50,280],mid:[600,285],far:[1180,285],end:[1700,285],back:[1860,285]},weather:{k:'moths',n:.8},
 paths:[{c:cv([[-30,280],[200,285],[420,275],[640,285],[900,280],[1130,284],[1360,290],[1640,282],[1950,285]]),w:19},{c:cv([[230,290],[250,390],[380,420]]),w:11},{c:cv([[760,290],[780,390],[720,470]]),w:9}],
 streams:[{c:st1,w:27},{c:st2,w:35},{c:st3,w:29}],
 clear:[[300,245,110,84],[372,420,60,34],[730,285,150,76],[930,284,60,60],[1120,290,60,50],[1280,290,140,90],[1420,280,120,84],[715,468,46,28],[1690,290,60,40]],
 drifts:[[90,330,30],[620,340,36],[860,330,30],[1200,220,34],[1760,240,40]],
 lamps:[[196,250],[668,238],[1236,250],[1716,248]],blooms:[{id:'b2',x:1240,y:424}],
 reels:[{id:'o_r1',x:300,y:258,bridge:[428,514,280],done:async S=>{await S.wait(1.2);await say(S,'rowan','We only went round it once, and it let go.');await say(S,'wren','I\'d let go too, if somebody did that to me.');ck('start')}},
  {id:'o_r2',noring:1,x:-900,y:0,bridge:[962,1056,284]},
  {id:'o_r3',x:1420,y:292,bridge:[1516,1606,284],done:async S=>{ck('far');await S.wait(1);await say(S,'wren','Look. Another bridge.');await say(S,'rowan','I\'m completely fine about bridges.')}}],
 swarms:[{id:'o_g2',x:1420,y:292,r:46,n:40,done:async S=>{await say(S,'rowan','Off you go, moths. We need that reel.')}}],
 exits:[{x:1904,y:200,w:16,h:170,to:'orchard_village',at:'start'},{x:0,y:200,w:10,h:160,to:'orchard_gate',at:'back'}],
 props:[coins('o_c2',715,464,18),P_.save(1690,262,'end'),{...pull('o_r2'),use:async(S,p,h)=>pin(S,h)},
  {x:928,y:236,solid:[-4,-3,8,5],draw:sp(()=>X.scrawl('sling'),22,38),verb:'Look',hgt:44,use:async S=>talk(S,[['rowan','It\'s two people at a river. One of them is in the air.'],['wren','The one on the ground looks very calm.']])},
  {x:346,y:446,solid:[-12,-8,24,10],draw:sp(X.crate,13,22)},{x:560,y:236,draw:sp(X.cocoon,6,18)},{x:1130,y:236,draw:sp(X.cocoon,6,18)}],
 npcs:[vill('dot',398,412,{dir:'side',flip:false,face:0,talk:(S,n,h)=>dot(S)})],
 triggers:[
 {id:'o_s1',x:215,y:150,w:24,h:320,run:async S=>{S.cam(350,270,1);await S.wait(.8);await say(S,'wren','A river of silk. Of course there is.');await say(S,'rowan','I\'d like to point out that there is no bridge.');S.cam(300,258,.8);await S.wait(1.1);S.cam(null,0,0)}},
 {x:690,y:150,w:30,h:300,when:s=>!s.flags.o_f2,run:async S=>{C2.M.peek=[[fk('knight','glove','crab'),830,280]];await S.cam(770,265,.8);await say(S,'rowan','Is that a suit of armour, or is there somebody in it?');S.sfx('flutter');await say(S,'wren','It\'s full of moths! Get round behind it.');await S.cam(null,0,.2);C2.M.peek=null;await fight(S,[[['knight|glove|crab',830,280]],[['knight|glove|crab',820,230],['wisp|crab',620,330],['wisp|crab',640,240]]],{box:[520,90,450,360]});flag('o_f2');ck('mid')}},
 {x:1070,y:200,w:70,h:170,when:s=>!s.flags.o_r2,run:async(S)=>pin(S,G.heroes.find(h=>h.x>1060)||G.heroes[1])},
 {both:1,x:1130,y:120,w:140,h:340,when:s=>!s.flags.o_storm,run:async S=>{await both(S,1196,282,1226,294,'right');S.music('battle2');S.shake(3);S.sfx('storm');await say(S,'rowan','Listen. Can you hear that?');await S.film('moth_storm');flag('o_storm');G.weather={k:'moths',n:2.6};
   await fight(S,[[['wisp|crab',1380,240],['wisp|crab',1360,330],['imp|crab',1110,300]],[['knight|glove|crab',1380,280],['wisp|crab',1120,240],['wisp|crab',1130,340]]],{box:[1060,90,480,380]});flag('o_f3');G.weather=null;ck('far');await S.wait(.8);await say(S,'wren','Still here?');await say(S,'rowan','Still here. Tell me three things about me.');await say(S,'wren','You talk. You talk a lot. And you\'re fine.')}},
 {x:1290,y:120,w:30,h:340,when:s=>s.flags.o_storm&&!s.flags.o_f3,run:async S=>{await fight(S,[[['knight|glove|crab',1400,280],['wisp|crab',1130,250],['wisp|crab',1130,330]]],{box:[1060,90,480,380]});flag('o_f3')}}],
 enter:async S=>{G.weather=null}});
const pin=async(S,h)=>{if(has('o_r2'))return;const w=h.who;await S.walk(w,1092,306,{dir:'right'});S.pose(w,'pull');S.sfx('creak',{n:3});await S.wait(.7);S.shake(2);flag('o_r2');S.sfx('unwind');S.pose(w,'idle');await S.wait(1.3);await say(S,w,'I pulled out a pin, and a bridge came down.');await say(S,other(h),w==='rowan'?'You screamed the whole way over.':'You didn\'t make a sound. It was eerie.');ck('mid')};
AREAS.orchard_stream.hintNow=()=>{const c=G.heroes[G.lead];return hintLit()||hintAfter('reel',22,'move','Go round it, one each side',!has('o_r1')&&near(300,258,150)||!has('o_r3')&&has('o_g2')&&near(1420,292,130))||hintAfter('sling',14,'thread+strike','Throw your partner across',!has('o_r2')&&c.x>880&&c.x<985)};
// Dot fishes for her own name. Three bites, one button.
const cast=async(S,got)=>{let miss=0;
 for(let i=0;i<got.length;){let t=0,ok=0;const w=1+hash(i,miss,9)*2;C2.M.rod=1;await S.until(()=>{t+=STEP;return t>w});C2.M.rod=2;S.sfx('dip');t=0;await S.until(()=>{t+=STEP;if(t>.1&&(PAD[0].hit.act||PAD[1].hit.act||PAD[0].hit.strike||PAD[1].hit.strike))ok=1;return ok||t>.95});C2.M.rod=0;
  if(ok){S.sfx('splash');S.fx('dust',446,400);C2.M.got=G.save.flags.helped_dot?4:i+1;await say(S,'dot',got[i]);C2.M.got=0;i++}else{miss++;await say(S,'dot',miss%2?'It got away. Names are slippery.':'Pull when it dips, dear, not after.')}}};
const dot=async S=>{await S.cam(420,356,.6);await both(S,366,420,336,412,'right');try{await dotTalk(S)}finally{C2.M.got=0;S.cam(null,0,0)}};
const dotTalk=async S=>{const f=G.save.flags;if(f.helped_dot){await talk(S,[['dot','It\'s Dot. D, O, T. I keep saying it so I don\'t lose it.'],['dot','Tell the village I\'m still cross with them. I forget why.']]);
  if(owns('trinket_feather')||await S.choose(P1('dot'),'The float\'s still dipping. One more cast?',['One more','Leave it']))return;await cast(S,['It\'s a gull\'s feather! Do you remember gulls?']);S.give('trinket_feather');return say(S,'dot','You have it. I\'d only forget what it was.')}
 if(!f.o_dot1){flag('o_dot1');await say(S,'dot','Shh. You\'ll scare it.');await say(S,'rowan','What are you fishing for?');await say(S,'dot','My name. It fell in the river on Tuesday.')}
 if(await S.choose(P1('dot'),'Hold the other rod? Pull when it dips.',['Hold the rod','Not now']))return;
 const got=['A boot. It isn\'t mine. I\'d remember. No, I wouldn\'t.','A spoon! It has "spoon" written on it. What a lucky spoon.','It\'s a name tag! It says... D. O. T.'];await cast(S,got);
 flag('helped_dot');S.give('spoon');S.sfx('quest');await say(S,'dot','I\'m Dot! Oh, it\'s so short. I love it.');await say(S,'dot','You can keep the spoon. It already knows its name.')};
AREAS.orchard_stream.c2.front2=(g,cx,cy,t)=>{const x=404-cx,y=392-cy,d=C2.M.rod;line(g,x,y,x+30,y-22,'#c98f5c');const by=y+(d===2?14+sin(t*30)*2:8+sin(t*2)*1.5);line(g,x+30,y-22,x+44,by,'#cbd5e2');disc(g,x+44,by,3,3,d===2?P.red[3]:P.red[2]);rect(g,x+43,by-3,2,2,P.cream[4]);};
AREAS.orchard_stream.c2.fog2=(g,cx,cy,t)=>{const x=404-cx,y=392-cy,q=C2.M.got;if(q){const X0=round(x+44+sin(t*3)*2),Y0=y-16;line(g,x+30,y-22,X0,Y0,'#cbd5e2');X.halo(g,X0,Y0+8,22,'#ffd9a0',.45);if(q===1){rect(g,X0-5,Y0,8,13,P.ink);rect(g,X0-5,Y0+9,14,8,P.ink);rect(g,X0-4,Y0+1,6,12,P.wood[3]);rect(g,X0-4,Y0+10,12,5,P.wood[3]);rect(g,X0-4,Y0+1,6,2,P.wood[5]);rect(g,X0-4,Y0+15,12,1,P.wood[1])}else if(q===2){rect(g,X0-2,Y0,4,13,P.ink);rect(g,X0-1,Y0,2,12,P.stone[4]);disc(g,X0,Y0+16,5,6,P.ink);disc(g,X0,Y0+16,4,5,P.stone[4]);disc(g,X0-1,Y0+15,2,3,P.stone[5]||P.cream[4])}else if(q===3){rect(g,X0-11,Y0,23,13,P.ink);rect(g,X0-10,Y0+1,21,11,P.cream[4]);text(g,'DOT',X0-8,Y0+2,P.ink)}else for(let i=0;i<17;i++){const w=4*sin(i/17*PI)+1;rect(g,X0-w+i*.3,Y0+i,w*2,1,i<4?P.stone[2]:P.cream[4]);px(g,X0+i*.3,Y0+i,P.stone[3])}for(let i=0;i<4;i++){const u=(t*1.4+i/4)%1;px(g,X0-3+i*2,Y0+16+u*14,'#9fc4e8')}}};

/* ================= 3. THE LOST VILLAGE ================= */
const nameDone=()=>has('o_n1')&&has('o_n2')&&has('o_n3');
const naming=(id,who,x)=>async S=>{const f=G.save.flags;if(f[id])return x.after(S);await x.before(S);if(!f.o_tags)return;
 const left=['HOBB','DOV','LINNET'].filter(n=>!['o_n1','o_n2','o_n3'].some(k=>f[k]===n)),k=await S.choose({name:'?',id:who},'Which name tag do you hold out?',[...left,'None yet']);
 const n=left[k];if(!n)return;if(n===x.name){S.sfx('quest');flag(id,n);S.fx('mend',G.ents.find(e=>e.npc===who).x,G.ents.find(e=>e.npc===who).y-20);await x.win(S);if(nameDone())await named(S)}else await say(S,{name:'?',id:who},`${n[0]+n.slice(1).toLowerCase()}. ${n[0]+n.slice(1).toLowerCase()}. No, that name doesn\'t fit me.`)};
// hats went back on the wrong heads, so what people wear isn\'t what they are
const hatted=(id,x,y,h0,o)=>{const v=vill(id,x,y,o),d=v.draw,own=C2.V[id][3];v.draw=(g,a,b,e)=>{C2.V[id][3]=nameDone()?own:h0;d(g,a,b,e);C2.V[id][3]=own};return v};
const Q=id=>({name:has(id)?undefined:'?'}),as=(id,f)=>has(f)?P1(id):{...P1(id),name:'?'};
const sup=()=>has('o_supper');
build('orchard_village',{name:'Lullwick',w:1440,h:540,seed:37,topY:84,spawns:{start:[50,300],square:[640,390],back:[1380,240]},weather:{k:'moths',n:.7},moths:10,amb:'#a598cc',lights:[...[[200,226,0],[455,208,1],[930,220,2],[1130,398,0],[330,440,2],[690,196,1]].flatMap(([x,y,v])=>[{x:x+(v%2?16:-26),y:y-36,r:86,c:'#ffb45a',k:.95,glow:0},{x:x-(v%2?26:-6),y:y+6,r:60,c:'#e89040',k:.6,glow:0}]),{x:586,y:292,r:120,c:'#ff9a3c',k:1.1},{x:980,y:262,r:90,c:'#ffb45a',k:.8,glow:0}],
 front2:(g,cx,cy,t)=>{const q=[[540,238],[600,214],[660,206],[720,206],[790,216],[852,248]];for(let i=0;i<5;i++){const[a,b]=q[i],[c,d]=q[i+1];for(let j=0;j<=24;j++){const u=j/24;px(g,lerp(a,c,u)-cx,lerp(b,d,u)+sin(u*PI)*9-cy,'#4a3a5a')}for(const u of[.25,.75]){const x=lerp(a,c,u)-cx,y=lerp(b,d,u)+sin(u*PI)*9-cy+sin(t*1.3+i+u*4)*.6;rect(g,x-3,y+1,7,8,P.ink);rect(g,x-2,y+2,5,6,P.gold[2+(i%2)]);rect(g,x-1,y+3,3,3,P.gold[5]);X.halo(g,x,y+5,20,'#e6a93a',.55)}}const q2=C2.M.paper;if(q2){const x=round(q2[0]-cx),y=round(q2[1]-cy+sin(t*3)),w=q2[2];X.halo(g,x+w/2,y+3,20,'#ffd9a0',.5);rect(g,x-1,y-1,w+2,9,P.ink);rect(g,x,y,w,7,P.cream[4]);rect(g,x+2,y+2,w-4,1,P.wood[2]);rect(g,x+2,y+4,w-5,1,P.wood[2])}},
 paths:[{c:cv([[-30,300],[200,305],[430,300],[700,330],[960,310],[1200,262],[1480,240]]),w:21},{c:cv([[300,300],[290,400],[330,470]]),w:11},{c:cv([[960,310],[1010,400],[1100,440]]),w:12}],
 clear:[[1240,384,46,40],[1190,330,50,60],[680,330,190,104],[230,250,70,40],[330,458,70,40],[960,255,80,44],[1110,430,86,46],[450,230,60,36],[1250,250,60,40]],
 keep:[[200,218,66,110],[455,200,66,110],[930,212,66,110],[1130,392,70,110],[330,430,60,100],[690,190,60,100]],
 drifts:[[90,360,30],[560,440,40],[840,450,34],[1330,330,40]],
 lamps:[[128,266],[540,280],[852,290],[1186,220],[640,428]],
 props:[...[[0,200,226],[1,455,208],[2,930,220],[0,1130,398],[2,330,440],[1,690,196]].map(([v,x,y])=>({x,y,solid:[-48,-22,96,20],draw:sp(()=>X.house(v),62,106)})),
  {x:680,y:346,solid:[-46,-16,92,18],draw:sp(X.table,48,36),from:'o_f4',hide:()=>!has('o_f4')},
  {x:586,y:300,solid:[-13,-8,26,10],draw:(g,x,y,t)=>{X.foot(g,x,y,15,4);disc(g,x,y-8,13,9,P.ink);disc(g,x,y-9,12,8,P.stone[2]);disc(g,x,y-14,11,3,P.rust[3]);C2.HATS.top(g,round(x+1+sin(t*.8)*2),round(y-15+sin(t*1.7)));rect(g,x-9,y-13,18,2,P.rust[3]);KIT.flame(g,x,y+2,t,.6);KIT.smoke(g,x,y-16,t,5)},verb:'Smell',hgt:34,use:async S=>{S.cam(586,326,.5);await both(S,552,320,614,324,'right','left');if(sup()&&!owns('warm')){await talk(S,[['rowan','There\'s something in the soup, under the hat.'],['wren','It\'s a button. It\'s still warm.']]);S.give('warm');await say(S,'rowan','And I ate that soup.')}else await talk(S,[['rowan','It\'s soup.'],['wren','Is it? There\'s a hat in it.']]);S.cam(null,0,0)}},
  {x:790,y:300,solid:[-15,-8,30,10],draw:sp(X.crate,13,22)},
  {x:276,y:290,draw:sp(()=>X.scrawl('txt'),22,38),solid:[-4,-3,8,5],verb:'Read',hgt:44,use:async S=>talk(S,[[{name:'Notice'},'LULLWICK. POPULATION: ASK AROUND.'],[{name:'Notice'},'LOST: ONE BOX OF NAME TAGS. ALSO LOST: WHOEVER LOST IT.']])},
  {x:1108,y:424,verb:'Open',hgt:26,when:s=>!s.flags.o_tags,solid:[-10,-7,20,9],draw:(g,x,y)=>{X.foot(g,x,y,12,3);X.put(g,X.crate(),x-13,y-22);if(!has('o_tags')){X.put(g,X.tag(),x-10,y-30);X.put(g,X.tag(),x-2,y-27)}},use:async S=>{flag('o_tags');S.give('nametags',3);await say(S,'wren','They\'re name tags. Hobb, Dov and Linnet.');await say(S,'rowan','So we just ask who is who.');await say(S,'wren','They don\'t know. But maybe their neighbours do.')}},
  {x:986,y:270,solid:[-26,-10,52,12],draw:(g,x,y,t)=>{X.foot(g,x,y,28,6);rect(g,x-27,y-20,54,20,P.ink);KIT.wood(g,x-26,y-19,52,18,P.wood,3);rect(g,x-26,y-19,52,2,P.wood[5]);X.put(g,X.cocoon(),x-22,y-34);rect(g,x+2,y-25,7,6,P.gold[3]);rect(g,x+13,y-24,9,5,P.teal[3])}},
  {x:1024,y:254,draw:(g,x,y,t)=>{if(has('o_coat'))return;KIT.wood(g,x-1,y-34,3,34,P.wood,2);X.put(g,memo('c2_coat',()=>{const c=mk(60,70),q=ctx(c);CHARS.hero(q,'wren',30,60,{t:0,pose:'idle',dir:'down',look:{coat:3,coatC:2,scarfC:6,hair:2,hairC:4,skin:2},bare:1,shadow:false});q.clearRect(0,0,60,38);disc(q,30,33,6,6,P.ink);disc(q,30,33,5,5,P.wood[4]);disc(q,29,32,3,3,P.wood[5]);return c}),x-30,y-61)},solid:[-6,-4,12,6]},
  {x:1238,y:420,sort:-30,draw:(g,x,y,t)=>{X.foot(g,x,y,26,6);for(let i=0;i<11;i++){const a=x-24+i%6*8+(i>5?4:0),b=y-6-(i>5?6:0)-hash(i,4)*3;rect(g,a-1,b-1,13,9,P.ink);rect(g,a,b,11,7,P.cream[i%3?4:3]);line(g,a,b,a+5,b+3,P.cream[1]);line(g,a+10,b,a+5,b+3,P.cream[1]);rect(g,a+4,b+3,3,2,P.rust[3])}for(const[i,a,b]of[[0,-17,-17],[1,13,-16]]){const f=(t*.5+i*.4)%1<.12?1:4;rect(g,x+a-f-1,y+b,f*2+3,4,P.ink);rect(g,x+a-f,y+b+1,f,2,P.gold[4]);rect(g,x+a+1,y+b+1,f,2,P.gold[4]);rect(g,x+a,y+b,1,4,P.wood[2])}}},P_.save(500,412,'square'),coins('o_c3',1330,344,20)],
 solids:[gate('o_supper',1296,84,26,260),gate('o_supper',1296,344,26,200)],
 hedges:[[1310,100,1310,200],[1310,300,1310,560]],
 exits:[{x:1424,y:170,w:16,h:140,to:'orchard_shrine',at:'start',when:s=>s.flags.o_supper},{x:0,y:220,w:10,h:170,to:'orchard_stream',at:'back'}],
 npcs:[
 hatted('dov',640,322,'chef',{dir:'side',flip:true,talk:naming('o_n1','dov',{name:'DOV',before:async S=>talk(S,[[as('dov','o_n1'),'Citizens of this pot! I stand before you.'],[as('dov','o_n1'),'My hat says I\'m a cook.']]),win:async S=>{await say(S,'dov','I\'m Dov. Mayor Dov! I KNEW I was too important for soup.');await say(S,'wren','You have been stirring it with a ribbon.')},after:async S=>talk(S,[['dov','I shall name a bench after you.'],['dov','Please remind me. In writing.']])})}),
 hatted('hobb',800,322,'top',{dir:'down',talk:naming('o_n2','hobb',{name:'HOBB',before:async S=>talk(S,[[as('hobb','o_n2'),'I have a tall hat, so I must be in charge.'],[as('hobb','o_n2'),'My first law is: more salt.']]),win:async S=>{await say(S,'hobb','I\'m Hobb! I\'m the cook! Who\'s been touching my POT?')},after:async S=>talk(S,[['hobb','Dov put a hat in my soup. It isn\'t the worst thing in there.']])})}),
 vill('odalys',470,262,{dir:'down',talk:naming('o_n3','odalys',{name:'LINNET',before:async S=>talk(S,[[as('odalys','o_n3'),'I have flour on my sleeves, and I don\'t know why.'],[as('odalys','o_n3'),'A man waves at me every morning. He\'s very good at it.']]),win:async S=>say(S,'odalys','Linnet. That\'s what he shouts every morning. I thought it was a song.'),after:async S=>talk(S,has('helped_perrin')?[['odalys','It\'s day two hundred and thirteen. I wrote it down myself.']]:[['odalys','I ought to go and wave back.']])})}),
 vill('perrin',250,318,{dir:'side',talk:async S=>{if(has('helped_perrin'))return talk(S,[['perrin','She remembered she\'s a baker! I hadn\'t even told her.']]);
  await talk(S,[['perrin','I keep a diary. Every day I meet my wife for the first time.'],['perrin','Day 211: she liked my shoes. Day 212: she didn\'t.'],['wren','You start again every day?'],['perrin','It\'s a good start. She\'s a baker, you know. Her name is Linnet.']]);flag('o_k1')}}),
 vill('pim',730,404,{dir:'down',talk:async S=>{await talk(S,sup()?[['pim','I drew you both on the wall so I won\'t forget.'],['pim','Rowan is the one with too much hair.']]:[['pim','Old Hobb smells of onions and says he doesn\'t.'],['pim','Mayor Dov gives speeches to anything. Even soup.'],['rowan','Then why hasn\'t anybody told them?'],['pim','I did tell them. They forgot.']]);flag('o_k2')}}),
 vill('tansy',944,274,{dir:'down',talk:S=>shop(S)}),
 vill('isolde',1240,392,{dir:'down',talk:S=>isolde(S)}),
 vill('bram',1210,300,{dir:'side',flip:true,talk:S=>post(S)})],
 triggers:[{id:'o_v1',x:180,y:200,w:24,h:200,run:async S=>{S.cam(280,280,1);await say(S,'rowan','People! Real people! Hello!');const a=G.ents.find(e=>e.npc==='perrin');S.face('perrin','left');await say(S,'perrin','Hello! Have we met?');await say(S,'wren','No.');await say(S,'perrin','Oh, thank goodness. It\'s so awkward when we have.');S.cam(null,0,0)}}],
 enter:async S=>{if(nameDone()&&!sup())await evening(S)}});
AREAS.orchard_village.spawns.back=[1360,240];
{const n=AREAS.orchard_village.npcs.find(n=>n.npc==='isolde'),d=n.draw;n.draw=(...a)=>{Object.assign(C2.V.isolde[2],has('o_isocoat')?{coat:3,coatC:3}:{coat:0,coatC:6});d(...a)}}
const named=async S=>{await S.wait(.4);const w=n=>G.ents.find(e=>e.npc===n);S.cam(420,290,1);await Promise.all([S.walk('perrin',430,290,{dir:'right'}),S.walk('odalys',462,288,{dir:'left'})]);await S.wait(.6);await say(S,'perrin','Good morning. We haven\'t met. My name is');await emote(S,'perrin','!');await say(S,'odalys','Perrin. It\'s day two hundred and thirteen.');S.pose('perrin','kneel');await S.wait(1.4);await say(S,'odalys','Give me the pencil. It\'s my turn to write it.');S.sfx('quest');S.fx('mend',446,280);flag('helped_perrin');await S.wait(1);S.pose('perrin','idle');S.cam(null,0,0);await evening(S)};
const evening=async S=>{if(!has('o_f4')){await S.fade(1,.6);const[a,b]=G.heroes;a.x=590;a.y=376;b.x=560;b.y=382;snapCam();await S.wait(.3);await S.fade(0,.6);S.sfx('flutter');S.shake(3);await say(S,'dov','Watch the lamps! The moths can smell our names. Everybody inside!');for(const n of G.ents)if(n.k==='npc'){n.hx=n.x;n.hy=n.y;S.walk(n,n.x+(n.x<680?-150:150),n.y,{run:1})}await S.wait(.9);G.weather={k:'moths',n:2.4};
  await fight(S,[[['wisp|crab',500,300],['wisp|crab',860,300],['imp|crab',680,430]],[['knight|glove|crab',850,320],['imp|crab',500,340],['wisp|crab',680,250]],[['knight|glove|crab',500,330],['knight|glove|crab',860,340],['wisp|crab',680,440]]],{box:[440,150,480,320]});flag('o_f4');G.weather=null;ck('square')}
 await supper(S)};
const supper=async S=>{await S.fade(1,.6);const seat={dov:[630,336,'down'],hobb:[602,316,'right'],odalys:[660,332,'down'],perrin:[690,332,'down'],pim:[744,344,'left'],tansy:[718,334,'down'],bram:[746,366,'left']};for(const e of G.ents)if(e.k==='npc'&&seat[e.npc]){const[x,y,d]=seat[e.npc];e.act=null;e.x=x;e.y=y;S.face(e.npc,d);e.pose='idle'}
 const[a,b]=G.heroes;for(const h of[a,b])if(h.st==='down')revive(h);a.hp=a.max;b.hp=b.max;a.x=652;a.y=372;b.x=688;b.y=374;S.face('rowan','up');S.face('wren','up');G.camTo={x:680,y:330};snapCam();S.music('campfire');await S.fade(0,.8);
 S.pose('rowan','sit');S.pose('wren','sit');await S.wait(1);await say(S,'dov','A toast! To Rowan and to... I wrote it on my sleeve...');await say(S,'pim','Wren!');await say(S,'dov','Yes! To them! Whatever their name was!');
 await say(S,'hobb','Eat up. It\'s mostly soup.');await S.wait(1);await say(S,'wren','Who sends the moths?');S.shake(1);await S.wait(.8);await say(S,'tansy','The Mother of Moths does. She lives up past the shrine.');await say(S,'tansy','She had little ones. The night the sea left, it got too cold for them.');await S.wait(.7);await say(S,'perrin','She started to forget them. So she sent her moths to fetch more.');await say(S,'rowan','More what?');await say(S,'odalys','More memories. She takes ours to fill the gaps.');
 await S.wait(1.1);S.face('wren','left');await say(S,'wren','She isn\'t being cruel. She\'s trying to hold on to them.');await S.wait(.5);await say(S,'pim','Are you going to hurt her?');await S.wait(.9);await say(S,'rowan','No. We\'re going to talk to her.');
 flag('o_supper');flag('kept_supper');S.sfx('gate');S.pose('rowan','idle');S.pose('wren','idle');S.cam(null,0,0);await S.fade(1,.6);const at={dov:[640,322],hobb:[800,322],odalys:[470,262],perrin:[440,276],pim:[730,404],tansy:[944,274],bram:[1210,300],isolde:[1240,392]};for(const e of G.ents)if(e.k==='npc'&&at[e.npc]){[e.x,e.y]=at[e.npc];S.face(e.npc,'down')}S.music('orchard');await S.fade(0,.6);ck('square')};
// Isolde keeps the new moths. Her sister in Saltwick sent a coat (chapter 1, q_parcel); without it she only wonders
if(QUESTS.parcel){QUESTS.parcel.done='helped_isolde';QUESTS.parcel.steps.push(['helped_isolde','Isolde knows who her letters are for. She has a great many to post.'])}
const isolde=async S=>{await S.cam(1240,374,.5);try{await isoldeTalk(S)}finally{S.cam(null,0,0)}};
const isoldeTalk=async S=>{const N='wren',H='rowan',I='isolde';
 if(has('helped_isolde'))return talk(S,[[I,'This is letter forty-one. "Dear Odalys. The coat is too big."'],[I,'It isn\'t. She just likes to worry about me.']]);
 if(!has('o_iso')){flag('o_iso');await talk(S,[[I,'Be careful of the small moths. They\'ve only just learned to land.'],[N,'Are those letters?'],[I,'Yes, forty of them. I write one every week.']]);await emote(S,I,'...');await say(S,I,'I leave the name blank. I\'ve forgotten who they\'re for.')}
 if(!has('q_parcel'))return say(S,I,'If you meet somebody who\'s waiting for a letter, tell them I wrote it.');
 await say(S,N,'Isolde? This is for you. It\'s from Odalys.');await say(S,I,'I don\'t know an Odalys.',{mood:'sad'});await S.wait(1.1);await say(S,I,'It\'s a good coat, though. Somebody will be cold without it.');await say(S,H,'You will. She said you\'d be cold.');
 S.cam(1240,370,.8);await both(S,1212,402,1270,404,'right','left');await S.fade(1,.3);flag('o_isocoat');delete G.save.inv.parcel;S.sfx('cloth');await S.wait(.4);await S.fade(0,.4);await S.wait(.8);S.pose(I,'reach');await S.wait(.7);S.pose(I,'idle');
 await say(S,I,'The pockets are sewn shut.');await say(S,H,'Who sews a pocket shut?');await S.wait(1.3);await say(S,I,'Somebody whose sister always loses things.');await emote(S,I,'!');
 const m=land(I);m.off();S.sfx('flutter');S.fx('mend',1240,372);S.music('memory');await S.wait(1.2);await say(S,I,'I dropped her mitten in the harbour. I was six.');await say(S,I,'She gave me one of hers, so we\'d match.');await S.wait(1.4);
 await say(S,N,'She told us to say she isn\'t cross.');await say(S,H,'She\'s a bit cross.');await S.wait(.8);await emote(S,I,'laugh');await say(S,I,'Oh, that\'s her. That\'s exactly what she\'s like.');await S.wait(.7);
 S.pose(I,'kneel');for(let i=0;i<4;i++){S.sfx('stitch',{n:i});await S.wait(.32)}await say(S,I,'"Dear Odalys." There. I\'ve written it on all forty. Bram! BRAM!');S.pose(I,'idle');S.face('bram','down');await emote(S,'bram','!');await say(S,'bram','Do they have an ADDRESS?');
 flag('helped_isolde');S.sfx('quest');await S.wait(.8);if(!owns('cloth_moss')){await say(S,I,'Take this moss cloth. The moths won\'t eat it. They\'ve tried.');S.give('cloth_moss')}S.music('orchard');S.cam(null,0,0);ck('square')};
// the shop. The coat was made for somebody in particular
const shop=async S=>{await say(S,'tansy',has('o_sh')?'You\'re back! Or you\'re new. Either way, welcome!':'I\'m Tansy. I sewed it on my apron, so I\'m fairly sure.');flag('o_sh');
 for(;;){const c=G.save.coins,L=[];if(!has('o_oil'))L.push(['oil','Lamp oil, 25: thread stays lit longer']);L.push(['bun','Honey bun, 8: heals you both']);if(!owns('cloth_moss'))L.push(['cloth_moss','Moss cloth, 15: dye for the wardrobe']);if(!has('o_scarf'))L.push(['scarf','Moth-proof scarf, 30: for Rowan']);if(!has('o_coat'))L.push(['coat','That plum coat']);L.push(['no','Nothing, thank you']);
  const k=(L[await S.choose(P1('tansy'),`You have ${c} buttons.`,L.map(q=>q[1]))]||['no'])[0];if(k==='no')return;
  const pay=n=>{if(G.save.coins<n)return false;G.save.coins-=n;S.sfx('coin');return true};
  if(k==='coat'){await coat(S);continue}const n={oil:25,bun:8,scarf:30,cloth_moss:15}[k];if(!pay(n)){await say(S,'tansy','That isn\'t enough buttons. I haven\'t forgotten how to count.');continue}
  if(k==='cloth_moss'){S.give(k);await say(S,'tansy','It smells of rain. We don\'t get rain here. I read about it.')}
  if(k==='oil'){flag('o_oil');await say(S,'tansy','Rub it on your thread. It smells of pears and mild danger.')}
  if(k==='bun'){for(const h of G.heroes){h.hp=h.max;S.fx('mend',h.x,h.y)}await say(S,'rowan','That\'s the best thing I can remember eating.');await say(S,'wren','It\'s the third thing you can remember eating.')}
  if(k==='scarf'){flag('o_scarf');G.save.look.rowan={...G.save.look.rowan,scarfC:3};await say(S,'tansy','It\'s mustard yellow. Moths hate it. So do most people.')}}};
const coat=async S=>{await say(S,'wren','How much is the coat?');await say(S,'tansy','Oh, that isn\'t for sale. It\'s waiting for somebody.');await say(S,'tansy','They ordered it and paid for it, but never came back. You can try it on.');
 await S.walk('wren',1000,288,{dir:'down'});await S.walk('rowan',968,296,{dir:'right'});await S.fade(1,.3);flag('o_coat');flag('kept_coat');G.save.look.wren={...G.save.look.wren,coat:3,coatC:2};S.sfx('cloth');await S.wait(.4);await S.fade(0,.4);S.cam(990,270,.8);await S.wait(.9);
 for(const d of['left','down','right','down']){S.face('wren',d);await S.wait(.28)}await emote(S,'rowan','!');await say(S,'rowan','It fits.');await S.wait(.6);await say(S,'wren','No, look. It even fits my bad shoulder.');await S.wait(1.1);S.face('tansy','down');await say(S,'tansy','I don\'t remember measuring you.');
 S.pose('wren','reach');await S.wait(.7);C2.M.paper=[1012,264,8];await say(S,'wren','There\'s a ticket in the pocket.');await say(S,{name:'Ticket'},'"Left sleeve let out, as asked. Paid in full. \uE006."');C2.M.paper=null;S.pose('wren','idle');S.face('wren','left');await S.wait(1.4);await say(S,'rowan','...Lots of names start with \uE006.');await say(S,'wren','Name one.');await say(S,'rowan','...Give me a minute.');S.cam(null,0,0)};
const post=async S=>{if(has('side_letter'))return talk(S,[['bram','Have you still got my letter? Good. Don\'t post it. Hand it to them.'],['bram','It\'s for the two at the end of the pier. It\'s my last one.']]);
 C2.M.paper=[1188,276,13];await talk(S,[['bram','Post! I have one letter left, and I can\'t work out the address.'],[{name:'Envelope'},'"To the two at the end of the pier."'],['rowan','Which pier?'],['bram','It just says "the pier". As if there were only one.']]);
 if(await S.choose(P1('bram'),'You\'re travelling. Would you carry it?',['Take the letter','Not yet'])){C2.M.paper=null;return}C2.M.paper=null;flag('side_letter');S.give('pierletter');await say(S,'bram','Don\'t open it. I\'ve wanted to for years.');await say(S,'wren','How many years?');await say(S,'bram','I wrote that down somewhere. I\'ve forgotten where.')};

/* ================= 4. THE SHRINE ================= */
const ss=cv([[560,300],[600,390],[590,470],[600,600]]);
build('orchard_shrine',{name:'The Shrine of Who',w:960,h:540,seed:53,spawns:{start:[50,400],mid:[470,250],back:[480,190]},weather:{k:'moths',n:1},
 paths:[{c:cv([[-30,400],[160,405],[330,380],[440,300],[480,190]]),w:20},{c:cv([[440,310],[640,250],[800,300],[830,400]]),w:13},{c:cv([[330,390],[330,470]]),w:11}],
 clear:[[480,216,120,66],[250,400,90,60],[790,340,96,96],[330,470,60,34]],
 keep:[[480,170,130,150],[170,250,70,120]],drifts:[[120,460,30],[640,330,30],[880,240,30]],
 lamps:[[196,366],[700,236,'o_g3']],blooms:[{id:'b3',x:330,y:474},{id:'b4',x:830,y:408}],
 swarms:[{id:'o_g3',x:250,y:300,r:32,n:26,done:async S=>{S.sfx('ignite');relight();await S.cam(690,250,.9);await S.wait(.5);await say(S,'wren','That lamp was out a moment ago.');S.cam(null,0,0)}},
  {id:'o_g4',x:480,y:206,r:46,n:46,done:async S=>{ck('mid');await S.cam(480,170,.9);S.sfx('stone');S.shake(2);await S.wait(.8);S.cam(null,0,0)}}],
 solids:[[414,74,48,96],[500,74,48,96],gate('o_door',440,74,80,90)],
 exits:[{x:452,y:100,w:56,h:58,to:'orchard_nest',at:'start',when:s=>s.flags.o_door},{x:0,y:320,w:10,h:170,to:'orchard_village',at:'back'}],
 props:[{x:480,y:166,draw:(g,x,y)=>X.put(g,X.door(has('o_door')?1:0),x-46,y-92)},
  {x:170,y:290,solid:[-46,-14,92,16],draw:sp(X.shrine,60,112),verb:'Look',hgt:80,use:async S=>talk(S,[['rowan','There are hundreds of little cups. Each one has a name in it.'],['wren','Most of the names are "Mum".']])},
  P_.save(400,262,'mid'),coins('o_c4',900,430,16)],
 under2:(g,cx,cy)=>{for(const x of[446,514])X.put(g,X.plate(has('o_g4')&&G.heroes.some(h=>hypot(h.x-x,h.y-196)<18)?1:0),x-17-cx,188-cy)},
 triggers:[{id:'o_h1',x:360,y:250,w:120,h:140,run:async S=>{await S.cam(480,170,1);await say(S,'rowan','It has two faces. They aren\'t looking at each other.');S.cam(null,0,0)}},
 {both:1,x:410,y:170,w:140,h:76,when:s=>s.flags.o_g4&&!s.flags.o_door,run:S=>doorAsks(S)}]});
AREAS.orchard_shrine.hintNow=hintLit;
const D_=(w,k)=>{const l={...CHARS.def&&CHARS.def[w],...G.save.look[w]};return l[k]||0},COL=CHARS.opts&&CHARS.opts.scarfC||['Rust','Teal','Plum','Mustard'];
const doorAsks=async S=>{await both(S,446,200,514,200,'up');S.sfx('stone');S.shake(2);await S.cam(480,160,.7);await say(S,'door','TWO PEOPLE HAVE COME. I DO NOT KNOW EITHER OF YOU.');await say(S,'door','DO NOT TELL ME ABOUT YOURSELF. TELL ME ABOUT THE OTHER ONE.');
 const col=(w)=>{const n=COL[D_(w,'scarfC')],o=COL.filter(c=>c!==n);const L=[o[1],n,o[3]];return[L,1]};
 const ask=async(of,q,L,ok,win,lose)=>{for(let n=0;;){const k=await S.choose(P1('door'),q,L);if(k===ok){S.sfx('stone');await say(S,...win);return}await say(S,...lose);if(n++)await say(S,'door','I WILL SAY IT ONCE. '+L[ok].replace(/"/g,'').toUpperCase()+(/[?]"?$/.test(L[ok])?'':'.'))}};
 const hide=(w,on)=>{const h=G.heroes.find(q=>q.who===w);C2.M.cover=on?1:0;S.face(w,'down');S.sfx('flutter')};
 hide('rowan',1);let[c,i]=col('rowan');await ask('rowan','HIS SCARF. WHAT COLOUR?',c,i,['wren','He keeps chewing the end of it. I looked.'],['door','LOOK AGAIN. I CAN WAIT. I AM A DOOR.']);
 await ask('rowan','HE WOKE ON THE SEABED. WHAT DID HE SAY FIRST?',['"Where are we?"','"Do I know you?"','"Is there soup?"'],1,['wren','He was so polite about it.'],['rowan','I can hear you, you know.']);
 [c,i]=col('wren');await ask('wren','THE OTHER ONE. WHAT DO THEY CARRY?',['Split shears','A silver needle','A lantern'],1,['rowan','It\'s as long as my arm and they nap next to it.'],['door','NO. LOOK AGAIN.']);
 await ask('wren','AND WHEN YOU ARE AFRAID, WHAT DO THEY DO?',['Tell me to be brave','Laugh at me','Say something dry and stay close'],2,['rowan','Every time.'],['wren','Do I?']);
 C2.M.cover=0;S.sfx('flutter');await S.wait(.5);await say(S,'door','YOU KNOW EACH OTHER WELL. YOU MAY PASS.');S.shake(4);S.sfx('gate');flag('o_door');await S.wait(1.2);await forget(S)};
// a moth lands on Rowan, and Wren loses him. Pulling makes it worse; sitting down helps
const forget=async S=>{if(has('o_forgot'))return;const[a,b]=G.heroes;G.lead=0;const m=land('rowan');S.music('memory');await S.wait(1.5);S.face('wren','left');await say(S,'wren','One door down. Shall we');await S.wait(1);await emote(S,'wren','?');await say(S,'wren','...Sorry. Who are you?');await S.wait(.8);await say(S,'rowan','Very funny.');await S.wait(1);await S.walk('wren',640,262,{run:1,dir:'left'});await say(S,'wren','Stay there. Why am I tied to you?');S.cam(null,0,0);
 b.act=dt=>{b.t+=dt};C2.M.hold=1;let calm=0,warn=0,cool=0;const T0=G.t;
 for(;;){let ev=0;await S.free(()=>{cool-=STEP;const d=hypot(a.x-b.x,a.y-b.y),v=hypot(a.vx,a.vy);if(cool<0&&(a.brace||d<100&&v>104||d<120&&a.st==='strike')){ev=1;return true}calm=d<34&&v<8?calm+STEP:0;if(calm>1.1){ev=2;return true}if(G.t-T0>40&&!warn){warn=1;ev=3;return true}return false});
  if(ev===2)break;if(ev===3){await say(S,'rowan','I\'ll go slowly. No pulling. I\'ll just come and sit with you.');continue}
  cool=1.6;const k=b.x>820?-1:1,ang=atan2(b.y-a.y,b.x-a.x);S.sfx('gasp');await S.walk('wren',clamp(b.x+cos(ang)*36*k,540,850),clamp(b.y+sin(ang)*26,220,400),{run:1});faceOf(b,a.x-b.x,a.y-b.y);await say(S,'wren',['Don\'t pull.','Too fast. Please.','I said slowly.'][floor(hash(floor(G.t),3)*3)]);b.act=dt=>{b.t+=dt}}
 C2.M.hold=0;S.pose('rowan','sit');await S.wait(1.1);S.cam((a.x+b.x)/2,a.y-10,.9);await say(S,'rowan','You don\'t have to know me. I\'ll just sit here.');await S.wait(1);S.pose('wren','sit');await S.wait(1);await say(S,'rowan','I don\'t like bridges. You noticed before I said it.');await S.wait(.8);await say(S,'wren','...You chew your scarf.');await say(S,'rowan','I don\'t.');m.off();S.sfx('flutter');await S.wait(1.2);await say(S,'wren','Rowan.');await S.wait(1);await say(S,'wren','That was horrible. I looked at you, and I didn\'t know you.');await say(S,'rowan','And that was only a minute. She\'s been forgetting for years.');S.pose('rowan','idle');S.pose('wren','idle');b.act=null;a.act=null;C2.M.land=null;flag('o_forgot');flag('kept_sitting');S.music('orchard');S.cam(null,0,0);ck('back')};

/* ================= 5. THE NEST ================= */
const LAB=[[150,250,[[{name:'Label'},'"Harbour smell. Belongs to: Wick\'s sister."'],['rowan','So Wick does have a sister. Her memory is in here.']]],[262,200,[[{name:'Label'},'"The first snow. Four people remember it."']]],[700,210,[[{name:'Label'},'"How to whistle."'],['wren','Somebody down there can\'t whistle now.']]],[820,262,[[{name:'Label'},'"Two people laughing on a pier. Who are they?"'],['wren','Rowan. Listen to it.'],['rowan','...That\'s us.']]]];
build('orchard_nest',{name:'The Nest',w:960,h:540,seed:71,spawns:{start:[480,480],mid:[480,420],after:[480,330]},weather:{k:'moths',n:1.2},amb:'#8c84c8',moths:26,fog2:(g,cx,cy,t)=>{if(!has('o_done')||cy>110)return;const x=480-cx,y=38-cy;/* the way out: lit windows, far off */X.halo(g,x,y+4,58,'#ffb45a',.75+.05*sin(t*2));for(const[a,b,w,h]of[[-13,-4,7,10],[-2,-9,6,15],[8,-3,7,9]]){rect(g,x+a-1,y+b-1,w+2,h+2,P.ink);rect(g,x+a,y+b,w,h,P.gold[4]);rect(g,x+a+(w>>1),y+b,1,h,P.gold[2])}X.halo(g,x,y+4,20,'#fff3b5',.6)},
 weave:(p,x0,y0)=>{const O=X.O;for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){const x=i+x0,y=j+y0,dx=x-480,dy=(y-235)*1.55,r=hypot(dx,dy),a=atan2(dy,dx),q=X.mod(a*13+r*.012+noise(x*.02,y*.02,4)*2.2,1),z=X.mod(r/26+noise(x*.03,y*.03,9)*1.4,1),e=clamp((r-120)/330);if(y<104+noise(x*.03,1,6)*22){const f=X.mod(x/15+sin(y*.05)*.4,1);p.set(i,j,X.at(x%90<45?O.silk:O.lil,1.2+y*.022+sin(f*PI)*1.7+(bay(x,y)-.5)*.6));continue}if(q<.05+e*.17||z<.02+e*.07&&bay(x,y)<.75)p.set(i,j,X.at(q<.03?O.silk:O.lil,2.3+e*1.6+(hash(x>>1,y>>1,3)-.5)*1.2))}},
 paths:[{c:cv([[480,580],[478,500],[480,430]]),w:24}],clear:[[480,290,300,140],[170,262,90,50],[800,270,90,50]],keep:[[480,200,330,130]],
 drifts:[[300,330,60],[660,340,60],[480,220,70],[180,410,40],[790,410,40]],lamps:[[330,206],[630,206]],lights:[{x:480,y:180,r:170,c:'#b8a0e0',k:.7,glow:0}],
 exits:[{x:380,y:76,w:200,h:34,to:'theatre_street',at:'start',when:s=>s.flags.o_done&&AREAS.theatre_street},{x:430,y:526,w:100,h:14,to:'orchard_shrine',at:'back',when:s=>s.flags.o_done}],
 props:[...LAB.map(([x,y,l],i)=>({x,y,verb:'Read',hgt:44,solid:[-16,-8,32,10],draw:(g,a,b)=>{X.foot(g,a,b,18,5);X.put(g,X.cradle(i),a-20,b-28);X.put(g,X.tag(),a-8,b-8)},use:async S=>{flag('o_l'+i);await talk(S,l)}})),
  ...[[380,170],[430,150],[530,150],[584,172],[330,150],[640,150]].map(([x,y],i)=>({x,y,solid:[-15,-7,30,9],draw:sp(()=>X.cradle(i),20,28)})),
  ...[[220,150],[290,128],[680,130],[750,152],[90,190],[880,200],[70,330],[890,350]].map(([x,y])=>({x,y,draw:sp(X.cocoon,6,18)})),P_.save(396,440,'mid')],
 triggers:[{x:380,y:330,w:200,h:70,when:s=>!s.flags.o_f5,run:async S=>{const gd=fk('knight','glove','crab');C2.M.peek=[[gd,330,270],[gd,630,270]];await S.cam(480,226,1);await say(S,'rowan','Look at all those cradles.');S.sfx('flutter');await S.cam(360,250,.8);await say(S,'wren','And something is guarding them.');await S.cam(null,0,.2);C2.M.peek=null;await fight(S,[[['knight|glove|crab',330,270],['knight|glove|crab',630,270]],[['knight|glove|crab',480,230],['wisp|crab',300,330],['wisp|crab',660,330],['imp|crab',480,420]]],{box:[240,100,480,340]});flag('o_f5');ck('mid')}},
 {x:380,y:180,w:200,h:200,both:1,when:s=>s.flags.o_f5&&!s.flags.o_mother,run:S=>mother(S)}],
 enter:async S=>{if(has('o_mother'))resting();if(has('o_mother')&&!has('o_done'))await after(S)}});
// after a load she is already calm, in the place where the fight left her
const resting=()=>{if(!FOES.mothmother||G.ents.some(e=>e.k==='mothmother'))return;const e=spawnFoe('mothmother',480,215);for(const c of G.ents)if(c.k==='cocoon')c.dead=c.gone=1;Object.assign(e,{dead:1,st:'calm',d:1e6,s0:0,n:5})};
const mother=async S=>{await both(S,462,350,500,350,'up');await S.cam(480,230,.8);if(!has('o_mfilm')){await S.film('moth_mother');flag('o_mfilm');ck('mid')}
 G.camTo={x:480,y:150};{let t=0;S.until(()=>(t+=STEP)>2.8||G.camTo===null).then(()=>{if(G.lock)G.camTo={x:480,y:232}})} // she is tall: her face first, then the floor
 if(FOES.mothmother&&typeof COMBAT!=='undefined')await COMBAT.boss(S,{k:'mothmother',x:480,y:240,box:[240,150,480,222],music:'mothmother',sub:'She only wants to remember'});
 else await fight(S,[[['knight|glove|crab',400,240],['knight|glove|crab',560,240]],[['wisp|crab',330,300],['wisp|crab',630,300],['knight|glove|crab',480,220]]],{box:[240,150,480,222],music:'mothmother'});
 flag('o_mother');ck('after');await after(S)};
const after=async S=>{const[a,b]=G.heroes;for(const h of[a,b]){if(h.st==='down')revive(h);h.hp=h.max}S.music('memory');const q=G.ents.find(e=>e.k==='mothmother'),X=q?clamp(q.x,400,560):480;/* either side of her wings, wherever she came to rest */G.camTo={x:X,y:190};await both(S,X-92,252,X+92,252,'right','left');await S.wait(.8);const M={name:'Mother of Moths'};
 await say(S,M,'If I let them go, who will remember them?');await S.wait(.9);S.pose('rowan','kneel');await say(S,'rowan','Tell us their names.');await S.wait(1);await say(S,M,'...There were five.');S.pose('wren','kneel');await say(S,'wren','Say them slowly. I\'ll write them on the cradles.');await S.wait(.6);
 for(let i=0;i<5;i++){S.sfx('stitch',{n:i});S.fx('mend',[380,430,530,584,640][i],[160,140,140,162,140][i]);await S.wait(.45)}await S.wait(.6);await say(S,M,'Now they\'re written down, I can stop being afraid.');G.weather={k:'moths',n:3};S.sfx('storm');await S.wait(1.8);await say(S,'rowan','The moths are taking the memories home.');await say(S,'wren','Somebody in the village can whistle again.');await S.wait(1);
 S.pose('rowan','idle');S.pose('wren','idle');S.shake(3);S.sfx('knot');await say(S,'rowan','Look, the thread! It\'s happening again.');await S.film('memory2');S.knot();flag('o_done');flag('knot2');G.weather=null;S.cam(null,0,0);S.music('orchard');
 await S.wait(4.4);await say(S,'wren','There was an empty chair.');await say(S,'rowan','I think it was mine. Why was I standing outside?');await S.wait(.6);await S.cam(480,130,1);await say(S,'wren','I don\'t know. Come on. There\'s a light past the trees.');S.cam(null,0,0);
 if(AREAS.theatre_street){await S.walk('rowan',470,140);await S.goto('theatre_street','start')}else ck('after')};
}
