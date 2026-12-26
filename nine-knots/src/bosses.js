// Four bosses: wrecksinger (ch 1), mothmother (ch 2), dyerking (ch 4), hollis (ch 6). Start one with
//   await COMBAT.boss(S,{k:'wrecksinger',x,y,box:[x,y,w,h],music})  box about 480x250 or a little more, foot of the boss at x,y (wrecksinger: right side, 112 px in from the edge)
// mothmother is calmed, never killed: when it ends she stays in the area as a quiet prop (G.ents, k 'mothmother'); set .gone=1 to remove her.
// Sounds used here and in foes.js: snap growl dash bonk stab flap hush grab squeeze swell burst flutter spool tie rumble surface dive steal giggle gallop coin | horn charge chomp song haul spit roar glass bossopen
//   bossup gust stare drop wail lullaby hook recolour sweep jump slamwet pour wave bubble dyed shed rustle birds chirp stomp
(()=>{
const{B,C,R,INK,WHT,RED,mix,rp,buf,pt,bz,spl,wv,blinkAt,eye,pose,state,near,dist,box,faceIt,hold,steer,yanked,onThread,foe}=FA;
// what every boss gets before it reaches the screen
const fin=(b,Z)=>{if(Z.dead)b.undo(Z.dead)};
// drop into the ground by n pixels; roll on to one side (whole-pixel quarter turn)
B.prototype.sink=function(n){n=round(n);const{b,w,oy}=this,o=b.slice();b.fill(0);for(let y=0;y+n<=oy;y++)b.set(o.subarray(y*w,y*w+w),(y+n)*w);this.y1=oy};
B.prototype.lie=function(s){const{b,w,h,ox,oy}=this,o=b.slice(),m=76;b.fill(0);for(let y=0;y<=oy;y++)for(let x=0;x<w;x++){const u=x-ox,v=y-(oy-m),X=ox-v*s,Y=oy-m+u*s;if(X>=0&&X<w&&Y>=0&&Y<h)b[y*w+x]=o[Y*w+X]}this.x0=0;this.x1=w-1;this.y0=0;this.y1=h-1};
// Moth wing, solved in open-wing space so the pattern stays crisp while it folds
const closed=P=>{const o=[],n=P.length;for(let i=0;i<n;i++){const q=[-1,0,1,2].map(k=>P[(i+k+n)%n]);for(let k=0;k<6;k++){const t=k/6,f=j=>.5*(2*q[1][j]+(q[2][j]-q[0][j])*t+(2*q[0][j]-5*q[1][j]+4*q[2][j]-q[3][j])*t*t+(3*q[1][j]-q[0][j]-3*q[2][j]+q[3][j])*t*t*t);o.push([f(0),f(1)])}}return o};
const FW=closed([[0,2],[14,-26],[38,-56],[70,-80],[100,-90],[109,-76],[103,-54],[97,-34],[84,-14],[56,0],[24,10]]),HW=closed([[0,0],[30,0],[62,2],[84,16],[88,38],[76,56],[70,76],[62,96],[54,78],[42,62],[22,46],[6,24]]);
const field=(id,P)=>memo('wf'+id,()=>{const w=116,h=200,o=-95,d=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=1e9,inn=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,ay]=P[j],[bx,by]=P[i],ex=bx-ax,ey=by-ay,X=x-ax,Y=y+o-ay,t=clamp((X*ex+Y*ey)/(ex*ex+ey*ey||1));q=min(q,(X-ex*t)**2+(Y-ey*t)**2);if(ay>y+o!==by>y+o&&x<(bx-ax)*(y+o-ay)/(by-ay)+ax)inn=!inn}d[y*w+x]=inn?sqrt(q):-1}return(u,v)=>{u=round(u);v=round(v-o);return u<0||v<0||u>=w||v>=h?-1:d[v*w+u]}});
const wing=(n,right)=>memo('mw'+n+right,()=>{const b=new B(120,210,right?2:117,100),f=.89+.13*cos(n/12*TAU),sh=.16*sin(n/12*TAU)-.02,s=right?1:-1,dim=right?-.55:0;
 for(const hind of[1,0]){const F2=field(hind,hind?HW:FW),e=hind?[60,34,13]:[74,-54,15];b.part(()=>{for(let Y=0;Y<b.h;Y++)for(let i=0;i<116;i++){const x=i+.5,u=x/f,v=Y-b.oy+x*sh*(hind?.6:1)-(hind?4:0),d=F2(u,v);if(d<0)continue;const X=right?b.ox+i:b.ox-1-i,r=hypot(u,v),a=atan2(v,u),er=hypot(u-e[0],(v-e[1])*1.08)/e[2];
   // frayed holes near the rim
   if(noise(u*.16,v*.16,hind+20)>.8&&d>3&&d<22&&er>1.25)continue;
   let Q=hind?R.mag:R.plum,k=dim+(hind?-1.1:-.1);const fold=sin(a*(hind?16:20)+.6),vein=abs(fold)<.13+3/(r+8);
   k+=fold*.45+(noise(u*.35,v*.35,5)-.5)*.9+(r<40?.7:0);
   if(er<1){const z=[INK,R.ghost[4],R.ghost[3],R.teal[2],R.dark[1],R.brass[4],R.brass[2]];b.s(X,Y,er<.2?WHT:er<.45?z[0]:er<.62?((X+Y)%2?z[1]:z[2]):er<.72?z[3]:er<.8?z[4]:er<.93?z[5]:z[6]);continue}
   if(er<1.16){b.s(X,Y,R.dark[1]);continue}
   if(d<2.4){Q=R.cream;k=dim+.4+(floor(a*46)%3?0:-2)}else if(d<8){Q=R.dark;k=1+(d>6.6?1:0)+dim}else if(d<11.5&&floor(a*(hind?26:34)+40)%2){Q=R.cream;k=dim+.2}
   else{const zz=r-(hind?40:46)-abs(((a*9)%1+1)%1-.5)*9;if(zz>0&&zz<4){Q=R.cream;k=dim-.1}else if(zz>4&&zz<6.5){Q=R.dark;k=1}else if(zz>6.5&&zz<9){Q=R.brass;k=dim-.6}}
   if(vein&&d>8)k+=1.1;if(r<20){Q=R.cream;k=dim-.4+fold*.8}
   b.k(X,Y,Q,.42-(u/110)*.12,k,0)}})}
 b.rim(C('b6f0b0'),right?1:-1,.35);return b.bake()});
const mother=(g,X,Y,t,D,Z={})=>{const hv=wv(t,2,D)*4,fr=Z.fr!==undefined?Z.fr:((t*(Z.beat||4)/D%1)*12|0)%12,ch=wv(t,4,D),y0=Y+hv;
 // drifting under-glow, then wings, then the lady
 if(!Z.dead||Z.dead<.5)for(const r of[0,1]){const c=wing(fr,r);put(g,c,r?X+1:X-118,y0-100,Z.dead?{a:1-Z.dead*2}:{})}
 const b=buf(130,200,65,82),Cc=R.cream,fur=(p,n=17,q=.09)=>a=>1+q*sin(a*n+p);
 // abdomen like a long gown coming unpicked
 for(let i=0;i<9;i++){const x=(i-4)*3;b.tube(spl([[x*.6,74],[x+wv(t,2,D,i*.07)*2,88],[x*1.3+wv(t,2,D,i*.07-.15)*5,98+hash(i,3)*12]],5),[1.4,.5],i%3?R.plum:Cc,{b:.4})}
 for(let i=5;i>=0;i--){const y=22+i*10,w=15-abs(i-1.4)*2,dx=wv(t,2,D,-i*.05)*i*.5;b.part(()=>b.ell(dx,y,w,9.5,i%2?Cc:R.plum,{b:i%2?-.6:.2,j:fur(i),tex:(u,v,X,Y)=>hash(X,Y>>2,i)>.72?-1:hash(X,Y>>2,i)<.12?.8:0}),.8)}
 // lower arms, open handed
 for(const s of[-1,1]){const d=wv(t,2,D,.1)*2;b.part(()=>b.tube(spl([[s*8,10],[s*24,22],[s*31,14+d]],5),[2.8,1.8],R.dark,{b:2}));for(let k=-1;k<=1;k++)b.part(()=>b.tube([[s*31,14+d],[s*(35+(k?0:1)),9+k*3+d]],[1.2,.7],R.dark,{b:2.4}))}
 // ruff in three tiers
 for(let i=2;i>=0;i--)b.part(()=>b.ell(0,2+i*6,24-i*3+ch*.6,10,Cc,{b:.25-i*.35,j:fur(i*2+ch*.4,21,.12),tex:(u,v,X,Y)=>{const a=atan2(v+.9,u);return sin(a*24+i)*.9+(v>.4?-.7:0)}}),.82);
 // antennae
 for(const s of[-1,1]){const c=spl([[s*4,-28],[s*11,-46],[s*24,-62+wv(t,2,D,.1)*2],[s*42,-66+wv(t,2,D)*4]],7);b.part(()=>{c.forEach(([x,y],i)=>{if(i<5)return;if(i%2)return;const h=6*sin((i-4)/(c.length-3)*PI)+1.5;b.ln(x-s*h*.35,y-h,x,y,Cc[3]);b.ln(x,y,x-s*h*.1,y+h*.8,Cc[2])});b.tube(c,[1.4,.7],Cc,{b:1})})}
 // face: porcelain, half-lidded, weeping
 const nd=wv(t,1,D)*1.2;b.at(nd*.6,abs(nd)*.6,()=>{
  b.part(()=>b.ell(0,-18,17,17,R.plum,{b:-.8,j:fur(1,15,.07),tex:(u,v,X,Y)=>hash(X>>1,Y>>1,8)>.7?.9:0}));
  b.part(()=>b.poly(closed([[0,-32],[8,-29],[11,-20],[8,-11],[2,-4],[-2,-4],[-8,-11],[-11,-20],[-8,-29]]),R.bone,{l:(u,v)=>.62-max(0,u)*.7-max(0,v)*.25}),.7);
  const op=Z.op!==undefined?Z.op:ease(seg(t,2.6,3.3))-ease(seg(t,5,5.8));
  for(const s of[-1,1]){const ex=s*5.2;b.ell(ex,-18.5,4.2,3.4,R.plum,{b:1,fl:0});b.ell(ex,-18,3.4,2.7,R.dark,{fl:0,b:-1});if(op>.2){b.r(ex-1,-19,2,round(1+op*2),R.ghost[4]);b.p(ex-1,-19,WHT)}const lid=round(lerp(2,0,op));b.r(ex-3,-21,6,1+lid,R.bone[3]);b.r(ex-3,-20+lid,6,1,INK);b.p(ex+s*4,-19+lid,INK);b.p(ex+s*4,-18+lid,INK);b.ln(ex-s*2.5,-25.5,ex+s*3,-23,R.plum[2]);
   b.r(ex+s,-15,1,5,R.blue[4]);b.p(ex+s,-10,R.blue[5]);b.r(ex-1,-13,3,1,R.mag[4])}
  b.ln(0,-18,0,-13,R.bone[2]);b.p(-1,-12,R.bone[1]);b.p(1,-12,R.bone[1]);b.r(-2,-8,4,1,R.mag[1]);b.p(-3,-7,R.mag[1]);b.p(2,-7,R.mag[1]);b.r(-1,-7,2,1,R.mag[3]);
  // needle crown
  for(let i=-3;i<=3;i++){const l=16-abs(i)*2.2,x=i*4;b.part(()=>{b.tube([[x,-31+abs(i)*1.1],[x*1.4,-33-l]],[1.4,.5],R.brass,{b:.8});if(i%2===0)b.ell(x*1.25,-33-l*.55,2,2,i?R.ghost:R.mag,{b:.8})})}
  b.part(()=>b.tube(bz([-12,-28],[0,-37],[12,-28],8),2.2,R.brass,{b:.5,tex:s=>s%5<1?-1.6:0}))});
 // falling tears
 for(const s of[-1,1]){const u=(t/D*3+(s>0?.4:0))%1;if(u<.6)b.r(s*6,-9+u*u*70,1,2,R.blue[5])}
 // the ones that came home, tied into her skirt
 for(let i=0;i<(Z.n||0);i++){const x=[-13,13,-9,10,0][i],y=[42,46,62,66,78][i]+wv(t,2,D,i*.2)*1.5;b.part(()=>b.ell(x,y,5,7.5,R.ghost,{b:.7,tex:(u,v)=>((v*5+u*1.6)%1.4+1.4)%1.4<.45?-1.5:0}))}
 // upper arms cradle a cocoon
 b.part(()=>b.ell(0,17+ch*.5,7,11,R.ghost,{b:.9,tex:(u,v)=>((v*5+u*1.6)%1.4+1.4)%1.4<.45?-1.5:0}));
 for(const s of[-1,1]){b.part(()=>b.tube(spl([[s*13,2],[s*20,14],[s*12,24],[s*3,21+s*2+ch*.5]],5),[3.4,2.2],R.dark,{b:2.2,tex:s2=>s2%7<1?-1:0}));for(let k=0;k<3;k++)b.p(s*3-s*3,20+s*2+k*2+ch*.5,R.dark[5])}
 b.rim(C('c8f5b8'),-1,.45);b.rim(C('9a86e0'),1,.5);fin(b,Z);b.out(g,X,y0);glow(g,X,y0+17,26,'#5d9a78',.45+.08*wv(t,2,D))};

