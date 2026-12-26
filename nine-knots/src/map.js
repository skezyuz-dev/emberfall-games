// The embroidered map from drafts/world.js, with the needle at the current chapter. MAP.draw(g,t,chapter)
const MAP=(()=>{'use strict';
const rp=s=>s.split(' ').map(h=>parseInt(h,16)),I=a=>a.map(h=>parseInt(h.slice(1),16)),css=c=>'#'+c.toString(16).padStart(6,'0');
const mix=(a,b,k)=>{const f=s=>round((a>>s&255)*(1-k)+(b>>s&255)*k);return f(16)<<16|f(8)<<8|f(0)};
const mod=(a,n)=>(a%n+n)%n,at=(R,i)=>R[clamp(round(i),0,R.length-1)],pk=(R,v,x,y)=>at(R,v+(bay(x,y)-.5)*.62);
const N=(x,y,c,s=0)=>noise(x/c+99,y/c+99,s);
const NP=(x,y,c,per,s=0)=>{const n=per/c,X=mod(x/c,n),a=floor(X),u=ease(X-a),Y=y/c+50,b=floor(Y),v=ease(Y-b),h=(i,j)=>hash(i%n,j,s);return lerp(lerp(h(a,b),h(a+1,b),u),lerp(h(a,b+1),h(a+1,b+1),u),v)};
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
const pix=(k,w,h,fn)=>memo('w_'+k,()=>{const p=new Pix(w,h);fn(p);return p}),spr=(k,w,h,fn)=>memo('s_'+k,()=>{const p=new Pix(w,h);fn(p);return p.bake()});
const T=t=>t/8*TAU,fr=(t,n,loops=1)=>floor(mod(t/8*n*loops,n)); // loop helpers: every place runs 8 s
const lamp=(g,k,amb,lights)=>{const c=memo('l_'+k,()=>layer(W,H,q=>{rect(q,0,0,W,H,'#ffffff');lit(q,amb,lights)}));g.globalCompositeOperation='multiply';g.drawImage(c,0,0);g.globalCompositeOperation='source-over'};
const fog=(g,k,t,y,h,c,o={})=>{const per=o.per||120,s=spr('fog'+k,W+per,h,p=>p.fill((x,j)=>{const e=min(j,h-1-j)/h*2,v=NP(x,j*2.2,40,per,o.seed||3)*.7+NP(x,j*2,10,per,9)*.3;return v*min(1,e*1.7)>(o.th||.42)+(bay(x,j)-.5)*.2?c:-1}));put(g,s,-mod(t/8*per*(o.v||1),per),y,{a:o.a||.25})};
const curve=pts=>{const q=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<14;k++){const u=k/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*u+(2*a[n]-5*b[n]+4*c[n]-d[n])*u*u+(3*b[n]-a[n]-3*c[n]+d[n])*u*u*u);q.push([f(0),f(1)])}}q.push(pts[pts.length-1]);let s=0;q.forEach((p,i)=>{if(i)s+=hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]);p[2]=s});return q};
const near=(q,x,y)=>{let b=1e9,s=0,sd=0;for(let i=0;i<q.length-1;i++){const[ax,ay,as]=q[i],[bx,by,bs]=q[i+1],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,u=clamp(((x-ax)*dx+(y-ay)*dy)/l),d=hypot(x-ax-dx*u,y-ay-dy*u);if(d<b){b=d;s=as+(bs-as)*u;sd=(x-ax)*dy-(y-ay)*dx>0?1:-1}}return[b,s,sd]};

const halo=(g,x,y,r,c,a=.5)=>{r=round(r);const k=memo('hl'+r+c,()=>{const z=mk(r*2,r*2),q=ctx(z),m=q.createImageData(r*2,r*2),C=hex(c);for(let j=0,i=0;j<r*2;j++)for(let n=0;n<r*2;n++,i+=4){const d=1-hypot(n+.5-r,j+.5-r)/r;if(d>0){m.data[i]=C[0];m.data[i+1]=C[1];m.data[i+2]=C[2];m.data[i+3]=floor(d*d*9+bay(n,j)*.8)/9*255}}q.putImageData(m,0,0);return z});g.globalCompositeOperation='screen';put(g,k,x-r,y-r,{a});g.globalCompositeOperation='source-over'};
const foot=(g,x,y,rx,ry,c='#0f0b2a',a=.5)=>{const o=g.globalAlpha;g.globalAlpha=a*.6;disc(g,x,y,rx,ry,c);g.globalAlpha=a;disc(g,x,y,rx*.72,ry*.7,c);g.globalAlpha=o};

