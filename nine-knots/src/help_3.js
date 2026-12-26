// What to do now, chapter 3. See src/help.js
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>C3.M,far=(a,b)=>hypot(a.x-b.x,a.y-b.y),solo=()=>G.players===1&&G.net==='off',all=f=>f(H(0))&&f(H(1)),any=f=>f(H(0))||f(H(1)),rg=id=>(M().rg||{})[id]||0;
// a heavy rope: both take it and walk away with it
const rope=(id,x,y,way,goal,o)=>({goal,at:[[x+(way==='left'?-10:10),y+18,0],[x+(way==='left'?-24:24),y+22,1]],steps:[['Both take the rope: stand at it, press {act}',()=>all(h=>h.rope===id)],['Both walk '+way+' until it is done',()=>rg(id)>.9]],
 get tips(){return['The rope is too heavy for one.',solo()?'Take the rope. Your partner takes it too.':'Each of you stands at the rope and presses {act} once. Do not press it again, or you let go.','With the rope in your hands, both keep walking '+way+' until it stops. Let go by mistake? Press {act} at the rope again.']},...o});
// the platform with a bag on it
const onP=(x,y)=>abs(x-560)<46&&abs(y-440)<25,bagOn=()=>Object.entries(M().bg||{}).some(([id,q])=>onP(...q)&&!any(h=>h.bag===id));
const bagAt=()=>{if(any(h=>h.bag)||bagOn())return[560,442];const l=H(G.lead);return Object.values(M().bg||{}).map(q=>[q[0],q[1]+8]).sort((a,b)=>hypot(a[0]-l.x,a[1]-l.y)-hypot(b[0]-l.x,b[1]-l.y))[0]||null};
// lights on the big door just now: 0, 1 or 2
const onDoor=()=>Object.values(M().sp||{}).filter(q=>abs(q[0]-1512)<17&&abs(q[1]-280)<24).length,LAMP=[['L2',1220],['L1',1090]];
// the prompter's cues: plain words for each machine, put together from the cue itself
const MACH={thunder:['thunder sheet','top left',1200,240,'a loud bang or somebody angry'],sea:['sea crank','bottom left',1290,364,'water, waves or the tide'],wind:['wind wheel','top right',1410,240,'something blowing'],moon:['moon rope','bottom right',1440,364,'something round and white in the sky']};
const cue=(c,i)=>{const L=c.hit.map(k=>MACH[k]),two=L.length>1,wait=()=>M().cue.gap>0;return{when:()=>!!M().cue&&M().cue.i===i,
 goal:()=>wait()?'Wait for the next line':two?'Use 2: thunder, sea, wind or moon':'Use 1: thunder, sea, wind or moon',at:()=>wait()?null:L.map(m=>[m[2],m[3]]),
 get tips(){return['Thunder sheet: top left. Wind wheel: top right. Sea crank: bottom left. Moon rope: bottom right.','The line on the card is about '+L.map(m=>m[4]).join(', and about ')+'.',
  two?'It is the '+L.map(m=>m[0]+', '+m[1]).join(', and the ')+'. '+(solo()?'Go to one and press {strike}. Your partner does the other.':'One of you stands at each. Press {strike} right after each other.'):'It is the '+L[0][0]+', '+L[0][1]+'. Stand in front of it and press {strike}.']}}};
