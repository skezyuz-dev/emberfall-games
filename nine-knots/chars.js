// NINE KNOTS character art. Sprites are rasterised by hand-lit primitives into a pixel buffer, given a selective outline,
// baked once per animation frame and cached. Everything faces RIGHT; flip mirrors the sprite and keeps the light upper-left.
const CHARS=(()=>{
const U=h=>(255<<24|parseInt(h.slice(5,7),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16))>>>0;
const R=s=>s.split(' ').map(h=>U('#'+h));
const mix=(a,b,k)=>{let o=255<<24;for(const s of[0,8,16])o|=round(lerp(a>>>s&255,b>>>s&255,k))<<s;return o>>>0};
const INK=U('#140f1f'),WHT=U('#fffaf0');
const SK=[R('6b2f42 a9584f d98a6a f4bd94 ffe0bd'),R('43202e 74393a a35f43 c98558 e8b07c'),R('2c1626 4f2834 74433c 9a6248 c28a62'),R('58283a 8d4a42 bd7850 e0a670 f6cf9c'),R('75465c b0767a dba596 f3d0b8 fff0dc'),R('5e2b38 98503f cd8257 ecab7a fbd4a4'),R('38202c 603236 8a5040 b57652 d9a277'),R('1f1222 3a1f30 5a3238 7e4c46 a87062')];
const HR=[R('24121c 43212a 683a2e 8f5836 b88150 deb27a'),R('0d0b1e 1a1a38 292e55 3b4b7f 5a7cb0 a3cbe2'),R('4a2330 854030 bd6f35 e2a146 f6cf72 fff1b8'),R('35102a 641c30 98352f c75a37 e98a4d ffc487'),R('2e2b48 504e70 7c7d9c aaaec2 d5dae0 fbfaf0'),R('16202e 1f3f49 2c6660 469080 7dbf9c c3e8bd'),R('281338 48205a 743483 a855a4 d886b6 f8c4cc'),R('150d14 2a1a22 432a2e 62403c 8a5f50 c09a80')];
const CL=[R('32132a 5a1f33 8a3338 b94f3e dd7d4b f4b478'),R('0a1b2a 103442 1a5159 28766f 4a9f8a 8fd0ac'),R('1d1030 341a4d 54296b 7d4089 ad66a4 dc9dc0'),R('45202f 78402f b06e2c dfa038 f6cd60 fff0ae'),R('111634 1c2856 2c4480 4a6ba6 7d9ec4 bcd6e0'),R('14262b 21413a 38633d 5e8743 92ab53 cbd67c'),R('5a4459 8e7278 bfa092 e4cba9 f6e7c6 fffaea'),R('14121f 282537 403d54 5f5d78 8886a0 bcbccc')];
const PT=R('150d24 2a1a40 40285a 5c3d74 7f5a90 a985ad'),NV=R('0d0c1c 181a30 262b48 384264 525f84 7b8ba8'),BT=R('20111e 3f2229 643a30 8d5a3c b98253 dfb27a'),ST=R('2a2746 4c4f74 7d88a4 b2c1cd e4eeee ffffff'),GD=R('4a2532 7d4431 b8742f e6a93a f9d667 fff3b5'),CR=CL[6];
const BLUSH=U('#e5786a'),TONE=[.7,.15,-.35,-.78];
const tone=(c,l)=>{if(typeof c==='number')return c;let i=c.length-1;for(const t of TONE)if(l<=t)i--;return c[max(0,i)]};
const dkm=new Map();[...SK,...HR,...CL,PT,NV,BT,ST].forEach(r=>r.forEach((c,i)=>i&&dkm.set(c,r[i-1])));
const spl=(p,cl,n=6)=>{const o=[],N=p.length,q=i=>cl?p[(i+N)%N]:p[clamp(i,0,N-1)];for(let i=0;i<(cl?N:N-1);i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);for(let j=0;j<n;j++){const t=j/n,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);o.push([f(0),f(1)])}}if(!cl)o.push(p[N-1]);return o};
class S{
 constructor(w,h,ox,oy,fl){this.w=w;this.h=h;this.ox=this.ax=ox;this.oy=this.ay=oy;this.fl=fl;this.b=new Uint32Array(w*h);this.bb=[1e9,1e9,-1,-1];this.pool=[]}
 hit(x,y){const q=this.bb;if(x<q[0])q[0]=x;if(x>q[2])q[2]=x;if(y<q[1])q[1]=y;if(y>q[3])q[3]=y}
 at(x,y,f){this.ox+=x=round(x);this.oy+=y=round(y);f(this);this.ox-=x;this.oy-=y}
 lt(x,y){return(this.fl?x:-x)*.62-y*.78}
 p(x,y,c){x=floor(x+.01)+this.ox;y=floor(y+.01)+this.oy;if(x>=0&&y>=0&&x<this.w&&y<this.h&&c){this.b[y*this.w+x]=c;this.hit(x,y)}}
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)}
 rows(x,y,a,m){a.forEach((r,j)=>[...r].forEach((k,i)=>m[k]&&this.p(x+i,y+j,m[k])))}
 get(x,y){return this.b[(floor(y)+this.oy)*this.w+floor(x)+this.ox]}
 scan(a,b,c,d,f){const x0=max(0,floor(a+this.ox)),x1=min(this.w-1,Math.ceil(c+this.ox)),y0=max(0,floor(b+this.oy)),y1=min(this.h-1,Math.ceil(d+this.oy));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=f(x+.5-this.ox,y+.5-this.oy);if(k){this.b[y*this.w+x]=k;this.hit(x,y)}}}
 ell(x,y,rx,ry,c,o={}){this.scan(x-rx,y-ry,x+rx,y+ry,(u,v)=>{const a=(u-x)/rx,b=(v-y)/ry;if(a*a+b*b>1||o.clip&&!o.clip(u-x,v-y))return 0;return typeof c==='function'?c(a,b,u,v):tone(c,this.lt(a,b)+(o.b||0))})}
 // tapered stroke; r = radius or function of s; c = colour, ramp or (s,lateral -1..1,u,v)=>colour
 tube(p,r,c,b=0){const rf=typeof r==='function'?r:s=>lerp(r[0],r[1],s);while(p.length<6)p=p.flatMap((q,i)=>i?[mixp(p[i-1],q,.5),q]:[q]);const N=p.length-1,Q=[],fn=typeof c==='function';let M=0;
  for(let i=0;i<=N;i++)M=max(M,rf(i/N));for(let i=0;i<N;i++){const ax=p[i][0],ay=p[i][1],dx=p[i+1][0]-ax,dy=p[i+1][1]-ay,r0=rf(i/N)||.01,r1=rf((i+1)/N)||.01;Q.push([ax,ay,dx,dy,1/(dx*dx+dy*dy||1e-6),r0,r1-r0,max(r0,r1)])}
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
  this.scan(min(...xs)-M,min(...ys)-M,max(...xs)+M,max(...ys)+M,(u,v)=>{let B=1,I=-1,T=0;for(let i=0;i<N;i++){const q=Q[i],a=u-q[0],e=v-q[1],m=q[7];if((a<-m&&a-q[2]<-m)||(a>m&&a-q[2]>m)||(e<-m&&e-q[3]<-m)||(e>m&&e-q[3]>m))continue;let t=(a*q[2]+e*q[3])*q[4];t=t<0?0:t>1?1:t;const x=a-q[2]*t,y=e-q[3]*t,R=q[5]+q[6]*t,d=(x*x+y*y)/(R*R);if(d<B){B=d;I=i;T=t}}
   if(I<0)return 0;const q=Q[I],R=q[5]+q[6]*T,nx=(u-q[0]-q[2]*T)/R,ny=(v-q[1]-q[3]*T)/R,L=this.lt(nx,ny);return fn?c((I+T)/N,sign(q[2]*ny-q[3]*nx)*sqrt(B),u,v,L):tone(c,L+b)})}
 // polygon; c = colour, ramp (lit like a cylinder) or (u,v,lateral -1..1,down 0..1)=>colour
 poly(p,c,b=0){const ys=p.map(q=>q[1]),y0=min(...ys),y1=max(...ys);for(let y=floor(y0);y<=y1;y++){const v=y+.5,xs=[];p.forEach((a,i)=>{const q=p[(i+1)%p.length];if(a[1]<=v!==q[1]<=v)xs.push(a[0]+(v-a[1])*(q[0]-a[0])/(q[1]-a[1]))});xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.ceil(xs[i]-.5);x+.5<xs[i+1];x++){const u=x+.5,k=(u-xs[i])/(xs[i+1]-xs[i]||1)*2-1,m=(v-y0)/(y1-y0||1);this.p(x,y,typeof c==='function'?c(u,v,k,m):tone(c,this.lt(k,m*1.4-.8)+b))}}}
 ln(x0,y0,x1,y1,c){const n=max(abs(x1-x0),abs(y1-y0),1);for(let i=0;i<=n;i++)this.p(round(lerp(x0,x1,i/n)),round(lerp(y0,y1,i/n)),c)}
 // separate layer with a crease line where it overlaps what is already there; sh = also cast a small shadow below
 part(f,ol,sh=0){const k=this.b,kb=this.bb,n=this.pool.pop()||new Uint32Array(k.length),w=this.w,h=this.h,q=this.bb=[1e9,1e9,-1,-1];this.b=n;f(this);this.b=k;this.bb=kb;if(q[2]<0){this.pool.push(n);return}
  const x0=max(0,q[0]-1),x1=min(w-1,q[2]+1),y0=max(0,q[1]-1),y1=min(h-1,q[3]+1),d=this.fl?1:-1;
  if(sh)for(let y=y0;y<=min(h-1,q[3]+sh);y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(!n[i]&&k[i]&&y>=sh&&n[i-w*sh+d])k[i]=dkm.get(k[i])||k[i]}
  if(ol)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(!n[i]&&k[i]&&(n[i-1]||n[i+1]||n[i-w]||n[i+w]))k[i]=ol}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;if(n[i]){k[i]=n[i];n[i]=0}}this.hit(x0,y0);this.hit(x1,y1);this.pool.push(n)}
 // crop to what was painted and find the outline; the rim light is added later, so one baked frame serves every place
 raw(){const{b,w}=this,q=this.bb,x0=max(0,q[0]-1),y0=max(0,q[1]-1),x1=min(w-1,q[2]+1),y1=min(this.h-1,q[3]+1),W2=max(1,x1-x0+1),H2=max(1,y1-y0+1),o=new Uint32Array(W2*H2),e=[];for(let y=0;y<H2;y++)o.set(b.subarray((y+y0)*w+x0,(y+y0)*w+x0+W2),y*W2);
  for(let y=0,i=0;y<H2;y++)for(let x=0;x<W2;x++,i++)if(!o[i]){const u=y&&o[i-W2],d=o[i+W2],a=x&&o[i-1]||x<W2-1&&o[i+1]||u||d;if(a)e.push(i,mix(a,INK,d&&!u?.66:.82))}
  return{b:o,w:W2,h:H2,e,fl:this.fl,dx:this.fl?this.ax-1-x1:x0-this.ax,dy:y0-this.ay,px:W2*H2}}
 done(rim){return finish(this.raw(),rim)}
}
const finish=(r,rim)=>{const{w,h,e,fl}=r,q=r.b,b=q.slice();
 if(rim){const c=U(rim.c||rim),d=rim.dir||1,D=fl?-d:d;for(let i=0;i<b.length;i++)if(q[i]){const T=!q[i-w],F=!q[i+D*2];if(!q[i+D]||T&&F)b[i]=mix(q[i],c,.72);else if(T||F)b[i]=mix(q[i],c,.3)}}
 for(let i=0;i<e.length;i+=2)b[e[i]]=e[i+1];if(fl)for(let y=0;y<h;y++)b.subarray(y*w,y*w+w).reverse();
 const c=mk(w,h),x=ctx(c),d=x.createImageData(w,h);new Uint32Array(d.data.buffer).set(b);x.putImageData(d,0,0);c.dx=r.dx;c.dy=r.dy;c.px=w*h;return c};
const blit=(g,c,x,y)=>g.drawImage(c,round(x)+c.dx,round(y)+c.dy);
const sign=Math.sign,cache=new Map();
let room=0;const bake=(k,f)=>{let c=cache.get(k);if(!c){c=f();room+=c.px||0;cache.set(k,c);if(room>3e7)for(const[n,o]of cache){if(room<2.4e7)break;if(o.px){room-=o.px;cache.delete(n)}}}return c};
const rk=r=>r?(r.c||r)+(r.dir||1):'',skin=(k,rim,f)=>rim?bake(k+'|'+rk(rim),()=>finish(bake(k,f),rim)):bake(k+'|',()=>finish(bake(k,f)));
const ik=(a,b,l1,l2,s)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=max(.01,hypot(dx,dy)),D=min(d,l1+l2-.01),k=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-k*k))*s;return[a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]};

/* ---------- options ---------- */
const OPT={hair:['Wild','Long','Bob','Topknot','Braid','Curls'],hairC:['Chestnut','Blueblack','Honey','Ember','Silver','Seaglass','Plum','Black'],skin:['Fair','Warm brown','Deep','Olive','Pale','Tan','Brown','Dark'],coat:['Short coat','Long coat','Poncho','Patched vest'],coatC:['Rust','Teal','Plum','Mustard','Navy','Moss','Cream','Charcoal'],scarfC:['Rust','Teal','Plum','Mustard','Navy','Moss','Cream','Charcoal'],acc:['None','Gold clasp','Goggles','Feather','Button pin','Paper flower']};
const DEF={rowan:{hair:5,hairC:0,skin:0,coat:0,coatC:0,scarfC:1,acc:0},wren:{hair:1,hairC:1,skin:1,coat:1,coatC:1,scarfC:3,acc:1}};
const WHO=w=>w==='rowan'?w:'wren';
const kit=(who,look)=>{const l={...DEF[who],...look};return{l,k:Object.values(l).join(''),h:HR[l.hairC%8],sk:SK[l.skin%8],ct:CL[l.coatC%8],sc:CL[l.scarfC%8],pt:who==='rowan'?PT:NV,H:who==='rowan'}};
/* ---------- play-size heroes: key poses ---------- */
const HP=PI/2,LOOP={idle:[24,10],walk:[12,15],run:[8,16],attack:[18,15],throw:[18,15],pull:[18,15],hurt:[12,12],kneel:[24,10],sit:[24,10],reach:[24,10],cheer:[12,15]};
const mrg=(a,b,k)=>{const o={};for(const n in a){const x=a[n],y=b[n]===undefined?x:b[n];o[n]=typeof x==='number'?lerp(x,y,k):Array.isArray(x)?x.map((v,i)=>lerp(v,y[i],k)):k<.5?x:y}return o};
const kf=(p,B,ks)=>{ks=ks.map(([t,o])=>[t,{...B,...o}]);if(ks[ks.length-1][0]<1)ks.push([1,ks[0][1]]);let i=0;while(i<ks.length-2&&p>=ks[i+1][0])i++;return mrg(ks[i][1],ks[i+1][1],ease(seg(p,ks[i][0],ks[i+1][0])))};
// a = far arm/leg (side) or screen-left; b = near or screen-right. aa/ab blade angles, n = needle [x,y,angle]
const base=(H,d)=>d==='side'?{hip:[-.4,-10],ch:[0,-18.4],hd:[1,-26],fa:[2.6,0],fb:[-2.4,0],ta:0,tb:0,ha:H?[5,-11]:[9.6,-14.6],hb:H?[-3.4,-10]:[-1,-10.4],aa:.9,ab:2.5,n:[10.4,-19,-HP],w:1,e:'o',m:0}
 :{hip:[0,-10],ch:[0,-18.4],hd:[0,-26],fa:[-3,0],fb:[3,0],ta:0,tb:0,ha:H?[-6.4,-10.4]:d==='up'?[-8.6,-14]:[-5.8,-10],hb:H?[6.4,-10.4]:d==='up'?[5.8,-10]:[8.6,-14],aa:2.1,ab:1.04,n:[d==='up'?-10:10,-18,-HP],w:1,e:'o',m:0};
const step=(p,A,L,st=.5)=>{p=((p%1)+1)%1;if(p<st)return[lerp(A,-A,p/st),0,0];const q=(p-st)/(1-st);return[lerp(-A,A,ease(q)),-L*sin(PI*q),q<.55?1:0]};
const add=(a,x,y)=>[a[0]+x,a[1]+y];
function pose(who,name,d,p){
 const H=who==='rowan',B=base(H,d),S1=d==='side',q={...B},w=sin(p*TAU),c=cos(p*TAU),up=d==='up',th=H?(d==='down'?'hb':'ha'):(d==='down'?'ha':'hb');let r=q;
 if(name==='idle'){const b=-.5*c;r={...q,ch:add(q.ch,.3*w,b+.5),hd:add(q.hd,.5*sin(p*TAU-.6),-.6*cos(p*TAU-.8)+.4),hip:add(q.hip,.4*w,0),ha:add(q.ha,0,b*1.1),hb:add(q.hb,0,-.5*cos(p*TAU-.5)*1.3),aa:q.aa+.07*w,ab:q.ab-.07*w}}
 else if(name==='walk'||name==='run'){const run=name==='run',A=run?8:5.2,L=run?6:3.2,st=run?.36:.52,bob=run?-1.6*abs(sin(p*TAU+.5))+.6:.8*cos(p*TAU*2+.4),ln=run?3.4:.8;
  if(S1){const[x1,y1,t1]=step(p,A,L,st),[x2,y2,t2]=step(p+.5,A,L,st);r={...q,fb:[x1,y1+(run&&bob<-.6&&!y1?-1:0)],tb:t1,fa:[x2,y2+(run&&bob<-.6&&!y2?-1:0)],ta:t2,hip:[-.6,-9.7+bob],ch:[ln*.7,-18.2+bob*1.15],hd:[ln+1.2,-25.8+bob*1.1+.3*w],
    hb:run?(H?[-7.5+1.5*c,-13+bob+w]:[ln-6*c-1,-13+bob-abs(c)*1.5]):[-5*c+.6,-10.6+bob-abs(c)],ha:run?(H?[-6-1.5*c,-15.5+bob-w]:[5+2*c,-12.5+bob]):(H?[5*c+1,-10.6+bob-abs(c)]:[6+1.6*c,-13+bob]),
    aa:H?(run?2.95-.12*w:1.9-.45*c):0,ab:H?(run?2.8+.12*w:2.1+.45*c):0};if(!H)r.n=run?[r.ha[0]-1,r.ha[1],-.16+.04*w]:[r.ha[0]+.2,r.ha[1]-5,-1.36+.05*c]}
  else{const f=(k)=>{k=((k%1)+1)%1;if(k<st)return[lerp(run?2.4:1.5,run?-1.5:-.8,k/st)*(up?-1:1)-(up?1:0),0];const v=(k-st)/(1-st);return[lerp(run?-1.5:-.8,run?2.4:1.5,v)*(up?-1:1)-L*.95*sin(PI*v)-(up?1:0),1]},[y1,t1]=f(p),[y2,t2]=f(p+.5),sx=(run?.9:.7)*sin(p*TAU+.4);
   r={...q,fb:[2.7,y1],fa:[-2.7,y2],tb:t1,ta:t2,hip:[sx,-9.8+bob],ch:[-sx*.5,-18.2+bob*1.1+(run&&!up?.8:0)],hd:[-sx*.3,-25.8+bob*1.1+(run?(up?.4:1.4):0)],ha:H&&run?[-9-w*.5,-14+bob]:[-6.8,-10.8+bob+(run?3.4:1.9)*c-(run?2:0)],hb:H&&run?[9-w*.5,-14+bob]:[6.8,-10.8+bob-(run?3.4:1.9)*c-(run?2:0)],aa:run?(up?2.3:3.6):2-.2*c,ab:run?(up?.84:-.46):1.14-.2*c};
   if(!H){const k=up?'ha':'hb',s=up?-1:1;r[k]=[9*s,-13.5+bob+.6*c*s];r.n=[r[k][0]+(run?0:s),r[k][1]-4,run?-HP+s*.75:-HP+s*.12]}}}
 else if(name==='attack'&&H&&S1)r=kf(p,q,[[0,{}],[.2,{hip:[-3,-8.6],ch:[-4,-16.4],hd:[-3.4,-24],fa:[4,0],fb:[-6,0],hb:[-11,-21],ha:[-7,-13],ab:-2.3,aa:-2.9}],[.32,{hip:[4,-8.8],ch:[6,-16.6],hd:[8,-23.6],fa:[9,0],fb:[-6,0],tb:1,hb:[15,-11],ha:[-1,-15],ab:.6,aa:-2.6,m:1}],[.4,{hip:[4.4,-8.8],ch:[6,-16.8],hd:[8,-23.8],fa:[9,0],fb:[-6,0],tb:1,hb:[12,-8.5],ha:[0,-20],ab:1.5,aa:-2.1,m:1}],[.52,{hip:[5,-8.6],ch:[7.4,-16.4],hd:[9.6,-23.2],fa:[10,0],fb:[-6,0],tb:1,hb:[3,-9],ha:[16.4,-15],ab:2.5,aa:.15,m:1}],[.68,{hip:[4.6,-8.8],ch:[6.8,-16.6],hd:[8.8,-23.6],fa:[10,0],fb:[-6,0],tb:1,hb:[2,-9.4],ha:[15,-11],ab:2.6,aa:.6}]]);
 else if(name==='attack'&&H){const s=up?-1:1;r=kf(p,q,[[0,{}],[.2,{hip:[-1,-8.8],ch:[-2,-16.8-s],hd:[-1.4,-24.6-s],hb:[6,-25],ha:[-10,-14],ab:-1,aa:2.6}],[.32,{hip:[0,-9+s],ch:[1,-16.5+s*1.6],hd:[1,-24+s*2.2],fa:[-4,s*1.6],fb:[4,-s*.6],hb:up?[-3,-24]:[-3,-7],ha:[-10,-14],ab:up?-2.2:2.2,aa:3,m:1}],[.52,{hip:[0,-9+s],ch:[-1,-16.5+s*1.6],hd:[-1,-24+s*2.2],fa:[-4,-s*.6],fb:[4,s*1.6],ha:up?[4,-24]:[4,-6],hb:[9,-13],aa:up?-.9:.9,ab:.2,m:1}],[.68,{hip:[0,-9+s],ch:[-1,-16.5+s*1.4],hd:[-1,-24+s*2],fa:[-4,-s*.6],fb:[4,s*1.6],ha:up?[4,-22]:[4,-7],hb:[9,-12],aa:up?-.7:.7,ab:.4}]])}
 else if(name==='attack'&&S1)r=kf(p,q,[[0,{}],[.22,{hip:[-4,-8.6],ch:[-5,-16.8],hd:[-3.6,-24.4],fa:[4,0],fb:[-7,0],hb:[-12,-17],ha:[1.5,-17.4],n:[-7,-17.2,-.04]}],[.32,{hip:[5,-8.4],ch:[7,-16.4],hd:[9,-23.6],fa:[11,0],fb:[-7,0],tb:1,hb:[9,-15.4],ha:[16,-16],n:[19,-15.6,0],m:1}],[.55,{hip:[5.4,-8.4],ch:[7.4,-16.4],hd:[9.2,-23.6],fa:[11,0],fb:[-7,0],tb:1,hb:[9.6,-15.4],ha:[16.4,-16],n:[20,-15.6,0]}],[.75,{hip:[1,-9.4],ch:[1,-17.6],hd:[2,-25.2],fa:[6,0],fb:[-4,0],hb:[-2,-13],ha:[9,-15],n:[5,-14.4,-.3]}]]);
 else if(name==='attack'){const s=up?-1:1,o=up?'hb':'ha';r=kf(p,q,[[0,{}],[.22,{hip:[0,-9-s],ch:[0,-17.4-s*1.4],hd:[0,-25-s*1.4],ha:[-5,-15],hb:[5,-19],n:[1,-17-s*7,s*HP]}],[.32,{hip:[0,-9+s*1.4],ch:[0,-16.8+s*2],hd:[0,-24.4+s*2.6],fa:[-4,s*2],fb:[4,-s],ha:[-3,up?-22:-8],hb:[3,up?-25:-5],n:[0,up?-29:-1,s*HP],m:1}],[.6,{hip:[0,-9+s*1.4],ch:[0,-16.8+s*2],hd:[0,-24.4+s*2.6],fa:[-4,s*2],fb:[4,-s],ha:[-3,up?-22:-8],hb:[3,up?-25:-5],n:[0,up?-29:-1,s*HP]}]])}
 else if(name==='throw'){const k=S1||!up?'hb':'hb',f=S1?1:0,s=up?-1:1;r=S1?kf(p,q,[[0,{}],[.24,{hip:[-3,-9.2],ch:[-4.4,-17.6],hd:[-3.4,-25.2],fa:[5,-2],fb:[-5,0],hb:[-12,-22],ha:[6,-19],ab:-2.2,aa:.5,n:[-10,-23,-.28]}],[.34,{hip:[4,-9],ch:[6,-17],hd:[8,-24.4],fa:[8,0],fb:[-6,-1],tb:1,hb:[15,-18],ha:[-2,-13],ab:.1,aa:2.4,n:[26,-19,-.05],m:1}],[.56,{hip:[4.6,-8.8],ch:[7,-16.4],hd:[9,-23.6],fa:[8.6,0],fb:[-6,-1],tb:1,hb:[13,-10],ha:[-3,-12],ab:.9,aa:2.5,n:[90,-14,.05]}],[.8,{n:[90,-14,.05]}]])
   :kf(p,q,[[0,{}],[.24,{ch:[0,-17.8-s],hd:[0,-25.4-s],hb:[8,-26],ha:[-6,-16],ab:-1.2,n:[8,-27,s*HP]}],[.34,{ch:[0,-17+s*2],hd:[0,-24.6+s*2],fb:[3.4,s*2],hb:up?[4,-26]:[3,-8],ha:[-8,-14],ab:s*HP,n:[3,up?-36:6,s*HP],m:1}],[.56,{ch:[0,-17+s*2],hd:[0,-24.6+s*2],fb:[3.4,s*2],hb:up?[4,-22]:[1,-7],ha:[-8,-13],ab:s*HP,n:[3,up?-90:70,s*HP]}],[.8,{n:[3,up?-90:70,s*HP]}]]);r.gone=p>.36&&p<.86;r.fly=p>.33&&p<.56?seg(p,.33,.56):0}
 else if(name==='pull'){const P0=S1?{hip:[-4,-8.6],ch:[-6,-16],hd:[-6,-23.6],fa:[4,0],fb:[-4.5,0],ha:[4,-15],hb:[1,-13.6]}:{hip:[0,-9],ch:[0,-16.6],hd:[0,-24.4],fa:[-4.4,0],fb:[4.4,0],ha:[-1.5,up?-18:-9.5],hb:[1.5,up?-15:-12]};
   const P1=S1?{hip:[-6.4,-7.8],ch:[-10,-14.6],hd:[-11,-22],fa:[4,0],fb:[-6,0],ha:[-1,-15],hb:[-4,-13.6],e:'x',m:1}:{hip:[0,-8.2-(up?-1:1)],ch:[0,-15.4-(up?-1:1)],hd:[0,-23-(up?-1.4:1.4)],fa:[-4.8,0],fb:[4.8,0],ha:[-2,-13],hb:[2,-14],e:'x',m:1};r=kf(p,{...q,...P0,w:0},[[0,{}],[.32,P1],[.5,P1],[.75,{}]]);r.w=0}
 else if(name==='hurt')r=S1?kf(p,q,[[0,{hip:[-3,-9.4],ch:[-6,-17.4],hd:[-8.6,-24.6],fa:[4,-2.4],fb:[-3,0],ha:[6,-21],hb:[2,-23],aa:-.6,ab:-1,n:[8,-19,-1.1],e:'x',m:1}],[.35,{hip:[-5,-8.6],ch:[-6.6,-16.4],hd:[-7.6,-23.8],fa:[1,0],fb:[-7,0],ha:[3,-14],hb:[-4,-14],e:'x'}],[.7,{hip:[-3,-9],ch:[-3,-16.4],hd:[-1,-23.4],fa:[1,0],fb:[-5,0],ha:[3,-9.6],hb:[-4,-9],e:'c'}]]):kf(p,q,[[0,{hip:[0,-9.6],ch:[1,-17.6],hd:[2.4,-25],fa:[-4,-1.6],fb:[3,0],ha:[-10,-22],hb:[10,-22],aa:-2,ab:-1.1,e:'x',m:1}],[.35,{ch:[0,-16.8],hd:[1,-24],ha:[-6,-15],hb:[7,-14],e:'x'}],[.7,{hip:[0,-9],ch:[0,-16.4],hd:[-.6,-23],e:'c'}]]);
 else if(name==='kneel'){const b=-.5*c;r=S1?{...q,hip:[-2,-5.6],ch:[1,-13.4+b],hd:[3.6,-20.4+b*1.3],fa:[4,0],fb:[-7,0],tb:1,kn:1,ha:H?[6,-7+b]:[8.4,-13+b*.5],hb:[4,-6.8+b],aa:1.1,ab:2.8,e:'c'}:{...q,hip:[0,-5.8],ch:[0,-13.6+b],hd:[0,-20.4+b*1.3],fa:[-3.4,0],fb:[4,up?0:-1],kn:1,ha:H?[-6,-5+b]:up?[-9.5,-11]:[-4,-7+b],hb:H?[6,-6+b]:up?[4,-7+b]:[9.5,-11],e:'c'}}
 else if(name==='sit'){const b=-.4*c,k=.5*w;r=S1?{...q,hip:[-3,-2.4],ch:[-3.6,-10.8+b],hd:[-2.6,-18.4+b*1.2+.2*w],fa:[7.6,0],fb:[6.4,0],sit:1,ha:[3.6,-7+b],hb:[2,-6.6+b],w:0,e:q.e}:{...q,hip:[0,-2.6],ch:[0,-11+b],hd:[k*.5,-18.6+b*1.2],fa:[-3.4,up?-1:2.4],fb:[3.4,up?-1:2.4],sit:1,ha:[-3.6,-5+b],hb:[3.6,-5+b],w:0};r.w=0}
 else if(name==='reach'){const b=.5*w;r=S1?{...q,hip:[1.4,-10],ch:[3,-18+b*.5],hd:[4.6,-25.4+b*.5],fa:[4.6,0],fb:[-4,-.6],tb:1,ha:H?[14,-20+b]:[-2,-12],hb:H?[-4,-13]:[14.4,-20+b],ab:2.7,w:H?1:0,n:[-6,-13,-1.2]}:{...q,hd:add(q.hd,0,up?-.6:.6),[th]:[th==='ha'?-5:5,up?-29+b:-17+b],m:0};if(!S1&&!up)r[th]=[th==='ha'?-6:6,-14.5+b];r.rc=th;r.oneW=1}
 else if(name==='cheer'){const j=max(0,sin(p*TAU*1)),k=j*5;r={...q,hip:add(q.hip,0,-k+(j?0:.8)),ch:add(q.ch,0,-k+(j?0:1.2)),hd:add(q.hd,0,-k*1.05+(j?-.4:1.6)),fa:add(q.fa,j,-k*.9),fb:add(q.fb,-j,-k*.75),ta:j>.4?1:0,ha:S1?[8.4,-25-k]:[-10.4,-24.6-k+w],hb:S1?[-5,-26-k]:[10.4,-24.6-k-w],aa:-1.2,ab:-1.9,w:H?1:1,e:'h',m:1,n:S1?[9,-29-k,-1.35]:[(up?-10.6:10.6),-29-k,-HP+(up?-.15:.15)]};if(!S1){r.aa=-1.95;r.ab=-1.2}}
 return{...r,th}
}
// Follow-through: cloth and hair are little chains, simulated against the pose loop until periodic, then stored per frame.
const WIND={idle:[.5,0],walk:[1,0],run:[3.6,-.5],attack:[.5,0],throw:[.5,0],pull:[.4,0],hurt:[.4,0],kneel:[.45,0],sit:[.6,0],reach:[1,-.1],cheer:[.4,0]};
const sim=(who,name,d)=>bake('sim'+who+name+d,()=>{
 const[N]=LOOP[name],H=who==='rowan',w=WIND[name],mv=name==='run'?1:name==='walk'?.4:0;
 const defs={sa:[6,3.1,1,q=>add(q.ch,d==='side'?-2.6:d==='down'?3.4:2.6,-1.4)],sb:[5,2.8,.8,q=>add(q.ch,d==='side'?-3:d==='down'?2.6:.8,-.8)],hr:[7,2.9,.42,q=>add(q.hd,d==='side'?-1.8:0,-3)],ct:[4,2.5,.35,q=>add(q.hip,d==='side'?-2.6:0,.4)]};
 const st={},out=[];for(const k in defs){const a=defs[k][3](pose(who,name,d,0));st[k]=Array.from({length:defs[k][0]},(_,i)=>[a[0]-(d==='side'?i:0),a[1]+i*2,a[0]-(d==='side'?i:0),a[1]+i*2])}
 for(let f=0;f<N*5;f++){const p=(f%N)/N,q=pose(who,name,d,p);for(const k in defs){const[n,L,wk,an]=defs[k],c=st[k],a=an(q);
   for(let s=0;s<3;s++){const g=sin(TAU*p+(k==='sb'?1:0))*.35+sin(TAU*2*p+2)*.2,side=d==='side'?-1:1;for(let i=1;i<n;i++){const o=c[i],vx=(o[0]-o[2])*.84,vy=(o[1]-o[3])*.84,fl=sin(TAU*(mv?2:1)*p-i*1.1+(k==='sb'?1.6:0))*(mv?.55:.3)*w[0]**.5;o[2]=o[0];o[3]=o[1];const kx=d==='side'?w[0]:w[0]*(mv?.35:1);
     o[0]+=vx+.13*side*wk*(kx+g*w[0]);o[1]+=vy+.13*(1+(d==='side'?w[1]*wk+fl*wk*1.6:mv*(d==='down'?-1.35:.6)*wk+fl*wk*.8))}
    for(let r=0;r<5;r++){c[0][0]=a[0];c[0][1]=a[1];for(let i=1;i<n;i++){const A=c[i-1],Z=c[i],dx=Z[0]-A[0],dy=Z[1]-A[1],D=hypot(dx,dy)||.01,e=(D-L)/D*(i===1?1:.5);Z[0]-=dx*e;Z[1]-=dy*e;if(i>1){A[0]+=dx*e;A[1]+=dy*e}}for(let i=1;i<n;i++)c[i][1]=min(c[i][1],-1)}}}
  if(f>=N*4)out.push(Object.fromEntries(Object.keys(st).map(k=>[k,st[k].map(z=>[z[0],z[1]])])))}
 return out});
