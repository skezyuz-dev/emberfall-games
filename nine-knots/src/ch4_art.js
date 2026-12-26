// Dye Works art, taken from the approved picture DRAFTS.dye (drafts/world.js) and widened: any number of canals, any mixed colour.
const ART4=(()=>{'use strict';
/* ---------- kit, copied from drafts/world.js, which is not part of the build ---------- */
const rp=s=>s.split(' ').map(h=>parseInt(h,16)),I=a=>a.map(h=>parseInt(h.slice(1),16)),css=c=>'#'+c.toString(16).padStart(6,'0');
const mix=(a,b,k)=>{const f=s=>round((a>>s&255)*(1-k)+(b>>s&255)*k);return f(16)<<16|f(8)<<8|f(0)};
const mod=(a,n)=>(a%n+n)%n,at=(R,i)=>R[clamp(round(i),0,R.length-1)],pk=(R,v,x,y)=>at(R,v+(bay(x,y)-.5)*.62);
const N=(x,y,c,s=0)=>noise(x/c+99,y/c+99,s);
// noise that repeats every `per` px along x
const NP=(x,y,c,per,s=0)=>{const n=per/c,X=mod(x/c,n),a=floor(X),u=ease(X-a),Y=y/c+50,b=floor(Y),v=ease(Y-b),h=(i,j)=>hash(i%n,j,s);return lerp(lerp(h(a,b),h(a+1,b),u),lerp(h(a,b+1),h(a+1,b+1),u),v)};
const voro=(x,y,c,s)=>{const gx=floor(x/c),gy=floor(y/c);let a=1e9,b=1e9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=gx+i,Y=gy+j,d=hypot((X+.15+.7*hash(X,Y,s))*c-x,(Y+.15+.7*hash(X,Y,s+1))*c-y);if(d<a){b=a;a=d;id=hash(X,Y,s+2)}else if(d<b)b=d}return{id,e:b-a}};
class Pix{
 constructor(w=W,h=H){this.w=w;this.h=h;this.d=new Int32Array(w*h).fill(-1)}
 set(x,y,c){x=floor(x);y=floor(y);if(c>=0&&x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c;return this}
 get(x,y){x=floor(x);y=floor(y);return x>=0&&y>=0&&x<this.w&&y<this.h?this.d[y*this.w+x]:-1}
 r(x,y,w,h,c){x=round(x);y=round(y);const f=typeof c==='function';for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,f?c(i,j,x+i,y+j):c);return this}
 e(cx,cy,rx,ry,c){const f=typeof c==='function';for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1)this.set(x,y,f?c(u,v,x,y):c)}return this}
 l(x0,y0,x1,y1,c,w=1){const n=max(abs(x1-x0),abs(y1-y0),1),f=typeof c==='function';for(let i=0;i<=n;i++)this.r(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,w,f?c(i/n,i):c);return this}
 poly(pts,c){const f=typeof c==='function',ys=pts.map(p=>p[1]);for(let y=floor(min(...ys));y<max(...ys);y++){const xs=[],v=y+.5;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];if((p[1]<=v)!==(q[1]<=v))xs.push(p[0]+(v-p[1])*(q[0]-p[0])/(q[1]-p[1]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=round(xs[i]);x<round(xs[i+1]);x++)this.set(x,y,f?c(x,y,(x-xs[i])/(xs[i+1]-xs[i])):c)}return this}
 tone(x,y,c,k){const q=this.get(x,y);if(q>=0)this.set(x,y,mix(q,c,k));return this}
 shade(cx,cy,rx,ry,k=.5,c=0x120c28){for(let y=floor(cy-ry);y<=cy+ry;y++)for(let x=floor(cx-rx);x<=cx+rx;x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<.62||d<1&&bay(x,y)>.5)this.tone(x,y,c,k)}return this}
 out(c){const a=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(this.get(x,y)<0&&(this.get(x-1,y)>=0||this.get(x+1,y)>=0||this.get(x,y-1)>=0||this.get(x,y+1)>=0))a.push(y*this.w+x);for(const i of a)this.d[i]=c;return this}
 put(p,x,y,flip){for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++)this.set(x+i,y+j,p.d[j*p.w+(flip?p.w-1-i:i)]);return this}
 part(fn,o=0x1a1230){const p=new Pix(this.w,this.h);fn(p);if(o>=0)p.out(o);return this.put(p,0,0)}
 each(fn){for(let y=0,i=0;y<this.h;y++)for(let x=0;x<this.w;x++,i++)if(this.d[i]>=0)this.d[i]=fn(this.d[i],x,y);return this}
 fill(fn){for(let y=0,i=0;y<this.h;y++)for(let x=0;x<this.w;x++,i++)this.d[i]=fn(x,y);return this}
 bake(){const c=mk(this.w,this.h),g=ctx(c),m=g.createImageData(this.w,this.h),o=m.data;this.d.forEach((v,i)=>{if(v>=0){o[i*4]=v>>16;o[i*4+1]=v>>8&255;o[i*4+2]=v&255;o[i*4+3]=255}});g.putImageData(m,0,0);return c}
}
const pix=(k,w,h,fn)=>memo('y_'+k,()=>{const p=new Pix(w,h);fn(p);return p}),spr=(k,w,h,fn)=>memo('ys_'+k,()=>{const p=new Pix(w,h);fn(p);return p.bake()});
const T=t=>t/8*TAU,fr=(t,n,loops=1)=>floor(mod(t/8*n*loops,n)); // loop helpers: every place runs 8 s

