// Quilt Fields art, grown from the approved draft. QUILT.* : ground(spec) returns an AREAS paint(), ahead(spec) bakes the next pictures in small slices, sprites draw at the feet.
// spec: {id,w,h,top: y where the hills begin (0 = no sky), paths:[{c:curve,w}], pond:{x,y,rx,ry}, tears:[{x,w,y0,y1}], cliffs:[{c:[[x,y]..],h}], bare:[[x,y,rx,ry]] little snow, prints:1, seed}
const QUILT=(()=>{'use strict';
const{Pix,rp,mix,mod,at,pk,N,curve,spr,put,halo,foot}=ORCH;
const Q={cr:rp('5f6490 8e94b8 bcc2d6 dedfe2 f7f1e2 fffaf0'),sl:rp('1b2650 2d4274 45659a 6c90b8 a2c0d6 d0e2ea'),te:rp('17324c 28536a 447c88 74a6aa b0d2ca dcefe2'),pl:rp('2c2150 4a366e 705690 9c82ae c8b2cc e8dae4'),mu:rp('46364e 745850 a48258 ccac74 e8d6a0 f8efcc'),nv:rp('10163a 1c2654 2e4078 4a639a 7a93bc b0c4da'),sn:rp('6f86bc 94abd4 b8cbe6 d8e4f2 f0f5fa ffffff'),wd:rp('1d1732 34283f 54404c 7a5f5c a2867a cdb7a4'),ice:rp('2a4a7c 45709c 6b9cba 98c4d2 c8e4e6 f2fcf8'),
 st:rp('1c1a30 302c45 48425c 655d74 8a8191 b3aab0 ddd3cd'),br:rp('22142a 3b2136 5a3040 7c4650 9d6460 c08c78'),go:rp('4a2532 7d4431 b8742f e6a93a f9d667 fff3b5'),ro:rp('3a1c3a 6a3048 98505a c07c74 e0ac98 f6dcc8'),vo:rp('0a0c26 0f1335 161d49 20295c 2c3a72')};
const qR=[Q.cr,Q.sl,Q.te,Q.pl,Q.mu,Q.nv,Q.sl,Q.cr],INK=0x141634;
// patchwork: warped cells, each its own fabric, puffed up, with cream stitches over the seams
const patch=(x,y,s,sw,sh,z=1)=>{const wx=x+(N(x,y,70,s)-.5)*44,wy=y+(N(x,y,80,s+1)-.5)*40;const j=floor(wy/sh),off=hash(j,s,2)*sw,i=floor((wx+off)/sw),u=mod(wx+off,sw),v=mod(wy,sh),h=hash(i,j,s+3),R=qR[floor(h*8)],pt=floor(hash(i,j,s+4)*6);
 const eu=min(u,sw-u),ev=min(v,sh-v),e=min(eu,ev);let k=3.1-(u/sw-.5)*1.1-(v/sh-.5)*1.7-(e<5?(5-e)*.22:0);
 if(pt===0)k+=mod(wx,8)<3?.9:0;else if(pt===1)k+=(mod(wx,10)<5?.55:-.2)+(mod(wy,10)<5?.55:-.2);else if(pt===2){const r=hypot(mod(wx+(floor(wy/9)%2)*5,10)-5,mod(wy,9)-4.5);if(r<2)k+=1.6}else if(pt===3)k+=mod(wx+wy,9)<2?1.2:0;else if(pt===4){const a=mod(wx,12)-6,b=mod(wy,12)-6;if((abs(a)<.8&&abs(b)<3)||(abs(b)<.8&&abs(a)<3))k+=1.7}else k+=(hash(x,y,3)>.86?.7:0);
 let st=0;if(e<1.1)st=1;if(eu<5.5*z&&mod(v,11*z)<2.4*z&&ev>5)st=2;if(ev<5.5*z&&mod(u,11*z)<2.4*z&&eu>5)st=2;if(st!==2&&((eu<5.5*z&&mod(v-2.4*z,11*z)<1.2&&ev>5)||(ev<5.5*z&&mod(u-2.4*z,11*z)<1.2&&eu>5)))st=3;return{R,k,st,h,e}};

/* ---------- ground, baked a few rows at a time so that a fast sledge never waits for its hill ---------- */
const pondD=(P,x,y)=>sqrt(((x-P.x)/(P.rx+sin(atan2(y-P.y,x-P.x)*3+1)*7))**2+((y-P.y)/P.ry)**2)-1;
const tearD=(q,x,y)=>{if(y<q.y0||y>q.y1)return 99;const e=min(1,min(y-q.y0,q.y1-y)/26+.12),l=q.x-q.w/2*e+(N(3,y,17,q.x)-.5)*13,r=q.x+q.w/2*e+(N(9,y,15,q.x+3)-.5)*13;return max(l-x,x-r)}; // below 0 = in the hole
const cliffY=(c,x)=>{const p=c.c;if(x<p[0][0]||x>p[p.length-1][0])return null;let i=0;while(x>p[i+1][0])i++;const u=(x-p[i][0])/(p[i+1][0]-p[i][0]||1);return lerp(p[i][1],p[i+1][1],ease(u))+(N(x,2,26,7)-.5)*7};
const HR=8;
class Job{constructor(S,x0,y0){this.S=S;this.x0=x0;this.y0=y0;this.p=new Pix(W,H);this.ht=new Float32Array((W+HR)*(H+16));this.sn=new Float32Array(W*(H+4));this.j=-3;this.ph=0;
  this.cl=(S.cliffs||[]).map(c=>Array.from({length:W},(_,i)=>cliffY(c,x0+i)))}
 row(){const{S,x0,y0,p,ht,sn}=this,s0=S.seed||0;
  if(this.ph===0){const j=this.j+++3;if(j<H+16){for(let i=0;i<W+HR;i++)ht[j*(W+HR)+i]=N(x0+i,(y0+j-3)*1.5,90,21+s0);return}this.ph=1;this.j=0;return}
  if(this.ph===1){const j=this.j++;if(j<H+4){const y=y0+j-2;for(let i=0;i<W;i++){const x=x0+i;let v=N(x,y*1.7,40,24)*.62+N(x,y*1.5,11,25)*.3+ht[(j+1)*(W+HR)+i]*.2-(S.snow===undefined?.645:S.snow);for(const b of S.bare||[]){const d=1-((x-b[0])/b[2])**2-((y-b[1])/b[3])**2;if(d>0)v-=d*.3}sn[j*W+i]=v}return}this.ph=2;this.j=0;return}
  if(this.ph===2){const j=this.j++;if(j>=H||y0+j>=S.h){this.ph=3;return}const y=y0+j,segs=[];for(const P of S.paths||[]){const q=P.c,l=[];for(let i=0;i<q.length-1;i++)if(min(q[i][1],q[i+1][1])-P.w-7<y&&max(q[i][1],q[i+1][1])+P.w+7>y&&max(q[i][0],q[i+1][0])>x0-30&&min(q[i][0],q[i+1][0])<x0+W+30)l.push(i);if(l.length)segs.push([P,l])}
   for(let i=0;i<W;i++){const c=this.px(x0+i,y,i,j,segs);if(c>=0)p.d[j*W+i]=c}return}
  this.deco();this.ph=4}
 px(x,y,i,j,segs){const{S,ht,sn,cl}=this;if(x>=S.w)return-1;let y1=y;
  if(S.top){const t=S.top+(N(x,1,60,5)-.5)*16+(N(x,4,14,6)-.5)*4;if(y<t)return-1;if(y<t+2)return Q.sn[5];if(y<t+4+N(x,3,9,2)*6)return at(Q.sn,3.6-(y-t)*.2)}
  for(const q of S.tears||[]){const d=tearD(q,x,y);if(d<0){const up=tearD(q,x,y-11)>=0||y-q.y0<14;if(-d<2)return x<q.x?Q.pl[1]:Q.nv[1];if(-d<4+N(x,y,5,8)*5&&hash(y>>1,q.x,3)>.35)return at(x<q.x?Q.mu:Q.te,1.3+d*.1);return pk(Q.vo,3.2+d*.13+(up?.6:0)+(N(x*.6,y*2,16,9)-.5)*1.6,x,y)}
   if(d<5)return d<1.6?Q.cr[5]:mod(y+(x<q.x?3:0),9)<3?Q.cr[4]:at(x<q.x?Q.pl:Q.sl,2.6-d*.2);if(d<11&&mod(y+(x<q.x?3:0),18)<3)return Q.cr[4]}
  for(let k=0;k<cl.length;k++){const t=cl[k][i],h=S.cliffs[k].h;if(t===null)continue;if(y>=t&&y<t+h){const u=(y-t)/h,q=x+sin(y*.1+x*.02)*2;if(y-t<3)return Q.sn[5];if(y-t<4+N(x,7,8,3)*8)return at(Q.sn,3.2-(y-t)*.12);const c=floor(q/34),R=qR[floor(hash(c,k,31)*8)],a=mod(q,34);if(a<1)return R[0];if((a<5||a>30)&&mod(y,8)<2)return Q.cr[4];if(u>.93)return Q.nv[0];return pk(R,3-u*2+sin(q*.42)*.75+(hash(c,k,5)>.5&&mod(y+x,9)<2?.8:0),x,y)}
   if(y>=t+h&&y<t+h+10)y1=1e6;else if(y<t&&y>t-5)return at(Q.sn,5-(t-y)*.25)}
  const P=S.pond;if(P&&abs(x-P.x)<P.rx*1.25&&abs(y-P.y)<P.ry*1.25){const k=P.ry,d=pondD(P,x,y);if(d<.05){const north=y<P.y;if(d>0)return d<.022?(north?Q.sn[0]:Q.sn[4]):(north?Q.sn[1]:Q.sn[5]);if(north&&pondD(P,x,y-6)>0)return Q.ice[0];if(north&&pondD(P,x,y-8)>0)return Q.ice[1];
    const g=mod(x+y*2.2+N(x,y,30,4)*26,94),v=1.9+N(x,y*2,34,31)*1.7+(g<10?1.4:g>14&&g<17?1:0)+d*.5;if(N(x,y*2,19,33)>.74)return at(Q.sn,2.5+N(x,y,5,2)*1.4);return pk(Q.ice,v,x,y)}}
  // the sewn hill underneath
  const H0=ht[(j+3)*(W+HR)+i],sl=(ht[(j+3)*(W+HR)+i+5]-H0)*16+(ht[(j+8)*(W+HR)+i]-H0)*9;let c;
  const D=this.path(x,y,segs);if(D)return y1>1e5?mix(D-1,Q.nv[1],.35):D-1;
  const ed=sn[(j+2)*W+i];
  if(ed>0){const up=sn[j*W+i],dn=sn[(j+4)*W+i];c=dn<0?at(Q.sn,1.4):up<0?Q.sn[5]:pk(Q.sn,3.4-sl*.8+(N(x,y*2,7,3)-.5)*1.1,x,y);if(up>0&&dn>0&&hash(x,y,44)>.9975)c=0xffffff}
  else if(ed>-.05&&bay(x,y)>.6)c=at(Q.sn,3);
  else{const s=S.sc||.95,f=patch(268+(x+(S.seed||0)*331)/s,(y+H0*26)/s,22,62,42);c=f.st===2?at(Q.cr,4.6-(sl>0?.6:0)):f.st===1?at(f.R,.4):f.st===3?at(f.R,1.1):pk(f.R,f.k-sl*.9+(hash(x>>1,y>>1,8)-.5)*.5,x,y)}
  return y1>1e5?mix(c,Q.nv[1],.35):c}
 path(x,y,segs){for(const[P,l]of segs){let b=1e9,s=0,sd=1;const q=P.c;for(const i of l){const[ax,ay,as]=q[i],[bx,by,bs]=q[i+1],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,u=clamp(((x-ax)*dx+(y-ay)*dy)/L),d=hypot(x-ax-dx*u,y-ay-dy*u);if(d<b){b=d;s=as+(bs-as)*u;sd=(x-ax)*dy-(y-ay)*dx>0?1:-1}}
   if(b<P.w+7){const w=P.w+N(s,sd*9,12,5)*6;if(b<w){const e=w-b;return 1+(e<1.5?(sd<0?Q.sn[1]:Q.sn[5]):P.run&&abs(b-7)<2?at(Q.sn,1+(b>7?1.4:0)):pk(Q.sn,2.1+N(x,y*1.6,9,6)*1.5-(hash(floor(x/3),floor(y/2),8)>.86?1:0),x,y))}}}return 0}
 deco(){const{S,x0,y0,p}=this,I=(x,y)=>[x-x0,y-y0];
  for(const P of S.paths||[])if(P.prints!==0)for(let i=2;i<P.c.length-2;i+=1){const q=P.c[i],o=i%2?4:-4,[x,y]=I(q[0]+(P.v?o:0),q[1]+(P.v?0:o));p.r(x,y,3,2,Q.sn[0]).r(x,y+2,3,1,Q.sn[4])}
  const P=S.pond;if(P){const O=(x,y)=>pondD(P,x,y);const crack=(x,y,a,n,s)=>{for(let i=0;i<n;i++){p.set(x-x0,y-y0,Q.ice[0]).set(x-x0,y+1-y0,Q.ice[5]);a+=(hash(i,s,4)-.5)*1.1;x+=cos(a);y+=sin(a)*.6;if(O(x,y)>-.08)break;if(i%14===13&&n>20)crack(x,y,a+(i%2?1:-1),12,s+i)}};
   crack(P.x-P.rx*.6,P.y-P.ry*.4,.35,90,1);crack(P.x+P.rx*.55,P.y+P.ry*.4,2.8,50,5);crack(P.x+P.rx*.2,P.y-P.ry*.6,1.2,60,9);
   for(let i=0;i<13;i++){const x=P.x-P.rx*.35+i*8,y=P.y+P.ry*.42+i*1.5;p.l(x-x0,y-3-y0,x+2-x0,y+4-y0,Q.cr[4]).l(x+1-x0,y-3-y0,x+3-x0,y+4-y0,Q.ice[0])}
   const n=round((P.rx+P.ry)*.66);for(let i=0;i<n;i++){const a=i/n*TAU,x=P.x+cos(a)*(P.rx+2+sin(a*3+1)*7),y=P.y+sin(a)*(P.ry+1);p.l(x-x0,y-y0,x+cos(a)*7-x0,y+sin(a)*5-y0,Q.pl[1]);p.l(x-x0,y-1-y0,x+cos(a)*7-x0,y+sin(a)*5-1-y0,Q.cr[4])}}
  for(const q of S.tears||[])for(let i=0;i<(q.y1-q.y0)/15;i++){const y=q.y0+12+i*15+hash(i,q.x)*6,s=i%2?1:-1,x=q.x+s*(q.w/2-2);let L=9+hash(i,q.x,3)*16;for(let k=0;k<L;k++)p.set(x-s*k-x0,y+k*k*.035-y0,at(Q.cr,4-k*.1))}
  // tufts of batting where a seam has let go
  for(let i=0;i<S.w*S.h/30000;i++){const x=hash(i,1,71)*S.w,y=(S.top||0)+30+hash(i,2,71)*(S.h-(S.top||0)-30);if(x<x0-20||y<y0-20||x>x0+W+20||y>y0+H+20)continue;const[a,b]=I(x,y);if(p.get(a,b)<0)continue;for(let k=0;k<5;k++){const u=a+hash(i,k,72)*12-6,v=b+hash(i,k,73)*5;p.e(u,v,3+hash(i,k,74)*2,2,(m,n,X,Y)=>at(Q.sn,4.4-n*1.8-m*.6))}}}
 work(ms){const t=performance.now();while(this.ph<4&&(ms===undefined||performance.now()-t<ms))this.row();if(this.ph>3&&!this.c){this.c=this.p.bake();this.p=this.ht=this.sn=this.cl=null}return!!this.c}}
const jobs={},job=(S,i,j)=>{const k=S.id+i+','+j;return jobs[k]||(jobs[k]=new Job(S,i*W,j*H))};
const ground=S=>(g,x,y)=>{const J=job(S,round(x/W),round(y/H));J.work();g.drawImage(J.c,x,y)};
// call every frame: finishes the pictures around (and ahead of) the camera, at most ms per frame
const ahead=(S,cx,cy,dx=0,ms=3)=>{let b=null,m=1e9;for(let j=max(0,floor((cy-60)/H));j<=(cy+H+90)/H&&j*H<S.h;j++)for(let i=max(0,floor((cx-160)/W));i<=(cx+W+200+dx)/W&&i*W<S.w;i++){const J=job(S,i,j);if(J.c)continue;const d=abs(i*W-cx-dx*.4)+abs(j*H-cy);if(d<m){m=d;b=J}}if(b)b.work(ms)};

/* ---------- sky and far hills ---------- */
const sky=()=>spr('q6sky',W,190,p=>p.fill((x,y)=>{const c=rp('1c2756 263466 33457c 465c94 6078aa 8397c0 a9b8d4'),n=N(x*.6,y*2.4,26,3)*1.7+N(x,y*2,9,4)*.5;const s=hash(x,y,77);if(y<80&&s>.9975)return 0xd8e4f4;return pk(c,y/190*7.2+n-1.2,x,y)}));
const HL=[[46,16,11,17,8,.62,.35,.05],[62,16,12,26,12,.4,.5,.1],[84,15,13,38,17,.18,.7,.18]];
const hill=n=>{const[b,am,s,sw,sh,hz,z]=HL[n];return spr('q6hill'+n,W+[150,260,440][n],170,p=>{for(let x=0;x<p.w;x++){const top=b-N(x,0,72,s)*am-sin(x*.013+s)*7;for(let y=floor(top);y<170;y++){const d=y-top,f=patch(x,y+d*.4+s*40,s,sw,sh,z);let c=d<1?0xeef3fa:d<3+N(x,1,9,s)*5?at(Q.sn,3.4-d*.2):f.st===2?at(Q.cr,4.2):f.st?at(f.R,.6):pk(f.R,f.k-.2,x,y);if(f.st!==2&&N(x,y*2,18,s+5)>.6)c=at(Q.sn,3+N(x,y,6,2)-.6);p.set(x,y,mix(c,0x8397c0,hz))}}})};
const moon=()=>spr('q6moon',40,40,p=>p.part(q=>{q.e(20,20,16,16,(u,v,x,y)=>{const r=hypot(u,v);return at(Q.cr,r>.8?4.4-u-v*1.2:r>.7?1.6+u+v:3.6-u*.7-v*.8+(N(x,y,6,2)-.5)*1.2)});for(const[x,y]of[[16,16],[24,16],[16,24],[24,24]])q.e(x,y,2.3,2.3,Q.sl[1]).set(x,y+2,Q.cr[5]);q.l(17,17,23,23,Q.sl[4],2).l(23,17,17,23,Q.sl[5],2)},0x33457c));
const back=(o={})=>(g,cx,cy)=>{const y=-round(cy*.55);if(y<-190)return;put(g,sky(),0,y);put(g,moon(),(o.mx||244)-round(cx*.02),y+8);halo(g,(o.mx||244)+20-round(cx*.02),y+28,40,'#8fa4d8',.5);for(let n=0;n<3;n++)put(g,hill(n),-min(round(cx*HL[n][7]),[150,260,440][n]),y+22+(o.dy||0)+n*3)};

/* ---------- buildings ---------- */
const ROOFS=[qR,[Q.sl,Q.te,Q.nv,Q.te,Q.sl,Q.cr,Q.nv,Q.te],[Q.ro,Q.mu,Q.pl,Q.cr,Q.ro,Q.mu,Q.pl,Q.ro],[Q.nv,Q.nv,Q.pl,Q.nv,Q.sl,Q.nv,Q.pl,Q.nv]],DOORS=[Q.te,Q.pl,Q.mu,Q.nv];
// o: roof -1 torn open | 0..3, k 0..1 how far the new quilt is up, tilt, door 0..3, lit
const cottage=(o={})=>spr('q6cot'+[o.roof,o.door,o.lit?1:0],132,122,p=>{const wx=20,ww=88,torn=o.roof<0,Dr=DOORS[o.door||0];
 p.part(q=>{q.r(wx,66,ww,46,(i,j)=>{let v=3.3+(N(i,j,9,2)-.5)*1.5-i/ww*1.2-(j<7?1.4:0);if(torn&&N(i,j,7,12)>.72)v-=1.3;return j>38?(mod(i+(j>42?4:0),9)<1||j===42||j===39?Q.nv[0]:at(Q.st,2.8+hash(floor((i+(j>42?4:0))/9),j>42,2)*1.4-i/ww)):at(Q.cr,v)});
  for(const x of[0,28,58,85])q.r(wx+x,66,3,40,(i)=>at(Q.wd,3-i));q.r(wx,84,28,2,Q.wd[2]);
  q.r(wx+64,90,14,12,(i,j)=>torn?(i<1||j<1||i>12||j>10?Q.wd[1]:Q.vo[1]):i<1||j<1||i>12||j>10?Q.te[0]:at(Q.te,2.6+((i>>1)+(j>>1))%2));if(!torn)for(const[a,b]of[[62,92],[62,97],[76,92],[76,97]])q.l(wx+a,b,wx+a+4,b,Q.cr[5]);
  q.r(wx+35,78,19,34,(i,j)=>j<3&&(i<3-j||i>15+j)?-1:i<2||i>16||j<2?at(Q.wd,4-i*.1):mod(i-2,5)===0?Dr[0]:at(Dr,2.6-i*.06+N(i*2,j,5,3)*1)).r(wx+49,96,2,3,0xf9d667).r(wx+33,111,23,3,(i,j)=>at(Q.st,5-j*1.6));
  // two height marks scratched on the door post, as on the doors of Saltwick
  q.r(wx+26,93,9,2,Q.ro[1]).r(wx+26,99,9,2,Q.ro[1]);
  for(const x of[8,65]){const y=x===8?74:73,w=15,h=13;q.r(wx+x-2,y-2,w+4,h+5,(i,j)=>at(Q.wd,j>h+1?5:3)).r(wx+x,y,w,h,(i,j)=>i===7||j===6?Q.wd[1]:o.lit?at(Q.go,4.9-hypot(i-7,j-8)*.22):torn&&N(i,j,4,x)>.5?Q.vo[0]:at(Q.nv,1.6+((i+j)%9<2?1.4:0))).r(wx+x-3,y+h,w+6,3,(i,j)=>Q.sn[j?3:5])}},INK);
 p.part(q=>{q.r(88,6,15,32,(i,j)=>{const r=floor(j/5),X=i+r%2*4;return X%8===0||j%5===0?Q.br[0]:at(Q.br,3.8-i*.1+hash(floor(X/8),r,3))}).r(86,3,19,4,(i,j)=>Q.sn[5-j])},INK);
 p.part(q=>{const RS=ROOFS[max(0,o.roof)];for(let y=16;y<70;y++){const k=(y-16)/54,l=30-k*26+sin(y*.3)*.6,r=98+k*26,dr=k>.86?sin(y)*1:0;for(let x=round(l+dr);x<r;x++){const X=(x-64)/(1+k*.55)+64;
   if(torn){const b=mod(X,11)<2.4||mod(y,17)<2.4,hole=N(x,y,15,41)>.36+k*.2;if(!hole){q.set(x,y,y<19||N(x,y-3,15,41)>.36+k*.2?at(Q.sn,4.4):(mod(y+floor(X/5)*3,6)<1?Q.wd[0]:at(Q.wd,2.4+hash(floor(X/5),floor(y/6),3)*1.6)))}else q.set(x,y,b?at(Q.wd,3.4-(x-l)/(r-l)*1.4):y>60?at(Q.wd,1):Q.vo[N(x,y,9,3)>.5?1:0]);continue}
   const i=floor(X/15),j=floor((y-16)/14),u=mod(X,15),v=mod(y-16,14),R=RS[floor(hash(i,j,77)*8)];let c=at(R,3.7-u*.05-v*.09-(x>84?.6:0)+(hash(i,j,5)>.5&&(u|0)%4<2?.7:0));if(u<1||v<1)c=at(R,.3);if((u<3||u>12.6)&&mod(v,5)<1.2&&v>2||(v<3||v>12)&&mod(u,5)<1.2&&u>2)c=Q.cr[5];
   if(o.roof===3&&hash(i,j,9)>.35&&hypot(u-7.5,(v-7)*1)<2.4&&(abs(u-7.5)<.9||abs(v-7)<.9))c=Q.go[4];
   const sl=16+13+N(x,3,13,6)*17+(x>70?N(x,9,9,6)*12:0)-(o.roof>=0?5:0);if(y<sl)c=y<18?Q.sn[5]:y>sl-2.4?Q.sn[1]:pk(Q.sn,4.4-(x-l)/(r-l)*1.5-(N(x,y,8,2)-.5),x,y);if(y>64)c=y>67?Q.sn[2]:Q.sn[5];q.set(x,y,c)}}
  for(let i=0;i<16;i++){const x=8+i*7.4,L=2+hash(i,4,4)*7;for(let j=0;j<L;j++)q.set(x,69+j,Q.ice[5-(j>L-2?0:1)]).set(x+1,69+j-1,Q.ice[3])}},INK)});
// the roof quilt on its way up: a sagging cloth, one row shifted at a time
const roofCloth=r=>spr('q6rc'+r,124,56,p=>p.part(q=>{const RS=ROOFS[r];for(let y=1;y<54;y++){const k=y/54,l=27-k*26,R0=96+k*26;for(let x=round(l);x<R0;x++){const X=(x-62)/(1+k*.55)+62,i=floor(X/15),j=floor(y/14),u=mod(X,15),v=mod(y,14),R=RS[floor(hash(i,j,77)*8)];let c=at(R,3.8-u*.05-v*.09+sin(x*.21)*.5+(hash(i,j,5)>.5&&(u|0)%4<2?.7:0));if(u<1||v<1)c=at(R,.3);if((u<3||u>12.6)&&mod(v,5)<1.2&&v>2||(v<3||v>12)&&mod(u,5)<1.2&&u>2)c=Q.cr[5];q.set(x+1,y,c)}}},INK));
// sails: m = how many of the four are mended (the rest hang in rags)
const sails=(f,m=4)=>spr('q6sails'+f+'m'+m,124,124,p=>{const a0=f/48*TAU,C=62;p.part(q=>{for(let y=-60;y<60;y++)for(let x=-60;x<60;x++){const a=atan2(y,x)-a0,b=mod(round(a/(PI/2)),4),A=a-round(a/(PI/2))*(PI/2),r=hypot(x,y),l=r*cos(A),s=r*sin(A);
  if(l>3&&l<57&&abs(s)<1.6){q.set(C+x,C+y,at(Q.wd,s<0?4.5:2.5));continue}
  if(l>13&&l<56&&s>1&&s<17){const R=[Q.cr,Q.te,Q.mu,Q.pl][b],i=floor((l-13)/14.4),u=mod(l-13,14.4),rag=b>=m;if(s>15.6||u<1){q.set(C+x,C+y,Q.wd[2]);continue}if(rag&&(N(l*2,s*2,9,b+40)>.4||s>9+sin(l)*3))continue;const alt=(i+b)%2?R:Q.cr;let c=at(alt,3.7-s*.05-u*.04-(y>10?.7:0)+sin(l*.5)*.4);if(b===3&&i===1||b===0&&i===2)c=mod(u+s,5)<2?at(Q.sl,3):at(Q.sl,2);if(u<3.2&&mod(s,4)<1.2)c=Q.cr[5];q.set(C+x,C+y,c)}}
 q.e(C,C,5,5,(u,v)=>at(Q.wd,3-u-v*1.4)).e(C,C,2,2,Q.cr[4])},INK)});
const mill=()=>spr('q6mill',80,104,p=>{p.part(q=>{for(let y=26;y<100;y++){const k=(y-26)/74,w=15+k*13;for(let x=Math.ceil(40-w);x<40+w;x++){const u=(x-40)/w,b=mod(y,7),g=hash(floor((x+floor(y/7)*9)/17),floor(y/7),5);let c=b===0?Q.wd[0]:at(Q.wd,3.6-u*1.7+(g-.5)*1.3+(b===1?.6:0));if(k>.8)c=mod(x+floor(y/5)*5,10)===0||y%5===0?Q.st[0]:at(Q.st,3.8-u*1.4+(g-.5));q.set(x,y,c)}}
  const pa=(x,y,w,h,R)=>{q.r(x,y,w,h,(i,j)=>i<1||j<1||i>w-2||j>h-2?R[0]:at(R,2.9+((i>>1)%2)*.9));for(let i=2;i<h-1;i+=4)q.l(x-2,y+i,x+1,y+i,Q.cr[5]).l(x+w-2,y+i,x+w+1,y+i,Q.cr[5])};pa(26,54,13,15,Q.pl);pa(48,68,12,11,Q.te);
  q.r(33,80,14,20,(i,j)=>j<2&&(i<2||i>11)?-1:i<2||i>11||j<2?Q.wd[4]:at(Q.wd,1.4+(i%3?1:0))).r(35,40,10,11,(i,j)=>i<1||j<1||i>8||j>9?Q.wd[4]:i===5||j===5?Q.wd[1]:at(Q.go,4.3-hypot(i-5,j-6)*.3));
  for(let y=10;y<30;y++){const w=(y-6)*.95;for(let x=Math.ceil(40-w);x<40+w;x++)q.set(x,y,y<14+N(x,2,5,3)*11?at(Q.sn,4.8-(x-40+w)/w*.9):at(Q.nv,3-(x-40)/w*1.2+(y%4===0?-1:0)))}q.r(12,98,56,4,(i,j)=>Q.sn[5-j])},INK)});

/* ---------- things that stand about ---------- */
const COATC=[Q.pl,Q.nv,Q.te,Q.mu,Q.ro,Q.sl];
const scare=(k,R,hat,fc=1)=>Array.from({length:8},(_,f)=>spr("q6sc"+k+fc+f,58,62,p=>p.part(q=>{const ph=f/8*TAU,X=29;if(fc<2)q.r(X-1,16,3,44,(i)=>at(Q.wd,3.6-i)).r(3,23,52,2,(i,j)=>at(Q.wd,4-j));
 for(let y=20;y<52;y++){const k=(y-20)/32,w=9+k*4.5,sw=sin(ph+k*3)*k*k*4;for(let x=Math.ceil(X-w);x<X+w;x++){const u=(x-X)/w;if(y>47+sin(x*1.3+ph)*2.4)continue;let v=3.1-u*1.2+sin(u*7+ph*1)*.5*k-(k>.8?.5:0);let c=at(R,v);if(abs(x-X)<1)c=R[0];if(k<.42&&abs(abs(x-X)-(8-k*17))<1.6)c=at(R,4.6);if(k>.55&&u<-.25&&u>-.75&&k<.8)c=(x+y)%3?at(Q.mu,3):Q.mu[1];q.set(x+sw,y,c)}for(let j=0;j<3;j++)if(y===28+j*6)q.r(X+2+sw,y,2,2,Q.mu[5])}
 for(const s of[-1,1])for(let i=0;i<21;i++){const dr=6+i*.16+sin(ph+i*.35)*1.2;for(let j=0;j<dr+(i>17?hash(i,1,k.length)*4:0);j++)q.set(X+s*(6+i),20+j+i*.1,at(R,(s<0?3.8:2.8)-j*.24-(i%6===5?.7:0)))}
 for(const s of[-1,1])for(let i=0;i<5;i++)q.l(X+s*27,22+i,X+s*(30+i%2),20+i*2,Q.mu[3+i%2]);
 if(fc===1){q.e(X,13,6.5,7,(u,v)=>at(Q.mu,3.7-u*1.2-v*.8+(u*9|0)%2*.3)).r(X-4,11,3,3,Q.nv[0]).set(X-3,12,Q.cr[5]).r(X+2,11,3,3,Q.nv[0]).set(X+3,12,Q.cr[5]).l(X-3,17,X+3,17,Q.nv[1]).set(X-2,16,Q.nv[1]).set(X,18,Q.nv[1]).set(X+2,16,Q.nv[1])}else q.e(X,18,5,3,Q.vo[0]);
 if(hat)q.r(X-10,7,21,2,(i,j)=>at(hat,3-j)).r(X-5,0,11,7,(i,j)=>j===5?Q.cr[3]:at(hat,3.4-i*.16)).r(X-9,6,8,1,Q.sn[5]).r(X-5,0,10,2,Q.sn[5]);else if(fc===1)q.r(X-6,6,13,3,Q.sn[4]).r(X-4,5,9,1,Q.sn[5]).r(X-7,18,15,4,(i,j)=>at(Q.te,3.6-j*.7+(i%4<2?.6:0)));
 q.r(X-9,19,7,1,Q.sn[5]).r(X+4,19,8,1,Q.sn[5]).r(X-25,20,13,1,Q.sn[5]).r(X+13,20,12,1,Q.sn[4])},0x12142f)));
const felt=(k,h,R)=>spr('q6felt'+k+h,h,h+14,p=>p.part(q=>{const X=h/2;q.r(X-3,h,6,13,(i,j)=>at(Q.wd,3.6-i*.5));for(let n=3;n>=0;n--){const y0=h*(.02+n*.2),y1=y0+h*.38,W2=h*(.17+n*.095);for(let y=y0;y<y1;y++){const w=W2*(y-y0)/(y1-y0);for(let x=Math.ceil(X-w);x<X+w;x++){const u=(x-X)/W2,ed=y>y1-2-abs(sin(x*.55))*3;if(y>y1-abs(sin(x*.55))*2)continue;let c=y<y0+h*.1+N(x,n*9,4,2)*h*.12?at(Q.sn,4.6-u*1.4):ed?at(R,3.6):at(R,2.3-u*1.7+(N(x,y,h>60?7:4,n)-.5)*(h>60?3:1.1)-(y-y0<h*.16?.8:0));if(!ed&&y>y1-7&&y<y1-5&&mod(x,5)<3)c=Q.cr[4];q.set(x,y,c)}}}},0x12142f));
const NEAR=rp('0e1a3a 16294e 234064 345a7a 4d7a92 8fb0c8');
const spool=()=>spr('q6spool',46,34,p=>p.part(q=>{q.r(8,8,30,20,(i,j)=>at(Q.mu,3.9-j*.13-(mod(i+floor(j*.2),3)===0?1:0))).e(9,18,6,12,(u,v)=>at(Q.wd,4-v*1.4)).e(9,18,2,4,Q.wd[0]).e(37,18,6,12,(u,v)=>at(Q.wd,3.4-v*1.2-u*.6)).r(5,5,8,3,(i,j)=>Q.sn[5-j]).r(33,5,8,3,(i,j)=>Q.sn[5-j]);for(let x=13;x<33;x++)q.r(x,7,1,3+N(x,1,4,3)*4,(i,j)=>Q.sn[5-(j>3?1:0)])},0x12142f));
// a goose sewn out of scraps. f 0..3 walking, 4 sitting, 5 flapping, 6 flapping down
const goose=(f,c=0)=>spr('q6goose'+f+'c'+c,30,30,p=>p.part(q=>{const sit=f===4,fl=f>4,y=sit?21:18,b=f===1||f===3?-1:0,R=[Q.cr,Q.sl,Q.mu,Q.pl][c],OR=[0xb8642f,0xe0904a];
 if(!sit&&!fl)for(const s of[0,1]){const d=(f===1?s?-2:2:f===3?s?2:-2:0);q.r(12+s*4+d,23,1,5,OR[0]).r(11+s*4+d,27,4,1,OR[1])}if(fl)q.r(8,23,5,1,OR[0]).r(8,25,5,1,OR[0]);
 q.e(13,y+b,8,5.4,(u,v,X,Y)=>at(Q.cr,4.8-v*1.9-u*.2)).r(3,y-3+b,4,3,Q.cr[4]);
 q.e(12,y-1+b,5.4,3.4,(u,v,X,Y)=>hypot(u,v)>.82?Q.cr[2]:at(R,3.8-v*1.4));q.l(9,y-1+b,15,y-1+b,(u,i)=>i%2?Q.cr[5]:R[1]);
 for(let i=0;i<9;i++)q.r(19+sin(i*.4)*1.4,y-3-i+b,3,1,at(Q.cr,4.8-i*.02));q.e(21.5,y-12+b,3,2.8,(u,v)=>at(Q.cr,4.8-v)).r(24,y-12+b,4,2,OR[1]).r(24,y-11+b,3,1,OR[0]).set(22,y-13+b,Q.nv[0]);q.r(18,y-6+b,5,2,(i,j)=>at(Q.te,3.4-j));
 if(f===5)q.poly([[9,y-1],[15,y-1],[8,y-14],[1,y-12]],(x,Y)=>at(Q.cr,(x+Y)%4?4.4:2.6));if(f===6)q.poly([[9,y-2],[15,y-2],[8,y+9],[2,y+6]],(x,Y)=>at(Q.cr,(x+Y)%4?3.6:2.2))},0x1a1a3c));
const drawGoose=(g,x,y,t,o={})=>{const f=o.st==='fly'?5+floor(t*9)%2:o.st==='walk'?floor(t*8+(o.i||0))%4:o.st==='sit'?4:sin(t*1.3+(o.i||0)*2)>.6?4:0;foot(g,x,y,8,3);put(g,goose(f,(o.i||0)%4),x-14,y-28-(o.z||0),{flip:o.flip})};
const snowman=(k=0,dead=0)=>spr('q6sman'+k+dead,34,44,p=>p.part(q=>{const R=[Q.te,Q.pl,Q.mu,Q.ro,Q.nv][k%5],b=(x,y,rx,ry)=>q.e(x,y,rx,ry,(u,v,X,Y)=>pk(Q.sn,4.2-u*1.2-v*1.6+(N(X,Y,5,k)-.5),X,Y));if(dead){b(12,38,9,4);b(22,39,8,3);b(17,36,6,4);q.r(8,33,8,3,(i,j)=>at(R,3.4-j));return}
  b(17,34,11,8);b(17,21,8.5,7);b(17,10.5,6.5,6);q.r(10,14,14,4,(i,j)=>at(R,3.8-j*.6+(i%4<2?.6:0))).r(21,16,4,9,(i,j)=>at(R,3.2-i*.3+(j%3?0:-.8)));q.r(14,9,2,2,Q.nv[0]).r(19,9,2,2,Q.nv[0]).r(17,11,5,1,0xe0904a).l(14,14,19,14,Q.nv[1]);for(let i=0;i<2;i++)q.r(17,22+i*5,2,2,Q.nv[1]);q.l(8,21,1,16,Q.wd[2]).l(26,21,32,15,Q.wd[2]).l(3,18,1,20,Q.wd[2]);
  if(k%2)q.r(10,3,14,2,(i,j)=>at(R,2.6-j)).r(12,0,10,4,(i,j)=>at(R,3.4-i*.15));else q.e(17,4,7,4,(u,v)=>v>.4?R[1]:at(R,3.6-u*1.2)).e(17,0,2,2,Q.cr[4])},0x26346a));
const bank=(w,s)=>spr('q6bank'+w+s,w+4,30,p=>p.part(q=>{for(let x=0;x<w;x++){const e=min(1,min(x,w-1-x)/9),h=(15+N(x,s,9,3)*9)*sqrt(e);for(let j=0;j<h;j++)q.set(x+2,28-j,j>h-3?Q.sn[5]:pk(Q.sn,1.4+j/h*2.6+(N(x,j,5,s)-.5)*1.4,x,j))}},0x4a639a));
const fence=(g,x0,y0,x1,y1)=>{const n=max(1,round(hypot(x1-x0,y1-y0)/27));for(let i=0;i<=n;i++){const x=round(lerp(x0,x1,i/n)),y=round(lerp(y0,y1,i/n));rect(g,x-1,y-15,5,17,'#12142f');rect(g,x,y-14,3,15,ORCH.css(Q.wd[3]));rect(g,x,y-14,1,15,ORCH.css(Q.wd[5]));rect(g,x-1,y-16,5,3,ORCH.css(Q.sn[5]))}const m=round(hypot(x1-x0,y1-y0));for(let i=0;i<m;i++){const u=i/m;rect(g,lerp(x0,x1,u)+1,lerp(y0,y1,u)-10+abs(sin(u*PI*n))*4,1,2,ORCH.css(i%5<3?Q.cr[4]:Q.pl[2]))}};
const chest=()=>spr('q6chest',50,38,p=>p.part(q=>{for(const[x,y,R]of[[10,10,Q.pl],[18,6,Q.mu],[27,8,Q.te],[36,11,Q.ro]])q.e(x,y,7,6,(u,v)=>at(R,3.8-u-v*1.4+(floor(u*4)%2?.4:0)));q.r(3,13,44,22,(i,j)=>j<3?at(Q.wd,5-j*.8):i%11===0?Q.wd[0]:at(Q.wd,3.2-i*.02-(j>18?.8:0)+(N(i,j*3,7,3)-.5))).r(3,22,44,2,Q.st[2]).r(22,20,6,7,Q.go[3]).r(24,23,2,2,Q.wd[0])},INK));
const table=()=>spr('q6table',178,54,p=>p.part(q=>{q.r(6,18,166,18,(i,j)=>{const c=floor(i/21),R=qR[mod(c*3+2,8)],u=i%21;if(u<1)return R[1];if(u<4&&j%5<2||u>18&&j%5<2)return Q.cr[5];return at(R,4-j*.06+(u%6<3?.4:0))});for(let i=0;i<166;i++){const d=9+sin(i*.3)*2+(i%21<2?2:0);q.r(6+i,36,1,d,(a,j)=>at(qR[mod(floor(i/21)*3+2,8)],2.6-j*.1+sin(i*.5)*.5))}for(const x of[12,84,160])q.r(x,44,4,8,(i)=>at(Q.wd,2.6-i*.4));
  const bowl=(x,y)=>q.e(x,y,6,3,(u,v)=>v<-.2?at(Q.go,3.4-u):at(Q.st,5-u*1.2)).set(x,y-4,Q.sn[4]).set(x+1,y-6,Q.sn[3]);for(let i=0;i<6;i++)bowl(22+i*27,i%2?22:30);
  // pie, bread, a goose shaped jug, candles
  q.e(88,20,13,6,(u,v)=>v>.3?Q.wd[4]:at(Q.go,3.4-u*.8-v+(floor((u+v)*5)%2?-.6:.2))).e(50,18,10,5,(u,v)=>at(Q.go,2.8-v*1.4-(floor(u*4)%2?.7:0))).e(130,19,9,5,(u,v)=>at(Q.ro,3.4-v*1.6));for(const x of[36,72,110,148])q.r(x,9,3,12,(i)=>at(Q.cr,5-i*.6)).r(x+1,5,1,4,Q.go[5]).set(x,7,Q.go[4]).set(x+2,7,Q.go[4])},INK));
const chair=(empty)=>spr('q6chair'+(empty?1:0),26,40,p=>p.part(q=>{q.r(5,4,2,32,Q.wd[4]).r(19,4,2,32,Q.wd[3]).r(7,8,12,3,Q.wd[4]).r(7,14,12,3,Q.wd[3]).r(4,22,18,4,(i,j)=>at(Q.wd,5-j)).r(5,26,2,10,Q.wd[3]).r(19,26,2,10,Q.wd[2]);if(empty)q.r(3,5,20,20,(i,j)=>j<2&&(i<3||i>16)?-1:at(Q.mu,3.4-i*.08+sin(i*.8)*.7-(j>17?1:0))).r(12,7,1,17,Q.mu[0]).r(14,10,2,2,Q.cr[5]).r(14,16,2,2,Q.cr[5])},INK));
const fiddle=()=>spr('q6fid',12,24,p=>p.part(q=>{q.r(5,1,2,11,Q.wd[1]).e(6,13,3.5,3,(u,v)=>at(Q.ro,3-u-v)).e(6,18,4.4,4,(u,v)=>at(Q.ro,3-u-v)).r(5,14,1,6,Q.cr[4]).l(1,3,11,20,Q.cr[3])},INK));
const sledQ=()=>spr('q6sled',74,30,p=>p.part(q=>{for(let y=2;y<26;y++)for(let x=2;x<72;x++){const e=x>62?(x-62)*.9:0;if(y<2+e||y>26-e*.4)continue;const i=floor(x/12),j=floor(y/9),R=qR[floor(hash(i,j,6)*8)],u=mod(x,12),v=mod(y,9);let c=u<1||v<1?R[0]:at(R,3.8-v*.1+(hash(i,j,3)>.5&&(x+y)%4<2?.7:0));if((u<3||u>9.6)&&v>3&&v<5||(v<2.4||v>7)&&u>4&&u<7)c=Q.cr[5];if(x>64)c=mix(c,Q.cr[5],.3);q.set(x,y,c)}},INK));
const ladder=(h)=>spr('q6lad'+h,20,h,p=>p.part(q=>{q.r(3,1,2,h-2,Q.wd[4]).r(15,1,2,h-2,Q.wd[3]);for(let y=5;y<h-3;y+=7)q.r(5,y,10,2,(i,j)=>at(Q.wd,5-j*2))},INK));
const bolt=(k)=>spr('q6bolt'+k,26,20,p=>p.part(q=>{const R=[Q.te,Q.mu,Q.pl][k%3];q.r(3,4,19,12,(i,j)=>at(R,3.9-j*.16+(i%5<2?.5:0))).e(22,10,3,6,(u,v)=>hypot(u,v)<.5?R[1]:at(R,4-v)).r(3,8,19,2,Q.cr[4])},INK));
const sack=()=>spr('q6sack',24,26,p=>p.part(q=>{q.e(12,16,9,8.5,(u,v,x,y)=>pk(Q.cr,3.8-u*1.2-v+(N(x,y,4,2)-.5),x,y)).r(9,4,7,5,(i)=>at(Q.cr,4-i*.2)).r(8,8,9,2,Q.wd[3]).r(9,15,7,1,Q.sl[2]).r(9,18,7,1,Q.sl[2])},INK));
const stage=()=>spr('q6stage',54,30,p=>p.part(q=>{q.r(2,4,50,8,(i,j)=>j===0?Q.sn[5]:j>6?Q.wd[1]:i%10===0?Q.wd[0]:at(Q.wd,4-j*.3+hash(floor(i/10),1)));for(const x of[5,25,46])q.r(x,12,4,16,(i)=>at(Q.wd,3-i*.4));q.l(8,13,26,27,Q.wd[2],2).l(46,13,28,27,Q.wd[2],2)},INK));
// lanterns sewn on a line from post to post
const bunting=(g,x0,y0,x1,y1,t,on)=>{const n=round(hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const u=i/n,y=lerp(y0,y1,u)+sin(u*PI)*n*.1;rect(g,lerp(x0,x1,u),y,1,1,ORCH.css(Q.cr[2]))}const m=max(2,round(n/26));for(let i=1;i<m;i++){const u=i/m,x=round(lerp(x0,x1,u)),y=round(lerp(y0,y1,u)+sin(u*PI)*n*.1+sin(t*1.4+i)*.8),R=[Q.go,Q.ro,Q.te][i%3];rect(g,x-3,y+1,7,8,'#141634');rect(g,x-2,y+2,5,6,ORCH.css(on?Q.go[4]:R[2]));rect(g,x-2,y+2,5,2,ORCH.css(on?Q.go[5]:R[3]));rect(g,x-1,y+8,3,2,ORCH.css(R[3]));if(on)halo(g,x,y+5,15,'#e8a040',.55+.08*sin(t*4+i*2))}};
const post=()=>spr('q6post',14,54,p=>p.part(q=>{q.r(5,4,4,48,(i,j)=>at(Q.wd,4-i*.8+(N(i,j,5,2)-.5))).r(3,2,8,3,(i,j)=>Q.sn[5-j]).r(3,10,8,2,Q.wd[5])},INK));
const smoke=(g,x,y,t)=>{const a=t/8*TAU;for(let i=0;i<9;i++){const q=mod(t/8+i/9,1),r=round(3+q*9),z=spr('q6sm'+r,r*2+3,r*2+3,p=>p.e(r+1,r+1,r,r*.85,(u,v,X,Y)=>hypot(u,v)>.8&&bay(X,Y)>.5?-1:at(Q.sn,2.6-u-v*1.7)));put(g,z,x+q*46+sin(a+q*7)*4-r,y-q*52-r,{a:.72*(1-q)*min(1,q*9)})}};
const ribbon=(g,x0,y0,x1,y1,k,t)=>{const n=max(4,round(hypot(x1-x0,y1-y0))),m=n*k;for(let i=0;i<m;i++){const u=i/n,x=round(lerp(x0,x1,u)),y=round(lerp(y0,y1,u)+sin(u*PI)*5+sin(t*5+u*9)*.8);rect(g,x,y-4,1,11,'#4d0a24');rect(g,x,y-3,1,9,P.red[i%7<2?3:2]);rect(g,x,y-3,1,1,P.red[4]);if(i%7<3){rect(g,x,y-1,1,1,P.red[5]);rect(g,x,y+4,1,1,P.red[5])}}};
const css=ORCH.css;
return{Q,qR,ROOFS,DOORS,COATC,NEAR,patch,pondD,tearD,cliffY,ground,ahead,back,sky,hill,moon,cottage,roofCloth,sails,mill,scare,felt,spool,goose,drawGoose,snowman,bank,fence,chest,table,chair,fiddle,sledQ,ladder,bolt,sack,stage,bunting,post,smoke,ribbon,css,put,halo,foot,spr,mod,at,pk,N,mix,curve,Pix,rp}})();
