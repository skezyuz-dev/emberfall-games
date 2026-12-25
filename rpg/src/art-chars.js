// EMBERFALL character art. All sprites are drawn into a small software pixel buffer (class G), outlined in plum,
// baked once to an offscreen canvas and cached. Everything is designed facing RIGHT; mirroring keeps the light upper-left.
const ARTC=(()=>{
'use strict';
const {sin,cos,PI,min,max,floor,round,hypot,abs}=Math, TAU=PI*2;
const C=(h,a=255)=>((a<<24)|(parseInt(h.slice(5,7),16)<<16)|(parseInt(h.slice(3,5),16)<<8)|parseInt(h.slice(1,3),16))>>>0;
const ramp=s=>s.split(' ').map(h=>C('#'+h));
const INK=C('#2a1a2e'), SHADOW=C('#2a1a2e',90), CREAM=C('#fff3d2'), WHITE=C('#fffaf0');
// ramps run dark -> light; shadows lean plum, highlights lean honey
const R={
  rust:ramp('5c2434 93392f c9602f f0964a'), gold:ramp('7a4326 b8742c e6a93c ffdf83'), plum:ramp('38213f 553060 7d4a7e ab74a0'),
  moss:ramp('2f3a38 4b5f38 74893e adb85c'), teal:ramp('22344d 2c5b6b 3f8c8c 7fc8b2'), cream:ramp('8d6a74 c5a08a ecd3a8 fff3d2'),
  stone:ramp('3d3149 5f4f68 8b7c8c bdb0ae'), brown:ramp('3b2234 603735 8a5439 bb804c'), red:ramp('541e33 8c2b38 c4433c ee7d58'),
  fire:ramp('c4433c f0793a ffbe4a fff3c4'), ice:ramp('4d5284 7595b8 abd4d8 effaf0'), void:ramp('1e1329 2e1c3e 462c5a 684682'),
  umber:ramp('542c34 8f523c c58554 e8b07a'), curl:ramp('2b1a30 47293a 6a3f42 94604c'), chestnut:ramp('4a2832 764234 a5683e d29a58'), dusk:ramp('33233a 4f3846 74544f a07a64'),
  steel:ramp('4a4260 7a7a90 b0b6b8 f2efdc'), slate:ramp('363450 4e5872 73869a a7b9bb'), ash:ramp('4b3f50 75676f a39590 d3c6b4'),
  fair:ramp('9c5349 d28d68 f3c092 ffdfb4'), tan:ramp('7e4040 b87350 e0a271 f7cb94'), dark:ramp('422233 6e3b39 985a42 c2835a'),
  pale:ramp('75586a a88a8a d3bba8 eedfc6'), silver:ramp('6d6278 9d95a0 cfc8c0 f6efdc'), red_hair:ramp('5e2230 9a3a2c cc5b2c ee9048'),
  ivory:ramp('a0665c d9a488 f2d0ac ffebcc'), char:ramp('231630 3a2843 57405c 7d6478'), wood:ramp('4a2b36 744736 9d6a41 c99656'), ghost:ramp('2c5b6b 4f9a98 9adcc4 f1fbe6')
};
const dk=r=>[r[0],r[0],r[1],r[2]], lt=r=>[r[1],r[2],r[3],r[3]];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=t=>{t=clamp(t);return t*t*(3-2*t);};
const hash=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
const bz=(a,b,c,n=9)=>Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return[s*s*a[0]+2*s*t*b[0]+t*t*c[0],s*s*a[1]+2*s*t*b[1]+t*t*c[1]];});
const tone=(c,l)=>typeof c==='number'?c:c[l>.6?3:l>-.12?2:l>-.6?1:0];
const pool={};

class G{ // pixel buffer with an inverse-mapped transform (scale, squash, lean, translate, mirror) so shapes never blur
  constructor(w,h,ox,oy){Object.assign(this,{w,h,ox,oy,sc:1,sx:1,sy:1,lean:0,tx:0,ty:0});this.b=new Uint32Array(w*h);}
  X(u,v){return this.ox+this.sc*this.sx*(u+this.tx-this.lean*(v+this.ty));}
  Y(v){return this.oy+this.sc*this.sy*(v+this.ty);}
  at(x,y,fn){this.tx+=x;this.ty+=y;fn(this);this.tx-=x;this.ty-=y;}
  scan(a,b,c,d,fn){
    const xs=[this.X(a,b),this.X(c,b),this.X(a,d),this.X(c,d)],S=this.sc*this.sx,T=this.sc*this.sy;
    const x0=max(0,floor(min(...xs))),x1=min(this.w-1,floor(max(...xs))),y0=max(0,floor(this.Y(b))),y1=min(this.h-1,floor(this.Y(d)));
    for(let y=y0;y<=y1;y++){const V=(y+.5-this.oy)/T,v=V-this.ty;
      for(let x=x0;x<=x1;x++){const k=fn((x+.5-this.ox)/S+this.lean*V-this.tx,v);if(k)this.b[y*this.w+x]=k;}}
  }
  light(nx,ny){return -(nx*.6*(this.sx<0?-1:1)+ny*.8);}
  r(x,y,w,h,c){ // crisp rect, at least one device pixel
    const x0=round(min(this.X(x,y),this.X(x+w,y))),y0=round(this.Y(y)),W=max(1,round(w*this.sc)),H=max(1,round(h*this.sc));
    for(let j=max(0,y0);j<min(this.h,y0+H);j++)for(let i=max(0,x0);i<min(this.w,x0+W);i++)this.b[j*this.w+i]=c;
  }
  box(x,y,w,h,c,rd=0){ // lit block: bright left column, dark right column and bottom row
    this.scan(x,y,x+w,y+h,(u,v)=>{
      if(u<x||v<y||u>=x+w||v>=y+h)return 0;
      const l=u-x,rr=x+w-u,t=v-y,b=y+h-v;
      if(rd&&min(l,rr)<rd&&min(t,b)<rd)return 0;
      const L=this.sx<0?rr:l,Q=this.sx<0?l:rr;
      return typeof c==='number'?c:c[Q<1||b<1?1:L<1||(t<1&&Q>2)?3:2];});
  }
  ell(cx,cy,rx,ry,c,o={}){
    const n=o.n||2,co=cos(o.rot||0),si=sin(o.rot||0),m=o.rot?max(rx,ry):0;
    this.scan(cx-(m||rx),cy-(m||ry),cx+(m||rx),cy+(m||ry),(u,v)=>{
      if(o.clip&&!o.clip(u-cx,v-cy))return 0;
      const a=((u-cx)*co+(v-cy)*si)/rx,b=((v-cy)*co-(u-cx)*si)/ry;
      if((n===2?a*a+b*b:abs(a)**n+abs(b)**n)>1)return 0;
      return tone(c,this.light(a*co-b*si,b*co+a*si)+(o.b||0));});
  }
  tube(p,r0,r1,c){ // tapered, lit stroke through a polyline
    const M=max(r0,r1),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),N=p.length-1;
    this.scan(min(...xs)-M,min(...ys)-M,max(...xs)+M,max(...ys)+M,(u,v)=>{
      let best=1,nx=0,ny=0;
      for(let i=0;i<N;i++){const[ax,ay]=p[i],dx=p[i+1][0]-ax,dy=p[i+1][1]-ay,t=clamp(((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy||1));
        const r=lerp(r0,r1,(i+t)/N),ex=(u-ax-dx*t)/r,ey=(v-ay-dy*t)/r,d=hypot(ex,ey);if(d<best){best=d;nx=ex;ny=ey;}}
      return best<1?tone(c,this.light(nx,ny)):0;});
  }
  cap(a,b,c,d,r0,r1,col){this.tube([[a,b],[c,d]],r0,r1,col);}
  poly(p,c){
    const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys);
    this.scan(x0,y0,x1,y1,(u,v)=>{let k=false;
      for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>v)!==(p[j][1]>v)&&u<(p[j][0]-p[i][0])*(v-p[i][1])/(p[j][1]-p[i][1])+p[i][0])k=!k;
      return k?tone(c,this.light((u-x0)/(x1-x0||1)*2-1,(v-y0)/(y1-y0||1)*2-1)):0;});
  }
  part(fn,ol=INK,inner=false){ // draw a piece on its own layer with its own outline; inner = outline only over existing pixels ('soft' = plum elsewhere)
    const k=this.b.length,b=(pool[k]||(pool[k]=[])).pop()||new Uint32Array(k),keep=this.b;
    b.fill(0);this.b=b;fn(this);if(ol&&!inner)this.outline(ol);
    const w=this.w;this.b=keep;
    if(inner)for(let i=0;i<k;i++)if(!b[i]&&(keep[i]||inner==='soft')&&((i%w&&b[i-1])||(i%w<w-1&&b[i+1])||b[i-w]||b[i+w]))keep[i]=keep[i]?ol:INK;
    for(let i=0;i<k;i++)if(b[i])keep[i]=b[i];
    pool[k].push(b);
  }
  outline(c){const{b,w,h}=this,e=[];
    for(let i=0;i<b.length;i++)if(!b[i]){const x=i%w;if((x&&b[i-1])||(x<w-1&&b[i+1])||(i>=w&&b[i-w])||(i<w*(h-1)&&b[i+w]))e.push(i);}
    for(const i of e)b[i]=c;}
  under(fn){const keep=this.b;this.b=new Uint32Array(keep.length);fn(this);const b=this.b;this.b=keep;for(let i=0;i<b.length;i++)if(!keep[i])keep[i]=b[i];}
  glow(x,y,rad,hex,a=70){this.under(g=>{g.ell(x,y,rad,rad,C(hex,a>>1));g.ell(x,y,rad*.62,rad*.62,C(hex,a));});}
  spark(x,y,s,c){this.r(x,y,1,1,c);if(s>1){this.r(x-1,y,3,1,c);this.r(x,y-1,1,3,c);this.r(x,y,1,1,WHITE);}}
  white(){for(let i=0;i<this.b.length;i++)if(this.b[i]>>>24===255)this.b[i]=WHITE;}
  dissolve(p){ // burn from the ground up; freed pixels drift away as embers
    const{b,w,h}=this,o=new Uint32Array(b.length);let y0=h,y1=0;
    for(let i=0;i<b.length;i++)if(b[i]){const y=floor(i/w);y0=min(y0,y);y1=max(y1,y);}
    for(let i=0;i<b.length;i++){if(b[i]>>>24!==255)continue;
      const x=i%w,y=floor(i/w),n=hash(x,y),T=.03+(y1-y)/(y1-y0||1)*.45+n*.24;
      if(p<T){o[i]=T-p<.05?R.fire[2]:T-p<.1?R.fire[1]:T-p<.16?R.rust[1]:b[i];}
      else if(n*97%1<.16){const a=(p-T)/.28,m=n*53%1;if(a<1){const X=round(x+sin(a*7+n*40)*5*a),Y=round(y-a*(3+m*m*26));
        if(X>=0&&X<w&&Y>=0)o[Y*w+X]=a<.3?R.fire[3]:a<.55?R.fire[2]:a<.8?R.fire[1]:R.rust[1];}}}
    this.b=o;
  }
  bake(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const x=c.getContext('2d'),d=x.createImageData(this.w,this.h);
    new Uint32Array(d.data.buffer).set(this.b);x.putImageData(d,0,0);return{c,ox:this.ox,oy:this.oy};}
}
const cache=new Map();
const blit=(ctx,key,make,px,py)=>{let s=cache.get(key);if(!s)cache.set(key,s=make().bake());ctx.drawImage(s.c,round(px)-s.ox,round(py)-s.oy);};

/* ---------- weapons (shared by overworld swing and battle hero) ---------- */
const BLADE={sword_rust:[ramp('4d2a33 7d4a3c a8714e d0a070'),R.wood],sword_iron:[R.steel,R.brown],sword_ember:[R.fire,R.gold]};
function sword(g,x,y,a,len,id){
  const[bl,hi]=BLADE[id]||BLADE.sword_rust,c=cos(a),s=sin(a),w=len>14?1.7:1.1;
  g.part(g=>{
    g.cap(x-c*2,y-s*2,x+c*2,y+s*2,1,1,hi);
    g.cap(x+c*3,y+s*3,x+c*(len-1),y+s*(len-1),w,w*.75,bl[1]);
    g.cap(x+c*3-s*.5,y+s*3-c*.5,x+c*len,y+s*len,w*.55,.5,bl[3]);
    g.cap(x+c*2.5-s*(w+1.6),y+s*2.5+c*(w+1.6),x+c*2.5+s*(w+1.6),y+s*2.5-c*(w+1.6),.9,.9,R.gold);
    if(id==='sword_ember')for(let i=5;i<len-2;i+=4)g.r(x+c*i-.5,y+s*i-.5,1,1,R.fire[0]);
    if(id==='sword_rust'&&len>14)for(const i of[7,12])g.r(x+c*i+s,y+s*i-c,1,1,bl[0]);
  });
  if(id==='sword_ember')g.glow(x+c*len*.6,y+s*len*.6,len*.5,'#ffbe4a',50);
}
function arc(g,x,y,a0,a1,rad,wd){ // crescent smear left behind by a strike
  const d=a1-a0;g.scan(x-rad,y-rad,x+rad,y+rad,(u,v)=>{
    const q=hypot(u-x,v-y);if(q>rad)return 0;let a=Math.atan2(v-y,u-x);while(a<a0)a+=TAU;const t=(a-a0)/d;
    if(t>1||q<rad-wd*t)return 0;return q>rad-1?CREAM:t>.6?R.fire[3]:t>.3?R.gold[3]:C('#e6a93c',170);});
}

// springy cloud of curls: a ring of small lit blobs over a base
const curls=(g,cx,cy,rx,ry,r,n,c,clip=()=>true)=>{g.ell(cx,cy,rx,ry,c,{clip});
  for(let i=0;i<n;i++){const a=i/n*TAU+.3,x=cx+cos(a)*rx*.86,y=cy+sin(a)*ry*.86;if(clip(x-cx,y-cy))g.ell(x,y,r,r,c);}
  for(let i=0;i<n;i++){const a=i*2.4,k=.25+(i%3)*.2,x=cx+cos(a)*rx*k,y=cy+sin(a)*ry*k;if(clip(x-cx,y-cy))g.r(x,y,max(1,r*.6),1,c[i%3?1:3]);}};
/* ---------- overworld actors ---------- */
// Head hooks draw with (0,0) at the head centre; the skull spans about x -5.5..5.5, y -5.3..5.3.
const mop=(g,d,c,low=3,front=-2)=>{
  if(d==='down'){g.ell(0,-.8,6.4,5.7,c,{n:2.5,clip:(u,v)=>v<front||abs(u)>4&&v<low});}
  else if(d==='up')g.ell(0,-.4,6.4,6,c,{n:2.6,clip:(u,v)=>v<low+1.5});
  else g.ell(-.4,-.8,6.4,5.7,c,{n:2.5,clip:(u,v)=>v<front||u<.5&&v<low||u<-2.5&&v<low+1});
};
const QH=[R.slate[0],R.slate[2],R.silver[1],R.silver[3]];
const A={
  hero:{sk:R.fair,hr:R.brown,ct:R.rust,pt:R.plum,sh:R.brown,bw:4,bh:8,ll:5,hem:-3,scarf:R.cream,
    body(g,d,top,hip){
      if(d==='down'){g.r(0,top+2,1,hip-top+1,R.rust[0]);g.r(-3,hip-2,7,1,R.brown[0]);g.r(2,top+4,1,1,R.gold[3]);lamp(g,3,hip-1);}
      else if(d==='up'){g.r(-4,hip-2,8,1,R.brown[0]);g.r(0,hip,1,2,R.rust[0]);}
      else{g.r(-3,hip-2,6,1,R.brown[0]);lamp(g,-1,hip-1);}},
    hair(g,d,q){mop(g,d,q.S.hr,2,-2);const h=q.S.hr;
      if(d==='down'){g.poly([[-5,-3],[5,-3],[4,0],[2,-1.6],[0,.4],[-2,-1.5],[-4,.6]],h);g.r(-2,-5,3,1,h[3]);g.r(1,-7,2,1,h[2]);g.r(3,-6.5,2,1,h[1]);}
      else if(d==='side'){g.poly([[0,-3],[5.6,-3],[5,0],[3,-1.5],[1,.6]],h);g.r(-1,-5,3,1,h[3]);g.r(-7,-2,2,1,h[1]);g.r(-1,-7,3,1,h[2]);}
      else{g.r(-3,-5,3,1,h[3]);g.r(1,-7,2,1,h[2]);g.r(-3,4,1,2,h[1]);g.r(1,4,2,2,h[0]);g.r(-1,-1,1,3,h[1]);}}},
  guest:{sk:R.tan,hr:R.char,ct:R.moss,pt:R.slate,sh:R.wood,bw:4,bh:8,ll:5,hem:-1,scarf:R.gold,
    body(g,d,top,hip){const c=R.moss;g.r(d==='side'?-3:-4,hip-2,d==='side'?6:8,1,R.wood[1]);if(d==='down'){g.r(0,top+2,1,hip-top+1,c[0]);g.r(-3,top+4,1,1,R.gold[3]);lamp(g,3,hip-1);}else if(d==='up')g.r(0,hip,1,3,c[0]);else lamp(g,-1,hip-1);},
    hair(g,d,q){A.hero.hair(g,d,q);}},
  rowan:{sk:R.fair,hr:R.silver,ct:R.slate,pt:R.slate,sh:R.brown,bw:4,bh:8,ll:5,hem:-1,flare:1.4,old:1,staff:1,
    body(g,d,top,hip){g.r(d==='side'?-3:-4,hip-2,d==='side'?6:8,1,R.gold[1]);if(d==='up')g.r(-3,top+1,6,1,R.slate[1]);},
    hair(g,d,q){const h=R.silver;
      if(d==='down'){g.ell(0,-.6,6.4,5,h,{n:2.4,clip:(u,v)=>abs(u)>4.2&&v>-3&&v<4});g.poly([[-5,2],[5,2],[4,6],[2,9],[0,11],[-2,9],[-4,6]],h);g.r(-1,3,2,1,R.fair[0]);g.r(-4,2,3,1,h[3]);g.r(1,2,3,1,h[3]);g.r(-4,-2,3,1,h[3]);g.r(1,-2,3,1,h[3]);g.r(-1,6,1,3,h[1]);g.r(1,5,1,3,h[1]);}
      else if(d==='up'){g.ell(0,-.4,6.4,6,h,{n:2.6,clip:(u,v)=>v>-2});g.r(-3,2,1,4,h[1]);g.r(1,1,1,4,h[1]);}
      else{g.ell(-.6,-.4,6.2,5.8,h,{n:2.5,clip:(u,v)=>u<-1&&v>-3});g.poly([[-1,2],[6,2],[5.6,6],[3,10],[1,7]],h);g.r(1,-2,3,1,h[3]);g.r(3,3,1,3,h[1]);}}},
  wren:{sk:R.tan,hr:R.plum,ct:R.moss,pt:R.brown,sh:R.rust,bw:3,bh:7,ll:5,hem:-3,flare:1,
    body(g,d,top,hip){if(d!=='side'){for(let i=0;i<6;i++)g.r(d==='up'?2-i:-3+i,top+1+i,1,1,R.wood[3]);g.r(d==='up'?-5:2,hip-1,3,3,R.wood[2]);g.r(d==='up'?-5:2,hip-1,3,1,R.wood[1]);}else{g.r(-3,hip-2,4,3,R.wood[2]);g.r(-3,hip-2,4,1,R.wood[1]);g.r(-1,top+2,1,4,R.wood[3]);}},
    hair(g,d,q){const h=R.plum,s=q.sway;
      if(d==='down'){mop(g,d,h,5,-2);g.poly([[-5,-3],[5,-3],[4.5,-.4],[1,-2],[-3.4,0],[-5,1]],h);g.r(-3,-5,3,1,h[3]);g.box(-7,2,2,4,h);g.box(5,2,2,4,h);}
      else if(d==='up'){mop(g,d,h,4);g.part(g=>g.tube([[0,-3],[s,2],[s*1.5,8]],2.6,1.2,h),h[0],true);g.r(-1,-3,2,1,R.gold[2]);g.r(-3,-5,2,1,h[3]);}
      else{mop(g,d,h,4,-2);g.poly([[-1,-3],[5.4,-3],[5,0],[2,-1]],h);g.tube([[-5,-3],[-8-s,-1],[-8-s,5]],2.2,1,h);g.r(-1,-5,3,1,h[3]);}
      const x=d==='side'?-3:d==='up'?1:3;g.r(x,-5,2,1,R.rust[3]);g.r(x+1,-6,2,2,R.rust[2]);}},
  mara:{sk:R.fair,hr:R.brown,ct:R.cream,pt:R.brown,sh:R.brown,bw:4,bh:7,ll:5,hem:-2,flare:1.4,skirt:R.rust,
    body(g,d,top,hip){const a=R.moss;if(d==='down'){g.box(-3,top+2,6,-top-4,a);g.r(-2,top,1,2,a[1]);g.r(1,top,1,2,a[1]);g.r(-2,hip,4,1,a[1]);g.r(-1,hip-3,2,1,R.gold[3]);}
      else if(d==='up'){g.r(-4,hip-2,8,1,a[2]);g.r(-1,hip-2,2,4,a[1]);g.r(-2,top,1,5,a[1]);g.r(1,top,1,5,a[1]);}
      else{g.box(0,top+2,3,-top-4,a);g.r(-3,hip-2,4,1,a[1]);}},
    face(g,d){const o=R.gold[1],w=C('#fff3d2',255);if(d==='down')for(const x of[-5,1]){g.r(x+1,-2,2,1,o);g.r(x+1,2,2,1,o);g.r(x,-1,1,3,o);g.r(x+3,-1,1,3,o);g.r(x+(x<0?1:2),0,1,1,w);g.r(-1,0,2,1,o);}
      else if(d==='side'){g.r(2,-2,2,1,o);g.r(2,2,2,1,o);g.r(1,-1,1,3,o);g.r(4,-1,1,3,o);g.r(-2,-1,3,1,o);}},
    hair(g,d){const h=R.brown;g.ell(d==='side'?-3:0,-6.4,3,2.6,h);mop(g,d,h,2,-3);
      if(d==='down'){g.r(-4,-3,3,1,h[2]);g.r(2,-3,3,1,h[1]);g.r(-3,-5,3,1,h[3]);}g.r(d==='side'?-4:-1,-8,2,1,h[3]);g.r(d==='side'?-4:-2,-4.6,d==='side'?3:4,1,R.red[2]);}},
  bram:{sk:R.tan,hr:R.red_hair,ct:R.brown,pt:R.slate,sh:R.char,bw:6,bh:10,ll:5,arm:3,bare:1,thick:1,
    body(g,d,top,hip){const a=R.wood;if(d==='down'){g.box(-4,top+3,8,hip-top+0,a);g.r(-4,top,1,3,a[1]);g.r(3,top,1,3,a[1]);g.r(-4,hip-2,8,1,a[0]);g.r(-1,hip-2,2,1,R.gold[2]);g.r(1,hip,2,2,a[1]);}
      else if(d==='up'){g.r(-6,hip-2,12,1,a[1]);g.r(-3,top,1,8,a[2]);g.r(2,top,1,8,a[1]);}
      else{g.box(0,top+3,5,hip-top,a);g.r(-5,hip-2,6,1,a[1]);}},
    hair(g,d){const h=R.red_hair;
      if(d==='down'){mop(g,d,h,2,-3.4);g.poly([[-6,0],[-4,2],[4,2],[6,0],[6,5],[3,9],[-3,9],[-6,5]],h);g.r(-3,2,6,1,h[3]);g.r(-1,4,2,1,R.tan[0]);g.r(-4,-2,3,1,h[1]);g.r(1,-2,3,1,h[1]);g.r(-3,6,1,2,h[1]);g.r(2,6,1,2,h[1]);}
      else if(d==='up'){mop(g,d,h,2);g.r(-3,-4,3,1,h[3]);}
      else{mop(g,d,h,1,-3.4);g.poly([[-2,0],[1,2],[6,2],[6,6],[3,9],[0,7],[-3,3]],h);g.r(2,2,3,1,h[3]);g.r(2,-2,3,1,h[1]);}}},
  odette:{sk:R.dark,hr:R.char,ct:R.red,pt:R.red,sh:R.brown,bw:4,bh:7,ll:5,hem:-1,flare:2,
    body(g,d,top,hip){const a=R.cream;if(d==='down'){g.r(-2,top,4,2,R.dark[2]);g.box(-3,hip-1,6,-hip-1,a);g.r(-4,hip-2,8,1,a[2]);}
      else if(d==='up'){g.r(-4,hip-2,8,1,a[2]);g.r(-2,hip-1,1,3,a[1]);g.r(1,hip-1,1,4,a[2]);}else{g.box(0,hip-1,4,-hip-1,a);g.r(-3,hip-2,6,1,a[2]);}},
    hair(g,d,q){const h=R.gold,s=q.sway;
      if(d==='down'){mop(g,d,R.char,3,-9);g.ell(0,-2,6.8,5.4,h,{n:2.4,clip:(u,v)=>v<.4});g.part(g=>g.ell(3,-7,3,2.2,h),h[0],true);g.r(-5,-3,3,1,R.rust[2]);g.r(0,-4,3,1,R.rust[2]);g.r(-2,-6,2,1,R.rust[2]);g.r(-6,3,1,2,R.gold[3]);g.r(5,3,1,2,R.gold[3]);}
      else if(d==='up'){g.ell(0,-1,6.8,6.2,h,{n:2.4,clip:(u,v)=>v<4});g.part(g=>{g.ell(0,1,2.4,2,h);g.tube([[-1,2],[-2+s,8]],1.3,1,h);g.tube([[1,2],[3+s,7]],1.3,1,h);},h[0],true);g.r(-4,-3,3,1,R.rust[2]);g.r(2,-4,2,1,R.rust[2]);}
      else{g.ell(-.6,-1.6,6.6,5.6,h,{n:2.4,clip:(u,v)=>v<.2||u<-2.5&&v<4});g.tube([[-6,1],[-8-s,6]],1.6,.9,h);g.ell(1,-7,3,2.2,h);g.r(-3,-4,3,1,R.rust[2]);g.r(2,-3,2,1,R.rust[2]);g.r(-1,3,1,2,R.gold[3]);}}},
  fenn:{sk:R.tan,hr:R.wood,ct:R.teal,pt:R.brown,sh:R.moss,bw:3,bh:8,ll:7,hem:-5,flare:.6,boots:1,
    body(g,d,top,hip){if(d==='down'){g.r(0,top+1,1,9,R.teal[0]);g.r(-2,top+3,1,1,R.gold[2]);g.r(-2,top+6,1,1,R.gold[2]);g.r(-3,hip-2,6,1,R.wood[2]);}else g.r(-3,hip-2,6,1,R.wood[2]);},
    face(g,d){if(d==='down'){g.r(-2,4,4,1,R.tan[1]);g.r(1,3,3,1,R.moss[3]);g.r(4,2,1,1,R.moss[2]);}else if(d==='side'){g.r(2,4,3,1,R.tan[1]);g.r(5,3,3,1,R.moss[3]);}},
    hair(g,d){mop(g,d,R.wood,3,-2);const h=R.gold,f=d==='side'?1:0;g.part(g=>{g.ell(f,-2.6,9.4,2.3,h);},R.gold[0],true);g.part(g=>{g.ell(f-.5,-4.6,5,4,h,{n:2.6,clip:(u,v)=>v<2});g.r(f-5,-4,9,1,R.teal[1]);},R.gold[0],true);g.r(f-3,-8,3,1,h[3]);if(d!=='up')g.r(f+3,-6,1,3,R.rust[2]);}},
  ilse:{sk:R.ivory,hr:R.silver,ct:R.cream,pt:R.cream,sh:R.gold,bw:4,bh:8,ll:5,hem:-1,flare:1.2,
    body(g,d,top,hip){const t=R.teal;if(d==='down'){g.r(-3,top,2,-top-2,t[2]);g.r(1,top,2,-top-2,t[1]);g.r(-3,-4,2,1,R.gold[3]);g.r(1,-4,2,1,R.gold[2]);}else if(d==='up'){g.r(-2,top,4,3,t[2]);g.r(-1,top+3,2,1,t[1]);}else{g.r(0,top,2,-top-3,t[2]);g.r(0,-4,2,1,R.gold[3]);}
      g.r(d==='side'?-3:-4,hip-2,d==='side'?6:8,1,R.gold[2]);},
    hair(g,d,q){const h=R.silver,s=q.sway;
      const br=(x,y,n,k)=>{for(let i=0;i<n;i++)g.part(g=>g.ell(x+k*i,y+i*2.4,1.9-i*.12,1.5,h),h[0],true);g.r(x+k*n-1,y+n*2.4-.6,2,1,R.gold[2]);};
      if(d==='down'){mop(g,d,h,2,-2);g.poly([[-5,-3],[0,-4],[-4,1]],h);g.poly([[5,-3],[0,-4],[4,1]],h);g.r(-3,-5,3,1,h[3]);br(5,4,4,-.2);}
      else if(d==='up'){mop(g,d,h,3);br(0,2,5,s*.3);g.r(-3,-5,3,1,h[3]);}
      else{mop(g,d,h,3,-2);br(-4,3,4,-.3-s*.2);g.r(-1,-5,3,1,h[3]);}
      if(d!=='up')g.r(d==='side'?1:-5,-3,d==='side'?5:10,1,R.gold[2]);}},
  pip:{sk:R.fair,hr:R.gold,ct:R.teal,pt:R.brown,sh:R.rust,bw:3,bh:5,ll:4,kid:1,scarf:R.red,big:1,
    body(){},
    hair(g,d){const h=[R.brown[1],R.wood[2],R.wood[3],R.gold[3]];mop(g,d,h,1,-2);
      if(d==='down'){g.poly([[-5,-3],[5,-3],[4,-1],[3,.4],[1,-1.4],[-1,.2],[-3,-1],[-5,0]],h);g.r(-3,-5,3,1,h[3]);}else if(d==='side'){g.poly([[0,-3],[5.6,-3],[4,.4],[2,-1]],h);g.r(-1,-5,3,1,h[3]);}else g.r(-3,-5,3,1,h[3]);
      g.r(-1,-7.6,1,2,h[2]);g.r(1,-7,2,1,h[2]);g.r(2,-8,1,1,h[2]);}},
  aldric:{sk:R.pale,hr:R.ash,ct:R.char,pt:R.char,sh:R.brown,bw:4,bh:9,ll:6,hem:-2,flare:.8,old:1,gaunt:1,
    body(g,d,top,hip){const o=R.rust;if(d==='down'){g.r(-1,top+1,2,-top-3,R.ash[1]);g.r(-2,top,1,-top-2,o[2]);g.r(1,top,1,-top-2,o[1]);g.r(-3,top+3,1,1,R.gold[2]);g.r(-3,top+6,1,1,R.gold[2]);g.r(-4,-3,2,1,o[2]);g.r(2,-3,2,1,o[1]);}
      else if(d==='up'){g.r(0,hip-1,1,5,R.char[0]);g.r(-3,top+1,6,1,o[1]);g.r(-4,-3,8,1,o[1]);}else{g.r(2,top+1,1,-top-3,o[2]);g.r(-3,-3,6,1,o[1]);}
      if(d!=='up')lamp(g,d==='side'?-1:3,hip-1,true);},
    hair(g,d){const h=R.ash;mop(g,d,h,6,-3.4);
      if(d==='down'){g.r(-1,-4,2,1,R.pale[2]);g.poly([[-4,3],[4,3],[3,6],[0,7.4],[-3,6]],h);g.r(-1,4,2,1,R.pale[0]);g.r(-4,-2,3,1,h[1]);g.r(1,-2,3,1,h[1]);g.r(-3,-5,2,1,h[3]);}
      else if(d==='side'){g.poly([[1,3],[5.6,3],[5,6],[3,7.4],[1,5]],h);g.r(2,-2,3,1,h[1]);g.r(-1,-5,2,1,h[3]);}
      else{g.r(-3,-5,3,1,h[3]);g.r(-3,3,1,4,h[1]);g.r(1,2,1,5,h[1]);}}},
  partner:{sk:R.umber,hr:R.curl,ct:R.teal,pt:R.char,sh:R.wood,bw:4,bh:8,ll:5,hem:-1,flare:2.2,scarf:R.gold,shawl:1,
    body(g,d,top,hip){const c=R.teal;if(d==='down'){g.r(0,top+2,1,hip-top,c[0]);g.r(-3,top+4,1,1,R.gold[3]);g.r(-3,top+6,1,1,R.gold[3]);g.r(-4,hip-2,8,1,R.wood[1]);g.r(1,hip-2,2,1,R.gold[2]);lamp(g,-4,hip-1);}
      else if(d==='up'){g.r(-4,hip-2,8,1,R.wood[1]);g.r(0,hip-1,1,5,c[0]);}else{g.r(-3,hip-2,6,1,R.wood[1]);g.r(-1,hip,1,4,c[0]);lamp(g,1,hip-1);}},
    hair(g,d){const h=R.curl;
      if(d==='down')curls(g,0,-2.4,7.4,6.6,2.2,13,h,(u,v)=>v<.8||abs(u)>4.6&&v<6);
      else if(d==='up')curls(g,0,-1.6,7.6,7,2.2,14,h);
      else curls(g,-1.6,-2,7.2,6.8,2.2,13,h,(u,v)=>v<.4||u<1.4);}},
  young_rowan:{sk:R.fair,hr:R.chestnut,ct:R.slate,sl:R.cream,pt:R.brown,sh:R.brown,bw:4,bh:8,ll:6,
    body(g,d,top,hip){const c=R.cream;if(d==='down'){g.poly([[-2,top],[2,top],[0,top+4]],c);g.r(0,top+4,1,3,R.slate[0]);g.r(1,top+5,1,1,R.gold[3]);g.r(-4,hip-1,8,1,R.gold[1]);g.r(-1,hip-1,2,1,R.gold[3]);}
      else if(d==='up'){g.r(-3,top+1,6,1,R.slate[1]);g.r(-4,hip-1,8,1,R.gold[1]);}else g.r(-3,hip-1,6,1,R.gold[1]);},
    hair(g,d){const h=R.chestnut;mop(g,d,h,3,-2.2);
      if(d==='down'){g.poly([[-5,-4],[4,-4],[2,-2],[-2,-2.6],[-5,-1]],h);g.r(-3,-5,4,1,h[3]);g.r(-4,-2,3,1,h[0]);g.r(1,-2,3,1,h[0]);g.r(-5,3,2,1,h[1]);g.r(3,3,2,1,h[1]);g.r(-4,4,8,1,h[2]);g.r(-1,3,2,1,R.fair[0]);}
      else if(d==='side'){g.r(-1,-5,4,1,h[3]);g.r(2,-2,3,1,h[0]);g.r(1,3,2,1,h[1]);g.r(1,4,4,1,h[2]);}
      else{g.r(-3,-5,4,1,h[3]);g.r(-3,2,1,2,h[1]);g.r(1,1,1,3,h[1]);}}},
  young_aldric:{sk:R.ivory,hr:R.dusk,ct:R.char,pt:R.brown,sh:R.brown,bw:5,bh:9,ll:5,hem:-1,flare:1.2,slim:1,cuff:R.rust,iris:R.gold[1],
    body(g,d,top,hip){const o=R.rust;if(d==='down'){g.r(-1,top+1,2,hip-top+3,R.cream[2]);g.r(-1,hip-2,2,1,R.brown[1]);g.r(-3,top,2,-top-2,o[2]);g.r(1,top,2,-top-2,o[1]);g.r(-4,top+4,1,1,R.gold[3]);g.r(-4,top+7,1,1,R.gold[3]);g.r(-5,-3,3,1,o[2]);g.r(2,-3,3,1,o[1]);lamp(g,3,hip-1);}
      else if(d==='up'){g.r(0,hip-1,1,4,R.char[0]);g.r(-4,top+1,8,1,o[1]);g.r(-5,-3,10,1,o[1]);}else{g.r(2,top+1,1,-top-3,o[2]);g.r(-4,-3,8,1,o[1]);lamp(g,-1,hip-1);}},
    hair(g,d){const h=R.dusk;mop(g,d,h,6,-2.4);
      if(d==='down'){g.poly([[-5.4,-4],[0,-5],[-4,.6],[-5.4,3]],h);g.poly([[5.4,-4],[0,-5],[4,.6],[5.4,3]],h);g.r(-3,-5,2,1,h[3]);g.r(0,-5,1,2,h[1]);}
      else if(d==='side'){g.poly([[0,-4],[5.6,-4],[4.6,-1],[1.6,-1.4],[.4,2]],h);g.r(-1,-5,2,1,h[3]);}
      else{g.r(-3,-5,3,1,h[3]);g.r(-3,3,1,4,h[1]);g.r(1,2,1,5,h[1]);}}},
  // the side country: orchard keeper, ferryman, miller, stargazer
  tamsin:{sk:R.fair,hr:R.wood,ct:R.gold,pt:R.moss,sh:R.brown,bw:5,bh:7,ll:5,arm:3,bare:1,
    body(g,d,top,hip){const a=R.moss;if(d==='side'){g.box(-2,hip-4,5,4,a);g.r(0,top,2,4,a[1]);g.r(1,hip-3,2,2,a[3]);}
      else{g.box(-5,hip-4,10,4,a);g.r(-4,top,2,4,a[2]);g.r(2,top,2,4,a[1]);if(d==='down'){g.box(-3,top+2,6,3,a);g.r(-3,top+2,1,1,R.gold[3]);g.r(2,top+2,1,1,R.gold[3]);g.r(-1,hip-3,2,2,a[1]);}}},
    pack(g,d,top){const x=d==='side'?-7:0,w=d==='side'?4:7,y=top+2; // a picker's basket, always over-full
      g.part(g=>{for(const[u,v,c]of[[-.8,-.8,R.red],[-.3,-2,R.gold],[.3,-1.8,R.red],[.8,-.8,R.rust],[0,-.4,R.red]])g.ell(x+u*w,y-1+v,2.2,2,c);g.r(x+w*.3,y-5,1,1,R.moss[3]);},R.red[0]);
      g.part(g=>{g.poly([[x-w,y],[x+w,y],[x+w-1.4,y+7],[x-w+1.4,y+7]],R.brown);for(let j=0;j<4;j++)g.r(x-w+1,y+j*2,w*2-2,1,R.brown[j&1?1:3]);for(let i=-w+2;i<w-1;i+=3)g.r(x+i,y+1,1,6,R.brown[0]);g.r(x-w,y,w*2,1,R.wood[3]);},R.brown[0]);},
    face(g,d){const f=R.fair[1];if(d==='down'){g.r(-4,1,1,1,f);g.r(-2,2,1,1,f);g.r(2,2,1,1,f);g.r(4,1,1,1,f);}else g.r(4,2,1,1,f);},
    hair(g,d,q){const h=[R.brown[1],R.wood[2],R.wood[3],R.gold[3]],s=q.sway*.4;mop(g,d,h,4,-2.4);
      if(d==='down'){g.poly([[-5,-4],[5,-4],[4,-1.6],[1,-3],[-3,-.6],[-5.4,1]],h);g.box(-7+s,1,2,3,h);g.box(5+s,1,2,3,h);g.r(-3,-5,4,1,h[3]);}else if(d==='side'){g.poly([[0,-4],[5.6,-4],[4.6,-1],[2,-2]],h);g.box(-7-s,1,4,3,h);g.r(-1,-5,3,1,h[3]);}else{g.box(-6+s,3,12,2,h);g.r(-3,-5,4,1,h[3]);g.r(-2,0,1,4,h[1]);g.r(2,-1,1,4,h[1]);}
      const x=d==='side'?-2:d==='up'?-4:3;g.r(x,-7,2,2,R.moss[2]);g.r(x+1,-6,2,2,R.cream[3]);g.r(x+2,-5,1,1,R.red[3]);}}, // apple blossom behind the ear
  oswin:{sk:R.dark,hr:R.silver,ct:R.gold,pt:R.slate,sh:R.char,bw:4,bh:9,ll:6,hem:-3,flare:2,old:1,boots:1,staff:2,
    body(g,d,top,hip){const c=R.gold;if(d==='down'){g.r(0,top+1,1,-top-5,c[0]);for(const y of[2,5,8])g.r(-1,top+y,3,1,R.wood[0]);}else if(d==='up'){g.poly([[-5,top],[5,top],[0,top+5]],c[1]);}else{g.r(2,top+1,1,-top-5,c[1]);g.r(1,top+3,2,1,R.wood[0]);g.r(1,top+6,2,1,R.wood[0]);}},
    hair(g,d){const h=R.silver,c=R.gold,x=d==='side'?1:0;
      if(d!=='up')g.poly(d==='side'?[[0,2],[6,2],[5.6,5],[3,7],[1,5]]:[[-5,1],[-3,3],[3,3],[5,1],[4,6],[0,8],[-4,6]],h);if(d==='down'){g.r(-2,2,4,1,h[3]);g.r(-1,4,2,1,R.dark[0]);g.r(-4,-2,3,1,h[2]);g.r(1,-2,3,1,h[2]);}else if(d==='side'){g.r(3,-2,2,1,h[2]);g.r(3,3,2,1,h[3]);}
      g.at(0,-1,g=>{if(d==='up')g.part(g=>g.poly([[-7,-3],[7,-3],[8,4],[4,6],[-4,6],[-8,4]],c),c[0],true);else g.part(g=>{g.ell(d==='side'?-2:0,-2.4,d==='side'?8.6:8,1.9,c);if(d==='side')g.poly([[-9,-3],[-3,-3],[-4,4],[-9.6,3]],c);},c[0],true); // sou'wester: long at the back
      g.part(g=>{g.ell(0,-4.4,5.8,4.6,c,{n:2.6,clip:(u,v)=>v<2.4});g.r(-5+x,-3,10,1,c[1]);},c[0],true);g.r(-3,-7,3,1,c[3]);});}},
  della:{sk:R.tan,hr:R.char,ct:R.slate,pt:R.char,sh:R.wood,bw:6,bh:6,ll:4,hem:-1,flare:1.6,bare:1,arm:3,
    body(g,d,top,hip){const a=R.cream;if(d==='down'){g.box(-4,top+2,8,-top-4,a);g.r(-5,hip-1,10,1,a[1]);g.r(-3,top,1,2,a[1]);g.r(2,top,1,2,a[1]);g.r(1,hip+1,2,1,a[3]);}else if(d==='up'){g.r(-6,hip-1,12,1,a[2]);g.r(-1,hip-1,2,4,a[1]);g.r(-3,top,1,4,a[2]);g.r(2,top,1,4,a[1]);}else{g.box(1,top+2,4,-top-4,a);g.r(-5,hip-1,7,1,a[1]);}g.r(d==='side'?-2:-5,top+1,1,1,a[3]);},
    face(g,d){if(d==='down'){g.r(2,1,2,1,CREAM);g.r(-1,2,1,1,CREAM);}else g.r(3,1,2,1,CREAM);},
    hair(g,d,q){const h=R.char,c=R.cream,s=q.sway*.3,x=d==='side'?-1:0;mop(g,d,h,3,-3);if(d==='up')g.r(-3,3,6,2,h);
      g.part(g=>{g.ell(x+s,-6,7.6,5,c,{n:2.2});g.ell(x-3+s,-8,3.4,2.6,c);g.ell(x+3+s,-8.4,3,2.4,c);},c[0],true);g.part(g=>{g.box(x-6,-3.4,12,2,c);},c[0],true);g.r(x-5,-3,10,1,R.red[2]);g.r(x-2,-9,1,3,c[1]);g.r(x+2,-8,1,3,c[1]);}}, // a flour-puffed cap
  quill:{sk:R.pale,hr:QH,ct:R.plum,pt:R.plum,sh:R.char,bw:3,bh:10,ll:6,hem:0,flare:2.4,slim:1,old:1,
    body(g,d,top,hip){const c=R.plum;if(d==='down'){g.r(0,top+2,1,-top-3,c[0]);for(const y of[3,6,9])g.r(-1,top+y,1,1,R.gold[3]);g.poly([[-4,top-1],[0,top+3],[-4,top+3]],c[3]);g.poly([[4,top-1],[0,top+3],[4,top+3]],c[3]);}
      for(const[x,y]of[[-4,-4],[3,-6],[-2,-2],[2,-2]])g.r(d==='side'?x*.6:x,y,1,1,R.gold[2]);g.r(d==='side'?-3:-4,-1,d==='side'?6:8,1,R.gold[1]);if(d!=='down')g.r(d==='side'?-3:-4,top-1,d==='side'?5:8,2,c[3]);},
    pack(g,d,top){const m=d==='side'?-1:1;g.part(g=>{g.cap(-5*m,top+8,6*m,top-6,1.5,2,R.gold);g.cap(6*m,top-6,7*m,top-7.4,2.6,2.6,R.brown);g.cap(0,top+1.6,.8*m,top+.8,2.1,2.1,R.wood);g.r(6*m,top-8,2,1,R.ice[3]);},R.gold[0]);}, // telescope slung across the back
    hair(g,d,q){const h=QH,s=q.sway*.3;mop(g,d,h,3,-3);const tuft=(m)=>g.poly([[m*2,-5.4],[m*7,-6],[m*9.6+s,-4],[m*6.4,0]],h);
      if(d==='side'){g.poly([[1,-5],[-6,-6],[-10-s,-4],[-6,1]],h);g.poly([[-3,-1],[-10-s,-1],[-5,4]],h);g.r(-1,-5,3,1,h[3]);}else{tuft(-1);tuft(1);for(const m of[-1,1])g.poly([[m*4,-2],[m*9.6,1+s],[m*5,4]],h);g.r(-3,-5,3,1,h[3]);}
      if(d!=='up'){for(const x of d==='side'?[2]:[-4,1]){g.r(x,-5,3,3,R.gold[2]);g.r(x+1,-4,1,1,R.ice[3]);}g.r(d==='side'?-5:-1,-4,d==='side'?7:2,1,R.brown[1]);}else g.r(-6,-3,12,1,R.brown[1]);}}
};
function lamp(g,x,y,off){if(g.noLamp)return;g.r(x,y-1,2,1,R.gold[0]);g.r(x-1,y,3,3,off?R.char[2]:R.fire[2]);g.r(x,y,1,2,off?R.char[3]:R.fire[3]);g.r(x-1,y+3,3,1,R.gold[1]);}

