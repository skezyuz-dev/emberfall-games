// The Loom's art, taken from the approved draft (drafts/world.js) and widened for walking through.
const LOOM8=(()=>{'use strict';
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
const pix=(k,w,h,fn)=>memo('L8w_'+k,()=>{const p=new Pix(w,h);fn(p);return p}),spr=(k,w,h,fn)=>memo('L8s_'+k,()=>{const p=new Pix(w,h);fn(p);return p.bake()});
const T=t=>t/8*TAU,fr=(t,n,loops=1)=>floor(mod(t/8*n*loops,n)); // loop helpers: every place runs 8 s
// drifting fog bank, repeats every `per` px
const fog=(g,k,t,y,h,c,o={})=>{const per=o.per||120,s=spr('fog'+k,W+per,h,p=>p.fill((x,j)=>{const e=min(j,h-1-j)/h*2,v=NP(x,j*2.2,40,per,o.seed||3)*.7+NP(x,j*2,10,per,9)*.3;return v*min(1,e*1.7)>(o.th||.42)+(bay(x,j)-.5)*.2?c:-1}));put(g,s,-mod(t/8*per*(o.v||1),per),y,{a:o.a||.25})};
// sample a smooth curve through points; near(x,y) -> [distance, length along, side]
const curve=pts=>{const q=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<14;k++){const u=k/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*u+(2*a[n]-5*b[n]+4*c[n]-d[n])*u*u+(3*b[n]-a[n]-3*c[n]+d[n])*u*u*u);q.push([f(0),f(1)])}}q.push(pts[pts.length-1]);let s=0;q.forEach((p,i)=>{if(i)s+=hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]);p[2]=s});return q};
const near=(q,x,y)=>{let b=1e9,s=0,sd=0;for(let i=0;i<q.length-1;i++){const[ax,ay,as]=q[i],[bx,by,bs]=q[i+1],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,u=clamp(((x-ax)*dx+(y-ay)*dy)/l),d=hypot(x-ax-dx*u,y-ay-dy*u);if(d<b){b=d;s=as+(bs-as)*u;sd=(x-ax)*dy-(y-ay)*dx>0?1:-1}}return[b,s,sd]};
const halo=(g,x,y,r,c,a=.5)=>{r=round(r);const k=memo('L8hl'+r+c,()=>{const z=mk(r*2,r*2),q=ctx(z),m=q.createImageData(r*2,r*2),C=hex(c);for(let j=0,i=0;j<r*2;j++)for(let n=0;n<r*2;n++,i+=4){const d=1-hypot(n+.5-r,j+.5-r)/r;if(d>0){m.data[i]=C[0];m.data[i+1]=C[1];m.data[i+2]=C[2];m.data[i+3]=floor(d*d*9+bay(n,j)*.8)/9*255}}q.putImageData(m,0,0);return z});g.globalCompositeOperation='screen';put(g,k,x-r,y-r,{a});g.globalCompositeOperation='source-over'};
const foot=(g,x,y,rx,ry,c='#0f0b2a',a=.5)=>{const o=g.globalAlpha;g.globalAlpha=a*.6;disc(g,x,y,rx,ry,c);g.globalAlpha=a;disc(g,x,y,rx*.72,ry*.7,c);g.globalAlpha=o};
const L_={ab:rp('04050d 080b18 0d1326 141d37 1f2c4c 2f4166 48608a'),bo:rp('0f1428 232c48 404e6e 6b7d98 a3b4c4 dbe6ea f8fcf8'),wd:rp('07080f 10121f 1b1f33 2b314a 424a66 646d88 939cb0'),sv:rp('0b1020 1c2640 36466a 60759a 98acc6 d2deea ffffff'),st:rp('090b17 141829 22283f 363e59 515b78 7a86a0 aab6c6')};
const lx=(x,y)=>240+(x-240)*lerp(.72,1,clamp(y/150)); // everything leans together as it rises
const loomBack=()=>spr('lback',W,H,p=>{
 p.fill((x,y)=>{const d=hypot((x-240)/230,(y-150)/120),v=3.4-d*2.9+N(x,y*2,50,2)*1.1-(y<70?(70-y)/30:0);return pk(L_.ab,v,x,y)});
 // far looms, standing in the dark like a drowned city
 for(const[x,w,y,k]of[[34,30,64,1],[84,18,92,2],[396,18,88,2],[446,32,58,1]]){for(const s of[-1,1])p.r(x+s*w/2,y,3,200-y,(i,j)=>L_.ab[k+2]);p.r(x-w/2-3,y+8,w+9,3,L_.ab[k+2]).r(x-w/2-2,y+44,w+7,2,L_.ab[k+2]);for(let i=-w/2+4;i<w/2;i+=3)p.l(x+i,y-30,x+i,190,(u,j)=>j%3?L_.ab[k+1]:-1)}
 // sea floor
 for(let x=0;x<W;x++){const top=188+N(x,0,40,5)*14-abs(x-240)*.04;for(let y=floor(top);y<H;y++)p.set(x,y,pk(L_.ab,3.9-(y-top)*.055+(N(x,y*3,18,6)-.5)*2.6-abs(x-240)/170+(y-top<1.5?1.4:0),x,y))}
 for(let i=0;i<260;i++){const x=hash(i,1,9)*W,y=204+hash(i,2,9)*66;p.r(x,y,2+i%3,1,L_.ab[4]).r(x,y+1,3+i%3,1,L_.ab[1])}
});
const warp=()=>spr('warp',W,H,p=>{for(let y=0;y<152;y++){if(y<3)continue;const k=lerp(.72,1,y/150);for(let x=100;x<380;x++){const X=(x-240)/k,i=floor(X/2.6),m=X/2.6-i;if(abs(X)>136)continue;const h=hash(i,1,11);if(y<54&&bay(x,y)>y/54+.12)continue;p.set(x,y,m*2.6<1.25?at(L_.sv,.9+(y/152)**2*3.6+(h-.5)*(1.3+y/110)):at(L_.sv,(y/152)**2*2.1+(h>.8?.5:0)))}}});
const bone=(q,cx,cy,rx,ry,b=0)=>q.e(cx,cy,rx,ry,(u,v,x,y)=>at(L_.bo,4.2+b-u*.8-v*2+(N(x,y,3,4)-.5)*1.2));
const whale=()=>spr('whale',300,130,p=>{const sp=curve([[84,44],[120,34],[160,32],[200,40],[232,50],[252,50],[266,42]]);
 // far ribs, spine, near ribs
 const ribs=(near)=>{for(let i=0;i<12;i++){const k=sp[8+i*4],l=(50-abs(i-3.4)*4.4)*(near?1:.84);p.part(q=>{for(let j=0;j<l;j++){const u=j/l,x=k[0]+(near?0:5)+sin(u*2.5)*12+u*u*3,y=k[1]+4+j;const w=near?3.4-u*1.6:2;q.r(x,y,w,1,(m)=>at(L_.bo,(near?4.9:2.6)-m*1.1-u*1.3+(m===0?.4:0)))}},0x070a16)}};ribs(false);
 for(let i=0;i<34;i++){const k=sp[min(sp.length-1,3+i*2+floor(i*.35))],s=(1-i/40)*(i<4?.9:1);p.part(q=>{q.poly([[k[0]-1,k[1]],[k[0]+2.5+s*2,k[1]-13*s-2],[k[0]+5+s*2,k[1]-12*s-2],[k[0]+4,k[1]]],(x,y)=>at(L_.bo,4.4-(k[1]-y)*.05));bone(q,k[0],k[1],1.6+3*s,1.4+4*s,.4);if(i>16)q.r(k[0],k[1]+3*s,2,5*s,L_.bo[3])},0x070a16)}
 ribs(true);
 // flipper
 p.part(q=>{q.poly([[122,58],[130,54],[136,76],[129,80]],(x,y)=>at(L_.bo,4.6-(x-122)*.12));for(let f=0;f<4;f++)for(let j=0;j<5-(f===0||f===3?1:0);j++)bone(q,130+f*3.4+j*(1.5+f*1.4),84+j*5.4-f*1.4,1.8,2.5,.3)},0x070a16);
 // skull: thin arched upper jaw, great bowed lower jaw, baleen between
 const top=curve([[2,68],[18,54],[40,40],[62,31],[86,28]]),low=curve([[0,71],[18,86],[44,91],[70,81],[88,57]]);
 p.part(q=>{low.forEach((k,i)=>{const w=4+sin(i/low.length*PI)*3.5;q.r(k[0],k[1]-1,3,w,(a,b)=>at(L_.bo,5.4-b*.75-a*.2))})},0x070a16);
 for(let i=2;i<top.length-8;i++){const k=top[i],l=6+sin(i/top.length*PI)*23;p.l(k[0]+3,k[1]+5,k[0]+5,k[1]+5+l,(u,n)=>at(L_.sv,(i%2?5.4:3.6)-u*2.4))}
 p.part(q=>{q.e(90,37,13,15,(u,v,x,y)=>at(L_.bo,4.7-u*1-v*1.9+(N(x,y*1.4,5,6)-.5)*1.5)).e(82,51,9,5,(u,v,x,y)=>at(L_.bo,4.4-v*1.6)).e(80,45,4.6,3.6,L_.bo[0]).l(75,41,84,40,L_.bo[5]);
  top.forEach((k,i)=>{const w=4+i/top.length*8;q.r(k[0],k[1]-1,4,w,(a,b)=>at(L_.bo,5.6-b/w*3+(abs(b-w*.55)<.8?-1.2:0)))})},0x070a16);
 // moorings: loops of thread round the bones
 for(const[x,y]of[[30,50],[70,22],[118,22],[166,18],[214,32],[258,42]])for(let j=0;j<14;j++)p.r(x+(j%3),y+j,5,1,j%2?L_.sv[5]:L_.sv[2])});
const post=s=>spr('post'+s,W,H,p=>p.part(q=>{for(let y=0;y<206;y++){const cx=lx(s<0?92:388,y)+(y>150?0:0),w=11+min(y,150)/150*9+(y>180?(y-180)*.45:0),dim=y<80?(80-y)/80*2.6:0;for(let x=Math.ceil(cx-w);x<cx+w;x++){const u=(x-cx)/w,L=s<0?u:-u;let v=2.2+L*1.7+(N(x*1.6,y*.35,6,s+4)-.5)*2;if(L>.84)v+=1.6;if(abs(u)<.09||abs(abs(u)-.6)<.06)v-=1.2;const b=mod(y+4,46);if(b<9){v=(b<2?5:b>7?1.4:3.2)+L*1.2;if(b>2&&b<7&&mod(x-cx+400,8)<4)v-=1.4}q.set(x,y,at(L_.wd,v-dim))}}},0x05060e));
const beam=(k,y,h,x0,x1,b=0)=>spr('beam'+k,W,h+10,p=>p.part(q=>{for(let x=round(lx(x0,y));x<lx(x1,y);x++)for(let j=0;j<h;j++){let v=(j<2?5:3.6-j/h*2.6)+(N(x*.35,j*2,5,k.length)-.5)*1.7+b;const m=mod(x-240,34);if(m<4)v=j<2?5.4+b:4.4-j/h*2+b;if(m>16&&m<21&&abs(j-h/2)<2.5&&h>8)v+=1.6;q.set(x,j+4,at(L_.wd,v))}},0x05060e));
const heddle=k=>spr('hed'+k,W,34,p=>{const y=k?108:92,a=round(lx(112,y)),b=round(lx(368,y));for(let x=a+4;x<b-3;x+=3)p.r(x+k,4,1,22,(i,j)=>at(L_.sv,(j>9&&j<14?4.5:2.2)+hash(x,k,3)));for(const j of[0,25])p.r(a,j,b-a,4,(i,m)=>at(L_.wd,5.6-m*1.3+(i%31<2?-1.4:0)))});
const gear=f=>spr('gear'+f,66,66,p=>p.part(q=>{const a0=f/12*TAU/16;for(let y=-31;y<=31;y++)for(let x=-31;x<=31;x++){const r=hypot(x,y),A=mod(atan2(y,x)-a0,TAU),k=mod(A*16/TAU,1),R1=k<.52?30:25.5;if(r>R1||r<20&&r>7.5&&mod(A*8/TAU,1)>.24)continue;let v=3-(x*-.6+y)/max(r,1)*1.2+(N(x+40,y+40,4,3)-.5)*1.3+(r>R1-1.4||r<21&&r>19?1.2:0);if(r<3)v=0;q.set(33+x,33+y,at(L_.wd,v))}},0x05060e));
// the finished cloth pours off the breast beam and over the sea floor
const fall=f=>spr('fall'+f,220,72,p=>{const ph=f/12*TAU;for(let y=0;y<62;y++){const sp=y<34?y*.1:3.4+(y-34)**1.5*.32,w=66+sp;for(let x=round(110-w);x<110+w;x++){const u=(x-110)/w,b=54+sin(u*13)*3+cos(u*5)*4;if(y>b)continue;const fo=sin(u*19+sin(y*.05+u*3)*1.2+(y>34?u*(y-34)*.16:0))*1.05+sin(u*41+y*.03)*.45,sh=sin(y*.17-ph+u*2.2);let v=3.4+fo-(y>34?(y-34)*.03:0)+(sh>.93?1:0)-(y<6?1.6:0);const g=mod(y+abs(mod(x-110,24)-12),18);if(g<2)v-=1.1;if(y>b-3)v=mod(x,2)?4.4:1;p.set(x,y,abs(x-110)<1?-1:pk(L_.sv,v,x,y))}}});
const causeway=()=>spr('cause',W,H,p=>{const wy=y=>56+(y-206)*.62;p.part(q=>{for(let y=206;y<H;y++){const w=wy(y),z=(y-206)/64,row=floor(sqrt((y-206)*9)),y0=row*row/9+206,y1=(row+1)**2/9+206;for(let x=Math.ceil(240-w);x<240+w;x++){const u=(x-240)/w,X=u*4.5+(row%2)*.5,i=floor(X),m=X-i,fy=(y-y0)/(y1-y0),e=m*w/4.5<1.2||y-y0<1,h=hash(i,row,12);let v=3.9+(h-.5)*1.1-abs(u)*1.1+(N(x,y*1.6,8,6)-.5)*1.7+(m*w/4.5<2.6||fy<.24?.7:0);if(e)v=.9;if(abs(u)>.9)v=abs(u)>.985?5.2:3.6+(mod(y*1.1,9)<1?-2.4:0);const kn=hypot(m-.5,(fy-.5)*.9);if(h>.78&&kn>.2&&kn<.33&&!e)v-=1.5;q.set(x,y,pk(L_.st,v,x,y))}}
 for(let y=212;y<H;y++)for(const s of[-1,1]){const w=wy(y);for(let j=1;j<16;j++){const x=240+s*(w+j*.0);if(y+j<H&&q.get(x+s*1,y+j)<0)q.set(x+s*1,y+j,at(L_.st,2-j*.1))}}},0x05060e)});