/* ---------- play-size parts ---------- */
const boot=(s,x,y,t,d,r)=>{const m={1:r[1],2:r[2],3:r[3],4:r[4]};x=round(x);y=round(y);if(d==='side')t>.5?s.rows(x-3,y-4,['342..','2332.','.2233','..122'],m):s.rows(x-2,y-4,['343..','2332.','23343','11111'],m);else if(t>.5&&d==='up')s.rows(x-2,y-3,['3432','2222','1111'],m);else s.rows(x-2,y-4,d==='up'?['3432','2332','2322','1111']:['3432','2332','3443','1221'],m)};
const leg=(s,h,f,t,d,r,b,bend)=>{const an=[f[0]-(d==='side'?.3:0),f[1]-2.6],k=ik(h,an,4.4,4.6,bend);s.tube([h,k,an],[2.3,1.7],r);boot(s,f[0],f[1],t,d,b)};
const arm=(s,a,h,r,sk,bend,cu)=>{const k=ik(a,h,4.6,4.9,bend);s.tube([a,k,h],[1.8,1.55],r);if(cu)s.tube([mixp(k,h,.72),mixp(k,h,.95)],[2,2],cu);const x=floor(h[0]),y=floor(h[1]);s.rows(x-1,y-1,['.34','234','.23'].map(v=>s.fl?[...v].reverse().join(''):v),{2:sk[1],3:sk[2],4:sk[3]})};
const mixp=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];
const blade=(s,x,y,a,L=13)=>{const c=cos(a),n=sin(a),at=(i,j)=>[x+c*i-n*j,y+n*i+c*j];s.part(s=>{s.ell(...at(-3,0),2.3,2.3,(u,v)=>u*u+v*v<.22?0:v<0?GD[3]:GD[2]);s.tube([at(-1,0),at(2.4,0)],[1.1,1.1],GD[2]);s.poly([at(2,-1.7),at(L*.75,-1.5),at(L+1,.8),at(2,1.5)],ST[3]);s.poly([at(2,.2),at(L*.8,.3),at(L+1,.8),at(2,1.7)],ST[2]);const e=at(L*.7,-1),f=at(3,-1);s.ln(f[0],f[1],e[0],e[1],ST[4])},INK)};
const needle=(s,n,L=38)=>{const[x,y,a]=n,c=cos(a),m=sin(a),at=(i,j)=>[x+c*i-m*j,y+m*i+c*j],h=L/2;s.part(s=>{s.poly([at(-h,-1.2),at(-h+3,-1.5),at(h-9,-1.1),at(h,0),at(h-9,1.1),at(-h+3,1.5),at(-h,1.2)],ST[2]);let p=at(-h+2,-.6),q=at(h-6,-.5);s.ln(p[0],p[1],q[0],q[1],ST[4]);p=at(-h+2,0);q=at(-h+6,0);s.ln(p[0],p[1],q[0],q[1],INK);p=at(h-3,0);s.p(p[0],p[1],WHT)},INK);const e=at(-h+5,0);for(let i=0;i<4;i++)s.p(e[0]-m*(i-1.5)*1.01+c*(i%2),e[1]+c*(i-1.5)+m*(i%2),U(P.red[i%2?3:2]))};
const arc=(s,x,y,a0,a1,r,w,k,cs)=>s.scan(x-r,y-r,x+r,y+r,(u,v)=>{const D=hypot(u-x,(v-y)*1.15);if(D>r)return 0;let a=atan2((v-y)*1.15,u-x);while(a<min(a0,a1))a+=TAU;const t=(a-a0)/(a1-a0);if(t<k||t>1)return 0;const T=(t-k)/(1-k);if(D<r-w*T*sin(PI*min(1,T*.8+.1)))return 0;return D>r-1&&T>.4?WHT:D>r-3&&T>.25?cs[5]:T>.3?cs[4]:cs[3]});
// long-hair sheet: strands by lateral position, one soft sheen band
const strand=(h,w,s0=.16,s1=.3)=>(s,k,u,v)=>{const q=floor(k*w+40),n=hash(q,7);let i=k>.62?1:k<-.8?2:n<.3?1:2;const z=s+hash(q,3)*.07;if(z>s0&&z<s1)i=k>.5?2:n<.3?3:abs(k+.25)<.42?5:4;else if(z>s1&&z<s1+.1||n>.78&&s<.85)i=min(3,i+1);if(s>.9)i=max(1,i-1);return h[i]};
const ends=(s,c,h,w)=>{const a=c[c.length-2],b=c[c.length-1],D=max(1,hypot(b[0]-a[0],b[1]-a[1])/2.6),dx=(b[0]-a[0])/D,dy=(b[1]-a[1])/D;for(const[o,l]of[[-w,1.1],[0,1.7],[w,.8]])s.tube([[b[0]+o*.6-dx*.6,b[1]-dy*.6],[b[0]+o*.75+dx*l,b[1]+dy*l]],[w*.62,.4],h[2])};
const spikes=(s,l,h,g,b=0,ol)=>l.forEach(([x,y,X,Y,r],i)=>{const m=[(x+X)/2+(g[0])*.2,(y+Y)/2-.8],T=[X+g[0]*(i%3?1:.7),Y+g[1]*.6];s.part(s=>s.tube([[x,y],m,T],[r||2.7,.35],h,b),ol)});
const cap=(s,h,d,o={})=>s.ell(o.x||0,o.y||-.8,o.rx||6.9,o.ry||6.5,h,{clip:o.c||(d==='down'?(u,v)=>v<-2.6||abs(u)>5&&v<2:d==='up'?(u,v)=>v<5.4:(u,v)=>v<-2.6||u<-1.4&&v<3.6)});
const COIL=[['.4554.','453333','431123','432213','343312','.2322.'],['.455.','43123','41332','33212','.232.'],['.45.','4313','3132','.23.'],['.45','4.3','3..']];
// hair styles: f(s,d,h,k,front) with (0,0) = head centre; k.g = lag vector, k.c = hair chain relative to the head
const HS=[
 (s,d,h,k,f)=>{const g=k.g; // wild
  if(d==='down'){if(!f)spikes(s,[[-4,0,-8.8,4,3.2],[4,0,9,4.4,3.2],[-4,-2,-12,-3.4,3.1],[4,-2,12.4,-2,3],[3.4,-4,11,-10,3.3],[-3,-5,-8.6,-11.6,3.3],[1.6,-5,4.4,-14.6,3.2],[-1,-5,-2,-14,3.2]],h,g,-.2,h[1]);
   else{cap(s,h,d,{c:(u,v)=>v<-3||abs(u)>5.4&&v<.5});spikes(s,[[4.6,-4,7,2.4,2.3],[-4.6,-4,-6.8,2.6,2.3],[2.4,-6,5.4,-2,2.9],[-3,-6,-4.6,-1.4,2.8],[0,-6.6,1.4,-.4,2.9]],h,[g[0]*.25,0],-.14,h[1]);s.rows(-4,-7,['..554','5554.','44...'],{4:h[4],5:h[5]})}}
  else if(d==='up'){if(f){spikes(s,[[-4,0,-9,4.4,3.2],[4,0,9,4,3.2],[-4,-2,-12.4,-2,3],[4,-2,12,-3.4,3.1],[-3.4,-4,-11,-10,3.3],[3,-5,8.6,-11.6,3.3],[-1.6,-5,-4.4,-14.6,3.2],[1,-5,2,-14,3.2]],h,g,-.2,h[1]);cap(s,h,d,{ry:6.2});spikes(s,[[-3.4,0,-4.6,7.4,3],[3.4,0,4.6,7.4,3],[0,0,.4,8.6,3.1],[-2.6,-5,-5.4,2,2.8],[2.4,-5,3.4,2.4,2.8]],h,[g[0]*.4,0],.05,h[1]);s.rows(-4,-6,['.555','5544','4..4'],{4:h[4],5:h[5]})}}
  else if(!f)spikes(s,[[-3,1,-8.6,5.6,3.3],[-3,-1,-13,0,3.2],[-3,-4,-12,-7.4,3.4],[-1.6,-5,-7,-13.4,3.3],[1,-5,-.6,-15,3.2]],h,g,-.2,h[1]);
  else{cap(s,h,d,{c:(u,v)=>v<-3.2||u<-2&&v<2.6});spikes(s,[[2.6,-5,5.6,-12.6,3],[-3.4,-1,-5,5.6,2.6],[-1,-4,-1.6,2.8,2.7],[2,-5.6,2.6,-.6,2.8],[3.4,-5.4,8.4,-2.4,2.8]],h,[g[0]*.35,0],.1,h[1]);s.rows(-3,-7,['.555','5554','44'],{4:h[4],5:h[5]})}},
 (s,d,h,k,f)=>{const c=k.c,X=clamp(c[6][0]*.35,-3,3); // long, straight
  if(d==='down'){if(!f){const p=[[0,-.6],[0,3],[X*.4,min(9,k.y*.6)],[X,min(15.4,k.y)]];s.tube(p,q=>7.3-q*1.3,strand(h,7,2,3));ends(s,p,h,4.6)}
   else{s.rows(-7,-8,['....234322....','..2344432232..','.234554313432.','.3455443213443','23444332213432','233433...13432','22331.....1332','2231.......132','221.........12','221.........12','22..........12','22..........12'],{1:h[1],2:h[2],3:h[3],4:h[4],5:h[5]});
    for(const[a,b]of[[-1,0],[1,1]]){const x=6*a;s.part(s=>{const p=[[x,-2],[x*1.06,4],[x*.98+X*.3,min(10,k.y*.7)],[x*.82+X*.7,min(15,k.y)]];s.tube(p,q=>q<.8?2-.3*q:(1-q)*8+.2,strand(h,2.6,2,3));s.ln(x-(a<0?0:1),0,x-(a<0?0:1)+X*.2,7,h[3])},h[0])}}}
  else if(d==='up'){if(f){const p=[[0,-1.6],...c.slice(2).map(z=>[z[0]*.9,z[1]])];s.part(s=>{s.tube([[0,-.4],...p.slice(1)],q=>7.1-q*1.7,strand(h,7,2,3));ends(s,p,h,4.4);s.ell(0,-.8,7.1,6.7,(a,b,u,v)=>{if(v>1)return 0;const q=v+4.4-u*u*.07;return q>-.8&&q<.7&&u>-5.6&&u<4.6?h[u<-.6&&u>-4?5:4]:q>=.7&&q<1.8||q<=-.8&&q>-1.7?h[3]:v>-1?0:h[a>.6?1:2]})},h[0])}}
  else if(!f){const p=c.map(z=>[z[0]-.6,z[1]]);s.tube(p,q=>5.3-q*1.8,strand(h,5,.22,.34));ends(s,p,h,2.9)}
  else{s.part(s=>{s.rows(-7,-8,['....333332....','..233333332...','.23344433322..','.344555433222.','23455543332221','23444433321...','2234333321....','223343321.....','22333321......','1223321.......','122332........','112232........'],{1:h[1],2:h[2],3:h[3],4:h[4],5:h[5]});s.tube([[-1.8,.5],[-2.2,4],[-2.6+X*.3,8.5]],q=>1.8-q*1.2,strand(h,3,2,3))},h[0])}},
 (s,d,h,k,f)=>{const X=clamp(k.g[0]*.5,-2,2); // bob
  if(d==='down'){if(!f)s.tube([[0,-3],[X*.4,5]],[7.8,7.4],h,-.5);else{s.ell(0,-.9,7.3,6.7,h,{clip:(u,v)=>v<-2.4+(floor(u+20)%3===0?1:0)});for(const a of[-1,1])s.part(s=>s.tube([[6*a,-3],[6.6*a,2],[5.4*a+X*.5,6]],[1.9,1.3],h),h[0]);s.r(-4,-5,5,1,h[5]);s.r(2,-5,2,1,h[4])}}
  else if(d==='up'){if(f){s.ell(0,-.9,7.3,6.7,h);s.tube([[0,-2],[X*.4,4]],[7.3,7],strand(h,7,.0,.1));s.r(-4,-5,6,1,h[5])}}
  else if(!f)s.tube([[-2,-2],[-2.6+X,4]],[5.8,4.6],h,-.3);else{s.part(s=>{cap(s,h,d,{rx:7.2,c:(u,v)=>v<-2.6+(floor(u+20)%3===0?1:0)||u<-1&&v<4});s.tube([[-2,-1],[-2.6+X*.6,5.6]],[2.6,1.6],h)},h[0]);s.r(-3,-5,5,1,h[5]);s.r(3,-5,1,1,h[4])}},
 (s,d,h,k,f)=>{const g=k.g,x=d==='side'?-3:0; // topknot
  if(!f){if(d!=='up'){s.tube([[x,-6],[x-1+g[0]*.4,-11]],[2.6,3.2],h);s.tube([[x-1+g[0]*.4,-11],[x-4+g[0],-13]],[2,.4],h)}if(d==='side')s.tube([[-3,-2],[-4,3.6]],[3.4,2],h)}
  else{cap(s,h,d);if(d==='down'){spikes(s,[[-4,-5,-6.4,2.6,1.9],[4,-5,6.4,2.6,1.9],[1,-6,3.4,-2,2]],h,g,0,h[1])}else if(d==='side')spikes(s,[[-1,-4,-1.4,3.4,1.8],[2,-5.4,6.4,-2,2]],h,[0,0],0,h[1]);else{s.part(s=>{s.tube([[0,-6],[g[0]*.4,-11]],[2.6,3.2],h)},h[0]);s.ln(-3,-2,-1,-6,h[1]);s.ln(3,-2,1,-6,h[1])}s.r(x-2,-8,4,1,GD[4]);s.r(-3,-6,4,1,h[5])}},
 (s,d,h,k,f)=>{const c=k.c,br=(p)=>{for(let i=0;i<p.length;i++)s.part(s=>s.ell(p[i][0]+(i%2?.5:-.5),p[i][1],2.5-i*.2,2.1,h),h[1]);const e=p[p.length-1];s.r(e[0]-1,e[1]+2,3,1,GD[4]);s.tube([[e[0],e[1]+3],[e[0],e[1]+5]],[1.4,.5],h)}; // braid
  if(d==='down'){if(f){cap(s,h,d,{c:(u,v)=>v<-3.4||abs(u)>5&&v<3||u<-1&&v<-1+u*.2});s.r(-4,-6,5,1,h[5]);br([0,1,2,3,4].map(i=>[5.4+k.g[0]*i*.12,4+i*2.7]))}else s.ell(0,0,7,6.6,h[1])}
  else if(d==='up'){if(f){cap(s,h,d);s.r(-4,-6,5,1,h[5]);br(c.slice(2).map(z=>[z[0],z[1]+1]))}}
  else if(!f)br(c.slice(1).map(z=>[z[0]-3.4,z[1]+1.6]));else{cap(s,h,d);spikes(s,[[2,-5.4,6.6,-1.4,2]],h,[0,0],0,h[1]);s.r(-2,-6,4,1,h[5])}},
 (s,d,h,k,f)=>{ // natural curls: hand-set coils with a dark eye and a lit crown; the lower a coil hangs, the more it swings
  const g=k.g,cl=(l,dd=1.2)=>l.forEach(([x,y,z],i)=>{const m=COIL[z||0],n=m.length,w=(z===3?.5:.2)+max(0,y+9)*.05,X=round(x+g[0]*w-n/2),Y=round(y+g[1]*w*(i%2?1.3:.7)-n/2),D=(s.fl?-x:x)*.45+y*.4>dd?1:0,rv=!!s.fl!==(hash(i,z||0)<.4);s.part(s=>s.rows(X,Y,rv?m.map(r=>[...r].reverse().join('')):m,{1:h[1-D],2:h[2-D],3:h[3-D],4:h[4-D],5:h[5-D]}),h[z===3?2:1])}),dim=h.map((c,i)=>h[max(0,i-2)]);
  if(d==='down'){if(!f)cl([[9.4,-7.4,3],[-9.2,-3.4,3],[-6.6,3,2],[6.8,3.2,2],[-7.4,-.4,1],[7.6,-.6,1],[7,-5.2],[-6.6,-5.4],[4,-9.2],[-3.6,-9.4,1],[.4,-10.2]]);
   else{cap(s,dim,d,{c:(u,v)=>v<-3.6||abs(u)>5.6&&v<0});cl([[-4.2,-7,1],[1.6,-7.2],[5.6,-4.6,1],[-6,-3.4,2],[-1.8,-4.6,1],[3,-4,2],[6,-1.4,2],[.4,-2.2,3]])}}
  else if(d==='side'){if(!f)cl([[-10,-5,3],[-5.4,4.6,1],[-7.8,1,1],[-8,-3.4],[-5.8,-7.8],[-1.4,-10,1],[2.6,-9.6]]);
   else{cap(s,dim,d,{c:(u,v)=>v<-3.6||u<-1.4&&v<2.6});cl([[-3.8,2,1],[-5,-1.6],[-1,-1.4,2],[-4.4,-5.4,1],[-.2,-6],[3.8,-6.6],[2,-3.4,2],[5.8,-4,1],[6.4,-1.8,3]])}}
  else if(f){cap(s,h.map((c,i)=>h[max(0,i-1)]),d);cl([[-9.2,-7,3],[9.4,-4,3],[0,7,1],[-5,5],[4.8,5.4],[-7,-.4],[7.4,-.6],[2.6,1.2],[-2.6,1.4],[-.2,-3.4],[5.4,-4.8],[-5.6,-5.2],[4,-7.8],[-4,-7.6,1],[-.4,-9.8]],3)}}
];
const kidCurls=(s,d,h,k,f)=>{const cl=(l)=>l.forEach(([x,y,r])=>s.part(s=>{s.ell(x+k.g[0]*.15,y,r,r,h);s.p(x-1,y-1,h[5])},h[1])); // curls
  const top=[[-6,-1,2.6],[6,-1,2.6],[-6,-5,2.8],[6,-5,2.8],[-3.4,-8,2.9],[3.4,-8,2.9],[0,-9,2.9]];
  if(!f){if(d!=='up')cl(d==='side'?[[-5,4,2.6],[-7,0,2.8],[-6.6,-4.4,2.8],[-3.6,-8,2.9],[0,-9,2.8]]:[...top,[-6.6,3,2.4],[6.6,3,2.4]])}
  else if(d==='down'){cap(s,h,d,{c:(u,v)=>v<-3.6});cl([[-4,-4,2.3],[4,-4,2.3],[-1.4,-5,2.4],[1.6,-4.6,2.2]])}
  else if(d==='side'){cap(s,h,d);cl([[-4,2,2.3],[-3,-2,2.4],[-4,-5,2.4],[0,-5,2.4],[3.6,-4.6,2.3]])}
  else{cap(s,h,d);cl([...top,[-5,3,2.4],[5,3,2.4],[-3,0,2.3],[3,0,2.3],[0,-4,2.4],[0,4,2.4]])}};