function drawActor(g,id,dir,q){
  const S=q.S||A[id],side=dir==='left'||dir==='right',d=side?'side':dir,f=q.f,act=q.act,p=q.p,ay=q.ay||0;
  if(dir==='left')g.sx=-1;
  const step=f<0?0:[1,0,-1,0][f],bob=f>=0&&f&1?-1:0,bw=S.bw,aw=S.arm||2,cs=S.skirt||S.ct;
  const st=act==='swing'?env(p):null,hurt=act==='hurt';
  if(hurt){g.lean=side?-.16:0;g.ty=-1;}
  if(st)side?g.lean=-.1*st.wi+.14*st.st:g.ty=(d==='down'?1:-1)*round(st.st*2-st.wi);
  const hip=-S.ll,top=hip-S.bh+bob,Q={S,sway:f<0?q.br*.6:step*1.4};
  // legs
  const legR=S.boots?S.sh:S.pt,lw=S.thick?4:S.kid?2:3;
  const footF=(x,lift,c)=>{g.box(x,hip-1,lw,S.ll+1-lift,c?dk(legR):legR);g.box(x,-2-lift,lw,2,c?dk(S.sh):S.sh);};
  const footS=(x,lift,c)=>{const m=c?dk(legR):legR,s=c?dk(S.sh):S.sh;g.cap(0,hip-1,x,-2-lift,lw/2+.1,lw/2,m);g.box(x-1.5,-2-lift,lw+1,2,s);};
  if(!side){const l=step<0?2:0,r=step>0?2:0,x=S.thick?1:1;footF(-x-lw,l,l>0);footF(x,r,r>0);if(hurt){g.r(-x-lw-1,-2,1,2,S.sh[1]);}}
  else{const near=[3,0,-3,0][f]??-1,far=[-3,0,3,0][f]??1;footS(far,f===1?2:f===0?1:0,true);g.part(g=>footS(near,f===3?2:f===2?1:0),S.pt[0],true);}
  // arms: hand targets relative to the shoulder
  const arm=(sx,hx,hy,far)=>{const sl=S.sl||S.ct,c=far?dk(sl):sl,k=far?dk(S.sk):S.sk,sy=top+2;
    g.part(g=>{g.tube([[sx,sy],[(sx+hx)/2,(sy+hy)/2],[hx,hy]],aw/2+.1,aw/2+.1,c);if(S.bare)g.tube([[(sx+hx)/2,(sy+hy)/2+1],[hx,hy]],aw/2,aw/2,k);if(S.cuff){g.ell(hx,hy+.6,aw/2+.5,aw/2+.3,S.cuff);g.r(hx-.5,hy+1.4,1,1,k[2]);}else g.ell(hx,hy+.6,aw/2+.2,aw/2+.2,k);},c[0],true);};
  const bs=side?max(3,bw-1):bw,len=S.bh>8?6:S.kid?3.6:5;
  if(side){const s=step;
    if(act==='use')arm(1,6+ay*.4,top+3+ay,true);else if(hurt)arm(0,4,top+3,true);else arm(1,1+s*3,top+2+len-abs(s),true);}
  else if(d==='up'&&act==='use'){arm(-bw,-1,top+1);arm(bw,1,top+1);}
  // torso
  if(S.hem!==undefined){const fl=S.flare||.5,w=side?bs-.2:bw,sw=side?step*-.8:0;g.poly([[-w,top+3],[w,top+3],[w+fl+sw,S.hem],[-w-fl+sw,S.hem]],cs);
    g.r(-w+1+sw,S.hem-1,2*w-1,1,cs[1]);if(side&&step)g.r(-w-fl,S.hem-2,1,1,cs[1]);}
  g.box(-bs,top,bs*2,S.bh+(S.hem===undefined?0:-1),S.ct,1);
  S.body(g,d,top,hip+bob,S);
  // front arms
  if(st&&d==='up'){/* the swinging arm is behind the head, drawn below */}
  if(side){const s=step;
    if(act==='use')arm(0,6+ay*.6,top+4+ay);else if(hurt)arm(0,5,top+1);else if(!st)arm(-.5,-.5-s*3,top+2+len-abs(s));}
  else if(act==='use'&&d==='down'){arm(-bw-1,-1.6-ay*.5,top+4.6+ay);arm(bw+1,1.6+ay*.5,top+4.6+ay);}
  else if(!(act==='use')){const o=hurt?3:0,k=bw+aw/2;
    arm(-k,-k-o,top+2+(hurt?1:len)+(step>0?-1.4:0)+(step<0?.4:0));if(!st)arm(k,k+o,top+2+(hurt?1:len)+(step<0?-1.4:0)+(step>0?.4:0));}
  if(S.pack&&d==='up')S.pack(g,d,top);
  if(S.staff===2&&!hurt){const x=side?-1-step*3+4:bw+3,y=top+5;g.part(g=>{g.r(x,-20,1,20+(step?-1:0),R.wood[2]);g.box(x-1,-29,3,10,R.wood,1);g.r(x-1,-27,3,1,R.teal[2]);g.r(x-1,-25,3,1,R.teal[2]);},R.wood[0],true);g.ell(x+.5,y+1,1.2,1.2,S.sk);} // an oar and no boat
  else if(S.staff&&!hurt){const x=side?-1-step*3+(side?4:0):bw+3,y=top+5+bob*0;g.part(g=>{g.r(x,-17,1,17+(step?-1:0),R.wood[2]);g.r(x-1,-20,3,3,R.gold[2]);g.r(x,-20,1,2,R.fire[3]);g.r(x-1,-17,3,1,R.wood[1]);},null);g.ell(x+.5,y+1,1.2,1.2,S.sk);}
  // head
  g.at(hurt?(side?-1:1):side&&q.hd?q.hd:0,top-4+q.br+(S.kid?.5:0)+(q.hd||0),g=>{
    g.part(g=>{
      g.ell(0,0,S.gaunt||S.slim?5.1:5.6,5.3,S.sk,{n:2.8,b:.35});
      if(side){g.r(5,1,1,1,S.sk[2]);g.r(-1,1,2,2,S.sk[1]);}else if(d==='down'){g.r(-6,0,1,2,S.sk[1]);g.r(5,0,1,2,S.sk[1]);}
      if(d!=='up'){const y=0,bl=q.bl||hurt,ex=side?[3]:[-3,2];
        for(const x of ex){if(bl)g.r(x-(side?1:0),y+1,2-(side?0:x>0?1:1),1,INK);else{g.r(x,y,1,2,INK);if(S.iris)g.r(x,y+1,1,1,S.iris);}
          if(S.gaunt||S.old)g.r(x,y+2,1,1,S.sk[1]);if(S.thick)g.r(x,y-2,1,1,S.hr[0]);}
        if(!S.gaunt){const k=S.sk===R.dark?R.rust[2]:S.sk===R.tan?C('#d9835c'):C('#eb9470');if(side)g.r(2,2,2,1,k);else{g.r(-4,2,1,1,k);g.r(3,2,1,1,k);}}
        if(!S.big&&!side)g.r(-1,3,2,1,hurt?INK:S.sk[1]);
        if(hurt&&!side)g.r(-1,3,2,2,R.red[0]);
        S.face&&S.face(g,d);}
      S.hair(g,d,Q);
    },S.sk[0],true);});
  // scarf
  if(S.shawl)g.part(g=>{const c=S.scarf; // wide wrap knotted at the shoulder, point down the back
    if(side){g.box(-4.4,top+.2,8.4,3,c,1);g.poly([[-5,top+1],[0,top+2],[-4.6,top+6.6+Q.sway*.3]],c);g.r(-4,top+3,1,2,R.rust[2]);}
    else{g.box(-5,top+.4,10,3,c,1);if(d==='up'){g.poly([[-5,top+2],[5,top+2],[Q.sway*.5,top+8]],c);g.r(-2,top+4,4,1,R.rust[2]);}else{g.poly([[1,top+2],[5,top+2],[3.6+Q.sway*.4,top+7.4]],c);g.r(2,top+4,2,1,R.rust[2]);}}},S.scarf[0],true);
  else if(S.scarf){const c=S.scarf,b=S.big?1:0,s=Q.sway,w=side?4:4+b;g.part(g=>{g.box(-w,top+(side?0:.6)-b,w*2,2+b*2,c,b);
      if(d==='down')g.box(-w+1,top+1,2+b,4+b*2,c);else if(d==='up'){g.tube([[1,top+1],[2+s*.6,top+4],[1.5+s,top+6+b]],1.2+b*.5,1,c);g.r(1+s,top+5+b,2,1,b?R.gold[2]:R.rust[2]);}else{const e=q.f<0?0:2;g.tube([[-3,top+1],[-5-e*.4,top+3],[-5.4-e*1.1,top+6.4+b-e*.5-s*.6]],1.2+b*.5,1,c);g.r(-6.4-e*1.1,top+5+b-e*.5-s*.6,2,1,b?R.gold[2]:R.rust[2]);}
      if(b)for(const[x,y]of d==='down'?[[-4,top+3],[-4,top+5]]:[])g.r(x,y,3,1,R.gold[2]);},c[0],true);}
  if(S.pack&&d!=='up')g.under(g=>S.pack(g,d,top));
  g.outline(INK);
  if(st){const a0=side?0:d==='down'?PI/2:-PI/2,a=a0+lerp(-1.1,1.25,st.sw)-.75*st.wi,hx=(side?1:0)+cos(a)*5,hy=top+4+sin(a)*4.5;
    const dr=g=>{g.part(g=>{g.cap(side?0:d==='down'?bw:bw,top+2.5,hx,hy,1.2,1.2,S.sl||S.ct);g.ell(hx,hy,1.4,1.4,S.sk);});sword(g,hx,hy,a,12,q.w);
      if(st.st>0&&p<.72)arc(g,side?1:0,top+4,a-1.9*(1-clamp((p-.5)/.22)),a,17,5);};
    if(d==='up')g.under(dr);else dr(g);}
}
// quiet poses for the big scenes. q.lv = the lantern: 2 lit, 1 low, 0 out; q.n = slow breath 0..3
const setLamp=(g,x,y,lv)=>{g.part(g=>{g.r(x-1,y-9,3,1,R.gold[1]);g.r(x-2,y-8,5,1,R.gold[2]);g.box(x-2,y-7,5,5,lv?R.fire:R.char);g.r(x,y-6,1,3,lv>1?WHITE:lv?R.fire[2]:R.char[3]);g.r(x-3,y-2,7,1,R.gold[2]);g.r(x-3,y-1,7,1,R.gold[1]);});if(lv)g.glow(x+.5,y-4.5,lv>1?11:7,'#ffbe4a',lv>1?70:42);};
function drawPose(g,id,dir,q){
  const S0=A[id],side=dir==='left'||dir==='right',P=S0.pt,B=S0.sh;
  if(q.act==='fallen'){ // on his side, knees drawn up a little, as if asleep; the head lies to the left unless dir is 'right'
    if(dir==='right')g.sx=-1;g.tx=5; // so the head rests in the lap of someone on the next tile
    const c=S0.ct,long=S0.hem>-2,sl=S0.sl||c,sc=S0.scarf;
    if(sc)g.part(g=>{g.tube([[-4,-3],[-5,1.6],[-9,3.2],[-14,2.4],[-18,3.6]],1.7,1.4,sc);g.r(-18,2,1,3,R.rust[2]);g.r(-16,2,1,3,R.rust[2]);},sc[0],true);
    g.part(g=>{g.tube([[4,-6.4],[11,-8],[16,-4.6]],2.3,1.9,dk(P));g.tube([[15,-5.4],[18,-4]],2.1,2,dk(B));},P[0],true);
    g.part(g=>{g.tube([[4,-3.6],[12,-4.4],[17,-1.4]],2.5,2,P);g.tube([[16.4,-2.2],[20,-1.8]],2.1,2,B);g.r(20,-4,1,3,B[3]);},P[0],true);
    g.part(g=>{g.tube([[-4,-5],[1,-5],[5,-4.6]],4.2,4,c);if(long)g.poly([[2,-9],[13,-10],[15,-6],[13,-1],[2,-.6]],c);else g.poly([[3,-9],[9,-8.6],[8.4,-.8],[3,-.6]],c);g.tube([[-3,-1.6],[long?12:7,-1.6]],.6,.6,c[1]);g.r(3,-9,1,8,c[1]);},c[0],true);
    // the front view of the head laid on its side, turned pixel by pixel so it stays crisp
    const h=new G(30,30,15,15),sk=S0.sk;h.part(g=>{g.ell(0,0,5.6,5.3,sk,{n:2.8,b:.35});for(const x of[-4,2])g.r(x,1,2,1,INK);g.r(-4,2,1,1,C('#eb9470'));g.r(3,2,1,1,C('#eb9470'));g.r(-1,3,2,1,sk[1]);S0.face&&S0.face(g,'down');S0.hair(g,'down',{S:S0,sway:0});},sk[0],true);
    g.part(g=>{for(let v=0;v<30;v++)for(let u=0;u<30;u++){const k=h.b[v*30+u];if(!k)continue;const x=-9.5+(v-15),y=-5.5-(u-15),i=round(g.oy+y)*g.w+round(g.ox+g.sx*(x+5)-(g.sx<0?1:0));g.b[i]=k;}},c[0],true);
    if(sc)g.part(g=>g.tube([[-3.4,-7],[-2.8,-4.6],[-3.6,-1.6]],1.5,1.7,sc),sc[0],true);
    g.part(g=>{g.tube([[-.4,-5.6],[2.4,-2],[1,2]],1.6,1.4,sl);g.ell(.6,3,1.5,1.3,sk);},sl[0],true);
    g.outline(INK);setLamp(g,6,9,q.lv);return;
  }
  g.noLamp=1; // it is off the belt: set down, or in somebody else's hand
  const hold=q.act==='hold',S={...S0,ll:hold?1:3,bh:S0.bh-1,staff:0,pack:0,hem:S0.hem===undefined?undefined:hold?-1:min(-1,S0.hem)};
  drawActor(g,id,dir,{f:-1,act:'use',p:0,bl:1,br:0,S,ay:hold?2:1.4,hd:(hold?2:1)+(hold&&q.n===2?1:0)});
  g.b.fill(0,(g.oy+1)*g.w); // coat seams are cut for standing: nothing below the floor
  if(hold)g.under(g=>g.part(g=>side?g.tube([[-5,-1.8],[3,-2.4],[10,-1.4]],2,2,P):g.ell(0,-2,10,2.6,P))); // a lap to lie on
  if(hold&&dir==='down')g.sink=5; // leans down over whoever lies on the tile below
  if(!hold){if(side){g.under(g=>g.part(g=>{g.tube([[-1,-3],[-6,-1.8]],2,1.8,dk(P));g.box(-10,-3,4,3,dk(B));}));g.part(g=>{g.tube([[0,-4],[5,-6],[5,-2]],2.1,1.7,P);g.box(3,-2,5,2,B);});}
    else if(dir==='down')g.part(g=>{g.box(1,-6,4,5,P,1);g.box(1,-2,4,2,B);g.ell(-3,-1.4,2.4,1.5,P);});
    setLamp(g,side?11:-10,0,q.lv);}
}
// fishing rod. The tip is 14 px ahead of the actor, from a point 14 px above the feet: (+-14,-14), down (0,0), up (0,-28)
function rod(g,dir){
  const up=dir==='up',p=up?[[8,-7],[10.5,-17],[8,-25],[.5,-26.5]]:dir==='down'?[[8,-12],[5.6,-6],[.5,1.5]]:[[2,-5],[8,-8.4],[13.5,-12.5]],[a,b]=p,c=p[p.length-1];
  const dr=g=>g.part(g=>{g.tube(p,.9,.5,R.wood[3]);g.cap(a[0],a[1],lerp(a[0],b[0],.45),lerp(a[1],b[1],.45),1,1,R.wood[1]);g.r(c[0]-.5,c[1]-.5,1,1,CREAM);},INK);
  up?g.under(dr):dr(g);
  if(!up){const[x,y]=dir==='down'?[7,-9]:[6,-8];g.r(x,y,1,1,R.gold[3]);g.r(x,y+1,1,1,R.gold[1]);} // the reel
}
// wind-up / strike / follow-through envelope shared by every attack
function env(p){
  const wi=p<.34?sm(p/.34):p<.48?1-(p-.34)/.14:0,st=p<.34?0:p<.48?(p-.34)/.14:p<.68?1:1-sm((p-.68)/.32);
  return{wi,st,sw:p<.34?0:p<.48?(p-.34)/.14*.85:min(1,.85+(p-.48)*.8),fo:p<.48?0:sin(PI*(p-.48)/.52)};
}
function drawCat(g,dir,q){
  const c=R.char,f=q.f,side=dir==='left'||dir==='right',s=sin(q.tail*TAU/8),st=f<0?0:[1,0,-1,0][f],b=f>=0&&f&1?-1:0;
  if(dir==='left')g.sx=-1;
  const eyes=(x,y,two)=>{for(const e of two?[x,x+4]:[x])q.bl||q.act==='hurt'?g.r(e-(two?0:0),y+1,2,1,c[0]):(g.r(e,y,2,2,R.gold[3]),g.r(e+(e<x+1?1:0),y,1,2,INK));};
  if(side){
    g.tube(bz([-6,-5+b],[-11,-6],[-10+s*1.5,-13+abs(s)]),1.3,1.1,c);
    for(const[x,k,l]of[[4,-st,f===1],[-4,st,f===3]]){g.cap(x,-4,x+k*2,l?-2:-1,1.1,1,dk(c));}
    g.ell(-.5,-6+b,7,3.4,c,{n:2.4});
    for(const[x,k,l]of[[3,st,f===3],[-5,-st,f===1]]){g.cap(x,-4+b,x+k*2.4,l?-2.4:-1,1.2,1.1,c);g.r(x+k*2.4,l?-2:-1,1,1,R.cream[2]);}
    g.at(6,-9+b+q.br,g=>{g.part(g=>{g.poly([[-4,-2],[-3.4,-6.4],[0,-3]],c);g.poly([[0,-3],[3,-6.4],[4,-2]],c);g.ell(0,0,4.4,3.6,c,{n:2.4});g.r(3,1,2,2,R.cream[2]);g.r(4,0,1,1,R.red[3]);eyes(1,-1,false);g.r(2,-4,1,1,R.rust[2]);},c[0],true);});
  }else{const up=dir==='up',sit=f<0;
    if(!up)g.tube(bz([4,-2],[9,-1],[8+s,-7-s]),1.3,1.1,c);
    for(const x of[-3,2])g.box(x-.5,-3,2,3-(f>=0&&(x<0?st<0:st>0)?1:0),c);
    g.ell(0,(sit?-4.6:-5)+b,4.6,sit?4.6:4,c,{n:2.4});if(!up){g.ell(0,-4+b,1.8,2.6,R.cream);g.r(-3,-1,2,1,R.cream[2]);g.r(2,-1,2,1,R.cream[2]);}
    if(up)g.part(g=>g.tube(bz([0,-2],[1+s*3,-6],[s*4,-11]),1.2,1.1,c),c[0],true);
    g.at(0,-10+b+q.br,g=>g.part(g=>{g.poly([[-5,-1],[-4.6,-6],[-1,-3]],c);g.poly([[1,-3],[4.6,-6],[5,-1]],c);g.ell(0,0,5.4,3.9,c,{n:2.5});
      if(!up){g.r(-4,-4,1,1,R.rust[2]);g.r(3,-4,1,1,R.rust[2]);eyes(-3,-1,true);g.r(-1,2,2,1,R.cream[2]);g.r(-1,1,2,1,R.red[3]);}else{g.r(-2,-2,1,2,c[1]);g.r(1,-2,1,2,c[1]);}},c[0],true));
  }
  g.outline(INK);
}
function actor(ctx,id,dir='down',phase=0,px=0,py=0,opt={}){
  if(FOES[id])return foe(ctx,id,px,py,opt.t||0,{small:true});
  if(id!=='soot'&&!A[id])return;
  if(dir!=='up'&&dir!=='left'&&dir!=='right')dir='down';
  const h=id.charCodeAt(0)*137+id.charCodeAt(1)*61,t=(opt.t||0)+h*13,f=phase>0&&opt.act!=='fish'?floor(phase)%4:-1;
  const n=opt.act==='swing'?14:4,act=opt.act||'',pq=act?round(clamp(opt.p||0)*n)/n:0;
  const fishing=act==='fish',bl=t%3400<130||t%3400>240&&t%3400<330&&h%2===0,br=f<0&&!act&&t%1900>1050?1:0,tail=id==='soot'?floor(t/160)%8:0,w=act==='swing'?opt.weapon||'sword_rust':'';
  if(id!=='soot'&&(act==='kneel'||act==='hold'||act==='fallen')){const n=act==='hold'?floor((opt.t||0)/620)%4:0,lv=opt.lamp===undefined||opt.lamp>.45?2:opt.lamp>.04?1:0;
    return blit(ctx,['q',id,dir,act,n===2?2:0,lv].join(),()=>{const g=new G(64,56,32,42);drawPose(g,id,dir,{act,n,lv});g.sx=1;g.lean=g.tx=g.ty=0;const lie=act==='fallen';g.under(g=>g.ell(lie?dir==='right'?-6:6:0,0,lie?19:A[id].bw+5,lie?3:2.4,SHADOW));if(g.sink)g.oy-=g.sink;return g;},px,py-1);}
  const q={f,act:fishing?'use':act,p:fishing?0:pq,bl:+bl,br,tail,w};
  blit(ctx,['a',id,dir,f,act,fishing?0:pq,+bl,br,tail,w].join(),()=>{const g=new G(56,52,28,40);
    id==='soot'?drawCat(g,dir,q):drawActor(g,id,dir,q);if(fishing&&id!=='soot')rod(g,dir);
    g.lean=g.tx=g.ty=0;g.under(g=>g.ell(0,0,id==='soot'?6:A[id].bw+3,2,SHADOW));return g;},px,py-1);
}

