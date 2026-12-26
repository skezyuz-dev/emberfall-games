// Orchard region art and the small pixel-painting kit behind it. ORCH.* is free for any chapter to use.
// Pix = paint per pixel once, bake() to a canvas; ground(spec) returns an AREAS paint(); everything else draws at feet x,y or top left.
const ORCH=(()=>{
/* ---------- kit ---------- */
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
const pix=(k,w,h,fn)=>memo('w_'+k,()=>{const p=new Pix(w,h);fn(p);return p}),spr=(k,w,h,fn)=>memo('s_'+k,()=>{const p=new Pix(w,h);fn(p);return p.bake()});
const T=t=>t/8*TAU,fr=(t,n,loops=1)=>floor(mod(t/8*n*loops,n)); // loop helpers: every place runs 8 s
// lit() is slow per frame, so the light map is baked once and multiplied in
const lamp=(g,k,amb,lights)=>{const c=memo('l_'+k,()=>layer(W,H,q=>{rect(q,0,0,W,H,'#ffffff');lit(q,amb,lights)}));g.globalCompositeOperation='multiply';g.drawImage(c,0,0);g.globalCompositeOperation='source-over'};
// drifting fog bank, repeats every `per` px
const fog=(g,k,t,y,h,c,o={})=>{const per=o.per||120,s=spr('fog'+k,W+per,h,p=>p.fill((x,j)=>{const e=min(j,h-1-j)/h*2,v=NP(x,j*2.2,40,per,o.seed||3)*.7+NP(x,j*2,10,per,9)*.3;return v*min(1,e*1.7)>(o.th||.42)+(bay(x,j)-.5)*.2?c:-1}));put(g,s,-mod(t/8*per*(o.v||1),per),y,{a:o.a||.25})};
// sample a smooth curve through points; near(x,y) -> [distance, length along, side]
const curve=pts=>{const q=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<14;k++){const u=k/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*u+(2*a[n]-5*b[n]+4*c[n]-d[n])*u*u+(3*b[n]-a[n]-3*c[n]+d[n])*u*u*u);q.push([f(0),f(1)])}}q.push(pts[pts.length-1]);let s=0;q.forEach((p,i)=>{if(i)s+=hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]);p[2]=s});return q};
const near=(q,x,y)=>{let b=1e9,s=0,sd=0;for(let i=0;i<q.length-1;i++){const[ax,ay,as]=q[i],[bx,by,bs]=q[i+1],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,u=clamp(((x-ax)*dx+(y-ay)*dy)/l),d=hypot(x-ax-dx*u,y-ay-dy*u);if(d<b){b=d;s=as+(bs-as)*u;sd=(x-ax)*dy-(y-ay)*dx>0?1:-1}}return[b,s,sd]};
// soft banded halo and flat contact shadow
const halo=(g,x,y,r,c,a=.5)=>{r=round(r);const k=memo('hl'+r+c,()=>{const z=mk(r*2,r*2),q=ctx(z),m=q.createImageData(r*2,r*2),C=hex(c);for(let j=0,i=0;j<r*2;j++)for(let n=0;n<r*2;n++,i+=4){const d=1-hypot(n+.5-r,j+.5-r)/r;if(d>0){m.data[i]=C[0];m.data[i+1]=C[1];m.data[i+2]=C[2];m.data[i+3]=floor(d*d*9+bay(n,j)*.8)/9*255}}q.putImageData(m,0,0);return z});g.globalCompositeOperation='screen';put(g,k,x-r,y-r,{a});g.globalCompositeOperation='source-over'};
const foot=(g,x,y,rx,ry,c='#0f0b2a',a=.5)=>{const o=g.globalAlpha;g.globalAlpha=a*.6;disc(g,x,y,rx,ry,c);g.globalAlpha=a;disc(g,x,y,rx*.72,ry*.7,c);g.globalAlpha=o};
const beams=(g,t,list,c)=>{g.globalCompositeOperation='screen';const o=g.globalAlpha;for(const[x,w,k,dx=-100,y1=236]of list)for(let i=0;i<3;i++){g.globalAlpha=(k+.02*sin(T(t)+x))*(i?1:.8);const m=w*i*.17;poly(g,[[x+m,0],[x+w-m,0],[x+w*1.25-m+dx,y1-i*3],[x-m*-1+dx,y1-i*3]],c)}g.globalAlpha=o;g.globalCompositeOperation='source-over'};