const EYE={rowan:[U('#12404a'),U('#2b8880')],wren:[U('#2c1626'),U('#8a5230')]};
function face(s,d,sk,q,ir,hc){if(d==='up')return;const m=sk[1],L=INK,x=d==='down'?0:1,E=(a,o)=>{ // a = left column of a 2px eye
  if(q.e==='o'){s.rows(a,-1,o?['kk','iw','ij']:['kk','wi','ji'],{k:L,i:ir[0],j:ir[1],w:WHT})}else if(q.e==='c')s.rows(a-(o?1:0),1,['kkk'],{k:L});else if(q.e==='x')s.rows(a,-1,o?['.k','k.','.k']:['k.','.k','k.'],{k:L});else s.rows(a-(o?1:0),0,['.k.','k.k'],{k:L})};
 if(d==='down'){E(-4,0);E(2,1);s.p(0,2,m);s.r(-5,3,2,1,mix(sk[3],BLUSH,.45));s.r(3,3,2,1,mix(sk[3],BLUSH,.45));if(q.m===1){s.r(-1,4,2,1,INK);s.r(-1,5,2,1,sk[0])}else s.r(-1,4,2,1,m)}
 else{E(3,1);s.p(6,1,sk[3]);s.p(6,2,sk[2]);s.p(5,3,m);s.r(1,3,2,1,mix(sk[3],BLUSH,.45));if(q.m===1){s.r(4,4,1,1,INK)}else s.r(4,4,1,1,m)}}
const acc=(s,d,a,front)=>{const x=d==='side'?0:0;if(!a||!front)return;if(a===1){if(d==='down')s.rows(4,-4,['55','43','32'],{5:GD[5],4:GD[4],3:GD[3],2:GD[2]});else if(d==='side')s.rows(-3,-3,['554','432'],{5:GD[5],4:GD[4],3:GD[3],2:GD[2]});else s.rows(-2,-1,['4554','2332'],{5:GD[5],4:GD[4],3:GD[3],2:GD[2]})}
 else if(a===2){if(d==='up')s.r(-6,-4,12,1,BT[2]);else{s.r(d==='side'?-6:-7,-5,d==='side'?12:14,2,BT[2]);const g=x=>s.part(s=>{s.ell(x,-5,2.5,2.1,CL[4][3]);s.p(x-1,-6,WHT);s.p(x,-7+1,CL[4][5])},GD[2]);if(d==='down'){g(-3);g(3)}else g(3)}}
 else if(a===3)s.part(s=>{const X=d==='side'?-3:d==='up'?-5:5;s.tube([[X,-3],[X+1,-8],[X+(d==='side'?-3:2),-12]],q=>.6+1.5*sin(PI*q),(q,k)=>q>.75?CL[1][3]:k<0?CR[5]:CR[3])},INK);
 else if(a===5)s.part(s=>{const X=d==='side'?-2:d==='up'?-4:5,Y=-4;for(const[i,j]of[[-2,0],[2,0],[0,-2],[0,2]])s.ell(X+i,Y+j,1.5,1.5,j<0||i<0?CR[5]:CR[3]);s.r(X-1,Y-1,2,2,GD[3])},INK)};
const scarfTail=(s,c,r,w=2)=>{s.part(s=>{s.tube(c,q=>w*(.62+.5*q),(q,k)=>{let i=k<-.3?4:k<.4?3:2;if(sin(q*17+1)>.55)i--;return r[q>.93?(floor(k*2+9)%2?1:4):q>.8&&q<.87?5:i]})},r[0])};
function coat(s,d,K,q,c,front){const r=K.ct,k=K.l.coat,h=q.hip,b=q.ch,long=k===1,hem=h[1]+(long?6.6:k===0?3:1.6),bx=clamp(c.ct[3][0]-h[0]+2.6,-7,3),
  shade=(u,v,l,m)=>{let i=l<-.62?4:l<.1?3:l<.66?2:1;if(m>.86)i=max(1,i-1);if(m<.12&&l<.4)i=min(5,i+1);return r[i]};
 if(q.sit||q.kn)return coatLow(s,d,K,q,c,shade);
 if(d==='side'){if(long)s.part(s=>s.poly([[h[0]-3.4,h[1]-1],[h[0]+3,h[1]-1],[h[0]+3.6+max(0,q.fa[0]*.12),hem],[h[0]+.5+bx*.55,hem+.8],[h[0]-3.6+bx,hem-abs(bx)*.25],[h[0]-3.8+bx*.3,h[1]+2]],shade),r[0]);
  else s.poly([[h[0]-3.2,h[1]-1],[h[0]+3,h[1]-1],[h[0]+3.7,hem],[h[0]-.6+bx*.2,hem+.4],[h[0]-4+bx*.45,hem-.2]],shade);
  s.poly([[b[0]-3.4,b[1]-1],[b[0]+2.8,b[1]-1],[b[0]+3.7,b[1]+2],[h[0]+3,h[1]],[h[0]-3.2,h[1]],[b[0]-3.8,b[1]+2]],k===3?(u,v,l,m)=>CR[l<-.5?4:l<.4?3:2]:shade);
  if(k===3)s.poly([[b[0]-3.4,b[1]-1],[b[0]+1,b[1]-1],[h[0]+1,h[1]+1],[h[0]-3.6,h[1]+1]],shade);s.ln(b[0]+2.4,b[1]+2,h[0]+2,hem-1,r[1]);s.r(h[0]-3,h[1]-1,6,1,BT[1]);s.p(h[0]+1.5,h[1]-1,GD[4]);if(long)for(let i=0;i<3;i++)s.p(h[0]-2.6+bx*.5+i*2,hem-1.6,GD[3])}
 else{const L=q.fa,Z=q.fb,X=clamp(c.ct[3][0]-h[0],-3,3)*.6,lx=long?-5.9+(L[1])*.12+X:-5.2+X*.5,rx=long?5.9-(Z[1])*.12+X:5.2+X*.5,hy=long?-1:0;
  s.poly([[h[0]-4,h[1]-1],[h[0]+4,h[1]-1],[h[0]+rx,hem-.4],[h[0]+(long?1.6:.4)+X*.5,hem+.6],[h[0]+X*.4,d==='up'?hem+.4:h[1]+1],[h[0]-(long?1.4:.4)+X*.5,hem+.6],[h[0]+lx,hem-.4]],shade);
  s.poly([[b[0]-4,b[1]-1.4],[b[0]+4,b[1]-1.4],[b[0]+4.3,b[1]+.8],[h[0]+4.1,h[1]],[h[0]-4.1,h[1]],[b[0]-4.3,b[1]+.8]],k===3&&d==='down'?(u,v,l,m)=>abs(l)<.34?CR[l<0?4:3]:shade(u,v,l,m):shade);
  if(d==='down'){s.ln(b[0],b[1]+2,h[0]+X*.3,hem-(long?3:1),r[0]);s.ln(b[0]-1,b[1]+2,h[0]-1,h[1]-2,r[4]);s.r(h[0]-4,h[1]-1,8,1,BT[1]);s.r(h[0]-1,h[1]-1,2,1,GD[4]);s.p(b[0]+2,b[1]+4,GD[4]);s.p(b[0]+2,b[1]+6,GD[3]);if(long){s.p(h[0]-4+X,hem-2,GD[3]);s.p(h[0]+3+X,hem-2,GD[2]);s.p(h[0]-3+X,hem-1.6,GD[3]);s.p(h[0]+4+X,hem-2.6,GD[2])}else s.r(h[0]-4,h[1]+1,2,1,r[1])}
  else{s.ln(b[0],b[1]+1,h[0],h[1]-1,r[2]);s.r(h[0]-4,h[1]-1,8,1,BT[1]);s.ln(h[0]+X*.2,h[1]+1,h[0]+X*.5,hem,r[0]);if(k===3)s.rows(b[0]-3,b[1]+3,['77.','78.'],{7:CL[3][3],8:CL[3][2]})}}}
function coatLow(s,d,K,q,c,shade){const r=K.ct,h=q.hip,b=q.ch,long=K.l.coat===1,X=d==='side'?1:0;
 if(d==='side')s.poly([[h[0]-3.6,h[1]-2],[h[0]+3.2,h[1]-2],[h[0]+(long?4:2),h[1]+(q.sit?2:3)],[h[0]-(long?7.4:4.4),min(0,h[1]+(long?5.4:3))]],shade);
 else s.poly([[h[0]-4,h[1]-2],[h[0]+4,h[1]-2],[h[0]+(long?7.4:5.4),min(0,h[1]+(long?5.6:3))],[h[0]-(long?7.4:5.4),min(0,h[1]+(long?5.6:3))]],shade);
 s.poly([[b[0]-(X?3.2:4.2),b[1]-1.4],[b[0]+(X?2.8:4.2),b[1]-1.4],[b[0]+(X?3.4:5),b[1]+1],[h[0]+(X?3:4.1),h[1]],[h[0]-(X?3.4:4.1),h[1]],[b[0]-(X?3.6:5),b[1]+1]],shade);s.r(h[0]-(X?3:4),h[1]-2,X?6:8,1,BT[1]);if(d==='down')s.r(h[0]-1,h[1]-2,2,1,GD[4])}
const poncho=(s,d,K,q,c)=>{const b=q.ch,r=K.ct,X=clamp(c.ct[3][0]-q.hip[0]+(d==='side'?2.6:0),-4,3)*.5,w=d==='side'?6.6:9;s.part(s=>{s.poly([[b[0]-3,b[1]-2],[b[0]+3,b[1]-2],[b[0]+w*.8,b[1]+3],[b[0]+w+X,b[1]+7],[b[0]+X,b[1]+9.6],[b[0]-w+X,b[1]+7],[b[0]-w*.8,b[1]+3]],(u,v,l,m)=>{const z=floor(v-b[1]+abs(u-b[0])*-.18);return z===5?CR[l<0?4:3]:z===6&&floor(u+40)%2?CR[3]:r[l<-.55?4:l<.15?3:l<.7?2:1]})},r[0])};
function drawHero(who,K,name,d,f,fl,rim,noW,np){
 const N=LOOP[name][0],p=f/N,q=np?np.fix(pose(who,name,d,p),d,p,name):pose(who,name,d,p),c=sim(who,name,d)[f],s=new S(150,96,62,74,fl),{H,sk,h,sc}=K,k=K.l.coat,sl=k===3?CR:K.ct,sideV=d==='side',fly=q.gone,W=q.w&&!noW;
 const hd=[round(q.hd[0]),round(q.hd[1])],hc=c.hr.map(z=>[z[0]-hd[0],z[1]-hd[1]]),r0=sideV?-6:0,g=[clamp((hc[4][0]-r0)*.32,-3,3),clamp((hc[4][1]-7.5)*.25,-2.4,2)],hk={g,c:hc,y:-hd[1]-3},long=H?0:1;
 const head=()=>{s.at(hd[0],hd[1],s=>{if(d!=='up'){const e=sk;s.part(s=>{s.ell(0,.2,6.3,6.1,(a,b)=>e[b>.86||a*(s.fl?-1:1)>.74?2:a*(s.fl?-1:1)<-.25&&b<.55&&b>-.2?4:3]);if(!sideV){s.ell(-6,1.4,1.4,1.7,e[2]);s.ell(6,1.4,1.4,1.7,e[1]);s.r(-3,5,6,1,e[2])}else{s.r(-3,5,6,1,e[2])}},sk[0]);face(s,d,sk,q,EYE[who],h)}
   if(np)return np.head(s,d,h,hk,sk,p);s.part(s=>HS[K.l.hair](s,d,h,hk,1),0,1);if(sideV&&K.l.hair!==1&&K.l.hair!==5){s.rows(-1,0,['32','21'],{3:sk[3],2:sk[2],1:sk[1]})}acc(s,d,K.l.acc,1)})};
 const wrap=()=>{if(np&&np.noScarf)return;const n=[lerp(q.ch[0],hd[0],.35),q.ch[1]-1.4];s.part(s=>{if(sideV)s.tube([[n[0]-3.4,n[1]-.4],[n[0]+.4,n[1]+1],[n[0]+4,n[1]-.6]],[2.3,2.2],sc);else s.tube([[n[0]-4.6,n[1]-.6],[n[0],n[1]+.9],[n[0]+4.6,n[1]-.6]],[2.2,2.2],sc);s.ln(n[0]-3,n[1]+1,n[0]+2,n[1]+1.4,sc[2]);if(H&&!sideV&&d==='down')s.ell(n[0]+3.4,n[1]+1.2,1.9,1.7,sc)},sc[0])};
 const tails=()=>{if(np)return;if(H){scarfTail(s,c.sb,sc,1.8);scarfTail(s,c.sa,sc,2.1)}else scarfTail(s,c.sb.slice(0,4),sc,1.7)};
 const sh=d==='side'?{a:[q.ch[0]+1,q.ch[1]+1],b:[q.ch[0]-.8,q.ch[1]+1]}:{a:[q.ch[0]-3.7,q.ch[1]+1.6],b:[q.ch[0]+3.7,q.ch[1]+1.6]},hp=sideV?{a:[q.hip[0]+.6,q.hip[1]+1],b:[q.hip[0]-.4,q.hip[1]+1]}:{a:[q.hip[0]-2.1,q.hip[1]+1],b:[q.hip[0]+2.1,q.hip[1]+1]};
 const A=i=>s.part(s=>arm(s,sh[i],q['h'+i],i==='a'&&sideV?sl.map((v,j)=>sl[max(0,j-1)]):sl,sk,sideV?-1*(q['h'+i][1]<-22?-1:1):i==='a'?1:-1,k===3?0:H?CL[1]:GD),sl[0]),Lg=i=>s.part(s=>leg(s,hp[i],q['f'+i],q['t'+i],d,i==='a'&&sideV?K.pt.map((v,j)=>K.pt[max(0,j-1)]):K.pt,BT,sideV?-1:i==='a'?.6:-.6),K.pt[0]);
 const wp=i=>{if(!W||q.oneW&&q.rc==='h'+i)return;if(H){if(!(fly&&i==='b'))blade(s,q['h'+i][0],q['h'+i][1],q['a'+i])}else if(i===(q.th==='ha'?'b':'a')||name==='attack'||name==='throw'){if(!needle.d&&!fly){needle.d=1;needle(s,q.n)}}};needle.d=0;
 const HB=()=>np?np.back&&s.at(hd[0],hd[1],s=>np.back(s,d,h,hk,p)):s.at(hd[0],hd[1],s=>s.part(s=>HS[K.l.hair](s,d,h,hk,0),0));
 if(sideV){HB();if(!H||1)tails();if(!H&&name!=='attack'&&name!=='throw')wp('a');else if(H)wp('a');A('a');Lg('a');Lg('b');coat(s,d,K,q,c);wrap();head();if(!H)wp('b');else wp('b');A('b');if(k===2)poncho(s,d,K,q,c),wrap()}
 else if(d==='down'){HB();tails();if(q.sit){coat(s,d,K,q,c);Lg('a');Lg('b')}else{Lg('a');Lg('b');coat(s,d,K,q,c)}const up=name!=='cheer'&&(q.ha[1]<-22||q.hb[1]<-22);if(k===2)poncho(s,d,K,q,c);if(up){wp('a');wp('b');A('a');A('b')}wrap();head();if(!up){wp('a');wp('b');A('a');A('b')}}
 else{const fr=name==='attack'||name==='throw'||name==='pull'||name==='reach';if(fr){wp('a');wp('b');A('a');A('b')}Lg('a');Lg('b');coat(s,d,K,q,c);if(k===2)poncho(s,d,K,q,c);wrap();if(!fr){wp('a');wp('b');A('a');A('b')}head();if(H&&!np){scarfTail(s,c.sb,sc,1.5);scarfTail(s,c.sa.slice(0,5),sc,1.7)}}
 if(np&&np.extra)np.extra(s,d,q,p,K);
 // strike smears
 const F=CL[H?6:4];if(name==='attack'&&H&&!noW){const o=q.ch;if(sideV){if(p>.24&&p<.4)arc(s,o[0]+2,o[1]+2,-2.3,1.2,24,9,seg(p,.3,.42),F);if(p>.44&&p<.6)arc(s,o[0]+2,o[1]+2,-2,.7,26,8,seg(p,.5,.62),F)}else{const S0=d==='up'?-1:1;if(p>.24&&p<.4)arc(s,o[0],o[1]+4*S0,-.6*S0,3.3*S0,22,9,seg(p,.3,.42),F);if(p>.44&&p<.6)arc(s,o[0],o[1]+4*S0,3.6*S0,-.2*S0,24,8,seg(p,.5,.62),F)}}
 if(name==='attack'&&!H&&!noW&&p>.27&&p<.5){const m=seg(p,.27,.5),z=(i,j,l)=>{for(let u=floor(l*m);u<l;u++)sideV?s.p(20+i+u,-15.6+j,u>l*.7?WHT:F[4]):s.p(j,(d==='up'?-1:1)*(i+u)+(d==='up'?-30:-2),u>l*.7?WHT:F[4])};z(4,-2,18);z(8,2,16);if(m<.7&&sideV)for(const[i,j]of[[-3,-3],[3,-3],[-3,3],[3,3],[5,0]])s.ln(41+i,-15.6+j,41+i*2.2,-15.6+j*2.2,WHT)}
 if(q.fly&&H&&!noW){const z=q.fly;if(sideV)blade(s,18+z*60,-19+z*3,z*9);else blade(s,3,d==='up'?-28-z*50:0+z*20,z*9)}
 const t=q[q.th];return{...s.raw(),hand:[t[0],t[1]],hip:q.hip[0]}
}
const SH=(g,x,y,r)=>{rect(g,x-r,y-1,r*2,2,dither(P.ink,.62));rect(g,x-r+2,y-2,r*2-4,4,dither(P.ink,.5))};
function hero(g,who,x,y,o={}){
 who=WHO(who);x=round(x);y=round(y);const{t=0,flip}=o,name=LOOP[o.pose]?o.pose:'idle',d=o.dir==='up'||o.dir==='side'?o.dir:'down',[N,fps]=LOOP[name],f=((floor(t*fps+1e-6)%N)+N)%N,K=kit(who,o.look),rim=o.rim;
 const k=who+K.k+name+d+f+(flip?'<':'')+(o.bare?'b':''),mk=()=>drawHero(who,K,name,d,f,flip,0,o.bare),c=skin(k,rim,mk),r=bake(k,mk);
 if(o.shadow!==false)SH(g,x+(flip?-1:1)*r.hip,y,name==='sit'?9:7);
 blit(g,c,x,y);return{hand:[x+(flip?-1:1)*r.hand[0],y+r.hand[1]]}
}
/* ---------- busts and the full wardrobe figure: head local (0,0) = head centre, turned slightly to the right ---------- */
const bz=(a,b,c,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return[s*s*a[0]+2*s*t*b[0]+t*t*c[0],s*s*a[1]+2*s*t*b[1]+t*t*c[1]]});
const IR={rowan:R('0c2430 17555c 2f9488 86dcb4'),wren:R('20101c 54281f 97572b e6a955')},LIP=U('#7a2438'),TNG=U('#d56a5e'),SCL=U('#c4bccb'),TEAR=U('#a9dcee');
IR.rowan.m=1;const MOOD={calm:{o:.88,l:1,b:[0,0],m:'calm'},smile:{o:.86,l:.62,b:[-2,-1],m:'smile',bl:1},worried:{o:1,l:1,b:[-3.4,1.4],m:'wavy',g:[-1,.6]},angry:{o:.72,l:.8,b:[3.6,-2],m:'grit',sl:2.6},sad:{o:.6,l:1,b:[-3.6,1.8],m:'down',g:[-.6,1.6],tr:1},shock:{o:1.16,l:1.12,b:[-4,-4],m:'oh',s:.72}};
const hairTone=(h,r,sd=0,dkr=0)=>(q,k,u,v,L)=>{let i=L>.5?4:L>-.12?3:L>-.62?2:1;const n=floor(k*r*.45+20),st=hash(n,sd),fr=abs(k*r*.45+20-n-.5)*2;if(q>.17+st*.1+fr*.05&&q<.3+st*.16-fr*.13&&L>-.02)i=5;else if(st<.2&&q<.75)i--;if(q<.1)i--;if(q>.9)i=max(i,3);return h[clamp(i-dkr,0,5)]};
const lock=(s,a,b,c,r,h,o={})=>{const w=o.w||0,p=bz(a,[b[0]+w*.35,b[1]],[c[0]+w,c[1]+(o.wy||0)]);s.part(s=>s.tube(p,q=>q<.32?r*(.72+.28*q/.32):r*Math.pow(1-(q-.32)/.68,.8)+.25,hairTone(h,r,o.sd||0,o.dk||0)),h[o.ol===undefined?1:o.ol],o.sh)};
// long strand sheet for straight hair
const sheet=(s,p,rf,h,o={})=>s.part(s=>s.tube(p,rf,(q,k,u,v,L)=>{const n=floor(k*rf(q)*.62+60),a=hash(n,o.sd||1),e=hash(n,9);if(q>.9+a*.1)return 0;let i=a<.22?1:a<.7?2:3;if(L<-.55)i=min(i,1);if(k*(s.fl?-1:1)*(o.f||1)<-.7)i=min(3,i+1);const z=q+a*.12;if(o.z&&z>o.z&&z<o.z+.06+e*.08)i=L>-.2?(e<.3?5:4):3;return h[max(0,i-(o.dk||0))]}),h[0],o.sh);
function eye(s,cx,cy,w,h,out,M,op,ir,sk){const o=M.o*op,sl=M.sl||0,L=INK,ut=u=>{const k=clamp((u-cx)/w,-1,1);return cy-h*o*sqrt(1-abs(k)**2.6*.93)+(sl?max(0,-k*out+.6)*sl*.8:0)},ub=u=>{const k=clamp((u-cx)/w,-1,1);return cy+h*.82*M.l*sqrt(1-abs(k)**2.4*.9)};
 if(op<.35){for(let u=-w;u<=w;u++){const y=cy+h*.5-(1-(u/w)**2)*(M.m==='smile'?3:-1.8);s.p(cx+u,y,L);if(abs(u)<w-1)s.p(cx+u,y-1,mix(L,sk[1],.35))}s.p(cx+out*(w+1),cy+h*.4,L);return}
 const g=M.g||[0,0],ix=cx+g[0]+(out<0?.9:-.4),iy=cy+g[1]+.1,rx=w*.66*(M.s||1),ry=h*.98*(M.s||1);
 s.scan(cx-w,cy-h*1.4,cx+w,cy+h,(u,v)=>{const a=ut(u),b=ub(u);if(v<a||v>b)return 0;const d=((u-ix)/rx)**2+((v-iy)/ry)**2;if(d<1){const p=((u-ix)/(rx*.45))**2+((v-iy+.4)/(ry*.5))**2;if(p<1)return ir[0];if(d>.74||v<a+1.8)return ir[0];const z=(v-iy)/ry;return z<-.1?ir[1]:z<.5?ir[2]:ir[3]}return v<a+1.7?SCL:(u-cx)*out>w*.62?SCL:WHT});
 const gl=s.fl?1:-1;s.r(ix+gl*1.6-1,iy-ry*.62,2,3,WHT);s.p(ix-gl*1.8-.5,iy+ry*.45,WHT);
 for(let u=-w-1;u<=w+1;u++){const y=ut(cx+u);s.p(cx+u,y-1,L);if(abs(u)<w){s.p(cx+u,y,L);if(u*out>-w*.3&&!ir.m)s.p(cx+u,y-2,L)}}
 s.p(cx+out*(w+1),ut(cx+out*w)-1,L);if(!ir.m){s.p(cx+out*(w+2),ut(cx+out*w)-2,L);s.p(cx+out*(w+1),ut(cx+out*w)-2,L)}
 for(let u=-w*.5;u<=w*.8;u++)s.p(cx+u*out,ub(cx+u*out)+.5,mix(sk[0],sk[1],u<0?1:.35));
 if(o>.7&&!ir.m)for(let u=-w*.5;u<w*.7;u++)s.p(cx+u*out,ut(cx+u*out)-4.2,sk[1])}
function mouth(s,x,y,m,tk,sk){const D=sk[0],S=sk[1];if(tk>=0){const h=[1,3,5,2,4,0][tk%6],w=[5,5,4,6,5,5][tk%6];if(h){s.ell(x,y+h*.4,w,h*.55+1.3,(a,b)=>b>.35&&h>2?TNG:LIP);if(h>2)s.r(x-w*.6,y+h*.4-h*.55-.6,w*1.2,1,WHT);s.r(x-2,y+h+3,4,1,S);return}}
 if(m==='smile'){s.poly([[x-7,y-2],[x-3,y-.6],[x+3,y-.6],[x+6.4,y-2.4],[x+4,y+3],[x,y+4.4],[x-4,y+3]],(u,v)=>v<y+1?WHT:v>y+2.6?TNG:LIP);s.p(x-8,y-3,D);s.p(x+6.6,y-3.4,D);s.p(x-7,y-2,D);s.r(x-2,y+6,4,1,S)}
 else if(m==='oh'){s.ell(x,y+2,3.6,4.6,(a,b)=>b>.4?TNG:LIP);s.r(x-1,y+8,3,1,S)}
 else if(m==='grit'){s.poly([[x-4,y],[x+4,y-1],[x+5,y+2],[x-5,y+3]],WHT);s.ln(x-4,y-1,x+3,y-1,D);s.ln(x-5,y+2.6,x+5,y+2,D);s.p(x-5,y,D);s.p(x-6,y+1.6,D);s.p(x+4,y,D);s.p(x+5.4,y+1,D);s.p(x,y,SCL);s.p(x,y+1,SCL);s.r(x-1,y+5,4,1,S)}
 else{const f={calm:u=>u*u*-.03+.6,wavy:u=>sin(u*1.1)*.9,down:u=>u*u*.09-1}[m],w=m==='calm'?5:4;for(let u=-w;u<=w;u++)s.p(x+u,y+f(u),abs(u)>w-1?S:D);if(m==='calm'){s.p(x-w,y-.6,D);s.p(x+w,y-.6,D)}s.r(x-1,y+3.4,4,1,S)}}