/* ---------- foes: k = {w idle angle, wi wind-up, st strike, fo follow-through, hu hurt, s small} ---------- */
const eye=(g,k,x,y,w=2,h=3,c=INK,hi=WHITE)=>{if(k.hu>.3){g.r(x-1,y+h-2,w+1,1,c);return;}g.r(x,y,w,h,c);if(hi&&!k.s)g.r(x,y,1,1,hi);};
const thorn=(g,x,y,a,l,c)=>g.poly([[x+cos(a+1.57)*l*.35,y+sin(a+1.57)*l*.35],[x+cos(a)*l,y+sin(a)*l],[x+cos(a-1.57)*l*.35,y+sin(a-1.57)*l*.35]],c);
const flame=(g,x,y,w,h,c,ph)=>{const s=sin(ph)*w*.25,q=sin(ph*2+1)*w*.2;g.poly([[x-w,y],[x-w*1.05,y-h*.3],[x-w*.6+q,y-h*.62],[x-w*.42,y-h*.4],[x+s,y-h],[x+w*.42,y-h*.46],[x+w*.7-q,y-h*.7],[x+w,y-h*.28],[x+w*.9,y]],c);};
const FOES={
  slime:{per:1300,mv:[4,9],hop:9,sq:.2,d(g,k){ // dew slime with a swallowed ember and a stuck maple leaf
    const b=sin(k.w),h=12+b;
    g.part(g=>{g.ell(0,-3.4,17-b*.7,4.6,R.teal,{n:2.4,clip:(u,v)=>v<3.4});g.ell(-.5,-h+.5,14-b*.6,h,R.teal,{n:2.35,clip:(u,v)=>v<h-1});
      g.ell(-1,-8,9,6,R.teal[1]);g.ell(-3,-7+b*.6,3.6,3.4,R.fire);g.ell(-3,-7+b*.6,1.4,1.4,CREAM);
      g.r(-9,-h-6,4,2,R.ghost[3]);g.r(-11,-h-3,2,3,R.ghost[3]);g.r(10,-5,2,1,R.teal[3]);g.r(-13,-4,2,1,R.teal[3]);g.r(12,-9,1,2,R.teal[0]);});
    eye(g,k,1,-h-3,3,4);eye(g,k,8,-h-3,3,4);
    if(k.st>.3){g.ell(5.5,-h+4,3.4,2.8,R.plum[0]);g.r(4,-h+5,3,1,R.red[3]);}else{g.r(4,-h+3,3,1,INK);g.r(3,-h+2,1,1,INK);g.r(7,-h+2,1,1,INK);}
    g.part(g=>{g.at(-3,-h*2+2,g=>{g.poly([[0,0],[-6,-2],[-4,-4],[-6,-8],[-1,-6],[2,-10],[3,-5],[7,-5],[4,-1]],R.rust);g.cap(0,0,2,-6,.5,.5,R.gold[3]);});});}},
  wolf:{per:1700,mv:[6,11],hop:4,sq:.06,d(g,k){ // duskwolf with a ruff of dead leaves
    const b=sin(k.w)*.6,c=R.stone,cr=k.wi*3-k.st*1,jaw=k.st*.7+k.wi*.15,y=-16+cr;
    const leg=(x,fx,cc)=>g.part(g=>{g.tube([[x,y+2],[x+(x<0?-2.5:1),y/2+1],[fx,-2]],3.2,1.5,cc);g.ell(fx+1,-1.4,2.8,1.7,cc);});
    leg(10,13+k.st*5,dk(c));leg(-9,-6-k.st*3,dk(c));
    g.part(g=>{g.tube(bz([-12,y-1],[-21,y+1+b],[-25,y-10+b*3+k.st*4]),3,1.6,c);g.ell(-24.5,y-9+b*3+k.st*4,2.2,3,R.cream);});
    g.part(g=>{g.tube([[-11,y],[-2,y-1+b*.4],[8,y-1]],6,7.6,c);g.ell(-2,y+4,9,2.4,R.stone[1]);for(const x of[-9,-4,1])g.r(x,y-6,2,1,c[3]);});
    leg(6,7+k.st*6,c);leg(-13,-13-k.st*4,c);
    g.part(g=>{for(let i=0;i<9;i++){const a=1.1+i*.55;thorn(g,8+cos(a)*4,y-3+sin(a)*5+b*.5,a,7,i%3?R.rust:R.gold);}g.ell(9,y-3,6,7,R.rust);g.r(5,y-6,2,1,R.gold[3]);g.r(7,y-1,2,1,R.gold[2]);g.r(4,y-1,1,2,R.rust[1]);});
    g.at(15+k.st*2-k.wi*2,y-7+b+k.st*2,g=>{
      g.part(g=>g.poly([[1,-4],[5,-12],[6,-4]],dk(c)));
      if(jaw>.12)g.part(g=>g.tube([[3,3],[11,3+jaw*7]],2.2,1.3,R.stone));
      g.part(g=>{g.ell(1,0,6.4,5.8,c);g.tube([[4,1],[12,2-jaw*2.5]],3.6,2.1,c);g.poly([[-4,-2],[-2,-12],[3,-4]],c);g.poly([[-2.4,-4],[-1.4,-9],[1,-4]],R.rust[1]);g.tube([[4,3.4],[11,3.6-jaw*2.5]],1.4,1,R.cream);});
      g.r(12,0-jaw*2.5,2,2,INK);if(jaw>.12){g.r(6,4,1,2,WHITE);g.r(10,4-jaw*2,1,2,WHITE);g.r(9,3+jaw*5,1,1,WHITE);}else g.r(6,5,6,1,INK);
      eye(g,k,4,-2,3,2,R.gold[3],null);if(k.hu<.3){g.r(6,-2,1,2,INK);g.r(3,-3,3,1,INK);}});}},
  sporecap:{per:1600,mv:[4,8],hop:5,sq:.14,d(g,k){ // waddling toadstool that coughs spores
    const b=sin(k.w),ti=-k.wi*.3+k.st*.4;
    g.part(g=>{g.ell(-5,-2,4,2.4,R.wood);g.ell(6,-2,4,2.4,R.wood);});
    g.part(g=>{g.ell(0,-10,8.4,8.6,R.cream,{n:2.6});g.ell(0,-5,8,3.6,R.cream[1],{clip:(u,v)=>v>1});});
    g.part(g=>{g.tube([[-7,-10],[-11,-7+b-k.wi*5]],1.8,1.6,R.cream);g.tube([[7,-9],[11+k.st*3,-7-b-k.st*5]],1.8,1.6,R.cream);});
    eye(g,k,0,-12,2,4);eye(g,k,5,-12,2,4);g.r(-3,-8,2,1,R.rust[3]);g.r(7,-8,1,1,R.rust[3]);if(k.st>.2)g.ell(4,-6,2.2,2,R.red[0]);else g.r(2,-7,3,1,INK);
    g.at(0,-15+b*.6+k.wi*2,g=>{g.part(g=>{g.ell(0,1,17,3.6,R.brown,{rot:ti});g.ell(0,-1,18,13,R.rust,{n:2.2,rot:ti,clip:(u,v)=>v<ti*u+2});
      for(const[x,y,r]of[[-9,-5,3],[2,-9,3.4],[11,-4,2.4],[-3,-3,1.7],[6,-2,1.4]])g.ell(x-y*ti,y+x*ti,r,r*.8,R.cream);
      for(let x=-12;x<13;x+=4)g.r(x-1,2.4+x*ti,1,2,R.brown[0]);});});
    const n=k.st>0?9:4;for(let i=0;i<n;i++){const a=(k.w/TAU+i/n)%1;k.st>0?g.spark(9+i*2.4+a*5,-22+((i*7)%15)-k.st*4,i%3?1:2,R.gold[3]):g.r(-14+i*9+sin(k.w+i)*2,-18-a*17,1,1,R.gold[3]);}}},
  thornling:{per:1100,mv:[5,9],hop:5,sq:.1,d(g,k){ // bramble imp with rose-hip eyes
    const b=sin(k.w),v=R.moss,B=-15+b*.8;
    for(const[x,y,f]of[[-4,-8,-7],[4,-8,7]])g.part(g=>{g.tube([[x,y],[f+(f>0?1:-1),-5],[f,-1]],1.5,1.3,R.wood);g.ell(f+1.5,-1,3,1.4,R.wood);});
    const arm=(s,x,y)=>g.part(g=>{g.tube([[s*8,B+1],[lerp(s*8,x,.5)+s*3,lerp(B,y,.5)+2],[x,y]],1.8,1.4,R.wood);for(const a of[-.8,0,.8])thorn(g,x+s,y,(s>0?0:PI)+a+k.st*.6*s,6,R.cream);});
    arm(-1,-14-k.st*3,-13-b*1.5-k.wi*12);
    g.part(g=>{for(let i=0;i<11;i++)thorn(g,cos(i*.571)*9,B+sin(i*.571)*9,i*.571,6,i%2?R.rust:R.wood);g.ell(0,B,10,10,v);
      g.tube(bz([-9,B-2],[-2,B+4],[8,B+6]),1.1,1.1,R.moss[0]);g.tube(bz([-8,B+4],[0,B-9],[7,B-6]),1.1,1,R.moss[1]);g.tube(bz([-5,B-7],[-8,B+2],[-2,B+9]),1,.8,R.moss[3]);});
    g.part(g=>{for(const[x,a,c]of[[-5,-2.2,R.moss],[0,-1.6,R.gold],[5,-1,R.rust]])g.ell(x+cos(a)*4,B-9+sin(a)*5,2.4,5.6,c,{rot:a+1.57+b*.08});});
    g.ell(-1.5,B-1,3,3.2,INK);g.ell(5.5,B-1,3,3.2,INK);eye(g,k,-2,B-2,2,3,R.red[3]);eye(g,k,5,B-2,2,3,R.red[3]);
    if(k.st>.1||k.wi>.4){g.ell(3,B+5,3.6,1.9,INK);for(const x of[1,4])g.r(x,B+4,1,1,CREAM);}else for(let i=0;i<5;i++)g.r(i,B+4+(i&1),1,1,INK);
    arm(1,13+k.st*6-k.wi*5,-13+b*1.5-k.wi*15+k.st*3);}},
  bat:{per:640,mv:[7,13],fly:1,sq:.04,d(g,k){ // lantern-eared night bat
    const f=k.wi>.2?-.9:k.st>.4?.7:sin(k.w),y=-23-cos(k.w)*2.4-k.wi*5+k.st*9,c=R.plum;
    const wing=s=>g.part(g=>{const e=s*17,ty=y-3-f*11,m=s*10;g.poly([[s*3,y-5],[m,y-9-f*6],[e,ty],[s*19,ty+9],[s*14.5,y+3-f*3.5],[s*11.5,y+9-f*2],[s*8,y+4],[s*4,y+7]],R.rust);
      g.tube([[s*3,y-4],[m,y-9-f*6],[e,ty]],1.6,1,c);g.tube([[m,y-8-f*6],[s*14.5,y+2-f*3.5]],.6,.5,R.rust[0]);g.tube([[m,y-8-f*6],[s*8,y+3]],.6,.5,R.rust[0]);});
    wing(-1);wing(1);
    g.part(g=>{g.tube([[-3,y+6],[-4,y+10]],1,.8,c);g.tube([[3,y+6],[4,y+10]],1,.8,c);});
    g.part(g=>{for(const s of[-1,1]){g.poly([[s*1,y-5],[s*7,y-16],[s*7.4,y-2]],c);g.poly([[s*3,y-6],[s*6.2,y-12.5],[s*6,y-4]],R.gold[2]);}g.ell(0,y,8,8.4,c);g.ell(1,y+4,4.6,3.6,R.plum[3]);
      for(const[x,h]of[[-3,-3],[0,-5],[3,-3]])g.r(x,y+h-3,1,2,c[3]);});
    eye(g,k,-1,y-3,3,3,R.gold[3],null);eye(g,k,5,y-3,3,3,R.gold[3],null);if(k.hu<.3){g.r(1,y-2,1,2,INK);g.r(6,y-2,1,2,INK);}
    if(k.st>.2){g.ell(3,y+3,3.4,2.8,R.red[0]);g.r(1,y+1,1,2,WHITE);g.r(5,y+1,1,2,WHITE);}else{g.r(1,y+2,5,1,INK);g.r(2,y+3,1,1,WHITE);g.r(5,y+3,1,1,WHITE);}}},
  golem:{per:2400,mv:[4,6],sq:.04,d(g,k){ // mossy cairn walking around a hearth-core
    const b=sin(k.w)*.8,c=R.stone,y=-19+b;
    const rock=(x,yy,rx,ry,rot=0,cc=c)=>g.part(g=>{g.ell(x,yy,rx,ry,cc,{n:3.4,rot});g.r(x-rx*.4,yy-ry*.5,2,1,cc[3]);g.r(x+rx*.2,yy+ry*.2,1,2,cc[0]);});
    const arm=(s,ux,uy,hx,hy,cc)=>{rock(s*13+ux,y-5+uy,5,5,.2*s,cc);rock(hx,hy,6.4,5.8,.1*s,cc);g.r(hx-3,hy+2,1,2,cc[0]);g.r(hx,hy+2,1,3,cc[0]);};
    arm(1,k.st*2,k.wi*-2,18+k.st*4,-8+b*1.4-k.wi*4+k.st*1,dk(c));
    rock(-6,-4,5.4,4.6);rock(7,-4,5.4,4.6);
    g.part(g=>{g.ell(0,y,13,12,c,{n:2.8});g.tube([[-9,y+2],[-4,y+6],[-2,y+10]],.7,.6,c[0]);g.tube([[8,y-8],[5,y-4],[9,y+1]],.7,.6,c[0]);g.r(-8,y-7,4,1,c[3]);
      g.ell(2,y+1,5,5,INK);g.ell(2,y+1,3.7+b*.4,3.7+b*.4,R.fire);g.r(1,y,2,2,CREAM);g.r(4,y+7,1,2,R.fire[1]);g.r(6,y+6,1,1,R.fire[1]);});
    g.part(g=>{g.ell(-5,y-10,8,3,R.moss);g.ell(-11,y-7,3.6,3,R.moss);g.r(-8,y-8,1,3,R.moss[2]);g.r(-3,y-8,1,2,R.moss[1]);});
    g.part(g=>{g.ell(4,y-14,7,5.4,c,{n:3.2});g.r(1,y-16,10,1,c[1]);g.r(1,y-15,10,3,INK);});eye(g,k,3,y-15,2,2,R.fire[2],null);eye(g,k,8,y-15,2,2,R.fire[2],null);
    g.part(g=>{g.tube(bz([-1,y-19],[-2,y-23],[-5,y-24+b]),.8,.6,R.moss);g.ell(-5,y-24+b,2.4,1.6,R.rust);g.ell(1,y-22,1.8,1.3,R.gold);});
    arm(-1,k.st*4,-k.wi*5,-18+k.wi*2+k.st*30,-8-b*1.4-k.wi*30+k.st*1,c);
    if(k.st>.8)for(let i=0;i<7;i++)g.r(4+i*3.5,-2-((i*5)%7)*k.fo*2,2,2,R.ash[2]);}},
  emberling:{per:760,mv:[4,8],hop:7,sq:.12,d(g,k){ // hearth imp: coal body, living flame hair
    const b=sin(k.w),y=-9,h=31-k.wi*6+k.st*4;
    g.part(g=>{flame(g,-1-k.st*3,y+7,11.5,h,R.rust[2],k.w);},R.rust[0]);
    flame(g,-1-k.st*2,y+6,9.4,h*.82,R.fire[1],k.w+.6);flame(g,0-k.st*2,y+5,7,h*.62,R.fire[2],k.w+1.4);flame(g,0,y+4,4.6,h*.45,R.fire[3],k.w+2);
    g.part(g=>{g.tube([[-4,-4],[-5,-1]],1.8,1.6,R.char);g.tube([[5,-4],[6,-1]],1.8,1.6,R.char);});
    g.part(g=>{g.ell(1,y+1.4,8.4,6.8,R.char,{n:2.4});g.tube([[-6,y+1],[-3,y+4],[-3,y+7]],.6,.5,R.fire[1]);g.tube([[8,y+3],[6,y+5]],.6,.5,R.fire[2]);g.r(-5,y-4,3,1,R.char[3]);});
    g.part(g=>{g.tube([[-7,y+1],[-11,y+2-b-k.wi*9]],1.6,1.8,R.char);});
    g.part(g=>{g.tube([[8,y+1],[12+k.st*3,y+2+b-k.wi*7-k.st*3]],1.6,1.9,R.char);});
    eye(g,k,0,y-3,3,4,R.fire[3],WHITE);eye(g,k,6,y-3,3,4,R.fire[3],WHITE);if(k.hu<.3){g.r(1,y-2,1,2,R.rust[0]);g.r(7,y-2,1,2,R.rust[0]);}
    if(k.st>.2)g.ell(4.5,y+4,3.2,2.2,R.fire);else{g.r(3,y+3,4,1,R.fire[2]);g.r(4,y+4,2,1,R.fire[1]);}
    for(let i=0;i<4;i++){const a=(k.w/TAU+i/4)%1;g.r(-9+i*6+sin(k.w+i*2)*2,-22-a*14,1,1,a>.5?R.fire[1]:R.fire[2]);}
    if(k.st>.3)for(let i=0;i<4;i++)g.ell(14+i*4.4,y+4-i*.6+b,2.6-i*.4,2.4-i*.4,R.fire[3-min(3,i)]);
    g.glow(0,-14,18,'#ffbe4a',36);}},
  wisp:{per:1900,mv:[5,10],fly:1,sq:.05,d(g,k){ // lost lamplight wearing a cracked porcelain mask
    const b=sin(k.w),y=-22+b*2.4,c=R.ghost;
    g.part(g=>{g.tube([[0,y],[-5-k.st*5,y+8],[-2+sin(k.w+1)*3-k.st*6,y+14],[-8+sin(k.w)*4-k.st*6,y+19]],9,.8,c);},R.teal[0]);
    g.part(g=>{flame(g,0,y+6,11.4,25,c,k.w);g.ell(0,y+1,11,9.4,c);g.ell(1,y,7.6,7,R.ghost[2]);},R.teal[0]);
    g.part(g=>{g.ell(3,y+1,6.4,7.4,R.cream,{n:2.4});g.tube([[6,y-6],[4,y-3],[6,y-1]],.5,.5,R.cream[0]);g.r(0,y-4,3,1,WHITE);});
    if(k.hu>.3){eye(g,k,0,y-1);eye(g,k,6,y-1);}else{g.ell(1,y,1.7,2.4+k.st,INK);g.ell(6.6,y,1.7,2.4+k.st,INK);g.r(1,y,1,1,R.ghost[2]);g.r(6,y,1,1,R.ghost[2]);}g.r(3,y+4+(k.st>.2?0:1),2,k.st>.2?3:1,INK);
    g.r(-1,y+3,1,3,R.teal[2]);
    for(let i=0;i<3;i++){const a=k.w+i*TAU/3,s=1-k.wi*.4+k.st*.5,x=cos(a)*17*s+k.st*8,q=y+sin(a)*6*s,mote=g=>g.part(g=>{g.ell(x,q,2.4,2.4,R.ghost);g.r(x-1,q-1,1,1,WHITE);},R.teal[0]);sin(a)<0?g.under(mote):mote(g);}
    g.glow(0,y,20,'#7fc8b2',40);}},
  crab:{per:1500,mv:[4,9],sq:.08,d(g,k){ // bog crab under a mossy, lily-grown shell
    const b=sin(k.w),y=-11+b*.7,c=R.rust;
    const claw=(s,x,yy,r,o,cc)=>{g.part(g=>g.tube([[s*11,y+2],[lerp(s*11,x,.6)+s*3,lerp(y,yy,.4)+2],[x,yy+r*.4]],2,2.2,cc));
      g.part(g=>{g.ell(x,yy,r,r*.86,cc,{n:2.3});});g.part(g=>{g.poly([[x-r*.6,yy-r*.4],[x-r*.8,yy-r*1.5],[x-r*.1,yy-r*2],[x-r*.05,yy-r*.5]],cc);});g.part(g=>{const q=o*r*.7;g.poly([[x+r*.05,yy-r*.4],[x+r*.25+q,yy-r*1.9],[x+r*.95+q,yy-r*1.2],[x+r*.8,yy-r*.2]],cc);});g.r(x-r*.4,yy-r*.3,2,1,cc[3]);};
    claw(-1,-17,-14-b-k.wi*3,4,.3,dk(c));
    for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(6+i*3.4),o=sin(k.w+i*2+(s>0?1:0))*.8;g.part(g=>{g.tube([[s*(6+i*2),y+4],[x+s*4,y+1+i],[x+s*5+o,-1]],1.6,.8,i&1?dk(c):c);});}
    g.part(g=>{g.ell(1,y+3,12.5,6.4,c,{n:2.4});g.ell(2,y+6,9,3,R.cream);for(const x of[-2,2,6])g.r(x,y+5,1,3,R.cream[1]);});
    g.part(g=>{g.ell(-1,y-2,14,10.5,R.teal,{n:2.2,clip:(u,v)=>v<3.4});g.tube(bz([-11,y-3],[-1,y-14],[10,y-4]),.8,.8,R.teal[0]);g.tube([[-6,y+1],[-4,y-9]],.6,.6,R.teal[0]);g.tube([[5,y+1],[4,y-9]],.6,.6,R.teal[0]);g.r(-8,y-7,3,1,R.teal[3]);g.ell(-9,y,2,1.4,R.cream);g.ell(8,y-1,1.6,1.2,R.cream);});
    g.part(g=>{g.ell(-4,y-12,6,2.6,R.moss);g.ell(2,y-12,3.4,2,R.moss);g.tube(bz([-6,y-12],[-7,y-18],[-9+b,y-22]),.7,.6,R.moss);g.tube([[-9+b,y-24],[-8.6+b*.8,y-19]],1.4,1.3,R.wood);});
    g.part(g=>{g.ell(1,y-13.6,3,2.4,R.red);g.ell(1,y-14.4,1.4,1.1,R.gold);});
    for(const x of[4,10]){g.part(g=>{g.tube([[x,y+1],[x+1,y-4+b*.4]],1,1,c);g.ell(x+1,y-5+b*.4,2.4,2.5,R.cream);});eye(g,k,x+1,y-6+b*.4,2,2,INK,null);}
    claw(1,19+k.st*7-k.wi*3,-13+b-k.wi*12+k.st*2,6.4,k.wi*1.1+.35-k.st*.4,c);
    if(k.st>.9&&k.fo<.8){g.spark(27,-25,2,CREAM);g.spark(31,-19,2,R.gold[3]);}}},
  frostling:{per:1500,mv:[4,8],hop:6,sq:.1,d(g,k){ // snow sprite with an icicle crown
    const b=sin(k.w),y=-12+b*.6,c=R.ice;
    g.part(g=>{g.ell(-5,-2,4,2.6,c);g.ell(5,-2,4,2.6,c);});
    g.part(g=>{for(const[a,l]of[[-2.9,11],[-2.45,15],[-2,17],[-1.55,20],[-1.1,16],[-.65,13]])g.poly([[cos(a-.3)*8,y-4+sin(a-.3)*7],[cos(a+b*.03)*(l+4),y-4+sin(a+b*.03)*(l+3)],[cos(a+.3)*8,y-4+sin(a+.3)*7]],c);});
    g.part(g=>g.tube([[-8,y+2],[-13,y+4-b-k.wi*13]],2,2.2,c));
    g.part(g=>{g.ell(0,y,11,11,R.ice,{n:2.3});g.ell(2,y+1,7.6,7,WHITE,{n:2.4});g.ell(3,y+3,6,5,C('#dff0ea'));g.r(-7,y-6,3,1,WHITE);g.r(-8,y-4,1,2,WHITE);});
    g.part(g=>{g.tube([[-8,y+7],[0,y+9.4],[9,y+7]],1.7,1.7,R.plum);g.tube([[-7,y+8],[-11,y+10+b]],1.6,1.2,R.plum);});
    eye(g,k,-1,y-2,2,4);eye(g,k,5,y-2,2,4);g.r(-3,y+3,2,1,R.plum[3]);g.r(7,y+3,2,1,R.plum[3]);
    if(k.st>.2)g.ell(3.4,y+4,2.2,2,R.plum[0]);else{g.r(1,y+4,4,1,INK);g.r(2,y+5,1,1,WHITE);}
    const hx=15+k.st*3-k.wi,hy=y+4+b-k.wi*13;g.part(g=>g.tube([[10,y+4],[hx,hy]],2,2.2,c));
    if(k.wi>.2||k.st>.05)g.at(hx+k.st*13,hy-2-k.wi*3-k.st*2,g=>g.part(g=>{g.poly([[-4,-2],[8,0],[-4,2.4],[-6,0]],c);g.r(-2,-1,5,1,WHITE);}));
    for(let i=0;i<5;i++){const a=(k.w/TAU+i*.37)%1;g.r(-17+i*8+sin(a*6+i)*2,-34+a*32,1,1,WHITE);}}},
  guard:{per:2000,mv:[4,8],sq:.03,d(g,k){ // empty armour, ember behind the visor
    const b=sin(k.w)*.7,c=R.slate,y=-20+b*.6,a=-1.45-k.wi*1.05+k.st*1.75,hx=11-k.wi*3+k.st*6,hy=y+3-k.wi*13+k.st*2;
    const pole=g=>{const nx=-sin(a),ny=cos(a),P=(d,e)=>[hx+cos(a)*d+nx*e,hy+sin(a)*d+ny*e];
      g.part(g=>g.cap(...P(-13,0),...P(21,0),1.1,1,R.wood));
      g.part(g=>{g.poly([P(13,1),P(11,7.5),P(16,9),P(21,7),P(19,1)],R.steel);g.poly([P(14,-1),P(15,-5),P(18,-1)],R.steel);g.poly([P(19,-1.6),P(28,0),P(19,1.6)],R.steel);});g.r(...P(12,-1),2,2,R.red[2]);};
    g.part(g=>{g.poly([[-8,y-7],[2,y-8],[-3-k.st*4,-2+b],[-9-k.st*4,-4],[-12-k.st*5+b,-1]],R.red);});
    for(const[x,f]of[[-4,-6-k.st*4],[4,5+k.st*5]])g.part(g=>{g.tube([[x,y+7],[(x+f)/2+1,-7],[f,-3]],3,2.4,x<0?dk(c):c);g.box(f-3,-3,7,3,x<0?dk(c):c,1);g.ell((x+f)/2+1.4,-8,2,2,R.gold);});
    g.part(g=>{g.ell(0,y,9.4,9,c,{n:2.8});g.poly([[-7,y+5],[7,y+5],[9,y+11],[3,y+9],[0,y+12],[-3,y+9],[-9,y+11]],c);g.r(-7,y+5,14,1,R.gold[2]);g.r(1,y-6,1,10,c[1]);g.poly([[2,y-4],[5,y-1],[2,y+3],[-1,y-1]],R.gold);g.r(2,y-1,1,1,R.fire[2]);});
    pole(g);
    g.part(g=>{g.ell(-8,y-6,5,4.6,c);g.r(-11,y-4,6,1,R.gold[1]);g.tube([[-9,y-3],[-8,y+2],[lerp(-8,hx,.55)-1,hy+5]],2.2,2,c);g.ell(lerp(-8,hx,.55),hy+5,2.4,2.4,R.gold);});
    g.part(g=>{g.tube([[8,y-4],[(8+hx)/2+2,(y+hy)/2+2],[hx,hy]],2.4,2.2,c);g.ell(hx,hy,2.7,2.6,R.gold);});g.part(g=>{g.ell(8,y-6,4.8,4.4,c);g.r(5,y-4,6,1,R.gold[1]);});
    g.at(1+k.st*2,y-14+b*.4,g=>{g.part(g=>{g.tube(bz([-1,-7],[-7,-12],[-12-k.st*3,-3+b*2]),2.8,1.3,R.red);});g.part(g=>{g.ell(0,0,7,7.4,c,{n:2.5});g.poly([[2,-3],[9,-1],[7,7],[1,7]],c);g.r(-1,-7,2,6,R.gold[2]);g.r(1,-2,8,3,INK);for(const x of[4,6])g.r(x,3,1,3,c[0]);});
      if(k.hu<.3){g.r(3,-1,2,1,R.fire[2]);g.r(6,-1,2,1,R.fire[2]);g.r(3,-2,1,1,R.fire[1]);}});}},
  wraith:{per:2200,mv:[6,11],fly:1,sq:.05,d(g,k){ // tattered lamplighter's ghost
    const b=sin(k.w),y=-26+b*1.6,c=R.void,m=ramp('2e1c3e 4a3162 6f5088 a583b0');
    const hand=(s,x,yy,cc)=>{g.part(g=>{g.poly([[s*5,y+1],[s*7,y-3],[x+s*1,yy-3],[x-s*1,yy+5],[x-s*5,yy+8],[s*6,y+8]],cc);});g.part(g=>{for(const a of[-.55,-.1,.35,.8])g.tube([[x,yy],[x+cos(a)*4*s,yy+sin(a)*4+1],[x+cos(a+.5)*8*s,yy+sin(a+.5)*6+1]],1.1,.5,R.pale);});};
    hand(-1,-13-k.wi*2-k.st*2,y+5-b-k.wi*13,dk(m));
    g.part(g=>{const h=[];for(let i=0;i<=8;i++)h.push([10-i*2.7-k.st*6*(i/8)-3*k.st,(i&1?-8:-1)+sin(k.w+i*1.3)*1.8]);g.poly([[-7,y-3],[7,y-3],[9,y+8],...h,[-12-k.st*7,y+12]],m);for(const x of[-5,0,5])g.tube([[x*.6,y+4],[x-k.st*4+sin(k.w+x)*.8,-9]],.7,.5,m[0]);});
    g.part(g=>{g.poly([[-9,y+2],[-10,y-8],[-5,y-16],[2,y-20+b*.5],[8,y-13],[10,y-4],[8,y+3],[0,y+6]],m);g.ell(3.4,y-5,6,7.4,c[0],{n:2.4});g.tube([[-2,y-14],[-6,y-7],[-6,y+1]],.7,.6,m[3]);});
    if(k.hu>.3){eye(g,k,1,y-7,2,2,R.ghost[2],null);eye(g,k,6,y-7,2,2,R.ghost[2],null);}else{const e=k.wi+k.st>.3;g.r(0,y-7,3,e?3:2,R.ghost[2]);g.r(5,y-7,3,e?3:2,R.ghost[2]);g.r(1,y-7,1,1,WHITE);g.r(6,y-7,1,1,WHITE);}
    if(k.st>.2)g.ell(4,y-1,2.4,2.6,R.teal[1]);
    g.part(g=>{g.tube([[-6,y+3],[1,y+6],[8,y+3]],.8,.8,R.gold);g.box(0,y+6,4,5,R.gold);g.r(1,y+7,2,3,R.ghost[3]);});
    hand(1,14+k.st*8-k.wi*8,y+5+b-k.wi*15+k.st*3,m);
    if(k.st>.8)for(let i=0;i<3;i++)g.tube(bz([20+i*3,y-10+i*4],[27+i*3,y-1+i*3],[23+i*3,y+11+i*2]),.4,.9,CREAM);}},
  /* ---------- bosses ---------- */
  thornmother:{big:1,per:2600,mv:[4,8],sq:.03,d(g,k){ // the grove's queen: a rose-maw on a throne of roots
    const b=sin(k.w),c2=cos(k.w),v=R.moss,w=R.wood,hy=-50+b*1.6+k.wi*2,hx=3-k.wi*7+k.st*12;
    const vine=(p,r0,r1,cc=v)=>g.part(g=>{g.tube(p,r0,r1,cc);for(let i=1;i<p.length-1;i+=2){const[x,y]=p[i],a=Math.atan2(p[i+1][1]-y,p[i+1][0]-x)+(i%4===1?1.3:-1.3);thorn(g,x+cos(a)*r1,y+sin(a)*r1,a,r1+3,R.cream);}});
    const rose=(x,y,r,cc)=>g.part(g=>{for(let i=0;i<5;i++)g.ell(x+cos(i*1.26+.3)*r*.6,y+sin(i*1.26+.3)*r*.6,r*.62,r*.62,cc);g.ell(x,y,r*.5,r*.5,cc[0]);g.r(x-1,y-1,2,1,cc[3]);});
    vine(bz([-12,-20],[-40,-34-b*3-k.wi*10],[-34+c2*3+k.st*8,-62+b*3+k.wi*6],10),4,1.4,dk(v));
    vine(bz([8,-18],[34,-24+c2*2],[31-c2*2,-50-b*2],10),3.4,1.3,dk(v));
    for(const[x0,x1,q]of[[-10,-37,1],[-6,-26,0],[10,35,1],[6,25,0],[0,-10,0],[3,12,1]])g.part(g=>{g.tube(bz([x0,-15],[(x0+x1)/2,-17+q*3],[x1+sin(k.w+x1)*.8,-1.6]),5,1.6,q?w:dk(w));g.r((x0+x1)/2,-13,3,1,w[3]);});
    g.part(g=>{g.ell(0,-16,17,14,w,{n:2.3});for(const x of[-11,-6,0,6,11])g.tube(bz([x*.7,-28],[x*1.3,-18],[x*1.1,-5]),.8,.7,w[0]);g.r(-10,-22,2,5,w[3]);g.r(-3,-24,1,6,w[3]);
      g.ell(1,-15,6,7,INK);g.ell(1,-14.5+b*.4,4.2,5,R.fire);g.ell(1,-14,1.8,2.4,CREAM);});
    for(const x of[-5,0,6])g.part(g=>g.tube([[x,-24],[x-1,-15],[x+1,-7]],1.2,1,w));
    g.part(g=>{g.ell(-10,-28,7,3.4,v);g.ell(9,-28,8,3.6,v);g.ell(-1,-30,7,3,v);});rose(-14,-30,4,R.gold);rose(15,-29,3.6,R.gold);
    g.part(g=>{g.tube([[0,-28],[hx*.4-2,-38],[hx,hy+6]],6,4.6,v);g.tube([[-3,-30],[hx*.4-4,-38],[hx-2,hy+6]],1,.8,v[3]);});
    g.at(hx,hy,g=>{const op=k.st*3+k.wi*.8;
      g.part(g=>{for(let i=0;i<9;i++){const a=-2.95+i*.337;thorn(g,cos(a)*12,sin(a)*12-1,a+b*.02,14-(i&1)*4,w);}});
      for(let i=0;i<10;i++){const a=i*TAU/10+.2+b*.03,r=13+op*.6;g.part(g=>{g.ell(cos(a)*r,sin(a)*r*.92,8.4,6,R.red,{rot:a});g.tube([[cos(a)*8,sin(a)*7],[cos(a)*(r+4),sin(a)*(r+4)*.92]],.6,.5,R.red[1]);},R.red[0]);}
      for(let i=0;i<7;i++){const a=i*TAU/7-b*.04;g.part(g=>g.ell(cos(a)*8.6,sin(a)*8,6.6,5,R.rust,{rot:a}),R.red[0]);}
      g.part(g=>{g.ell(1,0,10,9.6,R.moss,{n:2.3});g.r(-5,-6,4,1,v[3]);});
      const e=(x,s)=>{if(k.hu>.3){g.r(x-2,-2,5,1,INK);return;}g.poly([[x-3,-3+s],[x+3,-3-s],[x+2.6,1],[x-2.4,1]],INK);g.ell(x,-1.2,1.9,1.7,R.fire[3]);g.r(x,-2,1,2,R.red[1]);};e(-2.6,-1.2);e(5.8,1.2);
      g.ell(2,5,5+op*.6,1.6+op*1.1,INK);g.ell(2,5.6+op*.5,3.4,op*.9+.4,R.red[2]);for(let i=0;i<5;i++){g.r(-2+i*2,4-op*.8,1,2,CREAM);if(i&1)g.r(-2+i*2,5+op*.9,1,1,CREAM);}});
    // striking arm vine whips over the top
    const e=k.wi>.02||k.st>.02,tx=lerp(lerp(27,-8,k.wi),50,k.st),ty=lerp(lerp(-26+b*2,-84,k.wi),-14,k.st);
    vine(bz([10,-26],e?[lerp(34,10,k.wi)+k.st*10,-44-k.wi*30-k.st*16]:[34,-30+c2*2],[tx,ty],10),4,1.8);
    g.part(g=>{const a=e?lerp(-1.9,.9,k.st):-.6+b*.1;thorn(g,tx,ty,a,12,R.cream);thorn(g,tx,ty,a+1,8,R.cream);thorn(g,tx,ty,a-1,8,R.cream);});
    vine(bz([-9,-24],[-26,-20-b*2],[-22-b*2,-8+c2]),3.4,1.6);
    for(let i=0;i<6;i++){const a=(k.w/TAU+i/6)%1;g.r(-38+i*14+sin(k.w+i*2)*4,-68+a*50,2,1,i&1?R.red[3]:R.gold[2]);}}},
  cinderwyrm:{big:1,per:2400,mv:[5,9],sq:.02,d(g,k){ // basalt serpent with a furnace throat
    const b=sin(k.w),c=R.char,L=R.fire,hx=18-k.wi*20+k.st*14,hy=-52+b*2-k.wi*10+k.st*20;
    const seg=(p,r0,r1,cc,belly)=>{g.part(g=>g.tube(p,r0,r1,cc));const n=p.length;for(let i=1;i<n-1;i++){const[x,y]=p[i],[x2,y2]=p[i+1],a=Math.atan2(y2-y,x2-x),r=lerp(r0,r1,i/n)-.6;
        g.tube([[x+sin(a)*r,y-cos(a)*r],[x+cos(a)*2.2,y+sin(a)*2.2],[x-sin(a)*r,y+cos(a)*r]],.9,.7,(i+floor(k.w*1.3))%3?L[0]:L[1]);
        if(belly)g.tube([[x-sin(a)*r*.5,y+cos(a)*r*.5],[x-sin(a)*r,y+cos(a)*r]],1.6,1.2,L[2]);}};
    const spikes=(p,r,cc,s=1)=>{for(let i=1;i<p.length-1;i++){const a=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])-1.57*s;g.part(g=>thorn(g,p[i][0]+cos(a)*r*.7,p[i][1]+sin(a)*r*.7,a+.35,r*.95,cc));}};
    const tail=bz([-14,-8],[-46,-2],[-38+b*3,-34+cos(k.w)*3],9);g.part(g=>{const[x,y]=tail[9];thorn(g,x,y,-1.3+b*.2,11,R.stone);thorn(g,x,y,-2.4,8,R.stone);thorn(g,x,y,-.3,8,R.stone);});spikes(tail,5,R.stone,-1);seg(tail,8,2.6,dk(c));
    const back=bz([-26,-9],[-4,-34+b],[26,-9],10);spikes(back,9,R.stone);seg(back,10.5,10,dk(c));
    seg(bz([30,-9],[2,-6],[-24,-10],10),10,9.6,c);
    const neck=bz([-20,-14],[-26-k.wi*8+k.st*16,-52+b],[hx-6,hy+2],11);spikes(neck,8.6,R.stone);seg(neck,11,7.4,c,true);
    g.at(hx,hy,g=>{const j=.18+k.st*.85+(k.wi>.6?.2:0),t=-k.wi*.35+k.st*.18;
      const P=(x,y)=>[x*cos(t)-y*sin(t),x*sin(t)+y*cos(t)],PP=a=>a.map(q=>P(...q));
      g.part(g=>{g.tube(PP([[-5,-5],[-14,-12],[-22,-12-b]]),3,.8,R.cream);});
      g.part(g=>g.tube(PP([[-2,5],[8,8+j*8],[17,6+j*12]]),4.4,1.8,c));
      if(j>.4){g.ell(...P(8,5+j*3),8,3+j*3,R.red[1]);g.ell(...P(5,5+j*3),5,2+j*2,L);}
      for(const x of[8,12,16])g.part(g=>thorn(g,...P(x,5+j*(x*.55)),-1.5+t,4.4,R.cream));
      g.part(g=>{g.ell(...P(0,-1),11,9,c,{n:2.4});g.tube(PP([[4,-1],[13,1],[21,1.5]]),7,4,c);g.tube(PP([[-6,-7],[4,-8],[12,-5]]),1.8,1.2,R.stone);g.tube(PP([[1,3],[12,5],[22,4]]),1.2,1,c[0]);g.r(...P(20,-1),2,2,INK);g.r(...P(14,-3),2,1,c[3]);for(const x of[-6,-2,-8])g.r(...P(x,3-x*.2),2,1,L[1]);});
      for(const x of[10,15,20])g.part(g=>thorn(g,...P(x,4),1.5+t,4.6,R.cream));
      g.part(g=>{g.tube(PP([[-3,-6],[-10,-17],[-19,-22-b*.6]]),3.4,.9,R.cream);g.tube(PP([[-6,0],[-13,-3],[-19,-2]]),2.2,.7,R.stone);});
      const[ex,ey]=P(3,-3);if(k.hu>.3)g.r(ex-2,ey,6,1,L[2]);else{g.ell(ex+1,ey,3.6,2.4,INK);g.ell(ex+1,ey,2.6,1.7,L[2]);g.r(ex+1,ey-2,1,3,INK);g.tube([[ex-3,ey-3],[ex+5,ey-1]],.8,.8,c[0]);}
      if(k.st>.4)g.under(g=>{for(let c=0;c<4;c++)for(let i=0;i<13-c*2;i++){const q=i/12,x=17+i*3.4,y=8+i*1.9+sin(i*1.7+c*2+k.st*9+k.fo*14)*(1+q*3),r=(2.4+q*7)*(1-c*.24);g.ell(x,y,r*1.15,r,L[c]);}
        for(let i=0;i<8;i++)g.r(26+i*5,2+i*4+sin(i*5+k.fo*20)*9,2,1,L[1+i%3]);});
      for(let i=0;i<3;i++){const a=(k.w/TAU*2+i/3)%1;g.r(22+a*5,-2-a*10+i,2-a,1,R.ash[2]);}});
    for(let i=0;i<8;i++){const a=(k.w/TAU+i*.31)%1;g.r(-34+i*9+sin(k.w+i)*3,-4-a*52,1,1,L[a>.6?0:a>.3?1:2]);}}},
  drownedbell:{big:1,per:2800,mv:[4,8],fly:1,sq:.02,d(g,k){ // a sunken chapel bell and the congregation still inside it
    const b=sin(k.w),c=ramp('3d2f4c 70564f b2884a ecc877'),t=b*.09-k.wi*.42+k.st*.5,cy=-72;
    const P=(x,y)=>[x*cos(t)-(y-cy)*sin(t),cy+x*sin(t)+(y-cy)*cos(t)],PP=a=>a.map(q=>P(...q)),el=(x,y,rx,ry,cc,o={})=>g.ell(...P(x,y),rx,ry,cc,{...o,rot:t});
    g.ell(0,-1,30+b*2,4,C('#3f8c8c',150));g.ell(0,-1,20-b*2,2.4,C('#7fc8b2',170));
    for(const s of[-1,1])g.part(g=>{for(let i=0;i<4;i++){const x=s*(5+i*5.4),y=cy-2-i*3.6+sin(k.w+i*.8)*1.2;g.ell(x,y,3.2,2,i&1?R.stone:R.steel,{rot:s*-.6});g.ell(x,y,1.4,.7,INK,{rot:s*-.6});}});
    // spectral arms pouring from the mouth
    const arm=(s,hx,hy)=>{g.part(g=>g.tube(bz(P(s*8,-18),[s*30,-10+b*2],[hx,hy],9),4.6,2.6,R.ghost),R.teal[0]);g.part(g=>{for(const a of[-.7,-.2,.3,.8])g.tube([[hx,hy],[hx+cos(a)*5*s,hy+sin(a)*5],[hx+cos(a+.4)*9*s,hy+sin(a+.4)*8]],1.8,.8,R.ghost);g.ell(hx,hy,3.4,3,R.ghost);},R.teal[0]);};
    arm(-1,-35-k.wi*3+k.st*4,-40-b*3-k.wi*10+k.st*10);
    g.part(g=>{const p=[];for(let i=0;i<=6;i++)p.push([12-i*4.4+sin(k.w+i)*1.4,(i&1?-11:-4)+b]);g.poly([P(-17,-22),P(17,-22),...p],R.ghost);},R.teal[0]);
    g.part(g=>{g.tube(PP([[0,-26],[0,-11]]),1.6,1.6,R.stone);el(0,-9,4.6,4.4,R.steel);});
    g.part(g=>{g.tube([P(-5,-66),P(-4,-73),P(4,-73),P(5,-66)],2,2,c);});
    g.part(g=>{g.poly(PP([[-11,-66],[11,-66],[15,-60],[17,-46],[19,-34],[25,-24],[25,-20],[-25,-20],[-25,-24],[-19,-34],[-17,-46],[-15,-60]]),c);
      g.poly(PP([[-9,-64],[-5,-65],[-9,-44],[-13,-30],[-17,-28]]),c[3]);g.poly(PP([[11,-65],[15,-60],[17,-46],[19,-34],[25,-24],[19,-24],[13,-36]]),c[1]);
      for(const y of[-60,-36,-25])g.tube(PP([[-14-(y+60)*.24,y],[0,y+1.4],[14+(y+60)*.24,y]]),1,1,y===-36?R.gold[3]:c[1]);
      for(const[x,y,l]of[[-12,-59,7],[-15,-35,8],[6,-35,6],[14,-58,9],[-3,-64,4]]){el(x,y,3.4,2,R.teal[2]);g.tube(PP([[x,y],[x+1,y+l]]),1.2,.6,R.teal[2]);el(x-1,y-1,1.2,.6,R.teal[3]);}
      g.poly(PP([[13,-22],[10,-29],[13,-33],[11,-38],[12,-33],[8,-29],[11,-22]]),INK);});
    // face pressed through the bronze
    const op=k.st*2.4+k.wi;
    for(const x of[-6,6]){el(x,-49,4.4,5,INK);if(k.hu>.3)g.r(P(x,-49)[0]-3,P(x,-48)[1],6,1,R.ghost[2]);else{el(x+.8,-48.5,2.6,3.2,R.ghost[1]);el(x+1,-48.8,1.5,1.9,R.ghost[3]);}g.tube(PP([[x-3,-43],[x-3.4,-38]]),.7,.6,c[1]);}
    el(1,-40.5+op*.4,3+op*.8,1.8+op*1.3,INK);if(op>1)el(1,-39,2,op*.8,R.teal[2]);
    g.part(g=>{for(const[x,l]of[[-20,14],[-15,9],[17,17],[21,10]]){const[u,v]=P(x,-23);g.tube([[u,v],[u+sin(k.w+x)*1.6,v+l*.6],[u+sin(k.w+x+1)*3,v+l]],1.5,.7,R.moss);}});
    for(const[x,y,r]of[[-14,-28,2.6],[-10,-26,1.8],[16,-41,2.2],[13,-56,1.7],[-12,-55,1.8]])g.part(g=>{el(x,y,r,r*.9,R.cream);el(x,y,r*.4,r*.4,R.cream[0]);},c[0]);
    arm(1,36+k.st*15-k.wi*10,-41+b*3-k.wi*22+k.st*18);
    if(k.st>.3)for(let i=0;i<3;i++){const r=26+i*9+k.fo*9;g.scan(-70,-90,75,0,(u,v)=>{const q=hypot(u-4,(v+42)*1.1);return q<r&&q>r-1.2&&u>12&&abs(v+42)<r*.62?(i?R.teal[3]:R.ghost[3]):0;});}
    for(let i=0;i<7;i++){const a=(k.w/TAU+i*.29)%1;g.r(-30+i*10,-70+a*68,1,2,R.teal[3]);}}},
  king:{big:1,per:2600,mv:[5,10],sq:.02,d(g,k){ // the Ashen King: burnt-candle crown, stolen sun caged on a staff
    const b=sin(k.w),c=R.char,a=R.ash,S=R.stone,G=R.gold,y=-42+b*.8,r=k.st,CR=[[-7,7],[-3,10],[1,13],[5,9],[8,6]];
    const sx=20-k.wi*14+r*14,sy=-34+b-k.wi*12+r*4,sa=-1.5-k.wi*.65+r*1.35,Px=d=>sx+cos(sa)*d,Py=d=>sy+sin(sa)*d;
    g.part(g=>{const p=[];for(let i=0;i<=9;i++)p.push([17-i*4.6-r*8*(i/9),(i&1?-7:-.5)+sin(k.w+i)*1.2]);g.poly([[-13,y-8],[10,y-8],[15,-18],...p,[-22-r*8,-20]],R.void);for(const x of[-13,-6,1])g.tube([[x*.7,y],[x*1.2-r*4,-6]],1,.7,R.void[0]);
      for(let i=0;i<7;i++)g.r(-21+i*5.4-r*5,-8+(i%3)*2,1,2,i&1?R.fire[1]:R.rust[2]);});
    for(const[x,f]of[[-5,-8-r*5],[5,7+r*7]])g.part(g=>{g.tube([[x,y+16],[(x+f)/2+1.4,-13],[f,-4]],4.4,3.2,x<0?dk(S):S);g.poly([[f-4,-5],[f+3,-5],[f+8,0],[f-4,0]],x<0?dk(S):S);g.ell((x+f)/2+2,-14,2.8,2.8,G);});
    g.part(g=>{g.ell(0,y+2,11.4,13,S,{n:2.6});g.poly([[-10,y+10],[10,y+10],[14,y+24],[5,y+20],[1,y+28],[-4,y+20],[-13,y+25]],c);g.r(-10,y+9,20,2,G[2]);g.r(-10,y+11,20,1,G[0]);
      g.tube([[2,y-7],[0,y-2],[4,y+2],[1,y+7]],.9,.6,R.fire[1]);g.tube([[0,y-2],[-5,y+1]],.7,.5,R.fire[1]);g.r(1,y-3,1,2,R.fire[3]);g.r(-7,y-4,2,4,S[3]);
      g.poly([[-1,y+11],[4,y+11],[6,y+24],[2,y+27],[-1,y+22]],R.red);g.r(1,y+14,1,6,G[2]);});
    const ox=-18-k.wi*3-r*3,oy=y+13-k.wi*10-b;g.part(g=>{g.tube([[-11,y-3],[-17,y+5],[ox,oy]],3.6,2.8,S);g.ell(ox,oy,3.2,3,G);for(const q of[-.4,.3,1])g.tube([[ox,oy],[ox-cos(q)*4,oy+3+sin(q)*3]],1,.6,a);});
    // staff with the caged ember
    g.part(g=>{g.cap(Px(-26),Py(-26),Px(20),Py(20),1.5,1.5,R.wood);for(const d of[-18,-6,8])g.cap(Px(d),Py(d),Px(d+1.5),Py(d+1.5),2.1,2.1,G);});
    const ex=Px(29),ey=Py(29);
    g.part(g=>{g.ell(ex,ey,8,8,R.fire);g.ell(ex-1,ey-1,4.6+b*.4,4.6+b*.4,R.fire[3]);g.ell(ex-1,ey-1,2.4,2.4,WHITE);},R.rust[1]);
    for(const q of[-1,0,1])g.tube(bz([ex+cos(sa)*-9,ey+sin(sa)*-9],[ex-sin(sa)*q*17,ey+cos(sa)*q*17],[ex+cos(sa)*10,ey+sin(sa)*10]),.8,.8,G[1]);g.part(g=>thorn(g,ex+cos(sa)*8,ey+sin(sa)*8,sa,7,G));
    g.part(g=>{g.tube([[11,y-3],[(11+sx)/2+4,(y+sy)/2+5],[sx,sy]],3.8,2.9,S);g.ell(sx,sy,3.6,3.4,G);});
    for(const s of[-1,1])g.part(g=>{g.ell(s*12,y-6,6.6,5.6,S,{n:2.4});thorn(g,s*14,y-9,s>0?-.9:-2.25,10,S);thorn(g,s*9,y-10,s>0?-1.2:-1.95,7,S);g.tube([[s*7,y-2],[s*13,y-1],[s*17,y-4]],.8,.8,G);});
    g.part(g=>{for(let i=0;i<9;i++)g.ell(-11+i*2.8,y-9+abs(i-4)*-.4,3,3,a);});
    g.at(2+r*4-k.wi*2,y-18+b*.5+r*2,g=>{
      g.part(g=>{g.poly([[-8,-5],[-10,4],[-12-r*3,14+b],[-7,11],[-5,15],[-2,8],[4,-4]],a);});
      g.part(g=>{g.ell(1,0,7.4,8.4,R.pale,{n:2.4});g.poly([[-3,5],[8,5],[6,11],[3,15],[0,11]],a);g.r(5,1,1,4,R.pale[1]);g.r(-4,3,3,2,R.pale[1]);g.tube([[-3,-2],[-5,2],[-3,5]],.6,.5,R.fire[1]);g.r(1,6,4+r*2,1+r*2,INK);});
      g.r(-2,-1,4,3,R.pale[0]);g.r(5,-1,3,3,R.pale[0]);if(k.hu>.3){g.r(-2,0,4,1,INK);g.r(5,0,3,1,INK);}else{g.r(-1,0,2,2,R.fire[2]);g.r(6,0,2,2,R.fire[2]);g.r(0,0,1,1,WHITE);g.r(6,0,1,1,WHITE);}g.tube([[-3,-3],[2,-1.6]],.7,.6,a[1]);g.tube([[8,-3],[5,-1.6]],.7,.6,a[1]);
      g.part(g=>{g.box(-7,-9,16,4,G);for(const[x,h]of CR){g.box(x-1,-9-h,3,h,R.cream);g.r(x-1,-9-h+2,1,2,R.cream[0]);}g.ell(1,-7,1.6,1.4,R.red);});
      for(const[x,h]of CR){const f=sin(k.w*2+x);g.r(x,-11-h,1,2,R.fire[1]);g.r(x,-12-h-(f>0?1:0),1,1,R.fire[2]);g.r(x+(f>0?0:1),-13-h,1,1,R.rust[2]);}});
    g.glow(ex,ey,17,'#ffbe4a',60);if(r>.5)for(let i=0;i<8;i++){const q=i*.785+k.fo*2;g.spark(ex+cos(q)*(11+k.fo*7),ey+sin(q)*(11+k.fo*7),2,R.fire[2]);}
    for(let i=0;i<9;i++){const q=(k.w/TAU+i*.23)%1;g.r(-26+i*6+sin(k.w+i)*3,-80+q*76,1,1,i%3?a[2]:R.fire[1]);}}},
  hollow:{big:1,per:3200,mv:[4,8],fly:1,sq:.02,d(g,k){ // the cold thing under the citadel: an eclipse that learned to look back
    const b=sin(k.w),c2=cos(k.w),c=R.void,cy=-45+b*2,rim=R.ice,o=1+k.st*.35-k.wi*.12+b*.02;
    const limb=(x0,y0,mx,my,x1,y1,s,cc)=>{g.part(g=>{g.tube(bz([x0,y0],[mx,my],[x1,y1],9),6,2,cc);g.tube(bz([x0,y0-2],[mx-1,my-2.4],[x1,y1-1],9),.7,.5,rim[0]);});g.part(g=>{for(const q of[-.7,-.15,.4,.95])g.tube([[x1,y1],[x1+cos(q)*6*s,y1+sin(q)*5],[x1+cos(q+.7)*11*s,y1+sin(q+.7)*9]],1.6,.6,rim);});};
    limb(-18,cy+8,-50,cy-24-k.wi*18+b*3,-42+k.st*8,-14-b*2-k.wi*22,-1,dk(c));limb(-14,cy-14,-34,cy-46+c2*3,-47-c2*2,cy-20+b*3,-1,dk(c));limb(14,cy-14,34,cy-46-c2*3,46+c2*2,cy-20-b*3,1,dk(c));
    g.part(g=>{const p=[],N=34;for(let i=0;i<N;i++){const q=i/N*TAU,w=(i&1?5.5:0)+sin(k.w+i*1.7)*2.2+(sin(q)>.2?sin(q)*9:0);p.push([cos(q)*(27+w),cy+sin(q)*(27+w)]);}g.poly(p,c);
      for(let i=0;i<5;i++){const x=-18+i*9;g.tube([[x,cy+20],[x+sin(k.w+i)*3,cy+34],[x+sin(k.w+i+1)*5,min(-1,cy+44+(i%2)*3)]],4,.8,c);}});
    g.ell(0,cy,25,25,c[1]);g.part(g=>g.ell(0,cy,21*o,21*o,rim),c[2]);g.ell(1.2,cy+1.2,19*o,19*o,R.slate[1]);g.ell(0,cy,17.6*o,17.6*o,INK);g.ell(1,cy+1,12*o,12*o,C('#190f22'));
    for(let i=0;i<14;i++){const q=i/14*TAU+k.w/14;thorn(g,cos(q)*18*o,cy+sin(q)*18*o,q+PI,(i&1?7:4.6)+k.wi*2,rim);} // frost teeth
    for(let i=0;i<10;i++){const q=i*2.4-k.w,rr=(5+(i*3)%9)*o;g.r(cos(q)*rr,cy+sin(q)*rr,1,1,i%3?rim[1]:R.fire[2]);} // swallowed lights
    g.ell(0,cy,3+k.wi*2+b*.4,3+k.wi*2+b*.4,rim[0]);g.ell(0,cy,1.6+k.wi*2,1.6+k.wi*2,rim[3]);
    // many eyes, blinking in turn
    [[-23,-15,4],[21,-17,3.6],[-29,3,3.2],[28,1,4],[-20,19,3.4],[20,18,3],[0,-28,4.4],[-10,-26,2.4],[11,-25,2.6],[2,27,3]].forEach(([x,y,r],i)=>{if(k.hu>.3||sin(k.w+i*1.9)>.93){g.r(x-r,cy+y,r*2,1,rim[0]);return;}g.ell(x,cy+y,r+1,r*.75+1,INK);g.ell(x,cy+y,r,r*.75,rim[3]);g.ell(x+1+k.st,cy+y,r*.42,r*.6,R.plum[1]);g.r(x+1+k.st,cy+y,1,1,INK);});
    limb(18,cy+10,48-k.wi*14,cy-10-k.wi*34+b*2,40+k.st*20-k.wi*14,-14+b*2-k.wi*40+k.st*4,1,c);limb(-9,cy+22,-26,cy+18,-24+b*2+k.st*8,-7,-1,c);
    if(k.st>.3)for(let i=0;i<12;i++){const q=i/12*TAU+k.fo*1.4,rr=34+k.fo*14;g.spark(cos(q)*rr,cy+sin(q)*rr*.9,2,rim[3]);}
    for(let i=0;i<9;i++){const q=(k.w/TAU+i*.27)%1,an=i*2.1;g.r(cos(an)*(56-q*32),cy+sin(an)*(44-q*26),1,1,i%3?rim[2]:R.gold[3]);}}},
  scarecrow:{per:2100,mv:[4,10],hop:6,sq:.05,d(g,k){ // an orchard's old guard: grafted boughs, a stitched sack and two pruning hooks, hopping on its one stake
    const b=sin(k.w),c=R.moss,W=R.wood,sack=[W[0],W[2],R.cream[1],R.cream[2]],hook=(x,y,a)=>{const cx=x+cos(a)*7,cy=y+sin(a)*7;g.part(g=>{g.tube(Array.from({length:9},(_,i)=>[cx+cos(a+PI+i*.46)*7.4,cy+sin(a+PI+i*.46)*7.4]),1.9,.5,R.steel);g.cap(x-cos(a)*3,y-sin(a)*3,x+cos(a),y+sin(a),1.4,1.4,W);});};
    const arm=(p,cc)=>g.part(g=>{g.tube(p,2.2,1.4,cc);const[x,y]=p[1];thorn(g,x,y-1,-1.9,6,cc);});
    const lx=-15-k.st*5,ly=-20+b*1.4-k.wi*3;arm([[-4,-33],[-13,-35-k.wi*3],[lx,ly]],dk(W));hook(lx,ly,1.9+k.st*.5+b*.06);
    g.part(g=>{g.tube([[-1,-18],[1,-8],[0,0]],2.2,1.3,W);thorn(g,0,-6,.5,5,W);g.r(-2,-10,4,1,R.rust[2]);});
    g.part(g=>{const p=[];for(let i=0;i<=8;i++)p.push([11-i*2.8,(i&1?-15:-8)+sin(k.w+i*1.3)*1.4-(i>5?2:0)]);g.poly([[-6,-36],[5,-36],[8,-30],...p,[-9,-28]],c);
      g.poly([[-5,-28],[0,-29],[0,-22],[-5,-21]],R.rust);g.r(-5,-25,1,1,CREAM);g.r(-1,-27,1,1,CREAM);g.r(3,-20,4,4,R.plum[2]);g.r(3,-20,1,1,CREAM);for(const x of[-5,-1,3])g.tube([[x,-33],[x-1,-19]],.6,.5,c[1]);});
    g.part(g=>{for(let i=0;i<7;i++)thorn(g,-5+i*1.8,-35,1.2+i*.12+sin(k.w+i)*.1,6,i&1?R.gold:W);}); // straw stuffing at the collar
    g.at(2+k.st*3-k.wi*2,-42+b*.7+k.st*2,g=>{
      g.part(g=>{for(const[x0,y0,x1,y1]of[[-3,-5,-9,-13],[0,-6,-1,-16],[3,-5,9,-12],[-6,-9.4,-11,-9],[6,-9,7,-15]])g.cap(x0,y0,x1+b*.4,y1,1.2,.6,W);g.ell(-9,-13,2.2,1.1,R.rust,{rot:.6});});
      g.part(g=>{g.tube([[-1,7],[0,9]],3,2.4,sack);g.ell(0,0,7.2,7.6,sack,{n:2.4,rot:.1});g.poly([[-6,-3],[-11,-5+b*.5],[-6,1]],sack);g.r(-3,7,7,1,R.rust[2]);g.tube([[-4,-6],[-5,0],[-4,5]],.6,.5,sack[1]);});
      g.part(g=>{const y=-9+b;g.r(9,-12,1,4,W[1]);g.ell(9.4,y+3,2.4,2.3,R.red);g.r(8,y+2,1,1,CREAM);},R.red[0]); // the last apple
      if(k.hu>.3){g.r(-1,-1,3,1,INK);g.r(4,-1,3,1,INK);}else{g.ell(0,-1,2.4,2.4,INK);g.ell(0,-1,1.2+k.wi*.6,1.2+k.wi*.6,R.fire);g.r(4,-2,3,3,R.gold[1]);g.r(4,-2,2,1,R.gold[3]);g.r(5,-1,1,1,INK);}
      if(k.st>.2){g.poly([[-2,3],[7,1.6],[6.4,5],[2,6.4]],INK);g.r(1,4,4,1,R.fire[1]);for(const x of[0,3,5])g.r(x,2,1,1,CREAM);}else{g.tube([[-2,4],[2,4.8],[6.6,2.4]],.6,.6,INK);for(const[x,y]of[[-1,3],[2,3.6],[5,2]])g.r(x,y,1,3,INK);}});
    const hx=14-k.wi*9+k.st*9,hy=-27-k.wi*17+k.st*7+b;arm([[5,-33],[13-k.wi*5+k.st*2,-36-k.wi*5+k.st*4],[hx,hy]],W);hook(hx,hy,-.9-k.wi*.9+k.st*1.5);
    if(k.st>.4&&k.fo<.9)arc(g,6,-30,-1.5,1-k.fo*.6,26,7*(1-k.fo));
    const fl=k.wi+k.st,cy=-38+b*.4-fl*9;g.at(-7-fl*5,cy,g=>g.part(g=>{const q=R.char;g.ell(0,0,3.6,2.8,q,{rot:.4});if(fl>.2){g.poly([[-1,-1],[-8,-7+sin(k.w*6)*4],[2,-2]],q);g.poly([[0,-1],[5,-8+sin(k.w*6)*4],[3,0]],q);}else g.poly([[-2,0],[-7,3],[-1,2]],q);g.ell(-2.6,-2.6,2.2,2,q);g.poly([[-4,-3.4],[-7,-2],[-4,-1.6]],R.gold[2]);g.r(-3,-3,1,1,R.gold[3]);}));}}, // its only friend, keeping watch behind
  glassback:{per:2300,mv:[4,9],sq:.05,d(g,k){ // a low cave lizard grown over with glass; it hears you ring
    const b=sin(k.w)*.7,c=R.slate,y=-8+b*.5,sh=(x,y,a,l,w,q)=>{const C=cos(a),S=sin(a),p=(t,u)=>[x+C*l*t-S*w*u,y+S*l*t+C*w*u];g.part(g=>{g.poly([p(0,-1),p(.72,-1),p(1,-.1),p(.74,1),p(0,1)],q[1]);g.poly([p(0,-1),p(.72,-1),p(1,-.1),p(0,-.1)],q[2]);g.tube([p(.1,-.6),p(.7,-.6)],.6,.5,q[3]);},q[0]);};
    const leg=(x,f,cc)=>g.part(g=>{g.tube([[x,y+2],[x+(f>x?3:-3),-6],[f,-2]],3,2,cc);for(const q of[-1,1,3])g.r(f+q,-1,1,1,R.ice[2]);});
    leg(9,15+k.st*4,dk(c));leg(-10,-9,dk(c));
    g.part(g=>{g.tube(bz([-12,y],[-24,y+4],[-31,-3+b*2-k.wi*6]),5,1.2,c);});for(const[x,l]of[[-20,7],[-25,5]])sh(x,y+1-k.wi*2,-1.9,l,1.7,R.ghost);
    const up=1+k.wi*.22+k.st*.12,G=[[-14,-12,-2.35,13,2.6,R.teal],[8,-12,-.95,12,2.6,R.teal],[-9,-14,-2.05,20,3.2,R.ghost],[4,-14,-1.15,19,3.2,R.ice],[-3,-14,-1.62,26,3.8,R.ghost],[-12,-9,-2.6,10,2.4,R.ice],[-6,-12,-1.85,15,2.8,R.ice],[1,-12,-1.35,15,2.8,R.teal],[9,-10,-.6,8,2.2,R.ghost]];
    G.forEach(([x,yy,a,l,w,q],i)=>{const o=(a+PI/2)*(1+k.wi*.35)-PI/2;sh(x,yy+b,o,l*up,w,q);if(sin(k.w-i*.7)>.86||k.wi>.7&&i&1)g.spark(x+cos(o)*l*up*.7,yy+b+sin(o)*l*up*.7,2,WHITE);});
    g.part(g=>{g.tube([[-13,y+1],[-4,y-1],[7,y],[13,y+1]],5.6,4.8,c);g.tube([[-12,y+5],[8,y+5]],1.8,1.6,c[3]);for(let i=0;i<6;i++)g.r(-13+i*4,y-3+(i&1),2,1,c[3]);for(const[x,q]of[[-10,R.ghost],[-2,R.ice],[6,R.ghost]])g.poly([[x-2,y-1],[x,y-6],[x+2,y-1]],q);});
    leg(6,10+k.st*5,c);leg(-12,-15-k.st*3,c);
    const jaw=k.st*3+k.wi;g.at(17+k.st*4-k.wi*4,y+b*.4-k.st*2,g=>{if(jaw>.4){g.part(g=>g.tube([[0,2],[8,2.6+jaw]],2.2,1.2,R.slate));g.r(4,2,5,1+jaw*.6,R.red[0]);}
      g.part(g=>{g.ell(0,0,6,4.8,c);g.tube([[2,.6],[10,1.4-jaw*.5]],3.6,2,c);g.poly([[-3,-3],[-7,-9],[1,-4]],R.ghost);g.poly([[1,-4],[1,-8],[5,-3]],R.ice);g.r(10,0-jaw*.5,1,1,INK);});if(jaw>.4)for(const x of[5,8])g.r(x,3-jaw*.4,1,2,WHITE);
      if(k.hu>.3)g.r(3,-1,3,1,INK);else{g.ell(4,-1,2,1.7,WHITE);g.r(4,-2,1,3,R.teal[0]);}}); // pale, nearly blind
    if(k.st>.3)for(let i=0;i<8;i++){const q=-2.7+i*.36,r=24+k.fo*16;g.at(-2+cos(q)*r,-14+sin(q)*r,g=>g.part(g=>g.poly([[0,-3],[1.6,0],[0,3],[-1.6,0]],i&1?R.ghost[3]:R.ice[2]),R.ice[0]));}}},
  moth:{per:1000,mv:[6,12],fly:1,sq:.04,d(g,k){ // lamp-moth: it only wants the light, and it will have all of it
    const b=sin(k.w),y=-31+b*2.4,op=clamp(.72+b*.28-k.wi*.42+k.st*.3,.24,1.05),F=[R.brown[1],R.ash[2],R.ash[3],R.cream[3]],H=R.rust;
    const wing=(s,q)=>{const o=op*(s<0?1:.86),p=a=>a.map(([u,v])=>[s*(2+u*o),y+v-(1-o)*u*.45]),glow=k.wi>.4||k.st>.2;
      g.part(g=>{g.poly(p([[0,3],[10,3],[17,8],[15,13],[18,17],[12,19],[11,24],[6,18],[2,13]]),q?dk(H):H);g.poly(p([[3,6],[10,6],[13,11],[7,14]]),q?R.rust[1]:R.rust[3]);});
      g.part(g=>{g.poly(p([[0,4],[1,-5],[9,-17],[21,-22],[27,-20],[25,-14],[28,-9],[24,-5],[24,0],[17,3],[12,6]]),q?F.map((c,i)=>F[max(0,i-1)]):F);
        g.tube(p([[24,-17],[22,-9],[18,-2],[12,3]]),1.3,1,R.plum[2]);for(const e of[[[1,-2],[14,-14],[22,-19]],[[1,0],[13,-7],[22,-7]],[[1,2],[10,0],[17,0]]])g.tube(p(e),.6,.5,F[1]);
        const[[x,v]]=p([[13,-7]]);g.ell(x,v,4.6*max(.5,o),4.6,R.plum[0]);g.ell(x,v,3.6*max(.45,o),3.6,glow?R.fire:R.gold);g.ell(x,v,1.8*max(.5,o),2.2,INK);g.r(x-1,v-2,1,1,WHITE);});}; // eyes that are not eyes
    wing(1,true);wing(-1,false);
    g.part(g=>{g.tube([[0,y+3],[-2,y+11],[-4-k.st*3,y+18]],4.2,1.4,R.ash);for(let i=0;i<4;i++)g.r(-4-i*.6,y+7+i*3,5-i*.6,1,R.brown[1]);});
    for(const x of[2,4])g.tube([[x,y+4],[x+4,y+8],[x+3+k.st*4,y+12-k.st*3]],.7,.6,R.brown[1]);
    g.part(g=>{for(let i=0;i<9;i++)thorn(g,1+cos(i*.7)*2.4,y+sin(i*.7)*2.4,i*.7,6,R.cream);g.ell(1,y,5,4.8,R.cream);});
    g.at(4+k.st*2,y-6+b*.4,g=>{for(const[s,cc]of[[-1,R.wood[1]],[1,R.wood[2]]]){const P=bz([s,-3],[s*3+2,-10],[s*8+3,-13-k.wi*2]);g.tube(P,.7,.6,cc);for(let i=2;i<P.length;i+=1)g.r(P[i][0]+(s>0?1:-1),P[i][1]+1,1,2,cc);}
      g.part(g=>{g.ell(0,0,4.4,3.8,R.ash);g.r(-1,-3,3,1,R.cream[3]);});for(const x of[-1.6,3])if(k.hu>.3)g.r(x-1,0,3,1,INK);else{g.ell(x,0,1.9,2.2,R.plum[0]);g.r(x-1,-1,1,1,R.fire[2]);}
      if(k.st>.2)g.tube([[2,3],[8,4],[11,2]],.7,.5,R.red[2]);else g.tube([[2,3],[4,5],[2,6]],.6,.5,R.red[1]);});
    for(let i=0;i<7;i++){const q=(k.w/TAU+i/7)%1;if(k.wi>.2)g.r(8+cos(i*2.1)*(26-q*20),y+sin(i*2.1)*(22-q*18),1,1,R.fire[2]);else g.r(-18+i*6,y+12+q*16,1,1,i&1?R.gold[3]:R.cream[2]);}}},
  stagmaw:{big:1,per:2800,mv:[8,14],sq:.02,d(g,k){ // the Old Post Road's last traveller. The letters in its antlers were never delivered
    const b=sin(k.w),c=R.brown,M=R.moss,X=R.cream,wi=k.wi,st=k.st,by=-50+b*.8-wi*3,hx=43-wi*10+st*13,hy=-77+b*1.4-wi*7+st*20,ro=st*.55-wi*.22,Rt=(x,y)=>[hx+cos(ro)*x-sin(ro)*y,hy+sin(ro)*x+cos(ro)*y];
    const leg=(x,kx,fx,cc,lift=0)=>{g.part(g=>{g.tube([[x,by+4],[x+(kx-x)*.6,by+15]],9,5,cc);g.tube([[x+(kx-x)*.6,by+13],[kx,-23-lift],[fx-1,-13-lift],[fx,-4-lift]],3.8,2.2,cc);g.tube([[kx,-24-lift],[kx-1,-18-lift]],1.2,.6,M);});g.part(g=>{g.poly([[fx-3,-6-lift],[fx+3,-6-lift],[fx+6,-lift],[fx-4,-lift]],R.char);g.r(fx+1,-3-lift,1,3,INK);});};
    leg(17,24,22+st*8,dk(c),wi*9);leg(-26,-37,-28,dk(c));
    const beam=(pts,cc,T)=>g.part(g=>{const p=bz(...pts.map(q=>Rt(...q)),12);g.tube(p,3,1,cc);for(const[i,a,l]of T)g.tube(bz(p[i],[p[i][0]+cos(a+ro)*l*.6-1,p[i][1]+sin(a+ro)*l*.6+2],[p[i][0]+cos(a+ro)*l,p[i][1]+sin(a+ro)*l],5),1.8,.6,cc);});
    beam([[-5,-6],[-34,-10],[-37,-36]],dk(X),[[4,-1.9,13],[7,-1.6,15],[9,-2.9,11],[11,-.9,9]]);
    g.part(g=>{g.tube(bz([-36,by-4],[-46,by-2],[-47,by+9+b*2]),4,2,c);g.ell(-46.6,by+10+b*2,3,4,X);});
    g.part(g=>{g.tube([[-31,by],[-10,by-3+b*.5],[16,by-1]],14,16,c);g.tube([[-26,by+9],[10,by+11]],3,4,c[1]);});
    // neck and the mouth that is not where a mouth should be
    g.part(g=>{g.tube([[12,by-4],[27-wi*4+st*4,(by+hy)/2-2],[hx-3,hy+2]],15,6.4,c);g.tube([[4,by-15],[18-wi*3+st*2,(by+hy)/2-11],[hx-8,hy-4]],1.4,1,c[3]);});
    const m=clamp(.34+b*.07+wi*.5+st*.66-k.hu*.2,.1,1.1),A=[hx-1,hy+10],Z=[17,by+17],mx=(A[0]+Z[0])/2+4,my=(A[1]+Z[1])/2,nx=Z[1]-A[1],ny=A[0]-Z[0],nl=hypot(nx,ny),u=(t,o)=>[lerp(lerp(A[0],mx,t),lerp(mx,Z[0],t),t)+nx/nl*o,lerp(lerp(A[1],my,t),lerp(my,Z[1],t),t)+ny/nl*o],lip=t=>sin(PI*t)**.7*10*m;
    g.part(g=>{const e=[];for(let i=0;i<=12;i++)e.push(u(i/12,lip(i/12)+1.6));for(let i=12;i>=0;i--)e.push(u(i/12,-lip(i/12)-1.6));g.poly(e,R.red[1]);},R.red[0]);
    g.poly([...Array.from({length:13},(_,i)=>u(i/12,lip(i/12))),...Array.from({length:13},(_,i)=>u(1-i/12,-lip(1-i/12)))],INK);{const[x,y]=u(.5,0);g.ell(x,y,3.4*m,9*m,R.red[0]);if(wi+st>.3)g.ell(x,y,2*m,5*m,R.fire);}
    for(let i=1;i<9;i++)for(const s of[-1,1]){const t=i/9+(s>0?.03:0),[x,y]=u(t,s*(lip(t)+1)),a=Math.atan2(-ny*s,-nx*s);thorn(g,x,y,a,3.4+4.4*m*sin(PI*t),X);}
    // moss mantle
    g.part(g=>{for(let i=0;i<11;i++){const x=-37+i*5.4,y=by-13+abs(i-5)*.7-(i>8?(i-8)*3:0);g.ell(x,y,5.4,4,M);g.tube([[x,y],[x-1+sin(k.w+i)*1.2,y+9+(i*5)%8]],2.2,.6,i%3?M:dk(M));}g.r(-24,by-17,3,1,M[3]);g.r(-6,by-17,4,1,M[3]);},M[0]);
    for(const[x,q]of[[-29,R.red],[-23,R.rust],[-1,R.red]])g.part(g=>{g.r(x-1,by-19,2,4,X[2]);g.ell(x,by-20,3.4,2.4,q,{clip:(u,v)=>v<1});g.r(x-1,by-21,1,1,CREAM);});
    leg(10,17,13+st*12,c,wi*13);leg(-31,-43,-36-st*4,c);
    // skull
    if(st>.2||wi>.4)g.part(g=>g.tube([Rt(3,4),Rt(17,11+st*3)],2,1.2,R.ash));
    g.part(g=>{g.poly([Rt(-4,-3),Rt(-14,-7-b*.6),Rt(-6,3)],c);g.tube([Rt(-1,0),Rt(6,1),Rt(19,6)],7,3,X);g.ell(...Rt(-1,-1),7.4,6.6,X);const[a,d]=Rt(18,5);g.r(a,d,2,1,INK);g.r(a-3,d-1,1,1,INK);g.tube([Rt(5,-3),Rt(15,3)],.7,.6,X[3]);g.tube([Rt(-3,4),Rt(5,6)],.8,.6,X[1]);});
    for(let i=0;i<5;i++){const[x,y]=Rt(7+i*2.6,6.4+i*.9);g.r(x,y,1,2,WHITE);}
    {const[x,y]=Rt(3,-1);g.ell(x,y,3.2,2.8,INK);if(k.hu<.3){g.ell(x+.4,y,1.4+wi*.8,1.4+wi*.8,R.fire);g.r(x,y,1,1,WHITE);}}
    beam([[-1,-6],[-10,-30],[19,-38]],X,[[3,-.25,12],[6,-2.3,14],[8,-.5,13],[10,-1.9,11]]);
    // undelivered post, and one lantern somebody was carrying
    const hang=(x,y,l,f,ph)=>{const[p,q]=Rt(x,y),s=sin(k.w+ph)*1.6-st*4+wi*3;g.tube([[p,q],[p+s,q+l]],.5,.5,R.wood[1]);g.at(p+s,q+l,f);},let_=(g,w=8)=>g.part(g=>{g.r(-w/2,0,w,5,X[3]);g.tube([[-w/2,0],[0,3],[w/2,0]],.5,.5,X[1]);g.r(-1,2,2,2,R.red[2]);});
    hang(-31,-20,7,let_,0);hang(-36,-31,5,g=>let_(g,6),1.4);hang(-19,-12,9,g=>let_(g,7),2.6);hang(15,-37,8,let_,3.6);hang(-5,-24,6,g=>let_(g,6),4.4);
    hang(23,-30,5,g=>{const on=wi+st>.3;g.part(g=>{g.r(-1,0,2,1,R.gold[1]);g.box(-2,1,5,5,on?R.fire:R.char);g.r(-3,6,7,1,R.gold[1]);g.r(-3,1,7,1,R.gold[2]);});if(on)g.glow(0,4,9,'#ffbe4a',70);},5.2);
    if(st>.3)for(let i=0;i<9;i++){const q=i*.7,r=12+k.fo*26;g.spark(hx+14+cos(q)*r,hy+16+sin(q)*r,i&1?1:2,i%3?X[3]:R.fire[2]);}}},
  // the Hollow when it was new: size 0..4 is the five nights of the vigil. The first pair of eyes never changes, only what grows around it
  small_hollow:{per:3400,sizes:[{mv:[2,7],hop:5,sq:.16,sw:9},{mv:[3,8],hop:4,sq:.1,sw:11},{mv:[4,8],sq:.05,sw:14,big:1},{mv:[4,8],sq:.03,sw:19,big:1},{mv:[4,8],sq:.02,sw:24,big:1}],d(g,k){
    const z=k.z,b=sin(k.w),c2=cos(k.w),c=R.void,rim=R.ice,ol=z<3?rim[0]:c[3],r=[7.6,10,15,20,24.5][z],cy=[-6.6,-13,-25,-36,-43][z]+b*[.3,.5,1,1.5,2][z],shy=z<2&&k.w>3.6&&k.w<5.3&&!k.wi&&!k.st&&!k.hu;
    const limb=(x0,y0,mx,my,x1,y1,w,cc)=>{const s=x1<x0?-1:1,f=.35+z*.16;g.part(g=>{g.tube(bz([x0,y0],[mx,my],[x1,y1],9),w,w*.45,cc);if(z>1)g.tube(bz([x0,y0-w*.3],[mx-1,my-w*.4],[x1,y1-1],9),.7,.5,rim[0]);},ol);
      g.part(g=>{for(const q of z<2?[-.4,.5]:[-.7,-.15,.4,.95])g.tube([[x1,y1],[x1+cos(q)*6*s*f,y1+sin(q)*5*f],[x1+cos(q+.7)*11*s*f,y1+sin(q+.7)*9*f]],1.2+z*.1,.6,rim);},z<2?rim[0]:INK);};
    if(z<2){ // a huddle with a tail wrapped round its feet
      g.part(g=>g.tube([[-r*.5,-2.4],[-r*1.35,-2-z],[-r*1.6-b*.6,-6-z*3+b],[-r*1.25-b,-9-z*4+b*.6]],2.2+z*.4,.7,c),ol);
      const t=cy*2,e=k.st*3-k.wi*3-(shy?1.4:0)-k.hu*2; // the wisp on its head is smoke from a wick just blown out: it droops when it is sorry
      g.part(g=>g.tube(bz([0,t+2],[r*.3,t-4-z-e],[-r*.75-b,t-2.5-z-e],8).concat([[-r*.95-b*1.4,t+.6-e*.4]]),2.7+z*.3,.6,c),ol);
      g.part(g=>{g.ell(0,cy,r,-cy-.2,c,{n:2.1});g.ell(.5,-3.4-z,r*(z?1.14:1.08),3.4+z,c,{n:2.4,b:-.35});},ol);
      g.tube([[-r*.7,cy*1.45],[-r*.86,cy*1.05],[-r*.84,cy*.6]],.8,.6,rim[0]);g.tube([[-r*.45,cy*1.76],[r*.1,cy*1.86]],.6,.6,rim[0]);for(const q of[-.5,-.1,.3])g.r(r*q-1,cy*.42+abs(q)*3,1,2,c[3]);
      for(const x of[-1,4+z])g.part(g=>g.ell(x+k.st*3,-1.3,2.2,1.6,c),ol);
    }else{
      const arms=[[-.6,.2,-1.7,-.5,-1.5,.1],[-.5,-.5,-1.2,-1.6,-1.75,-.8],[.5,-.5,1.2,-1.6,1.7,-.8]];
      arms.slice(0,z-1).forEach(([a,d,e,f,h,i],j)=>limb(a*r,cy+d*r,e*r,cy+f*r-k.wi*9+b*2,h*r+k.st*6*(j<2?1:1.6),cy+i*r-b*2-k.wi*12,2.2+z*.9,dk(c)));
      g.part(g=>{const p=[],N=16+z*4,J=z*1.25;for(let i=0;i<N;i++){const q=i/N*TAU,w=(i&1?J:0)+sin(k.w+i*1.7)*z*.5+(sin(q)>.2?sin(q)*z*2.1:0);p.push([cos(q)*(r+w),cy+sin(q)*(r+w)]);}g.poly(p,c);
        for(let i=0;i<z+1;i++){const x=(i/z-.5)*r*1.5;g.tube([[x,cy+r*.75],[x+sin(k.w+i)*2.4,cy*.35],[x+sin(k.w+i+1)*4,min(-1,-1-(i%2)*3)]],1.6+z*.55,.8,c);}},ol);
      g.tube(Array.from({length:7},(_,i)=>[cos(3+i*.24)*r*.92,cy+sin(3+i*.24)*r*.92]),.7,.6,rim[0]);
      // the mouth opens a little wider every night
      const o=(1+k.st*.3-k.wi*.1+b*.02)*r,cl=[(u,v)=>v>o*.34,(u,v)=>v>-o*.3||u<-o*.3,()=>true][z-2],m=[.74,.78,.8][z-2];
      g.part(g=>g.ell(0,cy,o*m,o*m,rim,{clip:cl}),c[2]);g.ell(1,cy+1,o*(m-.07),o*(m-.07),R.slate[1],{clip:cl});g.ell(0,cy,o*(m-.12),o*(m-.12),z>2?INK:c[0]);if(z>2)g.ell(1,cy+1,o*.46,o*.46,C('#190f22'));
      const T=[7,11,14][z-2];for(let i=0;i<T;i++){const q=(z<3?.5+i*.36:i/T*TAU+k.w/T);if(cl(cos(q)*o*m,sin(q)*o*m))thorn(g,cos(q)*o*(m-.1),cy+sin(q)*o*(m-.1),q+PI,(i&1?1.6:1.1)*z+k.wi*2,rim);}
      for(let i=0;i<z*2;i++){const q=i*2.4-k.w,R1=(.25+(i*3%9)*.05)*o;g.r(cos(q)*R1,cy+R1*.4+sin(q)*R1*.6,1,1,i%3?rim[1]:R.fire[2]);}
      [[-.9,-.5,3],[.95,-.45,2.8],[-.2,-1.02,3.2],[1,.35,3],[-.98,.4,2.6],[.45,-.98,2.4],[-.6,.92,2.6],[.62,.9,2.4]].slice(0,[1,5,8][z-2]).forEach(([x,y,e],i)=>{x*=r;y=y*r+cy;if(k.hu>.3||sin(k.w+i*1.9)>.9){g.r(x-e,y,e*2,1,rim[0]);return;}g.ell(x,y,e+1,e*.75+1,INK);g.ell(x,y,e,e*.75,rim[3]);g.ell(x+1+k.st,y,e*.42,e*.6,R.plum[1]);});
      limb(r*.82,cy+r*.5,r*1.62-k.wi*8,cy+r*.05-k.wi*r+b*2,r*1.5+k.st*14-k.wi*8,cy+r*.95+b*2-k.wi*r*1.2-k.st*r*.4,2.2+z*.75,c);
      if(k.st>.3)for(let i=0;i<6+z;i++){const q=i/(6+z)*TAU+k.fo*1.4,rr=r*1.3+k.fo*12;g.spark(cos(q)*rr,cy+sin(q)*rr*.9,2,rim[3]);}
    }
    if(z<2&&(k.st>.05||k.wi>.3)){const s=k.st;limb(r*.5,cy*.75,r*.9+s*3,cy*1.1-k.wi*2,r*.95+s*(6+z*5),cy*.8-s*3,2+z*.5,c);} // it only ever reaches for the light
    // the first two eyes: big, low, and sorry
    const sp=[3.6,4,4.4,4.8,5.2][z],e=[2.9,3.1,3.3,3.5,3.8][z],ey=cy+[.2,-2.4,-1.6,-1,0][z],ex=[1.8,1.6,1,.8,.6][z],lk=shy?-1.2:.7+k.st*.6,dn=shy?1:-k.st*.6;
    for(const s of[-1,1]){const x=ex+s*sp,q=k.w>1.55&&k.w<2.1&&!k.wi;if(k.hu>.3){g.tube([[x-s*2.4,ey-1.4],[x+s*1.4,ey],[x-s*2.4,ey+1.4]],.6,.6,rim[3]);continue;}
      if(q){g.r(x-e*.8,ey+1,e*1.6,1,rim[1]);continue;}
      const h=e*(1.12+k.wi*.15);g.ell(x,ey,e+.6,h+.6,z>2?R.slate[0]:c[0]);g.ell(x,ey,e,h,rim[3],{clip:(u,v)=>v>u*s*(z<4?.55:.35)-h*(shy?.3:.62)-k.wi});g.ell(x+lk,ey+.5+dn,e*.5,h*.6,R.plum[1]);g.r(x+lk,ey+.5+dn,1,1,INK);g.r(x+lk-1,ey-1+dn,1,1,WHITE);}
    if(z<2&&!k.st)g.tube([[ex-1.4,ey+e+2.2],[ex+.4,ey+e+1.3],[ex+2.2,ey+e+2.2]],.6,.6,rim[1]);
    if(z===0&&k.w>5.4)g.r(ex+sp+1,ey+4,1,2,rim[2]); // a cold tear
    for(let i=0;i<2+z*2;i++){const q=(k.w/TAU+i*.27)%1,an=i*2.1+.6;g.r(cos(an)*(r*2.1-q*r*1.1),cy+sin(an)*(r*1.6-q*r*.9),1,1,i%3?rim[2]:R.gold[3]);}}}
};
function drawFoe(id,anim,p,n,small,z){
  const F=form(id,z),big=F.big,g=big?new G(212,140,94,126):new G(104,84,52,74),sq=F.sq;
  const k={w:0,wi:0,st:0,fo:0,hu:0,s:!!small,z};
  if(small)g.sc=.5;
  if(anim==='idle')k.w=n/12*TAU;
  else if(anim==='attack'){Object.assign(k,env(p));k.w=p*TAU;g.tx=-F.mv[0]*k.wi+F.mv[1]*k.st;g.sx=1+sq*k.wi-sq*.4*k.st;g.sy=1-sq*k.wi+sq*.5*k.st;g.ty=-(F.hop||0)*(p>.34&&p<.62?sin((p-.34)/.28*PI):0);g.lean=-.06*k.wi+.1*k.st;}
  else{const h=anim==='die'?1:p<.15?p/.15:1-sm((p-.15)/.85);k.hu=h;k.w=p*2;g.tx=-(big?4:5)*h;g.lean=(big?-.08:-.2)*h;g.sy=1-.06*h;g.sx=1+.04*h;}
  F.d(g,k);
  g.tx=g.ty=g.lean=0;g.sx=g.sy=1;
  if(anim==='die')g.dissolve(p);
  return g;
}
const form=(id,z)=>{const F=FOES[id];return F&&F.sizes?{...F,...F.sizes[z]}:F;};
const SHW={scarecrow:11,glassback:20,moth:9,stagmaw:44,thornmother:34,cinderwyrm:38,drownedbell:0,king:24,hollow:26,bat:9,wisp:9,wraith:11,wolf:19,crab:19,golem:17};
function foe(ctx,id,px,py,t=0,opt={}){
  const z=FOES[id]?.sizes?clamp(opt.size|0,0,4):0,F=form(id,z);if(!F)return;
  const anim=['attack','hurt','die'].includes(opt.anim)?opt.anim:'idle',N=anim==='attack'?20:anim==='die'?24:10;
  const n=anim==='idle'?floor(((t%F.per)+F.per)%F.per/F.per*12):round(clamp(opt.p||0)*N),p=n/N;
  blit(ctx,['f',id,anim,n,opt.small?1:0,opt.flash?1:0,z].join(),()=>{const g=drawFoe(id,anim,p,n,opt.small,z);
    if(opt.flash)g.white();
    const w=(F.sw??SHW[id]??14)*(anim==='die'?1-sm(p*1.3):1);if(w>1)g.under(g=>g.ell(0,0,w,F.big?4:2.8,SHADOW));return g;},px,py-1);
}