const king=(g,X,Y,t,D,Z={})=>{const b=buf(250,196,125,188),Q=Z.q,Q2=Z.q2,br=wv(t,2,D),lean=wv(t,1,D)*2,cu=R.copper;
 // bathtub feet
 for(const s of[-1,1])b.part(()=>{b.tube([[s*34,-22],[s*42,-10],[s*40,-5]],[10,7],R.brass,{b:-.4});b.ell(s*42,-5,13,5.5,R.brass,{b:.1});for(let k=-1;k<=1;k++)b.ell(s*42-3+k*7,-3,4,3.6,R.brass,{b:.7})});
 // paddle and far arm
 const pa=Z.pa||0,px1=74+wv(t,1,D,.1)*3+(Z.px||0),py=-62+br*2+(Z.py||0),pr=(x,y)=>pt(px1-2,py,pa,x-px1+2,y+62),pad=()=>b.part(()=>{b.tube([pr(px1+4,-2),pr(px1-6,-150)],2.8,R.wood,{b:.3,tex:s=>s%9<1?-.8:0});b.poly([[px1-16,-176],[px1+1,-177],[px1+4,-146],[px1-1,-138],[px1-10,-138],[px1-15,-146]].map(q=>pr(...q)),R.wood,{b:.6,tex:(X2,Y2)=>{const[x,y]=pt(px1-2,-62,-pa,X2-px1+2,Y2-py);return y<-158+sin(x*.9)*4?Q[clamp(floor(3+sin(x*.5)*1.4),1,5)]:sin(x*1.3)>.8?-1:0}});b.r(...pr(px1-11,-153),3,4,INK);b.r(...pr(px1-5,-153),3,4,INK)});if(!pa)pad();
 const slv=(s,P,bb)=>b.part(()=>b.tube(spl(P,6),u=>15-u*4+sin(u*17+1)*1.2,R.blue,{b:bb,tex:(q,d,x,y)=>sin(q*.62+d*1.6)*1.1+((x+y)%4===0?-.4:0)}));
 const arm=()=>slv(1,pa?[[46,-96+br],[60,-86],[lerp(66,px1,.5),lerp(-76,py,.6)],[px1-4,py-2]]:[[46,-96+br],[68,-92],[80,-76],[px1-4,py-2]],pa?0:-.7);if(!pa)arm();
 // the vat: hammered copper, seams, rivets, verdigris
 const vx=br*1.2;b.part(()=>b.ell(0,-55,62+vx,48,cu,{tex:(u,v,x,y)=>{const sx=x-125,sy=y-188+55;const c=noise(sx*.21+60,sy*.21+60,4),q=noise(sx*.07+9,sy*.09+30,7);let k=(c-.5)*1.7;if(abs(v+.5)<.045||abs(v-.5)<.045)k+=1.6;else if(abs(v+.38)<.04||abs(v-.62)<.04)k-=1.4;if(q>.68&&u*u+v*v>.3)return R.teal[clamp(floor(3.2-u*1.3-v*1.5+k*.5),1,4)];return k}}));
 for(const v of[-.44,.55])for(let i=-5;i<=5;i++){const x=i*11.4*sqrt(1-v*v)*1.02,y=-55+v*48+1;if(abs(i)<6){b.ell(x,y,1.8,1.8,R.brass,{b:.3});b.p(x+1,y+2,cu[0])}}
 // belly window with the brew sloshing in it
 b.part(()=>b.ell(-8,-52,22,20,R.brass,{b:.1,tex:(u,v,x,y,d)=>d>.6?(floor(atan2(v,u)*4)%2?.4:-.2):NaN}));b.ell(-8,-52,17,15.5,R.dark,{fl:0,tex:(u,v,x,y)=>{const s=v-(.0+.12*sin(u*3+t/D*TAU*4)+u*.16*wv(t,2,D));return s>0?Q2[clamp(floor(4.4-s*4.2+(noise(x*.4,y*.4+t*0,3)-.5)*1.5),0,5)]:-v*.8}});
 for(let i=0;i<6;i++){const u=(t/D*(2+i%3)+hash(i,6))%1,x=-19+hash(i,9)*22,y=-40-u*13;b.ell(x+sin(u*9)*1.2,y,1.4+i%2,1.4+i%2,Q2,{b:2.4})}for(let i=0;i<6;i++)b.ln(-19+i*.7,-60+i,-15+i*.7,-64+i*.3,Q2[5]);
 // tap
 b.part(()=>{b.tube([[22,-34],[30,-32],[31,-25]],[3.6,3],R.brass,{b:.4});b.tube([[21,-42],[31,-42]],1.6,R.mag,{b:.5});b.tube([[26,-41],[26,-35]],1.4,R.brass)});const td=(t/D*8)%1;b.ell(31,-23+td*td*22,1.7,2.3,Q,{b:1});
 // brimming rim, with dye running down the pot
 b.part(()=>b.ell(0,-98,52,11,cu,{b:.9}));b.part(()=>b.ell(0,-99,46,8,Q,{fl:.2,b:1,tex:(u,v)=>sin(u*13+t/D*TAU*3+v*4)*.8}));
 for(let i=0;i<13;i++){const x=-48+i*8+hash(i,3)*4,u=(t/D*2+hash(i,5))%1,L0=hash(i,7)*16+8,L1=L0+9*sin(u*PI),y=-98+sqrt(max(0,1-(x/52)**2))*10,w=2.2+hash(i,2)*2.4;if(abs(x)>50)continue;b.part(()=>{b.tube([[x,y-3],[x,y+L1*.6],[x+x*.03,y+L1]],[w,w*.7],Q,{b:.5});b.ell(x+x*.03,y+L1,w*.95,w*1.3,Q,{b:.8})},.62);b.p(x-1,y+L1-1,Q[5]);if(u>.6)b.r(x,y+L1+(u-.6)**2*280,2,3,Q[4])}
 // head: a great jowly dollop of dye
 const hy=-126+br*1.4,wob=a=>1+.035*sin(a*5+t/D*TAU*3);b.at(lean,0,()=>{
  b.part(()=>{b.ell(0,hy+22,37,13,Q,{b:-.3,j:wob});b.ell(0,hy+12,32,17,Q,{b:.1,j:wob});b.ell(0,hy,25,23,Q,{b:.4,j:wob})});
  // drip beard
  for(let i=-3;i<=3;i++){const l=10+3*wv(t,2,D,i*.13)-abs(i)*1.5;b.part(()=>{b.tube([[i*5.4,hy+16],[i*5.8,hy+17+l]],[3.4,2],Q,{b:.9});b.ell(i*5.8,hy+17+l,2.6,3,Q,{b:1.1})},.6)}
  b.part(()=>b.poly([[-17,hy+9],[-8,hy+13],[8,hy+13],[17,hy+8],[12,hy+18+br],[0,hy+21+br],[-12,hy+18+br]],R.dark,{b:-.3}));for(const x of[-11,-4,4,10])b.part(()=>b.poly([[x-2,hy+11],[x+3,hy+11],[x+2,hy+16],[x-1,hy+16]],x===4?R.brass:R.bone,{b:.5}),.5);
  b.part(()=>b.ell(0,hy+4,7,5.5,Q,{b:1}));
  const sh=Z.open||blinkAt(t,1.9,5.6,5.9),lk=wv(t,1,D)*2;for(const s of[-1,1]){eye(b,s*11,hy-4,5.6,lk,1,sh,R.plum[1],R.brass);b.part(()=>b.tube([[s*18,hy-11-s*2],[s*5,hy-7+s]],[2.8,2.2],Q,{b:-1}),.7);b.ell(s*20,hy+8,4,3,Q,{b:1.4})}
  // crown of ladles
  const cr=hy-19;for(let i=-3;i<=3;i++){const a=-PI/2+i*.33+wv(t,2,D,i*.1)*.03,l=26-abs(i)*1.5,x=i*6.6,e=pt(x,cr,a,l,0);b.part(()=>{b.tube([[x,cr],e],1.6,R.steel,{b:.4});b.ell(e[0],e[1],7,6.4,R.steel,{b:.5});b.ell(e[0],e[1]-1,5,3.8,R.dark,{fl:0});b.ell(e[0],e[1]+.6,4,2,i%2?Q2:Q,{b:.8})})}
  b.part(()=>b.tube(bz([-22,cr+2],[0,cr+9],[22,cr+2],10),4,R.brass,{b:.4,tex:(s,d)=>s%8<1.4?-1.6:0}));for(let i=-2;i<=2;i++)b.part(()=>b.ell(i*9,cr+6-abs(i)*.9,2.5,2.5,i%2?R.teal:R.mag,{b:1}),.6)});
 // near arm slaps the belly; fists dyed to the elbow
 const fist=(x,y,s)=>{b.part(()=>b.ell(x,y,12,10.5,Q,{b:.1}));for(let k=0;k<4;k++)b.part(()=>b.ell(x-s*3+(s<0?k*0:0)-s*4,y-6+k*4.4,5.4,3,Q,{b:.5}),.66);b.part(()=>b.ell(x+s*3,y-9,4,5.5,Q,{b:.7,rot:s*.5}),.66)};
 if(pa){pad();arm()}fist(px1-3,py,1);const sl=max(0,wv(t,2,D,.1))*5;slv(-1,[[-46,-96+br],[-72,-88],[-80,-66+sl*.4],[-62,-46-sl]],.2);
 for(let i=0;i<3;i++){const x=-78+i*7;b.part(()=>b.tube([[x,-58+i*3],[x+wv(t,2,D,i*.1),-44+i*4]],[2.4,1.6],R.blue,{b:.2}),.6)}fist(-54,-44-sl,-1);
 b.rim(C('ffc58a'),-1,.45);b.rim(Q[4],1,.5);if(Z.tip)b.lie(Z.tip);fin(b,Z);b.out(g,X,Y,Z.f>0);};

R.stone0=rp('1c1a30 2e2d48 474a68 686f8c 929bb0 c2c8cf');