function bigFace(s,who,K,M,op,tk,f){const sk=K.sk,H=K.H,fl=s.fl?-1:1,ir=K.ir||IR[who],hb=K.h;
 const sh=spl(H?[[-17,-14],[-19,-2],[-17.2,6],[-15,14],[-10.4,20],[-3,25],[7,25.4],[12.4,20.6],[16.2,13],[17.6,3],[18.4,-8],[14,-18],[0,-22]]:[[-17,-14],[-18.6,-2],[-17,8],[-12,16],[-4,23],[4.4,25.6],[10,22.6],[15.4,13],[17.4,3],[18,-8],[14,-18],[0,-22]],1);
 s.poly([[-9,14],[10,14],[11,34],[-11,34]],(u,v)=>v<29+u*.2?sk[1]:sk[2]);
 s.part(s=>{s.ell(-18,5,3.6,5.6,sk);s.ell(-17.6,5.4,1.7,3.4,sk[1])},sk[1]);
 s.part(s=>s.poly(sh,(u,v,k)=>{const x=s.fl?-u:u;if(((u+8)/7)**2+((v-11.5)/3.4)**2<1&&fl>0||((u-9)/6)**2+((v-11.5)/3.2)**2<1&&fl<0)return sk[4];if(k*fl>.86||v>21.4+x*.12||k*fl>.7&&v>5&&v<20&&x>8)return sk[2];if(((u-1)/11)**2+((v+8)/6)**2<1)return sk[4];return sk[3]}),sk[0]);
 // blush, nose, brows, features
 const bl=mix(sk[3],BLUSH,M.bl?.5:H?.2:.36);for(const[x,w]of[[-13,6],[9,6]])for(let i=0;i<w;i++)for(let j=0;j<3;j++)if((i+j)%2||M.bl)if(!(j!==1&&(i<1||i>w-2)))s.p(x+i,11+j,bl);
 s.p(5,8,sk[2]);s.p(6,9,sk[2]);s.p(7,10,sk[2]);s.p(7,11,sk[2]);s.r(4,13,4,1,sk[1]);s.p(3,12,sk[2]);s.p(6,14,sk[2]);s.p(5,11,WHT===0?0:mix(sk[4],WHT,.5));s.p(5,10,sk[4]);
 if(!H||1){s.p(-11,14,mix(sk[3],sk[2],H?1:0));if(H){s.p(-8,13,sk[2]);s.p(12,14,sk[2]);s.p(10,13,sk[2])}}
 eye(s,-7,4,5,H?4.7:5.2,-1,M,op,ir,sk);eye(s,11,4,4,H?4.7:5.2,1,M,op,ir,sk);
 const bw=(x0,x1,ri)=>{const n=abs(x1-x0),d=sign(x1-x0),B=H?mix(hb[0],hb[1],.5):hb[1];for(let i=0;i<=n;i++){const u=i/n,y=(H?-5.2:-6.6)+lerp(M.b[0],M.b[1],u)-sin(u*PI)*1.7+(H?0:.3),c=B;s.p(x0+d*i,y,c);if(u<(H?.92:.66))s.p(x0+d*i,y+1,c);if(H&&u<.6)s.p(x0+d*i,y-1,c)}};s.brow=()=>{bw(-3,-13);bw(7.5,15.6)};s.brow();
 if(M.tr){const y=(f%24)/24*9;s.r(-11,9+y,2,3,TEAR);s.p(-11,9+y,WHT);s.r(-9,9,3,1,TEAR);s.r(9,9,4,1,TEAR);s.p(10,9,WHT)}
 mouth(s,3.6,18.4,M.m,tk,sk)}
const swy=(f,i,a=1.4)=>a*(sin(f/24*TAU-i*.8)+.35*sin(f/12*TAU+i));
// big hair styles: f(s,h,frame,stage 0 back | 1 front, B = distance from head centre to the bottom of long hair)
const crown=(s,h,o={})=>s.part(s=>s.ell(0,-7,o.rx||21.4,o.ry||20.4,(a,b,u,v)=>{if(o.clip&&!o.clip(u,v))return 0;const x=u-(o.px||0),q=v+21-x*x*.024,n=hash(floor(x*(1.7+(v+27)*-.035)+40),5),L=s.lt(a,b);let i=L>.3?3:L>-.45?2:1;if(n<.25)i--;else if(n>.8)i=min(3,i+1);if(o.band!==0&&q>-1.6+n*2.4&&q<4+n*2&&abs(a)<.86)i=L>.1?(q<1.5+n*2?4:5):3;return h[max(0,i)]}),h[0],o.sh===undefined?3:o.sh);
const BH=[
 (s,h,f,st)=>{const w=i=>({w:swy(f,i),wy:swy(f,i+2,.7),sd:i,dk:st?0:1});
  if(!st)[[[-10,6],[-22,10],[-32,24],9],[[12,6],[22,12],[29,22],8],[[-10,-2],[-26,-2],[-40,8],10],[[13,-2],[26,0],[37,8],9],[[-10,-10],[-26,-16],[-42,-14],11],[[12,-10],[28,-16],[41,-12],10],[[-8,-14],[-20,-32],[-35,-36],11],[[10,-14],[22,-34],[33,-37],11],[[-2,-16],[-8,-38],[-20,-49],10],[[4,-16],[10,-40],[13,-55],11]].forEach((l,i)=>lock(s,...l,h,{...w(i),ol:0}));
  else{[[[-4,-18],[-5,-38],[-5,-51],8.6],[[6,-18],[16,-34],[24,-44],8.6]].forEach((l,i)=>lock(s,...l,h,w(i+4)));crown(s,h,{ry:18,rx:21,clip:(u,v)=>v<-13||u<-15&&v<0||u>16&&v<-3,sh:0,band:0});
   [[[12,-20],[23,-10],[22,13],5.6],[[-8,-20],[-22,-12],[-22,14],6.4],[[8,-22],[19,-15],[17,-1],5.8],[[-4,-22],[-15,-15],[-15,0],6.6],[[5,-23],[9,-13],[8,-2],5.8],[[0,-23],[-4,-14],[-4,1],6.6],[[-6,-24],[-20,-26],[-27,-14],5]].forEach((l,i)=>lock(s,...l,h,{...w(i+7),w:swy(f,i+7,.9),sh:3}))}},
 (s,h,f,st,B)=>{const w=(i,a=2)=>swy(f,i,a); // long and straight
  if(!st)sheet(s,[[0,-3],[-1,12],[w(1,1)-1,B*.6],[w(2,2)-1,B+4]],q=>23.5+q*3.5,h,{dk:1,sd:4});
  else{const R0=spl([[8,-25],[17,-17],[20.4,-3],[21,14],[22.6+w(3,.7),B*.45],[20.6+w(4,1.2),B*.75],[23+w(5,1.6),B+5]]),L0=spl([[4,-26],[-9,-22],[-18,-9],[-20.6,8],[-23+w(4,.7),B*.42],[-20.4+w(5,1.2),B*.74],[-23+w(6,1.7),B+6]]);
   sheet(s,R0,q=>q<.25?2.4+q*16:6.9-q*2,h,{z:.3,sd:2,f:-1,sh:3});sheet(s,L0,q=>q<.25?2.6+q*22:8.6-q*2,h,{z:.36,sd:3,sh:3});
   crown(s,h,{px:6,clip:(u,v)=>v<-21.4+abs(u-6)**1.55*.16*(u<6?.8:1.25)&&v<-8,sh:3});s.ln(6,-27,6,-22,h[0]);s.ln(5,-26,3,-22,h[3]);
   for(const[a,b,c,i]of[[[6,-22],[15,-12],[14.6,1],1],[[3,-23],[-10,-16],[-13.6,-3],2]])s.part(s=>s.tube(bz(a,b,[c[0]+w(i,.8),c[1]]),[1.5,.3],h[2]),h[0],2)}},
 (s,h,f,st)=>{const w=i=>swy(f,i,1); // bob
  if(!st)sheet(s,[[0,-2],[0,10],[w(1),25]],q=>24.5-q*1,h,{dk:1,sd:4});
  else{sheet(s,spl([[10,-20],[20,-8],[21,8],[17+w(2),23]]),q=>4+q*3.4,h,{sd:2,z:.2,f:-1,sh:3});sheet(s,spl([[-6,-20],[-19,-8],[-21,8],[-16+w(3),25]]),q=>5+q*4,h,{sd:3,z:.2,sh:3});crown(s,h,{clip:(u,v)=>v<-6.6+hash(floor(u/3),3)*3.4-(u*u)*.006})}},
 (s,h,f,st)=>{const w=i=>({w:swy(f,i),sd:i,wy:swy(f,i+1,.6)}); // topknot
  if(!st){lock(s,[2,-26],[-14,-40],[-30,-30],8,h,w(1));lock(s,[2,-28],[-4,-50],[-22,-50],8,h,w(2));lock(s,[2,-28],[16,-50],[24,-36],7,h,w(3));s.part(s=>s.ell(1,-34,9.6,8.6,(a,b,u,v)=>h[clamp(floor(3.2+s.lt(a,b)*1.6-(hash(floor(u*.7+v*.5),2)<.3?1:0)),1,5)]),h[0]);s.r(-6,-28,14,3,GD[3]);s.r(-5,-28,7,1,GD[5])}
  else{crown(s,h,{clip:(u,v)=>v<-13+abs(u)*.04||abs(u)>17&&v<2,sh:2});lock(s,[10,-20],[20,-8],[19,12],3.6,h,{...w(4),sh:3});lock(s,[-8,-20],[-20,-8],[-19,14],4,h,{...w(5),sh:3});lock(s,[4,-22],[10,-14],[9,-3],4,h,{...w(6),sh:3})}},
 (s,h,f,st,B)=>{ // side braid over the shoulder
  if(!st)s.part(s=>s.ell(0,-4,23,22,h[1]),h[0]);
  else{crown(s,h,{px:8,clip:(u,v)=>v<-20.4+abs(u-8)**1.5*.17*(u<8?.75:1.3)&&v<-6||u<-17&&v<12});lock(s,[12,-20],[22,-8],[20,14],4.6,h,{w:swy(f,1),sd:3,sh:3});
   for(let i=0;i<8;i++){const y=13+i*7,x=-21+swy(f,i*.4,.3+i*.16)+i*.5;s.part(s=>{s.ell(x-2.6,y,5.6-i*.24,5,(a,b,u,v)=>h[(u+v)%4<1?2:a+b<-.3?5:a+b<.5?3:2],{clip:(a,b)=>a<3.4});s.ell(x+2.6,y+2.4,5.4-i*.24,5,(a,b,u,v)=>h[(v-u+99)%4<1?1:a+b<-.4?4:a+b<.5?3:2],{clip:(a,b)=>a>-3})},h[0],i?0:3)}const e=-17+swy(f,2.8,1.4);s.r(e-4,69,9,3,GD[3]);s.r(e-4,69,5,1,GD[5]);lock(s,[e,71],[e+1,78],[e-1,88],5,h)}},
 (s,h,f,st)=>{const fl=s.fl?-1:1; // natural curls: corkscrew ringlets hang from a crown of open coils
  const coil=(x,y,r,i,dk=0)=>{x+=swy(f,i,.5);y+=swy(f,i+2,.35);const rot=hash(i,31),fw=hash(i,17)<.5?-1:1;s.part(s=>s.scan(x-r-1,y-r-1,x+r+1,y+r+1,(u,v)=>{const a=(u-x)/r,b=(v-y)/(r*.92),d=hypot(a,b),n=atan2(b,a);if(d>1+.07*sin(n*5+i))return 0;const L=s.lt(a,b),z=((d*1.55-fw*n/TAU+rot)%1+2)%1;let t=z<.2?1:z<.34?2:z<.72?(L>.22?4:3):2;if(z>.42&&z<.6&&L>.42)t=5;if(L<-.5)t--;if(d<.16)t=1;return h[clamp(t-dk,0,5)]}),h[dk?0:1],st?2:0)};
  const cork=(a,b,c,r,n,i,dk=0)=>{const w=swy(f,i,1.1),y=swy(f,i+1.5,1),p=bz(a,[b[0]+w*.4,b[1]],[c[0]+w,c[1]+y],n*5);s.part(s=>s.tube(p,q=>r*(.74+.26*abs(sin(PI*(n*q+.12))))*(q>.84?1-(q-.84)*3.4:q<.12?.75+q*2:1),(q,k,u,v,L)=>{const z=((q*n+k*.34*fl+.1)%1+1)%1;let t=z<.15?1:z<.28?2:z>.42&&z<.74?(L>-.05?4:3):L>-.3?3:2;if(z>.5&&z<.66&&L>.3)t=5;if(L<-.62)t--;return h[clamp(t-dk,0,5)]}),h[dk?0:1],st?2:0)};
  if(!st){[[[-10,-8],[-25,2],[-19,19],6.8,3.4],[[11,-8],[24,2],[19,18],6.2,3.4],[[-12,-16],[-30,-10],[-26,8],7.6,3.4],[[13,-16],[29,-10],[25,6],7,3.4]].forEach((l,i)=>cork(...l,i,1));
   [[-25,-10,8],[25,-12,7.6],[-23,-23,8.4],[24,-24,8],[-13,-33,8.6],[15,-34,8.8],[1,-39,9.4]].forEach((c,i)=>coil(...c,i+5,i%2))}
  else{s.part(s=>s.ell(0,-9,21,19,h[1],{clip:(u,v)=>v<-10}),0,3);
   [[[-13,-18],[-24,-12],[-20.6,3],5,3],[[14,-18],[23,-12],[20,1],4.6,3]].forEach((l,i)=>cork(...l,i+11));
   [[-19,-20,7],[20,-21,6.8],[-10,-30,8],[11,-31,7.8],[0,-33,8]].forEach((c,i)=>coil(...c,i+14));
   [[[12,-24],[21,-18],[18,-9],4.4,2.4],[[-9,-24],[-20,-18],[-17,-9],4.8,2.4],[[7,-25],[13,-18],[10,-12],4.4,2.2],[[-3,-26],[-12,-19],[-9,-12],4.8,2.2],[[1,-26],[2,-18],[-1,-7],3.8,3]].forEach((l,i)=>cork(...l,i+20));
   coil(4,-24,6.4,30);coil(-6,-23,5.8,31);coil(13,-22,5.2,32);
   // loose ringlets that bounce
   cork([-22,-26],[-32,-30],[-33,-16],3.2,2.6,3);cork([19,-34],[28,-40],[31,-27],3.2,2.6,8)}}
];
const bigAcc=(s,a,st)=>{if(!a||!st)return;
 if(a===1){s.part(s=>s.at(-17,-13,s=>{s.tube(bz([-5,4],[-3,-3],[8,-6]),q=>3.2-abs(q-.45)*2.4,(q,k)=>GD[k<-.5?3:k<.1?5:k<.6?4:2]);s.ln(-1,-1,1,1,GD[1]);s.ln(2,-3,4,-1,GD[1]);s.p(-3,2,WHT)}),GD[0],2)}
 else if(a===2){s.part(s=>s.tube(bz([-21,-12],[0,-21],[21,-12]),[2.6,2.6],(q,k)=>BT[k<-.3?4:k<.4?3:2]),BT[0],2);for(const[x,r]of[[-8,8],[10,7]])s.part(s=>{s.ell(x,-18,r,6.8,(a,b)=>GD[a+b<-.5?5:a+b<.4?3:2]);s.ell(x,-18,r-2.2,4.8,(a,b)=>CL[4][abs(a+b+.3)<.22?5:b<-.1?2:3])},GD[0],2)}
 else if(a===3){s.part(s=>{const p=bz([-16,-10],[-28,-22],[-30,-46]);s.tube(p,q=>1+5.4*sin(PI*Math.pow(q,.8)),(q,k,u,v)=>abs(k)<.14?CR[2]:q>.72?CL[1][k<0?4:3]:floor(q*26+abs(k)*3)%5<1?CR[3]:CR[k<0?5:4])},INK,2)}
 else if(a===4)btn(s,-16,-9);
 else s.part(s=>s.at(-16,-14,s=>{for(let i=0;i<5;i++){const n=i/5*TAU-1.2;s.part(s=>s.ell(cos(n)*5.4,sin(n)*5.4,4.2,4.2,(a,b,u,v)=>CR[a+b<-.2?5:a+b<.6?4:3]),CR[1])}s.ell(0,0,2.6,2.6,(a,b)=>GD[a+b<0?4:3])}),INK,2)};
const btn=(s,x,y,c=CL[0])=>s.part(s=>{s.ell(x,y,5,5,(a,b)=>c[a*a+b*b>.62?(a+b<0?5:3):a+b<0?3:4]);for(const[i,j]of[[-2,-2],[1,-2],[-2,1],[1,1]])s.p(x+i,y+j,INK);s.ln(x-2,y-2,x+1,y+1,CR[5])},c[0]);
const knit=(r,sc=1)=>(q,k,u,v,L)=>{let i=L>.5?4:L>-.1?3:L>-.6?2:1;const fold=sin(k*5.2+q*3);if(fold>.86)i=max(1,i-1);else{const a=((floor(u+99)%6)+6)%6,z=((floor(v)+(a<3?a:5-a))%5+5)%5;if(z===0&&i>1&&i<5&&floor(u+99)%6!==5)i+=L>.1?1:-1}return r[clamp(i,0,5)]};
const stitch=(s,p,c,on=2,off=2)=>{let d=0;for(let i=0;i+1<p.length;i++){const n=max(1,round(hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])));for(let j=0;j<n;j++,d++)if(d%(on+off)<on)s.p(lerp(p[i][0],p[i+1][0],j/n),lerp(p[i][1],p[i+1][1],j/n),c)}};
const cloth=(r,fs)=>(u,v,k,m)=>{let L=-k*.62-m*.5+.35;for(const[x0,y0,x1,y1,w,a]of fs){const dx=x1-x0,dy=y1-y0,t=clamp(((u-x0)*dx+(v-y0)*dy)/(dx*dx+dy*dy)),e=(u-x0-dx*t)*(dy>0?1:-1),d=abs(hypot(u-x0-dx*t,v-y0-dy*t));if(d<w*(1-t*.6))L+=e>0?-a:a*.7}return r[L>.62?5:L>.3?4:L>-.12?3:L>-.55?2:1]};
function bigBody(s,who,K,f){const H=K.H,r=K.ct,c=K.l.coat,w=(H?1:.9)*(K.w||1),sc=K.sc,X=x=>x*w;
 s.part(s=>s.poly(spl([[X(-45),2],[X(-44),-13],[X(-36),-25],[X(-20),-32],[0,-34],[X(20),-32],[X(35),-25],[X(43),-13],[X(44),2]],0),cloth(r,[[X(-30),-24],[X(-33),-24,X(-27),2,2.6,.45],[X(-40),-18,X(-36),2,2.4,.4],[X(-28),-29,X(-38),-20,2,.3],[X(31),-22,X(26),2,2.6,.45],[X(38),-18,X(35),2,2.4,.4],[X(-18),-20,X(-14),2,3,.3],[X(20),-18,X(17),2,3,.35]].filter(q=>q.length>4))),r[0]);
 if(c===3){s.poly([[X(-34),-26],[X(-46),-10],[X(-46),2],[X(-31),2],[X(-28),-20]],cloth(CR,[[-38,-16,-37,2,3,.4]]));s.poly([[X(34),-26],[X(45),-10],[X(45),2],[X(30),2],[X(28),-20]],cloth(CR.map((q,i)=>CR[max(0,i-1)]),[[38,-16,37,2,3,.4]]));s.part(s=>s.rows(-26,-12,['7787787','8787878','7878787','8778778','7787877','8787787'],{7:CL[3][3],8:CL[3][2]}),CR[4])}
 else if(c===2){for(let i=0;i<2;i++){const p=bz([X(-45),-12+i*5],[0,6+i*5],[X(44),-12+i*5]);s.tube(p,[1.2,1.2],CR[i?3:4])}for(let x=-40;x<42;x+=6)s.r(X(x),-6+(1-(x/44)**2)*7-5,2,2,CR[4])}
 else{stitch(s,bz([X(-35),-24],[X(-31),-14],[X(-32),2]),r[5]);stitch(s,bz([X(34),-24],[X(30),-14],[X(31),2]),r[4]);
  // front opening, lapels
  s.poly([[-9,-32],[11,-32],[6,2],[-4,2]],(u,v,k)=>CR[k<-.2?3:k<.5?2:1]);if(H)for(let y=-14;y<0;y+=5){s.ln(-2,y,4,y+2,BT[1]);s.ln(4,y,-2,y+2,BT[1])}
  s.part(s=>s.poly([[-17,-33],[-8,-30],[-3,2],[-13,2],[-18,-14],[-23,-20]],(u,v,k)=>r[k<-.3?5:k<.5?4:3]),r[0],2);s.part(s=>s.poly([[18,-33],[10,-30],[5,2],[13,2],[19,-14],[24,-20]],(u,v,k)=>r[k<-.2?4:k<.4?3:2]),r[0],2);stitch(s,[[-15,-28],[-20,-19],[-15,-13],[-10,2]],r[2]);stitch(s,[[16,-28],[21,-19],[16,-13],[11,2]],r[1]);
  if(!H){stitch(s,bz([X(-27),-28],[X(-24),-14],[X(-24),2]),GD[3],1,1);stitch(s,bz([X(27),-28],[X(24),-14],[X(24),2]),GD[2],1,1)}
  for(const y of[-9,-1])s.part(s=>s.ell(-9.6,y,2.4,2.4,(a,b)=>GD[a+b<-.2?5:a+b<.7?3:2]),r[0])}
 if(K.l.acc===4)btn(s,X(-27),-13,CL[3])}
function bigScarf(s,K,f,st){const sc=K.sc,H=K.H,w=(i,a=1)=>swy(f,i,a);
 if(!st){if(H)s.part(s=>{const p=spl([[16,-32],[30,-36+w(1)],[42,-28+w(2,1.6)],[54,-31+w(3,2.4)],[66,-24+w(4,3)]]);s.tube(p,q=>6+q*2.6-(q>.94?(q-.94)*30:0),knit(sc.map((c,i)=>sc[max(0,i-1)])));for(let i=0;i<4;i++)s.ln(64+i%2,-29+i*3+w(4,3),70,-29+i*3.4+w(5,3),sc[3])},sc[0]);return}
 if(H){s.part(s=>{const p=spl([[11,-26],[15,-14],[13+w(1,.6),0],[14+w(1),6]]);s.tube(p,q=>6+q*2,knit(sc))},sc[0],2);s.part(s=>s.tube(spl([[-22,-38],[-13,-29],[2,-25],[16,-29],[24,-39]]),q=>7.4+sin(q*PI)*1.4,knit(sc)),sc[0],3);s.part(s=>s.tube(spl([[-20,-44],[-9,-36],[4,-34],[15,-37],[22,-45]]),q=>5+sin(q*PI)*1,knit(sc)),sc[0]);s.part(s=>s.ell(12,-27,6,6.4,(a,b,u,v)=>knit(sc)(.3,a,u,v,s.lt(a,b))),sc[0])}
 else{s.part(s=>s.tube(spl([[-19,-40],[-10,-31],[3,-27.6],[14,-31],[20,-41]]),q=>6.4+sin(q*PI),knit(sc)),sc[0],3);s.part(s=>s.poly(spl([[-4,-28],[5,-28],[10,-18],[8,-11],[3,-7],[-3,-9],[-8,-13],[-8,-20]],1),cloth(sc,[[0,-26,5,-7,4,.5],[-3,-26,-4,-8,3,.45],[3,-26,9,-13,2,.3]])),sc[0],2);s.part(s=>s.ell(0,-26,5,4,(a,b,u,v)=>knit(sc)(.3,a,u,v,s.lt(a,b))),sc[0])}}
const H0=K=>K.H&&(K.l.hair===0||K.l.hair===5);
const mouthK=(o,t)=>typeof o.talk==='number'?(o.talk>.05?[3,0,1,4,2][min(4,floor(o.talk*5))]:-1):o.talk?floor(t*9)%6:-1;
const blinkK=(o,t)=>o.blink!==undefined?(typeof o.blink==='number'?1-o.blink:o.blink?0:1):(z=>z<.07?.55:z<.17?0:z<.24?.55:1)(((t%4)+4)%4-3.1<0?9:t%4-3.1);
function big(g,who,x,y,o={}){if(who==='granny')return bigGranny(g,x,y,o);if(NB[who])return bigNpc(g,who,x,y,o);who=WHO(who);const t=o.t||0,K=kit(who,o.look),f=((floor(t*10)%24)+24)%24,M=MOOD[o.mood]||MOOD.calm,op=round(clamp(blinkK(o,t))*4)/4,tk=mouthK(o,t);
 const c=skin('B'+who+K.k+[o.mood,f,op,tk,!!o.flip],o.rim,()=>{const s=new S(180,150,88,132,o.flip),b=round(.6-.6*cos(f/24*TAU)),hb=round(.7-.7*cos(f/24*TAU-.9)),dx=M.m==='sad'||M.m==='down'?1:0,dy=M.m==='down'?3:M.m==='oh'?-1:0;
  s.oy+=b;s.at(1+dx,-65-b+hb+dy,s=>BH[K.l.hair](s,K.h,f,0,64));bigScarf(s,K,f,0);bigBody(s,who,K,f);
  s.at(1+dx,-65-b+hb+dy,s=>bigFace(s,who,K,M,op,tk,f));bigScarf(s,K,f,1);s.at(1+dx,-65-b+hb+dy,s=>{BH[K.l.hair](s,K.h,f,1,64);if(H0(K))s.brow();bigAcc(s,K.l.acc,1)});
  s.b.fill(0,132*180);return s.raw()});
 blit(g,c,x,y)}