/* ---------- battle hero (drawn facing right, mirrored to face LEFT) ---------- */
// pose: o body x, y crouch, ln lean, fx/fy front hand and bx/by back hand (from shoulder), sa sword angle, ff/bf feet x, hd head dip, e eyes shut
const pose=(o,y,ln,fx,fy,sa,bx,by,ff,bf,hd=0,e=0)=>({o,y,ln,fx,fy,sa,bx,by,ff,bf,hd,e});
const IDLE=pose(0,0,.04,10,6,-.8,-4,8,6,-5);
const KEYS={
  attack:[[0,IDLE],[.16,pose(-3,2,-.12,-4,-3,-2.7,6,4,5,-8,1)],[.34,pose(-5,3,-.2,-7,-6,-3.3,8,2,4,-10,1)],[.44,pose(7,2,.24,11,-1,-.6,-7,2,15,-9)],[.52,pose(9,3,.32,11,6,.55,-8,3,17,-9,1)],[.68,pose(9,3,.28,8,9,1.1,-7,4,17,-8,1)],[1,IDLE]],
  cast:[[0,IDLE],[.3,pose(-2,2,-.08,4,8,.9,4,-1,5,-7,1,1)],[.5,pose(0,0,-.06,5,8,1.1,9,-9,6,-6,-1)],[.78,pose(2,0,.08,5,8,1.1,12,-7,7,-6)],[1,IDLE]],
  guard:[[0,IDLE],[.25,pose(-2,4,-.02,11,3,-1.75,8,6,8,-8,1)],[1,pose(-2,4,-.02,11,3,-1.75,8,6,8,-8,1)]],
  hurt:[[0,IDLE],[.2,pose(-7,2,-.34,5,-1,-.3,-7,-1,5,-10,-1,1)],[.55,pose(-6,3,-.2,6,5,.2,-5,4,4,-10,1,1)],[1,IDLE]],
  item:[[0,IDLE],[.3,pose(0,1,.02,6,8,.9,5,5,6,-5,1)],[.5,pose(0,0,-.05,5,8,1.1,12,-4,6,-5,-1)],[.85,pose(0,0,-.05,5,8,1.1,12,-4,6,-5,-1)],[1,IDLE]],
  win:[[0,IDLE],[.25,pose(0,3,.05,6,8,.6,-5,7,5,-5,1)],[.5,pose(0,-1,-.06,5,-11,-1.45,-6,5,4,-4,-1)],[1,pose(0,0,-.05,5,-11,-1.45,-6,5,4,-4,-1)]],
  down:[[0,IDLE],[.35,pose(-3,5,-.15,7,5,.9,-5,6,6,-8,2,1)],[.7,pose(0,11,.22,9,2,1.57,3,8,8,-11,4,1)],[1,pose(0,12,.26,9,2,1.57,4,9,8,-12,5,1)]]
};
const poseAt=(ks,p)=>{let i=0;while(i<ks.length-2&&p>ks[i+1][0])i++;const[a,A0]=ks[i],[b,B]=ks[i+1],t=sm((p-a)/(b-a)),o={};for(const k in A0)o[k]=lerp(A0[k],B[k],t);return o;};
function joint(ax,ay,bx,by,l,s){const dx=bx-ax,dy=by-ay,d=min(hypot(dx,dy),l*2-.01)||1,h=Math.sqrt(l*l-d*d/4);return[(ax+bx)/2-dy/d*h*s,(ay+by)/2+dx/d*h*s];} // two-bone elbow/knee
const HERO={sk:R.fair,hr:R.brown,ct:R.rust,pt:R.plum,sh:R.brown,sc:R.cream},PARTNER={sk:R.umber,hr:R.curl,ct:R.teal,pt:R.char,sh:R.wood,sc:R.gold,long:1},
  ALDRIC={sk:R.ivory,hr:R.dusk,ct:R.char,pt:R.brown,sh:R.brown,staff:1},ROWAN={sk:R.fair,hr:R.chestnut,ct:R.slate,sl:R.cream,pt:R.brown,sh:R.brown,vest:1},WHO={guest:{...HERO,sk:R.tan,hr:R.char,ct:R.moss,pt:R.slate,sh:R.wood,sc:R.gold},partner:PARTNER,aldric:ALDRIC,young_rowan:ROWAN};