/* ---------- 1. MOTH ORCHARD ---------- */
const O={gr:rp('17143a 201d4b 2b2a5c 37406b 48607a 658a7f 94b58c cfe0a8'),silk:rp('262148 3a3866 56628a 7b9aa3 a5c9b6 d2ead0 f8fdec'),lil:rp('2a1d48 45326c 6a5192 987eb4 c3accf e6d6e6 fdf6f4'),bark:rp('231a3e 3d3158 5f5278 8a7f9c b9b0be e4ddd9 fbf6ea'),stone:rp('1b1838 2d2b52 454a72 677293 94a3b0 c7d3c9'),path:rp('33305e 454272 5b5987 77769b 9896ae bcb9c4'),glow:rp('3f5a5c 7da27c bfdc94 ecf6b8 fffff0')};
// weeping silk crown: hanging tufts, upper ones over lower ones
const silk=(p,blobs,R,seed,sway)=>blobs.forEach(([cx,cy,rx,ry],n)=>{p.e(cx,cy+1,rx-1,ry-1,R[1]);const st=[];for(let y=cy-ry;y<cy+ry;y+=3)for(let x=cx-rx;x<cx+rx;x+=2.6){const s=hash(x*3,y*3,seed+n),u=(x+(s-.5)*2-cx)/rx,v=(y+(hash(x*5,y,seed)-.5)*3-cy)/ry;if(u*u+v*v<1)st.push([u,v,s])}
 st.sort((a,b)=>a[1]-b[1]).reverse();for(const[u,v,s]of st){const x=cx+u*rx,y=cy+v*ry,i=4.1-u*1.1-v*2+(s-.5)*1.7,L=4+s*4+max(0,v)*7;for(let j=0;j<L;j++){const X=x+sway(y+j)+(u*j*.18),k=i+(j<1?.9:0)-j/L*1.9;p.set(X,y+j,at(R,max(k,.6)));if(j<L-1&&j)p.set(X+1,y+j,at(R,max(k-.9,.5)))}}});