// ribs of something bigger still, arching over the road
const nearRib=(s,k)=>spr('nrib'+s+k,W,H,p=>p.part(q=>{const c=[[[30,284],[-6,200],[2,96],[58,18],[118,-14]],[[62,262],[28,196],[32,116],[70,58],[112,34]],[[84,240],[60,192],[62,136],[86,96],[112,82]]][k],v=curve(c),n=v.length;v.forEach(([x,y],i)=>{const u=i/n,w=[11,8,5.5][k]*(1.12-u*.85+(u<.07?.4:0));q.e(s<0?x:480-x,y,w,w,(a,b,X,Y)=>{const l=s<0?a:-a;return at(L_.bo,[.8,1.2,1.7][k]+l*1.5+(l>.55?1.5:0)-(l<-.4?.7:0)+b*-.2+(N(X*.8,Y*.8,5,k)-.5)*1.3)})})},0x04050c));
const wreck=()=>spr('wreck',74,44,p=>p.part(q=>{for(let x=4;x<66;x++){const u=(x-4)/62,t0=20-sin(u*2.6)*5+(u<.2?-(.2-u)*30:0)+(u>.45&&u<.66?6+hash(x,1,2)*4:0),b=34+sin(u*PI)*4;for(let y=floor(t0);y<b;y++){const pl=mod(y+u*4,5)<1;q.set(x,y,hypot(x-24-(y-26)*.4,(y-28)*1.5)<5+hash(x,y,2)*2?L_.ab[0]:at(L_.wd,pl?2:4.8-(y-t0)*.14+(y-t0<2?1.4:0)+(N(x*.5,y*2,4,3)-.5)*1.2))}}q.l(40,22,50,-2,L_.wd[4],2).l(38,8,56,12,L_.wd[3]);for(let i=0;i<12;i++)q.l(41+i,9+i*.2,42+i,14+hash(i,3,3)*7,L_.sv[3])},0x05060e));
const vert=()=>spr('vert',40,30,p=>p.part(q=>{q.poly([[17,10],[20,0],[25,1],[24,12]],L_.bo[3]).poly([[14,16],[1,10],[2,15],[14,21]],L_.bo[3]).poly([[27,16],[39,12],[38,17],[27,21]],L_.bo[2]);q.e(20.5,18,9,8,(u,v,x,y)=>at(L_.bo,3.9-u*1.2-v*1.8+(hypot(u,v)<.5?-.9:0)+N(x,y,3,3)-.5))},0x05060e));
/* ---------- widened for play ---------- */
// ground over the void: inside(x,y) > 0 is floor; below every edge hangs a cliff that fades into the dark
const FACE=58,rin=(L,x,y)=>{let b=-99;for(const[a,c,w,h]of L){const d=min(x-a,a+w-x,y-c,c+h-y);if(d>b)b=d}return b};
const stoneTop=(x,y,d)=>{const r=floor(y/17),X=x+(r%2)*19+hash(r,3)*9,i=floor(X/38),m=X-i*38,f=mod(y,17),h=hash(i,r,12);let v=3.5+(h-.5)*1.2+(N(x,y*1.6,9,6)-.5)*1.9+(m<2.6||f<2.6?.6:0);if(m<1||f<1)v=1.1;else if(h>.86){const k=hypot(m-19,(f-8.5)*1.7);if(k>5&&k<7.5)v-=1.3}if(d<7)v=d<1.6?5.6:d<3?4.6:d<4.4?1.6:v;return pk(L_.st,v,x,y)};
const runner=(x,y,u,w)=>{const e=w/2-abs(u),k=mod(y+abs(mod(x,24)-12),14);return pk(L_.sv,e<2?(mod(x+y,3)<1?1.4:3.6):e<5?1.8:e<6.5?3.4:2.3+(k<2?.9:0)+(N(x,y,14,3)-.5)*1.4,x,y)};
const chunk=(g,k,x0,y0,inside,top)=>g.drawImage(memo('L8c_'+k+x0+'_'+y0,()=>{const p=new Pix(W,H);for(let i=0;i<W;i++){const x=x0+i;let last=-999;for(let y=y0-FACE;y<y0+H;y++){const d=inside(x,y)+(N(x,y,7,8)-.5)*2.4;if(d>0){last=y;if(y>=y0)p.set(i,y-y0,top(x,y,d))}else if(y>=y0){const f=y-last;if(f<FACE&&!(f>16&&bay(x,y)<(f-16)/(FACE-16)))p.set(i,y-y0,f<2?L_.st[0]:pk(L_.st,2.9-f*.05+(N(x*2.2,y*.35,9,4)-.5)*2.2+(mod(x+floor(hash(floor(y/11),2)*30),31)<1?-1:0),x,y))}}}return p.bake()}),x0,y0);
// the whole loom, once, on a clear ground: seen from far off and from below
const loomStill=()=>memo('L8still',()=>layer(W,H,g=>{put(g,warp(),0,0);put(g,beam('t',14,9,92,388,-2.2),0,8);put(g,whale(),98,3);put(g,spr('warp2',W,152,p=>{for(let x=108;x<374;x+=7)for(let y=0;y<152;y++)if(y>40||bay(x,y)<y/40)p.set(lx(x,y),y,at(L_.sv,1.6+y/152*2.4+(hash(x,2,2)-.5)))}),0,0);put(g,post(-1),0,0);put(g,post(1),0,0)}));
const loomFar=(g,t,X=0,Y=0)=>{const a=T(t);put(g,loomStill(),X,Y);
 for(let i=0;i<90;i++){const q=mod(t/8*(1+i%3)+hash(i,1,50),1),x=106+floor(hash(i,2,50)*270),y=152-q*165,n=5+hash(i,3,50)*10;for(let j=0;j<n;j+=2){const Z=y+j;if(Z<150&&Z>0)px(g,X+lx(x,Z),Y+Z,css(at(L_.sv,6-j*.35-q*2.6)))}}
 const h=round(sin(a*2)*3);put(g,heddle(0),X,Y+101+h);put(g,heddle(1),X,Y+113-h);put(g,beam('mm',138,8,92,388),X,Y+134);
 put(g,fall(fr(t,12,2)),X+130,Y+158);put(g,gear(fr(t,12,4)),X+364,Y+142);put(g,gear(11-fr(t,12,4)),X+50,Y+142);put(g,beam('breast',152,20,78,402,.5),X,Y+144);
 for(const[x,y]of[[86,62],[92,112],[389,40],[384,96],[150,152],[330,152],[78,190],[402,190],[122,30],[356,16]]){halo(g,X+x,Y+y,9,'#e0963c',.75+.12*sin(a*3+x));rect(g,X+x,Y+y-1,1,2,'#ffe6a0')}
 g.globalCompositeOperation='screen';for(const[w,k]of[[9,.12],[5,.22]]){g.globalAlpha=k;rect(g,X+240-(w>>1),Y,w,150,P.red[2])}g.globalAlpha=1;g.globalCompositeOperation='source-over';for(let y=0;y<150;y++)px(g,X+240,Y+y,y<12&&bay(0,y)>y/12?P.red[1]:mod(y+floor(t*32),64)<6?P.red[5]:P.red[3])};
const voidBack=()=>spr('void',W,H,p=>p.fill((x,y)=>pk(L_.ab,2.1-hypot((x-240)/300,(y-120)/190)*1.7+(N(x,y*2,60,2)-.5)*1.6,x,y)));
// hanging threads in depth: tile of `n` threads, each lit from below
const threads=(k,n,b)=>spr('thr'+k,W,H,p=>{for(let i=0;i<n;i++){const x=floor(hash(i,k,61)*W),w=hash(i,k,62)>.8?2:1,l=b+hash(i,k,63)*1.6;for(let y=0;y<H;y++)p.r(x,y,w,1,at(L_.sv,l+(mod(y+i*31,90)<3?.8:0)))}});
const veil=(g,k,n,b,cx,t,par,a)=>{const x=-mod(cx*par,W),s=threads(k,n,b);put(g,s,x,0,{a});put(g,s,x+W,0,{a});for(let i=0;i<n;i+=2){const X=mod(floor(hash(i,k,61)*W)+x,W),u=mod(t*(.12+hash(i,k,64)*.2)+hash(i,k,65),1),Y=H+30-u*(H+60);for(let j=0;j<12;j++)px(g,X,Y+j,css(at(L_.sv,b+3.6-j*.3)))}};
// the causeway's whale: a skull to walk through, a spine overhead, ribs behind and before the road
const boneAt=(p,x,y,w,b,k)=>p.e(x,y,w,w,(a,c,X,Y)=>at(L_.bo,b-a*1.1-c*1.5+(a<-.55?.7:0)+(N(X*.8,Y*.8,6,k)-.5)*1.4));
// one smooth long bone: every pixel is shaded by how far across the bone it lies
const longBone=(p,c,w0,w1,b,sd)=>{const X=c.map(k=>k[0]),Y=c.map(k=>k[1]),L=c[c.length-1][2],m=w0+2;for(let y=floor(min(...Y)-m);y<=max(...Y)+m;y++){const q=c.filter(k=>abs(k[1]-y)<30);if(q.length<2)continue;for(let x=floor(min(...q.map(k=>k[0]))-m);x<=max(...q.map(k=>k[0]))+m;x++){const[d,s,sd_]=near(q,x,y),u=s/L,w=lerp(w0,w1,u)*(1+.12*sin(u*9))+(u<.05||u>.96?1.6:0);if(d>w)continue;const v=sd_*d/w;p.set(x,y,at(L_.bo,b+v*1.7+(v>.62?.8:0)-(v<-.6?.8:0)+(N(x*1.2,y*.4,7,sd)-.5)*1.5-(mod(s,37)<1&&v<.3?.8:0)))}}};
const RIB=i=>860+i*118;
const bigWhale=()=>spr('bigwhale',1500,330,p=>{const X0=360;// drawn from x=360
 const sp=curve([[640,64],[800,40],[1100,26],[1400,34],[1640,60],[1840,104]]).map(k=>[k[0]-X0,k[1]]);
 for(let i=0;i<8;i++){const x=RIB(i)-X0,l=1-abs(i-2.6)*.07;p.part(q=>{longBone(q,curve([[x,40],[x+44,64],[x+62,108],[x+48,158*l+10]]),6.4,4,2.4,3)},0x070a16)}
 p.part(q=>longBone(q,sp,7,3.5,2.4,8),0x070a16);sp.forEach((k,i)=>{if(i%2)return;const s=1-i/sp.length*.55;p.part(q=>{q.poly([[k[0]-5,k[1]],[k[0]+4,k[1]-34*s],[k[0]+17,k[1]-33*s],[k[0]+9,k[1]]],(x,y)=>at(L_.bo,3.2-(k[1]-y)*.04+(N(x,y,4,3)-.5)));boneAt(q,k[0],k[1],9.5*s+1,3.8,5);q.r(k[0]-3,k[1]+6*s,6,3,L_.bo[2])},0x070a16)});
 const s=3.4,ox=20,oy=-82,U=a=>curve(a.map(([x,y])=>[x*s+ox,y*s+oy])),top=U([[2,68],[18,54],[40,40],[62,31],[86,28]]);
 for(let i=3;i<top.length-6;i++)for(let j=0;j<4;j++){const k=top[i],l=30+sin(i/top.length*PI)*52+hash(i,j,5)*9;p.l(k[0]+j*1.5,k[1]+14,k[0]+6+j*1.5,k[1]+14+l,(u)=>at(L_.sv,(j%2?4.4:2.8)-u*2.8))}
 p.part(q=>{q.e(96*s+ox,38*s+oy,62,33,(u,v,x,y)=>at(L_.bo,4.4-u*1-v*1.9+(N(x,y*1.4,8,6)-.5)*1.6)).e(94*s+ox,45*s+oy,11,8,L_.bo[1]).e(94*s+ox+1,45*s+oy+1,9,6,L_.ab[0]);
  top.forEach((k,i)=>{const w=13+i/top.length*24;q.r(k[0]-3,k[1]-2,12,w,(a,b,x,y)=>at(L_.bo,5.3-b/w*3.2+(abs(b-w*.55)<1.6?-1.1:0)+(N(x,y,5,2)-.5)))})},0x070a16);
 for(const[x,y]of[[180,40],[420,0],[700,-6],[1000,2],[1300,40]])for(let j=0;j<26;j++)p.r(x+(j%3),y+j+10,12,1,j%2?L_.sv[5]:L_.sv[2])});
