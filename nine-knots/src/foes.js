'use strict';
// The ten ordinary creatures of the Fray: art, poses and behaviour. Shapes are sculpted into small software pixel buffers (class B): lit from the
// upper left, quantised to a 6-tone ramp, textured per material, outlined with a dark tint of their own colour. FA hands the tools to bosses.js.
let FA;
(()=>{
const C=h=>(255<<24|parseInt(h.slice(-2),16)<<16|parseInt(h.slice(-4,-2),16)<<8|parseInt(h.slice(-6,-4),16))>>>0,rp=s=>s.split(' ').map(C);
const mix=(a,b,k)=>{const m=s=>round((a>>>s&255)+((b>>>s&255)-(a>>>s&255))*k);return(255<<24|m(16)<<16|m(8)<<8|m(0))>>>0};
const INK=C('140f1f'),WHT=C('fffdf0');
const R={brass:rp('4a2532 7d4431 b8742f e6a93a f9d667 fff3b5'),teal:rp('0c2430 14444f 1f6a6d 35968a 6cc3a2 c3efc6'),steel:rp('1f1d38 3b4062 626f92 93a7bd c9dbe0 f7fbf4'),
 wood:rp('2a1524 4e2a31 7d4c3c a87049 d29c66 f0cc98'),tweed:rp('2a1727 4a2a38 74453f a06a4a cb9a62 ecc98c'),cream:rp('4a3a55 75607a a58b8c d2b6a0 f0dcbc fff8e2'),
 blue:rp('171c3f 27356a 3d5891 6086b0 97b9cb d8ebe4'),plum:rp('241238 43205a 6d3680 9a55a0 c987bd efc4d6'),mag:rp('35103c 641a58 9c2c74 d05191 ef8bb0 ffd0d8'),
 moss:rp('13232a 1f3b35 355f3c 5c8743 92ab54 cfdc86'),rope:rp('33202c 5a3a3c 8a6246 b98f58 dfc07c f8ebb4'),ghost:rp('173a45 2c6a68 55a58c 97d8a5 d2f3c0 fbffe8'),
 rust:rp('35152a 5f2436 93403c c8663f ec9a55 fdd08e'),copper:rp('2c1424 55232f 8a3f38 bf6841 eb9f5d ffe0a4'),dark:rp('0d0a18 171127 241a38 35284c 4c3b64 6d5a80'),
 dimghost:rp('0d1a24 14303a 1f4a4c 2f6a60 4a8c78 7ab89a'),bark:rp('1a1426 30233a 4c384c 6d5460 95786f c4a78c'),bone:rp('4c4562 7a7288 a89ea0 d2c7b4 efe6cb fffdf0'),snow:rp('5b6a99 8297bd a9c1d6 cfe1e8 eef7f5 ffffff')};
const L=[-.5,-.64,.58],pool={};
class B{
 constructor(w,h,ox,oy){Object.assign(this,{w,h,ox,oy,b:new Uint32Array(w*h),dx:0,dy:0});this.nb()}
 nb(){this.x0=this.y0=9999;this.x1=this.y1=-1}
 s(X,Y,c){if(X<0||Y<0||X>=this.w||Y>=this.h)return;this.b[Y*this.w+X]=c;if(X<this.x0)this.x0=X;if(X>this.x1)this.x1=X;if(Y<this.y0)this.y0=Y;if(Y>this.y1)this.y1=Y}
 at(x,y,f){this.dx+=x;this.dy+=y;f();this.dx-=x;this.dy-=y}
 p(x,y,c){this.s(round(x+this.dx)+this.ox,round(y+this.dy)+this.oy,c)}
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(round(x)+i,round(y)+j,c)}
 ln(x0,y0,x1,y1,c){const n=max(abs(x1-x0),abs(y1-y0),1);for(let i=0;i<=n;i++)this.p(lerp(x0,x1,i/n),lerp(y0,y1,i/n),c)}
 // tone: tex may return a tone offset, a raw colour (>999) or NaN for a hole
 k(X,Y,R,l,b,x){if(x!==x)return;if(x>999)return this.s(X,Y,x);const N=R.length;this.s(X,Y,R[clamp(floor(N*(.36+.6*l)+b+x),0,N-1)])}
 ell(cx,cy,rx,ry,R,o={}){cx+=this.dx+this.ox;cy+=this.dy+this.oy;const co=cos(o.rot||0),si=sin(o.rot||0),m=(o.rot?max(rx,ry):0),j=o.j,mx=(m||rx)*(j?1.35:1),my=(m||ry)*(j?1.35:1),b=o.b||0;
  for(let Y=max(0,floor(cy-my)),Y1=min(this.h-1,cy+my);Y<=Y1;Y++)for(let X=max(0,floor(cx-mx)),X1=min(this.w-1,cx+mx);X<=X1;X++){const x=X+.5-cx,y=Y+.5-cy,u=(x*co+y*si)/rx,v=(y*co-x*si)/ry;let d=u*u+v*v;if(j){const q=j(atan2(v,u));d/=q*q}if(d>1)continue;
   if(o.clip&&!o.clip(x,y))continue;const nx=u*co-v*si,ny=v*co+u*si,l=nx*L[0]+ny*L[1]+sqrt(1-d)*L[2];this.k(X,Y,R,o.fl?o.fl*l+.3:l,b,o.tex?o.tex(u,v,X,Y,d):0)}}
 // tube through pts; rad = number, [r0,r1] or f(0..1)
 tube(P,rad,R,o={}){const N=P.length-1,rf=typeof rad==='number'?()=>rad:Array.isArray(rad)?u=>lerp(rad[0],rad[1],u):rad,b=o.b||0,id='t'+this.w+'_'+this.h,Z=pool[id]||(pool[id]=new Float32Array(this.w*this.h)),q=[];let S=0;
  const ox=this.dx+this.ox,oy=this.dy+this.oy;
  for(let pass=0;pass<2;pass++){S=0;for(let i=0;i<N;i++){const ax=P[i][0]+ox,ay=P[i][1]+oy,ex=P[i+1][0]+ox-ax,ey=P[i+1][1]+oy-ay,len=hypot(ex,ey)||.01,r0=rf(i/N),r1=rf((i+1)/N),M=max(r0,r1)+1;
    for(let Y=max(0,floor(min(ay,ay+ey)-M)),Y1=min(this.h-1,max(ay,ay+ey)+M);Y<=Y1;Y++)for(let X=max(0,floor(min(ax,ax+ex)-M)),X1=min(this.w-1,max(ax,ax+ex)+M);X<=X1;X++){const I=Y*this.w+X;if(!pass){Z[I]=1;continue}
     const x=X+.5-ax,y=Y+.5-ay,t=clamp((x*ex+y*ey)/(len*len)),r=lerp(r0,r1,t),nx=(x-ex*t)/r,ny=(y-ey*t)/r,d=nx*nx+ny*ny;if(d>=Z[I])continue;Z[I]=d;const sd=(nx*-ey+ny*ex)/len;
     this.k(X,Y,R,nx*L[0]+ny*L[1]+sqrt(1-d)*L[2],b,o.tex?o.tex(S+t*len,sd,X,Y):0)}S+=len}}}
 // polygon; o.l(u,v) gives light -1..1 over the bounding box (default: soft top-left falloff)
 poly(P,R,o={}){const ox=this.dx+this.ox,oy=this.dy+this.oy;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){a=min(a,p[0]);c=max(c,p[0]);b=min(b,p[1]);d=max(d,p[1])}const n=P.length;
  for(let Y=max(0,floor(b+oy)),Y1=min(this.h-1,d+oy);Y<=Y1;Y++){const v=Y+.5-oy,xs=[];for(let i=0,j=n-1;i<n;j=i++)if(P[i][1]>v!==P[j][1]>v)xs.push((P[j][0]-P[i][0])*(v-P[i][1])/(P[j][1]-P[i][1])+P[i][0]);xs.sort((p,q)=>p-q);
   for(let i=0;i+1<xs.length;i+=2)for(let X=round(xs[i]+ox),X1=max(X+1,round(xs[i+1]+ox));X<X1;X++){const u=((X+.5-ox)-a)/(c-a||1)*2-1,w=(v-b)/(d-b||1)*2-1;if(X>=0&&X<this.w)this.k(X,Y,R,o.l?o.l(u,w):.25-u*.35-w*.3,o.b||0,o.tex?o.tex(X-ox,v,X,Y,u,w):0)}}}
 // draw a piece on its own layer, outline it with a dark tint of itself, then stamp it
 part(f,ol=.74){const id=this.w+'_'+this.h,s=pool[id]||(pool[id]=[]),b=s.pop()||new Uint32Array(this.w*this.h),K=this.b,q=[this.x0,this.y0,this.x1,this.y1],w=this.w,h=this.h;this.b=b;this.nb();f(this);
  const a=max(0,this.x0-1),c=max(0,this.y0-1),d=min(w-1,this.x1+1),e=min(h-1,this.y1+1);this.b=K;for(let y=c;y<=e;y++)for(let x=a;x<=d;x++){const i=y*w+x;let v=b[i];if(!v&&ol){const n=(y<h-1&&b[i+w])||(x<w-1&&b[i+1])||(x&&b[i-1])||(y&&b[i-w]);if(n)v=mix(n,INK,ol)}if(v)K[i]=v}
  for(let y=c;y<=e;y++)b.fill(0,y*w+a,y*w+d+1);s.push(b);this.x0=min(q[0],a);this.y0=min(q[1],c);this.x1=max(q[2],d);this.y1=max(q[3],e);if(this.x1<0)this.nb()}
 // coloured light catching the edge that faces dx,dy
 rim(c,dx,k=.55,dy=0){const{b,w,h}=this,o=[];for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x;if(b[i]&&b[i+dx+dy*w]&&!b[i+2*dx+2*dy*w])o.push(i)}for(const i of o)b[i]=mix(b[i],c,k)}
 out(g,x,y,flip){const id='c'+this.w+'_'+this.h,c=pool[id]||(pool[id]=mk(this.w,this.h)),q=c.q||(c.q=c.getContext('2d')),d=c.d||(c.d=q.createImageData(this.w,this.h));new Uint32Array(d.data.buffer).set(this.b);q.putImageData(d,0,0);put(g,c,x-(flip?this.w-this.ox:this.ox),y-this.oy,{flip})}
 bake(){const c=mk(this.w,this.h),q=c.getContext('2d'),d=q.createImageData(this.w,this.h);new Uint32Array(d.data.buffer).set(this.b);q.putImageData(d,0,0);return c}
 clr(){this.b.fill(0);this.nb();return this}
}
const buf=(w,h,ox,oy)=>memo('fb'+[w,h,ox,oy],()=>new B(w,h,ox,oy)).clr();
const pt=(x,y,a,u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)],bz=(a,b,c,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return[s*s*a[0]+2*s*t*b[0]+t*t*c[0],s*s*a[1]+2*s*t*b[1]+t*t*c[1]]});
const spl=(P,n=6)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(P[P.length-1]);return o};
const wv=(t,n,d,p=0)=>sin((t*n/d+p)*TAU); // n whole cycles per loop d
const weave=(k=.7)=>(u,v,X,Y)=>((X+Y)%4===0?-k:(X-Y+400)%5===0?k*.6:0)+(hash(X>>1,Y>>1,7)>.86?-k:0);
const ropeT=(p=5,k=1.6)=>(s,d)=>{const f=((s+d*3.2)/p%1+1)%1;return f<.2?-k:f<.45?.7:f>.8?-.5:0};
const blinkAt=(t,...a)=>a.some(q=>t>q&&t<q+.13);
const eye=(b,x,y,r,lx=0,ly=0,shut,iris=INK,R0=R.bone)=>b.part(()=>{if(shut){b.ell(x,y,r,r,R.dark,{b:1});b.r(x-r,y,r*2,1,INK)}else{b.ell(x,y,r,r,R0,{b:1});b.r(x+lx-1,y+ly-1,2,r>3?3:2,iris);b.p(x+lx-1,y+ly-1,WHT)}});

