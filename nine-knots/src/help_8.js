// What to do now, chapter 8. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>CH8.M,wound=id=>G.thread.wraps.some(w=>w.post.id===id),far=(a,b)=>hypot(a.x-b.x,a.y-b.y),LEAD=()=>H(G.lead);
// two places, each for whoever is already on that side
const pair=(l,r)=>H(0).x<=H(1).x?[[...l,0],[...r,1]]:[[...l,1],[...r,0]],apart=(x,m=0)=>(H(0).x-x)*(H(1).x-x)<0&&min(abs(H(0).x-x),abs(H(1).x-x))>m,braced=()=>H(0).brace||H(1).brace;
const THROW=['One of you does the whole throw. The other just stands a few steps behind.','Stand at the very edge, keep {thread} held, push towards the other side and press {strike} once.'];
const throwOver=(goal,done,x,at,way)=>({goal,done:()=>has(done)||apart(x,20)&&!G.heroes.some(h=>h.st==='sling'),at,teach:1,pic:'throw',steps:[['Both stand on the same side, a few steps apart',()=>far(H(0),H(1))>40],['The one at the edge holds {thread}',braced],['Same player: push '+way+', press {strike}',()=>G.heroes.some(h=>h.st==='sling')]],tips:THROW});
const tear=id=>CH8.tears.find(t=>t.id===id),sewn=id=>(M().st||{})[id]||[];
// the next place of a rip that is still open, one of you on each side
const eye=(id,w)=>()=>{const t=tear(id),i=max(0,sewn(id).findIndex(k=>!k)),y=CH8.eyeY(t,i);return pair([t.x-w,y],[t.x+w,y])};
const plates=()=>{const i=(sewn('l8_m3')).findIndex(k=>!k);if(i<0||M().swap)return null;const p=CH8.plate(CH8.hole,i,0),q=CH8.plate(CH8.hole,i,1),d=(h,a)=>hypot(h.x-a[0],h.y-a[1]);return d(H(0),p)+d(H(1),q)<=d(H(0),q)+d(H(1),p)?[[...p,0],[...q,1]]:[[...q,0],[...p,1]]};
const E=()=>TENTH.boss()||{},ent=k=>G.ents.find(e=>e.k===k&&!e.gone&&!e.dead),phase=n=>()=>E().phase===n;
Object.assign(HELP,{
 loom_descent:[
  {goal:'Take the stairs down',done:()=>has('l8_cold')||has('l8_lamps'),at:()=>LEAD().y<230?[460,250]:[400,380],tips:['Go right, then down the stairs to the next floor.']},
  {goal:'Light all three lamps at once',done:'l8_lamps',teach:1,at:()=>wound('lm')?pair([337,456],[463,456]):pair([334,376],[466,376]),
   steps:[['Stand above the lamps, one left, one right',()=>apart(400,40)],['Both walk down: the thread lies over all three',()=>wound('lm')&&min(H(0).y,H(1).y)>444],['One holds {thread} and presses {act}',()=>(M().lit||[]).some(Boolean)]],
   tips:['A spark runs along the thread from one of you to the other. It lights every lamp the thread touches.','Start above the lamps, one on each side. Walk down together until you are just below the two lower lamps.','The thread must touch all three lamps. Then stand still, one of you keeps {thread} held and presses {act}.']},
  {goal:'Go down over the bridge of light',done:()=>has('l8_gap')||has('l8_tread'),at:[400,690],tips:['The bridge starts right below the middle lamp.']},
  {goal:'Throw your partner over the gap',done:'l8_tread',teach:1,at:()=>{const i=G.heroes.findIndex(h=>h.y>820);return i<0?[410,718]:[[472,868,i],[410,718,1-i]]},
   steps:[['One stands at the edge and holds {thread}',()=>braced()||G.heroes.some(h=>h.y>820)],['Same player: push down, press {strike}',()=>G.heroes.some(h=>h.st==='sling'||h.y>820)],['The one who landed steps on the pedal',()=>has('l8_tread')]],
   tips:[THROW[0],'Stand at the lower edge, keep {thread} held, push down and press {strike} once.','The one on the far side then walks onto the wooden pedal on the right. That makes a bridge.']},
  {goal:'Cross the new bridge',done:'l8_f1',at:[440,890],tips:['Both walk down over it.']},
  {goal:'Follow the stairs down',done:'l8_seen',at:()=>{const y=LEAD().y;return y<960?[365,1000]:y<1190?[455,1210]:[300,1360]},tips:['The arrow shows the next stairs.']},
  {goal:'Go right, along the lowest floor',at:[600,1366],tips:['The way out is at the right end.']}],
 loom_causeway:[
  {goal:'Follow the road to the right',done:()=>has('l8_wgap')||has('l8_haul'),at:[1100,236],tips:['Keep going until the road stops.']},
  throwOver('Throw your partner over the gap','l8_haul',1195,[1126,212],'right'),
  {goal:'Pull the road up by its ring',done:'l8_haul',teach:1,at:()=>wound('wring')?pair([1106,262],[1282,262]):[1195,234],
   steps:[['Catch the ring with the thread',()=>wound('wring')],['Both step back until the thread is tight',()=>wound('wring')&&G.thread.taut],['Both hold {thread} together',()=>wound('wring')&&H(0).brace&&H(1).brace]],
   tips:['The iron ring hangs in the middle of the gap. The missing road hangs below it.','One on each side of the gap. Both walk to the top edge of the road, then both walk down it: the thread catches on the ring.','Thread on the ring? Both step away from the gap until it is tight. Then both keep {thread} held until the road is up.']},
  {goal:'Go right, over the raised road',done:'l8_f2',at:[1510,236],tips:['The road holds. Walk on to the right.']},
  {goal:'Go right, to the end of the road',at:[2386,236],tips:['The way out is at the far right.']}],
 loom_floor:[
  {goal:'Go right, across the cloth',done:()=>has('l8_taught')||has('l8_m1'),at:[200,560],tips:['Someone is waiting there.']},
  throwOver('Throw your partner over the rip','l8_m1',492,[452,500],'right'),
  {goal:'Sew the rip together',done:'l8_m1',teach:1,at:eye('l8_m1',52),
   steps:[['One of you on each side of the rip',()=>apart(492,20)],['Walk along it side by side',()=>sewn('l8_m1').some(Boolean)],['Sew it from top to bottom',()=>false]],
   tips:['The thread sews by itself wherever it crosses the rip.','Stay level with each other and walk along the whole rip, all the way up and all the way down.','The arrows show the next open place. One stands left of it, one right of it.']},
  {goal:'Go right, over the sewn cloth',done:'l8_f3',at:[740,570],tips:['The rip is closed. You can walk over it.']},
  {goal:'Go right, to the next rip',done:()=>has('l8_c2')||has('l8_m2'),at:[1240,560],tips:['It is at the right end of this cloth.']},
  throwOver('Throw your partner over the rip','l8_m2',1318,[1278,520],'right'),
  {goal:'Warm the thread, then sew the rip',done:'l8_m2',teach:1,at:eye('l8_m2',56),
   steps:[['One holds {thread} and presses {act}',()=>M().hot>0],['While it glows, walk along the rip',()=>sewn('l8_m2').some(Boolean)],['Sew it from top to bottom',()=>false]],
   tips:['This rip is ice cold. Only a warm thread can sew it.','A spark warms the thread for nine seconds. Stand still, keep {thread} held and press {act}.','Let go again and both walk along the rip while the thread glows. When the glow is gone, send another spark and go on.']},
  {goal:'Go right, to the round hole',done:()=>has('l8_c3')||has('l8_m3'),at:[1400,600],tips:['It is just past the rip you sewed.']},
  {goal:'Swap places across the hole',done:'l8_m3',teach:1,at:plates,
   steps:[['Stand on two plates that face each other',()=>M().ready>0||M().swap>0],['One holds {thread} and presses {dodge}',()=>M().swap>0||sewn('l8_m3').some(Boolean)],['Do this for all three pairs',()=>false]],
   tips:['Every plate has a twin straight across the hole. Twins have the same number of dots.','Each of you stands on one of the two twins. They shine gold when you both stand right.','Then one of you keeps {thread} held and presses {dodge}. You fly past each other. Do it once for each of the three pairs.']},
  {goal:()=>LEAD().y>345?'Go up, past the closed hole':'Go left, along the upper cloth',done:'l8_ready',at:()=>LEAD().y>345?[LEAD().x<1420||LEAD().y<430?1480:1640,LEAD().y<430?330:420]:[690,240],tips:['The threads that hung across the way up are gone.','Go up to the upper cloth, then all the way to the left.']},
  {goal:'Go left, to the edge of the cloth',at:[540,200],tips:['The way out is at the far left.']}],
 loom_arena:[
  {boss:1,when:phase(1),goal:()=>ent('tn_face')?'Hit the big face':'Get past the waves',at:()=>{const f=ent('tn_face');return f?[f.x,f.y]:null},
   tips:['{dodge} rolls through a wave. If the wave has a gap, just stand in the gap.','Or one holds {thread} and presses {strike} when the wave is close: the throw keeps you both safe.','After the waves a big face comes down. Run to it at once and press {strike} again and again until it leaves.']},
  {boss:1,when:phase(2),teach:1,goal:()=>(ent('tn_shade')||{}).cut>0?'Hit the shadows now':'Cut the black thread',at:null,
   steps:[['Stand far apart so your thread is tight',()=>G.thread.taut],['Run so that it crosses the black thread',()=>(ent('tn_shade')||{}).cut>0]],
   tips:['The two shadows are tied together, just like you. Cut their thread and they stand helpless.','One runs past the left of the black thread, one past the right, so your tight thread goes straight across it.','When it says Cut, run to the shadows and press {strike} as often as you can. Roll out of marked places with {dodge}.']},
  {boss:1,when:phase(3),goal:'Find each other in the dark',at:null,
   tips:['Hold {thread}: a red light runs along it to your real partner.','The other figures are not real. Keep away from them.','Hold {thread} for a moment, see where the red light goes, let go and walk there. Go on until you touch each other.']},
  {boss:1,when:phase(4),teach:1,goal:()=>E().gust?'Hold on to each other':'Stay together, wait for the wind',at:null,
   steps:[['Stand close together',()=>far(H(0),H(1))<=E().need],['Wind? Both hold {thread}',()=>!!E().on]],
   tips:['You cannot hit anything now. Roll away from waves and marked places with {dodge}.','When the wind pulls at you, walk to each other and both hold {thread} until the red bar is full.','Each time you must stand closer than before. Best is right next to each other, both holding {thread}.']},
  {goal:'Take the way out at the bottom',when:()=>has('l8_done'),at:[360,364],tips:['Walk down from the middle of the cloth.']}]});}