const nearJaw=()=>spr('njaw',330,60,p=>p.part(q=>{longBone(q,curve([[8,12],[64,38],[154,48],[244,38],[320,12]]),9,8,2.3,4)},0x04050c));
const frontRib=i=>spr('frib'+i,70,330,p=>p.part(q=>{longBone(q,curve([[38,34],[12,90],[9,180],[22,262],[48,322]]),9.5,5.5,1.9,i)},0x04050c));
const lantern=on=>spr('lan'+on,15,36,p=>p.part(q=>q.r(7,12,1,21,L_.st[4]).r(4,31,7,3,L_.st[3]).r(4,4,7,9,(i,j)=>i===0||i===6?L_.wd[4]:on?[0xfff2c8,0xffdf94,0xf4b45c,0xd98438][min(3,abs(j-4))]:at(L_.ab,2+j*.2)).r(3,2,9,2,L_.wd[5]).r(5,1,5,1,L_.wd[4]),0x05060e));
/* ---------- the weaving: pictures at half size, every pixel becomes a two by two stitch ---------- */
const YN={navy:['#121a3c','#1d2a58','#2e4078','#4a6098','#7c93bd','#b9cbdc'],sil:['#39466a','#5d6f92','#8b9db8','#b7c6d4','#dbe5e8','#f8fcf8']};
const fig=(g,x,y,who,k=1)=>{const a=who==='h',c=a?P.rust:P.teal;rect(g,x-3*k,y-9*k,6*k,7*k,c[2]);rect(g,x-3*k,y-9*k,2*k,7*k,c[3]);rect(g,x-2*k,y-2*k,2*k,2*k,P.night[1]);rect(g,x+k,y-2*k,1*k,2*k,P.night[1]);rect(g,x-2*k,y-13*k,4*k,4*k,a?P.cream[3]:P.wood[4]);rect(g,x-3*k,y-15*k,6*k,3*k,a?P.wood[2]:P.night[0]);if(!a)rect(g,x+2*k,y-13*k,2*k,5*k,P.night[0])};
const hill=(g,f,c)=>{for(let x=0;x<180;x++)rect(g,x,f(x),1,110,typeof c==='function'?c(x):c)};
const PIC={
 salt(g){rect(g,0,0,180,110,YN.navy[1]);for(let i=0;i<30;i++)px(g,hash(i,1)*180,hash(i,2)*50,YN.sil[3]);disc(g,150,20,9,9,YN.sil[4]);disc(g,153,18,8,8,YN.navy[1]);rect(g,0,70,180,40,YN.navy[2]);for(let y=72;y<110;y+=4)for(let x=y%8;x<180;x+=14)rect(g,x,y,7,1,YN.navy[3]);
  [[14,40,26,22],[46,32,24,28],[78,42,26,20],[110,30,28,30]].forEach(([x,y,w,h],i)=>{for(const a of[2,w-4])rect(g,x+a,y+h,2,76-y-h+8,P.wood[2]);rect(g,x,y,w,h,[P.teal[1],P.plum[1],P.wood[2],P.teal[2]][i]);poly(g,[[x-3,y],[x+w/2,y-12],[x+w+3,y]],[P.rust[1],P.night[3],P.plum[2],P.rust[2]][i]);rect(g,x+5,y+7,5,6,P.gold[3]);rect(g,x+w-10,y+7,5,6,P.gold[4])});
  rect(g,54,92,72,4,P.wood[3]);rect(g,54,92,72,1,P.wood[5]);for(const x of[74,106]){poly(g,[[x-9,84],[x+9,84],[x+5,92],[x-5,92]],P.cream[3]);rect(g,x-9,84,18,2,P.cream[4]);rect(g,x-6,83,12,1,P.rust[3]);rect(g,x-3,78+(x>90),1,3,YN.sil[3]);rect(g,x+2,77,1,3,YN.sil[3])}},
 orchard(g){rect(g,0,0,180,110,YN.navy[0]);hill(g,x=>78+sin(x/22)*5,P.moss[1]);hill(g,x=>92+sin(x/15+2)*4,P.moss[2]);for(const[x,s]of[[22,1],[62,.8],[122,.9],[162,1.1]]){rect(g,x-2,46,5,44,P.wood[2]);rect(g,x-2,46,1,44,P.wood[4]);for(const[a,b,r]of[[0,34,17],[-12,44,11],[12,43,12]])disc(g,x+a,b,r*s,r*s*.8,YN.sil[1]);disc(g,x-3,30,11*s,7*s,YN.sil[2]);for(let i=0;i<4;i++){rect(g,x-12+i*8,50+i%2*4,1,5,YN.sil[3]);rect(g,x-13+i*8,55+i%2*4,3,5,P.cream[3])}}
  for(const d of[-1,1]){poly(g,[[92,42],[92+d*26,22],[92+d*30,36],[92+d*12,50]],P.plum[4]);poly(g,[[92,48],[92+d*17,54],[92+d*13,68],[92,58]],P.plum[3]);disc(g,92+d*20,33,3,3,P.gold[4]);px(g,92+d*20,33,P.ink)}rect(g,90,38,4,22,YN.sil[4])},
 theatre(g){rect(g,0,0,180,110,P.plum[0]);rect(g,0,84,180,26,P.wood[2]);for(let x=0;x<180;x+=15)rect(g,x,84,1,26,P.wood[1]);rect(g,0,84,180,2,P.wood[4]);poly(g,[[60,0],[120,0],[142,96],[38,96]],P.plum[1]);disc(g,90,95,48,9,P.gold[1]);disc(g,90,95,42,7,P.gold[2]);for(const d of[0,1])for(let i=0;i<34;i++){const x=d?179-i:i,h=100-i*.9;rect(g,x,0,1,h,P.plum[1+(i%7<2?0:i%7<5?2:1)])}for(let i=0;i<9;i++)disc(g,10+i*20,4,11,9,P.plum[i%2?3:2]);rect(g,0,0,180,3,P.gold[2]);
  for(const x of[74,82,98,106])for(let y=0;y<46;y+=2)px(g,x,y,YN.sil[4]);poly(g,[[82,44],[98,44],[104,86],[76,86]],P.night[3]);poly(g,[[90,44],[98,44],[104,86],[90,86]],P.gold[1]);disc(g,90,38,7,8,P.cream[4]);rect(g,86,36,2,2,P.ink);rect(g,92,36,2,2,P.ink);rect(g,87,41,6,1,P.ink);rect(g,74,46,8,3,P.cream[2]);rect(g,98,46,8,3,P.cream[2])},
 dye(g){rect(g,0,0,180,110,P.stone[1]);[[P.teal,18],[P.gold,42],[P.plum,66],[YN.navy,90]].forEach(([R,y],k)=>{for(let x=0;x<180;x++){const Y=y+sin(x/17+k*2)*4;rect(g,x,Y,1,13,R[2]);rect(g,x,Y,1,2,R[4]);if(floor(x/9+k)%3===0)rect(g,x,Y+6,1,1,R[3])}});for(const[x,y]of[[24,8],[148,12],[30,60],[150,84]]){rect(g,x-9,y-6,18,14,P.wood[2]);disc(g,x,y-6,9,3,P.wood[4]);disc(g,x,y-6,6,2,P.rust[2])}for(let i=0;i<=44;i++){const y=56-sin(i/44*PI)*16;rect(g,68+i,y,1,7,P.stone[4]);rect(g,68+i,y,1,2,P.stone[5])}fig(g,80,46,'h');fig(g,101,46,'n')},
 quilt(g){rect(g,0,0,180,110,YN.navy[2]);const C=[P.cream,P.teal,P.rust,YN.sil,P.moss,P.plum];for(let r=0;r<3;r++)hill(g,x=>40+r*22+sin(x/(24+r*5)+r*2)*9,x=>{const R=C[(floor(x/17)+r*2)%6];return x%17<1?P.ink:R[2+(r%2)]});for(let r=0;r<3;r++)for(let x=0;x<180;x+=5)rect(g,x,42+r*22+sin(x/(24+r*5)+r*2)*9,3,1,YN.sil[5]);poly(g,[[76,40],[104,40],[116,98],[64,98]],P.wood[1]);[[78,50],[94,48],[74,68],[92,66],[70,84],[88,82],[104,80]].forEach(([x,y],i)=>rect(g,x,y,11,12,C[i%6][2]));disc(g,90,33,9,9,P.wood[1]);rect(g,79,28,22,4,P.wood[3]);rect(g,86,34,2,2,P.gold[4]);rect(g,93,34,2,2,P.gold[4]);for(let i=0;i<40;i++)px(g,hash(i,7)*180,hash(i,8)*110,YN.sil[5])},
 wrecks(g){rect(g,0,0,180,110,YN.navy[0]);for(let i=0;i<8;i++){const x=12+(i%4)*44,y=30+floor(i/4)*48;rect(g,x-8,y+12,40,2,P.stone[2]);poly(g,[[x-6,y],[x+30,y-3],[x+24,y+12],[x,y+12]],[P.rust[1],P.teal[1],P.wood[2],P.plum[2]][i%4]);rect(g,x-6,y,35,1,P.wood[5]);rect(g,x+11,y-20,2,20,P.wood[3]);poly(g,[[x+13,y-19],[x+13,y-5],[x+13+9,y-6]],YN.sil[2+i%2]);const a=i%2;fig(g,x+5,y,a?'h':'n',.7);rect(g,x+15,y-4,8,3,a?P.teal[2]:P.rust[2]);rect(g,x+22,y-4,2,3,a?P.wood[4]:P.cream[3])}},
 pier(g,o){rect(g,0,0,180,110,YN.navy[1]);disc(g,90,26,13,13,YN.sil[4]);disc(g,87,24,9,9,YN.sil[5]);rect(g,0,52,180,58,YN.navy[2]);for(let y=54;y<110;y+=3){const w=4+hash(y,1)*16;rect(g,90-w,y,w*2,1,YN.sil[3])}poly(g,[[64,62],[116,62],[140,110],[40,110]],P.wood[2]);for(let y=62;y<110;y+=5)rect(g,40,y,100,1,P.wood[1]);poly(g,[[64,62],[116,62],[118,65],[62,65]],P.wood[4]);for(const x of[58,122]){rect(g,x-2,54,5,22,P.wood[1]);rect(g,x-2,54,5,2,P.wood[4])}
  // two small people, not woven yet
  for(const x of[80,100]){rect(g,x-3,70,6,9,YN.sil[4]);rect(g,x-3,64,6,6,YN.sil[4]);for(let i=0;i<8;i++)px(g,x-3+i%6,64+i*2,YN.sil[1])}}};