/* ---------------------------------------------------------------- the ten. Z={st,k,mv}: state, progress 0..1, walking 0|1.
   They all face LEFT; origin is the feet. */
const F={};
F.crab=(b,t,D,Z={})=>{const sx=0,tell=Z.st==='tell',att=Z.st==='attack',grd=Z.st==='guard',bob=abs(wv(t,Z.mv?12:4,D))*2+(tell?2*Z.k:0),st=t*(Z.mv||Z.st==='flip'?16:3);b.at(sx,0,()=>{
 for(const s of[-1,1])for(let i=0;i<3;i++){const ph=st+i*2.1+(s>0?1:0),up=max(0,sin(ph))*3;b.part(()=>b.tube([[s*(10+i*2),-10-bob],[s*(19+i*4),-15+i*4-bob-up],[s*(19+i*5),-1-up]],[2.3,1],R.steel,{b:i===0?-1:0}))}
 b.at(0,-bob,()=>{
  for(const s of[-1,1]){const w=wv(t,2,D,s*.13),sn=tell?1.4:att||grd?0:max(0,wv(t,6,D,s*.2)),hx=att?-34+(s>0?10:0)-sin(Z.k*PI)*7:grd?(s<0?-27:-10):s*(30+(tell?2:0)),hy=att?-14-(s>0?7:0):grd?-17+(s>0?-6:0):-24+w*3-(tell?9*Z.k:0);b.part(()=>b.tube([[s*15,-15],[s*24,-13],[hx-s*1,hy+3]],[2.6,2.2],R.teal));
   const A=att?PI-.05+s*.1:grd?-PI/2-s*.35:s>0?-1.05:-PI+1.05,op=.1+.3*sn;for(const e of[-1,1]){const a=A+e*op,q=(u,v)=>pt(hx,hy,a,u,v+e*2);b.part(()=>b.poly([q(-7,-2),q(15,-2),q(17,0),q(15,e>0?1:2),q(9,2.4),q(-7,2)],R.wood,{b:e*s>0?0:1,l:()=>.35,tex:(x,y,X,Y)=>(X*2+Y)%7===0?-1:0}))}
   b.part(()=>{b.ell(hx,hy,3,3,R.steel);b.p(hx,hy,INK)})}
  b.part(()=>b.ell(0,-14,19,13,R.teal,{b:-1.6}));
  b.part(()=>b.ell(0,-19,20,14.5,R.teal,{fl:.35,tex:(u,v,X,Y,d)=>{const r=sqrt(d),l=-(u*.6+v*.8)/(r||1);if(r>.8)return l*1.5+1.1;if(r>.7)return -l*1.8-1;return -l*r*1.6+(hash(X>>1,Y,3)>.9?-.7:0)+.25}}));
  for(const[x,y]of[[-5,-23],[5,-23],[-5,-15],[5,-15]]){b.ell(x,y,2.8,2.3,R.dark);b.r(x-2,y+2,4,1,R.teal[4])}
  for(const[q,w]of[[[-5,-23,5,-15],0],[[5,-23,-5,-15],1]])for(const o of[1,0,-1])b.ln(q[0],q[1]+o,q[2],q[3]+o,o>0?R.cream[1]:o?R.cream[5]:R.cream[3]);
  const lt=wv(t,3,D)*3;b.tube(spl([[5,-14],[9,-9],[7+lt*.4,-4],[11+lt,0]],4),.8,R.cream);
  for(const s of[-1,1]){const w=wv(t,3,D,s*.1)*1.5;b.part(()=>b.tube([[s*5,-31],[s*7+w,-38]],1.5,R.teal));eye(b,s*7+w,-40,4,wv(t,1,D)*1.5,0,blinkAt(t,1.1,4.2))}
  })})};
F.hound=(b,t,D,Z={})=>{const br=wv(t,4,D),wag=wv(t,10,D),ph=t%2,tell=Z.st==='tell',dash=Z.st==='attack',snap=tell?.5+Z.k*1.2:dash?.9+.7*sin(t*40):Z.mv?.3+.3*sin(t*9):ph>1.5?(ph<1.62?1-(ph-1.5)/.12:0):.55+.45*sin(t*TAU*2),cr=tell?1+Z.k*3:ph>1.3&&ph<1.75?1.5:0,run=dash?1:Z.mv?.55:0,lg=p=>sin(t*(dash?26:12)+p)*8*run,T=R.tweed,tx=weave(.8);
 // tape-measure tail
 b.part(()=>b.tube(spl([[17,-24],[25,-28+wag*2],[29,-36+wag*3],[25+wag*3,-43],[21+wag*4,-39]],5),2.2,R.brass,{b:.4,tex:(s,d)=>floor(s)%4===0&&d>0?INK:0}));
 const leg=(x,y,k,f,bb)=>b.part(()=>{const w=lg(x*.21+bb),up=max(0,cos(t*(dash?26:12)+x*.21+bb))*4*run;f+=w;k+=w*.4;b.tube([[x,y],[x+k,-9-up*.5],[x+f,-2-up]],[4.5,2.2],T,{b:bb,tex:tx});b.ell(x+f-2,-1.6-up,3.8,2.2,T,{b:bb+.5});b.p(x+f-4,-1-up,INK);b.p(x+f-2,-1-up,INK)});
 leg(-5,-18,1,-1,-1.5);leg(17,-18,4,2,-1.5);
 b.part(()=>{b.tube(spl([[15,-21],[5,-22+br*.5],[-8,-22+cr+br*.5]],5),u=>8.5-2.2*sin(u*PI)+u*2.2,T,{tex:(s,d,X,Y)=>tx(0,0,X,Y)+(s>9&&s<21&&floor(s)%4===0&&d<.75&&d>-.4?-1.4:0)});
  for(let i=0;i<4;i++)b.poly([[12-i*7,-27],[15-i*7,-34+(i%2)*2+wag*.4],[17-i*7,-27]],R.bark,{b:.4})});
 b.part(()=>b.poly([[4,-27],[13,-26],[12,-17],[5,-18]],R.teal,{b:.4,tex:tx}),.5);for(const[x,y]of[[4,-24],[4,-20],[8,-28],[13,-23],[8,-17],[12,-17]]){b.p(x,y,R.cream[4]);b.p(x+1,y,R.cream[4])}
 for(let i=0;i<4;i++){const x=1+i*4;b.ln(x,-14+i%2,x+wag*.7*(i%2?1:-1),-10+i%3,T[3])}
 leg(-11,-18,-2,-4,0);leg(13,-17,6,3,0);
 b.at(tell?Z.k*5:dash?-4:0,cr*1.6+br*.6+(dash?4:0),()=>{
  b.part(()=>b.tube([[-9,-25],[-15,-34]],[7.5,6],T,{tex:tx}));
  b.part(()=>b.tube([[-15,-26],[-9,-31]],2,R.plum,{b:.5}));b.part(()=>b.ell(-14,-23,2.6,2.6,R.brass,{b:.5}));
  const px0=-20,py=-35,op=.08+.42*snap;
  // finger loops are the ears, blades are the jaws
  for(const e of[1,-1]){const a=-.12+e*op*.5,q=(u,v)=>pt(px0,py,a,u,v),[lx,ly]=e>0?[-3+op*2,-50-op*3]:[3-op*2,-37+op*3];if(e<0)b.part(()=>b.ell(-15,-35,7.5,7,T,{tex:tx}));
   b.part(()=>{b.tube([q(0,0),[lx-4,ly+(e>0?5:1)]],2.2,R.steel);b.ell(lx,ly,8,6,R.rust,{rot:e>0?-1:-.35,b:.3,tex:(u,v,X,Y,d)=>d<.32?NaN:0})});
   const bl=e<0?[q(1,-3),q(-9,-3.6),q(-23,.6),q(-24,1.6),q(1,2)]:[q(1,-2),q(-24,-1.6),q(-23,-.6),q(-9,3.6),q(1,3)];b.part(()=>b.poly(bl,R.steel,{l:(u,v)=>e<0?.55-v*.55:.05-v*.3,b:.5}));
   for(let i=0;i<4;i++){const[x,y]=q(-5-i*4,e<0?1.6:-1.6);b.p(x,y,R.steel[5]);b.p(x,y-e,R.steel[1])}}
  b.part(()=>{b.ell(px0,py,2.6,2.6,R.brass,{b:.6});b.ln(px0-1,py+1,px0+1,py-1,INK)});
  eye(b,-13,-38,3,-1,0,blinkAt(t,2.4,5.1),INK,R.brass);b.ln(-16,-42,-10,-40,INK)})};