// Aldric holds the lantern staff in both hands: b* is ignored except when he drinks
const SI=pose(0,0,.04,11,6,-1.36,0,0,6,-5),STAFF={idle:[[0,SI],[1,SI]],
  attack:[[0,SI],[.16,pose(-3,2,-.12,0,1,-2.1,0,0,5,-8,1)],[.34,pose(-5,3,-.2,-3,-1,-2.6,0,0,4,-10,1)],[.44,pose(7,2,.24,10,1,-.8,0,0,15,-9)],[.52,pose(9,3,.32,12,2,-.18,0,0,17,-9,1)],[.68,pose(9,3,.28,12,4,-.05,0,0,17,-8,1)],[1,SI]],
  cast:[[0,SI],[.3,pose(-1,2,.08,13,9,-1.5,0,0,5,-7,2,1)],[.62,pose(-1,2,.1,13,8,-1.5,0,0,5,-7,2,1)],[.8,pose(1,-1,-.06,12,0,-1.4,0,0,6,-6,-1)],[1,SI]],
  guard:[[0,SI],[.25,pose(-2,4,-.02,12,4,-1.75,0,0,8,-8,1)],[1,pose(-2,4,-.02,12,4,-1.75,0,0,8,-8,1)]],
  hurt:[[0,SI],[.2,pose(-7,2,-.34,11,3,-1.45,0,0,5,-10,-1,1)],[.55,pose(-6,3,-.2,11,7,-1.2,0,0,4,-10,1,1)],[1,SI]],
  item:[[0,SI],[.3,pose(0,1,.02,10,7,-1.45,5,5,6,-5,1)],[.5,pose(0,0,-.05,10,7,-1.45,11,-5,6,-5,-1)],[.85,pose(0,0,-.05,10,7,-1.45,11,-5,6,-5,-1)],[1,SI]],
  win:[[0,SI],[.25,pose(0,3,.05,11,7,-1.4,-5,7,5,-5,1)],[.5,pose(0,-1,-.04,10,-7,-1.45,-6,6,4,-4,-1)],[1,pose(0,0,-.03,10,-7,-1.45,-6,6,4,-4,-1)]],
  down:[[0,SI],[.35,pose(-3,5,-.1,9,5,-1.5,0,0,6,-8,2,1)],[.7,pose(0,11,.18,10,2,-1.55,0,0,8,-11,4,1)],[1,pose(0,12,.22,10,3,-1.55,0,0,8,-12,5,1)]]};