const small=k=>memo('L8pic'+k,()=>layer(180,110,PIC[k]));
const weave=(c,sd,miss=0)=>{const w=c.width,h=c.height,d=ctx(c).getImageData(0,0,w,h).data,p=new Pix(w*2,h*2);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]<128)continue;const v=(d[i]<<16)|(d[i+1]<<8)|d[i+2],n=(N(x,y,18,sd)-.5)*.22,z=(x+y)%2,m=miss&&hash(x,y,sd)<miss;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const s=(a+b===0?.16:a+b===2?-.24:0)*(z?1:.6)+n;p.set(x*2+a,y*2+b,m?L_.ab[1]:s>0?mix(v,0xffffff,s):mix(v,0x080a18,-s))}}return p.bake()};
const panel=k=>memo('L8pan'+k,()=>weave(small(k),k.length+3,0));
// bare cloth between pictures, with a border of crossing threads round each
const clothTop=(pans)=>(x,y,d)=>{const k=mod(x+y,4),z=mod(x-y,4);let v=2.05+(N(x,y,40,3)-.5)*1.5+(k<1?.5:0)+(z<1?-.45:0);for(const[,X,Y]of pans){const u=max(X-x,x-X-359,Y-y,y-Y-219);if(u>0&&u<10){v=u>8?4.6:u<2?.8:mod(x+(u|0),10)<5===(u>5)?4.4:1.6;break}}if(d<9)v=d<2?5.4:d<4?mod(x+y,4)<2?4.4:1.2:2.9;return pk(L_.sv,v,x,y)};
return{L_,Pix,pix,spr,mix,mod,at,pk,css,N,curve,near,halo,foot,fog,fr,T,lx,loomBack,loomFar,voidBack,veil,chunk,rin,stoneTop,runner,clothTop,bigWhale,nearJaw,frontRib,RIB,lantern,panel,weave,PIC,fig,small,wreck,vert,gear,fall,beam,nearRib,YN,post,warp}})();
// Chapter 8: The Loom. Areas loom_descent, loom_causeway, loom_floor, loom_arena (the fight itself is in boss_final.js).
// What an area needs is worked out from save.flags on entry; M holds only what belongs to this visit and is shared with a guest.
const CH8=(()=>{'use strict';
const A=LOOM8,{L_,at:tone,css}=A,{P_,at,shadow}=KIT,HY='rowan',NO='wren',WE='weaver',has=k=>!!G.save.flags[k],flag=(k,v=1)=>{G.save.flags[k]=v},c8=()=>G.A&&G.A.c8,H=i=>G.heroes[i];
let M={};G.sync.c8=()=>c8()?M:null;
const checkpoint=a=>{G.save.at=a;autosave()},near=(h,x,y,r)=>hypot(h.x-x,h.y-y)<r,wrapped=id=>G.thread.wraps.some(w=>w.post.id===id);
const talk=async(S,ls)=>{for(const[w,s,m]of ls)if(w==='*')await S.emote(s,m);else if(w==='~')await S.gesture(s,m);else await S.say(w,s,m?{mood:m}:undefined)};
const once=(id,x,y,w,h,run,o={})=>({x,y,w,h,...o,when:s=>!s.flags[id]&&(!o.when||o.when(s)),run:async S=>{await run(S);flag(id);autosave()}});
const coins=(n,x,y)=>{G.save.coins+=n;emit('got','coins',n);sfx('coin');fx('spark',x,y-10)};
/* ---------- where one can stand: ground minus rips and holes, plus bridges once they are there ---------- */
const inR=(r,x,y,m=0)=>x>r[0]-m&&x<r[0]+r[2]+m&&y>r[1]-m&&y<r[1]+r[3]+m;
const onFloor=(s,x,y)=>{for(const b of s.bridges||[])if(has(b.flag)&&inR(b.r,x,y))return true;if(s.inside(x,y)<=0)return false;for(const t of s.tears||[])if(!has(t.id)&&abs(x-t.x)<t.w/2&&y>t.y0&&y<t.y1)return false;const h=s.hole;return!(h&&!has(h.id)&&hypot(x-h.x,(y-h.y)/.8)<h.r)};
// the void as a few solid boxes, worked out on a 10 px grid
const voids=(s,w,h)=>{const C=10,rows=[],out=[];for(let j=0;j<h/C;j++){const r=[];let a=-1;for(let i=0;i<=w/C;i++){const x=i*C+5,y=j*C+5,v=i<w/C&&s.inside(x,y)<=0&&!(s.bridges||[]).some(b=>inR(b.r,x,y,1));if(v&&a<0)a=i;if(!v&&a>=0){r.push([a,i]);a=-1}}rows.push(r)}
 const open={};rows.forEach((r,j)=>{const now={};for(const[a,b]of r){const k=a+','+b,o=open[k];if(o){o[3]+=C;now[k]=o}else{const n=[a*C,j*C,(b-a)*C,C];n._v=()=>1;out.push(n);now[k]=n}}for(const k in open)delete open[k];Object.assign(open,now)});return out};
const cond=(r,f)=>{r._v=f;return r};
const extras=s=>[...(s.bridges||[]).map(b=>cond([...b.r],()=>!has(b.flag))),...(s.tears||[]).map(t=>cond([t.x-t.w/2,t.y0,t.w,t.y1-t.y0],()=>!has(t.id))),...(s.hole?[-3,-2,-1,0,1,2].map(i=>{const h=s.hole,q=h.r*.8,y0=i*q/3,m=min(abs(y0),abs(y0+q/3)),w=sqrt(max(0,1-(m/q)**2))*h.r-4;return cond([h.x-w,h.y+y0,w*2,q/3],()=>!has(h.id))}):[]),...(s.gates||[]).map(g=>cond([...g.r],()=>!has(g.flag)))];
/* ---------- one update for all areas ---------- */
const crossY=(x)=>{const p=G.thread.path;for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1];if((a.x-x)*(b.x-x)<0)return lerp(a.y,b.y,(x-a.x)/(b.x-a.x))}return null};
const eyes=t=>max(2,round((t.y1-t.y0)/28)),eyeY=(t,i)=>t.y0+(i+.5)*(t.y1-t.y0)/eyes(t);
const plate=(h,k,e)=>{const a=h.pairs[k]+(e?PI:0);return[h.x+cos(a)*(h.r+20),h.y+sin(a)*(h.r+20)*.8]};
function update(dt){const s=c8();if(!s||!H(1))return;const[a,b]=G.heroes,fly=a.st==='sling'||b.st==='sling';
 for(const r of G.solids)if(r._v)r.off=fly||!r._v();
 if(G.lock){const[x,y,w,q]=G.lock;for(const e of foes())if(!FOES[e.k].boss){e.x=clamp(e.x,x+12,x+w-12);e.y=clamp(e.y,y+12,y+q-8)}}
 // a post that has done its work lets the thread go
 if(s.free)for(const p of G.posts)if(!p.off&&has(s.free[p.id])){p.off=1;G.thread.wraps=G.thread.wraps.filter(w=>w.post!==p)}
 if(!s.inside)return;
 for(const h of G.heroes){if(h.z>0||h.st==='sling'||h.act)continue;if(onFloor(s,h.x,h.y)&&!solidAt(h.x,h.y,h.r)){M.safe[h.i]=[round(h.x),round(h.y)];continue}
  // landed short: a hand on the edge pulls you up; too far out and you are back where you stood
  let g=null;for(let r=3;r<34&&!g;r+=3)for(let i=0;i<12&&!g;i++){const x=h.x+cos(i*TAU/12)*r,y=h.y+sin(i*TAU/12)*r;if(onFloor(s,x,y)&&!solidAt(x,y,h.r))g=[x,y,r]}
  if(!fly&&g&&g[2]<34){if(g[2]>8)fx('dust',h.x,h.y);h.x=g[0];h.y=g[1]}else if(!fly&&M.safe[h.i]){fx('fall8',h.x,h.y);sfx('fall');[h.x,h.y]=M.safe[h.i];h.vx=h.vy=0;h.hp=max(1,h.hp-6);h.inv=1;fx('dust',h.x,h.y)}}
 const L=G.heroes[G.lead],c=M._c;if(!c.length||hypot(c[c.length-1][0]-L.x,c[c.length-1][1]-L.y)>9){c.push([L.x,L.y]);if(c.length>50)c.shift()}
 if(G.busy)return;
 // a spark that has run the whole thread leaves it warm for a while
 const q=COMBAT.sp;if(q){const N=q.i?[...G.thread.path].reverse():G.thread.path;let l=q.s,p=null;for(let i=0;i+1<N.length&&!p;i++){const d=hypot(N[i+1].x-N[i].x,N[i+1].y-N[i].y);if(l<=d)p=[lerp(N[i].x,N[i+1].x,l/(d||1)),lerp(N[i].y,N[i+1].y,l/(d||1))];else l-=d}
  if(p&&s.lamps&&!has(s.lamps.flag))s.lamps.at.forEach(([x,y],i)=>{if(!M.lit[i]&&hypot(p[0]-x,p[1]-y)<17){M.lit[i]=1;sfx('lamp');fx('spark',x,y-24)}});M._sp=1}
 else if(M._sp){M._sp=0;M.hot=9;const l=s.lamps;if(l&&!has(l.flag)){if(M.lit.every(Boolean)){flag(l.flag);sfx('chain');shake(3);run(l.done)}else if(M.lit.some(Boolean)){sfx('douse');M.lit=[0,0,0]}}}
 M.hot=max(0,(M.hot||0)-dt);
 // the ring on its chain: catch it with the thread, then lean back on both banks
 const K=s.haul;if(K&&!has(K.flag)){const on=wrapped(K.id)&&a.brace&&b.brace&&G.thread.tension>.02;if(on){M.pull=min(1,M.pull+dt/2.2);if(!M._h)sfx('haul');G.cam.shake=max(G.cam.shake,.5);if(M.pull>=1){flag(K.flag);shake(6);sfx('thunk');for(let i=0;i<4;i++)fx('dust',K.deck[0]+K.deck[2]*(i+.5)/4,K.deck[1]+K.deck[3]);run(K.done)}}else M.pull=max(0,M.pull-dt*.25);M._h=on}
 // mending: one on each side, and the place where the thread crosses the rip is sewn as it passes
 for(const t of s.tears||[]){if(has(t.id)||(a.x-t.x)*(b.x-t.x)>=0||min(abs(a.x-t.x),abs(b.x-t.x))<t.w/2-4)continue;const y=crossY(t.x);if(y===null)continue;const S_=M.st[t.id];for(let i=0;i<eyes(t);i++)if(!S_[i]&&abs(y-eyeY(t,i))<8){if(t.cold&&!(M.hot>0)){if(!(M.coldT>G.t)){M.coldT=G.t+1.6;sfx('clank');emit('num',t.x,eyeY(t,i)-10,'too cold','weak')}continue}
   S_[i]=1;sfx('needle');fx('stitch8',t.x,eyeY(t,i),{w:t.w});shake(1);if(S_.every(Boolean)){flag(t.id);sfx('mend');shake(4);run(t.done)}}}
 // shuttles: stand on facing plates and swap places (ch6_sys.js: hold the thread and dodge); each crossing lays a band of thread
 const O=s.hole;if(O&&!has(O.id)){if(!M.swap){M.ready=0;for(let i=0;i<O.pairs.length;i++)if(!M.st[O.id][i])for(const e of[0,1])if(near(a,...plate(O,i,e),17)&&near(b,...plate(O,i,1-e),17))M.ready=i+1;if(M._rd&&a.sw&&b.sw){M.swap=M._rd;sfx('shuttle')}M._rd=M.ready}
  else if(!a.sw&&!b.sw){const k=M.swap-1;M.swap=M._rd=0;M.st[O.id][k]=1;sfx('needle');shake(3);fx('stitch8',O.x,O.y,{w:40});if(M.st[O.id].every(Boolean)){flag(O.id);sfx('mend');shake(6);run(O.done)}}}
 if(s.step)s.step(dt)}
