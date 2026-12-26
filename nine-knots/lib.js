'use strict';
// Shared pixel kit for the drafts. Everything draws whole pixels into a 480x270 canvas.
const W=480,H=270,TAU=Math.PI*2,{sin,cos,floor,round,abs,min,max,hypot,atan2,sqrt,PI}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>(t=clamp(t),t*t*(3-2*t)),seg=(t,a,b)=>clamp((t-a)/(b-a));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y,s=0)=>{const a=floor(x),b=floor(y),u=ease(x-a),v=ease(y-b);return lerp(lerp(hash(a,b,s),hash(a+1,b,s),u),lerp(hash(a,b+1,s),hash(a+1,b+1,s),u),v)};
// Palette ramps, dark -> light. Hue shifts: shadows go blue-violet, lights go warm. RED is reserved for the thread and Rowan's coat lining.
const P={ink:'#140f1f',night:['#0d1026','#151b3d','#1f2a57','#2d4175','#456292','#6f8fb5','#a9c4d6'],teal:['#0c2430','#12404a','#1b6065','#2b8880','#55b39a','#9bd9b8'],
 wood:['#23141f','#3c2229','#5a3432','#7d4c3c','#a36a48','#c98f5c','#e8bd85'],stone:['#1c1a30','#2e2d48','#474a68','#686f8c','#929bb0','#c2c8cf'],moss:['#13232a','#1f3b35','#335a3c','#557d42','#86a350','#bfca70'],
 rust:['#35152a','#5b1f33','#8c3238','#bd5140','#e0804f','#f3b577'],gold:['#4a2532','#7d4431','#b8742f','#e6a93a','#f9d667','#fff3b5'],cream:['#6b5566','#9a7f82','#c9ab9b','#ecd6b8','#fbf1da'],
 plum:['#1d1030','#341a4d','#54296b','#7d4089','#ad66a4','#dc9dc0'],red:['#4d0a24','#8a1030','#cf1f3d','#ff4450','#ff8a7a','#ffd3bd'],fog:['#2b3150','#47517a','#6e7ba3','#9ca9c6','#cbd5e2','#eef2f0']};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},ctx=c=>c.getContext('2d',{willReadFrequently:true});
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))},px=(g,x,y,c)=>rect(g,x,y,1,1,c);
const disc=(g,cx,cy,rx,ry,c)=>{g.fillStyle=c;cx=round(cx);cy=round(cy);for(let y=-round(ry);y<ry;y++){const k=1-((y+.5)/ry)**2;if(k>0){const w=round(rx*sqrt(k));g.fillRect(cx-w,cy+y,w*2,1)}}};
const poly=(g,pts,c)=>{g.fillStyle=c;const ys=pts.map(p=>p[1]),a=floor(min(...ys)),b=Math.ceil(max(...ys));for(let y=a;y<b;y++){const xs=[],v=y+.5;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];if((p[1]<=v)!==(q[1]<=v))xs.push(p[0]+(v-p[1])*(q[0]-p[0])/(q[1]-p[1]))});xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const l=round(xs[i]);g.fillRect(l,y,max(1,round(xs[i+1])-l),1)}}};
const line=(g,x0,y0,x1,y1,c,w=1)=>{g.fillStyle=c;const n=max(abs(x1-x0),abs(y1-y0),1);for(let i=0;i<=n;i++)g.fillRect(round(x0+(x1-x0)*i/n),round(y0+(y1-y0)*i/n),w,w)};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>(BAY[(y&3)*4+(x&3)]+.5)/16;
// dither(c,k): fill pattern with coverage k 0..1
const _dz={};const dither=(c,k)=>{k=round(clamp(k)*16);const id=c+k;if(!_dz[id]){const t=mk(4,4),q=ctx(t);q.fillStyle=c;BAY.forEach((b,i)=>b<k&&q.fillRect(i%4,i>>2,1,1));_dz[id]=q.createPattern(t,'repeat')}return _dz[id]};
const grad=(g,x,y,w,h,cs)=>{for(let i=0;i<h;i++){const p=i/h*(cs.length-1),k=floor(p);rect(g,x,y+i,w,1,cs[k]);rect(g,x,y+i,w,1,dither(cs[k+1]||cs[k],p-k))}};
// layer(w,h,draw,outline?): offscreen sprite; outline = 1px colour ring. Cache the result yourself with memo().
const layer=(w,h,fn,out)=>{const c=mk(w,h),g=ctx(c);fn(g);if(out){const q=g.getImageData(0,0,w,h).data,s=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&q[(y*w+x)*4+3]>0,r=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!s(x,y)&&(s(x-1,y)||s(x+1,y)||s(x,y-1)||s(x,y+1)))r.push([x,y]);r.forEach(p=>px(g,p[0],p[1],out))}return c};
const _m={},memo=(k,f)=>_m[k]||(_m[k]=f());
const put=(g,c,x,y,o={})=>{g.imageSmoothingEnabled=false;const a=g.globalAlpha;if(o.a!==undefined)g.globalAlpha=a*o.a;x=round(x);y=round(y);if(o.flip){g.save();g.translate(x+c.width,y);g.scale(-1,1);g.drawImage(c,0,0);g.restore()}else g.drawImage(c,x,y);g.globalAlpha=a};
const fromRows=(rows,pal,out)=>layer(rows[0].length+2,rows.length+2,g=>rows.forEach((r,y)=>[...r].forEach((ch,x)=>pal[ch]&&px(g,x+1,y+1,pal[ch]))),out);
// Lighting. lights: [{x,y,r,c:'#hex',k:strength 0..1.5,sy?:vertical squash}]. Multiplies the frame by ambient + banded, dithered light pools. Call after the world, before glow/HUD.
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
function lit(g,amb,lights){const L=memo('_lm',()=>mk(W,H)),q=ctx(L),A=hex(amb),im=memo('_li',()=>q.createImageData(W,H)),d=im.data,ls=lights.map(l=>({...l,q:hex(l.c),i:1/(l.r*l.r),sy:l.sy||1.3,k:l.k||1}));
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){let r=A[0],G=A[1],b=A[2];for(const l of ls){const dx=x-l.x,dy=(y-l.y)*l.sy,e=(dx*dx+dy*dy)*l.i;if(e<1){let v=(1-e)*(1-e)*l.k*8;v=floor(v+bay(x,y)*.9)/8;r+=l.q[0]*v;G+=l.q[1]*v;b+=l.q[2]*v}}d[i]=r;d[i+1]=G;d[i+2]=b;d[i+3]=255}
 q.putImageData(im,0,0);g.globalCompositeOperation='multiply';g.drawImage(L,0,0);g.globalCompositeOperation='source-over'}
