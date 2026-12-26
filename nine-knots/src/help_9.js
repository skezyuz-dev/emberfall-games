// What to do now, chapter 9. See src/help.js for the fields
{const has=k=>!!G.save.flags[k],H=i=>G.heroes[i],M=()=>CH9.M,near=(h,x,y,r)=>hypot(h.x-x,h.y-y)<r;
const pair=(l,r)=>H(0).x<=H(1).x?[[...l,0],[...r,1]]:[[...l,1],[...r,0]],ends=(l,r,y,d)=>{const[a,b]=H(0).x<=H(1).x?[H(0),H(1)]:[H(1),H(0)];return near(a,l,y,d)&&near(b,r,y,d)};
const cross=(c,goal)=>({goal,done:c.go,teach:1,at:()=>pair([c.a-14,222],[c.b+14,222]),
 steps:[['One of you walks over the plank',()=>(H(0).x-c.a)*(H(1).x-c.a)<0&&max(H(0).x,H(1).x)>c.b],['Stand at the two ends of the plank',()=>ends(c.a-14,c.b+14,222,26)],['Both hold {thread} until all are over',()=>M().c===c.id&&!!M().rail]],
 tips:['The people need something to hold on to. Your thread is the rail.','One stands at the left end of the plank, one at the right end. Walk straight along the middle of the plank.','Both keep {thread} held and stand still. If you let go when a wave comes, the one on the plank runs back.']});
Object.assign(HELP,{
 highwater:[
  {goal:'Walk right, along the pier',done:()=>has('h9_see')||has('h9_x1'),at:[600,222],tips:['Some people are standing further on.']},
  cross(CH9.CROSS[0],'Help the people over the plank'),
  {goal:'Go right, to the last lit lamp',done:()=>has('h9_dark')||has('h9_lamps'),at:[890,222],tips:['It is just past the plank.']},
  {goal:()=>'Light the lamps: '+CH9.lampN()+' of 5',done:'h9_lamps',teach:1,at:()=>{const i=CH9.lampN(),L=CH9.LX;return i<5?pair([L[i],216],[L[i+1],216]):null},
   steps:[['One stands at the last lit lamp',()=>{const x=CH9.LX[CH9.lampN()];return G.heroes.some(h=>near(h,x,216,28))}],['One stands at the dark lamp next to it',()=>{const i=CH9.lampN(),L=CH9.LX;return i<5&&ends(L[i],L[i+1],216,28)}],['Both hold {thread}',()=>M().sp>0]],
   tips:['The flame runs along your thread from a lit lamp to the next dark one.','Both keep {thread} held until the new lamp burns. Then both move one lamp to the right and do it again.']},
  cross(CH9.CROSS[1],'Help the others over the plank'),
  {goal:'Go right, along the pier',done:()=>has('h9_cap')||has('h9_boat'),at:[1950,222],tips:['Walk over the plank and on to the right.']},
  {goal:'Pull the boat up',done:'h9_boat',teach:1,at:()=>pair([CH9.BO.x-20,228],[CH9.BO.x+20,228]),
   steps:[['Both stand above the boat',()=>G.heroes.every(h=>near(h,CH9.BO.x,CH9.BO.y,74))],['Press {thread} on every call, both of you',()=>!!M().b&&M().b.n>0],['Six good pulls',()=>!!M().b&&M().b.n>=6]],
   tips:['The captain calls again and again. Pull once on each call.','Short presses, not one long one: press {thread}, let go, wait for the next call.','Watch the bar at the bottom. The moment it turns gold and is full, both press {thread} once.']},
  {goal:'Go right, along the pier',done:'h9_fight',at:[2490,226],tips:['Keep going to the right.']},
  {goal:'Go right, to the end of the pier',at:[2868,226],tips:['The way out is at the far right.']}],
 highwater_end:[
  {goal:'Walk to the end of the pier',done:'h9_told',at:[782,226],tips:['Keep going right, together.']},
  // how each choice is made, never what it leads to
  {goal:'Choose together',at:null,get tips(){const e=CH9.enough();return['Talk about it first. You choose by where you both stand, while both hold {thread}.','"Let go": far apart, thread tight. "Hold on": right next to each other.'+(e?' "Tie it to everybody": thread round the old post.':''),'Take your places and both keep {thread} held for four seconds, until the red bar is full. Stop sooner and nothing is chosen.'+(e?' For the post, one stands still and the other walks round it.':'')]}}]});}