MOD.update.push(update);
MOD.enter.push(A_=>{const s=c8();if(!s)return;M={safe:[null,null],_c:[],lit:[0,0,0],hot:0,pull:0,st:{},swap:0,ready:0};for(const v of['bind','spark','haul','swap'])G.save.verbs[v]=1;if(has('l8_taught'))G.save.verbs.mend=1;
 for(const t of s.tears||[])M.st[t.id]=Array(eyes(t)).fill(has(t.id)?1:0);if(s.hole)M.st[s.hole.id]=s.hole.pairs.map(()=>has(s.hole.id)?1:0);if(s.lamps&&has(s.lamps.flag))M.lit=[1,1,1];if(s.haul&&has(s.haul.flag))M.pull=1;
 for(const r of G.solids)if(r._v)r.off=!r._v();
 if(typeof document!=='undefined'&&A_.paint){const L=memo('L8layers_'+A_.id,()=>{const o={};for(let i=0;i*W<A_.w;i++)for(let j=0;j*H_<A_.h;j++)o[i+','+j]=layer(W,H_,q=>{q.translate(-i*W,-j*H_);A_.paint(q,i*W,j*H_,W,H_)});return o});G.layer=L}});
const H_=270;
MOD.hud.push(g=>{const s=c8();if(!s||!s.hint||G.dlg||foes().length)return;const h=s.hint();if(h)KIT.hint(g,h[0],h[1])});
COMBAT.FX.fall8={d:.8,draw(g,s,x,y){for(let i=0;i<9;i++){const u=s/.8;rect(g,x+(hash(i,3)-.5)*22,y+u*u*60*(.6+hash(i,4)),2,3,P.fog[2+i%3])}}};
COMBAT.FX.stitch8={d:.7,lit:1,draw(g,s,x,y,o){const k=1-s/.7,w=(o.w||30)*.7;glow(g,x,y,w*k+6,'#ffd9a0',.4*k);for(let i=0;i<10;i++){const a=i*TAU/10,r=8+s*50;rect(g,x+cos(a)*r,y+sin(a)*r*.6,2,1,i%3?L8S[4]:P.gold[4])}}};
const L8S=A.YN.sil;
/* ---------- partner for one player: takes the other bank, the other lamp, the facing plate ---------- */
const clear=(x0,y0,x1,y1)=>{const n=Math.ceil(hypot(x1-x0,y1-y0)/6);for(let i=1;i<=n;i++)if(solidAt(lerp(x0,x1,i/n),lerp(y0,y1,i/n),5))return false;return true};
const go=(h,p,x,y,r=5)=>{const d=hypot(x-h.x,y-h.y);if(d<=r)return true;const k=min(1,d/12);p.x=(x-h.x)/d*k;p.y=(y-h.y)/d*k;return false};
const pullOut=(h,o,p)=>{const R=G.thread,n=R.wraps.length;if(!n||R.len<100)return false;const w=R.wraps[h.i?n-1:0],a=atan2(h.y-w.y,h.x-w.x)+(h.i?-1:1)*w.side*.7;go(h,p,w.x+cos(a)*16,w.y+sin(a)*16,2);return true};
const follow=(h,o,p)=>{if(hypot(o.x-h.x,o.y-h.y)<44||clear(h.x,h.y,o.x,o.y))return false;for(let i=M._c.length-1;i>=0;i--){const c=M._c[i];if(clear(h.x,h.y,...c)){go(h,p,...c,3);return true}}return false};
const ai=(h,o,p,dt)=>{const s=c8();if(!s||foes().length||o.st==='down')return false;
 const l=s.lamps;if(l&&!has(l.flag)&&inR(l.zone,o.x,o.y)){go(h,p,2*l.cx-o.x,o.y,3);return true}
 for(const t of s.tears||[])if(!has(t.id)&&o.y>t.y0-20&&o.y<t.y1+20){const d=o.x-t.x;if((h.x-t.x)*d<0&&abs(d)<170){go(h,p,t.x-Math.sign(d)*max(t.w/2+16,min(60,abs(d))),clamp(o.y,t.y0+8,t.y1-8),2);return true}if(abs(d)<110){go(h,p,o.x+Math.sign(d)*72,clamp(o.y,t.y0+10,t.y1-10));return true}}
 const g=s.gap;if(g&&!has(g.flag)){const V=g.v,q=V?'y':'x',r=V?'x':'y',mid=V?g.r[1]+g.r[3]/2:g.r[0]+g.r[2]/2,half=(V?g.r[3]:g.r[2])/2,do_=o[q]-mid,dh=h[q]-mid,set=(u,w)=>V?go(h,p,w,u,3):go(h,p,u,w,3);if(abs(do_)<half+130&&o[r]>g.r[V?0:1]-30&&o[r]<g.r[V?0:1]+(V?g.r[2]:g.r[3])+30){
   if(do_*dh<0){if(g.lever){go(h,p,...g.lever);return true}const K=s.haul;if(K&&wrapped(K.id)){if(o.brace){if(G.thread.tension>.05)p.thread=1;else set(h[q]+Math.sign(dh)*20,h[r]);return true}}set(mid+Math.sign(dh)*(half+(K&&wrapped(K.id)?34:22)),o[r]);return true}
   if(abs(do_)<half+60){set(o[q]+Math.sign(do_)*72,o[r]);return true}}}
 const O=s.hole;if(O&&!has(O.id)&&!M.swap)for(let i=0;i<O.pairs.length;i++)if(!M.st[O.id][i])for(const e of[0,1])if(near(o,...plate(O,i,e),17)){const T_=plate(O,i,1-e);if(near(h,...T_,8))return true;
   // round the hole, not through it
   if(clear(h.x,h.y,...T_)){go(h,p,...T_,3);return true}const a0=atan2((h.y-O.y)/.8,h.x-O.x),a1=atan2((T_[1]-O.y)/.8,T_[0]-O.x),d=atan2(sin(a1-a0),cos(a1-a0)),a=a0+Math.sign(d)*min(.5,abs(d)),R=O.r+20;go(h,p,O.x+cos(a)*R,O.y+sin(a)*R*.8,2);return true}
 return pullOut(h,o,p)||follow(h,o,p)};
/* ---------- things drawn on the floor ---------- */
const ragged=(y,sd,f)=>round((noise(y*.21,f*.5,sd)-.5)*7);
const drawTear=(g,t,cx,cy,T)=>{const S_=M.st[t.id]||[],done=has(t.id),n=eyes(t),x=t.x-cx;if(x<-60||x>W+60)return;const f=floor(T*3)%4;for(let y=max(t.y0,cy);y<min(t.y1,cy+H_);y+=2){let k=1;for(let i=0;i<n;i++)if(S_[i])k=min(k,clamp((abs(y-eyeY(t,i))-3)/15));if(done)k=0;const w=t.w/2*k*(.82+.3*sin(clamp((y-t.y0)/(t.y1-t.y0))*PI)),Y=y-cy;if(k<.12){rect(g,x-1,Y,2,2,y%4?L8S[0]:L8S[3]);continue}const l=round(x-w+ragged(y,3,0)),r=round(x+w+ragged(y,8,0));rect(g,l,Y,r-l,2,'#04050d');rect(g,l,Y,3,2,L8S[1]);rect(g,r-3,Y,3,2,L8S[1]);rect(g,l+3,Y,2,2,'#0c1024');
   if(hash(y,5)>.55){const q=4+hash(y,6)*9;rect(g,l,Y,q+(f+y)%3,1,L8S[3])}if(hash(y,7)>.55){const q=4+hash(y,8)*9;rect(g,r-q-(f+y)%3,Y,q+(f+y)%3,1,L8S[4])}}
  if(t.cold&&!done)for(let i=0;i<14;i++){const u=(T*.25+hash(i,4))%1,y=t.y0+hash(i,5)*(t.y1-t.y0);rect(g,x+(hash(i,6)-.5)*t.w*1.3,y-cy-u*26,2,1,u<.5?'#b9cbdc':'#4a6098')}
  for(let i=0;i<n;i++){const y=eyeY(t,i)-cy;if(S_[i])for(const d of[-1,1])for(let j=-9;j<=9;j++){rect(g,x+j,y+d*j*.62+1,2,1,P.red[0]);rect(g,x+j,y+d*j*.62,2,1,abs(j)>7?P.red[4]:P.red[2+(j&1)])}else if(!done&&(floor(T*2.4)+i)%n<2)for(const d of[-1,1])disc(g,x+d*(t.w/2+5),y,2,1.5,P.gold[4])}};
const drawHole=(g,h,cx,cy,T)=>{const X=h.x-cx,Y=h.y-cy;if(X<-140||X>W+140||Y<-140||Y>H_+140)return;const S_=M.st[h.id]||[],n=S_.filter(Boolean).length,done=has(h.id),R=h.r;
 if(!done){for(let y=-R*.8;y<R*.8;y++){const w=sqrt(max(0,1-(y/R/.8)**2))*R+ragged(y+99,3,0)*.6;rect(g,X-w,Y+y,w*2,1,'#04050d');rect(g,X-w,Y+y,3,1,L8S[1]);rect(g,X+w-3,Y+y,3,1,L8S[1]);if(hash(y+99,5)>.5)rect(g,X-w,Y+y,6+hash(y+99,6)*12,1,L8S[3]);if(hash(y+99,8)>.5){const q=6+hash(y+99,9)*12;rect(g,X+w-q,Y+y,q,1,L8S[4])}}
  // far below, a light that goes round and round
  for(let i=0;i<40;i++){const a=i*.42-T*.5,r=i/40*R*.7;px(g,X+cos(a)*r,Y+sin(a)*r*.8,i%3?'#1f2c4c':'#48608a')}}
 h.pairs.forEach((an,k)=>{const p=plate(h,k,0),q=plate(h,k,1);if(S_[k]&&!done)for(let j=-3;j<=3;j++){const c=cos(an+PI/2)*j*5,s=sin(an+PI/2)*j*4;line(g,p[0]-cx+c,p[1]-cy+s,q[0]-cx+c,q[1]-cy+s,j?L8S[2+(j&1)]:P.red[3],j?1:2)}
  for(const[x,y]of[p,q]){const u=round(x-cx),v=round(y-cy),hot=M.ready===k+1;disc(g,u,v+2,15,8,'#080a18');disc(g,u,v,15,8,S_[k]?L_c(1):L_c(3));disc(g,u,v-1,12,6,S_[k]?L_c(2):hot?P.gold[3]:L_c(4));poly(g,[[u-8,v-1],[u,v-4],[u+8,v-1],[u,v+2]],S_[k]?L_c(1):hot?P.gold[4]:L_c(6));
   // a mark for each pair, so the right two are easy to find
   if(!S_[k])for(let m=0;m<=k;m++)rect(g,u-k*2+m*4-1,v-2,2,2,P.ink)}})};
