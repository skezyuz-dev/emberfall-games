// What to do now, chapter 2. See src/help.js
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>C2.M,far=(a,b)=>hypot(a.x-b.x,a.y-b.y),solo=()=>G.players===1&&G.net==='off',both=f=>f(H(0))&&f(H(1));
// moths: light the thread at a lamp, walk past them, take them to the flower. Three lines, one for each moment, and the pointer goes along
const moths=(id,lamp,flower,o={})=>{const sw=()=>(M().sw||[]).find(q=>q.id===id)||{x:flower[0],y:flower[1]},lit=()=>M().lit>0;return{goal:'Lead the moths to the big flower',done:id,at:()=>{const q=sw();return!lit()?[lamp[0],lamp[1]+16]:q.on?flower:[q.x,q.y]},
 steps:[['Touch the thread to the lamp',lit],['Take the light to the moths',()=>lit()&&!!sw().on],['Walk slowly to the flower',()=>has(id)]],
 tips:['Moths follow light, and your thread can carry light.','Stand on both sides of the lamp so the thread lies across it. Then go to the moths before the light runs out.','With the thread glowing, walk up to the moths, then lead them to the big closed flower. Went dark? Touch the lamp again and come back.'],...o}};
// spools: one stands, the other walks once round. Both walking the same way round does nothing
const spool=(id,x,y,o={})=>({goal:'Unwind the spool to get a bridge',done:id,at:[x,y+22],pic:'loop',
 steps:[['Both stand close to the big spool',()=>both(h=>far(h,{x,y})<125)],['One stands, one walks round it',()=>((M().rw||{})[id]||0)>.12],['Go round until the ring closes',()=>has(id)]],
 get tips(){return['The spool holds the bridge. The thread can turn it.',solo()?'Your partner stands still by the spool. You do the walking.':'Only one of you walks. If you both walk round the same way, nothing turns.','One stands still beside the spool. The other walks one whole circle round it, always the same way. The red ring on the ground shows how far.']},...o});