// full standing figure (about 160 px) for the wardrobe
function figure(g,who,x,y,o={}){who=WHO(who);const t=o.t||0,K=kit(who,o.look),f=floor(t*10+1e-6)%24,M=MOOD[o.mood||'calm'],op=round(clamp(blinkK(o,t))*4)/4;
 blit(g,skin('F'+who+K.k+[o.mood,f,op,!!o.flip],o.rim,()=>{
 const s=new S(190,200,95,190,o.flip),H=K.H,r=K.ct,ct=K.l.coat,b=round(.5-.5*cos(f/24*TAU)),hb=round(.6-.6*cos(f/24*TAU-.9)),hy=-113+hb,long=ct===1,sw=swy(f,2,.9),Pn=K.pt,sl=ct===3?CR:r,sld=sl.map((c,i)=>sl[max(0,i-1)]);
 s.at(0,hy,s=>BH[K.l.hair](s,K.h,f,0,58));s.at(0,-48+b,s=>bigScarf(s,K,f,0));
 // legs and boots
 for(const[d,ry]of[[1,0],[-1,1]]){const R0=d>0?Pn.map((c,i)=>Pn[max(0,i-1)]):Pn;s.part(s=>s.poly(spl([[d*1,-46],[d*13,-46],[d*14.6,-30],[d*13.4,-14],[d*4.6,-14],[d*3,-28]],1),cloth(R0,[[d*4,-40,d*11,-34,3,.5],[d*12,-26,d*6,-21,2.6,.5],[d*5,-19,d*12,-17,2,.4]])),Pn[0]);
  s.part(s=>{s.poly(spl([[d*9-7,-19],[d*9+7,-19],[d*9+6.4,-9],[d*9+(d>0?12:7),-4],[d*9+(d>0?12:7),0],[d*9-(d>0?7:12),0],[d*9-(d>0?7:12),-4],[d*9-6.4,-9]],1),cloth(BT,[[d*9-6,-11,d*9+5,-10,2.4,.5],[d*9-6,-7,d*9+4,-6,2,.4]]));s.r(d*9-(d>0?7:11),-2,18,2,BT[0]);s.r(d*9-7,-20,14,3,BT[4]);s.r(d*9-7,-18,14,1,BT[2]);for(let i=0;i<3;i++){s.ln(d*9-3,-15+i*3,d*9+2,-14+i*3,CR[3])}s.r(d*9-2,-5,4,1,BT[5])},BT[0])}
 s.oy+=b;const hem=long?-19:ct===2?-40:-35,fl=long?21+abs(sw):17.4;
 // far arm sits behind the coat, near arm in front
 const am=(p,c,hnd,fl)=>{s.part(s=>s.tube(spl(p),q=>7.4-q*1.6,(q,k,u,v,L)=>{let i=L>.5?4:L>-.1?3:L>-.6?2:1;if(abs(q-.52)<.035&&k>-.5||abs(q-.6)<.02)i=max(1,i-1);return c[i]}),c[0]);const e=p[p.length-1],a=p[p.length-2],n=hypot(e[0]-a[0],e[1]-a[1]),ux=(e[0]-a[0])/n,uy=(e[1]-a[1])/n,cu=ct===3?K.pt:H?CL[1]:GD;
   s.part(s=>s.ell(e[0]+hnd[0],e[1]+hnd[1],4.8,5.4,(a,b,u,v)=>K.sk[b>.55?(floor(u)%2?1:2):s.lt(a,b)>.2?4:3]),K.sk[0]);s.part(s=>s.poly([[e[0]-ux*4-uy*7,e[1]-uy*4+ux*7],[e[0]+ux*2-uy*7,e[1]+uy*2+ux*7],[e[0]+ux*2+uy*7,e[1]+uy*2-ux*7],[e[0]-ux*4+uy*7,e[1]-uy*4-ux*7]],(u,v,k,m)=>m<.2?cu[5]:cu[k<-.4?4:k<.4?3:2]),cu[0])};
 am(H?[[18,-74],[30,-63],[27,-51]]:[[17,-74],[25,-62],[24,-47]],sld,H?[-1,6.6]:[0,6.6]);
 if(!H||1)am(H?[[-18,-74],[-25,-61],[-26,-47]]:[[-17,-74],[-26,-62],[-24,-48]],sl,H?[0,6.8]:[.6,6.6]);
 if(ct!==2)s.part(s=>s.poly([...spl([[-fl+sw*.8,hem],[-fl*.86,(hem-55)/2],[-15.4,-55],[-19,-66],[-20.4,-77],[-13,-82],[0,-84],[13,-82],[20.4,-77],[19,-66],[15.4,-55],[fl*.86,(hem-55)/2],[fl+sw*.8,hem]],0,5),[fl*.5+sw,hem+3],[2,hem+1],[1,hem-2],[0,hem+1],[-fl*.5+sw,hem+3]],ct===3?(u,v,k,m)=>(abs(u+1)<5?CR[k<-.1?4:3]:cloth(r,[[-14,-74,-11,-58,3,.4],[13,-74,10,-56,3,.4]])(u,v,k,m)):cloth(r,[[-13,-74,-10,-56,3,.4],[12,-72,10,-56,3,.4],[-9,-50,-14,hem,3,.5],[8,-50,13,hem,3,.5],[-3,-48,-5,hem,2,.35]])),r[0],2);
 if(ct===0||long){s.ln(1,-70,1,hem+1,r[0]);s.ln(0,-70,0,hem+1,r[5]);s.part(s=>s.poly([[-11,-82],[-4,-80],[0,-62],[-6,-66],[-13,-72]],(u,v,k)=>r[k<0?5:4]),r[0]);s.part(s=>s.poly([[12,-82],[6,-80],[1,-62],[7,-66],[14,-72]],(u,v,k)=>r[k<0?4:3]),r[0]);
  for(let i=0;i<(long?3:2);i++)s.part(s=>s.ell(-4,-61+i*(i>1?9:7)+(i>1?2:0),1.9,1.9,(a,b)=>GD[a+b<0?5:3]),r[0]);stitch(s,[[-fl+2+sw*.6,hem-3],[-7,hem-1],[0,hem-3]],long?GD[4]:r[5]);stitch(s,[[2,hem-3],[8,hem-1],[fl-2+sw*.6,hem-3]],long?GD[3]:r[4]);
  s.part(s=>s.poly([[7,-44],[15,-45],[16,-36],[8,-35]],(u,v,k)=>r[k<-.6?4:2]),r[0]);stitch(s,[[8,-42],[15,-43]],r[4],1,1);if(H){s.part(s=>s.rows(-13,-45,['444444','434344','344434','443434','444444'],{4:CL[3][4],3:CL[3][3]}),r[0]);for(const[i,j]of[[-14,-44],[-14,-42],[-7,-43],[-7,-41],[-11,-46],[-9,-40]])s.p(i,j,CR[5])}}
 if(ct===3){for(let y=-70;y<-57;y+=4){s.ln(-4,y,2,y+2,BT[1]);s.ln(2,y,-4,y+2,BT[1])}s.part(s=>s.rows(-15,-46,['777777','787877','778787','787777','777777'],{7:CL[4][3],8:CL[4][4]}),CR[4]);s.part(s=>s.rows(8,-68,['77777','78787','77877','77777'],{7:CL[3][3],8:CL[3][2]}),CR[4]);stitch(s,[[-17,hem-1],[16,hem-1]],CR[4])}
 if(ct!==2)s.part(s=>{s.poly([[-15.6,-56],[15.6,-56],[16,-51],[-16,-51]],(u,v,k)=>BT[v>-52?1:k<-.5?4:k<.3?3:2]);s.part(s=>s.r(-3,-57,7,6,GD[3]),BT[0]);s.r(-3,-57,7,1,GD[5]);s.r(-1,-55,3,3,BT[1]);if(H){s.r(-14,-53,4,7,BT[3]);s.r(-14,-53,4,2,BT[4])}},BT[0],1);
 else s.part(s=>{s.poly(spl([[-12,-83],[0,-85],[12,-83],[26,-70],[34+sw,-50],[20,-41],[3+sw,-34],[-16,-41],[-34+sw,-50],[-26,-70]],1,5),cloth(r,[[-16,-76,-24,-44,4,.45],[-6,-72,-9,-40,3,.4],[7,-74,10,-40,3,.45],[17,-74,25,-46,4,.45]]));for(let u=-33;u<35;u++){const z=-35-(u*u)*.0135;s.p(u+sw*.5,z-6,CR[4]);s.p(u+sw*.5,z-5,CR[3]);if((u+60)%4<2)s.p(u+sw*.5,z-3,CL[3][4]);if((u+60)%3===0){s.p(u+sw*.5,z-1+2,CR[3]);s.p(u+sw*.5,z+2,CR[2])}}},r[0],2);
 if(K.l.acc===4)btn(s,-12,-72,CL[3]);
 s.at(0,hy-b,s=>bigFace(s,who,K,M,op,-1,f));s.at(0,-48,s=>{s.clipY=1;bigScarf(s,K,f,1)});s.at(0,hy-b,s=>{BH[K.l.hair](s,K.h,f,1,58);if(H0(K))s.brow();bigAcc(s,K.l.acc,1)});
 return s.raw()}),x,y)}
// Granny, the net-mender: about 75, soft round face, spectacles low on the nose, bun full of needles
function grannyFace(s,M,op,tk,f){const k=SK[3],h=HR[4],fl=s.fl?-1:1,w1=mix(k[2],k[1],.45),w2=mix(k[3],k[2],.75),wr=(p,c=w1)=>spl(p).forEach(([a,b])=>s.p(a,b,c));
 s.part(s=>{s.ell(-20,6,3.6,6,k);s.ell(-19.6,6.4,1.6,3.6,k[1]);s.r(-21,12,2,2,GD[4])},k[1]);
 s.part(s=>s.poly(spl([[-18,-13],[-20,-2],[-20.6,8],[-18,17],[-11,23.4],[-2,26],[6,26],[13,22.6],[18.4,16],[19.6,7],[18.4,-4],[15,-17],[0,-21]],1),(u,v,q)=>{const x=u*fl;if(((u+12*fl)/6)**2+((v-13)/4)**2<1)return k[4];if(((u-1)/10)**2+((v+11)/4)**2<1)return k[4];if(q*fl>.84||v>23.6||q*fl>.66&&v>15&&x>8)return k[2];return k[3]}),k[0]);
 for(const x of[-15,10])for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2&&!((i===0||i===5)&&(j===0||j===3)))s.p(x+i,13+j,mix(k[3],BLUSH,.5));
 // wrinkles: brow, crow's feet, bags, laugh lines, chin
 wr([[-9,-11],[-2,-12.4],[6,-11.4]],w2);wr([[-6,-8.6],[1,-9.6],[8,-8.8]],w2);
 for(const[x,d]of[[-16,-1],[17,1]]){s.ln(x,1,x+d*2,0,w2);s.ln(x,4,x+d*2,5,w2)}
 wr([[-1,13.6],[-5,16.6],[-6.6,21]]);wr([[9,13.6],[13,16.6],[13.6,20]]);wr([[-12,20],[-10,23]],w2);wr([[0,24],[4,24.6],[8,24]],w2);
 // droopy eyes with small irises
 const L=mix(INK,k[0],.25),o=M.o*op;for(const[cx,d]of[[-7,-1],[11,1]]){const w=5;
  if(op<.35||M.m==='smile'){for(let u=-w;u<=w;u++){const y=5+(1-(u/w)**2)*(M.m==='smile'?-2.4:1.6);s.p(cx+u,y,L);if(abs(u)<4)s.p(cx+u,y-1,k[1])}}
  else{const tp=u=>4.8-2.5*o*sqrt(1-min(1,abs(u/5.4))**2)+max(0,u*d)*.46,bt=u=>4.8+2.5*sqrt(1-min(1,abs(u/5.4))**2),g=M.g||[0,0];
   for(let u=-w+.5;u<w;u++)for(let v=0;v<9;v++)if(v+.5>tp(u)&&v+.5<bt(u)){const a=hypot(u-g[0]-.5,v+.5-5-g[1]*.5);s.p(cx+u,v,a<1.1?INK:a<2.3?U('#5b7fa6'):v+.5<tp(u)+1?SCL:WHT)}
   s.p(cx+g[0]-.5*fl,3.6+g[1]*.5,WHT);for(let u=-w;u<=w;u++){s.p(cx+u,tp(u)-.6,L);s.p(cx+u,tp(u)-1.6,k[2]);s.p(cx+u,tp(u)-2.6,abs(u)<4?w1:0)}s.p(cx+d*6,tp(w*d)+.6,L)}
  for(let u=-3;u<=4;u++)s.p(cx+u*d,9.4+(1-(u/4)**2)*1.2,w2);
  for(let i=0;i<=8;i++){const u=i/8,y=-4.8+lerp(M.b[0],M.b[1],u)*.7-sin(u*PI)*1.2+u*1.6;s.p(cx-d*4+d*i,y,h[3]);s.p(cx-d*4+d*i,y+1,h[u<.7?2:3])}}
 // round nose
 s.ell(5.4,12,3.2,2.6,(a,b)=>a*fl+b>.7?k[2]:a*fl+b<-.4?k[4]:k[3]);s.r(3,14,6,1,k[1]);s.p(2,13,k[1]);s.p(9,13,k[1]);s.p(4,11,WHT);
 // spectacles
 for(const cx of[-7,11]){for(let a=0;a<60;a++){const q=a/60*TAU;s.p(cx+.5+cos(q)*7,6+sin(q)*6.4,GD[sin(q)<-.5?4:sin(q)<.4?2:1])}s.p(cx-3,2,mix(k[4],WHT,.8));s.p(cx-4,3,mix(k[4],WHT,.8));s.p(cx-4,4,mix(k[4],WHT,.6))}
 s.ln(0,5,3,5,GD[4]);s.p(0,6,GD[2]);s.p(3,6,GD[2]);s.ln(-14,4,-19,2,GD[3]);
 // thin lips
 const x=4,y=19.4,D=mix(k[1],LIP,.55),lip=U('#b0605a');if(tk>0||M.m==='oh'){const q=M.m==='oh'?3.4:[0,1.4,2.6,1.2,2,0][tk%6]||.8;s.ell(x,y+.6,M.m==='oh'?3:5,q,(a,b)=>b>.4&&q>2?TNG:LIP);s.r(x-3,y+q+1,6,1,lip)}
 else{const c={calm:-.055,smile:-.1,wavy:0,down:.07,grit:.03}[M.m],w=M.m==='smile'?7:6;for(let u=-w;u<=w;u++)s.p(x+u,y+c*(u*u)+1.4+(M.m==='wavy'?sin(u)*.6:0),D);s.r(x-2,y+2.6,5,1,lip);if(c<0){s.p(x-w-1,y-1.6+(w===7?-2:0),w1);s.p(x+w+1,y-1.6+(w===7?-2:0),w1)}}
 if(M.tr){const y=(f%24)/24*8;s.r(-12,13+y,2,3,TEAR);s.p(-12,13+y,WHT)}}
function grannyHair(s,f,st){const h=HR[4],nd=(a,b,c,r)=>{s.part(s=>{s.tube([a,b],[1.3,.7],(q,k)=>BT[k<0?5:3]);s.ell(a[0],a[1],r,r,c)},INK)};
 if(!st){s.poly([[-10,14],[11,14],[15,40],[-15,40]],(u,v,q)=>SK[3][v<29?1:abs(q)<.12||abs(q-.5)<.1?1:2]);nd([-21,-49],[6,-29],CL[1],3);nd([14,-51],[-8,-28],CL[3],3);
  s.part(s=>s.ell(-2,-34,14,11.6,(a,b,u,v)=>{const q=atan2(b+.1,a-.1),r=hypot(a,b),n=hash(floor(q*3.4+r*4+30),3),L=s.lt(a,b);let i=L>.35?5:L>-.1?4:L>-.6?3:2;if(n<.28)i--;if(abs(sin(q*1.5+r*5))<.14)i-=2;return h[clamp(i,1,5)]}),h[1]);s.part(s=>s.tube(bz([-13,-25],[-2,-21],[9,-25]),[1.6,1.6],CL[2]),CL[2][0]);
  s.part(s=>s.ell(0,-4,22.6,20,h[2]),h[0]);return}
 s.part(s=>s.poly(spl([[-22,8],[-23.6,-6],[-19,-19],[-9,-26],[3,-27],[14,-22],[20.4,-10],[20.6,4],[18.4,-3],[15,-11],[8,-16],[0,-15],[-9,-13.4],[-16,-6],[-18.6,2]],1),(u,v)=>{const a=atan2(v+38,u+2),n=hash(floor(a*15),8),q=hypot(u+2,v+38);let i=(u*(s.fl?-1:1)<9?4:3);if(n<.26)i-=2;else if(n<.5)i--;if(q>18.5+n*2&&q<21.5+n*2&&abs(u+3)<14)i=5;return h[clamp(i,1,5)]}),h[1],2);
 // stray wisps
 for(const[a,b,c,i]of[[[-19,0],[-25,8],[-22,17],1],[[19,-2],[24,6],[21.6,15],2],[[-15,-20],[-23,-25],[-26,-17],3],[[13,-22],[20,-28],[23,-20],4],[[4,-15],[7,-10],[12,-9],5]])s.part(s=>s.tube(bz(a,b,[c[0]+swy(f,i,1),c[1]]),[1.4,.4],h[i===5?3:4]),i===5?0:h[1])}
function grannyBody(s,f){const r=CL[2],c=CR;s.part(s=>s.poly(spl([[-41,2],[-39,-12],[-30,-23],[-16,-31],[0,-33],[17,-31],[30,-23],[38,-12],[40,2]]),(u,v,k,m)=>{let i=-k*.6-m*.4>.3?4:-k*.6-m*.4>-.16?3:2;const a=((floor(u+v*.5)+90)%9),b=((floor(v-u*.5)+90)%9);if(a===0||b===0)i--;else if(a===1&&b===1)i=5;return r[clamp(i,1,5)]}),r[0]);
 // the shawl crosses in front, blouse and a wooden toggle
 s.poly([[-9,-32],[11,-32],[3,-8]],c[4]);for(let y=-28;y<-12;y+=3)s.p(1,y,c[2]);
 s.part(s=>s.poly([[14,-33],[24,-29],[2,0],[-8,-4]],(u,v,k)=>((floor(u)+floor(v)*2+90)%5===0)?r[2]:r[k<0?4:3]),r[0],2);s.part(s=>s.poly([[-14,-33],[-24,-29],[-4,2],[6,-4]],(u,v,k)=>((floor(u)-floor(v)*2+90)%5===0)?r[3]:r[k<.3?5:4]),r[0],2);
 // crocheted collar: scallops with holes
 for(const e of[0,1])for(let i=0;i<9;i++){const u=i/8*2-1,x=u*(20+e*2)+.5,y=-31+(1-u*u)*(9+e*.6)+e*4.4;s.part(s=>s.ell(x,y,3.8,3.6,(a,b)=>a*a+b*b<.16?r[1]:b<-.1?c[5]:b<.5?c[4]:c[3]),c[1],e)}
 s.part(s=>{s.ell(-1,-9,4.6,4.4,(a,b)=>BT[a+b<-.3?5:a+b<.6?4:3]);for(const[i,j]of[[-3,-10],[0,-10],[-3,-8],[0,-8]])s.p(i,j,INK)},BT[0],2);
 for(let i=-38;i<40;i+=4)s.ln(i,-1,i+swy(f,i*.1,.6),1,r[i%8?4:5])}
function bigGranny(g,x,y,o){const t=o.t||0,f=((floor(t*10+1e-6)%24)+24)%24,M=MOOD[o.mood]||MOOD.calm,op=round(clamp(blinkK(o,t))*4)/4,tk=mouthK(o,t);
 blit(g,skin('BG'+[o.mood,f,op,tk,!!o.flip],o.rim,()=>{const s=new S(180,150,88,132,o.flip),b=round(.6-.6*cos(f/24*TAU)),hb=round(.7-.7*cos(f/24*TAU-.9)),hy=-53+hb+(M.m==='down'?2:0);
  s.at(1,hy,s=>grannyHair(s,f,0));s.at(0,b,s=>grannyBody(s,f));const c=s.b;s.at(1,hy,s=>{s.part(s=>{grannyFace(s,M,op,tk,f)},0,3);grannyHair(s,f,1)});s.b.fill(0,132*180);return s.raw()}),x,y)}
/* ---------- townsfolk busts: the hero face with other skins, ages, hair and clothes ---------- */
const irs=(s,m)=>{const r=R(s);r.m=m;return r},bl=irs('1c2856 2c4480 5b8fc0 a9d4e8',1),br=irs('20101c 54281f 8a5230 d99b58'),gn=irs('14262b 38633d 6f9a4a c4dc84'),brm=irs('20101c 54281f 8a5230 d99b58',1);
const beard=(s,h,L,f,M,tk,sk)=>{const w=swy(f,2,1),n=(u,v,q)=>{const a=hash(floor(u*.62+40+sin(v*.25)*1.4),6);return h[clamp((q*(s.fl?-1:1)<-.35?4:q*(s.fl?-1:1)<.4?3:2)-(a<.3?1:0)+(a>.85?1:0),1,5)]};
 s.part(s=>s.poly(spl([[-19,2],[-15.6,8],[-9,14.6],[-2,14],[4,12.6],[10,14],[15.4,9],[18.6,1],[19.4,14],[14,L-6],[4+w,L],[-8+w*.6,L-4],[-17,16]],1),n),h[1],2);
 for(const[a,b,c]of[[[3,14.6],[-5,14],[-10,20]],[[4,14.6],[12,14],[15,19]]])lock(s,a,b,c,3.4,h,{sd:3});if(tk>0||M.m==='oh'||M.m==='smile')s.at(0,2.4,s=>mouth(s,3.6,18.4,M.m,tk,sk));else s.ln(0,21,7,21,sk[0])};