function lanternStaff(g,x,y,a,w,lit){ // returns the lantern's place so the caller can light it
  const c=cos(a),s=sin(a),L=21,B=s<-.2?min(18,max(2,(-1.5-y)/-s)):13,ex=x+c*L,ey=y+s*L,k=c<-.2?-1:1,hx=ex+k*4,hy=ey+(s<-.2?1.4:3);
  g.part(g=>{g.cap(x-c*B,y-s*B,ex,ey,1.2,1.1,R.wood);g.tube([[ex-c,ey-s],[ex+c*2+k,ey+s*2.4],[ex+k*4,ey+s*2],[hx,hy]],1,.7,R.gold);for(const d of[-B+1,8,16])g.cap(x+c*d,y+s*d,x+c*(d+1),y+s*(d+1),1.6,1.6,R.gold);});
  const X=hx+sin(w-.8)*.8,Y=hy+1;
  g.part(g=>{g.r(X-1,Y,2,1,R.gold[1]);g.r(X-3,Y+1,7,1,R.gold[2]);if(lit)g.box(X-2,Y+2,5,5,R.fire);else g.box(X-2,Y+2,5,5,R.char);g.r(X,Y+3,1,3,lit?WHITE:R.fire[1]);g.r(X-3,Y+7,7,1,R.gold[1]);});
  g.glow(X+.5,Y+4,lit?12+lit*3:5,'#ffbe4a',lit?64:34);return[X+.5,Y+4];}
const beltLamp=(g,big)=>{g.part(g=>{g.r(-1,-1,2,1,R.gold[1]);g.box(-2,0,5,5,R.fire);g.r(0,1,1,3,WHITE);g.r(-2,5,5,1,R.gold[1]);g.r(-2,0,5,1,R.gold[2]);});g.glow(.5,2.5,big?10:7,'#ffbe4a',60);};
function drawHero(g,anim,p,w,wid,V=HERO){
  const Z=V.staff?STAFF:KEYS,q=anim==='idle'?{...(V.staff?SI:IDLE)}:poseAt(Z[anim]||Z.guard,p),b=sin(w),ink=INK,{sk:S,hr:H,ct,pt,sh:bt,sc,long,staff,vest}=V,sl=V.sl||ct;
  if(long){const k=clamp(q.by/7);q.bx-=6*k;q.by-=4*k;} // the partner carries the lantern in the off hand, held out behind
  if(anim!=='down')q.y+=b*.5;
  g.sx=-1;
  const hx=q.o,hy=-13+q.y,sx=hx+12*sin(q.ln),sy=hy-12*cos(q.ln),down=anim==='down'?sm((p-.3)/.5):0;
  const leg=(x,f,c,sh)=>{const kn=down>0&&f<0,fy=-2,[kx,ky]=joint(hx+x,hy,f,fy,6.8,-1);g.part(g=>{g.tube([[hx+x,hy],kn?[lerp(kx,hx-1,down),lerp(ky,-2.5,down)]:[kx,ky],[f,fy]],2.8,2.1,c);g.tube([[f,-5],[f,-2]],2.4,2.2,sh);g.box(f-2,-3,6,3,sh,1);g.r(f-2,-6,4,1,sh[3]);});};
  const arm=(ax,ay,tx,ty,c,s)=>{const[ex,ey]=joint(ax,ay,tx,ty,6,s);g.part(g=>{g.tube([[ax,ay],[ex,ey],[tx,ty]],staff?3:2.5,staff?2.6:1.9,c);g.cap(lerp(ex,tx,.7),lerp(ey,ty,.7),tx,ty,staff?2.7:2.2,staff?2.7:2.2,staff?R.rust[2]:long?ct[3]:R.cream);});g.part(g=>g.ell(tx,ty,2,2,S));};
  // scarf tails, streaming behind
  const wv=(i,o)=>sin(w-i*.9+o)*1.5,back=q.o>3?-5:q.o<-3?3:0;
  if(!long&&!staff&&!vest)g.at(sx-2,sy-1,g=>{for(const[o,l]of[[1.4,.8],[0,1]])g.part(g=>{const f=abs(back)/5,p=[[0,0],[-5*l+back*.4,1+wv(1,o)],[-9*l+back*l,(o?3:6)-f*4+wv(2,o)*1.4],[-13*l+back*1.5*l,(o?9:7)-f*6+wv(3,o)*1.8],[-17*l+back*2*l,(o?13:11)-f*8+wv(4,o)*2]],[x,y]=p[4],[x2,y2]=p[3];g.tube(p,1.7,1.5,o?R.cream.map((c,i)=>R.cream[max(1,i-1)]):R.cream);for(const e of[-.55,0])g.r(lerp(x2,x,e)-1,lerp(y2,y,e)-1,1,3,R.rust[2]);g.r(x,y,1,1,INK);});});
  const tx=sx+q.fx,ty=sy+2+q.fy,fr=anim==='item'?sm(p/.25)*(1-sm((p-.85)/.15)):anim==='win'?sm(p/.25):0,two=staff&&fr<.5;
  let lp;if(staff){q.bx=lerp(tx-cos(q.sa)*8-sx,q.bx,fr);q.by=lerp(ty-sin(q.sa)*8-sy-2,q.by,fr);} // off hand lower on the staff
  if(staff)lp=lanternStaff(g,tx,ty,q.sa,w,anim==='down'&&p>.6?0:anim==='cast'?1+2*sm((p-.25)/.3)*(1-sm((p-.85)/.15)):1);
  arm(sx-2,sy+2,sx+q.bx,sy+2+q.by,dk(sl),1);
  if(long)g.at(sx+q.bx+(sin(w-.8)*.7-back*.3),sy+5+q.by,g=>beltLamp(g,true));
  if(staff&&anim==='cast'&&p>.2){const a=clamp((p-.2)/.2)*(1-sm((p-.9)/.1)),[x,y]=lp;for(let i=0;i<7;i++){const u=(i*.37+p*1.6)%1,X=x+sin(i*2.3+u*5)*(4+u*9),Y=y-4-u*24;if(a<.2)continue;if(i%3===0){g.r(X-2,Y-1,4,3,u<.4?R.cream[3]:R.gold[3]);g.r(X-1,Y,1,1,R.rust[2]);g.r(X+1,Y+1,1,1,R.fire[1]);}else g.spark(X,Y,u<.5?2:1,R.fire[u<.5?3:1]);}} // a memory going up like paper
  else if(anim==='cast'&&p>.3){const a=clamp((p-.3)/.25)*(1-sm((p-.85)/.15)),x=sx+q.bx+1,y=sy-3+q.by;if(a>0){g.ell(x,y-3,5*a,5*a,R.fire);g.ell(x,y-3,2.6*a,2.6*a,CREAM);for(let i=0;i<6;i++){const u=i*1.05+p*9;g.spark(x+cos(u)*9*a,y-3+sin(u)*8*a,i&1?1:2,R.fire[2]);}g.glow(x,y-3,13*a,'#ffbe4a',80);}}
  if(anim==='item'&&p>.25&&p<.95){const x=sx+q.bx,y=sy-1+q.by;g.part(g=>{g.ell(x,y-3,3,3,R.red);g.r(x-1,y-8,2,3,R.cream[2]);g.r(x-1,y-9,2,1,R.wood[1]);});if(p>.45)for(let i=0;i<5;i++)g.spark(x-8+i*4,y-6-((i*3+p*30)%9),i&1?1:2,R.gold[3]);}
  leg(-1.5,q.bf,dk(pt),dk(bt));leg(1.5,q.ff,pt,bt);
  // coat: skirt, torso, belt, lantern
  const T=q.o>3?-4:q.o<-3?2:0;
  if(staff)g.part(g=>{const e=min(-1.2,hy+11.5-down*4),u=back+sin(w-1)*.8; // the same coat as a king, still too big
    g.poly([[hx-6,hy-4],[hx+4,hy-4],[hx+2,hy+2],[hx+u*.3,e],[hx-8+u,e+.6],[hx-13+u*1.7,e-1.4]],ct);g.tube([[hx-3,hy],[hx-7+u,e-1]],.7,.6,ct[0]);g.tube([[hx-12+u*1.7,e-1.4],[hx-1+u*.3,e-.2]],.9,.9,R.rust);});
  if(long)g.part(g=>{const e=min(-1.4,hy+11-down*4),u=back*.8+sin(w-1)*.8; // ankle-length split coat
    g.poly([[hx-5,hy-4],[hx+2,hy-3],[hx-1,hy+4],[hx-3+u*.4,e],[hx-8+u,e+.4],[hx-11+u*1.6,e-1.6]],ct);g.tube([[hx-3,hy],[hx-7+u,e-1]],.7,.6,ct[0]);g.tube([[hx-10+u*1.6,e-1.6],[hx-3.6+u*.4,e-.4]],.8,.8,R.gold[2]);});
  g.part(g=>{g.poly([[hx-5,hy-4],[hx+5,hy-4],[hx+6.5,hy+4-down*2],[hx+2,hy+5-down*2],[hx+1,hy+1],[hx-1,hy+6-down*3],[hx-8+T+b*.5,hy+7-down*3],[hx-6,hy]],ct);g.r(hx-7+T,hy+5-down*3,6,1,ct[1]);
    g.tube([[hx,hy-3],[sx,sy+3]],5.2,5.6,ct);g.tube([[hx+3.4,hy-2],[sx+4,sy+3]],.8,.8,ct[1]);if(staff){g.tube([[hx,hy-3],[sx-.6,sy+3]],6,6.4,ct);g.poly([[sx+2,sy+1],[sx+7,sy+1],[hx+6.6,hy-1],[hx+4.6,hy-1]],R.cream);g.tube([[sx+2,sy],[sx+4,sy+5],[hx+4,hy-1],[hx+5,hy+5-down*2]],1.3,1,R.rust);g.r(hx+1,hy-5,1,1,R.gold[3]);g.r(hx+1,hy-1,1,1,R.gold[3]);return;}
    g.r(hx+1,hy-6,1,1,R.gold[3]);g.r(hx+2,hy-9,1,1,R.gold[3]);g.box(hx-5,hy-3,11,2,R.brown);g.r(hx+3,hy-3,2,2,R.gold[2]);if(vest)g.poly([[sx+1,sy],[sx+6,sy],[sx+4.6,sy+5]],R.cream);});
  if(!long&&!staff)g.at(hx-3+T*.3,hy+(b>0?1:0),g=>beltLamp(g));
  // head
  g.at(sx+1+q.ln*7+q.hd*.4,sy-7.4+q.hd*.8,g=>{
    g.part(g=>{g.ell(0,0,7.2,6.8,S,{n:2.6});g.r(7,1,1,2,S[2]);g.r(-2,1,2,3,S[1]);g.r(-1,2,1,1,S[0]);
      if(q.e>.5){g.r(2,2,3,1,ink);}else{g.r(3,0,2,3,ink);g.r(3,0,1,1,WHITE);if(anim==='attack')g.r(2,-1,3,1,ink);}
      g.r(3,4,2,1,long?R.rust[2]:C('#eb9470'));
      if(anim==='hurt'&&p>.05&&p<.8)g.r(5,4,2,2,R.red[0]);else if(anim==='attack'&&p>.38&&p<.7){g.r(5,4,2,2,R.red[0]);}else if(anim==='win')g.r(4,4,3,1,R.red[0]);else g.r(5,4,2,1,S[0]);});
    if(staff){g.r(4,1,1,1,R.gold[2]);g.part(g=>{const k=sin(w-.7)*.7+back*.3;g.ell(-1,-2,8.2,7.4,H,{n:2.4,clip:(u,v)=>v<-2.4||u<-1});g.tube([[-4,-2],[-6.4,5],[-6.8+k,10],[-6.4+k*2,14]],4,1.4,H);g.poly([[0,-8],[6.8,-6],[8,-1.6],[7,1.4],[5.4,-2.6],[2,-4],[1,1],[-1.6,6],[-3,0]],H);g.tube([[-5,-5],[-1,-7.6],[2,-7.2]],.8,.7,H[3]);g.tube([[-7,2],[-7+k,9]],.7,.6,H[1]);g.tube([[-4,3],[-5+k,11]],.6,.6,H[0]);});}
    else if(vest){g.part(g=>{g.ell(1.4,3.4,6,4,H,{n:2.4,clip:(u,v)=>v>.2||u<-2.6});g.poly([[3,2.4],[7.2,2.4],[7,4],[3,4]],H);g.r(4,4,2,1,anim==='win'?R.red[0]:S[0]);},H[0]);
      g.part(g=>{g.ell(-1,-2.4,8,6.8,H,{n:2.5,clip:(u,v)=>v<-1.6||u<-1.4&&v<5});g.poly([[-2,-7],[6,-7.6],[8.6,-3.6],[4,-2.6],[1,-3.4],[-1,2]],H);g.poly([[-6,-5],[-10,-5+b*.3],[-6,-1]],H);g.tube([[-4,-6],[0,-7.8],[4,-6.6]],.8,.7,H[3]);g.tube([[-6,-1],[-5,3]],.7,.6,H[1]);});}
    else if(long)g.part(g=>curls(g,-2,-3+b*.2,9.4,8.4,2.7,14,H,(u,v)=>v<1.2&&u<8.4||u<1.6&&v<8));
    else g.part(g=>{g.ell(-1,-2,8,7,H,{n:2.5,clip:(u,v)=>v<-1.2||u<-.5&&v<4||u<-3&&v<6});g.poly([[0,-4],[7.4,-4],[8.4,-1],[5.6,-1.8],[4.6,.6],[2.4,-1.6],[1,1]],H);
      g.poly([[-6,-6],[-10,-9+b*.4],[-4,-8.4]],H);g.poly([[-3,-8],[-4,-12],[2,-8]],H);g.poly([[-7,0],[-11,2+b*.4],[-6,4]],H);g.tube([[-4,-6],[0,-7.4],[3,-6]],.8,.7,H[3]);g.tube([[-6,-2],[-4,2]],.7,.6,H[1]);});
  });
  if(staff)g.part(g=>{g.tube([[sx-5,sy+1],[sx-1,sy+2.4],[sx+3,sy+1]],2.2,1.8,R.rust);g.r(sx+3,sy,2,2,R.cream[3]);});
  else if(vest)g.part(g=>{g.tube([[sx-3.6,sy+.6],[sx+1,sy+1.8],[sx+4.4,sy]],1.7,1.7,R.cream);});
  else g.part(g=>{g.tube([[sx-4.5,sy],[sx+1,sy+1.6],[sx+5,sy-.4]],long?3:2.4,long?2.8:2.3,sc);g.r(sx-2,sy+1,1,2,sc[1]);g.r(sx+2,sy+1,1,2,sc[1]);
    if(long){g.poly([[sx-7,sy],[sx+1,sy+1],[sx-6.5+back*.5+sin(w-.6)*.6,sy+9]],sc);g.r(sx-6,sy+3,3,1,R.rust[2]);}});
  // sword arm
  if(!staff)sword(g,tx,ty,q.sa,wid==='sword_ember'?23:wid==='sword_iron'?22:20,wid);
  if(two)g.part(g=>g.ell(sx+q.bx,sy+2+q.by,2.2,2.2,S));
  if(anim==='attack'&&p>.36&&p<.7)arc(g,sx+2,sy+3,q.sa-2.6*(1-clamp((p-.46)/.24)),q.sa+.02,34,11*(1-clamp((p-.5)/.24)));
  arm(sx+2,sy+2.4,tx,ty,sl,1);
  if(anim==='guard'&&p>.1)for(let i=0;i<3;i++)g.spark(tx+3,ty-6-i*7,((i+floor(p*8))%3)?1:2,R.gold[3]);
  if(anim==='win'&&p>.45){const a=w;for(let i=0;i<4;i++)g.spark(tx+2+cos(a+i*1.57)*7,ty-18+sin(a+i*1.57)*6,(i&1)+1,R.fire[2]);}
}
function hero(ctx,px,py,t=0,opt={}){
  const anim=KEYS[opt.anim]?opt.anim:'idle',n=floor(((t%1500)+1500)%1500/1500*12),live=anim==='idle'||anim==='guard'||anim==='win',m=live?n:0;
  const p=round(clamp(opt.p||0)*24)/24,V=WHO[opt.variant]||HERO,w=V.staff?'':opt.weapon||'sword_rust',pp=anim==='idle'?0:p;
  blit(ctx,['h',V===HERO?0:opt.variant,anim,pp,m,w,opt.flash?1:0].join(),()=>{const g=new G(104,76,56,66);drawHero(g,anim,pp,live?m/12*TAU:pp*8,w,V);
    g.sx=1;g.tx=g.ty=0;if(opt.flash)g.white();g.under(g=>g.ell(0,0,13,3,SHADOW));return g;},px,py-1);
}