F.heron=(b,t,D,Z={})=>{const s1=wv(t,1,D),S=Z.st,tk=S==='tell'?ease(Z.k*1.4):0,stab=S==='attack'||S==='stuck',nod=S&&S!=='idle'?0:ease(seg(t,2.2,2.7))-ease(seg(t,3.6,4.2)),br=wv(t,3,D)*.6,tug=S==='stuck'?abs(sin(t*9))*4:0,ex0=S==='attack'?ease(Z.k*3):stab?1:0,hx=lerp(-9-nod*6+s1+tk*13,-54+tug*1.5,ex0),hy=lerp(-52+nod*9+br-tk*3,-17-tug*.5,ex0),Q=R.blue;
 b.part(()=>b.tube([[2,-23],[1,-12],[2,-1]],1,R.steel,{b:1}));b.part(()=>{b.ell(1.5,-12.5,1.8,1.8,R.brass);b.tube([[-5,0],[2,-1.5],[7,0]],.9,R.steel)});
 const lf=wv(t,2,D)*1.4,wk=Z.mv?sin(t*9)*5:0,pl=stab||tk?1:0;b.part(()=>b.tube(pl?[[7,-23],[13,-13],[12,-1]]:[[7,-23],[13+wk*.5,-15+lf],[5+wk,-10+lf],[1+lf+wk*1.6,-7+lf+(Z.mv?4:0)]],1,R.steel));b.part(()=>b.ell(13+wk*.5*(1-pl),pl?-13:-15+lf,1.8,1.8,R.brass));
 // tail scraps
 for(let i=0;i<3;i++)b.part(()=>b.poly([[10,-34+i*3],[27-i*2,-26+i*4+wv(t,3,D,i*.12)*1.3],[24-i*2,-22+i*3],[9,-26+i]],[R.teal,Q,R.plum][i],{tex:weave(.6)}));
 b.part(()=>b.ell(4,-30+br,14,9,Q,{rot:.22,b:.7,j:a=>1+.05*sin(a*9),tex:(u,v)=>{const row=floor((v+1)*4),q=((u*4.5+row*.5)%1+1)%1,e=(v+1)*4%1;return e>.72-.5*abs(q-.5)?-1.3:e<.3?.6:0}}));
 b.part(()=>b.poly([[-3,-34],[9,-36],[20,-29],[14,-24],[2,-25]],R.cream,{b:-.2,l:(u,v)=>.3-v*.5,tex:(x,y)=>{const q=(x*1.1+y*.7)%5;return q<1&&q>=0?-1.2:0}}),.6);
 for(let i=0;i<4;i++)b.r(-1+i*5,-33+i*1.2,2,1,R.teal[1]);
 const N=spl([[-7,-31],[-15,-34+br],[-14,-41],[lerp(-6-nod*3+tk*6,-34,ex0),lerp(-45+nod*4,-34,ex0)],[hx+1,hy+1]],5);b.part(()=>b.tube(N,u=>5.4-3*u,Q,{b:1,tex:(s,d)=>floor(s/3)%2&&abs(d)>.55?-1:0}));
 for(let i=0;i<5;i++){const x=-12+i*2.4;b.part(()=>b.tube([[x,-30],[x-1+wv(t,3,D,i*.09),-23+abs(i-2)*1.4]],[1.4,.7],R.cream,{b:.6}),.55)}
 for(let i=0;i<3;i++)b.part(()=>{const ex=hx+11+i*1.5,ey=hy-6+i*4+wv(t,3,D,i*.1)*1.5;b.tube([[hx+1,hy-2],[ex,ey]],.8,R.steel);b.ell(ex,ey,1.7,1.7,[R.mag,R.brass,R.teal][i],{b:1})});
 // needle beak with a thread through its eye
 const a=stab?PI-.5:PI-.32-nod*.55-tk*.1,q=(u,v)=>pt(hx,hy,a,u,v),[ex,ey]=q(8,0);b.part(()=>{b.poly([q(2,-2.6),q(10,-2),q(29,-.2),q(29,.6),q(10,2),q(2,2.6)],R.steel,{l:(u,v)=>.7-v*.8,b:.6})});b.ln(...q(6,0),...q(9,0),INK);
 b.part(()=>b.ell(hx,hy,5,4.4,Q,{b:1.2}));b.part(()=>b.tube(spl([[ex,ey],[ex+1,ey+6],[ex-3+s1*2,ey+11],[ex+1+s1*3,ey+16]],4),.7,R.brass),.5);
 eye(b,hx-1,hy-1,2.2,0,0,blinkAt(t,1.2,4.8),INK,R.brass);b.ln(hx-4,hy-4,hx+1,hy-3,INK)};
F.nobody=(b,t,D,Z={})=>{const fl=wv(t,2,D)*2-3,sw=wv(t,2,D,-.12),sw2=wv(t,2,D,-.25),S=Z.st,up=S==='tell'?ease(Z.k):0,hug=S==='attack'||S==='hold'?1:0,tip=S&&S!=='idle'?0:ease(seg(t,2.6,3.2))-ease(seg(t,4.2,4.9)),Q=Z.col||R.blue,tx=weave(.55);b.at(0,fl,()=>{
 // lining seen through the open front
 b.part(()=>b.poly([[-9,-39],[9,-39],[13+sw2*2,-7],[2+sw2*2,-9],[-12+sw2*2,-6]],R.dark,{l:(u,v)=>-.2-v*.3,b:.6,tex:(x,y)=>((x+y*2)%6+6)%6<1?1:0}));
 const tail=(s)=>b.part(()=>{const P=[[s*4,-40],[s*13,-39],[s*16,-24],[s*18+sw*2,-10],[s*20+sw2*3,1],[s*15+sw2*3,-2],[s*12+sw2*3,2],[s*8+sw2*3,-1],[s*5+sw2*2,-12],[s*2,-26]];b.poly(P,Q,{l:(u,v)=>(s<0?.35:.05)-u*.35-v*.12,tex:(x,y,X,Y)=>{const f=sin(x*.75+y*.12*s+sw);return tx(0,0,X,Y)+(y>-22?f*1.1:0)+(y>-3?-.8:0)}})});tail(1);tail(-1);
 b.part(()=>b.poly([[-15,-20],[-7,-21],[-7,-12],[-15,-11]],R.plum,{tex:tx,b:.6}),.5);for(const[x,y]of[[-16,-18],[-16,-14],[-11,-22],[-6,-17],[-11,-10]])b.r(x,y,2,1,R.cream[4]);
 for(let i=0;i<3;i++)b.part(()=>b.ell(6+i*.6,-31+i*7,1.9,1.9,R.brass,{b:.6}),.6);
 for(let i=0;i<5;i++)b.ln(-17+i*8,1,-18+i*8+sw2*3,5+i%3,Q[3]);
 // sleeves: one hangs, one tips the hat
 const cuff=(x,y,a)=>b.part(()=>{b.ell(x,y,4.6,3.8,Q,{rot:a,b:1.4});b.ell(x+cos(a+PI/2)*1.2,y+sin(a+PI/2)*1.2,3.2,2.3,R.dark,{rot:a})});
 const hy1=lerp(-17+sw,-52,up),R1=hug?[[-13,-37],[-24,-31],[-19+(S==='hold'?12:-4),-22+sw]]:[[-13,-37],[-21-up*5,lerp(-28+sw,-42,up)],[-22+sw2*2-up*4,hy1]];b.part(()=>b.tube(spl(R1),[5.2,4.2],Q,{b:.6,tex:(s,d,X,Y)=>tx(0,0,X,Y)+(s>7&&s<11?-1:0)}));if(hug)cuff(R1[2][0]-2,R1[2][1],1.5);else cuff(-22+sw2*2-up*4,hy1+2-up*3,up*3);
 const hx=hug?(S==='hold'?-4:-20):lerp(lerp(23+sw2*2,13,tip),27,up),hy=hug?-27-sw:lerp(lerp(-19-sw,-55,tip),-52,up);b.part(()=>b.tube(spl([[12,-37],[hug?16:lerp(20,25,max(tip,up)),hug?-27:lerp(-29,-44,max(tip,up))],[hx,hy]]),[5,4.2],Q,{b:-.3,tex:tx}));cuff(hx,hy+(tip>.5||up>.5?-2:2),hug?1.5:up?up*3:tip*2.6);
 // popped collar round nothing at all
 b.part(()=>b.ell(0,-41,9,4.2,R.dark));
 for(const s of[1,-1])b.part(()=>b.poly([[s*2,-32],[s*8,-34],[s*13,-41],[s*11,-48],[s*6,-43]],Q,{b:s<0?1.4:.5,tex:tx}));b.part(()=>b.poly([[-3,-46],[3,-46],[3,-42],[-3,-42]],R.cream,{b:-.4}),.5);
 // hat floats; its button eyes hang on threads
 const hh=-55+wv(t,2,D,-.08)*1.5-tip*4,tl=tip*3;for(const s of[-1,1]){const ex=s*4+wv(t,3,D,s*.07),ey=hh+9;b.ln(s*4,hh,ex,ey,R.cream[3]);b.part(()=>{b.ell(ex,ey,2.7,2.7,R.brass,{b:1});b.p(ex-1,ey,INK);b.p(ex,ey,INK)})}
 b.part(()=>{b.ell(tl*.5,hh-5,9,7.5,R.plum,{b:-.9,clip:(x,y)=>y<4,tex:tx});b.r(-9+tl*.5,hh-3,18,2,R.brass[3]);b.r(-3+tl*.5,hh-3,12,2,R.brass[2])});b.part(()=>b.ell(0,hh,14,2.8,R.plum,{b:-.2,rot:tip*.12}))})};