const D=(w,k)=>({...(CHARS.def&&CHARS.def[w]),...G.save.look[w]})[k]||0,scarf=()=>(CHARS.opts&&CHARS.opts.scarfC||['Rust','Teal','Plum','Mustard'])[D('rowan','scarfC')];
const mum=()=>G.ents.find(e=>e.k==='mothmother')||{x:480,y:240};
const NAMES=[['o_n1',640,322,'The man in the white cook\'s hat is Dov.'],['o_n2',800,322,'The man in the tall dark hat is Hobb.'],['o_n3',470,262,'The woman with flour on her sleeve is Linnet.']],left=()=>NAMES.filter(n=>!has(n[0]));
Object.assign(HELP,{
 orchard_gate:[
  {goal:'Follow the path into the orchard',done:()=>has('o_meet')||has('o_f1'),at:[240,310],tips:['{move} to walk. Go right.']},
  {goal:'Follow the path to the right',done:()=>has('o_f1')||has('o_g1'),at:[615,275],tips:['Keep to the path. It leads to the right.']},
  {goal:'Go on to the end of the path',done:()=>has('o_g0')||has('o_g1')||H(G.lead).x>930,at:[1062,300],tips:['Further right, past the lamp.']},
  moths('o_g1',[945,262],[1035,438],{teach:1}),
  {goal:'Go right, to the stream',at:[1430,270],tips:['The way is free now. Walk right, out of the picture.']}],
 orchard_stream:[
  {goal:'Follow the path to the right',done:()=>has('o_s1')||has('o_r1'),at:[228,290],tips:['Walk right, past the lamp.']},
  spool('o_r1',300,258,{teach:1}),
  {goal:'Cross the bridge and go right',done:()=>has('o_f2')||has('o_r2'),at:()=>min(H(0).x,H(1).x)<520?[471,282]:[705,285],tips:['The bridge is in the middle of the path. Walk over it, both of you.','Stay on the bridge. If you step into the stream it puts you back.']},
  {goal:'Throw your partner over the stream',done:'o_r2',at:()=>G.heroes.some(h=>h.x>1050)?[1104,306]:[952,286],teach:1,pic:'throw',
   steps:[['One of you stands at the edge',()=>G.heroes.some(h=>h.x>925)],['The other stands a few steps behind',()=>G.heroes.some(h=>h.x>925)&&far(H(0),H(1))>40],['At the edge: hold {thread}',()=>G.heroes.some(h=>h.brace&&h.x>925)],['Keep holding, push right, press {strike}',()=>G.heroes.some(h=>h.st==='sling'||h.x>1050)]],
   get tips(){return['There is no bridge here yet. Somebody has to pull the pin on the other side.','One player does all the throwing. The other one lets go of everything and waits.',(solo()?'Walk to the edge of the stream.':'The thrower stands at the edge, the other a few steps to the left.')+' Hold {thread} and do not let go. Push right too. Now press {strike} once. Whoever lands on the far side walks right and pulls out the bridge.']}},
  {goal:'Cross the bridge together',done:()=>has('o_storm')||has('o_f3'),at:[1200,290],tips:['Walk right along the path. It needs both of you.']},
  {goal:'Go right, along the path',done:'o_f3',at:[1304,290],tips:['Keep going right. Be ready to fight.']},
  moths('o_g2',[1236,250],[1240,424],{done:()=>has('o_g2')||has('o_r3')}),
  spool('o_r3',1420,292),
  {goal:'Cross the bridge and go right',at:()=>min(H(0).x,H(1).x)<1610?[1561,286]:[1910,284],tips:['The way out is at the far right.']}],
 orchard_village:[
  {goal:'Walk into the village',done:()=>has('o_v1')||has('o_tags')||has('o_supper'),at:[194,304],tips:['Follow the path to the right.']},
  {goal:'Find the lost box of name tags',done:()=>has('o_tags')||has('o_supper'),at:[1108,440],tips:['People here have lost their names. There is a box of name tags somewhere in the village.','It is a wooden crate in front of the house at the lower right.','Follow the arrow to the crate, stand at it and press {act}.']},
  {goal:()=>'Give out the name tags: '+(3-left().length)+' of 3',when:()=>!has('o_supper')&&left().length>0,done:'o_supper',teach:1,
   at:()=>left().map(n=>[n[1],n[2]+16]).sort((a,b)=>hypot(a[0]-H(G.lead).x,a[1]-H(G.lead).y)-hypot(b[0]-H(G.lead).x,b[1]-H(G.lead).y))[0],
   steps:[['Name the man at the soup pot',()=>has('o_n1')],['Name the man in the tall dark hat',()=>has('o_n2')],['Name the woman with flour on her sleeve',()=>has('o_n3')]],
   get tips(){return['Talk to people with {act}. The child and the man near the entrance know who is who. A wrong name does no harm.','The hats are on the wrong heads. Hobb is the cook and smells of onions. Dov is the mayor and loves speeches. Linnet bakes.',left().map(n=>n[3]).join(' ')+' Talk to them with {act} and pick that name.']}},
  {goal:'Go right, up to the shrine',at:[1430,240],tips:['Follow the path to the right, past the houses.']}],
 orchard_shrine:[
  moths('o_g3',[196,366],[330,474],{done:()=>has('o_g3')||has('o_g4')||has('o_door')}),
  moths('o_g4',[700,236],[830,408],{done:()=>has('o_g4')||has('o_door'),get tips(){return['The first moths woke another lamp. This is the same trick again.','The new lamp is to the right of the big door. The moths sit in front of the door.','Light the thread at the lamp on the right, walk left to the moths at the door, then lead them down to the flower at the lower right.']}}),
  {goal:'Both walk up to the big door',done:'o_door',at:[[446,206,0],[514,206,1]],
   get tips(){return['It only opens when both of you stand in front of it.','The door asks each of you about the other one. A wrong answer does no harm. It just asks again.','The four answers: '+scarf()+'. "Do I know you?" A silver needle. Say something dry and stay close.']}},
  {goal:'Walk slowly to {B} and stand still',when:()=>!!M().hold&&!has('o_forgot'),at:()=>[H(1).x,H(1).y,0],teach:1,steps:[['{A} walks right up to {B}',()=>far(H(0),H(1))<34],['Let go of everything and wait there',()=>has('o_forgot')]],
   get tips(){return[(solo()?'':'Only {A} can move now. ')+'Do not hurry. Do not pull the thread.','No rolling, no striking, no {thread}. Just walk.','{A} walks to {B} until they almost touch. Then let go of all the buttons and wait two seconds.']}},
  {goal:'Go through the big door',at:[480,130],tips:['The door is open. Walk up into it.']}],
 orchard_nest:[
  {goal:()=>'Bring her the cocoons: '+(mum().n||0)+' of 5',boss:1,when:()=>G.ents.some(e=>e.k==='mothmother'&&!e.dead),at:null,
   steps:[['Lay the thread over a cocoon and wait',()=>G.ents.some(e=>e.k==='cocoon'&&!e.dead&&(e.hook||e.pry>.2))],['Carry it between you, slowly',()=>G.ents.some(e=>e.k==='cocoon'&&!e.dead&&e.hook)],['Walk past her so that it touches her',()=>G.ents.some(e=>e.k==='cocoon'&&!e.dead&&e.hook&&far(e,mum())<80)]],
   tips:['Striking her does nothing. The little glowing cocoons belong to her.','Stand on both sides of a cocoon so the thread lies on it. Stay like that until it lifts up. It drops if one of you is hit.','When it hangs on the thread, walk together to the Mother, one on each side of her. {dodge} rolls out of the marked places. Do this five times.']},
  {goal:'Go up to the cradles',done:()=>has('o_f5')||has('o_mother'),at:[480,365],tips:['Walk up, into the middle.']},
  {goal:'Go up to the Mother of Moths',done:()=>has('o_mother'),at:[480,320],tips:['Walk up between the cradles. Both of you have to come.']},
  {goal:'Go up, out of the nest',at:[480,95],tips:['The way out is at the top, in the middle.']}]});}