const L_c=i=>css(tone(L_.wd,i));
const warm=(g,cx,cy)=>{if(!(M.hot>0))return;const p=G.thread.path;for(let i=0;i+1<p.length;i++)for(let j=0;j<7;j++){const u=(j/7+G.t*.4)%1,x=lerp(p[i].x,p[i+1].x,u)-cx,y=lerp(p[i].y,p[i+1].y,u)-cy-12;if(M.hot<2&&(G.frame>>2)%3===0)continue;rect(g,x-1,y-1+sin(G.t*9+j)*2,2,2,j%2?P.gold[4]:P.gold[3])}if(G.heroes[1])LITE((H(0).x+H(1).x)/2,(H(0).y+H(1).y)/2-12,80,'#ffb060',.6)};
MOD.under.push((g,cx,cy)=>{const s=c8();if(!s)return;for(const t of s.tears||[])drawTear(g,t,cx,cy,G.t);if(s.hole)drawHole(g,s.hole,cx,cy,G.t)});
MOD.over.push((g,cx,cy)=>{if(c8())warm(g,cx,cy)});
/* ---------- small things ---------- */
const lamp=(x,y,on)=>({x,y,solid:[-4,-4,8,5],hgt:18,draw:(g,X,Y)=>{const o=typeof on==='function'?on():on;shadow(g,X,Y-1,6,2);g.drawImage(A.lantern(o?1:0),X-7,Y-33);if(o)A.halo(g,X,Y-25,24,'#e0963c',.6+.06*sin(G.t*3+x))}});
const blue=(x,y,r=88)=>({x,y:y-18,r,c:'#ffcf96',k:.62,glow:0});
const glowL=(x,y,r,c,k)=>({x,y,r,c,k,glow:0,flick:0});
const sit=(id,x,y,ls,o={})=>P_.look(x,y,o.verb||'Look',async S=>{if(o.cam)await S.cam(...o.cam,.6);await talk(S,typeof ls==='function'?await ls(S):ls);if(o.cam)await S.cam(null,0,.3);if(o.coins&&!has(id)){flag(id);coins(o.coins,x,y);autosave()}},o);
const spool=(x,y,k,tag)=>({x,y,solid:[-15,-9,30,11],draw:(g,X,Y)=>{shadow(g,X,Y-1,17,5);g.drawImage(memo('L8spool'+k,()=>layer(34,40,q=>{const R=[P.teal,P.gold,P.plum,A.YN.sil][k%4],w=i=>css(tone(L_.wd,i));disc(q,17,34,15,4,w(3));disc(q,17,33,15,4,w(5));for(let y=9;y<32;y++){const b=9+sin((y-9)/23*PI)*3;for(let i=-b;i<b;i++)px(q,17+i,y,R[clamp(round(3.4-(i/b)*1.6-(y+i*.3)%3*.5),0,5)])}disc(q,17,9,14,4,w(3));disc(q,17,8,14,4,w(6));disc(q,17,8,4,1.4,w(1))},'#05060e')),X-17,Y-37);if(tag){line(g,X+4,Y-29,X+11,Y-22,P.cream[2]);rect(g,X-9,Y-23,20,12,P.ink);rect(g,X-8,Y-22,18,10,P.cream[4]);rect(g,X-6,Y-19,14,1,P.wood[2]);rect(g,X-6,Y-16,tag>1?9:12,1,P.wood[2]);px(g,X+8,Y-21,P.red[3])}}});
// what is coming stirs up dust where it will stand, for as long as the line lasts
const stir=async(S,x,y,ps,line)=>{await S.cam(x,y,.5);await S.emote(NO,'!');S.sfx('ropeCreak');S.shake(2);let on=1;const d=(async()=>{while(on){for(const[a,b]of ps)S.fx('dust',a,b);await S.wait(.4)}})();await S.say(NO,line);on=0;await d;await S.cam(null,0,.2)};
const weaverAt=(x,y,o)=>({npc:WE,x,y,face:0,hgt:104,...o});
const strike=(id,x,y,w,h,list,box,before,after)=>once(id,x,y,w,h,async S=>{if(before)await before(S);await COMBAT.waves(S,list,{box,music:'battle2'});if(after)await after(S)},{});
const MISTS=(g,cx,cy,t)=>{A.fog(g,'d1',t,150,120,0x35486e,{a:.2,th:.45,seed:6,v:-1})};
const lint=(g,cx,cy,t)=>{for(let i=0;i<40;i++){const q=((t/9*(1+i%2)+hash(i,1,55))%1),x=((hash(i,2,55)*W-cx*.6+sin(t+i)*8)%W+W)%W;rect(g,x,H_-q*(H_+10),i%9?1:2,1,L8S[3+i%2])}};
const base={ch:8,amb:'#c3cbec',rim:'#a9c4e6',music:'loom',grade:{sat:1.05,con:1.08,vig:.34,bloom:.7},hero:null};

/* ================= 1. THE DESCENT ================= */
const dL=[[120,90,400,150],[424,228,72,130],[230,346,360,134],[120,590,400,140],[286,830,320,130],[332,950,66,112],[140,1052,420,150],[424,1190,70,100],[50,1278,560,172]];
const dRun=[[280,120,40,90],[440,200,40,190]];
const dIn=(x,y)=>A.rin(dL,x,y);
const stairs=[[424,240,72,106],[332,960,66,92],[424,1202,70,76]];
const dTop=(x,y,d)=>{for(const s of stairs)if(x>s[0]+4&&x<s[0]+s[2]-4&&y>s[1]&&y<s[1]+s[3]){const f=(y-s[1])%11;return A.pk(L_.st,f<2?5.4:f>8?1.2:3.6-(f*.12)+(A.N(x,y,6,2)-.5)*1.2,x,y)}
 for(const[a,b,w]of[[320,164,60],[410,410,60],[320,660,60],[446,895,60],[350,1128,60],[330,1362,60]]){const u=x-a;if(abs(y-b)<w/2&&abs(u)<118&&d>5)return A.runner(y,x,y-b,w)}return A.stoneTop(x,y,d)};
const lamps={flag:'l8_lamps',cx:400,zone:[250,350,300,130],at:[[350,444],[400,398],[450,444]],done:async S=>{checkpoint('mid');await S.wait(.7);await talk(S,[[NO,"That's a bridge. Made of light."],[HY,"I'm not going first."],[NO,"You're already on it.",'smile']])}};
const light8=(r,f)=>({x:r[0]+r[2]/2,y:r[1]+1,sort:-30,draw:(g,X,Y,t)=>{if(!has(f))return;const x=X-r[2]/2;for(let y=0;y<r[3]+8;y+=2){const e=round(sin(t*2+y*.13)*1.5);for(let i=0;i<r[2];i+=4)rect(g,x+i+e,Y+y-4,3,1,L8S[(i+y>>2)%3+(((y+floor(t*40))%46)<5?3:2)])}for(const d of[0,r[2]-2])rect(g,x+d,Y-4,2,r[3]+8,L8S[5])}});
AREAS.loom_descent={...base,name:'The Descent',place:'The Descent',w:640,h:1500,
 c8:{inside:dIn,free:{ll:'l8_lamps',lm:'l8_lamps',lr:'l8_lamps',spool:'l8_spool'},lamps,bridges:[{flag:'l8_lamps',r:[368,470,64,132]},{flag:'l8_tread',r:[380,720,60,122]}],step(){const w=G.thread.wraps.find(w=>w.post.id==='spool');if(w&&abs(w.turn)>TAU*.7&&!has('l8_spool')&&!G.busy){flag('l8_spool');run(async S=>{S.sfx('spool');S.fx('stitch8',500,420,{w:40});await S.wait(.5);S.give('bobbin');await talk(S,[[HY,"Something fell out of the bottom."],[NO,"It was waiting for somebody to use it."]]);autosave()})}},gap:{v:1,flag:'l8_tread',r:[290,730,230,100],lever:[472,868]},
  hint(){const o=H(G.lead);if(!has('l8_lamps')&&inR(lamps.zone,o.x,o.y))return G.thread.path.length>2||wrapped('lm')?['thread+act','Send a spark along the thread']:['move','Bend the thread round all three lamps'];if(!has('l8_tread')&&o.y>620&&o.y<730)return['thread+strike','Throw your partner over'];return null}},
 ai,back:(g,cx,cy,t)=>{put(g,A.voidBack(),0,0);const Y=round((1230-cy)*.42);if(Y<230)A.loomFar(g,t,round(-(cx-80)*.2),max(Y,-10));A.veil(g,1,34,.9,cx,t,.25,.5);A.fog(g,'d0',t,70,130,0x223056,{a:.4,th:.42});A.veil(g,2,16,1.8,cx,t,.55,.7)},
 paint:(q,x,y)=>A.chunk(q,'d',x,y,dIn,dTop),front:(g,cx,cy,t)=>{A.veil(g,3,4,3,cx,t,1.5,.5);lint(g,cx,cy,t)},fog:MISTS,
 solids:[],spawns:{start:[200,170],mid:[400,640],low:[440,900],end:[250,1360]},
 lights:[blue(150,130),blue(490,130),blue(260,380),blue(560,380),blue(150,630),blue(490,630),blue(320,860),blue(575,860),blue(170,1090),blue(530,1090),blue(90,1320),blue(560,1320),glowL(240,1400,150,'#6a86c8',.4)],
 props:[lamp(150,130,1),lamp(490,130,1),lamp(260,380,1),lamp(560,380,1),lamp(150,630,1),lamp(490,630,1),lamp(320,860,1),lamp(575,860,1),lamp(170,1090,1),lamp(530,1090,1),lamp(90,1320,1),lamp(560,1320,1),
  ...lamps.at.map(([x,y],i)=>({...lamp(x,y,()=>M.lit&&M.lit[i]),post:4,id:['ll','lm','lr'][i]})),light8([368,474,64,120],'l8_lamps'),light8([380,724,60,110],'l8_tread'),
  spool(250,150,0,1),spool(290,150,1,2),{...spool(500,440,3,1),id:'spool',post:9,hgt:20},spool(150,700,2),spool(520,1070,3),spool(182,1180,1),
  sit('c8_a',250,162,[[HY,"'Saltwick, Tuesday.' There's a label on it."],[NO,"This one's Wednesday."],[HY,"Is there a Thursday?"],[NO,"No. They stop at Wednesday."]],{coins:5,hgt:46}),
  sit('c8_b',500,452,[[NO,"This spool is empty."],[HY,"It's got both our names on it."],['*',NO,'...'],[NO,"Give it a turn of thread. It looks cold."]],{hgt:46}),
  {x:472,y:874,draw:(g,X,Y)=>{const k=has('l8_tread')?2:0;rect(g,X-13,Y-8+k,26,8,P.ink);rect(g,X-12,Y-7+k,24,5,css(tone(L_.wd,5)));rect(g,X-12,Y-7+k,24,1,css(tone(L_.wd,6)));for(let i=0;i<4;i++)rect(g,X-10+i*6,Y-5+k,2,2,P.ink)}},
  P_.save(230,1100,'low2'),
  P_.look(360,1090,'Sit',async S=>{const b=has('l8_sat');await Promise.all([S.walk(HY,342,1094),S.walk(NO,378,1094)]);S.face(HY,'right');S.face(NO,'left');S.pose(HY,'sit');S.pose(NO,'sit');await S.wait(.6);await talk(S,b?[[HY,"Still a long way down."],[NO,"Still here, though."]]:[[HY,"Nine times. I keep doing the sum."],[NO,"It always comes out the same."],[HY,"Did I ever say thank you?"],[NO,"Once. You were mostly water at the time."],['*',HY,'laugh'],[HY,"Thank you."],[NO,"You're welcome. Both ways.",'smile']]);flag('l8_sat');S.pose(HY,'idle');S.pose(NO,'idle');autosave()},{hgt:30})],
 exits:[{x:592,y:1290,w:20,h:160,to:'loom_causeway',at:'start',when:s=>s.flags.l8_seen}],
 triggers:[once('l8_in',0,0,640,300,async S=>{await S.wait(.8);await talk(S,[[NO,"How far down does it go?"],[HY,"I dropped a button a while ago."],['*',HY,'...'],[HY,"I'm still listening."]])}),
  once('l8_cold',250,350,340,130,async S=>{await talk(S,[[HY,"Three lamps. All cold."],[NO,"We've got a thread. We just need a spark."],[HY,"Just one, then. It has to touch all three."]])}),
  once('l8_gap',290,650,240,80,async S=>{checkpoint('mid');await S.say(HY,"No lamps this time. Just a gap.");await S.cam(450,830,.9);await S.say(NO,"And there's a pedal on the far side.");await S.cam(null,0,.5);await talk(S,[[HY,"Do you want to throw or be thrown?"],[NO,"Ask me when I've landed."]])}),
  {x:450,y:848,w:46,h:38,when:s=>!s.flags.l8_tread,run:async S=>{flag('l8_tread');checkpoint('mid');sfx('thunk');shake(3);await S.wait(.3)}},
  strike('l8_f1',300,840,290,110,[[{k:'nobody',x:560,y:930},{k:'wisp',x:330,y:850}],[{k:'pin',x:320,y:930},{k:'pin',x:570,y:860},{k:'nobody',x:450,y:850}]],[286,832,320,126],async S=>{await stir(S,445,890,[[560,930],[330,850]],"The Fray got here first.")},async()=>checkpoint('low')),
  once('l8_seen',60,1290,530,150,async S=>{checkpoint('end');await S.film('loom_seen');await S.wait(.4);await talk(S,[[HY,"Somebody must dust all that."],[NO,"Somebody must sit there and work it."]])},{when:s=>s.flags.l8_f1})]};
AREAS.loom_descent.triggers[4].when=s=>!s.flags.l8_f1&&s.flags.l8_tread;AREAS.loom_descent.spawns.low2=[260,1120];

