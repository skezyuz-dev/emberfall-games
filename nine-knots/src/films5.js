// Films of chapter 5: FILMS.saltwick_ladder, FILMS.granny, FILMS.pier_falls. Drawn with CINE; see the notes at the top of cine.js.
(()=>{
'use strict';
const{B,Buf,Strand,sp,C,R,mix,tn,by,face,actor,hand,film,on2,talk,still:S_,sky,moon,mist,house,fray,undo,streaks,motes,lamp,tone,cord,light,SKY,FOG,WD,DRK,RUST,TEAL,GOLD,PLUM,NAVY,KIT,bind,knot}=CINE;
const CR=R('4a3a50 8a7078 c0a294 e6d0b0 fff6e2'),AMB={side:-1,c:'#ffc070',k:.8,shade:'#2a1838',a:.12},COLD={side:1,c:'#a9c0dc',k:.7,shade:'#141a40',a:.26};
const yarn=(b,p,w=1.1)=>{new Strand(p,()=>w+.8,8).strip(b,-1,1,0,1,CR[0]);new Strand(p,()=>w,8).strip(b,-1,1,0,1,CR[3]);new Strand(p,()=>w,8).strip(b,-.8,0,0,1,CR[4])};
// a hand whose sleeve runs on past the edge of the picture, so that no arm ends inside it
const armed=(b,who,pose,o)=>{const K=KIT(who,o),c=K.coat,h=hand(b,who,pose,o);b.at(o.x,o.y,(o.s||1)*(K.child?.78:1),o.r||0,o.flip?-1:1,()=>{b.ID=6;const e=(a,z)=>b.fill([[-76,-12.5+a],[-620,286+a],[-620,404-a],[-76,49-a]],z);e(-1,c[0]);e(0,(u,v,X,Y)=>{const k=(-76-u)/544;return tn(c,.8-.64*(v+12.5-k*298.5)/(61.5+k*56.5)+.2*(noise(u*.05,v*.05,3)-.5),X,Y)})});return h};
// both heroes' hands with the red thread wound round each wrist and hanging between: h and n as for hand(), sag = how low it hangs
const wr=(o,u=2,v=20)=>{const f=o.flip?-1:1,s=(o.s||1)*(o.age==='child'?.78:1),c=cos(o.r||0),q=sin(o.r||0);return[o.x+(u*f*c-v*q)*s,o.y+(u*f*q+v*c)*s]};
const two=CINE.two=(b,t,h,n,sag=20,o={})=>{for(const[w,q]of[['rowan',h],['wren',n]]){(o.plain?hand:armed)(b,w,q.pose||'rest',{t,...q});bind(b,q.age==='child'?{...q,s:q.s*.78}:q,t)}const p=wr(h),q=wr(n);return cord(b,[p,[(p[0]*2+q[0])/3,lerp(p[1],q[1],.33)+sag],[(p[0]+q[0]*2)/3,lerp(p[1],q[1],.67)+sag+sin(t*1.6)*2],q],o.w||2.1,t,o)};CINE.armed=armed;
const wool=(b,x,y,r,a=0)=>{b.ell(x,y,r+1,r+1,CR[0]);b.ell(x,y,r,r,(u,v,X,Y)=>{const p=u*cos(a)+v*sin(a)-x*cos(a)-y*sin(a),q=v*cos(a)-u*sin(a)-y*cos(a)+x*sin(a);return tn(CR,.8-((u-x)*.5+(v-y))/r*.3-(abs(((p+q*(p>0?.8:-.5)+99)%3.2))<1?.3:0),X,Y)})};
const needle=(b,x,y,r)=>b.at(x,y,1.55,r,1,()=>{b.tube([[-17,0],[16,0]],1.7,.4,C('#1c1a34'),2);b.tube([[-16,0],[15,0]],1.1,.2,C('#d6dcea'),2);b.ln(-14,0,-11,0,C('#1c1a34'))});
const steam=(b,x,y,t,n=5,a=.6)=>{for(let i=0;i<n;i++){const u=(t*.22+i/n)%1,X=x+sin(u*6+i*2+t*.6)*7*u+(i-n/2)*4,Y=y-u*62;b.px((q,w,c)=>{const d=1-((q-X)/(4+u*9))**2-((w-Y)/(8+u*8))**2;return d>0&&d*(1-u)*a>by(q,w)*.8+.08?mix(c,CR[4],.3):0},X-15,Y-18,X+16,Y+18)}};
const buf=fn=>{const f=B(),q=new Buf(W,H);fn(f);q.d.set(f.d);f.clear();return q}; // what is in the picture now, kept as a sprite so it can come undone

/* ---- 1. the ladder ---- */
function rungs(g,t,D){const b=B(),T=on2(t),k=t*1.05,st=floor(k),f=ease(clamp((k-st)*1.7)),scr=(st+f)*46;
 b.spr(S_('f5lad',b=>{sky(b,320,{mx:372,my:96,mr:30,stars:150,seed:5});moon(b,372,96,30);return b},W,340),0,-20);
 b.px((x,y,c)=>y>196?tn(SKY,.36+(noise(x*.02+t*.2,y*.11,8)-.5)*.34+.4*Math.exp(-Math.pow((x-372)/40,2)),x,y,.8):0);mist(b,168,214,t,.9,FOG[3],2,5);
 for(const X of[126,322])b.fill([[X-11,-4],[X+11,-4],[X+11,274],[X-11,274]],(u,v,x,y)=>tn(WD,.66-(u-X)*.016+(noise(u*.4,(v-scr)*.03,3)-.5)*.4,x,y));
 for(let i=-2;i<8;i++){const y=((i*46+scr)%368+368)%368-46;b.fill([[118,y-7],[330,y-7],[330,y+7],[118,y+7]],(u,v,x,Y)=>tn(WD,.74-(v-y)*.034+(noise(u*.05,v*.4+i,4)-.5)*.3,x,Y));b.ln(118,y+7,330,y+7,WD[0]);for(const X of[126,322])for(let j=0;j<3;j++)b.ln(X-13,y-6+j*5,X+13,y-3+j*5,CR[1])}
 const y0=94,odd=st%2,ha=odd?46*f:46-46*f,hb=odd?46-46*f:46*f;
 two(b,T,{pose:'grip',x:184,y:y0+ha-10*sin(f*PI)*(1-odd),s:.92,r:-1.18},{pose:'grip',x:268,y:y0+46+hb-10*sin(f*PI)*odd,s:.86,r:-1.24},26,{w:1.9});
 // his other elbow, crooked round the handle
 {const c=KIT('rowan').coat,q=sin(t*4)*3;b.ID=6;b.tube([[-40,78+q],[30,86+q],[64,102+q],[26,120+q],[-40,138+q]],23,21,c[0],6);b.tube([[-40,78+q],[30,86+q],[64,102+q],[26,120+q],[-40,138+q]],22,20,(u,v,X,Y)=>tn(c,.7-(v-70-q)*.007+.2*(noise(u*.05,v*.05,3)-.5),X,Y),6);b.curve([[20,92+q],[44,102+q],[22,112+q]],c[0])}
 // the bucket, hung from an elbow, with six onions in it
 b.at(62,158+sin(t*4)*3,1.15,sin(t*3.1)*.09,1,()=>{b.curve([[-30,-8],[-18,-58],[18,-58],[30,-8]],CR[1],8);[[-16,-14],[0,-18],[16,-13],[-7,-10],[9,-9]].forEach(([x,y],i)=>{b.ell(x,y,11,10,GOLD[0]);b.ell(x,y,10,9,(u,v,X,Y)=>tn(GOLD,.78-(u-x)*.04-(v-y)*.03-(abs(sin((u-x)*.7))<.2?.15:0),X,Y));b.tube([[x,y-8],[x+2,y-15]],1.4,.6,CR[2],2)});b.fill([[-31,-9],[31,-9],[24,36],[-24,36]],(u,v,X,Y)=>tn(TEAL,.72-(u+10)*.012-(abs(v-22)<1.4?.25:0)+(noise(u*.1,v*.1,2)-.5)*.16,X,Y));b.box(-33,-12,66,5,GOLD[2]);b.box(-33,-12,66,1,GOLD[4])});
 light(b,[6],AMB);b.put(g)}
const roofs=[PLUM,TEAL,RUST,NAVY,GOLD];
const deck=(b,x,y,w,sd)=>{for(let i=10;i<w;i+=34)b.fill([[x+i-3,y],[x+i+3,y],[x+i+3,360],[x+i-3,360]],(u,v,X,Y)=>tn(WD,.4-(u-x-i)*.05-(v-y)*.002,X,Y));b.fill([[x,y],[x+w,y],[x+w,y+9],[x,y+9]],(u,v,X,Y)=>tn(WD,.74-(v-y)*.06-((((u%11)+11)%11)<1?.3:0)+(hash(floor(u/11),sd)-.5)*.2,X,Y));b.ln(x,y+9,x+w,y+9,WD[0])};
// the town from the top rung. Three rows of lamps, as before; then you count the roofs
const townB=()=>S_('f5town',b=>{const ROW=[[84,[[60,46,34,0],[196,40,38,1],[318,44,30,3]]],[150,[[24,52,40,2],[96,44,34,4],[300,50,42,0],[430,44,34,1]]],[222,[[52,60,46,1],[250,58,48,2],[326,48,40,3]]]];
 ROW.forEach(([y,hs],r)=>{deck(b,10+r*6,y,500-r*14,r+2);hs.forEach(([x,w,h,c],i)=>house(b,x,y,w,h,0,roofs[c],i+r*7+2));
  // the clean places: pale boards the shape of a floor
  [[118,60],[254,40],[380,70],[160,110],[370,40],[130,96],[396,74]].slice(r*2,r*2+2+(r===2)).forEach(([x,w])=>{b.box(x,y,w,2,CR[2]);b.box(x,y,1,8,CR[3]);b.box(x+w,y,1,8,CR[3])})});
 b.ln(368,204,421,196,CR[1]);[[376,TEAL],[390,RUST],[404,GOLD]].forEach(([x,r])=>b.box(x,203,8,11,r[3]));b.box(420,195,2,2,CR[4]);
 b.rim([1],1,0,SKY[7],.35);return b},540,360);
function town(g,t,D){const b=B(),e=ease(t/D);b.spr(S_('f5sky',b=>{sky(b,340,{mx:398,my:62,mr:34,stars:240,seed:14});moon(b,398,62,34);for(let i=0;i<26;i++){const x=i*24+hash(i,1)*10,h=14+hash(i,2)*20;b.box(x,196-h,18,h+140,SKY[3]);if(hash(i,3)>.6)b.box(x+6,204-h,3,4,GOLD[2])}return b},600,360),round(-20-e*12),-16);mist(b,120,196,t,.8,FOG[3],3,6);
 b.spr(townB(),round(-6-e*26),round(8-e*10));for(const[x,y]of[[88,80],[216,72],[58,140],[330,138],[86,204],[284,202]])lamp(b,round(x-6-e*26),y,34,C('#ff9a3c'),.5+.06*sin(t*3+x));
 for(const[x,y]of[[78,30],[62,84],[270,136]])for(let i=0;i<5;i++){const u=(t*.16+i/5)%1;b.ell(x-6-e*26+u*14+sin(u*7+i)*3,y-u*24,2+u*4,1.6+u*3,(q,w,X,Y)=>by(X,Y)<.6-u*.6?FOG[3]:0)}
 mist(b,196,270,t+4,1.1,FOG[4],9,8);b.put(g)}
function proud(g,t,D){const b=B(),T=on2(t);b.spr(S_('f5sky',()=>0,600,360),-90,-60);b.px((x,y,c)=>mix(c,SKY[3],.35));mist(b,150,260,t,1,FOG[3],4,5);
 face(b,'wren',{x:334,y:126+sin(t*2)*1.2,s:1.12,t:T,flip:true,mood:t<1.9?'smirk':'calm',talk:talk(t,.35,1.5,4),gaze:t<1.9?[.5,0]:[.7,-.4],wind:.35,light:{...AMB,side:1}});
 face(b,'rowan',{x:150,y:128+sin(t*2+1)*1.2,s:1.12,t:T,mood:t<2.1?'smile':'worried',open:1,gaze:t<1?[.6,0]:[.6,-.5],wind:.4,light:AMB});
 b.fill([[-4,198],[484,198],[484,250],[-4,250]],(u,v,X,Y)=>tn(WD,.74-(v-198)*.018+(noise(u*.05,v*.4,4)-.5)*.3,X,Y));b.ln(0,198,480,198,WD[5]||WD[4]);two(b,T,{x:190,y:208,s:.72,r:-.5,curl:.2},{x:292,y:208,s:.68,r:.5,flip:1,curl:.2},9,{w:1.7});light(b,[6],AMB);b.put(g)}
FILMS.saltwick_ladder=film({fade:[.5,.4],shots:[[4,rungs],[4.6,town,{in:'wipe'}],[3.4,proud]],subs:[[.9,2.2,'wren','Mind the onions.'],[2.5,3.7,'rowan','I am minding the onions.'],[5.9,7.4,'rowan','It looks smaller.'],[8.95,10.3,'wren','We got bigger.']],cues:[[0,'music','saltwick'],[.2,'sfx','grab'],[1.15,'sfx','grab'],[2.1,'sfx','grab'],[3.05,'sfx','grab'],[4.2,'sfx','bellBuoy']]});
FILMS.saltwick_ladder.title='Up the ladder again';

/* ---- 2. Granny Teasel mends an elbow ---- */
const warm=()=>S_('f5warm',b=>{b.px((x,y)=>{const d=hypot((x-70)/190,(y-40)/150);return tn(WD,.62-d*.42+(noise(x*.012,y*.05,4)-.5)*.16,x,y,.8)});for(let i=0;i<9;i++){const x=250+i*28,y=36+(i%3)*22;b.ell(x,y,8,9,(u,v,X,Y)=>by(X,Y)<.5?[TEAL,PLUM,GOLD,RUST][i%4][2]:0)}return b},W,H);
// the arm on Granny's knee: upper arm from the left, the worn elbow in the middle, then the forearm and the hand with the red thread round its wrist
const HO=[232,132],WR={x:388,y:198,s:1.24,r:.3},sleeve=(b,k,t=0,red=1)=>{const CO=KIT('rowan').coat,ar=sp([[-30,96],[80,82],[168,68],[238,72],[292,102],[340,142],[353,166],[348,206],[330,224],[262,238],[180,250],[80,266],[-30,300]]),q=hand(b,'rowan','rest',{...WR,t,curl:sin(t*.9)*.05});b.ID=20;
 b.fill(ar,CO[0]);b.push(0,2,1);b.fill(ar,(u,v,X,Y)=>tn(CO,.72-(v-76-max(0,u-240)*.62)*.0032+.2*(noise(u*.018,v*.03,6)-.5)+.08*sin((u+v*.5)*.05)+((X+Y*2)%6<1?-.1:0)+((X-Y*2+900)%6<1?.06:0),X,Y,.4));b.pop();
 b.curve([[70,112],[130,122],[168,146]],CO[1]);b.curve([[286,190],[312,176],[330,150]],CO[1]);b.curve([[300,204],[328,192],[346,168]],CO[1]);b.curve([[120,196],[170,184],[208,190]],CO[1]);
 b.curve([[340,142],[345,172],[334,206],[322,224]],CO[1]);bind(b,WR,t);if(red)cord(b,[[WR.x-6,WR.y+20],[362,232],[300,224],[210,234+sin(t*1.3)*2],[120,228],[-20,234]],2.4,t);
 const[cx,cy]=HO;b.ID=21;b.ell(cx,cy,47,30,CO[0]);b.ell(cx,cy+1,43,26,(u,v,X,Y)=>tn(CR,.2+(noise(u*.1,v*.1)-.5)*.2,X,Y));
 for(let i=-10;i<=10;i++){const x=cx+i*4,h=sqrt(max(0,1-(i*4/45)**2))*28;b.ln(x,cy-h-3,x,cy+h+3,CR[2]);b.ln(x+1,cy-h-3,x+1,cy+h+3,CR[1])}
 const n=13,m=k*n;for(let j=0;j<n;j++){const y=cy-26+j*4.3,w=sqrt(max(0,1-((y-cy)/30)**2))*46,u=clamp(m-j),L=j%2?[cx+w-w*2*u,cx+w]:[cx-w,cx-w+w*2*u];if(u<=0)continue;for(let x=L[0];x<L[1];x++){const o=(floor((x-cx+400)/4)+j)%2;b.box(x,y+(o?0:1),1,2.4,o?CR[4]:CR[2])}}
 for(let i=0;i<22;i++){const a=i/22*TAU;b.ln(cx+cos(a)*46,cy+sin(a)*29,cx+cos(a)*(50+hash(i,2)*5),cy+sin(a)*(32+hash(i,3)*4),CO[3])}return q};
const stitch=k=>{const m=min(12.999,k*13),j=floor(m),u=m-j,y=HO[1]-26+j*4.3,w=sqrt(max(0,1-((y-HO[1])/30)**2))*46;return[j%2?HO[0]+w-w*2*u:HO[0]-w+w*2*u,y]};
// Granny's two hands: the left one steadies the arm, the right one sews. The needle trails cream wool that goes back to the ball in her lap
const GH={l:t=>({x:62,y:206+sin(t*1.7)*1.2,s:1.12,r:-.42,t}),r:(X,Y,t)=>({x:X+60,y:Y+4,s:1.12,r:-.3,flip:1,t})};
const mend=(b,k,t,o={})=>{b.spr(warm(),0,0);sleeve(b,k,on2(o.live===undefined?t:o.live));/* when she stops, her hands still tremble a little */const br=o.live===undefined?0:sin(o.live*2.6)*1.6*clamp((o.live-.9)*2)*clamp((3.1-o.live)*3),q=stitch(k),lift=max(0,sin(t*3.6))**1.4,X=q[0]+16+lift*20,Y=q[1]-4-lift*34+br;
 yarn(b,[q,[lerp(q[0],X,.4),Y+8+(1-lift)*6],[X+12,Y-6]],1.5);needle(b,X,Y,-.5+lift*.5);yarn(b,[[X+13,Y-7],[X+44,Y+30],[X+96,Y+44],[X+170,Y+34],[500,Y+40]],1.5);
 const L=GH.l(t);L.y-=br*.7;armed(b,'granny','rest',L);armed(b,'granny','pinch',GH.r(X,Y,on2(t)));return[X,Y]};
const close=(k0,k1)=>(g,t,D)=>{const b=B();mend(b,lerp(k0,k1,t/D),t+k0*9);light(b,[6],AMB);lamp(b,60,40,230,C('#ff9a3c'),.32+.03*sin(t*5));b.put(g)};
// the attic, with one lamp's worth of light. Everything in it stays where it is afterwards
const attic=()=>S_('f5att',b=>{b.px((x,y)=>{const f=floor(y/15),p=((x+f*37)%84);return y<186?tn(WD,.4-hypot((x-196)/330,(y-120)/200)*.34-(y%15<1?.2:0)-(p<1?.2:0)+(hash(floor((x+f*37)/84),f)-.5)*.1,x,y,.5):tn(WD,.56-hypot((x-196)/300,(y-196)/170)*.4-((y-186)%13<1?.24:0)+(noise(x*.03,y*.4,3)-.5)*.16,x,y,.5)});
 b.fill([[-4,-4],[120,-4],[-4,96]],DRK[1]);b.fill([[484,-4],[360,-4],[484,96]],DRK[1]);b.tube([[124,-6],[-6,100]],5,5,WD[2],2);b.tube([[356,-6],[486,100]],5,5,WD[2],2);
 b.ell(392,96,29,29,WD[0]);b.ell(392,96,26,26,WD[4]);b.ell(392,96,22,22,(u,v,X,Y)=>tn(FOG,.32+(noise(u*.03,v*.12,4)-.5)*.5,X,Y));b.box(391,74,3,44,WD[3]);b.box(370,95,44,3,WD[3]);
 for(let r=0;r<3;r++){b.box(262,74+r*22,66,3,WD[4]);b.box(262,77+r*22,66,1,WD[0]);for(let i=0;i<6;i++){const q=[TEAL,RUST,GOLD,PLUM,CR][(i+r)%5];b.box(265+i*10,64+r*22,8,10,WD[0]);b.box(266+i*10,65+r*22,6,8,q[2]);b.box(266+i*10,65+r*22,2,8,q[3])}}
 b.box(80,-4,9,104,SKY[2]);b.box(56,98,58,82,C('#14142c'));b.box(58,100,54,78,(u,v,X,Y)=>tn(SKY,.36-(u-60)*.004,X,Y));b.box(66,118,38,30,C('#1c0e1c'));b.box(54,96,62,4,SKY[6]);b.box(62,180,6,10,SKY[1]);b.box(102,180,6,10,SKY[1]);
 b.ell(214,222,150,28,PLUM[1]);b.ell(214,222,142,25,GOLD[1]);b.ell(214,222,128,21,TEAL[1]);b.ell(214,222,108,17,PLUM[2]);b.ell(214,222,84,12,RUST[2]);
 b.box(284,194,58,6,WD[4]);b.box(284,200,58,2,WD[0]);b.box(290,202,5,24,WD[2]);b.box(330,202,5,24,WD[2]);return b},W,H);
const bowlS=(b,x,y,chip)=>{b.ell(x,y+7,12,3,DRK[1]);b.fill(sp([[-11,-4,1],[11,-4,1],[7,7],[-7,7]].map(p=>[p[0]+x,p[1]+y,p[2]||0])),(u,v,X,Y)=>tn(TEAL,.8-(u-x)*.03-(v-y)*.03,X,Y));b.ell(x,y-4,11,3,GOLD[3]);b.ell(x,y-4,9,2,GOLD[1]);if(chip)b.box(x+5,y-7,4,4,TEAL[0])};
// the thread lies on the rug from one wrist to the other; the wool is cream, thinner, and goes to its ball
const SIT=[[1.75,2.75],[1.9,2.9]],BASK=[352,226];
const room=(g,t,gone,D)=>{const b=B(),T=on2(t);b.spr(attic(),0,0);for(let i=0;i<9;i++){const h=7+hash(i,floor(T*9))*13;b.fill([[68+i*4,147],[73+i*4,147],[70+i*4+sin(t*6+i)*2,147-h]],GOLD[i%3?3:4])}
 const eat=ease(clamp(sin(t*1.5-.4)*1.4)),look=gone?t>1.1:t>1.2&&t<3,dr=gone?ease(seg(t,1.6,3.2)):0,pull=max(0,sin(t*3.4));b.ID=1;
 const N=actor(b,'wren',{x:112,y:226,s:1.3,hair:.45,t:T,pose:'floor',legs:SIT,lean:.1+(gone?.06:eat*.04),near:gone?[24,-18]:[22,-20-eat*17],far:[22,-16],mood:gone&&t>1.1?'shock':'calm',gaze:look?[.8,0]:[.3,.7],open:look?1:.8});
 const E=[238,184+dr*12],R0=actor(b,'rowan',{x:206,y:225,s:1.3,t:T,pose:'floor',legs:SIT,lean:.1,elbow:1.2,near:[lerp(34,26,dr),lerp(-25,-15,dr)],far:[12,-12],mood:gone?(t>.5?'worried':'calm'):'smile',gaze:gone?[.7,-.35]:[.8,-.3],talk:gone?0:talk(t,.7,2.9,7)});
 if(!gone){const G_=actor(b,'granny',{x:300,y:201,s:1.3,t:T,pose:'sit',flip:1,legs:[[1.35,1.3],[1.25,1.2]],lean:.16,near:[30+pull*-3,-28-pull*13],far:[32,-20],mood:'calm',gaze:t>1.7&&t<2.8?[.5,-.2]:[.3,.9],open:t>1.7&&t<2.8?1:.66});
  yarn(b,[E,[lerp(E[0],G_.near[0],.5),lerp(E[1],G_.near[1],.5)+3],G_.near],.9);yarn(b,[G_.near,[G_.near[0]+22,204],[330,222],BASK],.9)}
 else{const sw=sin(t*2.6)*7*Math.exp(-t*.45),d=ease(clamp(t/.7));yarn(b,[E,[E[0]+5+sw,lerp(E[1]+6,214,d)],[272,lerp(200,231,d)],[312,233],BASK],.9);b.tube([[E[0]+5+sw,lerp(192,212,d)],[E[0]+7+sw*1.3,lerp(194,221,d)]],.8,.8,CR[4],2)}
 // a basket by her stool, with the ball the wool comes from
 wool(b,BASK[0],BASK[1]-5,8,gone?0:floor(t*3.4/TAU)*1.1+pull*.4);b.fill([[340,224],[364,224],[361,236],[343,236]],(u,v,X,Y)=>tn(WD,.8-((floor(u/3)+floor(v/3))%2?.24:0)-(u-340)*.01,X,Y));b.box(339,223,26,2,WD[4]);
 bowlS(b,146,228,0);bowlS(b,174,230,1);cord(b,[N.near,[N.near[0]+10,212],[164,217+sin(t*1.1)],[R0.near[0]-32,216],[R0.near[0]-8,R0.near[1]+10],R0.near],1.5,t);for(const h of[N.near,R0.near])b.ell(h[0],h[1],3.4,3,C('#e0334a'));
 lamp(b,86,140,330,C('#ff9a3c'),.95+.04*sin(t*7)+.03*sin(t*11));if(gone)tone(b,SKY[2],.26);steam(b,146,220,t,4,.8);steam(b,174,222,t+2,4,.8);motes(b,t,16,[GOLD[4],CR[3]],{v:.03,up:1});b.put(g)};
const bigBowl=(b,x,y,s,chip)=>b.at(x,y,s,0,1,()=>{b.ell(0,40,54,9,DRK[0]);b.fill(sp([[-62,-16,1],[62,-16,1],[52,18],[28,40],[-28,40],[-52,18]]),(u,v,X,Y)=>tn(TEAL,.86-(u+30)*.0068-(v+10)*.006+(noise(u*.1,v*.1,3)-.5)*.14,X,Y));b.ell(0,-16,63,14,GOLD[2]);b.ell(0,-17,60,12.5,GOLD[4]);b.ell(0,-16,57,11,GOLD[0]);b.ell(0,-14,53,8.5,(u,v,X,Y)=>tn(RUST,.8-(v+14)*.03+(noise(u*.12,v*.3,9)-.5)*.5,X,Y));for(const[a,c]of[[-22,-15],[8,-12],[26,-16]])b.ell(a,c,7,2.6,GOLD[3]);if(chip){b.fill([[30,-9],[37,4],[45,-1],[49,-13]],TEAL[0]);b.fill([[33,-8],[37,1],[43,-2],[46,-11]],CR[2])}});
const bowls=(g,t,D)=>{const b=B();b.spr(warm(),0,0);b.fill([[-4,164],[484,150],[484,274],[-4,274]],(u,v,X,Y)=>tn(WD,.6-hypot(u-190,(v-170)*1.6)*.0016-((v+u*.03)%22<1?.2:0)+(noise(u*.02,v*.3,5)-.5)*.16,X,Y));const x=-t*3;bigBowl(b,330+x*.7,150,.92,0);bigBowl(b,166+x,176,1.16,1);lamp(b,40,60,280,C('#ff9a3c'),.4+.03*sin(t*6));steam(b,166+x,150,t,7,.95);steam(b,330+x*.7,128,t+1.5,6,.8);
 // Wren takes the good one
 {const e=ease(clamp(t/1.5)),o={x:lerp(560,434,e),y:lerp(212,168,e)+sin(t*2)*.8,s:1.1,r:-.12,flip:1,t:on2(t)};armed(b,'wren','rest',o);bind(b,o,t);cord(b,[[o.x+16,o.y+24],[o.x-10,o.y+58],[300,236],[180,238],[60,232],[-20,238]],2.2,t);light(b,[6],AMB)}b.put(g)};
const hFace=(g,t,D)=>{const b=B();b.spr(warm(),0,0);face(b,'rowan',{x:214+t*1.5,y:138,s:1.42,t:on2(t),mood:t<.8?'calm':'worried',talk:talk(t,.6,1.5,2),gaze:[t<.7?0:.75,t<.7?.8:.05],wind:.08,light:AMB});lamp(b,20,60,240,C('#ff9a3c'),.3);b.put(g)};
const TS=.9,stop=(g,t,D)=>{const b=B(),T=min(t,TS);mend(b,.64,T,{live:t});light(b,[6],AMB);lamp(b,60,40,230,C('#ff9a3c'),.32+.02*sin(t*5));b.put(g)};
// eyes down on the work, then up; the whole film is for this
const gran=(g,t,D)=>{const b=B(),up=ease(seg(t,1.6,2.7)),know=t>3.1;b.spr(warm(),0,0);face(b,'granny',{x:246-t*1.2,y:146-up*5,s:1.3+t*.012,t:on2(t),mood:know?'tender':'calm',open:t<1.7?.5:know?.92:1.06,gaze:[lerp(-.1,-.55,up),lerp(.95,.02,up)],talk:max(talk(t,3.3,3.7,1),talk(t,4.9,5.7,2),talk(t,7,8.3,5),talk(t,8.9,D,5)),wind:.05,light:AMB});lamp(b,20,70,250,C('#ff9a3c'),.34+.03*sin(t*5));b.put(g)};
const taken=(g,t,D)=>{const q=stitch(.64),K=memo('f5tk',()=>buf(b=>{b.clear();const l=max(0,sin(TS*3.6))**1.4,X=q[0]+16+l*20,Y=q[1]-4-l*34;armed(b,'granny','rest',GH.l(TS));armed(b,'granny','pinch',GH.r(X,Y,TS));light(b,[6],AMB)}));
 const b=B(),k=seg(t,.45,2.7),d=ease(seg(t,1.1,1.6)),sw=t>1.2?sin((t-1.2)*4.4)*.6*Math.exp(-(t-1.2)*.6):0,l=max(0,sin(TS*3.6))**1.4,X=q[0]+16+l*20,Y=q[1]-4-l*34;b.spr(warm(),0,0);sleeve(b,.64,on2(t+9));
 // nobody holds the needle now: it drops and swings on its wool
 const nx=lerp(X,q[0]+20+sin(sw)*52,d),ny=lerp(Y,q[1]+cos(sw)*52,d);yarn(b,[q,[lerp(q[0],nx,.5)+6*(1-d),lerp(q[1],ny,.5)],[nx,ny-12*d]],1.5);yarn(b,[[nx,ny-12*d],[nx+34,lerp(Y+30,206,d)],[nx+110,lerp(Y+44,222,d)],[500,lerp(Y+40,226,d)]],1.5);needle(b,nx,ny+d*4,lerp(-.5,-1.57+sw*.7,d));
 undo(b,K,0,0,k*1.35,t,{dx:60,dy:-190,top:.2});tone(b,SKY[2],.18*k);lamp(b,60,40,230,C('#ff9a3c'),.32*(1-k*.35));b.put(g)};
// they tie off her last stitch themselves, and the red thread goes from the one wrist to the other below it
const finish=(g,t,D)=>{const b=B(),T=on2(t),k=ease(seg(t,.5,2.6)),p=ease(seg(t,3,4.2));b.spr(warm(),0,0);sleeve(b,1,T,0);const kx=HO[0]+38,ky=HO[1]+20,hx=lerp(316,350,p),hy=lerp(96,84,p),lx=lerp(196,172,p),ly=lerp(180,186,p);yarn(b,[[kx,ky],[lerp(kx,hx,.5),lerp(ky,hy,.5)+10*(1-p)],[hx,hy]],1.6);yarn(b,[[kx,ky],[lerp(kx,lx,.5),lerp(ky,ly,.5)+8*(1-p)],[lx,ly]],1.6);if(k>.8){b.ell(kx,ky,7,6,CR[0]);b.ell(kx,ky,6,5,CR[3]);b.ell(kx-1,ky-1,3,2,CR[4])}else b.curve([[kx-12,ky+3],[kx,ky-12+k*9],[kx+13,ky+2],[kx,ky+9-k*6],[kx-12,ky+3]],CR[4],7);
 const n={x:hx+52,y:hy+4,s:1.08,r:-.3,flip:1,t:T};armed(b,'wren','pinch',n);bind(b,n,t);cord(b,[[n.x+14,n.y+22],[n.x+26,n.y+62],[450,170],[446,216],[418,236],[WR.x-4,WR.y+22]],2.3,t);armed(b,'rowan','pinch',{x:lx-52,y:ly+10+sin(t*17)*.9*(1-p),s:1.08,r:-.12,t:T});light(b,[6],AMB);tone(b,SKY[2],.2);lamp(b,60,40,230,C('#ff9a3c'),.2);b.put(g)};
FILMS.granny=film({fade:[.5,1.2],shots:[[5.6,close(.1,.34)],[3.9,(g,t,D)=>room(g,t,0,D),{in:'dissolve'}],[3.7,bowls,{in:'dissolve'}],[3.8,close(.4,.62)],[2.4,hFace],[3.2,stop],[9.75,gran],[4.4,taken],[4.6,(g,t,D)=>room(g,t,1,D)],[5.4,finish,{in:'dissolve',d:.9}]],
 subs:[[.7,2.2,'granny','Hold still.'],[2.5,5.4,'granny','How do you wear out so many elbows?'],[6.2,8.9,'rowan','You always put two bowls out.'],[9.9,12.3,'granny','I know. I live alone.'],[13.5,16.6,'granny',"And it's always the same elbow."],[17.5,18.9,'rowan','Always?'],[25.9,26.9,'granny','Oh.'],[27.5,28.9,'granny',"It's you."],[29.55,31.3,'granny',"The chipped one's yours."],[31.5,32.35,'granny',"It's always been y-"]],
 cues:[[0,'music','attic',{tempo:.8,fade:1}],[22.6,'music',null],[32.35,'music',null],[32.35,'sfx','hush'],[42.4,'sfx','rope']]});
FILMS.granny.title='An elbow';

/* ---- 3. the pier ---- */
const nsky=(mx=160)=>S_('f5pk'+mx,b=>{sky(b,234,{mx,my:100,mr:28,stars:240,seed:9});moon(b,mx,100,28);b.px((x,y,c)=>y>=234?tn(SKY,.3+(noise(x*.012,y*.12,7)-.5)*.34+.4*Math.exp(-Math.pow((x-mx)/50,2)),x,y,.8):0);return b},560,350);
const board=(b,x,y,w,r,sd)=>b.at(x,y,1,r,1,()=>{b.fill([[0,0],[w-1,0],[w-1,8],[0,8]],(u,v,X,Y)=>tn(WD,.74-v*.05+(hash(sd,3)-.5)*.24-(u<1?.3:0),X,Y));b.ln(0,8,w-1,8,WD[0])});
const run1=(g,t,D)=>{const b=B(),T=t,sc=t*250;b.spr(nsky(),-40,-20);streaks(b,t,8,[SKY[5],SKY[6]],520,40);for(let i=0;i<4;i++){const x=((i*190-sc*.45)%760+760)%760-130;house(b,x,206,64+i*6,48+i*5,0,roofs[(i+2)%5],i+3)}
 const fr=96+sin(t*5)*8;for(let i=-1;i<20;i++){const x=i*28-(sc%28),j=floor(sc/28)+i,d=clamp((fr+74-x)/110);if(i%3===0&&d<.1)b.fill([[x+4,216],[x+11,216],[x+11,272],[x+4,272]],WD[1]);board(b,x,206+d*d*80,28,d*(hash(j,4)-.3)*1.6,j)}
 const h=actor(b,'rowan',{x:178+t*6,y:206,s:1.12,t:T,pose:'run'}),n=actor(b,'wren',{x:334+t*10,y:206,s:1.12,t:T+.21,pose:'run'});light(b,[1,2,3,4,5,6],COLD);cord(b,[h.near,[(h.near[0]+n.far[0])/2,h.near[1]+13],n.far],1.3,t);fray(b,y=>fr+sin(y*.05+t*4)*12,t);b.put(g)};
const leap=(g,t,D)=>{const b=B(),k=ease(clamp(t/1.35)),s=t>1.35?sin(t*50)*1.2*Math.exp(-(t-1.35)*4):0;b.spr(nsky(),-60,-60);b.px((x,y,c)=>mix(c,SKY[2],.4));streaks(b,t,16,[SKY[5],SKY[7],FOG[3]],-420,50);const X=lerp(66,14,k);two(b,t,{pose:'reach',x:302+X,y:138+s-16*(1-k),s:1.32,r:.1,flip:1},{pose:'reach',x:172-X,y:124+s+20*(1-k),s:1.28,r:.12},lerp(44,30,k),{w:2.4,pulse:(t*.8)%1});light(b,[6],COLD);b.put(g)};
const falls=(g,t,D)=>{const b=B(),HS=[[20,58,46,0],[104,50,40,1],[182,62,52,2],[272,52,42,4]],fr=-120+t*128,QS=HS.map(([x,w,h,c],i)=>memo('f5h'+i,()=>buf(b=>{b.clear();house(b,x,176,w,h,0,roofs[c],i+3);if(i===3){b.ell(298,118,7,7,WD[0]);b.ell(298,118,5.5,5.5,GOLD[4])}for(const k of[.15,.8])b.box(x+w*k,184,6,60,WD[1])})));b.spr(nsky(),-40,-42);
 HS.forEach(([x,w,h,c],i)=>{const u=clamp((t-.25-i*.62)/1.9);if(u<1)undo(b,QS[i],0,u*u*60,u*1.3,t,{dx:-90,dy:-60,top:.25})});
 for(let i=0;i<40;i++){const x=6+i*9.2,d=max(0,t-.5-i*.085)*1.05,y=176+d*d*150;if(x>374)break;if(y<286)board(b,x,y,10,d*(hash(i,5)-.5)*3,i)}for(let i=0;i<10;i++){board(b,376+i*12,176,12,0,i+60);if(i%3===0)b.box(380+i*12,185,6,90,WD[1])}
 for(let i=0;i<26;i++){const T0=1.3+i*.13,u=(t-T0)/.9;if(u<0||u>1)continue;const x=10+i*13.5;for(let j=-2;j<=2;j++)b.ln(x+j*5*u,232-26*sin(u*PI)+abs(j)*5,x+j*6*u,236-22*sin(u*PI)+abs(j)*5,FOG[4])}
 if(t>.2)fray(b,y=>min(330,fr)-40+sin(y*.05+t*3)*16-max(0,t-3.6)*190,t);// they back away from the edge, and look
 const bk=ease(seg(t,.5,2.2)),pz=t<.4||t>2.2?['stand','brace',.25]:'walk';const h=actor(b,'rowan',{x:404+bk*20,y:176,s:.6,t,p:-t*7,pose:pz,flip:1,near:[16,-34],mood:'shock',gaze:[.4,.4],wind:.5}),n=actor(b,'wren',{x:434+bk*20,y:176,s:.6,t:t+.4,p:-t*7+1,pose:pz,flip:1,far:[15,-42],mood:t<2.4?'shock':'sad',gaze:[.4,.4],wind:.5,hair:.7});cord(b,[h.far,[(h.far[0]+n.far[0])/2,h.far[1]+9],n.far],1.1,t);b.put(g)};
const after=(g,t,D)=>{const b=B();b.spr(nsky(262),-20,-40-round(t*1.5));mist(b,140,240,t,1.4,FOG[4],4,-4);mist(b,186,262,t+9,1.2,FOG[3],7,-7);
 for(let i=0;i<9;i++)board(b,70+i*42,232-(i*7%5),41,(hash(i,3)-.5)*.05,i);b.fill([[62,240],[456,240],[456,272],[62,272]],DRK[1]);
// their inside hands hang between them, out from behind their coats
 two(b,on2(t),{x:229,y:200+sin(t*1.5),s:.42,r:1.3},{x:255,y:200+sin(t*1.5+1),s:.4,r:-1.3,flip:1},13,{w:1.5,plain:1});light(b,[6],{...COLD,side:-1});
 for(const[w,x,s]of[['rowan',152,.66],['wren',330,.63]]){face(b,w,{angle:'back',x,y:118+(w==='rowan'?0:5),s,t:on2(t),wind:.35,light:{...COLD,side:-1}})}b.put(g)};
FILMS.pier_falls=film({fade:[.2,.8],shots:[[3.1,run1],[2.5,leap],[5.6,falls,{in:'flash'}],[4,after,{in:'dissolve',d:.8}]],subs:[[3.4,4.6,'wren','Rowan!']],cues:[[.1,'sfx','crack'],[1.2,'sfx','crack'],[2.2,'sfx','splinters'],[4.4,'sfx','taut'],[5.7,'sfx','fall'],[6.8,'sfx','crack'],[7.9,'sfx','fall'],[9,'sfx','fray'],[10.9,'sfx','hush']]});
FILMS.pier_falls.title='The long pier';
})();