const bird=(b,x,y,t,D,i,flip=1)=>{const hop=max(0,wv(t,6,D,i*.31))>.86?2:0,pk=wv(t,2,D,i*.37)>.7?2:0,Q=[R.rust,R.blue,R.brass][i%3];y-=hop;b.part(()=>{b.poly([[x+flip*3,y-4],[x+flip*9,y-6],[x+flip*8,y-3]],Q,{b:-1});b.ell(x,y-4,4.6,3.8,Q,{b:.4,tex:(u,v)=>v>.15&&u*flip<.3?R.cream[4]:0});b.ell(x-flip*3,y-8+pk,3.2,3,Q,{b:.5})});b.p(x-flip*4,y-9+pk,INK);b.p(x-flip*6,y-8+pk,R.brass[4]);b.p(x-flip*7,y-7+pk,R.brass[3]);if(!hop){b.p(x-1,y,INK);b.p(x+1,y,INK)}};
const COATC=[R.blue,R.tweed,R.plum,R.teal,R.rust,R.stone0,R.brass,R.moss,R.bark].map(q=>q.map((c,i)=>mix(c,[0xff331a1a,0xff4a2c2a,0xff6a4a42,0xff8a6a5e,0xffa88c80,0xffc8b0a4][i]>>>0,.34)));
const hollis=(g,X,Y,t,D,Z={})=>{const b=buf(238,206,119,196),bare=Z.bare||0,cs=Z.cs===undefined?1:Z.cs,br=wv(t,2,D),sw=p=>wv(t,2,D,-.1-p),lean=wv(t,1,D)*2;
 // cross pole
 b.part(()=>b.tube([[2,2],[0,-120]],4.5,R.wood,{b:-1.2}));
 // one hanging coat: lapels, buttons, pocket, ragged hem, its own weave
 const coat=(x,y,w,h,q,p)=>{const Q=COATC[q%9],s=sw(p)*2.4,m=q%4,hw=w/2;b.part(()=>{b.poly([[x-hw*.62,y],[x+hw*.62,y],[x+hw*.95,y+h*.3],[x+hw+s*.5,y+h*.72],[x+hw*.96+s,y+h],[x+hw*.5+s,y+h-3],[x+hw*.2+s,y+h+2],[x-hw*.3+s,y+h-2],[x-hw*.6+s,y+h+2],[x-hw+s,y+h-1],[x-hw*1.02+s*.5,y+h*.7],[x-hw*.95,y+h*.3]],Q,{b:-.25,l:(u,v)=>.42-u*.42-v*.2,tex:(u,v,X2,Y2)=>{const f=sin((u-x)*.62+(v-y)*.05+q)*(v>y+h*.35?1:.4);return f+(m===0?((X2+Y2)%4?0:-.7):m===1?((u|0)%6===0||(v|0)%6===0?-.8:0):m===2?((X2+(Y2>>1))%5===0?.7:0):hash(X2>>1,Y2>>1,q)>.86?-.8:0)-(v>y+h-3?.8:0)}});});
  b.ln(x,y+7,x+s*.8,y+h-3,Q[0]);b.part(()=>{b.poly([[x-hw*.5,y],[x-1,y+1],[x-1,y+h*.42],[x-hw*.62,y+h*.2]],Q,{b:1.7});b.poly([[x+hw*.5,y],[x+1,y+1],[x+1,y+h*.42],[x+hw*.62,y+h*.2]],Q,{b:1.1})},.6);for(let i=0;i<2;i++){const by=y+h*.52+i*h*.2;b.ell(x+3+s*.5,by,1.6,1.6,R.brass,{b:.6})}b.r(x-hw*.7+s*.5,y+h*.6,hw*.42,1,Q[0]);b.r(x-hw*.7+s*.5,y+h*.6+1,hw*.42,1,Q[4])};
 // sleeves of the arms, hanging from the beam in layers
 const beam=x=>-112+abs(x)*.05+lean*x*.012;
 for(const s of cs<0?[1,-1]:[-1,1]){b.part(()=>b.tube([[0,beam(0)],[s*108*cs,beam(s*108)]],4,R.wood,{b:-.2,tex:(q,d)=>sin(d*6+q*.15)>.5?-1:0}));
  for(let k=-3;k<=3;k++)b.tube([[s*98*cs,beam(s*98)],[s*(110-abs(k)*1.5)*cs,beam(s*98)+k*4.5+wv(t,3,D,k*.1)]],[1.2,.6],R.rope,{b:.5+(k%2)*.6});
  for(let i=3-bare;i>=0;i--){const x=s*(28+i*19)*cs,q=(i*4+(s>0?2:5))%9,l=44-i*5,Q=COATC[q];b.part(()=>{b.poly([[x-13,beam(x)-5],[x+13,beam(x)-5],[x+12+sw(i*.06)*2,beam(x)+l-3],[x+5+sw(i*.06)*3,beam(x)+l],[x-2+sw(i*.06)*3,beam(x)+l-4],[x-9+sw(i*.06)*3,beam(x)+l+1],[x-12,beam(x)+12]],Q,{b:s>0?-.5:-.1,l:(u,v)=>.5-v*.45-u*.15,tex:(u,v,X2,Y2)=>sin(u*.7+i)*1+((X2+Y2)%4?0:-.5)+(q%3===1&&(v|0)%6===0?-.8:0)});b.tube([[x-12,beam(x)-3],[x+12,beam(x)-3]],5,Q,{b:s>0?0:.4})})}
  b.part(()=>b.tube([[s*92*cs,beam(s*92)-8],[s*92*cs,beam(s*92)+7]],3.5,[R.cream,R.plum][s>0?1:0],{b:.2,tex:q=>q%3<1?-1:0}))}
 // the mountain of coats
 if(bare)for(let i=0;i<26;i++){const y=-4-i*4,w=13-abs(i-13)*.3;b.tube([[-w,y+hash(i,1)*5],[0,y-2],[w,y+hash(i,2)*5]],2.6,R.rope,{b:-.6+hash(i,3)*1.2})}
 [[[4,-48,50,46,68],[3,-72,34,44,48],[3,-93,31,34,34],[2,-113,32,32,18]],[[3,-46,48,42,52],[3,-72,34,38,40],[2,-93,31,34,26],[2,-113,32,30,17]],[[2,-48,42,36,34],[2,-76,32,32,28],[2,-113,40,30,17]],[[2,-113,34,28,16]]][bare].forEach(([n,y,h,w,R0],r)=>{const ord=[...Array(n).keys()].sort((a,c)=>abs(c-(n-1)/2)-abs(a-(n-1)/2)||a-c);for(const i of ord){const e=i/(n-1)*2-1,j=hash(i,r,6);const yy=y+e*e*7+(j-.5)*5;coat(e*(R0-w*.4)+(j-.5)*5+lean*(-y/120),yy+br*(-y/110),w*(.95+j*.2),r?h+j*6:-yy-1+j*3,i*4+r*5+(i>1?2:0),(i+r)*.05)}});
 if(!bare)for(const[x,y,w]of[[-46,-55,8],[44,-58,8],[-32,-84,7],[31,-86,6],[52,-37,6],[-57,-34,6]])b.part(()=>b.ell(x,y,w,3,R.snow,{b:x<0?.7:.3}),.35);
 // a bird keeps house in his pocket
 if(bare<2){const bx=-24+lean*.5,byy=-52;bird(b,bx,byy+1,t,D,2);b.part(()=>b.poly([[bx-9,byy-2],[bx+8,byy-1],[bx+7,byy+11],[bx-8,byy+10]],R.rust,{b:-.1,tex:(x,y)=>((x|0)+(y|0))%4?0:-.8}));for(let i=0;i<4;i++)b.r(bx-8+i*4,byy,2,1,R.cream[5])}
 // straw and scarf at the neck
 b.at(lean,br*1.2,()=>{for(let k=-7;k<=7;k++)b.tube([[k*2,-114],[k*3.6+wv(t,3,D,k*.07)*.8,-100+abs(k)*.4-hash(k,2)*5]],[1.3,.6],R.rope,{b:hash(k,1)*1.4-.4});
  b.part(()=>b.tube(spl([[-20,-113],[0,-106],[20,-113]]),5,R.teal,{b:.5,tex:s=>s%6<1.4?-1.2:0}));b.part(()=>b.poly([[10,-110],[19,-111],[23+sw(.1)*4,-84],[25+sw(.2)*5,-74],[14+sw(.2)*5,-75],[13+sw(.1)*4,-88]],R.teal,{b:.4,tex:(x,y)=>(y|0)%6<1?-1.3:0}));for(let i=0;i<4;i++)b.ln(15+i*3+sw(.2)*5,-75,15+i*3+sw(.25)*6,-70,R.teal[4]);
  // sack head
  const tl=.06+lean*.02;b.part(()=>b.ell(0,-130,21,20,R.rope,{rot:tl,b:.2,j:a=>1+.03*sin(a*7),tex:(u,v,X2,Y2)=>((X2%3===0)!==(Y2%3===0)?-.45:0)+(noise(X2*.2,Y2*.2,4)-.5)*1.6+(u>.62?-.5:0)}));
  b.part(()=>b.poly([[7,-124],[17,-127],[17,-117],[9,-116]],R.plum,{b:.3,tex:(x,y)=>(x+y|0)%4?0:.8}),.5);for(const[x,y]of[[6,-122],[10,-127],[16,-121],[11,-116]])b.r(x,y,2,1,R.cream[5]);
  const sh=Z.open||blinkAt(t,2.2,2.5,6.4);// one brass button, one hollow with a light far inside
  b.part(()=>b.ell(-9,-132,6,sh?1.4:6,R.brass,{b:.5,tex:(u,v,X2,Y2,d)=>d>.55?.5:!sh&&abs(abs(u)-.24)<.13&&abs(abs(v)-.24)<.13?INK:-.4}));
  b.part(()=>b.ell(8,-132,5.4,sh?1.4:5.6,R.dark,{fl:.1,b:-.6}));if(!sh){b.ell(8+lean*.6,-132,2,2,R.brass,{b:1.6});b.p(8+lean*.6-1,-133,WHT)}
  b.tube([[-17,-141],[-4,-138]],1.4,R.bark,{b:-.6});b.tube([[3,-138],[15,-142]],1.4,R.bark,{b:-.6});b.part(()=>b.poly([[-3,-128],[3,-128],[0,-121]],R.rust,{b:.4}),.6);
  const mw=spl([[-14,-119],[-7,-115.5],[2,-115],[9,-117.5]],5);mw.forEach(([x,y])=>b.p(x,y,INK));for(let i=1;i<mw.length;i+=2)b.ln(mw[i][0],mw[i][1]-2,mw[i][0]+.5,mw[i][1]+2,R.bark[0]);
  // hat, snow, and a whole nest in the crown
  b.part(()=>b.poly([[-15,-148],[14,-149],[11,-164],[4,-161],[-3,-166],[-12,-163]],R.bark,{b:-.1,l:(u,v)=>.45-u*.6,tex:(x,y)=>(x+y|0)%4?0:-.6}));b.part(()=>b.ell(0,-147,32,5.5,R.bark,{b:.7,rot:-.05,j:a=>1+.05*sin(a*6)}));b.r(-14,-152,28,3,R.mag[1]);b.r(-14,-152,16,1,R.mag[2]);
  b.part(()=>b.ell(-22,-149,10,2.6,R.snow,{b:1}),.4);b.part(()=>b.ell(22,-151,9,2.6,R.snow,{b:.5}),.4);
  bird(b,-5,-167,t,D,0);bird(b,6,-168,t,D,1,-1);b.part(()=>b.ell(0,-165,16,5.5,R.wood,{b:-.5,j:a=>1+.16*sin(a*13),tex:(u,v,X2,Y2)=>hash(X2,Y2>>1,2)>.6?1.4:hash(X2>>1,Y2,3)>.7?-1.3:0}));for(let i=0;i<9;i++)b.ln(-14+i*3.4,-164+i%3,-18+i*4.4,-168+i%4*3,R.rope[2+i%3])});
 // snow on his shoulders, watchers on the beam
 for(const s of[-1,1])for(let i=0;i<4-bare;i++){const x=s*(30+i*18)*cs;b.part(()=>b.ell(x,beam(x)-8,9.5-i,3.2,R.snow,{b:s<0?.9:.5}),.35)}
 if(cs===1&&bare<2){bird(b,-66,beam(-66)-10,t,D,1);bird(b,72,beam(72)-9,t,D,0,-1);bird(b,88,beam(88)-8,t,D,2)}
 for(let i=0;i<4;i++){const s=i%2?1:-1,x=s*(52+i*9)*cs;if(!bare)b.ln(x,beam(x)+30,x+sw(i*.1)*2,beam(x)+42,R.cream[2])}
 b.rim(C('dff0ff'),1,.5);b.rim(C('dff0ff'),0,.4,-1);b.rim(C('6f8fd0'),-1,.35);if(Z.sink)b.sink(Z.sink);fin(b,Z);b.out(g,X,Y,Z.f>0)};

