// EMBERFALL world art. Everything is painted in code into pixel buffers, baked once, then blitted.
const ARTW=(()=>{
'use strict';
/* ---------- palette (hearthlight) ---------- */
const rp=s=>s.split(' ').map(h=>parseInt(h,16));
const PL=0x2a1a2e, VOID='#150d19';
const GR=rp('38452f 495933 576737 65743b 778540 90974a b4ab54 d8be60');       // moss -> honey
const DI=rp('5d3f3c 77543f 8d6748 9b7450 a9825a b99368 cfae80');               // path earth
const SO=rp('38232c 482e31 573937 67453d 7b5545 936a50');                      // farm soil
const WO=rp('35202e 523238 71463a 8f5f40 ae7b4a cc9d5e e6c283');               // timber
const ST=rp('352b40 4b4056 645869 807280 9c8e94 b9aca8 d8ccbd');               // stone
const CR=rp('8d6a5a b08c6c cfae85 e2c89c f0deb6 fbf1d6');                      // plaster / cream
const RU=rp('45202c 6b2b2d 93392d b9502f d8733a eda04c f8cd74');               // rust
const HO=rp('5c3426 8c5229 b87a30 daa03c f0c257 fbe08c fff6cf');               // honey
const TE=rp('122f3c 183f4b 1f505a 2a6467 3d817d 6aae9d b4dac0');               // teal
const PU=rp('2a1a2e 3b2742 523659 6d4a74 8d6791 b28eae d8bccb');               // plum
const SN=rp('6f7196 9296b6 b1b8cf ccd2df e3e4e8 f6f2e8 fffdf4');               // snow
const PI=rp('1c2f34 25403c 315344 41694b 578052 7b9a5a a9b567');               // pine
const FI=rp('8c2f25 c9502a ee8434 fbb84a ffe388 fffbe0');                      // fire
const CAVE=rp('2b1e31 3d2c40 523c4d 684e5b 82646a a0807c c4a593');

/* ---------- maths ---------- */
const H=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,668265263);return((h^h>>>16)>>>0)/4294967296;};
const mod=(a,n)=>((a%n)+n)%n, clamp=(v,a,b)=>v<a?a:v>b?b:v, fl=Math.floor, ro=Math.round, sin=Math.sin;
const mix=(a,b,k)=>{const f=s=>ro(((a>>s)&255)*(1-k)+((b>>s)&255)*k);return f(16)<<16|f(8)<<8|f(0);};
const at=(r,i)=>r[clamp(i|0,0,r.length-1)];
const css=(c,a=1)=>`rgba(${c>>16},${c>>8&255},${c&255},${a})`;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const dit=(x,y)=>BAY[(y&3)*4+(x&3)];
// periodic value noise
const PN=(x,y,cell,seed=0,per=256)=>{const n=per/cell,fx=x/cell,fy=y/cell,ix=fl(fx),iy=fl(fy);let u=fx-ix,v=fy-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const a=H(mod(ix,n),mod(iy,n),seed),b=H(mod(ix+1,n),mod(iy,n),seed),c=H(mod(ix,n),mod(iy+1,n),seed),d=H(mod(ix+1,n),mod(iy+1,n),seed);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
// periodic voronoi: VO.id cell hash, VO.e distance to the seam
const VO={id:0,e:0};
const voro=(x,y,cell,seed,per=256)=>{const n=per/cell,gx=fl(x/cell),gy=fl(y/cell);let d1=1e9,d2=1e9,id=0;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=mod(gx+i,n),cy=mod(gy+j,n);
    const dx=(gx+i+.15+.7*H(cx,cy,seed))*cell-x,dy=(gy+j+.15+.7*H(cx,cy,seed+1))*cell-y,d=Math.sqrt(dx*dx+dy*dy);
    if(d<d1){d2=d1;d1=d;id=H(cx,cy,seed+2);}else if(d<d2)d2=d;}
  VO.id=id;VO.e=d2-d1;return VO;};
const edgeAt=(x,y,cell,seed,per)=>voro(x,y,cell,seed,per).e;

/* ---------- pixel buffer ---------- */
class Buf{
  constructor(w,h,ox=0,oy=0,wrap=false){this.w=w;this.h=h;this.ox=ox;this.oy=oy;this.wrap=wrap;this.d=new Int32Array(w*h).fill(-1);this.a=new Uint8Array(w*h);}
  ix(x,y){x=fl(x)+this.ox;y=fl(y)+this.oy;if(this.wrap){x=mod(x,this.w);y=mod(y,this.h);}else if(x<0||y<0||x>=this.w||y>=this.h)return -1;return y*this.w+x;}
  set(x,y,c,a=255){const i=this.ix(x,y);if(i>=0){this.d[i]=c;this.a[i]=a;}return this;}
  get(x,y){const i=this.ix(x,y);return i<0||this.a[i]<255?-1:this.d[i];}
  r(x,y,w,h,c,a=255){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c,a);return this;}
  e(cx,cy,rx,ry,c){for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1)this.set(x,y,typeof c==='function'?c(u,v,x,y):c);}return this;}
  l(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.set(ro(x0+(x1-x0)*i/n),ro(y0+(y1-y0)*i/n),c);return this;}
  m(x,y,rows,pal){rows.forEach((s,j)=>{for(let i=0;i<s.length;i++){const c=pal[s[i]];if(c!==undefined)this.set(x+i,y+j,c);}});return this;}
  // recolour opaque pixels only: fn(colour,i,j)->colour
  sh(x,y,w,h,fn){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=this.get(x+i,y+j);if(c>=0)this.set(x+i,y+j,fn(c,i,j));}return this;}
  out(c=PL){const add=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=y*this.w+x;if(this.a[i]===255)continue;
    if((x>0&&this.a[i-1]===255)||(x<this.w-1&&this.a[i+1]===255)||(y>0&&this.a[i-this.w]===255)||(y<this.h-1&&this.a[i+this.w]===255))add.push(i);}
    for(const i of add){this.d[i]=c;this.a[i]=255;}return this;}
  shadow(cx,cy,rx,ry,al=88){for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx,v=(y-cy)/ry,i=this.ix(x,y);if(i>=0&&!this.a[i]&&u*u+v*v<=1){this.d[i]=0x24142c;this.a[i]=al;}}return this;}
  // stamp another buffer with its top-left at x,y; optional tint and mirror
  put(b,x,y,tint,k=0,flip=false){for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++){const s=j*b.w+(flip?b.w-1-i:i),a=b.a[s];if(!a)continue;let c=b.d[s];if(k)c=mix(c,tint,k);
    if(a<255){const o=this.get(x+i,y+j);if(o>=0)this.set(x+i,y+j,mix(o,c,a/255));else this.set(x+i,y+j,c,a);}else this.set(x+i,y+j,c);}return this;}
  // paint a sub-shape with its own plum outline
  part(fn,oc){const p=new Buf(this.w,this.h,this.ox,this.oy);fn(p);p.out(oc);this.put(p,-this.ox,-this.oy);return this;}
  bake(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const g=c.getContext('2d'),im=g.createImageData(this.w,this.h),o=im.data;
    for(let i=0;i<this.d.length;i++){const a=this.a[i];if(a){const v=this.d[i];o[i*4]=v>>16;o[i*4+1]=v>>8&255;o[i*4+2]=v&255;o[i*4+3]=a;}}
    g.putImageData(im,0,0);return c;}
}
const CACHE=new Map();
const memo=(k,f)=>{let v=CACHE.get(k);if(v===undefined){v=f();CACHE.set(k,v);}return v;};
const spr=(k,w,h,f)=>memo(k,()=>{const b=new Buf(w,h);f(b);return b.bake();});

/* ---------- ground textures: 256px seamless sheets (16x16 tiles), so repetition is hard to spot ---------- */
const T=256;
const sheet=(fn,post,w=T,h=T)=>{const b=new Buf(w,h,0,0,true);for(let y=0;y<h;y++)for(let x=0;x<w;x++)b.d[y*w+x]=fn(x,y);b.a.fill(255);if(post)post(b);return b;};
const scat=(n,seed,fn,w=T,h=T)=>{for(let i=0;i<n;i++)fn(fl(H(i,1,seed)*w),fl(H(i,2,seed)*h),H(i,3,seed),i);};
const pick=(r,v,x,y)=>at(r,fl(v+.22+dit(x,y)*.5));
const brick=(x,y,bw,bh,seed)=>{const row=fl(y/bh),xx=mod(x+(row&1)*(bw>>1),T),id=fl(xx/bw);return{k:y%bh,m:xx%bw,h:H(id,row,seed),h2:H(id,row,seed+9)};};
const rockFace=(R,seed,moss)=>(x,y)=>{const yy=y*.62+40,v=voro(x,yy,8,seed),id=v.id,e=v.e,up=voro(x-1,yy-1,8,seed).id!==id;
  let i=2+fl(id*2.4)-(y>11?1:0)-(y>14?1:0);if(e<1.1)i=0;else if(up)i+=2;if(y===0)i=5;else if(y===1&&H(x,3,seed)<.6)i=4;
  if(moss&&y<2+H(fl(x/2),1,seed)*4&&PN(x,0,16,seed)>.45)return at(GR,y===0?5:4-y%2);return at(R,i);};
const R_SAND=rp('a57a5c c1976c cfa877 dbb884 e7c995 f3dcae'),R_MUD=rp('2f2a33 3d3638 4c443d 5d5442 70654a 877a55'),R_ICE=rp('4c7f92 64a0a8 7fb9b8 9fcfc6 c5e5d6 eefaea'),R_ASH=rp('2f2532 40333f 52434c 66555a 7c6a6a 978480');
const SHEETS={
 grass:()=>sheet((x,y)=>pick(GR,1.75+PN(x,y,64,1)*1.1+PN(x,y,16,2)*.6-(H(x,y,3)<.07?.8:0),x,y),b=>{
   scat(2300,5,(x,y,h)=>{if(PN(x,y,32,8)+h*.5<.55)return;const k=PN(x,y,64,1)>.5?1:0;
     if(h<.45)b.set(x,y,GR[4+k]).set(x+1,y+1,GR[4]).set(x+2,y,GR[4+k]).set(x+1,y+2,GR[1]).set(x,y+1,GR[1]);
     else if(h<.8)b.set(x,y,GR[4+k]).set(x,y+1,GR[4]).set(x+1,y+2,GR[1]).set(x+1,y+1,GR[1]);
     else if(h<.95)b.set(x,y,GR[5]).set(x+1,y-1,GR[6]).set(x+1,y,GR[4]).set(x+3,y,GR[5]).set(x+2,y+1,GR[4]).set(x+1,y+1,GR[1]).set(x+3,y+1,GR[1]);
     else b.set(x,y,GR[7]).set(x,y+1,GR[1]);});}),
 path:()=>sheet((x,y)=>pick(DI,2+PN(x,y,32,11)*1.3+PN(x,y,8,12)*.9-(H(x,y,13)<.05?1:0),x,y),b=>{
   scat(420,14,(x,y,h)=>{if(h<.5)b.set(x,y,DI[5]).set(x+1,y,DI[4]).set(x+1,y+1,DI[1]).set(x,y+1,DI[1]);
     else if(h<.72)b.r(x,y,3,2,DI[5]).r(x,y,2,1,DI[6]).r(x,y+2,3,1,DI[1]).set(x+3,y+1,DI[1]);
     else if(h<.86)b.r(x,y,2,1,DI[1]).set(x+2,y+1,DI[1]);
     else b.r(x,y,3,2,ST[4]).set(x,y,ST[5]).r(x,y+2,3,1,DI[0]);});}),
 cobble:()=>sheet((x,y)=>{const v=voro(x,y,8,21),id=v.id,e=v.e;if(e<1.3)return e<.7?ST[1]:mix(ST[1],DI[1],.5);
   let i=3+fl(id*1.8+PN(x,y,32,22)*.7);if(edgeAt(x-1,y-1,8,21)<1.3)i++;else if(edgeAt(x+1,y+1,8,21)<1.3)i--;
   return mix(at(ST,i),id>.72?DI[4]:id<.2?PU[4]:DI[5],id>.72?.45:.22);},b=>scat(130,24,(x,y,h)=>{b.set(x,y,GR[3]).set(x+1,y,GR[4]).set(x,y+1,GR[2]);if(h>.5)b.set(x+2,y+1,GR[3]);})),
 soil:()=>sheet((x,y)=>pick(SO,1.6+PN(x,y,16,31)*1.2+PN(x,y,8,32)*.7,x,y),b=>scat(900,33,(x,y,h)=>{if(h<.7)b.set(x,y,SO[4]).set(x+1,y,SO[3]).set(x+1,y+1,SO[0]);else if(h<.95)b.r(x,y,2,1,SO[0]);else b.set(x,y,ST[4]).set(x+1,y,ST[3]).set(x,y+1,SO[0]);})),
 sand:()=>sheet((x,y)=>pick(R_SAND,1.7+PN(x,y,64,41)*.9+sin((y*2+PN(x,y,32,42)*44)*Math.PI/16)*.55,x,y),b=>scat(260,43,(x,y,h)=>{if(h<.7)b.set(x,y,R_SAND[5]).set(x+1,y+1,R_SAND[1]);else b.r(x,y,2,1,R_SAND[0]);})),
 mud:()=>sheet((x,y)=>{const p=PN(x,y,32,51)*.7+PN(x,y,8,52)*.3;if(p<.33)return p<.3?pick(TE,1.3+PN(x,y,16,53),x,y):R_MUD[0];return pick(R_MUD,1.2+p*2.2,x,y);},b=>scat(560,54,(x,y,h)=>{
   if(TE.includes(b.get(x,y))){if(h<.4)b.r(x,y,3,1,TE[4]);}else if(h<.5)b.set(x,y,R_MUD[5]).set(x+1,y,R_MUD[4]).set(x+1,y+1,R_MUD[0]);else if(h<.8)b.set(x,y,GR[3]).set(x+1,y-1,GR[4]).set(x+1,y,GR[2]);else b.r(x,y,3,1,R_MUD[1]);})),
 snow:()=>sheet((x,y)=>pick(SN,2.7+PN(x,y,64,61)*1.5+PN(x,y,16,62)*.7,x,y),b=>scat(330,63,(x,y,h)=>{if(h<.4)b.set(x,y,SN[6]);else if(h<.8)b.r(x,y,4,1,SN[2]).r(x+1,y-1,3,1,SN[5]);else b.set(x,y,SN[6]).set(x+1,y,SN[5]).set(x+1,y+1,SN[1]);})),
 ice:()=>sheet((x,y)=>pick(R_ICE,1.5+PN(x,y,32,71)*1.2+(mod(x+y+fl(PN(x,y,32,72)*10),64)<5?1.3:0),x,y),b=>scat(34,73,(x,y,h,i)=>{let a=h*6.3;for(let s=0;s<26;s++){b.set(x,y,R_ICE[0]).set(x+1,y+1,R_ICE[4]);a+=(H(i,s,74)-.5)*1.4;x+=ro(Math.cos(a));y+=ro(sin(a));}})),
 cave:()=>sheet((x,y)=>{const v=voro(x,y,32,81),id=v.id,e=v.e;let k=1.6+PN(x,y,16,82)*.9+id*.5+PN(x,y,8,83)*.5;if(e<1.2)k=.6;else if(e<2.6&&H(x,y,84)<.6)k+=.7;return pick(CAVE,k,x,y);},b=>scat(420,85,(x,y,h)=>{if(h<.6)b.set(x,y,CAVE[4]).set(x+1,y+1,CAVE[1]);else if(h<.85)b.r(x,y,3,2,CAVE[4]).set(x,y,CAVE[5]).r(x,y+2,3,1,CAVE[0]);else b.set(x,y,TE[4]).set(x+1,y,TE[3]);})),
 ash:()=>sheet((x,y)=>pick(R_ASH,1.3+PN(x,y,32,91)*1.3+PN(x,y,8,92)*.7,x,y),b=>scat(430,93,(x,y,h)=>{if(h<.6)b.set(x,y,R_ASH[5]).set(x+1,y+1,R_ASH[0]);else if(h<.9)b.r(x,y,3,1,R_ASH[0]).set(x+3,y+1,R_ASH[0]);else b.set(x,y,FI[2]).set(x+1,y,FI[1]).set(x,y+1,RU[1]);})),
 floor:()=>sheet((x,y)=>{const row=fl(y/8),k=y%8,xx=mod(x+fl(H(row,0,101)*16)*8,T),m=xx%32,h=H(fl(xx/32),row,102);
   if(k===7||m===31||((m===1||m===29)&&(k===1||k===5)))return WO[1];
   let i=3+(h<.3?-.5:h>.75?.55:.05)+(PN(x,y*7+row*3,32,103)-.5)*1.3;if(k===0)i+=.6;if(k===6)i-=.4;return at(WO,ro(i));}),
 brickfloor:()=>sheet((x,y)=>{const b=brick(x,y,16,8,111);if(b.k===7||b.m===15)return ST[1];let i=2.4+b.h*1.1+(PN(x,y,8,112)-.5)*.9;if(b.k===0||b.m===0)i+=.8;if(b.k===6)i-=.6;if(b.h2<.12&&Math.abs(b.m-7-(b.k>>1))<1)i=1;return mix(at(ST,ro(i)),b.h2>.7?DI[4]:PU[3],.24);},b=>scat(60,113,(x,y)=>b.set(x,y,GR[3]).set(x+1,y,GR[2]).set(x+1,y+1,GR[3]))),
 carpet:()=>sheet((x,y)=>{const u=x%16,v=y%16,d=Math.abs(u-7.5)+Math.abs(v-7.5);let c=(x+y)%2&&H(x,y,121)<.4?RU[1]:RU[2];if(d>7&&d<8.2)c=RU[3];if(d<2.2)c=HO[3];else if(d<3.4)c=RU[0];if(d>14)c=HO[2];return c;}),
 dock:()=>sheet((x,y)=>{const row=y%16<5?0:y%16<10?1:2,k=y%16-[0,5,10][row],last=row===2?5:4,h=H(row+fl(y/16)*3,fl(x/16),131);if(k===last)return WO[0];let i=3.2+h*1.4+(PN(x,y*5,16,132)-.5)*1.8;if(k===0)i+=1;return at(WO,ro(i));}),
 topX:()=>sheet((x,y)=>{const v=voro(x,y,16,141);let k=.15+v.id*.7;if(v.e<1.3)k=0;else if(edgeAt(x-1,y-1,16,141)<1.3)k+=.9;return pick(rp('20152a 291c33 34253f 423049'),k,x,y);}),
 topK:()=>sheet((x,y)=>{const v=voro(x,y,16,151),id=v.id,e=v.e,g=PN(x,y,32,152)*.7+PN(x,y,8,153)*.3;if(g>.56)return mix(pick(GR,g*3.4-.8,x,y),ST[2],.3);let k=1.5+id*1.1;if(e<1.2)k=.6;else if(edgeAt(x-1,y-1,16,151)<1.2)k+=1;return mix(pick(ST,k,x,y),DI[2],.25);}),
 topB:()=>sheet((x,y)=>{const b=brick(x,y,16,16,161);if(b.k===15||b.m===15)return ST[0];return mix(at(ST,1+(b.k===0||b.m===0?1:0)),PU[1],.35+b.h*.2);}),
 topW:()=>sheet((x,y)=>{const k=y%8;if(k===7)return PU[0];return mix(WO[0],PU[k===0?2:1],PN(x,y*4,16,171)*.6+.2);}),
 faceX:()=>sheet(rockFace(CAVE,181),null,T,16),
 faceK:()=>sheet(rockFace(rp('3a2b3b 54414b 6f5a59 8c7568 a99279 c6b18f dfcba4'),183,true),null,T,16),
 faceB:()=>sheet((x,y)=>{if(y<3)return y===0?ST[5]:y===1?ST[3]:ST[0];const b=brick(x,y-3,8,4,185);if(b.k===3||b.m===0)return ST[0];let i=1.7+b.h*1.6-(y>12?.8:0);if(b.k===0)i+=.8;return mix(at(ST,ro(i)),b.h2>.75?RU[2]:PU[2],.25);},null,T,16),
 faceW:()=>sheet((x,y)=>{const u=x%32;if(y<2)return y===0?WO[4]:WO[1];if(y>9){if(y===10)return WO[5];if(y===15)return WO[0];if(y===11||x%4===0)return WO[1];return at(WO,3+(H(fl(x/4),0,191)>.6?1:0)-(y===14?1:0));}
   if(u<3)return u===0?WO[4]:u===1?WO[3]:WO[1];if(y===2||(u===3&&y===3))return CR[0];if(y===3||u===3)return CR[1];return pick(CR,1.9+PN(x,y,16,192)*.8,x,y);},null,T,16),
};
const tex=k=>memo('T'+k,()=>{const b=SHEETS[k]();return{b,c:b.bake()};});

const waterFrames=()=>memo('water',()=>[0,1,2,3].map(f=>{const b=sheet((x,y)=>pick(TE,.7+PN(x,y,64,201)*1.1+PN(x+f*2,y,16,202)*.5,x,y));
  scat(330,203,(x,y,h,i)=>{const p=(f+i)%4;if(p===3)return;const n=3+fl(h*6)-(p===1?0:2),o=p-1;b.r(x+o,y+2,n,1,TE[1]).r(x+o,y,n,1,p===1?TE[4]:TE[3]);if(p===1&&h>.55)b.r(x+1,y,Math.max(1,n-4),1,TE[5]);
    b.set(x+o-1,y+1,TE[3]).set(x+o+n,y+1,TE[3]);if(h>.96&&p===1)b.r(x+1,y,2,1,HO[5]);});return b.bake();}));
const R_LAVA=rp('38182a 5b2027 8e2d23 cc4f24 f08a30 fcc450 fff0a0');
const lavaFrames=()=>memo('lava',()=>[0,1,2,3].map(f=>sheet((x,y)=>{const v=voro(x,y,16,211,128);return pick(R_LAVA,clamp(3.6-v.e*.75+v.id*.6+sin(f*Math.PI/2+PN(x,y,32,212,128)*9)*.7,0,6),x,y);},null,128,128).bake()));

/* ---------- autotile fringes ---------- */
// material sheet + height rank: a higher neighbour spills over a lower tile
const MAT={'.':'grass',',':'grass','*':'grass',':':'path',p:'cobble',o:'soil',s:'sand',m:'mud',n:'snow',i:'ice',c:'cave',a:'ash',f:'floor',b:'brickfloor',r:'carpet',d:'dock'};
const RANK={w:0,l:0,i:1,m:2,o:3,s:4,a:5,c:5.5,':':6,p:7,b:1.5,S:1.5,'.':9,n:10};
const SPILL={i:1,m:1,s:1,a:1,c:1,':':1,p:1,'.':1,n:1};
const WALLS={X:1,W:1,B:1,K:1,' ':1};
const wob=(i,s)=>{if(i<0||i>15)return 0;const e=Math.min(1,i/3,(15-i)/3);return((PN(i,s*7,4,s,16)-.42)*5+(H(i,s,5)<.3?1:0))*e;};
// is a pixel inside the spill of the neighbours in mask (N1 E2 S4 W8 NE16 SE32 SW64 NW128); D = reach
const c2=(a,b,r)=>a*a+b*b<r*r;
const inside=(x,y,m,v,D)=>{
  if(m&1&&y<D+wob(x,v+1))return true;if(m&4&&y>16-D-wob(x,v+11))return true;
  if(m&8&&x<D+wob(y,v+21)*.7)return true;if(m&2&&x>15-D-wob(y,v+31)*.7)return true;
  const k=D+4.2,far=(a,b)=>a<k&&b<k&&!c2(a-k,b-k,4.2),X=15-x,Y=15-y,R=D+.6;
  if(m&1&&m&8&&far(x,y)||m&1&&m&2&&far(X,y)||m&4&&m&8&&far(x,Y)||m&4&&m&2&&far(X,Y))return true;
  return!!(m&16&&!(m&3)&&c2(X+.4,y+.4,R)||m&32&&!(m&6)&&c2(X+.4,Y+.4,R)||m&64&&!(m&12)&&c2(x+.4,Y+.4,R)||m&128&&!(m&9)&&c2(x+.4,y+.4,R));};