const step=(n,e)=>({when:()=>M().step===n,...e});
Object.assign(HELP,{
 theatre_street:[
  {goal:'Go right, into the town',done:()=>has('t_flat')||has('t_bridge'),at:[350,285],tips:['{move} to walk. Follow the street to the right.']},
  {goal:'Go right, along the street',done:()=>has('t_canal')||has('t_bridge'),at:[740,300],tips:['Keep going right until the water stops you.']},
  rope('s1',770,236,'left','Pull down the bridge with the rope',{done:'t_bridge',teach:1}),
  {goal:'Cross the bridge and go right',done:()=>has('t_f1')||has('t_ticket'),at:()=>min(H(0).x,H(1).x)<985?[915,282]:[1206,290],tips:['Walk over the bridge in the middle of the water.','Go on right. Be ready to fight.']},
  {goal:'Get your tickets at the booth',done:'t_ticket',at:[1880,262],tips:['The ticket booth is at the right end of the street.','Stand in front of the booth and press {act}.']},
  {goal:'Go in through the theatre door',at:[2030,196],tips:['The door is up the steps, to the right of the ticket booth.']}],
 theatre_foyer:[
  {goal:'Go right, to the red rope',done:()=>has('t_rope')||has('t_horse')||has('t_foyer'),at:[612,300],tips:['Walk right, past the coats.']},
  {goal:'Walk only while the lamps are down',when:()=>!!M().horse&&!M().trick&&!has('t_foyer'),at:()=>[1250,300],teach:1,steps:[['Get past the first usher',()=>(M().hx||0)>822],['Get past the second usher',()=>(M().hx||0)>1022],['Get past the third usher',()=>(M().hx||0)>1190]],
   tips:['You are both inside the horse. Walk right together.','A question mark over an usher means the lamp is about to go up. Stop and let go of everything.','Stop just before each usher. Wait until the lamp has gone up and come down again, then both walk right quickly. If you are seen you only start again.']},
  {goal:'Both press {strike} at the same time',when:()=>!!M().trick&&!has('t_foyer'),at:null,get tips(){return[solo()?'Press {strike} once. Your partner does it with you.':'Count to three together, then both press {strike} on three.']}},
  {goal:'Get a costume from the coat lady',done:'t_foyer',at:[420,234],tips:['Only actors may go past the rope. The lady at the coats has costumes.','Stand in front of the coat counter and press {act}.','Talk to her until she asks what she can get you. Then pick "We need to be a horse".']},
  {goal:'Go right, to the next hall',at:[1430,300],tips:['The way out is at the far right.']}],
 theatre_city:[
  {goal:'Go right, into the painted city',done:()=>has('c_in')||has('c_lift'),at:[140,340],tips:['Walk right.']},
  {goal:'Weigh down the wooden platform',done:'c_lift',at:bagAt,teach:1,steps:[['Lift a sandbag with {act}',()=>any(h=>h.bag)||bagOn()],['Put it down on the platform with {act}',bagOn],['Both stand on the platform too',()=>all(h=>onP(h.x,h.y))]],
   tips:['The painted house is in the way. If the platform gets heavy enough, the house goes up.','It needs two people and one sandbag, all on the platform at the same time.','Stand at a sandbag, press {act}, walk onto the platform with the gold corners, press {act} to put the bag down. Then both stay on the platform.']},
  {goal:'Go right, to the two big lamps',done:()=>has('c_sq')||has('c_door'),at:[812,360],tips:['The house is gone. Walk right, through the gap.']},
  {goal:'Shine both lamps on the big door',done:'c_door',teach:1,
   at:()=>{const free=LAMP.filter(l=>!any(h=>h.lamp===l[0]));return[0,1].map(i=>H(i).lamp?[1512,300,i]:free.length?[(free.length>1?LAMP[i]:free[0])[1],464,i]:null)},
   steps:[['Take a lamp with {act}',()=>any(h=>h.lamp)],[()=>solo()?'Steer your light onto the big door':'The other takes the other lamp',()=>solo()?onDoor()>0:all(h=>h.lamp)],['Both lights on the big door',()=>onDoor()>1],['Hold them there until it opens',()=>has('c_door')]],
   get tips(){return['The three small doors open with one light. They are only extras. The big door at the far right is the way on, and it needs two lights at once.','While you hold a lamp, {move} moves its light and not you. {act} lets go of the lamp. The big door has a gold star on each side.',(solo()?'Take a lamp with {act} and steer the light right, onto the door with the two stars. Your partner then takes the other lamp and helps.':'One of you at each lamp, both press {act}. Both steer your lights to the right, onto the door with the two stars.')+' Keep both lights in the middle of the door for two seconds.']}},
  {goal:'Go in through the lit door',done:()=>has('c_thru')&&max(H(0).x,H(1).x)>1555,at:[1512,320],tips:['Stand in front of the open door and press {act}.']},
  {goal:'Go right, along the lane',done:()=>has('c_f1')||has('c_alley'),at:[1706,330],tips:['Keep going right. Be ready to fight.']},
  rope('c3',2010,250,'left','Lift the house with the rope',{done:'c_alley'}),
  {goal:'Go right, through the gap',at:[2350,300],tips:['The way out is at the far right.']}],
 theatre_fly:[
  {goal:'Go right, to the balcony seats',done:()=>has('f_view')||has('f_cloud'),at:[272,280],tips:['Walk right.']},
  {goal:'Throw your partner over the gap',done:'f_cloud',teach:1,pic:'throw',at:()=>{const i=G.heroes.findIndex(h=>h.x>651);return i<0?[546,276]:[686,252,i]},
   steps:[['One stands at the edge, one a few steps back',()=>any(h=>h.x>520)&&(solo()||far(H(0),H(1))>40)],['At the edge: hold {thread}',()=>any(h=>h.brace&&h.x>510)],['Keep holding, push right, press {strike}',()=>any(h=>h.st==='sling'||h.x>651)],['Over there: take the rope, {act}, walk right',()=>rg('fa')>.8]],
   get tips(){return['The gap is too wide to walk. One of you has to fly.','One player does all the throwing: hold {thread}, push right, press {strike} once. The other one just waits.',(solo()?'Stand at the edge.':'The thrower stands at the edge. The other stands a few steps to the left and presses nothing.')+' Hold {thread}, push right and press {strike}. '+(solo()?'Your partner pulls the rope over there by itself.':'The one who landed goes to the rope, presses {act} and walks right. A cloud comes down to walk on.')]}},
  {goal:'Cross the cloud and go right',done:()=>has('f_f1')||has('f_ride'),at:()=>min(H(0).x,H(1).x)<650?[605,275]:[752,280],tips:['Walk over the cloud in the gap. Then go on to the right.','Be ready to fight on the other side.']},
  {goal:'Ride the cloud to the other side',done:()=>all(h=>h.x>1284)||has('f_wall'),at:()=>{const l=H(G.lead);return l.x>1012&&l.x<1278?M().dock===1?[1296,276]:[M().cx,276]:l.x>1278?null:[1000,276]},teach:1,
   steps:[['Wait at the edge until the cloud is here',()=>M().dock===-1||any(h=>h.x>1016)],['Both step on and stand still',()=>all(h=>h.x>1016)],['At the far side, both step off',()=>all(h=>h.x>1284)]],
   tips:['The cloud goes to the other side and comes back by itself.','Stand at the edge and wait. When the cloud touches the edge, both walk onto it.','Stay in the middle of the cloud and do not move. When it stops at the far side, both walk right. If you fall, you only start again from the edge.']},
  {goal:'Get past the swinging sandbags',done:()=>all(h=>h.x>1535)||has('f_wall'),at:[1560,290],tips:['The bags swing from side to side. Watch one, then go.','Wait until a bag swings away from you, then walk past it. Stop between two bags.','You can also press {dodge}: a bag cannot hurt you while you roll.']},
  {goal:'Hold up the wall for your partner',done:'f_wall',teach:1,at:()=>{const over=any(h=>h.x>1712),held=G.heroes.findIndex(h=>h.rope==='fb');if(over)return[1766,256];return held>=0||rg('fb')>.6?[1680,275]:[1594,254]},
   steps:[['One takes the rope, walks right',()=>any(h=>h.rope==='fb')||rg('fb')>.66],['The other goes under the wall',()=>any(h=>h.x>1712)],['There: rope again, walk left',()=>any(h=>h.rope==='fc')]],
   get tips(){return['There is a rope on each side of the wall. The wall falls again when the first rope is let go.',solo()?'Wait at the rope. Your partner takes it and holds the wall up. You go under.':'One of you takes the rope with {act}, walks right and stays there. The other one walks under the wall.','The one who went under goes to the second rope, presses {act} and walks left with it. The first one keeps holding until then.']}},
  {goal:'Climb down the ladder',at:[1926,304],tips:['The ladder is at the far right.','Stand at the hole in the floor and press {act}.']}],
 theatre_under:[
  {goal:'Cross the floor of trapdoors',done:()=>has('u_past')||has('u_met'),at:()=>min(H(0).x,H(1).x)<225?[225,282]:[570,284],teach:1,steps:[['Walk to the edge of the first door',()=>any(h=>h.x>205)],['Cross each door while it is shut',()=>any(h=>h.x>545)]],
   tips:['The doors in the floor open and shut in turn. They rattle before they open.','Wait until the door in front of you has just shut. Then walk over it at once.','The solid floor between two doors is safe: stop there and wait for the next one. Gold edge: shut, go. Red edge: about to open, wait. If you fall you only start again a little further back.']},
  {goal:'Go right, under the stage',done:()=>has('u_met')||H(G.lead).x>750,at:[762,290],tips:['Keep going right. Be ready to fight.']},
  {goal:'Go on to the man with the book',done:'u_met',at:[1218,290],tips:['He is further right, between the big machines.']},
  ...AREAS.theatre_under.c3.cues.map(cue),
  {goal:'Both stand on the lift',when:()=>has('u_cues'),at:[[1666,310,0],[1692,310,1]],tips:['The lift is the lit wooden plate at the far right.','Both of you have to stand on it at the same time.']}],
 theatre_stage:[
  {goal:'Beat the Understudy',boss:1,done:'t_boss',at:null,tips:['His hands slam down on the marked places. {dodge} rolls out of them.','After a slam a hand is stuck in the floor for a moment. Hit it then. His body takes little harm while his strings hold him up.','Better: walk the thread all the way round a stuck hand to tie it. Tie both hands and he hangs helpless. Then hit him as much as you can.']},
  step(1,{goal:'Each stand on your own cross',at:[[252,262,0],[388,262,1]],teach:1,steps:[['{A} on the left cross',()=>abs(H(0).x-252)<18&&abs(H(0).y-262)<16],['{B} on the right cross',()=>abs(H(1).x-388)<18&&abs(H(1).y-262)<16]],tips:['The card at the top says what to do. There are two crosses on the floor.','{A} goes to the green cross on the left, {B} to the gold one on the right. Both stand there at the same time.']}),
  step(2,{goal:'Walk far apart, left and right',at:[[190,280,0],[450,280,1]],tips:['Keep going until the thread stops you.','{A} walks left and {B} walks right, until the thread between you is tight.']}),
  step(3,{goal:'Throw your partner',at:null,teach:1,pic:'throw',steps:[['Stand a few steps apart',()=>far(H(0),H(1))>(solo()?8:40)],['One of you holds {thread}',()=>any(h=>h.brace)],['The same player presses {strike}',()=>any(h=>h.st==='sling')]],tips:['One player does it all. The other one just stands there.','Hold {thread} and do not let go. While you hold it, press {strike} once.','Nothing happens? You are too close together. Walk a few steps apart, then hold {thread} and press {strike}.']}),
  step(4,{goal:'{B} hits the hanging moon',at:[320,224,1],get tips(){return['The moon hangs at the back, in the middle of the stage.',solo()&&G.lead!==1?'Only {B} can do it. Wait a moment, or press {swap} to play {B}.':'{B} stands right under the moon and presses {strike}. It does not count if {A} does it.']}}),
  step(5,{goal:'Stand close and both hold {thread}',at:null,steps:[['Stand right next to each other',()=>far(H(0),H(1))<64],['Both hold {thread} for a second',()=>M().hold>.3]],get tips(){return['First walk together, then hold.',solo()?'Stand next to your partner and keep {thread} held down. Your partner does the same.':'Stand side by side. Both keep the button held down at the same time and count to two.']}}),
  step(9,{goal:'Both hold {thread}. Do not let go',at:null,tips:['The card is wrong. Do not do what it says.','Both keep {thread} held down until the line on the card is full.']}),
  {goal:'Go right, off the stage',when:()=>has('t_done'),at:[610,262],tips:['The way out is at the far right.']}]});}