const singer=(g,X,Y,t,D,Z={})=>{const b=buf(306,220,184,210),ph2=Z.ph2,br=wv(t,2,D),jaw=Z.jaw!==undefined?Z.jaw:.5+.5*wv(t,2,D,.1),rk=wv(t,1,D),G=rp('10182a 1b2c45 2a4a63 41707e 6da09a b4d3b4');
 b.at(0,br*.8,()=>{
 // masts, rigging and torn sails behind
 const mast=(x,y,l,a,bb)=>{const e=pt(x,y,a+rk*.012,0,-l);b.part(()=>b.tube([[x,y],e],[3.6,2],R.wood,{b:bb,tex:s=>s%16<1.5?-1.4:0}));return e};
 const m1=mast(12,-80,104,.1,-.6),m2=mast(66,-88,76,.24,-.8);b.ln(m1[0],m1[1]+6,m2[0],m2[1]+4,R.bark[4]);b.ln(m2[0],m2[1]+4,108,-96,R.bark[4]);b.ln(m1[0],m1[1]+6,-30,-80,R.bark[4]);
 const sail=(x,y,w,h,p,Q)=>{const s=wv(t,2,D,p)*3,s2=wv(t,2,D,p-.15)*4;b.part(()=>{b.poly([[x-w*.5,y],[x+w*.5,y+4],[x+w*.56+s,y+h*.45],[x+w*.42+s2,y+h],[x+w*.2+s2,y+h*.78],[x+s2,y+h*1.08],[x-w*.18+s2,y+h*.74],[x-w*.42+s2,y+h*.95],[x-w*.6+s,y+h*.5]],Q,{b:-.7,l:(u,v)=>.3-u*.3-v*.3,tex:(u,v,X2,Y2)=>noise((u-s*(v-y)/h)*.13+p*30,v*.13,8)>(ph2?.58:.74)?NaN:sin((u-x)*.33+s*.3)*.9+((round(u-x)+400)%12===0?-1:0)+((X2+Y2)%5?0:-.4)})});b.part(()=>b.tube([[x-w*.6,y-1],[x+w*.6,y+4]],1.8,R.wood,{b:-.4}))};
 sail(m2[0]-5,m2[1]+13,42,40,.3,R.cream);sail(m1[0]-3,m1[1]+12,40,28,.1,R.cream);sail(m1[0]-7,m1[1]+46,58,42,.18,R.cream);
 for(let i=0;i<5;i++)b.r(m1[0]+i*3,m1[1]+wv(t,4,D,-i*.1)*2,3,4,R.teal[3-(i>>1)]);
 // tail fins of old net trailing out of the stern
 for(let i=0;i<5;i++)b.part(()=>b.tube(spl([[92,-34+i*7],[108,-28+i*7+wv(t,2,D,i*.1)*3],[119,-34+i*9+wv(t,2,D,i*.1-.2)*4]],5),[4,1.2],G,{b:-.7}));
 // hull as a shell: planks that follow the sheer, a stove-in side, lit ports
 b.part(()=>b.poly(spl([[-34,-24],[-40,-58],[-30,-86],[4,-78],[44,-76],[72,-84],[106,-104],[112,-78],[106,-42],[90,-14],[58,-3],[10,-2],[-20,-6],[-34,-24]],6),R.wood,{b:-.5,l:(u,v)=>.35-v*.55-u*.08,tex:(x,y,X2,Y2)=>{const q=y+(x-36)*(x-36)*.0032+sin(x*.03)*2,p=((q/8%1)+1)%1,row=floor(q/8),sm=((x+row*23+400)%44+44)%44;const hd=hypot((x-52)/(ph2?33:21),(y+36)/(ph2?22:15))+(hash(X2>>1,Y2>>1)-.5)*.28;if(hd<1)return((x+rk)%11+11)%11<2.6?R.bone[clamp(floor(3-(y+50)*.06),0,4)]:R.dark[hd<.7?0:1];if(hd<1.16)return -1.7;return(p<.13?-1.8:p<.28?.7:0)+(sm<1?-1.5:sm<3&&p>.4&&p<.6?-1.5:0)+(noise(x*.09,q*.5,row)-.5)*1.7+(noise(x*.06,y*.06,31)>.66?-.8:0)}}));
 // gilded rail and stern lantern-windows
 b.part(()=>b.tube(spl([[-32,-86],[4,-79],[44,-77],[72,-85],[107,-105]]),3,R.brass,{b:-.7,tex:s=>s%9<1.6?-1.3:0}));
 for(const[x,y]of[[2,-58],[22,-57],[88,-72]]){b.part(()=>b.ell(x,y,6,6,R.brass,{b:-.4}));b.ell(x,y,3.8,3.8,rp('b8742f e6a93a f9d667 fff3b5'),{fl:.4});b.ln(x-4,y,x+3,y,R.bark[1]);b.ln(x,y-4,x,y+3,R.bark[1])}
 for(let i=0;i<17;i++){const x=-22+hash(i,1)*120,y=-6-hash(i,2)*18-abs(x-36)*.08;b.ell(x,y,2+hash(i,3)*1.6,2,R.stone0,{b:.4});b.p(x,y,INK)}
 for(let i=0;i<8;i++){const x=-24+i*15;b.part(()=>b.tube(spl([[x,-79+hash(i,4)*6],[x+2+wv(t,2,D,i*.13)*1.5,-66],[x-1+wv(t,2,D,i*.13-.2)*3,-54+hash(i,6)*14]],4),[2.4,1],R.moss,{b:-.6}),.6)}
 // ---- the fish itself, pushing out of the bow
 const sk=(s=1)=>(u,v,X2,Y2)=>(noise(X2*.16,Y2*.16,9)-.5)*2.2*s+(hash(X2>>1,Y2>>1,3)>.9?.9:0),hx=-52-(Z.lunge||0),hy=-52+(Z.open?12:0),jd=Z.open?6:10+jaw*9;
 for(let i=0;i<4;i++)b.part(()=>b.poly([[-46+i*12,-80+i],[-38+i*12,-101+i*3+wv(t,2,D,i*.1)*2],[-30+i*12,-78+i]],G,{b:-.2,tex:(x,y)=>(x|0)%4===0?-1:0}));
 b.part(()=>b.ell(hx+8,hy+8+jd*.6,41,24,G,{b:-1,tex:sk(.8)}));                       // jaw
 b.part(()=>b.poly([[hx-42,hy+2],[hx+4,hy-8],[hx+18,hy+8],[hx+4,hy+16+jd],[hx-34,hy+12+jd]],R.mag,{b:-2,l:(u,v)=>.1+u*-.1,tex:(x,y,X2,Y2)=>{const q=hypot((x-hx-8)/26,(y-hy-9)/13);return q<.45?R.brass[4]:q<.65?((X2+Y2)%2?R.brass[3]:R.rust[3]):q<.95?R.rust[2]:q<1.2?((X2+Y2)%2?R.mag[1]:R.rust[1]):(Math.abs(sin((x+y)*.25))<.2?.9:0)}}),0);
 b.part(()=>b.tube(spl([[hx+12,hy+17+jd*.7],[hx-12,hy+13+jd*.9+br],[hx-30,hy+15+jd+br]],5),[7,4.5],R.mag,{b:-.4}),.7);
 for(let i=0;i<8;i++){const x=hx-38+i*6.4,l=9+((i*7)%4)*3;b.part(()=>b.poly([[x-2.4,hy+17+jd-abs(i-2)*.5],[x+2.4,hy+18+jd-abs(i-2)*.5],[x-1.5,hy+17+jd-l]],R.bone,{b:.3,l:(u)=>.5-u*.6}),.66)}
 b.part(()=>b.tube(spl([[hx-41,hy+14+jd],[hx-16,hy+22+jd],[hx+14,hy+20+jd]],5),5,G,{b:.2,tex:sk(.5)}));
 b.part(()=>b.ell(hx+8,hy-12,46,27,G,{b:.1,rot:.1,j:a=>1+.025*sin(a*9),clip:(x,y)=>y<16-(x+44)*-.02-(x<0?0:-x*.35),tex:sk()}));                       // skull
 b.part(()=>b.tube(spl([[hx-39,hy-2],[hx-24,hy+5],[hx-4,hy+4],[hx+16,hy+10]],5),[5,4],G,{b:.7,tex:sk(.5)}));
 for(let i=0;i<9;i++){const x=hx-36+i*5.7,l=12+((i*5)%4)*4,y=hy+4+(i?3:0);b.part(()=>b.poly([[x-2.6,y],[x+2.6,y+1],[x+.5,y+l]],R.bone,{b:.5,l:(u)=>.5-u*.6}),.66)}
 for(let i=0;i<3;i++)b.part(()=>b.tube(spl([[hx+36+i*7,hy-20],[hx+41+i*7+br,hy-4],[hx+36+i*7,hy+13]],4),2,G,{b:-.5}),.7);
 // moon-blind eye that follows the lantern
 const sh=Z.open||blinkAt(t,1.6,5.2);b.part(()=>b.ell(hx-10,hy-15,11.5,11,G,{b:-.9}));if(sh)b.part(()=>b.ell(hx-10,hy-15,9,8.5,G,{b:.6,tex:(u,v)=>abs(v-.2)<.1?-3:0}));else{b.part(()=>b.ell(hx-10,hy-15,9,8.5,R.ghost,{b:.6,tex:(u,v,X2,Y2,d)=>d>.8?-1.6:0}));const lx=wv(t,1,D)*1.5;b.ell(hx-13+lx,hy-15,4.6,5,ph2?R.rust:R.teal,{fl:.2,b:-.6});b.ell(hx-13+lx,hy-15,2.4,4,R.dark,{fl:0,b:-1});b.r(hx-16+lx,hy-19,3,2,WHT);b.p(hx-6,hy-11,R.ghost[5])}
 b.part(()=>b.tube(spl([[hx-24,hy-22],[hx-10,hy-28],[hx+5,hy-20]],5),[2.6,3.6],G,{b:.5,tex:sk(.4)}));
 // pectoral fin: a rag of sail that drags
 b.part(()=>b.poly([[hx+22,hy+24],[hx+36,hy+18],[hx+48+br*2,hy+44],[hx+38+br*2,hy+42],[hx+32+br*3,hy+50],[hx+24+br*2,hy+42],[hx+14+br*2,hy+47]],G,{b:.2,tex:(x,y)=>sin((x-hx-28)*1.1-(y-hy)*.2)>.5?-1.2:.2}));
 // ---- the singer: a carved figurehead bolted to the brow, holding out the lamp
 const fx=hx-4,fy=hy-39,Wd=R.wood,sg=max(0,wv(t,4,D)),ar=wv(t,2,D)*1.5+(Z.open?10:0),LX=Z.lx||0,LY=Z.ly||0;
 b.part(()=>b.poly(closed([[fx+18,fy+10],[fx+2,fy+12],[fx-7,fy+3],[fx-7,fy-10],[fx-1,fy-16],[fx+7,fy-8],[fx+15,fy+2]]),R.brass,{b:-.6,tex:(x,y)=>((x*.8+y*1.1)%6+6)%6<1.4?-1.4:0}));
 b.part(()=>b.poly([[fx-6,fy-12],[fx+3,fy-14],[fx+5,fy-2],[fx-7,fy+1]],Wd,{b:.8}));
 b.part(()=>b.tube(spl([[fx+3,fy-26],[fx+11,fy-22],[fx+15,fy-12+br],[fx+22,fy-5+br]],5),[6,2],Wd,{b:-.7,tex:(s,d)=>sin(d*8+s*.2)>.3?-1:0}));
 b.part(()=>b.ell(fx-2,fy-23,7,8,Wd,{b:1.2,tex:(u,v,X2,Y2)=>Y2%5===0&&u>.1?-.6:0}));b.part(()=>b.ell(fx+1,fy-28,7.5,4.6,Wd,{b:-.6,rot:.3}));
 b.r(fx-7,fy-25,3,1,INK);b.r(fx-2,fy-25,3,1,INK);b.p(fx-6,fy-23,R.blue[4]);b.p(fx-1,fy-22,R.blue[4]);b.ell(fx-4,fy-18.5+sg*.6,1.8,1+sg*2.2,R.dark,{fl:0,b:-1});
 for(let i=-2;i<=2;i++)b.part(()=>b.tube([[fx+i*2.6+1,fy-31+abs(i)],[fx+i*4+1,fy-37+abs(i)*1.4]],[1.4,.6],R.brass,{b:.5}),.6);
 const rod=spl([[fx-5,fy-8],[fx-15,fy-23+ar],[fx-27+LX*.4,fy-35+ar+LY*.25],[fx-41+LX*.85,fy-31+ar+LY*.7],[fx-46+LX,fy-20+ar+LY]],7);b.part(()=>b.tube(rod,[3,1.5],R.wood,{b:.3,tex:s=>s%8<1.3?-1.3:0}));b.part(()=>b.tube([[fx-1,fy-10],[fx-9,fy-9],[fx-15,fy-19+ar]],2.2,Wd,{b:1}));
 const lx=fx-46+LX+wv(t,2,D,.12)*4,ly=fy-3+ar+LY;b.ln(fx-46+LX,fy-20+ar+LY,lx,ly-10,R.stone0[4]);b.part(()=>{b.poly([[lx-5,ly-7],[lx+5,ly-7],[lx+8,ly+6],[lx-8,ly+6]],Z.dark?R.stone0:Z.hot?RED.slice(1):rp('b8742f e6a93a f9d667 fff3b5 fffdf0'),{l:(u,v)=>.9-hypot(u,v-.2)*.9});b.poly([[lx-7,ly-7],[lx,ly-13],[lx+7,ly-7]],R.brass,{b:-.3});b.r(lx-9,ly+6,18,3,R.brass[2]);b.r(lx-9,ly+6,18,1,R.brass[4])});for(const u of[-4,4])b.ln(lx+u*.9,ly-7,lx+u*1.3,ly+5,R.brass[1]);b.p(lx-1,ly+1,WHT);b.r(lx-1,ly-2,2,5,WHT);
 singer.lamp=[lx,ly+br*.8]});
 b.rim(C('ffc070'),-1,.55);b.rim(C('6f90c8'),1,.45);b.rim(C('8fb0d8'),0,.3,-1);if(Z.sink)b.sink(Z.sink);fin(b,Z);b.out(g,X,Y,Z.f>0)};