const EDGE={grass:[GR[0],GR[6],GR[1]],path:[DI[1],DI[5],DI[1]],cobble:[ST[1],ST[5],ST[2]],snow:[SN[1],SN[6],SN[2]],sand:[0xb48a63,0xf3dcae,0xc1976c],mud:[0x2f2a33,0x5d5442,0x3d3638],ice:[0x4c7f92,0xeefaea,0x64a0a8],cave:[CAVE[0],CAVE[4],CAVE[1]],ash:[0x2f2532,0x7c6a6a,0x40333f]};
const fringe=(mat,m,v)=>spr('F'+mat+m+'_'+v,16,16,b=>{const s=tex(mat).b,E=EDGE[mat],D=mat==='path'||mat==='sand'?2:3,I=(x,y)=>inside(x,y,m,v,D);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    if(I(x,y)){let c=s.get(x+v*48,y+v*32);if(!I(x,y+1))c=E[0];else if(!I(x,y-1))c=E[1];else if(!I(x+1,y)||!I(x-1,y))c=E[2];else if(!I(x,y+2)&&H(x,v,6)<.6)c=E[1];b.set(x,y,c);}
    else if(I(x,y-1)||I(x-1,y))b.set(x,y,PL,105);else if(I(x,y-2)||I(x-1,y-1))b.set(x,y,PL,50);}});
// animated shallows + foam; D=0 for hard edges (stone, planks)
const shore=(m,v,f,D)=>spr('S'+m+'_'+v+'_'+f+'_'+D,16,16,b=>{const I=(x,y,k)=>inside(x,y,m,v,D+k),w=[0,1,1.7,1][f];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){if(D&&I(x,y,0))continue;
    const bank=D&&m&1?[1,2,3].find(k=>I(x,y-k,0)&&y-k<9):0;
    if(bank){b.set(x,y,SO[3-bank]);continue;}
    const o=D&&m&1&&y<10?2:0;
    if(I(x,y-o,1+w)&&!I(x,y-o,w)&&H(x+f,y>>1,7)<.86)b.set(x,y,TE[6]);else if(I(x,y-o,3+w)&&!I(x,y-o,2+w)&&H(x>>1,y,f)<.6)b.set(x,y,TE[5]);else if(I(x,y,3.6))b.set(x,y,TE[4],170);else if(I(x,y,5.2)&&dit(x,y)<.6)b.set(x,y,TE[3]);}});

const wallShade=m=>spr('WS'+m,16,16,b=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){let a=0;if(m&1)a=[120,110,92,70,48,26][y]||0;if(m&2)a=Math.max(a,[92,64,34][x]||0);if(m&4&&!(m&3)&&x+y<5)a=Math.max(a,70-(x+y)*12);if(a)b.set(x,y,PL,a);}});
const RIM={X:[CAVE[4],CAVE[2]],K:[0xd2bf94,0x8c7568],B:[ST[5],ST[2]],W:[WO[4],WO[1]]};
const rim=(code,m)=>spr('RM'+code+m,16,16,b=>{const org=code==='X'||code==='K',W=(i,s)=>org?clamp(ro(PN(i,s,4,s,16)*2.4*Math.min(1,i/3,(15-i)/3)),0,2):0,[hi,lo]=RIM[code];
  if(m&1)for(let i=0;i<16;i++){const k=W(i,3);b.r(i,0,1,k+1,PL).set(i,k+1,hi).set(i,k+2,lo);}
  for(let i=0;i<16;i++){const lit=!(m&1)||i>2;if(m&8){const k=W(i,5);b.r(0,i,k+1,1,PL);if(lit)b.set(k+1,i,hi).set(k+2,i,lo);}
    if(m&2){const k=W(i,7);b.r(15-k,i,k+1,1,PL);if(lit)b.set(14-k,i,lo);}}});
const faceEdge=(code,m)=>spr('FE'+code+m,16,16,b=>{for(let x=0;x<16;x++)b.set(x,15,PL,170);for(let y=0;y<16;y++){if(m&1)b.set(0,y,PL).set(1,y,RIM[code][y<9?0:1]);if(m&2)b.set(15,y,PL).set(14,y,PL,120).set(13,y,PL,60);if(m&4)b.set(0,y,PL,150).set(1,y,PL,120).set(2,y,PL,80).set(3,y,PL,40);if(m&8)b.set(15,y,PL,110).set(14,y,PL,50);}});
const snowLip=v=>spr('sl'+v,16,16,b=>{for(let x=0;x<16;x++){const n=2+fl(PN(x,v*4,4,9,16)*5);for(let y=0;y<n;y++)b.set(x,y,y===n-1?SN[2]:y===0?SN[6]:SN[5]);}});

/* ---------- scattered ground details ---------- */
const leaf=(b,x,y,r)=>b.set(x,y,r[5]).set(x+1,y,r[4]).set(x+1,y-1,r[4]).set(x+2,y,r[3]).set(x+1,y+1,r[2]).set(x+2,y+1,PL,90);
const tuft=(b,x,y,n,s)=>{for(let i=-1;i<=n;i++){const c=b.get(x+i,y+1);if(c<0)b.set(x+i,y+1,PL,70);else b.set(x+i,y+1,mix(c,PL,.27));}for(let i=0;i<n;i++){const h=3+fl(H(i,s,1)*4),dx=(i-(n-1)/2);for(let j=0;j<h;j++)b.set(x+i+ro(dx*j*.22),y-j,at(GR,j===h-1?6:j===0?1:3+(i&1)));}};
const DECO={
 grass:[b=>tuft(b,4,11,5,1),b=>{tuft(b,8,8,4,2);tuft(b,3,13,3,3);},b=>{leaf(b,3,5,RU);leaf(b,10,11,HO);},b=>{leaf(b,8,6,HO);leaf(b,4,11,RU);leaf(b,11,13,RU);},
  b=>{for(const[x,y]of[[4,5],[7,4],[6,8],[10,7]])b.set(x,y,CR[5]).set(x+1,y,CR[4]).set(x,y+1,HO[4]).set(x+1,y+1,CR[3]).set(x+1,y+2,GR[0]);},
  b=>{b.r(5,12,6,1,PL,90).r(5,8,5,3,ST[3]).r(6,7,3,1,ST[5]).set(5,8,ST[5]).r(5,11,5,1,ST[1]).set(10,9,ST[1]);tuft(b,10,12,3,5);},
  b=>{for(const[x,y]of[[4,8],[8,6],[10,10],[6,11]])b.set(x,y,GR[5]).set(x+2,y,GR[5]).set(x+1,y-1,GR[6]).set(x+1,y,GR[4]).set(x+1,y+1,GR[1]);},
  b=>{b.l(4,10,11,7,WO[3]).l(4,11,11,8,WO[1]).set(8,7,WO[4]).set(8,6,WO[4]);leaf(b,9,12,RU);}],
 path:[b=>leaf(b,5,7,RU),b=>{leaf(b,9,5,HO);b.r(3,10,3,2,ST[4]).r(3,10,2,1,ST[5]).r(3,12,4,1,DI[0]);},b=>{b.r(8,8,4,3,ST[3]).r(8,8,3,1,ST[5]).r(8,11,5,1,DI[0]).r(4,5,2,2,ST[4]).r(4,7,2,1,DI[0]);},b=>tuft(b,6,10,3,4)],
 snow:[b=>{b.r(4,8,2,2,SN[1]).r(9,6,2,2,SN[1]).r(4,10,2,1,SN[6]).r(9,8,2,1,SN[6]);},b=>{b.set(5,5,SN[6]).set(10,10,SN[6]).set(4,5,SN[5]).set(6,5,SN[5]).set(5,4,SN[5]).set(5,6,SN[5]);},b=>{for(let i=0;i<4;i++)b.l(6+i,11,5+i*2,7-(i&1),at(HO,2+(i&1)));b.r(5,12,6,1,SN[1]);}],
 cave:[b=>{b.r(4,8,5,3,CAVE[4]).r(4,8,4,1,CAVE[6]).r(4,11,6,1,CAVE[0]).r(10,6,2,2,CAVE[4]).r(10,8,2,1,CAVE[0]);},b=>{b.l(3,4,7,8,CAVE[0]).l(7,8,6,12,CAVE[0]).l(7,8,12,9,CAVE[0]).l(4,4,8,8,CAVE[4]);},b=>{for(const[x,y]of[[5,7],[8,9],[10,6]])b.set(x,y,TE[6]).set(x-1,y,TE[4]).set(x+1,y,TE[4]).set(x,y+1,TE[3]);}],
 sand:[b=>{b.m(5,7,['.hh.','hmmh','mdmd','.dd.'],{h:CR[5],m:RU[5],d:RU[4]}).r(5,11,5,1,0xa57a5c);},b=>b.r(9,9,3,2,ST[4]).r(9,9,2,1,ST[6]).r(9,11,4,1,0xa57a5c),b=>tuft(b,5,10,4,7)],
 ash:[b=>b.r(6,8,3,2,PU[1]).set(7,8,FI[2]).set(6,9,FI[1]).set(7,7,FI[3]),b=>b.r(4,9,6,1,0xd8ccbd).set(4,8,0xd8ccbd).set(9,10,0xd8ccbd).r(4,10,5,1,0x2f2532)],
 mud:[b=>tuft(b,5,10,5,8),b=>{b.e(8,8,4,2.4,TE[2]).r(6,7,3,1,TE[5]).set(9,9,TE[4]);}],
};
const deco=(mat,i)=>spr('D'+mat+i,16,16,b=>DECO[mat][i](b));
const tallGrass=(v,f)=>spr('tg'+v+f,16,16,b=>{const sway=[0,1,1,0][f];
  // tips above the tile wrap to its foot, so stacked rows show no bands
  for(const base of[7,11,15,3])for(let i=0;i<3;i++){const hh=8,cx=2.5+i*5.2+(base%8===3?-2:0)+H(i,v,base)*2.4;
    for(const k of[-2,2,-1,1,0]){const n=hh-Math.abs(k)*1.4+H(k,i*9+v,base)*2.4-1;for(let j=0;j<n;j++){const q=j/n;b.set(ro(cx+k*.7+k*1.5*q*q+(q>.55?sway:0)),base-j&15,at(GR,q<.25?1:q<.55?(k<0?4:3):q<.85?(k<0?5:4):6));}}
    if(H(i,v,base+3)>.8)for(let j=0;j<3;j++)b.set(ro(cx)+sway,base-hh-1+j&15,HO[j?4:5]);}});
const PETAL=[[CR[5],CR[4],HO[4]],[HO[5],HO[4],RU[3]],[PU[6],PU[5],HO[5]],[RU[5],RU[4],HO[5]]];
const flowers=(v,f)=>spr('fl'+v+f,16,16,b=>{for(let i=0;i<5;i++){const x=2+fl(H(i,v,1)*3)+(i%3)*5-(i>2?0:1),y=4+(i>2?7:0)+fl(H(i,v,2)*3),c=PETAL[fl(H(i>>1,v,3)*4)],o=f&&(i&1)?1:0;
    b.r(x,y+5,3,1,PL,60).set(x+1,y+3,GR[1]).set(x+1,y+4,GR[1]).set(x,y+4,GR[4]).set(x+2,y+3,GR[5]);
    b.set(x+1+o,y-1,c[0]).set(x+o,y,c[0]).set(x+2+o,y,c[1]).set(x+1+o,y+1,c[1]).set(x+1+o,y,c[2]);if(H(i,v,4)>.5)b.set(x+o,y+1,c[1]).set(x+2+o,y-1,c[0]);b.set(x+1+o,y+2,GR[2]);}});
const carpetEdge=m=>spr('ce'+m,16,16,b=>{for(let i=0;i<16;i++)[RU[0],HO[3],HO[i%4===0?5:2],RU[0]].forEach((c,k)=>{if(m&1)b.set(i,k,c);if(m&4)b.set(i,15-k,c);if(m&8)b.set(k,i,c);if(m&2)b.set(15-k,i,c);});});
const stairs=(m,v)=>spr('st'+m+v,16,16,b=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=y&3;let i=k===0?5:k===3?1:4-(H(x>>2,y>>2,v+3)<.3?1:0);if(k===1&&H(x,y,v)<.12)i=3;b.set(x,y,mix(ST[i],DI[4],.22));}
  if(m&8)b.r(0,0,1,16,PL).r(1,0,2,16,ST[4]).r(3,0,1,16,ST[1]);if(m&2)b.r(15,0,1,16,PL).r(13,0,2,16,ST[3]).r(12,0,1,16,ST[1]);});
const dockTile=(vert,m,v)=>spr('dk'+(vert?1:0)+m+'_'+v,16,16,b=>{const s=tex('dock').b;for(let y=0;y<16;y++)for(let x=0;x<16;x++)b.set(x,y,vert?s.get(x+v*16,y+v*16):s.get(y+v*16,x+v*16));
  if(m&1)b.r(0,0,16,2,WO[4]).r(0,0,16,1,WO[6]).r(0,2,16,1,WO[0]);if(m&4)b.r(0,12,16,3,WO[2]).r(0,12,16,1,WO[5]).r(0,15,16,1,WO[0]);
  if(m&8)b.r(0,0,1,16,PL).r(1,0,1,16,WO[5]).r(2,0,1,16,WO[3]).r(3,0,1,16,WO[0]);if(m&2)b.r(15,0,1,16,PL).r(14,0,1,16,WO[2]).r(13,0,1,16,WO[4]).r(12,0,1,16,WO[1]);
  if(v&1){if(m&8)b.r(0,6,4,4,WO[4]).r(0,6,4,1,WO[6]).r(0,10,4,1,WO[0]);if(m&2)b.r(12,6,4,4,WO[3]).r(12,6,4,1,WO[5]).r(12,10,4,1,WO[0]);}});
const pier=v=>spr('pier'+v,16,16,b=>{const x=v&1?3:11;b.r(0,0,16,5,0x141226,140).r(x,0,3,8,WO[1]).r(x,0,1,8,WO[3]).r(x-1,8,5,1,TE[5]);});

// ground that ends in the void: nibbled rim, and hanging rock below it
const voidRim=(m,v)=>spr('vr'+m+'_'+v,16,16,b=>{const I=(x,y)=>inside(x,y,m,v,1);for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(I(x,y))b.set(x,y,0x150d19);else if(I(x-1,y)||I(x,y-1))b.set(x,y,CAVE[5]);else if(I(x+1,y)||I(x,y+1))b.set(x,y,CAVE[1]);});
const underside=v=>spr('us'+v,16,16,b=>{for(let x=0;x<16;x++){const n=5+PN(x,v*4,4,12,16)*5*Math.min(1,x/3,(15-x)/3)+H(x>>1,v,13)*3;for(let y=0;y<n;y++)b.set(x,y,at(CAVE,ro(2.6-y/n*2.6+(H(x>>1,y>>1,v)-.5))));}});

/* ---------- tile ---------- */
const TILE_SOLID=new Set(['w','X','K','l','W','B',' ']);
const TOPS={X:'topX',K:'topK',B:'topB',W:'topW'};
const nb=['','','','','','','',''],BIT=[1,2,4,8,16,32,64,128],OX=[0,1,0,-1,1,1,-1,-1],OY=[-1,0,1,0,-1,1,1,-1];
const FAM={',':'.','*':'.'};
function tile(ctx,code,px,py,tx,ty,t=0,get=()=>code){
  const top=TOPS[code],mat=MAT[code],liquid=code==='w'||code==='l';
  if(!top&&!mat&&!liquid&&code!=='S'){ctx.fillStyle=VOID;ctx.fillRect(px,py,16,16);const c=get(tx,ty-1);if(c==='a'||c==='c')ctx.drawImage(underside(fl(H(tx,ty,77)*4)),px,py);return;}
  for(let i=0;i<8;i++){const c=get(tx+OX[i],ty+OY[i])||' ';nb[i]=FAM[c]||c;}
  const sx=(tx&15)*16,sy=(ty&15)*16,h=H(tx,ty,77),v=fl(h*4);
  if(top){
    if(!WALLS[nb[2]]){ // front face
      ctx.drawImage(tex('face'+code).c,sx,0,16,16,px,py,16,16);
      ctx.drawImage(faceEdge(code,(WALLS[nb[3]]?(WALLS[nb[6]]?4:0):1)|(WALLS[nb[1]]?(WALLS[nb[5]]?8:0):2)),px,py);
      if(code==='K'&&nb.includes('n'))ctx.drawImage(snowLip(v),px,py);
      if(!WALLS[nb[0]])ctx.drawImage(rim(code,1),px,py);
    }else{
      ctx.drawImage(tex(top).c,sx,sy,16,16,px,py,16,16);
      const m=(WALLS[nb[0]]?0:1)|(WALLS[nb[1]]?0:2)|(WALLS[nb[3]]?0:8);if(m)ctx.drawImage(rim(code,m),px,py);
    }
    return;
  }
  if(code==='l')ctx.drawImage(lavaFrames()[fl(t/360)&3],sx&127,sy&127,16,16,px,py,16,16);
  else if(code==='w'){const f=fl(t/280)&3;ctx.drawImage(waterFrames()[f],sx,sy,16,16,px,py,16,16);
    let soft=0,hard=0;for(let i=0;i<8;i++){const c=nb[i];if(c==='w'||c===' ')continue;if(SPILL[c])soft|=BIT[i];else if(c!=='d')hard|=BIT[i];}
    if(hard&15)ctx.drawImage(shore(hard&15,v,f,0),px,py);if(soft)ctx.drawImage(shore(soft,v,f,3),px,py);
    if(nb[0]==='d')ctx.drawImage(pier(v),px,py);
  }else if(code==='d'){const land=c=>c!=='w'&&c!==' ',run=(dx,dy)=>{let n=0;for(const s of[-1,1])for(let k=1;k<7&&get(tx+dx*k*s,ty+dy*k*s)==='d';k++)n++;return n;},vert=run(0,1)>run(1,0);
    ctx.drawImage(dockTile(vert,(land(nb[0])?0:1)|(land(nb[1])?0:2)|(land(nb[2])?0:4)|(land(nb[3])?0:8),v),px,py);
  }else if(code==='S')ctx.drawImage(stairs((nb[1]==='S'?0:2)|(nb[3]==='S'?0:8),v),px,py);
  else{
    ctx.drawImage(tex(mat).c,sx,sy,16,16,px,py,16,16);
    if(code==='r'){let m=0;for(let i=0;i<4;i++)if(nb[i]!=='r'&&nb[i]!=='S')m|=BIT[i];if(m)ctx.drawImage(carpetEdge(m),px,py);}
  }
  let any=0,last=RANK[FAM[code]||code];
  while(last!==undefined){ // lowest spilling neighbour first
    let best=99,bc='',m=0;for(let i=0;i<8;i++){const c=nb[i];if(SPILL[c]&&RANK[c]>last&&RANK[c]<best){best=RANK[c];bc=c;}}
    if(!bc)break;for(let i=0;i<8;i++)if(nb[i]===bc)m|=BIT[i];
    ctx.drawImage(fringe(MAT[bc],m,v),px,py);any|=m;last=best;}
  if(code==='a'||code==='c'){let m=0;for(let i=0;i<8;i++)if(nb[i]===' '&&i!==2)m|=BIT[i];if(m)ctx.drawImage(voidRim(m,v),px,py);}
  if(code===',')ctx.drawImage(tallGrass(v,fl(t/420+tx*.7+ty*.3)&3),px,py);
  else if(code==='*')ctx.drawImage(flowers(v,fl(t/650+h*8)&1),px,py);
  else{const D=DECO[mat];if(D&&!(any&15)){const q=H(tx,ty,99),den=code==='.'?.2:.13;if(q<den)ctx.drawImage(deco(mat,fl(q/den*D.length)),px,py);}}
  const ws=(nb[0]!==' '&&WALLS[nb[0]]?1:0)|(nb[3]!==' '&&WALLS[nb[3]]?2:0)|(nb[7]!==' '&&WALLS[nb[7]]?4:0);if(ws)ctx.drawImage(wallShade(ws),px,py);
}

/* ---------- farm: plots, crops, chest ---------- */
const plotSpr=wet=>spr('plot'+wet,16,16,b=>{const R=wet?rp('231a2b 33242f 422d36 543a40 5f6470'):[SO[0],SO[1],SO[2],SO[4],SO[5]];
  for(let y=1;y<15;y++)for(let x=1;x<15;x++){if((x===1||x===14)&&(y===1||y===14))continue;const k=(y+(H(x,y>>2,3)<.2?1:0))%5;b.set(x,y,at(R,[0,3,2,2,1][k]+(H(x,y,5)<.12?1:0)));}
  for(let x=2;x<14;x++)b.set(x,0,SO[4],150).set(x,15,PL,110);if(wet)for(const[x,y]of[[3,2],[9,7],[5,12],[12,11],[11,2]])b.r(x,y,2,1,TE[5]);});
function plot(ctx,px,py,s){if(s&&s.tilled)ctx.drawImage(plotSpr(s.watered?1:0),px,py);}
const LEAF=rp('2c3a35 3f5539 5a733c 7d9145 aeb055');
const lf=(b,x0,y0,x1,y1)=>{b.l(x0,y0+1,x1,y1+1,LEAF[1]).l(x0,y0,x1,y1,LEAF[3]).set(x1,y1,LEAF[4]);};
const CROP={
 emberroot(b,s){if(s===1){lf(b,8,18,5,14);lf(b,8,18,11,14);b.set(8,17,LEAF[2]);}
  if(s===2){lf(b,8,18,3,14);lf(b,8,18,13,14);lf(b,8,17,6,10);lf(b,8,17,11,11);b.r(7,18,3,1,RU[3]);}
  if(s===3){lf(b,8,14,2,9);lf(b,8,14,14,9);lf(b,8,13,5,5);lf(b,8,13,11,5);lf(b,8,13,8,4);b.e(8,16,4,3.4,(u,v)=>at(RU,3.6-u*1.3-v*1.7)).set(6,15,RU[6]).set(7,14,RU[6]).l(5,17,8,18,RU[1]).set(11,17,RU[1]).set(8,20,RU[2]);}},
 gourd(b,s){if(s===1){lf(b,8,18,4,15);lf(b,8,18,11,14);lf(b,8,18,8,13);}
  if(s===2){b.l(3,18,13,16,LEAF[2]);for(const[x,y]of[[3,15],[7,13],[11,14],[13,17],[6,18]])b.r(x-1,y,4,2,LEAF[2]).r(x-1,y-1,3,1,LEAF[3]).set(x-1,y,LEAF[4]).r(x,y+2,2,1,LEAF[0]);b.r(9,17,2,2,HO[4]).set(9,17,HO[5]);}
  if(s===3){b.l(2,18,5,12,LEAF[2]).r(1,14,4,2,LEAF[2]).r(1,13,3,1,LEAF[3]).r(12,18,4,2,LEAF[2]).r(12,17,3,1,LEAF[3]);b.e(8.5,14.5,6,5,(u,v,x)=>at(HO,3.4-u*1.2-v*1.6-(mod(x-8,3)===0?1.2:0))).r(8,8,2,2,WO[3]).set(10,7,WO[4]).set(5,12,HO[6]).set(6,11,HO[5]);}},
 moonberry(b,s){if(s===1){lf(b,8,18,6,13);lf(b,8,18,10,14);}
  if(s>=2){const n=s===2?1:0;b.r(8,10+n*3,1,9-n*3,WO[2]);for(const[x,y]of[[5,14],[11,14],[8,11],[4,17],[12,17],[8,16]].concat(s===3?[[6,8],[10,8],[8,6]]:[]))b.e(x,y+n,2.6,2.1,(u,v)=>at(LEAF,2.2-u-v*1.4));
   if(s===3)for(const[x,y]of[[4,13],[9,9],[12,13],[7,16],[6,7],[11,17]])b.r(x,y,2,2,PU[5]).set(x,y,TE[6]).set(x+1,y+1,PU[4]);}},
};
const cropSpr=(id,s)=>spr('crop'+id+s,17,24,b=>{if(!s){for(const[x,y]of[[4,12],[9,10],[7,17],[12,16]])b.r(x,y,2,1,CR[4]).set(x+1,y+1,CR[1]).set(x,y+1,SO[0]);return;}CROP[id](b,s);b.out();b.shadow(9,20,6,2.4,80);});
function crop(ctx,id,stage,px,py,t=0){const s=clamp(stage|0,0,3);ctx.drawImage(cropSpr(CROP[id]?id:'emberroot',s),px,py-7);
  if(s===3){const k=(t/140|0)%14;if(k<4){const x=px+4+[0,2,7,5][(t/1960|0)&3],y=py-1;ctx.fillStyle=css(HO[6]);ctx.fillRect(x,y,1,1);if(k===1||k===2){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);}}}}