F.pin=(b,t,D,Z={})=>{const pf=.5+.5*wv(t,2,D),S=Z.st,bald=S==='spent',bris=S==='tell'?Z.k*1.3:S==='attack'?2.6*(1-Z.k*.6):S&&S!=='idle'?0:ease(seg(t,3,3.25))-ease(seg(t,3.9,4.5)),wd=Z.mv?sin(t*11):0,rx=19+pf*1.4+min(bris,1.5)*2,ry=15-pf*.8+min(bris,1.5)-(bald?2:0),cy=-ry-1-abs(wd)*2,H=[R.brass,R.teal,R.bone,R.blue,R.rust],Q=R.mag;
 const jit=bris*sin(t*46)*.7;const pin=(a,l,i,base=.86)=>{const x=cos(a)*rx,y=sin(a)*ry;b.part(()=>{b.tube([[x*base,cy+y*base],[x+cos(a)*l+jit,cy+y+sin(a)*l]],.7,R.steel,{b:1});b.ell(x+cos(a)*l+jit,cy+y+sin(a)*l,2.5,2.5,H[i%5],{b:.9})})};
 for(let i=0;i<13;i++)if(!bald||Z.k*13>i+4||i===6)pin(-PI-.18+i*(PI+.36)/12+.05*wv(t,1,D,i*.3),(7+hash(i,2)*6)*(bald?Z.k:1)+bris*5,i);
 for(const s of[-1,1])b.part(()=>b.ell(s*9,-1.8-max(0,wd*s)*3,5,2.6,R.moss,{b:.4}));
 b.part(()=>b.ell(0,cy,rx,ry,Q,{j:a=>1+.035*cos(a*8),tex:(u,v,X,Y)=>{const lon=Math.asin(clamp(u/sqrt(max(.05,1-v*v*.86)),-1,1)),m=abs(sin(lon*2.6+.02));return(m<.16?-1.7:m<.34?-.6:.25)+((X+Y)%5===0?-.35:0)+(hash(X>>1,Y>>1,5)>.92?.8:0)}}));
 // felt calyx
 for(let i=0;i<6;i++){const a=PI*(i+.5)/6,d=wv(t,2,D,i*.1);b.part(()=>b.poly([[-cos(a)*3-2,cy-ry],[-cos(a)*3+3,cy-ry],[-cos(a)*13,cy-ry+3+sin(a)*6+d]],R.moss,{b:.7}),.6)}b.part(()=>b.tube([[0,cy-ry+2],[1+wv(t,2,D),cy-ry-5]],[2.6,1.8],R.moss));
 pin(2.7,3,1,.5);pin(.35,3,2,.5);
 const lk=wv(t,1,D)*1.4;eye(b,-7,cy+0,4.3,lk,.5,bald||blinkAt(t,1.4,5.2));eye(b,6,cy+0,4.3,lk,.5,blinkAt(t,1.4,5.2));
 for(const s of[-1,1])b.part(()=>b.tube([[s*11,cy-6+bris],[s*2,cy-2.6+bris*1.4]],1.4,R.plum,{b:-1}),0);
 const m=1.6+bris*2.6;b.part(()=>{b.ell(0,cy+8,7,m+1,R.dark)});for(let i=-2;i<=2;i++)b.r(i*2.6-1,cy+6-bris*1.5+(abs(i)===2?1:0),2,1+bris*1.5,R.cream[5]);
 // emery strawberry on a string
 const dx=22+wv(t,3,D)*1.5;b.tube(bz([14,cy+2],[23,cy-2],[dx,cy+8],6),.6,R.cream);b.part(()=>{b.ell(dx,cy+11,3.6,4.4,R.rust,{b:.5,tex:(u,v,X,Y)=>(X+Y*2)%5===0?R.brass[4]:0});b.r(dx-3,cy+7,6,2,R.moss[3])})};
F.wisp=(b,t,D,Z={})=>{const S=Z.st,hy=-29+wv(t,2,D)*4+(S==='low'?14:0),fl=S==='tell'?.62-.4*Z.k+.06*sin(t*50):S==='attack'?1:S==='low'?.3+.1*sin(t*14):.62+.38*wv(t,18,D),Q=S==='dim'?R.dimghost:R.ghost;b.at(0,hy,()=>{
 const lace=(u,v)=>{const r=hypot(u,v),a=atan2(v,u);if(r>.9)return .4;const p=(abs(sin(a*7))<.62&&r>.74&&r<.88)||(abs(sin(a*5))<.5&&r>.3&&r<.52);return p?NaN:r>.62&&r<.7?-1.6:abs(sin(a*6))<.14?1.2:-.2};
 for(const s of[1,-1])for(const up of[0,1]){const w=(up?15:10)*fl+3,x=s*(w*.86+2),y=up?-9:7;b.part(()=>b.ell(x,y,w,up?13:9,Q,{rot:s*(up?.5:-.5),fl:.5,b:(up?.2:-.6)+(s>0?-.5:0),j:a=>1+.07*abs(sin(a*5)),tex:lace}));
  if(up)b.part(()=>{b.ell(x+s*w*.15,y,3.2*fl+1,3.6,R.plum,{b:.3});b.ell(x+s*w*.15,y,1.4*fl+.5,1.7,R.brass,{b:1.5})})}
 // unravelling tail
 for(let i=0;i<3;i++)b.tube(spl([[i*3-3,9],[i*4-4+wv(t,3,D,.1*i)*2,15],[i*3-3+wv(t,3,D,.1*i-.2)*4,20+i%2*4],[i*5-5+wv(t,3,D,.1*i-.35)*5,24+i%2*5]],4),[1.2,.5],Q,{b:.6});
 b.part(()=>b.ell(0,3,6.2,8.5,Q,{b:1.1,j:a=>1+.08*sin(a*11),tex:(u,v)=>v>-.1&&(v*7%2+2)%2<.8?-1.1:0}));
 b.part(()=>b.ell(0,-5,8,5,R.cream,{b:.8,j:a=>1+.12*sin(a*13+wv(t,4,D))}));
 b.part(()=>b.ell(0,-10,6.8,6,Q,{b:1.2,j:a=>1+.05*sin(a*12)}));
 for(const s of[-1,1]){const c=spl([[s*2,-15],[s*6,-21+wv(t,4,D,.1)],[s*13,-23+wv(t,4,D,s*.05)*2]],5);b.part(()=>{b.tube(c,.8,R.cream);for(let i=3;i<c.length;i++){const h=4-abs(i-6)*.5;b.ln(c[i][0],c[i][1]-h*.6,c[i][0]+s,c[i][1]+h*.6,R.cream[3])}},.6);
  if(blinkAt(t,2,4.6))b.r(s*3-2,-10,4,1,INK);else b.part(()=>{b.ell(s*3.2,-10,2.7,3.3,R.dark);b.p(s*3.2-1,-12,WHT);b.p(s*3.2,-12,WHT);b.p(s*3.2+1,-9,Q[2])},0)}
 b.r(-1,-6,2,1,INK)})};
F.imp=(b,t,D,Z={})=>{const S=Z.st,T=S==='idle'||!S||Z.mv?t%(Z.mv?.7:1.5)/(Z.mv?.7:1.5):.7,h=T<.5?sin(T*2*PI)*(Z.mv?11:8):0,sq=T>.5&&T<.62?2:T>.9?1:0,Q=R.teal,la=wv(t,4,D);
 b.at(0,-h,()=>{
 // loose thread tail
 b.part(()=>b.tube(spl([[9,-14+sq],[17,-12+la],[22,-18-la*2],[19,-24],[15,-20],[20,-15+la*2],[29,-17+h*.4]],5),1,Q,{b:.8}));
 for(const s of[-1,1]){const y=h>1?2:h;b.part(()=>{b.tube([[s*5,-9+sq],[s*8,-5+sq*.5],[s*6,-2+y*.6]],1.5,R.bark,{b:.6});b.ell(s*7-1,-1.6+y*.8,4,2.4,R.wood)})}
 const disk=(y,rx,b0)=>{b.part(()=>{b.ell(0,y+2.6,rx,4,R.wood,{b:-1.4});b.ell(0,y,rx,4,R.wood,{b:b0,fl:.3,tex:(u,v,X,Y,d)=>(d*3%1)<.22?-1:0})})};
 disk(-9+sq,14,.6);
 b.part(()=>b.poly([[-11,-28+sq*2],[11,-28+sq*2],[12.5,-19+sq],[11,-10+sq],[-11,-10+sq],[-12.5,-19+sq]],Q,{b:.7,l:(u,v)=>.62-abs(u+.35)*.95-v*.12,tex:(x,y,X,Y)=>{const q=((Y*1+x*.12)%3+3)%3;return q<1?-1.1:q<2?.5:0}}));
 // far arm, near arm with a seam ripper for a pitchfork
 const wv1=wv(t,4,D);b.part(()=>b.tube([[11,-21+sq],[17,-17+wv1],[14,-13+wv1]],1.5,R.bark,{b:.6}));b.part(()=>b.ell(14,-12+wv1,2.6,2.6,R.bone));
 const fx=S==='attack'?-27:-20,fy=-16+wv1*1.5-(S==='tell'?9*Z.k:S==='attack'?-1:S==='cheer'?abs(sin(t*9))*9:0);b.part(()=>{b.tube([[fx+2,fy+13],[fx,fy-10]],1.7,R.mag,{b:.4});b.tube([[fx,fy-10],[fx-.5,fy-16]],1.2,R.steel);b.tube([[fx-.5,fy-15],[fx-6,fy-19],[fx-7,fy-27]],[1.3,.6],R.steel,{b:.8});b.tube([[fx-.5,fy-15],[fx+4,fy-19],[fx+4,fy-22]],1,R.steel);b.ell(fx+4,fy-23,2,2,R.brass,{b:1})});
 b.part(()=>b.tube([[-11,-21+sq],[-16,-21],[fx+1,fy]],1.5,R.bark,{b:.6}));b.part(()=>b.ell(fx+1,fy,3,2.8,R.bone));
 // bent-pin horns
 for(const s of[-1,1])b.part(()=>{b.tube([[s*7,-32+sq*2],[s*12,-37+sq*2],[s*10,-42+sq*2-la]],1,R.steel);b.ell(s*10,-43+sq*2-la,2.2,2.2,R.brass,{b:.8})});
 disk(-31+sq*2,13,.9);b.ell(0,-31+sq*2,3,1.3,R.dark);
 const sh=blinkAt(t,.7,3.3);eye(b,-5,-22+sq,3.4,-1,0,sh);eye(b,4,-22+sq,3.4,-1,0,sh);b.ln(-9,-27+sq,-3,-25+sq,INK);b.ln(8,-27+sq,3,-25+sq,INK);
 b.part(()=>b.poly([[-8,-17+sq],[8,-17+sq],[5,-12+sq],[-4,-12+sq]],R.dark));for(const[x,y]of[[-6,-16],[-2,-16],[3,-16],[0,-14],[5,-16]])b.r(x,y+sq,2,1,R.cream[5])})};