/* ================================================================ shared by the four */
COMBAT.FX.unpick=FA.unpick;
COMBAT.FX.mote={d:.8,lit:1,draw(g,s,x,y,o,q){for(let i=0;i<4;i++){const u=s/.8,a=hash(i,q)*TAU;rect(g,x+cos(a)*18*u,y-u*22+sin(a)*6,2,2,u<.5?'#d2f3c0':'#55a58c')}}};
COMBAT.FX.song={d:1.3,lit:1,draw(g,s,x,y,o){const r=14+s*95;for(let k=0;k<44;k++){const a=k/44*TAU+s;if(hash(k,3)>s*.75)rect(g,x+cos(a)*r,y+sin(a)*r*.6,2,1,s<.6?'#fff3b5':'#97b9cb')}}};
COMBAT.FX.wind={d:.55,draw(g,s,x,y,o,q){for(let i=0;i<16;i++){const u=s/.55,l=20+u*(o.r||150)*(.5+hash(i,q)),a=o.a+(hash(i,2,q)-.5)*1;const X=x+cos(a)*l,Y=y+sin(a)*l*.6-8;line(g,X,Y,X+cos(a)*(16-14*u),Y+sin(a)*(9-8*u),i%3?'#cbd5e2':'#fffdf0')}}};
COMBAT.FX.splash={d:.7,draw(g,s,x,y,o,q){const R_=[P.teal,P.plum,P.gold][o.c||0];COMBAT.art.burst(g,s,18,q,x,y,{c:R_.slice(1),v:110,len:4,sp:2.4,d:.5,g:240});if(s<.4)disc(g,x,y,10+s*60,5+s*30,dither(R_[3],.5-s))}};
COMBAT.SHOTS.moth=(g,x,y,s)=>{const f=abs(sin(s.t*20)),b='#efe6cb';disc(g,x,y+1,2,3,'#4c4562');for(const q of[-1,1]){rect(g,x+(q<0?-5:1),y-1-round(f*3),4,3,b);rect(g,x+(q<0?-3:1),y+2-round(f*2),2,2,'#a89ea0');px(g,x+q*3,y-round(f*3),'#6d3680')}};
const gone=(e,c)=>{e.dead=1;fx('undone',e.x,e.y,{c})};
const mine=e=>{for(const q of COMBAT.live)if(q.by===e.id)q.cancel()};
// throw away what it was doing and lie open for s seconds
const expose=(e,s,why)=>{if(e.open||e.dying||e.dead)return;mine(e);e.lunge=0;e.hop=0;e.lanes=null;e.open=1;e.openT=e.t+s+.1;fx('slam',e.x,e.y,{r:44});sfx('bossopen');shake(7);if(why)emit('num',e.x,e.y-(FOES[e.k].hgt||90),why,'good');COMBAT.run.set(e.id,{w:0,g:function*(){pose(e,'open',s);yield s;e.open=0;pose(e,'idle',.1);sfx('bossup');yield .5}()})};
const once=(e,k,s)=>{if(!(e.told=e.told||{})[k]){e.told[k]=1;emit('num',e.x,e.y,s,'teach')}};
const mid=()=>{const[x,y,w,h]=box();return[x+w/2,y+h/2]},inBox=(x,y,m=16)=>{const[X,Y,w,h]=box();return[clamp(x,X+m,X+w-m),clamp(y,Y+m,Y+h-m)]};
const lamps=G_=>G.heroes.filter(h=>h.st!=='down');
const boss=(k,o)=>{FOES[k]={boss:1,heavy:2,touch:0,shadow:false,coins:12,...o}};
const base=(g,x,y,rx,ry)=>put(g,memo('bs'+rx,()=>layer(rx*2+2,ry*2+2,q=>{disc(q,rx+1,ry+1,rx,ry,dither('#0a0814',.45));disc(q,rx+1,ry+1,rx*.75,ry*.72,dither('#0a0814',.8))})),x-rx-1,y-ry-1);
const dieing=e=>e.dying?clamp(e.dying/2.6,.01,.99):0;

/* ================================================================ 1. THE WRECK-SINGER. Trip her when she charges; sling a partner into the lamp when she sings. */
const LAMP=e=>{const[st,k]=state(e),u=st==='song'?ease(min(1,k*5,(1-k)*6)):st==='swing'?ease(min(1,k*4,(1-k)*4)):0;return st==='swing'?[-26*u,72*u]:[-34*u,34*u]};
const skiffArt=()=>memo('skiff',()=>{const b=new B(60,44,30,36);b.part(()=>b.tube([[4,-12],[7,-30]],1.8,R.wood,{b:-.4}));b.part(()=>b.poly([[5,-28],[20,-20],[14,-14],[6,-14]],R.cream,{b:-.6,tex:(x,y)=>noise(x*.2,y*.2,3)>.7?NaN:0}));b.part(()=>b.poly([[-27,-16],[-20,-14],[18,-14],[26,-19],[20,-3],[10,0],[-16,0],[-23,-5]],R.wood,{b:-.1,l:(u,v)=>.4-v*.5,tex:(x,y)=>((y+x*x*.006)%5+5)%5<1?-1.6:(noise(x*.2,y*.6,2)-.5)*1.6}));b.part(()=>b.tube([[-27,-16],[-10,-14],[12,-14],[26,-19]],1.6,R.brass,{b:-.3}));b.rim(C('ffd9a0'),-1,.4);return b.bake()});
FOES.skiff={name:'Skiff',hp:26,r:13,part:1,heavy:2,hgt:20,col:'wood',coins:1,touch:12,touching:e=>e.run>0,box:[-30,-36,60,44],
 step(e,dt){if(e.run>0){e.run-=dt;const w=move(e,e.vx*dt,0);if(floor(e.t*12)!==floor((e.t-dt)*12))fx('puff',e.x-Math.sign(e.vx)*20,e.y);if(w||e.run<=0){e.run=0;e.left=4;fx('dust',e.x,e.y);sfx('bonk')}}else if((e.left-=dt)<=0)gone(e,'wood')},draw(g,e,x,y){put(g,skiffArt(),x-30,y-36+(e.run>0?round(sin(e.t*18)):0),{flip:e.vx>0})}};
FOES.singerlamp={name:'Lamp',hp:9999,r:13,part:1,heavy:2,touch:0,coins:0,hgt:14,fly:1,guard:(e,o)=>o.kind!=='sling'&&o.kind!=='super',take:()=>.01,
 hurt(e,n,o){const s=G.ents.find(q=>q.id===e.own);if(s&&o.kind==='sling'&&!s.dark){s.dark=7;fx('splinters',e.x,e.y-e.z,{n:24,c:'gold'});sfx('glass');COMBAT.hit(s,40,{kind:'lamp'});expose(s,6,'The lamp is out!')}},
 step(e,dt){},draw(g,e,x,y){const s=G.ents.find(q=>q.id===e.own);if(!s||s.dead||s.dark>0)return;const Y=y+round(e.z),hot=s.st==='song';for(let i=0;i<20;i++){const a=i/20*TAU+G.t;if(i%4)rect(g,x+cos(a)*15,Y+sin(a)*8,2,1,hot?P.gold[4]:P.gold[2])}}};
boss('wrecksinger',{name:'The Wreck-Singer',sub:'Something down here still wants company',hp:1100,r:30,hgt:112,col:'wood',box:[-228,-214,456,222],body:[[0,-6,37,17],[76,-10,70,20]],
 init(e){const l=spawnFoe('singerlamp',e.x-58,e.y+6);l.own=e.id;l.z=94;e.lamp=l.id;e.side=1},
 take:(e,o)=>o.kind==='trip'||o.kind==='lamp'?1:e.open?1.3:.5,
 hurt(e,n,o){if(o.kind==='trip'&&e.lunge)expose(e,6,'Tripped!')},
 draw(g,e,x,y){const[st,k]=state(e),[lx,ly]=LAMP(e),s=e.flip?-1:1;base(g,x+s*40,y,118,11);
  singer(g,x+s*44,y,e.bound>0?0:e.t%8,8,{f:e.flip?1:-1,ph2:e.ph,open:e.open,dark:e.dark>0,hot:st==='song',lx,ly,dead:dieing(e),jaw:st==='bite'?.4+k*1.3:st==='chomp'?1.7*(1-k):st==='charge'?1.2+.3*sin(e.t*40):st==='song'?.9+.3*sin(e.t*7):undefined,lunge:st==='chomp'?sin(k*PI)*16:st==='bite'?-6*k:0});
  if(!e.dark&&!e.dying){const X=x-s*(58-lx),Y=y-94+ly;glow(g,X,Y,st==='song'?26:17,'#c8803a',.5)}if(e.open)COMBAT.art.stars(g,x-s*8,y-92,e.t)},
 brain:{gap:[.7,1.3],idle(e,dt){const h=near(e);if(!h)return;const[X,Y,w,hh]=box(),hx=e.side>0?X+w-112:X+112;e.flip=e.side<0;const d=hypot(hx-e.x,h.y-e.y);if(d>6)move(e,clamp(hx-e.x,-40*dt,40*dt),clamp(clamp(h.y,Y+60,Y+hh-14)-e.y,-30*dt,30*dt))},
  attacks:[{id:'charge',w:3,cd:9,*run(e){const[X,Y,w]=box(),a=e.side>0?PI:0,to=e.side>0?X+112:X+w-112,len=abs(to-e.x)+36;once(e,'trip','She is going to run at you! Stand on both sides of her path, thread tight');pose(e,'bite',1.35);sfx('horn');yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len,w:58,t:1.35,dmg:0,fx:0,by:e.id});pose(e,'charge',3);sfx('charge');e.lunge=1;const got=new Set;let n=0;
     yield dt=>{n+=dt;e.lunge=1;const v=min(300,90+n*700),q=move(e,cos(a)*v*dt,0);if(floor(n*14)!==floor((n-dt)*14)){fx('puff',e.x,e.y);shake(2)}for(const h of G.heroes)if(!got.has(h)&&h.st!=='down'&&h.z<20&&dist(e,h)<e.r+9){got.add(h);COMBAT.strikeHero(h,18,cos(a),h.y<e.y?-.7:.7)}return q||(a?e.x<=to:e.x>=to)};
     e.lunge=0;e.side*=-1;pose(e,'idle',.1);fx('slam',e.x,e.y,{r:36});shake(5);sfx('bonk');yield .9;e.flip=e.side<0}},
   {id:'bite',w:2,range:[0,120],*run(e){const h=near(e),a=e.flip?0:PI;pose(e,'bite',.8);sfx('growl');yield COMBAT.tele({k:'cone',x:e.x,y:e.y-4,a,r:98,sp:.7,t:.8,dmg:16,by:e.id});pose(e,'chomp',.35);sfx('chomp');yield 1}},
   {id:'song',w:3,cd:14,*run(e){once(e,'sling','Throw your partner at her lamp: hold the thread, aim, then strike');pose(e,'song',5);sfx('song');let n=0,q=null;yield dt=>{const o=n;n+=dt;if(e.dark>0)return true;const s=e.flip?1:-1,mx=e.x+s*44;if(floor(n*1.6)!==floor(o*1.6))fx('song',e.x+s*58,e.y+4);for(const h of G.heroes)if(!h.brace&&!h.z&&(h.st==='free'||h.st==='strike')){const d=hypot(mx-h.x,e.y-h.y);if(d>12){const v=(e.ph?66:54)*dt;move(h,(mx-h.x)/d*v,(e.y-h.y)/d*v)}}
     if(n>3.7&&!q)q=COMBAT.tele({k:'cone',x:e.x,y:e.y-4,a:s>0?0:PI,r:112,sp:.8,t:1.1,dmg:20,by:e.id});return n>=4.8};if(q){pose(e,'chomp',.35);sfx('chomp')}yield 1}},
   {id:'haul',w:2.4,cd:10,*run(e){const[X,Y,w,h]=box(),s=e.side>0?1:-1,L=[.3,.5,.7,.9].map(k=>Y+20+(h-34)*k);const n=e.ph?3:2,skip=floor(G.rand()*4),go=L.filter((_,i)=>n===3?i!==skip:(i+skip)%2===0);pose(e,'swing',1.3);sfx('haul');const T_=go.map(y=>COMBAT.tele({k:'line',x:s>0?X+4:X+w-4,y,a:s>0?0:PI,len:w-130,w:28,t:1.15,dmg:0,fx:0,by:e.id}));yield T_[0];for(const y of go){const b=spawnFoe('skiff',s>0?X+18:X+w-18,y);b.vx=s*(e.ph?235:200);b.run=(w-150)/abs(b.vx);b.left=4;b.awake=1}sfx('charge');yield 1.4}},
   {id:'spit',w:2,range:[70,900],*run(e){const h=near(e),a=COMBAT.aim(e,h),n=e.ph?7:5;pose(e,'bite',.75);sfx('growl');const L=[];for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.2;L.push(q);COMBAT.tele({k:'line',x:e.x+cos(q)*34,y:e.y+sin(q)*20,a:q,len:120,w:7,t:.75,dmg:0,fx:0,by:e.id})}yield .75;pose(e,'chomp',.3);sfx('spit');for(const q of L)COMBAT.shoot({k:'needle',x:e.x+cos(q)*34,y:e.y+sin(q)*20,vx:cos(q)*165,vy:sin(q)*165,dmg:9,life:3});yield .8}},
   {id:'tide',w:2,ph:1,cd:9,*run(e){once(e,'tide','Run close to her! The ring around her is safe');pose(e,'swing',1.5);sfx('haul');yield COMBAT.tele({k:'ring',x:e.x,y:e.y,r0:84,r:300,t:1.5,dmg:15,by:e.id});shake(7);yield .8}}]},
 *half(e){e.hop=0;e.open=0;e.lanes=null;pose(e,'song',1.6);sfx('roar');shake(8);yield 1.6;const[X,Y,w,h]=box();for(const k of[.3,.7]){const x=X+w*k,y=Y+h*.8;fx('arrive',x,y);spawnFoe('crab',x,y).awake=1}},
 die(e){const l=G.ents.find(q=>q.id===e.lamp);if(l)l.dead=l.gone=1}});