const chestSpr=o=>spr('chest'+o,20,26,b=>{b.ox=2;b.oy=10; // lid folds up when open
  b.r(1,6,14,9,WO[3]).r(1,6,14,1,WO[5]).r(1,10,14,1,WO[2]).r(1,14,14,1,WO[1]);for(const x of[3,11])b.r(x,6,2,9,HO[2]).r(x,6,1,9,HO[4]);
  if(o){b.r(1,5,14,3,PU[1]).r(2,6,12,2,PU[0]).r(3,7,10,1,HO[3]).set(5,6,HO[5]).set(9,6,HO[6]).set(11,7,HO[5]);b.r(1,-4,14,8,WO[2]).r(2,-3,12,6,WO[1]).r(1,-4,14,1,WO[5]).r(3,-4,2,8,HO[3]).r(11,-4,2,8,HO[2]);}
  else{b.r(3,1,10,1,WO[6]).r(2,2,12,1,WO[5]).r(1,3,14,3,WO[4]).r(9,3,6,3,WO[3]).r(1,4,14,1,WO[2]).r(1,5,14,1,WO[5]).r(1,6,14,1,WO[1]);for(const x of[3,11])b.r(x,2,2,4,HO[3]).r(x,2,1,4,HO[5]);b.r(7,5,3,4,HO[4]).r(7,5,1,4,HO[6]).r(8,7,1,2,PL);}
  b.out();b.shadow(10,15,8,2);});
function chest(ctx,px,py,open){ctx.drawImage(chestSpr(open?1:0),px-2,py-10);}

/* ---------- light, fire, smoke ---------- */
const glowSpr=(r,c)=>spr('glow'+r+'_'+c,r*2,r*2,b=>{for(let y=0;y<r*2;y++)for(let x=0;x<r*2;x++){const d=Math.hypot(x+.5-r,y+.5-r)/r;if(d<1){const k=fl((1-d)*(1-d)*5+dit(x,y)*.35)/5;if(k>0)b.set(x,y,c,ro(k*150));}}});
const glow=(ctx,x,y,r,c,a=1)=>{ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a,0,1);ctx.drawImage(glowSpr(r,c),ro(x-r),ro(y-r));ctx.restore();};
const G_HON=0xe08a34,G_EMB=0xd05020,G_TEAL=0x3f9a90,G_PLUM=0x7a4a9a;
const flick=(t,s=0)=>.78+.12*sin(t/130+s)+.1*sin(t/57+s*2.7);
const flameSpr=(w,h,f,cold)=>spr('fl_'+w+'_'+h+'_'+f+cold,w+4,h+2,b=>{const cx=(w+3)/2,R=cold?[TE[3],TE[4],TE[5],TE[6],0xeefaea,0xffffff]:FI,a=f/6*Math.PI*2;
  for(let j=0;j<h;j++){const q=j/h,hw=(w/2)*Math.pow(1-q,.75)*(q<.18?.75+q*1.4:1)+sin(j*.9-a*2)*.5,mid=cx+sin(j*.42-a)*q*2.2;
    for(let x=0;x<w+4;x++){const d=Math.abs(x-mid)/Math.max(hw,.01);if(d<=1)b.set(x,h-j,at(R,(1-d)*2.6+(1-q)*2.1));}}});
const fire=(ctx,x,y,w,h,t,s=0,cold=0)=>{ctx.drawImage(flameSpr(w,h,((t/95+s*2)|0)%6,cold),ro(x-w/2-2),y-h-1);
  for(let i=0;i<3;i++){const k=((t/1100+i*.37+s*.21)%1);ctx.fillStyle=css(cold?TE[6]:k<.5?FI[4]:FI[2],1-k);ctx.fillRect(ro(x+sin(k*7+i*2+s)*w*.45),ro(y-h*.6-k*h*1.1),1,1);}};
const puff=r=>spr('puff'+r,r*2+2,r*2+2,b=>{b.e(r+.5,r+.5,r,r,(u,v)=>mix(PU[5],CR[5],clamp(.6-u*.3-v*.45,0,1)));});
const smoke=(ctx,x,y,t,s=0)=>{ctx.save();for(let i=0;i<5;i++){const k=(t/4200+i/5+s)%1,r=2+fl(k*4);ctx.globalAlpha=.55*(1-k)*Math.min(1,k*6);ctx.drawImage(puff(r),ro(x+k*13+sin(k*6+i)*2-r),ro(y-k*30-r));}ctx.restore();};

/* ---------- prop painting helpers ---------- */
Buf.prototype.sq=function(x,y,w,h,al=80){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=this.ix(x+i,y+j);if(k>=0&&!this.a[k]){this.d[k]=0x24142c;this.a[k]=al;}}return this;};
const L_OAK=rp('29313a 364738 4c6039 6a7c3e 8f9647 b9ad55 e0c968'),L_BIRCH=rp('6a3b2a 95592b bd8232 d9a63f ecc55a f8e08c fff4c4'),L_AMB=rp('4b2a2b 743f2b a0602e c4853a dba94c edcb70 f9e7a4');
// leafy mass: overlapping lit clumps on every blob, upper clumps hang over lower ones
const canopy=(b,blobs,R0,seed,turn)=>{blobs.forEach(([cx,cy,rx,ry,R1=R0],n)=>{let R=R1;
  b.e(cx,cy+1,rx-.5,ry-.5,(u,v)=>at(R,v>.35?0:1));const st=[];
  for(let y=cy-ry;y<cy+ry;y+=2.6)for(let x=cx-rx;x<cx+rx;x+=3.3){const s=H(fl(x*3),fl(y*3),seed+n),u=(x+(s-.5)*2.4-cx)/rx,v=(y+(H(fl(x*5),fl(y),seed)-.5)*2-cy)/ry;if(u*u+v*v<1.02)st.push([u,v,s]);}
  st.sort((p,q)=>q[1]-p[1]);
  for(const[u,v,s]of st){const x=ro(cx+u*rx)-2,y=ro(cy+v*ry)-2,i=clamp(ro(2.55-u*1.2-v*1.8+(s-.5)*1.5),1,5),w=s<.3?3:4;R=turn&&PN(x+128,y+128,16,seed)+s*.3>.86?turn:R1;
    b.r(x+1,y+3,w-1,1,at(R,i-1)).r(x,y+1,w+1,2,at(R,i)).r(x+1,y,w-1,1,at(R,i+(s>.35?1:0))).set(x,y+1,at(R,i+1)).set(x+w,y+2,at(R,i-1));}
 });};
const trunk=(b,cx,y0,w,h,R,flare=2,seed=1)=>{for(let j=0;j<h;j++){const q=j/h,f=q>.7?(q-.7)/.3*flare:q<.15?(.15-q)*8:0,hw=w/2+f;for(let x=Math.ceil(cx-hw);x<cx+hw;x++){const u=(x-cx)/hw,g=PN(x*3,j,8,seed,64);b.set(x,y0+j,at(R,2.6-u*1.5+(g-.5)*2.4-(q<.3?1:0)));}}};
const BARK=rp('35202e 4c3039 674539 855c43 a67a52 c79c68');
// faceted stone lump sitting on y=by
const lump=(b,cx,by,w,h,R,seed,moss)=>{for(let y=by-h;y<=by;y++)for(let x=ro(cx-w/2);x<=cx+w/2;x++){const u=(x-cx)/(w/2),v=(y-by+h*.42)/(h*.58),d=Math.abs(u)**2.5+(v<0?Math.abs(v)**2.2:(v*.8)**4);if(d>1-(H(fl(x/3),fl(y/3),seed)-.5)*.16)continue;
    const f=voro(x+64,y*1.2+64,8,seed),id=f.id,e=f.e;let i=2.7-u*1.1-v*1.5+(id-.5)*1.7;if(e<1)i-=1.2;b.set(x,y,moss&&v<-.1+(H(fl(x/2),1,seed)-.5)*.7&&u<.75&&PN(x,y,8,seed,64)>.3?at(GR,3.2-u*1.1-v*1.9+(H(x,y,seed)-.5)*1.7):at(R,ro(i)));}};
const stoneWall=(b,x,y,w,h,R,seed,bw=9,bh=5)=>{for(let j=0;j<h;j++){const row=fl(j/bh),k=j%bh;for(let i=0;i<w;i++){const xx=i+fl(H(row,1,seed)*bw)+100*bw,id=fl(xx/bw),m=xx%bw,g=H(id,row,seed);
    let c=k===bh-1||m===bw-1?at(R,1):at(R,ro(2.4+g*1.5+(k===0||m===0?.8:0)-(j<5?1.2:0)-(i>w-5?.7:0)));b.set(x+i,y+j,c);}}};
const plaster=(b,x,y,w,h,seed)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)b.set(x+i,y+j,j<2?CR[0]:j<5?CR[1]:at(CR,ro(2.7+(PN(i,j,8,seed)-.5)*1.7-(i>w-6?.7:0))));};
const beam=(b,x,y,w,h)=>{b.r(x,y,w,h,WO[2]);if(w>h)b.r(x,y,w,1,WO[4]).r(x,y+h-1,w,1,WO[1]);else b.r(x,y,1,h,WO[4]).r(x+w-1,y,1,h,WO[1]);};
const timber=(b,x,y,w,h,posts,seed)=>{plaster(b,x,y,w,h,seed);for(const p of posts)beam(b,x+p,y,3,h);beam(b,x,y+h-9,w,2);stoneWall(b,x,y+h-6,w,6,ST,seed,7,3);};
// shingled slope; li/ri = inset of the left/right edge at the top
const shingles=(b,x,y,w,h,R,li,ri,seed,sw=6,sh=5)=>{for(let j=0;j<h;j++){const q=1-j/h,x0=x+ro(li*q),x1=x+w-ro(ri*q),row=fl(j/sh),k=j%sh;for(let i=x0;i<x1;i++){const xx=i+600+(row&1?sw>>1:0),id=fl(xx/sw),m=xx%sw,g=H(id,row,seed);
    let c=3.1+(g-.5)*1.7-(i-x)/w*.9-j/h*.7+(k===sh-2?.7:0)-(k===0?1:0);if(g>.93)c-=1;if(m===0)c-=1.2;if(k===sh-1)c=m===0||m===sw-1?.2:.9;b.set(i,y+j,at(R,ro(c)));}}
  const a=x+li,z=x+w-ri;for(let i=a;i<z;i++)b.set(i,y,at(R,5)).set(i,y+1,at(R,fl((i-a)/5)%2?4:3)).set(i,y+2,at(R,1));
  b.r(x,y+h,w,1,WO[4]).r(x,y+h+1,w,1,WO[1]);};
const glass=(b,x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)b.set(x+i,y+j,at(HO,ro(5.1-Math.abs(i-w/2+.5)/w*2.6-Math.abs(j-h*.62)/h*2)));};
const win=(b,x,y,w,h,o={})=>{if(o.shut!==undefined)for(const s of[x-5,x+w+1])for(let j=-1;j<=h;j++)b.r(s,y+j,4,1,j%3===0?at(o.shut,1):at(o.shut,3)).set(s,y+j,at(o.shut,j%3?4:2));
  b.r(x-1,y-1,w+2,h+2,WO[1]);glass(b,x,y,w,h);b.r(x+(w>>1),y,1,h,WO[2]);if(h>7)b.r(x,y+(h>>1)-1,w,1,WO[2]);b.r(x-2,y-2,w+4,1,WO[4]).r(x-2,y+h,w+4,1,WO[5]).r(x-2,y+h+1,w+4,1,WO[1]);
  if(o.box)for(let i=-2;i<w+2;i++){b.set(x+i,y+h+2,WO[3]).set(x+i,y+h+3,WO[1]);const g=H(i,x,5);b.set(x+i,y+h+1,at(GR,2+g*4));if(g>.35)b.set(x+i,y+h-(g>.6?1:0),g>.8?CR[5]:g>.55?RU[4]:PU[5]);}};
const door=(b,x,h=24,R=WO,w=16)=>{for(let j=0;j<h;j++){const ins=j<4?[4,2,1,1][j]:0;for(let i=ins;i<w-ins;i++){const fr=i<ins+2||i>=w-ins-2||j<2;b.set(x+i,j-h,fr?(i<w/2?WO[5]:WO[3]):j<4?WO[0]:at(R,(i-2)%3===2?1:3+(H((i-2)/3|0,1,x)>.5?1:0)-(j<6?1:0)-(i>w-5?1:0)));}}
  b.r(x+3,-h+8,4,1,ST[4]).r(x+3,-7,4,1,ST[4]).r(x+w-5,-11,1,2,HO[5]).set(x+w-5,-9,HO[2]);b.r(x,-1,w,2,ST[4]).r(x,-1,w,1,ST[6]).r(x,1,w,1,ST[2]);};
const gable=(b,cx,y,w,h,R,face)=>{for(let j=0;j<h;j++){const hw=w/2*(j+1)/h;for(let i=ro(-hw);i<hw;i++){const e=hw-Math.abs(i);b.set(cx+i,y+j,e<2?(i<0?at(R,5):at(R,3)):e<4?(i<0?at(R,3+(j&1)):at(R,1+(j&1))):e<5?PL:face(i,j));}}};
const chimney=(b,x,y,w,h,seed)=>{stoneWall(b,x,y+3,w,h-3,ST,seed,5,4);b.r(x-1,y,w+2,3,ST[4]).r(x-1,y,w+2,1,ST[6]).r(x-1,y+2,w+2,1,ST[1]).r(x+2,y,w-4,1,PL);};
const lantern=(b,x,y)=>{b.r(x,y,1,2,ST[1]).r(x-1,y+2,3,1,ST[2]).r(x-1,y+3,3,3,HO[4]).set(x,y+4,HO[6]).r(x-1,y+6,3,1,ST[2]);};
const ivy=(b,x,y,w,h,seed)=>{for(let i=0;i<w*h/1.3;i++){const u=H(i,1,seed),v=H(i,2,seed),X=fl(x+u*w),Y=fl(y+v*h*(1-u*.5)),g=H(i,3,seed);if(b.get(X,Y)<0||b.get(X+1,Y+1)<0||b.get(X-1,Y)<0)continue;b.set(X,Y+1,GR[0]).set(X+1,Y,at(GR,1+g*3)).set(X,Y,at(GR,2+g*4));if(g>.93)b.set(X,Y,RU[4]);}};
const board=(b,x,y,w,h)=>{b.r(x,y,w,h,WO[4]).r(x,y,w,1,WO[6]).r(x,y+h-1,w,1,WO[2]).r(x+w-1,y,1,h,WO[2]);};
const metal=rp('2a1a2e 3d3548 5a5468 837d8c b4acb0 e3dccf');

/* ---------- props ---------- */
const PROPS={};
'oak 1 1,maple 1 1,pine 1 1,birch 1 1,deadtree 1 1,snowpine 1 1,giantoak 3 2,bush 1 1,stump 1 1,log 2 1,rock 1 1,boulder 2 1,mushroom 1 1 ~,fern 1 1 ~,reeds 1 1 ~,lamp 1 1,fence_h 1 1,fence_v 1 1,well 2 2,cottage 5 3,house 5 3,shop 6 3,inn 7 3,smithy 6 3,chapel 5 3,mine_mouth 3 2,citadel_gate 5 3,shrine 3 2,stall 3 1,cart 2 1,hay 1 1,scarecrow 1 1,barrel 1 1,crate 1 1,pot 1 1,signpost 1 1,campfire 1 1,boat 2 1,anvil 1 1,forge 2 1,table 2 1,chair 1 1 ~,bed 1 2,bookshelf 2 1,fireplace 2 1,counter 1 1,rug 3 2 ~,plant 1 1,stove 1 1,shelf 2 1,banner 1 1 ~,throne 1 1,pillar 1 1,brazier 1 1,crystal 1 1,stalagmite 1 1,minecart 1 1,statue 1 1,window 1 1 ~,candle 1 1,windmill 5 4,telescope 3 2,millstone 2 2,shipwheel 1 1,ciderpress 2 2,sign_crooked 1 1,grave 1 1,letters 1 1'
 .split(',').forEach(s=>{const[id,w,h,p]=s.split(' ');PROPS[id]={w:+w,h:+h,solid:p!=='~'};});
// id: [left margin, height above base, right margin, below base, paint, swaying top paint, sway px]; paint coords: x from footprint left, y negative = up from base
const pineTiers=(b,cx,top,bot,hw,R,snow)=>{const n=5;for(let k=n-1;k>=0;k--){const y0=top+(bot-top)*k/n*.86-(k?5:0),y1=top+(bot-top)*(k+1)/n,W=hw*(.3+.7*(k+1)/n);b.part(p=>{
  for(let y=ro(y0);y<=y1+3;y++)for(let x=-W;x<=W;x++){const v=(y-y0)/(y1-y0),u=x/W,X=fl(cx+x),lim=1-Math.abs(mod(X+k*2,5)-2)*.09+Math.abs(u)*.16;if(v>lim||Math.abs(u)>v*.95+.08)continue;
    const g=H(X,y>>1,k+9);let i=.7+v*2.5-u*1.15+(g-.5)*1.5-(mod(X+k*2,5)===4?.8:0);let c=at(R,ro(i));if(snow&&v>.28&&PN(X,y*1.6,4,k,64)+v*.25-u*.12>.52&&v<lim-.1)c=at(SN,ro(3.6-u*1.4+(g-.5)*1.6));p.set(X,y,c);}},R[0]);}b.out();};