const age=(s,sk)=>{const c=mix(sk[2],sk[1],.4);for(const p of[[[-9,-11],[0,-12.2],[8,-11]],[[-1,14],[-4,16.4],[-5,20]],[[9,14],[12,16.4],[12.6,19]]])spl(p).forEach(q=>s.p(q[0],q[1],c));for(const[x,d]of[[-14,-1],[16.4,1]]){s.ln(x,2,x+d*2,1,c);s.ln(x,5,x+d*2,6,c)}};
const specs=(s,r)=>{for(const cx of[-7,11]){for(let a=0;a<60;a++){const q=a/60*TAU;s.p(cx+.5+cos(q)*7,4.6+sin(q)*6.4,r[sin(q)<-.5?4:sin(q)<.4?2:1])}s.p(cx-3,0,WHT);s.p(cx-4,1,WHT)}s.ln(0,4,3,4,r[4]);s.ln(-14,3,-19,1,r[3])};
const freck=(s,sk)=>{for(const[x,y]of[[-13,9],[-10,8],[-8,10],[-11,11],[9,8],[12,9],[14,8],[11,11]])s.p(x,y,sk[2])};
const weave=(r,a=.5)=>(u,v,k,m)=>{const L=-k*.6-m*.45+.3;return r[clamp((L>.5?4:L>-.1?3:L>-.5?2:1)+((floor(u)+floor(v)*2+900)%5===0?-1:0),0,5)]};
const straw=(u,v,k=0,m=.5)=>{const z=floor(v+u*u*.012)+floor(u*.5);return GD[clamp((k<-.3?4:k<.4?3:2)+(z%3===0?-1:0)+(m<.2?1:0),1,5)]};
const mothS=(s,x,y,f,i)=>{const w=abs(sin((f/24+i*.3)*TAU*2));for(const d of[-1,1])s.poly([[x,y],[x+d*(2+4*w),y-4],[x+d*(3+4*w),y+1],[x+d*2,y+3]],CR[d<0?5:4]);s.r(x,y-2,1,5,BT[2])};
const NB={
 captain:{ir:bl,b(s,K,f){s.ell(0,2,21,18,K.h[2])},
  t(s,K,f,M,tk){const n=CL[4],h=K.h;age(s,K.sk);beard(s,h,44,f,M,tk,K.sk);for(const x of[-19,18])s.part(s=>s.tube([[x,-10],[x*1.06,4]],[4,2.6],hairTone(h,4,x)),h[1]);
   s.part(s=>s.poly(spl([[-21,-13],[-27,-27],[-20,-37],[0,-41],[22,-37],[28,-26],[21,-13],[0,-16]],1),(u,v,k,m)=>n[clamp((k<-.4?3:k<.3?2:1)+(m<.3?1:0),0,5)]),INK,3);s.part(s=>s.poly([[-21,-19],[0,-22],[21,-19],[21,-12],[0,-15],[-21,-12]],(u,v,k,m)=>n[m<.2?1:0]),INK);for(let u=-20;u<21;u+=2)s.r(u,-20+(1-(u/21)**2)*-3+1,1,1,GD[4]);
   s.part(s=>s.poly(spl([[-20,-13],[0,-17],[20,-13],[15,-7],[0,-10],[-15,-7]],1),(u,v,k,m)=>PT[m<.35?4:1]),INK,2);s.part(s=>{s.ell(1,-25,5,5,(a,b)=>GD[a+b<-.2?5:a+b<.6?3:2]);s.r(0,-28,2,7,GD[1]);s.r(-1,-26,4,1,GD[1])},GD[0]);
   const j=(f%24)/24;s.part(s=>{s.tube(bz([8,21],[14,23],[18,22]),[1.2,1.2],BT[3]);s.poly([[16,16],[23,16],[22,24],[17,24]],BT)},BT[0]);s.r(17,15,5,1,U('#f9a03f'))},
  c(s,K,f){for(const d of[-1,1])s.part(s=>{s.ell(d*33,-24,10,4.6,(a,b)=>GD[b<-.2?5:b<.4?3:2]);for(let i=-9;i<10;i+=2)s.r(d*33+i,-21,1,5,GD[i%4?3:4])},GD[0],1)}},
 kid:{ir:gn,dy:12,w:.72,b(s,K,f){BH[5](s,K.h,f,0,50)},t(s,K,f){freck(s,K.sk);BH[5](s,K.h,f,1,50)},
  c(s,K,f){s.at(-26,-18+swy(f,1,.6),s=>s.part(s=>{s.poly([[-13,0],[13,0],[8,9],[-8,9]],(u,v,k)=>CR[k<-.2?5:k<.4?4:3]);s.poly([[-8,0],[0,-15],[0,0]],CR[5]);s.poly([[0,-15],[8,0],[0,0]],CR[3]);s.ln(-13,0,12,0,CR[2])},INK))}},
 seller:{ir:br,b(s,K,f){BH[5](s,K.h,f,0,50)},t(s,K,f){const c=CL[0],h=K.h;for(const[a,b,q,i]of[[[-14,-12],[-19,-2],[-18,12],1],[[14,-14],[19,-4],[18,8],2]])lock(s,a,b,q,4.4,h,{w:swy(f,i),sh:2});
   s.part(s=>s.poly(spl([[-22,-4],[-23,-20],[-12,-31],[2,-33],[16,-29],[22,-17],[20,-5],[12,-14],[0,-17],[-12,-13]],1),(u,v,k,m)=>{const d=((floor(u)+30)%9-4)**2+((floor(v+(floor((u+30)/9)%2)*4)+90)%9-4)**2;return d<3?CR[4]:c[clamp((k<-.3?4:k<.4?3:2)-(sin(u*.5+v*.3)>.8?1:0),1,5)]}),c[0],3);
   s.part(s=>{s.ell(18,-26,7,6,c);s.poly([[20,-27],[33,-37+swy(f,1)],[30,-26]],c);s.poly([[21,-24],[36,-20+swy(f,2)],[25,-17]],c[2])},c[0]);for(const x of[-19,19])s.part(s=>{s.ell(x,14+swy(f,3,.4),3.2,3.6,(a,b)=>a*a+b*b<.3?0:GD[a<0?5:3])},0)},
  c(s,K,f){s.part(s=>s.poly([[-17,-14],[19,-14],[23,3],[-21,3]],cloth(CR,[[-8,-12,-10,2,3,.3],[10,-12,12,2,3,.3]])),CR[1]);s.ln(-17,-15,-20,-30,CR[4]);s.ln(-16,-15,-19,-30,CR[3]);s.ln(19,-15,22,-29,CR[3]);for(const[x,y,r,i]of[[-38,-6,7,3],[-27,-3,6,4],[33,-5,7,1],[42,-2,5,2]])s.part(s=>s.ell(x,y,r,r,(a,b,u,v)=>CL[i][clamp((a+b<-.4?5:a+b<.4?3:2)-((floor(u+v*.6)+90)%3===0?1:0),0,5)]),CL[i][0])}},
 tailor:{ir:brm,b(s,K,f){s.ell(0,-3,21,19,K.h[1])},t(s,K,f,M,tk){const h=K.h;age(s,K.sk);specs(s,GD);crown(s,h,{px:-7,clip:(u,v)=>v<-15-(u+7)*.16&&!(u<-9&&v>-13)||abs(u)>16.5&&v<4,band:1});lock(s,[-7,-26],[10,-28],[20,-13],5.4,h,{sd:2,sh:2});lock(s,[-7,-25],[-17,-23],[-19,-9],4.4,h,{sd:4,sh:1});
   for(const[c,b]of[[[-8,18.6],[-3,13]],[[15,18],[10,13]]])lock(s,[3.6,15.4],b,[c[0],c[1]-2],2.6,h);s.p(-9,15,h[4]);s.p(16,15,h[3])},
  c(s,K,f){for(const d of[-1,1]){const p=spl([[d*13,-35],[d*17,-22],[d*13+swy(f,d+2,.7),-8],[d*14+swy(f,d+3,1),4]]);s.part(s=>s.tube(p,q=>3.4,(q,k,u,v)=>floor(q*22)%2&&k>.1?INK:CL[3][k<-.4?5:4]),CL[3][0],2)}s.part(s=>{s.ell(-33,-13,7,6,(a,b)=>CL[0][a+b<-.3?4:a+b<.5?3:2])},CL[0][0],1);for(const[x,y,c]of[[-37,-22,5],[-32,-24,4],[-28,-21,5]]){s.ln(x,y,-33+(x+33)*.4,-15,ST[3]);s.r(x-1,y-1,2,2,c===5?CR[5]:CL[1][4])}}},
 fisher:{ir:bl,b(s,K,f){s.ell(0,-1,21,19,K.h[1]);const c=CL[3];s.part(s=>s.poly([[-20,-10],[-31,10],[-24,16],[20,16],[26,8],[20,-10]],c[1]),c[0])},t(s,K,f,M,tk){const c=CL[3];beard(s,K.h,32,f,M,tk,K.sk);
   s.part(s=>s.poly(spl([[-19,-12],[-20,-26],[-10,-37],[4,-38],[17,-31],[20,-15],[0,-20]],1),cloth(c,[[-8,-35,-10,-16,4,.4],[8,-35,11,-16,4,.45]])),c[0]);s.part(s=>s.poly(spl([[-18,-19],[0,-24],[19,-19],[30,-7],[22,-6],[10,-13],[0,-14],[-13,-11],[-23,1],[-32,3],[-26,-9]],1),(u,v,k,m)=>c[k<-.3?5:k<.4?4:3]),c[0],3);
   s.part(s=>{s.tube(bz([9,-29],[15,-28],[14,-22]),[.8,.8],ST[3]);s.p(12,-23,ST[4]);s.poly([[7,-31],[1,-36],[3,-29]],CL[1][4])},INK)},
  c(s,K,f){for(let y=-14;y<3;y+=8)s.part(s=>{s.r(-14,y,9,3,BT[3]);s.r(-14,y,9,1,BT[5]);s.r(5,y,7,3,BT[2])},BT[0])}},
 mothkeeper:{ir:gn,b(s,K,f){BH[1](s,K.h,f,0,64)},t(s,K,f){BH[1](s,K.h,f,1,64);
   // a wide hat with a net let down in front
   s.part(s=>s.poly(spl([[-15,-19],[-14,-32],[-5,-39],[8,-39],[17,-31],[18,-19]],1),weave(CR)),CR[1]);s.part(s=>s.ell(1,-20,41,8.4,(a,b,u,v)=>CR[clamp((b<-.1?5:a<0?4:3)-((floor(u*.6)+floor(v))%4===0?1:0)-(b>.62?2:0),1,5)]),CR[0],2);s.part(s=>s.poly([[-14,-26],[17,-26],[18,-21],[-15,-21]],CL[5]),CL[5][0]);
   for(let y=-12;y<38;y++)for(let x=-34;x<36;x++){const e=34-max(0,y-6)*.12+swy(f,y*.08,1),d=abs(x-1);if(d<e&&(d>26||y>24?(x+y)%2===0:d>e-1||(x+y+200)%7===0&&(x-y+200)%7===0))s.p(x,y,CR[y>30?3:d>30?3:5])}mothS(s,-25,-30,f,0);mothS(s,31,-23,f,1);mothS(s,20,-41,f,2)},c(){}},
 stagehand:{ir:gn,b(s,K,f){BH[4](s,K.h,f,0,64)},t(s,K,f){const c=CL[7];freck(s,K.sk);BH[4](s,K.h,f,1,64);s.part(s=>s.poly(spl([[-22,-14],[-26,-27],[-13,-37],[8,-37],[25,-29],[24,-16],[0,-22]],1),(u,v,k,m)=>{const e=(floor(u/6)+floor(v/6)+90)%2;return c[clamp((k<-.3?4:k<.4?3:2)-e,1,5)]}),c[0],2);s.part(s=>s.poly(spl([[-6,-22],[14,-23],[31,-15],[29,-11],[12,-15],[-5,-16]],1),(u,v,k,m)=>c[m<.4?4:2]),c[0],3);s.part(s=>s.ell(0,-37,3,2,c),c[0])},
  c(s,K,f){for(let i=0;i<4;i++)s.part(s=>s.tube(bz([22+i*4,-32+i],[44+i*2,-22],[37+i*3,4]),[2.3,2.3],(q,k)=>BT[(floor(q*18)+(k<0?0:1))%3===0?3:k<0?5:4]),BT[1]);for(const x of[-22,-19]){}s.part(s=>{s.r(-31,-20,8,14,BT[3]);s.r(-31,-20,8,2,BT[5]);s.r(-29,-24,2,5,ST[3]);s.r(-26,-23,2,4,CL[0][3])},BT[0])}},
 dyer:{ir:br,b(s,K,f){BH[2](s,K.h,f,0)},t(s,K,f){const c=CL[1];BH[2](s,K.h,f,1);s.part(s=>s.poly(spl([[-22,-10],[-23,-21],[-10,-32],[6,-32],[20,-24],[22,-12],[10,-19],[-8,-18]],1),(u,v,k,m)=>((floor(u*.7+v)+90)%8<2)?c[5]:c[k<-.3?4:k<.4?3:2]),c[0],2);s.part(s=>{s.ell(-21,-17,5,4,c);s.poly([[-23,-16],[-35,-20+swy(f,1)],[-31,-10]],c);s.poly([[-23,-14],[-34,-5+swy(f,2)],[-26,-4]],c[2])},c[0]);
   for(const[x,y,w,q]of[[-14,11,4,CL[3][4]],[-12,12,3,CL[3][4]],[13,-6,3,HR[6][3]],[14,-5,2,HR[6][3]],[13,16,2,CL[1][4]]])s.r(x,y,w,1,q)},
  c(s,K,f){s.part(s=>s.poly([[-18,-20],[20,-20],[26,3],[-24,3]],(u,v,k,m)=>{for(const[x,y,r,q]of[[-8,-12,5,HR[6]],[8,-5,6,CL[1]],[13,-16,3,CL[3]],[-14,-2,4,CL[3]],[1,-1,3,HR[6]]]){const d=hypot(u-x,v-y)+noise(u*.4,v*.4,3)*2;if(d<r)return q[d<r*.5?4:3]}return CR[k<-.4?5:k<.5?4:3]}),CR[1]);for(const d of[-1,1])s.tube([[d*17+1,-19],[d*19+1,-33]],[1.6,1.6],CR)}},
 farmer:{ir:bl,b(s,K,f){s.ell(0,0,21.6,18,K.h[1]);lock(s,[-14,0],[-24,12],[-22,24],7,K.h,{w:swy(f,1)});lock(s,[14,0],[24,12],[21,22],6,K.h,{w:swy(f,2)})},t(s,K,f){const h=K.h;for(const x of[-13,-10,-7,9,12,15])for(let i=0;i<3;i++)if((x+i)%2)s.p(x,10+i,mix(K.sk[3],BLUSH,.7));
   for(const[a,b,c,i]of[[[-6,-20],[-18,-14],[-19,4],1],[[8,-20],[18,-14],[19,1],2],[[2,-20],[-7,-14],[-9,-6],3],[[4,-20],[12,-15],[11,-7],4]])lock(s,a,b,c,4.6,h,{w:swy(f,i,.8),sh:2});
   s.part(s=>s.poly(spl([[-16,-18],[-15,-34],[-4,-39],[9,-38],[18,-31],[18,-18]],1),straw),GD[0]);s.part(s=>s.poly([[-16,-24],[18,-24],[19,-18],[-17,-18]],CL[0]),CL[0][0]);s.part(s=>s.ell(1,-17,38,7,(a,b,u,v)=>GD[clamp((b<-.2?5:a<0?4:3)-((floor(u*.8+a*4)+90)%3===0?1:0)-(b>.6?1:0),1,5)]),GD[0],3);for(let i=0;i<7;i++)s.ln(-36+i*12,-15,-38+i*12.6,-11+i%2,GD[3]);
   s.ln(8,20,20,15+swy(f,1,.6),GD[3]);s.ell(21,14+swy(f,1,.6),2.6,1.6,GD[4])},c(s,K,f){bigScarf(s,{...K,H:1},f,1)}},
 twins:{},weaver:{}
};
// two of them, always finishing the same thought
const NBT=[{x:-27,h:HR[1],hs:2,ct:CL[1],a:0},{x:27,h:HR[1],hs:3,ct:CL[3],a:1}];
function bigNpc(g,id,x,y,o){const t=o.t||0,f=((floor(t*10+1e-6)%24)+24)%24,M=MOOD[o.mood]||MOOD.calm,op=round(clamp(blinkK(o,t))*4)/4,tk=mouthK(o,t);if(id==='weaver')return bigWeaver(g,x,y,o,f,M,op,tk);
 blit(g,skin('BN'+id+[o.mood,f,op,tk,!!o.flip],o.rim,()=>{const s=new S(180,150,88,132,o.flip),one=(B,K,f,X)=>{const b=round(.6-.6*cos(f/24*TAU)),hb=round(.7-.7*cos(f/24*TAU-.9)),hy=-65+(B.dy||0)-b+hb+(M.m==='down'?3:0);s.ox+=(s.fl?-1:1)*0+X;s.oy+=b;s.at(1,hy,s=>B.b(s,K,f));bigBody(s,'wren',K,f);s.part(s=>{s.at(1,hy,s=>bigFace(s,'wren',K,M,op,tk,f))},0,2);if(B.c&&id!=='farmer')B.c(s,K,f);else if(B.c)B.c(s,K,f);s.at(1,hy,s=>{B.t(s,K,f,M,tk)});s.oy-=b;s.ox-=X};
  if(id==='twins')NBT.forEach((q,i)=>one({dy:13+i*2,b:(s,K,f)=>BH[q.hs](s,K.h,f,0),t:(s,K,f)=>{BH[q.hs](s,K.h,f,1);if(!i)bigAcc(s,1,1)}},{l:{coat:0,acc:0},H:true,w:.6,h:q.h,sk:SK[1],ct:q.ct,sc:q.ct,ir:br},(f+i*6)%24,q.x));
  else{const N=NPC[id],B=NB[id];one(B,{...N.K,l:{coat:N.K.l.coat,acc:0},ir:B.ir,w:B.w||1},f,0)}
  s.b.fill(0,132*180);return s.raw()}),x,y)}
// The Weaver: tall, patient, wound out of undyed cloth. Closed eyes are two stitched seams.
const WC=R('232038 45425e 77748e aba7b4 d9d3cf f6f1e6');
const ID=CL[4],wrapS=(s,p,r,i=0)=>s.part(s=>s.tube(p,r,(q,k,u,v,L)=>{const z=k*(s.fl?-1:1),n=sin(z*4.2+q*5+i),R=typeof r==='function'?r(q):r[0];if(R>2.6&&z>.62&&z<.62+1.5/R)return ID[floor(q*40)%3?3:2];return WC[clamp((z<-.72?5:n>.55?5:n>-.35?4:n>-.8?3:2)-((floor(u)+floor(v)*3+900)%5===0?1:0)-(z>.8?1:0)-(q>.94?1:0)-i,0,5)]}),WC[0],1);
function bigWeaver(g,x,y,o,f,M,op,tk){blit(g,skin('BW'+[o.mood,f,op,tk,!!o.flip],o.rim,()=>{const s=new S(180,170,88,152,o.flip),b=round(.8-.8*cos(f/24*TAU)),w=(i,a=1)=>swy(f,i,a);
 for(let i=0;i<9;i++){const X=-52+i*13;for(let y=-150;y<-40;y++)if((y+i*3)%5)s.p(X+sin(y*.05+i+f/24*TAU)*1.4,y,WC[(y+i)%11===0?5:2])}
 s.at(0,-78+b,s=>{for(const d of[-1,1])for(let i=0;i<3;i++)wrapS(s,spl([[d*4,-38],[d*(23+i*4),-26],[d*(27+i*5)+w(i),6],[d*(24+i*9)+w(i+1,1.6),62]]),q=>9-q*2-i,2-i)});
 s.part(s=>s.poly(spl([[-47,2],[-40,-20],[-22,-34],[0,-38],[22,-34],[40,-20],[47,2]],0),cloth(WC,[[-30,-26,-34,2,4,.5],[-14,-32,-10,2,4,.4],[14,-32,10,2,4,.5],[30,-26,34,2,4,.5]])),WC[0]);
 wrapS(s,[[1,-62+b],[0,-26]],q=>9+q*2,1);
 for(let i=0;i<4;i++)wrapS(s,bz([-30+i*2,-30+i*8],[0,-14+i*9],[31-i*2,-31+i*8]),[4.4,4.4],i%2);
 s.at(0,-78+b,s=>{s.part(s=>s.poly(spl([[-15,-24],[-17,-4],[-14,14],[-6,29],[2,33],[9,28],[15,13],[17,-5],[14,-25],[0,-32]],1),(u,v,k,m)=>{const q=k*(s.fl?-1:1);return WC[clamp((q<-.3?5:q<.55?4:3)-(m>.9?1:0)-((floor(u)+floor(v)*2+900)%6===0?1:0),1,5)]}),WC[0],3);
  // closed eyes: seams with short stitches; they open a little when it is moved
  const e=M.m==='oh'||M.m==='wavy';for(const cx of[-7,9]){for(let u=-5;u<=5;u++){const yy=2+(1-(u/5)**2)*(M.m==='smile'?-2.4:2.4);s.p(cx+u,yy,WC[0]);if(u%2)s.p(cx+u,yy+1,WC[1]);if(e&&abs(u)<4)s.p(cx+u,yy-2,U('#a9c4d6'))}for(let u=-4;u<5;u++)s.p(cx+u,-6+lerp(M.b[0],M.b[1],(u*(cx<0?-1:1)+4)/8)*.6,WC[2])}
  s.ln(2,3,3,12,WC[3]);s.r(1,13,4,1,WC[2]);const mw=tk>0?[0,2,3,2,2,0][tk%6]:0;for(let u=-4;u<=4;u++)s.p(2+u,20+(M.m==='smile'?-u*u*.08+1:M.m==='down'?u*u*.07:0),WC[0]);if(mw)s.ell(2,21,3.4,mw,WC[0]);
  for(let i=0;i<5;i++)s.r(-9+i*5,-14,3,1,i%2?U('#8fb0d0'):WC[2]);
  for(const d of[-1,1])wrapS(s,spl([[d*2,-34],[d*15,-28],[d*20,-6],[d*18+w(3),18],[d*25+w(4,1.6),44]]),q=>5.6-q,0);wrapS(s,bz([-16,-24],[0,-40],[16,-24]),[5,5],0)});
 for(const[x0,i]of[[-26,0],[-20,1],[24,2]]){const p=spl([[x0,-52],[x0+w(i),-30],[x0-3+w(i+1),-6]]);p.forEach((q,j)=>s.p(q[0],q[1],j%3?WC[5]:WC[3]))}
 s.b.fill(0,152*180);return s.raw()}),x,y)}
