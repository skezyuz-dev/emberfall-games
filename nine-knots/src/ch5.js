// Chapter 5: Saltwick again. Areas saltwick_return, saltwick_attic, saltwick_pier.
// Flags s5_* are progress. Who is still here follows helped_* from chapter 1. M is only this visit and is worked out again on entry.
const CH5=(()=>{'use strict';
const A1=ART1,{P_,at,halo,shadow,DK,SA}=KIT,ink=P.ink,has=k=>!!G.save.flags[k],flag=(k,v=1)=>{G.save.flags[k]=v},here=()=>G.A&&G.A.c5;
const HY='rowan',NO='wren',hr=i=>G.heroes[i],VOID='#0b0d22',WORD=['none','one','two','three','four','five','six','seven','eight','nine'];
let M={},misty=0;
const checkpoint=a=>{G.save.at=a;autosave()};
const talk=async(S,ls)=>{for(const[w,s,m]of ls)if(w==='*')await S.emote(s,m);else if(w==='~')await S.gesture(s,m);else if(w==='.')await S.wait(s);else await S.say(w,s,m?{mood:m}:undefined)};
const once=(id,x,y,w,h,run,o={})=>({x,y,w,h,...o,when:s=>!s.flags[id]&&(!o.when||o.when(s)),run:async S=>{await run(S);flag(id);autosave()}});
const segD=(px,py,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,u=clamp(((px-a.x)*dx+(py-a.y)*dy)/(dx*dx+dy*dy||1));return hypot(px-a.x-dx*u,py-a.y-dy*u)};
const threadD=(x,y)=>{let d=1e9;const p=G.thread.path;for(let i=0;i+1<p.length;i++)d=min(d,segD(x,y,p[i],p[i+1]));return d};
const go=(h,p,x,y,r=4)=>{const d=hypot(x-h.x,y-h.y);if(d>r){const k=min(1,d/12);p.x=(x-h.x)/d*k;p.y=(y-h.y)/d*k;return false}return true};
const LOOK={Tobb:{hair:0,hairC:3,skin:0,coat:3,coatC:4,scarfC:5},Tam:{hair:0,hairC:3,skin:0,coat:0,coatC:3,scarfC:1}},N=n=>({id:n,name:n,look:LOOK[n],body:HY});
const person=(n,x,y,run,o={})=>({npc:n,name:n,x,y,talk:run,draw:(g,X,Y,e)=>CHARS.hero(g,HY,X,Y,{look:LOOK[n],bare:1,pose:e.pose,dir:e.dir,flip:e.flip,t:e.t}),...o});

/* ================= painting: what a pair of scissors does to a town ================= */
const cutOut=(g,pts)=>{g.globalCompositeOperation='destination-out';poly(g,pts,'#000');g.globalCompositeOperation='source-over'};
// the raw edge: a pale clean line, then the ends of a few threads on the side where things were
const edge=(g,x0,y0,x1,y1,d=1)=>{line(g,x0,y0,x1,y1,SA[5]);line(g,x0-d,y0,x1-d,y1,'#2b1d33');const n=max(abs(x1-x0),abs(y1-y0));for(let i=4;i<n;i+=5+floor(hash(i,x0)*6)){const x=lerp(x0,x1,i/n),y=lerp(y0,y1,i/n),L=1+floor(hash(i,y0+3)*4);if(abs(x1-x0)>abs(y1-y0))rect(g,x,d>0?y:y-L,1,L,SA[3]);else rect(g,d>0?x+1:x-L,y,L,1,SA[3])}};
const TW={w:1200,h:330,end:1000};
const town=()=>memo('a5_town',()=>layer(TW.w,TW.h,g=>{g.drawImage(A1.town(),0,0);
 const d0=KIT.deck(360,30,DK,3),d1=KIT.deck(380,30,DK,563),mend=(d,a,x,w,h=14)=>{g.drawImage(d,x-a,0,w,h,x,150,w,h);shade(g,x,150,w,7)},shade=(g,x,y,w,h)=>KIT.shade(g,x,y,w,h,'#1a1230',.45),pale=(x,y,w,h)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(bay(x+i,y+j)<.55)px(g,x+i,y+j,DK[4]);rect(g,x,y,w,1,SA[4]);rect(g,x,y+h-1,w,1,SA[4]);rect(g,x,y,1,h,SA[4]);rect(g,x+w-1,y,1,h,SA[4])};
 // the Merry Ann ends after MERRY
 cutOut(g,[[142,20],[190,20],[190,157],[142,157]]);mend(d0,0,142,48);rect(g,142,150,1,7,SA[5]);edge(g,141,60,141,155);rect(g,101,96,40,14,ink);rect(g,102,97,39,12,P.wood[5]);text(g,'MERRY',107,100,{c:'#fff3d0',shadow:0});
 for(let i=0;i<3;i++){rect(g,136,72+i*26,5,2,P.wood[4]);rect(g,136,74+i*26,5,1,ink)}pale(143,152,30,6);
 // next door is a lighter patch on the boards
 cutOut(g,[[196,20],[304,20],[304,166],[196,166]]);mend(d0,0,196,108,16);pale(214,152,80,11);rect(g,196,150,108,1,ink);
 // half a stall
 cutOut(g,[[500,140],[552,140],[552,219],[500,219]]);g.drawImage(KIT.deck(300,20,DK,9),0,0,54,19,500,200,54,19);rect(g,500,199,54,1,ink);edge(g,499,150,499,211);
 // the loft: one straight cut, corner to corner
 cutOut(g,[[766,20],[850,20],[850,166],[822,166]]);g.globalCompositeOperation='destination-over';g.drawImage(d1,220,0,72,16,780,150,72,16);g.globalCompositeOperation='source-over';edge(g,773,62,820,164);
 /* a pale strip of doorpost with one row of height marks, and the rubbed-out place where the other row was */rect(g,744,96,9,48,ink);rect(g,745,97,7,46,P.wood[5]);for(const y of[138,130,122,115,108]){rect(g,745,y,3,2,'#fff3d0');rect(g,749,y+3,3,1,P.wood[4])}
 // a bite out of the walk, and then no more town
 cutOut(g,[[884,20],[TW.w,20],[TW.w,199],[884,199]]);edge(g,883,151,883,186);cutOut(g,[[TW.end,0],[TW.w,0],[TW.w,330],[TW.end,330]]);for(let y=200;y<262;y+=7){rect(g,TW.end-3,y,3,6,DK[5]);rect(g,TW.end-3,y+3,3,3,DK[3])}edge(g,TW.end-1,200,TW.end-1,268);
 cutOut(g,[[892,198],[934,198],[934,224],[892,224]]);rect(g,892,224,43,1,SA[5]);rect(g,891,200,1,25,SA[5]);rect(g,934,200,1,25,SA[5]);for(let x=893;x<934;x++){rect(g,x,225,1,1,ink)}
}));
// a door, whole in its frame, a lamp beside it, and nothing holding either of them up
const airDoor=(g,x,y,t,o)=>{x=round(x);y=round(y);const c=memo('a5_ad',()=>layer(54,64,g=>{g.drawImage(cutCanvas(KIT.clap(50,58,KIT.WL,14),50,58),2,2);KIT.door(g,18,14,19,44,P.gold);rect(g,2,2,50,1,SA[5]);rect(g,2,2,1,58,SA[5]);rect(g,51,2,1,58,SA[5]);rect(g,2,59,50,1,SA[5]);rect(g,42,20,6,8,ink);rect(g,43,21,4,6,P.gold[4]);rect(g,44,22,2,4,P.gold[5])},ink));g.drawImage(c,x-27,y-62);if(o>0){const w=round(19*o);rect(g,x-9,y-48,w,44,VOID);for(let i=0;i<w;i+=2)rect(g,x-9+i,y-48+floor(hash(i,floor(t*8))*8),1,36,P.fog[i%4?2:3]);rect(g,x-9+w-1,y-48,2,44,P.gold[1])}
 for(let i=0;i<7;i++){const X=x-24+i*8,L=4+hash(i,4)*12;for(let j=0;j<L;j++)px(g,X+sin(j*.4+t*1.4+i)*1.6,y-2+j,j>L-4?P.fog[3]:SA[3])}halo(g,x+18,y-38,18,'#e88a38',.8)};
const cutCanvas=(c)=>c;
const line2air=(g,X,Y,t)=>{// washing between a post and nothing at all
 const x1=96,y1=-8;KIT.rope(g,X,Y,X+x1,Y+y1,10);[[0,.2],[5,.44],[2,.68]].forEach(([c,v],i)=>KIT.sway(g,KIT.cloth(c),X+x1*v-9,Y+y1*v+4*v*(1-v)*10,t*1.5-i*.8));rect(g,X+x1-1,Y+y1-2,3,4,SA[4]);for(let i=0;i<3;i++)px(g,X+x1+2+i,Y+y1-1+(i&1),SA[3])};
const nanWall=()=>memo('a5_wall',()=>layer(52,74,g=>{const w=50,h=70;g.drawImage(KIT.pix(w,h,(x,y)=>{const a=(x+floor(y/8)%2*4)%8,b=y%8;if(y>h-9)return P.wood[y===h-9?5:y%4===0?1:3];if(x%16===0)return P.plum[1];return a>2&&a<5&&b>2&&b<5?P.gold[2]:P.plum[noise(x/7,y/9,4)>.62?1:2]}),1,2);
  for(const[x,y,a,b]of[[8,12,12,14],[30,10,10,10]]){rect(g,x-1,y-1,a+2,b+2,P.wood[4]);rect(g,x,y,a,b,SA[3]);rect(g,x+2,y+3,a-4,b-6,P.teal[2]);rect(g,x+3,y+b-5,a-6,2,P.teal[1])}
  rect(g,28,36,18,2,P.wood[5]);rect(g,28,38,18,1,ink);rect(g,31,31,5,5,SA[4]);rect(g,36,32,1,3,SA[3]);rect(g,31,31,5,1,SA[5]);rect(g,39,32,4,4,P.teal[3]);
  rect(g,1,2,w,1,SA[5]);rect(g,1,2,1,h,SA[5]);rect(g,w,2,1,h,SA[5]);// knocked smooth at the height of a hand
  disc(g,15,44,4,3,P.plum[3]);px(g,14,43,P.plum[4])},ink));
const bucket=()=>memo('a5_bkt',()=>layer(14,16,g=>{for(let y=0;y<9;y++){const b=5-floor(y/4);rect(g,7-b,6+y,b*2,1,P.teal[3]);rect(g,7-b,6+y,2,1,P.teal[4]);rect(g,7+b-2,6+y,2,1,P.teal[1])}rect(g,2,5,10,2,P.gold[3]);rect(g,3,5,8,1,'#12182e');line(g,2,5,4,1,P.stone[4]);line(g,4,1,10,1,P.stone[4]);line(g,10,1,11,5,P.stone[4])},ink));

/* ================= 1. THE TOWN ================= */
const folkTail=[['.',.5],[HY,"Where is everyone?"],['captain',"This is everyone."],['.',1.1],[NO,"There were forty houses."],['captain',"Forty? In Saltwick?",'smile']];
const captain=async S=>{const n=M.cap=(M.cap||0)+1;if(has('s5_cap'))return talk(S,n%2?[['captain',"Mind the end of the walk. It isn't where you left it."]]:[['captain',"Two up, two down. Nobody lost. I do like a quiet week."]]);
 await Promise.all([S.walk(HY,206,236),S.walk(NO,184,244)]);S.face(HY,'right');S.face(NO,'right');S.face('captain','left');
 if(has('helped_captain'))await talk(S,[['captain',"Two down the ladder, two up the ladder. I like a sum that works."],[HY,"We brought you a right boot.",'smile'],['*','captain','!'],['captain',"Well, now. That's a pair."],['captain',"The left one's lovely. Somebody bought me that. She said I'd never..."],['.',1.4],['captain',"No. I must have bought it myself."],[NO,"Your wife bought it."],['.',.7],['captain',"I never married. Who'd have me?",'smile']]);
 else await talk(S,[['captain',"Up the ladder. On foot."],[HY,"It's us.",'smile'],['captain',"Names?"],['.',.6],[HY,"...Rowan."],[NO,"Wren."],['captain',"I've never seen you before. Either of you."],['.',.8],[HY,"We brought you a boot.",'worried'],['captain',"That's kind. What would I want with..."],['.',.9],['captain',"Where are my boots?",'worried']]);
 await S.wait(.8);S.face(HY,'left');S.face(NO,'right');await S.wait(.6);S.face(HY,'right');await talk(S,folkTail);await S.wait(.7);delete G.save.inv.boot5;flag('s5_cap');autosave()};
const pim=async S=>{if(has('s5_pim'))return S.say('kid',"You could fit eleven lamps in this. I counted.");await talk(S,[['kid',"INSPECTION!"],['.',.8],['kid',"Oh. Hello. I was only shouting."],[NO,"Did he answer?"],['kid',"Did who answer?"],[HY,"Admiral. Your cat."],['.',.8],['kid',"I'm not allowed a cat."],['.',1],[HY,"We brought you a bucket."],['~','kid','jump'],['kid',"That's a REALLY good bucket.",'smile'],['.',.6],['kid',"There's a saucer by my bed. It's got milk in it."],['kid',"Do you know who put it there?",'worried']]);delete G.save.inv.bucket;flag('s5_pim');autosave()};
const noPim=async S=>{await talk(S,[[NO,"This is where Pim walks up and down."],['.',.7],[HY,"Captain! Where's Pim?"]]);S.face('captain','right');await talk(S,[['captain',"Who's Pim?"],['.',1.2],[HY,"I'll just put it here. Where it can be seen.",'sad']]);S.sfx('bowl');delete G.save.inv.bucket;flag('s5_pim');autosave()};
const seller=async S=>{if(has('s5_seller'))return S.say('seller',"Half price! I've only got half of everything, so it's fair.");await talk(S,[['seller',"Everything's half price."],[HY,"What's the occasion?"],['seller',"There's only half of it left."],['.',.8],...(has('q_parcel')?[[NO,"We've news of your sister. At the Orchard."],['seller',"I haven't got a sister. I'd have noticed. Sisters borrow things."]]:[['seller',"I put two stools out this morning."],['seller',"I've sat on both. I can't think who the other one's for."]]),['.',1],['seller',"Take a patch, would you? While there's still a whole one.",'worried']]);S.give('patch');flag('s5_seller');autosave()};
const tobb=async S=>{const t=N('Tobb');await talk(S,has('s5_tobb')?[[t,"I'll sleep in the left one tonight. I'll see if anybody complains."]]:[[t,"There are two hammocks in my house. I've been trying them both."],[HY,"One's Tam's. Your brother's."],['.',.7],[t,"Tam. That's a good name."],[t,"I'd have liked a brother.",'smile']]);flag('s5_tobb')};
const tam=async S=>{const t=N('Tam');await talk(S,has('s5_tobb')?[[t,"If he comes by, I'm just here."]]:[[t,"I came up the ladder to tell somebody I was all right."],[t,"I can't think who."],[NO,"Tobb. He's your brother."],['.',.8],[t,"Oh, good. Where is he?",'smile']]);flag('s5_tobb')};
const wall=async S=>{if(has('s5_wall')){S.sfx('wood');await S.wait(.28);S.sfx('wood');await S.wait(1.2);if(has('s5_tea'))return;// three times meant he was out of tea
  if(await S.choose(HY,'Two knocks meant goodnight.',['Leave it there','Once more']))
  {S.sfx('wood');await S.wait(1);S.sfx('thunk');S.fx('dust',276,176);await S.wait(.5);await talk(S,[['*',NO,'!'],[NO,"The tea tin fell off the shelf."]]);S.give('cork');await talk(S,[[HY,"There's no tea in it. Only this cork."]]);flag('s5_tea');autosave()}return}await talk(S,[[HY,"It's somebody's wall. Only the wall is left."],[NO,"She used to knock on it, to say goodnight to her husband."],[HY,"What was she called?"],['.',1.5],[NO,"It'll come to me in a minute.",'worried'],['.',.6]]);S.face(HY,'up');S.pose(HY,'reach');S.sfx('wood');await S.wait(.3);S.sfx('wood');await S.wait(.4);S.pose(HY,'idle');await S.wait(2.2);await talk(S,[[HY,"Two knocks meant goodnight."],['.',.8],[NO,"Nan. Nan Wickett."],[HY,"Say it again, so I don't lose it.",'worried'],[NO,"Nan Wickett."]]);flag('s5_wall');autosave()};
const edgeScene=async S=>{if(!has('s5_line')){await Promise.all([S.walk(HY,952,238),S.walk(NO,974,244)]);S.face(HY,'right');S.face(NO,'right');S.music(null);await S.cam(1040,200,2.4);await S.wait(1.8);await talk(S,[[HY,"That was a street."],['.',1.4],[NO,"It's so neat.",'worried'],['.',.9],[HY,"Somebody's left their front door behind."],['.',.7]]);
   S.sfx('creak');for(let i=0;i<24;i++){M.door=i/23;await S.wait(.04)}await S.wait(.7);await talk(S,[['*',NO,'!'],[NO,"Nobody left it. It's Nobody's door."]]);await S.cam(null,0,.3);flag('s5_line');checkpoint('edge')}
  M.door=1;S.shake(3);const F=k=>FOES[k]?k:Object.keys(FOES)[0],list=[[{k:F('nobody'),x:820,y:226},{k:F('pin'),x:760,y:250}],[{k:F('nobody'),x:700,y:220},{k:F('wisp'),x:860,y:248},{k:F('pin'),x:680,y:250}]];
  if(typeof COMBAT!=='undefined')await COMBAT.waves(S,list,{box:[610,200,386,60],music:'battle1'});else for(const w of list)await S.fight(w);
  S.music(null);await S.wait(1.1);await talk(S,[[HY,"Did you see the coats?"],[NO,"One had its name sewn in. I didn't read it.",'sad']]);await S.wait(.7);M.door=0;
  flag('s5_edge');checkpoint('supper');await supper(S)};
const supper=async S=>{let g=G.ents.find(e=>e.npc==='granny');if(!g)g=spawn({k:'npc',npc:'granny',r:6,dir:'down',pose:'idle',x:626,y:210,home:[626,210]});S.sfx('door');S.music('saltwick_falls');await S.cam(640,196,1.1);await S.say('granny',"You're late.");await Promise.all([S.walk(HY,662,226,{v:110}),S.walk(NO,684,234,{v:110})]);S.face(HY,'left');S.face(NO,'left');S.face('granny','right');await talk(S,[['~',HY,'look'],[HY,"For what?",'smile'],['.',.5],['granny',"Supper. I'm nearly sure of it, this time."]]);await S.walk('granny',616,204);await S.walk('granny',614,164);S.sfx('door');g.gone=1;await S.walk(NO,614,190);await S.walk(HY,614,200);await S.goto('saltwick_attic','start')};
AREAS.saltwick_return={name:'Saltwick',place:'Saltwick',ch:5,w:TW.w,h:TW.h,camDy:-54,music:'saltwick',amb:'#6b75b8',rim:'#f9c267',grade:{sat:.94},
 c5:{sync(){M.door=0;if(has('s5_merry')&&G.music!=='x')music('saltwick_falls')},hint(){const a=hr(G.lead);return has('s5_in')&&!has('s5_cap')&&!has('s5_walked')&&a.x<130?['move','Give out the presents first']:null}},
 back:(g,cx,cy,t)=>{A1.townBack(g,cx*.6,cy,t);const k=clamp((cx-240)/420);misty=1;G.weather=k>0?{k:'mist',side:1,n:.05+k*.4}:null},
 paint:g=>g.drawImage(town(),0,0),
 solids:[[0,0,1200,156],[360,0,200,198],[0,176,326,26],[356,176,4,26],[560,176,46,26],[636,176,248,26],[884,0,316,198],[0,0,24,330],[0,258,1200,80],[52,212,40,24],[456,196,46,16],[891,190,44,36],[994,190,210,80]],
 lights:[...[[126,204],[400,204],[566,204]].map(q=>KIT.lampLight(...q)),{x:92,y:132,r:46,c:'#d07a34',k:.9,glow:0},{x:648,y:132,r:50,c:'#d07a34',k:.9,glow:0},{x:638,y:88,r:36,c:'#d07a34',k:.9,glow:0},{x:1108,y:122,r:62,c:'#ff9a3c',k:1,glow:0},{x:800,y:210,r:90,c:'#6a7ec8',k:.45,glow:0},{x:960,y:220,r:110,c:'#9aa8d0',k:.5,glow:0}],
 spawns:{start:[72,248],edge:[900,242],supper:[700,236]},
 props:[P_.lamp(126,204),P_.lamp(400,204),P_.lamp(566,204),P_.lamp(720,204,{off:()=>true}),P_.save(330,226,'start'),P_.barrel(420,212),P_.crate(800,212,5),
  {x:254,y:166,sort:-2,draw:(g,X,Y)=>{shadow(g,X,Y,26,3);at(g,nanWall(),X,Y+2)}},{...P_.look(268,206,'Knock',wall),hgt:36},
  {x:445,y:206,sort:-70,draw:(g,X,Y,t)=>line2air(g,X-85,Y-104,t)},{x:612,y:206,sort:-80,draw:(g,X,Y,t)=>KIT.smoke(g,X+70,Y-160,t,8)},
  // half a counter, half an awning
  {x:478,y:212,sort:4,draw:(g,X,Y)=>{g.drawImage(A1.counter(),0,0,46,34,X-24,Y-32,46,34);g.drawImage(A1.awning(),0,0,49,30,X-29,Y-86,49,30);rect(g,X+21,Y-24,1,24,SA[5]);rect(g,X+19,Y-86,1,20,SA[5]);for(let i=0;i<4;i++)px(g,X+22+i%2,Y-20+i*6,SA[3])}},
  {x:1090,y:182,sort:-90,draw:(g,X,Y,t)=>airDoor(g,X,Y-22+sin(t*.7)*1.5,t,M.door||0)},
  {x:1160,y:240,sort:-90,draw:(g,X,Y,t)=>{const y=Y-150+round(sin(t*.6+2)*1.5);KIT.frame(g,X,y,14,14);KIT.glass(g,X,y,14,14,1);KIT.sway(g,KIT.cloth(3),X-46,Y-70,t*1.3);rect(g,X-50,Y-71,26,1,SA[3])}},
  P_.look(752,206,'Look up',async S=>{S.face(G.heroes[G.lead].who,'up');await talk(S,[[NO,"Look, the height marks. There's only one row now."],['.',.7],[HY,"Weren't there two?"],['.',.9],[NO,"Then somebody grew up all alone.",'worried']])},{hgt:52}),
  {x:372,y:246,verb:'Look',hgt:26,when:s=>!s.flags.helped_pim&&!s.flags.s5_pim,use:noPim,draw:(g,X,Y)=>{if(has('helped_pim'))return;/* chalk: a cat, saluting */const c=P.cream[3];for(const[a,b]of[[-4,-3],[-3,-4],[-2,-3],[0,-3],[1,-4],[2,-3],[-4,-2],[2,-2],[-3,-1],[1,-1],[-2,0],[0,0],[-3,1],[2,1],[-3,2],[2,2],[4,0],[5,-1],[5,-2],[-1,3],[0,3]])px(g,X+a,Y+b,c);if(has('s5_pim')){shadow(g,X+16,Y,6,2);at(g,bucket(),X+16,Y)}}}],
 npcs:[{npc:'captain',x:232,y:236,talk:captain},{npc:'kid',x:372,y:240,when:s=>!!s.flags.helped_pim,talk:pim},{npc:'seller',x:478,y:203,face:0,talk:seller},
  person('Tobb',520,238,tobb,{when:s=>!!s.flags.helped_tobb}),person('Tam',520,238,tam,{when:s=>!s.flags.helped_tobb}),
  {npc:'granny',x:626,y:210,when:s=>!!s.flags.s5_edge,talk:supper}],
 exits:[],
 triggers:[
  once('s5_merry',118,196,40,64,async S=>{S.face(HY,'up');S.face(NO,'up');await S.cam(120,190,1);S.music(null);await S.wait(1.6);await talk(S,[[NO,"Didn't that say Merry Ann?"],['.',.9],[HY,"'Merry' is enough of a name for a boat."],['.',.8],[NO,"Where's the rest of the house?"],['.',1],[HY,"...They might be doing the roof.",'worried']]);S.music('saltwick_falls');await S.cam(null,0,.5)}),
  {x:182,y:196,w:40,h:64,when:s=>!s.flags.s5_cap,run:captain},
  once('s5_past',560,196,50,64,async S=>{S.face(HY,'left');await S.wait(.7);await talk(S,[[HY,"Does it sound different to you?"],[NO,"I can hear my own boots."],['.',1],[NO,"Six lamps. There were eleven lit when we left."],[HY,"You counted the lamps?"],[NO,"I count things when I'm happy.",'sad']])}),
  {x:930,y:196,w:50,h:64,when:s=>!s.flags.s5_edge,run:edgeScene}],
 enter:async S=>{if(has('s5_edge')||has('s5_line'))return;if(has('s5_in'))return;Object.assign(G.save.inv,{bucket:1,onions:1,boot5:1});if(FILMS.saltwick_ladder)await S.film('saltwick_ladder');S.face(HY,'right');S.face(NO,'left');await S.wait(.5);await talk(S,[[HY,"Right. Bucket, onions, boot.",'smile'],[NO,"Pim first. He'll make the most noise."],[HY,"I've been practising my face for when he sees the bucket."],[NO,"I know. I've been watching you do it all day.",'smile']]);flag('s5_in');autosave()}};

/* ================= 2. THE ATTIC ================= */
const bowl=(g,x,y,t,chip,steam=1)=>{shadow(g,x,y,8,2);rect(g,x-6,y-6,12,1,ink);rect(g,x-7,y-5,14,3,P.teal[3]);rect(g,x-7,y-5,2,3,P.teal[4]);rect(g,x-5,y-2,10,2,P.teal[2]);rect(g,x-6,y-5,12,1,P.gold[3]);if(chip){rect(g,x+3,y-6,3,2,ink);px(g,x+4,y-4,SA[4])}if(steam)for(let i=0;i<3;i++){const p=KIT.ph(t,i,3,2);if(p<.8)px(g,x-3+i*3+sin(p*7+i)*1.5,y-8-p*12,P.fog[p<.4?5:3])}};
const B1=AREAS.ch1_attic,WIN=[352,62];
const wool=dt=>{const a=hr(0),b=hr(1);if(M.wool>0&&M.wool<2&&!G.busy){const both=a.brace&&b.brace&&G.thread.len>52,lim=M.wool<1?1:2;if(both){M.wool=min(lim,M.wool+dt/3.2);if(G.frame%26===0)sfx('rope')}M.held=both?1:0}};
const attic=async S=>{const a=hr(0),b=hr(1);if(!has('s5_wool')){await S.wait(.5);S.face('granny','down');await talk(S,[[HY,"We brought onions."],['.',.4]]);await S.walk('granny',214,152,{v:56});S.face('granny','left');S.sfx('bowl');await talk(S,[['granny',"With the soil still on. You've been somewhere proper."]]);delete G.save.inv.onions;G.save.inv.onions=1;
   await Promise.all([S.walk(HY,176,182),S.walk(NO,226,186)]);S.face(HY,'right');S.pose(HY,'sit');S.face(NO,'left');S.pose(NO,'sit');await S.wait(1.1);await talk(S,[[HY,"You'd already put two out."],['granny',"I always do."],['.',.8]]);
   await S.walk('granny',204,166,{v:50});S.face('granny','down');await S.cam(200,150,.7);await S.say('granny',"Show me that red string of yours.");S.pose('granny','kneel');S.pose(NO,'reach');await S.wait(1);const n=G.save.knots;await talk(S,[['granny',"There were nine."],[NO,`There are ${WORD[n]||n}.`],['.',1.2],['granny',"The first knot went, and so did the lamps past my window."],['granny',"Then the next one went, and it took the street."],['.',.9]]);M.list=1;S.sfx('rustle');await talk(S,[['granny',"I keep a list of everybody. It's in my own writing."],['granny',"There's a name on it, and I can't tell you who it is.",'worried'],['.',1.4],[HY,"It's us. It's every time we...",'sad'],['.',.8],['granny',"You weren't to know."],[NO,"Can we tie them back?"],['granny',"I couldn't say, love. I do elbows."]]);M.list=0;S.pose(NO,'sit');S.pose('granny','idle');await S.wait(.5);await talk(S,[['granny',"And that elbow's a disgrace. Up you get. Hold my wool for me."],['granny',"One each side, and keep it tight."]]);S.pose(HY,'idle');S.pose(NO,'idle');await S.walk('granny',250,146);S.face('granny','down');await S.cam(null,0,.4);flag('s5_wool');autosave()}
  if(!M.wool)M.wool=.001;await S.free(()=>M.wool>=1);await S.wait(.3);await talk(S,[['granny',"You've done this before."],[NO,"Not that I know of."],['granny',"No. Well. Your hands have."]]);M.wool=1.001;await S.free(()=>M.wool>=2);M.held=0;await S.wait(.3);await talk(S,[['granny',"That'll do. Now give me that sleeve."]]);M.wool=0;
  await Promise.all([S.walk('granny',222,160,{v:50}),S.walk(HY,196,178),S.walk(NO,166,184)]);S.face(HY,'right');S.face(NO,'right');S.pose(HY,'sit');S.pose(NO,'sit');await S.wait(.5);
  if(FILMS.granny)await S.film('granny');S.music(null);const g=G.ents.find(e=>e.npc==='granny');if(g)g.gone=1;flag('s5_granny');checkpoint('after');await after(S)};
const after=async S=>{S.music(null);const a=hr(0),b=hr(1);a.x=196;a.y=178;b.x=166;b.y=184;S.pose(HY,'sit');S.pose(NO,'sit');S.face(HY,'right');S.face(NO,'right');M.bowls=2;await S.wait(3.2);S.pose(NO,'idle');await S.walk(NO,186,190,{v:44});S.face(NO,'up');S.pose(NO,'kneel');await S.wait(1);M.bowls=1;flag('s5_bowl');S.sfx('bowl');await S.wait(1.3);S.pose(NO,'idle');
  S.sfx('fray');S.shake(2);for(let i=0;i<=40;i++){M.cut=i/40*146;await S.wait(.025)}S.face(NO,'left');await S.wait(.8);await S.say(NO,"Rowan.");await S.wait(1);await talk(S,[[NO,"Rowan, the stairs have gone."],['.',.8]]);S.pose(HY,'idle');await S.wait(.3);S.face(HY,'right');await S.say(HY,"The window.");flag('s5_cut');autosave()};
AREAS.saltwick_attic={name:"Granny Teasel's attic",place:"Granny Teasel's attic",ch:5,w:480,h:270,music:'attic',amb:'#666492',rim:'#f9d667',weather:{k:'dust',n:.6},indoor:1,
 c5:{sync(){M.wool=0;M.held=0;M.bowls=has('s5_bowl')?1:2;M.cut=has('s5_cut')?146:0;if(has('s5_granny'))music(null)},step(dt){wool(dt);if(has('s5_cut')&&!G.busy){M.cut=min(238,M.cut+dt*5);for(const h of G.heroes)if(h.x<M.cut+9)h.x=M.cut+9}},hint(){if(M.wool>0&&M.wool<2)return M.held?null:['thread','Hold the thread, both of you. Keep it tight'];return null}},
 back:g=>rect(g,0,0,W,270,ink),paint:(g,...q)=>B1.paint(g,...q),
 under:(g,cx,cy,t)=>{B1.under(g,cx,cy,t);const s=has('s5_granny');// outside there is only grey now
  g.save();g.beginPath();for(let y=-22;y<22;y++){const w=round(sqrt(484-(y+.5)**2));g.rect(WIN[0]-w-cx,WIN[1]+y-cy,w*2,1)}g.clip();g.globalAlpha=s?.55:.4;rect(g,320-cx,30-cy,70,70,P.fog[1]);g.globalAlpha=1;for(let i=0;i<9;i++){const x=300-cx+((t*(5+i)+i*37)%110);g.drawImage(KIT.mist(i%4),round(x-60),round(34+i*6-cy))}g.restore();rect(g,351-cx,40-cy,3,44,P.wood[3]);rect(g,330-cx,61-cy,44,3,P.wood[3]);
  if(M.cut>0){const x=round(M.cut-cx);rect(g,0,0,x,H,VOID);for(let i=0;i<5;i++)g.drawImage(KIT.mist(i),round(x-150+sin(t*.6+i)*12),i*50-6);rect(g,x-2,0,1,H,'#2b1d33');rect(g,x-1,0,1,H,SA[5]);for(let y=6;y<H;y+=9){const L=3+hash(y,3)*16;for(let i=0;i<L;i++)px(g,x-3-i,y+sin(i*.4+t*2+y)*1.6,i>L-5?P.fog[4]:SA[3])}}},
 fog:(g,cx,cy,t)=>{g.globalCompositeOperation='screen';g.globalAlpha=.1+.012*sin(t);poly(g,[[334-cx,50-cy],[368-cx,76-cy],[324-cx,188-cy],[222-cx,188-cy]],'#8f98c0');g.globalAlpha=1;g.globalCompositeOperation='source-over';
  if(M.wool>0){const a=hand(hr(0)),b=hand(hr(1)),e=G.ents.find(e=>e.npc==='granny');if(e){const mx=(a.x+b.x)/2-cx,my=(a.y+b.y)/2-cy,x=e.x-cx,y=e.y-14-cy,s=M.held?2:11,n=34;for(let i=0;i<=n;i++){const u=i/n;px(g,lerp(mx,x,u),lerp(my,y,u)+4*u*(1-u)*s,(i+floor(t*(M.held?14:0)))%4?SA[4]:SA[5])}for(let k=0;k<5;k++)px(g,lerp(a.x,b.x,.3+k*.1)-cx,lerp(a.y,b.y,.3+k*.1)-cy-1,SA[5]);const r=2+M.wool*1.6;disc(g,x,y,r+1,r+1,ink);disc(g,x,y,r,r,SA[3]);disc(g,x-1,y-1,r*.6,r*.6,SA[5])}}},
 solids:B1.solids,lights:B1.lights,spawns:{start:[92,184],after:[196,180]},
 props:[{x:200,y:176,draw:(g,X,Y,t)=>{const s=has('s5_granny')?1:1;if(M.bowls>0)bowl(g,X+34,Y+2,t,0,s);if(M.bowls>1)bowl(g,X-14,Y,t,1,s)}},
  {x:66,y:196,sort:-30,draw:(g,X,Y)=>{if(M.cut>0)return;rect(g,X-18,Y-14,36,20,ink);rect(g,X-16,Y-12,32,16,'#0c0a1c');for(let i=0;i<3;i++)rect(g,X-10,Y-9+i*5,20,2,DK[2-i%2]);rect(g,X-18,Y-14,36,1,P.wood[5])}},
  // her list of everybody, held out while she talks about it
  {x:204,y:170,draw:(g,X,Y)=>{if(!M.list)return;rect(g,X+7,Y-41,15,21,ink);rect(g,X+8,Y-40,13,19,SA[5]);for(let i=0;i<6;i++)rect(g,X+10,Y-38+i*3,i%3===2?6:9,1,i===3?'#c23a4a':'#4a4470')}},
  {x:300,y:160,verb:'Look',hgt:30,when:s=>!!s.flags.s5_cut&&!s.flags.s5_name,use:async S=>{await talk(S,[[HY,"A roll of name tapes. For collars."],['.',.6],[HY,"They're all blank."]]);flag('s5_name')},draw:(g,X,Y)=>{shadow(g,X,Y,6,2);disc(g,X,Y-3,5,4,ink);disc(g,X,Y-3,4,3,SA[4]);disc(g,X,Y-3,1.5,1.2,SA[1]);rect(g,X+4,Y-2,8,2,SA[5])}},
  {x:338,y:158,verb:'Out of the window',hgt:54,when:s=>!!s.flags.s5_cut,use:async S=>{S.sfx('creak');await S.goto('saltwick_pier','start')}}],
 npcs:[{npc:'granny',x:250,y:142,when:s=>!s.flags.s5_granny,talk:async S=>S.say('granny',"Tight, I said. It isn't a hammock.")}],
 ai:(h,o,p)=>{if(M.wool>0&&M.wool<2){const x=o.x+(o.x<226?72:-72);if(o.brace&&abs(h.x-o.x)>52)p.thread=1;else go(h,p,x,o.y,5);return true}return false},
 enter:async S=>{if(!has('s5_granny'))return attic(S);if(!has('s5_cut'))return after(S)}};

/* ================= 3. THE PIER ================= */
const PW=5960,E=1400,TOP=188,BOT=270,PL=10;
const NOTCH=[[280,TOP,58,40],[420,228,58,46],[540,TOP,48,36],[900,226,60,48],[1040,TOP,60,42],[1180,228,56,46],[1590,TOP,64,44],[1740,226,64,48],[1846,TOP,56,40],[4440,TOP,60,44],[4560,226,60,48]],RAFT=[3980,90,260],HT=3740;
const GAPS=[{r:[690,TOP-14,120,120],k:'g1'},{r:[1370,TOP-14,130,120],k:'g2'},{r:[2010,TOP-14,92,120],k:'g3'}],MID=[2190,216,700,24],WEB=[2320,2480,2640,2800];
const TX=2990,TW2=50,TILES=[0,0,-1,1,1,-1,0,-1,1,-1,0,0].flatMap((r,i)=>r<0?[]:[{x:TX+i*TW2,y:r?229:TOP,h:r?BOT-229:41}]).concat([0,-1,1,1,-1,0,-1,1].flatMap((r,i)=>r<0?[]:[{x:4680+i*TW2,y:r?229:TOP,h:r?BOT-229:41}]),{x:HT,y:229,h:BOT-229,own:1});
const CPS=[['start',70],['c1',860],['c2',1540],['c3',2140],['c4',2930],['c5',3640],['c6',4350],['end',4010+E]],HOLD=[[690,'g1',500],[1370,'g2',1090],[2010,'g3',1760],[HT,'hg',3470],[3980,'g4',3760]];
const RING=[1326,230],ROPE=[650,230];
const full=()=>memo('a5_pier',()=>layer(PW,330,g=>{
 const pk=i=>memo('a5_pk'+i%9,()=>layer(PL,BOT-TOP,q=>{KIT.wood(q,0,0,PL,BOT-TOP,DK,i%9+2);rect(q,0,0,1,BOT-TOP,DK[0]);for(const y of[5,40,BOT-TOP-6]){px(q,3,y,DK[0]);px(q,7,y,DK[0])}}));
 for(let x=20;x<PW;x+=88){A1&&KIT.stilt(g,x,BOT+4,330,x,12);if((x/88|0)%2===0)KIT.brace(g,x+12,BOT+12,x+88,326)}
 for(let x=60;x<PW;x+=176)KIT.stilt(g,x,TOP-22,TOP+4,x+3,7);
 // what still stands along the back rail: houses and sheds, each already missing a piece
 const row=[[KIT.H2,40,0,70],[KIT.H3,250,0,96],[KIT.H1,520,40,132],[KIT.H2,900,0,92],[KIT.H3,1090,30,140],[KIT.H1,1560,0,84],[KIT.H2,1800,24,92],[KIT.H3,2230,0,140],[KIT.H2,2560,0,60],[KIT.H1,3010,0,132],[KIT.H2,3330,36,92],[KIT.H3,3600,0,74],[KIT.H1,3800,0,110],[KIT.H2,4360,20,92],[KIT.H1,4620,0,132],[KIT.H3,4860,0,90]];
 for(const[f,x,a,b]of row){const c=f();g.drawImage(c,a,0,b-a,c.height,x+a,TOP-c.height+2,b-a,c.height);const y0=TOP-c.height+(f===KIT.H2?40:52);if(b<c.width)edge(g,x+b-1,y0,x+b-1,TOP-2);if(a>0)edge(g,x+a,y0,x+a,TOP-2,-1);for(let k=0;k<4;k++)KIT.stilt(g,x+a+6+k*(b-a-18)/3,TOP,TOP+4,x+k,6)}
 for(let i=0;i<PW/PL;i++)g.drawImage(pk(floor(hash(i,7)*99)),i*PL,TOP);KIT.shade(g,0,TOP,PW,8,'#1a1230',.42);rect(g,0,TOP-1,PW,1,ink);KIT.beam(g,0,BOT-1,PW,9,2);
 for(let i=0;i<PW/PL;i++)if(hash(i,9)<.1)KIT.shade(g,i*PL,TOP,PL,BOT-TOP,'#1a1230',.3);
 for(let x=10;x<PW;x+=30){if(row.some(q=>x>q[1]+q[2]-6&&x<q[1]+q[3]))continue;KIT.wood(g,x,TOP-13,4,15,P.wood,x);rect(g,x-1,TOP-15,6,3,P.wood[5]);KIT.rope(g,x+4,TOP-10,x+30,TOP-10,5)}
 for(const x of LAMPX)at(g,KIT.lampOn(),x,TOP+6);for(const[x,s]of[[150,1],[1010,3],[1650,2],[2960,5],[3300,4],[3860,2],[5120,3]])at(g,KIT.crate(P.wood,s),x,TOP+8);for(const x of[380,1250,2130,3700])at(g,KIT.barrel(),x,TOP+8);
 // the far end, where it stopped: snapped boards and a ladder
 for(let i=0;i<10;i++){const h=hash(i,31)*26;g.clearRect(3950+E+i*PL,TOP-20,PL,20+h);g.clearRect(3950+E+i*PL,BOT-hash(i,32)*30,PL,60)}g.clearRect(3800+E,0,150,330);
 for(let j=0;j<4;j++)rect(g,4466+E,222+j*7,30,2,DK[3-j%2]);
}));
const LAMPX=[220,480,860,1130,1480,1700,1950,2160,2420,2700,2910,3240,3560,3680,3940,4370,4600,4840,5080,4120+E,4400+E];
// the same pier with everything that is already missing taken out
const holed=()=>memo('a5_pierh',()=>{const c=mk(PW,330),g=ctx(c);g.drawImage(full(),0,0);const hole=([x,y,w,h],t=1)=>{const y1=min(y+h,BOT+12);cutOut(g,[[x,y],[x+w,y],[x+w,y1+60],[x,y1+60]]);if(y>TOP+2){rect(g,x,y-1,w,1,SA[5]);rect(g,x,y-2,w,1,ink)}else{rect(g,x,y1,w,1,SA[5])}rect(g,x-1,max(y,TOP),1,y1-max(y,TOP),SA[5]);rect(g,x+w,max(y,TOP),1,y1-max(y,TOP),SA[5])};
 for(const[x,y,w,h]of NOTCH){if(y===TOP){cutOut(g,[[x,TOP-16],[x+w,TOP-16],[x+w,TOP+h],[x,TOP+h]]);rect(g,x,TOP+h,w,1,SA[5])}else{cutOut(g,[[x,y],[x+w,y],[x+w,330],[x,330]]);rect(g,x,y-1,w,1,SA[5])}for(const X of[x-1,x+w])rect(g,X,y,1,min(h,BOT-y),SA[5])}
 for(const q of GAPS){const[x,,w]=q.r;cutOut(g,[[x,0],[x+w,0],[x+w,330],[x,330]]);for(const X of[x-1,x+w])rect(g,X,TOP,1,BOT-TOP+8,SA[5])}cutOut(g,[[3980,0],[4330,0],[4330,330],[3980,330]]);for(const X of[3979,4330])rect(g,X,TOP,1,BOT-TOP+8,SA[5]);
 cutOut(g,[[MID[0],MID[1]],[MID[0]+MID[2],MID[1]],[MID[0]+MID[2],MID[1]+MID[3]],[MID[0],MID[1]+MID[3]]]);rect(g,MID[0],MID[1]+MID[3],MID[2],1,SA[5]);rect(g,MID[0],MID[1]-1,MID[2],1,SA[5]);
 for(const q of TILES)g.clearRect(q.x,q.y,TW2,q.y>TOP?BOT+9-q.y:q.h);return c});
const web=()=>memo('a5_web',()=>layer(30,112,g=>{for(let k=0;k<7;k++){let x=4+k*3.5;for(let y=0;y<112;y++){x+=sin(y*.13+k*2)*.4;px(g,x,y,P.fog[k%3+2]);if(y%9===k)for(let i=0;i<5;i++)px(g,x+i,y+(i>>1),P.fog[4])}}for(let y=6;y<108;y+=13)line(g,3,y,26,y+5,P.fog[3])}));
const lift=()=>memo('a5_lift',()=>layer(116,34,g=>{g.drawImage(KIT.hull(110,30,P.rust,33,false,6),3,3);rect(g,1,2,114,2,P.wood[5]);rect(g,1,4,114,1,ink)},ink));
const aboard=()=>['captain','seller',...(has('helped_pim')?['kid']:[]),has('helped_tobb')?'Tobb':'Tam'];
const drawPier=(g,cx,cy,t)=>{const C=holed(),F=M.f===null||M.f===undefined?-1e4:M.f;let x0=max(cx,ceil10(F+76));if(x0<cx+W)g.drawImage(C,x0,cy,cx+W-x0,H,x0-cx,0,cx+W-x0,H);
 for(let x=max(floor(cx/PL)*PL,floor((F-50)/PL)*PL);x<x0;x+=PL){if(x<0||x>cx+W)continue;const u=clamp((F+76-x)/126),h=hash(x,5),v=max(0,u-h*.35)/.65;if(v>=1)continue;const dy=v*v*170,X=x-cx,sh=u>.02?round(sin(t*34+x)*1.2):0;
  g.drawImage(C,x,TOP-2,PL,96,X,round(TOP-2-cy+dy+sh),PL,96);// boards drop
  for(let y=0;y<TOP-2;y+=4){const q=hash(x,y,3);if(q<v*1.25)continue;const w=q<v*1.25+.22&&v>0;g.drawImage(C,x,y,PL,4,X-(w?round(v*34*q):0),y-cy-(w?round(v*22):0)+sh,PL,4)}}
 if(F>-900)for(let i=0;i<26;i++){const y=60+hash(i,6)*220,x=F+40+sin(t*2+i)*16-hash(i,8)*70-cx,L=20+hash(i,7)*46;for(let k=0;k<L;k++)px(g,x+k,y-cy+sin(k*.16+t*6+i)*(2+k*.09),P.fog[i%3?4:5])}};
const ceil10=x=>Math.ceil(x/PL)*PL;
// things that move over the deck: rope and gangway, the boat, webs, falling tiles
const planksAt=(g,X,Y,L,k,n=PL)=>{/* hinge at X,Y (right end), L long; k 0 upright 1 flat */const a=(1-k)*PI/2,m=round(L/n);for(let i=m-1;i>=0;i--){const x=X-cos(a)*(i+1)*n,y=Y-sin(a)*(i+1)*n*.86;KIT.wood(g,round(x),round(y),max(3,round(n*max(.35,cos(a)))),44,DK,i%5+2);rect(g,round(x),round(y)+44,max(3,round(n*cos(a))),2,ink)}};
const parts=(g,cx,cy,t)=>{const Q=(x,y)=>[round(x-cx),round(y-cy)];
 if(cx>120&&cx<860&&(M.f||0)<760){const[x,y]=Q(810,206);const k=M.g1||0;if(k<1){const[a,b]=Q(...ROPE);disc(g,a,b,5,2,dither(ink,.6));KIT.wood(g,a-3,b-9,6,10,P.wood,3);if(!has5('g1')){line(g,a,b-8,x-4,y-88,'#1d1426',3);line(g,a,b-9,x-4,y-89,floor(t*3)%2?'#d8b078':'#a88658',1)}}planksAt(g,x,y,120,k)}
 if(cx>820&&cx<1560&&(M.f||0)<1460){const hl=clamp(M.hl||0),[rx,ry]=Q(...RING),[bx,by]=Q(1436,150+hl*170+sin(t*1.7)*(1-hl)*2);planksAt(g,...Q(1500,206),130,ease(clamp(hl*1.15)));
  if(hl<1){for(const s of[-46,46])line(g,bx+s,by-14,bx,by-120,'#8a6c50');line(g,bx,by-120,rx,ry-12,'#1d1426',3);line(g,bx,by-121,rx,ry-13,'#c49a68');}
  if(hl<1){aboard().forEach((w,i)=>{const X=bx-36+i*24,Y=by+4+(M.hOn?round(sin(t*20+i)):0);LOOK[w]?CHARS.hero(g,HY,X,Y,{look:LOOK[w],bare:1,pose:'idle',dir:'down',t:t+i}):CHARS.npc(g,w,X,Y,{t:t+i,dir:'down',pose:'idle'})});g.drawImage(lift(),bx-58,by-10);halo(g,bx+50,by-12,16,'#e88a38',.8)}}
 if(cx>3440&&cx<4400&&(M.f||0)<4300)drawRaft(g,Q,t);
 WEB.forEach((x,i)=>{const k=M.web&&M.web[i]||0;if(k>=1||x-cx<-40||x-cx>W+40)return;const[a,b]=Q(x,TOP-20);const c=web();for(let y=0;y<112;y+=2)g.drawImage(c,0,y,30,2,a-15+round(sin(t*3+y*.12+i)*3)+(k>0?round((y%4?1:-1)*k*26):0),b+y,30,2)});
 for(const[i,q]of TILES.entries()){const s=M.tile&&M.tile[i]||0;if(q.x-cx>W||q.x-cx<-TW2||q.x<(M.f||-1e4)+30)continue;const d=s>.8?(s-.8)**2*420:0;if(d>200)continue;const[a,b]=Q(q.x,q.y);const j=s>0&&s<=.8?round(sin(t*50+i)*1.6):0;g.drawImage(full(),q.x,q.y,TW2,q.y>TOP?BOT+9-q.y:q.h,a+j,b+round(d),TW2,q.y>TOP?BOT+9-q.y:q.h);if(s>0&&s<=.8){rect(g,a,b,TW2,1,P.red[3]);rect(g,a,b+q.h-1,TW2,1,P.red[3]);rect(g,a,b,1,q.h,P.red[3]);rect(g,a+TW2-1,b,1,q.h,P.red[3])}}};
// the loose piece of deck: it hangs by one pulley from a washing line, and moves when both of them haul
const raftArt=()=>memo('a5_raft',()=>layer(94,82,g=>{for(let i=0;i<9;i++){KIT.wood(g,2+i*10,4+(i*7%3),10,62,DK,i+3);rect(g,2+i*10,4+(i*7%3),1,62,DK[0])}KIT.beam(g,2,64,90,9,3);for(const x of[12,74]){KIT.barrel&&rect(g,x,70,10,8,DK[1])}},ink));
const drawRaft=(g,Q,t)=>{const X=RAFT[0]+(M.rx||0),[a,b]=Q(X,196+sin(t*1.8)*1.5),[l,y]=Q(3966,TOP-62),[r2]=Q(4344,0),m=a+45,sag=16;for(const x of[l,r2]){KIT.stilt(g,x-3,y-6,Q(0,TOP+6)[1],3,7);rect(g,x-5,y-8,11,3,P.wood[5])}
 KIT.rope(g,l,y,m,y+sag,3);KIT.rope(g,m,y+sag,r2,y,3);[[0,.12],[4,.3],[1,.8],[3,.92]].forEach(([c,u],i)=>{const x=lerp(l,r2,u);if(abs(x-m)>18)KIT.sway(g,KIT.cloth(c),x-9,y+3+sag*(1-abs(u-.5)*2)*.6,t*2-i)});
 disc(g,m,y+sag+3,5,5,ink);disc(g,m,y+sag+3,4,4,P.gold[2]);disc(g,m,y+sag+3,1.5,1.5,ink);for(const s of[-40,40])line(g,m,y+sag+8,m+s,b+6,'#a88658');g.drawImage(raftArt(),a-2,b-4)};
const has5=k=>M.done&&M.done[k];
const inR=(h,[x,y,w,q],m=3)=>h.x>x+m&&h.x<x+w-m&&h.y>y+(y<=TOP?-50:m)&&h.y<y+q-(y+q>=BOT?-50:m);
const holes=()=>[...NOTCH,MID,...GAPS.filter(q=>!has5(q.k)).map(q=>q.r),...(has5('g4')?[]:[[RAFT[0],TOP-14,M.rx,120],[RAFT[0]+M.rx+RAFT[1],TOP-14,RAFT[2]-M.rx,120]]),...TILES.filter((q,i)=>M.tile[i]>1).map(q=>[q.x,q.y,TW2,q.h])];
const solve=(k,cp)=>{M.done[k]=1;sfx('thunk');shake(5);checkpoint(cp)};
function pier(dt){const a=hr(0),b=hr(1);if(!b)return;const L=G.heroes[G.lead];for(const s of G.solids)if(s.g5)s.off=has5(s.g5)||a.st==='sling'||b.st==='sling';

 if(M.f===null)return;// it is over
 // nothing underfoot
 const HS=holes();for(const h of G.heroes)if(!h.act&&h.st!=='sling'&&!h.z){if(HS.some(r=>inR(h,r))){const o=hr(1-h.i),q=[...(hypot(o.x-h.x,o.y-h.y)>110?[[o.x,o.y]]:[]),M.safe[h.i],[h.x,206],[h.x,251],[o.x,o.y]].find(([x,y])=>!HS.some(r=>inR({x,y},r,-2)))||M.safe[h.i];/* the last safe board may be the one that just went */fx('fall',h.x,h.y);sfx('fall');h.x=q[0];h.y=q[1];h.vx=h.vy=0;h.hp=max(1,h.hp-6);h.inv=1;shake(3)}else if(!HS.some(r=>inR(h,r,-6)))M.safe[h.i]=[h.x,h.y]}
 M.g1=has5('g1')?min(1,M.g1+dt*2.6):0;M.tile.forEach((q,i)=>{if(q>0)M.tile[i]+=dt});if(G.busy)return;
 // the edge of the world: quick when far away, slow when it is at your heels, and it waits at a gap until that is solved
 const back=min(a.x,b.x);let v=clamp(30+(back-M.f-110)*.5,16,170);for(const[x,k,s]of HOLD)if(!has5(k)&&M.f>s)v=min(v,M.f>s+90?0:7);M.f+=v*dt;if(back-M.f>330)M.f=back-330;G.cam.shake=max(G.cam.shake,.5);if(G.frame%50===0)sfx('crack',{v:.5});
 for(const h of G.heroes)if(h.st!=='down'&&h.x<M.f+44&&hurtHero(h,12,1,0)){M.f-=70;sfx('fray')}
 // 1. saw through the lashing on the run
 if(!has5('g1')&&L.x>590&&threadD(...ROPE)<9&&G.thread.len>34&&(a.y-ROPE[1])*(b.y-ROPE[1])<0){sfx('snip');fx('slash',...ROPE);solve('g1','c1');G.slow=.25}
 // 2. let the boat down
 if(!has5('g2')){const on=a.brace&&b.brace&&threadD(...RING)<15&&hypot(a.x-RING[0],a.y-RING[1])<120&&hypot(b.x-RING[0],b.y-RING[1])<120;if(on&&!M.hOn)sfx('haul');M.hOn=on?1:0;M.hl=on?M.hl+dt/2.6:max(0,M.hl-dt*.1);if(on)G.cam.shake=max(G.cam.shake,1);if(M.hl>=1){solve('g2','c2');run(async S=>{await S.say('captain',"We're all down! Now RUN!")})}}
 // 3. throw one over; that one pulls the other across. A throw here always reaches the far side
 for(const h of G.heroes){const s=h.st==='sling';if(s&&!M.sl[h.i]&&!has5('g3')&&h.x<2010&&h.x>1850){const air=2*h.vz/T.g;h.vx=(2134-h.x)/max(.3,air);h.vy=(230-h.y)/max(.3,air)}M.sl[h.i]=s?1:0}
 if(!has5('g3')&&a.x>2106&&b.x>2106&&a.st!=='sling'&&b.st!=='sling')solve('g3','c3');
 // 4. one in each lane, thread between them
 WEB.forEach((x,i)=>{if(M.web[i]>0){M.web[i]=min(1,M.web[i]+dt*2.4);return}if((a.y-228)*(b.y-228)<0&&max(a.x,b.x)>x-26&&min(a.x,b.x)>x-60&&abs(a.x-b.x)<46){M.web[i]=.01;sfx('snip');fx('slash',x,208);fx('slash',x,246);shake(2);for(const s of G.solids)if(s.web===i)s.off=1}});
 // 5. boards that give a warning, then go
 TILES.forEach((q,i)=>{if(!M.tile[i]&&!q.own&&L.x>q.x-118){M.tile[i]=.01;sfx('crack')}});
 // the boards go under one of them. The other one is holding the other end
 if(!has5('hg')&&M.hang===-1&&L.x>3700){M.hang=-2;run(hangOn)}
 if(M.hang>=0){const o=hr(1-M.hang),f=hr(M.hang);M.hk=o.brace?M.hk+dt/2.4:max(0,M.hk-dt*.2);f.y=min(292,max(268,f.y+(o.brace?-7:9)*dt));f.x=HT+25+sin(G.t*3)*5}
 // the raft
 if(!has5('g4')){const on=h=>h.x>RAFT[0]+M.rx+5&&h.x<RAFT[0]+M.rx+RAFT[1]-5,k=on(a)&&on(b);M.on=k&&a.brace&&b.brace?1:0;if(M.on){const d=min(RAFT[2]-M.rx,34*dt);if(!M.was)sfx('haul');M.rx+=d;for(const h of G.heroes){h.x+=d;M.safe[h.i]=[h.x,h.y]}if(G.frame%28===0)sfx('creak')}M.was=M.on;if(k&&M.rx>20&&typeof COMBAT!=='undefined'){M.pot-=dt;if(M.pot<0){M.pot=2.6;COMBAT.tele({k:'circle',x:L.x,y:L.y,r:15,t:.95,dmg:8,fx:'slam'})}}if(M.rx>=RAFT[2]-.01)solve('g4','c6')}
 for(const q of G.solids)if(q.raft===0){q[2]=M.rx;q.off=M.rx<1}else if(q.raft===1){q[0]=RAFT[0]+M.rx+RAFT[1];q[2]=RAFT[2]-M.rx;q.off=q[2]<1}
 // chimney pots on the second stretch, and again near the end
 if((L.x>880&&L.x<1240||L.x>4350&&L.x<4640)&&typeof COMBAT!=='undefined'){M.pot-=dt;if(M.pot<0){M.pot=1.15;const y=204+floor(hash(G.frame,2)*3)*22;COMBAT.tele({k:'circle',x:L.x+70,y,r:17,t:.85,dmg:10,fx:'slam'})}}
 const at5=CPS.findIndex(c=>c[0]===G.save.at);for(const i of[4,5])if(back>CPS[i][1]&&at5<i)checkpoint(CPS[i][0])}
const hangOn=async S=>{const me=G.heroes,i=G.players===1&&G.net==='off'?1-G.lead:hr(0).x>hr(1).x?0:1,f=hr(i),o=hr(1-i),stay=()=>{};/* seen first, then it goes: they step on, the boards crack and turn red, and only then they drop */S.cam(HT+10,214,.4);await S.walk(f.who,HT+25,246,{run:1});f.act=stay;S.sfx('crack');S.shake(6);M.tile[TILES.findIndex(q=>q.own)]=.1;S.face(o.who,'right');await S.emote(f.who,'!');S.sfx('fall');S.fx('dust',HT+25,240);
 const go=S.walk(o.who,HT-22,226,{run:1});M.lit=i+1;for(let k=0;k<10;k++){f.y+=2.6;await S.wait(.02)}S.sfx('taut');S.shake(4);await go;f.act=stay;S.face(o.who,'right');await S.say(o.who,(i?'Wren':'Rowan')+'!',{mood:'shock'});await S.say(f.who,"The boards broke! Hold the thread!",{mood:'shock'});/* to one side, so the hint does not cover whoever is hanging */await S.cam(HT-110,214,.4);f.act=stay;o.act=null;M.hk=0;M.hang=i;await S.free(()=>G.heroes!==me||M.hk>=1);if(G.heroes!==me)return;M.hang=-2;f.act=stay;S.cam(null,0,0);S.pose(o.who,'pull');S.sfx('haul');const x0=f.x,y0=f.y;for(let k=1;k<=18;k++){f.x=lerp(x0,HT-2,ease(k/18));f.y=lerp(y0,214,ease(k/18));await S.wait(.02)}S.pose(o.who,'idle');M.lit=0;f.act=o.act=null;M.done.hg=1;M.safe=[[hr(0).x,hr(0).y],[hr(1).x,hr(1).y]];await S.say(f.who,"You held on.");await S.say(o.who,"Obviously. RUN!")};
const quiet=async S=>{const a=hr(0),b=hr(1);M.f=null;a.x=4060+E;a.y=232;b.x=4092+E;b.y=236;a.hp=a.max;b.hp=b.max;S.pose(HY,'kneel');S.pose(NO,'kneel');S.face(HY,'left');S.face(NO,'left');S.music(null);await S.cam(4070+E,200,.1);await S.wait(3);
  S.pose(NO,'sit');await talk(S,[[NO,"Are you hurt?"],['.',.9],[HY,"No."],['.',1.3],[HY,"I don't know. No.",'sad'],['.',1]]);S.pose(HY,'sit');S.music('campfire');await S.wait(1.8);await talk(S,[[HY,"She was going to say 'yours'."],['.',1.1],[NO,"I know."],['.',1.6]]);
  S.pose(NO,'reach');M.bowl=1;S.sfx('bowl');await S.wait(1.2);S.pose(NO,'sit');await talk(S,[[NO,"I brought the bowl with the chip in it."],['.',2.4],[HY,"We've still got her onions.",'sad'],['.',1.8],[NO,"And your elbow's still got her wool hanging off it. Hold still."],['.',.6]]);S.pose(NO,'kneel');await S.walk(NO,4078+E,234,{v:40});S.face(NO,'left');S.pose(NO,'reach');S.sfx('rope');await S.wait(1.6);S.pose(NO,'sit');
  const n=WORD[G.save.knots]||G.save.knots;await talk(S,[[NO,`We've got ${n} knots.`],['.',.7],[HY,"I want to know who we are. I really want to."],[NO,"So do I."],['.',1],[HY,"But every knot costs somebody a street.",'worried'],[NO,"I know. A whole street, each time."],['.',.9]]);
  const k=await S.choose(NO,"So.",['We stop','We stop, and we learn to cook onions','Double knots']);flag('s5_choice',k+1);await talk(S,[[[HY,"We stop."],[NO,"All right."]],[[NO,"Neither of us can cook."],[HY,"She said it's mostly shouting at a pan.",'smile']],[[HY,"On every one of them."],[NO,"With your knots? I'll do it.",'smile']]][k]);S.pose(HY,'idle');S.pose(NO,'idle');await S.walk(NO,4116+E,236,{v:60});S.face(HY,'right');S.face(NO,'left');await S.cam(null,0,.6);
  M.tie=.001;await S.free(()=>M.tie>=1);M.tie=2;S.sfx('tight');S.fx('knot',(hr(0).x+hr(1).x)/2,hr(0).y-12);await S.wait(1.3);M.far=.001;await S.cam(4260+E,170,1.6);await S.wait(1.4);await talk(S,[[NO,"There. That's the captain's lamp."],[HY,"Where's he going?"],[NO,"Uphill. There's snow up there. He'll complain."]]);await S.cam(null,0,.7);flag('kept_pier');flag('s5_stop');checkpoint('end')};
// the first of the Quilt Fields, seen from the end of the pier, and the captain walking up it with his lamp. M.far 0..1: how far up he is
const HILL=[430,190],ridge=x=>112-88*ease(clamp((x-14)/250))-24*clamp((x-250)/180)+(noise(x*.05,3)-.5)*7,hill5=()=>memo('a5_hill',()=>layer(...HILL,g=>{const C_=['#2c3a72','#35336e','#28456f','#3b3f7c'];for(let x=0;x<HILL[0];x++){const y0=round(ridge(x));for(let y=y0;y<HILL[1];y++){const d=y-y0,u=floor((x+(floor(d/19)%2)*13)/27),v=floor(d/19),e=(x+(v%2)*13)%27,sn=d<3+noise(x*.1,7)*5;px(g,x,y,sn?(d<2?'#c9d6f2':'#93a5d8'):(e===0||d%19===0)&&(x+y)%5<3?'#8796cc':C_[floor(hash(u,v,5)*4)])}}for(let x=26;x<HILL[0];x++)if(x%7<4)rect(g,x,round(ridge(x))+13,1,2,'#aebbe6')})),
 lampAt=(cx,cy)=>{const hx=round(150-(cx-4020-E)*.35),hy=round(34-(cy-30)*.4),x=52+M.far*222;return[hx,hy,round(hx+x),round(hy+ridge(x)+14)]},
 hillBack=(g,cx,cy,t)=>{const[hx,hy]=lampAt(cx,cy);// the clean piece of sky, the shape of her window
  if(has('s5_stop')){const X=hx+137,Y=hy+14;g.globalAlpha=.7;disc(g,X,Y,17,17,'#aebbe6');g.globalAlpha=.9;disc(g,X,Y,15,15,'#4a5cae');g.globalAlpha=.7;rect(g,X-1,Y-15,2,31,'#aebbe6');rect(g,X-15,Y-1,31,2,'#aebbe6');g.globalAlpha=1}
  g.drawImage(hill5(),hx,hy)},
 // he and the lamp are drawn after the night colour is laid on, so they shine
 lampGlow=(g,cx,cy,t)=>{if(!M.far)return;const[,,X,Y]=lampAt(cx,cy),b=round(abs(sin(t*5)));if(M.far>=1){halo(g,X,Y-12,22,'#ffb84a',.7);disc(g,X,Y-12,2,2,P.gold[5]);return}
  // a ship's lantern on its ring, held out in front of him
  const x=X+17,y=Y-17+b;halo(g,x,y+8,64,'#ff9a3c',.75+.06*sin(t*6));halo(g,x,y+8,26,'#ffc860',.8);CHARS.npc(g,'captain',X,Y,{t,dir:'side',flip:false,pose:'walk'});
  rect(g,X+3,Y-22,15,5,ink);rect(g,X+3,Y-21,14,3,'#3b4a86');rect(g,x-4,y-5,9,7,ink);rect(g,x-2,y-3,5,4,'#ffc860');rect(g,x-5,y,11,4,ink);rect(g,x-4,y+1,9,2,P.gold[3]);rect(g,x-7,y+3,15,14,ink);rect(g,x-6,y+4,13,11,P.gold[4]);rect(g,x-4,y+5,9,9,'#ffe79a');rect(g,x-1,y+6,3,7,'#ffffff');rect(g,x-3,y+4,1,11,'#8a4a20');rect(g,x+3,y+4,1,11,'#8a4a20');rect(g,x-7,y+15,15,4,ink);rect(g,x-6,y+16,13,2,P.gold[3])};
AREAS.saltwick_pier={name:'The Long Pier',place:'The Long Pier',ch:5,w:PW,h:330,camDy:-54,music:'saltwick_falls',amb:'#7a84c4',rim:'#c9d3e6',grade:{sat:.95,bloom:.7},
 c5:{sync(){const at=G.save.at,i=max(0,CPS.findIndex(c=>c[0]===at)),over=at==='end'||has('s5_fell');M.done={g1:i>=1,g2:i>=2,g3:i>=3,hg:i>=6,g4:i>=6};M.hang=-1;M.lit=0;M.hk=0;M.rx=i>=6?RAFT[2]:0;M.on=M.was=0;M.g1=i>=1?1:0;M.hl=i>=2?1:0;M.hOn=0;M.web=WEB.map(()=>0);M.tile=TILES.map(()=>0);M.sl=[0,0];M.pot=.6;M.safe=[[hr(0).x,hr(0).y],[hr(1).x,hr(1).y]];M.f=over?null:hr(0).x-250;M.tie=has('s5_stop')?2:0;M.bowl=0;M.far=has('s5_stop')?1:0;
   for(const q of GAPS){const s=[q.r[0],q.r[1],q.r[2],q.r[3]];s.g5=q.k;G.solids.push(s)}for(const k of[0,1]){const s=k?[RAFT[0]+M.rx+RAFT[1],TOP-14,RAFT[2]-M.rx,120]:[RAFT[0],TOP-14,M.rx,120];s.raft=k;s.off=s[2]<1;G.solids.push(s)}WEB.forEach((x,i)=>{const s=[x-5,TOP-10,10,100];s.web=i;G.solids.push(s)});if(!over)music('battle2');else if(has('s5_stop'))music('campfire')},
  step(dt){pier(dt);if(M.far>0)M.far=min(1,M.far+dt/26);if(M.f!==null)for(const l of G.lights)if(l.lx)l.off=l.lx<M.f+60;if(M.tie>0&&M.tie<1&&!G.busy){const on=hr(0).brace&&hr(1).brace&&G.thread.len>46;M.tie=on?min(1,M.tie+dt/2.2):max(.001,M.tie-dt*.3)}},
  hint(){const L=hr(G.lead),o=hr(1-G.lead);if(M.f===null)return M.tie>0&&M.tie<1?['thread','Pull the knots tight. Together']:null;const x=L.x;if(x<250)return['move','Run'];if(!has5('g1')&&x>560)return['move','One each side of the rope'];if(!has5('g2')&&x>1150)return['thread',threadD(...RING)<15?'Hold it! Both of you!':'Lay the thread on the ring, then lean back'];if(!has5('g3')&&x>1880)return['thread+strike',x>2100&&o.x<2010?'Pull them across!':o.x>2100?'Hold on':'Hold, then throw them over'];if(x>2110&&x<2830&&M.web.some(w=>!w))return['move','One in each lane. Keep level'];if(M.hang>=0)return['thread','Keep holding to pull them up',1];if(!has5('g4')&&x>3850)return M.rx>0||x>3985&&o.x>3985?['thread','Both hold, and haul',1]:['move','Onto the raft, both of you',1];return null}},
 back:(g,cx,cy,t)=>{A1.townBack(g,cx*.35,cy,t);const sil=memo('a5_sil',()=>[KIT.H1,KIT.H2,KIT.H3].map(f=>KIT.relit(f(),layer(160,130,q=>rect(q,0,0,160,130,'#4a5890')))));
   for(let i=0;i<21;i++){const wx=i*300+40,X=wx-cx*.62,q=sil[i%3];if(X<-160||X>W)continue;const f=M.f===null||M.f===undefined?(wx<2500?1:0):clamp((M.f*.62+70-wx+cx*0)/160);if(M.f===null)continue;const y=round(40-cy*.4+f*f*230);for(const s of[14,60,100])rect(g,X+s,y+100,5,190,'#1c2550');g.drawImage(q,round(X),y)}
   if(M.f===null)hillBack(g,cx,cy,t)},
 paint:()=>{},under:(g,cx,cy,t)=>{drawPier(g,cx,cy,t);parts(g,cx,cy,t)},
 fog:(g,cx,cy,t)=>{if(M.f!==null&&M.f!==undefined){if(M.lit){const f=hr(M.lit-1);halo(g,round(f.x-cx),round(f.y-18-cy),34,'#ff9a7a',.5)}A1.frayWall(g,round(M.f-cx-18),t)}else{A1.frayWall(g,round(3890+E-cx+sin(t*.5)*5),t);lampGlow(g,cx,cy,t)}},
 solids:[[0,0,PW,TOP+4],[0,BOT-6,PW,70],...NOTCH.map(q=>q),MID,[4500+E,0,60,330]].filter(q=>!NOTCH.includes(q)&&q!==MID),
 lights:LAMPX.map(x=>({...KIT.lampLight(x,TOP+6),lx:x,k:.95})),
 spawns:{start:[90,226],c1:[860,212],c2:[1540,240],c3:[2140,228],c4:[2930,228],c5:[3640,230],c6:[4350,230],end:[4080+E,234]},
 posts:[],
 props:[{x:RING[0],y:RING[1],id:'ring5',post:5,hgt:8,draw:(g,X,Y)=>{if(M.f!==null&&M.f+70>RING[0]||M.f===null)return;shadow(g,X,Y,9,3);KIT.wood(g,X-3,Y-14,7,15,P.wood,4);disc(g,X,Y-12,7,5,ink);disc(g,X,Y-12,6,4,P.stone[4]);disc(g,X,Y-12,4,2.4,'#232850');rect(g,X-6,Y-14,3,1,P.stone[5])}},
  {x:4076+E,y:248,draw:(g,X,Y,t)=>{if(M.bowl)bowl(g,X,Y,t,1,0)}},P_.save(4240+E,212,'end'),
  P_.look(4330+E,206,'Look',async S=>{S.face(HY,'up');S.face(NO,'up');await talk(S,[[NO,"That's where the window was."],[HY,"You can still see which bit of the sky it was."]])},{hgt:20}),
  {x:4481+E,y:236,verb:'Climb down',hgt:34,when:s=>!!s.flags.s5_stop,use:async S=>{S.sfx('creak');if(AREAS.quilt_gate)await S.goto('quilt_gate','start');else await S.say(NO,"Uphill, then.")}}],
 triggers:[{x:3740+E,y:150,w:120,h:150,when:s=>!s.flags.s5_fell,run:async S=>{S.music(null);flag('s5_fell');checkpoint('end');if(FILMS.pier_falls)await S.film('pier_falls');await quiet(S)}}],
 ai:(h,o,p,dt)=>{if(M.tie>0&&M.tie<1){if(o.brace&&G.thread.len>50)p.thread=1;else go(h,p,o.x+(h.x<o.x?-64:64),o.y);return true}if(M.f===null||o.st==='down')return false;if(M.hang>=0){p.thread=1;return true}if(!has5('g4')&&o.x>3960){const x=RAFT[0]+M.rx+(o.x<RAFT[0]+M.rx+45?72:18);if(h.x>RAFT[0]+M.rx+8&&o.brace)p.thread=1;else go(h,p,x,232,5);return true}const opp=y=>y>228?208:252;
  if(!has5('g1')&&o.x>598&&h.x>592){go(h,p,o.x,opp(o.y));return true}
  if(!has5('g2')&&o.x>1236&&h.x>1240){if(o.brace&&hypot(h.x-RING[0],h.y-RING[1])<70&&threadD(...RING)<14)p.thread=1;else go(h,p,RING[0]+2,o.y>RING[1]?206:252,3);return true}
  if(!has5('g3')&&o.x>1880&&h.x>1908){if(h.x>2100&&o.x<2010){M.ai=(M.ai||0)+dt;if(o.x<1930)go(h,p,2130,230);else{p.thread=1;if(M.ai>.8&&h.st==='brace'){p.hit.strike=1;M.ai=0}}}else if(o.x>2100&&h.x<2010)go(h,p,1996,228);else go(h,p,clamp(o.x-64,1914,1950),o.y+2);return true}
  if(o.x>2170&&o.x<2880&&h.x>2150&&h.x<2900){const y=o.y<228?251:203;if(h.x>2186&&(h.y-228)*(y-228)<0)go(h,p,2150,h.y);else go(h,p,o.x+6,y,2);return true}
  if(o.x>2150&&o.x<2186){go(h,p,o.x-4,opp(o.y));return true}
  // otherwise after the leader, on the side of the walk that has boards; it changes sides before a hole, never beside one
  const d=o.x<h.x?-1:1,gap=r=>d>0?r[0]-h.x:h.x-r[0]-r[2],n=[...NOTCH,...TILES.filter((q,i)=>!q.own||M.tile[i]>0).map(q=>[q.x,q.y,TW2,q.h])].filter(r=>gap(r)>-r[2]-9&&gap(r)<56).sort((a,b)=>gap(a)-gap(b))[0];
  if(G.thread.len>.93*G.thread.max)go(h,p,o.x,o.y);/* at the end of the thread: straight on, a fall puts them down beside the other */else if(!n){if(hypot(o.x-h.x,o.y-h.y)>26)go(h,p,o.x-18*d,o.y)}else{const y=n[1]===TOP?251:206;if(abs(h.y-y)>9)go(h,p,gap(n)<14?h.x-(gap(n)>-4?4*d:0):h.x+20*d,y,2);else go(h,p,abs(o.x-h.x)>22?h.x+30*d:h.x,y,3)}return true},
 enter:async S=>{if(has('s5_stop'))return;if(has('s5_fell'))return quiet(S);if(G.save.at==='start'&&!has('s5_run')){S.face(HY,'left');S.face(NO,'left');S.shake(4);await S.wait(.7);await talk(S,[[NO,"Don't look at it."],[HY,"I'm not looking at it."]]);S.face(HY,'right');S.face(NO,'right');flag('s5_run')}}};
// notches and the middle slot are walls for walking feet, with room to slip along them
for(const[x,y,w,h]of NOTCH)AREAS.saltwick_pier.solids.push(y===TOP?[x+2,TOP-10,w-4,h+6]:[x+2,y+2,w-4,h]);AREAS.saltwick_pier.solids.push([MID[0]+2,MID[1]+2,MID[2]-4,MID[3]-4]);

/* ================= shared ================= */
MOD.enter.push(()=>{if(misty)G.weather=null;misty=0;const s=here();if(!s)return;M={};s.sync()});
MOD.update.push(dt=>{const s=here();if(s&&s.step&&hr(1))s.step(dt)});
MOD.hud.push(g=>{const s=here();if(!s||!s.hint||G.dlg||G.busy&&!G.lock||!hr(1))return;const h=s.hint();if(h)KIT.hint(g,...h)});
G.sync.ch5=()=>here()?M:null;G.sync.ch5.skip=['safe','ai','pot'];
// the worry: from the attic on, the thread meter is one knot short. Nobody mentions it, and the pause menu still counts them all
MOD.hud.push(g=>{const f=G.save.flags;if(!f.s5_granny||!hr(1))return;if(!f.s5_short)f.s5_short=G.save.knots;const K=G.save.knots;if(f.s5_short!==K||K<1)return;if(!(G.lock||G.heroes.some(h=>h.hp<h.max)||G.ents.some(e=>e.foe&&!e.dead&&(e.awake||FOES[e.k].boss))))return;
 const R=G.thread,w=round(80*clamp((R.len||0)/(R.max||T.max)));for(let i=0;i<2;i++){const x=(i?W-116:8)+30+(K-1)*9;rect(g,x,262,2,4,ink);rect(g,x,263,2,2,x-((i?W-116:8)+27)<w?R.taut?P.red[2]:'#48b0b0':'#2a1b38');px(g,x+1,266,P.cream[1])}});
const item=(k,name,desc)=>{if(!ITEMS[k])ITEMS[k]={name,desc}};item('bucket','A really good bucket','For Pim. It has a handle and everything.');item('onions','Six onions','For Granny Teasel, with the soil still on.');item('boot5','A right boot','For the captain. It nearly matches.');
return{E,get M(){return M},RING,ROPE,WEB,TILES,town,airDoor,nanWall,bowl,edge,full,aboard}})();