const ART={
 oak:[18,62,18,4,b=>{trunk(b,8,-24,8,24,BARK,3,2);b.r(4,-4,2,1,GR[4]);b.out();b.shadow(11,-2,20,6);},b=>{canopy(b,[[-3,-26,12,9],[20,-27,12,9],[8,-23,13,8],[-4,-38,12,10],[20,-39,12,10],[8,-34,14,11],[8,-49,13,10]],L_OAK,3);b.out();},1.6],
 maple:[18,62,18,4,b=>{trunk(b,8,-24,7,24,BARK,3,4);b.out();b.shadow(11,-2,19,6);},b=>{canopy(b,[[0,-24,11,8],[18,-25,11,8],[-4,-35,12,9],[20,-36,12,9],[8,-31,14,10],[1,-46,11,9],[15,-47,11,9],[8,-53,9,7]],RU,8);b.out();},1.6],
 birch:[14,64,14,4,b=>{for(let y=-30;y<0;y++)for(let x=5;x<11;x++)b.set(x,y,x===5?CR[5]:x>8?CR[2]:CR[4]);for(const[x,y,w]of[[5,-7,3],[8,-12,3],[5,-17,2],[7,-22,4],[5,-3,2]])b.r(x,y,w,1,PU[2]);b.r(4,-2,1,2,CR[3]).r(11,-2,1,2,CR[1]).out();b.shadow(11,-2,15,5);},b=>{canopy(b,[[1,-28,9,7],[16,-30,9,8],[8,-26,9,6],[0,-41,9,9],[17,-43,9,9],[8,-38,11,9],[8,-54,9,8]],L_BIRCH,11);b.out();},1.9],
 pine:[14,64,14,4,b=>{trunk(b,8,-12,6,12,BARK,2,5);b.out();b.shadow(11,-2,16,5);},b=>pineTiers(b,8,-61,-9,18,PI),1.2],
 snowpine:[14,64,14,4,b=>{trunk(b,8,-12,6,12,BARK,2,5);b.r(2,-2,5,2,SN[5]).out();b.shadow(11,-2,16,5);},b=>pineTiers(b,8,-61,-9,18,PI,true),1],
 deadtree:[14,50,14,4,b=>{const R=rp('35283b 51414e 74606a 978288 bba9a4');trunk(b,8,-26,7,26,R,3,6);const br=(x0,y0,x1,y1,w)=>{for(let i=0;i<w;i++)b.l(x0+i,y0,x1+(i?0:0),y1,at(R,3-i));};
  br(6,-24,-3,-36,3);br(-1,-33,-9,-35,2);br(-3,-36,-4,-45,2);br(9,-24,16,-38,3);br(14,-33,24,-37,2);br(16,-38,14,-46,2);br(20,-36,23,-43,1);br(-6,-35,-10,-41,1);br(8,-26,9,-40,2);b.e(8,-14,1.6,2.4,PL).out();b.shadow(11,-2,15,4);}],
 giantoak:[22,112,22,6,b=>{for(let y=-52;y<0;y++){const q=(y+52)/52,hw=13+(q>.6?(q-.6)*(q-.6)*70:0)+(q<.3?(.3-q)*18:0);for(let x=ro(24-hw);x<24+hw;x++){const u=(x-24)/hw;b.set(x,y,at(BARK,ro(2.7-u*1.6+(PN(x*3+y*.4,y,8,31)-.5)*3-(q<.35?1:0))));}}
  b.e(24,-9,7,11,(u,v)=>v>.2?0x1b1022:PL).r(18,-9,13,9,0x1b1022).l(17,-14,20,-20,BARK[5]).l(20,-20,26,-21,BARK[4]).l(26,-21,31,-15,BARK[1]);b.r(22,-3,5,1,HO[1]).set(24,-6,HO[3]);
  for(const x of[5,9,38,43])b.r(x,-3,4,2,GR[4]).r(x,-4,3,1,GR[6]);b.m(36,-24,['.rrr.','rcrrr','.www.'],{r:RU[3],c:CR[5],w:CR[2]}).m(39,-19,['.rr.','rrrc','.ww.'],{r:RU[4],c:CR[5],w:CR[2]}).out();b.shadow(28,-2,44,8);},
  b=>{canopy(b,[[-6,-48,15,11],[54,-49,15,11],[12,-43,16,10],[37,-43,16,10],[-5,-66,16,14],[53,-67,16,14],[24,-52,20,14],[10,-68,17,13],[39,-69,17,13],[4,-84,16,12],[44,-85,16,12],[24,-80,19,15],[24,-97,17,12]],L_OAK,21,L_AMB);for(const[x,l]of[[-10,12],[58,10],[8,9],[40,11]])for(let i=0;i<l;i++)b.set(x+(i>>2&1),-38+i,at(GR,2+(i%3)));b.out();},1.4],
 bush:[4,20,5,4,b=>{canopy(b,[[3,-7,6,6],[14,-7,6,6],[8,-10,8,7]],rp('2a3a36 385238 537040 749046 9faa50 c9bd60 e6d67e'),41);for(const[x,y]of[[2,-9],[8,-12],[13,-8],[6,-5],[11,-4]])b.r(x,y,2,2,RU[4]).set(x,y,RU[6]);b.out();b.shadow(10,-1,11,3);}],
 stump:[3,14,4,4,b=>{trunk(b,8,-9,11,9,BARK,2.4,8);b.e(8,-9,6,3.4,(u,v)=>at(WO,6-ro(Math.hypot(u,v)*2.6)%3)).set(8,-9,WO[2]).l(9,-9,12,-8,WO[2]).r(2,-5,3,2,GR[5]).r(2,-3,2,1,GR[2]).out();b.shadow(10,-1,10,3);}],
 log:[2,16,4,4,b=>{for(let y=-12;y<-1;y++)for(let x=3;x<29;x++){const v=(y+6.5)/5.5;b.set(x,y,at(BARK,ro(2.6-v*1.9+(PN(x,y*4,8,9)-.5)*2)));}b.e(28,-6.5,3.5,5.5,(u,v)=>at(WO,6-ro(Math.hypot(u,v)*3)%3)).set(28,-7,WO[2]);canopy(b,[[9,-11,6,2.4],[18,-12,4,2]],GR.slice(1),5);b.m(12,-16,['.rr.','rcrr','.ww.'],{r:RU[4],c:CR[5],w:CR[3]}).out();b.shadow(17,-1,16,3);}],
 rock:[2,15,4,3,b=>{lump(b,8,-1,14,12,ST,6);b.out();b.shadow(10,-1,9,2.6);}],
 boulder:[3,30,5,4,b=>{lump(b,24,-1,15,13,ST,9);b.part(p=>lump(p,13,-1,26,25,ST,8,true));b.out();b.shadow(18,-1,19,4);}],
 mushroom:[1,15,2,2,b=>{const cap=(x,y,r)=>{b.r(x-1,y,3,5,CR[3]).r(x-1,y,1,5,CR[5]).r(x+1,y,1,5,CR[1]);b.e(x,y,r,r*.8,(u,v)=>v>.25?RU[1]:at(RU,ro(3.4-u*1.2-v*1.6))).set(x-1,y-2,CR[5]).set(x+2,y-1,CR[4]).set(x-r+1,y,CR[4]);};cap(11,-6,3);cap(5,-7,4);cap(8,-3,2.4);b.out();b.shadow(9,-1,7,2);}],
 fern:[3,15,3,2,b=>{for(const[a,n]of[[-2.9,8],[-.25,8],[-2.4,10],[-.75,10],[-1.95,10],[-1.2,10],[-1.57,9]]){let x=8,y=-1;for(let i=0;i<n;i++){const d=a+(a<-1.57?-1:1)*i*.09;x+=Math.cos(d);y+=sin(d);b.set(x,y,LEAF[3]);if(i>1&&i%2)b.set(x-1,y+1,LEAF[2]).set(x+1,y+1,LEAF[2]).set(x,y-1,LEAF[4]);}}b.out(0x2c3a35);b.shadow(9,-1,8,2);},null],
 reeds:[2,30,2,2,b=>b.e(8,-1,8,2,TE[2]).r(3,-1,4,1,TE[4]),b=>{for(const[x,h,c]of[[1,17,0],[3,22,1],[6,14,0],[8,26,1],[10,18,0],[12,22,1],[14,13,0]]){for(let j=0;j<h;j++)b.set(x+(j>h*.7?(x<8?-1:1):0),-j,at(GR,j<4?1:3+(j>h*.6?2:0)));if(c)b.r(x+(x<8?-1:1),-h-3,2,6,RU[1]).r(x+(x<8?-1:1),-h-3,1,6,WO[4]).set(x+(x<8?-1:1),-h-5,WO[4]).set(x+(x<8?-1:1),-h-4,WO[4]);}b.out(0x2a3a38);},1.3],
 lamp:[3,42,4,3,b=>{b.r(4,-3,9,3,ST[2]).r(4,-3,8,1,ST[5]).r(6,-5,5,2,ST[3]).r(7,-28,3,23,metal[2]).r(7,-28,1,23,metal[4]).r(6,-17,5,1,metal[3]).r(5,-30,7,2,metal[2]).r(5,-30,7,1,metal[4]);b.r(4,-38,9,8,PU[1]).r(5,-37,7,7,HO[1]).r(8,-37,1,7,PU[1]).r(3,-39,11,1,metal[3]).r(4,-40,9,1,metal[2]).r(6,-41,5,1,metal[3]).out();b.shadow(11,-1,8,2.4);}],
 fence_h:[0,18,0,2,b=>{for(const y of[-12,-6])b.r(0,y,16,3,WO[4]).r(0,y,16,1,WO[6]).r(0,y+2,16,1,WO[2]).r(0,y+3,16,1,PL).r(0,y-1,16,1,PL);b.part(p=>p.r(6,-15,4,15,WO[3]).r(6,-15,1,15,WO[5]).r(9,-15,1,15,WO[2]).r(7,-16,2,1,WO[5]));b.sq(0,0,16,1);}],
 fence_v:[0,20,3,2,b=>{b.r(5,-18,1,18,PL).r(6,-18,2,18,WO[4]).r(8,-18,2,18,WO[2]).r(10,-18,1,18,PL);b.part(p=>p.r(5,-11,6,10,WO[3]).r(5,-11,1,10,WO[5]).r(10,-11,1,10,WO[2]).r(5,-12,6,2,WO[6]));b.sq(12,-13,3,13);}],
 well:[3,50,5,4,b=>{stoneWall(b,1,-15,30,15,ST,51,7,4);for(let x=1;x<31;x++)for(let y=-15;y<0;y++)if(y>-6+5*Math.sqrt(1-((x-15.5)/15)**2))b.set(x,y,0,0);b.sh(20,-15,11,15,(c,i)=>mix(c,PL,i/22));b.e(16,-14,15,6,(u,v)=>at(ST,ro(4.7-u))).e(16,-14,11,4,(u,v)=>v<-.1?PU[1]:TE[2]).r(12,-13,5,1,TE[5]);
  b.part(p=>{beam(p,3,-40,3,28);beam(p,26,-40,3,28);p.r(5,-30,22,2,WO[3]).r(5,-30,22,1,WO[5]).r(16,-29,1,9,CR[3]);});b.part(p=>p.r(13,-21,7,6,WO[4]).r(13,-21,7,1,TE[4]).r(13,-19,7,1,metal[3]).r(18,-20,2,5,WO[2]));b.part(p=>shingles(p,-2,-48,36,13,RU,7,7,52,5,4));b.shadow(19,-1,18,4);}],
 barrel:[1,20,3,3,b=>{for(let y=-16;y<0;y++){const q=(y+8)/8,hw=6.6-q*q*1.2;for(let x=ro(8-hw);x<8+hw;x++)b.set(x,y,at(WO,ro(3.7-(x-8)/hw*1.5-(mod(x,3)===0?1:0))));}for(const y of[-13,-5])b.r(2,y,12,2,metal[2]).r(2,y,6,1,metal[4]);b.e(8,-16,5.6,2.4,WO[5]).e(8,-16,4,1.4,WO[2]).out();b.shadow(10,-1,8,2.4);}],
 crate:[1,18,3,2,b=>{b.r(1,-16,14,4,WO[5]).r(1,-16,14,1,WO[6]).r(1,-12,14,12,WO[3]);for(let y=-9;y<-1;y+=3)b.r(3,y,10,1,WO[1]);b.l(3,-10,12,-2,WO[5]).l(3,-9,12,-1,WO[2]);b.r(1,-12,2,12,WO[4]).r(13,-12,2,12,WO[2]).r(1,-12,14,1,WO[5]).r(1,-1,14,1,WO[1]).out();b.sq(16,-10,2,10);}],
 pot:[1,18,3,3,b=>{b.e(8,-6,6,6,(u,v)=>at(RU,ro(2.7-u*1.6-v*1.2))).r(5,-14,6,4,RU[3]).r(5,-14,2,4,RU[4]).r(4,-15,8,2,RU[4]).r(4,-15,5,1,RU[6]).r(5,-14,6,1,PL).r(3,-7,10,1,HO[4]);for(let x=3;x<13;x+=2)b.set(x,-6,HO[3]);b.out();b.shadow(10,-1,7,2.2);}],
 signpost:[2,22,3,2,b=>{beam(b,7,-12,3,12);b.part(p=>{board(p,0,-20,16,10);p.r(3,-17,9,1,WO[1]).r(3,-14,6,1,WO[1]).set(1,-19,WO[2]).set(14,-19,WO[2]);});b.r(4,-1,3,1,GR[5]).r(10,-1,2,1,GR[4]).set(5,-2,GR[6]);b.shadow(11,-1,7,2);}],
 hay:[2,17,4,3,b=>{for(let y=-14;y<0;y++)for(let x=0;x<16;x++){if((y===-14||y===-1)&&(x<1||x>14))continue;b.set(x,y,at(HO,ro((y<-10?4.4:3)+(H(x,y>>1,3)-.5)*2-x/16)));}for(const x of[4,11])b.r(x,-14,1,14,RU[2]).r(x+1,-14,1,14,HO[1]);for(const[x,y]of[[-1,-4],[16,-8],[2,-15],[9,-15]])b.set(x,y,HO[4]);b.out();b.shadow(11,-1,9,2.4);}],
 scarecrow:[6,38,6,3,b=>{beam(b,7,-14,2,14);b.r(-3,-24,22,2,WO[4]).r(-3,-23,22,1,WO[2]);b.part(p=>{p.r(3,-25,10,13,PU[3]).r(3,-25,3,13,PU[4]).r(11,-25,2,13,PU[2]).r(-2,-25,6,4,PU[3]).r(12,-25,6,4,PU[2]).r(4,-16,3,3,RU[3]).r(9,-20,3,3,HO[2]).r(7,-24,1,11,PU[1]);for(let x=3;x<13;x+=2)p.set(x,-12,HO[4]).set(x,-11,HO[3]);p.r(-4,-24,2,2,HO[4]).r(18,-24,2,2,HO[3]);});
  b.part(p=>{p.e(8,-29,4.4,4.2,(u,v)=>at(CR,ro(3.4-u-v))).set(6,-29,PL).set(10,-29,PL).l(6,-27,10,-27,RU[1]).set(7,-26,RU[1]);p.r(2,-33,13,2,HO[2]).r(2,-33,9,1,HO[4]).r(5,-37,7,4,HO[3]).r(5,-37,3,4,HO[4]).r(5,-34,7,1,RU[2]);});b.shadow(11,-1,7,2);}],
 campfire:[2,8,3,3,b=>{b.e(8,-3,6,3,PU[1]);for(const[x,y]of[[0,-5],[2,-1],[7,0],[12,-1],[13,-5],[3,-7],[10,-7]])b.r(x,y-2,4,3,ST[3]).r(x,y-2,3,1,ST[5]).r(x,y,4,1,ST[1]);b.l(4,-2,11,-6,WO[4]).l(4,-1,11,-5,WO[1]).l(5,-6,12,-2,WO[3]).l(5,-5,12,-1,WO[1]).out();b.shadow(9,-1,9,3);}],
 anvil:[1,15,3,2,b=>{b.r(3,-5,10,5,WO[3]).r(3,-5,10,1,WO[5]).r(3,-5,2,5,WO[4]).r(6,-9,5,4,metal[2]).r(4,-6,9,1,metal[3]).r(2,-13,13,4,metal[3]).r(2,-13,13,1,metal[5]).r(0,-12,2,2,metal[3]).r(13,-12,2,3,metal[2]).r(2,-10,13,1,metal[1]).out();b.shadow(10,-1,8,2);}],
 boat:[3,18,4,4,b=>{for(let x=-1;x<33;x++){const u=(x-16)/17,top=-11-ro(u*u*u*u*5),bot=-1-ro(Math.abs(u)**3*8);for(let y=top;y<=bot;y++){const k=y-top;b.set(x,y,k<1?WO[6]:k<2?WO[4]:k===5||k===8?WO[1]:at(WO,3+(k<5?1:0)-(u>.5?1:0)));}}
  b.e(16,-10,13,3.4,WO[0]).e(16,-9,10,1.8,WO[2]).r(8,-12,3,3,WO[4]).r(8,-12,3,1,WO[5]).r(20,-12,3,3,WO[4]).r(20,-12,3,1,WO[5]);b.l(10,-14,25,-10,WO[6]).r(4,-6,24,1,RU[3]).out();b.shadow(18,-1,17,3);}],
 cart:[3,34,6,4,b=>{b.l(28,-9,36,-5,WO[4]).l(28,-8,36,-4,WO[2]);const body=()=>{b.r(1,-19,27,11,WO[3]);for(let y=-19;y<-8;y+=4)b.r(1,y,27,1,WO[5]).r(1,y+3,27,1,WO[1]);for(const x of[1,13,26])b.r(x,-21,2,14,WO[4]).r(x+1,-21,1,14,WO[2]);b.r(1,-19,27,1,WO[6]);};
  for(const[x,y,r,R]of[[7,-21,5,RU],[22,-21,5,HO],[14,-23,6,RU],[18,-26,4,HO]])b.part(o=>o.e(x,y,r,r*.85,(u,v,X)=>at(R,ro(3.8-u-v*1.5-(mod(X-x,3)===0?1:0)))).r(x,y-r,1,2,LEAF[2]));body();
  for(const x of[7,22])b.part(p=>{p.e(x,-5,5.5,5.5,WO[3]).e(x,-5,4,4,PU[1]).l(x-4,-5,x+4,-5,WO[4]).l(x,-9,x,-1,WO[4]).l(x-3,-8,x+3,-2,WO[3]).e(x,-5,1.3,1.3,HO[3]).set(x-3,-9,WO[5]);});b.out();b.shadow(18,0,19,3);}],
 stall:[4,46,5,4,b=>{for(const x of[0,45])beam(b,x,-34,3,34);b.part(p=>{p.r(0,-15,48,15,WO[3]);for(let x=0;x<48;x+=6)p.r(x,-13,1,13,WO[1]).r(x+1,-13,1,13,WO[4]);p.r(-1,-17,50,4,WO[5]).r(-1,-17,50,1,WO[6]).r(-1,-14,50,1,WO[2]);});
  b.part(p=>{const bin=(x,c)=>{for(let i=0;i<8;i++)p.e(x+2+(i%4)*3,-19-(i>3?3:0),2,2,(u,v)=>at(c,ro(4-u-v)));p.r(x,-19,13,4,WO[4]).r(x,-19,13,1,WO[6]);};bin(2,RU);bin(18,PU.slice(1));bin(33,HO);});
  b.part(p=>{for(let y=-44;y<-28;y++)for(let x=-3+ro((-28-y)*.25);x<51-ro((-28-y)*.25);x++){const s=fl((x+60)/6)&1,k=y+44;if(y>-32&&Math.abs(mod(x,6)-2.5)>3.2-(y+32)*.9)continue;p.set(x,y,s?at(RU,k<2?5:k<10?4:3):at(CR,k<2?5:k<10?4:3));}p.r(-1,-33,50,1,PU[2]);});b.shadow(27,-1,27,3);}],
 mine_mouth:[12,58,12,4,b=>{lump(b,24,-1,66,52,rp('352b40 4b3d4c 65525a 806a68 9f8878 bfa88f d9c6a8'),61,true);b.part(p=>{for(let y=-32;y<0;y++)for(let x=13;x<36;x++)p.set(x,y,mix(0x160e1c,0x3a2434,clamp((y+12)/26,0,1)));
   beam(p,11,-33,5,33);beam(p,33,-33,5,33);p.r(7,-38,35,6,WO[3]).r(7,-38,35,1,WO[6]).r(7,-33,35,1,WO[1]).r(10,-36,6,1,WO[2]).r(27,-35,8,1,WO[2]);for(const[x,y]of[[12,-36],[36,-36],[13,-30],[35,-30]])p.set(x,y,ST[6]);});
  b.l(16,-31,12,-27,WO[4]).l(33,-31,36,-27,WO[4]);for(let y=-12;y<0;y+=4)b.r(17,y,15,2,WO[2]).r(17,y,15,1,WO[4]);for(let y=-14;y<0;y++)b.set(19,y,metal[4]).set(20,y,metal[2]).set(28,y,metal[4]).set(29,y,metal[2]);lantern(b,24,-32);b.out();b.shadow(28,-1,35,4);}],
 crystal:[3,30,4,3,b=>{const sh=(x,y,w,h,d)=>b.part(p=>{for(let j=0;j<h;j++){const hw=j<w?j/w*w/2+.5:w/2;for(let i=ro(-hw);i<hw;i++)p.set(x+i+ro((h-j)*d),y-h+j,at(TE,(i<-hw*.2?5.4:i<hw*.4?4.2:3)+(j<2?1:0)-(j/h)*.8+(i===ro(-hw*.2)?1:0)));}});sh(12,-1,5,13,.2);sh(3,-1,5,15,-.22);sh(8,-1,8,26,0);b.r(0,-2,16,2,CAVE[3]).r(1,-3,13,1,CAVE[4]).out();b.shadow(10,-1,9,2.6);}],
 stalagmite:[1,30,3,3,b=>{const c=(cx,h,w)=>b.part(p=>{for(let j=0;j<h;j++){const hw=.6+w/2*Math.pow(j/h,1.4)+(H(j>>2,cx,4)>.6?.6:0);for(let x=ro(cx-hw);x<cx+hw;x++)p.set(x,j-h,at(CAVE,ro(3.6-(x-cx)/hw*1.5+(PN(x*2,j,8,cx,64)-.5)*2.2)));}});c(11,17,8);c(6,27,10);b.shadow(10,-1,8,2.4);}],
 minecart:[2,20,4,3,b=>{for(let y=-16;y<-4;y++){const k=(y+16)*.15;for(let x=ro(0+k);x<16-k;x++)b.set(x,y,at(metal,ro(3-(x-8)*.14+(y<-14?1.5:0))));}b.r(1,-10,14,1,metal[1]).r(3,-14,1,9,metal[4]).r(12,-14,1,9,metal[1]);for(const[x,y,c]of[[2,-18,TE],[6,-19,ST],[10,-18,RU],[4,-17,ST],[12,-17,ST]])b.r(x,y,4,3,c[4]).r(x,y,2,1,c[6]);b.part(p=>{for(const x of[4,12])p.e(x,-3,2.6,2.6,metal[2]).set(x,-3,metal[5]);});b.out();b.shadow(10,-1,9,2.2);}],
 pillar:[2,46,4,3,b=>{b.r(0,-4,16,4,ST[3]).r(0,-4,16,1,ST[5]).r(2,-7,12,3,ST[4]).r(2,-7,12,1,ST[6]);for(let y=-38;y<-7;y++)for(let x=3;x<13;x++)b.set(x,y,at(ST,ro(4.4-(x-3)*.3-((x-3)%3===2?1.2:0)-(y<-35?1.4:0)+(H(x,y>>1,3)<.06?-1:0))));b.l(5,-24,9,-19,ST[1]).r(1,-41,14,4,ST[4]).r(1,-41,14,1,ST[6]).r(0,-44,16,3,ST[5]).r(0,-44,16,1,ST[6]).r(0,-42,16,1,ST[2]).out();b.sq(17,-10,3,11);}],
 brazier:[2,24,3,3,b=>{b.l(4,0,7,-9,metal[3]).l(12,0,9,-9,metal[2]).r(7,-9,3,9,metal[2]).r(7,-9,1,9,metal[4]);for(let y=-15;y<-8;y++){const k=(y+15)*.7;b.r(ro(1+k),y,ro(15-k*2),1,y===-15?HO[4]:y===-14?HO[2]:metal[2]);}b.r(3,-13,2,3,metal[4]).r(3,-16,11,1,PU[1]).r(4,-16,3,1,RU[1]).r(9,-16,3,1,RU[2]).out();b.shadow(10,-1,7,2.2);}],
 statue:[3,42,4,3,b=>{b.r(0,-8,16,8,ST[3]).r(0,-8,16,1,ST[6]).r(0,-1,16,1,ST[1]).r(3,-5,10,2,ST[2]);b.part(p=>{const c=(x,y,w,h,i)=>{for(let j=0;j<h;j++)for(let k=0;k<w;k++)p.set(x+k,y+j,at(ST,ro(i-(k/w)*2+(H(x+k,y+j,2)<.08?-1:0))));};
   for(let y=-29;y<-8;y++){const hw=3.4+(y+29)*.16+(y<-26?(y+26)*.4:0);for(let x=ro(8.5-hw);x<8.5+hw;x++)p.set(x,y,at(ST,ro(4.4-(x-8.5)/hw*1.5-((x+(y>>3))%4===0?1:0)-(y>-10?1:0))));}p.e(8.5,-32,4.2,5,(u,v)=>at(ST,ro(4.4-u*1.5-v*1.2))).e(8,-31,2.2,2.8,ST[0]).set(8,-37,ST[5]);c(1,-26,5,3,5);c(0,-32,3,7,5.4);p.r(-1,-37,5,5,ST[2]).r(0,-36,3,3,HO[3]).set(1,-35,HO[6]);});b.r(1,-9,4,1,GR[4]).r(11,-9,3,1,GR[5]).r(2,-10,2,1,GR[6]).out();b.shadow(11,-1,10,2.4);}],
 throne:[3,44,4,3,b=>{b.part(p=>{p.r(0,-36,16,34,PU[3]).r(0,-36,2,34,HO[3]).r(14,-36,2,34,HO[1]).r(0,-37,16,2,HO[4]);p.m(1,-43,['h.....H.....h','hh...hHh...hh','hhh.hhHhh.hhh','hhhhhhrhhhhhh','ddddddddddddd'],{h:HO[3],H:HO[6],r:FI[2],d:HO[1]});p.r(3,-33,10,18,RU[2]).r(3,-33,3,18,RU[3]).r(11,-33,2,18,RU[1]);for(const[x,y]of[[5,-30],[10,-30],[5,-24],[10,-24],[8,-27],[8,-20]])p.set(x,y,HO[4]);});
   b.part(p=>p.r(1,-14,14,5,RU[3]).r(1,-14,14,1,RU[5]).r(1,-9,14,8,PU[2]).r(1,-9,14,1,HO[2]).r(4,-7,8,5,PU[1]));b.part(p=>{p.r(-2,-18,4,17,PU[3]).r(-2,-18,4,2,HO[4]).r(14,-18,4,17,PU[2]).r(14,-18,4,2,HO[3]);});b.shadow(11,-1,11,2.4);}],
 table:[1,18,3,3,b=>{for(const x of[2,27])beam(b,x,-8,3,8);b.r(1,-15,30,6,WO[4]).r(1,-15,30,1,WO[6]).r(1,-12,30,1,WO[3]).r(1,-9,30,2,WO[2]).r(1,-8,30,1,WO[1]);b.r(11,-15,10,6,CR[3]).r(11,-15,10,1,CR[5]).r(11,-9,10,3,CR[2]).r(12,-7,8,1,RU[3]).r(12,-14,1,4,RU[3]).r(19,-14,1,4,RU[3]).out();b.part(p=>{p.e(16,-14,3,1.6,RU[4]).set(15,-15,HO[5]).r(5,-18,4,5,WO[2]).r(5,-18,4,1,CR[5]).r(5,-17,1,4,WO[4]).r(24,-15,4,2,HO[3]).r(24,-16,4,1,HO[5]);});b.sq(3,-1,28,3);}],
 chair:[0,20,2,2,b=>{b.r(4,-18,9,10,WO[3]).r(4,-18,9,2,WO[5]).r(6,-15,5,6,WO[1]).r(8,-15,1,6,WO[4]).r(4,-9,9,4,RU[3]).r(4,-9,9,1,RU[5]).r(4,-5,9,1,WO[2]).r(4,-4,2,4,WO[3]).r(11,-4,2,4,WO[2]).out();b.shadow(10,-1,6,2);}],
 bed:[2,40,3,2,b=>{b.part(p=>p.r(0,-38,16,12,WO[3]).r(0,-38,16,2,WO[6]).r(2,-35,5,7,WO[2]).r(9,-35,5,7,WO[2]));b.part(p=>{p.r(0,-30,16,28,CR[4]);p.r(2,-29,12,6,CR[5]).r(2,-24,12,1,CR[2]);p.r(0,-21,16,19,RU[3]).r(0,-21,16,3,CR[4]).r(0,-18,16,1,RU[1]);for(let y=-17;y<-3;y++)for(let x=0;x<16;x++){const q=(fl(x/4)+fl((y+20)/4))&1;p.set(x,y,q?(x>12?RU[2]:RU[4]):x>12?HO[2]:HO[3]);if((x%4===0||(y+20)%4===0)&&(x+y)&1)p.set(x,y,RU[2]);}});b.part(p=>p.r(0,-6,16,6,WO[3]).r(0,-6,16,2,WO[5]).r(0,-1,16,1,WO[1]));b.sq(17,-28,2,29);}],
 bookshelf:[1,42,3,2,b=>{b.r(0,-40,32,40,WO[2]).r(0,-40,32,3,WO[4]).r(0,-40,32,1,WO[6]).r(0,-37,2,37,WO[4]).r(30,-37,2,37,WO[1]);const C=[RU[3],TE[3],HO[2],PU[3],CR[2],RU[2],GR[3]];
  for(let r=0;r<3;r++){const y=-36+r*12;b.r(2,y,28,10,PL).r(2,y+10,28,1,WO[5]).r(2,y+11,28,1,WO[1]);let x=2;while(x<29){const g=H(x,r,71),w=g<.4?2:3,h=6+fl(H(x,r,72)*4);if(g>.92){x+=3;continue;}if(x+w>30)break;const c=C[fl(H(x,r,73)*7)];b.r(x,y+10-h,w,h,c).r(x,y+10-h,1,h,mix(c,CR[5],.35)).set(x+w-1,y+12-h,HO[4]);x+=w;}}b.out();b.sq(33,-20,2,20);b.sq(1,1,32,1);}],
 fireplace:[2,46,3,3,b=>{b.part(p=>stoneWall(p,4,-44,24,18,ST,81,7,5));b.part(p=>{stoneWall(p,0,-26,32,26,ST,82,8,5);for(let y=-18;y<0;y++)for(let x=7;x<25;x++)if(y>-15||Math.abs(x-15.5)<7+(y+15))p.set(x,y,y>-3?PU[2]:0x1b1022);p.r(8,-3,16,2,WO[2]).r(9,-4,14,1,WO[3]).r(8,-1,16,1,metal[3]);});b.part(p=>p.r(-1,-29,34,4,WO[4]).r(-1,-29,34,1,WO[6]).r(-1,-26,34,1,WO[2]));b.part(p=>{p.r(4,-33,3,4,CR[4]).set(5,-34,FI[3]).r(24,-34,4,5,RU[3]).r(24,-34,1,5,RU[5]).r(12,-40,8,7,WO[4]).r(13,-39,6,5,TE[3]).r(13,-36,6,2,GR[4]).set(17,-38,HO[5]);});b.sq(33,-20,2,20);}],
 forge:[2,44,3,3,b=>{const R=rp('35232f 4d3038 6e4142 8d5650 ab7160 c98f74 e0b095');b.part(p=>{for(let y=-42;y<-24;y++){const k=ro((y+42)*.35);stoneWall(p,9-k,y,14+k*2,1,metal,83,5,5);p.set(9-k,y,metal[4]);}p.r(1,-26,30,2,HO[2]).r(1,-26,30,1,HO[4]);});b.part(p=>{stoneWall(p,0,-22,32,22,R,84,8,5);p.r(3,-20,26,9,0x1b1022).r(3,-14,26,3,RU[1]);for(let x=3;x<29;x++)p.set(x,-13-(H(x,1,2)>.5?1:0),FI[1+fl(H(x,2,2)*3)]).set(x,-12,FI[H(x,3,2)>.5?2:3]);p.r(-1,-23,34,3,ST[4]).r(-1,-23,34,1,ST[6]).r(-1,-11,34,2,ST[4]).r(-1,-11,34,1,ST[5]).r(11,-7,10,6,0x1b1022);});b.sq(33,-20,2,20);}],
 counter:[0,20,0,2,b=>{b.r(0,-17,16,6,WO[5]).r(0,-17,16,1,WO[6]).r(0,-12,16,1,WO[3]).r(0,-18,16,1,PL).r(0,-11,16,11,WO[3]).r(0,-11,16,1,WO[1]).r(2,-9,12,7,WO[2]).r(2,-9,12,1,WO[1]).r(2,-3,12,1,WO[4]).r(0,-1,16,1,PL).sq(0,0,16,2);}],
 rug:[0,32,0,0,b=>{for(let y=-31;y<-1;y++)for(let x=2;x<46;x++){const e=Math.min(x-2,45-x,y+31,-2-y),u=Math.abs(x-23.5),v=Math.abs(y+16)*1.5,d=u+v;let c=PU[3];if(e<1)c=PU[1];else if(e<3)c=HO[(x+y)&1?3:4];else if(e<4)c=PU[1];else if(e<6)c=(x+y)%4<2?RU[3]:RU[2];else if(d<5)c=HO[4];else if(d<8)c=RU[2];else if(d<11)c=CR[3];else if(d<17)c=TE[3];else if(d<18.5)c=HO[3];else if((x%6===0)&&(y%6===0))c=PU[5];b.set(x,y,c);}for(let y=-30;y<-1;y+=2)b.set(0,y,CR[3]).set(1,y,CR[4]).set(46,y,CR[3]).set(47,y,CR[2]);}],
 plant:[4,32,5,3,b=>{b.r(4,-9,9,8,RU[3]).r(4,-9,3,8,RU[4]).r(11,-8,2,7,RU[2]).r(3,-11,11,3,RU[4]).r(3,-11,11,1,RU[6]).r(5,-1,7,1,RU[1]).r(5,-10,7,1,SO[0]);b.part(p=>{for(const[x,y,s]of[[0,-20,1],[16,-19,-1],[3,-27,1],[13,-26,-1],[8,-30,0],[1,-14,1],[15,-13,-1]]){p.l(8,-11,x,y,LEAF[2]);p.e(x+s,y+1,2.8,3.2,(u,v)=>at(LEAF,ro(2.4-u-v*1.4))).l(x+s,y-1,x+s*2,y+3,LEAF[1]);}},0x2c3a35);b.out();b.shadow(10,-1,8,2.2);}],
 stove:[1,38,3,3,b=>{b.r(7,-37,4,16,metal[2]).r(7,-37,1,16,metal[4]).r(6,-30,6,1,metal[3]);b.part(p=>{p.r(1,-20,14,17,metal[2]).r(1,-20,3,17,metal[3]).r(0,-22,16,3,metal[3]).r(0,-22,16,1,metal[5]).r(2,-3,2,3,metal[1]).r(12,-3,2,3,metal[1]).r(4,-15,9,7,PU[1]).r(5,-14,7,5,FI[1]).r(6,-12,5,3,FI[3]);for(let x=6;x<12;x+=2)p.r(x,-14,1,5,PU[1]);p.r(4,-6,9,1,metal[4]);});b.part(p=>p.r(3,-27,9,5,RU[3]).r(3,-27,3,5,RU[5]).r(2,-28,11,1,RU[5]).r(7,-29,2,1,HO[4]));b.shadow(10,-1,9,2.2);}],
 shelf:[1,34,3,2,b=>{b.r(0,-32,32,32,WO[2]).r(1,-31,30,30,WO[1]).r(0,-32,2,32,WO[4]).r(30,-32,2,32,WO[1]);for(const y of[-22,-12,-2])b.r(0,y,32,2,WO[5]).r(0,y+1,32,1,WO[3]);b.r(0,-32,32,2,WO[5]);
  const jar=(x,y,c)=>b.r(x,y-5,4,5,c[3]).r(x,y-5,1,5,c[5]).r(x,y-6,4,1,WO[4]);jar(3,-22,RU);jar(9,-22,TE);jar(15,-22,HO);b.r(21,-26,8,4,CR[3]).r(21,-26,8,1,CR[5]);b.e(6,-14,3,2.4,HO[3]).e(13,-14,3,2.4,HO[4]).set(12,-15,HO[6]);jar(20,-12,PU);jar(25,-12,RU);for(let x=3;x<14;x+=4)b.e(x+1,-4,2,2,RU[4]).set(x,-5,RU[6]);b.r(17,-8,12,6,WO[3]).r(17,-8,12,1,WO[6]).r(17,-5,12,1,WO[1]).out();b.sq(33,-18,2,18);}],
 banner:[0,28,1,1,b=>{b.r(1,-27,14,2,HO[3]).r(1,-27,14,1,HO[5]).r(0,-27,1,2,HO[4]).r(15,-27,1,2,HO[1]);for(let y=-25;y<-2;y++)for(let x=3;x<13;x++)if(y<-6||Math.abs(x-7.5)>(y+6)*1.3)b.set(x,y,x===3||x===12?HO[3]:at(RU,3-(x%4===0?1:0)-(y<-23?1:0)));b.e(8,-16,3,3,HO[4]).e(8,-16,1.4,1.4,RU[1]);for(const[x,y]of[[8,-21],[8,-11],[4,-16],[11,-16]])b.set(x,y,HO[4]);b.out();}],
 window:[0,17,0,1,b=>{win(b,2,-14,12,10);b.r(0,-16,16,1,WO[2]).r(0,-15,3,12,RU[3]).r(0,-15,1,12,RU[4]).r(13,-15,3,12,RU[2]).r(13,-15,1,12,RU[4]);b.out();}],
 candle:[0,22,2,2,b=>{b.r(3,-4,11,3,HO[2]).r(3,-4,11,1,HO[4]).r(5,-1,7,1,HO[1]);for(const[x,h]of[[4,7],[7,12],[10,5]])b.r(x,-4-h,3,h,CR[4]).r(x,-4-h,1,h,CR[5]).r(x+2,-3-h,1,h-1,CR[2]).set(x+1,-5-h,PL);b.out();b.shadow(10,0,7,1.6);}],
 shrine:[4,62,5,4,b=>{b.r(-1,-6,50,6,ST[3]).r(-1,-6,50,1,ST[6]).r(-1,-1,50,1,ST[1]);b.part(p=>{p.r(3,-12,42,7,ST[4]).r(3,-12,42,1,ST[6]).r(3,-6,42,1,ST[2]);for(let x=8;x<44;x+=9)p.r(x,-11,1,5,ST[2]);});
  b.part(p=>{for(let y=-58;y<-11;y++)for(let x=2;x<47;x++){const u=(x-24)/21,v=(y+34)/22,d=Math.hypot(u,v),a=Math.atan2(v,u),seg=fl((a+3.15)*2.1);if(d<1&&d>.7&&!(a>-1.1&&a<-.72))p.set(x,y,(a+3.15)*2.1%1<.1?ST[1]:at(ST,ro(3.6-u*1.2-v*.9+(d>.94||d<.75?-1:0)+(H(seg,3,8)-.5)*1.4)));}});
  b.part(p=>{for(let y=-24;y<-11;y++){const w=y<-20?9:y<-14?4:7;p.r(24-w,y,w*2,1,ST[4]).r(24-w,y,w,1,ST[5]).r(24+w-2,y,2,1,ST[2]);}p.r(15,-24,18,1,ST[6]).r(17,-23,14,1,PU[1]);});
  for(const[x,y,w]of[[3,-7,9],[34,-13,8],[6,-46,5],[38,-26,5],[0,-2,6]])for(let i=0;i<w;i++)b.set(x+i,y,GR[5]).set(x+i,y+1,GR[3]).set(x+i,y+1+(H(i,x,2)*3|0),GR[2]);for(const[x,y]of[[8,-39],[39,-39]])b.r(x,y,2,3,TE[5]).set(x,y,TE[6]);b.shadow(28,-1,27,4);}],
};
const shadowR=(b,x,h)=>{for(let i=0;i<8;i++)b.sq(x+i,-h+i*2,1,h-i*2+2,84);};
Object.assign(ART,{
 cottage:[9,90,11,4,b=>{b.part(p=>chimney(p,60,-88,11,30,91));b.part(p=>timber(p,2,-31,76,31,[0,24,49,73],92));win(b,9,-24,13,11,{shut:TE,box:1});win(b,58,-24,13,11,{shut:TE,box:1});
  b.part(p=>shingles(p,-6,-74,92,44,RU,15,15,93));b.part(p=>{gable(p,40,-60,46,32,RU,(i,j)=>j>26?WO[2]:at(CR,ro(3.2-i/14-(j<12?1:0))));p.r(24,-32,32,2,WO[4]).r(24,-30,32,1,WO[1]);});
  b.e(40,-41,6,6,WO[3]).e(40,-41,4.6,4.6,(u,v)=>at(HO,ro(5-Math.hypot(u,v)*1.6))).l(40,-46,40,-37,WO[2]).l(35,-41,44,-41,WO[2]);b.part(p=>door(p,32,25,TE.slice(1)));b.part(p=>lantern(p,53,-25));ivy(b,72,-46,9,46,94);ivy(b,66,-54,8,22,95);
  for(const x of[4,10,20,64,72])canopy(b,[[x,-3,4,3]],GR.slice(1),x);shadowR(b,80,30);}],
 house:[9,94,11,4,b=>{const R=PU.map((c,i)=>mix(c,ST[i],.25));b.part(p=>chimney(p,64,-82,10,26,101));b.part(p=>timber(p,2,-31,76,31,[0,28,49,73],102));win(b,58,-24,13,11,{shut:RU,box:1});b.part(p=>shingles(p,-6,-70,92,40,R,14,14,103));
  b.part(p=>{gable(p,18,-86,54,56,R,(i,j)=>{if(j>50)return WO[2];if(j===28||j===29)return WO[j===28?4:1];if(j<28&&Math.abs(i)<2)return WO[i<0?4:2];return at(CR,ro(3.3-i/18-(j<16?1:0)+(H(i,j,4)-.5)*.5));});p.r(2,-31,31,2,WO[4]);});
  win(b,12,-52,11,11,{box:1});b.part(p=>timber(p,2,-31,31,31,[0,28],104));win(b,9,-24,15,12,{shut:RU,box:1});
  b.part(p=>door(p,33,24,RU,14));b.part(p=>{shingles(p,28,-35,24,8,R,3,3,105,5,4);});b.part(p=>lantern(p,52,-24));for(const x of[4,14,26,62,74])canopy(b,[[x,-3,4,3]],GR.slice(1),x);shadowR(b,80,30);}],
 shop:[9,92,11,4,b=>{const R=rp('4a2a2c 74432d a1652f c48a38 dcab4c edcb72 fae9a8');b.part(p=>chimney(p,14,-84,10,24,111));b.part(p=>timber(p,2,-32,92,32,[0,41,64,89],112));b.part(p=>shingles(p,-6,-76,108,45,R,18,18,113));
  b.part(p=>{gable(p,72,-66,34,28,R,(i,j)=>at(CR,ro(3.2-i/12-(j<10?1:0))));p.r(58,-40,28,2,WO[3]);});win(b,68,-52,9,8);
  win(b,8,-19,32,12);b.part(p=>{for(const[x,c]of[[11,RU],[17,HO],[23,TE],[29,PU]])p.r(x,-11,4,4,c[4]).r(x,-11,1,4,c[6]).r(x+1,-12,2,1,WO[4]);});
  b.part(p=>{for(let y=-31;y<-19;y++)for(let x=3-ro((y+31)*.25);x<45+ro((y+31)*.25);x++){const s=fl((x+60)/6)&1,k=y+31;if(k>8&&Math.abs(mod(x,6)-2.5)>3.4-(k-8)*.9)continue;p.set(x,y,s?at(TE,k<2?6:k<8?5:4):at(CR,k<2?5:k<8?4:3));}});
  win(b,75,-24,12,11,{shut:RU,box:1});b.part(p=>door(p,48,25,rp('2f3a35 3d4f3b 516a43 6b8349 8b9a50')));b.part(p=>{board(p,48,-40,17,11);p.r(50,-38,13,7,CR[4]);p.m(53,-38,['.g..gg.','.gg.gg.','..ggg..','...g...','..ooo..','..ooo..'],{g:LEAF[2],o:RU[3]});});b.part(p=>lantern(p,68,-26));for(const x of[70,92])canopy(b,[[x,-3,4,3]],GR.slice(1),x);shadowR(b,96,31);}],
 inn:[9,122,11,4,b=>{const R=RU.map((c,i)=>mix(c,PU[i],.3));b.part(p=>chimney(p,12,-118,11,28,121));b.part(p=>chimney(p,90,-114,10,24,122));b.part(p=>{plaster(p,4,-62,104,32,123);for(const x of[4,40,69,105])beam(p,x,-62,3,32);});
  b.part(p=>timber(p,2,-31,108,31,[0,42,67,105],124));b.part(p=>p.r(-1,-34,114,5,WO[3]).r(-1,-34,114,1,WO[5]).r(-1,-30,114,1,WO[1]));for(const x of[9,24,76,91])win(b,x,-53,12,12,{box:1});
  b.part(p=>shingles(p,-6,-104,124,44,R,20,20,125));for(const x of[28,84])b.part(p=>{gable(p,x,-92,28,24,R,(i,j)=>at(CR,ro(3-i/10-(j<9?1:0))));p.r(x-11,-70,22,2,WO[3]);});win(b,24,-81,8,8);win(b,80,-81,8,8);
  b.part(p=>{gable(p,56,-76,42,38,R,(i,j)=>at(CR,ro(3.2-i/14-(j<14?1:0))));p.r(40,-40,32,3,WO[4]).r(40,-38,32,1,WO[1]);});win(b,51,-58,11,12);win(b,10,-24,14,12,{shut:HO,box:1});win(b,27,-24,12,12);win(b,75,-24,12,12);win(b,90,-24,14,12,{shut:HO,box:1});
  b.part(p=>door(p,47,27,RU,18));b.part(p=>{board(p,44,-41,25,11);p.m(52,-40,['.www.cc','wwwww.c','whhhhcc','whhhh..','whhhhcc','.hhhh..','.ddddcc'],{w:CR[5],h:HO[3],d:HO[1],c:WO[1]});});b.part(p=>{lantern(p,43,-26);lantern(p,69,-26);});for(const x of[6,24,84,104])canopy(b,[[x,-3,5,3]],GR.slice(1),x);shadowR(b,112,40);}],
 smithy:[9,104,11,4,b=>{const R=ST.map((c,i)=>mix(c,PU[i],.45)),B=rp('43293a 5c3a40 7a5048 976a58 b2866c cba386 e2c3a4');b.part(p=>{stoneWall(p,12,-98,20,60,B,131,7,5);p.r(10,-101,24,4,ST[4]).r(10,-101,24,1,ST[6]).r(10,-98,24,1,ST[1]).r(14,-101,16,1,PL);});b.part(p=>stoneWall(p,2,-33,92,33,B,132,10,6));b.part(p=>shingles(p,-6,-74,108,43,R,18,18,133,7,5));
  b.part(p=>{stoneWall(p,8,-84,28,30,B,134,7,5);p.r(7,-86,30,3,ST[4]).r(7,-86,30,1,ST[6]);},PL);b.r(8,-54,28,1,PL);
  b.part(p=>{for(let y=-26;y<0;y++)for(let x=8;x<38;x++){const u=(x-22.5)/15,v=(y+14)/12,d=v<0?Math.hypot(u,v):Math.abs(u);if(d<1)p.set(x,y,d>.82?((fl((Math.atan2(v,u)+3.2)*3)+(v>0?y>>2:0))&1?ST[5]:ST[3]):y>-4?PU[2]:mix(0x1b1022,FI[1],clamp((y+17)/22,0,.7)));}p.r(13,-9,19,6,B[2]).r(13,-9,19,1,B[4]);for(let x=14;x<31;x++)p.set(x,-10,FI[1+fl(H(x,1,7)*4)]).set(x,-11,H(x,2,7)>.4?FI[2]:0x5a2030);});
  b.part(p=>door(p,47,26,WO,18));win(b,72,-24,14,11);b.part(p=>{board(p,66,-46,23,13);p.r(71,-43,12,3,metal[1]).r(69,-43,3,1,metal[1]).r(75,-40,5,2,metal[1]).r(73,-38,9,2,metal[1]).r(71,-43,12,1,metal[4]);p.r(70,-48,1,2,metal[2]).r(85,-48,1,2,metal[2]);});
  b.part(p=>{for(let i=0;i<9;i++){const x=72+(i%5)*5+(i>4?2:0),y=i>4?-6:-2;p.e(x,y,2.4,2.2,WO[5]).set(x,y,WO[3]).set(x-1,y-1,WO[6]);}});b.part(p=>lantern(p,68,-26));shadowR(b,96,31);}],
 chapel:[9,126,11,4,b=>{const W=rp('6b5661 8b7272 ac9384 c9b194 dfcba8 efe1c0 fbf4da'),R=TE;b.part(p=>stoneWall(p,2,-40,76,40,W,141,10,6));b.part(p=>{for(let j=0;j<66;j++){const hw=48*(j+1)/66;for(let i=ro(-hw);i<hw;i++){const e=hw-Math.abs(i),X=40+i,Y=-96+j;if(e<10)p.set(X,Y,at(R,ro((i<0?4.4:2.9)-(j%5===4?1.6:0)+(H(fl(e/3),fl(j/5),5)-.5)-(e<1.5?-1:0)-(e>9?2:0))));else{const xx=i+100+(fl(j/6)&1?5:0);p.set(X,Y,j%6===5||xx%10===9?W[1]:at(W,ro(3+(H(fl(xx/10),fl(j/6),6)-.5)*1.4-(e<13?1:0)-i/50)));}}}});
  b.part(p=>{p.r(31,-112,18,22,W[3]).r(31,-112,4,22,W[4]).r(46,-112,3,22,W[2]).r(35,-109,10,14,0x1b1022).r(35,-95,10,1,W[6]);p.e(40,-101,3.6,4,(u,v)=>at(HO,ro(3.6-u*1.5))).r(36,-98,9,1,HO[4]).set(40,-97,HO[5]).r(39,-107,2,2,WO[3]);});b.part(p=>{for(let j=0;j<14;j++){const hw=1+j*.85;for(let i=ro(-hw);i<hw;i++)p.set(40+i,-125+j,at(R,ro(4-i/hw*1.3-(j%4===3?1.5:0))));}});
  b.part(p=>{p.e(40,-56,13,13,W[5]).e(40,-56,11,11,(u,v)=>{const a=Math.atan2(v,u)+3.15,d=Math.hypot(u,v),s=fl(a/6.3*8);if(d<.26)return HO[6];if(d<.34||a/6.3*8%1<.12||(d>.66&&d<.73))return PU[1];return[[HO[4],RU[4],TE[5],HO[5]][s&3],[RU[5],HO[5],HO[4],PU[5]][s&3]][d>.7?0:1];});});
  for(const x of[11,59])b.part(p=>{p.r(x,-30,10,20,W[5]).r(x+1,-31,8,1,W[5]).r(x+3,-32,4,1,W[5]);glass(p,x+2,-28,6,16);p.set(x+2,-28,W[5]).set(x+7,-28,W[5]).r(x+4,-28,1,16,PU[2]).r(x+2,-21,6,1,PU[2]).r(x-1,-10,12,2,W[6]).r(x-1,-8,12,1,W[1]);});for(const x of[-1,75])b.part(p=>{stoneWall(p,x,-36,6,36,W,142,6,6);p.r(x-1,-38,8,3,W[6]);});
  b.part(p=>p.r(28,-28,24,28,W[4]).r(28,-28,2,28,W[6]).r(30,-30,20,2,W[5]));b.part(p=>door(p,32,26,rp('3a2330 5b3636 7d4e3a a06d45 c49258')));b.part(p=>lantern(p,55,-24));ivy(b,0,-36,9,34,143);shadowR(b,81,36);}],
 citadel_gate:[12,128,14,4,b=>{const R=rp('21162a 32233b 46334d 5d4761 786078 998095 bfa8b4');b.part(p=>{stoneWall(p,12,-74,56,74,R,151,11,6);for(let x=12;x<68;x+=10)p.r(x,-81,6,8,R[4]).r(x,-81,6,1,R[6]).r(x+5,-81,1,8,R[2]);p.r(12,-73,56,2,R[5]);});
  for(const x of[-6,60])b.part(p=>{stoneWall(p,x,-100,26,100,R,152+x,9,6);p.r(x-2,-106,30,7,R[4]).r(x-2,-106,30,1,R[6]).r(x-2,-100,30,1,R[1]);for(const k of[0,8,16,24])p.r(x-2+k,-112,6,7,R[4]).r(x-2+k,-112,6,1,R[6]).r(x+3+k,-112,1,7,R[2]);p.r(x-1,-6,28,6,R[3]).r(x-1,-6,28,1,R[5]);
    for(const y of[-88,-66])p.r(x+10,y-1,7,13,R[1]).r(x+12,y,3,11,FI[1]).r(x+12,y+5,3,6,FI[2]).r(x+13,y+7,1,4,FI[4]).set(x+12,y,R[1]).set(x+14,y,R[1]);});
  for(const x of[-6,60])b.part(p=>{for(let j=0;j<14;j++){const hw=.5+j*.42;p.r(ro(x+13-hw),-126+j,ro(hw*2),1,PU[2]).set(ro(x+13-hw),-126+j,PU[4]);}});
  b.part(p=>{for(let y=-46;y<0;y++)for(let x=22;x<58;x++){const u=(x-39.5)/18,v=(y+28)/18,d=v<0?Math.hypot(u,v):Math.abs(u);if(d<1)p.set(x,y,d>.78?((fl((Math.atan2(v,u)+3.2)*4)+(v>0?y>>2:0))&1?R[5]:R[3]):mix(0x150d19,FI[0],clamp((y+18)/40,0,.5)));}});for(let x=28;x<53;x+=5)b.r(x,-42,2,22,metal[3]).r(x,-42,1,22,metal[4]).set(x,-20,metal[4]);for(const y of[-38,-31,-24])b.r(27,y,26,1,metal[2]);
  b.part(p=>p.e(40,-60,9,9,HO[1]).e(40,-60,7,7,R[1]).e(40,-60,3.4,3.4,HO[2]));for(let i=0;i<8;i++)b.set(40+Math.cos(i*.785)*5.4,-60+sin(i*.785)*5.4,HO[3]);
  for(const x of[1,67])b.part(p=>{p.r(x-1,-52,14,2,HO[2]);for(let y=-50;y<-18;y++)for(let i=0;i<12;i++)if(y<-23||Math.abs(i-5.5)>(y+23)*1.1)p.set(x+i,y,i<1||i>10?HO[2]:at(RU,2-(i%4===3?1:0)));p.e(x+6,-39,3.4,3.4,HO[2]).e(x+7,-39,2.4,2.4,RU[1]);});shadowR(b,86,44);}],
});

