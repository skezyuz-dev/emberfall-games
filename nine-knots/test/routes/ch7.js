// Chapter 7 route, after test/ch7.js. Inside the flashbacks both heroes play by CH7.auto, the same judgement the partner of one player uses.
{const H=i=>G.heroes[i],has=k=>!!G.save.flags[k],pad=(B,i)=>{const p={x:0,y:0,hit:{}};CH7.auto(H(B.two?i:G.lead),p);B.pads[i]={x:p.x,y:p.y,thread:p.thread?1:0,strike:p.hit.strike?1:0,dodge:p.hit.dodge?1:0,act:p.hit.act||p.act?1:0}},both=B=>()=>{pad(B,0);if(B.two)pad(B,1)};
const wreck=n=>({use:[CH7.WR[n-1].x,214],when:()=>!has('s7_a'+n)}),mem=id=>[{lim:200,solve:B=>B.until(()=>G.area!==id,both(B),id,200)}];
const hold=(B,i,x,y)=>{if(H(i).brace&&hypot(H(i).x-x,H(i).y-y)<14||B.move(i,x,y,i?13:6))B.pads[i]={x:0,y:0,thread:1}};
// round the old post, then both hold
const round=(x,y)=>async B=>{await B.go(x-24,y+22);for(const[a,b]of[[24,24],[28,0],[22,-22],[-14,-22]])await B.until(()=>hypot(H(0).x-x-a,H(0).y-y-b)<9,()=>{B.pads[1]={x:0,y:0};B.move(0,x+a,y+b,5)},'round the post',15);await B.until(()=>has('s7_thimble'),()=>{B.pads[0]={x:0,y:0,thread:1};if(B.two)B.pads[1]={x:0,y:0,thread:1}},'thimble',20)};
const mems={};for(let n=1;n<9;n++)mems['mem_'+n]=mem('mem_'+n);mems.mem_door=mem('mem_door');
ROUTES.ch7={from:'longsea_gate',to:'loom_descent',areas:{...mems,
 longsea_gate:[wreck(1),wreck(2),{exit:[2690,240]}],longsea_wrecks:[wreck(3),wreck(4),{exit:[3190,240]}],
 longsea_deep:[wreck(5),wreck(6),{done:'s7_thimble',side:1,solve:round(2880,196)},{exit:[3090,240]}],
 longsea_fire:[wreck(7),wreck(8),{go:[CH7.FX-150,CH7.FY+50],when:()=>!has('s7_fire')},{done:'s7_fire',lim:120,solve:async B=>{await B.until(()=>CH7.M.pick&&!G.busy,null,'fire talk',90);const s=CH7.spot(1,CH7.KEEP().length);await B.until(()=>has('s7_fire'),()=>{hold(B,0,s[0]+8,s[1]+3);if(B.two)hold(B,1,s[0]-12,s[1]+3)},'choosing',60)}},{exit:[2690,240]}]}}}