const D={mag:rp('300f3c 5a1a5a 8f2a7c c0469a e47fbb fbc6e0'),teal:rp('0c2a3c 12505c 1a7a7c 2fa79a 6fd3b8 cdf5dc'),mus:rp('4a2a2a 7f4c22 b87c24 e2a936 f6d265 fff2b4'),ind:rp('151a40 232f66 35509a 5a80c0 93b6dc e2eef2'),st:rp('1c1a30 302c45 48425c 655d74 8a8191 b3aab0 ddd3cd'),br:rp('22142a 3b2136 5a3040 7c4650 9d6460 c08c78'),cu:rp('2c1424 58282e 8c4532 bf6d40 e69d60 ffd6a0'),wo:I(P.wood)};
// dyes add up like bits: 1 magenta, 2 teal, 4 mustard. 0 is an empty channel, 8 plain indigo cloth
const RM=[D.st.slice(0,6),D.mag,D.teal,rp('1c1644 2c2468 443896 6a5cc0 9a8ee0 d2ccf8'),D.mus,rp('3c1c28 6c3028 a8542c d8803c f0b06c fbe0b0'),rp('123024 1c5038 307848 58a058 94c878 d4eeb4'),rp('241c24 3c2f34 5a4a48 7c6a60 a08e7c c8b8a0'),D.ind];
const wheel=f=>spr('wheel'+f,104,104,p=>{const a0=f/12*TAU/12,C=52;p.part(q=>{
  for(let i=0;i<12;i++){const a=a0+i*TAU/12,x=cos(a),y=sin(a),px0=-y,py0=x;q.poly([[C+x*36+px0*-3,C+y*36+py0*-3],[C+x*50+px0*-4,C+y*50+py0*-4],[C+x*50+px0*4,C+y*50+py0*4],[C+x*36+px0*3,C+y*36+py0*3]],(X,Y,u)=>at(D.wo,3.6-y*1.2-u*1.3-(mod(X+Y,5)===0?1:0)))}
 }).part(q=>{for(let i=0;i<6;i++){const a=a0*1+i*TAU/6;q.l(C+cos(a)*6,C+sin(a)*6,C+cos(a)*36,C+sin(a)*36,at(D.wo,3.3-sin(a+.8)*1),3)}
  for(let y=-42;y<=42;y++)for(let x=-42;x<=42;x++){const r=hypot(x,y);if(r<42&&r>35||r<22&&r>18){const A=mod(atan2(y,x)-a0,TAU),v=3.2-(x+y)/r*1.1+(r>40||r>21?-.9:r<36.4?.8:0)+(N(A*30,r,4,3)-.5);q.set(C+x,C+y,mod(A*6/PI*1,1)<.05&&r>30?D.wo[0]:r>37&&r<40&&mod(A*6/PI,1)>.45&&mod(A*6/PI,1)<.56?D.cu[5]:at(D.wo,v))}}
  q.e(C,C,8,8,(u,v)=>at(D.cu,3-u*1.4-v*1.6)).e(C,C,3,3,D.cu[0])},0x1a0f22);
 p.each((c,x,y)=>y>91?mix(c,D.teal[2],.5):c)});
const dyeFall=(k,f)=>spr('dfall'+k+f,46,58,p=>{const R=RM[k];p.r(0,0,46,4,(i,j)=>at(D.cu,4.4-j-i*.03)).r(1,4,44,46,(i,j)=>{const e=min(i,43-i),v=2.8+hash(i,1,k)*1.6-1+(mod(j-f/6*24+hash(i,2,k)*24,24)<7?1.6:0)-(e<2?.8:0);return at(R,j<3?5:v)});for(let i=0;i<46;i++){const x=hash(i,f,k)*44,y=46+hash(i,f,k+3)*9;p.r(x,y,1+i%3,1,R[i%3?5:4])}});
const vat=(k,s=1)=>spr('vat'+k+s,76,72,p=>{const R=RM[k];p.part(q=>{q.r(12,50,52,17,(i,j)=>{const r=floor(j/5),X=i+r%2*5;return X%10===0||j%5===0?D.br[0]:at(D.br,3.6-i*.035+hash(floor(X/10),r,k)*1)}).r(29,54,18,13,(i,j)=>j<3&&(i<2||i>15)?D.br[2]:j<2?D.br[0]:at(rp(s==='cold'?'120c22 1c1430 2a2040 342a4c 40365a':'3a1420 7a2a24 c9602c f6a94a ffe39a'),j*.3+hash(i,j,k)*1.2))},0x1a1028);
 p.part(q=>{for(let y=16;y<54;y++){const w=30+sin((y-16)/38*PI)*4-(y>46?(y-46)*1.4:0);for(let x=Math.ceil(38-w);x<38+w;x++){const u=(x-38)/w,cv=sqrt(1-u*u)*5,Y=y+cv,bd=abs(Y-26)<1.5||abs(Y-44)<1.5;let v=3.1-u*1.5-abs(u+.45)*.9+(N(x*.6,y*2,6,k)-.5)*1.3;if(abs(u+.48)<.1)v+=1.6;let c=at(D.cu,v+(bd?.9:0));if(bd&&mod(x,6)===0)c=D.cu[5];if(N(x,y,7,k+7)>.72)c=mix(c,D.teal[3],.55);const dr=hash(x>>1,k,8);if(dr>.7&&y<20+dr*14+cv*.5)c=at(R,3.8-u);q.set(x,y+cv*.6,c)}}
  q.e(38,17,34,11,(u,v)=>at(D.cu,4.4-u*1.2+v*.6)).e(38,17,30,8.6,(u,v)=>v<-.45?D.cu[0]:R[1])},0x1a1028)});