/* ================= 2. THE CAUSEWAY UNDER THE WHALE ================= */
const wL=[[0,168,1140,130],[1250,168,1150,130],[560,120,90,70],[1960,110,120,80],[1780,64,84,46]],wIn=(x,y)=>A.rin(wL,x,y);
const wTop=(x,y,d)=>{const u=y-233;return abs(u)<17&&d>5?A.runner(y,x,u,34):A.stoneTop(x,y,d)};
const deck=[1140,196,110,74],ring={x:1195,y:234};
const haul={flag:'l8_haul',id:'wring',deck,done:async S=>{checkpoint('mid');await S.wait(.6);await talk(S,[[HY,"We're getting good at this."],[NO,"We've had practice. We just forgot it."]])}};
AREAS.loom_causeway={...base,name:'Under the Whale',place:'Under the Whale',w:2400,h:330,amb:'#b4bee6',
 c8:{inside:wIn,free:{wring:'l8_haul'},haul,bridges:[{flag:'l8_haul',r:deck}],gap:{flag:'l8_haul',r:[1140,168,110,130]},
  hint(){const o=H(G.lead),q=H(1-G.lead);if(has('l8_haul')||abs(o.x-1195)>160)return null;if((o.x-1195)*(q.x-1195)>0)return['thread+strike','Throw your partner over'];return wrapped('wring')?['thread','Lean back together']:['move','Catch the ring with the thread']}},
 ai,back:(g,cx,cy,t)=>{put(g,A.loomBack(),0,0);A.veil(g,4,40,.8,cx,t,.2,.55);const X=round(420-cx*.32);if(cx>900)A.loomFar(g,t,round(700-cx*.3),-6);A.fog(g,'w0',t,60,120,0x35486e,{a:.45,th:.4});A.veil(g,5,14,1.8,cx,t,.5,.6)},
 paint:(q,x,y)=>{q.drawImage(A.bigWhale(),360,46);A.chunk(q,'w',x,y,wIn,wTop)},
 front:(g,cx,cy,t)=>{const jx=round(384-cx);if(jx<W&&jx>-330)g.drawImage(A.nearJaw(),jx,284-cy);for(let i=0;i<8;i++){const x=A.RIB(i)-30-cx;if(x<-70||x>W)continue;const hid=G.heroes.some(h=>abs(h.x-A.RIB(i)+8)<26)||abs(A.RIB(i)-8-ring.x)<40;g.globalAlpha=hid?.45:1;g.drawImage(A.frontRib(i%3),round(x),round(20-cy));g.globalAlpha=1}A.veil(g,6,4,3,cx,t,1.5,.4);lint(g,cx,cy,t)},fog:MISTS,
 solids:[],spawns:{start:[50,236],mid:[1290,236],late:[1800,236],back:[2350,236]},
 lights:[...[90,300,520,760,1000,1110,1280,1500,1720,1940,2160,2340].map(x=>blue(x,180)),glowL(1195,200,120,'#6a86c8',.5),glowL(605,140,60,'#c9a878',.5),glowL(1822,84,60,'#c9a878',.7)],
 props:[...[90,300,520,760,1000,1110,1280,1500,1720,1940,2160,2340].map(x=>lamp(x,182,1)),
  {x:ring.x,y:ring.y,id:'wring',post:6,hgt:6,draw:(g,X,Y,t)=>{const k=has('l8_haul')?1:M.pull||0;for(const d of[-1,1])for(let y=0;y<Y+10;y+=5)rect(g,X+d*0-1+(y%10?0:1),y-4,2,4,L8S[1+(y%10?1:0)]);if(k<1){disc(g,X,Y-6,10,8,P.ink);disc(g,X,Y-6,9,7,L_c(5));disc(g,X-1,Y-7,7,5,L_c(6));disc(g,X,Y-6,5,4,'#080b18')}}},
  {x:1195,y:196,sort:-60,draw:(g,X,Y)=>{const k=has('l8_haul')?1:M.pull||0;if(!k)return;const dy=round((1-ease(k))*70),a=k<1?.4+.6*k:1;put(g,memo('L8deck',()=>layer(114,84,q=>{for(let i=0;i<14;i++){const r=i%3;for(let y=0;y<74;y++)rect(q,2+i*8,2+y,7,1,css(tone(L_.wd,(y<2?6:3.4+r*.5-(y%9===0?1.4:0)))))}rect(q,2,76,110,5,L_c(2))},'#05060e')),X-57,Y-2+dy,{a})}},
  spool(632,140,3),{x:584,y:141,draw:(g,X,Y,t)=>{shadow(g,X,Y,11,3);for(const d of[-8,-1,6])KIT.wood(g,X+d,Y-12,3,12,P.wood,d+9);disc(g,X,Y-13,12,4,P.ink);disc(g,X,Y-14,11,3.4,P.wood[4]);disc(g,X-1,Y-15,8,2,P.wood[5]);rect(g,X-4,Y-24,9,9,P.ink);rect(g,X-3,Y-23,7,7,P.rust[4]);rect(g,X-3,Y-23,7,2,P.cream[4]);rect(g,X+5,Y-21,3,4,P.ink);for(let i=0;i<4;i++)px(g,X+round(sin(t*2+i)*1.6),Y-27-i*2,P.cream[2])}},{x:640,y:96,sort:-90,draw:(g,X,Y)=>{line(g,X-4,Y-4,X+60,Y-4,L8S[1]);for(let i=0;i<6;i++){const x=X+i*11,y=Y-4;for(const d of[-1,1])line(g,x-4,y-5*d,x+4,y+5*d,P.rust[1],3);for(const d of[-1,1])line(g,x-4,y-5*d,x+4,y+5*d,P.gold[3])}}},sit('c8_w',604,154,[[NO,"A stool and a cup. Someone sits here."],[HY,"There's a view of the whole whale."],[NO,"They've been mending it. Look, new stitches."],[HY,"Mending a dead whale?"],[NO,"I don't think they mind that it's dead."]],{coins:6,hgt:46}),
  spool(1990,130,0),spool(2050,134,2),{x:2020,y:138,draw:(g,X,Y)=>{shadow(g,X,Y,17,4);disc(g,X,Y-11,16,12,P.ink);disc(g,X,Y-11,15,11,P.wood[4]);disc(g,X-3,Y-13,11,8,P.wood[5]);rect(g,X-10,Y-24,20,6,P.ink);rect(g,X-9,Y-23,18,4,P.wood[3]);[[-10,-31,0],[-3,-34,1],[4,-31,0],[-14,-3,1],[9,-2,0]].forEach(([a,b,k])=>{rect(g,X+a-1,Y+b-1,12,9,P.ink);rect(g,X+a,Y+b,10,7,P.cream[4]);line(g,X+a,Y+b,X+a+5,Y+b+3,P.cream[2]);line(g,X+a+9,Y+b,X+a+5,Y+b+3,P.cream[2]);if(k)rect(g,X+a+4,Y+b+3,2,2,P.red[3])})}},sit('c8_x',2018,150,()=>[[HY,"Letters. A whole sack of them."],[NO,"'Dear Sea.' 'Dear Sea.' 'To whom it may concern.'"],G.save.inv.letter?[HY,"Pim's bucket would feel at home here."]:[HY,"Everyone wrote to it. It kept every letter."]],{coins:6,hgt:46}),
  {x:1822,y:88,draw:(g,X,Y,t)=>{if(has('l8_cloth')&&!M.clk)return;shadow(g,X,Y,12,4);for(let i=0;i<4;i++){rect(g,X-11,Y-5-i*4,22,5,P.ink);rect(g,X-10,Y-4-i*4,20,3,['#3a3a4c','#4a4a5e','#3a3a4c','#5c5c72'][i]);rect(g,X-10,Y-4-i*4,20,1,'#77778e')}rect(g,X-3,Y-18,5,17,P.gold[3])}},
  P_.save(1330,196,'mid')],
 exits:[{x:2380,y:160,w:20,h:150,to:'loom_floor',at:'start'}],
 triggers:[once('l8_whale',330,160,60,150,async S=>{await S.cam(620,120,1.4);await talk(S,[[NO,"That's a whale."],[HY,"That was a whale."]]);await S.cam(null)}),
  once('l8_ribs',880,160,60,150,async S=>{await talk(S,[[HY,"Do you think it minds hanging there?"],[NO,"Somebody hung it up very carefully."],[NO,"You don't tie knots like that for a trophy."]])}),
  once('l8_wgap',1040,160,70,150,async S=>{await S.cam(1195,220,1);await talk(S,[[HY,"The road's hanging down there. On a chain."],[NO,"And the ring is right in the middle. Of course it is."]]);await S.cam(null,0,.4)}),
  strike('l8_f2',1480,160,60,150,[[{k:'knight',x:1660,y:230}],[{k:'nobody',x:1420,y:200},{k:'nobody',x:1690,y:270},{k:'wisp',x:1680,y:190}],[{k:'knight',x:1690,y:215},{k:'pin',x:1420,y:270},{k:'pin',x:1430,y:190}]],[1380,170,350,126],async S=>{await talk(S,[['*',HY,'!'],[HY,"Can you hear that? Is something coming out of its mouth?"],[NO,"No. The other end, I think."]])},async()=>checkpoint('late')),
  {x:1784,y:66,w:76,h:42,when:s=>!s.flags.l8_cloth,run:async S=>{M.clk=1;flag('l8_cloth');await S.cam(1822,130,.6);await talk(S,[[HY,"Look, there's something up on this ledge."],[NO,"It's cloth. Charcoal grey. Somebody folded it very neatly."]]);M.clk=0;S.give('cloth_charcoal');await S.cam(null,0,.4);autosave()}},
  once('l8_ask',2120,160,60,150,async S=>{await talk(S,[[NO,"If it offers us something, we say no."],[HY,"And if we want it?"],[NO,"Then we ask what it costs."],[HY,"We never did that before, did we?"],[NO,"Not once in nine times."]])})]};

/* ================= 3. THE LOOM FLOOR ================= */
const pans=[['salt',88,456],['orchard',560,456],['theatre',940,456],['dye',1350,84],['quilt',950,84],['wrecks',566,84]],fL=[[50,424,436,284],[486,424,824,284],[1310,330,420,378],[1310,300,420,60],[530,54,1200,280]];
const fIn=(x,y)=>A.rin(fL,x,y),fTop=A.clothTop(pans);
// people are only put down when an area is entered, so the Weaver is moved by hand
const weaverTo=(x,y,o)=>{for(const e of G.ents)if(e.k==='npc'&&e.npc===WE)e.gone=1;G.ents=G.ents.filter(e=>!e.gone);spawn({k:'npc',r:6,dir:'down',pose:'idle',home:[x,y],...weaverAt(x,y,o)})};
const topTalk=async S=>{if(!has('l8_m3'))return;await S.cam(640,176,.8);await weaverSays(S);flag('l8_ready');await S.cam(null,0,.4)};
const hole={id:'l8_m3',x:1522,y:520,r:74,pairs:[PI,PI*.72,PI*.28],done:async S=>{checkpoint('hole');S.shake(5);await S.cam(1522,500,1.2);await S.wait(1);await talk(S,[[HY,"It's a pier."],[NO,"There's nobody on it. Just two gaps in the cloth."],[HY,"Two small ones."],[WE,"That piece is in your last knot. I do not have it."]]);weaverTo(660,196,{flip:true,talk:topTalk});await S.cam(null,0,.4)}};
const tears=[{id:'l8_m1',x:492,y0:430,y1:704,w:42,done:async S=>{checkpoint('two');G.save.verbs.mend=1;await S.wait(.5);await talk(S,[[WE,"Good. Now it is one cloth again."],[HY,"We did that? Just by walking?"],[WE,"With both of you walking."]])}},
 {id:'l8_m2',x:1318,y0:430,y1:704,w:48,cold:1,done:async S=>{checkpoint('three');await S.wait(.4);await talk(S,[[HY,"It's still warm. Feel it."],[NO,"It's holding."]])}}];
const ASK=["Why did you take the sea?","Can you give it back?","Did it hurt you?","We're ready."];
const weaverSays=async S=>{let left=[0,1,2,3];for(;;){const n=left[await S.choose(WE,"You may ask. People do not, usually.",left.map(i=>ASK[i]))];left=left.filter(i=>i!==n);
  if(n===0)await talk(S,[[WE,"On the ninth night you both asked, at the same moment."],[WE,"Each of you asked for the other. Neither had anything left to pay with."],[WE,"So I used the longest thread I had."],[HY,"You could have said no."],[WE,"Nobody asked me to say no."]]);
  else if(n===1)await talk(S,[[WE,"I cannot take back a gift. It is not mine any more."],[WE,"But you can give it back. There is one knot left."],[NO,"And what does that cost?"],['*',WE,'...'],[WE,"Thank you for asking. After the storm, I will tell you."]]);
  else if(n===2){await talk(S,[[WE,"No one has ever asked me that."],['*',WE,'...'],[WE,"My hands are tired. I liked the whale."],[HY,"We're sorry about the whale."],[WE,"It was old. It was not anyone's fault."]]);flag('l8_kind')}
  else break}};