/* ================================================================ 2. THE MOTHER OF MOTHS. Striking her does nothing. Catch the five lost cocoons on the thread and carry them to her. */
const cocoonArt=()=>memo('cocoonS',()=>{const b=new B(24,32,12,28);b.part(()=>b.ell(0,-13,8,12,R.ghost,{b:.5,tex:(u,v)=>((v*6+u*2)%1.7+1.7)%1.7<.5?-1.5:.2}));b.rim(C('ffd9a0'),-1,.3);return b.bake()});
FOES.cocoon={name:'Cocoon',hp:99,r:10,part:1,heavy:2,touch:0,coins:0,hgt:26,fly:1,guard:()=>true,step(){},draw(g,e,x,y){if(e.pry>0)COMBAT.art.stars(g,x,y-30,e.t*2);const j=e.pry>0?round(sin(e.t*50)*2):e.hook?round(sin(e.t*9)*2):hash(floor(e.t*2),e.id)>.8?round(sin(e.t*40)):0;if(!e.shut)glow(g,x,y-13,19,'#4f8a66',.5);put(g,cocoonArt(),x-12+j,y-28-(e.hook?7+round(sin(e.t*6)*2):0));if(!e.hook&&!e.shut)for(let i=0;i<3;i++){const a=G.t*2+i*TAU/3;rect(g,x+cos(a)*14,y+sin(a)*6,2,1,'#d2f3c0')}}};
FOES.silk={name:'Silk',hp:16,r:10,part:1,heavy:2,touch:0,coins:0,hgt:36,col:'cream',box:[-20,-46,40,54],step(e,dt){const h=G.heroes[e.who];if(h.st==='down'||e.t>5||yanked(e,h,dt)){if(e.t<=5)emit('num',e.x,e.y-46,'Free!','good');gone(e,'cream');return}hold(h);h.x=e.x;h.y=e.y-1},
 draw(g,e,x,y){const b=buf(48,56,24,50);b.part(()=>b.ell(0,-19,11,20,R.bone,{b:-.1,tex:(u,v)=>{const q=((v*8+u*3)%1.5+1.5)%1.5;return q<.35?-1.4:q>1.15&&abs(u)<.75?NaN:.2}}));b.out(g,x+round(sin(e.t*24)),y)}};
const give=(e,c)=>{c.dead=c.gone=1;e.n=(e.n||0)+1;e.hp=max(1,round(e.max*(1-e.n/5)));mine(e);for(const s of COMBAT.shot)emit('shotEnd',s.id,0),s.end=1;fx('mend',e.x,e.y);sfx('lullaby');emit('num',e.x,e.y-150,e.n<5?e.n+' of 5':'All of them.','good');for(const h of G.heroes)if(h.st!=='down')h.hp=min(h.max,h.hp+12);
 COMBAT.run.set(e.id,{w:0,g:function*(){if(e.n>=5){e.inv=99;emit('clear');for(const f of foes())if(f!==e){f.dead=1;fx('undone',f.x,f.y,{c:'cream'})}pose(e,'calm',1e6);yield 3.2;e.dead=1;e.inv=0;emit('bossEnd',e.id);yield 1e9}pose(e,'calm',3.6);e.stir=e.t+3.6+(e.n<2?11:14);yield 3.6}()})};
// her wings are large: draw them while her area opens, so nothing stops when she wakes
MOD.enter.push(A=>{if(A.id==='orchard_nest')for(let n=0;n<12;n++){wing(n,0);wing(n,1)}});
boss('mothmother',{name:'The Mother of Moths',sub:'She is only missing five',hp:1000,r:18,hgt:128,fly:1,prop:1,col:'plum',box:[-124,-232,248,240],body:[[0,-2,22,10]],
 guard(e,o){if(o.kind==='strike')once(e,'no','Do not hit her. Carry the five cocoons to her with the thread');fx('mote',e.x,e.y-50);return true},step(){},
 init(e){const[X,Y,w,h]=box();e.coc=[[.12,.42],[.88,.42],[.16,.88],[.84,.88],[.5,.93]].map(([a,b])=>spawnFoe('cocoon',X+w*a,Y+h*b).id);e.stir=e.t+9},
 draw(g,e,x,y){const[st,k]=state(e),low=st==='calm'||e.bound>0,z=low?0:10+round(sin(e.t*2)*4);base(g,x,y,low?34:28,7);const n=e.n||0;
  mother(g,x,y-108-z,e.t%8,8,{n,op:low?1:st==='eyes'?1:n>3?.7:undefined,fr:e.bound>0?6:st==='tell'?(k<.6?6:5):st==='gust'?floor(e.t*22)%12:low?floor(e.t*3)%12:undefined,beat:e.ph?7:4});
  if(st==='eyes')for(const s of[-1,1])for(const[u,v]of[[66,-158],[53,-74]])glow(g,x+s*u,y+v-z+4,12+k*10,'#7fe0a8',.7)},
 brain:{gap:[.8,1.5],idle(e,dt){const[x,y]=mid(),[,,w,h]=box(),a=e.t*.55;steer(e,x+cos(a)*w*.2,y+sin(a*2)*h*.13,e.ph?46:34,dt)},
  attacks:[{id:'gust',w:2,cd:6,*run(e){const h=near(e),a=COMBAT.aim(e,h);pose(e,'tell',1);sfx('swell');yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a,r:210,sp:.55,t:1,dmg:4,fx:'dust',by:e.id});pose(e,'gust',.9);sfx('gust');let n=0;yield dt=>{if(floor(n*6)!==floor((n+dt)*6))fx('wind',e.x,e.y,{a,r:190});n+=dt;for(const o of G.heroes)if(!o.brace&&o.st!=='down'&&!o.z){const d=dist(e,o),b=atan2(sin(COMBAT.aim(e,o)-a),cos(COMBAT.aim(e,o)-a));if(d<220&&abs(b)<.75)move(o,cos(a)*175*dt,sin(a)*120*dt)}return n>.9}}},
   {id:'swarm',w:3,cd:4,*run(e){pose(e,'tell',.8);sfx('flutter');yield .8;for(let i=0;i<(e.ph?9:6);i++){const a=i*2.4+e.t;pose(e,'gust',.3);COMBAT.shoot({k:'moth',x:e.x+cos(a)*30,y:e.y+sin(a)*16,vx:cos(a)*78,vy:sin(a)*60,dmg:6,life:4.6,home:1.5,r:5,z:16});yield .17}yield .7}},
   {id:'eyes',w:2,cd:8,*run(e){const h=near(e),a=COMBAT.aim(e,h);pose(e,'eyes',1.1);sfx('stare');let q;const L=e.ph?[-1,-.5,0,.5,1]:[-.7,0,.7];for(const d of L)q=COMBAT.tele({k:'line',x:e.x,y:e.y,a:a+d,len:300,w:22,t:1.1,dmg:11,by:e.id});yield q;if(e.ph){pose(e,'eyes',.9);for(const d of[-.75,-.25,.25,.75])q=COMBAT.tele({k:'line',x:e.x,y:e.y,a:a+d,len:300,w:22,t:.9,dmg:11,by:e.id});yield q}yield .8}},
   {id:'dust',w:2,cd:6,*run(e){pose(e,'gust',.6);sfx('flutter');for(let i=0;i<(e.ph?6:4);i++){const h=G.heroes[i%2],t=h.st==='down'?near(e):h;if(!t)return;COMBAT.tele({k:'circle',x:t.x,y:t.y,r:30,t:1,dmg:10,by:e.id,cb:()=>COMBAT.hazard({x:t.x,y:t.y,r:1,life:.1,dmg:0,col:'plum'})});sfx('drop');yield .45}yield 1}},
   {id:'silk',w:2,cd:12,*run(e){const h=near(e);once(e,'silk','Partner caught in silk? Pull the thread tight, or strike the silk');pose(e,'tell',1);sfx('spool');let got=null;const q=COMBAT.tele({k:'circle',x:h.x,y:h.y,r:25,t:1,dmg:5,follow:h.i,by:e.id,fx:'dust',cb:l=>got=l[0]});yield q;if(got){const s=spawnFoe('silk',got.x,got.y+1);s.who=got.i;s.awake=1;sfx('tie')}yield 1}}]},
 *half(e){e.hop=0;e.open=0;e.lanes=null;pose(e,'gust',1.4);sfx('wail');shake(6);yield 1.4;const[X,Y,w,h]=box();for(const k of[.25,.75]){fx('arrive',X+w*k,Y+h*.6);spawnFoe('wisp',X+w*k,Y+h*.6).awake=1}}});
// carrying: the thread picks a cocoon up; a blow to either hero, or letting it slip, drops it
MOD.update.push(dt=>{const m=G.ents.find(e=>e.k==='mothmother'&&!e.dead);if(!m||G.busy)return;for(const c of G.ents){if(c.k!=='cocoon'||c.dead)continue;c.shut=m.t<m.stir?1:0;if(c.shut)continue;if(!m.woke||m.woke!==m.stir){m.woke=m.stir;sfx('stir');emit('num',m.x,m.y-136,'They are stirring!','good')}const p=G.thread.path.length?onThread(c.x,c.y):null,ok=p&&G.heroes.every(h=>h.st!=='down'&&h.st!=='hurt'&&h.st!=='held');
 if(!c.hook){c.pry=ok&&p.d<15&&!G.ents.some(o=>o.hook&&!o.dead)?(c.pry||0)+dt:0;if(c.pry>1.3){c.pry=0;c.hook=1;sfx('hook');once(m,'carry','Got one! Walk it to her together, slowly, with the thread between you')}continue}
 if(!ok||p.d>44){c.hook=0;fx('dust',c.x,c.y);sfx('drop');continue}const v=min(1,64*dt/(p.d||1));const[x,y]=inBox(c.x+(p.x-c.x)*v,c.y+(p.y-c.y)*v,10);c.x=x;c.y=y;if(hypot(c.x-m.x,(c.y-m.y)*1.3)<50&&m.st!=='calm')give(m,c)}});

