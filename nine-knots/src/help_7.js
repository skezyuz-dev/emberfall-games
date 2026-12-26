// What to do now, chapter 7. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>CH7.M,far=(a,b)=>hypot(a.x-b.x,a.y-b.y),held=i=>CH7.held(H(i));
const wreck=(n,goal)=>({goal,done:'s7_w'+n,at:[CH7.WR[n-1].x,214],tips:['Keep going until you see a wreck with a burning lamp.',n<8?'A curtain of threads closes the way behind the wreck. It opens once you have touched the wreck.':'You have to touch it before you can go further.','Stand right in front of the wreck and press {act}.']});
const out=(goal,x)=>({goal,at:[x,240],tips:['The way out is at the far right.']});
const DOOR=[330,620,900],SPOT=[[300,186],[470,214],[650,184]],door=()=>(M().open||[]).findIndex(k=>k<1),atPick=i=>{const m=M(),s=m.sel>=0&&CH7.spot(m.sel,CH7.KEEP().length);return!!s&&hypot(H(i).x-s[0],H(i).y-s[1])<27};
Object.assign(HELP,{
 longsea_gate:[wreck(1,'Go right, to the lit wreck'),wreck(2,'Go right, to the next lit wreck'),out('Go right, further out',2682)],
 longsea_wrecks:[wreck(3,'Go right, to the rowing boat'),wreck(4,'Go right, to the next lit wreck'),out('Go right, further out',3182)],
 longsea_deep:[wreck(5,'Go right, to the small lit wreck'),wreck(6,'Go right, to the next lit wreck'),out('Go right, past the old post',3082)],
 longsea_fire:[wreck(7,'Go right, to the small lit wreck'),wreck(8,'Go right, to the smallest boat'),
  {goal:'Choose one memory to keep',when:()=>!!M().pick,done:'s7_fire',teach:1,at:()=>M().sel>=0?CH7.spot(M().sel,CH7.KEEP().length):null,
   steps:[['Both stand at the same light',()=>atPick(0)&&atPick(1)],['Both hold {thread} until the bar is full',()=>!!M().pon]],
   tips:['The lights round the fire are things you did together. Walk up to one to read it.','You cannot choose wrong. Take the one you both like.','Both walk to the same light, stand close to it and hold {thread} for two seconds.']},
  {goal:'Go right, to the fire',done:'s7_fire',at:[2010,250],tips:['There is a camp fire further to the right.']},
  out('Go right, to the way down',2682)],
 mem_1:[{goal:'Carry {B} to the door on the right',at:[1090,196,0],tips:['{A} does the walking. {B} only has to hold on.','When a big wave rises, stop and both hold {thread} until it has broken. Then walk on.']}],
 mem_2:[
  {goal:'Light the lamp again',when:()=>M().lit===0,at:()=>[[H(1).x+14,H(1).y,0]],tips:['{A} walks to {B}. Stand close together for a second and the lamp lights up.']},
  {goal:'Push the iron door open',when:()=>door()>=0,teach:1,at:()=>{const x=DOOR[door()];return[[x-20,196,0],[x-52,202,1]]},
   steps:[['{A} stands right at the door',()=>!!M().at],['{B} stands close behind with the lamp',()=>far(H(0),H(1))<84&&!!M().at],['{A} holds {thread} to push',()=>!!M().at&&held(0)]],
   tips:['{A} opens the doors, {B} carries the light. The door only moves while the lamp is near and lit.','When a wave comes, {B} holds {thread} to lift the lamp out of the water.','{A} stands left of the door and keeps {thread} held for three seconds, with {B} close behind.']},
  {goal:'Go right, to the ladder',at:[1000,192],tips:['Both of you walk to the ladder at the far right.']}],
 mem_3:[
  {goal:'Keep rowing',when:()=>!!M().alone,at:null,tips:['{A} presses {thread} for each pull, as before.','Nobody counts now. Press {thread} about once a second, always at the same calm speed.']},
  {goal:'Row together, on the count',at:null,teach:1,steps:[['Press {thread} when a number appears',()=>(M().good||0)>0],['Do it on every count, both of you',()=>(M().good||0)>2]],
   tips:['Watch the words over the boat: one, two, one, two.','Short presses, not one long one. Press, let go, press again on the next word.','Both press {thread} once at the moment "one" appears, and once again at "two". Go on like that.']}],
 mem_4:[
  {goal:'Hold on!',when:()=>!!M().hang,at:null,tips:['{B} keeps {thread} held down.']},
  {goal:'Go right, hand in hand',at:[930,192],teach:1,steps:[['Stand right next to each other',()=>far(H(0),H(1))<30],['Both hold {thread} to take hands',()=>!!M().hh]],
   tips:['The wind blows you back unless you hold hands.','Stand close, both hold {thread} and keep it held. Then both push right.','Between two gusts you can let go and run. When the wind comes back, stop, stand close and both hold {thread}.']}],
 mem_5:[
  {goal:'Hold still for {B}',when:()=>!!M().last&&M().gone===undefined,at:null,tips:['{A} keeps {thread} held.']},
  {goal:'Cross the water on the stones',when:()=>!M().last,at:()=>[[1010,198]],teach:1,steps:[['One stands still and holds {thread}',()=>held(0)||held(1)],['The other lets go and pushes right',()=>(M().hop||[]).some(Boolean)||max(...(M().i||[0]))>0],['Swap: now the one in front holds',()=>min(...(M().i||[0]))>0]],
   tips:['A stone only comes up in front of somebody who stands still and holds {thread}.','The one behind always jumps. The one in front always holds.','In front: hold {thread} and do not let go until the other has landed. Behind: hold nothing, just push right. Then change over.']}],
 mem_6:[
  {goal:'Hide before {B} counts to ten',when:()=>!M().ph,at:[470,214,0],tips:['{A} runs to the barrels, the nets or the washing and stays there.']},
  {goal:'Find {A}',when:()=>(M().nf||0)<3,at:()=>{const i=M().done.findIndex(k=>!k);return i<0?null:[...SPOT[i],1]},teach:1,steps:[['{B} walks up to a hiding place',()=>SPOT.some(([x,y],i)=>!M().done[i]&&hypot(H(1).x-x,H(1).y-y)<30)],['Hold {thread} for a second to look',()=>(M().nf||0)>0]],
   tips:['{B} looks behind the barrels, in the nets and behind the washing.','Walk {B} to the arrow, stand still there and hold {thread} until something moves. Then go on to the next place.']},
  {goal:'Look at the boat',at:[830,222,1],tips:['It lies upside down on the sand, on the right.','{B} stands right beside the boat and holds {thread} for a second.']}],
 mem_7:[{goal:'Follow the kite',at:()=>M().kt?[M().kt.x,200]:null,teach:1,steps:[['Walk right, under the kite',()=>!!M().kt&&M().kt.x>330],['When it drops low, hold {thread}',()=>!!M().kt&&M().kt.v<-45]],
   tips:['Stay right under it. If you stop, the kite stops too.','When the kite sinks, one of you holds {thread} for a moment and it climbs again. Keep walking right all the way.']}],
 mem_8:[{goal:'Pull {A} to the door on the left',at:[100,196,1],tips:['{B} does the walking, to the left. {A} only has to hold on.','When a big wave rises, stop and both hold {thread} until it has broken. Then walk on.']}]});}