const treePaint=(p,seed,R,big)=>{const s=big,sw=()=>0,X=65;
 const tr=q=>{for(let j=0;j<62*s;j++){const u=j/(62*s),w=(5+max(0,u-.72)*26+max(0,.25-u)*8)*s,c=X+sin(u*4.2+seed)*5*s;for(let x=Math.ceil(c-w);x<c+w;x++){const v=(x-c)/w,g=N(x*2.4+j*.7,j*.55,5,seed);q.set(x,132-62*s+j,at(O.bark,3.5-v*1.7+(g-.5)*3.6-(u<.28?1.8:0)))}}
  for(const[a,b]of[[-1,.9],[1,.7]])for(let i=0;i<26*s;i++)q.r(X+a*i*.9+sin(seed)*4,132-(34+i*b)*s,4-i*.09,3,at(O.bark,2.2-a*.6));for(const[a,l]of[[-1,15],[1,17],[-.4,9]])for(let i=0;i<l*s;i++)q.r(X+a*(6*s+i),130+i*.22,3,2,at(O.bark,i<3?3:2.4-a))};
 p.part(tr,0x1c1534);const B=[[X-26,46,24,18],[X+27,48,23,17],[X-2,56,26,15],[X-15,30,24,18],[X+16,31,23,17],[X+1,20,22,14]].map(b=>[X+(b[0]-X)*s,132+(b[1]-132)*s,b[2]*s,b[3]*s]);
 p.part(q=>silk(q,B,R,seed,sw),0x1d1840);
 for(let i=0;i<22*s;i++){const h=hash(i,1,seed),x=X+(h-.5)*92*s,y=132-(88-abs(h-.5)*22-hash(i,3,seed)*12)*s+18*s,L=(8+hash(i,2,seed)*22)*s;for(let j=0;j<L;j++)if((j+i)%7<6)p.set(x+sw(y+j)*(1+j/L),y+j,at(R,4.6-j/L*2.4))}
};
const cocoon=()=>spr('cocoon',13,20,p=>p.part(q=>{q.e(6,10,4,7,(u,v,x,y)=>{const w=mod(y+floor(x*.6),4)===0;return at(O.glow,3.6-hypot(u,v*.8)*1.7-(w?1.2:0)-(u>.4?.5:0))}).r(5,2,2,2,O.bark[3]).l(6,17,6,18,O.glow[1])},0x2b2f4e));
const fern=(k,seed,R,n=9,L=15)=>spr('fern'+k,L*2+8,L+10,p=>p.part(q=>{for(let i=0;i<n;i++){const a=-PI/2+((i*7%n)/(n-1)-.5)*2.7;let x=L+4,y=L+6,d=a;const len=L*(.75+hash(i,1,seed)*.4);for(let j=0;j<len;j++){d+=(a>-PI/2?1:-1)*j*2.6/len/len;x+=cos(d);y+=sin(d);const w=min(3.2,(len-j)*.42);if(j>2&&j%2===0)for(let m=1;m<=w;m++){q.set(x+cos(d+1.9)*m,y+sin(d+1.9)*m,at(R,3-m*.4));q.set(x+cos(d-1.9)*m,y+sin(d-1.9)*m,at(R,4-m*.3))}q.set(x,y,at(R,3.4+j/len*1.6))}}},R[0]));
const MOTH=[['.a...a.','aba.aba','abbcbba','.abcba.','..ac...'],['..a.a..','.abaab.','.abcba.','..bcb..','...c...'],['...a...','..aba..','..bcb..','..bcb..','...c...']];
const moth=(i,c='w')=>memo('moth'+i+c,()=>fromRows(MOTH[i],c==='w'?{a:'#fdf8ee',b:'#c9cfe0',c:'#6a5c86'}:{a:'#d6efb6',b:'#8fc0a0',c:'#4a5a7a'}));
const bigMoth=f=>spr('bigmoth'+f,46,40,p=>p.part(q=>{const k=[1,.72,.4,.72][f];for(const s of[-1,1]){const X=(x)=>23+s*x*k;for(let y=0;y<30;y++)for(let x=0;x<20;x++){const up=((x-9)/10)**2+((y-9-x*-.25-1)/7.5)**2,lo=((x-6)/6.5)**2+((y-20)/7.5)**2,tail=x>4&&x<8&&y>24&&y<30+x*.1;if(up<1||lo<1||tail){const e1=hypot(x-10,y-9),e2=hypot(x-6,y-20),ring=e1<2||e2<1.6?0:e1<3.6||e2<3?1:up<1&&up>.72||lo<1&&lo>.7&&up>1?6:x%4===0?3:4.6-y*.05;q.set(X(x+1),y+4,ring===0?0x4a3a74:ring===1?0xfff3b5:at(O.silk,ring))}}}q.r(21,9,4,16,(i,j)=>at(O.lil,j%3?5-i:3)).l(22,9,17,2,O.lil[5]).l(23,9,28,2,O.lil[5])},0x2b2f4e));
const shrine=()=>spr('shrine',120,118,p=>{p.part(q=>{ // stepped plinth
  for(let s=0;s<3;s++){const w=100-s*20,y=98-s*8,X=60-w/2;q.r(X,y-5,w,5,(i,j,x)=>pk(O.stone,4.1+N(x,j*3,9,s)*1.4-i/w*.9,x,j)).r(X,y,w,7,(i,j,x)=>{const b=mod(i+s*7,17);return j===6||b===0?O.stone[0]:at(O.stone,2.7-i/w*1.1+N(x,j,5,3)*1.2-(j>4?1:0)+(b===1?.8:0))})}
  // two carved wings make the arch
  for(const s of[-1,1])for(let y=0;y<78;y++)for(let x=0;x<52;x++){const up=((x-24)/26)**2+((y-34+x*.42)/20)**2,lo=((x-17)/17)**2+((y-57)/20)**2;if((up<1||lo<1)&&!(x<8&&y>40)){const f=up<1?up:lo,ve=abs(mod(atan2(y-46,x+4)*11,1)-.5)>.38,eye=up<1?hypot(x-29,(y-21)*1.1):hypot(x-18,y-58);let v=3.4-s*.7+(N(x,y,7,s+5)-.5)*1.6-(ve?1.3:0)+(f>.86?1.2:0)-(y/78);let c=at(O.stone,v);if(eye<3)c=0x1b1838;else if(eye<5)c=0xbfdc94;else if(eye<6.4)c=O.stone[1];if(f<.95&&N(x,y,9,12)>.68&&y>22)c=at(O.gr,4+N(x,y,3,2)*2.5);q.set(60+s*(x+1)-(s<0?1:0),y,c)}}
  // body: hooded niche with a lit cocoon
  q.r(50,34,20,42,(i,j,x)=>at(O.stone,3.8-i*.12+N(x,j,4,8)*1.4-(j%9===8?1.6:0))).e(60,35,10,9,(u,v,x,y)=>at(O.stone,4-u-v+N(x,y,4,1)-.4)).r(54,44,12,26,O.stone[0]).e(60,45,6,6,O.stone[0]);q.l(57,27,46,12,O.stone[4],2).l(62,27,73,12,O.stone[3],2)},0x15112c);
 for(const[x,y,h]of[[22,88,7],[27,90,5],[93,88,8],[88,90,5],[38,80,6],[82,80,5]]){p.part(q=>q.r(x,y-h,3,h,(i)=>at(O.lil,5-i)),0x2a1d48);p.r(x+1,y-h-3,1,3,0xfff3b5)}
});
const reel=()=>spr('reel',48,46,p=>p.part(q=>{q.r(5,12,3,32,(i,j)=>at(O.bark,3.6-i*.9)).r(40,12,3,32,(i,j)=>at(O.bark,3-i*.9)).r(2,42,9,3,O.bark[2]).r(37,42,9,3,O.bark[1]).r(4,35,40,2,(i,j)=>O.bark[2-j]);q.r(3,20,42,3,(i,j)=>at(O.bark,4-j));for(const x of[11,34])q.e(x+1,21,3,13,(u)=>at(O.bark,3.4-u));q.e(23,21,12,10,(u,v,x,y)=>at(O.silk,4.4-v*2.2-(mod(x+floor(y*.25),3)===0?1:0)))},0x17112e));
const basket=()=>spr('basket',28,22,p=>p.part(q=>{for(const[x,y]of[[7,8],[13,6],[19,8],[10,10],[17,10]])q.e(x,y,4,3,(u,v)=>at(O.silk,4.7-u-v*1.4));q.r(3,10,21,10,(i,j)=>j<2?at(O.bark,5-j*2):at(O.bark,2.2+(((i>>1)+(j>>1))%2)*1.3-i*.05))},0x17112e));
const shroom=()=>spr('shroom',18,16,p=>p.part(q=>{for(const[x,y,r]of[[6,6,5],[13,9,3]]){q.r(x-1,y,2,14-y,O.lil[5]);q.e(x,y,r,r*.7,(u,v)=>v>.3?O.glow[1]:at(O.glow,3-u-v*1.2))}},0x17213e));
const oF=rp('171840 2c3a63 446682 6b9a94 9fcba2 dcf0bc'),oL=rp('211745 3d2f69 624f90 8f79b0 c0a5cc ecd8e6');
/* ---------- a tree is one sprite; the sway shifts whole rows, so any number of trees costs nothing to keep moving ---------- */
const treeSpr=(k,seed,R,big)=>spr('tree1'+k+seed+big+(R===O.lil),130,140,p=>treePaint(p,seed,R,big));
const TREES=[['a',0,.62,0],['b',1,.62,1],['c',0,.72,0],['a',1,.8,1],['b',0,1,0],['c',1,1.05,1],['d',5,.9,0],['d',7,1,1]];
const drawTree=(g,i,x,y,t)=>{const[k,s,b,l]=TREES[i%TREES.length],c=treeSpr(k,s*3+k.charCodeAt(0),l?O.lil:O.silk,b);foot(g,x+6,y,34*b,8*b);g.drawImage(c,0,84,130,56,x-65,y-48,130,56);for(let j=0;j<84;j+=7){const o=round(sin(t*.9+x*.05+j*.05)*clamp((j-12)/60)*2.3);g.drawImage(c,0,j,130,7,x-65+o,y-132+j,130,7)}};
const bush=i=>spr('bush'+i,56,50,p=>p.part(q=>silk(q,[[16,26,13,11],[38,27,14,11],[27,18,15,12]],i%2?O.lil:O.silk,i*7,()=>0),0x1d1840));
/* ---------- ground: spec {paths:[{c:curve,w}],streams:[{c,w}],drifts:[[x,y,r]],clear:[[x,y,rx,ry]],top} painted in world coordinates ---------- */
const cut=(c,x0,y0,w,h,pad)=>{const o=[];for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1];if(max(a[0],b[0])>x0-pad&&min(a[0],b[0])<x0+w+pad&&max(a[1],b[1])>y0-pad&&min(a[1],b[1])<y0+h+pad)o.push(a,b)}return o};
const nearC=(q,x,y)=>{let b=1e9,s=0,sd=0;for(let i=0;i<q.length;i+=2){const a=q[i],c=q[i+1],dx=c[0]-a[0],dy=c[1]-a[1],l=dx*dx+dy*dy||1,u=clamp(((x-a[0])*dx+(y-a[1])*dy)/l),ex=x-a[0]-dx*u,ey=y-a[1]-dy*u,d=ex*ex+ey*ey;if(d<b){b=d;s=a[2]+(c[2]-a[2])*u;sd=ex*dy-ey*dx>0?1:-1}}return[sqrt(b),s,sd]};
const streamW=(w,s,sd)=>w+N(s,sd*7,20,11)*7;
const ground=spec=>(g,x0,y0,w,h)=>{const p=new Pix(w,h),X=x=>x-x0,Y=y=>y-y0,ps=(spec.paths||[]).map(q=>({...q,k:cut(q.c,x0,y0,w,h,60)})).filter(q=>q.k.length),st=(spec.streams||[]).map(q=>({...q,k:cut(q.c,x0,y0,w,h,60)})).filter(q=>q.k.length);
 p.fill((i,j)=>{const x=i+x0,y=j+y0;return pk(O.gr,1.6+N(x,y,46,1)*1.7+N(x,y,13,2)*.8,x,y)});
 for(let cy=floor(y0/5);cy<(y0+h)/5;cy++)for(let cx=floor(x0/7);cx<(x0+w)/7;cx++){const h3=hash(cx,cy,5),x=cx*7+floor(hash(cx,cy,1)*7),y=cy*5+floor(hash(cx,cy,2)*5);if(N(x,y,30,8)+h3*.5<.55)continue;const b=N(x,y,46,1)>.5?1:0,i=X(x),j=Y(y);p.set(i,j,at(O.gr,4+b)).set(i,j+1,O.gr[3+b]).set(i+1,j+1,O.gr[1]);if(h3>.5)p.set(i+2,j,O.gr[4+b]).set(i+2,j+1,O.gr[3]).set(i+1,j-1,O.gr[4+b]);if(h3>.95)p.set(i,j-1,0xf2ecd8).set(i+1,j-1,0xb9a6d6)}
 for(const[cx,cy,rx,ry]of spec.clear||[])for(let j=max(0,Y(cy-ry));j<min(h,Y(cy+ry));j++)for(let i=max(0,X(cx-rx));i<min(w,X(cx+rx));i++){const x=i+x0,y=j+y0,d=hypot((x-cx)/rx,(y-cy)/ry)+(N(x,y,14,4)-.5)*.3;if(d<.95&&(d<.86||bay(x,y)>.45))p.set(i,j,pk(O.path,2.3+N(x,y*1.8,18,6)*1.9+(hash(floor(x/3),floor(y/2),7)-.5)*.7-(d>.84?1:0),x,y))}
 for(const q of ps)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i+x0,y=j+y0,[d,s,sd]=nearC(q.k,x,y),W2=(q.w||17)+N(s,sd*9,14,4)*9;if(d<W2){const e=W2-d;if(e>2||bay(x,y)>.45)p.set(i,j,pk(O.path,2.4+N(x,y*1.8,18,6)*1.8+(hash(floor(x/3),floor(y/2),7)-.5)*.7-(e<3?1.2:0),x,y))}}
 for(const[cx,cy,rx]of spec.drifts||[])if(cx+rx>x0&&cx-rx<x0+w&&cy+rx>y0&&cy-rx<y0+h)for(let i=0;i<rx*9;i++){const a=hash(i,cx,1)*TAU,r=sqrt(hash(i,cx,2)),x=X(cx+cos(a)*rx*r),y=Y(cy+sin(a)*rx*.36*r);p.l(x,y,x+3+hash(i,cx,3)*5,y+(hash(i,cx,4)-.5)*3,at(O.silk,2.2+hash(i,cx,5)*2.4-r))}
 for(const q of st)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i+x0,y=j+y0,[d,s,sd]=nearC(q.k,x,y),W2=streamW(q.w,s,sd);if(d<W2+4){if(d>W2)p.set(i,j,d>W2+1?at(O.gr,5.2):O.gr[0]);else{const o=d*sd,b=floor(o/1.6+sin(s*.045)*1.6),k=mod(s/36+hash(b,1,3),1);let v=2.5+(1-d/W2)*1.4+hash(b,5,2)*1.1;if(k<.3)v+=1;if(k>.8)v-=1.2;if(d>W2-2)v=1.4;p.set(i,j,at(b%5===0?O.lil:O.silk,v))}}}
 if(spec.weave)spec.weave(p,x0,y0);
 g.drawImage(p.bake(),x0,y0);
 // the far rows of the orchard close the top edge
 if(y0===0&&spec.top!==0)for(let r=0;r<2;r++)for(let i=floor(x0/62)-1;i<(x0+w)/62+1;i++)g.drawImage(backTree(((i+r)%2+2)%2),i*62-40+r*30,r*18-22)};