/* ================================================================ 4. THE DYER KING. He can only be marked by his own colour: step in the matching pool. Trip him when he waddles and anything works. */
const CN=['TEAL','MAGENTA','GOLD'],DY=['teal','plum','gold'],DR=()=>[R.teal,R.mag,R.brass];
const kingQ=(e,o=0)=>{const S_=DR(),k=ease(clamp((e.t-(e.colT||-9))/.5)),a=S_[((e.was??e.col)+o)%3],b=S_[(e.col+o)%3];return a.map((c,i)=>FA.mix(c,b[i],k))};
const setCol=(e,c)=>{if(c===e.col)return;e.was=e.col;e.col=c;e.colT=e.t;fx('splash',e.x,e.y-40,{c});sfx('recolour')};
const inPool=(h,p)=>hypot(h.x-p[0],(h.y-p[1])/.55)<40;
boss('dyerking',{name:'The Dyer King',sub:'He has never once matched',hp:1900,r:36,hgt:150,col:'gold',coins:16,box:[-126,-190,252,198],body:[[0,-6,46,18]],
 init(e){const[X,Y,w,h]=box();e.col=0;e.nextCol=18;e.gap=1;e.pools=[[X+w*.13,Y+h*.6,0],[X+w*.5,Y+h*.82,1],[X+w*.87,Y+h*.6,2]].map(p=>p.map(round))},
 // he waits for the first lesson: nobody is hit before somebody has found his colour
 tick(e){if(e.taught||e.dying)return;if(e.t>2.4)once(e,'col','He is '+CN[e.col]+' now. Step into the '+CN[e.col]+' pool, then strike him');if(e.t>20||G.heroes.some(h=>h.dye===e.col))e.taught=1;else e.gap=1},
 // the wrong colour still hurts him a little, and he says which one is right
 take(e,o){if(e.open)return 1.3;if(o.kind!=='strike'||o.by===undefined)return .6;if(G.heroes[o.by].dye===e.col)return 1.1;if(!(e.nag>e.t)){e.nag=e.t+9;emit('num',e.x,e.y,'Wrong colour, so it hardly hurts. Step into the '+CN[e.col]+' pool','teach')}return .35},hurt(e,n,o){if(o.kind==='trip'&&e.lunge)expose(e,6,'Timber!')},
 draw(g,e,x,y){const[st,k]=state(e),z=e.hop||0,t=e.t%8;base(g,x,y,max(20,58-z*.4|0),9);const Z={q:kingQ(e),q2:kingQ(e,1),f:e.flip?1:-1,dead:dieing(e)};
  if(e.open){Z.tip=e.flip?-1:1;Z.open=1;Z.f=-1}else if(st==='tell')Object.assign(Z,{pa:.01+k*.75,py:-24*k,px:6*k});else if(st==='sweep')Object.assign(Z,{pa:.75-ease(k*1.5)*2.9,px:-ease(k*1.5)*66,py:-24+ease(k*1.5)*44});else if(st==='raise')Object.assign(Z,{pa:.01-.25*sin(k*PI*4),py:-30*sin(k*PI)});
  king(g,x+(st==='waddle'?round(sin(e.t*16)*4):0),y-z-(st==='waddle'?round(abs(sin(e.t*16))*5):0),t,8,Z);if(e.open)COMBAT.art.stars(g,x+(e.flip?60:-60),y-110,e.t)},
 brain:{gap:[.7,1.2],idle(e,dt){if(e.t>e.nextCol&&!e.pair){e.nextCol=e.t+18+G.rand()*5;setCol(e,(e.col+1+floor(G.rand()*2))%3)}COMBAT.chase(e,near(e),24,dt)},
  attacks:[{id:'sweep',w:3,range:[0,120],*run(e){const h=near(e);faceIt(e,h);pose(e,'tell',.9);sfx('swell');yield COMBAT.tele({k:'cone',x:e.x,y:e.y-4,a:COMBAT.aim(e,h),r:122,sp:.85,t:.9,dmg:16,by:e.id});pose(e,'sweep',.6);sfx('sweep');yield 1.1}},
   {id:'waddle',w:5,cd:10,*run(e){once(e,'trip','He is going to run! Stand on both sides of his path, thread tight, to trip him');const h=near(e);faceIt(e,h);const a=COMBAT.aim(e,h);pose(e,'raise',1.2);sfx('horn');yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:270,w:66,t:1.2,dmg:0,fx:0,by:e.id});pose(e,'waddle',2);sfx('charge');yield COMBAT.dash(e,a,215,1.25,17);pose(e,'idle',.1);shake(5);sfx('bonk');yield 1}},
   {id:'flop',w:2,cd:7,*run(e){const n=e.ph?2:1;for(let i=0;i<n;i++){const h=near(e);if(!h)return;const x0=e.x,y0=e.y;sfx('jump');const q=COMBAT.tele({k:'circle',x:h.x,y:h.y,r:56,t:n>1?1.15:1.3,dmg:18,by:e.id,follow:h.i});let u=0;yield dt=>{u=min(1,u+dt/q.t);const[tx,ty]=inBox(q.x,q.y,40);e.x=lerp(x0,tx,ease(u));e.y=lerp(y0,ty,ease(u));e.hop=round(sin(u*PI)*70);return q.done};e.hop=0;shake(8);sfx('slamwet');fx('splash',e.x,e.y,{c:e.col});if(!i||e.ph)COMBAT.hazard({x:e.x+(G.rand()-.5)*60,y:e.y+18,r:22,life:5,dmg:6,col:DY[e.col]});yield .3}yield 1}},
   {id:'ladles',w:2,cd:6,*run(e){pose(e,'raise',.9);sfx('swell');yield .4;let q;for(let i=0;i<(e.ph?5:4);i++){const h=G.heroes[i%2],[x,y]=inBox(h.x+(i>1?(G.rand()-.5)*130:0),h.y+(i>1?(G.rand()-.5)*90:0));q=COMBAT.tele({k:'circle',x,y,r:25,t:1,dmg:10,by:e.id,fx:'splash',cb:()=>COMBAT.hazard({x,y,r:17,life:3.5,dmg:5,col:DY[e.col]})});yield .16}yield q;yield .7}},
   {id:'pour',w:3,cd:9,*run(e){once(e,'pour','Stand in the stripe that is your own colour. It cannot hurt you');const[X,Y,w,h]=box(),s=e.x>X+w/2?-1:1,n=4,H0=(h-26)/n;pose(e,'tell',2.6);sfx('pour');const o=floor(G.rand()*3);const L=[...Array(n)].map((_,i)=>({y:Y+26+H0*(i+.5),c:(i+o)%3}));e.lanes=L.map(l=>[round(l.y),l.c,round(H0)]);e.laneT=e.t;e.laneX=[X,w];yield 2.8;pose(e,'sweep',.5);sfx('wave');for(const l of L){for(const o2 of G.heroes)if(o2.st!=='down'&&!o2.z&&abs(o2.y-l.y)<H0/2&&o2.dye!==l.c&&COMBAT.strikeHero(o2,14,s,0)){}for(let i=0;i<5;i++)fx('splash',X+w*(i+.5)/5,l.y,{c:l.c})}yield .4;e.lanes=null;yield .7}},
   {id:'bubbles',w:2,ph:1,cd:6,*run(e){pose(e,'raise',1);sfx('bubble');for(let i=0;i<7;i++){const a=i*TAU/7+e.t;COMBAT.shoot({k:'thread',x:e.x+cos(a)*40,y:e.y+sin(a)*22,vx:cos(a)*70,vy:sin(a)*70,dmg:8,life:3.6,home:i%2?.9:0,r:6,z:16});yield .09}yield .6}}]},
 *half(e){e.hop=0;e.open=0;e.lanes=null;pose(e,'raise',1.6);sfx('roar');shake(8);e.pair=[0,1,2].filter(c=>c!==(e.col+2)%3);e.flipT=e.t+3;yield 1.6;once(e,'two','Now he has two colours. Take one each, and strike when it is yours')}});
MOD.update.push(dt=>{const e=G.ents.find(q=>q.k==='dyerking'&&!q.dead);if(!e)return;if(e.pair&&!e.dying&&!(e.inv>0)&&e.t>e.flipT){e.flipT=e.t+6;setCol(e,e.pair[e.pair[0]===e.col?1:0])}for(const h of G.heroes)for(const p of e.pools)if(!h.z&&h.dye!==p[2]&&inPool(h,p)){h.dye=p[2];fx('splash',h.x,h.y,{c:p[2]});sfx('dyed')}});
MOD.enter.push(()=>{for(const h of G.heroes)h.dye=undefined});
// a big arrow over the pool to step into, and a drop of his colour over his head
MOD.over.push((g,cx,cy)=>{const e=G.ents.find(q=>q.k==='dyerking'&&!q.dead);if(!e||!e.pools||e.dying||e.open||G.busy&&!G.lock)return;const Q=[P.teal,['#35103c','#641a58','#9c2c74','#d05191','#ef8bb0','#ffd0d8'],P.gold],S_=Q[e.col],b=round(abs(sin(G.t*4))*5);
 if(G.heroes.some(h=>h.st!=='down'&&h.dye!==e.col)&&(!e.pair||!G.heroes.some(h=>h.dye===e.col))){const p=e.pools.find(p=>p[2]===e.col),x=round(p[0]-cx),y=round(p[1]-cy)-20-b;poly(g,[[x-15,y-16],[x+15,y-16],[x,y+3]],P.ink);rect(g,x-7,y-32,14,17,P.ink);rect(g,x-5,y-30,10,16,S_[3]);poly(g,[[x-12,y-15],[x+12,y-15],[x,y]],S_[3]);rect(g,x-5,y-30,3,16,S_[4])}
 const x=round(e.x-cx),y=max(26,round(e.y-cy-(e.hop||0)-172));poly(g,[[x,y-14],[x+10,y+2],[x-10,y+2]],P.ink);disc(g,x,y+3,11,9,P.ink);poly(g,[[x,y-10],[x+7,y+2],[x-7,y+2]],S_[3]);disc(g,x,y+3,9,7,S_[3]);disc(g,x-3,y+2,3,3,S_[4])});
MOD.under.push((g,cx,cy)=>{const e=G.ents.find(q=>q.k==='dyerking');if(!e)return;const S_=[P.teal,['#35103c','#641a58','#9c2c74','#d05191','#ef8bb0','#ffd0d8'],P.gold];
 if(e.pools&&!e.dead)for(const[X,Y,c]of e.pools){const x=X-cx,y=Y-cy,Q=S_[c];put(g,memo('pool'+c,()=>layer(96,56,q=>{for(let i=0;i<26;i++){const a=i/26*TAU;disc(q,48+cos(a)*42,28+sin(a)*22,5,4,i%3?'#474a68':'#686f8c');disc(q,47+cos(a)*42,27+sin(a)*22,3,2,'#929bb0')}disc(q,48,28,40,21,Q[0]);disc(q,48,29,39,20,Q[1]);disc(q,47,28,36,17,Q[2]);disc(q,44,26,26,11,dither(Q[3],.6))})),x-48,y-28);for(let i=0;i<7;i++){const u=(G.t*.35+hash(i,c))%1;rect(g,x-26+hash(i,2)*48,y-12+hash(i,3)*22+sin(G.t*2+i),round(9*sin(u*PI)),1,Q[4])}if(c===e.col&&!e.dying)for(let i=0;i<22;i++){const a=i/22*TAU+G.t*1.4;rect(g,x+cos(a)*46,y+sin(a)*26,2,2,i%2?'#fff3b5':Q[4])}}
 if(e.lanes){const u=e.t-e.laneT,k=clamp(u/2.8),X0=e.laneX[0]-cx,X1=X0+e.laneX[1];for(const[Y,c,h]of e.lanes){const y=round(Y-cy-h/2)+2,H_=h-4,Q=S_[c],a=max(0,X0),b=min(W,X1);rect(g,a,y,b-a,H_,Q[1]);
  if(u<2.8){rect(g,a,round(y+H_*(1-k)),b-a,round(H_*k),Q[2]);const v=round(k*8)%2?'#fff3b5':Q[4];rect(g,a,y,b-a,2,v);rect(g,a,y+H_-2,b-a,2,v)}else rect(g,a,y,b-a,H_,Q[3]);
  for(let x=a;x<b;x+=3){const f=round(sin((x+cx)*.09+G.t*(u<2.8?4:16)+Y)*(3+k*4));rect(g,x,y+H_*.35+f,3,2,Q[4]);rect(g,x,y+H_*.7+f,3,1,Q[3]);if(u>=2.8)rect(g,x,y+4+f,3,4,Q[5])}}}
 for(const h of G.heroes)if(h.dye!==undefined){const x=h.x-cx,y=h.y-cy,Q=S_[h.dye];for(let i=0;i<20;i++){const a=i/20*TAU;rect(g,x+cos(a)*11,y+sin(a)*5,2,1,Q[i%3?3:4])}rect(g,x-6,y+1,12,2,Q[2])}});

/* ================================================================ 6. OLD COAT HOLLIS. Every quarter he sheds coats, and they stand up. Wind the thread round the pole to hold him. */
foe('coat',{art:'nobody',name:'A Coat',hp:30,r:9,col:'wood',shadow:false,touch:0,coins:1,brain:{gap:[1,1.8],idle(e,dt){COMBAT.chase(e,near(e),40,dt)},
 attacks:[{id:'slap',range:[0,48],*run(e){const h=near(e);faceIt(e,h);pose(e,'tell',.65);yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a:COMBAT.aim(e,h),r:48,sp:.8,t:.65,dmg:9,by:e.id});pose(e,'attack',.25);sfx('dash');yield .8}},{id:'rush',cd:6,range:[60,200],*run(e){const h=near(e),a=COMBAT.aim(e,h);faceIt(e,h);pose(e,'tell',.7);yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:120,w:22,t:.7,dmg:0,fx:0,by:e.id});pose(e,'attack',.5);yield COMBAT.dash(e,a,230,.5,10);yield .7}}]}});