/* ---------- townsfolk: hero rig with their own proportions, heads and props ---------- */
const mv=(q,o)=>{const r={...q};for(const k in o)r[k]=[q[k][0]+o[k][0],q[k][1]+o[k][1]];return r},pt=(h,x,y,r)=>[x,y,r];
const NPC={
 granny:{K:{l:{hair:3,coat:1,acc:0},k:'g',h:HR[4],sk:SK[3],ct:NV,sc:CL[6],pt:NV,H:true},
  fix(q,d,p,n){const w=sin(p*TAU*3),S1=d==='side',o={ch:[S1?1.6:0,2.6],hd:[S1?4:0,4.6],hip:[0,.8]};const r=mv(q,o);if(n==='idle'){r.ha=S1?[8,-12+w*.6]:[-3,-11+w*.5];r.hb=S1?[6+w*1.4,-10.6-w]:[3+w,-12-w*.8]}r.m=2;return r},
  back(s,d){if(d!=='up')s.part(s=>s.ell(d==='side'?-5:0,-7.4,3.6,3.3,HR[4]),HR[4][1])},
  head(s,d,h,k,sk){s.part(s=>{if(d==='down'){s.ell(0,-.9,6.8,6.4,h,{clip:(u,v)=>v<-2.6+abs(u)*.12||abs(u)>5&&v<2});s.ln(0,-7,0,-4,h[2]);s.ln(-3,-6,-5,-3,h[2]);s.ln(3,-6,4,-3,h[2])}else if(d==='side'){s.ell(-.2,-.9,6.8,6.4,h,{clip:(u,v)=>v<-3||u<-1.4&&v<3.4});s.ln(3,-5,-3,-4,h[2]);s.ln(0,-7,-4,-6,h[2])}else{cap(s,h,'up');s.part(s=>s.ell(0,-6,3.8,3.4,h),h[1]);s.p(-1,-7,h[1])}},0,1);
   s.ln(d==='side'?-8:-3,-9,d==='side'?-2:3,d==='side'?-8:-9,GD[4]);if(d==='down'){for(const x of[-5,1]){s.r(x,-2,4,1,GD[3]);s.r(x,2,4,1,GD[2]);s.r(x-1,-1,1,3,GD[3]);s.r(x+4,-1,1,3,GD[2]);s.p(x,-1,WHT)}s.p(-1,3,sk[1])}else if(d==='side'){s.r(2,-2,4,1,GD[3]);s.r(2,2,4,1,GD[2]);s.r(1,-1,1,3,GD[3]);s.r(-1,-1,2,1,GD[2]);s.p(5,-1,WHT)}},
  noScarf:1,extra(s,d,q,p,K){const b=q.ch,r=CL[2];s.part(s=>s.poly([[b[0]-3,b[1]-1.4],[b[0]+3,b[1]-1.4],[b[0]+(d==='side'?4.4:6),b[1]+3.4],[b[0]+1,b[1]+(d==='up'?7:5)],[b[0]-(d==='side'?5:6),b[1]+3.4]],(u,v,l,m)=>v<b[1]+.6?CR[floor(u+40)%2?5:3]:(floor(u+40)+floor(v+40))%4===0?r[5]:r[l<-.2?4:3]),r[0]);if(d==='up')return;
   const h=q.ha,w=sin(p*TAU)*.8;for(let j=0;j<11;j++)for(let i=-5;i<=5;i++){const e=(i+j)%4,e2=(i-j+40)%4,y=h[1]+1+j,x=h[0]+i*(.7+j*.03)+w*j*.1;if(y<-.5&&abs(i)<5.5-(j>8?j-8:0)&&(e===0||e2===0))s.p(x,y,CL[4][e===0?4:3])}
   s.part(s=>s.tube([q.hb,[q.hb[0]+4,q.hb[1]-3.4]],[.9,.6],BT[4]),BT[1])}},
 captain:{K:{l:{hair:2,coat:1,acc:0},k:'c',h:HR[4],sk:SK[1],ct:CL[4],sc:CL[0],pt:PT,H:true},
  fix(q,d,p,n){const S1=d==='side',r=mv(q,{ch:[0,-1.6],hd:[0,-2.4],hip:[0,-.6]});if(n==='idle'){r.hb=S1?[-4.4,-12]:[7,-13];r.ha=S1?[6.4,-13]:[-7.6,-11.6]}return r},
  head(s,d,h,k,sk,p){const n=CL[4],j=round(sin(p*TAU)*.4);if(d==='down'){s.part(s=>{s.poly([[-6.4,1],[-3.4,2.4],[3.4,2.4],[6.4,1],[6,7],[3,10.4+j],[0,12+j],[-3,10.4+j],[-6,7]],h);s.ln(-3,5,-2,9,h[2]);s.ln(2,5,2,9,h[2]);s.r(-1,4,2,1,sk[0]);s.r(-4,2,3,1,h[5]);s.r(1,2,3,1,h[4])},h[1]);s.r(-5,-2,3,1,h[4]);s.r(2,-2,3,1,h[3])}
   else if(d==='side'){s.part(s=>{s.poly([[-2,-2],[-1,2],[3,2.6],[7,2.4],[7,6],[5,10+j],[2,11+j],[-1,7],[-3,3]],h);s.ln(3,5,3,9,h[2]);s.r(3,2,4,1,h[5])},h[1]);s.r(3,-2,3,1,h[4]);s.ell(-4,-.6,2.4,3.4,h)}else s.ell(0,-.4,6.6,5.6,h);
   const x=d==='side'?.6:0;s.part(s=>{s.ell(x-(d==='side'?.8:0),-6.6,7.8,4.4,n,{clip:(u,v)=>v<1.6});s.r(x-6,-6,12,2,n[1]);s.r(x-6,-6,12,1,GD[3]);if(d!=='up'){const X=d==='side'?4:0;s.r(X-1,-9,2,2,GD[5]);s.p(X,-8,GD[3])}},INK);if(d!=='up')s.part(s=>d==='side'?s.poly([[2,-5],[9,-4.4],[9,-3],[2,-3.6]],n[1]):s.r(-5,-4,10,1,n[1]),INK)},
  noScarf:1,extra(s,d,q,p){const b=q.ch;if(d!=='side'){for(const x of[-5,4])s.r(b[0]+x-(x<0?1:0),b[1]-.4,3,1,GD[4]);if(d==='down')for(let i=0;i<3;i++){s.p(b[0]-3,b[1]+5+i*2,GD[4]);s.p(b[0]+2,b[1]+5+i*2,GD[3])}}else s.r(b[0]-2,b[1],4,1,GD[4]);if(d==='up')return;
   const X=d==='side'?q.hd[0]+7:q.hd[0]+3,Y=q.hd[1]+4;s.ln(X,Y,X+3,Y+1,BT[2]);s.r(X+3,Y-1,2,3,BT[3]);s.p(X+3,Y-1,U('#f9a03f'));for(let i=0;i<4;i++){const z=((p+i/4)%1);if(z<.86)s.r(X+3+sin(z*7+i)*1.8,Y-3-z*13,z>.5?2:1,z>.5?2:1,mix(U(P.fog[3]),U(P.fog[1]),z))}}},
 kid:{K:{l:{hair:5,coat:2,acc:0},k:'k',h:HR[3],sk:SK[0],ct:CL[3],sc:CL[4],pt:NV,H:true},
  fix(q,d,p,n){const S1=d==='side',j=n==='idle'?-max(0,sin(p*TAU*2))*1.2:0,r=mv(q,{ch:[0,5.4+j],hd:[0,6+j],hip:[0,3.6+j]});for(const k of['fa','fb'])r[k]=[q[k][0]*.8,q[k][1]*.8];r.ha=S1?[q.ha[0]*.8,q.ha[1]*.72]:[q.ha[0]*.85,q.ha[1]*.7];r.hb=[q.hb[0]*.85,q.hb[1]*.72];if(n==='idle'){r.ha=S1?[8,-11+j*2]:[-9,-10+j*2]}r.m=1;return r},
  back(s,d,h,k){kidCurls(s,d,h,k,0)},head(s,d,h,k){s.part(s=>kidCurls(s,d,h,k,1),0,1)},noScarf:1,
  extra(s,d,q,p){if(d==='up')return;const h=q.ha;s.at(h[0]-(d==='side'?2:4),h[1]-7,s=>s.part(s=>s.rows(0,0,['....5....','...55....','...554...','...5544..','4..5544.3','455555533','.4555533.','..33332..'],{5:CR[5],4:CR[4],3:CR[3],2:CR[2]}),INK))}},
 seller:{K:{l:{hair:3,coat:3,acc:0},k:'s',h:HR[0],sk:SK[2],ct:CL[5],sc:CL[0],pt:PT,H:true},
  fix(q,d,p,n){const S1=d==='side',r=mv(q,{ch:[0,.6],hd:[0,.8]});if(n==='idle'){const w=max(0,sin(p*TAU));r.ha=S1?[7.6,-12]:[-6,-12];r.hb=S1?[6+w*5,-12-w*7]:[7+w*1.5,-12-w*13];r.m=w>.2?1:2}return r},
  back(s,d,h){if(d!=='up')s.ell(d==='side'?-3:0,1,d==='side'?4.6:7,6,h,{b:-.4})},
  head(s,d,h,k){const c=CL[0],y=-3;s.part(s=>{s.ell(d==='side'?-.6:0,-2,7.2,6.4,c,{clip:(u,v)=>v<-.8+(d==='up'?3:0)||d==='side'&&u<-3&&v<3});for(const[i,j]of[[-4,-5],[0,-7],[3,-5],[-1,-4],[-5,-2]])s.p(i,j,CR[5])},c[0],1);const x=d==='side'?-6:d==='up'?0:5;s.part(s=>{s.ell(x-1,1,2,1.6,c);s.tube([[x,1],[x-2+k.g[0],6]],[1.5,.6],c)},c[0]);if(d!=='up')for(const X of d==='side'?[1]:[-6,6])s.p(X,3,GD[4])},
  noScarf:1,extra(s,d,q,p){const b=q.ch,h=q.hip;if(d==='up'){s.r(h[0]-4,h[1]-1,8,1,CR[4]);s.r(h[0]-1,h[1]-1,2,4,CR[3]);return}const X=d==='side'?1:0;s.part(s=>s.poly([[b[0]-2+X,b[1]+2.4],[b[0]+3+X,b[1]+2.4],[h[0]+4+X,h[1]+5],[h[0]-3.4+X,h[1]+5]],(u,v,l)=>CR[l<-.3?5:l<.5?4:3]),CR[2]);
   const x=q.ha[0]+(d==='side'?1:0),y=q.ha[1];s.part(s=>{for(const[i,j,c]of[[-3,-2,CL[3]],[0,-3,CL[4]],[3,-2,CL[2]],[-1,-1.6,CL[1]],[2,-1.2,CL[3]]])s.ell(x+i,y+j,1.9,1.9,c);s.poly([[x-5,y],[x+5.4,y],[x+4,y+5],[x-3.6,y+5]],(u,v)=>BT[(floor(u+20)+floor(v+20)*2)%4<2?4:3]);s.r(x-5,y,10,1,BT[5])},BT[0])}},
 tailor:{K:{l:{hair:3,coat:3,acc:0},k:'t',h:HR[4],sk:SK[4],ct:CL[2],sc:CL[3],pt:NV,H:true},fix(q,d,p,n){const r=mv(q,{ch:[0,-1],hd:[0,-1.4],hip:[0,-.4]});if(n==='idle'){const w=max(0,sin(p*TAU));r.ha=d==='side'?[6,-13]:[-6,-13];r.hb=d==='side'?[8,-14-w*2]:[5+w*2,-14-w*2]}return r},
  head(s,d,h,k,sk){s.part(s=>cap(s,h,d,{c:d==='down'?(u,v)=>v<-3.4-u*.14||abs(u)>5.4&&v<1:0}),0,1);if(d==='down'){s.ln(-4,-6,3,-5,h[5]);for(const x of[-5,1]){s.r(x,-2,4,1,GD[3]);s.r(x,1,4,1,GD[2]);s.p(x-1,-1,GD[3]);s.p(x+4,-1,GD[2])}s.r(-3,3,3,1,h[3]);s.r(1,3,3,1,h[3])}else if(d==='side'){s.r(2,-2,4,1,GD[3]);s.r(2,1,4,1,GD[2]);s.r(-1,-1,3,1,GD[2]);s.r(3,3,4,1,h[3])}},
  noScarf:1,extra(s,d,q,p){const b=q.ch,h=q.ha,g=q.hb,Y=CL[3];if(d==='up'){s.r(b[0]-3,b[1]-2,6,2,Y[4]);return}if(d==='down')s.part(s=>s.tube([[b[0]+3,b[1]-1],[b[0]+3.6,b[1]+3],[b[0]+3,b[1]+8]],[1.2,1.2],(q,k)=>floor(q*9)%2&&k>0?INK:Y[4]),Y[0]);for(let i=0;i<=12;i++){const u=i/12,x=lerp(h[0],g[0],u),y=lerp(h[1],g[1],u)+4*u*(1-u)*4;s.r(x,y,1,2,i%3?Y[4]:Y[1])}}},
 fisher:{K:{l:{hair:2,coat:1,acc:0},k:'f',h:HR[7],sk:SK[5],ct:CL[3],sc:CL[4],pt:NV,H:true},fix(q,d,p,n){const r=mv(q,{ch:[0,-.6],hd:[0,-1]});if(n==='idle'){r.hb=d==='side'?[7,-14]:[8,-14]}return r},
  head(s,d,h,k,sk){const c=CL[3];if(d==='down')s.part(s=>{s.poly([[-6.4,1],[-3,3],[3,3],[6.4,1],[5.6,6],[0,9],[-5.6,6]],h);s.r(-1,4,3,1,sk[0])},h[1]);else if(d==='side')s.part(s=>s.poly([[-2,0],[2,3],[7,2.6],[6,7],[1,8],[-3,4]],h),h[1]);const x=d==='side'?-1:0;s.part(s=>{s.ell(x,-4.4,7.4,6,c,{clip:(u,v)=>v<1.6});s.poly(d==='side'?[[-10,1],[-6,-4],[6,-5],[10,-2.4],[4,-2.6],[-3,-1.6]]:d==='up'?[[-9,1],[-6,-4],[6,-4],[9,1],[5,4],[-5,4]]:[[-9.4,-1],[-6,-4.6],[6,-4.6],[9.4,-1],[4,-2.6],[-4,-2.6]],c);s.r(x-3,-9,4,1,c[5])},c[0],1)},
  noScarf:1,extra(s,d,q,p){if(d==='up')return;const h=q.hb,w=sin(p*TAU);s.part(s=>s.tube([[h[0]-1,h[1]+8],[h[0]+1,h[1]-4],[h[0]+5+w,h[1]-26]],[1,.5],BT[4]),BT[1]);for(let y=0;y<17+w*2;y++)if(y%3)s.p(h[0]+5+w+y*.1,h[1]-26+y,CR[4]);s.r(h[0]+6+w,h[1]-9+w*2,2,3,CL[0][4])}},
 twin1:{K:{l:{hair:2,coat:0,acc:0},k:'w',h:HR[1],sk:SK[1],ct:CL[1],sc:CL[1],pt:NV,H:true},fix(q,d,p,n){return NPC.kid.fix(q,d,p,n)},back(s,d,h,k){HS[2](s,d,h,k,0)},head(s,d,h,k){s.part(s=>HS[2](s,d,h,k,1),0,1);if(d!=='up')s.r(3,-4,3,2,GD[4])},noScarf:1},
 twin2:{K:{l:{hair:3,coat:0,acc:0},k:'v',h:HR[1],sk:SK[1],ct:CL[3],sc:CL[3],pt:NV,H:true},fix(q,d,p,n){return NPC.kid.fix(q,d,p,n)},back(s,d,h,k){HS[3](s,d,h,k,0)},head(s,d,h,k){s.part(s=>HS[3](s,d,h,k,1),0,1)},noScarf:1},
 mothkeeper:{K:{l:{hair:1,coat:2,acc:0},k:'m',h:HR[5],sk:SK[7],ct:CL[5],sc:CL[6],pt:PT,H:true},fix(q,d,p,n){const r={...q};if(n==='idle')r.hb=d==='side'?[8,-15]:[9,-14];return r},
  back(s,d,h,k){HS[1](s,d,h,k,0)},head(s,d,h,k,sk,p){if(d==='up')HS[1](s,d,h,k,1);s.part(s=>{s.ell(0,-6.4,5.4,4.4,CR);s.ell(0,-4.4,11.6,2.9,(a,b,u)=>CR[b>.5?2:b<-.1?5:floor(u+40)%3?4:3])},CR[0],1);s.r(-4,-6,8,1,CL[5][3]);if(d!=='up')for(let y=-2;y<7;y++)for(let x=-10;x<11;x++)if(abs(x)>7?(x+y)%2===0:(x+y+20)%4===0&&(x-y+20)%4===0)s.p(x,y,CR[abs(x)>8?3:4]);const w=abs(sin(p*TAU*2));for(const[x,y]of[[-9,-10],[8,-11]]){s.r(x-1-w,y,1+w,2,CR[5]);s.r(x+1,y,1+w,2,CR[4]);s.p(x,y,BT[2])}},
  noScarf:1,extra(s,d,q){if(d==='up')return;const h=q.hb;s.part(s=>{s.r(h[0]-2,h[1]+2,5,7,GD[4]);s.r(h[0]-1,h[1]+4,3,3,U('#d8f0b0'));s.r(h[0]-2,h[1]+1,5,1,BT[2]);s.r(h[0]-2,h[1]+9,5,1,BT[2]);s.r(h[0],h[1]-1,1,2,BT[3])},INK)}},
 stagehand:{K:{l:{hair:4,coat:0,acc:0},k:'h',h:HR[3],sk:SK[0],ct:CL[7],sc:CL[0],pt:NV,H:true},fix(q){return q},back(s,d,h,k){HS[4](s,d,h,k,0)},head(s,d,h,k){s.part(s=>HS[4](s,d,h,k,1),0,1);const c=CL[7],x=d==='side'?-.6:0;s.part(s=>{s.ell(x,-5.6,7.6,3.8,c);if(d!=='up')s.poly(d==='side'?[[2,-5],[10,-4],[9,-2.4],[2,-3.4]]:[[-5,-4],[5,-4],[4,-2.2],[-4,-2.2]],c[4]);s.p(x,-9,c[4])},c[0],1)},
  noScarf:1,extra(s,d,q){const b=q.ch,h=q.hip;s.part(s=>{for(const o of[0,1.6])s.tube(spl([[b[0]-3+o,b[1]-1],[b[0]+(d==='up'?-5:5),b[1]+4],[h[0]+4-o,h[1]+2]]),[.8,.8],(q)=>BT[floor(q*10)%2?5:3])},BT[0]);if(d!=='up')s.part(s=>s.r(h[0]-5,h[1],3,5,BT[4]),BT[0])}},
 dyer:{K:{l:{hair:2,coat:3,acc:0},k:'d',h:HR[6],sk:SK[6],ct:CL[7],sc:CL[1],pt:NV,H:true},fix(q,d,p,n){const r={...q};if(n==='idle')r.ha=d==='side'?[6,-12]:[-8,-12];return r},back(s,d,h,k){HS[2](s,d,h,k,0)},head(s,d,h,k){s.part(s=>HS[2](s,d,h,k,1),0,1);const c=CL[1];s.part(s=>{s.ell(0,-3,7.4,5.8,c,{clip:(u,v)=>v<-1.6});for(const[i,j]of[[-4,-6],[0,-8],[4,-5]])s.p(i,j,c[5])},c[0],1);s.part(s=>s.poly([[-6,-4],[-11,-6],[-10,-1]],c),c[0])},
  noScarf:1,extra(s,d,q){const b=q.ch,h=q.hip;if(d==='up'){s.r(h[0]-4,h[1]-1,8,1,CR[4]);return}const X=d==='side'?1:0;s.part(s=>s.poly([[b[0]-3+X,b[1]+1.6],[b[0]+3+X,b[1]+1.6],[h[0]+4.6+X,h[1]+6],[h[0]-4+X,h[1]+6]],(u,v,l)=>{const n=hash(floor(u-h[0]+20)>>1,floor(v-h[1]+20)>>1,4);return n<.13?HR[6][3]:n<.24?CL[1][4]:n<.36?CL[3][4]:CR[l<-.3?5:l<.5?4:3]}),CR[1]);for(const m of[q.ha,q.hb])s.ell(m[0],m[1],1.7,2,CL[1])}},
 farmer:{K:{l:{hair:2,coat:0,acc:0},k:'r',h:HR[2],sk:SK[4],ct:CL[4],sc:CL[0],pt:BT,H:true},fix(q,d,p,n){const r=mv(q,{ch:[0,.4],hd:[0,.6]});if(n==='idle')r.hb=d==='side'?[7,-14]:[8.6,-14];return r},back(s,d,h,k){HS[2](s,d,h,k,0)},head(s,d,h,k){s.part(s=>HS[2](s,d,h,k,1),0,1);s.part(s=>{s.ell(0,-6.6,5.8,4.6,(a,b,u,v)=>GD[(floor(u+v)+40)%3?a+b<0?4:3:2]);s.ell(0,-4.4,11,2.7,(a,b,u)=>GD[b>.5?2:b<-.1?5:floor(u+40)%3?4:3])},GD[0],1);s.r(-5,-6,10,1,CL[0][3])},
  extra(s,d,q){const h=q.hb;if(d==='up')return;s.part(s=>{s.tube([[h[0],0],[h[0]+1,h[1]-12]],[.9,.9],BT[4]);for(const x of[-3,0,3])s.ln(h[0]+1+x,h[1]-19,h[0]+1+x,h[1]-13,ST[3]);s.r(h[0]-2,h[1]-13,7,1,ST[2])},INK)}}
};
const CAT={o:U('#d98a4a'),O:U('#a85c38'),c:U('#f6e7c6'),C:U('#cbb394'),k:U('#3a2a44'),K:U('#241a30'),n:U('#d56a5e'),e:U('#b8d86a'),x:INK};
function cat(g,x,y,o){const t=o.t||0,f=floor(t*10+1e-6)%24,wk=o.pose==='walk'||o.pose==='run',d=o.dir==='up'?'up':o.dir==='down'?'down':'side',bl=f===20||f===21;
 const c=skin('cat'+[f,wk,d,!!o.flip],o.rim,()=>{const s=new S(48,40,24,34,o.flip),p=f/24,w=sin(p*TAU);
  if(wk){const a=f/12*TAU,b=sin(a*2)*.5;s.tube(spl([[-7,-7],[-11,-9],[-13,-13+w],[-11,-16+w]]),[1.4,1.1],q=>q>.7?CAT.c:CAT.o);for(const[X,ph,cl]of[[-5,0,'O'],[5,PI,'C'],[-4,PI,'o'],[6,0,'c']])s.tube([[X,-5+b],[X+sin(a+ph)*2.6,-max(0,cos(a+ph))*1.6-1]],[1.3,1],CAT[cl]);s.ell(0,-7+b,7.6,3.4,(a,b,u)=>b>.35?CAT.c:u<-3?CAT.k:u<2?CAT.o:b<-.5?CAT.o:CAT.c);s.at(8,-11+b,s=>catHead(s,'side',bl))}
  else{const tl=spl(d==='side'?[[-5,-1.6],[-10,-2],[-12-w,-6],[-10+w*2,-10]]:[[4,-1.6],[9,-2],[11+w,-6],[9-w*2,-10]]);s.tube(tl,[1.5,1.2],q=>q>.72?CAT.c:q>.4?CAT.k:CAT.o);
   s.ell(-.4,-4.6,5,5,(a,b,u,v)=>d==='up'?(u<-1?CAT.k:CAT.o):a>.15&&d==='side'||d==='down'&&abs(a)<.45?(a>.8?CAT.C:CAT.c):a<-.3&&b<.3?CAT.k:CAT.o);s.r(d==='side'?1:-2,-2,4,2,CAT.c);s.p(d==='side'?3:0,-1,CAT.C);s.at(d==='side'?1.6:0,-11.4+(w>.3?-.6:0),s=>catHead(s,d,bl))}
  return s.raw()});if(o.shadow!==false)SH(g,x,y,7);blit(g,c,x,y)}
const catHead=(s,d,bl)=>s.part(s=>{s.poly([[-4.6,-1],[-4,-6],[-.6,-3]],CAT.k);s.poly([[4.6,-1],[4,-6],[.6,-3]],CAT.o);s.ell(0,0,4.9,4,(a,b,u,v)=>d==='up'?(u<0?CAT.k:CAT.o):b>.25||abs(u-.5)<.9?CAT.c:u<0?CAT.k:CAT.o);if(d==='up')return;const X=d==='side'?1:0;for(const x of[-3+X,1+X]){if(bl)s.r(x,0,2,1,CAT.x);else{s.r(x,-1,2,2,CAT.e);s.r(x+1,-1,1,2,CAT.x)}}s.p(-1+X,1,CAT.n);s.p(0+X,1,CAT.n);s.p(-1+X,2,CAT.C)},INK);
function npc(g,id,x,y,o={}){if(id==='cat')return cat(g,x,y,o),{hand:[x,y-6]};if(id==='weaver')return weaver(g,x,y,o),{hand:[x+8,y-34]};if(id==='twins'){const r=npc(g,'twin1',x-8,y,o);npc(g,'twin2',x+8,y+1,{...o,t:(o.t||0)+.9,flip:o.dir==='side'?o.flip:!o.flip});return r}const n=NPC[id]||NPC.granny,{t=0,flip,rim}=o,name=LOOP[o.pose]?o.pose:'idle',d=o.dir==='up'||o.dir==='side'?o.dir:'down',[N,fps]=LOOP[name],f=((floor(t*fps*(name==='walk'&&id==='granny'?.6:1)+1e-6)%N)+N)%N;x=round(x);y=round(y);
 const k='n'+id+name+d+f+(flip?'<':''),mk=()=>drawHero('rowan',n.K,name,d,f,flip,0,1,n),c=skin(k,rim,mk),r=bake(k,mk);if(o.shadow!==false)SH(g,x,y,7);blit(g,c,x,y);return{hand:[x+(flip?-1:1)*r.hand[0],y+r.hand[1]]}}
// about twice as tall as anyone else; hem never quite touches the ground
function weaver(g,x,y,o){const t=o.t||0,f=((floor(t*10+1e-6)%24)+24)%24,d=o.dir==='up'?'up':'down';if(o.shadow!==false)SH(g,x,y,12);blit(g,skin('weaver'+[f,d,!!o.flip],o.rim,()=>{const s=new S(110,130,55,112,o.flip),w=(i,a=1)=>swy(f,i,a),b=round(sin(f/24*TAU));s.oy+=b-3;
 for(const d of[-1,1])for(let i=0;i<4;i++)wrapS(s,spl([[d*3,-70],[d*(9+i*2),-50],[d*(8+i*3)+w(i,.6),-24],[d*(5+i*5)+w(i+1,1.4),-1+(i%2)*2]]),q=>5+q*1.5-i*.6,2-min(2,i));
 wrapS(s,spl([[0,-68],[0,-40],[w(2,.8),-16],[w(3,1.2),0]]),q=>7+q*2,0);for(let i=0;i<4;i++)wrapS(s,bz([-9,-62+i*8],[0,-55+i*8],[9,-63+i*8]),[1.9,1.9],i%2);
 for(const d of[-1,1]){wrapS(s,spl([[d*9,-62],[d*15,-48],[d*13,-36+w(d+3,.6)]]),q=>3.4-q*1.2,0);s.ell(d*13,-34+w(d+3,.6),2,2.6,WC[5]);for(let i=0;i<3;i++)for(let y=-32;y<-6;y++)if((y+i)%4)s.p(d*(12+i*1.6)+w(i+y*.06,.9),y,WC[i%2?5:3])}
 s.part(s=>{s.ell(0,-79,6.4,9.4,(a,b)=>WC[a<.25?5:a<.6?4:3]);if(d!=='up'){for(const x of[-4,1]){s.r(x,-79,3,1,WC[0]);s.p(x+(x<0?0:2),-80,WC[0]);s.p(x+1,-78,WC[2])}s.r(0,-77,1,3,WC[3]);s.r(-1,-73,3,1,WC[1]);for(let i=0;i<3;i++)s.r(-3+i*2,-84,1,1,U('#4a6ba6'))}},WC[0]);
 if(d==='up')wrapS(s,[[0,-88],[0,-66]],q=>7,1);
 for(const d of[-1,1])wrapS(s,spl([[0,-90],[d*7,-86],[d*8,-76],[d*9+w(d+2,.8),-64]]),q=>2.8-q*.6,d>0?1:0);return s.raw()}),x,y)}
// 24x24 HUD portrait, x,y = top left
const face24=(g,who,x,y,o={})=>{who=WHO(who);const K=kit(who,o.look);put(g,bake('face'+who+K.k,()=>{const a=mk(24,24),q=ctx(a),r=K.sc;for(let j=0;j<24;j++)for(let i=0;i<24;i++){const c=r[hypot(i-11,j-10)<11?1:0];px(q,i,j,'#'+[0,8,16].map(s=>(c>>>s&255).toString(16).padStart(2,'0')).join(''))}hero(q,who,12,40,{look:o.look,bare:1,shadow:false});return a}),x,y)};
// text() paints every dot of six outline copies, so menus use a cached strip instead
const strips=new Map(),ctext=(g,s,x,y,o={})=>{s=named(s);const k=o.k||1,id=s+'|'+k+(o.c||'')+(o.ol===undefined?'':o.ol),w=textW(s,k);let c=strips.get(id);if(!c){if(strips.size>900)strips.clear();strips.set(id,c=layer(max(1,w)+3*k,11*k,g=>text(g,s,k,k,{...o,al:0})))}g.drawImage(c,round(x-w*(o.al||0))-k,round(y)-k)};
// bake play frames ahead of need: call every frame with a budget in ms; returns how many are left
let warmed='',jobs=[];const warm=(looks,ms=2)=>{const id=JSON.stringify(looks);if(id!==warmed){warmed=id;jobs=[];for(const p of['idle','walk','run','attack','pull','hurt','reach','kneel','sit'])for(const w of['rowan','wren']){const K=kit(w,looks[w]);for(const[d,fl]of[['down',0],['side',0],['side',1],['up',0]])for(let f=0;f<LOOP[p][0];f++)jobs.push([w,K,p,d,f,!!fl])}jobs.reverse()}
 const s=performance.now();while(jobs.length&&performance.now()-s<ms){const[w,K,p,d,f,fl]=jobs.pop();bake(w+K.k+p+d+f+(fl?'<':''),()=>drawHero(w,K,p,d,f,fl,0))}return jobs.length};
return{hero,big,face:face24,npc,figure,opts:OPT,def:DEF,text:ctext,warm,ramps:{HR,SK,CL}}})();
/* ================= drafts ================= */
(()=>{
const wood=(g,x,y,w,h,o={})=>{ // one board: grain, nail heads, chipped tones
 const r=P.wood,s=o.s||x*3+y,c=(o.b||2)+(hash(s,1)<.35?-1:hash(s,2)>.75?1:0);rect(g,x,y,w,h,r[clamp(c,0,6)]);rect(g,x,y,w,1,r[clamp(c+1,0,6)]);rect(g,x,y+h-1,w,1,r[clamp(c-1,0,6)]);
 for(let i=0;i<w*h/22;i++){const X=x+floor(hash(s,i+10)*w),Y=y+1+floor(hash(s,i+50)*(h-2)),L=2+floor(hash(s,i+90)*9);rect(g,X,Y,min(L,x+w-X),1,r[clamp(c+(hash(s,i+130)<.6?-1:1),0,6)])}
 if(o.nail!==0)for(const X of[x+2,x+w-3]){px(g,X,y+2,P.ink);px(g,X,y+1,r[min(6,c+2)])}rect(g,x+w-1,y,1,h,r[0])};
const post=(g,x,y,w,h,s=1)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=hash(x+i,floor((y+j)/(3+i%3)),s);let c=i<1?3:i<w*.35?4:i<w*.7?3:i<w-1?2:1;if(n<.18)c--;if(n>.9)c++;px(g,x+i,y+j,P.wood[clamp(c-(j%23===0?1:0),0,6)])}rect(g,x-1,y,1,h,P.ink);rect(g,x+w,y,1,h,P.ink)};
const rope=(g,p)=>p.forEach(([a,b],i)=>{px(g,a,b-1,P.wood[0]);px(g,a,b,P.wood[i%3===0?6:5]);px(g,a,b+1,P.wood[i%3===2?2:3]);px(g,a,b+2,P.wood[0])});
const sag=(a,b,k)=>Array.from({length:round(abs(b[0]-a[0]))+1},(_,i,n=round(abs(b[0]-a[0])))=>{const u=i/n;return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+4*k*u*(1-u)]});
const lampSp=()=>memo('ch_lamp',()=>layer(17,24,g=>{rect(g,7,1,3,2,P.stone[2]);rect(g,4,3,9,2,P.stone[3]);rect(g,3,5,11,1,P.stone[1]);rect(g,4,6,9,12,P.gold[3]);rect(g,5,7,7,10,P.gold[4]);rect(g,6,9,5,7,P.gold[5]);for(const x of[4,8,12])rect(g,x,6,1,12,P.stone[1]);rect(g,3,18,11,2,P.stone[3]);rect(g,5,20,7,1,P.stone[1]);rect(g,4,3,2,1,P.stone[5])},P.ink));

/* ---- 1. heroes on the pier ---- */
const back=()=>memo('ch_back',()=>layer(W,H,g=>{
 grad(g,0,0,W,170,['#0b0e26','#11163a','#1b2352','#2b3a70','#45558a','#6d78a0']);
 for(let i=0;i<150;i++)px(g,hash(i,1)*W,hash(i,2)*120,hash(i,3)<.2?P.cream[4]:hash(i,3)<.5?P.night[5]:P.night[4]);
 const mx=240,my=48;disc(g,mx,my,31,31,dither(P.night[4],.4));disc(g,mx,my,24,24,P.cream[2]);disc(g,mx-1,my-1,22,22,P.cream[3]);disc(g,mx-3,my-3,17,17,P.cream[4]);for(let i=0;i<70;i++){const a=hash(i,7)*TAU,r=hash(i,8)*20;rect(g,mx+cos(a)*r,my+sin(a)*r,2,1,P.cream[hash(i,9)<.5?3:2])}
 for(let a=0;a<TAU;a+=.02)px(g,mx+cos(a)*17,my+sin(a)*17,P.cream[a>.6&&a<3.6?4:2]);for(const[i,j]of[[-6,-6],[5,-6],[-6,5],[5,5]]){disc(g,mx+i,my+j,3,3,P.cream[1]);disc(g,mx+i+1,my+j+1,2,2,P.night[2])}
 [[40,60,60,3],[150,84,80,3],[330,74,90,3],[440,48,60,3],[250,112,150,4],[80,116,120,4],[420,114,100,4]].forEach(([x,y,w,c],k)=>{for(const[m,col]of[[0,P.night[c]],[2,dither(P.night[c+1],.7)]])for(let i=0;i<w/4;i++){const u=hash(i,k)*2-1,r=(1-u*u)*7+2;disc(g,x+u*w/2-m/2,y-r*.4-m+hash(i,k+9)*3,r*(m?1.2:1.7),m?r*.55:r,col)}});
 for(let x=0;x<W;x++){const a=134+noise(x*.018,1,3)*22-abs(x-240)*.03,b=150+noise(x*.03,2,5)*16;rect(g,x,a,1,H-a,'#2f3d6e');px(g,x,a,'#5a6b9c');if((x+floor(a))%5<2)px(g,x,a+3,'#495a8b');rect(g,x,b,1,H-b,'#222c57');px(g,x,b,'#40508a')}
 for(let i=0;i<9;i++){const x=318+i*11,h=26-abs(i-4)*4;for(let j=0;j<h;j++)rect(g,x+sin(j/h*2.2)*6,150-j,2,1,j>h*.6?'#5a6b9c':'#40508a')}
 // stilt houses across the dry harbour
 [[130,138,28,18],[352,140,26,17],[8,120,46,34],[62,132,34,24],[388,126,40,30],[432,114,46,40]].forEach(([x,y,w,h],k)=>{const r=w<36?['#1a2148','#27315f','#354376','#4a5b8f']:['#171a3c','#262a56','#38406f','#56628f'];
  for(let i=3;i<w;i+=9){rect(g,x+i,y,2,70,r[0]);line(g,x+i,y+12,x+i+8,y+26,r[0])}
  for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=9){const v=min(9,w-i);rect(g,x+i,y-h+j,v,4,r[hash(x+i,y+j)<.3?2:1]);rect(g,x+i,y-h+j,v,1,r[2])}
  for(let j=0;j<=12;j++){const e=(12-j)*w/30;rect(g,x-3+e,y-h-12+j,w+6-e*2,1,r[j%3?2:0]);for(let i=(j/3&1)*3;i<w+6-e*2;i+=6)rect(g,x-3+e+i,y-h-12+j,1,1,r[j%3===1?3:0])}
  for(let i=0;i<(w>36?3:2);i++){const X=x+6+i*13,Y=y-h+9;rect(g,X-1,Y-1,8,10,r[0]);if(hash(k,i)>=.25){rect(g,X,Y,6,8,P.gold[3]);rect(g,X+1,Y+1,4,4,P.gold[4]);rect(g,X+3,Y,1,8,P.wood[2]);rect(g,X,Y+4,6,1,P.wood[2])}}
  rect(g,x-4,y,w+8,2,r[3]);rect(g,x-4,y+2,w+8,2,r[0])})}));