const backTree=i=>spr('back1'+i,80,86,p=>{p.part(q=>{q.r(37,40,6,36,(m,j)=>at(O.bark,2.4-m*.25)).r(34,73,12,3,O.bark[1]);silk(q,[[28,34,17,12],[53,35,17,12],[40,24,20,13]],i?O.silk:O.lil,i*9+3,()=>0)},0x1d1840);p.each((c,x,y)=>mix(c,0x3b3f78,.5))});
// moving silk: bright dashes carried down the stream
const flow=(g,q,cx,cy,t)=>{const c=q.c,L=c[c.length-1][2],at2=s=>{let a=0,b=c.length-1;while(b-a>1){const m=a+b>>1;c[m][2]<s?a=m:b=m}const p=c[a],r=c[b],u=(s-p[2])/(r[2]-p[2]||1),l=hypot(r[0]-p[0],r[1]-p[1])||1;return[lerp(p[0],r[0],u),lerp(p[1],r[1],u),-(r[1]-p[1])/l,(r[0]-p[0])/l]};
 const n=floor(L*q.w/44);for(let i=0;i<n;i++){const s=mod(hash(i,1,77)*L+t*(26+hash(i,2,77)*22),L-14),d=(hash(i,3,77)-.5)*2*(q.w-3),a=at2(s);if(a[0]-cx<-40||a[0]-cx>W+40||a[1]-cy<-40||a[1]-cy>H+40)continue;const k=at2(s+6+hash(i,4,77)*7);line(g,a[0]+a[2]*d-cx,a[1]+a[3]*d-cy,k[0]+k[2]*d-cx,k[1]+k[3]*d-cy,css(i%4?O.silk[6]:i%8?O.lil[5]:O.silk[2]))}};
