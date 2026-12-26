// RENDER: the picture pipeline. The world is drawn in 2D, then lit, bloomed and graded in WebGL; HUD, dialogue, fog and menus go on a second canvas that no light touches.
// AREA OPTIONS
//   amb:'#hex' ambient light, lights:[{x,y,r,c:'#hex',k,sy,glow:0 = no halo,flick:0 = steady}] (48 nearest to the screen are used)
//   grade:{sat:1.06,con:1.04,tint:'#ffffff',lift:'#000000',vig:.32,bloom:.6} every key optional
//   heroLight:1 how strong the heroes' own lamp is (bright ground: .3)
//   weather:'snow' or {k:'snow',n:1 amount,wind:1,side:1} or a list of them. Kinds: snow rain mist dust moths embers leaves.
//     mist = the Fray, loose threads reaching in: n 0..1.5 how far, side 1 from the right, -1 from the left, 0 both. A script may set G.weather at any time (null = the area's own).
// LITE(x,y,r,c,k) from a draw or MOD.over hook adds one light for this frame only (hits, sparks), world coordinates.
// Saturated red (the thread, danger) shines by itself in any darkness.
var PRESENT,LITE=()=>{};
{const flat=LIGHT,extra=[];LITE=(x,y,r,c,k=1)=>{if(extra.length<24)extra.push({x,y,r,c,k,glow:0,flick:0})};
const mod=(a,n)=>((a%n)+n)%n;
// each kind: [falls under the lights?, draw(g,cx,cy,t,o)]. Everything is a pure function of t, so both players see the same sky
const WX={
 snow:[1,(g,cx,cy,t,o)=>{for(let l=0;l<3;l++){g.fillStyle=[P.fog[3],P.fog[4],P.fog[5]][l];const s=l<2?1:2,p=.75+l*.2;for(let i=0;i<80*o.n;i++){const a=hash(i,l,3),b=hash(i,l,4);g.fillRect(floor(mod(a*W+t*(9+l*7)*o.wind+sin(t*(.6+a)+b*9)*7-cx*p,W)),floor(mod(b*H+t*(16+l*13+a*8)-cy*p,H)),s,s)}}}],
 rain:[1,(g,cx,cy,t,o)=>{for(let l=0;l<2;l++){g.fillStyle=l?P.night[6]:P.night[4];for(let i=0;i<105*o.n;i++){const a=hash(i,l,5),b=hash(i,l,6),x=mod(a*(W+20)+t*46*o.wind-cx,W+20)-10,y=mod(b*(H+16)+t*(250+l*90+a*40)-cy,H+16)-10;for(let j=0;j<3+l;j++)g.fillRect(floor(x+j*.5*o.wind),floor(y+j*2),1,2)}}
   g.fillStyle=P.night[5];for(let i=0;i<14*o.n;i++){const u=t*2.2+hash(i,7),n=floor(u),x=floor(mod(hash(i,n,8)*W-cx,W)),y=floor(mod(hash(i,n,9)*H-cy,H)),k=floor((u-n)*3);g.fillRect(x-k,y,1,1);g.fillRect(x+k,y,1,1);if(!k)g.fillRect(x,y-1,1,1)}}],
 dust:[1,(g,cx,cy,t,o)=>{for(let i=0;i<34*o.n;i++){const a=hash(i,1,11),b=hash(i,2,11);if(sin(t*(.5+a)+b*20)<-.2)continue;g.fillStyle=i%3?P.cream[2]:P.cream[4];g.fillRect(floor(mod(a*W+t*5*o.wind+sin(t*.4+b*8)*12-cx,W)),floor(mod(b*H+sin(t*.3+a*8)*14-t*2-cy,H)),1,1)}}],
 leaves:[1,(g,cx,cy,t,o)=>{const R=o.c||[P.rust[3],P.rust[4],P.gold[2],P.moss[4]];for(let i=0;i<22*o.n;i++){const a=hash(i,1,13),b=hash(i,2,13),w=sin(t*(1.6+a)+b*9),x=floor(mod(a*(W+16)+t*(22+b*16)*o.wind+w*13-cx,W+16)-8),y=floor(mod(b*(H+16)+t*(15+a*13)+abs(w)*5-cy,H+16)-8);g.fillStyle=R[i%R.length];if(w>.4)g.fillRect(x,y,4,2);else if(w>-.4){g.fillRect(x,y,2,2);g.fillRect(x+2,y+1,2,2)}else g.fillRect(x+1,y,2,3)}}],
 moths:[0,(g,cx,cy,t,o)=>{for(let i=0;i<11*o.n;i++){const a=hash(i,1,17),b=hash(i,2,17),x=floor(mod(a*W+sin(t*.5+b*20)*34+sin(t*1.7+a*20)*9+t*4-cx,W)),y=floor(mod(b*H+cos(t*.6+a*20)*22+sin(t*2.3+b*9)*6-cy,H)),up=sin(t*17+i*2)>0;g.fillStyle=P.fog[4];if(up){g.fillRect(x-2,y-2,2,2);g.fillRect(x+1,y-2,2,2)}else{g.fillRect(x-3,y,3,1);g.fillRect(x+1,y,3,1)}g.fillStyle=P.cream[4];g.fillRect(x,y-1,1,2)}}],
 embers:[0,(g,cx,cy,t,o)=>{for(let i=0;i<46*o.n;i++){const a=hash(i,1,19),b=hash(i,2,19),u=mod(b+t*(.1+a*.09),1),x=floor(mod(a*W+sin(t*1.3+b*20)*9+t*8*o.wind-cx,W)),y=floor(mod(H-u*(H+20)-cy*.9,H));g.fillStyle=u<.35?P.gold[4]:u<.7?P.rust[4]:P.rust[3];const s=u<.4&&a>.5?2:1;g.fillRect(x,y,s,s)}}],
 mist:[0,(g,cx,cy,t,o)=>{const A=g.globalAlpha;for(const d of o.side?[o.side]:[1,-1])for(let i=0;i<20;i++){const a=hash(i,d,23),b=hash(i,d,24),len=W*clamp(o.n*(.35+a*.55)+sin(t*(.25+b*.3)+a*9)*.07,0,1.1),y0=(i+.5)*H/20+(b-.5)*9;
   for(let u=0;u<len;u+=4){const k=u/len,q=(1-k),x=d>0?W-u-4:u,y=y0+sin(u*.021+t*.8+a*9)*(5+k*13)+sin(u*.06-t*1.3+b*9)*3*k;
    if(k<.85){g.globalAlpha=A*.3*q*q;g.fillStyle=P.fog[i%3?2:3];g.fillRect(x,floor(y)-9,4,i%2?19:14)}
    if(k>.72&&(u>>2)%(k>.88?3:2))continue; // tips come apart into dashes
    g.globalAlpha=A*min(1,.35+q);g.fillStyle=k<.3||a<.4?P.fog[3]:k<.65||b<.5?P.fog[4]:P.fog[5];g.fillRect(x,floor(y),4,1)}}g.globalAlpha=A}]};
const weather=(g,cx,cy,low)=>{let w=G.weather||G.A.weather;if(!w)return;for(let o of Array.isArray(w)?w:[w]){if(typeof o==='string')o={k:o};const f=WX[o.k];if(f&&f[0]===low)f[1](g,cx,cy,G.t,{wind:1,side:1,...o,n:clamp(o.n===undefined?1:o.n,0,3)})}};

const world=mk(W,H),wg=ctx(world),over=mk(W,H),og=ctx(over);let gl=null,cv2=null,cg=null,shot=null;
// lights for this frame in screen space, nearest first when there are too many
const gather=(cx,cy)=>{const t=G.t,see=l=>!l.off&&abs(l.x-cx-W/2)<W/2+l.r&&abs(l.y-cy-H/2)<H/2+l.r;let L=[...G.heroes.map(h=>({x:h.x,y:h.y-12,r:58,c:'#8a7a90',k:.42*(G.A.heroLight??1),glow:0,flick:0}))];
 const R=G.thread&&G.thread.path;if(G.heroes[1]&&!G.A.noThread&&R)for(let i=0;i+1<R.length&&i<3;i++)L.push({x:(R[i].x+R[i+1].x)/2,y:(R[i].y+R[i+1].y)/2-10,r:46,c:'#a02838',k:.35*(G.A.heroLight??1),glow:0,flick:0});
 L=L.concat(extra.filter(see),G.lights.filter(see));if(L.length>48)L=L.slice(0,8).concat(L.slice(8).sort((a,b)=>hypot(a.x-cx-W/2,a.y-cy-H/2)-hypot(b.x-cx-W/2,b.y-cy-H/2)).slice(0,40));
 return L.map(l=>{const s=(l.x*7+l.y*13)%97,f=l.flick===0?1:1+.05*sin(t*5.1+s)+.04*sin(t*8.3+s*2)+.03*sin(t*2.2+s*3);return{...l,x:l.x-cx,y:l.y-cy,k:(l.k===undefined?1:l.k)*f}})};
setLight((g,cx,cy)=>{weather(g,cx,cy,1);let o=g;if(gl&&g===wg){shot={amb:G.A.amb||'#ffffff',L:G.A.amb?gather(cx,cy):[],cx,cy,gr:G.A.grade||{}};o=og}else flat(g,cx,cy);extra.length=0;weather(o,cx,cy,0);return o});

const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}',PRE='precision highp float;varying vec2 u;uniform sampler2D a,b,c;';
const LITF=PRE+`uniform vec3 amb;uniform vec2 cam;uniform float n;uniform vec4 L[48],C[48];
float b2(vec2 q){q=floor(q);return fract(q.x*.5+q.y*q.y*.75);}
void main(){vec2 px=floor(u*vec2(${W}.,${H}.));vec2 q=mod(px+cam,4.);float d=b2(q*.5)*.25+b2(q)+.03125;vec3 s=texture2D(a,vec2(u.x,1.-u.y)).rgb,l=amb,h=vec3(0.);
for(int i=0;i<48;i++){if(float(i)>=n)break;vec4 z=L[i],k=C[i];vec2 v=px-z.xy;float g=dot(v,v);v.y*=k.w;float e=dot(v,v)*z.z;if(e<1.){float w=(1.-e)*(1.-e)*abs(z.w)*8.;l+=k.rgb*floor(w+d*.9)/8.;}
if(z.w>0.){float r=g*z.z*11.;if(r<1.)h=1.-(1.-h)*(1.-k.rgb*floor((1.-r)*(1.-r)*5.+d)/5.*.4);}}
l=max(min(l,1.),vec3(smoothstep(.5,.66,s.r-max(s.g,s.b))));s*=l;gl_FragColor=vec4(1.-(1.-s)*(1.-h),1.);}`;
const BRIGHT=PRE+'uniform vec2 d;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 t=texture2D(a,u+(vec2(x,y)*2.-1.)*d).rgb;s+=t*smoothstep(.5,.95,max(t.r,max(t.g,t.b)));}gl_FragColor=vec4(s*.25,1.);}';
const BLUR=PRE+'uniform vec2 d;void main(){gl_FragColor=vec4(texture2D(a,u).rgb*.227+(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316+(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703,1.);}';
// final pass at screen size: crisp pixels, soft bloom, grade, vignette, then the unlit layer on top
const FIN=PRE+`uniform vec3 tint,lift;uniform vec4 gr;uniform float ov;void main(){vec3 s=texture2D(a,u).rgb;vec3 m=texture2D(b,u).rgb*gr.w;s=1.-(1.-s)*(1.-m);
float y=dot(s,vec3(.3,.59,.11));s=mix(vec3(y),s,gr.x);s=(s-.4)*gr.y+.4;s=s*tint+lift*(1.-s);vec2 v=(u-.5)*vec2(1.15,1.);s*=1.-gr.z*smoothstep(.16,.62,dot(v,v)*1.4);
if(ov>.5){vec4 o=texture2D(c,vec2(u.x,1.-u.y));s=s*(1.-o.a)+o.rgb;}gl_FragColor=vec4(s,1.);}`;
let R=null;
const setup=()=>{const pr=(f,names)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);['a','b','c'].forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(p,n),i));const u={p};names.split(' ').forEach(n=>u[n]=gl.getUniformLocation(p,n));return u};
 const tex=(w,h,near)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const f=near?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t};
 const fbo=(w,h,near)=>{const t=tex(w,h,near),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 R={lit:pr(LITF,'amb cam n L C'),bright:pr(BRIGHT,'d'),blur:pr(BLUR,'d'),fin:pr(FIN,'tint lift gr ov'),world:tex(W,H,1),over:tex(W,H,1),scene:fbo(W,H,1),b0:fbo(W>>1,H>>1),b1:fbo(W>>1,H>>1)}};
