// Scenery that dresses chapter 3's backstage city, fly loft and understage. Ground is baked into paint(); standing things are cached canvases. DRESS3.name; used by ch3.js.
const DRESS3=(()=>{'use strict';
const{sculpt,paint,pick}=COMBAT.art,A=ART3,{VEL,WD,CV,BR,ST,NS}=A,GO=P.gold,ink=P.ink,{shadow,wood,rope}=KIT,memo=(k,f)=>_m['d3_'+k]||(_m['d3_'+k]=f()),ID=(x,y)=>bay(x,y)-.5;
// the part of a ground cloth X0..X1,Y0..Y1 that lies on this tile; f gives a colour, or 0 for the floor below
const cloth=(g,x,y,w,h,X0,Y0,X1,Y1,f)=>{const a=max(x,X0),b=max(y,Y0),c=min(x+w,X1),d=min(y+h,Y1);if(c>a&&d>b)g.drawImage(paint(c-a,d-b,(i,j)=>f(i+a,j+b)),a,b)};
// a worn canvas hem round a cloth, so it reads as painted cloth laid on boards
const hem=(x,y,X0,Y0,X1,Y1)=>{const e=min(x-X0,X1-1-x,y-Y0,Y1-1-y)+(noise(x/5,y/5,3)-.5)*3;return e<0?-1:e<3?1:0};
const pool=(g,x,y,r,c,k=1)=>{g.save();g.globalCompositeOperation='screen';for(const[s,a]of[[1,.16],[.78,.16],[.5,.2]]){g.globalAlpha=a*k*2;disc(g,x,y,r*s,r*s*.5,dither(c,.5))}g.restore()};
const shaft=(g,x,y0,x2,y,r,c,k=1)=>{g.save();g.globalCompositeOperation='screen';g.globalAlpha=.2*k;poly(g,[[x-r*.35,y0],[x+r*.35,y0],[x2+r,y],[x2-r,y]],dither(c,.5));g.restore();pool(g,x2,y,r*1.25,c,k)};
const tape=(g,x0,y0,x1,y1,c)=>{const n=max(abs(x1-x0),abs(y1-y0));for(let i=0;i<n;i++){const u=i/n;if(i%46>2)rect(g,round(lerp(x0,x1,u)),round(lerp(y0,y1,u)),2,2,c)}};
const COB=['#1c1a38','#2c2c54','#40436f','#575e89','#7580a0','#9aa3b4'],GRN=['#1a2438','#24394a','#34574f','#527a57','#86a066'],SEA=['#10183c','#1a2a58','#24477a','#3a7391','#83b6bc'];
const cobble=(x,y)=>{const r=floor(y/9),q=((y%9)+9)%9,sx=x+(r&1)*8,b=floor(sx/16),m=((sx%16)+16)%16;return q===8||m===0||(q===0||q===7)&&(m<3||m>14)?COB[0]:pick(COB,1.3+hash(b,r,4)*1.5+(q<2?.8:0)-(q>5?.5:0)+noise(x/26,y/14,6)*1.1-.4+ID(x,y)*.5)};
const lawn=(x,y)=>pick(GRN,1.3+noise(x/11,y/6,3)*1.6+((floor(x/18)+floor(y/12))&1?.5:0)+ID(x,y)*.6),flower=(x,y)=>{const a=floor(x/14),b=floor(y/10);return hash(a,b,5)>.8&&hypot(x-a*14-7,(y-b*10-5)*1.3)<2.4?[P.rust[4],GO[4],'#d9a0c8'][floor(hash(a,b,6)*3)]:0};
const water=(x,y)=>{const m=(x+floor(y/11)*17)%34,t=y%11-abs(m-17)*.3;return t>4&&t<5.4?SEA[4]:pick(SEA,1.5+noise(x/22,y/9,5)*1.5+(t>5?-.5:.2)+ID(x,y)*.6)};
const rug=(X0,Y0,X1,Y1,R)=>(x,y)=>{const e=min(x-X0,X1-1-x,y-Y0,Y1-1-y);if(e<2)return R[1];if(e<5)return pick(GO,2+noise(x/3,y/3,2)*1.4);const u=((x-X0)%36)-18,v=((y-Y0)%26)-13,d=abs(u)/18+abs(v)/13;return pick(R,1.9+noise(x/7,y/5,4)*.9+(d<.3?1.6:d>.55&&d<.7?.8:0)-((x+y)%4?0:.4)+ID(x,y)*.5)};

/* ---------- things that stand in the streets ---------- */
// lamp posts, each from another play: 0 gas lamp, 1 seaside stripes, 2 crooked
const post=k=>memo('post'+k,()=>layer(30,86,g=>{const X=y=>14+(k===2?round(sin(y*.09)*3):0);for(let y=18;y<82;y++)for(let i=0;i<4;i++)px(g,X(y)+i,y,k===1?(floor((y+i)/6)%2?VEL[4-(i>2?1:0)]:CV[4-(i>2?2:0)]):ST[[2,4,3,1][i]]);rect(g,9,80,14,4,k===1?CV[1]:ST[2]);rect(g,9,80,14,1,k===1?CV[3]:ST[4]);const x=X(18)+1;
 if(k===1){for(const d of[-8,8]){rect(g,x+min(0,d),20,9,2,CV[2]);disc(g,x+d+.5,14,5,5,GO[4]);disc(g,x+d-.5,13,2,2,GO[5]||GO[4])}}else{poly(g,[[x-7,6],[x+8,6],[x+5,20],[x-4,20]],ST[1]);poly(g,[[x-5,8],[x+6,8],[x+4,18],[x-3,18]],GO[4]);rect(g,x-1,9,3,7,GO[5]||GO[4]);poly(g,[[x-9,6],[x+10,6],[x+1,0]],ST[2]);rect(g,x-9,6,19,1,ST[4])}},ink));
// market stalls: 0 wax fruit, 1 paper fish, 2 cloth flowers
const stall=k=>memo('stall'+k,()=>layer(88,72,g=>{const R=[VEL.slice(1),P.teal,P.plum][k];for(const x of[6,78])wood(g,x,14,4,54,P.wood,x);rect(g,8,22,72,24,'#1d1530');for(let i=0;i<3;i++)rect(g,12,28+i*7,64,1,WD[1]);for(let i=0;i<5;i++)wood(g,3,44+i*5,82,5,WD,i+k);rect(g,2,42,84,3,WD[4]);
 for(let i=0;i<27;i++){const x=9+i*2.6,y=40-(i%3)*3;if(k===0)disc(g,x,y,2.6,2.6,[P.rust[4],P.moss[4],GO[3]][floor(i/5)%3]),px(g,x-1,y-1,CV[4]);else if(k===1&&i%3===0){disc(g,x+2,39,5,2,[ST[4],P.teal[4]][i%2]);poly(g,[[x+6,39],[x+9,36],[x+9,42]],ST[3]);px(g,x-1,38,ink)}else if(k===2){rect(g,x,y-4,1,7,P.moss[3]);disc(g,x,y-6,2.4,2.2,[P.rust[4],'#d9a0c8',GO[4],CV[4]][i%4])}}
 for(let i=0;i<8;i++){const C=i%2?CV:R;poly(g,[[8+i*9,3],[17+i*9,3],[14+(i+1)*8.6-6,18],[4+i*10,18]],C[3]);rect(g,4+i*10,17,10,3,C[2]);disc(g,9+i*10,20,4,3,C[2]);rect(g,8+i*9,3,8,1,C[4])}rect(g,24,49,40,11,CV[2]);rect(g,24,49,40,1,CV[4]);text(g,['WAX','PAPER','SILK'][k],44,51,{al:.5,c:VEL[1],ol:null})},ink));
// a scene shifter's trolley: 0 a sea folded up, 1 a small moon and a chair
const trolley=k=>memo('troll'+k,()=>layer(78,58,g=>{if(k)g.drawImage(A.moon(),6,2);else for(let i=0;i<4;i++){g.save();g.beginPath();g.rect(8,8+i*8,62,20);g.clip();g.drawImage(A.wave(i%2),-20-i*9,2+i*8);g.restore()}if(k)g.drawImage(A.seat(),48,14);for(let i=0;i<2;i++)wood(g,3,42+i*4,72,4,WD,i+k);wood(g,1,14,3,32,P.wood,4);for(const x of[14,62]){disc(g,x,52,5,5,ST[1]);disc(g,x,52,3,3,ST[3]);px(g,x,52,ST[5])}},ink));
// washing between two fly ropes; hung from the top of the picture
const washing=()=>memo('wash',()=>layer(300,44,g=>{for(let x=0;x<300;x++)rect(g,x,round(3+sin(x/300*PI)*8),1,1,CV[3]);for(let i=0;i<13;i++){const x=12+i*21+hash(i,2)*8,y=4+sin(x/300*PI)*8,R=[CV,P.teal,P.rust,P.plum,CV,P.gold][i%6],l=11+hash(i,4)*15,w=i%3===1?6:13;for(let j=0;j<l;j++)for(let q=0;q<w;q++)px(g,x+q+round(sin(j*.2+i)*1),y+j,pick(R,2.7-q/w*1.2+(noise(q/2,j/8,i)-.5)*1.2-(i%6===0&&j%5===0?1:0)));if(i%3===0){rect(g,x-4,y+2,4,6,R[2]);rect(g,x+w,y+2,4,6,R[1])}rect(g,x+1,y-1,1,3,WD[4]);rect(g,x+w-2,y-1,1,3,WD[4])}},ink));
const sway=(c,o={})=>(g,X,Y,t)=>{shadow(g,X,Y-1,c.width*.36,3,.45);put(g,c,X-round(c.width/2),Y-c.height+3)};
const S_=(f,x,y,solid,o={})=>({x,y,solid,draw:(g,X,Y,t)=>sway(f())(g,X,Y,t),...o}); // made on first sight, not at load
const Post=(k,x,y)=>S_(()=>post(k),x,y,[-5,-4,10,5]),Stall=(k,x,y)=>S_(()=>stall(k),x,y,[-42,-14,84,15]),Trolley=(k,x,y)=>S_(()=>trolley(k),x,y,[-36,-10,72,12]),glowAt=(x,y,c='#ffc46a',r=72,k=.9)=>({x,y,r,c,k,glow:0});
const row=(q,t)=>q.map(([k,x,y])=>t(k,x,y));

/* ================= the city ================= */
const LAMPS=[[0,92,296],[1,250,404],[0,474,300],[2,772,404],[1,960,404],[2,1010,298],[0,1180,404],[1,1360,404],[0,1444,296],[2,1604,404],[0,1840,164],[1,2030,404],[2,2190,300],[0,2310,404]];
const GEL=[[150,250,120,'#6a7ed8'],[400,250,130,'#d8824a'],[560,470,110,'#58a8a0'],[880,300,130,'#d8824a'],[1130,470,150,'#8a62c8'],[1300,280,110,'#e0a850'],[1420,460,110,'#4a90a8'],[1700,250,140,'#6a7ed8'],[1860,440,160,'#c86a7a'],[2010,300,90,'#e0a850'],[2250,320,130,'#58a8a0']];
const cityPaint=(g,x,y,w,h)=>{
 // the back wall: a far row of roofs, then lit fronts on braces
 if(y<140){for(let i=0;i<34;i++){const X=i*72-30;g.drawImage(A.house((i*3+1)%5),X,-28)}rect(g,x,0,w,116,dither('#1a1638',.5));rect(g,x,0,w,116,'rgba(22,18,52,.45)');[2,0,4,1,3,0,2,3,1,4,0,3,2,1,4,2,0,3].forEach((k,i)=>{const X=24+i*131;g.drawImage(A.house(k,{lit:hash(i,8)>.3}),X,14);line(g,X+104,40,X+122,130,WD[2],2);rect(g,X+112,126,14,4,CV[1])})}
 const C=(...a)=>cloth(g,x,y,w,h,...a);
 C(16,428,620,548,(X,Y)=>{const e=hem(X,Y,16,428,620,548);if(e<0)return 0;if(e)return pick(CV,1.6+noise(X/4,Y/4,2));const p=hypot((X-330)/96,(Y-500)/34);return p<1?water(X,Y):p<1.12?CV[2]:abs(Y-452-sin(X/40)*9)<8?pick(CV,1.7+noise(X/5,Y/4,7)*1.6):flower(X,Y)||lawn(X,Y)});
 C(796,250,1452,420,(X,Y)=>{const d=hypot((X-1130)/2.1,Y-338);return d>150||hem(X,Y,796,250,1452,420)<0?0:abs(d-146)<3||abs(d-70)<2?pick(CV,1.8+noise(X/4,Y/4,2)):d<66?pick((floor(atan2(Y-338,(X-1130)/2.1)*8/PI+16)&1)?P.plum:CV,1+noise(X/6,Y/5,3)*1.3):cobble(X,Y)});
 C(0,314,2360,390,(X,Y)=>{const e=min(Y-314,389-Y)+(noise(X/7,Y/7,3)-.5)*2;return X>796&&X<1452?0:e<3?pick(CV,1.5+noise(X/4,Y/4,2)*1.2):cobble(X,Y)});
 C(1590,420,2050,548,(X,Y)=>{const e=hem(X,Y,1590,420,2050,548);return e<0?0:e?pick(CV,1.6+noise(X/4,Y/4,2)):Y<440?pick(WD,1+(X%9?1:0)+noise(X/3,Y/9,3)*1.2):water(X,Y)});
 C(1590,150,2050,300,(X,Y)=>{const e=hem(X,Y,1590,150,2050,300);return e<0?0:e?CV[1]:(X+Y*2)%60<3?CV[2]:pick(['#241c36','#35294a','#49395c','#5d4b6c'],1+((floor((X+Y*2)/60)+floor((X-Y*2+900)/60))&1)+noise(X/8,Y/5,3)*.8)});
 C(2184,170,2342,540,rug(2184,170,2342,540,VEL));C(262,206,398,262,rug(262,206,398,262,P.plum));
 // tape for the shifters: where each house goes tonight
 for(const[X,Y,c]of[[150,190,'#d8a24a'],[540,220,'#6fb0b0'],[1010,470,'#d8a24a'],[1290,490,'#6fb0b0'],[860,440,'#d47a86']]){tape(g,X-46,Y,X+46,Y,c);tape(g,X-46,Y+24,X+46,Y+24,c);tape(g,X-46,Y,X-46,Y+26,c);tape(g,X+46,Y,X+46,Y+26,c)}
 for(const q of GEL)pool(g,...q);for(const[,X,Y]of LAMPS)pool(g,X,Y+4,52,'#ffc46a',.9)};
const cityFront=(g,cx,cy)=>{const c=washing();for(const[x,y]of[[30,0],[470,-7],[900,-3],[1330,-9],[1790,0],[2230,-6]]){const X=round(x-cx*1.12+60);if(X<W&&X>-300){for(const d of[4,294])rect(g,X+d,0,1,8,CV[2]);put(g,c,X,y-6)}}};
const cityProps=[...row(LAMPS,Post),Stall(0,418,306),Stall(1,884,334),Stall(2,1390,338),Stall(0,1010,536),Trolley(0,1250,528),Trolley(1,166,238),Trolley(0,1960,206),...[[1,60,552],[4,182,556],[0,1330,556]].map(([k,x,y])=>S_(()=>A.house(k,{lit:1}),x,y,[-49,-12,98,14]))];
const cityLights=[...LAMPS.map(([,x,y])=>glowAt(x,y-46,'#ffc46a',58,.85)),glowAt(1860,440,'#ff9a9a',110,.6),glowAt(400,480,'#8fe0d0',110,.6)] /* the other pools are only painted: each light costs time */;

/* ================= the fly loft ================= */
// scenery waiting in the air, far to near: [what, x, foot height above the rail, parallax]
const AIR=[[()=>A.cloud(),60,52,.3],[()=>A.moon(),345,80,.3],[()=>A.house(2,{lit:1}),380,118,.3],[()=>A.cloud(),560,70,.3],[()=>A.tree(1),700,120,.3],[()=>A.cloud(),820,46,.3],[()=>A.house(0,{lit:1}),20,104,.55],[()=>A.tree(0),420,84,.55],[()=>A.house(3),640,120,.55],[()=>A.cloud(),800,64,.55],[()=>A.house(4,{lit:1}),1000,96,.55],[()=>A.moon(),1160,70,.55],[()=>A.house(1,{lit:1}),1290,112,.55]];
const flyBack=(g,cx,cy)=>{for(const[f,x,y,k]of AIR){const c=f(),X=round(x-cx*k+40*k),Y=y+round((60-cy)*k);if(X>W||X<-c.width)continue;for(const d of[.25,.75])rect(g,X+round(c.width*d),0,1,Y-c.height+12,'#5a4a5e');put(g,c,X,Y-c.height);if(k<.5){g.globalAlpha=.55;rect(g,X,max(0,Y-c.height),c.width,c.height,dither('#170a1b',.75));g.globalAlpha=1}}};
const flyPaint=(g,x,y,w,h)=>{const C=(...a)=>cloth(g,x,y,w,h,...a);
 C(0,232,446,312,rug(0,232,446,312,VEL)); // the balcony's own carpet
 // the grid: open slats along the edge, with the stage's light coming up
 C(446,316,1960,344,(X,Y)=>{if(X>552&&X<658||X>1002&&X<1288)return 0;const m=X%18,q=(Y-316)%28;return q<2||q>25||m<5?pick(WD,m===1||q===0?3.6:2+noise(X/4,Y/6,3)):pick(['#0b0713','#1a1230','#4a2f3c','#a8693c'],.4+noise(X/70,1,7)*3.4*(q/28)+ID(X,Y)*.8)});
 for(const[X0,X1]of[[690,990],[1300,1640],[1716,1900]])C(X0,206,X1,222,(X,Y)=>{const q=Y-206;return q<2||q>13?pick(WD,q<1?4:2.4):(X+q)%7<2?CV[2]:pick(CV,.6+noise(X/3,Y/3,2))}); // the rope trough under the pin rails
 for(const[X,Y,r,c]of[[90,270,90,'#d8824a'],[380,260,90,'#e0a850'],[500,280,70,'#6a7ed8'],[800,280,110,'#6a7ed8'],[940,270,80,'#e0a850'],[1420,280,120,'#8a62c8'],[1600,270,80,'#e0a850'],[1840,280,110,'#58a8a0']])pool(g,X,Y,r,c)};
// a wall of belayed ropes with their sandbags; stands on the rail
const ropeWall=()=>memo('rwall',()=>layer(150,150,g=>{for(let i=0;i<15;i++){const x=6+i*10,l=92+hash(i,3)*30;for(let y=0;y<l;y++)rect(g,x,y,2,1,(y+i*2)%6<3?CV[2]:CV[0]);if(i%3===1)g.drawImage(A.sandbag(),x-10,l-22);else{disc(g,x+1,l,4,6,CV[1]);disc(g,x+1,l,2,4,ink)}}wood(g,0,118,150,6,WD,3);wood(g,0,140,150,6,WD,5);for(let i=0;i<15;i++){rect(g,6+i*10,113,2,16,WD[4]);for(let q=0;q<3;q++)rect(g,3+i*10,124+q*3,8,2,CV[3-q%2])}},ink));
const bagHeap=()=>memo('heap',()=>layer(62,48,g=>{for(const[x,y]of[[2,16],[20,17],[38,16],[11,1],[29,2]])g.drawImage(A.sandbag(),x,y)}));
const flyFront=(g,cx,cy)=>{const s=memo('bagD',()=>layer(22,32,g=>{g.drawImage(A.sandbag(),0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(18,10,28,.72)';g.fillRect(0,0,22,32)}));for(let i=0;i<14;i++){const X=round(i*196+hash(i,2)*70-cx*1.3),l=8+round(hash(i,5)*40);if(X>-30&&X<W+30){rect(g,X+10,0,2,l,'#2a1c30');put(g,s,X,l-2)}}};
const flyProps=[...[770,1500,1850].map(x=>({x,y:198,draw:(g,X,Y)=>put(g,ropeWall(),X-75,Y-148)})),S_(bagHeap,960,340,[-28,-10,56,12]),S_(bagHeap,1624,342,[-28,-10,56,12]),S_(()=>A.rack(),110,212,[-36,-8,72,10]),{...S_(()=>A.chandelier(),1880,342),draw:(g,X,Y)=>{shadow(g,X,Y,40,5);put(g,A.chandelier(),X-60,Y-58)},solid:[-50,-8,100,12]},Trolley(1,720,340),S_(()=>A.lamp(),520,206,[-14,-6,28,8])];

/* ================= under the stage ================= */
const cog=(r,f,R)=>memo('cog'+r+'_'+f+R[2],()=>{const s=r*2+8,c=s/2,n=round(r/3.4);return sculpt(s,s,[{m:g=>{const p=[];for(let i=0;i<n*4;i++){const a=(i/4+f/6)/n*TAU,q=i%4<2?r+2:r-3;p.push([c+cos(a)*q,c+sin(a)*q])}poly(g,p,'#fff');g.globalCompositeOperation='destination-out';for(let i=0;i<5;i++){const a=(i/5)*TAU+f/6/n*TAU;disc(g,c+cos(a)*r*.52,c+sin(a)*r*.52,r*.17,r*.17,'#fff')}g.globalCompositeOperation='source-over'},r:R,b:4,f:(x,y)=>{const d=hypot(x-c,y-c);return(abs(d-r*.78)<1.2?-.35:0)+(noise(x/3,y/3,r)-.5)*.3}},{m:g=>disc(g,c,c,r*.2,r*.2,'#fff'),r:GO.slice(0,5),b:3}])});
const IRON=['#1a1826','#34303f','#5b5058','#8a7568','#bd9c78'],Cog=(x,y,r,v,R,py)=>({x,y:py||y,draw:(g,X,Y,t)=>{const c=cog(r,((floor(t*v)%6)+6)%6,R),q=y-(py||y);put(g,c,X-c.width/2|0,Y+q-c.height/2|0)}});
// a winding drum in its frame, rope going up through the roof
const drum=()=>memo('drum',()=>layer(96,64,g=>{for(let y=0;y<34;y++)for(let x=14;x<82;x++){const v=1-abs(y-14)/20;px(g,x,12+y,x<20||x>75?pick(WD,1+v*3.4):pick(CV,v*3.2+(x%4?0:-1.2)+(hash(x>>2,2)-.5)*.6))}for(const x of[4,82]){wood(g,x,8,8,52,P.wood,x);wood(g,x-3,56,14,5,P.wood,3)}wood(g,2,40,92,5,P.wood,4);disc(g,90,29,4,4,GO[3]);rect(g,89,29,3,16,ST[3])},ink));
// left over from old plays
const dragon=()=>memo('dragon',()=>sculpt(110,78,[{m:g=>{disc(g,30,58,28,18,'#fff');poly(g,[[36,46],[52,20],[70,16],[62,42],[50,64]],'#fff')},r:P.moss,b:9,f:(x,y)=>(x+floor(y/5)%2*4)%8<1||y%5===0?-.22:.05},{m:g=>poly(g,[[56,26],[62,10],[80,8],[104,22],[107,31],[84,32],[100,37],[98,42],[72,42]],'#fff'),r:P.moss,b:7,f:(x,y)=>(noise(x/4,y/4,3)-.5)*.3},{m:g=>{poly(g,[[62,12],[52,0],[70,8]],'#fff');poly(g,[[74,9],[70,-1],[82,8]],'#fff');for(let i=0;i<5;i++)poly(g,[[82+i*5,32],[84+i*5,37],[86+i*5,32]],'#fff')},r:CV,b:2},{m:g=>{for(let i=0;i<5;i++)poly(g,[[12+i*10,42-i*5],[17+i*10,28-i*5],[22+i*10,41-i*5]],'#fff')},r:VEL.slice(1),b:3},D_(GO.slice(1),80,18,4,3.4,2),D_([ink,ink],81,18,1.4,2.6,1)]));
const D_=(r,x,y,a,c,b)=>({m:g=>disc(g,x,y,a,c,'#fff'),r,b}),R_=(r,x,y,w,h,b,f)=>({m:g=>rect(g,x,y,w,h,'#fff'),r,b,f});
const throne=()=>memo('throne',()=>sculpt(44,68,[{m:g=>{rect(g,8,10,28,54,'#fff');poly(g,[[8,12],[12,1],[17,9],[22,0],[27,9],[32,1],[36,12]],'#fff')},r:GO.slice(0,5),b:4},R_(VEL.slice(1),12,16,20,22,4,(x,y)=>(x-12)%6===3&&(y-16)%6===3?-.5:0),R_(VEL.slice(1),8,38,28,9,4),{m:g=>{rect(g,3,30,7,34,'#fff');rect(g,34,30,7,34,'#fff')},r:GO.slice(0,5),b:3}]));
const cannon=()=>memo('cannon',()=>sculpt(64,40,[{m:g=>poly(g,[[8,14],[54,4],[60,7],[61,14],[56,17],[12,29],[5,24]],'#fff'),r:IRON,b:7},D_(WD,20,28,10,10,4),D_(GO.slice(0,5),20,28,3,3,2),R_(WD,20,31,30,5,2)]));
const underPaint=(g,x,y,w,h)=>{const C=(...a)=>cloth(g,x,y,w,h,...a);
 // the works along the wall: shafts, belts and pipes between the piers
 if(y<160){for(let i=0;i<9;i++){const X=44+i*190;rect(g,X,18,176,96,'rgba(10,7,20,.5)');for(let q=0;q<5;q++)px(g,X+10+q*40,16,GO[3]);rect(g,X,60,176,5,IRON[1]);rect(g,X,60,176,1,IRON[4]);rect(g,X,64,176,1,ink);for(const d of[34,128])for(let j=0;j<94;j++)rect(g,X+d+(j%5===0?1:0),18+j,3,1,j%10<5?CV[1]:CV[0]);if(i%2){g.drawImage(drum(),X+40,98)}else{rect(g,X+20,104,136,40,WD[0]);for(let q=0;q<3;q++)wood(g,X+18,106+q*13,140,4,WD,q+i);for(let q=0;q<15;q++)rect(g,X+24+q*9,110+(q%3)*13-7,6,6,[P.rust,P.teal,GO,CV,P.plum][q*7%5][2+q%2])}}for(let i=0;i<1720;i+=3)px(g,i,8+round(sin(i/95*PI)**2*5),CV[2])}
 // the chariot rails: slots that wings of scenery once ran in
 for(const Y of[238,322,390])C(560,Y,1720,Y+10,(X,q)=>{const e=q-Y;return e<2?IRON[e?2:4]:e>7?IRON[e>8?1:3]:X%22<2?WD[2]:pick(['#07050f','#120d1e'],noise(X/9,q,2)*2)});for(const X of[640,900,1140,1360,1560])C(X,172,X+9,404,(q,Y)=>{const e=q-X;return e<1?IRON[3]:e>7?IRON[1]:Y%16<2?WD[2]:'#0c0816'});
 C(16,214,226,366,rug(16,214,226,366,['#1a1430','#2b2348','#40345f','#5a4a78','#8878a0']));C(1236,268,1392,312,rug(1236,268,1392,312,VEL));C(1590,248,1704,380,rug(1590,248,1704,380,P.plum));C(712,258,868,316,(X,Y)=>hem(X,Y,712,258,868,316)<0?0:hem(X,Y,712,258,868,316)?CV[1]:water(X,Y));C(920,340,1090,384,(X,Y)=>hem(X,Y,920,340,1090,384)<0?0:flower(X,Y)||lawn(X,Y));
 A.litter(g,x,y,w,h,180,400,33,.35);
 // light through the traps above
 for(const[X,X2,Y,r,c]of[[120,140,290,46,'#ffce80'],[590,610,300,40,'#ffce80'],[800,780,290,50,'#7f9aff'],[960,985,300,44,'#ffb070'],[1130,1120,320,36,'#7f9aff'],[1330,1314,288,56,'#ffce80'],[1540,1530,300,44,'#c08aff']])shaft(g,X,0,X2,Y,r,c,1)};
const underFront=(g,cx,cy)=>{const X=-round(cx*1.25);for(const[x,r,v]of[[180,34,1],[760,42,-1],[1290,36,1],[1900,40,-1]]){const c=memo('cogD'+r,()=>layer(r*2+8,r*2+8,q=>{q.drawImage(cog(r,0,IRON),0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(10,7,20,.75)';q.fillRect(0,0,99,99)}));put(g,c,X+x,H-r*.8+round((160-cy)*.2))}};
const underProps=[Cog(130,146,26,3,IRON),Cog(174,174,17,-4.5,GO.slice(0,5)),Cog(500,140,30,-2.5,IRON),Cog(548,168,18,4,GO.slice(0,5)),Cog(880,148,28,2.5,IRON),Cog(925,174,17,-4,GO.slice(0,5)),Cog(1262,138,24,3,IRON),Cog(1360,150,30,-2.4,IRON),Cog(1408,174,16,4.4,GO.slice(0,5)),Cog(1620,142,28,2.6,IRON),
 S_(drum,180,398,[-44,-10,88,12]),S_(dragon,850,402,[-48,-10,96,12]),S_(throne,610,400,[-18,-10,36,12]),S_(cannon,1140,402,[-28,-10,56,12]),S_(()=>trolley(0),1560,400,[-36,-10,72,12]),S_(()=>A.horse(1),1540,206,[-40,-8,80,10]),S_(()=>A.rack(),60,206,[-36,-8,72,10]),S_(()=>A.trunk(1),1100,196,[-16,-8,32,10])];
const underLights=[glowAt(140,280,'#ffce80',90,.8),glowAt(780,290,'#8fa0ff',110,.8),glowAt(985,300,'#ffb070',90,.7),glowAt(1120,320,'#8fa0ff',80,.7),glowAt(1314,280,'#ffce80',110,.7),glowAt(1530,300,'#c79aff',100,.8),glowAt(850,380,'#ffc070',70,.8)];
return{cityPaint,cityFront,cityProps,cityLights,flyBack,flyPaint,flyFront,flyProps,underPaint,underFront,underProps,underLights}})();