/* ---------- portraits: 48x48 busts, origin bottom-centre, head centre near (0,-25) ---------- */
const HY=-25;
const strand=(g,p,c)=>{for(const q of p)g.tube(q,.7,.5,c);};
const P={
  hero:{ho:R.brown[0],sk:R.fair,iris:R.moss[2],ct:R.rust,rx:10.5,ry:11.5,brow:R.brown[0],
    front(g){const h=R.brown;g.ell(0,-5,13,11,h,{n:2.4,clip:(u,v)=>v<-.5||abs(u)>10.2&&v<8});g.poly([[-12,-6],[12,-6],[12,1],[9.5,-3],[7,-.5],[4,-4],[1,-.6],[-3,-4],[-6,.6],[-9,-3],[-11.6,2]],h);
      g.poly([[-5,-15],[-7,-20],[0,-16]],h);g.poly([[1,-15],[4,-20],[7,-13]],h);g.poly([[-11,-9],[-16,-10],[-12,-4]],h);g.poly([[11,-10],[15.4,-12],[12,-4]],h);strand(g,[[[-8,-10],[-3,-13],[2,-13]],[[-9,-6],[-6,-9]]],h[3]);strand(g,[[[3,-10],[6,-6]],[[8,-9],[10,-5]]],h[1]);},
    cloth(g){g.r(-1,-9,2,9,R.rust[0]);g.r(3,-5,2,2,R.gold[3]);g.part(g=>{g.tube([[-11,-12],[0,-8],[11,-12]],3.8,3.8,R.cream);g.tube([[-8,-9],[-9,-2],[-8,3]],3,2.6,R.cream);strand(g,[[[-3,-11],[-2,-6]],[[4,-11],[3,-6]]],R.cream[1]);});}},
  rowan:{ho:R.silver[0],sk:R.fair,iris:R.slate[2],ct:R.slate,rx:10,ry:11.5,old:1,brow:R.silver[3],bushy:1,noMouth:1,
    back(g){g.ell(0,-1,13,12,R.silver,{clip:(u,v)=>v>-7});},
    front(g){const h=R.silver;g.poly([[-11,-6],[-8.5,-9],[-9,2],[-12.5,8]],h);g.poly([[11,-6],[8.5,-9],[9,2],[12.5,8]],h);},
    over(g,m){const h=R.silver;g.part(g=>{g.poly([[-10.6,2],[-6,5.6],[6,5.6],[10.6,2],[11.4,9],[8,17],[3,23],[0,25],[-3,22],[-8,17],[-11.4,9]],h);strand(g,[[[-6,9],[-4,17]],[[0,11],[0,21]],[[6,9],[4,17]]],h[1]);strand(g,[[[-8,7],[-7,13]],[[-2,12],[-2,18]]],h[3]);
        g.poly([[0,4],[-7,4.6],[-9.6,8.4],[-3,8.6],[0,6.6],[3,8.6],[9.6,8.4],[7,4.6]],h);},h[0],'soft');
      if(m==='happy')g.r(-2,9,5,2,R.red[0]);else if(m==='surprised')g.ell(0,10.4,2,2.2,R.red[0]);else if(m==='sad'||m==='angry')g.r(-2,10,4,1,h[0]);else g.r(-1,9,3,1,h[0]);},
    cloth(g){g.part(g=>{g.poly([[-13,-13],[-5,-14],[0,-4],[-6,2]],lt(R.slate));g.poly([[13,-13],[5,-14],[0,-4],[6,2]],R.slate);});g.r(-16,-3,3,1,R.gold[2]);g.r(13,-3,3,1,R.gold[2]);}},
  wren:{ho:R.plum[0],sk:R.tan,iris:R.gold[2],ct:R.moss,rx:10,ry:10.8,brow:R.plum[0],frk:1,sw:15,
    back(g){const h=R.plum;g.tube([[6,-10],[14,-6],[15,5],[12,13]],5,2,h);strand(g,[[[13,-3],[13,8]]],h[3]);g.ell(0,1,12.6,10,h);},
    front(g){const h=R.plum;g.ell(0,-5,12.4,10.4,h,{n:2.4,clip:(u,v)=>v<-.5||abs(u)>9.6&&v<11});g.poly([[-12,-6],[12,-7],[11,1],[6,-3],[-1,-5],[-5,1],[-7,-2],[-10,4]],h);strand(g,[[[-7,-10],[-2,-13],[3,-12]],[[-9,-4],[-7,-8]]],h[3]);strand(g,[[[2,-10],[7,-5]]],h[1]);
      g.part(g=>{g.ell(9,-12,4.4,2.6,R.rust,{rot:-.7});g.ell(11,-8,3.6,2,R.gold,{rot:.3});});g.r(8,-12,3,1,R.gold[3]);},
    cloth(g){g.part(g=>{g.poly([[-7,-14],[0,-6],[7,-14],[9,-10],[0,-1],[-9,-10]],R.cream);});g.part(g=>g.tube([[-13,-9],[2,5]],1.6,1.6,R.wood));}},
  mara:{ho:R.brown[0],sk:R.fair,iris:R.teal[2],ct:R.cream,rx:10.4,ry:11,brow:R.brown[1],glasses:1,sw:16,
    back(g){const h=R.brown;g.ell(1,-16,7,6,h);strand(g,[[[-3,-18],[1,-20],[5,-17]]],h[3]);g.ell(0,-2,12,11,h);},
    front(g){const h=R.brown;g.ell(0,-5,12,10,h,{n:2.4,clip:(u,v)=>v<-2.5||abs(u)>10&&v<8});g.poly([[-11,-6],[1,-11],[-3,-5],[-9.6,1]],h);g.poly([[11,-6],[1,-11],[5,-5],[9.6,1]],h);strand(g,[[[-8,-8],[-3,-11]]],h[3]);strand(g,[[[4,-9],[8,-5]]],h[1]);g.tube([[-6,-13],[1,-14.6],[8,-13]],1.4,1.4,R.red);},
    cloth(g){g.part(g=>{g.box(-10,-5,20,8,R.moss);g.r(-10,-5,20,1,R.moss[3]);g.r(-1,-2,2,2,R.gold[3]);});g.part(g=>{g.tube([[-8,-13],[-8,-4]],1.6,1.6,R.moss);g.tube([[8,-13],[8,-4]],1.6,1.6,R.moss);});g.part(g=>{g.poly([[-6,-13],[0,-13],[-2,-8]],R.cream);g.poly([[6,-13],[0,-13],[2,-8]],R.cream);});}},
  bram:{ho:R.red_hair[0],sk:R.tan,iris:R.brown[1],ct:R.brown,rx:12,ry:12,brow:R.red_hair[1],bushy:1,noMouth:1,sw:23,neck:7,
    front(g){const h=R.red_hair;g.ell(0,-5,13.4,9.6,h,{n:2.5,clip:(u,v)=>v<-3.4-abs(u)*-.12||abs(u)>11&&v<8});g.poly([[-13,-9],[4,-13],[-1,-7.4],[-6,-6],[-11,-2]],h);g.poly([[13,-9],[3,-13],[7,-7],[11,-2]],h);strand(g,[[[-8,-10],[-2,-13],[3,-12.6]]],h[3]);},
    over(g,m){const h=R.red_hair;g.part(g=>{g.poly([[-13,-1],[-10.4,3],[-7,6.4],[7,6.4],[10.4,3],[13,-1],[13.6,8],[10,15],[5,19],[0,17],[-5,19],[-10,15],[-13.6,8]],h);strand(g,[[[-8,7],[-6,14]],[[-1,12],[-1,16]],[[8,7],[6,14]]],h[1]);strand(g,[[[-11,5],[-9,11]],[[3,12],[3,16]]],h[3]);
        g.poly([[0,3.6],[-7,4],[-9.6,8],[-3,8.4],[0,6.4],[3,8.4],[9.6,8],[7,4]],h);g.r(-7,5,4,1,h[3]);},h[0],'soft');
      if(m==='happy'){g.r(-4,8,8,3,R.red[0]);g.r(-3,8,6,1,CREAM);}else if(m==='surprised')g.ell(0,10.4,2.4,2.6,R.red[0]);else if(m==='angry'){g.r(-4,8,8,2,INK);g.r(-3,8,6,1,CREAM);}else g.r(m==='sad'?-2:-3,9,m==='sad'?4:6,1,h[0]);},
    cloth(g){g.part(g=>{g.box(-11,-6,22,8,R.wood);g.r(-9,-4,1,4,R.wood[0]);g.r(8,-4,1,4,R.wood[0]);});g.part(g=>{g.tube([[-11,-15],[-10,-5]],2.2,2.2,R.wood);g.tube([[11,-15],[10,-5]],2.2,2.2,R.wood);});g.r(-10,-5,2,2,R.gold[3]);g.r(9,-5,2,2,R.gold[3]);}},
  odette:{ho:R.gold[0],hat:1,sk:R.dark,iris:R.brown[1],ct:R.red,rx:10.6,ry:11.4,brow:R.char[0],lips:R.red[2],sw:17,
    back(g){g.ell(0,-1,11.8,10,R.char);},
    front(g){const h=R.gold;g.ell(0,-6,13,11.4,h,{n:2.3,clip:(u,v)=>v<.8-abs(u)*-.12});g.part(g=>{g.ell(5,-16,6,4.4,h);g.ell(-1,-17,4,3.4,h);g.ell(2,-14.6,2.4,2,lt(h));});for(const[x,y]of[[-9,-6],[-4,-10],[-1,-6],[4,-8],[9,-6],[-6,-14],[7,-17]]){g.r(x,y,2,2,R.rust[2]);g.r(x+(y&1),y-1,1,1,R.red[1]);}strand(g,[[[-9,-10],[-3,-14]]],h[3]);g.r(-11,-4,22,1,h[1]);g.r(-9,-4,4,1,R.char[1]);g.r(5,-4,4,1,R.char[1]);},
    over(g){for(const x of[-11.6,11])g.part(g=>{g.tube([[x,4],[x-1.4,7],[x,9],[x+1.4,7],[x,4]],.7,.7,R.gold[2]);},R.gold[0]);},
    cloth(g){g.poly([[-8,-16],[8,-16],[4,-8],[0,-6],[-4,-8]],R.dark);g.part(g=>{g.tube([[-9,-14],[-4,-7],[0,-5],[4,-7],[9,-14]],1.7,1.7,R.cream);});g.part(g=>{g.box(-8,-2,16,4,R.cream);});g.ell(0,-9,1.4,1.4,R.gold);}},
  fenn:{ho:R.wood[0],hat:1,sk:R.tan,iris:R.teal[2],ct:R.teal,rx:9.2,ry:12.4,brow:R.wood[0],stub:1,sw:15,
    back(g){const h=R.wood;g.ell(0,2,11.4,10,h);},
    front(g){const h=R.gold;for(const s of[-1,1])g.poly([[s*8.4,-5],[s*11.6,-5],[s*12,7],[s*9.6,3]],R.wood);g.part(g=>{g.ell(0,-6.5,22,4.6,h);g.ell(0,-5,17,2,h[0],{clip:(u,v)=>v>0});});g.part(g=>{g.ell(0,-10,11.6,10,h,{n:2.6,clip:(u,v)=>v<3});g.tube([[-11.4,-8.4],[0,-7],[11.4,-8.4]],1.5,1.5,R.teal);for(let i=0;i<4;i++)g.tube([[-8+i*5,-11],[-6+i*4,-17]],.5,.4,h[1]);strand(g,[[[-8,-14],[-3,-18]]],h[3]);});g.part(g=>{g.tube([[8,-9],[10,-15],[9,-20]],1.5,.6,R.rust);});},
    over(g){g.part(g=>{g.tube([[4,8],[11,6],[17,2]],.7,.6,R.moss);g.ell(17.6,1,2.4,1.2,R.wood,{rot:-.7});});},
    cloth(g){g.part(g=>{g.poly([[-12,-14],[-4,-14],[0,-3],[-8,-3]],lt(R.teal));g.poly([[12,-14],[4,-14],[0,-3],[8,-3]],R.teal);});g.r(-1,-3,1,3,R.teal[0]);g.r(2,-1,2,2,R.gold[3]);}},
  ilse:{ho:R.silver[0],hat:1,sk:R.ivory,iris:R.plum[2],ct:R.cream,rx:9.8,ry:11.8,brow:R.silver[1],sw:16,old:.5,
    back(g){g.ell(0,-1,12,12,R.silver);},
    front(g){const h=R.silver;g.ell(0,-5,12,10.6,h,{n:2.4,clip:(u,v)=>v<-3||abs(u)>9.8&&v<9});g.poly([[-11.6,-6],[0,-12],[-4,-5],[-9.4,2]],h);g.poly([[11.6,-6],[0,-12],[4,-5],[9.4,2]],h);strand(g,[[[-8,-7],[-4,-11]],[[-3,-13],[2,-14]]],h[3]);strand(g,[[[4,-9],[8,-4]]],h[1]);
      g.tube([[-10,-6],[0,-5],[10,-6]],.8,.8,R.gold[2]);g.part(g=>g.ell(0,-5,2,2.4,R.teal));},
    over(g){const h=R.silver;for(let i=0;i<5;i++)g.part(g=>{g.ell(12-i*.6,8+i*4,3.8-i*.2,3,h,{rot:i&1?.5:-.5});g.r(10-i*.6,7+i*4,2,1,h[3]);},h[0]);},
    cloth(g){g.part(g=>{g.poly([[-13,-13],[-6,-14],[-2,2],[-9,2]],R.teal);g.poly([[13,-13],[6,-14],[2,2],[9,2]],dk(R.teal));});g.r(-7,-4,3,1,R.gold[3]);g.r(4,-4,3,1,R.gold[2]);g.part(g=>g.tube([[-6,-14],[0,-9],[6,-14]],1.4,1.4,R.gold));}},
  pip:{ho:R.brown[0],sk:R.fair,iris:R.brown[2],ct:R.teal,rx:11,ry:10.4,brow:R.brown[1],sw:14,kid:1,frk:1,noMouth:1,hy:2,
    front(g){const h=[R.brown[1],R.wood[2],R.wood[3],R.gold[3]];g.ell(0,-5,13,10,h,{n:2.3,clip:(u,v)=>v<0||abs(u)>10.8&&v<4});g.poly([[-12,-6],[12,-6],[11,0],[8,-4],[5,-1.4],[2,-5],[-2,-1.8],[-5,-5],[-8,-1.4],[-11,0]],h);for(const p of[[[-7,-13],[-12,-17],[-3,-14]],[[-2,-14],[1,-21],[4,-13]],[[5,-13],[12,-17],[10,-9]]])g.poly(p,h);strand(g,[[[-8,-9],[-3,-12.6],[1,-12.6]]],h[3]);strand(g,[[[4,-9],[7,-5]]],h[1]);},
    over(g,m){g.part(g=>{g.tube([[-11,9.4],[-6,12],[0,13],[6,12],[11,9.4]],4.7,4.7,R.red);for(const[a,b]of[[-10,8.6],[-4,11],[3,11],[9,9]])g.tube([[a,b-3.6],[a*.9,b+3.8]],1.1,1.1,R.gold[2]);});g.part(g=>{g.tube([[8,14],[10,20],[9,26]],4,4.4,R.red);g.tube([[6,18],[13,18.6]],1.2,1.2,R.gold[2]);});if(m==='surprised')g.ell(0,6,2,1.6,R.red[0]);else if(m==='happy')g.r(-2,5,5,1,R.fair[0]);}},
  aldric:{ho:R.ash[0],sk:R.pale,iris:R.gold[2],ct:R.char,rx:9.4,ry:12.4,brow:R.ash[0],old:1,gaunt:1,sw:18,
    back(g){const h=R.ash;g.ell(0,0,12,13,h);g.poly([[-12,0],[12,0],[13,15],[9,18],[-9,18],[-13,15]],h);},
    front(g){const h=R.ash;g.ell(0,-6,11.4,9.6,h,{n:2.3,clip:(u,v)=>v<-3+abs(u)*.1||abs(u)>9.2&&v<14});g.poly([[-11,-7],[-2,-12],[-6,-5],[-9,4]],h);g.poly([[11,-7],[-2,-12],[5,-7],[9,4]],h);strand(g,[[[-7,-9],[-3,-12]],[[2,-13],[6,-10]]],h[3]);strand(g,[[[-10,0],[-10.6,7]],[[7,-6],[9,-1]]],h[1]);},
    beard:R.ash,
    cloth(g){g.part(g=>{g.poly([[-15,-15],[-6,-16],[-1,0],[-9,1]],R.rust);g.poly([[15,-15],[6,-16],[1,0],[9,1]],dk(R.rust));});g.r(-12,-3,2,2,R.gold[3]);g.r(11,-3,2,2,R.gold[2]);g.part(g=>{g.box(-2,-4,5,6,R.char);g.r(-1,-3,3,4,R.stone[2]);});}},
  partner:{ho:R.curl[0],sk:R.umber,iris:R.teal[2],ct:R.teal,rx:10.2,ry:11.2,brow:R.curl[0],frk:1,sw:17,
    back(g){curls(g,0,-3,18,16.6,4.2,17,R.curl);},
    front(g){curls(g,0,-6,14.6,11.4,3.6,15,R.curl,(u,v)=>v<-1.4-abs(u)*.12||abs(u)>10.6&&v<11);for(const[x,y]of[[-7,-6],[-2,-7.4],[3,-6.6],[7.6,-5.4]])g.ell(x,y,2.7,2.3,R.curl);strand(g,[[[-10,-12],[-7,-15],[-3,-16]],[[-12,-5],[-11,-8]]],R.curl[3]);},
    cloth(g){g.part(g=>{g.poly([[-16,-12],[-6,-17],[-3,-4],[-12,0]],lt(R.teal));g.poly([[16,-12],[6,-17],[3,-4],[12,0]],R.teal);});g.r(-13,-3,2,2,R.gold[3]);g.r(12,-3,2,2,R.gold[2]);
      g.part(g=>{g.tube([[-10,-13],[-4,-8.4],[2,-8],[10,-13]],4.2,4.2,R.gold);g.poly([[1,-8],[9,-10],[8,2],[4,1]],R.gold);strand(g,[[[-6,-12],[-3,-6]],[[1,-10],[2,-5]]],R.gold[1]);g.r(4,-3,5,1,R.rust[2]);g.r(4,-1,5,1,R.rust[2]);});}},
  young_rowan:{ho:R.chestnut[0],sk:R.fair,iris:R.slate[2],ct:R.cream,rx:10,ry:11.5,brow:R.chestnut[0],bushy:1,sw:17,
    back(g){g.ell(0,-2,12,11,R.chestnut);},
    front(g){const h=R.chestnut;g.ell(0,-6,12,10,h,{n:2.4,clip:(u,v)=>v<-2.4||abs(u)>9.6&&v<8});g.poly([[-11.6,-7],[6,-15],[1,-7],[-5,-6.4],[-9.4,0]],h);g.poly([[11.6,-7],[4,-13],[7,-7.4],[9.6,0]],h);g.poly([[-2,-14],[4,-19],[9,-12]],h);strand(g,[[[-8,-9],[-2,-13],[3,-14]],[[-4,-8],[1,-11]]],h[3]);strand(g,[[[5,-12],[9,-7]]],h[1]);},
    over(g){const h=R.chestnut;g.part(g=>{g.poly([[-10.6,1],[-8.6,5.6],[-5,10.6],[0,11.4],[5,10.6],[8.6,5.6],[10.6,1],[9.8,8],[6,13],[0,14.4],[-6,13],[-9.8,8]],h);},h[1],true);g.r(-4,6,3,1,h[2]);g.r(2,6,3,1,h[1]);for(const[x,y]of[[-7,6],[7,6],[-5,9],[6,9]])g.r(x,y,1,1,h[1]);},
    cloth(g){g.part(g=>{g.poly([[-13,-13],[-6,-15],[0,-4],[-1,2],[-13,2]],lt(R.slate));g.poly([[13,-13],[6,-15],[0,-4],[1,2],[13,2]],R.slate);});g.r(-12,-3,3,1,R.gold[2]);g.r(9,-3,3,1,R.gold[2]);g.r(2,-2,2,2,R.gold[3]);g.part(g=>{g.poly([[-7,-15],[0,-9],[-3,-5]],R.cream);g.poly([[7,-15],[0,-9],[3,-5]],R.cream);});}},
  young_aldric:{ho:R.dusk[0],sk:R.ivory,iris:R.gold[2],ct:R.char,rx:9.4,ry:12.4,brow:R.dusk[0],slim:1,sw:21,
    back(g){const h=R.dusk;g.ell(0,0,12,13,h);g.poly([[-12,0],[12,0],[12.6,12],[9,14],[-9,14],[-12.6,12]],h);},
    front(g){const h=R.dusk;g.ell(0,-6,11.8,10,h,{n:2.3,clip:(u,v)=>v<-3+abs(u)*.1||abs(u)>9.2&&v<13});g.poly([[-11,-7],[-2,-12],[-7,-5],[-10,4]],h);g.poly([[11,-7],[-2,-12],[6.4,-7],[10,4]],h);strand(g,[[[-8,-9],[-3,-13]],[[2,-14],[7,-10]]],h[3]);strand(g,[[[-10,0],[-10.6,7]],[[7,-6],[9,-1]]],h[1]);},
    cloth(g){g.part(g=>{g.poly([[-20,-8],[-10,-16.5],[-6,-15],[-1,0],[-10,1]],R.rust);g.poly([[20,-8],[10,-16.5],[6,-15],[1,0],[10,1]],dk(R.rust));});g.r(-14,-3,2,2,R.gold[3]);g.r(13,-3,2,2,R.gold[2]);g.part(g=>{g.poly([[-5,-12],[5,-12],[1,0],[-1,0]],R.cream);});g.r(0,-9,1,1,R.gold[2]);}},
  king:{ho:R.char[0],hat:1,sk:R.ash,iris:R.fire[2],ct:R.stone,rx:9.6,ry:12.6,brow:R.char[1],old:1,gaunt:1,sw:23,hy:4,glowEye:1,
    back(g){const h=R.ash;g.poly([[-11,-4],[11,-4],[14,18],[8,15],[5,20],[-5,20],[-8,15],[-14,18]],h);},
    front(g){const h=R.silver;g.poly([[-10.6,-9],[-6,-11],[-7.6,-1],[-11.6,14],[-13,8]],R.ash);g.poly([[10.6,-9],[6,-11],[7.6,-1],[11.6,14],[13,8]],R.ash);
      g.part(g=>{g.poly([[-12,-13],[12,-13],[11,-6],[0,-4.4],[-11,-6]],R.gold);for(const[x,y]of[[-11,6],[-6,8],[0,9],[6,8],[11,6]]){g.box(x-2,-12-y,4,y,R.cream);g.r(x-2,-12-y+2,1,3,R.cream[0]);g.r(x+1,-12-y+1,1,2,R.cream[1]);}g.ell(0,-9,2.4,2.2,R.red);g.r(-8,-10,2,2,R.gold[3]);g.r(6,-10,2,2,R.gold[0]);});
      for(const[x,y]of[[-11,6],[-6,8],[0,9],[6,8],[11,6]]){g.r(x-1,-15-y,2,3,R.fire[1]);g.r(x-(x&1),-16-y,1,2,R.fire[2]);}},
    crack(g){for(const p of[[[-8,3],[-5,5],[-6,9]],[[7,-3],[5,1],[8,5]],[[-3,-4],[-1,-1]]])g.tube(p,.8,.6,R.fire[1]);g.r(-6,5,2,1,R.fire[3]);},beard:R.ash,
    cloth(g){for(const s of[-1,1])g.part(g=>{g.ell(s*17,-5,9,8,R.stone);thorn(g,s*19,-10,s>0?-.95:-2.2,12,R.stone);g.tube([[s*10,-1],[s*17,1],[s*24,-4]],1,1,R.gold);});g.part(g=>{for(let i=0;i<8;i++)g.ell(-14+i*4,-7+abs(i-3.5)*-.8,4.4,4,R.char);});}},
  hollow:{raw(g,m){const c=R.void,r=R.ice,o=m==='surprised'?1.3:m==='angry'?1.12:m==='happy'?.9:1,HYY=-24;
      g.part(g=>{const p=[];for(let i=0;i<30;i++){const q=i/30*TAU,w=(i&1?4:0)+hash(i,3)*3;p.push([cos(q)*(18+w),HYY+sin(q)*(18+w)]);}g.poly(p,c);g.poly([[-20,0],[-14,-14],[14,-14],[20,0]],c);});
      g.part(g=>g.ell(0,HYY,14.4*o,14*o,r),c[2]);g.ell(1,HYY+1,13*o,12.6*o,R.slate[1]);g.ell(0,HYY,11.8*o,11.4*o,INK);
      for(let i=0;i<12;i++){const q=i/12*TAU+.2;thorn(g,cos(q)*12*o,HYY+sin(q)*12*o,q+PI,m==='angry'?6:3.6,r);}
      const e=(x,y,s,main)=>{g.ell(x,y,s+1,s*.8+1,INK);if(m==='happy'){g.tube([[x-s*.7,y+1],[x,y-1],[x+s*.7,y+1]],.9,.9,r[3]);return;}g.ell(x,y,s,m==='surprised'?s:s*.72,r[3],{clip:(u,v)=>m==='angry'?v>u*(x<0?.5:-.5)-1:m==='sad'?v>u*(x<0?-.5:.5)-1:true});g.ell(x,y,s*.36,s*.5,main?R.plum[1]:INK);};
      e(-5,HYY-1,4.2,1);e(5,HYY-1,4.2,1);e(0,HYY-14,2.8);e(-15,HYY-8,2.4);e(15,HYY-9,2.4);e(-17,HYY+5,2);e(17,HYY+4,2.2);
      if(m==='surprised')g.ell(0,HYY+6,2.4,3,r[1]);else if(m==='happy')g.tube([[-4,HYY+5],[0,HYY+7],[4,HYY+5]],.8,.8,r[1]);else if(m==='sad')g.tube([[-3,HYY+7],[0,HYY+5.4],[3,HYY+7]],.8,.8,r[1]);else if(m==='angry')g.tube([[-5,HYY+7],[-2,HYY+5],[0,HYY+7],[2,HYY+5],[5,HYY+7]],.8,.8,r[2]);
      for(let i=0;i<9;i++)g.r(-20+i*5,-46+hash(i,1)*44,1,1,i%3?r[2]:R.gold[3]);}},
  tamsin:{ho:R.brown[1],sk:R.fair,iris:R.moss[2],ct:R.gold,rx:11.2,ry:11,brow:R.brown[1],frk:1,sw:20,neck:5.4,
    back(g){const h=[R.brown[1],R.wood[2],R.wood[3],R.gold[3]];g.ell(0,1,14,11.6,h,{n:2.6});},
    front(g){const h=[R.brown[1],R.wood[2],R.wood[3],R.gold[3]];g.ell(0,-5,13,10.6,h,{n:2.4,clip:(u,v)=>v<-2.6||abs(u)>10.6&&v<14});g.poly([[-12,-7],[5,-13],[1,-6],[-5,-5],[-10,1]],h);g.poly([[12,-7],[3,-13],[7,-6],[11,1]],h);strand(g,[[[-9,-9],[-3,-13],[3,-13]],[[-12,2],[-12,8]]],h[3]);strand(g,[[[6,-11],[10,-6]],[[12,0],[12,7]]],h[1]);
      g.part(g=>{g.ell(9,-14,4.4,2,R.moss,{rot:-.6});g.ell(14,-9,3.6,1.8,R.moss,{rot:.7});});g.part(g=>{for(let i=0;i<5;i++)g.ell(11+cos(i*1.257)*2.8,-10.6+sin(i*1.257)*2.8,2,2,[R.red[3],R.cream[2],R.cream[3],WHITE]);g.r(10,-11,2,2,R.gold[2]);},R.rust[2]);},
    cloth(g){for(const s of[-1,1])g.part(g=>{g.box(s*17-6,-11,12,14,R.wood);for(let j=0;j<4;j++)g.r(s*17-6,-9+j*3,12,1,R.wood[1]);for(const[x,y,q]of[[-3,-13,R.red],[2,-14,s>0?R.gold:R.red],[4,-12,R.rust],[-1,-16,s>0?R.red:R.gold]])g.ell(s*17+x,y,3,2.8,q);g.r(s*17-1,-19,1,3,R.moss[2]);});
      g.part(g=>{g.box(-9,-6,18,9,R.moss);g.r(-9,-6,18,1,R.moss[3]);g.r(-3,-3,6,4,R.moss[1]);});for(const s of[-1,1]){g.part(g=>g.tube([[s*8,-15],[s*7,-4]],1.8,1.8,R.moss));g.r(s*7-1,-5,2,2,R.gold[3]);}g.part(g=>{g.poly([[-7,-14],[0,-12],[-3,-8]],lt(R.gold));g.poly([[7,-14],[0,-12],[3,-8]],R.gold);});}},
  oswin:{ho:R.gold[0],hat:1,sk:R.dark,iris:R.teal[2],ct:R.gold,rx:9.8,ry:12,old:1,hy:2,brow:R.silver[3],bushy:1,noMouth:1,sw:19,
    back(g){g.poly([[-13,-8],[13,-8],[19,8],[13,14],[-13,14],[-19,8]],dk(R.gold));},
    front(g){const c=R.gold;g.at(0,-2.6,g=>{g.part(g=>{g.ell(0,-7,18,4,c);g.ell(0,-5.6,13,1.6,c[0],{clip:(u,v)=>v>0});});g.part(g=>{g.ell(0,-10,12,11,c,{n:2.5,clip:(u,v)=>v<2.6});g.tube([[-11.6,-8.6],[0,-7],[11.6,-8.6]],1,1,c[1]);g.tube([[0,-20],[0,-9]],.7,.7,c[1]);strand(g,[[[-8,-14],[-4,-18]]],CREAM);});});},
    over(g,m){const h=R.silver;g.part(g=>{g.poly([[-10,1],[-7,5.6],[7,5.6],[10,1],[11,8],[8,13],[3,16],[-3,16],[-8,13],[-11,8]],h);strand(g,[[[-6,9],[-5,13]],[[0,11],[0,14]],[[6,9],[5,13]]],h[1]);g.poly([[0,4],[-7,4.6],[-9,8],[-3,8.4],[0,6.6],[3,8.4],[9,8],[7,4.6]],h);},h[0],'soft');
      if(m==='happy'){g.r(-3,8,6,2,R.red[0]);g.r(-2,8,4,1,CREAM);}else if(m==='surprised')g.ell(0,10,2,2.2,R.red[0]);else if(m==='sad'||m==='angry')g.r(-2,10,4,1,h[0]);else g.r(-1,9,3,1,h[0]);},
    cloth(g){g.part(g=>{g.cap(18,4,19,-26,1.4,1.4,R.wood);g.box(15.4,-46,7,20,R.wood,1);g.r(16,-41,6,2,R.teal[2]);g.r(16,-36,6,2,R.teal[2]);});g.part(g=>{g.poly([[-15,-13],[-6,-17],[0,-6],[-3,3],[-15,3]],lt(R.gold));g.poly([[15,-13],[6,-17],[0,-6],[3,3],[15,3]],R.gold);});for(const y of[-5,0])g.part(g=>{g.cap(-4,y,4,y,1,1,R.wood);g.r(-6,y-1,1,2,R.wood[0]);g.r(5,y-1,1,2,R.wood[0]);});}},
  della:{ho:R.cream[0],hat:1,sk:R.tan,iris:R.brown[1],ct:R.slate,rx:12,ry:10.8,brow:R.char[0],sw:22,neck:6,hy:1,
    back(g){g.ell(0,0,13,10.6,R.char);},
    front(g){const c=R.cream,h=R.char;for(const s of[-1,1])g.poly([[s*6,-8],[s*12.6,-6],[s*12.4,2],[s*10,-2]],h);g.part(g=>{g.ell(0,-13,17,8.6,c,{n:2.1});g.ell(-8,-16,7,5,c);g.ell(5,-17,8,5,c);g.ell(12,-12,5,5,c);strand(g,[[[-6,-19],[-4,-10]],[[3,-20],[2,-10]],[[10,-17],[7,-9]],[[-12,-15],[-8,-9]]],c[1]);});g.part(g=>{g.tube([[-12.6,-6.6],[0,-8.6],[12.6,-6.6]],2.2,2.2,c);for(let i=-10;i<11;i+=4)g.r(i,-7-(5-abs(i)*.5)*.3,2,1,R.red[2]);});},
    over(g){g.r(4,2,4,1,CREAM);g.r(5,3,3,1,CREAM);g.r(-2,3,2,1,CREAM);g.r(-9,-3,2,1,CREAM);},
    cloth(g){const a=R.cream;g.part(g=>{g.box(-11,-7,22,10,a);strand(g,[[[-6,-3],[-7,2]],[[6,-3],[7,2]]],a[1]);});for(const s of[-1,1])g.part(g=>{g.tube([[s*11,-15],[s*10,-6]],2.4,2.4,a);g.ell(s*13,-9,2.6,5,a);});g.part(g=>{g.tube([[-9,-11.6],[0,-8],[9,-11.6]],1.9,1.9,R.teal);g.poly([[-1,-8],[-5,-1],[1,-4]],R.teal);g.poly([[1,-8],[5,-2],[0,-4]],R.teal);});g.r(-15,-4,2,1,a[3]);g.r(14,-6,2,1,a[3]);}},
  quill:{ho:QH[0],sk:R.pale,iris:R.plum[2],ct:R.plum,rx:9.6,ry:12,old:1,slim:1,brow:QH[3],bushy:1,sw:16,
    back(g){const h=QH;for(const s of[-1,1]){g.ell(s*12,-1,7,7.6,h);g.ell(s*13.4,6,5.4,5,h);g.poly([[s*7,-11],[s*20,-9],[s*17,-4],[s*20,-1],[s*10,2]],h);}g.ell(0,-3,13,12,h);},
    front(g){const h=QH;g.ell(0,-8,12.4,8.6,h,{n:2.3,clip:(u,v)=>v<.4||abs(u)>9.8&&v<9});for(const s of[-1,1])g.poly([[s*4,-15],[s*12,-15],[s*20,-12],[s*18,-9],[s*12.4,-4]],h);strand(g,[[[-7,-13],[-14,-11.6]],[[-3,-14.6],[2,-15.4]],[[-11.4,-4],[-11.6,2]]],h[3]);strand(g,[[[8,-13],[15,-11]],[[11.4,-3],[11.6,3]]],h[1]);
      g.part(g=>{g.tube([[-11.6,-7],[0,-9],[11.6,-7]],1.4,1.4,R.brown);});for(const s of[-1,1])g.part(g=>{g.ell(s*5,-10,4.6,4.2,R.gold);g.ell(s*5,-10,3,2.7,R.teal[1]);g.poly([[s*5-2,-9],[s*5+1,-12.4],[s*5+2,-11.4],[s*5-1,-8]],R.ice[3]);});},
    cloth(g){g.part(g=>{g.cap(-20,2,-13,-20,2.4,3,R.gold);g.cap(-13,-20,-11.6,-24,4,4,R.brown);g.cap(-17.6,-5.6,-16.8,-8,3.4,3.4,R.wood);});g.part(g=>{g.poly([[-13,-9],[-10,-20],[-1,-3],[-3,3]],lt(R.plum));g.poly([[13,-9],[10,-20],[1,-3],[3,3]],R.plum);});for(const[x,y]of[[-10,-2],[9,-4],[12,0],[-6,1]])g.spark(x,y,x&1?2:1,R.gold[3]);g.spark(0,-1,2,R.gold[3]);}},
  soot:{raw(g,m){const c=R.char,y=-19;
      g.part(g=>{g.ell(0,3,15,15,c,{n:2.3});g.ell(0,2,6,10,R.cream);strand(g,[[[-10,-4],[-11,2]]],c[3]);});
      const ea=m==='sad'||m==='angry';
      for(const s of[-1,1])g.part(g=>{const p=a=>a.map(([x,q])=>[s*x,q+y]);g.poly(p([[3,-9],ea?[20,-17]:[12,-25],[16,-3]]),c);g.poly(p([[8,-9],ea?[17,-14.6]:[11.6,-20],[13.6,-6]]),R.rust);});
      g.part(g=>{g.ell(0,y,17,13,c,{n:2.3});strand(g,[[[-3,-31],[-3,-28]],[[0,-32],[0,-28]],[[3,-31],[3,-28]]],c[1]);g.ell(-3.4,y+7,4.6,3.8,R.cream);g.ell(3.4,y+7,4.6,3.8,R.cream);strand(g,[[[-13,y-4],[-10,y-8]]],c[3]);});
      for(const s of[-1,1]){const x=s*7.4,ey=y-1;if(m==='happy'){g.tube([[x-4,ey+1.4],[x,ey-2],[x+4,ey+1.4]],1,1,R.gold[3]);continue;}
        const w=m==='surprised'?5.2:4.6,h=m==='surprised'?5:4;g.ell(x,ey,w+1,h+1,INK);g.ell(x,ey,w,h,R.gold,{clip:(u,v)=>m==='angry'?v>u*s*-.6-1.2:m==='sad'?v>u*s*.5-1:true});g.ell(x,ey,m==='surprised'?2.6:1.2,h-.6,INK);g.r(x-2,ey-2,1,2,WHITE);}
      g.poly([[-2,y+4],[2,y+4],[0,y+7]],R.red[3]);if(m==='surprised')g.ell(0,y+10,1.8,2,R.red[0]);else if(m==='angry'){g.r(-3,y+9,6,1,INK);g.r(-2,y+10,1,1,WHITE);g.r(2,y+10,1,1,WHITE);}else{const q=m==='sad'?-1:1;g.tube([[-4,y+9-(q<0?0:1)],[-2,y+9+q*.6],[0,y+7.6],[2,y+9+q*.6],[4,y+9-(q<0?0:1)]],.6,.6,INK);}
      for(const s of[-1,1])for(const q of[0,3])g.tube([[s*9,y+6+q],[s*19,y+4+q*1.6]],.5,.4,R.cream[2]);}}
};
function drawFace(g,S,m){
  const sk=S.sk,ex=S.kid?5.4:4.8,ey=S.kid?1:0,L=INK;
  for(const s of[-1,1]){const x=s*ex;
    if(S.old||S.gaunt){g.ell(x,ey+.6,4,3.4,sk[S.gaunt?0:1]);}
    if(m==='cry'){g.tube([[x-3.2,ey-.6],[x,ey+1.4],[x+3.2,ey-.6]],.9,.9,L);g.r(x-3,ey+1,1,1,L);g.r(x+3,ey+1,1,1,L);}
    else if(m==='hurt'&&s>0)g.tube([[x+3,ey-1.6],[x-1.8,ey+.4],[x+2.8,ey+2]],.9,.8,L);
    else if(m==='happy'&&!S.glowEye){g.tube([[x-3,ey+1.4],[x,ey-1.4],[x+3,ey+1.4]],.9,.9,L);}
    else{const h=m==='surprised'?3.4:m==='angry'||m==='hurt'?2:2.6,w=m==='surprised'?3:2.9;
      g.ell(x,ey,w,h,S.glowEye?L:WHITE,{n:2.6});const lx=m==='sad'?0:.4;
      if(S.glowEye){g.ell(x,ey,m==='surprised'?2.2:1.8,m==='surprised'?2.2:1.5,R.fire);g.r(x,ey-1,1,1,WHITE);}
      else{g.ell(x+lx,ey+(m==='sad'?.6:.2),m==='surprised'?1.5:1.9,m==='surprised'?1.7:2.4,S.iris);g.ell(x+lx,ey+.2,.9,m==='surprised'?1:1.6,L);g.r(x-1,ey-2+(m==='angry'?1:0),1,1,WHITE);}
      const t=m==='angry'?s*-1.4:m==='sad'||m==='hurt'?s*1.3:0;g.tube([[x-3.2,ey-h+.4-t*.5+(s<0?.8:.2)],[x,ey-h-.2],[x+3.2,ey-h+.4+t*.5+(s>0?.8:.2)]],.9,.9,L);if(S.old||m==='sad')g.r(x-2,ey+3,4,1,sk[1]);}
    if(!S.gaunt)g.ell(s*(ex+2),ey+4.4,2.2,1.2,sk===R.dark?R.rust[1]:C('#eb9470'));
    if(S.frk)for(const f of[0,2])g.r(s*(ex+1)+f-1,ey+3+(f>>1),1,1,sk[1]);}
  g.tube([[.6,ey+1],[1.6,ey+4.2]],.6,.6,sk[1]);g.r(-1,ey+4,3,1,sk[1]);g.r(-1,ey+3,1,1,sk[3]);
  if(S.gaunt){g.tube([[-7,ey+3],[-5.6,ey+7]],.8,.6,sk[1]);g.tube([[7,ey+3],[5.6,ey+7]],.8,.6,sk[1]);}else if(S.old)for(const s of[-1,1])g.tube([[s*3.4,ey+3.4],[s*4.6,ey+6]],.5,.4,sk[1]);
  if(S.beard){const h=S.beard;g.part(g=>{g.poly([[-9.6,3],[-7,7],[-4,5.4],[4,5.4],[7,7],[9.6,3],[8.4,11],[4,16],[0,18],[-4,16],[-8.4,11]],h);strand(g,[[[-4,11],[-2,15]],[[4,11],[2,15]]],h[1]);strand(g,[[[-7,9],[-5,12]]],h[3]);},h[0]);}
  if(!S.noMouth){const y=8,lip=S.lips||sk[0];
    if(m==='happy'){g.poly([[-4.6,y-.6],[4.6,y-.6],[3,y+2.6],[0,y+3.4],[-3,y+2.6]],R.red[0]);g.r(-3,y-1,6,1,CREAM);g.r(-1,y+2,3,1,R.red[3]);}
    else if(m==='hurt'){g.tube([[-3.6,y+1.2],[-1,y+1],[2,y+.6],[4.6,y-1.6]],1.1,.9,R.red[0]);g.r(0,y,3,1,CREAM);} // a smile, nearly
    else if(m==='cry'){g.poly([[-4,y+3],[-2.4,y-.4],[2.4,y-.4],[4,y+3],[0,y+1.8]],R.red[0]);g.r(-1,y,3,1,CREAM);}
    else if(m==='sad')g.tube([[-3,y+1.4],[0,y],[3,y+1.4]],.8,.8,lip);
    else if(m==='angry'){g.poly([[-4,y+2.4],[-3,y-.6],[3,y-.6],[4,y+2.4]],R.red[0]);g.r(-2,y,5,1,CREAM);}
    else if(m==='surprised'){g.ell(0,y+1,2.2,2.6,R.red[0]);g.r(-1,y+2,2,1,R.red[3]);}
    else{g.tube([[-3,y],[0,y+.8],[3.4,y-.2]],.8,.7,lip);if(S.lips)g.r(-1,y+1,3,1,S.lips);}}
  if(m==='sad'){g.r(-ex-2,ey+4,1,3,R.ice[2]);g.r(-ex-2,ey+6,2,2,R.ice[3]);}
  if(m==='cry')for(const s of[-1,1]){const x=s*ex;g.r(x-1,ey+2,2,7,R.ice[2]);g.r(x-(s<0?1:0),ey+2,1,6,R.ice[3]);g.r(x-1+s,ey+8,2,2,R.ice[3]);}
  if(m==='hurt'){g.r(9,-6,1,1,R.ice[3]);g.r(8,-5,2,2,R.ice[2]);g.r(-ex-3,ey+4,3,1,sk[1]);}
  if(m==='angry'&&!S.glowEye){g.r(7,-9,3,1,R.red[2]);g.r(8,-10,1,3,R.red[2]);}
}
function drawBrows(g,S,m){ // drawn over the fringe so moods stay readable; inner end drops when angry, lifts when sad
  const by=(S.kid?1:0)-(m==='surprised'?7.8:m==='happy'?7:m==='angry'?5:5.8),i=m==='angry'?2.6:m==='sad'||m==='hurt'?-2:m==='cry'?-2.6:0,o=m==='angry'?-1.2:m==='sad'||m==='hurt'?1.4:m==='cry'?1.8:.6;
  for(const s of[-1,1]){const x=s*(S.kid?5.4:4.8);g.tube([[x-s*3,by+i],[x+s*.5,by-(i?0:.6)+(i+o)*.4],[x+s*3.6,by+o]],S.bushy?1.7:1,S.bushy?1.2:.8,S.brow);}
}
function drawPortrait(g,id,m){
  const S=P[id];if(S.raw)return S.raw(g,m);
  const hy=HY+(S.hy||0),dy=m==='cry'?2:m==='sad'||m==='hurt'?1:m==='surprised'?-1:0,sw=S.sw||18,nk=S.neck||4.6;
  if(S.back)g.at(0,hy+dy,g=>g.part(S.back));
  g.part(g=>{g.ell(0,5,sw,18.5,S.ct,{n:2.7});g.tube([[-sw+4,-5],[-sw+5,1]],.8,.8,S.ct[0]);g.tube([[sw-4,-5],[sw-5,1]],.8,.8,S.ct[0]);});
  g.part(g=>{g.box(-nk,-18,nk*2,8,S.sk);g.r(-nk,-14,nk*2,2,S.sk[0]);g.r(-nk,-12,nk*2,1,S.sk[1]);});
  S.cloth&&S.cloth(g);
  g.at(0,hy+dy,g=>{
    for(const s of[-1,1])g.part(g=>{g.ell(s*(S.rx+.4),1.4,2.2,3,S.sk);g.r(s*(S.rx+.4)-(s>0?0:1),1,1,2,S.sk[0]);});
    g.part(g=>{const n=S.gaunt,k=n?2:S.slim?2.2:2.5;g.ell(0,0,S.rx,S.ry,S.sk,{n:k,b:.35,clip:(u,v)=>v<4||abs(u)<S.rx*(n?.86:.93)-(v-4)*(n?.7:.55)});});
    g.part(g=>drawFace(g,S,m),null);
    if(S.crack)S.crack(g);
    if(S.over)S.over(g,m);
    if(S.noMouth&&!S.kid)g.part(g=>g.ell(.2,3.4,2.3,1.9,S.sk,{b:.3}),S.sk[1],true);
    if(S.hat)drawBrows(g,S,m);
    if(S.front)g.part(S.front,S.ho,'soft');
    if(!S.hat)drawBrows(g,S,m);
    if(S.glasses)for(const x of[-4.8,4.8]){g.scan(x-5,-5,x+5,5,(u,v)=>{const d=hypot(u-x,v);return d>3.9&&d<4.9?(v<-1?R.gold[1]:R.brown[0]):0;});g.r(x-3,-3,1,1,WHITE);g.r(x-2,-4,1,1,WHITE);if(x<0)g.r(-1,-1,2,1,R.rust[0]);}
  });
}
function portrait(ctx,id,px,py,mood='neutral'){
  if(!P[id])return;if(!['happy','sad','angry','surprised','hurt','cry'].includes(mood))mood='neutral';if(P[id].raw&&(mood==='hurt'||mood==='cry'))mood='sad';
  blit(ctx,['p',id,mood].join(),()=>{const g=new G(48,48,24,48);drawPortrait(g,id,mood);g.ox=g.oy=0;return g;},px,py);
}