const D={mag:rp('300f3c 5a1a5a 8f2a7c c0469a e47fbb fbc6e0'),teal:rp('0c2a3c 12505c 1a7a7c 2fa79a 6fd3b8 cdf5dc'),mus:rp('4a2a2a 7f4c22 b87c24 e2a936 f6d265 fff2b4'),ind:rp('151a40 232f66 35509a 5a80c0 93b6dc e2eef2'),st:rp('1c1a30 302c45 48425c 655d74 8a8191 b3aab0 ddd3cd'),br:rp('22142a 3b2136 5a3040 7c4650 9d6460 c08c78'),cu:rp('2c1424 58282e 8c4532 bf6d40 e69d60 ffd6a0'),wo:I(P.wood)};
const Q={cr:rp('5f6490 8e94b8 bcc2d6 dedfe2 f7f1e2 fffaf0'),sl:rp('1b2650 2d4274 45659a 6c90b8 a2c0d6 d0e2ea'),te:rp('17324c 28536a 447c88 74a6aa b0d2ca dcefe2'),pl:rp('2c2150 4a366e 705690 9c82ae c8b2cc e8dae4'),mu:rp('46364e 745850 a48258 ccac74 e8d6a0 f8efcc'),nv:rp('10163a 1c2654 2e4078 4a639a 7a93bc b0c4da'),sn:rp('6f86bc 94abd4 b8cbe6 d8e4f2 f0f5fa ffffff'),wd:rp('1d1732 34283f 54404c 7a5f5c a2867a cdb7a4'),ice:rp('2a4a7c 45709c 6b9cba 98c4d2 c8e4e6 f2fcf8')};
const L_={ab:rp('04050d 080b18 0d1326 141d37 1f2c4c 2f4166 48608a'),bo:rp('0f1428 232c48 404e6e 6b7d98 a3b4c4 dbe6ea f8fcf8'),wd:rp('07080f 10121f 1b1f33 2b314a 424a66 646d88 939cb0'),sv:rp('0b1020 1c2640 36466a 60759a 98acc6 d2deea ffffff'),st:rp('090b17 141829 22283f 363e59 515b78 7a86a0 aab6c6')};
const M={ln:rp('5c4a58 8a7472 b29b86 d0bb9c e6d6b6 f5ebd0'),x:[92,96,236,232,378,374],y:[186,72,64,180,72,184],nm:['Saltwick','Moth Orchard','The Theatre','The Dye Works','Quilt Fields','The Loom'],fab:[rp('141a3e 1f2a5a 2c3d76 3f5591 5f7ab0'),rp('2a1d48 3b2a62 503c7c 6a5496 8a74b2'),rp('2c1420 48222c 663438 854a44 a56a58'),rp('1a2636 283c4c 3a5564 53727c 7a989c'),rp('5a709c 7f98c0 a4bbd8 c6d8e8 e6eff4'),rp('07080f 0f1220 191e32 272f48 3c4766')]};
const mRoute=memo('w_mr',()=>curve([[92,176],[56,154],[34,116],[62,84],[164,46],[232,66],[290,94],[276,136],[236,176],[304,164],[322,108],[374,76],[434,108],[416,152],[376,180]]));
// satin stitch: every colour gets its own thread direction and sheen
const satin=p=>p.each((c,x,y)=>{const h=(c*2654435761>>>0)%4,k=mod(h===0?x+y:h===1?x-y:h===2?x*2+(y>>2):y*2+(x>>2),3|0);return mix(c,k<1?0xfff6e0:0x140f1f,k<1?.16:k<2?0:.2)});
const MOT=[
 p=>{const w=D.wo,G=I(P.gold);p.e(80,14,7,7,0xf5ebd0).e(83,12,6,6,M.fab[0][2]);p.r(4,54,92,3,0x8a7472);for(const[x,y,W2,h,c]of[[8,26,22,16,0x2b8880],[36,16,26,20,0xb8742f],[68,30,20,14,0x7d4089]]){for(let i=2;i<W2;i+=6)p.r(x+i,y+h,2,56-y-h,w[3]);p.r(x,y,W2,h,0xecd6b8);p.poly([[x-3,y],[x+W2/2,y-12],[x+W2+3,y]],c).r(x+4,y+5,5,6,G[4]).r(x+W2-9,y+5,5,6,G[4])}p.l(62,16,62,40,0xf5ebd0);p.poly([[52,40],[72,40],[67,48],[56,48]],0xbd5140).r(52,39,20,2,0xf5ebd0)},
 p=>{for(const[x,y,c,d]of[[20,58,0xa5c9b6,0x7b9aa3],[78,58,0xc3accf,0x987eb4]]){p.poly([[x-3,y-26],[x+3,y-26],[x+6,y],[x-6,y]],0xe4ddd9);p.e(x,y-34,17,13,d).e(x-3,y-37,13,9,c);for(let i=-14;i<15;i+=4)p.r(x+i,y-26,2,8+abs(i)%5*2,i%3?c:d)}for(const s of[-1,1])p.e(49+s*9,26,8,7,0xf5ebd0).e(49+s*6,37,5,6,0xd2ead0).e(49+s*10,25,3,3,0x6a5192);p.r(48,20,3,22,0x45326c).l(49,20,43,13,0xf5ebd0).l(49,20,55,13,0xf5ebd0);for(const[x,y]of[[38,54],[60,56],[49,60]])p.e(x,y,3,4,0xecf6b8)},
 p=>{const G=I(P.gold);p.r(12,56,76,6,G[2]).r(8,60,84,4,G[1]);p.e(50,34,38,30,G[3]).r(12,34,76,24,G[3]).e(50,35,31,24,0x35151f).r(19,35,62,21,0x35151f);for(const s of[-1,1])for(let i=0;i<5;i++)p.poly([[50+s*(31-i*4),14+i*0+abs(3-i)*1],[50+s*(27-i*4),12],[50+s*(24-i*1.4),56],[50+s*(31-i*1.4),56]],i%2?0x8c3238:0x6b2433);p.r(48,3,5,6,G[4]).e(50,8,6,4,G[4]);p.r(34,20,33,2,0xc98f5c);for(const[x,c]of[[42,0x55b39a],[58,0xe6a93a]])p.l(x-3,22,x-3,36,0xf5ebd0).l(x+3,22,x+3,36,0xf5ebd0).e(x,36,3.4,3.4,0xecd6b8).poly([[x-3,40],[x+3,40],[x+5,49],[x-5,49]],c).r(x-3,49,2,5,0xecd6b8).r(x+2,49,2,5,0xecd6b8)},
 p=>{[[D.mag[3],10],[D.teal[3],40],[D.mus[3],72]].forEach(([c,x])=>{for(let y=36;y<66;y++)p.r(x+sin(y*.22)*3,y,16,1,c)});p.e(49,30,21,21,D.wo[4]).e(49,30,15,15,M.fab[3][1]);for(let i=0;i<8;i++){const a=i*TAU/8;p.l(49,30,49+cos(a)*18,30+sin(a)*18,D.wo[4],2).r(48+cos(a)*21,29+sin(a)*21,4,4,D.wo[5])}p.e(49,30,4,4,D.cu[4]);p.l(2,8,98,8,0xf5ebd0);[[6,D.mag[4]],[78,D.mus[4]]].forEach(([x,c])=>p.r(x,8,16,24,c).r(x,14,16,2,0xf5ebd0).r(x,24,16,2,0xf5ebd0))},
 p=>{const c=[Q.mu[3],Q.te[2],Q.pl[2],Q.sl[2],Q.cr[4]];for(let x=0;x<100;x++){const t0=34+sin(x*.07)*7,t1=48+sin(x*.05+2)*6;for(let y=floor(t0);y<70;y++)p.set(x,y,y>t1?(y<t1+3?0xfffaf0:c[(floor(x/18)+floor((y-t1)/10)*2)%5]):(y<t0+3?0xfffaf0:c[(floor((x+9)/14)+floor((y-t0)/8)+2)%5]))}p.poly([[62,44],[66,22],[76,22],[80,44]],0x7a5f5c).poly([[63,23],[71,14],[79,23]],0x1c2654);for(let i=0;i<4;i++){const a=.5+i*PI/2;p.l(71,22,71+cos(a)*19,22+sin(a)*19,0xf7f1e2,3)}p.poly([[14,40],[14,28],[34,28],[34,40]],0xf7f1e2).poly([[10,29],[24,16],[38,29]],0x28536a).r(20,32,6,8,0xf9d667);for(let i=0;i<13;i++)p.r(hash(i,1,3)*96,hash(i,2,3)*26,2,2,0xffffff)},
 p=>{for(let x=26;x<76;x+=2)p.l(x,2,x,50,x%4?0x98acc6:0x60759a);p.r(20,0,6,58,0x4a566e).r(75,0,6,58,0x4a566e).r(16,48,69,7,0x646d88).r(18,8,65,3,0x4a566e);for(let x=34;x<68;x++)p.r(x,55,1,9+sin(x*.6)*2,0xd2deea);const w=0xf5f8f4;p.poly([[24,28],[34,20],[42,22],[44,30],[34,31]],w).l(26,33,42,32,w,2);for(let i=0;i<10;i++)p.r(44+i*4,24+sin(i*.4)*2,3,3,w).l(45+i*4,27,47+i*4,38-i*1.1,w)}];