const coats=()=>foes().filter(f=>f.k==='coat').length;
const shed=e=>{e.bare=min(3,(e.bare||0)+1);e.shed=0;sfx('shed');shake(5);const n=e.bare===3?3:2;for(let i=0;i<n;i++){const a=PI*(.15+.7*i/(n-1)),[x,y]=inBox(e.x+cos(a)*78,e.y+sin(a)*44+8);fx('arrive',x,y);const c=spawnFoe('coat',x,y);c.tint=(e.bare*2+i)%6;c.awake=1;c.gap=1+i*.6}};
boss('hollis',{name:'Old Coat Hollis',sub:'Somebody\'s, all of them',hp:2500,r:28,hgt:150,col:'wood',coins:20,box:[-120,-198,240,206],body:[[0,-4,44,14]],init(e){e.bare=0},
 take:(e,o)=>(coats()?.35:1)*[.62,.75,.9,1.1][e.bare||0]*(e.open?1.3:1),hurt(e){const b=e.bare||0;if(b<3&&e.hp<e.max*(.76-.25*b))e.shed=1},
 bind(e){if(e.open||e.dying||e.inv>0)return;e.bound=3.4;once(e,'bind','He is tied up and cannot turn. Hit him from both sides!')},
 draw(g,e,x,y){const[st,k]=state(e),b=e.bare||0;base(g,x,y,[70,56,42,30][b],8);const Z={bare:b,open:e.open,sink:e.open?26:0,dead:dieing(e),f:-1};if(st==='spin')Z.cs=cos(e.t*15);else if(st==='wind')Z.cs=cos(k*.9);else if(st==='tell')Z.sink=round(k*12);
  hollis(g,x+(st==='shake'?round(sin(e.t*60)*2):0),y-(e.hop||0),e.t%8,8,Z);if(st==='wind'||st==='spin'){}},
 brain:{gap:[.8,1.4],idle(e,dt){const h=near(e);if(!h)return;e.hopT=(e.hopT||0)+dt;const u=e.hopT%.9;if(u<.45){COMBAT.chase(e,h,46,dt);e.hop=round(sin(u/.45*PI)*7)}else e.hop=0},
  attacks:[{id:'shed',w:99,when:e=>e.shed,*run(e){pose(e,'shake',1);sfx('rustle');e.hop=0;yield 1;shed(e);yield 1}},
   {id:'spin',w:3,cd:6,range:[0,150],*run(e){e.hop=0;pose(e,'wind',1);sfx('swell');yield COMBAT.tele({k:'circle',x:e.x,y:e.y,r:106,t:1,dmg:14,by:e.id});const n=e.ph?2:.7;pose(e,'spin',n);sfx('sweep');let u=0;const got={};yield dt=>{u+=dt;if(e.ph){COMBAT.chase(e,near(e),52,dt);for(const h of G.heroes)if(!((got[h.i]||0)>u)&&dist(e,h)<74&&h.st!=='down'&&!h.z){got[h.i]=u+.9;COMBAT.strikeHero(h,9,h.x-e.x,h.y-e.y)}}return u>=n};yield 1}},
   {id:'stomp',w:3,cd:6,*run(e){for(let i=0;i<(e.ph?4:3);i++){const h=near(e);if(!h)return;const x0=e.x,y0=e.y,q=COMBAT.tele({k:'circle',x:h.x,y:h.y,r:40,t:.85,dmg:14,by:e.id});sfx('jump');let u=0;yield dt=>{u=min(1,u+dt/.85);const[tx,ty]=inBox(q.x,q.y,30);e.x=lerp(x0,tx,ease(u));e.y=lerp(y0,ty,ease(u));e.hop=round(sin(u*PI)*54);return q.done};e.hop=0;shake(6);sfx('stomp');yield .22}yield 1.1}},
   {id:'birds',w:2,cd:6,*run(e){pose(e,'shake',.8);sfx('birds');yield .8;for(let i=0;i<(e.ph?6:4);i++){const h=G.heroes[i%2],t=h.st==='down'?near(e):h;if(!t)return;const[X,Y,w]=box(),s=i%2?1:-1,y=t.y;const q=COMBAT.tele({k:'line',x:s>0?X:X+w,y,a:s>0?0:PI,len:w,w:20,t:.9,dmg:0,fx:0,by:e.id});setTimeoutless(q,()=>{COMBAT.shoot({k:'feather',x:s>0?X+4:X+w-4,y,vx:s*330,vy:0,dmg:10,life:2,r:7,z:14});sfx('chirp')});yield .5}yield 1.1}},
   {id:'breath',w:2,cd:9,range:[0,230],*run(e){const h=near(e),a=COMBAT.aim(e,h);pose(e,'tell',1);sfx('gust');yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a,r:200,sp:.5,t:1,dmg:8,fx:'dust',by:e.id});let n=0;yield dt=>{if(floor(n*6)!==floor((n+dt)*6))fx('wind',e.x,e.y,{a,r:180});n+=dt;for(const o of G.heroes){const b=atan2(sin(COMBAT.aim(e,o)-a),cos(COMBAT.aim(e,o)-a));if(dist(e,o)<210&&abs(b)<.65&&!o.brace&&!o.z&&o.st!=='down')move(o,cos(a)*150*dt,sin(a)*110*dt)}return n>1};yield .8}},
   {id:'scarf',w:3,cd:11,range:[0,220],*run(e){const h=near(e),a=COMBAT.aim(e,h);once(e,'scarf','Partner caught by his scarf? Hold the thread and walk away from him');pose(e,'shake',.95);sfx('spool');let got=null;yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:200,w:18,t:.95,dmg:4,by:e.id,fx:'dust',cb:l=>got=l[0]});if(!got){yield .8;return}e.scarf=got.i;e.pull=0;sfx('grab');emit('num',got.x,got.y-46,'Pull!','good');let n=0;
     yield dt=>{n+=dt;if(got.st==='down')return true;hold(got);const d=dist(e,got);if(d>44)move(got,(e.x-got.x)/d*40*dt,(e.y-got.y)/d*40*dt);if(yanked(e,got,dt)){e.scarf=null;setSt(got,'free');expose(e,4,'Over he goes!');return true}if(n>3.4){COMBAT.strikeHero(got,0,0,0);hurtHero(got,14,got.x-e.x,got.y-e.y);return true}return false};e.scarf=null;yield 1}},
   {id:'snow',w:2,ph:1,cd:7,*run(e){pose(e,'shake',.8);sfx('rustle');let q;for(let i=0;i<8;i++){const h=G.heroes[i%2],[x,y]=inBox(h.x+(i>1?(G.rand()-.5)*170:0),h.y+(i>1?(G.rand()-.5)*110:0));q=COMBAT.tele({k:'circle',x,y,r:26,t:1,dmg:11,by:e.id});yield .14}yield q;yield .7}}]},
 *half(e){e.hop=0;e.open=0;e.lanes=null;pose(e,'shake',1.4);sfx('roar');shake(8);yield 1.4}});
for(const a of FOES.hollis.brain.attacks){const f=a.run;a.run=function*(e){e.hop=0;yield*f(e)}}
// run f when a telegraph lands (game time, not wall time)
const later=[];const setTimeoutless=(q,f)=>later.push([q,f]);MOD.update.push(()=>{for(let i=later.length-1;i>=0;i--){const[q,f]=later[i];if(q.done){later.splice(i,1);if(COMBAT.now-q.at>=q.t-.05)f()}}});MOD.enter.push(()=>{later.length=0});
MOD.over.push((g,cx,cy)=>{for(const e of G.ents)if(e.k==='hollis'&&e.scarf!==null&&e.scarf!==undefined&&!e.dead){const h=G.heroes[e.scarf];if(!h)continue;const x0=e.x-cx,y0=e.y-cy-104,x1=h.x-cx,y1=h.y-cy-16,n=round(hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const u=i/n,s=sin(u*9+G.t*8)*3*(1-u)*u*4;rect(g,lerp(x0,x1,u),lerp(y0,y1,u)+s-3,2,6,i%9<2?'#1f6a6d':'#6cc3a2');rect(g,lerp(x0,x1,u),lerp(y0,y1,u)+s+3,2,1,'#0c2430')}}});

const MINE=new Set(['wrecksinger','mothmother','dyerking','hollis']);
for(const k of['singerlamp','skiff','cocoon','silk'])FOES[k].bind=()=>{};

/* ================================================================ upkeep: lamp position, big bodies push you out, and a partner who understands each fight */
MOD.update.push(dt=>{for(const e of G.ents){if(!e.foe||e.dead)continue;const K=FOES[e.k];
 // nothing may dash out of a locked arena: the heroes could not follow
 if(G.lock&&(FA.SIZE[K.art||e.k]||K.body&&MINE.has(e.k)))[e.x,e.y]=inBox(e.x,e.y,min(16,e.r));
 if(e.k==='wrecksinger'){if(e.dark>0)e.dark-=dt;const l=G.ents.find(q=>q.id===e.lamp),[lx,ly]=LAMP(e),s=e.flip?-1:1;if(l){l.x=e.x-s*(58-lx);l.y=e.y+5;l.z=99-ly;l.vz=0}}
 // half health or a bind can replace a running attack: never leave its state behind
 if(e.open&&e.t>e.openT)e.open=0;if(e.lanes&&e.t>e.laneT+2.3)e.lanes=null;if(e.scarf!==null&&e.scarf!==undefined&&G.heroes[e.scarf].st!=='held')e.scarf=null;
 if(K.body&&!e.hop&&!e.dying)for(const[bx,by,rx,ry]of K.body)for(const h of G.heroes){if(h.z>8||h.st==='held')continue;const X=e.x+bx*(e.flip?-1:1),Y=e.y+by,dx=(h.x-X)/rx,dy=(h.y-Y)/ry,d=hypot(dx,dy);if(d<1){const k=(1-d)*.35/(d||.01);move(h,(dx||.01)*rx*k,(dy||.01)*ry*k)}}}});
{const think0=AI.think,think=(...a)=>{const L=G.ents.filter(q=>['singerlamp','cocoon','mothmother'].includes(q.k)&&!q.dead&&!q.dying);for(const q of L)q.dying=1;const r=think0(...a);for(const q of L)q.dying=0;return r}; // blades do nothing to these, so the partner never picks them
AI.think=(h,o,p,dt)=>{const to=(x,y)=>{const d=hypot(x-h.x,y-h.y);if(d>4){p.x=(x-h.x)/d;p.y=(y-h.y)/d}return true},e=G.ents.find(q=>q.foe&&!q.dead&&!q.dying&&FOES[q.k].boss);
 if(!e||h.st==='down'||o.st==='down')return think(h,o,p,dt);const danger=COMBAT.live.some(q=>!q.done&&q.dmg&&COMBAT.inside(COMBAT.shape(q),h.x,h.y));if(danger)return think(h,o,p,dt);
 // stand on the far side of the lane, so the thread lies across it
 if((e.k==='wrecksinger'||e.k==='dyerking')&&(e.lunge||COMBAT.live.some(q=>!q.done&&q.by===e.id&&q.k==='line'&&q.w>50))){const q=COMBAT.live.find(q=>!q.done&&q.w>50),a=q?q.a:e.flip?0:PI,nx=-sin(a),ny=cos(a),s=(o.x-e.x)*nx+(o.y-e.y)*ny,g=s>0?-1:1,t=(o.x-e.x)*cos(a)+(o.y-e.y)*sin(a),x=e.x+cos(a)*t+nx*g*72,y=e.y+sin(a)*t+ny*g*72;if(hypot(x-h.x,y-h.y)<10){p.thread=1;return true}return to(...inBox(x,y,9))}
 if(e.k==='mothmother'){const S_=G.ents.find(q=>q.k==='silk'&&!q.dead);if(S_)return think(h,o,p,dt);const c=G.ents.find(q=>q.hook&&!q.dead);if(c){const a=atan2(e.y-o.y,e.x-o.x),d=dist(o,e);return d<70?to(e.x+(e.x-o.x)/(d||1)*44,e.y+(e.y-o.y)/(d||1)*44):to(o.x+cos(a+.8)*46,o.y+sin(a+.8)*46)}const n=G.ents.filter(q=>q.k==='cocoon'&&!q.dead&&!q.shut).sort((a,b)=>dist(a,o)-dist(b,o))[0];if(n&&dist(n,o)<100){const d=dist(n,o)||1;return to(n.x+(n.x-o.x)/d*26,n.y+(n.y-o.y)/d*26)}const w=foes().find(f=>!FOES[f.k].part&&f!==e&&dist(f,h)<90);if(w)return think(h,o,p,dt);const d=dist(h,o);if(d>52)return to(o.x,o.y);return true}
 if(e.lanes&&h.dye!==undefined){const L=e.lanes.filter(l=>l[1]===h.dye).sort((a,b)=>abs(a[0]-h.y)-abs(b[0]-h.y))[0];if(L)return to(h.x,L[0])}
 if(e.k==='dyerking'&&!e.open&&!(e.bound>0)){const want=e.pair?e.pair.find(c=>c!==o.dye)??e.pair[0]:e.col;if(h.dye!==want){const q=e.pools.find(z=>z[2]===want);if(hypot(q[0]-o.x,q[1]-o.y)<T.max*.95)return to(q[0],q[1])}else if(e.pair&&h.dye!==e.col){const d=dist(h,o);return d>60?to(o.x,o.y):true}}
 return think(h,o,p,dt)}}
})();