/* ---------- the side country ---------- */
const BR=rp('4a2c2a 74472c a26c30 c9953f e6bd5c f6dd8e fff5cf'); // brass
// straight lit bar of half-width w at any angle
const rod=(b,x0,y0,x1,y1,w,R,i=3)=>{const L=Math.hypot(x1-x0,y1-y0),c=(x1-x0)/L,s=(y1-y0)/L,m=Math.ceil(w)+1;
  for(let y=fl(Math.min(y0,y1)-m);y<=Math.max(y0,y1)+m;y++)for(let x=fl(Math.min(x0,x1)-m);x<=Math.max(x0,x1)+m;x++){const d=(x-x0)*c+(y-y0)*s,a=(y-y0)*c-(x-x0)*s;if(d>=0&&d<=L&&Math.abs(a)<=w)b.set(x,y,at(R,ro(i+a/w*(s*.6-c*.8)*1.7)));}return b;};
Object.assign(ART,{
 windmill:[14,138,16,5,b=>{
  b.part(p=>{for(let y=-98;y<0;y++){const q=(y+98)/98,hw=18+q*q*7+q*9;for(let x=ro(40-hw);x<40+hw;x++){const u=(x-40)/hw,g=PN(x+64,y+128,8,171)-.5;
    if(y>-26){const row=fl(y/6),xx=x+200+(row&1?5:0),m=mod(xx,10);p.set(x,y,mod(y,6)===5||m===9?ST[1]:at(ST,ro(3.6-u*1.5+(H(fl(xx/10),row,172)-.5)*1.5)));}
    else p.set(x,y,y<-93?CR[0]:y===-27?CR[0]:H(fl(x/5),fl(y/4),173)>.94?ST[4]:at(CR,ro(3.3-u*1.7+g*1.3)));}}});
  for(const[x0,x1]of[[24,14],[56,66]])b.part(p=>rod(p,x0,-92,x1,-27,1.4,WO));
  b.part(p=>{for(let y=-117;y<-94;y++){const q=(y+117)/23,hw=3+Math.sqrt(q)*20;for(let x=ro(40-hw);x<40+hw;x++){const u=(x-40)/hw,k=mod(y,5);p.set(x,y,at(RU,ro(3.4-u*1.6-(k===4?1.5:0)+(H(fl((x+(fl(y/5)&1?3:0))/6),fl(y/5),174)-.5))));}}p.r(18,-95,45,3,WO[3]).r(18,-95,45,1,WO[5]).r(38,-121,4,5,BR[3]).r(38,-121,1,5,BR[5]);});
  b.part(p=>{p.r(6,-34,68,4,WO[4]).r(6,-34,68,1,WO[6]).r(6,-31,68,1,WO[1]);for(let x=7;x<74;x+=8)p.r(x,-43,2,9,WO[3]).r(x,-43,1,9,WO[5]);p.r(6,-44,68,2,WO[4]).r(6,-44,68,1,WO[6]);});for(const x of[14,64])b.part(p=>rod(p,x<40?10:70,-30,x<40?18:62,-22,1.2,WO));
  for(const[x,y]of[[36,-62],[22,-60],[52,-60]])b.part(p=>{p.r(x-1,y-1,9,12,WO[4]).r(x-1,y-1,9,1,WO[6]).r(x,y,7,10,0x241a30).r(x+3,y,1,10,WO[2]).r(x,y+5,7,1,WO[2]).set(x+1,y+1,ST[2]).set(x+5,y+7,ST[1]);});
  b.part(p=>door(p,31,25,WO,18));b.part(p=>lantern(p,54,-22));
  b.part(p=>{for(const[x,y]of[[62,-1],[70,-1],[66,-7]]){p.e(x,y-3,4.6,4,(u,v)=>at(CR,ro(3.2-u*1.3-v*1.2))).r(x-1,y-8,2,2,CR[2]).set(x,y-6,RU[3]);}});ivy(b,9,-30,8,26,175);for(const x of[10,22,56])canopy(b,[[x,-3,4,3]],GR.slice(1),x);shadowR(b,74,40);}],
 telescope:[4,74,8,4,b=>{
  b.part(p=>{p.e(24,-5,23,6,WO[1]).e(24,-7,23,6,(u,v)=>at(WO,ro(4.2-u*1.2-(Math.abs(Math.hypot(u,v)-.8)<.06?1.6:0))));for(let i=0;i<12;i++){const a=i*.524;p.set(24+Math.cos(a)*19.6,-7+sin(a)*5,BR[5]);}});
  b.part(p=>{rod(p,24,-34,12,-7,1.8,WO);rod(p,25,-34,38,-7,1.8,WO,2.4);rod(p,24,-34,25,-4,2,WO,3.4);p.r(15,-16,19,2,WO[3]).r(15,-16,19,1,WO[5]);});
  b.part(p=>{p.e(24,-36,8,8,(u,v)=>at(BR,ro(3-u*1.2-v*1.4))).e(24,-36,5,5,(u,v)=>{const a=Math.atan2(v,u);return Math.abs(mod(a,1.571)-.785)<.3?BR[2]:PL;}).e(24,-36,1.8,1.8,BR[5]);for(let i=0;i<12;i++)p.set(24+Math.cos(i*.524)*8.6,-36+sin(i*.524)*8.6,BR[2]);});
  b.part(p=>{rod(p,4,-23,13,-31,2.2,BR,2.6);rod(p,12,-30,26,-43,3.6,BR,3);rod(p,25,-42,42,-58,5,BR,3.2);rod(p,41,-57,46,-62,6.4,BR,3.4);for(const[x,y,w]of[[13,-31,4],[25,-42,5.4],[33,-49.6,5.4]])rod(p,x,y,x+1.5,y-1.4,w,BR,1.4);});
  b.part(p=>{rod(p,45,-61,47,-63,5.4,TE,4.4);b.set(46,-65,CR[5]);});rod(b,30,-51,35,-56,.8,BR,5);b.part(p=>rod(p,17,-41,31,-54,1.3,WO,3.6)); // finder scope
  b.part(p=>{p.r(1,-13,9,3,RU[3]).r(1,-13,9,1,RU[5]).r(2,-10,2,9,WO[4]).r(7,-10,2,9,WO[2]).r(3,-6,5,1,WO[3]);});b.part(p=>{p.r(39,-12,8,11,CR[3]).r(39,-12,8,1,CR[5]).r(39,-3,8,2,CR[1]);for(const[x,y]of[[41,-10],[44,-9],[42,-6],[45,-5]])p.set(x,y,PU[2]);p.l(41,-10,44,-9,PU[4]).l(44,-9,42,-6,PU[4]);});b.shadow(28,-1,26,5);}],
 millstone:[3,36,5,5,b=>{
  const disc=(p,y,r,h,o)=>{for(let j=h;j>=0;j--)p.e(16,y+j,r,r*.52,(u,v)=>at(ST,ro((j?2.3:4.2)-u*1.5+(H(fl(u*9),j>>1,181)-.5)*(j?1.6:.6)+(o||0))));};
  b.part(p=>{p.r(-1,-9,34,9,WO[3]).r(-1,-9,34,1,WO[5]).r(-1,-1,34,1,WO[1]);for(let x=5;x<33;x+=7)p.set(x,-7,metal[4]).r(x+2,-8,1,8,WO[1]);});b.part(p=>disc(p,-13,16,4,-.7));
  b.part(p=>{disc(p,-20,14.4,5);for(let i=0;i<10;i++){const a=i*.628;for(let d=5;d<13;d++)p.set(16+Math.cos(a+d*.04)*d,-20+sin(a+d*.04)*d*.52,ST[2]);}p.e(16,-20,4,2.2,PL).e(16,-19.4,2.8,1.4,HO[3]);p.l(24,-24,28,-18,ST[1]).l(28,-18,27,-14,ST[1]);});
  b.part(p=>{p.r(15,-33,3,13,metal[3]).r(15,-33,1,13,metal[5]).r(12,-34,9,3,WO[4]).r(12,-34,9,1,WO[6]);});b.part(p=>{p.e(30,-4,5,4,(u,v)=>at(CR,ro(3.2-u*1.3-v*1.2))).e(30,-7,2.6,1.4,CR[5]);});for(const[x,y]of[[3,-11],[5,-11],[4,-12],[24,-10],[8,-3],[11,1]])b.set(x,y,CR[5]);b.shadow(19,-1,19,5);}],
 shipwheel:[5,36,6,3,b=>{b.part(p=>{p.r(4,-4,9,4,WO[2]).r(4,-4,9,1,WO[4]).r(6,-14,5,10,WO[3]).r(6,-14,2,10,WO[5]).r(10,-14,1,10,WO[1]).r(5,-15,7,2,BR[3]).r(5,-15,7,1,BR[5]);});
  b.part(p=>{for(let i=0;i<8;i++){const a=i*.785+.2,c=Math.cos(a),s=sin(a);rod(p,8+c*2,-21+s*2,8+c*13,-21+s*13,.9,WO,3.8);p.r(ro(8+c*12.4)-1,ro(-21+s*12.4)-1,2,2,WO[5]);}for(let y=-31;y<-10;y++)for(let x=-3;x<20;x++){const d=Math.hypot(x-8,y+21);if(d<9.8&&d>6.6)p.set(x,y,d>9||d<7.2?WO[1]:at(WO,ro(4-(x-8)*.13-(y+21)*.12)));}p.e(8,-21,3,3,(u,v)=>at(BR,ro(3.6-u-v))).set(7,-22,BR[6]);
   p.r(4,-32,3,1,CR[4]);});b.part(p=>{p.l(15,-27,19,-20,CR[3]).l(16,-27,20,-20,CR[1]).l(19,-20,17,-14,CR[3]);});b.shadow(11,-1,8,2.2);}], // someone has tied off the helm
 ciderpress:[4,58,6,4,b=>{b.part(p=>{p.r(-1,-7,34,5,WO[3]).r(-1,-7,34,1,WO[5]).r(-1,-3,34,1,WO[1]).r(1,-2,4,2,WO[2]).r(27,-2,4,2,WO[2]);});
  b.part(p=>{beam(p,1,-49,4,43);beam(p,27,-49,4,43);p.r(-2,-52,36,6,WO[4]).r(-2,-52,36,1,WO[6]).r(-2,-47,36,1,WO[1]).set(2,-50,metal[5]).set(29,-50,metal[5]);});
  b.part(p=>{for(let y=-57;y<-28;y++)p.r(14,y,4,1,metal[mod(y,3)===0?1:3]).set(14,y,metal[mod(y,3)===0?2:5]);});b.part(p=>p.r(4,-57,24,3,WO[4]).r(4,-57,24,1,WO[6]).r(4,-58,3,5,WO[5]).r(25,-58,3,5,WO[3]));
  b.part(p=>{for(const[x,y,c]of[[9,-26,RU],[14,-28,GR],[19,-27,RU],[23,-26,RU],[12,-25,HO]])p.e(x,y,3,2.8,(u,v)=>at(c,ro(4-u*1.2-v*1.4)));});b.part(p=>p.r(7,-32,18,3,WO[3]).r(7,-32,18,1,WO[5]));
  b.part(p=>{for(let x=6;x<27;x++){const u=(x-16)/10.5,k=mod(x,3);p.r(x,-24,1,16,k===2?0x5a2a22:at(WO,ro(4.4-u*1.4-(k?0:-.5))));}for(const y of[-22,-12])p.r(5,y,23,2,metal[2]).r(5,y,15,1,metal[4]);});
  b.part(p=>{p.r(4,-9,24,3,WO[5]).r(4,-9,24,1,WO[6]).r(2,-8,4,3,WO[4]);});b.r(2,-5,2,3,HO[3]);b.part(p=>{p.r(-2,-6,9,7,WO[3]).r(-2,-6,3,7,WO[5]).r(-2,-3,9,1,metal[3]).r(-1,-6,7,1,HO[3]).r(0,-6,3,1,HO[5]);});b.part(p=>{p.e(30,-1,2.6,2.4,(u,v)=>at(RU,ro(4-u-v))).e(25,1,2.4,2.2,(u,v)=>at(RU,ro(4-u-v)));});b.shadow(19,-1,19,4);}],
 sign_crooked:[5,28,6,3,b=>{b.part(p=>rod(p,9,0,7,-15,1.6,WO));b.part(p=>{for(let y=0;y<13;y++)for(let x=0;x<21;x++){const Y=-23+y+ro(x*.2),X=-3+x-ro(y*.15);if((x===0||x===20)&&H(y,x,191)<.4)continue;const s=y<6?0:1;p.set(X,Y,y===6?WO[1]:at(WO,ro((s?1.9:2.5)-x*.03+(y===0||y===7?1:0)-(y===5||y===12?1:0)+(H(x>>2,y,192)-.5))));}
   // painted by somebody short: a lamp, a wobbly arrow, a heart
   const q=(x,y,c)=>p.set(-3+x-ro(y*.15),-23+y+ro(x*.2),c);for(const[x,y]of[[3,2],[2,3],[3,3],[4,3],[2,4],[4,4],[2,5],[3,5],[4,5]])q(x,y,RU[3]);q(3,4,HO[5]);for(let x=7;x<17;x++)q(x,3+(x%4===1?1:0),CR[5]);for(const[x,y]of[[15,1],[16,2],[17,3],[16,4],[15,5]])q(x,y,CR[5]);for(const[x,y]of[[5,8],[7,8],[4,9],[5,9],[6,9],[7,9],[8,9],[5,10],[6,10],[7,10],[6,11]])q(x,y,RU[4]);for(const[x,y]of[[11,9],[12,10],[13,9],[14,10],[16,9],[17,9]])q(x,y,CR[4]);
   q(1,1,metal[4]);q(19,1,metal[4]);q(10,7,metal[4]);});b.r(5,-1,3,1,GR[5]).r(10,-1,3,1,GR[4]).set(6,-2,GR[6]);b.shadow(11,-1,7,2);}],
 grave:[4,36,5,4,b=>{b.e(8,-1,11,3.4,(u,v)=>at(GR,ro(3.4-u*1.2-v)));b.part(p=>{for(let y=-22;y<-1;y++)for(let x=0;x<17;x++){const u=(x-8)/8.5,v=(y+15)/7.4;if(y<-15&&u*u+v*v>1.02)continue;p.set(x,y,at(ST,ro(4.2-u*1.4-(y+22)*.06+(H(x>>1,y>>1,195)-.5)*1.1-(y===-2?1:0))));}for(const[x,y,w]of[[5,-10,7],[6,-8,5],[5,-6,7]])p.r(x,y,w,1,ST[1]).r(x,y+1,w,1,ST[5]);p.r(0,-4,3,2,GR[4]).r(14,-6,2,3,GR[3]);});
  b.part(p=>{for(let x=-1;x<18;x++){const y=-16+ro(Math.pow((x-8)/9,2)*-1.6+1.6);p.r(x,y,1,3,x>12?CR[2]:CR[4]).set(x,y,x>12?CR[3]:CR[5]);}p.r(1,-14,3,11,CR[4]).r(1,-14,1,11,CR[5]).r(4,-13,2,7,CR[2]);p.r(1,-6,3,1,RU[3]).r(1,-4,3,1,RU[3]).r(4,-8,2,1,RU[2]).set(1,-3,CR[3]).set(3,-3,CR[3]);}); // the scarf, knotted once and left
  b.part(p=>{p.r(7,-32,3,1,BR[3]).set(6,-31,BR[3]).set(10,-31,BR[2]).r(6,-29,5,1,BR[4]).r(5,-28,7,1,BR[3]).r(6,-27,5,4,HO[1]).r(8,-27,1,4,HO[0]).r(5,-23,7,1,BR[3]);});b.part(p=>{for(const[x,y,c]of[[13,-2,PU[5]],[16,-3,CR[5]],[18,-1,RU[4]]])p.r(x,y,2,2,c).set(x,y,CR[5]);});b.set(11,-1,GR[5]).set(-1,-2,GR[5]).set(0,-1,GR[6]);b.shadow(11,0,12,3);}],
 letters:[2,26,3,3,b=>{b.part(p=>{beam(p,1,-9,3,9);beam(p,12,-9,3,9);p.r(-1,-12,18,4,WO[4]).r(-1,-12,18,1,WO[6]).r(-1,-9,18,1,WO[1]);});b.sq(3,-1,12,2);
  b.part(p=>{for(let i=0;i<5;i++){const x=1+(i*3)%3-(i===3?1:0);p.r(x,-14-i*2,10,2,CR[3+(i&1)]).r(x,-14-i*2,10,1,CR[5]).set(x+9,-13-i*2,CR[1]);}p.r(5,-22,2,10,RU[3]).r(5,-22,1,10,RU[4]).r(1,-18,11,1,RU[3]);p.r(4,-23,4,2,RU[4]);});
  b.part(p=>{p.r(12,-15,5,3,CR[4]).r(12,-15,5,1,CR[5]).l(12,-15,14,-13,CR[1]).l(16,-15,14,-13,CR[1]).set(14,-13,FI[0]);});b.part(p=>{p.r(3,-2,6,3,CR[4]).r(3,-2,6,1,CR[5]).set(6,-1,FI[0]);});b.shadow(10,0,8,2.4);}],
});
// the mill's four sails, one full turn in 64 frames, so the torn sail goes all the way round
const sails=f=>spr('sail'+f,98,98,b=>{for(let y=0;y<98;y++)for(let x=0;x<98;x++)for(let k=0;k<4;k++){const a=f/16*Math.PI/2+k*Math.PI/2+.12,c=Math.cos(a),s=sin(a),d=(x-48.5)*c+(y-48.5)*s,q=(y-48.5)*c-(x-48.5)*s;if(d<0||d>46)continue;
   if(Math.abs(q)<1.5)b.set(x,y,at(WO,ro(4+q*(s*.6-c*.8))));else if(d>10&&d<45&&q>0&&q<12){const e=q>10.6||d<11.6||d>43.4,l=mod(d-10,7)<1.1||q>5.6&&q<6.6;b.set(x,y,e?WO[4]:l?WO[2]:d>31&&k===2?0x3d2740:at(CR,ro(3.6-q*.08+(s*.3-c*.4))));}}
  b.e(48,48,4,4,(u,v)=>at(BR,ro(3.4-u-v)));b.out();});

