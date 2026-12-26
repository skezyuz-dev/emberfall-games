// What to do now, chapter 4. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>CH4.M,mix=id=>M().mix[id]?M().mix[id].k:0,L=()=>H(G.lead);
// the next of a row of places that is still ahead of the one in the lead
const way=(...p)=>()=>p.find(q=>L().x<q[0]-12)||p[p.length-1];
const alone=s=>G.solo?s+' Playing alone? {swap} makes you the other hero.':s;
// levers that stand wrong, in words
const wrong=(L_,want)=>L_.filter(([id,,k])=>has(id)!==!!(want&k)),say=(L_,want)=>{const w=wrong(L_,want).map(([id,n])=>(has(id)?'turn off the ':'turn on the ')+n);return w.join(' and ')};
const V1=[['d_l1','mustard lever',4,966],['d_l2','magenta lever',1,1054],['d_l3','teal lever',2,1146]],V3=[['d_v1','magenta lever',1,2300],['d_v2','teal lever',2,2360],['d_v3','mustard lever',4,2420]];
const onThread=q=>{const p=G.thread.path||[];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b.x-a.x,dy=b.y-a.y,u=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1));if(hypot(q.x-a.x-dx*u,q.y-a.y-dy*u)<28)return true}return false};
const LIT=q=>M().lit[q.id]>G.t,burners=()=>AREAS.dye_bridge.c4.burners;
const cloth=()=>AREAS.dye_yards.c4.rains[0].cloths[0],gone=(id,x)=>()=>has(id)||H(0).x>x;
// the three colour gates of the two routes: the same puzzle, one entry each so that the hints start again
const lampGate=([id,x,want,name,pair])=>({goal:'{B}: make '+name+' for the lamp',done:id,teach:id==='d_s3'?1:0,
 at:()=>{const w=wrong(V3,want),k=GUIDE.lvl>2&&w[0];return mix('m3')===want?[[x+44,192,0],[2360,330,1]]:[[x-34,192,0],[k?k[3]:2360,330,1]]},
 steps:[['{B} sets the three levers below',()=>mix('m3')===want],['{A} walks through the gate',()=>H(0).x>x+22]],
 get tips(){const s=say(V3,want);return[alone('The lamp on the gate above shows the colour it wants. {B} makes it with the three levers on the lower path.'),name[0].toUpperCase()+name.slice(1)+' is '+pair+' mixed. Those two levers must be on and the other one off.',s?'{B}: '+s+'. Stand at each one and press {act}.':'The colour is right. {A}: walk through the gate now. {B}: leave the levers alone until {A} is through.']}});