/* ---------- props ---------- */
const SH='#0f0b2a',st=(k,w,h,fn,o)=>spr('or_'+k,w,h,p=>p.part(fn,o===undefined?0x17112e:o));
// a silk house: woven dome on a branch frame. v picks colour and shape
const house=(v,w=104)=>spr('house'+v+w,w+20,112,p=>{const R=[O.silk,O.lil,rp('2b2436 574a58 8c7a78 bfa893 e6d2b0 f8ecd0 fffaf0')][v%3],X=(w+20)/2,hw=w/2;
 p.part(q=>{q.r(X+hw*.45,8,9,26,(i,j)=>j%5===0||(i+floor(j/5)*3)%5===0?O.stone[1]:at(O.stone,4-i*.25)).r(X+hw*.45-1,6,11,3,O.stone[5])},0x17112e);
 p.part(q=>{for(let y=14;y<104;y++){const u=(y-14)/90,ww=hw*min(1,.16+sqrt(1-(1-min(1,u*1.12))**2)*.9)-(u>.9?(u-.9)*30:0)+sin(y*.7+v)*.8;for(let x=Math.ceil(X-ww);x<X+ww;x++){const s=(x-X)/ww,band=mod(y+s*s*9+sin(x*.13+v)*2,8);let c=at(R,4.6-u*1.5-s*1.3-(band<1.4?1.7:band<2.6?-.5:0)+(N(x,y*2,5,v)-.5)*1.5);q.set(x,y,c)}}},0x1d1840);
 // ribs of bent branch show through
 for(const s of[-.62,.62])for(let y=26;y<100;y++){const u=(y-14)/90,x=X+s*hw*sqrt(1-(1-min(1,u*1.1))**2);p.set(x,y,O.bark[2]).set(x+1,y,O.bark[4])}
 p.part(q=>{const dx=X-(v%2?26:-6);q.e(dx,80,12,15,(a,b)=>hypot(a,b)>.8?at(O.bark,4.4-a-b):at(O.bark,2.2-a*.6+((a*12+60|0)%4===0?-1:0))).r(dx-12,80,24,25,(i,j)=>i<2||i>21?at(O.bark,i<2?5:3):i%6===0?O.bark[0]:at(O.bark,2.6-i*.04+N(i*2,j,4,v)*.8)).r(dx+6,88,2,3,O.glow[3]).r(dx-14,104,28,3,(i,j)=>O.stone[4-j]);
  const wx=X+(v%2?16:-26);q.e(wx,70,9,9,(a,b,x,y)=>{const r=hypot(a,b);return r>.78?at(O.bark,4.6-a-b):abs(x-wx)<1||abs(y-70)<1?O.bark[1]:at(O.glow,3.9-r*1.4)})},0x17112e);
 p.r(X+(v%2?4:-38),86,24,7,(i,j)=>i<1||j<1||i>22||j>5?O.bark[1]:at(O.lil,5-(j>3?1:0)));for(let i=0;i<4;i++)p.r(X+(v%2?7:-35)+i*5,89,3,1,O.lil[1]);
 for(let i=0;i<14;i++){const x=X-hw*.7+i*hw*.1,L=4+hash(i,v,4)*10,y=30+abs(i-7)*4;for(let j=0;j<L;j++)p.set(x,y+j,at(R,5.6-j/L*2.4))}
});
const lampPost=on=>st('lampp'+on,22,58,q=>{q.r(10,18,3,36,(i,j)=>at(O.bark,4.4-i*1.2-(j%9===8?1:0))).r(6,53,11,3,(i,j)=>O.stone[4-j]).l(3,14,19,14,O.bark[4]).r(10,2,3,5,O.bark[3]);q.e(11,13,6.5,9.5,(u,v,x,y)=>{const w=mod(y+floor(x*.6),4)===0;return on?at(O.glow,4.2-hypot(u,v*.8)*1.8-(w?1:0)):at(O.lil,2.8-u-v*.8-(w?1:0))})});
const bloom=k=>st('bloom'+k,46,42,q=>{q.r(22,24,3,15,(i)=>at(O.silk,2.4-i*.6));for(const s of[-1,1])q.poly([[23,36],[23+s*14,28],[23+s*17,33],[23+s*8,38]],(x,y)=>at(O.gr,4.6-(y-28)*.2));const n=7;for(let i=0;i<n;i++){const a=-PI/2+(i-(n-1)/2)*lerp(.14,.5,k/3),L=lerp(14,18,k/3);for(let j=0;j<L;j++){const u=j/L,w=sin(u*PI)*lerp(2.6,4.4,k/3)+.6;q.r(23+cos(a)*j-w/2,25+sin(a)*j,w,1,(m)=>at(O.lil,3+u*2.4-m*.4-(i%2?.8:0)))}}if(k>1)q.e(23,20,4,3.4,(u,v)=>at(O.glow,3.6-u-v))},0x241a48);
// standing spool that lets out a bridge; w = share still wound on
const spool=w=>st('spool'+w,58,62,q=>{q.e(29,52,22,7,(u,v)=>at(O.bark,3-u-v)).e(29,49,22,7,(u,v,x,y)=>at(O.bark,4.4-u*.8-v*.8+(N(x*2,y,5,2)-.5))).r(26,8,6,42,(i)=>at(O.bark,4.6-i*.6));const r=7+w*2.6;q.r(29-r,16,r*2,30,(i,j)=>at(O.silk,5.2-i/r*1.6-(mod(j+floor(sin(i/r*1.5)*2),3)===0?1.4:0))).e(29,46,r,r*.32,(u,v,x)=>at(O.silk,4-u*1.4)).e(29,14,15,5,(u,v)=>at(O.bark,3.2-v)).e(29,12,15,5,(u,v,x,y)=>at(O.bark,5-u-v+(N(x*2,y,4,6)-.5))).e(29,11,3,2,O.bark[1])});
const ring=()=>spr('or_ring',150,96,p=>{p.e(75,48,70,42,(u,v,x,y)=>{const r=hypot(u,v);return r>.66&&(r<.95&&r>.72||bay(x,y)>.5)?pk(O.path,2.6+N(x,y*2,9,3)*2-(r>.93?1:0),x,y):-1});for(let i=0;i<9;i++){const a=i/9*TAU;p.r(75+cos(a)*58,48+sin(a)*34,3,2,O.path[0]).r(75+cos(a+.12)*63,48+sin(a+.12)*37,3,2,O.path[0])}});
// silk bridge from x0 to x1 at y, k = how much is laid
const bridge=(g,x0,x1,y,k,t)=>{const n=x1-x0,m=floor(n*k),c=spr('or_br'+n,n,44,p=>p.part(q=>{for(let i=2;i<n-2;i++){const s=round(-sin(i/n*PI)*6)+10,pl=i%8;for(let j=0;j<24;j++)q.set(i,s+j,j<2||j>21?at(O.lil,j<2?5:2):pl===0?O.silk[1]:at(O.silk,4.4+(hash(i>>3,2,4)-.5)*1.4+(N(i,j*.5,4,2)-.5)*1.6+(pl===1?.8:0)-j*.03));for(let j=24;j<28;j++)q.set(i,s+j,at(O.silk,1.8-(j-24)*.3))}},0x1d1840));if(m>0)g.drawImage(c,0,0,m,44,x0,y-22,m,44);
 for(const s of[-1,1])for(let i=0;i<m;i+=2){const u=i/n,Y=y+(s<0?-12:11)-sin(u*PI)*6-10+sin(u*PI*3)*1.5+sin(t*2+u*6)*.6;rect(g,x0+i,Y,2,1,css(O.silk[6]));if(i%22<2)rect(g,x0+i,Y,2,11,css(O.lil[4]))}};