const glow=(g,x,y,r,c,a=.6)=>{const o=g.globalAlpha;g.globalCompositeOperation='screen';g.globalAlpha=o*a;[[1,.15],[.72,.3],[.48,.5],[.26,.8]].forEach(([k,l])=>disc(g,x,y,r*k,r*k,dither(c,l)));g.globalAlpha=o;g.globalCompositeOperation='source-over'};
// The red thread: sagging, softly glowing, always the brightest red on screen. slack 0 = taut.
function thread(g,x0,y0,x1,y1,t,slack=14,o={}){const n=max(8,round(hypot(x1-x0,y1-y0))),p=i=>{const u=i/n,b=4*u*(1-u);return[lerp(x0,x1,u)+sin(u*9+t*2)*b*slack*.08,lerp(y0,y1,u)+b*slack+sin(u*7-t*3)*b*(slack*.12+(o.hum||0)*sin(t*40))]};
 g.globalCompositeOperation='screen';for(let i=0;i<=n;i+=2){const[a,b]=p(i);rect(g,a-2,b-2,5,5,dither(P.red[2],.35))}g.globalCompositeOperation='source-over';for(let i=0;i<=n;i++){const[a,b]=p(i);px(g,a,b+1,P.red[1]);px(g,a,b,(i+floor(t*30))%26<4?P.red[5]:P.red[3])}}
const FONT = ('0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 ' +
  '3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E ' +
  '7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 ' +
  '007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402').split(' ')
  .map(h => [0, 2, 4, 6, 8].map(i => parseInt(h.substr(i, 2), 16)));
const GLYPH = FONT.map((g, i) => { let a = 0, b = 4; if (i === 0) return { a: 0, w: 3, g }; while (a < 4 && !g[a]) a++; while (b > 0 && !g[b]) b--; return { a, w: b - a + 1, g }; });
// the two names as the players chose them. build.js turns the working names in story text into the marks E001 to E005
let NAMED=i=>i?'Wren':'Rowan';const named=s=>{s=String(s);return/[\uE001-\uE007]/.test(s)?s.replace(/[\uE001-\uE007]/g,c=>{const k=c.charCodeAt(0)-0xE001;if(k>4)return NAMED(k-5).slice(0,1).toUpperCase();/* carved initials */const n=NAMED(k===4?1:k&1);return k===4?n.slice(0,Math.ceil(n.length/2)):k>1?n.toUpperCase():n}):s};
const gi=ch=>{const i=ch.charCodeAt(0)-32;return i>=0&&i<95?i:31},textW=(s,k=1)=>{let w=0;for(const c of named(s))w+=(GLYPH[gi(c)].w+1)*k;return w-k};
// text(g,s,x,y,{c,k:scale,al:0|.5|1,ol:outline colour or null})
function text(g,s,x,y,o={}){s=named(s);const k=o.k||1,c=o.c||P.cream[4],ol=o.ol===undefined?P.ink:o.ol;x=round(x-textW(s,k)*(o.al||0));y=round(y);const go=(dx,dy,col)=>{g.fillStyle=col;let X=x+dx;for(const ch of String(s)){const q=GLYPH[gi(ch)];for(let i=0;i<q.w;i++)for(let j=0;j<8;j++)if(q.g[q.a+i]>>j&1)g.fillRect(X+i*k,y+dy+j*k,k,k);X+=(q.w+1)*k}};if(ol)for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[0,2]])go(a*k,b*k,ol);go(0,0,c)}
const DRAFTS={}; // DRAFTS.id = {title, note, dur: loop seconds, draw(g,t)}