const mapCloth=()=>spr('mcloth',W,H,p=>{
 const c=new Pix(W,H);c.fill((x,y)=>{const e=min(x-16,462-x,y-10,258-y),mi=max(0,(x-404)/60)+max(0,(y-222)/60)*(x/480),er=e+(N(x,y,16,3)-.5)*16-mi*26*N(x,y,30,9)-2;if(er<0){return er>-9&&(y%4===0&&hash(y,x>>4,3)>.45||x%5===0&&hash(x,y>>4,4)>.6)?at(M.ln,2.4+er*.12):-1}
  let v=3.3+((x+y)%2?.35:-.2)+(N(x*3,y,5,1)-.5)*.6+(N(x,y*3,5,2)-.5)*.6+(N(x,y,60,5)-.5)*1.4-(er<4?.9:0);const f1=x-164-sin(y*.03)*2,f2=x-310-sin(y*.02+1)*2,f3=y-126-sin(x*.02)*2;for(const f of[f1,f2,f3])if(f>-3&&f<5)v+=f<0?.55:-.75+f*.15;return at(M.ln,v)});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(c.get(x-5,y-6)>=0&&c.get(x,y)<0)p.set(x,y,0x080612);p.put(c,0,0);
 // faded chalk marks and a sewn border
 for(let i=0;i<430;i+=9)for(const y of[18,248])if(p.get(24+i,y)>0&&c.get(24+i,y)>=0)p.r(24+i,y,5,1,M.ln[1]).r(24+i,y+1,5,1,M.ln[5]);
 for(let i=0;i<230;i+=9)for(const x of[25,452])if(c.get(x,20+i)>=0)p.r(x,20+i,1,5,M.ln[1]).r(x+1,20+i,1,5,M.ln[5]);
 // patches
 M.x.forEach((X,n)=>{const Y=M.y[n],q=new Pix(116,86),F=M.fab[n],wob=(x,y)=>min(x-7,109-x,y-7,79-y)+(N(x,y,22,n+40)-.5)*7;q.fill((x,y)=>wob(x,y)<0?-1:at(F,2+((x+(n%2?y:0))%4<2?.35:-.2)+(n===4?0:(mod(x,14)<1||mod(y,14)<1?.6:0))+(N(x,y,20,n)-.5)-(wob(x,y)<2?1.4:0)));
  const m=new Pix(100,72);MOT[n](m);satin(m);m.out(F[0]);const w=new Pix(116,86);w.put(m,8,8);w.each((c,x,y)=>wob(x,y)<4?-1:c);q.put(w,0,0);
  const ox=X-58,oy=Y-43;for(let y=0;y<86;y++)for(let x=0;x<116;x++)if(q.get(x,y)>=0){p.tone(ox+x+3,oy+y+4,0x3a2440,.45)}p.put(q,ox,oy);
  const S=[M.ln[5],0xbfdc94,0xe6a93a,0xe47fbb,0x2d4274,0x98acc6][n];for(let i=0;i<64;i++){const a=i/64*TAU;let r=70;while(r>10&&wob(58+cos(a)*r,43+sin(a)*r)<0)r-=1;const x=X+cos(a)*r,y=Y+sin(a)*r,h=abs(cos(a))*43>abs(sin(a))*58?[3,0]:[0,3],sx=h[0]?Math.sign(cos(a)):0,sy=h[1]?Math.sign(sin(a)):0;p.l(x-sx*3+sy*1,y-sy*3+1,x+sx*2,y+sy*2+1,0x2a1a30).l(x-sx*3+sy,y-sy*3,x+sx*2,y+sy*2,S)}
  const nm=M.nm[n],tw=textW(nm),lx0=X-(tw>>1)-7,ly=Y+34;p.part(z=>{z.r(lx0,ly,tw+14,13,(i,j)=>at(M.ln,4.6-(j>10?1.2:0)+((i+j)%2?.3:-.1)-(i<2||i>tw+11?.8:0)));for(const e of[lx0-1,lx0+tw+14])for(let j=1;j<13;j+=2)z.r(e,ly+j,1,1,M.ln[3])},0x2a1a30);for(const e of[lx0+2,lx0+tw+10])p.l(e,ly+4,e+1,ly+8,S)
 });
});
const mapNames=()=>memo('mnames',()=>layer(W,H,g=>M.nm.forEach((n,i)=>text(g,n,M.x[i],M.y[i]+37,{al:.5,c:'#3a2440',ol:null}))));
const compass=()=>spr('compass',52,52,p=>p.part(q=>{q.e(25,25,21,21,(u,v,x,y)=>{const r=hypot(u,v);return at(D.wo,r>.86?5-(u+v)*1.4:r>.76?1.4+(u+v):r>.72?5+(u+v)*-.3:3.7-(u+v)*.9+(N(x,y*2.4,7,3)-.5)*1.7)});for(const[x,y]of[[20,20],[30,20],[20,30],[30,30]])q.e(x,y,2.6,2.6,0x1a0f22).set(x+1,y+2,D.wo[6]);q.l(20,20,30,30,M.ln[4],2).l(30,20,20,30,M.ln[5],2);for(const[x,y]of[[25,7],[25,43],[7,25],[43,25]])q.poly([[x,y-3],[x+3,y],[x,y+3],[x-3,y]],y===7?0xf9d667:D.wo[1])},0x1a0f22));
// where the needle stands and how much of the route is sewn, by chapter (points on mRoute, 14 per bend)
const AT=[0,2,44,70,112,2,150,176,196,2],SEWN=[0,2,44,70,112,112,150,176,196,196];
return{draw(g,t,ch=1){t%=8;
 const a=T(t);put(g,spr('mtable',W,H,p=>p.fill((x,y)=>{const r=floor(y/34),b=mod(y,34),X=x+r*131;return b<1||mod(X,210)<1?0x0c0814:pk(rp('130c1c 1e1326 2d1d30 40293a 583a42'),2+(N(X*.35,y*3,9,r)-.5)*2.4+(b<3?.8:0)-hypot(x-120,y-60)/260,x,y)})),0,0);
 put(g,mapCloth(),0,0);g.drawImage(mapNames(),0,0);
 // loose threads pulled out of the edge, waving into the mist
 for(let i=0;i<22;i++){const right=i<15,x=right?446+hash(i,1,20)*12:330+hash(i,1,20)*110,y=right?26+i*15:250;for(let j=0;j<14+hash(i,2,20)*18;j++){const w=sin(a*2+i*2+j*.28)*j*.16;px(g,right?x+j:x+w,right?y+w:y+j*.8,css(at(M.ln,4.4-j*.13)))}}
 // the route: chalk ahead, red thread behind
 const R=mRoute,here=AT[ch]||0,done=SEWN[ch]||0,len=R[done][2];for(let i=0;i<R.length-1;i++){const[x,y,s]=R[i],q=R[i+1],n=mod(s,11);if(i<done){}else if(n<5){line(g,x,y+1,q[0],q[1]+1,'#2a1a30',2);line(g,x,y,q[0],q[1],'#fff6e0',2)}}
 for(let s=0,i=0;s<len;s++){while(R[i+1][2]<s)i++;const u=(s-R[i][2])/(R[i+1][2]-R[i][2]),x=lerp(R[i][0],R[i+1][0],u),y=lerp(R[i][1],R[i+1][1],u);if(mod(s,10)<7){rect(g,x,y+1,2,2,'#4d0a24');rect(g,x,y,2,2,mod(s-floor(t/8*240),60)<5?P.red[5]:P.red[3])}else if(mod(s,10)<8)rect(g,x,y,2,2,'#5c2a3c')}
 // needle, dipping in and out of the cloth where the heroes are
 const[nx,ny]=R[here],d=round(abs(sin(a*3))*6);foot(g,nx+4,ny+2,7,2,'#1a0f22',.5);put(g,spr('mneedle',36,50,p=>p.part(q=>{for(let i=0;i<46;i++){const x=2+i*.6,w=i<4?2:i<9?3:i>32?5:4;for(let m=0;m<w;m++)q.set(x+m-w/2+2,47-i,i>34&&i<42&&m>0&&m<w-1?0x2a1a30:at(L_.sv,m<1?6:5.4-m*.9))}},0x1a1230)),nx-3,ny-47-d);
 {let px0=nx+22,py0=ny-39-d;for(let j=0;j<=26;j++){const u=j/26,x=lerp(px0,nx+3,u)+sin(u*PI)*16,y=lerp(py0,ny,u)+sin(u*PI+a*3)*2;rect(g,x,y,1,1,P.red[3]);px(g,x,y+1,P.red[1])}}
 put(g,spr('cshadow',52,52,p=>p.e(26,26,22,22,(u,v,x,y)=>hypot(u,v)>.93&&bay(x,y)>.5?-1:0x3a2440)),143,107,{a:.45});put(g,compass(),138,100);
 {const an=-PI/2+sin(a)*.16+sin(a*3)*.05,c=cos(an),s=sin(an);line(g,163-c*13,125-s*13,163+c*16,125+s*16,'#1a0f22',3);line(g,163-c*12,125-s*12,163,125,css(L_.sv[4]),1);line(g,163,125,163+c*15,125+s*15,'#fff3b5',1)}
 for(const[s,x,y]of[['N',164,90],['S',164,151],['W',131,122],['E',197,122]])text(g,s,x,y,{al:.5,c:'#4a2532',ol:null});
 lamp(g,'map','#8d84ac',[{x:150,y:70,r:300,c:'#7a6440',k:.9},{x:300,y:180,r:220,c:'#4a3c30',k:.6}]);
 halo(g,nx+6,ny-14,26,'#c05848',.3+.06*sin(a*3));
 // twinkles on the sewn lamps
 for(const[x,y,i]of[[70,163,0],[107,161,1],[380,70,2],[84,120,3]])if(sin(a*2+i*1.9)>.6)rect(g,x,y,1,1,'#ffffff');
 // the Fray eats in from the right and below
 for(const[k,y,h,x0,th,al,v,s]of[['m1',-10,290,372,.34,.35,1,4],['m2',-10,290,402,.32,.55,-1,5],['m3',-10,290,428,.3,.8,1,7]]){const per=120,z=spr('mist'+k,W-x0,H+per,p=>p.fill((x,j)=>{const n=NP(j,x,40,per,s)*.6+NP(j,x,15,per,s+1)*.4,e=x/(W-x0);return n+e*.75>.95+(bay(x,j)-.5)*.14?at(I(P.fog),2.6+n*2.2-(1-e)*.6):-1}));put(g,z,x0,-mod(t/8*per*v,per),{a:al})}
 fog(g,'mm',t,214,64,0x9ca9c6,{a:.3,th:.5,seed:11});
 for(let i=0;i<26;i++){const q=mod(t/8+hash(i,1,23),1),x=400+hash(i,2,23)*50+q*46,y=hash(i,3,23)*H+sin(a+i)*7-q*12;g.globalAlpha=1-q;rect(g,x,y,3,1,css(M.ln[4-i%2]));g.globalAlpha=1}
}};
})();