/* per-frame effects drawn over a prop: (ctx, left x, base y, t, lit) */
const winGlow=(list,r=13)=>(c,x,y,t)=>{list.forEach(([u,v],i)=>glow(c,x+u,y+v,r,G_HON,.34+.08*sin(t/700+i*2)));};
const both=(...f)=>(...a)=>f.forEach(g=>g(...a));
const falling=(col,n,sp,h)=>(c,x,y,t)=>{for(let i=0;i<n;i++){const k=(t/(5200+i*900)+i*.43)%1;if(k>.72)continue;c.fillStyle=css(col[(i+(t/260|0))%col.length]);c.fillRect(ro(x+8+(H(i,3)-.5)*sp+sin(k*9+i)*5+k*8),ro(y-h+k*h*1.35),(t/200+i|0)%3?2:1,1);}};
const FX={
 windmill:(c,x,y,t,l)=>{if(l)for(const u of[36,22,52]){c.fillStyle=css(HO[4]);const v=u===36?-62:-60;c.fillRect(x+u,y+v,3,5);c.fillRect(x+u+4,y+v,3,5);c.fillRect(x+u,y+v+6,3,4);c.fillRect(x+u+4,y+v+6,3,4);glow(c,x+u+3,y+v+5,12,G_HON,.36+.06*sin(t/800+u));}
  c.drawImage(sails(l?fl(t/190)%64:5),x-9,y-137);if(l)glow(c,x+54,y-18,13,G_HON,.45*flick(t));}, // stopped = lit:false
 telescope:(c,x,y,t)=>{const k=t/90%46;if(k<5){c.fillStyle=css(CR[5]);const q=k<1||k>=4?0:k<2||k>=3?1:2;c.fillRect(x+46-q,y-65,1+q*2,1);c.fillRect(x+46,y-65-q,1,1+q*2);}},
 grave:(c,x,y,t,l)=>{if(!l)return;c.fillStyle=css(HO[4]);c.fillRect(x+6,y-27,5,4);c.fillStyle=css(HO[6]);c.fillRect(x+7,y-27,2,3);glow(c,x+8,y-25,20,G_HON,.55*flick(t,3));},
 maple:falling([RU[4],RU[5]],2,30,34),birch:falling([HO[4],HO[3]],2,24,38),giantoak:falling([HO[3],RU[4],HO[4]],4,70,60),
 lamp:(c,x,y,t,l)=>{if(!l)return;c.fillStyle=css(HO[4]);c.fillRect(x+5,y-37,3,7);c.fillRect(x+9,y-37,3,7);c.fillStyle=css(HO[6]);c.fillRect(x+6,y-35,2,4);c.fillRect(x+9,y-35,2,4);glow(c,x+8,y-34,26,G_HON,.62*flick(t,x*.01));},
 campfire:(c,x,y,t,l)=>{if(!l)return;glow(c,x+8,y-7,30,G_EMB,.7*flick(t));fire(c,x+8,y-3,10,15,t);},
 brazier:(c,x,y,t,l)=>{if(!l)return;glow(c,x+8,y-20,26,G_EMB,.7*flick(t));fire(c,x+8,y-14,10,14,t,1);},
 fireplace:(c,x,y,t,l)=>{if(!l)return;fire(c,x+12,y-3,8,10,t);fire(c,x+20,y-3,7,8,t,2);fire(c,x+16,y-3,8,12,t,4);glow(c,x+16,y-8,30,G_EMB,.6*flick(t));},
 forge:(c,x,y,t)=>{fire(c,x+10,y-12,8,7,t,1);fire(c,x+21,y-12,9,8,t,3);glow(c,x+16,y-14,26,G_EMB,.65*flick(t));},
 stove:(c,x,y,t)=>{glow(c,x+8,y-11,14,G_EMB,.5*flick(t));smoke(c,x+9,y-31,t*1.5);},
 candle:(c,x,y,t,l)=>{if(!l)return;[[5.5,12],[8.5,17],[11.5,10]].forEach(([u,v],i)=>{c.fillStyle=css(FI[3]);c.fillRect(fl(x+u),y-v-2-((t/110+i|0)&1),1,2);c.fillStyle=css(FI[5]);c.fillRect(fl(x+u),y-v-1,1,1);});glow(c,x+8,y-15,18,G_HON,.6*flick(t));},
 crystal:(c,x,y,t)=>{glow(c,x+8,y-14,20,G_TEAL,.5+.2*sin(t/800));const k=(t/160|0)%12;if(k<3){c.fillStyle='#fff';c.fillRect(x+6,y-20,1,1);if(k===1){c.fillRect(x+5,y-20,3,1);c.fillRect(x+6,y-21,1,3);}}},
 window:(c,x,y,t)=>glow(c,x+8,y-9,15,G_HON,.36+.06*sin(t/800)),
 reeds:(c,x,y,t)=>{const k=(t/3000)%1;c.fillStyle=css(HO[5],.8*sin(k*Math.PI));c.fillRect(ro(x+8+sin(t/900)*9),ro(y-12+sin(t/640)*6),1,1);},
 shrine:(c,x,y,t,l)=>{if(!l){glow(c,x+24,y-24,12,G_PLUM,.35+.15*sin(t/900));return;}glow(c,x+24,y-32,44,G_HON,.75*flick(t));fire(c,x+24,y-23,12,18,t);for(let i=0;i<4;i++){const a=t/900+i*1.571;c.fillStyle=css(HO[6]);c.fillRect(ro(x+24+Math.cos(a)*14),ro(y-33+sin(a)*5),1,1);}},
 mine_mouth:(c,x,y,t)=>glow(c,x+24,y-28,20,G_HON,.55*flick(t)),
 statue:(c,x,y,t)=>glow(c,x+1,y-35,9,G_HON,.4+.1*sin(t/900)),
 throne:(c,x,y,t)=>glow(c,x+8,y-40,12,G_EMB,.35+.15*sin(t/600)),
 cottage:both((c,x,y,t)=>smoke(c,x+65,y-89,t),winGlow([[15,-18],[64,-18],[40,-41],[53,-21]])),
 house:both((c,x,y,t)=>smoke(c,x+69,y-83,t,.3),winGlow([[17,-18],[64,-18],[18,-46],[52,-20]])),
 shop:both((c,x,y,t)=>smoke(c,x+19,y-85,t,.6),winGlow([[16,-13],[32,-13],[81,-18],[68,-22],[72,-48]])),
 inn:both((c,x,y,t)=>{smoke(c,x+17,y-119,t);smoke(c,x+95,y-115,t,.5);},winGlow([[15,-47],[30,-47],[82,-47],[97,-47],[17,-18],[33,-18],[81,-18],[97,-18],[56,-52],[43,-22],[69,-22]])),
 smithy:both((c,x,y,t)=>{smoke(c,x+22,y-102,t*1.3);smoke(c,x+24,y-104,t*1.1,.45);fire(c,x+18,y-10,8,8,t);fire(c,x+26,y-10,8,10,t,3);glow(c,x+22,y-12,28,G_EMB,.7*flick(t));},winGlow([[79,-18],[68,-22]])),
 chapel:both((c,x,y,t)=>glow(c,x+40,y-56,26,G_HON,.4+.1*sin(t/1100)),winGlow([[16,-20],[64,-20],[55,-20]])),
 citadel_gate:(c,x,y,t)=>{for(const u of[7,73])for(const v of[-81,-59])glow(c,x+u,y+v,12,G_EMB,.5*flick(t,u+v));glow(c,x+40,y-14,24,G_EMB,.35+.15*sin(t/900));for(let i=0;i<5;i++){const k=(t/3600+i*.2)%1;c.fillStyle=css(FI[2],1-k);c.fillRect(ro(x+28+i*6+sin(k*8+i)*4),ro(y-k*52),1,1);}},
};
const propBuf=(id,part)=>memo('B'+id+part,()=>{const a=ART[id],p=PROPS[id],mk=()=>new Buf(a[0]+p.w*16+a[2],a[1]+a[3],a[0],a[1]);const b=mk();if(part!==1)a[4](b);if(part!==0&&a[5]){const u=mk();a[5](u);b.put(u,-a[0],-a[1]);}return b;});
const propCv=(id,part)=>memo('C'+id+part,()=>propBuf(id,part).bake());
function prop(ctx,id,px,py,t=0,opt){
  const a=ART[id];if(!a)return;const x=px-a[0],y=py-a[1],lit=opt&&opt.lit!==undefined?!!opt.lit:id!=='shrine';
  if(!a[5])ctx.drawImage(propCv(id,2),x,y);
  else{ctx.drawImage(propCv(id,0),x,y);const c=propCv(id,1),h=c.height,w=c.width,s=sin(t/1150+px*.013)*.7+sin(t/470+px*.03)*.3;
    for(let j=0;j<h;j+=8){const o=ro(s*a[6]*(1-j/h));ctx.drawImage(c,0,j,w,Math.min(8,h-j),x+o,y+j,w,Math.min(8,h-j));}}
  if(FX[id])FX[id](ctx,px,py,t,lit);
}