const vatTop=(k,f)=>spr('vtop'+k+f,62,20,p=>{const R=RM[k];p.e(31,10,28,7,(u,v,x,y)=>{const a=atan2(v,u),r=hypot(u,v);return at(R,2.9+sin(a*2+r*6-f/12*TAU)*1.2+(N(x,y,5,k)-.5)*1.4)});for(let i=0;i<7;i++){const q=mod(f/12+hash(i,k,3),1),x=31+(hash(i,k,1)-.5)*42,y=10+(hash(i,k,2)-.5)*7,r=q*3;if(q<.8)p.e(x,y,r,r*.7,R[4]).set(x-1,y-1,R[5]);else p.r(x-3,y,2,1,R[5]).r(x+3,y,2,1,R[5])}});
const cloth=(k,w,h,R,pat,f)=>spr('cloth'+k+f,w+24,h+14,p=>p.part(q=>{const ph=f/12*TAU;for(let y=0;y<h+8;y++)for(let x=0;x<w;x++){const u=x/w,b=h+sin(u*8+ph)*3.5+sin(u*3-ph)*2;if(y>b)continue;const dx=sin(ph+y*.028)*y/h*7,fo=sin(u*11+ph+y*.022+sin(y*.03)*.8)*1.1+sin(u*23+y*.012)*.5;
  let v=3-.2*y/h+fo,c;const e=x<2||x>w-3||y>b-4;const g=pat(x+fo*1.5,y,w);c=g<0?at(R,v+g):at(I(P.cream),v*.8+.9);if(y<3)c=at(R,1.5);if(e)c=at(R,v-1.3);if(y>h*.72&&N(x,y,8,k.length)>.45)c=mix(c,R[1],.3);if((x*7+y*3)%2&&fo<-.9)c=mix(c,R[0],.25);q.set(x+12+dx,y,c)}},0x1a1028));
