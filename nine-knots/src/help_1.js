// What to do now, chapter 1. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>CH1.M,wound=id=>G.thread.wraps.some(w=>w.post.id===id),far=(a,b)=>hypot(a.x-b.x,a.y-b.y);
Object.assign(HELP,{
 ch1_low:[
  {goal:'Walk right, along the sand',done:'l_moved',at:[400,250],tips:['{move} to walk. You are tied together, so stay close.']},
  {goal:'Follow the sand to the crack',done:()=>M().log>0||has('l_bridge'),at:[640,272],tips:['Keep going right until the ground splits.']},
  {goal:'Pull the bridge across the crack',done:'l_bridge',at:()=>[[676,276,0],[796,276,1]],teach:1,pic:'loop',steps:[['Bend the thread round the near post',()=>wound('b1')],['Bend it round the far post too',()=>wound('b2')]],
   tips:['One of you walks across the sunken beam. The other stays here.','Both walk up past the top of the posts, one on each side of the crack, so the thread hangs above them.','Then both walk down again. The thread catches on both posts. Keep walking down until the planks slide over.']},
  {goal:'Cross the bridge and go right',done:()=>H(0).x>1130||has('l_haul'),at:[1150,280],tips:['The bridge holds. Walk over it and keep going right.']},
  {goal:'Move the boat off the road',done:'l_haul',at:()=>{const p=G.posts.find(p=>p.id==='ring');return p?[p.x,p.y]:null},teach:1,pic:'loop',steps:[['Loop the thread round the iron ring',()=>wound('ring')],['Both walk left until the thread is tight',()=>wound('ring')&&G.thread.taut],['Both hold {thread} to pull',()=>H(0).brace&&H(1).brace&&wound('ring')]],
   tips:['The ring is on the left end of the boat. One of you stands still on the left of it.','The other walks right past the top of the ring, down behind it, and back to the left underneath.','With the thread round the ring, walk left until it is tight and both hold {thread}. When it goes slack, let go, step back and hold again.']},
  {goal:'Run! Keep going right',when:()=>!!M().fray,at:[2410,280],tips:['Stay on the same side of every post, or the thread will catch.','Caught? Both keep pulling the same way for a second and it slips off.']},
  {goal:'Go right, past the wrecks',at:[2410,290],tips:['The way out is at the far right.']}],
 ch1_wrecks:[
  {goal:'Follow the sand to the right',done:()=>has('w_rift')||has('w_plank'),at:()=>has('w_f2')?[1070,272]:has('w_f1')?[790,272]:[370,272],tips:['Something is lying in the sand further on.']},
  {goal:'Throw your partner over the gap',done:'w_plank',at:()=>H(1).x>1200||H(0).x>1200?(H(0).x>1200?[[1106,272,1],[1236,276,0]]:[[1106,272,0],[1236,276,1]]):[1106,272],teach:1,pic:'throw',steps:[['Stand a few steps apart',()=>far(H(0),H(1))>40],['One of you holds {thread}, facing the gap',()=>H(0).brace||H(1).brace],['Same player: push right and press {strike}',()=>G.heroes.some(h=>h.st==='sling'||h.x>1200)],['The one who landed turns the wheel there',()=>has('w_plank')]],
   tips:['One player does all of the throwing. The other one just stands still, a few steps behind.','Keep {thread} held down, push {move} the way you want to throw, and tap {strike} once.','The thrower stands right at the edge of the gap. Hold the thread, push right, press Strike. Then the one on the far side walks to the wheel.']},
  {goal:'Follow the light',done:'w_camp',at:[1830,284],tips:['There is a fire further to the right.']},
  {goal:'Go right, to the long ladder',at:[2150,272],tips:['The way out is at the far right.']}],
 ch1_climb:[
  {goal:'Hold on!',when:()=>!!M().hung&&!has('k_rung'),done:'k_rung',at:null,steps:[['The one above holds {thread}',()=>!!M().hang&&!!G.heroes[1-M().hang.i].brace]],teach:1,tips:['Keep the button held down until your partner is back up.']},
  {goal:'Climb the ladders to the top',at:()=>{const y=min(H(0).y,H(1).y),x=max(H(0).y,H(1).y);const L=[[105,1040],[105,860],[371,800],[371,630],[105,590],[105,420],[371,370],[371,200],[240,30]];return L.find(p=>p[1]<H(G.lead).y-14)||[240,30]},tips:['Walk into a ladder and push up.','The ladders are on the left and right in turn. The arrow shows the next one.']}],
 ch1_walk:[
  {goal:'Look around the town',when:()=>!has('granny_done'),done:'granny_in',at:[650,234],tips:['Walk right along the pier. Somebody is sitting on a bench.','Talk to the old woman on the bench. {act} talks when you stand close.']},
  {goal:'Go in after Granny Teasel',when:()=>!has('granny_done'),at:[614,162],tips:['Stand at her door and press {act}.']},
  {goal:'Talk to the captain at the gate',when:()=>!has('knot1'),done:'gate',at:[872,238],tips:['Go right along the pier to the big gate.','Both of you walk up to the captain.']},
  {goal:'Swing the boat onto the dock',when:()=>!has('knot1'),done:'t_crane',at:[985,240],teach:1,steps:[['Stand on opposite sides of the wheel',()=>{const[a,b]=G.heroes;return far(a,CH1.crane)<52&&far(b,CH1.crane)<52&&(a.x-985)*(b.x-985)+(a.y-228)*(b.y-228)*2<0}],['Both walk round it the same way',()=>abs(M().crv||0)>.05],['Stop when the boat hangs over the dock',()=>has('t_crane')]],
   tips:['The big wheel turns the crane. It needs both of you pushing.','One stands left of the wheel, one right of it. Then both walk round it in the same direction, like the hands of a clock.','Watch the boat on its rope. When it is over the dock, let go and stand still for a second.']},
  {goal:'Take the hatch down to the lamps',when:()=>!has('knot1'),at:[1062,220],tips:['The hatch is at the right end of the pier. Stand on it and press {act}.']},
  {goal:'Go back to the captain below',at:[1062,220],tips:['Take the hatch at the right end of the pier.']}],
 ch1_attic:[{goal:'Look round the room, then go down',at:[70,206],tips:['When you have seen enough, stand at the stairs on the left and press {act}.']}],
 ch1_under:[
  {goal:()=>'Light the lamps: '+CH1.UL.filter(l=>has(l.id)).length+' of '+CH1.UL.length,when:()=>!has('u_open')&&!has('knot1'),done:'u_open',teach:1,
   at:()=>{const L=H(G.lead),d=q=>far(q,L);if(!(M().live>0)){const f=[{x:180,y:226},...CH1.UL.filter(u=>has(u.id)&&!u.far)].sort((a,b)=>d(a)-d(b))[0];return[f.x,f.y]}const l=CH1.UL.filter(l=>!has(l.id)).sort((a,b)=>d(a)-d(b))[0];return l?l.far?[[l.far[0],l.y,0],[l.far[1],l.y,1]]:[l.x,l.y]:null},
   steps:[['Touch the thread to a flame: it catches',()=>M().live>0],['Carry the burning thread to a dark lamp',()=>false]],
   tips:['Stand on either side of a fire or a lit lamp, so the thread lies across it.','Walk side by side with a dark lamp between you. Water dripping from above puts the thread out.','A lamp across the hole: one of you on each side of the hole, so the thread reaches over it. If the thread goes out, any lit lamp will light it again.']},
  {goal:'Go right, through the gate',at:[1480,220],tips:['The gate is open. It is at the far right.']}],
 ch1_arena:[
  {goal:'Beat the Wreck-Singer',boss:1,done:'singer_dead',at:null,tips:['Watch the ground: the marked places are about to be hit. {dodge} rolls out of them.','Stand far apart so the thread is tight and let it run into you both. It falls, and then you can hit it.','When the cord at the bottom is full, both hold {thread} and one of you presses {strike}.']},
  {goal:'Talk to the captain',done:'a_send',at:[540,298],tips:['Stand next to them and press {act}.']},
  {goal:'Go right, to the Orchard',at:[710,300],tips:['The way out is at the far right.']}]});}