F.eel=(b,t,D,Z={})=>{const s=wv(t,2,D),s2=wv(t,2,D,-.15),s3=wv(t,2,D,-.3),S=Z.st,J=S==='tell'||S==='attack'?1.3:max(0,wv(t,4,D)),Q=R.rope,lu=S==='tell'?-6*Z.k:S==='attack'?sin(min(1,Z.k*1.3)*PI)*22:0,ld=S==='attack'?sin(min(1,Z.k*1.3)*PI)*22:S==='tell'?-5*Z.k:0,rt=ropeT(6,1.8);
 // tail coil behind
 b.part(()=>b.tube(spl([[-4,-7],[14,-11],[25,-6],[14,-3]],6),6,Q,{b:-1.1,tex:rt}));
 b.part(()=>{b.tube(spl([[-17,-5],[-25,-8+s3],[-29,-15+s3*2]],6),[5,2.6],Q,{b:-.3,tex:rt});for(let i=-2;i<=2;i++)b.tube([[-29,-15+s3*2],[-31+i*3,-22+abs(i)+s3*2.6]],.8,Q,{b:.8})});
 const hx=-14+s*2-lu,hy=-43+s2*2+ld,Pth=spl([[-14,-6],[4,-4],[18,-7],[19,-17],[9,-23+s3],[3+s3,-31],[2+s2*2-lu*.5,-39+ld*.4],[hx+6,hy-1]],6);
 b.part(()=>b.tube(Pth,u=>7-1.6*u,Q,{b:.2,tex:rt}));
 // whipping, weed and a frayed mane
 for(const k of[.22,.62]){const i=floor(Pth.length*k),[x,y]=Pth[i],[x2,y2]=Pth[i+1],a=atan2(y2-y,x2-x)+PI/2,c=cos(a)*6.6,e=sin(a)*6.6;b.part(()=>b.tube([[x-c,y-e],[x+c*.95,y+e*.95]],2,R.teal,{b:.3}),.6)}
 for(let i=0;i<6;i++){const u=i/5;b.part(()=>b.tube([[hx+6+u*3,hy-5+u*7],[hx+13+u*3+s3,hy-10+u*9-J],[hx+17+s3*2-u*2,hy-9+u*16]],[1.7,.6],Q,{b:.8}),.7)}
 for(let i=0;i<3;i++){const x=14+i*4,y=-21+i*5;b.part(()=>b.tube(spl([[x,y],[x+5+s3,y+4],[x+3-s3*2,y+9]],4),[1.8,.8],R.moss,{b:.6}))}
 // head: jaws of rope, fish-hook teeth
 b.part(()=>b.ell(hx-1,hy+6+J*2.5,9,3.6,Q,{rot:-.15-J*.22,b:-.6,tex:(u,v)=>rt(u*9,v)}));
 b.part(()=>b.poly([[hx-10,hy+1],[hx+4,hy],[hx+3,hy+6+J*2],[hx-9,hy+5+J*3.5]],R.dark),0);
 for(let i=0;i<4;i++){const x=hx-10+i*3.4;b.ln(x,hy+3,x,hy+6+(i%2),R.steel[5]);b.p(x+1,hy+6+(i%2),R.steel[3]);if(J>.3)b.ln(x+2,hy+5+J*3-i*.3,x+2,hy+3+J*2,R.steel[4])}
 b.part(()=>{b.ell(hx,hy-1,11,6.2,Q,{rot:-.12,b:.6,tex:(u,v)=>rt(u*11+4,v)});b.ell(hx-9,hy,3.4,3,Q,{b:.7})});b.p(hx-11,hy-1,INK);
 eye(b,hx-1,hy-4,3.6,-1,0,blinkAt(t,.9,4.4),INK,R.ghost);b.part(()=>b.tube([[hx-6,hy-8],[hx+4,hy-7]],1.5,Q,{b:.3}),.6)};
F.glove=(b,t,D,Z={})=>{const S=Z.st,N=9,run=Z.mv||S==='attack',ph=run?t*13:.9+wv(t,2,D)*.35,bob=run?abs(sin(ph))*4:1+wv(t,2,D),Q=R.plum;
 // four fingers gallop, thumb pumps: finger k has hip x, phase, shade
 const fin=(x,p,bb,l=1)=>{const a=sin(p),up=max(0,cos(p)),kx=x*1.5-a*3-1,ky=-13-up*5-bob*.4,fx=x*1.9-a*6+up*3,fy=-3.4-up*8;b.part(()=>{b.tube([[x,-23-bob],[kx,ky],[fx,fy]],[5,4],Q,{b:bb,tex:(s,d)=>abs(s-8)<.7||abs(s-17)<.6?-1.1:0})});b.ln(kx-2,ky-1,kx+1,ky-2,Q[5])};
 fin(3,ph+PI*1.35,-1.3);fin(-9,ph+PI*.45,-.9);
 b.at(0,-bob,()=>{const sw=wv(t,9,D)*1.2,ta=S==='tell'?-6*Z.k+sin(t*40):S==='attack'?18:sin(ph)*5;
  b.part(()=>b.tube([[1,-22],[2,-29],[2,-36]],u=>14.5-u*3.5,Q,{b:.3,tex:(s,d,X,Y)=>(hash(X>>1,Y>>1,9)>.9?-.7:0)}));
  for(const x of[-6,2,10]){b.ln(x+1,-34,x,-24,Q[0]);b.ln(x+2,-34,x+1,-24,Q[5])}
  b.part(()=>b.tube(spl([[-8,-26],[-17,-27+ta*.3],[-23,-34+ta],[-24,-39+ta]],4),[5.4,3.8],Q,{b:.6,tex:s=>abs(s-14)<.7?-1:0}));
  for(let i=0;i<4;i++)b.r(-9+i*6,-21+(i%2),2,1,R.cream[4]);
  // flared gauntlet cuff with somebody inside
  b.part(()=>b.ell(3+sw,-47,14,4,R.dark));const pk=ease(seg(t,1,1.3))-ease(seg(t,2.6,2.9))+ease(seg(t,4,4.3))-ease(seg(t,5.2,5.5));
  for(const s of[-1,1])b.part(()=>{const y=-46-pk*6;b.ell(2+s*4.6+sw,y,3.6,3.8,R.bone,{b:1});b.r(1+s*4.6+sw-1,y-1,2,3,INK)});
  b.part(()=>b.poly([[-9,-32],[13,-32],[18+sw,-46],[3+sw,-43],[-13+sw,-46]],Q,{b:-.2,l:(u,v)=>.5-abs(u+.35)*.75,tex:(x,y)=>sin((x-3)*(.9+(y+32)*.02))*.8}));for(let i=0;i<8;i++)b.r(-9+i*3,-35,2,1,R.brass[4]);
  b.part(()=>b.tube(spl([[-13+sw,-47],[3+sw,-43],[19+sw,-47]]),3,R.cream,{b:.5,tex:(u,d,X,Y)=>(X*2+Y)%5===0?-1.2:0}));b.part(()=>b.ell(11,-31,2.6,2.6,R.brass,{b:.8}));b.p(11,-31,INK)});
 fin(12,ph+PI,-.3);fin(-3,ph,.4);
 if(Z.loot)b.part(()=>{b.ell(-27,-40-bob+sin(ph)*5,5,5,R.brass,{b:.6});b.ell(-27,-40-bob+sin(ph)*5,2.6,2.6,R.brass,{b:-.6})});if(run)for(let i=0;i<3;i++){const u=(t*2.2+i/3)%1;b.ell(18+u*14,-2-u*5,2.6*(1-u)+.6,2.2*(1-u)+.6,R.dark,{b:2})}};
const mothlet=(b,x,y,t,c=R.bone)=>{const f=abs(sin(t*22));b.p(x,y,c[2]);b.p(x,y+1,c[1]);for(const s of[-1,1]){b.p(x+s,y-f,c[4]);if(f<.75)b.p(x+s*2,y-f*2,c[5]);b.p(x+s,y+1-f,c[3])}};
F.knight=(b,t,D,Z={})=>{const br=wv(t,2,D),sw=wv(t,2,D,-.15),Q=R.steel,T=R.brass,S=Z.st,tell=S==='tell'?ease(Z.k*1.5):0,att=S==='attack'?1:0,open=S==='open'||S==='flip'?1:0,clank=t%6>4.4&&t%6<4.6?1:0,wk=Z.mv?sin(t*8)*4:0,lev=max(tell,att),ext=att?sin(min(1,Z.k*1.6)*PI*.5)*20*(1-seg(Z.k,.7,1)):-tell*7;

 // knitting-needle lance
 const hdx=lerp(19,8,lev)-ext,hdy=lerp(-27,-29,lev)+br,la=lerp(-PI/2,-PI-.04,lev),lq=(u,v=0)=>pt(hdx,hdy,la,u,v),lance=()=>{b.part(()=>{b.tube([lq(-26),lq(32)],1.5,R.plum,{b:1,tex:s=>s%14<1?-1:0});b.tube([lq(30),lq(38)],[1.4,.4],R.bone)});b.part(()=>b.ell(...lq(-22),3.4,3.4,R.plum,{b:.8}))};if(!lev)lance();
 for(const s of[1,-1])b.part(()=>{b.tube([[s*5,-20],[s*6+wk*s*.5,-10],[s*7+wk*s,-4]],[4.6,3.4],Q,{b:s>0?-.9:0});b.ell(s*6,-11,3.4,3,Q,{b:.6});b.ell(s*7-2+wk*s,-2.2,5.4,2.8,Q,{b:s>0?-.6:.3})});
 b.part(()=>b.poly([[-10,-39+br*.5],[10,-39+br*.5],[11,-18],[-11,-18]],R.dark,{b:1,tex:(x,y,X,Y)=>(X+(Y>>1))%3?0:2,l:(u)=>.2-u*.5})); // mail
 // moth-eaten tabard
 const holes=[[-4,-21,2.6],[5,-28,2.2],[2,-15,2],[-7,-30,1.5],[7,-18,1.4]];b.part(()=>b.poly([[-9,-39+br*.5],[9,-39+br*.5],[10+sw,-14],[8+sw*2,-9],[5+sw*2,-12],[2+sw*2,-7],[-2+sw*2,-11],[-6+sw*2,-8],[-10+sw,-13]],T,{b:-.2,l:(u,v)=>.35-u*.45-v*.15,tex:(x,y,X,Y)=>{for(const[a,c,r]of holes){const d=hypot(x-a-sw*.5,(y-c))*(1+.25*(hash(X,Y,2)-.5));if(d<r)return NaN;if(d<r+1.1)return-1.8}return(X+Y)%4===0?-.5:sin(x*.7+sw)*.5}}));
 b.part(()=>{b.ell(0,-27,4,3.2,R.plum,{b:.5});},.5);b.r(-1,-30,2,6,R.cream[4]);b.p(-3,-28,R.cream[5]);b.p(3,-28,R.cream[5]);
 b.part(()=>b.tube([[-10,-19],[10,-19]],1.6,R.tweed,{b:.5}),.6);
 // arms, hoop shield
 b.part(()=>b.tube([[11,-35+br*.5],[lerp(16,15,lev),-29],[hdx,hdy]],[4,3],Q,{b:-.5}));if(lev)lance();b.part(()=>b.ell(hdx,hdy,3.6,3.4,Q,{b:.3}));
 b.part(()=>b.tube([[-11,-35+br*.5],[-15,-28]],4,Q));
 for(const s of[1,-1])b.part(()=>b.ell(s*11,-37+br*.5,5.4,4.6,Q,{b:s>0?-.4:.6,tex:(u,v)=>v>.35?-1.2:0}));
 const shx=open?-22:-14-(S==='guard'?3:0)+lev*4,shy=open?-9:-21+br+clank;b.part(()=>b.ell(shx,shy,11,12.5,R.wood,{b:.3,tex:(u,v,X,Y,d)=>d>.7?0:mix(R.cream[clamp(floor(4.3-u*1.1-v*.8),1,5)],R.cream[2],(X+Y)%2?.25:0)}));b.part(()=>b.tube([[shx-2,shy-14],[shx+2,shy-14]],2,R.brass),.6);
 for(const s of[-1,1]){b.poly([[shx,shy-2],[shx+s*6,shy-5],[shx+s*6,shy],[shx,shy+2]],R.plum,{b:.3});b.poly([[shx,shy+1],[shx+s*4,shy+3],[shx+s*2,shy+6]],R.plum,{b:-.4})}b.r(shx-1,shy-3,2,7,R.brass[3]);b.ell(shx+4,shy+6,1.8,1.6,R.dark);
 // colander helm
 b.at(0,br+clank*2,()=>{for(let i=0;i<9;i++){const a=-PI*.5+(i-4)*.3+sw*.09,l=12-abs(i-4)*.9;b.part(()=>b.tube(spl([[1,-52],[1+cos(a)*l*.6,-54+sin(a)*l*.6],[2+cos(a)*l+sw*1.5,-53+sin(a)*l*.8]],3),[2.6,1.4],R.plum,{b:(i%2?.9:0),tex:s=>floor(s)%3===0?-1:0}),.66)}
  b.part(()=>b.tube([[1,-49],[1,-55]],1.8,R.wood));
  b.part(()=>b.ell(0,-45,9.6,8.8,Q,{b:.4,clip:(x,y)=>y<7,tex:(u,v,X,Y)=>v<-.1&&(X%4===0)&&(Y%3===0)?-3:0}));b.part(()=>b.tube([[-10,-46],[10,-46]],1.5,Q,{b:.8}));
  b.part(()=>b.poly([[-9,-44],[9,-44],[7,-36],[0,-34],[-8,-36]],Q,{b:-.2,l:(u,v)=>.35-abs(u+.4)*.7}));b.r(-7,-43,14,3,INK);const e=blinkAt(t,1.7,3.8)?0:1;if(e)for(const x of[-4,3]){b.r(x-1,-43,3,2,R.ghost[4]);b.p(x-1,-43,WHT)}for(let i=0;i<4;i++)b.r(-5+i*3,-38,1,2,Q[0])});
 for(let i=0;i<3;i++){const a=t/D*TAU*(i+1)+i*2.1;mothlet(b,cos(a)*(17+i*3),-46+sin(a*2)*9,t+i)}};