/* ---------- scenery (battle backdrops, title) ---------- */
const MARGIN=12;
const SKY={dusk:rp('2b1f3d 3b2749 543358 77405f 9d4f5c c4684f e08c4c f2b45a f9d684'),deep:rp('241b38 33264a 4a3460 684a74 8e6480 b8828a dba798 f0ccaa'),
 wood:rp('1d2a34 263a3c 355045 4b6a4b 6c8650 98a45a c9c06c'),marsh:rp('1e2b3a 28404a 37595a 4f746a 749077 a4ab84 d2c795'),frost:rp('2e2b4c 42406a 5e5f8a 8183a8 a6a9c4 cbcbd8 ecdfd8'),void:rp('0e0913 160e1e 20142c 2d1b3c 40264f 5a3462')};
const sky=(b,w,y1,R,cl)=>{for(let y=0;y<y1;y++)for(let x=-MARGIN;x<w+MARGIN;x++){let v=y/y1*(R.length-1.02);if(cl){const n=PN(x+40,y*5,64,cl)*.65+PN(x,y*4,16,cl+1)*.35;v+=n>.56?(n-.56)*9*(.4+y/y1):0;}b.set(x,y,at(R,fl(v+dit(x,y))));}};
const ridge=(b,w,h,base,amp,seed,col,cell=64)=>{for(let x=-MARGIN;x<w+MARGIN;x++){const X=x+MARGIN,top=ro(base-amp*(PN(X,0,cell,seed,1024)*.65+PN(X,0,cell/4,seed+1,1024)*.27+PN(X,0,4,seed+2,1024)*.08));for(let y=top;y<h;y++)b.set(x,y,col(y-top,x,y));}};
// soft tree line: rows of leafy tops
const treeline=(b,w,base,ht,R,seed,step=13)=>{for(let x=-MARGIN-6;x<w+MARGIN+6;x+=step){const g=H(x,1,seed),r=step*.62+g*4,y=base-ht*(.55+g*.6);b.r(x-2,y,4,base-y+4,R[0]);canopy(b,[[x,y,r,r*.9],[x+4,y+r*.8,r*.9,r*.7]],R,seed);b.r(x-step,base,step*2,3,R[1]);}};
const tintR=(R,c,k)=>R.map(v=>mix(v,c,k));
// perspective ground sampled from a tile sheet; hz = colour the far edge melts into
const ground=(b,w,h,y0,name,hz,dark=0x24142c,fn)=>{const s=tex(name).b;for(let y=y0;y<h;y++){const d=(y-y0)/(h-y0),z=.45+.55*d,v=2.3*Math.log(z)*(h-y0)/.55;for(let x=-MARGIN;x<w+MARGIN;x++){const u=(x-w/2)/z;let c=fn?fn(u,v,x,y,d):s.get(u+512,v+512);
    const spot=1-Math.hypot((x-w/2)/(w*.62),(d-.45)*1.1);c=mix(c,hz,Math.max(0,.62-d*2.1));if(spot<.28)c=mix(c,dark,clamp((.28-spot)*.9+(dit(x,y)-.5)*.08,0,.55));else if(spot>.55)c=mix(c,hz,(spot-.55)*.22);b.set(x,y,c);}}};
const P=(b,id,x,y,tint,k,flip)=>b.put(propBuf(id,2),x-ART[id][0],y-ART[id][1],tint,k,flip);
const HZ={dusk:0xc4785a,wood:0x55714d,marsh:0x537268,cave:0x3d2c40,snow:0xb3b2cc,cit:0x46334d,void:0x2d1b3c};
// each scene: layers [drift px, paint(buf,w,h,y0)], fx(ctx,x offset fn,t,w,h,y0)
const particles={
 leaves(c,w,h,t,n=16){for(let i=0;i<n;i++){const s=5200+H(i,1)*5200,k=(t/s+H(i,2))%1,x=mod(H(i,3)*w+k*90+sin(k*11+i)*14,w+20)-10,y=k*(h+12)-6,f=(t/170+i|0)%4;c.fillStyle=css([RU[4],RU[5],HO[4],RU[3]][i&3]);if(f&1)c.fillRect(ro(x),ro(y),1,2);else{c.fillRect(ro(x),ro(y),2,1);if(!f)c.fillRect(ro(x)+1,ro(y)+1,1,1);}}},
 flies(c,w,h,t,n=16,col=HO[5],g=G_HON){for(let i=0;i<n;i++){const a=.5+.5*sin(t/(500+H(i,1)*700)+i*3);if(a<.25)continue;const x=ro(H(i,2)*w+sin(t/2300+i)*16),y=ro(h*(.25+H(i,3)*.6)+sin(t/1700+i*2)*9);if(i%3===0)glow(c,x,y,7,g,a*.7);c.fillStyle=css(col,a);c.fillRect(x,y,1,1);}},
 snow(c,w,h,t,n=70){for(let i=0;i<n;i++){const z=H(i,1),k=(t/(9000-z*5000)+H(i,2))%1;c.fillStyle=css(z>.5?SN[6]:SN[3],.5+z*.5);const q=z>.8?2:1;c.fillRect(ro(mod(H(i,3)*w-k*60*(1+z)+sin(k*12+i)*5,w)),ro(k*h),q,q);}},
 embers(c,w,h,t,n=26,R=FI){for(let i=0;i<n;i++){const k=(t/(4200+H(i,1)*5200)+H(i,2))%1;c.fillStyle=css(at(R,4-k*3.4),Math.min(1,k*8)*(1-k*.8));const q=i%7===0&&k<.5?2:1;c.fillRect(ro(mod(H(i,3)*w+k*34+sin(k*10+i)*9,w)),ro(h-k*h*.95),q,q);}},
 dust(c,w,h,t,n=20){for(let i=0;i<n;i++){c.fillStyle=css(CAVE[6],.25+.25*sin(t/900+i));c.fillRect(ro(mod(H(i,1)*w+t/160*(H(i,2)-.3),w)),ro(mod(H(i,3)*h+t/260,h)),1,1);}},
};
const mistSpr=(c,s)=>spr('mist'+c+s,256,34,b=>{for(let y=0;y<34;y++)for(let x=0;x<256;x++){const e=1-Math.abs(y-17)/17,n=PN(x,y*2,64,s)*.6+PN(x,y*3,16,s+1)*.4,a=(n+e*.55-.72)*1.6;if(a>0)b.set(x,y,c,ro(clamp(fl(a*5+dit(x,y))/5,0,1)*110));}});
const mist=(ctx,w,y,t,c,s,a=1)=>{ctx.save();ctx.globalAlpha=a;const o=ro(mod(t/s,256));for(let x=-o;x<w;x+=256)ctx.drawImage(mistSpr(c,s),x,y);ctx.restore();};
const auroraSpr=spr.bind(null,'aurora',256,60,b=>{for(let x=0;x<256;x++){const c=PN(x,0,32,91),f=PN(x,0,4,92)*.45+PN(x,0,16,93)*.75,top=ro(c*22);for(let y=0;y<34;y++){const a=f*(y<4?y/4:1-(y-4)/30);if(a>.12)b.set(x,top+y,mix(TE[6],y>18?PU[5]:TE[5],y/34),ro(fl(a*6+dit(x,y))/6*150));}}});
const aurora=(ctx,w,y,t,s,a)=>{ctx.save();ctx.globalAlpha=a;for(let x=-ro(mod(t/s,256));x<w;x+=256)ctx.drawImage(auroraSpr(),x,y);ctx.restore();};
const rays=(w,h)=>spr('rays'+w+'_'+h,w,h,b=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=mod(x+y*.55,w),k=PN(u,0,32,77,Math.ceil(w/32)*32+32)*.6+PN(u,0,8,78,512)*.4,a=(k-.56)*2.6*(1-y/h*.75);if(a>0)b.set(x,y,0xf0c867,ro(fl(a*6+dit(x,y))/6*70));}});
const SCENE={
 garden:{layers:[
  [0,(b,w,h,y0)=>{sky(b,w,y0,SKY.dusk,301);}],[2,(b,w,h,y0)=>ridge(b,w,y0+4,y0-22,34,303,(d,x,y)=>at(rp('6f4260 84495e 98535c'),fl(d/12+dit(x,y))),128)],
  [4,(b,w,h,y0)=>{ridge(b,w,y0+4,y0-8,24,306,(d,x,y)=>at(rp('7d6a49 6c6244 5a5640'),fl(d/7+dit(x,y))),128);treeline(b,w,y0-2,15,tintR(L_AMB,HZ.dusk,.35),310,17);}],
  [7,(b,w,h,y0)=>{const k=.22,c=HZ.dusk;treeline(b,w,y0+2,10,tintR(L_OAK,c,.2),312,15);P(b,'maple',118,y0+5,c,k);P(b,'cottage',18,y0+8,c,.12);P(b,'oak',-6,y0+8,c,k);P(b,'birch',w-34,y0+6,c,k);P(b,'maple',w-70,y0+5,c,k);P(b,'oak',w-108,y0+3,c,k);P(b,'scarecrow',w-140,y0+7,c,k);P(b,'hay',w-160,y0+7,c,k);for(let x=100;x<w+MARGIN;x+=16)P(b,'fence_h',x,y0+10,c,.12);}],
  [9,(b,w,h,y0)=>{ground(b,w,h,y0+8,'grass',0x9a8a50);for(const[x,y]of[[12,h-8],[w-30,h-14],[60,h-2],[w-90,h-3]])tuft(b,x,y,9,x);P(b,'bush',-6,h-2);P(b,'bush',w-10,h-4);}]],
  fx(c,o,t,w,h,y0){FX.cottage(c,18+o(7),y0+8,t);particles.leaves(c,w,h,t);}},
 village:{layers:[
  [0,(b,w,h,y0)=>sky(b,w,y0,SKY.dusk,321)],[2,(b,w,h,y0)=>ridge(b,w,y0+4,y0-30,30,323,(d,x,y)=>at(rp('6b3f62 7c4660 8d4f5e'),fl(d/12+dit(x,y))),128)],
  [4,(b,w,h,y0)=>{treeline(b,w,y0-2,30,tintR(L_AMB,0x8a5060,.45),325,19);P(b,'chapel',w/2-34,y0+1,0x8a5060,.3);}],
  [7,(b,w,h,y0)=>{const c=HZ.dusk;treeline(b,w,y0+2,12,tintR(RU,c,.2),326,16);P(b,'inn',-14,y0+8,c,.1);P(b,'shop',w-104,y0+8,c,.1);P(b,'maple',108,y0+7,c,.12);P(b,'birch',w-134,y0+7,c,.12);P(b,'lamp',134,y0+10,c,.05);P(b,'lamp',w-156,y0+10,c,.05);P(b,'barrel',w/2-34,y0+9,c,.1);P(b,'crate',w/2+24,y0+9,c,.1);}],
  [9,(b,w,h,y0)=>{const s=tex('cobble').b;ground(b,w,h,y0+8,'cobble',0xa87a68,PL,(u,v)=>mix(s.get(u+512,v+512),0x86707a,.38));P(b,'barrel',2,h-4);P(b,'hay',w-18,h-5);}]],
  fx(c,o,t,w,h,y0){FX.inn(c,-14+o(7),y0+8,t);FX.shop(c,w-104+o(7),y0+8,t);FX.lamp(c,134+o(7),y0+10,t,1);FX.lamp(c,w-156+o(7),y0+10,t,1);particles.leaves(c,w,h,t,9);particles.embers(c,w,h,t,6);}},
 woods:{layers:[
  [0,(b,w,h,y0)=>{sky(b,w,y0+6,SKY.wood);for(let x=-MARGIN;x<w+MARGIN;x+=9){const g=H(x,3,331),W=2+fl(g*4);b.r(x+g*6,0,W,y0+6,at(SKY.wood,2+fl(g*2)));}}],
  [3,(b,w,h,y0)=>{for(let i=0;i<13;i++){const x=i*32-14+H(i,1,333)*16,W=7+fl(H(i,2,333)*5);trunk(b,x,0,W,y0+4,tintR(BARK,0x4b6a4b,.62),6,i+40);}treeline(b,w,y0+2,8,tintR(L_OAK,0x55714d,.5),334,14);canopy(b,Array.from({length:20},(_,i)=>[i*22-14,6+H(i,3,333)*12,17,11]),tintR(L_OAK,0x4b6a4b,.5),335);}],
  [7,(b,w,h,y0)=>{const c=HZ.wood;P(b,'giantoak',26,y0+8,c,.16);P(b,'giantoak',w-86,y0+7,c,.16,true);for(const[x,k]of[[104,'pine'],[134,'birch'],[w-128,'pine'],[w-156,'maple'],[-8,'pine']])P(b,k,x,y0+6,c,.28);P(b,'fern',160,y0+8,c,.15);P(b,'mushroom',196,y0+8,c,.1);P(b,'fern',222,y0+8,c,.15);P(b,'log',172,y0+7,c,.2);}],
  [9,(b,w,h,y0)=>{ground(b,w,h,y0+6,'grass',0x55714d,0x1d2030);for(let i=0;i<46;i++)leaf(b,H(i,1,337)*w,y0+22+H(i,2,337)*(h-y0-26),[RU,HO,L_AMB][i%3]);P(b,'fern',-2,h-2);P(b,'fern',w-14,h-3);P(b,'mushroom',14,h-3);}],
  [13,(b,w)=>{canopy(b,Array.from({length:24},(_,i)=>[i*18-16,-3+H(i,3,339)*7+(Math.abs(i-11.5)>8?7:0),15,10]),tintR(L_OAK,0x1a2330,.5),340);b.out(0x1a2330);}]],
  fx(c,o,t,w,h){c.save();c.globalAlpha=.75+.2*sin(t/2600);c.drawImage(rays(w,ro(h*.8)),0,0);c.restore();particles.flies(c,w,h,t,18);particles.leaves(c,w,h,t,7);}},
 marsh:{layers:[
  [0,(b,w,h,y0)=>{sky(b,w,y0+4,SKY.marsh,341);b.e(w*.7,34,13,13,(u,v,x,y)=>at(CR,ro(4.6-Math.hypot(u,v)*1.4+(H(x>>2,y>>2,4)<.25?-1:0))));}],[2,(b,w,h,y0)=>{ridge(b,w,y0+6,y0-12,20,343,(d,x,y)=>at(rp('3f625f 375654 2f4a4b'),fl(d/8+dit(x,y))));}],
  [4,(b,w,h,y0)=>{for(const x of[30,84,150,236,300,350])P(b,'deadtree',x,y0-2+(x%5),0x4f746a,.62,x%4===0);treeline(b,w,y0+2,7,tintR(PI,0x4f746a,.45),345,14);}],
  [7,(b,w,h,y0)=>{const c=HZ.marsh;for(let y=y0-1;y<y0+9;y++)for(let x=-MARGIN;x<w+MARGIN;x++)b.set(x,y,at(TE,2.4+PN(x,y*6,32,346)*2+(H(x>>3,y,2)<.12?1.6:0)));P(b,'deadtree',16,y0+7,c,.2);P(b,'deadtree',w-40,y0+8,c,.2,true);P(b,'boat',w-104,y0+8,c,.15);P(b,'lamp',w-128,y0+8,c,.1);for(const x of[2,40,56,112,150,206,238,w-18])P(b,'reeds',x,y0+8,c,.18);}],
  [9,(b,w,h,y0)=>{ground(b,w,h,y0+7,'mud',0x4f746a,0x1b2030);P(b,'reeds',-4,h);P(b,'reeds',8,h+4);P(b,'reeds',w-12,h+1);P(b,'reeds',w-24,h+5);}]],
  fx(c,o,t,w,h,y0){FX.lamp(c,w-128+o(7),y0+8,t,1);mist(c,w,y0-22,t,0xa4ab84,61);mist(c,w,y0-4,t+9000,0xb4dac0,47,.8);mist(c,w,h-42,t,0x749077,37,.5);particles.flies(c,w,h,t,12,TE[6],G_TEAL);}},
 cave:{layers:[
  [0,(b,w,h,y0)=>{for(let y=0;y<y0+8;y++)for(let x=-MARGIN;x<w+MARGIN;x++){const d=Math.hypot((x-w/2)/(w*.5),(y-y0*.72)/(y0*.8));b.set(x,y,at(rp('150e1b 1f1526 2c1d33 3e2a3f 563848 74494a 955f4c'),clamp(fl(6.2-d*5.2+PN(x+20,y*1.5,32,351)*1.6-.8+dit(x,y)),0,6)));}}],
  [3,(b,w,h,y0)=>{const R=tintR(CAVE,0x3a2638,.5);for(let x=-MARGIN;x<w+MARGIN;x++){const n=PN(x+20,0,32,353,512),m=PN(x+20,0,8,354,512),e=Math.abs(x-w/2)/(w/2),t=ro(8+n*n*46+m*8+e*e*30),g=ro(y0+4-n*8-m*9-e*e*42);for(let y=0;y<t;y++)b.set(x,y,at(R,(y>t-3?3:1.4)+PN(x+20,y*.5,8,355)*1.3-e));for(let y=g;y<y0+8;y++)b.set(x,y,at(R,(y<g+2?3.6:1.5)+PN(x+20,y*.6,8,356)*1.4-e));}}],
  [7,(b,w,h,y0)=>{const c=HZ.cave;const pil=(x,W)=>b.part(p=>{for(let y=0;y<y0+8;y++){const q=y/(y0+8),hw=W*(.42+Math.pow(Math.abs(q-.5)*2,2.4)*.75)+PN(y,x,8,357)*3;for(let i=ro(-hw);i<hw;i++)p.set(x+i,y,at(CAVE,ro(2.4-i/hw*1.7+(PN(x+i+64,y*.5,8,358)-.5)*2.2-clamp((.38-q)*4,0,1.2))));}});pil(32,20);pil(w-26,22);
   P(b,'crystal',62,y0+8,c,.05);P(b,'crystal',w-78,y0+8,c,.05,true);P(b,'stalagmite',84,y0+8,c,.15);P(b,'stalagmite',w-104,y0+8,c,.15);P(b,'minecart',130,y0+8,c,.15);P(b,'boulder',w-142,y0+8,c,.2);for(const[x,l]of[[74,30],[96,22],[150,16],[230,20],[290,30],[306,18]])for(let j=0;j<l;j++){const hw=(1-j/l)*5;for(let i=ro(-hw);i<hw;i++)b.set(x+i,j,at(CAVE,2.2-i/hw-(j<8?1:0)));}}],
  [9,(b,w,h,y0)=>{ground(b,w,h,y0+7,'cave',0x5a3c48,0x150e1b);P(b,'rock',0,h-3);P(b,'stalagmite',w-16,h-2);}]],
  fx(c,o,t,w,h,y0){FX.crystal(c,62+o(7),y0+8,t);FX.crystal(c,w-78+o(7),y0+8,t+500);glow(c,w/2,y0-20,60,G_EMB,.3*flick(t/3));particles.dust(c,w,h,t);particles.embers(c,w,h,t,9);}},
 snow:{layers:[
  [0,(b,w,h,y0)=>{sky(b,w,y0+4,SKY.frost);for(let i=0;i<46;i++)b.set(H(i,1,361)*w,H(i,2,361)*60,i%5?SN[2]:SN[6]);}],
  [2,(b,w,h,y0)=>{const pk=(cx,top,s,k)=>{for(let y=top;y<y0+6;y++){const hw=(y-top)*s+PN(y,cx,8,362)*3;for(let x=ro(cx-hw);x<cx+hw;x++){const ridgeX=cx+(PN(y,cx+9,8,363)-.5)*9+(y-top)*.12,lit=x<ridgeX,sn=y<top+20+PN(x+64,cx,8,364)*22;b.set(x,y,mix(sn?(lit?SN[5]:SN[2]):lit?0x7d7ba0:0x5d5a85,0xa6a9c4,k));}}};pk(70,34,.95,.45);pk(320,28,1,.45);pk(200,14,1.1,.3);pk(132,56,1.1,.25);pk(262,52,1,.22);}],
  [4,(b,w,h,y0)=>{for(let x=-14;x<w+10;x+=17)P(b,'snowpine',x+H(x,1,365)*8,y0+2-H(x,2,365)*8,0x9a9dbd,.55);}],
  [7,(b,w,h,y0)=>{const c=HZ.snow;ridge(b,w,y0+10,y0+6,9,366,(d)=>d<1?SN[6]:d<4?SN[4]:SN[3]);for(const[x,k]of[[4,'snowpine'],[34,'snowpine'],[64,'snowpine'],[w-20,'snowpine'],[w-48,'snowpine'],[w-84,'deadtree'],[w-116,'snowpine']])P(b,k,x,y0+7,c,.14);P(b,'lamp',108,y0+8,c,.05);P(b,'rock',w-138,y0+8,c,.2);}],
  [9,(b,w,h,y0)=>{ground(b,w,h,y0+7,'snow',0xcfcddd,0x4a4872);P(b,'rock',2,h-4,SN[3],.2);P(b,'bush',w-14,h-3,SN[4],.5);}]],
  fx(c,o,t,w,h,y0){aurora(c,w,6,t,43,.75+.2*sin(t/2100));aurora(c,w,16,-t,29,.5+.2*sin(t/1600));
   FX.lamp(c,108+o(7),y0+8,t,1);particles.snow(c,w,h,t);}},
 citadel:{layers:[
  [0,(b,w,h,y0)=>{const R=rp('1b1224 261a30 35243f 46334d 5d4761 786078');stoneWall(b,-MARGIN,0,w+MARGIN*2,y0+10,R,371,17,9);b.sh(-MARGIN,0,w+MARGIN*2,y0+10,(c,i,j)=>mix(c,0x1b1224,clamp(.62-j/y0*.5,0,1)));
    for(let x=24;x<w;x+=84)b.part(p=>{for(let y=14;y<y0-18;y++)for(let i=0;i<30;i++){const u=(i-14.5)/15,v=(y-30)/16,d=v<0?Math.hypot(u,v):Math.abs(u);if(d<1)p.set(x+i-7,y,d>.84?R[5]:(i%10===4||y%16===0)?R[0]:at(SKY.dusk,ro(1.5+(y-14)/(y0-30)*4+(H(i>>2,y>>2,x)-.5)*1.4)));}p.r(x-9,y0-18,34,3,R[5]);});}],
  [6,(b,w,h,y0)=>{const R=rp('241930 34253f 47344e 604a64 7d6580 9f869c c5adb8');for(let k=-1;k<6;k++){const x=66+k*84;b.part(p=>{for(let y=0;y<y0+8;y++)for(let i=0;i<22;i++)p.set(x+i-11,y,at(R,ro(4.3-i*.17-(i%5===4?1.2:0)-(y<34?1.4:0)+(H(i,y>>2,x)<.05?-1:0))));p.r(x-15,y0-2,30,12,R[3]).r(x-15,y0-2,30,2,R[6]).r(x-15,y0+8,30,2,R[1]).r(x-15,20,30,7,R[4]).r(x-15,20,30,1,R[6]).r(x-15,26,30,1,R[1]);});
     b.part(p=>{for(let y=32;y<88;y++)for(let i=0;i<14;i++)if(y<80||Math.abs(i-6.5)>(80-y)*-.9)p.set(x-7+i,y,i<1||i>12?HO[2]:at(RU,2.4-(i%5===4?1:0)-(y<36?1:0)));p.r(x-9,30,18,2,HO[3]).e(x,54,4,4,HO[3]).e(x+1.4,54,3,3,RU[1]);});}P(b,'brazier',14,y0+10);P(b,'brazier',w-30,y0+10);P(b,'statue',w/2-50,y0+9);P(b,'statue',w/2+36,y0+9);}],
  [9,(b,w,h,y0)=>{const R=rp('241930 33243d 46334d 5b4660 745d74 927a8c');ground(b,w,h,y0+8,'brickfloor',0x46334d,0x150d19,(u,v,x,y,d)=>{const a=fl((u+1024)/22),q=fl((v+1024)/22),m=mod(u,22),n=mod(v,22);if(Math.abs(u)<34){if(Math.abs(u)>30)return HO[2];if(Math.abs(u)>28)return RU[0];return mod(u+v,14)<1||mod(u-v,14)<1?RU[3]:RU[2];}if(m<1||n<1.2)return R[0];return at(R,((a+q)&1?3.2:2.1)+(m<2||n<2.4?1:0)+(H(a,q,3)-.5)*.9);});}]],
  fx(c,o,t,w,h,y0){for(let x=66-84;x<w+84;x+=84)glow(c,x-42+o(0),62,30,G_EMB,.2+.05*sin(t/900+x));FX.brazier(c,14+o(6),y0+10,t,1);FX.brazier(c,w-30+o(6),y0+10,t+300,1);FX.statue(c,w/2-50+o(6),y0+9,t);FX.statue(c,w/2+36+o(6),y0+9,t);particles.embers(c,w,h,t,20);}},
 hollow:{layers:[
  [0,(b,w,h,y0)=>{const cx=w/2,cy=60;for(let y=0;y<h;y++)for(let x=-MARGIN;x<w+MARGIN;x++){const dx=x-cx,dy=(y-cy)*1.35,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),s=sin(a*3+d*.075)*.5+sin(a*5-d*.045)*.35;let v=d<30?0:5.4-(d-30)*.032+s*1.25;b.set(x,y,at(SKY.void,fl(v+dit(x,y))));}
    b.e(cx,cy,29,22,0x08050c);for(let i=0;i<220;i++){const a=i/220*6.283,r=1+H(i,1,381)*.09;b.set(cx+Math.cos(a)*29*r,cy+sin(a)*22*r,i%7?PU[4]:HO[4]);if(i%2)b.set(cx+Math.cos(a)*30.5*r,cy+sin(a)*23*r,i%5?PU[3]:RU[4]);}for(let i=0;i<70;i++)b.set(H(i,4,382)*w,H(i,5,382)*y0,i%6?PU[4]:TE[5]);}],
  [4,(b,w,h,y0)=>{const isl=(cx,y,W,D)=>b.part(p=>{for(let x=ro(-W);x<W;x++){const u=x/W,g=PN(x+64,cx,8,384),dep=(1-u*u)*D*(.6+g*.7);for(let j=0;j<dep;j++)p.set(cx+x,y+j-ro((1-u*u)*3),j<2?PU[5]:at(CAVE,ro(3-j/dep*2.4-u+(H(cx+x>>1,j>>1,4)-.5))));}});isl(52,66,30,30);isl(w-54,54,34,34);isl(112,100,15,16);isl(w-120,98,13,14);P(b,'deadtree',42,64,0x2d1b3c,.35);P(b,'pillar',w-62,52,0x2d1b3c,.3);P(b,'lamp',w-40,54,0x2d1b3c,.3);P(b,'statue',66,64,0x2d1b3c,.3);}],
  [7,(b,w,h,y0)=>{ridge(b,w,y0+12,y0+5,16,386,(d,x)=>d<1?PU[4]:at(rp('3b2742 2c1c35 21142a'),d/5),32);for(const x of[6,38,w-26,w-60])P(b,'stalagmite',x,y0+8,0x2d1b3c,.35);P(b,'pillar',22,y0+8,0x2d1b3c,.3);P(b,'pillar',w-42,y0+8,0x2d1b3c,.3);}],
  [9,(b,w,h,y0)=>ground(b,w,h,y0+7,'ash',0x40264f,0x0c0711,(u,v,x,y)=>{const e=voro(u+512,v+512,32,388).e;return e<1.2?PU[5]:e<2.6?PU[3]:mix(tex('ash').b.get(u+512,v+512),PU[1],.5);})]],
  fx(c,o,t,w,h,y0){const cx=w/2+o(0),cy=60;glow(c,cx,cy,64,G_PLUM,.45+.15*sin(t/1100));for(let i=0;i<40;i++){const k=1-(t/(5200+H(i,1)*3000)+H(i,2))%1,a=H(i,3)*6.283+(1-k)*3.4,r=28+k*170;c.fillStyle=css(i%4?PU[5]:HO[5],Math.min(1,(1-k)*3)*.9);const x=ro(cx+Math.cos(a)*r),y=ro(cy+sin(a)*r*.75);if(y<h)c.fillRect(x,y,1,1);}
   for(let i=0;i<7;i++){const x0=i*(w/6),l=34+sin(t/1300+i*2)*14;for(let j=0;j<l;j+=2){c.fillStyle=css(0x08050c,.75*(1-j/l));c.fillRect(ro(x0+sin(j*.16+t/600+i)*5),y0+12-j,3,2);}}mist(c,w,y0-10,t,0x6d4a74,43,.8);FX.lamp(c,w-40+o(4),54,t,1);}},
};
const sceneLayers=(key,layers,w,h,y0)=>memo('SC'+key+w+'_'+h,()=>layers.map(([amp,fn])=>{const b=new Buf(w+MARGIN*2,h,MARGIN,0);fn(b,w,h,y0);return[amp,b.bake()];}));
const drift=(t,amp)=>ro(sin(t/6500)*amp*.8);
function scene(ctx,key,S,w,h,t,y0){ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();const o=a=>drift(t,a);for(const[a,c]of sceneLayers(key,S.layers,w,h,y0))ctx.drawImage(c,o(a)-MARGIN,0);S.fx(ctx,o,t,w,h,y0);ctx.restore();}
function backdrop(ctx,biome,w,h,t=0){const k=SCENE[biome]?biome:'garden';scene(ctx,k,SCENE[k],w|0,h|0,t,ro(h*.56));}