const sign=()=>st('sign',44,42,q=>{q.r(20,16,4,24,(i)=>at(O.bark,4-i*.6)).r(3,3,38,20,(i,j)=>i<1||j<1||i>36||j>18?O.bark[1]:at(O.bark,4.6-j*.08+(N(i*.5,j*3,6,2)-.5)*1.4))});
const scrawl=k=>spr('or_scr'+k,44,42,p=>{p.put(pixOf('sign'),0,0);const c=0x3a2440,d=0xb23a5a;if(k==='sling'){for(const[x,y]of[[10,16],[31,9]])p.e(x,y-4,2,2,c).l(x,y-2,x,y+2,c).l(x,y+2,x-2,y+4,c).l(x,y+2,x+2,y+4,c).l(x-3,y,x+3,y-1,c);for(let i=0;i<13;i+=2)p.set(14+i,13-sin(i/13*PI)*6,d);p.l(26,6,27,9,d)}else for(let j=0;j<4;j++){const y=7+j*4;p.l(8,y,34,y,c).l(8,y+1,30-j*3,y-1,c)}});
const pixOf=k=>{const c=k==='sign'?sign():null,q=ctx(c).getImageData(0,0,c.width,c.height).data,p=new Pix(c.width,c.height);for(let i=0;i<p.d.length;i++)if(q[i*4+3])p.d[i]=q[i*4]<<16|q[i*4+1]<<8|q[i*4+2];return p};
const cradle=v=>st('cradle'+v,40,30,q=>{q.poly([[4,12],[36,12],[31,25],[9,25]],(x,y)=>at(O.bark,4.2-(x-4)*.05-((x+y)%6<1?1.4:0)));q.e(20,12,16,5,O.bark[1]).e(20,12,13,4,(u,w)=>at(v%2?O.lil:O.silk,4-w-u*.6)).e(15+v%3,10,5,4,(u,w,x,y)=>at(O.glow,2.6-u-w-(mod(y,3)===0?1:0)));q.l(7,26,3,28,O.bark[3]).l(33,26,37,28,O.bark[3]).l(4,28,36,28,O.bark[2])});
const crate=()=>st('crate',26,24,q=>q.r(2,3,22,19,(i,j)=>i<2||i>19||j<2||j>16?at(O.bark,4.4-j*.08):(i+j)%7===0?O.bark[1]:at(O.bark,3+(j%5===0?-1:0))));
const table=()=>st('table',96,40,q=>{q.e(48,16,45,11,(u,v,x,y)=>at(O.bark,4.6-u*.6-v+(N(x,y*3,8,3)-.5)*1.4)).r(4,17,88,4,(i,j)=>at(O.bark,2.6-j*.5));for(const x of[14,78])q.r(x,20,5,16,(i)=>at(O.bark,3.4-i*.4));for(const[x,y]of[[18,13],[36,11],[58,11],[76,14],[30,20],[66,20]])q.e(x,y,5,2.6,(u,v)=>v<-.2?O.lil[2]:O.lil[5]).e(x,y-1,3.6,1.4,rp('b8742f')[0])});
const bench=()=>st('bench',48,24,q=>{q.r(3,8,42,4,(i,j)=>at(O.bark,5-j)).r(3,12,42,2,O.bark[1]).r(7,13,4,9,O.bark[2]).r(37,13,4,9,O.bark[2])});
// big round door with two faces turned away from each other
// a smaller moth, for landing on heads
const bigMothS=f=>spr('bigmothS'+f,22,20,p=>p.part(q=>{const k=[1,.7,.35,.7][f];for(const s of[-1,1])for(let y=0;y<16;y++)for(let x=0;x<10;x++){const up=((x-4.5)/5)**2+((y-5+x*.2)/4)**2,lo=((x-3)/3.4)**2+((y-11)/4)**2;if(up<1||lo<1){const e=hypot(x-5,y-5);q.set(11+s*(x+1)*k,y+2,e<1.2?0x4a3a74:e<2.3?0xfff3b5:at(O.silk,up<1&&up>.66?6:4.6-y*.09))}}q.r(10,5,3,8,(i,j)=>at(O.lil,j%3?5-i:3)).l(10,5,7,1,O.lil[5]).l(12,5,15,1,O.lil[5])},0x2b2f4e));
const door=o=>spr('or_door'+o,92,96,p=>{p.part(q=>{for(let y=0;y<92;y++)for(let x=0;x<88;x++){const r=y<46?hypot(x-44,y-46):abs(x-44);if(r<44)q.set(x+2,y+2,r>36?at(O.stone,4.4-(x-44)/44-(mod(y<46?atan2(y-46,x-44)*8:y/9,1)<.12?2:0)+N(x,y,5,2)-.5):o?0x0d0a22:at(O.bark,3.2-(x-44)/50+(N(x*2,y*.4,6,4)-.5)*1.6-(abs(x-44)<1?2.4:0)))}},0x14102c);
 if(!o)for(const s of[-1,1]){const X=46+s*17;for(let y=-16;y<17;y++)for(let x=-12;x<13;x++){const u=x*s,e=hypot(x/11,y/15);const nose=u>8&&u<13&&y>-2&&y<4-(u-8)*.2;if(e<1||nose)p.set(X+x,46+y,at(O.stone,4.3-u*.05-y*.05-(e>.86?1.4:0)-(abs(y+3)<1&&u>1&&u<7?3:0)-(abs(y-8)<1&&u>2&&u<8?2.4:0)))}}});