/* ---------- one drawing path for every creature: state -> pose -> buffer -> screen (combat.js adds flash, loops, stars, pips) ---------- */
const RED=rp('4d0a24 8a1030 cf1f3d ff4450 ff8a7a ffd3bd');
B.prototype.flipV=function(top){const{b,w,oy}=this,n=new Uint32Array(b.length);for(let y=0;y<this.h;y++){const Y=2*oy-y-top;if(Y<0||Y>=this.h)continue;for(let x=0;x<w;x++)n[Y*w+x]=b[y*w+x]}this.b.set(n);this.y0=0;this.y1=this.h-1};
// coming undone, row by row from the top, each row pulled out into a loose thread
B.prototype.undo=function(k){const{b,w,h}=this,n=new Uint32Array(b.length),y0=this.y0,H0=this.y1-y0||1;for(let y=y0;y<=this.y1;y++){const d=(k-(y-y0)/H0*.62-hash(y,3)*.06)/.32;for(let x=max(0,this.x0);x<=min(w-1,this.x1);x++){const c=b[y*w+x];if(!c)continue;if(d<=0){n[y*w+x]=c;continue}if(d>=1||hash(x>>2,y,5)<d*.85||(y&1&&d>.25))continue;const X=round(x+sin(y*1.7+k*19)*13*d),Y=round(y-d*d*20+sin(x*.35+k*22)*3*d);if(X>=0&&Y>=0&&X<w&&Y<h)n[Y*w+X]=mix(c,R.cream[4],d*.5)}}b.set(n)};
// buffer [w,h,origin x,y], height, shadow half width
const SIZE={crab:[108,80,54,72,40,22],hound:[108,76,56,70,46,24],heron:[152,84,92,76,54,12],nobody:[92,90,46,80,58,18],pin:[108,84,54,72,40,20],wisp:[92,84,46,78,54,12],imp:[92,84,46,76,46,15],eel:[120,84,62,74,48,26],glove:[92,84,46,78,52,20],knight:[136,84,72,74,58,18]};
const foeBuf=(k,t,Z)=>{const b=buf(...SIZE[k]);F[k](b,((t%6)+6)%6,6,Z);return b};
const COATS=()=>memo('coats',()=>[R.tweed,R.plum,R.teal,R.rust,R.brass,R.moss]);
const HURT={crab:'flip',wisp:'low',knight:'open'};
// pose(e,name,seconds): only plain fields, so an online guest draws the same thing. A pose runs out by itself.
const pose=(e,st,d)=>{e.st=st;e.d=d;e.s0=e.t};
const state=e=>{if(e.bound>0||e.stag>0)return[HURT[FOES[e.k].art||e.k]||'hurt',0];if(e.st&&e.t<=e.s0+e.d+.03)return[e.st,clamp((e.t-e.s0)/e.d)];return[e.hurtT>.15?'hurt':'idle',0]};
const walking=e=>{if(e.walk!==e._w){e._w=e.walk;e._wt=G.t}return G.t-(e._wt??-9)<.12};
// the eel under the boards: a travelling bulge
const ripple=(g,x,y,t)=>{for(let i=0;i<3;i++){const r=16-i*4+round(sin(t*7+i)*1.5);disc(g,x,y-i,r,5-i,['#1a1422','#5a3a3c','#8a6246'][i])}for(let i=-2;i<=2;i++)rect(g,x+i*5,y-3-abs(sin(t*8+i))*2,3,1,'#dfc07c');for(let i=0;i<4;i++){const u=(t*1.6+i/4)%1;rect(g,x+(i-1.5)*12*(.5+u),y-u*7,2,1,'#b98f58')}};
function drawFoe(g,e,x,y){const k=FOES[e.k].art||e.k,s=SIZE[k],hid=e.hid||0;if(k==='eel'&&hid>0)ripple(g,x,y,e.t);if(hid>=1)return;
 if(k==='eel'||k==='nobody')disc(g,x,y,s[5]*(1-hid),5*(1-hid),dither(P.ink,.6));
 const[st,q]=state(e),b=foeBuf(k,e.bound>0?0:e.t,{st,k:q,mv:walking(e)&&(st==='idle'||st==='guard')?1:0,loot:e.loot,col:e.tint===undefined?null:COATS()[e.tint]});
 if(k==='eel'&&hid>0){const c=round(hid*46),n=b.b.slice();b.b.fill(0);for(let Y=0;Y+c<=b.oy;Y++)b.b.set(n.subarray(Y*b.w,Y*b.w+b.w),(Y+c)*b.w)}
 if(st==='flip')b.flipV(44);
 b.rim(C('ffd9a0'),-1,.35);b.rim(C('7f8be0'),1,.4);
 if(k==='nobody'&&hid>0){const o=b.b;for(let Y=0;Y<b.h;Y++)for(let X=0;X<b.w;X++)if(bay(X,Y)<hid)o[Y*b.w+X]=0}
 if(e.tied>0)b.rim(C('6cc3a2'),1,.9),b.rim(C('6cc3a2'),-1,.9);
 b.out(g,x+(e.hurtT>.18?round(sin(e.t*90)*2):st==='tell'&&q>.75?round(sin(e.t*80)):0),y,e.flip)}
// played as an effect when one dies
const unpick={d:1.05,draw(g,s,x,y,o){const b=foeBuf(o.k,o.t||0,{st:'hurt',k:0,col:o.tint===undefined?null:COATS()[o.tint]});b.undo(s/1.05);b.out(g,x,y,o.flip)}};

/* ================================================================ behaviour. Strikes deal about 8 to 19, so hp 18 to 60 is 2 to 5 hits */
const K_=()=>COMBAT,near=e=>COMBAT.near(e),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),box=()=>G.lock||[0,0,G.A.w,G.A.h];
const front=(e,o)=>(o.dx||0)*(e.flip?1:-1)<0; // the blow travels against the way it faces
const faceIt=(e,h)=>{if(h&&abs(h.x-e.x)>4)e.flip=h.x>e.x};
const hold=h=>{setSt(h,'held',.12);h.vx=h.vy=0;h.held=.12}; // refreshed every step by whatever holds the hero
const steer=(e,x,y,v,dt)=>{const d=hypot(x-e.x,y-e.y);return d>3?COMBAT.go(e,x-e.x,y-e.y,min(v,d/dt),dt):0};
// walk to a spot beside the hero, on the side it is already on
const beside=(e,h,gap,v,dt)=>{const s=e.x<h.x?-1:1;steer(e,h.x+s*gap,h.y,v,dt);faceIt(e,h)};
const foe=(k,o)=>{const s=SIZE[o.art||k],die=o.die,g0=o.guard;FOES[k]={hgt:s[4],box:[-s[2],-s[3],s[0],s[1]],...o,draw:drawFoe,guard:(e,h)=>e.tied>0&&h.kind!=='finish'&&h.kind!=='super'?true:g0?g0(e,h):false,die(e){fx('unpick',e.x,e.y,{k:o.art||k,flip:e.flip,t:round(e.t%6*10)/10,tint:e.tint});if(die)die(e)}}};

