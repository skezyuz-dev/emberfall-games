// What to do now, chapter 6. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>C6.M,L=()=>H(G.lead),holding=()=>!!(H(0).brace&&H(1).brace),AB=i=>i?'{B}':'{A}';
const way=(...p)=>()=>p.find(q=>L().x<q[0]-12)||p[p.length-1],across=q=>C6.across(q);
// the mill: who carries the cloth (0 when nobody does), who stands on the right
const bale=()=>M().bale||{by:-1,x:250,y:356},car=()=>bale().by===1?1:0,right=()=>H(1).x>H(0).x?1:0,flown=h=>h.x>505&&h.st!=='sling';
const lumps=()=>CH6.LUMPS.filter(l=>!has(l.id)),near=l=>lumps().sort((a,b)=>hypot(a.x-L().x,a.y-L().y)-hypot(b.x-L().x,b.y-L().y))[0]||CH6.PO,sail=()=>M().st||{n:0,k:0,who:-1};
Object.assign(HELP,{
 quilt_gate:[
  {goal:'Follow the path to the right',done:'z_met',at:[440,280],tips:['{move} to walk. A farmer is waiting further on.']},
  {goal:'Make a bridge for the geese',done:'z_bridge',teach:1,at:()=>{const r=H(0).x>640&&H(1).x<640?0:1,h=H(r);return[[594,346,1-r],h.x<668?[640,362,r]:[690,346,r]]},
   steps:[['One of you crosses on the round stone',()=>across(CH6.T1)],['Stand level, on either side of the tear',()=>across(CH6.T1)&&abs(H(0).y-H(1).y)<60],['Both hold {thread}',()=>holding()&&across(CH6.T1)],['Keep holding until all five are over',()=>has('z_bridge')]],
   tips:['The geese will walk over your thread, but only while you both hold it tight across the tear.','The round stone near the bottom of the tear is for people. One of you walks over it, the other stays on this side.','Stand opposite each other and both hold {thread}. The geese cross one at a time. One sits down halfway: keep holding, it gets up again.']},
  {goal:'Win the snow war: six hits',when:()=>!!(M().sb&&M().sb.on),at:null,teach:1,
   steps:[['{strike} throws a snowball',()=>M().sb.b.length>0]],
   tips:['{A} and Hem play against {B} and Haw. The first side with six hits wins.','{strike} throws at whoever you are facing. {dodge} ducks. The snow banks stop low throws. Losing is fine: the story goes on.']},
  {goal:'Go right, past the snowmen',done:()=>has('kept_snow')||has('z_sledge'),at:way([652,362],[1520,290]),tips:['Cross the tear on the round stone, then keep going right.']},
  {goal:'Go right, through the gate',at:[2390,300],tips:['The way out is at the far right.']}],
 quilt_home:[
  {goal:'Follow the path to the right',done:'z_house',at:[190,396],tips:['Something stands a little further on.']},
  {goal:()=>'Pull the roof up together: '+(M().hv||0)+' of 6',done:'z_roof',at:()=>[[...CH6.HEAVE[0],0],[...CH6.HEAVE[1],1]],teach:1,
   steps:[['One of you at each front corner',()=>!!M().hr],['Both tap {thread} at the same moment',()=>(M().hv||0)>0],['Again, until you have six',()=>has('z_roof')]],
   tips:['The ropes are at the two front corners of the house. Stand one at each.','Do not keep the button down. Press {thread} and let go, both at the same moment. Count out loud: one, two, pull!','Six good pulls lift the roof. If one of you is late you lose a pull, so take a short break between pulls.']},
  {goal:'Open the rag chest',done:'kept_home',at:[332,378],tips:['The chest stands left of the door. {act} opens it.','Choose a roof, a door and something for the yard. When you have all three, choose the last answer: "That\'s it. Perfect."']},
  {goal:()=>'Break the ice lumps: '+(3-lumps().length)+' of 3',done:'kept_whip',teach:1,at:()=>{const l=near(),p=CH6.PO;return[[l.x+(p.x-l.x)*.62,l.y+(p.y-l.y)*.62,0],[l.x,l.y,1]]},
   steps:[['Both step onto the pond',()=>G.heroes.every(h=>h.ice)],['One stands still and holds {thread}',()=>G.heroes.some(h=>h.ice&&h.brace)],['The other skates round them, faster',()=>!!M().wh],['Hit a lump at full speed',()=>CH6.LUMPS.some(l=>has(l.id))]],
   tips:['A lump only breaks when somebody hits it fast. Your thread can swing you faster than you can skate.','One stands near the middle of the ice and keeps {thread} held down. The other skates in a circle round them. When the skater is very fast and heading for a lump, let go.','Too hard? Skate into the same lump again and again. After five bumps, the next one breaks it.']},
  {goal:'Go right, to the mill',when:()=>!has('z_sledge'),at:[1432,330],tips:['The path leaves at the far right, above the pond.']},
  {goal:'Dance round and round together',when:()=>!!(M().da&&M().da.on),at:()=>[CH6.DC.x,CH6.DC.y],teach:1,
   steps:[['Stand on opposite sides',()=>{const D=M().da;return(H(0).x-D.x)*(H(1).x-D.x)+(H(0).y-D.y)*(H(1).y-D.y)<0}],['Both walk round the same way',()=>M().da.v>.8],['Keep going until the bar is full',()=>M().da.k>.97]],
   tips:['Walk in a circle round the middle, both in the same direction, like the hands of a clock.','{A} starts left of the middle and walks up and round. {B} starts right of it and walks down and round. Do not stop and do not turn back until the bar at the bottom is full.']},
  {goal:'Sit down to supper',done:'z_feast',at:[700,454],tips:['You can talk to everybody first, if you like.','Stand in front of the long table, press {act} and choose "Sit down to supper".']},
  {goal:'Follow the coat down the lane',at:[590,690],tips:['The lane leaves at the bottom, between the two fences.']}],
 quilt_mill:[
  {goal:'Go right, towards the mill',done:'z_millin',at:[190,376],tips:['Follow the path.']},
  {goal:'Pick up the roll of cloth',done:()=>has('z_over')||bale().by>=0,at:()=>[bale().x,bale().y+8],tips:['The mill needs new sails. The cloth lies left of the big tear.','One of you stands next to it and presses {act}.']},
  {goal:()=>AB(car())+': throw '+AB(1-car())+' over the tear',done:()=>has('z_over')||flown(H(1-car())),teach:1,pic:'throw',at:()=>[[414,390,car()],[350,390,1-car()]],
   steps:[['The one with the cloth holds {thread}',()=>!!H(car()).brace],['Same player: push right, press {strike}',()=>flown(H(1-car()))]],
   tips:['The cloth is too heavy to throw. The one with empty hands is not.','The one with the cloth stands at the edge of the tear. The other one stands a few steps behind and waits.','The one with the cloth holds {thread}, pushes right and presses {strike} once.']},
  {goal:'Swap places, cloth and all',done:'z_over',teach:1,at:()=>[[414,390,car()],[536,390,1-car()]],
   steps:[['One of you holds {thread}',()=>G.heroes.some(h=>h.brace)],['Same player: press {dodge} too',()=>has('z_over')]],
   tips:['This is a new move. It makes you both jump to where the other one stands.','Stand on either side of the tear, a few steps from the edge. Keep {thread} held down and press {dodge} once. The one with the cloth lands on the far side.']},
  {goal:'Bring your partner over too',when:()=>across(CH6.T3)&&!has('z_mill'),at:()=>[[536,390,right()],[414,390,1-right()]],teach:1,
   steps:[['The one on the right holds {thread}',()=>!!H(right()).brace],['Same player: press {strike}',()=>false]],
   tips:['It is the throw again, from the other side.','The one on the right stands near the edge, holds {thread} and presses {strike} once. The one on the left only stands still.']},
  {goal:()=>bale().by<0?'Pick up the roll of cloth':'Carry the cloth to the mill',done:'z_bale',at:()=>bale().by<0?[bale().x,bale().y+10]:[CH6.MX-6,CH6.MY+24],tips:['Pick it up with {act}. Then walk to the front of the mill, on the right.']},
  {goal:()=>'Sew the sails: '+sail().n+' of 3',done:'z_mill',teach:1,at:()=>{const s=sail().who===1?1:0;return[[CH6.MX,CH6.MY+24,s],[766,410,1-s]]},
   steps:[['One stands right in front of the mill',()=>sail().who>=0],['The other walks away and holds {thread}',()=>!!sail().held],['At the mill: {strike} on the gold part',()=>sail().k>0||sail().n>0],['It says GUST? Both hold {thread}',()=>!!sail().w&&holding()]],
   tips:['One of you holds the sail still with the thread, the other one sews.','The holder stands about eight steps left of the mill and keeps {thread} held down. A bar appears above the mill. The one at the mill presses {strike} when the white needle is on the gold part.','Five good stitches mend one sail. When GUST blinks, stop sewing: the one at the mill holds {thread} too, until it says "Held."']},
  {goal:'Get on the quilt, up the hill',at:[1184,322],tips:['Follow the path up to the right. A folded quilt lies at the top.','Stand next to it, press {act} and choose "Ready".']}],
 quilt_run:[{goal:'Steer down the long hill',at:null,teach:1,
   steps:[['Push up or down to steer',()=>!!M().sl&&abs(M().sl.vy||0)>25],['Jump the tears with {dodge}',()=>!!M().sl&&M().sl.z>0]],
   tips:['Steer round the trees and the snowmen. Collect the buttons.','Two players: lean the same way, and press {dodge} together to jump higher. Jump just before a tear in the ground. A crash only slows you down.']}],
 quilt_coats:[
  {goal:'Walk right, along the coats',done:'z_f1',at:[330,366],tips:['Follow the path to the right.']},
  {goal:'Go right, to the open field',done:'z_hollis',at:[720,366],tips:['Follow the path. The save lamp at the start is a good place to stop first.']},
  {goal:'Beat Old Coat Hollis',boss:1,at:null,tips:['Do the small coats dance round him? Beat them first: while they stand, he hardly feels a blow.','Walk round him with the thread until it goes all the way round. He cannot turn, and you can both hit him. When he blows, hold {thread} to stay where you are.','If his scarf catches one of you, the other one holds {thread} and walks away from him until he falls over. Marked places on the ground are about to be hit: {dodge} out of them.']},
  {goal:'Pick up the little coat',at:[1040,410],tips:['It lies in the middle of the field. Stand next to it and press {act}.','Six more coats lie on the ground around it. If you want to read the names in them, do that first. Then pick up the little one.']}]});}
