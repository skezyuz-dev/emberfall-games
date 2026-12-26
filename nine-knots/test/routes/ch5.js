// Chapter 5 route, after test/ch5.js. On the pier the second hero uses the partner AI's own judgement (A.ai), as in test/ch5.js.
{const H=i=>G.heroes[i],has=k=>!!G.save.flags[k],M=()=>CH5.M,D=k=>()=>!!(M().done&&M().done[k])||has('s5_fell');
let edge=[0,0];
const mate=(B,i=1)=>{const p={x:0,y:0,hit:{}};G.A.ai(H(i),H(1-i),p,1/60);B.pads[i]={x:p.x,y:p.y,thread:p.thread?1:0,strike:p.hit.strike?1:0}};
const both=f=>B=>()=>{f(B);if(B.two)mate(B)};
// a leg of the run: skipped when already behind us, or when the end has come
const leg=(x,y)=>({when:()=>H(0).x<x-4&&!has('s5_fell'),solve:B=>B.until(()=>has('s5_fell')||hypot(H(0).x-x,H(0).y-y)<9,both(B=>B.move(0,x,y,4))(B),'leg '+x,20)});
const until=(k,f,lim=40)=>({done:D(k),solve:B=>B.until(D(k),both(f)(B),k,lim)});
const hold=(x,y)=>B=>{const h=H(0);if(h.brace||hypot(x-h.x,y-h.y)<7)B.pads[0]={x:0,y:0,thread:1};else B.move(0,x,y,3)};
const taut=B=>{const h=H(0),o=H(1);B.pads[0]=h.brace||abs(h.x-o.x)>54?{x:0,y:0,thread:1}:{x:h.x<o.x?-1:1,y:0}};
const tiles=(x0,n,from)=>Array.from({length:n},(_,i)=>{const X=x0+i*50,q=CH5.TILES.find(q=>q.x===X&&!q.own);return q?leg(X+10,q.y<200?249:208):null}).filter(Boolean);
ROUTES.ch5={from:'saltwick_return',to:'quilt_gate',areas:{
 saltwick_return:[{go:[196,238],when:()=>!has('s5_cap')},{use:[268,210],done:'s5_wall'},{side:1,done:'s5_tea',when:()=>!has('s5_edge'),solve:async B=>{B.want=()=>1;await B.use(268,210,'s5_tea');B.want=null}},{talk:'kid',when:()=>G.ents.some(e=>e.npc==='kid')&&!has('s5_pim')},{use:[372,250],done:'s5_pim',when:()=>!has('s5_edge')},{go:[440,242],when:()=>!has('s5_edge')},{use:[478,219],done:'s5_seller',side:1},{use:[504,240],done:'s5_tobb',side:1},{go:[590,236],when:()=>!has('s5_edge')},{use:[752,212],side:1,when:()=>!has('s5_edge')},{go:[944,244],when:()=>!has('s5_edge')},{exit:[960,244],when:()=>!has('s5_edge')},{talk:'granny'}],
 saltwick_attic:[{wait:'s5_wool'},{done:'s5_granny',solve:B=>B.until(()=>has('s5_granny'),both(taut)(B),'wool',90)},{wait:'s5_cut'},{use:[308,166],done:'s5_name',side:1},{use:[338,168]}],
 saltwick_pier:[{wait:()=>true},...[[258,246],[352,246],[404,208],[492,208],[526,246],[606,246]].map(p=>leg(...p)),until('g1',B=>B.move(0,672,214,3)),...[[876,206],[974,206],[1022,250],[1112,250],[1160,208],[1252,208]].map(p=>leg(...p)),until('g2',hold(1328,206)),...[[1510,240],[1570,250],[1664,250],[1712,208],[1816,208],[1828,252],[1914,252]].map(p=>leg(...p)),
  until('g3',B=>{const h=H(0),o=H(1),s=G.frame%60<4?1:0;if(h.st==='sling')B.pads[0]={};else if(h.x>2100)B.pads[0]={thread:1,strike:o.st==='brace'?s:0};else if(o.x>2100){if(B.move(0,1986,228,8))B.pads[0]={thread:1,strike:s}}else if((h.brace||hypot(1986-h.x,228-h.y)<9)&&G.thread.len>48)B.pads[0]={x:.9,y:0,thread:1,strike:s};else if(B.move(0,1986,228,6))B.pads[0]={}},60),
  leg(2184,204),{when:()=>H(0).x<2300&&!has('s5_fell'),solve:B=>B.until(()=>H(1).y>232||H(0).x>2300,both(B=>{B.pads[0]={}})(B),'lanes',15)},leg(2892,204),leg(2984,208),...tiles(2990,12),leg(3650,226),until('hg',B=>{if(M().hang>=0)B.pads[0]={thread:1};else B.move(0,3720,226,3)}),leg(3730,208),leg(3800,208),
  until('g4',B=>{const h=H(0),x=4000+M().rx;if(h.brace||hypot(x-h.x,(234-h.y)/3)<7&&h.x>3988)B.pads[0]={thread:1};else B.move(0,x,234,3)},60),...[[4400,250],[4510,250],[4552,206],[4636,206]].map(p=>leg(...p)),...tiles(4680,8),{done:'s5_fell',solve:B=>B.until(()=>has('s5_fell'),both(B=>B.move(0,5200,230,3))(B),'the end of it',20)},
  {done:'s5_stop',solve:B=>B.until(()=>has('s5_stop')&&B.calm(),both(taut)(B),'the quiet',90)},{use:[5730,216],side:1},{exit:[5881,240],when:()=>false},{use:[5881,242]}]}};
if(!AREAS.quilt_gate)ROUTES.ch5.to=null,ROUTES.ch5.end=()=>has('s5_stop')&&!G.busy}