// blocks everything from the side it faces, and turns slowly. Go round, or trip it on to its back.
foe('crab',{name:'Button Crab',nag:'Its front is a shield. Hit it from behind, or trip it with the thread',hp:36,r:11,col:'teal',touching:e=>e.lunge,
 guard:(e,o)=>(o.kind==='strike'||o.kind==='spark')&&front(e,o),hurt(e,n,o){if(o.kind==='trip')COMBAT.stagger(e,2.3)},
 brain:{gap:[.9,1.6],idle(e,dt){const h=near(e);if(!h)return;const f=e.flip,d=dist(e,h);e.turn=(h.x>e.x)!==f?(e.turn||0)+dt:0;if(d>44)COMBAT.go(e,h.x-e.x,h.y-e.y,36,dt);else COMBAT.go(e,-(h.y-e.y),h.x-e.x,20,dt);e.flip=e.turn>.85?!f:f;if(d<70)pose(e,'guard',.2)},
  attacks:[{id:'snap',range:[0,58],*run(e){const s=e.flip?1:-1;pose(e,'tell',.62);yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a:s>0?0:PI,r:54,sp:.75,t:.62,dmg:10,by:e.id});pose(e,'attack',.3);sfx('snap');yield COMBAT.dash(e,s>0?0:PI,110,.12);yield .75}},
   {id:'scuttle',w:.7,cd:4,range:[60,190],*run(e){const h=near(e),a=COMBAT.aim(e,h);faceIt(e,h);pose(e,'tell',.6);yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:120,w:24,t:.6,dmg:0,fx:0,by:e.id});yield COMBAT.dash(e,a,230,.5,9);yield .8}}]}});

// one straight, very fast line. Step aside, let it hit the wall, or hold the thread across its path.
foe('hound',{name:'Scissor-hound',hp:34,r:9,col:'wood',touching:e=>e.lunge,touch:0,
 brain:{gap:[.7,1.4],idle(e,dt){const h=near(e);COMBAT.circle(e,h,92,64,dt)},
  attacks:[{id:'charge',w:3,range:[46,230],*run(e){const h=near(e);faceIt(e,h);const a=COMBAT.aim(e,h);pose(e,'tell',.72);sfx('growl');yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:205,w:20,t:.72,dmg:0,fx:0,by:e.id});pose(e,'attack',.62);sfx('dash');const x=e.x,y=e.y;yield COMBAT.dash(e,a,345,.6,13);if(hypot(e.x-x,e.y-y)<185&&solidAt(e.x+cos(a)*8,e.y+sin(a)*8,e.r)){fx('slam',e.x,e.y,{r:18});sfx('bonk');COMBAT.stagger(e,1.5);return}yield .8}},
   {id:'bite',range:[0,46],*run(e){const h=near(e);faceIt(e,h);pose(e,'tell',.5);yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a:COMBAT.aim(e,h),r:42,sp:.6,t:.5,dmg:9,by:e.id});pose(e,'attack',.2);sfx('snap');yield .7}}]}});

// lines up level with you, stabs a long way, then its needle is stuck in the floor
foe('heron',{name:'Needle Heron',hp:32,r:8,col:'blue',touch:0,take:e=>e.st==='stuck'?1.5:1,
 brain:{gap:[.7,1.3],idle(e,dt){const h=near(e);if(h)beside(e,h,76,58,dt)},
  attacks:[{id:'stab',range:[0,104],when:e=>{const h=near(e);return abs(h.y-e.y)<15},*run(e){faceIt(e,near(e));const s=e.flip?1:-1;pose(e,'tell',.78);yield COMBAT.tele({k:'line',x:e.x+s*6,y:e.y,a:s>0?0:PI,len:84,w:18,t:.78,dmg:13,by:e.id,fx:'spark'});pose(e,'attack',.16);sfx('stab');yield .16;pose(e,'stuck',1.5);yield 1.5;pose(e,'idle',.1)}},
   {id:'hop',w:.4,cd:5,range:[0,40],*run(e){const h=near(e),a=COMBAT.aim(e,h)+PI;sfx('flap');yield COMBAT.dash(e,a,190,.28);faceIt(e,h)}}]}});

// steps out of sight, then folds itself round somebody. The other one must pull, or hit the coat.
const freed=(e,why)=>{if(e.grab===undefined)return;const h=G.heroes[e.grab];e.grab=undefined;if(h&&h.st==='held')setSt(h,'free');if(why)emit('num',e.x,e.y-66,why,'good')};
// true when the partner is hauling on the thread hard enough
const yanked=(e,h,dt)=>{const o=G.heroes[1-h.i],pull=G.thread.taut&&o.st!=='down'&&(o.brace||hypot(o.vx,o.vy)>20);e.pull=pull?(e.pull||0)+dt:max(0,(e.pull||0)-dt*2);return e.pull>.3};
foe('nobody',{name:'Nobody',hp:46,r:10,col:'blue',shadow:false,touch:0,hurt(e){if(e.grab!==undefined){freed(e,'Free!');COMBAT.stagger(e,1.2)}},
 brain:{gap:[1,1.8],idle(e,dt){COMBAT.circle(e,near(e),74,38,dt)},
  attacks:[{id:'embrace',w:2,*run(e){const h=near(e);sfx('hush');e.inv=9;yield dt=>(e.hid=min(1,(e.hid||0)+dt*2.6))>=1;yield .55;
    const s=h.dir==='side'?(h.flip?1:-1):e.x<h.x?-1:1;for(const k of[s,-s])if(!solidAt(h.x+k*24,h.y,e.r)){e.x=h.x+k*24;break}e.y=clamp(h.y,box()[1]+12,box()[1]+box()[3]-8);faceIt(e,h);pose(e,'tell',.8);let got=null;const q=COMBAT.tele({k:'circle',x:e.x+(e.flip?14:-14),y:e.y,r:28,t:.8,dmg:5,by:e.id,fx:'dust',cb:l=>got=l[0]});
    yield dt=>(e.hid=max(0,e.hid-dt*3.4))<=0;e.inv=0;yield q;pose(e,'attack',.3);if(!got){yield 1.1;return}
    e.grab=got.i;e.pull=0;sfx('grab');emit('num',e.x,e.y-66,'Pull!','good');let n=0,bite=0;
    yield dt=>{n+=dt;bite+=dt;if(got.st==='down'){freed(e);return true}hold(got);pose(e,'hold',.2);got.x=e.x+(e.flip?9:-9);got.y=e.y+1;if(bite>.8){bite=0;got.hp=max(1,got.hp-4);sfx('squeeze');emit('num',got.x,got.y-38,4,'hurt')}if(yanked(e,got,dt)){COMBAT.hit(e,12,{dx:G.heroes[1-got.i].x-e.x,dy:G.heroes[1-got.i].y-e.y,kb:160,kind:'yank'});return true}if(n>4){freed(e);return true}return false};yield 1}},
   {id:'slap',range:[0,40],*run(e){const h=near(e);faceIt(e,h);pose(e,'tell',.55);yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a:e.flip?0:PI,r:44,sp:.9,t:.55,dmg:9,by:e.id});pose(e,'attack',.25);yield .7}}]}});

// swells, then every pin leaves at once. Bald, it is as soft as it looks.
foe('pin',{name:'Pin Cushion',hp:44,r:11,col:'plum',heavy:1,touching:e=>e.st!=='spent',take:e=>e.st==='spent'&&e.t<e.s0+e.d?1.6:.7,
 brain:{gap:[.8,1.5],idle(e,dt){COMBAT.chase(e,near(e),30,dt)},
  attacks:[{id:'burst',range:[0,96],*run(e){pose(e,'tell',.9);sfx('swell');yield COMBAT.tele({k:'circle',x:e.x,y:e.y,r:54,t:.9,dmg:12,by:e.id});pose(e,'attack',.22);sfx('burst');const o=G.rand()*.8;for(let i=0;i<8;i++){const a=o+i*TAU/8;COMBAT.shoot({k:'needle',x:e.x+cos(a)*20,y:e.y+sin(a)*12,vx:cos(a)*135,vy:sin(a)*135,dmg:7,life:.85})}yield .22;pose(e,'spent',2.4);yield 2.4}},
   {id:'roll',w:.6,cd:5,range:[60,220],*run(e){const h=near(e),a=COMBAT.aim(e,h);pose(e,'tell',.6);yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:110,w:26,t:.6,dmg:0,fx:0,by:e.id});yield COMBAT.dash(e,a,190,.55,9);yield .5}}]}});

// drinks the taut meter out of the thread. Weak, but it will not stay still.
const onThread=(x,y)=>{const N=G.thread.path;let b=null,m=1e9;for(let i=0;i<N.length-1;i++){const p=N[i],q=N[i+1],dx=q.x-p.x,dy=q.y-p.y,u=clamp(((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1)),X=p.x+dx*u,Y=p.y+dy*u,d=hypot(x-X,y-Y);if(d<m){m=d;b={x:X,y:Y,d,u}}}return b};
foe('wisp',{name:'Moth Wisp',hp:20,r:9,col:'teal',fly:1,touch:0,coins:2,
 brain:{gap:[.5,1.1],idle(e,dt){const p=onThread(e.x,e.y);if(p){const a=e.t*2.3+e.id;steer(e,p.x+cos(a)*34,p.y+sin(a)*22,62,dt)}},
  attacks:[{id:'sip',w:3,*run(e){let n=0,k=0;pose(e,'dim',.4);sfx('flutter');yield dt=>{n+=dt;const p=onThread(e.x,e.y);if(!p)return true;steer(e,p.x,p.y+1,86,dt);if(p.d<14){e.sip=.2;k+=dt;pose(e,'attack',.2);if(k>.25){k=0;COMBAT.meter(-4);e.fed=(e.fed||0)+1;fx('mote',e.x,e.y-20)}}else pose(e,'dim',.2);return n>3.4||e.fed>9};if(e.fed>5){e.fed=0;pose(e,'tell',.8);yield COMBAT.tele({k:'circle',x:e.x,y:e.y,r:46,t:.8,dmg:11,by:e.id});pose(e,'attack',.3);sfx('burst')}yield .5}},
   {id:'dust',cd:4,range:[0,80],*run(e){const h=near(e);pose(e,'tell',.6);yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a:COMBAT.aim(e,h),r:60,sp:.45,t:.6,dmg:6,by:e.id});pose(e,'attack',.2)}}]}});