const P2=I(P.wood),pats={ring:(x,y)=>{const a=mod(x+(floor(y/28)%2)*14,28)-14,b=mod(y,28)-14,r=hypot(a,b);return r<3?0:r>6&&r<8.5?1:r>10.5&&r<12&&(x+y)%3<2?1:-.01},stripe:(x,y)=>mod(y,34)<4||mod(y,34)>7&&mod(y,34)<9?1:mod(y,34)>18?-.9:-.01,chev:(x,y)=>{const z=mod(y+abs(mod(x,20)-10)*1.2,24);return z<4?1:z>11&&z<14?-1.3:-.01},moon:(x,y,w)=>{const r=hypot(x-w/2,y-54);return r<17&&hypot(x-w/2-7,y-50)>14?1:r>21&&r<23?1:mod(x*2+y,31)<1&&r>26?1:mod(y,60)>52?-1.1:-.01}};
const steam=(g,t,x,y,c,s,k=1)=>{for(let i=0;i<6;i++){const q=mod(t/8*2+i/6+s,1),r=round((3+q*11)*k),z=spr('st'+r+c,r*2+3,r*2+3,p=>p.e(r+1,r+1,r,r*.8,(u,v,X,Y)=>hypot(u,v)>.75&&bay(X,Y)>.5?-1:mix(c,0xfdf6ee,clamp(.5-u*.3-v*.5))));put(g,z,x+sin(T(t)*2+i*2+s)*3+q*12-r,y-q*44*k-r,{a:.62*(1-q)*min(1,q*7)})}};
const skeins=()=>spr('skeins',66,46,p=>p.part(q=>{q.r(3,6,3,38,(i)=>at(D.wo,4-i)).r(59,6,3,38,(i)=>at(D.wo,3.6-i)).r(0,5,66,3,(i,j)=>at(D.wo,5-j*1.3));[D.mag,D.mus,D.teal,D.ind,D.mag,D.mus].forEach((R,i)=>{for(let y=7;y<30+i%3*3;y++)for(let x=0;x<7;x++){if(y<9&&(x<1||x>5))continue;q.set(8+i*8.4+x+sin(y*.3+i)*.6,y,at(R,3.6-abs(x-2)*.6+(mod(y+x*2,5)===0?-1:0)-(y>27?.8:0)))}q.r(8+i*8.4,19,7,2,I(P.cream)[3])})},0x1a1028));
const pot=k=>spr('pot'+k,20,20,p=>{const R=RM[k];p.part(q=>{q.e(9.5,12,8,7,(u,v,x,y)=>y===12?R[4]:at(D.st,4-u*1.3-v*1.2)).e(9.5,6,7,3,(u,v)=>v<0?D.st[5]:D.st[3]).e(9.5,6,5.4,2,(u,v)=>at(R,3.5-v)).l(4,9,4,13,R[3])},0x1a1028)});
/* ---------- canals of any length. {v:1,f:y=>x,hw,a:y0,b:y1} runs down, {f:x=>y,hw,a:x0,b:x1} runs right, {e:1,x,y,rx,ry} is a basin. col() -> bits ---------- */
const DW=11,WALL=140; // height of the visible canal wall; foot of the buildings
const cd=(c,x,y)=>c.e?(sqrt(((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2)-1)*c.ry:c.v?max(abs(x-c.f(y))-c.hw,c.a-y,y-c.b):max(abs(y-c.f(x))-c.hw,c.a-x,x-c.b);
const dist=(L,x,y)=>{let d=1e9,k=null;for(const c of L){const q=cd(c,x,y);if(q<d){d=q;k=c}}return[d,k]};
// one 48 px length of running dye, across x along; 12 frames
const flow=(k,hw,f)=>spr('flow'+[k,hw,f],hw*2,48,p=>p.fill((q,s)=>{const R=RM[k],sh=f*4,w=NP(s-sh,q,16,48,k)*9,m=sin((q+w)*.42+sin((s-sh)/48*TAU)*1.1);let v=2.2+m*1.25+NP(s-sh,q*1.5,8,48,k+4)*1.3;if(min(q,hw*2-1-q)<2)v+=1.1;if(k===0)v=.7+(N(q,s-sh,9,2)>.7?1:0);if(v>4.1)v=5;return at(R,v)}));
// the same lying on its side, for canals that run right
const flowH=(k,hw,f)=>spr('flowh'+[k,hw,f],48,hw*2-DW,p=>p.fill((s,q)=>{const R=RM[k],sh=f*4,w=NP(s-sh,q,16,48,k)*9,m=sin((q+w)*.42+sin((s-sh)/48*TAU)*1.1);let v=2.2+m*1.25+NP(s-sh,q*1.5,8,48,k+4)*1.3-(q<3?1.4:0);if(q>hw*2-DW-3)v+=1.1;if(k===0)v=.7+(N(s-sh,q,9,2)>.7?1:0);if(v>4.1)v=5;return at(R,v)}));
const swirl=(k,rx,ry,f)=>spr('swirl'+[k,rx,ry,f],rx*2,ry*2,p=>p.fill((x,y)=>{const u=x-rx+.5,v=y-ry+.5,r=hypot(u/rx,v/ry);if(r>=1||hypot(u/rx,(v-DW)/ry)>=1)return-1;const a=atan2(v*rx/ry,u);let q=2.4+sin(a*3-f/12*TAU+r*7)*1.1+NP(mod(a/TAU*96-f*2,96),r*30,12,96,3)*1.3-(hypot(u/rx,(v-DW-2)/ry)>=1?1.4:0);if(k===0)q=.8;return at(RM[k],q>4.1?5:q)}));
// c.col() colour now, c.was the colour before, c.pos how far (px from the source) the new one has come
const drawCanal=(g,c,cx,cy,t)=>{const k=c.col(),f=fr(t,12,3);if(c.e){put(g,swirl(k,c.rx,c.ry,f),c.x-c.rx-cx,c.y-c.ry-cy);return}
 if(c.v){const T_=flow(k,c.hw,f);for(let y=c.a+max(0,floor((cy-c.a)/3)*3);y<min(c.b,cy+H);y+=3){const n=min(3,c.b-y),s=mod(y-c.a,48);g.drawImage(T_,0,s,c.hw*2,n,round(c.f(y))-c.hw-cx,y-cy,c.hw*2,n)}}
 else{const T_=flowH(k,c.hw,f),h=c.hw*2-DW;for(let x=c.a+max(0,floor((cx-c.a)/3)*3);x<min(c.b,cx+W);x+=3){const n=min(3,c.b-x),s=mod(x-c.a,48);g.drawImage(T_,s,0,n,h,x-cx,round(c.f(x))-c.hw+DW-cy,n,h)}}};
// a canal nobody can walk through: thin blocks along its course, with openings [from,to] for bridges
const blocks=(c,open=[])=>{const o=[];if(c.e){for(let y=c.y-c.ry+4;y<c.y+c.ry;y+=8){const w=c.rx*sqrt(max(0,1-((y+4-c.y)/c.ry)**2));o.push([c.x-w,y,w*2,8])}return o}
 for(let s=c.a;s<c.b;s+=10){const e=min(c.b,s+10);if(open.some(q=>e>q[0]&&s<q[1]))continue;const m=c.f((s+e)/2);o.push(c.v?[m-c.hw+2,s,c.hw*2-4,e-s]:[s,m-c.hw+3,e-s,c.hw*2-7])}return o};
/* ---------- ground: wet stone that takes the colour of the nearest dye. o: {canals, seed, tint, lane:[y0,y1]} ---------- */
const ground=(g,x0,y0,w,h,o)=>{const p=new Pix(w,h),L=o.canals||[],sd=o.seed||0,X0=x0,Y0=y0;p.fill((i,j)=>{const x=i+X0,y=j+Y0;if(y<WALL-2)return-1;
  const[d,c]=dist(L,x,y),R=c?RM[c.tint||1]:RM[o.tint||8];
  if(d<0){if(c.e||!c.v){if(dist(L,x,y-DW)[0]>=0){let q=0;while(q<DW&&dist(L,x,y-q-1)[0]<0)q++;const b=mod(x+(q>5?5:0),10)<1||q===5||q===0,drip=hash(x>>1,2,9)>.62&&q<4+hash(x>>1,5,9)*8;return drip?at(R,3.6-q*.14):b?D.st[0]:at(D.st,2.4-q*.13+N(x,y,4,2)*.8)}}return D.st[0]}
  if(d<6){const s=c.e?atan2(y-c.y,x-c.x)*c.rx*.8:c.v?y:x;return d<1||mod(s,15)<1?D.st[1]:mix(at(D.st,(d>4?3.4:5)+(N(x,y,5,3)-.5)*1.8),R[3],.14)}
  if(o.lane&&y>=o.lane[0]&&y<o.lane[1]){// the wall between two routes: coping, then brick with grates
   const q=y-o.lane[0],n=o.lane[1]-o.lane[0];if(q<11)return q<1||q>9||mod(x,26)<1?D.st[1]:at(D.st,4.6-(q*.14)+(N(x,y,5,8)-.5)*1.6);const b=q-11,row=floor(b/6),X=x+(row%2)*7,m=mod(X,14)<1||b%6===0,gr=mod(x,150);
   if(gr>54&&gr<92&&b>6&&b<n-15)return gr<57||gr>89||b<9||b>n-18?D.st[4]:mod(gr,6)<2?D.cu[3]:0x120c22;return b>n-14?at(D.st,1.4+N(x,y,5,1)):m?D.br[1]:at(D.br,2.5+(hash(floor(X/14),row,sd)-.5)*1.7-(b>n-20?.8:0)+(b%6===1?.7:0))}
  const row=floor(y/13),h0=hash(row,3,1+sd),bw=20+floor(h0*9),X=x+floor(h0*40),id=floor(X/bw),mx=mod(X,bw),my=mod(y,13),hh=hash(id,row,4+sd),jx=mx<1||my<1,ed=mx===1||my===1;
  let v=2.9+(hh-.5)*1.3+(N(x,y,9,2)-.5)*1.2+(ed?.9:0)-(my>10||mx>bw-3?.5:0)-(y<WALL+12?(WALL+12-y)*.13:0);if(jx)v=.8;if(hh>.86&&abs(mx-bw/2+sin(y)*2-my*.4)<.8)v=1.2;let k=pk(D.st,v,x,y);if(jx&&N(x,y,12,7)>.6)k=0x3d5a4c;
  const f=max(0,1-d/52),st=N(x,y*.35,7,5),pud=N(x,y*1.9,34,8+sd);if(pud>.67){if(pud<.69)return mix(k,0x14122a,.5);const z=mix(at(D.st,1.4+st),at(R,1.5+N(x*2,y*.5,8,6)*2.6+(st>.62?1:0)),.28+f*.3);return N(x*.35,y*2.2,5,16)>.74?mix(z,0xf4ecff,.42):z}
  return f?mix(k,at(R,2.6+st*2.2),f*f*(.34+st*.4)):k});
 // splashes, on a grid so they do not depend on which piece is being painted
 for(let a=floor((x0-20)/70);a<=(x0+w+20)/70;a++)for(let b=2;b<=(y0+h+20)/60;b++){const e=hash(a,b,60+sd);if(e<.45)continue;const x=(a+hash(a,b,61))*70,y=(b+hash(a,b,62))*60,R=RM[[1,2,4,8][floor(e*77)%4]],r=1+hash(a,b,63)*4;if(y<WALL+4||o.lane&&y>o.lane[0]-4&&y<o.lane[1]+4||dist(L,x,y)[0]<12)continue;for(let q=0;q<r*7;q++){const m=hash(q,a,41+b)*TAU,z=hash(q,b,42+a)*r*1.7;p.tone(floor(x+cos(m)*z-x0),floor(y+sin(m)*z*.5-y0),R[3],.5)}}
 g.drawImage(p.bake(),x0,y0)};
/* ---------- buildings: a row of separate houses with their own brick, roof and height. seg = {x,w,b:brick,r:roof,top,items:[[kind,dx,...]]} ---------- */
const BR=[D.br,rp('141830 222a4a 34406a 4c5c8a 6e80ac 98a8cc'),rp('1a2028 2c3a3c 445654 62766c 88988a b0bca8'),rp('2c1c20 4c3430 705044 946f5a b89478 d8bc98'),rp('281430 452450 633a6c 82548a a478a8 c8a0c4')];
const TILE=[D.ind,rp('301820 50262c 78403a a05c48 c88460 e8b48c'),D.teal,rp('2a1838 482c58 6a4680 8c66a4 b08cc4 d4b8e0'),rp('242638 3a3e54 565c74 767e94 9ca2b4 c4c8d2')];
const seg=s=>memo('y4seg'+[s.x,s.w,s.b,s.r,s.top,JSON.stringify(s.items)],()=>{const w=s.w,p=new Pix(w,150),B=BR[s.b],top=s.top;
 p.r(2,top,w-4,WALL-top,(i,j)=>{const row=floor(j/6),X=i+(row%2)*7,b=mod(X,14)<1||j%6===0,h=hash(floor(X/14),row,6+s.x);let c=b?B[1]:at(B,2.6+(h-.5)*1.5+(j%6===1?.8:0)-(j%6===5?.4:0)+(N(i,j,26,3)-.5)*1.4-(j>WALL-top-10?.7:0));if(h>.94&&!b)c=mix(c,D.teal[2],.35);return j<9?mix(c,0x120c22,.6-j*.06):c});
 for(const x of[1,w-10])p.r(x,top,9,WALL-top,(i,j)=>at(D.st,3.7-i*.28-(j%12===0?1.6:0)+(N(i+x,j,4,2)-.5)));
 p.r(0,WALL-6,w,8,(i,j)=>at(D.st,(j<2?4.6:2.7)-(mod(i,22)<1?2:0)+N(i,j,5,1)-.5-(j>6?1.4:0)));
 // roof: scalloped tiles, ridge, chimney
 p.part(q=>q.r(0,top-20,w,24,(i,j)=>{if(i<(23-j)*.45||i>w-1-(23-j)*.45)return-1;const r=floor(j/5),X=mod(i+r%2*4,8),y=j%5,e=hypot(X-3.5,y-1);return j<2?TILE[s.r][5]:e>4?TILE[s.r][0]:at(TILE[s.r],3.7-y*.45+(hash(floor((i+r%2*4)/8),r,s.x)-.5)*1.3)}),0x1a1028);
 for(const[k,x,a,b]of s.items){
  if(k==='win')p.part(q=>{const y=a;for(let j=0;j<28;j++)for(let i=0;i<16;i++){if(j<8&&hypot(i-7.5,j-8)>8)continue;const e=i<2||i>13||j>25||(j<8&&hypot(i-7.5,j-8)>6.4);q.set(x+i,y+j,e?at(D.st,i<8?5:3):i===7||j===12||j===20?D.wo[1]:b?at(D.ind,1.4+(hash(i>>1,j>>1,x)-.5)):at(I(P.gold),4.6-hypot(i-7,j-17)*.17+(hash(i>>1,j>>1,x)-.5)))}q.r(x-2,y+27,20,3,(i,j)=>D.st[5-j*2])},0x1a1028);
  if(k==='arch'){const R=RM[a],W2=b||26,tp=WALL-56;p.part(q=>{for(let y=tp-8;y<WALL+2;y++)for(let i=-W2-8;i<=W2+8;i++){const r=y<tp+W2*.55?hypot(i,(y-tp-W2*.55)*1.7):abs(i);if(r<W2+7){const z=atan2(y-tp-W2*.55,i),sg=y<tp+W2*.55?mod(z*W2/8,1)<.12:mod(y,8)<1;q.set(x+i,y,r<W2?mix(0x120c22,R[0],clamp((y-tp-10)/50)):sg?D.st[1]:at(D.st,4.4-(i/W2)*.6-(r>W2+5?1:0)+(N(i+x,y,3,4)-.5)))}}},0x1a1028)}
  if(k==='door')p.part(q=>q.r(x,WALL-46,28,46,(i,j)=>{if(j<9&&hypot(i-13.5,(j-9)*1.4)>14)return-1;const e=i<3||i>24||(j<9&&hypot(i-13.5,(j-9)*1.4)>11);return e?at(D.st,4.2-i*.05):mod(i,6)===0?RM[a][0]:i===21&&j>24&&j<28?D.cu[5]:j===14||j===36?D.cu[3]:at(RM[a],2.7-(i%6)*.12+(N(i,j*.3,4,x)-.5))}),0x1a1028);
  if(k==='pipe')p.part(q=>q.r(x,a,b?b:6,b?6:WALL-a-4,(i,j)=>{const v=b?j/6:i/6,z=mod(b?i:j,24);return z<3?at(D.cu,4.6-v*3):N(i+x,j,9,5)>.7?at(D.teal,3.4-v*2):at(D.cu,4-v*2.8)}),0x1a1028);
  if(k==='chim')p.part(q=>q.r(x,top-44,16,30,(i,j)=>j<4?at(D.st,4.6-i*.12-j*.3):j%5===0||mod(i+floor(j/5)%2*4,8)===0?B[1]:at(B,3.4-i*.1)),0x1a1028);
  if(k==='awn')p.part(q=>q.r(x,WALL-62,46,13,(i,j)=>{const b=9+(mod(i,10)<5?3:1);return j>b?-1:at(floor(i/10)%2?I(P.cream):RM[a],4.4-j*.18-(j===b?1.6:0))}),0x1a1028);
  if(k==='sign')p.part(q=>q.r(x,WALL-84,30,15,(i,j)=>j<1||j>13||i<1||i>28?D.wo[2]:at(D.wo,4.4-j*.1+(N(i*.3,j,3,x)-.5))).e(x+15,WALL-76.5,5,5,RM[a][3]).e(x+13.6,WALL-78,1.6,1.6,RM[a][5]),0x1a1028)}
 return p.bake()});
const wall=(g,x0,y0,w,h,S)=>{if(y0>=150)return;for(const s of S)if(s.x<x0+w&&s.x+s.w>x0)g.drawImage(seg(s),s.x,0)};
const segLights=S=>S.flatMap(s=>s.items.filter(i=>i[0]==='win'&&!i[3]).map(i=>({x:s.x+i[1]+8,y:i[2]+16,r:52,c:'#c08a40',k:.7,flick:.5})));
// a street of houses to fill any width. special = [[x,w,items]] places arches where canals leave the wall
const street=(w,sd,special=[])=>{const S=[];let x=0,i=0;const sp=special.slice().sort((a,b)=>a[0]-b[0]);while(x<w){const n=sp[0];let ww=150+floor(hash(i,sd,1)*110),items=[];if(n&&n[0]<=x+20){ww=n[1];items=n[2].slice();sp.shift()}else{if(n&&x+ww>n[0])ww=max(60,n[0]-x);const z=hash(i,sd,2);
   if(ww>120){items.push(['door',ww/2-14|0,[1,2,4,8][floor(z*4)]]);if(z>.4)items.push(['awn',ww/2-23|0,[2,4,1,8][floor(z*4)]]);items.push(['win',22,58],['win',ww-40,58]);if(z<.4)items.push(['sign',ww/2-15|0,[1,2,4][floor(z*7)]]);if(z>.6)items.push(['pipe',ww-58,52])}else items.push(['win',ww/2-8|0,64,z>.5?1:0]);if(z>.3)items.push(['chim',20+floor(z*(ww-60))])}
  S.push({x,w:ww,b:floor(hash(i,sd,3)*5),r:(floor(hash(i,sd,4)*5)+i)%5,top:34+floor(hash(i,sd,5)*20),items});x+=ww;i++}for(let k=1;k<S.length;k++)if(S[k].b===S[k-1].b)S[k].b=(S[k].b+1)%5;return S};
/* ---------- sky: dusk, far chimneys, lines of washing between roofs ---------- */
const far=()=>spr('far4',760,150,p=>{p.fill((x,y)=>{const n=NP(x,y*2.4,95,760,3)*1.6+NP(x,y*2,38,760,4)*.6;return pk(rp('1a1840 282452 3a3068 564080 7c5490 a87098'),y/150*4.6+n-1.1,x,y)});
 for(const[s,c,b,hh]of[[1,0x4a3a70,118,40],[2,0x30285a,134,54]])for(let x=0;x<760;){const w=22+floor(hash(x,s)*40),h=hh*(.4+hash(x,s,2)*.7);p.r(x,b-h,min(w,760-x),160,c);for(let i=0;i<5;i++)p.r(x+i*2,b-h-i*2,max(0,min(w,760-x)-i*4),2,c);if(hash(x,s,3)>.4)p.r(x+w*.6,b-h-30,7,34,c).r(x+w*.6-1,b-h-31,9,3,c);if(hash(x,s,4)>.35)p.r(x+w*.3,b-h+9,3,4,0xe8b050);x+=w+floor(hash(x,s,5)*8)}});
const back=(g,cx,cy,t)=>{const c=far(),x=-mod(cx*.25,760);g.drawImage(c,round(x),-round(cy*.25));g.drawImage(c,round(x)+760,-round(cy*.25));rect(g,0,150-round(cy*.25),W,H,'#1c1a30')};
/* ---------- things that move ---------- */
const PAT={1:'chev',2:'stripe',3:'moon',4:'ring',5:'chev',6:'stripe',8:'moon'};
const hang=(g,k,w,h,x,y,t,o=0)=>put(g,cloth(k+'_'+w,w,h,RM[k],pats[PAT[k]],mod(fr(t,12,2)+o,12)),x-w/2-12,y);
// a cloth gate seen from its edge across a bridge. up 0..1
const gateS=(k,h,w=14)=>spr('gate'+[k,h,w],w+4,h+6,p=>p.part(q=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=h-(x%5<2?0:3);if(y>b)continue;const g_=pats[PAT[k]](x*2,y,w*2);q.set(2+x,y+1,y%46<2?D.wo[4]:g_>0?at(I(P.cream),4-x*.13):at(RM[k],3.7-x*.17+sin(x*1.3+y*.08)*.7))}},0x1a1028));
const post4=()=>spr('gpost',14,96,p=>p.part(q=>{q.r(3,8,7,84,(i,j)=>at(D.wo,4.3-i*.45+(N(i,j*.3,4,2)-.5)*1.2-(j%30===0?1.4:0))).r(1,3,11,7,(i,j)=>at(D.cu,4.8-i*.2-j*.3)).r(1,86,11,7,(i,j)=>at(D.st,4.4-i*.2-j*.3))},0x1a1028));
const glass=k=>spr('glass'+k,24,24,p=>p.part(q=>q.e(11.5,11.5,10,10,(u,v)=>at(D.cu,4-u-v)).e(11.5,11.5,7.4,7.4,(u,v,x,y)=>hypot(u+.4,v+.45)<.3?0xfffaf0:at(RM[k],3.8-v*1.3+(hypot(u,v)>.8?-1:0)))),0x1a1028);
const lever=(on,k)=>spr('lever'+on+k,26,40,p=>p.part(q=>{q.r(5,28,16,10,(i,j)=>at(D.st,4.4-i*.1-j*.2)).r(3,36,20,3,D.st[2]);q.l(12,30,on?20:4,9,at(D.cu,3.6),3).e(on?21:5,8,4.4,4.4,(u,v)=>at(RM[k],3.6-u-v)).r(8,29,10,4,D.cu[2])},0x1a1028));
const plate=(on,k)=>spr('plate'+on+k,40,24,p=>p.part(q=>{q.e(19.5,12,18,9,(u,v)=>at(D.st,4-u-v)).e(19.5,on?12:10,14,6.6,(u,v,x,y)=>hypot(u,v)>.82?D.cu[4]:at(RM[k],(on?4.2:3)-v*.8+(mod(x+y,6)===0?-.8:0)))},0x1a1028));
const cord=()=>spr('cord4',12,60,p=>p.part(q=>{q.l(5,0,5,40,(u,i)=>I(P.cream)[i%4<2?3:1],2).e(5.5,47,4.6,7,(u,v)=>at(D.mus,3.7-u-v*.8)).l(2,53,2,58,D.mus[3]).l(5,54,5,59,D.mus[4]).l(8,53,8,58,D.mus[2])},0x1a1028));
const spout=()=>spr('spout4',30,26,p=>p.part(q=>q.e(14.5,11,12,10,(u,v)=>at(D.cu,3.8-u-v)).e(14.5,16,6,5,D.cu[0]).e(9.5,8,2.4,2.4,0xfff2b4).e(19.5,8,2.4,2.4,0xfff2b4).set(9,8,0x1a1028).set(20,8,0x1a1028).l(5,3,11,6,D.cu[5]).l(24,3,18,6,D.cu[4]),0x1a1028));
// plank bridges: over a canal that runs down (w across, 34 deep) and over one that runs right (34 wide, h long)
const planksV=(w,n=36)=>spr('plv'+w+n,w+4,n+12,p=>p.part(q=>{for(let i=0;i<w;i++){const pl=i%7;for(let j=0;j<n;j++)q.set(2+i,2+j,pl===0?D.wo[0]:at(D.wo,3.4+(hash(floor(i/7),1,3)-.5)*1.6+(N(i*.7,j*.5,4,2)-.5)*1.7+(pl===1?.7:0)+(j<2?.8:0)));for(let j=n;j<n+7;j++)q.set(2+i,2+j,at(D.wo,j<n+2?4.6:2.2-(j-n)*.3))}},0x1a1028));
const planksH=(h,n=40)=>spr('plh'+h+n,n+4,h+10,p=>p.part(q=>{for(let j=0;j<h;j++)for(let i=0;i<n;i++)q.set(2+i,2+j,j%8===0?D.wo[0]:i<3||i>n-4?at(D.wo,4.8-(i%4)*.4):at(D.wo,3.4+(hash(floor(j/8),2,3)-.5)*1.5+(N(i*.4,j,4,5)-.5)*1.5+(j%8===1?.7:0)));for(let i=0;i<n;i++)for(let j=h;j<h+6;j++)q.set(2+i,2+j,at(D.wo,2.2-(j-h)*.3))},0x1a1028));
const rail=w=>spr('rail4'+w,w+4,26,p=>p.part(q=>{for(let i=0;i<w;i+=1)q.r(2+i,8,1,3,D.wo[i%7?5:3]);for(let i=0;i<w;i+=max(8,floor((w-4)/3)))q.r(2+i,5,4,19,(a,b)=>at(D.wo,4.8-a*.6-b*.05))},0x1a1028));
const prints=(k,n)=>spr('hand'+k+n,16,18,p=>{const c=RM[k][4],e=RM[k][3];p.e(7.5,11,4.4,4.6,c).l(3,3,4,9,c,2).l(6,1,6,8,c,2).l(9,1,9,8,c,2).l(12,4,11,9,c,2).l(1,9,4,12,c,2).each((q,x,y)=>hash(x,y,n)>.82?e:q)});
const burner=on=>spr('burner'+on,30,18,p=>p.part(q=>q.r(3,8,24,8,(i,j)=>at(D.cu,4-i*.08-j*.3)).r(6,5,18,4,(i,j)=>at(D.st,2.4+(i%5<2?1:0))),0x1a1028));
const crown=()=>spr('crown4',22,16,p=>p.part(q=>q.poly([[2,13],[2,4],[6,8],[10.5,2],[15,8],[19,4],[19,13]],(x,y)=>at(D.mus,4.4-(x-2)*.12-(y-3)*.05)).e(6,11,1.6,1.6,D.mag[3]).e(11,11,1.6,1.6,D.teal[4]).e(16,11,1.6,1.6,D.ind[3]),0x1a1028));
const rowV=(g,k,x,y,t,s=0)=>{shadowV(g,x,y);put(g,vat(k,s==='cold'?s:1),x-38,y-68);put(g,vatTop(k,s==='cold'?0:fr(t,12,2)),x-31,y-61);if(s!=='cold')steam(g,t,x,y-56,mix(RM[k][5],0xffffff,.2),(k*.37+s)%1)},shadowV=(g,x,y)=>put(g,memo('y4vs',()=>layer(84,18,q=>disc(q,42,9,40,8,'#120c22'))),x-42,y-12,{a:.55});
return{D,RM,pats,WALL,DW,Pix,spr,mix,at,N,css,fr,mod,drawCanal,blocks,ground,wall,street,segLights,back,hang,cloth,gateS,post4,glass,lever,plate,cord,spout,planksV,planksH,rail,prints,burner,crown,vatRow:rowV,vat,vatTop,steam,skeins,pot,wheel,fall:dyeFall,cd}})();