const plate=on=>st('plate'+on,34,16,q=>q.e(17,8,15,6,(u,v)=>hypot(u,v)>.8?at(O.stone,4-v):hypot(u,v)>.62?(on?O.glow[3]:O.stone[1]):at(O.stone,3.4-v)));
const tag=()=>st('tag',16,11,q=>{q.r(1,2,13,7,(i,j)=>at(O.lil,5.4-j*.2)).r(3,4,8,1,O.lil[1]).r(3,6,5,1,O.lil[1]).set(13,5,O.lil[0])});
const swarm=(g,x,y,n,t,s=0,r=20)=>{for(let i=0;i<n;i++){const a=t*(1.1+hash(i,s,3)*1.3)*(i%2?1:-1)+i*2.4,q=r*(.35+.65*hash(i,s,5));put(g,moth([0,1,2,1][mod(floor(t*11)+i,4)],i%5?'w':'g'),x+cos(a)*q-3,y-12+sin(a*1.3+i)*q*.62-3)}};
const loose=(g,cx,cy,t,n=22)=>{for(let i=0;i<n;i++){const x=mod(hash(i,2,31)*W+sin(t*.8+i)*34-cx*.9+t*(i%3-1)*5,W+16)-8,y=mod(hash(i,1,31)*H+cos(t*.7+i*1.3)*18-cy*.9,H+16)-8;put(g,moth([0,1,2,1][mod(floor(t*10)+i,4)],i%4?'w':'g'),x,y,{a:i%3?1:.7})}};
const veil=(g,t)=>{fog(g,'o1',mod(t,80)*.35%8,20,56,0x8d9ad0,{a:.2,th:.38});fog(g,'o2',mod(t,80)*.3%8,150,110,0xb9c6e4,{a:.13,th:.47,seed:8,v:-1})};
return{O,Pix,rp,mix,css,mod,at,pk,N,NP,curve,nearC,spr,put,halo,foot,beams,fog,silk,streamW,ground,flow,drawTree,TREES,bush,house,lampPost,bloom,spool,ring,bridge,sign,scrawl,cradle,crate,table,bench,door,plate,tag,swarm,loose,veil,cocoon,fern,oF,oL,moth,bigMoth,bigMothS,shrine,reel,basket,shroom}})();