/* title: the valley at dusk seen from the lampkeeper's hill */
const HILL=(x,w)=>{const u=x/w;return 158-30*Math.exp(-((u-.24)**2)/.03)+16*Math.exp(-((u-.52)**2)/.02)-20*Math.exp(-((u-.93)**2)/.014);};
const TITLE={layers:[
 [0,(b,w,h)=>{sky(b,w,122,SKY.dusk,401);for(let i=0;i<90;i++){const y=H(i,2,402)*64;b.set(H(i,1,402)*w,y,i%6?PU[5]:CR[5]);}
   b.e(w*.56,120,46,34,(u,v,x,y)=>{const d=Math.hypot(u,v);return d+dit(x,y)*.22<.95?at(SKY.dusk,ro(8.4-d*2)):b.get(x,y);});}],
 [1,(b,w,h)=>{ridge(b,w,132,108,42,403,(d,x,y)=>at(rp('8a4a62 7a4462 6b3f60'),fl(d/11+dit(x,y))),128);
   b.part(p=>{const x=w*.72,c=0x5a3557;p.r(x,58,10,40,c).r(x+16,52,12,46,c).r(x-14,68,8,32,c).r(x-14,76,46,28,c);for(let j=0;j<12;j++){p.r(x+5-j*.4,46+j,ro(j*.9)+1,1,c).r(x+22-j*.5,40+j,ro(j*1.1)+1,1,c);}p.r(x-14,70,8,1,0x9d4f5c).r(x,58,3,40,0x6d4060).r(x+16,52,3,46,0x6d4060);p.r(x+21,60,2,4,FI[3]).r(x+4,66,2,3,FI[2]).r(x-11,74,2,3,FI[2]);},0x4a2c4c);}],
 [2,(b,w,h)=>{ridge(b,w,140,118,26,405,(d,x,y)=>at(rp('a06a4e 86604c 6b534a 554749'),fl(d/6+dit(x,y))),128);treeline(b,w,124,7,tintR(L_AMB,0x9d5a58,.5),406,11);}],
 [3,(b,w,h)=>{for(let y=122;y<h;y++)for(let x=-MARGIN;x<w+MARGIN;x++){const q=(y-122)/40,s=Math.abs(x-w*.56)/(26+q*70);b.set(x,y,at(rp('1f3a4a 2b4f5a 55606a 9a6a5e d98d55 f6c86c'),fl(clamp(3.9-s*3-q*.9+PN(x,y*7,16,407)*1.6-.5,0,5)+dit(x,y)*.9)));}
   const isl=(cx,y,W)=>{for(let x=-W;x<W;x++){const t=ro((1-(x/W)**2)*6);for(let j=-t;j<3;j++)b.set(cx+x,y+j,j<-t+2?GR[5]:j<0?GR[3]:j<1?SO[2]:TE[1]);}};
   isl(w*.4,132,72);isl(w*.86,134,70);// far village: tiny houses, a spire, round trees
   const tree=(x,y,r,R)=>b.part(p=>{p.r(x,y-3,1,3,WO[1]);p.e(x,y-r-1,r,r*.95,(u,v,X,Y)=>at(R,ro(3-u*1.2-v*1.5+(H(X>>1,Y>>1,5)-.5)*1.3)));},0x4a2c4c);
   const mini=(x,y,W,hh,R,sp)=>b.part(p=>{p.r(x,y-hh,W,hh,CR[2]).r(x+W-3,y-hh,3,hh,CR[1]);for(let j=0;j<7;j++)p.r(x-2+ro((6-j)*.7),y-hh-7+j,W+4-ro((6-j)*1.4),1,at(R,j%3===2?2:3)).set(x-2+ro((6-j)*.7),y-hh-7+j,R[5]);for(let i=2;i<W-2;i+=5)p.r(x+i,y-hh+2,2,2,HO[5]);p.r(x+(W>>1),y-4,2,4,WO[1]);if(sp){p.r(x+W/2-3,y-hh-16,6,12,CR[3]).r(x+W/2+1,y-hh-16,2,12,CR[1]).r(x+W/2-1,y-hh-13,2,3,HO[5]);for(let j=0;j<7;j++)p.r(ro(x+W/2-j*.6),y-hh-23+j,ro(j*1.2)+1,1,TE[4]);}},0x4a2c4c);
   for(const[x,y,r,R]of[[.425,127,5,RU],[.475,126,6,L_BIRCH],[.55,130,4,RU],[.7,130,5,L_AMB],[.755,128,6,RU]])tree(ro(w*x),y,r,R);
   mini(168,130,14,7,RU);mini(188,129,17,8,TE,1);mini(265,133,11,6,HO);mini(280,131,14,7,PU);tree(180,133,4,L_OAK);tree(260,134,3,L_OAK);}],
 [5,(b,w,h)=>{const s=tex('grass').b,pth=tex('path').b;for(let x=-MARGIN;x<w+MARGIN;x++){const top=ro(HILL(x,w)+PN(x+20,0,8,408,512)*3);for(let y=top;y<h;y++){const d=y-top,px=92+(y-134)*1.35+sin((y-130)*.075)*13,pw=5+(y-134)*.13;let c=s.get(x+30,y);if(y>133&&Math.abs(x-px)<pw+PN(x+20,y,4,409))c=Math.abs(x-px)<pw-1?pth.get(x+20,y):DI[1];
     c=d<1?HO[4]:d<2?GR[6]:d<4?mix(c,HO[3],.35):c;const lit=Math.hypot(x-98,(y-140)*1.7);c=lit<64?mix(c,HO[3],(1-lit/64)*.3):mix(c,PL,clamp((lit-64)/300+d/190,0,.55));b.set(x,y,c);}}}],
 [6,(b,w,h)=>{P(b,'oak',4,146,PL,.12);P(b,'maple',30,140,PL,.08);P(b,'cottage',56,140);P(b,'birch',134,146,PL,.06);P(b,'lamp',118,160);P(b,'barrel',42,143);P(b,'hay',26,147);for(let x=-12;x<44;x+=16)P(b,'fence_h',x,158);P(b,'signpost',156,172);P(b,'scarecrow',12,176);for(let j=0;j<3;j++)for(let i=0;i<5;i++){b.put({w:17,h:24,...cropBuf(['gourd','emberroot','moonberry'][j],2+((i+j)&1))},-8+i*13,166+j*12);}
   P(b,'giantoak',w-66,166,PL,.1);P(b,'bush',w-92,158);P(b,'log',w-104,176);P(b,'mushroom',w-72,172);P(b,'rock',w-124,166);P(b,'campfire',w-132,186);P(b,'stump',w-154,190);}],
 [9,(b,w,h)=>{for(let x=-MARGIN;x<w+MARGIN;x++){const g=H(x,1,411),e=Math.abs(x/w-.5)*2;for(let j=0,n=1+g*5+e*e*(8+g*13);j<n;j++)b.set(x+ro((g-.5)*j*.5),h-j,mix(at(GR,j/n*4.4),PL,.5-e*.1));if(g>.94)b.r(x,h-ro(6+e*e*16),2,2,PETAL[fl(g*97)%4][0]);}P(b,'fern',4,h-1,PL,.3);P(b,'fern',w-22,h,PL,.3);P(b,'reeds',w-6,h+3,PL,.3);}]],
 fx(c,o,t,w,h){for(let i=0;i<14;i++){const a=.5+.5*sin(t/(600+i*90)+i*2);if(a>.6){c.fillStyle=css(CR[5],a);const x=ro(H(i,1,402)*w),y=ro(H(i,2,402)*50);c.fillRect(x,y,1,1);if(a>.92){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3);}}}
  glow(c,w*.56+o(0),116,70,G_EMB,.35+.08*sin(t/1900));glow(c,w*.72+22+o(1),62,12,G_EMB,.6*flick(t));
  for(let i=0;i<26;i++){const y=126+i*1.3,k=sin(t/420+i*1.9),x=w*.56+o(3)+k*(4+i*.7)+(H(i,3)-.5)*i*2.6;if(HILL(x,w)<y+2)continue;c.fillStyle=css(i%3?HO[4]:HO[6],.55+.3*k);c.fillRect(ro(x),ro(y),3+(i%4),1);}
  mist(c,w,112,t,0xe8a878,67,.5);
  const f=o(6);FX.cottage(c,56+f,140,t);FX.lamp(c,118+f,160,t,1);FX.campfire(c,w-132+f,186,t,1);
  for(const[x,y]of[[174,126],[196,124],[196,109],[270,129],[286,127]])glow(c,x+o(3),y,9,G_HON,.4+.08*sin(t/800+x));
  particles.leaves(c,w,h,t,8);particles.embers(c,w,h,t,34);particles.flies(c,w,h,t,8);}};
const cropBuf=(id,s)=>{const b=new Buf(17,24);CROP[id](b,s);b.out();return{d:b.d,a:b.a};};
/* dark title: the same hill on the first night of the vigil. Night drains every colour; one lantern gives a few of them back */
const NIGHT=rp('0b0a16 100f20 15162c 1b1e39 232845 2d3452 3b4461 505a74 69748a'),HOLE=[.56,92,21],LAN=[-145,176];
const NIGHT_WATER={0x1f3a4a:0x1b2340,0x2b4f5a:0x1f2a4a,0x55606a:0x171d38,0x9a6a5e:0x11142a,0xd98d55:0x0c0d1c,0xf6c86c:0x090813,0x5a3557:0x1a1930,0x6d4060:0x2b3050,0x9d4f5c:0x2b3050,0x4a2c4c:0x0d0c18}; // the sun's path on the lake becomes the hole's
const NIGHT_GLASS=new Set([...HO.slice(2),FI[2],FI[3],FI[4]]);
const night=c=>mix(at(NIGHT,ro(((c>>16)*.3+(c>>8&255)*.59+(c&255)*.11)/255*8.4-.3)),c,.1);
const nightSky=(b,w,h)=>{const hx=w*HOLE[0],[,hy,hr]=HOLE;
  for(let y=0;y<h;y++)for(let x=-MARGIN;x<w+MARGIN;x++){const d=Math.hypot(x-hx,y-hy),a=Math.atan2(y-hy,x-hx),n=PN(x+40,y*5,64,421)*.65+PN(x,y*4,16,422)*.35;
    let v=1.05+y/122*2.8+(n>.55?(n-.55)*7:0);v-=clamp(1.5-(d-hr)/26,0,1.5)*1.5;                                  // the sky thins out around it
    v+=clamp(1-Math.abs(d-hr-15-PN((a+4)*30,0,16,423)*9)/3,0,1)*(.55+.45*sin(a*2+1))*1.1;                       // a broken outer ring
    b.set(x,y,d<hr?0x07060e:d<hr+1.2?(sin(a*3+.6)>-.55?0x7f93a8:0x46526e):d<hr+2.3&&sin(a*2-.8)>.1?0x46526e:at(NIGHT,fl(clamp(v,0,5)+dit(x,y))));}
  for(let i=0;i<64;i++){const x=H(i,1,402)*w,y=H(i,2,402)*74;if(Math.hypot(x-hx,y-hy)>hr+26)b.set(x,y,i%7?0x3b4461:0x8c9db0);}};
const keeper=(b,x,y)=>{ // Aldric from behind, knees up, in a coat too big for him
  b.part(p=>{p.r(x-9,y-3,19,3,0x231630).r(x-8,y-5,17,2,0x231630).r(x-7,y-10,14,6,0x231630).r(x-6,y-12,12,2,0x3a2843).r(x-6,y-10,1,6,0x3a2843).r(x+1,y-11,4,8,0x3a2843);
    p.r(x+5,y-11,2,3,0xc9602f).r(x+6,y-8,1,3,0x93392f).r(x+7,y-5,2,2,0xc9602f).r(x+4,y-3,6,1,0x93392f).r(x+8,y-2,2,2,0xc9602f).r(x,y-9,1,9,0x15101f).r(x-5,y-2,1,2,0x3a2843);},0x0b0a16);
  b.part(p=>{p.r(x-3,y-21,7,1,0x33233a).r(x-4,y-20,9,7,0x33233a).r(x-3,y-13,7,3,0x33233a).r(x-2,y-10,2,2,0x33233a).r(x+2,y-10,1,1,0x4f3846);
    p.r(x+1,y-20,2,8,0x4f3846).r(x+3,y-19,1,7,0x74544f).r(x+4,y-19,1,5,0xb8743e).r(x-1,y-21,1,5,0x1d1424).r(x-3,y-18,1,4,0x4f3846);},0x0b0a16);};
const TITLE_DARK={layers:TITLE.layers.map(([amp,fn],i)=>[amp,(b,w,h,y0)=>{if(!i)return nightSky(b,w,h);fn(b,w,h,y0);const lx=w+LAN[0],ly=LAN[1];
  if(i===5)for(const[x,y,W,HH]of[[65,116,13,11],[114,116,13,11],[91,94,11,11],[107,112,8,11]])b.sh(x,y,W,HH,(c,u,v)=>NIGHT_GLASS.has(c)?(u+v===7?0x4a5474:0x100f20):c);
  b.sh(-MARGIN,0,w+MARGIN*2,h,(c,u,y)=>{if(i<4&&NIGHT_WATER[c])return NIGHT_WATER[c];if(i<4&&(c===HO[5]||c===FI[2]||c===FI[3]))return NIGHT[1];
    const x=u-MARGIN,n=night(c),k=i<4?0:clamp(1.12-Math.hypot((x-lx)/46,(y-ly-9)/25),0,1);return k?mix(n,mix(c,0xffa94a,.12),fl(k*5+dit(x,y))/5*.92):n;});
  if(i===5){keeper(b,lx-19,ly+15);b.part(p=>{p.r(lx-1,ly-7,3,1,HO[2]).r(lx-2,ly-6,5,1,HO[4]).r(lx-2,ly-5,5,5,FI[3]).r(lx-1,ly-4,2,3,FI[5]).r(lx-2,ly,5,1,HO[2]);});}}]),
 fx(c,o,t,w,h){const hx=w*HOLE[0]+o(0),[,hy]=HOLE;
  for(let i=0;i<9;i++){const k=(t/(9000+H(i,1,431)*9000)+H(i,2,431))%1,a=H(i,3,431)*6.28+k*1.4,r=22+(1-k)*(70+H(i,4,431)*60),y=hy+sin(a)*r*.6;const X=hx+Math.cos(a)*r;if(y>84||X>w*.68)continue;c.fillStyle=css(0xb9c6cf,sin(k*Math.PI)*.8);c.fillRect(ro(X),ro(y),1,1);} // stars, going in
  mist(c,w,114,t,0x3b4461,83,.6);
  const x=w+LAN[0]+o(6),y=LAN[1];glow(c,x,y-3,46,G_EMB,.34*flick(t));glow(c,x,y-3,22,G_HON,.8*flick(t));
  for(let i=0;i<5;i++){const q=sin(t/520+i*1.9),yy=152+i*4;c.fillStyle=css(HO[3],.3+.22*q);c.fillRect(ro(w+LAN[0]-26+i*2+o(3)+q*3),yy,2+(i&1),1);} // its one reflection
  for(let i=0;i<4;i++){const k=(t/(3600+i*700)+i*.27)%1;c.fillStyle=css(at(FI,4-k*3),1-k);c.fillRect(ro(x+sin(k*7+i)*4),ro(y-7-k*26),1,1);}
  for(let i=0;i<26;i++){const k=(t/(15000+H(i,1,433)*9000)+H(i,2,433))%1;c.fillStyle=css(0x69748a,.5*Math.min(1,k*8,(1-k)*8));c.fillRect(ro(mod(H(i,3,433)*w+sin(k*9+i)*9-k*24,w)),ro(k*h),1,1);}}}; // ash
function title(ctx,w,h,t=0,o){const d=o&&o.dark;scene(ctx,d?'titleDark':'title',d?TITLE_DARK:TITLE,w|0,h|0,t,ro(h*.56));}

/* warm every static cache so the first frame of a map does not hitch */
let ready=false;
function init(){if(ready)return;ready=true;for(const k in SHEETS)tex(k);waterFrames();lavaFrames();for(const id in ART){if(ART[id][5]){propCv(id,0);propCv(id,1);}else propCv(id,2);}}
return{init,TILE_SOLID,PROPS,tile,plot,prop,chest,crop,backdrop,title};
})();