// ties two others together: while the cord holds, neither can be hurt. Strike the cord, or drag the red thread through it.
const cutTie=(e,snap)=>{if(!e.tie)return;const L=e.tie.map(i=>G.ents.find(q=>q.id===i)).filter(q=>q&&!q.dead);e.tie=null;for(const q of L){q.tied=0;if(snap)COMBAT.stagger(q,1.6)}if(snap){COMBAT.stagger(e,1.4);sfx('snap');for(const q of L)fx('snap',q.x,q.y-12)}};
foe('imp',{name:'Bobbin Imp',hp:26,r:8,col:'teal',touch:0,coins:4,die:e=>cutTie(e),
 brain:{gap:[.7,1.4],idle(e,dt){const h=near(e);if(!h)return;if(e.tie&&!(e.t%2>1.4))pose(e,'cheer',.1);const d=dist(e,h);if(d<96)COMBAT.go(e,e.x-h.x,e.y-h.y,58,dt),faceIt(e,h);else if(d>150)COMBAT.chase(e,h,52,dt)},
  attacks:[{id:'tie',w:6,cd:5,when:e=>!e.tie&&ties(e).length>1,*run(e){pose(e,'tell',.8);sfx('spool');yield .8;const L=ties(e).slice(0,2);if(L.length<2)return;e.tie=L.map(q=>q.id);for(const q of L){q.tied=1;fx('wrap',q.x,q.y,{r:q.r})}pose(e,'attack',.3);sfx('tie')}},
   {id:'fling',range:[50,240],*run(e){const h=near(e);faceIt(e,h);pose(e,'tell',.6);sfx('spool');yield .6;pose(e,'attack',.25);const a=COMBAT.aim(e,h);for(const k of[-.2,.2])COMBAT.shoot({k:'button',x:e.x,y:e.y,vx:cos(a+k)*125,vy:sin(a+k)*125,dmg:7,life:2});yield .5}},
   {id:'poke',w:2,range:[0,56],*run(e){const h=near(e);faceIt(e,h);const a=COMBAT.aim(e,h);pose(e,'tell',.5);yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:52,w:16,t:.5,dmg:8,by:e.id});pose(e,'attack',.2);yield COMBAT.dash(e,a+PI,170,.3);yield .4}}]}});
const ties=e=>foes().filter(q=>q!==e&&q.k!=='imp'&&!q.tied&&!(q.hid>0)&&SIZE[FOES[q.k].art||q.k]&&dist(q,e)<240).sort((a,b)=>dist(a,e)-dist(b,e));

// swims under the floor. Untouchable there, except by a taut thread dragged over the bulge.
foe('eel',{name:'Undertow Eel',hp:46,r:11,col:'wood',shadow:false,touch:10,touching:e=>!e.hid&&e.st==='attack',init(e){e.hid=1},
 guard(e,o){if(!(e.hid>.4))return false;if(o.kind==='trip'||o.kind==='sling'){e.hid=0;fx('slam',e.x,e.y,{r:24});emit('num',e.x,e.y-54,'Hooked!','good');return false}return true},hurt(e,n,o){if(o.kind==='trip')COMBAT.stagger(e,2.4)},
 brain:{gap:[.9,1.7],idle(e,dt){e.hid=min(1,(e.hid||0)+dt*2.5);const h=near(e);if(h&&dist(e,h)>16)COMBAT.go(e,h.x-e.x+sin(e.t*3)*40,h.y-e.y+cos(e.t*2.3)*30,64,dt)},
  attacks:[{id:'surface',*run(e){const h=near(e);sfx('rumble');const q=COMBAT.tele({k:'circle',x:h.x,y:h.y,r:30,t:1,dmg:13,by:e.id,follow:h.i});yield dt=>{steer(e,q.x,q.y,190,dt);return q.done};pose(e,'attack',.35);sfx('surface');yield dt=>(e.hid=max(0,e.hid-dt*6))<=0;
    for(let i=0;i<2;i++){yield .5;const t=near(e);if(!t)break;faceIt(e,t);pose(e,'tell',.6);yield COMBAT.tele({k:'cone',x:e.x,y:e.y,a:COMBAT.aim(e,t),r:62,sp:.45,t:.6,dmg:11,by:e.id});pose(e,'attack',.4);sfx('snap')}yield 1.1;sfx('dive');yield dt=>(e.hid=min(1,e.hid+dt*3))>=1}}]}});

// takes your buttons and leaves. It cannot help stopping to gloat.
foe('glove',{name:'Stray Glove',hp:28,r:9,col:'plum',touch:0,coins:1,wake:190,die(e){if(e.loot>1){G.save.coins+=e.loot;emit('num',e.x,e.y-50,'+'+e.loot+' back','good');sfx('coin')}},
 brain:{gap:[.4,.9],idle(e,dt){const h=near(e);if(!h)return;if(!e.loot)return void COMBAT.chase(e,h,112,dt);e.run=(e.run||0)+dt;const[X,Y,w2,h2]=box();let a=atan2(e.y-h.y,e.x-h.x),b=a,m=-1e9;for(let i=0;i<12;i++){const q=i*TAU/12,x=e.x+cos(q)*46,y=e.y+sin(q)*46;if(x<X+14||y<Y+14||x>X+w2-14||y>Y+h2-14||solidAt(x,y,e.r))continue;const s=min(...G.heroes.map(o=>hypot(o.x-x,o.y-y)))+cos(q-(e.dir||a))*14;if(s>m){m=s;b=q}}e.dir=b;COMBAT.go(e,cos(b),sin(b),124,dt)},
  attacks:[{id:'snatch',w:4,range:[0,60],when:e=>!e.loot,*run(e){const h=near(e);faceIt(e,h);const a=COMBAT.aim(e,h);pose(e,'tell',.55);let got=0;yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:70,w:22,t:.55,dmg:4,by:e.id,fx:'dust',cb:l=>got=l.length});pose(e,'attack',.25);sfx('dash');yield COMBAT.dash(e,a,240,.24);if(got){const n=min(8,G.save.coins);G.save.coins-=n;e.loot=n||1;e.run=0;sfx('steal');emit('num',e.x,e.y-52,n?'-'+n+' buttons':'Got your dignity','hurt')}else yield .8}},
   {id:'gloat',when:e=>e.loot&&e.run>2.6,*run(e){e.run=0;pose(e,'tell',1.3);sfx('giggle');yield 1.3}}]}});

// everything from the front rings off the hoop. Wind the thread round it, or trip it for a moment.
foe('knight',{name:'Moth-eaten Knight',nag:'His shield is in front. Hit him from behind, or trip him with the thread',hp:62,r:11,col:'steel',heavy:1,coins:6,touch:6,touching:e=>e.lunge,take:(e,o)=>e.bound>0||e.stag>0||o.kind!=='strike'?1:.4,
 guard:(e,o)=>(o.kind==='strike'||o.kind==='spark'||o.kind==='sling')&&front(e,o),hurt(e,n,o){if(o.kind==='trip')COMBAT.stagger(e,3)},
 brain:{gap:[.9,1.6],idle(e,dt){const h=near(e);if(!h)return;const f=e.flip;if(dist(e,h)>50)COMBAT.go(e,h.x-e.x,h.y-e.y,32,dt);e.turn=(h.x>e.x)!==f?(e.turn||0)+dt:0;e.flip=e.turn>.4?!f:f;if(dist(e,h)<84)pose(e,'guard',.15)},
  attacks:[{id:'thrust',range:[0,86],*run(e){const h=near(e);faceIt(e,h);const a=COMBAT.aim(e,h);pose(e,'tell',.75);yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:82,w:20,t:.75,dmg:15,by:e.id});pose(e,'attack',.35);sfx('stab');yield .9}},
   {id:'joust',cd:6,range:[86,240],*run(e){const h=near(e);faceIt(e,h);const a=COMBAT.aim(e,h);pose(e,'tell',.9);sfx('gallop');yield COMBAT.tele({k:'line',x:e.x,y:e.y,a,len:180,w:26,t:.9,dmg:0,fx:0,by:e.id});pose(e,'attack',.75);yield COMBAT.dash(e,a,240,.7,15);yield 1}},
   {id:'bash',cd:4,range:[0,40],*run(e){faceIt(e,near(e));pose(e,'guard',.55);yield COMBAT.tele({k:'circle',x:e.x,y:e.y,r:40,t:.55,dmg:8,by:e.id});yield .6}}]}});

/* ---------- things that outlive one attack: held heroes, the imp's cord, sipping wisps ---------- */
MOD.update.push(dt=>{for(const h of G.heroes)if(h.held>0){h.held-=dt;h.pose='hurt'}
 for(const e of G.ents){if(e.dead||!e.foe)continue;if(e.sip>0)e.sip-=dt;
  if(e.hid>0&&(e.stag>0||e.bound>0)){e.hid=0;e.inv=0}if(e.grab!==undefined&&(e.stag>0||e.bound>0))freed(e);
  if(e.tie){const[a,b]=e.tie.map(i=>G.ents.find(q=>q.id===i&&!q.dead));if(!a||!b){cutTie(e);continue}
   const off=(x,y)=>{const dx=b.x-a.x,dy=b.y-a.y,u=((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1);return u<.08||u>.92?99:hypot(x-a.x-dx*u,y-a.y-dy*u)};
   if(G.heroes.some(h=>h.st==='strike'&&off(h.x+(h.ax||0)*18,h.y+(h.ay||0)*18)<17||h.st==='sling'&&off(h.x,h.y)<14))cutTie(e,1);
   else if(G.thread.taut&&G.thread.path.length){const N=G.thread.path;for(let i=0;i<N.length-1;i++){const p=N[i],q=N[i+1],s=(m,n,o)=>cross(n.x-m.x,n.y-m.y,o.x-m.x,o.y-m.y);if(s(p,q,a)*s(p,q,b)<0&&s(a,b,p)*s(a,b,q)<0){cutTie(e,1);break}}}}}});
MOD.over.push((g,cx,cy)=>{for(const e of G.ents){if(!e.foe||e.dead)continue;
 if(e.tie){const[a,b]=e.tie.map(i=>G.ents.find(q=>q.id===i));if(!a||!b)continue;const n=round(dist(a,b)/2)||1;for(const[p,q,k]of[[a,b,1],[e,a,.4]])for(let i=0;i<=n;i++){const u=i/n,x=lerp(p.x,q.x,u)-cx,y=lerp(p.y,q.y,u)-cy-16+sin(u*PI)*5+sin(u*26+G.t*9)*1.6*k;if(k<1&&i%3)continue;rect(g,x,y+1,2,1,'#0c2430');rect(g,x,y,2,k<1?1:2,(i+floor(G.t*20))%7<2?'#c3efc6':'#35968a')}}
 if(e.sip>0)for(let i=0;i<7;i++){const u=(G.t*1.8+i/7)%1,p=G.thread.path[0]&&onThread(e.x,e.y);if(!p)break;const a=i*2.4;rect(g,lerp(p.x+cos(a)*24,e.x,u)-cx,lerp(p.y-12+sin(a)*8,e.y-30,u)-cy,2,2,u<.5?P.red[4]:'#d2f3c0')}}});
FA={B,C,R,INK,WHT,RED,F,mix,rp,buf,pt,bz,spl,wv,blinkAt,eye,weave,ropeT,ripple,pose,state,walking,near,dist,box,front,faceIt,hold,steer,yanked,freed,onThread,drawFoe,unpick,foe,SIZE,COATS,mothlet};
})();
