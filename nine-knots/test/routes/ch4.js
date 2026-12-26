// Chapter 4 route, after the owner's test/ch4.js
{const H=i=>G.heroes[i],has=k=>!!G.save.flags[k],M=()=>CH4.M,CX=c=>CH4.clothX(c),C=()=>G.A.c4;
const at=(x,y,f,lim=200)=>({done:f,solve:B=>B.both([x,y],[x-18,y+6],f,f,lim)}),past=(x,g)=>({...g,when:()=>H(0).x<x});
// one person steers whichever hero they lead; two steer their own
const one=(B,i)=>{if(!B.two)G.lead=i},mv=(B,i,x,y,n=5)=>{one(B,i);if(B.two)B.pads[1-i].x=0;const r=B.move(i,x,y,n);if(!B.two&&i){B.pads[0]=B.pads[1];B.pads[1]={}}return r};
const lane=[192,348],to=async(B,i,x,y=lane[i])=>{await B.until(()=>B.calm()&&hypot(H(i).x-x,H(i).y-y)<13,()=>mv(B,i,x,y,12),'route '+i+' to '+x,30)};
const pull=async(B,i,x,y,f)=>{if(f())return;await to(B,i,x,y);await B.until(()=>f()&&B.calm(),()=>{mv(B,i,x,y);if(G.frame%30<3)B.pads[B.two?i:0].act=1},'pull '+x,15)};
const ride=(r,k)=>B=>{const c=C().rains[r].cloths[k];return B.until(()=>abs(CX(c)-c.a)<2&&H(0).x>c.a-60&&hypot(H(0).x-c.a,H(0).y-300)<70,()=>{const x=k?H(0).x:c.a-90;if(k)hold(B,r,0);else{B.move(0,x,300,5);if(B.two)B.move(1,x-16,310,5)}if(!k&&abs(CX(c)-c.a)<2){B.move(0,c.a,300,5);if(B.two)B.move(1,c.a-14,310,5)}},'cloth',40)},hold=(B,r,k)=>{const c=C().rains[r].cloths[k],x=CX(c);B.move(0,x+5,300,3);if(B.two)B.move(1,x-14,312,3)};
const cross=(r,n,end,f)=>({when:()=>H(0).x<end-30,solve:async B=>{for(let k=0;k<n;k++){const c=C().rains[r].cloths[k];await ride(r,k)(B);await B.until(()=>abs(CX(c)-c.b)<2,()=>hold(B,r,k),'ride',30)}await B.go(end,300)}});
const wheel=(n,y)=>({when:()=>H(0).x<C().wheels[n].x,solve:async B=>{const w=C().wheels[n];await B.both([w.x-34,y],[w.x-48,y],null,'wheel');await B.until(()=>{const[q,u]=CH4.wheelAt(w);return q==='rest'&&u<.1},()=>{},'green',8);await B.go(w.x+44,y,{near:14})}});
const lever=(x,id,on)=>({done:()=>has(id)===on||has('d_g1'),solve:B=>pull(B,0,x,190,()=>has(id)===on)});
const split=async B=>{const go=(i,x,y)=>to(B,i,x,y),p=(i,x,y,f)=>pull(B,i,x,y,()=>has(f)),X=()=>H(0).x;await B.until(()=>has('d_t1')&&B.calm(),()=>{mv(B,0,130,192);if(B.two)B.move(1,130,348)},'start');
 if(X()<560){await go(1,330);await go(0,440);await p(1,440,328,'d_sa');await go(1,600);await go(0,650)}
 if(X()<1100){await p(0,650,186,'d_sb');await go(1,780);await go(0,880);await go(1,970);await go(0,1050);await go(1,1160);await go(0,1160)}
 if(X()<1450){await B.until(()=>has('d_t2')&&B.calm(),()=>{mv(B,0,1160,192);if(B.two)B.move(1,1160,348)},'both');await go(1,1192,376);await go(0,1320);await go(1,1340);await go(1,1340,376);await go(0,1500);await go(1,1470);if(has('d_fen'))await p(1,1476,364,'d_h3');await go(1,1510)}
 if(!has('d_f3'))await B.until(()=>has('d_f3')&&B.calm(),()=>{mv(B,0,1560,192);if(B.two)B.move(1,1560,330)},'the fight',240);
 if(X()<2520){await go(1,max(1700,H(1).x));await go(0,1960);await go(1,2100);await go(0,2100);for(const[f,w,x]of[['d_s3',3,2240],['d_s4',6,2360],['d_s5',5,2480]])if(!has(f)){await go(0,x-34);for(const[id,k,q]of[['d_v1',1,2300],['d_v2',2,2360],['d_v3',4,2420]])await pull(B,1,q,328,()=>has(id)===!!(w&k));await go(1,max(x-100,H(1).x));await go(0,x+30)}}
 if(!has('d_sc'))await go(1,2460);await p(0,2560,188,'d_sc');await B.until(()=>has('d_tug')&&B.calm(),()=>{mv(B,0,2720,192);if(B.two)B.move(1,2720,348)},'rest',60);await B.until(()=>G.area!=='dye_split',()=>{const i=B.two?0:G.lead;mv(B,i,2935,lane[i]);if(B.two)B.move(1,2935,348)},'leave',40)};
const burn=async B=>{const spark=async()=>{for(const on of[0,1,0]){let n=0;await B.until(()=>n++>(on?6:16),()=>{B.pads[0].thread=1;B.pads[0].act=on},'spark')}await B.until(()=>!(H(0).cool>0),()=>{},'ready',4)};
 for(let k=0;k<6&&!has('d_steam');k++)for(const q of C().burners)if(!has('d_steam')&&!(M().lit[q.id]>G.t+1)){await B.both([q.x,q.y+16],[q.x+(q.x<1000?90:-90),q.y+18],null,'burner',15);await spark()}await B.until(()=>has('d_b3')&&B.calm(),()=>{},'gate',10)};
ROUTES.ch4={from:'dye_gate',to:'saltwick_return',areas:{
 dye_gate:[past(1400,at(230,282,'d_in')),past(640,{go:[540,236]}),at(720,244,'d_f1'),past(900,{go:[890,212]}),lever(966,'d_l1',false),lever(1054,'d_l2',true),lever(1146,'d_l3',true),{wait:'d_g1'},{use:[1290,376],done:'d_plum',side:1,when:()=>H(0).x<1420},past(1700,{go:[1700,216]}),...[['Woad',1],['Weld',2],['Woad',3]].map(([talk,k])=>({talk,done:()=>(G.save.flags.d_ww||0)>=k,side:1})),past(2000,{go:[2000,214]}),
  {done:'d_g2',solve:async B=>{if(B.two){await B.both([2062,212],[2062,226],null,'round');await B.both([2062,180],[2202,212],null,'round')}await B.until(()=>has('d_g2')&&B.calm(),()=>{const m=M().pl;B.pads[0].x=B.pads[1].x=0;if(!m.p1)B.move(0,2062,177,3);if(B.two&&!m.p2)B.move(1,2202,177,3)},'plates',30)}},past(2560,{go:[2550,230]}),at(2610,240,'d_f2'),{exit:[2872,270]}],
 dye_yards:[{talk:'Fen',done:'d_fen',side:1},past(500,{go:[470,254]}),at(520,270,'d_y1'),{use:[700,330],done:'d_h1',side:1,when:()=>has('d_fen')},past(860,at(880,300,'d_y2')),cross(0,1,1280),at(1285,300,'d_y3'),{use:[1420,350],done:'d_h2',side:1,when:()=>has('d_fen')},{use:[1400,166],done:'kept_prints',side:1},past(1530,at(1515,262,'d_y4')),wheel(0,262),at(1725,290,'d_y5'),
  at(2320,290,'d_y6'),{exit:[2850,280],lim:120}],
 dye_split:[{solve:split}],
 dye_bridge:[{done:'d_spark',solve:B=>B.until(()=>has('d_spark')&&B.calm(),()=>{mv(B,0,330,192);if(B.two)B.move(1,330,348)},'plates',60)},past(1200,{go:[640,196]}),past(1200,at(775,215,'d_bk')),{done:'d_b3',solve:burn},{talk:'Fen',done:'helped_fen',side:1},at(1520,270,'d_f4'),{...at(1892,262,'d_ww9'),when:()=>(G.save.flags.d_ww||0)>=3},{talk:'Woad',done:'helped_weld',side:1,when:()=>(G.save.flags.d_ww||0)>=3},past(2100,{go:[2100,240]}),{exit:[2550,256]}],
 dye_hall:[{talk:'dyer',side:1,when:()=>!has('d_done')},at(730,270,'d_done',900),{exit:[1550,280],when:()=>!!AREAS.saltwick_return}]},
 end:()=>has('d_done')&&!G.busy&&!AREAS.saltwick_return};
if(!AREAS.saltwick_return)ROUTES.ch4.to=null}