Object.assign(HELP,{
 dye_gate:[
  {goal:'Go right, into the Dye Works',done:'d_in',at:[230,282],tips:['{move} to walk. Somebody is waiting a little further on.']},
  {goal:'Cross the bridge and go right',done:'d_f1',at:way([540,234],[720,244]),tips:['You cannot walk through the coloured water. Cross at the wooden bridge.']},
  {goal:'Go right, to the three levers',when:()=>!has('d_g1'),done:'d_lk1',at:[900,212],tips:['Keep going right along the street.']},
  {goal:'Make violet with the levers',done:'d_g1',teach:1,at:()=>{const w=GUIDE.lvl>2&&wrong(V1,3)[0];return[w?w[3]:1054,194]},
   steps:[['Turn off the colour you do not need',()=>!has('d_l1')],['Turn on the two you do need',()=>has('d_l2')&&has('d_l3')]],
   get tips(){const s=say(V1,3);return['Each lever starts or stops the coloured water behind it. All the water that runs is mixed together. Pull a lever with {act}.','The gate on the right has a violet lamp, so it wants violet. Violet is magenta and teal mixed, and nothing else.',s?'Now '+s+'. Stand at each one and press {act}.':'That is right: magenta and teal. Wait a moment for the water to reach the gate.']}},
  {goal:'Go through the gate, then right',when:()=>!has('d_g2'),done:'d_lk2',at:way([1430,212],[1800,212],[2000,214]),tips:['The gate is open. Cross each bit of water at its bridge.']},
  {goal:'Stand on both plates together',done:'d_g2',teach:1,at:[[2062,174,0],[2202,174,1]],
   steps:[['One of you on the left plate',()=>!!M().pl.p1],['The other one on the right plate',()=>!!M().pl.p2],['Both stay there until the gate opens',()=>has('d_g2')]],
   tips:['Each plate pours one colour, but only while somebody stands on it.','The gate wants green. Green is teal and mustard mixed, so both plates have to be pressed at once.','One of you stands still on the plate left of the water. The other crosses the small bridge and stands on the plate on the far side. Then neither of you moves for two seconds.']},
  {goal:'Go right, through the green gate',done:'d_f2',at:way([2480,212],[2610,240]),tips:['Cross at the bridge. The gate stays open now.']},
  {goal:'Go right, to the drying yards',at:[2872,270],tips:['The way out is at the far right.']}],
 dye_yards:[
  {goal:'Cross the bridge and go right',done:'d_y1',at:way([420,252],[520,270]),tips:['Keep going right. The bridge is in the middle of the street.']},
  {goal:'Go right, past the washing',done:'d_y2',at:[880,300],tips:['Keep going right along the street.']},
  {goal:'Walk under the moving cloth',done:'d_y3',teach:1,at:()=>{const x=L().x;return x<930?[905,300]:x<1226?[CH4.clothX(cloth()),300]:[1285,300]},
   steps:[['Wait here until the cloth comes to you',()=>G.heroes.some(h=>h.x>930)],['Stay in its shadow and walk with it',()=>L().x>1080],['Step out at the far end',()=>L().x>1236]],
   tips:['The pipe above drips dye, and the dye hurts. The big cloth keeps it off you.','Wait at the left end until the cloth has slid all the way back to you. Then both stand on the dark patch on the ground below it.','The cloth waits a second, then slides slowly right. Walk at the same speed and stay on the dark patch. At the end, step out to the right.']},
  {goal:'Go right, to the big wheel',done:'d_y4',at:[1515,262],tips:['The wheel stands on the next bridge.']},
  {goal:'Cross when the lamp is green',done:gone('d_y5',1632),teach:1,at:[1642,262],
   steps:[['Wait left of the wheel',()=>H(0).x>1530],['Lamp turns green: walk across',()=>H(0).x>1630]],
   tips:['The wheel turns and stops, over and over. It only hurts while it turns.','Look at the lamp on top of the wheel. Green means it stands still. Orange means it is about to turn.','Stand on the bridge just left of the wheel. When the lamp changes from orange to green, walk straight right and do not stop.']},
  {goal:'Go on to the right',done:'d_y6',at:way([1725,290],[2320,290]),tips:['Keep going right along the street.']},
  {goal:'Go right, to the two doors',at:[2850,280],tips:['The doors are at the far right end of the yards.']}],
 dye_split:[
  {goal:'Walk right, each on your own path',done:'d_t1',at:[[130,192,0],[130,348,1]],get tips(){return[alone('{A} walks on the top path, {B} on the bottom path. The blue-green arrow is for {A}, the yellow arrow is for {B}.')]}},
  {goal:'{B}: pull the lever below',done:'d_sa',teach:1,at:[[486,192,0],[440,328,1]],
   steps:[['{B} walks right to the lever',()=>abs(H(1).x-440)<24],['{B} presses {act} to pull it',()=>has('d_sa')]],
   get tips(){return['A gate blocks the top path. The lever that opens it is on the bottom path. From here on, each of you opens the way for the other.',alone('{B}, on the bottom path: stand just below the lever and press {act}. {A} waits at the gate.')]}},
  {goal:'{A}: pull the lever above',done:'d_sb',teach:1,at:[[650,188,0],[706,348,1]],
   steps:[['{A} walks through the open gate',()=>H(0).x>545],['{A} pulls the lever with {act}',()=>has('d_sb')]],
   get tips(){return['Now it is the other way round. The bottom path is shut, and its lever is on the top path.',alone('{A}, on the top path: go through the open gate to the lever, stand just below it and press {act}. {B} waits at the lower gate.')]}},
  {goal:'{A}: stop the dye for {B}',done:'d_t2',teach:1,
   at:()=>{const a=H(0),b=H(1),mid=b.x>950;return b.x>1122?[[1160,192,0],[1160,348,1]]:mid?[[1050,192,0],[M().pl.r2?1150:970,348,1]]:[[880,192,0],[M().pl.r1?970:800,348,1]]},
   steps:[['{A} stands on the first plate',()=>!!M().pl.r1||H(1).x>950],['{B} walks to the dry patch',()=>H(1).x>950],['{A} takes the second plate',()=>H(1).x>950&&!!M().pl.r2||H(1).x>1122],['{B} walks out on the right',()=>H(1).x>1122]],
   get tips(){return['The pipe over the bottom path drips dye, and the dye hurts. The two plates on the top path turn it off, but only while {A} stands on them.','The first plate stops the left half, the second plate stops the right half. Between them is a dark, dry patch where {B} is safe.',alone('Take turns: {A} on plate one, {B} to the dark patch, {A} on plate two, {B} out on the right. Stand still while the other one walks.')]}},
  {goal:'{B}: stop the wheels for {A}',done:()=>H(0).x>1440||has('d_f3'),teach:1,
   at:()=>H(0).x<1290?[[M().pl.b1?1310:1200,192,0],[1192,376,1]]:[[M().pl.b2?1470:1340,192,0],[1340,376,1]],
   steps:[['{B} stands on the first plate',()=>!!M().pl.b1||H(0).x>1290],['{A} walks past the first wheel',()=>H(0).x>1290],['{B} stands on the second plate',()=>H(0).x>1290&&!!M().pl.b2||H(0).x>1440],['{A} walks past the second wheel',()=>H(0).x>1440]],
   get tips(){return['Two wheels turn on the top path, too fast to pass. The plates on the bottom path hold them still.','Each plate stops the wheel above it, but only while {B} stands on it. The lamp on the wheel turns green when it is held.',alone('Take turns: {B} on plate one, {A} past wheel one, {B} on plate two, {A} past wheel two. {B} only moves when {A} is past the wheel.')]}},
  {goal:'Both walk on to the right',done:'d_f3',at:[[1560,192,0],[1560,348,1]],get tips(){return[alone('You both have to come. If one of you cannot walk any further, the thread is tight and the other one has to catch up.')]}},
  {goal:'{A} fights, {B} pulls the cords',boss:1,
   at:()=>{const e=foes()[0],c=CH4.cords.filter(c=>!(M().cd[c.id]>G.t)).sort((p,q)=>abs(p.tx-(e?e.x:0))-abs(q.tx-(e?e.x:0)))[0];return c?[[c.x,c.y+14,1]]:null},
   tips:['The enemies are all on the top path. {A} strikes them with {strike} and rolls away with {dodge}.','{B} has three cords on the bottom path. Each one tips the vat of dye straight above it, and that hits hard.','{B}: stand at the cord with the yellow arrow and press {act} when an enemy is right above you. A cord works again after four seconds. If {A} falls, wait: {A} gets up alone.']},
  {goal:'Both walk on to the right',done:()=>H(0).x>2060||has('d_s3'),at:[[2100,192,0],[2100,348,1]],tips:['The next gates are a good way further right. Stay level with each other, or the thread goes tight.']},
  ...[['d_s3',2240,3,'violet','magenta and teal'],['d_s4',2360,6,'green','teal and mustard'],['d_s5',2480,5,'orange','magenta and mustard']].map(lampGate),
  {goal:'{A}: pull the lever above',done:'d_sc',at:[[2560,190,0],[2586,348,1]],get tips(){return['The last gate is on the bottom path, and its lever is on the top path.',alone('{A}: stand just below the lever and press {act}. {B} waits at the lower gate.')]}},
  {goal:'Both walk on to the right',done:'d_tug',at:[[2720,192,0],[2720,348,1]],get tips(){return[alone('You both have to come. Nothing happens until the two of you are there.')]}},
  {goal:'Both go to the far right end',at:[[2925,192,0],[2925,348,1]],get tips(){return[alone('Walk right until the path ends. You both have to be there.')]}}],
 dye_bridge:[
  {goal:'Stand on a plate each, together',when:()=>!has('d_spark'),at:[[330,192,0],[330,348,1]],teach:1,
   steps:[['{A} on the top plate',()=>!!M().pl.t1],['{B} on the bottom plate',()=>!!M().pl.t2],['Both stay until the bridge is built',()=>has('d_br')]],
   get tips(){return['There is one plate on each path.',alone('{A} stands on the top plate and {B} on the bottom one. Both stay still for three seconds.')]}},
  {goal:'Go right, to the cold vats',when:()=>!has('d_steam'),done:'d_bk',at:way([560,192],[775,215]),tips:['Cross the bridge at the top and keep going right.']},
  {goal:()=>'Light all three burners: '+burners().filter(q=>LIT(q)).length+' of 3',done:'d_steam',teach:1,
   at:()=>{const q=burners().filter(q=>!(LIT(q))).sort((a,b)=>hypot(a.x-L().x,a.y-L().y)-hypot(b.x-L().x,b.y-L().y))[0];return q?[[q.x-36,q.y+16,0],[q.x+36,q.y+16,1]]:null},
   steps:[['Stand either side of a burner',()=>burners().some(onThread)],['One of you holds {thread}',()=>G.heroes.some(h=>h.brace)],['Same player: press {act} as well',()=>burners().some(q=>LIT(q))],['Light all three before one goes out',()=>has('d_steam')]],
   tips:['The burners are under the three vats. The thread can carry a spark to them.','Stand so that the thread lies right across a burner. Then one of you keeps {thread} held down and presses {act} once. Every burner the thread touches is lit.','A burner stays lit for nine seconds: the yellow line below it shows how long. Light one, run straight to the next, and then the last. Spread out and the thread can touch two at once.']},
  {goal:'Wait for the gate to open',done:'d_b3',at:[1210,252],tips:['The steam is opening the gate on the right.']},
  {goal:'Go right, through the open gate',done:'d_f4',at:way([1270,252],[1520,270]),tips:['Cross at the bridge and keep going right.']},
  {goal:"Go right, to the King's Hall",at:way([1980,212],[2270,252],[2550,256]),tips:['Cross each bit of water at its bridge. The first bridge is near the top of the street.','The way out is at the far right.']}],
 dye_hall:[
  {goal:'Go right, down the long carpet',when:()=>!has('d_done'),at:[730,270],tips:['Everybody else is only queueing. Walk past them and keep going right.','The save lamp near the carpet is a good place to stop first.']},
  {goal:'Beat the Dyer King',boss:1,at:null,get tips(){const e=foes().find(e=>e.k==='dyerking'),c=e?e.col:0,h=()=>['teal','magenta','gold'][c]||'same';return['Your blows only count while you are the same colour as he is. Step into one of the three pools to change your colour.','When he lifts his ladle and a long strip lights up, he is about to run. Stand one on each side of the strip with the thread tight across it. He trips, and then every blow counts.','He is '+h()+' now, so step into the '+h()+' pool and then strike. Later he wears two colours in turn: take one colour each, and hit him when it is yours.']}},
  {goal:'Go out on the right',at:[1550,280],tips:['The way out is at the far right end of the hall.']}]});}