/* ---------- icons: 16x16, drawn with (0,0) at the top-left ---------- */
const pouch=(g,crop)=>{g.part(g=>{g.ell(8,10,5,4.6,R.wood,{n:2.4});g.poly([[4,3],[7,4],[9,2.4],[12,3.4],[10.6,6],[5.4,6]],R.wood);g.r(5,6,6,1,R.red[2]);});crop(g);};
const flask=(g,c,big)=>{g.part(g=>{const r=big?5.4:4.6,y=big?9.4:10;g.r(6,2,4,1,R.cream[2]);g.box(6,3,4,4,R.teal);g.ell(8,y,r,r,R.ghost);g.ell(8,y+.6,r-1,r-1.2,c,{clip:(u,v)=>v>-2});g.r(6,1,4,2,R.wood[2]);g.r(6,1,1,2,R.wood[3]);g.r(5,8,1,2,WHITE);});};
const gem=(g,c,f)=>{g.part(g=>{g.poly([[8,1],[13,6],[11.6,12],[8,15],[4.4,12],[3,6]],c);g.poly([[8,1],[8,8],[3,6]],c[3]);g.poly([[8,8],[13,6],[11.6,12]],c[1]);g.poly([[8,8],[8,15],[11.6,12]],c[0]);},INK);g.ell(8,8,2.6,2.8,R.fire[3]);f(g);g.spark(12,3,2,CREAM);};
const coat=(g,c,trim)=>{g.part(g=>{g.poly([[5,2],[11,2],[15,6],[13,10],[11.6,8.4],[12.4,15],[3.6,15],[4.4,8.4],[3,10],[1,6]],c);g.poly([[6,2],[10,2],[8,6]],R.char[1]);g.r(8,6,1,9,c[0]);});trim(g);};
const blade=(g,id)=>sword(g,3.6,12.4,-.79,13.6,id);
const leafy=(g,x,y)=>g.part(g=>{g.ell(x-2,y,3,1.4,R.moss,{rot:.6});g.ell(x+2,y-.4,3,1.4,R.moss,{rot:-.6});g.cap(x,y+2,x,y-1,.6,.6,R.moss[1]);});
// one fish, facing right: body radii rx,ry round (x,y), tail reach tl, tail half-height th
const fish=(g,c,x,y,rx,ry,tl,th,more)=>g.part(g=>{g.poly([[x-rx+2.6,y-.6],[x-rx-tl,y-th],[x-rx-tl+1.6,y],[x-rx-tl,y+th],[x-rx+2.6,y+.6]],c[2]);g.r(x-rx-tl,y+1,2,th-1,c[1]);g.ell(x,y,rx,ry,c,{n:2.2});more&&more(g);});
const dish=(g,x,y,rx)=>{g.part(g=>{g.ell(x,y+1.4,rx,2.8,R.slate[2]);g.ell(x,y+.4,rx,2.8,R.cream);g.ell(x,y+.2,rx-1.8,1.8,R.cream[1]);});};
const steam=(g,xs)=>{for(const x of xs)g.tube([[x,4.6],[x+1,3],[x,1]],.6,.5,R.cream[2]);};
const I={
  minnow:g=>fish(g,R.steel,8.6,8.4,4.2,2.2,2,2,g=>{g.r(5,8,6,1,WHITE);g.r(8,5,2,1,R.steel[1]);g.r(11,7,1,1,INK);}),
  mudcat:g=>{fish(g,R.wood,8.2,8.4,5,3,2.4,3,g=>{g.ell(11,8.8,3,3.3,R.wood,{n:2.6});g.poly([[5.4,6],[7.6,2.8],[9,5.6]],R.wood[1]);g.ell(9,11,3.4,1.2,R.cream[1]);g.r(10,7,2,2,CREAM);g.r(11,7,1,2,INK);g.r(12,10,2,1,R.wood[0]);});
    for(const[x,y]of[[14,11],[15,12],[15,13],[11,13],[11,14],[14,6],[15,5]])g.r(x,y,1,1,R.cream[1]);},
  lanternfish:g=>{fish(g,R.gold,7.4,9,4.6,4,2.2,3.2,g=>{g.poly([[5,6],[7,3.6],[9.4,5.8]],R.gold[1]);g.ell(8,10.4,3,1.7,R.fire[3]);for(const x of[5,7,9])g.r(x,9,1,1,WHITE);g.r(9,7,2,2,INK);g.r(9,7,1,1,WHITE);g.r(11,10,1,1,R.gold[0]);});g.tube([[9,5.4],[10.4,2.6],[12.6,3]],.5,.5,R.gold[1]);g.part(g=>g.ell(13.4,4.4,1.6,1.6,R.fire[3]));g.glow(13.4,4.4,5,'#ffbe4a',90);g.glow(8,10,8,'#ffbe4a',60);},
  duskperch:g=>fish(g,R.rust,8.2,9,5.4,3.6,2,3.2,g=>{g.poly([[4,6.6],[5,2.6],[6.4,4],[7.6,1.8],[8.8,3.8],[10,3],[11.4,6.4]],R.plum[2]);g.ell(8.6,11,4,1.3,R.fire[2]);for(const x of[4,7,9])g.r(x,x===4?7:6,1,x===4?4:5,R.plum[1]);g.poly([[7,11.6],[9,11.8],[7,14.4]],R.plum[2]);g.r(11,8,1,1,INK);g.r(11,7,1,1,CREAM);}),
  glasseel:g=>{const p=[[1.6,12.6],[4,14],[6.6,11.6],[7.4,8],[9.6,5],[12.6,4.6]];g.part(g=>{g.tube(p,.9,1.9,R.ice);g.ell(13,4.6,2.2,1.9,R.ice);});g.tube(p.slice(1),.5,.5,R.ice[1]);for(const[x,y]of[[5,12],[7,10],[8,8],[9,6]])g.r(x,y,1,1,WHITE);g.r(13,4,1,1,INK);g.r(11,3,2,1,WHITE);},
  icetrout:g=>{fish(g,R.ice,8,8.6,5.8,2.9,1.8,3.2,g=>{g.poly([[6,6],[7.4,3.4],[10,6]],R.ice[1]);g.ell(8.4,10.2,4.4,1.2,WHITE);for(const[x,y]of[[4,8],[6,7],[8,8],[9,6]])g.r(x,y,1,1,R.plum[3]);g.r(12,8,1,1,INK);g.r(5,9,5,1,R.red[3]);});g.spark(3,3,2,WHITE);g.spark(13,13,2,WHITE);g.r(12,4,1,1,R.ice[2]);},
  ashcarp:g=>fish(g,[R.ash[0],R.ash[1],R.ash[2],R.ash[3]],9,8.8,4.8,4.2,2.8,4,g=>{g.poly([[5.6,6],[7.6,2.4],[11.4,5]],R.ash[1]);g.poly([[7.4,12.6],[10.4,12.6],[7.4,15]],R.ash[1]);for(const[x,y,k]of[[5,8,1],[7,6,2],[7,10,1],[8,8,2],[9,6,1],[9,10,2],[6,9,0]]){g.r(x,y,1,1,R.fire[k]);g.r(x-1,y,1,1,R.ash[0]);}g.r(10,7,2,2,CREAM);g.r(11,7,1,2,INK);g.r(12,10,2,1,R.ash[0]);}),
  moonfish:g=>{const m=[R.slate[2],R.cream[2],CREAM,WHITE];g.part(g=>{g.poly([[6,4],[4.6,.8],[10,3.4]],R.slate);g.poly([[6,13],[4.6,15.6],[10,13.6]],R.slate);g.poly([[3.6,8.4],[.8,5.4],[.8,11.4]],R.slate);g.ell(8.6,8.4,5.6,5.5,m);g.ell(6.6,6.6,1.2,1.1,R.cream[2]);g.ell(7,11,1.4,1,R.cream[2]);g.r(9,4,1,1,R.cream[2]);g.r(11,7,1,2,INK);g.r(13,10,1,1,R.slate[1]);g.r(10,10,1,1,R.red[3]);});g.glow(8.5,8.5,8.5,'#abd4d8',46);},
  oldgregor:g=>{g.part(g=>{g.poly([[3,8],[0,3],[.4,8.6],[0,14]],R.moss[1]);g.poly([[3,5.4],[4,1.6],[6,3],[7.6,.6],[9.4,2.4],[11,1.2],[12,4.6]],R.moss[0]);g.ell(8.6,8.6,6.6,5.6,R.moss,{n:2.4,b:-.35});g.ell(9.4,12,4.6,1.8,R.cream[1]);g.poly([[5,10.4],[7.4,10.6],[4.6,14.6]],R.moss[1]);
      for(const[x,y]of[[4,5],[5,4],[8,3],[9,4],[6,6]])g.r(x,y,1,1,R.moss[3]);g.r(4,7,2,1,R.stone[2]);g.r(6,8,1,1,R.stone[2]);g.r(5,9,1,1,R.stone[1]);
      g.r(10,7,3,2,R.gold[3]);g.r(12,7,1,2,INK);g.r(9,6,5,1,INK);g.r(9,5,2,1,R.silver[2]);g.r(10,10,5,1,INK);g.r(9,11,1,1,INK);g.r(13,9,1,1,CREAM);g.r(14,11,1,1,R.moss[2]);});
    g.tube([[13,12],[13,14],[11.6,14]],.5,.5,R.steel[3]);}, // somebody's old hook, kept as a medal
  boot:g=>{const b=[R.brown[1],R.brown[2],R.brown[3],R.umber[2]];g.part(g=>{g.poly([[4,2],[10,1.6],[9.6,7.6],[13.6,9.4],[14,12.4],[3.6,12.4],[4.4,7]],b[1]);g.r(4,2,3,10,b[2]);g.r(9,9,4,1,b[2]);g.r(4,2,6,1,b[3]);g.r(3,12,11,2,R.char[2]);g.r(3,12,11,1,R.char[3]);g.r(7,5,3,1,CREAM);g.r(7,7,3,1,CREAM);g.r(11,11,2,1,b[0]);});g.part(g=>g.tube([[9.4,1.6],[10.6,4],[9.6,5]],.8,.7,R.moss[3]));for(const[x,y]of[[1,8],[14,5],[13,3]])g.r(x,y,1,2,R.ice[2]);g.under(g=>g.ell(8.4,14.4,7,1.4,R.ice[1]));},
  bakedfish:g=>{dish(g,8,11,7.4);fish(g,R.umber,8.4,8.8,4.6,2.6,1.8,2.4,g=>{for(const x of[6,8,10])g.r(x,7,1,3,R.umber[0]);g.r(12,8,1,1,INK);});g.part(g=>{g.ell(4,12,1.8,1.3,R.gold[3]);g.r(4,12,1,1,CREAM);});g.r(11,12,2,1,R.moss[2]);g.r(12,11,1,1,R.moss[3]);steam(g,[6,10]);},
  chowder:g=>{g.part(g=>{g.ell(8,8,7,7,R.teal,{clip:(u,v)=>v>0});g.ell(8,8,7,2.8,R.teal[3]);g.ell(8,8,5.8,2,CREAM);g.r(4,8,2,1,R.rust[3]);g.r(9,7,2,1,R.rust[3]);g.r(7,9,2,1,R.gold[2]);g.r(7,7,1,1,R.moss[2]);g.r(11,8,1,1,R.moss[2]);g.r(3,11,10,1,R.teal[1]);});g.part(g=>g.cap(10.6,7.6,14.2,3,.8,.9,R.wood));steam(g,[4,7]);},
  gourdpie:g=>{g.part(g=>{g.poly([[1.4,8.4],[14.6,8.4],[12.8,13.8],[3.2,13.8]],R.slate);g.ell(8,8.4,7,3.6,R.umber,{n:2.4,b:.2});g.ell(8,8.2,5.4,2.4,R.gold[2]);});g.r(4,7,8,1,R.umber[2]);g.r(4,9,8,1,R.umber[2]);for(const x of[5,8,11])g.r(x,6,1,5,R.umber[3]);for(const x of[2,5,8,11])g.r(x,x===2||x===11?10:11,2,1,R.umber[3]);steam(g,[5,10]);},
  emberroast:g=>{g.part(g=>{g.cap(12,11.4,15,9.6,1,1,R.slate);g.ell(7.4,11.4,6.6,3.4,R.slate);g.ell(7.4,10.6,5.6,2.2,R.slate[0]);});g.part(g=>{g.tube([[11.6,11],[7.6,9.6]],1,2.2,R.rust);g.r(8,9,1,1,R.fire[2]);});g.part(g=>{g.tube([[3,11],[5.4,8]],1.2,2.2,R.rust);g.r(4,8,2,1,R.fire[2]);});g.part(g=>{g.ell(8.4,6.8,2.2,1.9,R.gold);});leafy(g,4,4.6);steam(g,[10]);},
  moonjam:g=>{g.part(g=>{g.box(3,5,10,10,R.ghost[2],1);g.box(4,7,8,7,[R.plum[0],R.plum[1],R.plum[2],R.plum[3]],0);g.r(4,8,1,4,WHITE);});g.part(g=>{g.box(4,2,8,3,R.cream,1);g.poly([[3,4],[13,4],[14,7],[11,5.6],[8,7],[5,5.6],[2,7]],R.cream);g.r(4,5,8,1,R.rust[2]);});g.box(6,8,5,5,CREAM);g.ell(8.4,10.5,1.7,1.8,R.slate[2]);g.r(9,9,1,2,CREAM);},
  feast:g=>{g.part(g=>{g.ell(8,12.8,7.7,2.6,R.gold[1]);g.ell(8,12,7.7,2.6,R.gold);});g.part(g=>{g.ell(8.4,7.6,4.8,4.2,R.umber,{b:.15});g.r(6,5,2,1,R.umber[3]);g.r(10,8,1,2,R.umber[1]);});g.part(g=>{g.cap(11,9,13.6,5,1.6,.7,R.umber);g.r(13,3,2,2,CREAM);});g.part(g=>{g.ell(3.8,10,2.3,2.3,R.gold);g.r(3,7,1,1,R.moss[2]);});g.part(g=>g.ell(8,12,2,1.5,R.red));g.part(g=>g.ell(12,11.6,2,1.4,R.moss));steam(g,[5,9]);},
  salve:g=>g.part(g=>{g.ell(8,11,6,3.6,R.teal,{n:2.6});g.box(2,6,12,5,R.teal,1);g.ell(8,6,6,2.4,R.moss);g.ell(7.4,5.6,3,1,R.moss[3]);g.r(4,9,3,3,CREAM);g.r(5,10,1,1,R.red[2]);}),
  greatsalve:g=>{g.part(g=>{g.box(2,7,12,8,R.gold,1);g.ell(8,7,6,2.4,R.moss);g.ell(7.4,6.4,3.4,1.4,R.moss[3]);g.r(6,10,4,4,CREAM);g.r(7,10,2,4,R.red[2]);g.r(6,11,4,2,R.red[2]);});g.part(g=>{g.ell(11,4,2.4,2,R.red);g.r(10,3,1,1,CREAM);});g.spark(4,3,2,CREAM);},
  tonic:g=>{flask(g,R.plum,true);g.r(8,9,1,1,R.plum[3]);g.r(10,11,1,1,R.plum[3]);},
  stew:g=>{g.part(g=>{g.ell(8,8,7,7,R.wood,{clip:(u,v)=>v>0});g.ell(8,8,7,2.8,R.wood[3]);g.ell(8,8,5.8,2,R.rust);g.ell(6,7.6,1.6,1,R.gold);g.r(9,7,2,1,R.moss[3]);g.r(10,8,1,1,CREAM);});for(const x of[5,8,11])g.tube([[x,5],[x+1,3.4],[x,1.6]],.6,.5,R.cream[2]);},
  emberroot:g=>{g.part(g=>{g.tube([[8,5],[8.4,10],[6,15]],4.4,.6,R.rust);g.tube([[9.6,11],[12,14]],1.2,.5,R.rust);g.r(5,7,3,1,R.fire[2]);g.r(8,10,2,1,R.fire[2]);g.r(6,9,1,1,R.fire[3]);});leafy(g,8,2.6);},
  gourd:g=>{g.part(g=>{g.ell(8,11,6,4.4,R.gold);g.ell(8,6,3.6,3.4,R.gold);g.tube([[5.4,7.6],[4,11],[5.6,14.6]],.6,.6,R.gold[1]);g.tube([[9.4,8],[10.6,11],[9.6,15]],.6,.6,R.gold[1]);g.tube([[8,3],[9,1.4],[11,1.4]],.9,.8,R.moss);});g.part(g=>g.ell(4,3.6,2.8,1.5,R.moss,{rot:.4}));},
  moonberry:g=>{g.part(g=>g.tube([[8,1],[8,4],[5,7]],.7,.6,R.moss));for(const[x,y]of[[5,10],[11,9],[8,12.6]])g.part(g=>{g.ell(x,y,3,3,[R.plum[0],R.slate[1],R.ice[1],R.ice[2]]);g.r(x-1,y-2,1,1,WHITE);g.r(x,y+1,1,1,R.plum[0]);});leafy(g,8,4);},
  seed_emberroot:g=>pouch(g,g=>{g.tube([[8,9],[7.6,13]],1.6,.6,R.rust);g.r(7,8,3,1,R.moss[3]);}),
  seed_gourd:g=>pouch(g,g=>{g.ell(8,11.6,2.2,1.8,R.gold);g.r(7,8,2,2,R.gold[3]);g.r(8,7,1,1,R.moss[3]);}),
  seed_moonberry:g=>pouch(g,g=>{for(const[x,y]of[[6,10],[9,9],[8,12]]){g.r(x,y,2,2,R.ice[1]);g.r(x,y,1,1,WHITE);}}),
  ironore:g=>g.part(g=>{g.poly([[2,11],[4,5],[9,2],[14,6],[14.6,12],[10,15],[4,14.6]],R.stone);g.poly([[5,8],[8,5],[10,8],[8,11]],R.steel);g.poly([[10,10],[13,9],[12,13]],R.steel);g.r(5,12,2,1,R.rust[2]);g.r(11,6,2,1,R.rust[3]);g.r(7,6,1,1,WHITE);}),
  mine_key:g=>g.part(g=>{g.scan(0,0,16,16,(u,v)=>{const d=hypot(u-5.4,v-5.4);return d<4.4&&d>1.7?tone(R.gold,g.light((u-5.4)/4.4,(v-5.4)/4.4)):0;});g.cap(8,8,14,14,1.1,1.1,R.gold);g.cap(11,13.4,12.6,11.8,.9,.9,R.gold);g.cap(8.8,11,10.4,9.4,.9,.9,R.gold);}),
  locket:g=>{g.part(g=>{g.tube(bz([2,1],[3,8],[8,7]),.8,.8,R.gold);g.tube(bz([14,1],[13,8],[8,7]),.8,.8,R.gold);});g.part(g=>{g.poly([[8,15],[3,10.4],[3.4,7.4],[6,6.6],[8,8],[10,6.6],[12.6,7.4],[13,10.4]],R.gold);g.ell(8,10.4,2,1.8,R.red);g.r(5,8,1,1,CREAM);});},
  page:g=>g.part(g=>{g.poly([[3,2],[11,1],[14,4],[13,14],[8,13.4],[4,15],[2.6,9]],R.cream);g.poly([[11,1],[14,4],[11,4.4]],R.cream[0]);for(const[y,w]of[[5,5],[7,7],[9,6],[11,4]])g.r(5,y,w,1,R.brown[1]);g.r(10,11,2,2,R.red[2]);}),
  bellclapper:g=>{g.part(g=>{g.ell(8,2.8,2.4,2.2,R.steel);g.r(7,2,2,2,INK);g.cap(8,5,8,10,1.2,1.5,R.steel);g.ell(8,12,4,3.6,R.steel);g.r(4,12,8,1,R.steel[0]);g.r(10,13,2,1,R.moss[2]);g.r(6,10,1,2,WHITE);});},
  sword_rust:g=>blade(g,'sword_rust'),sword_iron:g=>blade(g,'sword_iron'),sword_ember:g=>{blade(g,'sword_ember');g.r(8,2,1,1,R.fire[2]);g.r(14,8,1,1,R.fire[1]);},
  coat_wool:g=>coat(g,R.brown,g=>{g.r(3,14,10,1,R.cream[2]);for(const y of[8,11])g.r(6,y,1,1,R.gold[3]);g.poly([[4,2],[7,2],[8,6],[5,5]],R.cream);g.poly([[12,2],[9,2],[8,6],[11,5]],R.cream);}),
  coat_mail:g=>coat(g,R.steel,g=>{for(let y=5;y<14;y+=2)for(let x=4+(y>>1&1);x<13;x+=2)g.r(x,y,1,1,R.steel[1]);g.r(4,10,9,1,R.brown[1]);g.r(8,10,1,1,R.gold[3]);}),
  coat_dawn:g=>{coat(g,R.gold,g=>{g.r(4,14,9,1,R.rust[2]);g.r(3,12,1,2,R.rust[2]);g.ell(8,9.4,2.2,2.2,R.fire[3]);g.r(8,6,1,1,CREAM);g.r(5,9,1,1,CREAM);g.r(11,9,1,1,CREAM);});g.spark(13,2,2,CREAM);},
  spark_grove:g=>gem(g,R.moss,g=>g.tube([[6.6,10],[9.4,6]],.8,.6,R.moss[1])),
  spark_deep:g=>gem(g,R.rust,g=>g.poly([[6.6,10],[8,5.6],[9.6,10]],R.fire[1])),
  spark_tide:g=>gem(g,R.teal,g=>g.tube([[6,8.6],[7.4,7.6],[8.6,8.8],[10,7.8]],.6,.6,R.teal[2])),
  embercut:g=>{g.under(g=>arc(g,7,9,-2.6,.7,8,5));sword(g,4,13,-.85,11,'sword_ember');g.r(13,4,1,1,R.fire[1]);g.r(14,7,1,1,R.fire[2]);},
  rootmend:g=>{g.part(g=>{g.poly([[8,14.6],[2,8],[2.6,4.6],[5.4,3.6],[8,5.8],[10.6,3.6],[13.4,4.6],[14,8]],R.moss);g.r(4,5,2,1,R.moss[3]);});g.tube([[8,13],[7.6,9],[5,7]],.7,.6,R.cream[3]);g.tube([[7.6,10],[10.6,7.4]],.6,.6,R.cream[3]);g.part(g=>g.ell(10,2.6,2.8,1.4,R.moss,{rot:-.5}));},
  forgeblow:g=>{g.part(g=>g.cap(4,14,10,7,1.1,1.1,R.wood));g.part(g=>{g.ell(10.6,5.4,5.4,3.4,R.steel,{n:4,rot:.86});});g.r(3,4,1,3,R.fire[2]);g.r(2,5,3,1,R.fire[2]);g.r(6,1,1,2,R.fire[1]);g.r(13,12,2,1,R.fire[2]);g.r(12,11,1,1,R.fire[1]);},
  tidemirror:g=>{g.part(g=>{g.ell(8,7.4,6.4,6.6,R.gold);g.ell(8,7.4,4.8,5,R.teal);g.tube([[4.6,8.4],[6.6,7],[8.6,8.6],[11.4,7.2]],.7,.6,R.teal[3]);g.poly([[5,5],[7.4,3.4],[6,7]],R.ghost[3]);g.box(7,13,2,3,R.gold);});},
  coin:g=>g.part(g=>{g.ell(8,8,6,6.4,R.gold);g.ell(8,8,4,4.4,R.gold[1]);g.ell(8.4,8.4,3.4,3.8,R.gold[2]);g.poly([[8,5],[10,9],[8,11.4],[6.2,9]],R.gold[3]);g.r(4,4,2,1,CREAM);})
};
const SAME={cider:'tonic',loaf:'bakedfish',starlight:'spark_tide',white_apple:'moonberry',other_apple:'moonberry',linnet_letter:'page',ticket:'page',postbag:'page',letter_home:'page',clear_glass:'locket',brass_button:'locket',bench_plank:'ironore',bench_bolts:'ironore',coat_oil:'coat_mail',sword_bill:'sword_iron',sword_tine:'sword_ember'};
function icon(ctx,id,px,py){if(!I[id])id=SAME[id];if(I[id])blit(ctx,'i'+id,()=>{const g=new G(16,16,0,0);I[id](g);return g;},px,py);}

function init(){ // warm the frames that would otherwise bake during the first seconds of play
  const x=document.createElement('canvas').getContext('2d');
  for(const id in A)for(const d of['down','up','left','right'])for(let f=0;f<5;f++)actor(x,id,d,f,0,0);
  for(const id in I)icon(x,id,0,0);
}
return{init,actor,foe,hero,portrait,icon};
})();