const pass=(p,out,t0,t1,t2)=>{gl.useProgram(p.p);[t0,t1,t2].forEach((t,i)=>{if(t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}});gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.f:null);gl.viewport(0,0,out?out.w:cv2.width,out?out.h:cv2.height)},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
const up=(t,c)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c)};
const La=new Float32Array(192),Ca=new Float32Array(192),rgb={},col=c=>rgb[c]||(rgb[c]=hex(c).map(v=>v/255));
const paint=()=>{const s=shot,u=R.lit;up(R.world,world);const n=s?s.L.length:0;for(let i=0;i<n;i++){const l=s.L[i],c=col(l.c);La.set([l.x,H-1-l.y,1/(l.r*l.r),l.glow===0?-l.k:l.k],i*4);Ca.set([c[0],c[1],c[2],l.sy||1.3],i*4)}
 pass(u,R.scene,R.world);gl.uniform3fv(u.amb,s?col(s.amb):[1,1,1]);gl.uniform2f(u.cam,s?mod(s.cx,4):0,s?mod(-s.cy,4):0);gl.uniform1f(u.n,n);if(n){gl.uniform4fv(u.L,La);gl.uniform4fv(u.C,Ca)}tri();
 pass(R.bright,R.b0,R.scene.t);gl.uniform2f(R.bright.d,1/W,1/H);tri();for(const k of[1,2.2]){pass(R.blur,R.b1,R.b0.t);gl.uniform2f(R.blur.d,2*k/W,0);tri();pass(R.blur,R.b0,R.b1.t);gl.uniform2f(R.blur.d,0,2*k/H);tri()}
 const g=s?s.gr:{sat:1,con:1,vig:0,bloom:.22},f=R.fin,z=(v,d)=>v===undefined?d:v;if(s)up(R.over,over);pass(f,null,R.scene.t,R.b0.t,R.over);gl.uniform3fv(f.tint,col(g.tint||'#ffffff'));gl.uniform3fv(f.lift,col(g.lift||'#000000'));gl.uniform4f(f.gr,z(g.sat,1.06),z(g.con,1.04),z(g.vig,.32),z(g.bloom,.6));gl.uniform1f(f.ov,s?1:0);tri()};
