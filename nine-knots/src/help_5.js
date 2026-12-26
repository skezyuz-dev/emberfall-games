// What to do now, chapter 5. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>CH5.M,L=()=>H(G.lead),D=k=>!!(M().done&&M().done[k]);
const way=(...p)=>()=>p.find(q=>L().x<q[0]-12)||p[p.length-1],apart=()=>G.thread.len>54,holding=()=>!!(H(0).brace&&H(1).brace);
// on the pier: over once the leader is past x, once gap k is solved, or once the run is at an end
const past=(x,k)=>()=>has('s5_fell')||L().x>x||!!k&&D(k),until=k=>()=>has('s5_fell')||D(k);
// boards that fall: the safe half beside each of them
const safe=(a,b)=>CH5.TILES.filter(q=>!q.own&&q.x>=a&&q.x<b).map(q=>[q.x+10,q.y<200?249:208]);
const sides=(y,x0,x1)=>()=>(H(0).y-y)*(H(1).y-y)<0&&G.heroes.every(h=>h.x>x0&&h.x<x1);
const over=h=>h.x>2100&&h.st!=='sling',raft=h=>h.x>3985+(M().rx||0)&&h.x<4065+(M().rx||0);
const RUN='Boards are missing in places. The arrow shows the half that is still there.';
Object.assign(HELP,{
 saltwick_return:[
  {goal:'Go right, to the captain',done:'s5_cap',at:[200,238],tips:['{move} to walk. The captain is standing on the pier, a little way right.']},
  {goal:'Go right, to the end of the street',done:'s5_edge',at:[944,244],tips:['You can talk to the people you pass: stand close and press {act}.','Keep walking right until the boards end.']},
  {goal:'Talk to Granny Teasel',at:[626,220],tips:['She is standing outside her door, back to the left.','Stand next to her and press {act}.']}],
 saltwick_attic:[
  {goal:"Hold Granny's wool tight",when:()=>!has('s5_granny'),at:null,teach:1,
   steps:[['Walk apart until the thread is long',apart],['Both hold {thread} and stand still',()=>holding()&&apart()]],
   tips:['Granny winds her wool off your thread. She needs it held tight between you.','One goes a few steps left, the other a few steps right. Then both hold {thread} and keep it down until she says stop. You do it twice.']},
  {goal:'Climb out of the window',at:[338,170],tips:['The stairs are gone. The window is on the right.','Walk right, stand under the round window and press {act}.']}],
 saltwick_pier:[
  {goal:()=>(M().hang?'{A}':'{B}')+': hold {thread}!',when:()=>M().hang>=0,done:until('hg'),at:null,teach:1,steps:[['Keep it held down until they are up',()=>!!H(1-M().hang).brace]],tips:['Do not walk. Hold the button down for three seconds and do not let go.']},
  {goal:'Run! Keep going right',done:past(598,'g1'),at:way([258,246],[352,246],[404,208],[492,208],[526,246],[606,246]),tips:['The pier is falling away behind you. Do not stop.',RUN]},
  {goal:'Cut the rope with the thread',done:until('g1'),at:[[650,206,0],[650,254,1]],teach:1,
   steps:[['One above the rope, one below it',sides(230,600,700)],['Let the thread slide over the rope',()=>D('g1')]],
   tips:['A rope holds the bridge up. Your thread is sharp enough to cut it.','It is tied to the short post near the edge. One of you stands just above that post, the other just below it, so the thread lies across it. Nothing happens? Both take two steps left, then walk right again.']},
  {goal:'Over the bridge! Keep right',done:past(1250,'g2'),at:way([876,206],[974,206],[1022,250],[1112,250],[1160,208],[1252,208]),tips:['Something falls from the roofs: stay out of the marked circles.',RUN]},
  {goal:'Let the boat down together',done:until('g2'),at:[[1328,206,0],[1328,254,1]],teach:1,
   steps:[['One above the iron ring, one below it',sides(230,1250,1370)],['Both hold {thread}',holding],['Hold until the boat is down',()=>D('g2')]],
   tips:['The boat hangs on a rope from the iron ring. Lay your thread across the ring and hold its weight.','One stands straight above the ring, the other straight below it. Then both hold {thread} for three seconds without walking. You have time: the end of the pier waits for you.']},
  {goal:'Run! Keep going right',done:past(1900,'g3'),at:way([1510,240],[1570,250],[1664,250],[1712,208],[1816,208],[1840,252],[1914,252]),tips:[RUN]},
  {goal:'Get each other over the gap',done:until('g3'),teach:1,pic:'throw',at:()=>over(H(0))?[[2134,230,0],[1986,228,1]]:over(H(1))?[[1986,228,0],[2134,230,1]]:[1986,228],
   steps:[['One stands at the edge and holds {thread}',()=>G.heroes.some(h=>h.brace&&h.x>1900)||G.heroes.some(over)],['Same player: push right, press {strike}',()=>G.heroes.some(over)],['The one across holds {thread}',()=>G.heroes.some(h=>over(h)&&h.brace)],['Same player: press {strike} to pull',()=>D('g3')]],
   tips:['First one throws the other across. Then the one across pulls the thrower over.','Stand at the edge, a few steps apart. The thrower holds {thread}, pushes right and presses {strike} once.','Now the one on the far side does the same: hold {thread} and press {strike}. The one left behind only has to stand still at the edge.']},
  {goal:'One in each lane, side by side',done:past(2850),teach:1,at:()=>{const x=(L().x<2170?2190:CH5.WEB.find((x,i)=>!(M().web&&M().web[i]>0)))||2890;return[[x,204,0],[x,250,1]]},
   steps:[['One takes the top lane, one the bottom',()=>(H(0).y-228)*(H(1).y-228)<0&&L().x>2150],['Walk right together, keeping level',()=>!!M().web&&M().web.every(w=>w>0)]],
   tips:['Grey webs block both lanes. The thread between you cuts them.','One of you walks above the long hole, one below it. Stay side by side, so that the thread is straight up and down when it meets a web.']},
  {goal:'Run! Keep off the red boards',done:past(3690,'hg'),at:()=>way([2892,204],[2984,208],...safe(2990,3700),[3650,226],[3720,226])(),tips:['Boards with a red edge are about to fall. Walk on the other half.','Follow the arrow: it shows the half that stays up. If you fall you are put back, so keep going.']},
  {goal:'Run! Keep going right',done:past(3940,'g4'),at:way([3800,208],[3960,230]),tips:['Go round the hole on its top side.']},
  {goal:'Ride the loose deck across',done:until('g4'),teach:1,at:()=>[[4000+(M().rx||0),234,0],[4050+(M().rx||0),234,1]],
   steps:[['Both stand on the loose deck',()=>G.heroes.every(raft)],['Both hold {thread} to pull it along',()=>!!M().on],['Keep holding until the far side',()=>D('g4')]],
   tips:['The piece of deck at the edge hangs from a line. It moves when you both pull.','Both step onto it, then both hold {thread}. It stops when one lets go. A circle on the floor? Step out of it, then hold again.']},
  {goal:'Run! Keep going right',done:'s5_fell',at:()=>way([4400,250],[4510,250],[4552,206],[4636,206],...safe(4600,5100),[5180,230])(),tips:['Stay off the boards with a red edge, and out of the circles.',RUN]},
  {goal:'Pull the knots tight together',done:'s5_stop',at:null,teach:1,steps:[['Walk apart until the thread is long',()=>G.thread.len>46],['Both hold {thread} and stand still',()=>holding()&&G.thread.len>46]],
   tips:['Stand a few steps apart, then both hold {thread} for two seconds.']},
  {goal:'Go right and climb down',at:[5881,242],tips:['The ladder is at the far right end. Stand at it and press {act}.']}]});}