AREAS.loom_floor={...base,name:'The Loom Floor',place:'The Loom Floor',w:1780,h:770,amb:'#c9cfee',
 c8:{inside:fIn,tears,hole,gates:[{flag:'l8_m3',r:[1310,322,420,20]}],
  hint(){const o=H(G.lead),q=H(1-G.lead);if(!has('l8_taught'))return null;for(const t of tears)if(!has(t.id)&&abs(o.x-t.x)<130&&o.y>420){if((o.x-t.x)*(q.x-t.x)>0)return['thread+strike','Throw your partner over the rip'];if(t.cold&&!(M.hot>0))return['thread+act','Send a spark: warm thread will sew'];return['move','Walk along the rip together']}
   if(!has('l8_m3')&&near(o,hole.x,hole.y,130))return M.ready?['thread+dodge','Swap places across the hole']:['move','Stand on plates that face each other'];return null}},
 ai,back:(g,cx,cy,t)=>{put(g,A.voidBack(),0,0);A.loomFar(g,t,round(60-cx*.1),round(20-cy*.1));A.veil(g,7,30,.9,cx,t,.25,.5);A.fog(g,'f0',t,60,140,0x223056,{a:.45,th:.42});A.veil(g,8,12,1.8,cx,t,.55,.6)},
 paint:(q,x,y)=>{A.chunk(q,'f',x,y,fIn,fTop);for(const[k,X,Y]of pans)q.drawImage(A.panel(k),X,Y)},
 under:(g,cx,cy,t)=>{// the pier shows where the hole was
  if(has('l8_m3')){const c=memo('L8pierR',()=>{const z=A.weave(A.small('pier'),9),o=mk(360,220),q=ctx(o);for(let y=0;y<220;y++){const w=sqrt(max(0,1-((y-110)/88)**2))*100;q.drawImage(z,180-w,y,w*2,1,180-w,y,w*2,1);if(w>2){rect(q,180-w-3,y,4,1,L8S[y%4<2?5:2]);rect(q,180+w-1,y,4,1,L8S[y%4<2?5:2])}}return o});g.drawImage(c,round(hole.x-180-cx),round(hole.y-110-cy))}
  // those you helped are sewn in
  const add=(f,x,y,fn)=>{if(has(f)&&x-cx>-60&&x-cx<W+60&&y-cy>-60&&y-cy<H_+60)g.drawImage(memo('L8add'+f,()=>A.weave(layer(30,24,fn),5)),round(x-cx),round(y-cy))};
  add('helped_pim',130,630,q=>{rect(q,8,8,6,9,P.gold[2]);rect(q,9,3,4,5,P.cream[3]);rect(q,8,1,6,3,P.rust[2]);rect(q,18,12,8,5,P.night[1]);rect(q,24,8,4,4,P.night[1]);rect(q,17,8,2,5,P.night[1])});add('helped_captain',380,600,q=>{rect(q,8,8,8,12,P.night[3]);rect(q,9,3,6,5,P.cream[3]);rect(q,7,0,10,3,P.night[1])});add('helped_tobb',230,640,q=>{for(const x of[5,16]){rect(q,x,8,7,10,P.moss[3]);rect(q,x+1,3,5,5,P.cream[3])}});
  // two people being woven as they stand
  const X=604-cx,Y=300-cy;if(X>-90&&X<W+90){const u=(t*.25)%1;for(let i=0;i<14;i++){const y=316-cy-i*17;if(y>-4&&y<H_)for(let j=0;j<1;j++)line(g,532-cx,y,566-cx,y+2,L8S[2+i%3])}}},
 front:(g,cx,cy,t)=>{const k=has('l8_m3');M.g=k?min(1,(M.g||0)+.02):0;// loose warp hangs across the way up until the hole is closed
   for(let i=0;i<70;i++){const x=1312+i*6-cx,y0=60,h=round((332-cy+60)*(1-ease(M.g)));if(x>-4&&x<W+4&&h>4)rect(g,x+round(sin(t*1.5+i)*1),332-cy-h,i%4?1:2,h,L8S[1+i%4])}A.veil(g,9,4,3,cx,t,1.5,.4);lint(g,cx,cy,t)},fog:MISTS,
 solids:[],spawns:{start:[90,560],two:[560,570],three:[1366,570],hole:[1522,640],top:[1480,356],end:[640,230]},
 lights:[blue(70,440),blue(300,440),blue(540,440),blue(930,440),blue(1290,440),blue(1700,360),blue(1700,690),blue(1330,690),blue(1720,72),blue(1330,72),blue(930,72),blue(548,72),glowL(1522,520,120,'#6a86c8',.5),glowL(430,620,110,'#c9b48a',.5),glowL(610,300,120,'#c9b48a',.5)],
 npcs:[weaverAt(420,560,{when:s=>!s.flags.l8_m1,talk:S=>S.say(WE,"One on each side, with the thread across the rip. Then walk.")}),weaverAt(660,196,{flip:true,talk:topTalk,when:s=>s.flags.l8_m3})],
 props:[...[[70,440],[300,440],[540,440],[930,440],[1290,440],[1700,360],[1700,690],[1330,690],[1720,72],[1330,72],[930,72],[548,72]].map(([x,y])=>lamp(x,y,1)),
  sit('c8_1',268,650,()=>[[HY,"That's Saltwick. Every house of it."],[NO,"Two bowls, in the middle."],[HY,"She never stopped putting them out."],...(has('helped_pim')?[[NO,"And Pim. And the Admiral."]]:[])],{coins:3,hgt:30}),
  sit('c8_2',742,650,[[NO,"The orchard. And there's the Mother of Moths."],[HY,"Someone's given her an extra row of stitches."],[NO,"Round the wings. So she stays warm."]],{coins:3,hgt:30}),
  sit('c8_3',1120,650,[[HY,"The Understudy. He's got the middle of the stage."],[NO,"We'll never hear the end of it."],[HY,"Not from him, we won't."]],{coins:3,hgt:30}),
  sit('c8_4',1530,276,[[HY,"The bridge at the Dye Works."],[NO,"We're not shouting in this one."],[HY,"The Loom was being kind to us."]],{coins:3,hgt:30}),
  sit('c8_5',1130,276,[[NO,"Hollis. Look at all the coats."],[HY,"There's one missing from his arm."],[NO,"You're wearing it.",'smile']],{coins:3,hgt:30,cam:[1130,205]}),
  sit('c8_6',746,276,[[HY,"Eight boats. You, me, you, me."],[NO,"And on the ninth..."],[HY,"It just stops. In the middle of a row."]],{coins:3,hgt:30,cam:[684,205]}),
  sit('c8_7',612,300,async S=>{await Promise.all([S.walk(HY,546,306),S.walk(NO,680,306)]);S.face(HY,'right');S.face(NO,'left');return[[NO,"The weaving ends here."],[HY,"There are two people on the last row."],[NO,"They're looking down at something."],['~',HY,'look'],[HY,"Don't wave. I think it's us."]]},{coins:4,hgt:30}),
  {x:612,y:304,sort:-90,draw:(g,X,Y,t)=>{const c=memo('L8us',()=>A.weave(layer(44,30,q=>{A.fig(q,14,26,'h',1.6);A.fig(q,30,26,'n',1.6)}),2)),n=round(60*min(1,.72+.05*sin(t*.8)));g.drawImage(c,0,60-n,88,n,X-44,Y-n,88,n);for(let i=0;i<88;i+=4)rect(g,X-44+i,Y-n-5+((i>>2)+floor(t*3))%2*2,2,3,L8S[4]);thread(g,X-10,Y-12,X+14,Y-12,t,3)}},
  P_.save(1400,650,'three'),P_.save(1480,300,'top')],
 exits:[{x:530,y:60,w:16,h:270,to:'loom_arena',at:'start',when:s=>s.flags.l8_ready}],
 triggers:[once('l8_taught',150,424,300,284,async S=>{const me=G.heroes;await S.film('weaver_speaks');G.save.verbs.mend=1;me[0].x=340;me[0].y=570;me[1].x=316;me[1].y=590;for(const h of me)h.dir='side',h.flip=false;await S.wait(.5);await talk(S,[[WE,"You are standing on Saltwick. Mind the roofs."],['~',HY,'jump'],[HY,"Sorry. Sorry."],[WE,"The cloth is torn. Mending it takes two, and I am only one."],[NO,"What do we do?"],[WE,"One on each side, with the thread across the rip. Then walk."]])}),
  strike('l8_f3',720,430,60,280,[[{k:'nobody',x:900,y:480},{k:'imp',x:900,y:660}],[{k:'knight',x:1000,y:560},{k:'wisp',x:640,y:480},{k:'wisp',x:640,y:660}]],[570,430,520,272],async S=>{await stir(S,815,600,[[900,480],[900,660]],"They're coming up through the stitches!")},async()=>checkpoint('two')),
  once('l8_c2',1210,430,60,280,async S=>{await talk(S,[[HY,"This one's gone cold. The edges are like ice."],[NO,"Then we don't sew it cold."]])}),
  once('l8_c3',1360,430,360,280,async S=>{await S.cam(1522,500,1);await talk(S,[[NO,"That isn't a rip. That's a hole."],[HY,"Those plates look like shuttles."],[NO,"Big ones. About your size."],['*',HY,'sweat']]);await S.cam(null,0,.4)},{when:s=>s.flags.l8_m2}),
  once('l8_up',1310,150,420,180,async()=>checkpoint('top'),{when:s=>s.flags.l8_m3}),
  once('l8_ready',560,60,190,270,async S=>{checkpoint('end');await Promise.all([S.walk(HY,612,240),S.walk(NO,704,240)]);S.face(HY,'up');S.face(NO,'up');await S.cam(660,172,.8);await talk(S,[[WE,"You mended it. No one has done that before."],[NO,"You could have asked somebody."],[WE,"Yes. I am learning that from you."],[WE,"There is a night left over. The tenth. Nobody was in it."],[WE,"It is wearing everything you lost. Even your faces."]]);await weaverSays(S);await talk(S,[[WE,"It does not know whose they are. Be gentle, if you can."],[HY,"And if we can't?"],[WE,"Then hold on."]]);await S.cam(null,0,.4)},{when:s=>s.flags.l8_m3})]};

/* ================= 4. THE EDGE OF THE CLOTH ================= */
const aIn=(x,y)=>A.rin([[72,190,576,176]],x,y),aTop=A.clothTop([]);
AREAS.loom_arena={...base,name:'The Tenth Night',place:'The Edge of the Cloth',get weather(){return has('l8_done')?[{k:'rain',n:1.6,wind:-.3}]:null},w:720,h:400,amb:'#aeb9e4',music:'tenthnight',grade:{sat:1.04,con:1.12,vig:.4,bloom:.8},
 c8:{inside:null},ai:(h,o,p,dt)=>TENTH.ai(h,o,p,dt),
 back:(g,cx,cy,t)=>TENTH.sky(g,cx,cy,t),paint:(q,x,y)=>A.chunk(q,'a',x,y,aIn,aTop),under:(g,cx,cy,t)=>TENTH.under(g,cx,cy,t),front:(g,cx,cy,t)=>TENTH.front(g,cx,cy,t),fog:(g,cx,cy,t)=>TENTH.fog(g,cx,cy,t),hero:(g,h,x,y)=>TENTH.hero(g,h,x,y),
 solids:[[0,0,720,198],[0,198,80,202],[640,198,80,202],[0,360,330,40],[390,360,330,40],[330,372,60,28]],spawns:{start:[360,300],p2:[360,300],p3:[360,300],p4:[360,300],done:[360,280]},
 lights:[[84,198],[636,198],[84,362],[636,362]].map(([x,y])=>blue(x,y,80)),props:[[84,198],[636,198],[84,362],[636,362]].map(([x,y])=>lamp(x,y,()=>!(TENTH.dark&&TENTH.dark()))),
 exits:[{x:330,y:358,w:60,h:20,to:'highwater',at:'start',when:s=>s.flags.l8_done&&!!AREAS.highwater}],
 enter:async S=>{const calm=()=>weaverTo(360,232,{});if(has('l8_done')){S.music('memory');calm();return}await TENTH.fight(S);const me=G.heroes;S.fade&&(G.fade=1);await S.film('after_storm');G.fade=0;while(G.save.knots>1){S.knot();S.sfx('knot');await S.wait(1.2)}
  await S.fade(1,.3);flag('l8_done');checkpoint('done');me[0].x=318;me[1].x=402;me[0].y=me[1].y=256;S.face(HY,'right');S.face(NO,'left');calm();S.music('memory');await S.cam(360,196,.05);await S.fade(0,.6);await S.wait(.8);
  await talk(S,[[HY,"It stopped."],[NO,"It's only raining. Just ordinary rain."],['*',HY,'...'],[HY,"One knot left."],[NO,"Just one."],[WE,"You asked what it costs. Come up with me. I will tell you there."]]);
  if(AREAS.highwater)await S.goto('highwater','start');else await S.say(null,"To be continued.")}};
for(const k of['loom_descent','loom_causeway','loom_floor']){const Z=AREAS[k];Z.solids=[...voids(Z.c8,Z.w,Z.h),...extras(Z.c8),...Z.solids]}
return{get M(){return M},tears,hole,plate,eyes,eyeY,onFloor,haul,lamps,checkpoint,talk}})();