// the source texture is upside down for GL, so the lit pass flips it once
let warned=0;const safe=(draw,g)=>{try{draw(g)}catch(e){g.setTransform(1,0,0,1,0,0);if(warned++<5)console.error('draw',e)}};
const c2=typeof document!=='undefined'&&document.getElementById&&document.getElementById('c');
if(c2){cv2=document.createElement('canvas');cv2.id='gl';cv2.style.cssText='position:fixed;inset:0;margin:auto;image-rendering:pixelated;display:block';
 const no=new URLSearchParams(location.hash.slice(1)).get('gl')==='0';gl=no?null:cv2.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(gl)try{setup();c2.before(cv2);c2.style.opacity=0}catch(e){console.warn('WebGL off:',e.message);gl=null}
 const live=gl;if(gl){cv2.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;c2.style.opacity=1;cv2.style.display='none'});cv2.addEventListener('webglcontextrestored',()=>{gl=live;try{setup();c2.style.opacity=0;cv2.style.display='block'}catch(e){gl=null}})}}
const fit=()=>{const w=parseFloat(c2.style.width)||W,k=max(1,Math.ceil(w*devicePixelRatio/W-.01));if(cv2.width!==W*k){cv2.width=W*k;cv2.height=H*k}if(cv2.style.width!==c2.style.width){cv2.style.width=c2.style.width;cv2.style.height=c2.style.height}};
PRESENT=draw=>{if(!gl){safe(draw,cg||(cg=ctx(c2)));return}fit();shot=null;og.globalAlpha=1;og.globalCompositeOperation='source-over';og.clearRect(0,0,W,H);safe(draw,wg);paint()}}