const pier=()=>memo('ch_pier',()=>layer(W,H,g=>{
 for(const x of[104,176,296,368]){post(g,x,206,8,64,x);line(g,x+8,214,x+40,250,P.wood[1],3);line(g,x+8,213,x+40,249,P.wood[3])}
 for(let j=0;j<6;j++){const y=162+j*7,e=max(0,3-j)*3;let x=84+e-floor(hash(j,9)*14);while(x<396-e){const w=34+floor(hash(x,j)*30),a=max(x,84+e),b=min(x+w,396-e);if(b-a>3)wood(g,a,y,b-a,7,{s:x*7+j*31,b:3});x+=w}}
 for(let x=84;x<396;x+=13){wood(g,x,204,13,8,{s:x,b:2});if(hash(x,5)<.4)for(let i=0;i<9;i++)rect(g,x+i,211,1,1+hash(x+i,6)*6,P.moss[hash(x+i,7)<.5?2:3])}
 for(let i=0;i<60;i++)rect(g,88+hash(i,21)*300,164+hash(i,22)*38,hash(i,23)<.4?2:1,1,hash(i,23)<.4?P.moss[3]:P.wood[5]);
 for(const x of[98,150,204,270,324,376]){post(g,x,146,5,20,x);rect(g,x-1,144,7,3,P.wood[5]);rect(g,x-1,147,7,1,P.wood[1])}
 for(const[a,b]of[[101,153],[153,207],[273,327],[327,379]]){rope(g,sag([a,150],[b,150],5));rope(g,sag([a,157],[b,157],4))}
 for(const x of[126,350]){const d=x<240?1:-1;post(g,x,96,4,72,x);rect(g,x-3,164,10,4,P.stone[2]);rect(g,x-3,164,10,1,P.stone[4]);line(g,x+2,97,x+2+d*14,97,P.wood[4],2)}
 rect(g,361,149,24,20,P.ink);for(let i=0;i<4;i++)wood(g,362,150+i*4.5,22,5,{s:362+i,b:3,nail:0});rect(g,362,150,3,18,P.wood[5]);rect(g,381,150,3,18,P.wood[3]);line(g,365,165,380,152,P.wood[5],2);rect(g,362,150,22,2,P.wood[6]);
 },P.ink));
// stage directions: [pose,dir,x,flip,time] for Rowan, then Wren
const steps=t=>{const A=196,B=284,a=226,b=254,I=(x)=>['idle','down',x,0,t],w=t-4.8;
 if(t<2.4)return[I(A),I(B)];if(t<3.6)return[['attack','side',A,1,t-2.4],I(B)];if(t<4.8)return[I(A),['attack','side',B,0,t-3.6]];
 if(w<.8)return[['walk','side',lerp(A,a,w/.8),0,w],['walk','side',lerp(B,b,w/.8),1,w]];if(w<2.4)return[['cheer','down',a,0,w-.8],['cheer','down',b,0,w-.4]];
 if(t<8.2)return[['run','side',lerp(a,176,t-7.2),1,t-7.2],['run','side',lerp(b,304,t-7.2),0,t-7.2]];if(t<10.6)return[['pull','side',176,0,t-8.2],['pull','side',304,1,t-8.2]];
 return[['walk','side',lerp(176,A,(t-10.6)/1.4),0,t-10.6],['walk','side',lerp(304,B,(t-10.6)/1.4),1,t-10.6]]};
const plate=(g,a,b,x,y)=>{const w=max(textW(a),textW(b))+22;put(g,memo('ch_plate'+a,()=>layer(w+2,26,g=>{rect(g,1,1,w,24,'#241a33');rect(g,1,1,w,1,'#54406a');for(let i=0;i<w*12;i++)if(hash(i,3)<.12)px(g,1+i%w,1+floor(i/w)*2+i%2,'#2f2344');for(let i=3;i<w-2;i+=4){rect(g,i,3,2,1,P.gold[3]);rect(g,i,22,2,1,P.gold[2])}for(let j=5;j<20;j+=4){rect(g,3,j,1,2,P.gold[3]);rect(g,w-1,j,1,2,P.gold[2])}},P.ink)),x-w/2-1,y);text(g,a,x,y+5,{c:P.cream[4],al:.5});text(g,b,x,y+14,{c:P.gold[3],al:.5,ol:null})};
DRAFTS.heroes={title:'The two heroes',note:'Rowan and Wren on a Saltwick pier, tied by the red thread. The portraits blink, breathe and change mood; the small figures are play size.',dur:12,draw(g,t){
 t%=12;put(g,back(),0,0);
 for(let i=0;i<150;i++){const n=hash(i,1);if(n<.12&&sin(t*TAU/12*(3+floor(n*50))+i)>.2)px(g,n*W,hash(i,2)*120,'#ffffff')}
 for(let k=0;k<2;k++)for(let x=0;x<W;x+=4){const y=160+k*22+noise(x*.02+k*7,sin(t*TAU/12)*.7+k*3,k)*18;rect(g,x,y,4,H-y,dither(['#3a4a7c','#2c3a6a'][k],.45+k*.3));rect(g,x,y+7,4,H-y,dither(['#3a4a7c','#2c3a6a'][k],.6))}
 const by=sin(t*TAU/6)*1.4;line(g,292,0,290,110+by,P.wood[2]);line(g,322,0,322,110+by,P.wood[2]);put(g,memo('ch_boat',()=>layer(52,20,g=>{poly(g,[[2,4],[50,3],[43,15],[10,16]],P.wood[2]);for(let j=0;j<3;j++)for(let i=4+j*2;i<46-j*2;i++)px(g,i,5+j*4,P.wood[hash(i>>2,j)<.4?4:3]);rect(g,2,3,48,2,P.wood[5]);rect(g,20,7,8,6,P.teal[3]);for(let i=20;i<28;i+=2){px(g,i,7,P.cream[4]);px(g,i,12,P.cream[3])}},P.ink)),281,108+by);
 put(g,pier(),0,0);const L=[[142,98],[338,98]],fl=.94+.05*sin(t*TAU/12*31)+.03*sin(t*TAU/12*47),sw=i=>sin(t*TAU/4+i*2)*1.2;
 L.forEach(([x,y],i)=>put(g,lampSp(),x-8+sw(i),y));
 lit(g,'#66709f',[{x:142,y:112,r:120*fl,c:'#ffb35c',k:1.05},{x:338,y:112,r:120*fl,c:'#ffb35c',k:1.05},{x:240,y:180,r:110,c:'#c98f6a',k:.6,sy:2},{x:240,y:48,r:70,c:'#8fa6d8',k:.6}]);
 const hd=steps(t).map(([p,d,x,f,k],i)=>CHARS.hero(g,i?'wren':'rowan',x,190,{pose:p,dir:d,flip:!!f,t:k,rim:{c:'#ffb35c',dir:x<240?-1:1}}).hand);
 thread(g,...hd[0],...hd[1],t*TAU/12*2,t>8.2&&t<10.6?1+2*abs(sin(t*3)):min(10,abs(hd[0][0]-hd[1][0])*.4));
 L.forEach(([x,y],i)=>{glow(g,x+sw(i),y+12,30*fl,P.gold[3],.5);glow(g,x+sw(i),y+12,12,P.gold[4],.6)});
 for(let i=0;i<10;i++){const u=(t/12*(1+i%2)+hash(i,40))%1,x=100+hash(i,41)*280+sin(u*TAU*2+i)*14;px(g,x,200-u*130,u>.1&&u<.9?P.gold[sin(u*60)>0?5:3]:P.gold[1])}
 for(let i=0;i<W;i+=4){const c=abs(i-240)/240,h=8+c*c*18*hash(i,60)+hash(i,61)*4;line(g,i,H,i+sin(t*TAU/6+i*.1)*2+hash(i,62)*4-2,H-h,hash(i,63)<.4?'#1b1a36':P.ink,2)}
 const md=t<2.4?['calm','calm']:t<3.6?['angry','worried']:t<4.8?['shock','angry']:t<7.2?['smile','smile']:t<10.6?['worried','angry']:['smile','calm'];
 CHARS.big(g,'rowan',62,255,{t,mood:md[0],rim:{c:'#f9b45c',dir:1},talk:t>.6&&t<2});CHARS.big(g,'wren',418,255,{t:(t+1.2)%12,mood:md[1],flip:true,rim:{c:'#f9b45c',dir:-1},talk:t>5&&t<6.6});
 plate(g,'ROWAN','split shears',62,242);plate(g,'WREN','silver needle',418,242)}};

/* ---- 2. animation sheet ---- */
const COLS=[['idle',35],['walk',36],['run',44],['attack',72],['throw',50],['pull',36],['hurt',34],['kneel',34],['sit',36],['reach',36],['cheer',36]];
DRAFTS.sheet={title:'Animation sheet',note:'Every move for both heroes, in all three directions, playing at once at play size.',dur:12,draw(g,t){
 put(g,memo('ch_sheet',()=>layer(W,H,g=>{rect(g,0,0,W,H,'#1c1b36');rect(g,0,0,W,13,'#14122a');let x=29;COLS.forEach(([n,w],i)=>{rect(g,x,13,w,H,i%2?'#292850':'#222142');text(g,n,x+w/2,3,{al:.5,c:P.cream[3]});for(let r=0;r<6;r++){const y=54+r*42.6;for(let k=0;k<w;k++)if((k+r)%4<2)px(g,x+k,y+1,'#44447a');rect(g,x,y+2,w,2,dither('#14122a',.5))}x+=w});
  for(let r=0;r<6;r++)text(g,['front','side','back'][r%3],14,32+r*42.6,{al:.5,c:P.fog[3],ol:null})})),0,0);
 let x=29;COLS.forEach(([n,w])=>{g.save();g.beginPath();g.rect(x,13,w,H);g.clip();for(let r=0;r<6;r++){const S=r%3===1,o=!S?0:n==='attack'?(r===1?-10:-16):n==='throw'?-8:n==='pull'||n==='run'?5:n==='hurt'?2:0;CHARS.hero(g,r<3?'rowan':'wren',x+w/2+o,54+r*42.6,{pose:n,dir:['down','side','up'][r%3],t})}g.restore();x+=w})}};

/* ---- 3. wardrobe ---- */
const PX=218,ROWS=[['Hair','hair'],['Hair colour','hairC'],['Skin','skin'],['Coat','coat'],['Coat colour','coatC'],['Scarf','scarfC'],['Trinket','acc']];
const{HR,SK,CL}=CHARS.ramps,css=c=>'#'+[0,8,16].map(s=>(c>>>s&255).toString(16).padStart(2,'0')).join(''),SW={hairC:HR.map((r,i)=>css(r[[3,3,3,3,4,3,3,2][i]])),skin:SK.map(r=>css(r[3])),coatC:CL.map(r=>css(r[3]))};SW.scarfC=SW.coatC;
const room=()=>memo('ch_room',()=>layer(W,H,g=>{
 rect(g,0,0,W,H,P.wood[1]);
 for(let x=0;x<W;x+=15)for(let y=0;y<196;y+=49){const o=(x/15%2)*22;wood(g,x,y-o,15,49,{s:x*5+y,b:2,nail:0});for(let j=0;j<49;j++)if(hash(x,j,y)<.12)rect(g,x+2+hash(x,j)*9,y-o+j,1,3+hash(j,x)*7,P.wood[hash(j,y)<.6?1:3])}
 rect(g,0,150,W,4,P.wood[4]);rect(g,0,150,W,1,P.wood[5]);rect(g,0,154,W,2,P.wood[0]);for(let x=4;x<W;x+=22){rect(g,x,157,18,34,P.wood[2]);rect(g,x+1,158,16,32,P.wood[1]);rect(g,x,157,18,1,P.wood[0]);rect(g,x+1,189,16,1,P.wood[3])}
 rect(g,0,194,W,3,P.wood[4]);rect(g,0,197,W,2,P.ink);
 for(let j=0;j<11;j++){let x=-floor(hash(j,3)*40);while(x<W){const w=40+floor(hash(x,j)*40);wood(g,x,199+j*7,w,7,{s:x+j*77,b:3});x+=w}}
 rect(g,12,22,54,68,P.ink);rect(g,14,24,50,64,P.wood[4]);grad(g,18,28,42,56,['#10163a','#1f2a57','#3a4a80']);for(let i=0;i<14;i++)px(g,19+hash(i,1)*40,29+hash(i,2)*34,P.cream[4]);disc(g,46,42,6,6,P.cream[3]);disc(g,45,41,5,5,P.cream[4]);for(const[i,j]of[[-2,-2],[1,-2],[-2,1],[1,1]])px(g,46+i,42+j,P.night[3]);for(let i=0;i<42;i++){const y=72+floor(noise(i*.2,1)*7);rect(g,18+i,y,1,84-y,'#1a2148')}rect(g,26,78,3,3,P.gold[3]);rect(g,48,79,3,3,P.gold[3]);rect(g,37,28,3,56,P.wood[3]);rect(g,18,54,42,3,P.wood[3]);rect(g,10,88,58,4,P.wood[5]);rect(g,10,92,58,2,P.wood[0]);
 const cs=[P.teal,P.plum,P.gold,P.night,P.moss,P.cream,P.rust];
 for(const[y,sx,n]of[[60,136,5],[104,150,4]]){rect(g,sx-4,y,n*14+8,4,P.wood[5]);rect(g,sx-4,y+3,n*14+8,2,P.wood[2]);rect(g,sx-4,y+5,n*14+8,2,dither(P.ink,.6));for(let i=0;i<n;i++){const c=cs[(i*3+y)%7],x=sx+i*14,h=20+floor(hash(i,y)*8);rect(g,x-1,y-h-1,14,h+1,P.ink);for(let k=0;k<12;k++)rect(g,x+k,y-h,1,h,c[k<2?4:k<7?3:k<10?2:1]);for(let j=2;j<h;j+=5)for(let k=(j%2)*2;k<12;k+=4)px(g,x+k,y-h+j,c[4]);disc(g,x+6,y-h+1,5,2,c[4]);disc(g,x+6,y-h+1,2,1,P.wood[4])}}
 for(let i=0;i<5;i++){const c=cs[(i*2+1)%7],x=14+i*11;rect(g,x-1,137,9,13,P.ink);rect(g,x,138,7,2,P.wood[5]);rect(g,x,147,7,3,P.wood[4]);for(let j=0;j<7;j++)for(let k=0;k<7;k++)px(g,x+k,140+j,c[j%2?3:k<3?4:2])}
 for(let i=0;i<5;i++){const c=[P.plum[1],P.plum[2],P.gold[2],P.teal[1],P.teal[2]][i];disc(g,112,240,82-i*13,22-i*3.6,P.ink);disc(g,112,239,81-i*13,21-i*3.6,c);for(let a=0;a<TAU;a+=.11)px(g,112+cos(a)*(77-i*13),239+sin(a)*(19.6-i*3.6),i%2?P.cream[2]:P.cream[1])}
 disc(g,112,238,36,9,P.ink);for(let y=0;y<8;y++)disc(g,112,238-y,35,8,y>6?P.wood[4]:P.wood[y%4===3?1:2]);disc(g,112,229,34,7,P.wood[4]);disc(g,112,229,30,6,P.wood[3]);for(let i=0;i<40;i++)rect(g,88+hash(i,3)*42,226+hash(i,4)*7,5,1,P.wood[hash(i,5)<.5?4:2]);for(let a=0;a<TAU;a+=.2)px(g,112+cos(a)*32,229+sin(a)*6.4,P.gold[4]);
}));
const form=()=>memo('ch_form',()=>layer(40,98,g=>{rect(g,18,60,3,30,P.wood[3]);rect(g,18,60,1,30,P.wood[5]);line(g,18,87,8,94,P.wood[3],2);line(g,20,87,32,94,P.wood[2],2);poly(g,[[13,8],[27,8],[34,14],[29,30],[34,50],[36,62],[4,62],[6,50],[11,30],[6,14]],P.plum[2]);poly(g,[[13,8],[18,8],[14,30],[12,62],[4,62],[6,50],[11,30],[6,14]],P.plum[3]);poly(g,[[27,9],[34,14],[29,30],[34,50],[36,62],[28,62],[24,30]],P.plum[1]);for(let y=12;y<60;y+=4)rect(g,20,y,1,2,P.cream[4]);rect(g,16,4,9,5,P.cream[2]);rect(g,18,1,5,4,P.wood[4]);for(let i=0;i<6;i++)px(g,10+i*4,57+i%2,P.gold[4])},P.ink));
const panel=()=>memo('ch_panel',()=>layer(256,226,g=>{rect(g,2,2,252,222,'#221a35');for(let y=2;y<224;y++)for(let x=2;x<254;x++){const n=(x+y)%4===0?1:(x-y+400)%4===0?2:0;if(n&&hash(x>>1,y>>1)<.5)px(g,x,y,n===1?'#2a2142':'#1c152c')}
 rect(g,2,2,252,3,P.wood[4]);rect(g,2,221,252,3,P.wood[2]);rect(g,2,2,3,222,P.wood[4]);rect(g,251,2,3,222,P.wood[2]);rect(g,2,2,252,1,P.wood[6]);rect(g,2,2,1,222,P.wood[5]);
 for(let x=9;x<246;x+=5){rect(g,x,8,3,1,P.gold[3]);rect(g,x,217,3,1,P.gold[2])}for(let y=10;y<214;y+=5){rect(g,8,y,1,3,P.gold[3]);rect(g,247,y,1,3,P.gold[2])}
 for(const[x,y]of[[7,7],[248,7],[7,218],[248,218]]){disc(g,x,y,5,5,P.ink);disc(g,x,y,4,4,P.gold[2]);disc(g,x,y,3,3,P.gold[3]);rect(g,x-2,y-3,3,1,P.gold[5]);line(g,x-2,y-2,x+1,y+1,P.red[1]);line(g,x+1,y-2,x-2,y+1,P.red[1])}},P.ink));
// what the player does during the loop: [time,row,value]; first half Rowan, second half Wren
const DO=[[[.9,0,0],[1.5,1,3],[2.4,3,2],[3,4,4],[3.7,5,3],[4.5,6,2]],[[.9,0,4],[1.5,1,6],[2.4,3,0],[3,4,2],[3.7,5,4],[4.5,6,5]]];
const TX=CHARS.text,key=(g,k,s,x,y)=>{const w=textW(k)+7;rect(g,x,y,w,12,P.ink);rect(g,x+1,y+1,w-2,9,P.cream[3]);rect(g,x+1,y+9,w-2,2,P.cream[1]);TX(g,k,x+4,y+2,{c:P.ink,ol:null});TX(g,s,x+w+4,y+2,{c:P.cream[3]});return x+w+textW(s)+14};
const icon=(g,k,x,y,who,look)=>{rect(g,x-1,y+1,17,15,P.ink);rect(g,x,y+2,15,13,'#4a4170');const c=memo('ch_ic'+k+who+JSON.stringify(look),()=>{const a=mk(90,90);CHARS.hero(ctx(a),who,45,60,{look,bare:1,shadow:false});return a});g.drawImage(c,38,k==='coat'?39:23,15,13,x,y+2,15,13)};
// the whole room. v: {h:0|1, look, row, since:seconds since a change, names, free(key,i), hot(x,y,w,h,what,i), done}
const view=(g,t,v)=>{const{h,look,row,since}=v,who=h?'wren':'rowan',hot=v.hot||(()=>{}),free=v.free||(()=>true);
 const fl=.96+.03*sin(t*TAU/12*29)+.02*sin(t*TAU/12*43),ls=sin(t*TAU/6)*2;
 // the light only flickers a little, so a few baked light maps are enough
 const q8=round((fl-.9)*60),lr=.9+q8/60;put(g,memo('ch_lit'+q8,()=>layer(W,H,g=>{g.drawImage(room(),0,0);put(g,form(),16,118);lit(g,'#565a86',[{x:112,y:46,r:150*lr,c:'#ffb866',k:1.25,sy:.85},{x:112,y:225,r:90,c:'#ff9d52',k:.6,sy:2.2},{x:40,y:56,r:60,c:'#7f9be0',k:.5}])})),0,0);
 line(g,112,0,112+ls,20,P.wood[1]);put(g,lampSp(),104+ls,18);glow(g,112+ls,31,44*fl,P.gold[3],.4);glow(g,112+ls,31,16,P.gold[4],.6);
 for(let i=0;i<9;i++){const u=(t/12+hash(i,3))%1;px(g,60+hash(i,4)*110+sin(u*TAU+i)*8,40+u*170,P.gold[u<.5?4:3])}
 disc(g,112,229,20,4,dither(P.ink,.6));CHARS.figure(g,who,112,229,{t,look,rim:{c:'#ffc070',dir:-1},mood:since<.9?'smile':'calm'});
 if(since<.45){const k=since/.45;for(let i=0;i<14;i++){const a=i/14*TAU,r=30+k*42,z=k<.5?2:1;rect(g,112+cos(a)*r*.8,140+sin(a)*r,z,z,P.gold[k<.6?5:3])}}
 const q=floor(t/1.2)%4;CHARS.hero(g,who,186,248,{t,look,pose:floor(t/6*2)%2?'run':'walk',dir:['down','side','up','side'][q],flip:q===3,bare:1,rim:{c:'#ffc070',dir:-1}});
 put(g,panel(),PX-1,8);TX(g,'THE WARDROBE',PX+127,21,{al:.5,c:P.cream[4]});
 (v.names||['Rowan','Wren']).forEach((n,i)=>{const x=PX+20+i*108,on=i===h;hot(x,34,104,15,'hero',i);rect(g,x,34,104,15,P.ink);rect(g,x+1,35,102,13,on?P.teal[2]:'#2c2340');rect(g,x+1,35,102,1,on?P.teal[4]:'#443660');if(on)for(let k=4;k<100;k+=5)rect(g,x+k,46,3,1,P.gold[4]);TX(g,n,x+52,38,{al:.5,c:on?P.cream[4]:P.fog[2]})});
 ROWS.forEach(([n,k],i)=>{const y=55+i*20,on=i===row,x=PX+14,V=look[k],c=SW[k],bx=x+78;hot(x,y,226,19,'row',i);
  if(on){rect(g,x-1,y-1,228,19,P.gold[3]);rect(g,x,y,226,17,P.gold[1]);rect(g,x,y,226,1,P.gold[2])}else{rect(g,x,y,226,17,'#2c2344');rect(g,x,y,226,1,'#3b3058');rect(g,x,y+16,226,1,'#191227')}
  TX(g,n,x+7,y+5,{c:on?P.gold[5]:P.fog[4]});
  if(c)put(g,memo('ch_sw'+k+(on?1:0)+V+c.map((_,j)=>free(k,j)?1:0).join(''),()=>layer(150,19,g=>c.forEach((C,j)=>{const X=j*16+3,f=hex(C),m=k=>'#'+f.map(z=>clamp(round(z*k),0,255).toString(16).padStart(2,'0')).join('');if(j===V)rect(g,X-3,1,17,17,P.cream[4]);rect(g,X-1,3,13,13,P.ink);
    if(!free(k,j)){rect(g,X,4,11,11,on?P.wood[1]:'#221a35');for(const[a,b]of[[2,2],[8,2],[2,8],[8,8]])px(g,X+a,b+4,P.fog[1]);line(g,X+3,7,X+7,11,P.fog[1]);line(g,X+7,7,X+3,11,P.fog[1]);return}
    rect(g,X,4,11,11,C);rect(g,X,4,11,2,m(1.28));rect(g,X+9,4,2,11,m(.74));rect(g,X,13,11,2,m(.62));for(let a=2;a<9;a+=2)for(let b=6;b<12;b+=2)px(g,X+a+(b>>1&1),1+b,m(.84))}))),bx+7,y-1),c.forEach((_,j)=>hot(bx+7+j*16,y,16,17,k,j));
  else{icon(g,k,bx+14,y,who,look);TX(g,CHARS.opts[k][V],bx+85,y+5,{al:.5,c:P.cream[on?4:3]});const N=CHARS.opts[k].length,a=CHARS.opts[k].filter((_,j)=>free(k,j)).length;if(a<N)TX(g,a+'/'+N,bx+134,y+5,{al:1,c:on?P.gold[3]:P.fog[2]})}
  const ar=on?P.gold[5]:P.fog[1],o=on?round(sin(t*TAU/1.2)*.8):0;for(let a=0;a<4;a++){rect(g,bx+1-o+a,y+8-a,1,a*2+1,ar);rect(g,x+222+o-a,y+8-a,1,a*2+1,ar)}hot(bx-3,y,11,17,'-',i);hot(x+215,y,11,17,'+',i);
  if(on){const nx=x-13+round(sin(t*TAU/1.2));rect(g,nx-6,y+7,17,3,P.ink);rect(g,nx-5,y+8,14,1,P.stone[5]);px(g,nx+9,y+8,'#ffffff');px(g,nx-4,y+8,P.ink);for(const[a,b,z]of[[-6,9,3],[-7,10,2],[-7,11,3],[-6,12,2]])px(g,nx+a,y+b,P.red[z])}});
 let x=PX+17;for(const[a,b]of[['W S','row'],['A D','change'],['Q','hero'],[v.done||'E','done']]){const x0=x;x=key(g,a,b,x,205);if(b==='done')hot(x0,205,x-x0,12,'done')}};
CHARS.wardrobe=view;CHARS.panel=panel;CHARS.key=key;CHARS.rows=ROWS;
DRAFTS.wardrobe={title:'The wardrobe',note:"The tailor's shop: change hair, skin, coat, scarf and trinket for either hero. The change shows on the figure and at play size at once.",dur:12,draw(g,t){
 t%=12;const h=t<6?0:1,T=t%6,look={...CHARS.def[h?'wren':'rowan']};let row=0,last=-9;for(const[a,r,v]of DO[h]){if(T>=a-.35)row=r;if(T>=a){look[ROWS[r][1]]=v;last=a}}view(g,t,{h,look,row,since:T-last})}};
})();
