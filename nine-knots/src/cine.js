// CINE: the film kit. Loads after lib.js and chars.js, before core.js. Everything is redrawn from curves into a 480x270 pixel buffer,
// so faces, hands and figures may be any size or tilt without ever scaling a sprite. Kits read G.save.look: heroes always wear what the players chose.
//
// Example: one film with two shots, a subtitle and a sound.
//   {const{B,face,film,set,mist,cord,actor,light}=CINE;
//   const close=(g,t,D)=>{const b=B();                                    // the shared buffer, cleared
//     set(b,'seabed',{x:-20-t*4});                                       // background with a slow camera drift
//     mist(b,140,186,t,1,CINE.FOG[4]);
//     face(b,'rowan',{x:170,y:124,s:1.2,t,mood:'worried',talk:t>1&&t<2,gaze:[.6,0],wind:.4,light:{side:1,c:'#a9c0cc'}});
//     face(b,'wren',{x:372,y:128,s:1.2,t,angle:'profile',flip:true,mood:'calm'});
//     cord(b,[[180,276],[270,236],[370,276]],1.7,t);                     // thick close-up thread
//     b.put(g)};                                                         // show it; lib glow()/thread() may follow
//   const wide=(g,t)=>{const b=B();set(b,'pier');const h=actor(b,'rowan',{x:200,y:206,t,pose:'walk'});b.put(g);thread(g,...h.near,300,190,t)};
//   FILMS.demo=film({shots:[[3,close],[2,wide,{in:'wipe'}]],subs:[[1,2,'rowan','Is that... a town?']],cues:[[0,'music','calm'],[1,'sfx','gust']]})}
//
// Acting runs on twos (use on2(t) for bodies, plain t for camera). Red is for the thread and danger only. Keep y 28..242 free of black bars. Under 16 ms a shot: at most two close-ups at once.
const CINE=(()=>{
'use strict';
const C=h=>{const n=parseInt(h.slice(1),16);return(0xff000000|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0},R=s=>s.split(' ').map(h=>C('#'+h));
const mix=(a,b,k)=>{k=k<0?0:k>1?1:k;const j=1-k;return(0xff000000|(((a>>16&255)*j+(b>>16&255)*k)<<16)|(((a>>8&255)*j+(b>>8&255)*k)<<8)|((a&255)*j+(b&255)*k))>>>0};
const BY=new Float32Array(16).map((_,i)=>BAY[i]/16+1/32),by=(x,y)=>BY[(y&3)*4+(x&3)];
// pick a ramp tone for brightness v 0..1, with a narrow dithered seam of width d between bands
const tn=(r,v,x,y,d=.3)=>{const k=floor(v*r.length+(by(x,y)-.5)*d);return r[k<0?0:k>=r.length?r.length-1:k]};
const bl=(u,v,cx,cy,rx,ry)=>{const a=(u-cx)/rx,b=(v-cy)/ry,k=1-a*a-b*b;return k>0?k*k:0};
// spline through points; a third value of 1 marks a sharp corner
const sp=(p,closed=true,n=6)=>{const o=[],N=p.length,m=closed?N:N-1;for(let i=0;i<m;i++){const b=p[i],c=p[(i+1)%N],a=b[2]||(!closed&&i===0)?b:p[(i-1+N)%N],d=c[2]||(!closed&&i===m-1)?c:p[(i+2)%N];
 for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([.5*(2*b[0]+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(3*b[0]-a[0]-3*c[0]+d[0])*t3),.5*(2*b[1]+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(3*b[1]-a[1]-3*c[1]+d[1])*t3)])}}if(!closed)o.push(p[N-1].slice(0,2));return o};
const lp=(a,b,k)=>a.map((p,i)=>[lerp(p[0],b[i][0],k),lerp(p[1],b[i][1],k),p[2]||0]);
const ROWS=Array.from({length:700},()=>new Float32Array(160)),CNT=new Int16Array(700);
class Buf{
 constructor(w=W,h=H){this.w=w;this.h=h;this.im=new ImageData(w,h);this.d=new Uint32Array(this.im.data.buffer);this.id=new Uint8Array(w*h);this.m=[1,0,0,1,0,0];this.st=[];this.ID=1}
 clear(c=0){this.d.fill(c);this.id.fill(0);this.m=[1,0,0,1,0,0];this.st=[];this.ID=0;return this}
 push(x,y,s=1,r=0,sx=1){const[a,b,c,d,e,f]=this.m,co=cos(r)*s,si=sin(r)*s;this.st.push(this.m);const A=co*sx,B=si*sx,D=-si,F=co;this.m=[a*A+c*B,b*A+d*B,a*D+c*F,b*D+d*F,a*x+c*y+e,b*x+d*y+f];return this}
 pop(){this.m=this.st.pop();return this}
 at(x,y,s,r,sx,fn){this.push(x,y,s,r,sx);fn(this);this.pop();return this}
 pt(x,y){const m=this.m;return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
 // non-zero scanline fill. c: colour, or f(u,v,x,y,i) in local units returning a colour (0 = leave)
 fill(p,c){const m=this.m,w=this.w,h=this.h,n=p.length;let lo=1e9,hi=-1e9;const X=[],Y=[];for(let i=0;i<n;i++){const a=p[i][0],b=p[i][1],y=m[1]*a+m[3]*b+m[5];X.push(m[0]*a+m[2]*b+m[4]);Y.push(y);if(y<lo)lo=y;if(y>hi)hi=y}
  const y0=max(0,Math.ceil(lo-.5)),y1=min(h-1,Math.ceil(hi-.5)-1);if(y1<y0)return this;for(let y=y0;y<=y1;y++)CNT[y]=0;
  for(let i=0;i<n;i++){const j=i+1===n?0:i+1;let ax=X[i],ay=Y[i],bx=X[j],b=Y[j],dir=1;if(ay===b)continue;if(ay>b){let q=ax;ax=bx;bx=q;q=ay;ay=b;b=q;dir=-1}
   const s=max(y0,Math.ceil(ay-.5)),e=min(y1,Math.ceil(b-.5)-1),k=(bx-ax)/(b-ay);for(let y=s;y<=e;y++){const r=ROWS[y];let q=CNT[y];if(q>156)continue;const x=ax+(y+.5-ay)*k;while(q>0&&r[q-2]>x){r[q]=r[q-2];r[q+1]=r[q-1];q-=2}r[q]=x;r[q+1]=dir;CNT[y]+=2}}
  const f=typeof c==='function',D=m[0]*m[3]-m[1]*m[2],ia=m[3]/D,ib=-m[1]/D,ic=-m[2]/D,id=m[0]/D;
  for(let y=y0;y<=y1;y++){const r=ROWS[y];let wn=0;for(let q=0;q+2<CNT[y];q+=2){wn+=r[q+1];if(!wn)continue;const a=max(0,Math.ceil(r[q]-.5)),b=min(w,Math.ceil(r[q+2]-.5));if(b<=a)continue;const o=y*w;
   if(!f){this.d.fill(c,o+a,o+b);this.id.fill(this.ID,o+a,o+b)}else{const dy=y+.5-m[5];for(let x=a;x<b;x++){const dx=x+.5-m[4],k=c(ia*dx+ic*dy,ib*dx+id*dy,x,y,o+x);if(k){this.d[o+x]=k;this.id[o+x]=this.ID}}}}}
  return this}
 box(x,y,w,h,c){return this.fill([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c)}
 ell(x,y,rx,ry,c,r=0){const p=[],n=max(12,min(64,round(rx+ry)));for(let i=0;i<n;i++){const a=i/n*TAU,X=cos(a)*rx,Y=sin(a)*ry;p.push([x+X*cos(r)-Y*sin(r),y+X*sin(r)+Y*cos(r)])}return this.fill(p,c)}
 dot(x,y,c){const[a,b]=this.pt(x,y),i=floor(a),j=floor(b);if(i>=0&&j>=0&&i<this.w&&j<this.h){this.d[j*this.w+i]=c;this.id[j*this.w+i]=this.ID}return this}
 // tapered stroke through a spline: widths are half widths
 tube(p,w0,w1,c,n=5){return new Strand(p,u=>lerp(w0,w1,u),n).strip(this,-1,1,0,1,c)}
 ln(x0,y0,x1,y1,c){const[a,b]=this.pt(x0,y0),[e,f]=this.pt(x1,y1),n=max(abs(e-a),abs(f-b),1)|0;for(let i=0;i<=n;i++){const x=floor(a+(e-a)*i/n),y=floor(b+(f-b)*i/n);if(x>=0&&y>=0&&x<this.w&&y<this.h){this.d[y*this.w+x]=c;this.id[y*this.w+x]=this.ID}}return this}
 curve(p,c,n=8){const q=sp(p,false,n);for(let i=1;i<q.length;i++)this.ln(q[i-1][0],q[i-1][1],q[i][0],q[i][1],c);return this}
 // rim light: tint pixels of the listed ids whose neighbour at (dx,dy) is not of those ids
 rim(ids,dx,dy,c,a=1,depth=1){const{w,h,d,id}=this,S=new Uint8Array(256);ids.forEach(i=>S[i]=1);const src=memo('rim'+w+'x'+h,()=>new Uint8Array(w*h));src.set(id);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!S[src[i]])continue;for(let k=1;k<=depth;k++){const X=x+dx*k,Y=y+dy*k;if(X<0||Y<0||X>=w||Y>=h)break;if(!S[src[Y*w+X]]){d[i]=mix(d[i],c,a*(k===1?1:.45));break}}}return this}
 // outline between listed ids and everything else, drawn outside the shape
 ring(ids,c){const{w,h,d,id}=this,S=new Uint8Array(256);ids.forEach(i=>S[i]=1);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!S[id[i]]&&(S[id[i-1]]||S[id[i+1]]||S[id[i-w]]||S[id[i+w]]))d[i]=c}return this}
 px(fn,x0=0,y0=0,x1=this.w,y1=this.h){const{w,d}=this;for(let y=max(0,y0|0);y<min(this.h,y1);y++)for(let x=max(0,x0|0);x<min(w,x1);x++){const i=y*w+x,k=fn(x,y,d[i],i);if(k)d[i]=k}return this}
 spr(s,x,y){x=round(x);y=round(y);const a=max(0,-x),b=min(s.w,this.w-x);for(let j=max(0,-y);j<s.h&&j+y<this.h;j++){let i=(j+y)*this.w+a+x,k=j*s.w+a;for(let q=a;q<b;q++,i++,k++)if(s.d[k]){this.d[i]=s.d[k];this.id[i]=this.ID}}return this}
 row(s,j,x,y){if(y<0||y>=this.h)return;x=((round(x)%s.w)+s.w)%s.w;for(let i=0;i<this.w;i++){const c=s.d[j*s.w+(i+x)%s.w];if(c)this.d[y*this.w+i]=c}} 
 put(g){const c=this.cv||(this.cv=mk(this.w,this.h));(this.cx||(this.cx=ctx(c))).putImageData(this.im,0,0);g.drawImage(c,0,0);return this}
}
class Strand{ // a lock of hair, ribbon or limb: centreline + width profile; strip(a..b across, u0..u1 along)
 constructor(p,wf,n=5){this.c=sp(p,false,n);this.wf=wf;const q=this.c,N=q.length;this.n=q.map((_,i)=>{const a=q[max(0,i-1)],b=q[min(N-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)||1;return[-y/l,x/l]})}
 strip(b,a0,a1,u0,u1,c){const q=this.c,N=q.length-1,L=[],M=[];for(let i=0;i<=N;i++){const u=i/N;if(u<u0-1e-6||u>u1+1e-6)continue;const w=this.wf(u),e=u1-u0<.99?min(1,min(u-u0,u1-u)*8+.15):1,n=this.n[i],m=(a0+a1)/2,A=m+(a0-m)*e,B=m+(a1-m)*e;L.push([q[i][0]+n[0]*w*A,q[i][1]+n[1]*w*A]);M.push([q[i][0]+n[0]*w*B,q[i][1]+n[1]*w*B])}if(L.length>1)b.fill(L.concat(M.reverse()),c);return this}
}
const hairW=w=>u=>w*(u<.3?.62+.38*sin(u/.3*PI/2):pow1(1-(u-.3)/.7)),pow1=k=>k<=0?0:Math.pow(k,.75);
// one shaded lock. r = [line, dark, mid, light, shine]
const lock=(b,p,w,r,o={})=>{const s=new Strand(p,hairW(w),o.n||4),k=o.side||1;if(o.line!==0)new Strand(p,u=>hairW(w)(u)+.9/(o.s||1),o.n||4).strip(b,-1,1,0,1,r[0]);s.strip(b,-1,1,0,1,r[2]);s.strip(b,.15*k,1*k,0,1,r[1]);s.strip(b,-.75*k,-.2*k,.12,o.hl||.62,r[3]);if(o.shine)s.strip(b,-.62*k,-.3*k,o.shine[0],o.shine[1],r[4])};

// ---- the two heads. Local units: centre of the face 0,0; chin y 50; hairline y -52; yaw 0 front .. 1 three-quarter to the right
// ---- people. A kit is one person's colours, hair and clothes; heroes take theirs from the wardrobe (G.save.look), so films show what the players chose.
const HAIRS=['1d1020 3c232f 66402f 966443 cb9a64','090918 13142f 1f2654 35498a 7ba4d4','2c1626 6a3630 a86a34 dba046 f8dc88','230f22 54182c 8e3230 c85c3a f0a062','262440 4a4968 7a7c9c b4b9ca f0eee6','0e1a2a 1b3a46 2f6a66 58a08a a8d8b0','1c0e2c 3e1c52 6c3480 a45ca8 e2a6d0','150d14 2a1a22 432a2e 62403c 8a5f50'].map(R),
 SKINS=['3a2038 6d4560 a27074 d9a698 f3cdb6 fde8d4','241230 4a2848 7b4852 a4685a c98f6b ebc093','1c0e22 38203a 5a3240 7e4c44 a26c54 cc9a78','2c1a34 5c3a50 8e5c54 bd8764 dcb084 f4d6ac','3c2a48 74587a aa8492 dcb4ac f2d8cc fff0e4','2c1626 5e2b38 98503f cd8257 ecab7a fbd4a4','1c0f22 38202c 603236 8a5040 b57652 d9a277','120a18 1f1222 3a1f30 5a3238 7e4c46 a87062'].map(R),
 RUST=R('2a0f26 541d34 8c3339 bf5441 e88e58'),TEAL=R('0a1a2b 113746 1b5c64 32908a 74ccb0'),GOLD=R('3a1d30 703b34 b2722f e2a83d fbdf80'),PLUM=R('180c2c 341a50 5c2f76 8a4e96 c48cbc'),NAVY=R('0c0e26 1a2450 30447c 5474a8 9cbcd8'),MOSS=R('10202a 23443a 3f6a40 6e9348 b4c66c'),CREAM=R('4a3a50 8a7078 c0a294 e6d0b0 fff6e2'),
 COATS=[RUST,R('08121f 0e2836 16434e 26666c 46988e'),PLUM,GOLD,NAVY,MOSS,CREAM,R('0c0e18 14121f 282537 403d54 5f5d78')],SCARFS=[RUST,TEAL,PLUM,GOLD,NAVY,MOSS,CREAM,R('14121f 282537 403d54 5f5d78 8886a0')],INK=C('#120c1e'),WHITE=C('#fbf4e4'),THR=P.red.map(C),
 IRIS={green:R('0d2230 1a5058 3d9488 9be0c0'),amber:R('180a18 4a2424 945030 e0a050'),blue:R('10183a 28447c 5484bc b4dcec'),grey:R('1a1c34 444a6c 7c86a4 c8d0dc')};
// fem: lashes and softer jaw. hair 0 wild 1 long 2 bob 3 topknot 4 braid 5 curls (the wardrobe's order). age: child | now | older | elder
const PEOPLE={rowan:{name:'Rowan',look:{hair:5,hairC:0,skin:0,coat:0,coatC:0,scarfC:1,acc:0},iris:'green',jaw:1,c:P.teal[4]},wren:{name:'Wren',look:{hair:1,hairC:1,skin:1,coat:1,coatC:1,scarfC:3,acc:1},iris:'amber',fem:1,c:P.gold[3]},
 granny:{name:'Granny Teasel',look:{hair:3,hairC:4,skin:3,coat:1,coatC:2,scarfC:6,acc:0},iris:'amber',fem:1,age:'elder',glasses:1,pins:1,c:P.plum[5]},captain:{name:'Captain',look:{hair:0,hairC:4,skin:1,coat:1,coatC:4,scarfC:0,acc:0},iris:'blue',jaw:1,age:'elder',beard:1,cap:1,c:P.night[5]},
 kid:{name:'Kid',look:{hair:5,hairC:3,skin:0,coat:0,coatC:3,scarfC:4,acc:0},iris:'green',age:'child',c:P.rust[4]},seller:{name:'Seller',look:{hair:3,hairC:0,skin:2,coat:1,coatC:5,scarfC:0,acc:0},iris:'amber',fem:1,kerchief:1,c:P.moss[5]}};
const _K={},KIT=(who,o={})=>{if(who&&who.skin)return who;who=who==='h'?'rowan':who==='n'?'wren':PEOPLE[who]?who:'rowan';const p=PEOPLE[who],hero=who==='rowan'||who==='wren',l={...p.look,...(hero&&typeof G!=='undefined'?G.save.look[who]:0),...o.look},age=o.age||p.age||'now',id=who+age+Object.values(l).join();
 return _K[id]||(_K[id]=(()=>{const hair=HAIRS[l.hairC%8],pale=l.skin===0||l.skin===4||l.skin===3;return{...p,who,age,child:age==='child',older:age==='older',elder:age==='elder',skin:SKINS[l.skin%8],hair,coat:COATS[l.coatC%8],scarf:SCARFS[l.scarfC%8],long:l.coat===1||l.coat===2,style:l.hair,acc:l.acc,iris:IRIS[p.iris||'green'],
  brow:l.hairC===1?C('#150e22'):age==='elder'?hair[2]:hair[1],lip:pale?R('5b2a40 a8605f d98f80'):R('33142e 7a3a48 b0665c'),jaw:p.jaw&&age!=='child'?1:0,straight:l.hair>0&&l.hair<5,hk:[1,1,.42,.1,.3,1][l.hair]*(age==='child'?.62:1),trousers:p.fem?R('0b0c1e 14182f 1f2646 2f3a63 4a5a86'):R('1a1030 2e1c48 47295e 653f78 8a5d96')}})())};
const FR=[[0,-60],[26,-52],[37,-28],[37,-4],[34,13],[23,34],[9,48],[0,51],[-9,48],[-23,34],[-34,13],[-37,-4],[-37,-28],[-26,-52]],
 TQ=[[4,-60],[27,-52],[35,-32],[32,-11],[35,5],[29,24],[19,44],[10,50],[0,48],[-19,35],[-32,15],[-37,-4],[-38,-28],[-26,-52]];
// curls: each [root x,y, direction in degrees, length, hook in radians (sign = way it turns), half width, sideways wave of a hanging ringlet]. A lock leaves the
// scalp, swells, then winds up on itself. Drawn one over another, so every curl keeps its dark gap and its lit crest.
const curlW=w=>u=>w*(u<.3?.55+1.5*u:1-((u-.3)/.7)**2*.94);
function curls(b,L,r,s,o){const{t,w,wx}=o,wt=o.wet||0;L.forEach(([x,y,d,len,hk,hw,wv=0],i)=>{let a0=d*PI/180;const dn=PI/2,df=atan2(sin(dn-a0),cos(dn-a0));a0+=df*wt*.55;const h=hk*(1-wt*.35),l=len*(1+wt*.22+.04*w*sin(t*6+i*1.7)),p=[[x,y]];let X=x,Y=y;const N=8;
  for(let j=1;j<=N;j++){const u=j/N,a=a0-h*.22+h*1.2*u**1.35+wv*(1-wt*.3)*cos(u*7+i);X+=cos(a)*l/N;Y+=sin(a)*l/N;const k=u**1.4*w*(1-wt*.4);p.push([X+wx*k*(7+6*sin(t*5+i*.9-u*1.9)),Y+k*3.2*sin(t*7+i*1.3-u*1.6)+wt*u*4])}
  const S=new Strand(p,curlW(hw),3),k=h>0?1:-1;new Strand(p,u=>curlW(hw)(u)+(u>.14?1.15/s:-.4),3).strip(b,-1,1,0,1,r[0]);S.strip(b,-1,1,0,1,r[2]);S.strip(b,.3*k,1*k,.05,1,r[1]);
  if(hw*s>3){S.strip(b,-.95*k,-.62*k,.1,.8,r[3]);S.strip(b,-.4*k,-.16*k,.16,.9,r[3]);S.strip(b,.02*k,.16*k,.08,.7,r[1]);S.strip(b,.52*k,.68*k,.2,.75,r[2]);S.strip(b,-.88*k,-.66*k,.26,.58,r[4])}else S.strip(b,-.92*k,-.42*k,.14,.86,r[3]);if(hw*s<=3) S.strip(b,-.8*k,-.5*k,.3,.55,r[4])})}
const dkr=r=>[r[0],r[0],r[1],r[2],r[3]];
// one eye, painted per pixel in its own space. dir = which side the outer corner is on
function eye(b,cx,cy,hw,dir,K,o){const op=clamp(o.open,0,1.25),hh=o.lashes?11:9.8,lx=o.look[0],ly=o.look[1],sk=K.skin,big=o.big;
 const bot=x=>{const q=x/hw;return 6.2*Math.pow(max(0,1-q*q),.6)-dir*q*1.2},top=x=>{const q=x/hw+dir*-.12,c=Math.pow(max(0,1-q*q),.5);return lerp(bot(x)*.62+1,-hh*c-dir*q*1.6+1,op)};
 const ir=6.7*(hw>8.5?1:.86)*(o.kid?1.2:1),iry=8.2,ix=lx*4.4,iy=ly*3-1.6,pr=(o.pupil||1)*2.7;
 b.at(cx,cy,1,0,1,()=>{const q=b.ID;b.ID=4;
  b.fill([[-hw-3,-hh-9],[hw+3,-hh-9],[hw+3,10],[-hw-3,10]],(x,y,X,Y)=>{if(x<-hw||x>hw){return 0}const a=top(x),z=bot(x),q=x/hw*dir,th=o.lashes?(big?2:2.5)+max(0,q)*.9:1.5;
   if(y<a-th)return(op>.35&&y<a-th-2.2&&y>a-th-3.4&&q>-.7)?sk[2]:0;if(y<a)return K.lash||INK;if(y>z)return y<z+1&&q>-.35?sk[1]:0;
   if(op<.14)return y<a+1.6?sk[1]:sk[3];const dx=(x-ix)/ir,dy=(y-iy)/iry,d=dx*dx+dy*dy;
   if(d<1){const hx=x-ix+ir*.38,hy=y-iy+iry*.42;if(hx*hx*1.0+hy*hy*.7<(big?2.6:3.6))return WHITE;const h2=x-ix-ir*.42,h3=y-iy-iry*.42;if(h2*h2+h3*h3<.9)return K.iris[3];
    const p=((x-ix)**2+((y-iy)*.86)**2);if(p<pr*pr)return o.red&&y>iy+pr*.35?mix(INK,THR[2],o.red*.5):INK;if(d>.74)return K.iris[0];
    let v=.35+dy*.5+(y-a<4?-.25:0);if(big){const an=atan2(dy,dx);v+=(hash(round(an*9),3)-.5)*.34;if(p<(pr+1)**2)v-=.2}let c=K.iris[clamp(floor(v*4+(by(X,Y)-.5)*.5),0,3)];if(o.red&&dy>.05)c=mix(c,THR[3],o.red*clamp(dy*1.1)*.9);return c}
   const v=y-a<2.6?1:abs(x)>hw*.78?1:2;return[0,mix(sk[2],C('#8f93b8'),.6),C('#e3dbe0')][v]});
  // lash flick and crease
  const ot=top(hw*dir*.92);if(o.lashes)b.tube([[dir*hw*.62,top(dir*hw*.62)-1.2],[dir*hw*.98,ot-1.4],[dir*(hw+3.4),ot-3.6*op-(1-op)*-1.6]],1.5,.3,K.lash||INK,3);
  if(o.lashes){for(const k of[.35,.7])b.tube([[dir*hw*k,top(dir*hw*k)-1.6],[dir*(hw*k+3),top(dir*hw*k)-5*op-1]],.9,.2,K.lash||INK,2)}
  b.ID=q})}
// hats, clasps, buns, braids. front 1 = seen from the front
const extras=(b,K,front,{t,hr,S,a,c})=>{const q=b.ID;b.ID=2;
 if(K.style===3){const n=(u,v,X,Y)=>tn(hr,.36+(noise(u*.3+v*.2,v*.12,8)-.5)*.5-(v+84)*.012-u*.006,X,Y,.5);b.ell(2,-84,21,17,hr[0]);b.ell(2,-84,20,16,n);[[-12,-92,-3],[-4,-97,1],[6,-97,5]].forEach(([x,y,z])=>b.curve([[x,y],[z+x*.3+6,-84],[x+10,-72]],hr[3],5));b.tube([[-15,-71],[2,-67],[19,-71]],3,3,(u,v,X,Y)=>tn(K.scarf,.6-(v+70)*.1,X,Y),4);
  if(K.pins)for(const[x,y,x1,y1]of[[-26,-98,24,-76],[-14,-108,14,-66],[30,-100,-12,-74]]){b.ln(x,y,x1,y1,WHITE);b.ln(x,y+1,x1,y1+1,NAVY[3]);b.ell(x,y,2.6,2.6,GOLD[3]);b.dot(x-1,y-1,GOLD[4])}}
 if(K.style===4){const d=front?-1:0;for(let i=9;i>=0;i--){const u=i/9,x=(front?-40+u*8:0)+a*u*.8+(i&1?2.4:-2.4),y=(front?26:30)+i*10,r=8.6-u*3.4;b.ell(x,y,r+1,8,hr[0]);b.ell(x,y,r,7,(m,v,X,Y)=>tn(hr,.52-(m-x)*.03+(((m-x)*(i&1?1:-1)+v)&3?0:-.2),X,Y,.4))}b.ell((front?-32:0)+a*.8,128,6,4,K.scarf[3]);b.tube([[(front?-32:0)+a*.8,130],[(front?-34:0)+a,142]],5,.6,hr[2],3)}
 if(K.style===0&&front&&!K.cap)for(const[x,y,d,l]of[[-34,-56,220,30],[-16,-68,245,32],[6,-70,275,34],[28,-62,305,32]]){const A=d*PI/180;lock(b,[[x,y],[x+cos(A)*l*.6,y+sin(A)*l*.6],[x+cos(A+.4)*l*1.1,y+sin(A+.4)*l+sin(t*3+x)*2]],7,hr,{s:S,hl:.7})}
 b.ID=5;const ac=K.acc;if(ac===3){b.at(front?-38:34,-44,1,-2.1+sin(t*2)*.05,1,()=>{b.fill(sp([[0,-1],[18,-9],[46,-7],[58,1,1],[44,6],[16,6]]),(u,v,X,Y)=>tn(TEAL,.7-v*.04-(((u-abs(v)*2)%9+9)%9<2?.3:0),X,Y));b.ln(0,0,54,0,CREAM[4])})}
 else if(ac===5)b.at(front?-37:34,-34,1,.2,1,()=>{for(let i=0;i<6;i++){const A=i/6*TAU;b.ell(cos(A)*8,sin(A)*8,6,5,CREAM[1],A);b.ell(cos(A)*8-.5,sin(A)*8-.5,5,4,CREAM[i%2?3:4],A)}b.ell(0,0,4,4,GOLD[2]);b.ell(-1,-1,2.4,2.4,GOLD[4])});
 else if(ac===2&&front){b.tube([[-46,-38],[-10,-49],[24,-50],[44,-40]],3.4,3.4,(u,v,X,Y)=>tn(RUST,.4-(v+46)*.03,X,Y),5);for(const x of[-9,20]){b.ell(x,-50,13,11,GOLD[0]);b.ell(x,-50,12,10,GOLD[2]);b.ell(x,-50,9,7.4,(u,v,X,Y)=>tn(TEAL,.5-(v+50)*.05+((u+v+90)%13<3?.35:0),X,Y));}}
 else if(ac===2)b.tube([[-47,-30],[0,-24],[47,-30]],3.4,3.4,RUST[2],5);
 if(K.kerchief){b.ID=2;const f=(u,v,X,Y)=>{const p=((floor(u/9)+floor(v/9))&1)&&(((u%9)+9)%9-4.5)**2+(((v%9)+9)%9-4.5)**2<4;return p?CREAM[3]:tn(K.scarf,.6-u*.005+(v+60)*.004+(noise(u*.1,v*.1,3)-.5)*.3,X,Y)};b.fill(sp(front?[[-46,-26],[-46,-52],[-28,-74],[4,-80],[32,-72],[47,-48],[46,-26],[30,-46],[2,-54],[-26,-46]]:[[-47,-6],[-48,-46],[-26,-74],[2,-80],[28,-74],[48,-46],[47,-6],[20,14],[-20,14]]),f);b.curve(front?[[-46,-26],[-26,-46],[2,-54],[30,-46],[46,-26]]:[[-47,-6],[-20,14],[20,14],[47,-6]],K.scarf[0],8)}
 if(K.cap){b.ID=2;const w=(u,v,X,Y)=>tn(NAVY,.5-u*.006+(v+66)*-.012,X,Y);b.fill(sp([[-45,-36],[-52,-62],[-30,-84],[6,-90],[40,-80],[52,-58],[44,-36]]),w);b.fill([[-46,-46],[45,-46],[44,-34],[-45,-34]],(u,v,X,Y)=>tn(NAVY,.18-u*.003,X,Y));for(let i=0;i<9;i++)b.ln(-44+i*11,-38,-38+i*11,-38,GOLD[3]);if(front){b.fill(sp([[-32,-36,1],[44,-36,1],[48,-24],[10,-21],[-24,-26]]),(u,v,X,Y)=>tn(NAVY,.2+(v<-32?.2:0),X,Y));b.ell(10,-56,8,8,GOLD[1]);b.ell(9,-57,7,7,GOLD[3]);b.ln(9,-62,9,-52,GOLD[1]);b.curve([[4,-55],[9,-51],[14,-55]],GOLD[1],4)}}
 b.ID=q};
// age and feeling drawn on the finished face
const TEARC=R('5a7ea8 9cc4dc eefaff');
const wrinkles=(b,K,q)=>{const{yw,ey,ex1,ex2,nx,ny,mx,my,hw1,hw2}=q,sk=K.skin,id=b.ID;b.ID=1;
 if(K.elder){const l=(p,c=sk[1],w=.75)=>b.tube(p,w,w*.4,c,4),d=sk[2];l([[ex1-10,ey+11],[ex1,ey+14.5],[ex1+10,ey+10]]);l([[ex2-7,ey+11],[ex2,ey+14],[ex2+7,ey+10]]);l([[ex1-8,ey+15],[ex1+1,ey+18],[ex1+8,ey+15]],d);for(const[a,c]of[[1,-3],[4,4],[7,9]])l([[ex1-hw1-2,ey+a],[ex1-hw1-8,ey+c]],d,.6);l([[nx-9,ny-1],[nx-14,ny+7],[mx-15,my+6]]);l([[nx+8,ny-1],[nx+12,ny+7],[mx+13,my+6]]);
  if(!K.cap&&!K.kerchief)[[-31,-12,24],[-36,-8,22]].forEach(([y,x0,x1])=>l([[x0,y+1],[lerp(x0,x1,.35),y-1],[lerp(x0,x1,.65),y+.5],[x1,y-1]],d,.6));l([[mx-5,my+10],[mx,my+12],[mx+6,my+10]],d);l([[mx-20,my+8],[mx-22,my+15],[mx-16,my+20]],d);l([[mx+17,my+7],[mx+18,my+13]],d);[-5,-2,2,5].forEach(k=>b.ln(mx+k,my-5,mx+k*.9,my-2,d))}
 if(K.older){b.curve([[ex1-hw1-2,ey+4],[ex1-hw1-6,ey+6]],sk[2],3);if(q.cv>.3){b.curve([[nx-9,ny+2],[nx-13,ny+8],[mx-12,my+1]],sk[2],4);b.curve([[nx+8,ny+2],[nx+11,ny+8],[mx+11,my+1]],sk[2],4)}}
 if(K.beard){b.ID=2;const h=K.hair,op=q.op;b.fill(sp([[-39,2,1],[-33,16],[-16,my-5],[mx,my-8],[24,my-5],[33,12],[36,2,1],[37,34],[26,60],[8,76],[-12,72],[-30,54],[-41,30]]),(u,v,X,Y)=>{if(abs(u-mx)<8+op*3&&v>my-2&&v<my+3+op*9)return v>my+1&&op>.1?C('#35122c'):sk[1];return tn(h,.5-u*.006-(v-30)*.004+(noise(u*.3+sin(v*.1)*2,v*.06,4)-.5)*.6,X,Y,.5)});for(let i=0;i<7;i++){const x=-28+i*9;lock(b,[[x,my+8+abs(i-3)*-3],[x*.9,my+24],[x*.75+3,my+36-abs(i-3)*4]],4.4,h,{hl:.8,line:0})}lock(b,[[mx,my-7],[mx-14,my-4],[mx-24,my+6]],5,h,{side:-1});lock(b,[[mx,my-7],[mx+13,my-4],[mx+21,my+6]],5,h)}
 if(K.glasses){b.ID=5;const y=ey+7;for(const[x,r]of[[ex1,13],[ex2,10]]){const p=[];for(let i=0;i<=20;i++)p.push([x+cos(i/20*TAU)*r,y+sin(i/20*TAU)*9.5]);b.tube(p,1.1,1.1,(u,v)=>GOLD[v<y?4:2],1);b.ln(x-r*.5,y-4,x-r*.1,y-7,WHITE)}b.tube([[ex1+13,y-1],[(ex1+ex2)/2,y-3],[ex2-10,y-1]],1,1,GOLD[3],3);b.tube([[ex1-13,y-1],[-38,y-5]],1,1,GOLD[2],2)}
 if(q.tears){b.ID=4;[[ex1,hw1,0],[ex2,hw2,.45]].forEach(([x,w,p],i)=>{b.tube([[x-w*.7,ey+5.4],[x,ey+7],[x+w*.7,ey+5.4]],1,1,TEARC[2],3);const k=((q.t*.55+p)%1),X=x+(i?3:-4)*(1+k),y0=ey+7,y1=lerp(y0,50,min(1,k*1.3));b.tube([[x+(i?2:-3),y0],[X,lerp(y0,y1,.5)],[X+(i?-1:1),y1]],.7,1.1,TEARC[1],3);if(k<.77){b.ell(X+(i?-1:1),y1,2.2,2.8,TEARC[1]);b.dot(X-1,y1-1,TEARC[2])}})}
 b.ID=id};
function head(b,who,o,body){
 const K=KIT(who,o),N=K.fem,LG=K.straight,kd=K.child,VM=p=>K.hk===1?p:p.map(q=>[q[0],q[1]>12?12+(q[1]-12)*K.hk:q[1],q[2]||0]);let hr=K.hair;const sk=K.skin,t=o.t||0,yw=clamp(o.yaw===undefined?.7:o.yaw,0,1),w=o.wind||.3,wx=o.wx||-1;
 const sw=(ph,amp)=>wx*amp*w*(1+.55*sin(t*5+ph)+.25*sin(t*8.3+ph*2)),pi=(o.pitch||0),py=pi*5;
 const S=o.s||1,T=()=>b.push(o.x,o.y,S,o.r||0,o.flip?-1:1);
 const tr=o.tone||0,red=o.redA||0,rx=o.redX===undefined?0:o.redX,ry=o.redY===undefined?70:o.redY;
 const warm=(c,u,v,X,Y,m=1)=>{if(!red)return c;const q=1-hypot(u-rx,v-ry)/(o.redR||95);if(q<=0)return c;const k=floor(q*4+(by(X,Y)-.5)*.6);return k>0?redl(c,k*.26*red*m):c};
 const HF=(u,v,X,Y)=>{ // the hair mass: strands follow the skull
  const n=noise((u+v*(LG?.02:.35)*(u<0?-1:1))*.42,v*.035,LG?5:9),m=noise(u*1.3+v*.1,v*.02,3);let q=.16+n*.42+m*.12-abs(u)*.002+bl(u,v,-12,-52,36,20)*.2;if(LG){const s=-49+u*u*.013+n*6;if(v>s-3&&v<s+9+m*5)q+=.5*(1-min(1,abs(u+4)/46))}return warm(tn(hr,q+tr,X,Y,.5),u,v,X,Y,.8)};
 // ---- behind the head
 T();b.ID=2;
 if(K.style===3)b.fill(sp([[-4,-72],[24,-68],[41,-50],[44,-22],[38,6],[-30,10],[-44,2],[-47,-22],[-45,-44],[-28,-64]]),(u,v,X,Y)=>tn(hr,.12+noise(u*.4,v*.05)*.3+tr,X,Y,.5));else if(LG){const g=o.long===undefined?120:o.long,a=sw(0,20),c=sw(1.2,34);
  b.fill(sp(VM([[-8,-75],[24,-70],[43,-48],[46,-6],[44+a*.3,34],[40+a*.8,70],[34+c,g,1],[14+c,g-9],[-4+c,g+5,1],[-26+c,g-6],[-46+c*1.1,g+4,1],[-50+a*.8,66],[-49+a*.3,30],[-50,-8],[-46,-44],[-30,-68]])),(u,v,X,Y)=>{const n=noise((u-sw(0,20)*clamp((v-10)/90))*.34,v*.012,6);return warm(tn(hr,.08+n*.46-(v>0?.06:0)+tr,X,Y,.5),u,v,X,Y,.6)});
  for(let i=0;i<7;i++){const x=-46+i*15.5,l=g-8+hash(i,2)*16;lock(b,VM([[x*.96,20],[x+sw(i,14),64],[x*1.04+sw(i+.9,38),l]]),5.5,hr,{s:S,hl:.8,line:0})}
 }else{b.fill(sp([[-4,-74],[24,-70],[42,-50],[45,-22],[38,8],[-20,30],[-42,24],[-49,-4],[-47,-40],[-30,-66]]),(u,v,X,Y)=>tn(hr,.08+noise(u*.2,v*.2)*.26,X,Y,.5));
  curls(b,[[-26,16,105,38,-1.6,6.5,1],[-34,2,125,42,1.8,7,1.1],[-18,22,85,30,2.2,6,.9],[-38,-12,150,36,-2.4,7,.7],[36,0,75,36,-1.8,6.5,1]],dkr(hr),S,{t,w,wx,wet:o.wet})}
 b.pop();if(body){b.ID=3;body(b)}T();
 // ---- face
 const F=lp(FR,TQ,yw).map(p=>[p[0]*(K.jaw&&p[1]>12?(p[1]>30?1.24:1.14):kd&&p[1]>0?(p[1]>30?1.16:1.1):K.elder&&p[1]>24?1.2:1),(kd&&p[1]>0?p[1]*.79:p[1])+(p[1]>20?(o.jaw||0)*4+py*.4:0)]),fx=yw*8;
 b.ID=1; // ear on the near side
 if(!LG||K.style===3){b.fill(sp([[-34,-10],[-42,-11],[-45,-2],[-42,10],[-35,14]]),(u,v,X,Y)=>warm(tn(sk,.5+(u+40)*-.02-bl(u,v,-38,1,5,8)*.35+tr,X,Y),u,v,X,Y));if(yw<.35)b.fill(sp([[34,-10],[41,-11],[43,-2],[40,10],[34,14]]),(u,v,X,Y)=>tn(sk,.42+tr,X,Y))}
 const nx=yw*17,ny=(kd?15:18)+py,ex1=lerp(-17,-7,yw),ex2=lerp(17,23.5,yw),hw1=kd?13:11,hw2=lerp(hw1,kd?10.4:8.2,yw),ey=(kd?3.5:1)+py,mx=yw*12,my=(kd?26:32)+py*.9+(o.jaw||0)*1.5,lr=o.light===undefined?-1:o.light;
 const face=(u,v,X,Y)=>{let q=.66+tr+lr*(u-4)*.0052-(v)*.0016;
  q-=.42*bl(u,v,lr>0?-46:46,14,lerp(34,30,yw),60);            // turned-away side
  q-=.30*clamp((-24-v+(noise(u*.12,1)-.5)*16)/9);             // shadow cast by the fringe
  q-=.20*bl(u,v,ex1,ey-9,15,9)+.2*bl(u,v,ex2,ey-9,12,9);      // sockets
  q-=.26*bl(u,v,nx-lr*5.5,ny-5,5,13);                           // side of the nose
  q+=.16*bl(u,v,nx+lr*1.5,ny-7,3.4,15)+.13*bl(u,v,ex1-5,ey+14,14,8)+.08*bl(u,v,ex2,ey+14,9,7);
  q-=.34*bl(u,v,nx-lr*1,ny+5,8,4.5)+.2*bl(u,v,mx,my+7,9,4);     // under nose, under lip
  q+=.10*bl(u,v,mx-1,my+14,9,6);
  q-=.30*clamp((hypot(u*.95-3*yw,(v-4)*.8)-34)/9);if(K.older&&K.jaw)q-=.13*clamp((hypot(u-mx*.6,(v-20)*1.15)-19)/5)*(v>20||abs(u-mx)>20?1:0)*(v>10?1:0);if(K.beard&&v>24)q-=.2;if(kd&&!N&&abs(v-13)<5&&abs(u-6)<24&&hash(floor(u/2.4),floor(v/2.4),5)>.84)q-=.14;
  const bs=(o.blush===undefined?(kd?.6:.35):o.blush)*(bl(u,v,ex1-6,ey+16,11,6)+bl(u,v,ex2+3,ey+16,8,6));let c=tn(sk,q,X,Y,.42);if(bs>.12+by(X,Y)*.4)c=mix(c,C(K.skin===SKINS[0]||K.skin===SKINS[4]?'#d8606a':'#b04a48'),.28);
  return warm(c,u,v,X,Y)};
 b.fill(sp(F),face);
 // jaw line, broken where the light hits
 new Strand(F.slice(3,11).map(p=>[p[0],p[1]]),u=>.35+.75*sin(u*PI)).strip(b,-1,1,0,1,sk[0]);
 // nose
 b.tube([[nx-4.5,ny+2.6],[nx-.5,ny+4.2],[nx+3.6,ny+2]],.4,.7,(u,v,X,Y)=>warm(sk[1],u,v,X,Y),3);b.tube([[nx-5.4,ny-.6],[nx-5.8,ny+1.6],[nx-4.4,ny+3]],.6,.4,(u,v,X,Y)=>warm(sk[2],u,v,X,Y),3);if(yw>.5)b.tube([[nx+3.4,ny-7],[nx+4.8,ny-1],[nx+3.6,ny+2.4]],.35,.6,sk[1],3);
 b.dot(nx+lr*1.2,ny-1.5,sk[5]);b.dot(nx+lr*1.2,ny-.5,sk[5]);
 // mouth: o open 0..1, c smile -1..1, w width
 {const M=o.mouth||{},op=M.o||0,cv=M.c||0,mw=(M.w||8.5)*(kd?.72:1)*lerp(1,.9,yw),h=op*9;if(op>.05){b.fill(sp([[mx-mw,my-cv*2,1],[mx,my-1.6-op],[mx+mw,my-cv*2,1],[mx+mw*.55,my+h*.8],[mx,my+h],[mx-mw*.55,my+h*.8]]),(u,v)=>v<my+.2&&abs(u-mx)<mw*.6&&op>.35?C('#e8d8d4'):v>my+h*.55?K.lip[1]:C('#35122c'));b.curve([[mx-mw,my-cv*2],[mx,my-1.8-op],[mx+mw,my-cv*2]],K.lip[0]);b.tube([[mx-mw*.55,my+h+1.4],[mx,my+h+2.4],[mx+mw*.5,my+h+1.4]],.3,.6,K.lip[1],4)}
  else{b.tube([[mx-mw,my-cv*2.4],[mx-mw*.4,my+.2],[mx,my-.3],[mx+mw*.45,my+.2],[mx+mw,my-cv*2.4]],.55,.55,K.lip[0],4);b.fill(sp([[mx-mw*.6,my+1],[mx,my+1.2],[mx+mw*.6,my+1],[mx,my+4.4]]),K.lip[N?1:2]);b.curve([[mx-mw*.6,my-1.6],[mx-1.5,my-2.8],[mx,my-2],[mx+1.5,my-2.8],[mx+mw*.6,my-1.6]],K.lip[N?1:2],4)}}
 // eyes and brows
 const E={open:o.open===undefined?1:o.open,look:o.look||[0,0],pupil:o.pupil,red:o.eyeRed,big:o.big,lashes:N,kid:kd};
 eye(b,ex1,ey,hw1,-1,K,E);eye(b,ex2,ey,hw2,1,K,E);
 const br=o.brow||0,bh=(o.bh||0)*4+(E.open<.5?-1.5:0),by0=ey-(N?17:14.5)-bh;b.ID=4;

 [[ex1,hw1,-1],[ex2,hw2,1]].forEach(([x,q,d])=>new Strand([[x-d*q*.95,by0+br*4+1],[x-d*q*.1,by0-(N?2.4:1.5)+br*.5],[x+d*q*1.12,by0+1.5-br*2]],u=>(N||kd?1.7:2.9)*(u<.15?.6+u*2.6:u>.7?1-(u-.7)*2.9:1)).strip(b,-1,1,0,1,K.brow));
 // ---- hair in front
 b.ID=2;
 if(K.style===3){b.fill(sp([[-40,6,1],[-48,-18],[-44,-48],[-24,-68],[4,-73],[28,-67],[44,-47],[47,-16],[41,6,1],[37,-14],[30,-32],[14,-46],[yw*8,-49],[-18,-42],[-31,-26],[-37,-8]]),(u,v,X,Y)=>{const A=atan2(v+84,u-2),n=noise(A*17,3,5)*.8+noise(A*40,1,6)*.2,d=hypot(u-2,v+84);return warm(tn(hr,.14+n*.52+.2*bl(u,v,-14,-56,30,14)-abs(u)*.002+(d<22?-.15:0)+tr,X,Y,.5),u,v,X,Y,.8)});lock(b,[[-37,-26],[-41,-6],[-39,12+sin(t*2)*2]],2.6,hr,{s:S});lock(b,[[38,-24],[42,-6],[40,10+sin(t*2+1)*2]],2.4,hr,{s:S,side:-1});extras(b,K,1,{t,hr,S,a:0,c:0})}
 else if(LG){ // long straight curtain, parted off centre, one gold clasp
  const px=lerp(6,14,yw),a=sw(.4,9),c=sw(1.5,24),L=o.long===undefined?118:o.long-4;
  b.fill(sp(VM([[px-1,-77,1],[-20,-74],[-40,-58],[-49,-24],[-50,10],[-48+a*.4,44],[-46+a,80],[-40+c,L,1],[-31+c,L-14],[-30+a*1.1,70],[-30+a*.5,36],[-31,10],[-30,-8],[-26,-24],[-14,-38],[px-2,-50,1]])),HF);
  b.fill(sp(VM([[px-2,-77,1],[28,-71],[43,-53],[48,-20],[47,14],[47+a*.6,48],[46+a,82],[44+c,L-6,1],[36+c*.9,L-22],[37+a*.9,60],[38+a*.3,30],[37,4],[36,-14],[32,-30],[24,-44],[px-1,-51,1]])),HF);
  lock(b,VM([[px-4,-55],[-16,-40],[-27,-18],[-29+a*.2,14],[-26+a*.8,44+sin(t*2)]]),4.6,hr,{s:S,shine:[.12,.3]});
  lock(b,VM([[px+3,-56],[25,-46],[35,-24],[37,4],[36+a*.7,34]]),4,hr,{s:S,shine:[.15,.35],side:-1});
  lock(b,[[px-1,-60],[px-10,-44],[px-17,-27],[px-21,-12+sin(t*1.7)]],3.4,hr,{s:S});
  lock(b,VM([[-40,-34],[-48,0],[-46+a*.5,40],[-52+c*.8,86]]),5,hr,{s:S,hl:.8});
  b.curve([[px-1,-77],[px-1.5,-62],[px-1,-51]],hr[0]);
  extras(b,K,1,{t,hr,S,a,c});if(K.acc===1)b.ID=5,b.at(-37,-25,1,-1.05,1,()=>{b.fill(sp([[-9,-3.4],[9,-3.4],[11,0],[9,3.4],[-9,3.4],[-11,0]]),(u,v,X,Y)=>abs(v)>2.5||abs(u)>9.4?GOLD[1]:tn(GOLD,.72-v*.16+(abs(u+4)<1.4?.3:0),X,Y));b.ell(0,0,1.7,1.7,GOLD[1]);b.dot(-.4,-.4,GOLD[4])});
 }else{ // medium brown curls: a dark back row for volume, a crown row, then the fringe
  const c={t,w,wx,wet:o.wet};if(o.wet>.5)hr=hr.map((q,i)=>i<4?mix(q,hr[0],.22):q);b.fill(sp([[-45,8,1],[-50,-20],[-46,-50],[-27,-68],[2,-72],[27,-68],[43,-52],[45,-24],[40,4,1],[36,-26],[24,-42],[4,-46],[-18,-42],[-33,-24],[-38,8]]),(u,v,X,Y)=>tn(hr,.1+noise(u*.17,v*.17,6)*.42,X,Y,.5));
  curls(b,[[-38,-6,150,36,2.3,7,.6],[-40,-26,178,31,-2.6,7.5,.4],[-36,-44,200,32,-2.8,7.5,.3],[-28,-56,222,31,-2.8,8],[-14,-62,240,31,-3.1,8],[3,-62,268,31,3,8.5],[18,-62,296,38,2.4,7.5,.5],[31,-52,322,31,-2.7,7.5],[37,-38,342,35,2.4,7,.5],[39,-18,20,31,-2.3,6.5,.6]],dkr(hr),S,c);
  curls(b,[[-34,-18,140,35,-2.8,7,.6],[-34,-38,176,31,3.2,7.5],[-25,-52,205,34,-2.7,7.5,.4],[-11,-58,238,29,3.3,8],[7,-60,300,32,-2.8,7.5,.3],[22,-55,325,29,3.2,7.5],[32,-42,352,32,-2.7,7,.4],[35,-24,35,29,2.8,6.5,.5],[-19,-60,196,27,-3.5,7],[14,-64,262,25,3.3,7],[0,-66,285,24,-3.4,7.5]],hr,S,c);
  curls(b,[[-38,-32,100,44,1.9,6.5,1],[38,-36,82,42,-1.8,6,1],[-26,-52,128,37,-3.1,7.5,.3],[28,-52,58,34,3.1,7,.3],[-3,-60,152,35,-3.2,7.5],[12,-60,32,33,3.2,7],[-15,-56,102,39,2.8,6.8,.6],[21,-56,86,36,-3,6.5,.5],[4,-60,100,43,-2.7,6.5,.7],[-8,-62,75,28,3.4,6.5]].map((q,i)=>[q[0]+yw*3,...q.slice(1)]),hr,S,c);extras(b,K,1,{t,hr,S,a:0,c:0});
 }
 wrinkles(b,K,{yw,ey,ex1,ex2,nx,ny,mx,my,hw1,hw2,py,light:lr,op:(o.mouth||{}).o||0,tears:o.tears,t,cv:(o.mouth||{}).c||0});
 b.pop()}

// ---- cloth and shoulders, in the same units as the head (0,0 = face centre)
const knit=(X,Y)=>((X+(Y&2?Y:-Y))&3)===0?-.09:0,weave=(X,Y)=>((X^Y)&1)?.022:-.022;
const redl=(c,k)=>(0xff000000|(max(0,(c>>16&255)-6*k)<<16)|(min(255,(c>>8&255)*(1-.12*k))<<8)|min(255,(c&255)+78*k))>>>0;
const cloth=(r,f,o={})=>(u,v,X,Y)=>{let q=f(u,v)+(o.knit?knit(X,Y):weave(X,Y));if(o.red){const k=1-hypot(u-o.rx,v-o.ry)/(o.rr||110);if(k>0){const j=floor(k*4+(by(X,Y)-.5)*.6);if(j>0)return redl(tn(r,q,X,Y,.35),j*.25*o.red)}}return tn(r,q,X,Y,.35)};
// a scarf wrap: fat band with rounded shading and creases
const band=(b,p,w,r,o={})=>{const s=new Strand(p,typeof w==='function'?w:()=>w,6);new Strand(p,u=>(typeof w==='function'?w(u):w)+1/(o.s||1),6).strip(b,-1,1,0,1,r[0]);
 s.strip(b,-1,1,0,1,cloth(r,()=>.52,o));s.strip(b,-.95,-.45,.04,.97,cloth(r,()=>.72,o));s.strip(b,.35,1,0,1,cloth(r,()=>.33,o));s.strip(b,.72,1,0,1,cloth(r,()=>.16,o));s.strip(b,-.2,-.02,.1,.55,cloth(r,()=>.36,o));s.strip(b,.1,.22,.45,.9,cloth(r,()=>.36,o))};
// loose scarf end flying in the wind; k = strength, dir = sign
const tail=(b,x,y,dir,len,k,t,w,r,o={})=>{const p=[];for(let i=0;i<=5;i++){const u=i/5;p.push([x+dir*len*u*(.35+.65*k),y+len*u*(1-k)*.9+sin(t*8-u*6.5+(o.ph||0))*(.25+u)*len*.15*(.25+k)*min(1,u*4)-len*u*k*(o.up||.1)])}
 band(b,p,u=>w*(.75+.25*u),r,o);const q=sp(p,false,6),e=q[q.length-1],f=q[q.length-3],a=atan2(e[1]-f[1],e[0]-f[0]);for(let i=-2;i<=2;i++){const n=i*w*.42,X=e[0]-sin(a)*n,Y=e[1]+cos(a)*n;b.ln(X,Y,X+cos(a)*7,Y+sin(a)*7+sin(t*9+i),r[i&1?2:3])}};
function bodyH(b,K,o={}){const RUST=K.coat,TEAL=K.scarf,HC=K,t=o.t||0,w=o.wind||.3,R1={red:o.redA||0,rx:o.redX||0,ry:o.redY||120,rr:150},sk=HC.skin,br=(o.breath||0)*1.5,tr=o.tone||0;
 b.push(o.x,o.y-(K.child?7*o.s:0),o.s*(K.child?.86:1),0,(o.flip?-1:1)*(K.child?.76:1));b.ID=3;
 tail(b,-30,74,-1,92,w,t,10,TEAL,{s:o.s,knit:1,up:.25});
 // coat
 const fold=(u,v)=>.5+tr-u*.0022-(v-90)*.0012+.16*(noise(u*.07+v*.02,v*.03,7)-.5)-.3*bl(u,v,70,130,40,60)+.14*bl(u,v,-62,96-br,38,16);
 b.fill(sp([[-22,66,1],[-58,82-br],[-88,96-br],[-102,124],[-112,190,1],[112,190,1],[98,122],[82,95-br],[54,81-br],[20,66,1]]),cloth(RUST,fold,R1));
 b.curve([[-22,66],[-58,82-br],[-88,96-br],[-102,124],[-112,190]],RUST[0]);b.curve([[20,66],[54,81-br],[82,95-br],[98,122],[112,190]],RUST[0]);
 b.curve([[-70,96-br],[-74,120],[-70,160]],RUST[0]);b.curve([[-68,97-br],[-72,120],[-68,160]],RUST[3]);b.curve([[66,95-br],[72,120],[68,160]],RUST[0]);
 // shirt gap and lapels
 b.fill([[-14,74],[14,74],[8,190],[-6,190]],cloth(P.cream.map(C),(u,v)=>.42-u*.01,R1));
 b.fill(sp([[-24,68,1],[-44,92],[-30,112,1],[-26,108,1],[-8,190,1],[2,190,1],[-10,110],[-12,80]]),cloth(RUST,(u,v)=>.68-(v-80)*.002,R1));b.curve([[-24,68],[-44,92],[-30,112],[-26,108],[-8,190]],RUST[0],5);
 b.fill(sp([[22,68,1],[42,90],[30,110,1],[25,107,1],[14,190,1],[4,190,1],[10,110],[12,80]]),cloth(RUST,(u,v)=>.5-(v-80)*.002,R1));b.curve([[22,68],[42,90],[30,110],[25,107],[14,190]],RUST[0],5);
 for(let i=0;i<9;i++){b.dot(-36+i*3.4,108+i*(i>1?9:1),RUST[4])}
 // neck
 b.ID=1;b.fill(sp([[-17,24],[-18,52],[-26,72],[24,72],[17,52],[17,28]]),(u,v,X,Y)=>{let c=tn(sk,.34+tr-u*.007-.3*clamp((58-v)/14)+.12*bl(u,v,-10,62,8,14),X,Y);if(R1.red){const k=floor((1-hypot(u-R1.rx,v-R1.ry)/150)*4+by(X,Y)*.6);if(k>0)c=redl(c,k*.25*R1.red)}return c});
 // scarf wraps
 b.ID=3;const S={s:o.s,knit:1,...R1};band(b,[[-27,52],[-27,66],[0,78],[26,66],[27,50]],u=>4+6*sin(u*PI),TEAL,S);band(b,[[-34,56],[-33,78],[-4,93],[28,83],[36,54]],u=>4.5+7*sin(u*PI),TEAL,S);
 band(b,[[-20,86],[-26,104],[-23+sin(t*2)*1.5,128],[-28+sin(t*2-.6)*3,150]],u=>9+3*u,TEAL,S);
 b.pop()}
function bodyN(b,K,o={}){const COAT=K.coat,NC=K,SF=K.scarf;const t=o.t||0,w=o.wind||.3,R1={red:o.redA||0,rx:o.redX||0,ry:o.redY||120,rr:150},sk=NC.skin,br=(o.breath||0)*1.5,tr=o.tone||0;
 b.push(o.x,o.y-(K.child?7*o.s:0),o.s*(K.child?.86:1),0,(o.flip?-1:1)*(K.child?.76:1));b.ID=3;
 const fold=(u,v)=>.52+tr-u*.0024-(v-90)*.0012+.17*(noise(u*.07-v*.015,v*.025,17)-.5)-.3*bl(u,v,66,130,40,60)+.14*bl(u,v,-56,98-br,36,16);
 b.fill(sp([[-20,68,1],[-52,84-br],[-80,98-br],[-92,126],[-100,190,1],[100,190,1],[90,124],[76,97-br],[50,83-br],[18,68,1]]),cloth(COAT,fold,R1));
 b.curve([[-20,68],[-52,84-br],[-80,98-br],[-92,126],[-100,190]],COAT[0]);b.curve([[18,68],[50,83-br],[76,97-br],[90,124],[100,190]],COAT[0]);
 b.curve([[-62,98-br],[-66,124],[-62,190]],COAT[0]);b.curve([[62,97-br],[66,124],[62,190]],COAT[0]);
 // overlapping front with gold stitched edge and toggles
 b.fill([[-4,84],[22,84],[26,190],[2,190]],cloth(COAT,(u,v)=>.62-u*.006,R1));b.curve([[-4,84],[-1,130],[2,190]],COAT[0]);for(let i=0;i<14;i++)b.ln(-1+i*.3,92+i*7,-.6+i*.3,95+i*7,GOLD[3]);
 for(let i=0;i<4;i++){const y=106+i*22;b.fill(sp([[-7,y],[-2,y-2.6],[11,y-2.6],[14,y],[11,y+2.6],[-2,y+2.6]]),(u,v)=>v<y-1?GOLD[3]:GOLD[1]);b.ell(3,y,2,2,GOLD[4])}
 b.ID=1;b.fill(sp([[-14,24],[-14,52],[-24,74],[22,74],[14,52],[14,28]]),(u,v,X,Y)=>{let c=tn(sk,.36+tr-u*.007-.3*clamp((58-v)/14),X,Y);if(R1.red){const k=floor((1-hypot(u-R1.rx,v-R1.ry)/150)*4+by(X,Y)*.6);if(k>0)c=redl(c,k*.25*R1.red)}return c});
 b.ID=3;const S={s:o.s,...R1};band(b,[[-24,52],[-26,68],[0,80],[25,68],[25,50]],u=>4+5.5*sin(u*PI),SF,S);
 b.fill(sp([[-40,66,1],[-30,88],[-14,102],[2,112,1],[20,100],[34,86],[40,64,1],[24,80],[0,88],[-24,82]]),cloth(SF,(u,v)=>.6-u*.006-(v-84)*.012+.2*(noise(u*.12+v*.1,v*.05,4)-.5),R1));b.curve([[-40,66],[-30,88],[-14,102],[2,112],[20,100],[34,86],[40,64]],SF[0]);
 for(let i=0;i<12;i++){const k=i/11,x=lerp(-34,36,k),y=84+24*sin(k*PI);b.dot(x,y-1,GOLD[4]);b.dot(x+1,y-1,GOLD[1])}
 b.pop()}
// a whole bust: head + shoulders. o as for head(), plus hx,hy head offset from the shoulders
const bust=(b,who,o)=>{const K=KIT(who,o);return head(b,K,{...o,x:o.x+(o.hx||0)*(o.flip?-1:1),y:o.y+(o.hy||0)},q=>(K.long?bodyN:bodyH)(q,K,o))};
// ---- the empty sea
const SKY=R('0a0c22 0e1330 141c42 1d2a58 2a3d70 3d5688 5876a0 7f9cb8 a9c0cc'),BONE=R('24244a 3d4168 666f94 98a3ba c8cfd4 eeece0'),WD=R('120e22 221a34 3a2a44 573f52 7a5c62 a4847c'),SAND=R('0e1028 171c3c 232c54 33406c 495c86 6b83a4 9cb4c4'),FOG=R('1c2344 2d375e 465380 6b7aa2 98a8c4 c4d0dc'),SAIL=R('2a2844 484868 72748e a0a2b0 ccc8c4 ece4d4'),DRK=R('06060f 0b0c1c 12142a 1b2040 2a3560');
const haze=(b,c,a)=>{const n=[a-.06,a,a+.06];for(let i=0;i<b.d.length;i++)if(b.d[i])b.d[i]=mix(b.d[i],c,a);return b};
const sky=(b,hor,o={})=>{const mx=o.mx||0,my=o.my||0,mr=o.mr||0;b.px((x,y)=>{if(y>=hor)return 0;const k=y/hor;let q=.02+(o.lo||0)+(o.k||.68)*Math.pow(k,1.7);if(mr){const d=hypot(x-mx,(y-my))/mr;q+=.42*Math.exp(-d*.55)+(d<1.5?.05:0)}
  const n=noise(x*.011+3,y*.05,21)*.6+noise(x*.035,y*.12,22)*.4,cl=clamp((n-.52)*5)*(1-abs(k-.5)*1.1);q+=cl*.13;const e=noise(x*.011+3,(y-3)*.05,21)*.6+noise(x*.035,(y-3)*.12,22)*.4;if(cl>.05&&e<n-.03)q+=.05;
  return tn(SKY,q,x,y,.8)});
 const r=rng(o.seed||5);for(let i=0;i<(o.stars||150);i++){const x=r()*b.w,y=r()*hor*.8,q=r();if(mr&&hypot(x-mx,y-my)<mr*1.6)continue;b.dot(x,y,SKY[q>.8?8:q>.4?6:5]);if(q>.95){b.dot(x-1,y,SKY[5]);b.dot(x+1,y,SKY[5]);b.dot(x,y-1,SKY[5]);b.dot(x,y+1,SKY[5])}}return b};
// the moon is a button: raised rim, four holes, crossed thread
const moon=(b,x,y,r)=>{const M=R('5f78a0 8aa4bc b4c6cc d6dcd2 efead2 fffbe8'),big=r>24;
 b.fill([[x-r-1,y-r-1],[x+r+1,y-r-1],[x+r+1,y+r+1],[x-r-1,y+r+1]],(u,v,X,Y)=>{const dx=(u-x)/r,dy=(v-y)/r,d=hypot(dx,dy);if(d>1)return 0;const li=-(dx*.6+dy*.8)/(d||1);let q=.74;
  q-=.2*noise(dx*3.2+9,dy*3.2,31)*(big?1.3:.8);if(big)q-=.24*bl(dx,dy,.42,.34,.3,.22)+.2*bl(dx,dy,-.5,-.12,.22,.3)+.16*bl(dx,dy,-.1,.6,.34,.16);
  if(d>.95)q=.42+li*.12;else if(d>.8)q+=.1+li*.13;else if(d>.74)q-=.18+li*.2;
  for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const h=hypot(dx-a*.23,dy-c*.23);if(h<.115)return SKY[h>.085&&(dx-a*.23)+(dy-c*.23)>0?6:2];if(h<.15)q+=((dx-a*.23)+(dy-c*.23)>0?.12:-.14)}
  return tn(M,q,X,Y,.6)});
 const s=r*.23;for(const[a,c]of[[-1,1],[1,1]]){const f=(o,k)=>{b.ln(x-a*s+o,y-c*s,x+a*s+o,y+c*s,k)};if(big){for(let i=-2;i<=2;i++)f(i,i===-2?M[0]:i===2?M[1]:M[4]);for(let i=0;i<9;i++){const k=lerp(-1,1,i/8);b.dot(x+a*s*k,y+c*s*k,M[2])}}else f(0,M[1])}return b};
// planked hull shading in the hull's own space, so planks tilt with the ship
const plank=(seed,o={})=>(u,v,X,Y)=>{const V=v-u*u*.0011,h=o.h||7,r=floor(V/h),f=V-r*h,L=34+hash(r,seed)*16,c=floor((u+hash(r,seed,2)*40)/L),e=(u+hash(r,seed,2)*40)-c*L,p=hash(c,r,seed);
 if(o.holes&&p>.93&&v>-18&&v<26)return e<2||f<1?WD[2]:DRK[0];let q=.5+(p-.5)*.26-v*.004-(o.dx||.0012)*u+(noise(u*.18,V*.9,seed)-.5)*.16;if(f<1)q-=.32;else if(f<2)q+=.13;if(e<1)q-=.25;if((e>2&&e<3.2)&&f>2.4&&f<4)q-=.35;
 const g=noise(u*.06,v*.09,seed+4)*.7+(v-6)*.018;if(g>.62){const m=['#101c2c','#172f3a','#23484a','#3e6a60'].map(C);return m[clamp(floor((g-.62)*7+q*2+(by(X,Y)-.5)*.6),0,3)]}return tn(WD,q,X,Y,.5)};
// a stranded ship, bow to the right, about 210 units long, keel near v=36
function ship(b,o={}){const s=o.seed||1,t=o.t||0,un=o.un||0,cut=(u,v)=>un&&noise(u*.09,v*.09,s+40)*.55+clamp((-v+40)/190)*.7<un*1.25;
 const F=f=>un?(u,v,X,Y)=>cut(u,v)?0:f(u,v,X,Y):f;
 // masts, yards, torn patched sails
 (o.masts||[[-42,-118],[14,-140],[62,-96]]).forEach(([x,top],i)=>{const m=x+((hash(i,s)-.5)*8);
  b.tube([[x,-24],[m,top]],2.6,1.2,F((u,v,X,Y)=>tn(WD,.5-(u-lerp(x,m,(v+24)/(top+24)))*.13+(hash(floor(v/9),i)-.5)*.14,X,Y)),2);
  [.42,.76].forEach((k,j)=>{const y=lerp(-24,top,k),X0=lerp(x,m,k),w=30-j*9,ti=(hash(i,j,s)-.5)*10;const h=(j?26:30),bl_=sin(t*1.3+i+j)*2;
   if(hash(i,j+7,s)>.18){const p=[[X0-w+3,y+1-ti,1],[X0+w-3,y+1+ti,1],[X0+w-5+bl_,y+h*.5],[X0+w-9+bl_,y+h,1],[X0+w*.3+bl_,y+h*.62],[X0+w*.1+bl_,y+h*1.05,1],[X0-w*.4+bl_,y+h*.66],[X0-w+7+bl_,y+h*.95,1],[X0-w+6+bl_,y+h*.4]];
    b.fill(sp(p,true,4),F((u,v,X,Y)=>{const a=floor((u+90)/13),c=floor((v+200)/12),z=hash(a,c,s);if(noise(u*.16,v*.16,s+i)>.78)return 0;let q=.5+(z-.5)*.2+sin((u-X0)*.16+t+j)*.12-(u-X0)*.004;const e=((u+90)%13+13)%13,f=((v+200)%12+12)%12;if(z>.7&&(e<1||f<1))return(floor(u+v)&1)?SAIL[1]:SAIL[4];if(z>.7)q-=.14;return tn(o.sail||SAIL,q,X,Y,.6)}))}
   b.tube([[X0-w,y-ti],[X0+w,y+ti]],1.3,1.1,F(()=>WD[3]),2)});
  if(!un){b.ln(m,top+4,x-26,-26,WD[1]);b.ln(m,top+4,x+26,-28,WD[1]);b.curve([[m,top+8],[x+40,-60+i*9],[x+46,-30]],WD[1],5)}});
 // hull
 const hull=[[-104,-46,1],[-70,-40],[-20,-25],[40,-26],[92,-44],[112,-58,1],[104,-24],[88,8],[62,32],[34,40,1],[-72,40,1],[-94,18],[-100,-10]];
 b.fill(sp(hull),F(plank(s,{holes:1})));
 // stern cabin with empty windows, rail, wale and bowsprit
 b.fill([[-106,-68],[-60,-60],[-58,-36],[-104,-44]],F(plank(s+3)));for(let i=0;i<3;i++){const x=-98+i*13;b.fill([[x,-60+i*2],[x+7,-59+i*2],[x+7,-49+i*2],[x,-50+i*2]],o.lamp&&i===1?C('#e6a93a'):DRK[0]);b.ln(x+3.5,-60+i*2,x+3.5,-50+i*2,WD[2]);b.ln(x,-49+i*2,x+7,-48+i*2,WD[4])}
 const w1=sp([[-104,-46],[-70,-40],[-20,-25],[40,-26],[92,-44],[112,-58]],false);if(!un){w1.forEach((p,i)=>{if(i%2===0)b.ln(p[0],p[1],p[0],p[1]-7,WD[2])});b.curve([[-104,-53],[-70,-47],[-20,-32],[40,-33],[92,-51],[114,-66]],WD[4]);}
 b.tube([[-104,-44],[-70,-38],[-20,-23],[40,-24],[92,-42],[112,-56]],1.6,1.6,F((u,v,X,Y)=>WD[4]),6);b.tube([[-101,-22],[-60,-14],[0,-6],[50,-9],[100,-28]],1.1,1.1,F(()=>WD[1]),6);
 b.tube([[100,-52],[150,-82]],2.2,.9,F(()=>WD[3]),2);
 // the big wound in the side, ribs showing
 if(o.wound!==0){const h=[[8,-12,1],[22,-6],[40,-14,1],[52,4],[44,20,1],[26,26],[10,18,1],[-2,6]];b.fill(sp(h,true,4),F((u,v,X,Y)=>tn(DRK,.1+(v<-4?.1:0),X,Y)));[4,16,28,40].forEach(x=>b.curve([[x,-10],[x+5,6],[x+1,22]],WD[3],5));b.curve([[8,-12],[22,-6],[40,-14]],WD[4],4);b.ln(2,8,48,2,WD[2])}
 return b}
// whale ribs marching away; list of [x, base y, height, lean]
const ribs=(b,L)=>{L.forEach(([x,y,h,l,w])=>{const p=[[x,y],[x-l*h*.34,y-h*.42],[x-l*h*.16,y-h*.82],[x+l*h*.24,y-h]],s=new Strand(p,u=>(w||h*.055)*(u<.1?1.25:1.05-u*.8),7),K=F=>s.strip(b,...F);
  new Strand(p,u=>(w||h*.055)*(u<.1?1.25:1.05-u*.8)+1,7).strip(b,-1,1,0,1,BONE[0]);const f=q0=>(u,v,X,Y)=>tn(BONE,q0+(noise(u*.12,v*.3,8)-.5)*.3,X,Y,.5);K([-1,1,0,1,f(.5)]);K([-1,-.35,0,.98,f(l<0?.3:.82)]);K([.35,1,0,1,f(l<0?.8:.28)]);if(h>60){K([-.1,.05,.2,.7,f(.35)])}});return b};
// seabed in perspective: rippled wet sand with tide pools that mirror the sky
const ground=(b,hor,o={})=>{const sd=o.seed||3,cx=o.cx===undefined?b.w/2:o.cx,pl=o.pool===undefined?.57:o.pool,dz=y=>900/(y-hor+6),P1=(x,y)=>{const z=dz(y),u=(x-cx)*z*.011;return noise(u*.3+20+noise(u*.9,z*.5,sd+6)*.8,z*.34+(o.pz||0),sd)*.7+noise(u*1.1+40,z*.9,sd+1)*.3};
 b.px((x,y)=>{if(y<hor)return 0;const z=dz(y),u=(x-cx)*z*.011,k=(y-hor)/(b.h-hor),far=clamp((z-46)/40),n=P1(x,y)*(1-far)+far*.4;
  if(n>pl){const st=1+k*2;if(P1(x,y-st)<=pl)return SAND[1];if(P1(x,y+st*.6)<=pl)return SAND[5];let q=.66-k*.46;if(o.mx!==undefined)q+=.5*Math.exp(-abs(x-o.mx)/(14+k*40))*(hash((x+y)>>2,y)*.7+.45);q+=(noise(x*.03,y*.6,9)-.5)*.12;return tn(SKY,q,x,y,.8)}
  const w=sin(z*(2.6-far)+noise(u*1.3,z*.8,sd+2)*8+u*.4)*(1-far),near=clamp((pl-n)*11);let q=.42-k*.14+w*.1+(noise(u*3,z*2.5,sd+3)-.5)*.13*(1-far);if(o.mx!==undefined)q+=.24*Math.exp(-abs(x-o.mx)/80)*(1-k*.4);q-=(1-near)*.17;if(k<.16)q+=(.16-k)*1.5;
  const h=hash(x,y,sd);if(h>.995)q+=.25;else if(h<.012)q-=.2;return tn(SAND,q,x,y,.6)});return b};
// a drift of sand and wrack where something heavy sits
const drift=(b,x,y,w,h,sd=1)=>{const p=[[x-w,y+h*.5,1]];for(let i=1;i<9;i++)p.push([x-w+w*2*i/9,y-h*sin(i/9*PI)*(.55+hash(i,sd)*.6)]);p.push([x+w,y+h*.5,1],[x,y+h]);b.fill(sp(p,true,4),(u,v,X,Y)=>tn(SAND,.5-(v-y+h)/h*.17+(noise(u*.12,v*.4,sd)-.5)*.3,X,Y,.6));for(let i=0;i<w/5;i++){const X=x-w*.85+hash(i,sd,3)*w*1.7,Y=y+h*.35-hash(i,sd,4)*h*.5;b.ell(X,Y,2,1.2,SAND[hash(i,sd,5)>.5?1:0]);b.dot(X-.5,Y-1.4,SAND[5])}};
// drifting mist bank between y0 and y1, dithered
const mist=(b,y0,y1,t,a,r,sd=0,sp_=6)=>b.px((x,y,c)=>{const k=(y-y0)/(y1-y0),e=sin(k*PI),n=noise((x+t*sp_)*.018,y*.06+sd,50+sd)*.7+noise((x-t*sp_*.6)*.05,y*.13,51+sd)*.3,q=a*e*clamp((n-.25)*2);const j=floor(q*5+(by(x,y)-.5)*.9);return j>0?mix(c,r,j*.19):0},0,y0,b.w,y1);
const kelp=(b,x,y,h,t,r,w=3)=>{const p=[];for(let i=0;i<=4;i++)p.push([x+sin(t*1.1+i*.9+x)*i*1.6,y-h*i/4]);const s=new Strand(p,u=>w*(1-u*.8),4);s.strip(b,-1,1,0,1,r[1]);s.strip(b,-1,-.3,0,1,r[3]);for(let i=1;i<8;i++){const q=s.c[min(s.c.length-1,i*2)],d=i&1?1:-1;b.tube([[q[0],q[1]],[q[0]+d*w*2.2,q[1]-w*1.6],[q[0]+d*w*3.4,q[1]-w*.6]],w*.55,.2,r[i%3?1:2],3)}};

// ---- film grammar
const F=memo('film',()=>new Buf()),on2=t=>floor(t*12+1e-6)/12; // acting runs on twos (12 drawings a second), camera on ones
const pop=(t,a,b)=>{t=seg(t,a,b);return t<=0?0:t>=1?1:1+pow3(t-1)*2.7+Math.pow(t-1,2)*1.7},pow3=x=>x*x*x; // overshoots, then settles
const key=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ease(seg(t,k[i-1][0],k[i][0])));return k[k.length-1][1]};
const S_=(k,f,w=W,h=H)=>memo('nk_'+k,()=>f(new Buf(w,h)));
// brighten what is already drawn with a coloured, banded light
const lamp=(b,x,y,r,c,a,sy=1)=>{const ir=1/(r*r),R2=c&255,G2=c>>8&255,B2=c>>16&255;b.px((X,Y,o)=>{if(!o)return 0;const q2=((X-x)**2+((Y-y)*sy)**2)*ir;if(q2>=1)return 0;const d=1-Math.sqrt(q2),k=floor(d*d*6*a+by(X,Y)*.9)/6;if(k<=0)return 0;const q=o&255,w=o>>8&255,z=o>>16&255;return(0xff000000|(min(255,z+(z*.7+34)*B2/255*k)<<16)|(min(255,w+(w*.7+34)*G2/255*k)<<8)|min(255,q+(q*.7+34)*R2/255*k))>>>0},x-r,y-r/sy,x+r+1,y+r/sy+1)};
const tone=(b,c,a)=>{for(let i=0;i<b.d.length;i++)if(b.d[i])b.d[i]=mix(b.d[i],c,a)};
// close-up thread: twisted cord w px thick with a glow, for shots where the kit's 1px thread is too fine
const cord=(b,p,w,t,o={})=>{const s=new Strand(p,()=>w,8),n=s.c.length;let L=0;const q=b.ID;b.ID=9;new Strand(p,()=>w+1,8).strip(b,-1,1,0,1,THR[0]);s.strip(b,-1,1,0,1,THR[2]);s.strip(b,-.9,-.1,0,1,THR[3]);const pu=o.pulse===undefined?-1:o.pulse;
 for(let i=0;i<n-1;i++){const a=s.c[i],c=s.c[i+1],l=hypot(c[0]-a[0],c[1]-a[1]);for(let k=0;k<l;k+=1){L++;if(L%(round(w*2)+2)<1.5){const u=k/l,x=lerp(a[0],c[0],u),y=lerp(a[1],c[1],u),m=s.n[i],T=[m[1],-m[0]];b.ln(x+m[0]*w-T[0]*w*.6,y+m[1]*w-T[1]*w*.6,x-m[0]*w+T[0]*w*.6,y-m[1]*w+T[1]*w*.6,THR[1])}}
  const hot=pu>=0&&abs(i/n-pu)<.05;if(hot)b.ln(a[0],a[1],c[0],c[1],THR[5]);else if(w>=1.5)b.dot(a[0]+s.n[i][0]*-w*.5,a[1]+s.n[i][1]*-w*.5,THR[4])}
 b.ID=q;return s};
const knot=(b,x,y,r,a=0)=>{const q=b.ID;b.ID=9;b.at(x,y,1,a,1,()=>{b.ell(0,0,r*1.25+1,r+1,THR[0]);b.ell(0,0,r*1.25,r,THR[2]);b.ell(-r*.2,-r*.25,r*.85,r*.6,THR[3]);b.tube([[-r*.9,-r*.6],[0,-r*.1],[r*.7,r*.8]],r*.34,r*.3,THR[1],3);b.tube([[-r*.7,-r*.75],[r*.1,-r*.3],[r*.95,r*.45]],r*.2,r*.2,THR[4],3);b.dot(-r*.4,-r*.5,THR[5])});b.ID=q};
// rounded limb: five bands from shadow to light across a strand
const cyl=(b,p,wf,r,o={})=>{const w=typeof wf==='function'?wf:u=>lerp(wf[0],wf[1],u),n=o.n||6,s=new Strand(p,w,n),k=o.side||1;if(o.line!==0)new Strand(p,u=>w(u)+1/(o.s||1),n).strip(b,-1,1,0,1,r[0]);const f=o.f,z=o.q||0;
 [[-1,1,.52],[-.95,-.55,.62],[-.55,.05,.76],[.35,1,.36],[.72,1,.2]].forEach(([a,c,q])=>s.strip(b,a*k,c*k,0,1,(u,v,X,Y)=>{let g=tn(r,q+z+(f?f(u,v,X,Y):0),X,Y,.5);return g}));return s};
const vig=()=>memo('nk_vig',()=>{const b=new Buf();b.px((x,y)=>{const k=floor(clamp((hypot((x-240)/300,(y-135)/165)-.66)*1.5)*5+(by(x,y)-.5)*.5+.5);return k>0?((k*20<<24)|(SKY[0]&0xffffff))>>>0:0});const c=mk(W,H);b.put(ctx(c));return c});

// a closed fist holding the thread, seen from the thumb side; wrist at 0,0, knuckles toward +x
const fist=(b,sk,sl,o={})=>{const f=(u,v)=>(noise(u*.12,v*.12,5)-.5)*.1;b.ID=6;cyl(b,[[-64,14],[-34,6],[-4,1]],u=>16.5-u*3.5,sk,{f});
 // palm side of a closed hand: the block of the hand, four fingers folded back into it, thumb across (or under a rung with o.grip)
 b.fill(sp([[-12,-12],[2,-17],[22,-21],[37,-17],[42,-4],[41,12],[34,22],[16,24],[-2,18],[-12,12]]),sk[0]);b.fill(sp([[-12,-11],[2,-16],[22,-20],[36,-16],[41,-4],[40,12],[33,21],[16,23],[-2,17],[-12,11]]),(u,v,X,Y)=>tn(sk,.52-v*.008-bl(u,v,14,4,9,20)*.3+f(u,v),X,Y,.5));
 for(let i=3;i>=0;i--){const y=-13+i*9.6,kx=[36,39,38,34][i],tx=[13,12,13,15][i];cyl(b,[[tx,y+1.2],[(kx+tx)/2,y+.4],[kx,y]],u=>4.5+u*.3,sk,{n:4,f,q:.06-i*.02,side:-1});b.ell(kx-1,y,4.6,4.5,(u,v,X,Y)=>tn(sk,.8-(v-y)*.05-i*.03,X,Y));b.ell(tx+.6,y+1.2,4.2,4.3,(u,v,X,Y)=>tn(sk,.62-(v-y)*.05-i*.02,X,Y));b.curve([[27,y-3],[25.8,y],[27,y+3]],sk[2],3);b.ln(tx,y+6,kx+1,y+4.9,sk[0])}
 if(o.grip)cyl(b,[[-6,-9],[5,-14],[9,-4],[8,7]],u=>6.4-u*1.4,sk,{n:6,f});
 else{cyl(b,[[-6,-8],[8,-13],[20,-8],[27,2]],u=>7-u*1.8,sk,{n:6,f});b.ell(26,.4,2.6,1.7,sk[5],.9)}
 b.fill(sp([[-150,28],[-70,-14],[-40,-19],[-31,-16,1],[-26,4],[-30,24,1],[-44,30],[-140,90]]),cloth(sl,(u,v)=>.66-(v-2)*.011+.2*(noise(u*.07,v*.06,3)-.5)));b.curve([[-70,-14],[-40,-19],[-31,-16],[-26,4],[-30,24],[-44,30]],sl[0]);b.curve([[-42,-18],[-37,4],[-42,29]],sl[0]);b.curve([[-41,-17],[-36,4],[-41,28]],sl[3])};
const breath=(b,x,y,t,dir=1)=>{if(t<0||t>1.6)return;const k=t/1.6;b.px((X,Y,c)=>{const dx=(X-x-dir*(8+k*42))/(9+k*26),dy=(Y-y+k*9)/(6+k*13),d=1-dx*dx-dy*dy;if(d<=0)return 0;const q=d*(1-k)*1.5*(.35+noise(X*.09-t*3*dir,Y*.11,71));return q>by(X,Y)*.8+.12?mix(c,FOG[5],.42):0},x-60,y-40,x+95,y+30)};
const drip=(b,x,y,t,c)=>{t=((t%1.3)+1.3)%1.3;if(t<.55){b.box(x,y,2,1+t*5,c)}else{const q=(t-.55),Y=y+3+q*q*420;b.ID=8;b.box(x,Y,2,4,c);b.dot(x,Y+3,WHITE)}};
// soft far background shared by the close shots: big shapes only, like a shallow lens
const bokehBuf=o=>{const b=new Buf(560,320);sky(b,o.h,{mx:o.mx,my:o.my,mr:o.mr,stars:50,lo:.02});if(o.mr)moon(b,o.mx,o.my,o.mr);ground(b,o.h,{mx:o.mx,seed:o.s,pool:.53});if(o.ship){const q=new Buf(560,330);q.at(...o.ship,()=>ship(q,{seed:o.sd||2,wound:o.w}));haze(q,SKY[3],.62);b.spr(q,-40,0)}if(o.ribs){const q=new Buf(560,330);ribs(q,o.ribs);haze(q,SKY[3],.5);b.spr(q,-20,0)}return b},bokeh=(k,o)=>S_('bk'+k,()=>bokehBuf(o),1,1);

// ---- backs of heads and shoulders, for over-the-shoulder shots and the title
function backHead(b,who,o){const K=KIT(who,o),t=o.t||0,w=o.wind||.3,wx=o.wx||-1,sw=(ph,a)=>wx*a*w*(1+.55*sin(t*5+ph)+.25*sin(t*8+ph*2)),S=o.s,tr=o.tone||0;b.push(o.x,o.y,S,o.r||0,o.flip?-1:1);
 if(K.straight){const hr=K.hair,L=(o.long||150)*(K.hk<1?.35+K.hk*.65:1),c=sw(1.2,34),a=sw(0,14);b.ID=2;b.fill(sp([[0,-76],[-26,-71],[-44,-50],[-50,-16],[-47,18],[-41+a*.3,48],[-45+a*.7,84],[-47+c*.6,L-40],[-42+c,L,1],[-24+c,L-12],[-8+c,L+7,1],[10+c,L-9],[28+c,L+3,1],[44+c*.7,L-44],[43+a*.6,84],[40+a*.3,48],[46,18],[50,-16],[44,-50],[26,-71]]),(u,v,X,Y)=>{const cu=u-c*clamp((v-20)/(L-20))**1.5,n=noise(cu*.3,v*.012,12),m=noise(cu*.8,v*.02,13),s=-38+cu*cu*.013+m*7;let q=.1+n*.42+m*.16+tr-abs(cu)*.0012;if(v>s&&v<s+15)q+=.34*sin((v-s)/15*PI)*(1-abs(cu+12)/70);if(v>L*.55&&n>.6)q+=.1;return tn(hr,q,X,Y,.5)});
  for(let i=0;i<6;i++){const x=-44+i*17;lock(b,[[x*.9,-10+abs(x)*.4],[x*1.05+a*.4,50],[x+c*.6,L-36],[x*.94+c*1.06,L+hash(i,9)*12]],4.6,hr,{s:S,hl:.85,line:0,side:i%2?1:-1})}
  extras(b,K,0,{t,hr,S,a,c});if(K.acc===1)b.ID=5,b.at(o.clip||-38,-26,1,-1.1,1,()=>{b.fill(sp([[-10,-3.6],[10,-3.6],[12,0],[10,3.6],[-10,3.6],[-12,0]]),(u,v,X,Y)=>abs(v)>2.6?GOLD[1]:tn(GOLD,.72-v*.16,X,Y));b.ell(0,0,1.8,1.8,GOLD[1])});
 }else{const hr=K.hair,c={t,w,wx};b.ID=2;b.fill(sp([[-42,20],[-49,-14],[-46,-48],[-28,-70],[2,-76],[28,-71],[45,-50],[48,-18],[42,18],[22,36],[-20,38]]),(u,v,X,Y)=>tn(hr,.08+tr+noise(u*.17,v*.17,6)*.36,X,Y,.5));
  // rows laid like shingles from the nape up; each lock hangs from its root, waves and winds up at the tip
  const row=(n,rx,ry,cy,a0,a1,len,q,r,sd)=>{const L=[];for(let i=0;i<n;i++){const k=(i+.5)/n,h=j=>hash(i,sd,j),a=lerp(a0,a1,k)+(h(1)-.5)*10,A=a*PI/180,cx=cos(A)*rx,Yy=cy+sin(A)*ry,out=atan2(Yy+22,cx),dir=atan2(sin(out)*.75+.62,cos(out))*180/PI;L.push([cx,Yy,dir+(h(2)-.5)*34,len*(.8+h(3)*.5),(h(4)>.5?1:-1)*(1.7+h(5)*1.5),q*(.85+h(6)*.3),.45+h(7)*.7])}curls(b,L,r,S,c)};
  row(9,34,20,14,170,10,34,7,dkr(hr),1);row(11,37,42,-22,172,368,36,7.5,dkr(hr),3);row(7,31,16,2,165,15,40,7,hr,2);row(9,33,34,-24,168,372,34,7.5,hr,5);row(6,26,12,-18,160,20,42,7,hr,4);row(7,22,20,-36,180,360,33,7.5,hr,7);
  curls(b,[[-14,-40,118,40,2.4,7.5,.7],[14,-42,60,38,-2.6,7.5,.6],[-4,-46,96,42,-2.3,7.5,.8],[-10,-52,190,28,-3,7],[8,-54,340,30,2.9,7,.3],[3,-52,70,30,2.8,7,.4]],hr,S,c);}
 b.pop()}
const backBody=(b,who,o)=>{const K=KIT(who,o),N=K.long,r=K.coat,SF=K.scarf,t=o.t||0;b.push(o.x,o.y,o.s,0,K.child?.8:1);b.ID=3;if(!N)tail(b,-26,70,o.wx||-1,96,o.wind||.3,t,11,SF,{s:o.s,knit:1,up:.2});
 b.fill(sp([[-22,58,1],[-56,78],[-84,94],[-97,124],[-108,200,1],[108,200,1],[97,124],[84,94],[56,78],[22,58,1]]),cloth(r,(u,v)=>.5+(o.tone||0)-abs(u)*.0012-(v-90)*.001+.18*(noise(u*.07,v*.03,27)-.5)-.24*bl(u,v,0,150,9,90)));b.curve([[0,84],[1,140],[0,200]],r[0]);
 band(b,[[-28,50],[-26,66],[0,76],[26,66],[28,50]],u=>5+7*sin(u*PI),SF,{s:o.s,knit:!N});if(!N){band(b,[[-30,60],[-20,80],[4,86],[30,64]],u=>4+7*sin(u*PI),SF,{s:o.s,knit:1});}b.pop()};
const grade=(b,ids,c,a)=>{const S=new Uint8Array(256);ids.forEach(i=>S[i]=1);for(let i=0;i<b.d.length;i++)if(S[b.id[i]])b.d[i]=mix(b.d[i],c,a)};
const reid=(b,from,to)=>{for(let i=0;i<b.id.length;i++)if(from.includes(b.id[i]))b.id[i]=to};
const talk=(t,a,b,n)=>t<a||t>b?0:.16+.55*abs(sin((t-a)/(b-a)*n*PI))*(.7+.3*sin(t*13));

// ---- the Fray. Anything it reaches is drawn out into loose threads.
const undo=(b,s,X,Y,k,t,o={})=>{const th=s.th||(s.th=(()=>{const a=new Float32Array(s.w*s.h);for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)a[y*s.w+x]=.55*noise(x*.05,y*.16,77)+.45*(o.top===undefined?.75*(x/s.w)+.25*(y/s.h):o.top*(y/s.h)+(1-o.top)*(x/s.w));return a})());X=round(X);Y=round(Y);const dx=o.dx===undefined?-130:o.dx,dy=o.dy===undefined?-50:o.dy;
 for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const c=s.d[y*s.w+x];if(!c)continue;const e=k-th[y*s.w+x];if(e<=0){const a=x+X,d=y+Y;if(a>=0&&d>=0&&a<b.w&&d<b.h){b.d[d*b.w+a]=c;b.id[d*b.w+a]=b.ID}continue}
  if(e>.26||(y*3+(x>>5))%5>1)continue;if(e>.12&&(y*3+(x>>5))%5!==0)continue;const q=e/.26,a=floor(x+X+dx*q*q),d=floor(y+Y+dy*q*q+sin(x*.07+t*6+y)*q*9);for(let i=0;i<5;i++)if(a+i>=0&&d>=0&&a+i<b.w&&d<b.h){b.d[d*b.w+a+i]=mix(c,FOG[4],q*.8+.1);b.id[d*b.w+a+i]=b.ID}}};
const fray=(b,front,t,o={})=>{const Y1=o.y1||b.h,FX=new Float32Array(b.h);for(let y=0;y<b.h;y++)FX[y]=front(y);b.px((x,y,c)=>{if(x>FX[y]+58)return 0;const n=noise(x*.017-t*.9,y*.026+t*.25,81)*.62+noise(x*.05-t*1.5,y*.07+t*.5,82)*.38,d=(FX[y]-x)/54+(n-.5)*2.1;if(d<=0)return 0;const n2=noise(x*.017-t*.9+.12,y*.026+t*.25+.16,81);const rd=abs((y*.13+n*11+x*.004)%1-.5);let q=.33+(n-.45)*.45+(n-n2)*1.7-clamp(d-1.2)*.12+(o.q||0);if(d<.2)q+=.2;if(rd<.07)q+=.13;else if(rd<.16)q-=.07;return tn(FOG,q,x,y,.7)},0,0,b.w,Y1);
 for(let i=0;i<34;i++){const y=hash(i,6)*Y1,x=front(y)-8,l=26+hash(i,7)*64,w=t*7+i*1.9;b.curve([[x-30,y],[x+l*.3,y+sin(w)*4],[x+l*.7,y+sin(w-1.4)*7-4],[x+l,y+sin(w-2.6)*9-9]],i%4?FOG[4]:FOG[5],5)}};
const streaks=(b,t,n,c,sp=620,len=46)=>{for(let i=0;i<n;i++){const u=(t*sp*(1+hash(i,3)*.6)+hash(i,1)*900)%(W+200)-120,y=30+hash(i,2)*205;b.ln(u,y,u+len*(.4+hash(i,5)),y+(hash(i,4)-.5)*3,c[i%c.length])}};

// ---- small acting figures for the running shot: jointed, about 95 px tall, head from the same rig as the close-ups
const swg=(a,L)=>[sin(a)*L,cos(a)*L];
// o: {x,y (feet line), p run phase, lean, wind, arm:[near,far] target offsets from shoulder or null, fall 0..1, open, mouth}
// joint angles in radians. legs [near,far] = [thigh, knee], arms [near,far] = [upper arm, elbow]; 0 hangs down, positive swings forward (to the right). hip = height above the feet line
const POSES={stand:(t,p)=>({hip:36+sin(t*2)*.5,lean:.02,legs:[[.1,.12],[-.1,.06]],arms:[[.08+sin(t*2)*.03,.3],[-.06,.35]]}),
 walk:(t,p)=>({hip:36-abs(cos(p))*1.6,lean:.1,legs:[[.5*sin(p),.15+.8*max(0,cos(p-.35))],[-.5*sin(p),.15+.8*max(0,-cos(p-.35))]],arms:[[-.45*sin(p),.35],[.45*sin(p),.35]]}),
 sit:(t,p)=>({hip:7,lean:-.04,legs:[[1.35,1.3+sin(t*1.7)*.16],[1.28,1.15+sin(t*1.4+2)*.2]],arms:[[-.35,.25],[-.5,.2]]}),
 floor:()=>({hip:9,lean:.12,legs:[[2.05,1.85],[1.9,1.75]],arms:[[1.15,.55],[1.05,.6]]}),
 kneel:()=>({hip:20,lean:.18,legs:[[1.4,1.36],[-.05,1.5]],arms:[[.7,.7],[.6,.6]]}),
 carry:()=>({hip:35,lean:-.12,legs:[[.22,.26],[-.12,.1]],arms:[[1.05,.55],[1.2,.35]]}),
 hug:t=>({hip:35.5,lean:.2+sin(t*1.6)*.015,legs:[[.12,.12],[-.22,.1]],arms:[[1.4,.35],[1.15,.75]],hr:.12}),
 reach:()=>({hip:33,lean:.42,legs:[[.65,.6],[-.5,.15]],arms:[[1.75,.05],[-.5,.4]]}),
 brace:t=>({hip:29,lean:-.42+sin(t*21)*.012,legs:[[.85,.5],[.25,1.05]],arms:[[1.35,.1],[1.2,.25]]}),
 cower:t=>({hip:15,lean:.75,legs:[[1.75,2],[.4,1.9]],arms:[[2.3,1.1],[2,1.2]],hr:.35}),
 cheer:t=>({hip:37+abs(sin(t*7))*5,lean:-.05,legs:[[.2,.3],[-.2,.2]],arms:[[2.45,.45],[3.6,-.35]]}),
 shears:()=>({hip:34,lean:.12,legs:[[.35,.3],[-.35,.1]],arms:[[1.2,.35],[1.05,.5]]}),
 back:()=>({hip:35,lean:-.2,legs:[[.3,.35],[-.2,.12]],arms:[[.6,1.2],[.5,1.1]]}),lie:()=>({hip:5,lean:-1.45,legs:[[1.5,.1],[1.42,.05]],arms:[[-1.2,.3],[-1.6,.2]],hr:-.2}),run:null};
const mixPose=(a,c,k)=>{const o={};for(const n of['hip','lean','hr'])o[n]=lerp(a[n]||0,c[n]||0,k);for(const n of['legs','arms'])o[n]=a[n].map((q,i)=>q.map((v,j)=>lerp(v,c[n][i][j],k)));return o};
// about 95 px tall at s 1. pose: a name, or [from,to,k] to blend. Hands come back as screen points: {near,far}
function actor(b,who,o={}){const K=KIT(who,o),t=o.t||0,p=o.p===undefined?t*(o.pose==='walk'?6:12.5):o.p,g=n=>POSES[n](t,p),q=o.pose||'stand';b.push(o.x,o.y,(o.s||1)*(K.child?.7:1),o.r||0,o.flip?-1:1);const r=runner(b,K,{...(q==='run'||q==='fall'?{fall:q==='fall'?1:0}:Array.isArray(q)?mixPose(g(q[0]),g(q[1]),ease(q[2])):g(q)),...o,x:0,y:0,p,t,wind:o.wind===undefined?(q==='run'?1:.18):o.wind,open:o.open===undefined?(t%4>3.8?0:1):o.open});const m=v=>v&&b.pt(...v);const R_={near:m(r.near),far:m(r.far),hd:m(r.hd),hip:m(r.hip)};b.pop();return R_}
function runner(b,who,o){const K=KIT(who,o),N=K.long,t=o.t,CO=K.coat,SC=K.scarf,TR=K.trousers,BT=R('1a1020 34202c 583632 80523c a87a52'),f=o.fall||0,ln=lerp(o.lean===undefined?.3:o.lean,1.25,f),bob=abs(cos(o.p))*4*(1-f),w=o.wind===undefined?1:o.wind,fly=clamp(w*1.15),dn=1-fly;
 const hip=[o.x,o.hip===undefined?o.y-37+f*17-bob:o.y-o.hip],sh=[hip[0]+sin(ln)*29,hip[1]-cos(ln)*29],hd=[sh[0]+sin(ln*.6)*17+2,sh[1]-cos(ln*.6)*18];
 const leg=(a,dk)=>{const L=o.legs&&o.legs[dk],run=[.2+.95*sin(a),.25+1.5*max(0,cos(a-.35))],fl=[dk?.95:1.15,dk?1.9:1.35],th=L?L[0]:lerp(run[0],fl[0],f),kn=L?L[1]:lerp(run[1],fl[1],f),k=[hip[0]+swg(th,18)[0],hip[1]+swg(th,18)[1]],an=[k[0]+swg(th-kn,18)[0],k[1]+swg(th-kn,18)[1]];b.ID=dk?11:12;const q=dk?-.18:0;
  cyl(b,[[hip[0],hip[1]-3],k],[7,5.6],TR,{q,n:2});cyl(b,[k,[lerp(k[0],an[0],.55),lerp(k[1],an[1],.55)]],[5.6,4.6],TR,{q,n:2});cyl(b,[[lerp(k[0],an[0],.42),lerp(k[1],an[1],.42)],an],[5.4,5],BT,{q,n:2});
  b.at(an[0],an[1],1,clamp((th-kn)*-.9,-.6,1.5),1,()=>{b.fill(sp([[-5,-3],[4,-4],[12,1.5],[13,5,1],[-6,5,1]]),(u,v,X,Y)=>tn(BT,.5+q-v*.05,X,Y));b.ln(-6,5,13,5,BT[0])});return an};
 const arm=(tg,dk,ph)=>{const A=o.arms&&o.arms[dk],s0=[sh[0]+(dk?3:-1),sh[1]+3];let e,h;if(tg){h=tg;const m=[(s0[0]+h[0])/2,(s0[1]+h[1])/2],d=hypot(h[0]-s0[0],h[1]-s0[1]),q=sqrt(max(0,14*14-d*d/4));e=[m[0]+(h[1]-s0[1])/(d||1)*-q*(o.elbow||1),m[1]+abs(h[0]-s0[0])/(d||1)*q]}else{const a=A?A[0]:ph,z=A?A[1]:1.5;e=[s0[0]+swg(a,14)[0],s0[1]+swg(a,14)[1]];h=[e[0]+swg(a+z,13)[0],e[1]+swg(a+z,13)[1]]}b.ID=dk?11:14;const q=dk?-.16:.03;cyl(b,[s0,e],[5.6,5],CO,{q,n:2});cyl(b,[e,h],[5,4.4],CO,{q,n:2});const a=atan2(h[1]-e[1],h[0]-e[0]);b.ell(h[0],h[1],4.8,4.6,CO[1]);b.ell(h[0]+cos(a)*4.4,h[1]+sin(a)*4.4,4.2,3.8,K.skin[2]);b.ell(h[0]+cos(a)*4.6-.4,h[1]+sin(a)*4.4-.8,3,2.4,K.skin[dk?3:4]);return[h[0]+cos(a)*3,h[1]+sin(a)*3]};
 const sw=(ph,a)=>sin(t*(3+10*fly)+ph)*a*(.25+w);let H=[];
 // behind: long hair, then loose scarf ends; both hang when the air is still
 b.ID=13;if(K.straight&&K.style!==3&&K.style!==2){const Hl=(K.child?.6:1)*(o.hair||1);for(let i=0;i<8;i++){const y=hd[1]-8+i*4,x=hd[0]-3-(i<4?2:0);lock(b,[[hd[0]-3,y],[x-(6+18*fly)*w**.5-(7-i)*.5*dn,y+3+i*1.2+16*dn*Hl+sw(i*.5,2.5)],[x-(5+45*fly)*w-(7-i)*.4*dn,y+7+i*2.4+34*dn*Hl+sw(i*.5+1.2,5)],[x-(4+(72+hash(i,2)*14)*fly)*w+f*24,y+12+i*2.8+(52-i*3.6)*dn*Hl+sw(i*.5+2.2,8)]],5.2,K.hair,{hl:.8,n:5,s:1})}}
 if(!N)[0,1].forEach(i=>{const p=[];for(let j=0;j<=4;j++){const u=j/4;p.push([sh[0]-2-u*((48+i*8)*fly+5*dn),sh[1]-4+i*3-u*(4-i*9)*fly+u*(26+i*7)*dn+sin(t*(3+9*fly)-u*5+i)*7*u*(.2+fly*.8)])}band(b,p,u=>3.6+u*1.6,SC,{knit:1})});
 if(o.far)H[1]=arm(o.far,1);else H[1]=arm(null,1,-1.0*sin(o.p)+.1);
 leg(o.p+PI,1);
 // coat body and skirts: they lift with the wind, or fall over the lap and knees
 b.ID=12;const lap=o.legs?clamp((o.legs[0][0]-.8)*1.2):0,hl=N?lerp(24,8,max(lap,fly)):lerp(11,6,max(lap,fly)),bk=[hip[0]-lerp(10,16+N*8,fly)*max(w,.9*dn),hip[1]+lerp(hl,8+N*5,fly)+sw(0,3)*(.2+fly*.8)],fr=lerp(10,10+(o.legs?sin(o.legs[0][0])*(N?9:3):0),dn);
 b.fill(sp([[sh[0]-8,sh[1]-3],[sh[0]+7,sh[1]-3],[sh[0]+10,sh[1]+8],[hip[0]+9,hip[1]-4],[hip[0]+fr,hip[1]+lerp(6+N*3,hl,dn),1],[hip[0]+1,hip[1]+lerp(9+N*4,hl+2,dn)],[bk[0]+3,bk[1]+4*fly+1,1],[bk[0]-3*fly,bk[1]-6*fly-1,1],[hip[0]-9,hip[1]-6],[sh[0]-11,sh[1]+8]]),cloth(CO,(u,v)=>.6-(u-hip[0])*.004-(v-sh[1])*.007+.22*(noise(u*.16,v*.1+t*2*fly,N?3:4)-.5)));
 b.curve([[hip[0]-9,hip[1]-5],[hip[0],hip[1]-3],[hip[0]+9,hip[1]-4]],BT[1],4);b.curve([[hip[0]-9,hip[1]-6],[hip[0],hip[1]-4],[hip[0]+9,hip[1]-5]],BT[3],4);b.curve([[sh[0]+5,sh[1]+2],[lerp(sh[0],hip[0],.5)+7,lerp(sh[1],hip[1],.5)],[hip[0]+6,hip[1]+6]],CO[0],5);
 b.curve([[hip[0]+fr-1,hip[1]+lerp(8,hl-2,dn)],[hip[0],hip[1]+lerp(12,hl,dn)],[bk[0]+3,bk[1]+3*fly-1]],N?GOLD[2]:CO[4],5);b.ring([12],INK);
 leg(o.p,0);
 b.ID=12;b.fill(sp([[hip[0]-9,hip[1]-5],[hip[0]+9,hip[1]-5],[hip[0]+lerp(11,fr,dn),hip[1]+lerp(3,N?hl*.7:hl*.5,dn)],[hip[0]-2,hip[1]+lerp(6,N?hl*.8:hl*.7,dn)]]),cloth(CO,(u,v)=>.55-(u-hip[0])*.01));
 band(b,[[sh[0]-8,sh[1]-1],[sh[0]+1,sh[1]+2],[sh[0]+9,sh[1]-3]],u=>4.6,SC,{knit:!N});
 head(b,K,{light:o.light,...FACE(o.mood,o),x:hd[0],y:hd[1]-(K.child?5:0),s:K.child?.41:.31,r:ln*.35+(o.hr||0),yaw:o.yaw===undefined?1:o.yaw,flip:o.look===-1,t:t*(o.legs?1:1.4),wind:w*1.1,wx:o.look===-1?1:-1,open:o.open===undefined?1:o.open,long:lerp(80,34,fly),tone:K.fem?.06:0,...(o.mood?{}:{look:[.6,0],brow:o.brow||0,mouth:typeof o.mouth==='object'?o.mouth:{o:o.mouth===undefined?.3:o.mouth}})});
 if(o.near)H[0]=arm(o.near,0);else H[0]=arm(null,0,sin(o.p)*1.1+.1);
 return{near:H[0],far:H[1],hd,sh,hip}}
// noise that repeats every `per` cells in x, so the ground can scroll for ever
const pn=(x,y,per,s)=>{const a=floor(x),b=floor(y),u=ease(x-a),v=ease(y-b),m=i=>((i%per)+per)%per;return lerp(lerp(hash(m(a),b,s),hash(m(a+1),b,s),u),lerp(hash(m(a),b+1,s),hash(m(a+1),b+1,s),u),v)};
// ---- the logo: nine letters tied from one red thread, one knot to a letter
const LET={N:[24,[[1,41],[2,20],[2,3],[4,1],[12,20],[21,40],[23,38],[23,18],[24,0]]],I:[4,[[3,41],[2,28],[3,14],[2,0]]],E:[21,[[21,3],[10,1],[3,6],[4,16],[17,20,1],[5,22],[1,32],[6,40],[22,38]]],K:[23,[[2,42],[3,22],[2,0,1],[3,22],[10,20],[21,3],[12,17],[13,24],[24,41]]],O:[26,[[15,1],[5,5],[1,20],[5,36],[14,41],[23,35],[26,20],[21,5],[12,1]]],T:[26,[[0,4],[12,2],[27,4],[16,3],[13,8],[14,24],[13,41]]],S:[20,[[0,36],[9,41],[18,36],[19,26],[11,19],[3,14],[3,5],[12,1],[20,6]]]},
 KN={N:[3,3],I:[2.5,1],E:[4,21],K:[5,23],O:[13,1],T:[13,3],S:[1,36]};
const LOGO=(()=>{const L=[];let x=0;for(const ch of'NINE KNOTS'){if(ch===' '){x+=17;continue}const[w,p]=LET[ch];L.push({ch,x,w,p,k:KN[ch],dy:[0,2,-1,1,1,-1,2,-1,1][L.length]});x+=w+9.5}return{L,w:x-9.5}})();
// k 0..1 draws the thread on; knots pull tight as it passes. s = size
function logo(b,cx,y,s,k,t,o={}){
 const done=o.raw?0:floor(k*(LOGO.L.length+.6)-1.55)+1; // letters whose knot has settled come from the cache
 if(done>0)b.spr(S_('logo'+done+'_'+s,q=>{q.ID=9;logo(q,cx,40,s,(done+.56)/(LOGO.L.length+.6),0,{raw:1,only:done});return q},W,140),0,y-40);
const x0=round(cx-LOGO.w*s/2),K=k*(LOGO.L.length+.6),red=THR,w=3.1*s,H_=[];
 const line=(p,W_,c,u1,nz)=>new Strand(p,()=>W_,nz||7).strip(b,-1,1,0,u1,c);b.push(x0,y,1);
 const L=LOGO.L.slice(0,o.only||99).map((l,i)=>{return{...l,i,u:clamp(K-i),P:l.p.map(([a,c,q])=>[(l.x+a)*s,(c+l.dy)*s,q])}});b.ID=9;
 // the thread running on from letter to letter, behind
 L.forEach((l,i)=>{const n=LOGO.L[i+1]&&(L[i+1]||{P:LOGO.L[i+1].p.map(([a,c])=>[(LOGO.L[i+1].x+a)*s,(c+LOGO.L[i+1].dy)*s])});if(!n||l.u<1||i<done-1)return;const a=l.P[l.P.length-1],c=n.P[0],q=[a,[lerp(a[0],c[0],.5),max(a[1],c[1])+(7+(i===3?5:0))*s],c];line(q,1.6*s+1,INK,1);line(q,1.4*s,red[2],1);line(q,.5*s,red[3],1)});
 const E=l=>l.u>=1?1:l.u;
 L.forEach(l=>{if(l.u>0&&l.i>=done)line(l.P.map(([a,c])=>[a+1.5*s,c+3*s]),w+1.5,INK,E(l))});
 L.forEach(l=>{if(l.u>0&&l.i>=done)line(l.P,w+1.7,INK,E(l))});
 const rope=(b,l)=>{const st=new Strand(l.P,()=>w,7),N=st.c.length-1,e=E(l);st.strip(b,-1,1,0,e,red[2]);
  // rope twist: slanted plies, lit from the upper left whatever way the cord runs
  let d=0;for(let i=0;i<N*e;i++){const a=st.c[i],c=st.c[i+1],l2=hypot(c[0]-a[0],c[1]-a[1]),n=st.n[i],T=[n[1],-n[0]];for(let q=0;q<l2;q+=.5){d+=.5;const X=lerp(a[0],c[0],q/l2),Y=lerp(a[1],c[1],q/l2);for(let v=-1;v<=1;v+=.16){const li=-(n[0]*v*.6+n[1]*v*.8),ph=((d+v*w*.95)%(3.4*s)+3.4*s)%(3.4*s),x=X+n[0]*v*w*.96,y=Y+n[1]*v*w*.96;b.dot(x,y,ph<1.05?red[1]:li>.82?red[5]:li>.4?red[4]:li>-.35?red[3]:red[2])}}}
  return st.c[floor(N*e)]};
 L.forEach(l=>{if(l.u<=0||l.i<done)return;if(l.u<1){const q=rope(b,l);H_.push([q[0]+x0,q[1]+y]);return}
  // a finished letter never changes, so it is drawn once and kept
  const ox=round(l.x*s)-8,sp1=S_('let'+l.i+'_'+s,q=>{q.ID=9;q.push(-ox,12);rope(q,l);return q},round((l.w+16)*s),round(66*s));b.spr(sp1,x0+ox,y-12)});
 L.forEach(l=>{if(l.u<1||l.i<done)return;const p=pop(K-l.i-1,0,.5),X=(l.x+l.k[0])*s,Y=(l.k[1]+l.dy)*s,r=4.5*s*p;if(r<1)return;
  // knot with two short loose ends
  [[-1,.5],[1,.35]].forEach(([a,c],j)=>{const q=[[X,Y],[X+a*5*s,Y+3*s*c+sin(t*2.4+l.i+j)*1.2],[X+a*6.5*s,Y+8*s*c+2*s+sin(t*2.4+l.i+j-.8)*1.8]];line(q,1.3*s+1,INK,1,4);line(q,1.2*s,red[3],1,4)});
  b.ell(X,Y,r*1.2+1.6,r+1.6,INK);b.ell(X,Y,r*1.2,r,red[2]);b.ell(X-r*.15,Y-r*.2,r*.95,r*.7,red[3]);b.tube([[X-r,Y+r*.5],[X,Y-r*.1],[X+r*.9,Y-r*.7]],r*.32,r*.28,red[1],3);b.tube([[X-r*.8,Y+r*.15],[X,Y-r*.4],[X+r*.6,Y-r*.8]],r*.2,r*.16,GOLD[3],3);b.dot(X-r*.4,Y-r*.5,red[5])});
 b.pop();return{heads:H_,x0,w:LOGO.w*s}}

// ---- title screen: two people on the edge of a walkway, seen from behind
const sitter=(b,who,x,y,t,o)=>{const K=KIT(who),N=who==='n',s=.5,CO=K.coat,TR=K.trousers,BT=R('1a1020 34202c 583632 80523c a87a52'),br=sin(t*TAU/5+(N?1:0))*.8;
 // legs hanging below the boards, swinging out of step
 [-1,1].forEach((d,i)=>{const a=sin(t*TAU/(N?5:3.3333)+i*2.4)*(N?3:6),x0=x+d*10;b.ID=12;cyl(b,[[x0,y+4],[x0+a*.3,y+24]],[7,6],TR,{n:2});cyl(b,[[x0+a*.25,y+20],[x0+a*.7,y+38]],[6.2,5.4],BT,{n:2});b.fill(sp([[x0+a*.7-6,y+36],[x0+a*.7+6,y+36],[x0+a*.8+7,y+44,1],[x0+a*.8-7,y+44,1]]),(u,v,X,Y)=>tn(BT,.5-(v-y-40)*.05-d*.04,X,Y));b.ln(x0+a*.8-7,y+44,x0+a*.8+7,y+44,BT[0]);b.box(x0+a*.6-6,y+28,12,2,BT[3])});
 return{top(){const w=.4+.12*sin(t*TAU/10);
  // coat spread on the boards, back, and arms propped or reaching
  b.ID=3;if(!K.long)tail(b,x-10,y-42+br,-1,46,.5,t*.62832,5,K.scarf,{knit:1,up:.1});
  b.fill(sp([[x-11,y-42+br],[x-21,y-34+br],[x-23,y-16],[x-25-N*4,y+5,1],[x-8,y+2+N],[x+8,y+3],[x+25+N*4,y+5,1],[x+23,y-16],[x+21,y-34+br],[x+11,y-42+br]]),cloth(CO,(u,v)=>.5+(u-x)*.004*o.l-(v-y+20)*.006+.2*(noise(u*.14,v*.07,N?31:32)-.5)-.2*bl(u,v,x,y-8,4,22)));b.curve([[x,y-38+br],[x+1,y-18],[x,y+2]],CO[0],5);if(N)b.curve([[x-28,y+3],[x-8,y+1],[x+8,y+2],[x+28,y+3]],GOLD[2],5);
  const hand=N?[x-33,y+1]:[x+33,y+1],d=N?-1:1;cyl(b,[[x-d*18,y-32+br],[x-d*26,y-16],[x-d*25,y]],[6,5],CO,{n:4});b.ell(x-d*25,y+2,4.4,3.4,K.skin[3]);
  cyl(b,[[x+d*18,y-32+br],[x+d*28,y-17],[hand[0],y-2]],[6,5],CO,{n:4});b.ell(hand[0],hand[1]+1,4.6,3.6,K.skin[3]);b.ell(hand[0]-1,hand[1],2.8,1.6,K.skin[4]);
  band(b,[[x-13,y-43+br],[x,y-37+br],[x+13,y-43+br]],u=>3.6+3*sin(u*PI),K.scarf,{knit:!N});
  backHead(b,who,{x:x+o.dx,y:y-66+br,s,r:o.r,t:t*.62832,wind:w,wx:-1,long:N?118:0,clip:-40});return hand}}};
const title=(g,t)=>{t=((t%10)+10)%10;const b=F,T=on2(t),lp1=t/10*TAU;b.clear();
 b.spr(S_('tsky',b=>{sky(b,190,{mx:166,my:112,mr:66,stars:170,seed:11});moon(b,166,112,66);ground(b,178,{mx:166,cx:190,seed:15,pool:.54});const q=new Buf();[[46,186,.24,3,1],[262,184,.2,4,-1]].forEach(([x,y,s,d,f])=>q.at(x,y,s,.14*f,f,()=>ship(q,{seed:d,wound:0})));haze(q,SKY[4],.55);b.spr(q,0,0);const r=new Buf();r.at(292,212,.44,-.16,1,()=>ship(r,{seed:17}));haze(r,SKY[3],.42);r.rim([1],-1,0,SKY[8],.5);r.ID=2;drift(r,292,232,54,7,2);ribs(r,[[36,232,30,1],[52,238,38,1],[74,246,46,1]]);haze(r,SKY[3],.12);b.spr(r,0,0);return b}),0,0);
 for(let i=0;i<46;i++){const x=166+(hash(i,3)-.5)*(50+hash(i,4)*90),y=186+hash(i,4)*70;if(sin(lp1*(3+i%4)+i*2.4)>.7)b.ln(x-2,y,x+2,y,SKY[8])}
 // mist drifts out and back so that the loop closes
 mist(b,170,204,sin(lp1)*5+9,1,FOG[4],0,9);mist(b,208,262,sin(lp1+1)*6+20,.75,FOG[3],4,9);
 // Saltwick on its stilts at the right, washing and lamps
 b.spr(S_('ttown',b=>{const PL=R('1d1030 341a4d 54296b 7d4089 ad66a4'),RS=R('2a1f3a 453052 6b4a66 94707c b89a94');
  const pole=(x,y,w)=>{b.fill([[x-w,y],[x+w,y],[x+w,H],[x-w,H]],(u,v,X,Y)=>tn(WD,.46-(u-x)/w*.24+(noise(u*.5,v*.1,x)-.5)*.3-(v-y)*.0012,X,Y));b.ln(x-w,y,x-w,H,WD[4])};
  pole(336,150,3);pole(392,150,4);pole(456,146,4);b.tube([[336,196],[392,222]],1.6,1.6,WD[2],2);b.tube([[392,190],[456,226]],1.8,1.8,WD[2],2);
  const wall=(x,y,w,h,sd,r)=>{b.fill([[x,y],[x+w,y],[x+w-2,y-h],[x+2,y-h]],(u,v,X,Y)=>{const V=v-y,f=((V%5)+5)%5,rr=floor(V/5);return tn(r||WD,.5+(f<1?-.22:0)+(hash(floor((u-x+rr*7)/12),rr,sd)-.5)*.22-(u-x)/w*.24+(u-x<2?.2:0),X,Y)})},
   roof=(x,y,w,h,r,sd)=>{b.fill([[x-6,y],[x+w+6,y],[x+w*.72,y-h],[x+w*.28,y-h]],(u,v,X,Y)=>{const V=floor((v-y)/4),f=(((v-y)%4)+4)%4;return tn(r,.62-(u-x)/w*.36+(hash(floor((u+V%2*4)/7),V,sd)-.5)*.24-(f<1?.2:0),X,Y)});b.ln(x-6,y,x+w+6,y,r[0])},
   win=(x,y,on=1)=>{b.box(x-2,y-2,13,15,WD[0]);b.box(x,y,9,11,on?GOLD[3]:SKY[2]);if(on){b.box(x,y,9,5,GOLD[4]);b.box(x,y+8,9,3,GOLD[2])}b.box(x+4,y,1,11,WD[1]);b.box(x,y+5,9,1,WD[1]);b.box(x-3,y+12,15,2,WD[4])};
  wall(322,150,54,42,1);roof(322,109,54,26,TEAL,1);win(334,122);win(354,122,0);wall(436,146,60,58,2,RS);roof(436,89,60,30,PL,2);win(448,102);win(468,102);win(448,124,0);win(468,124);wall(378,150,54,34,3,RS);roof(378,117,54,24,R('141c33 24365a 3b5a7a 5f86a0 9cc0c4'),3);win(398,126);
  b.fill([[310,150],[W,150],[W,159],[310,159]],(u,v,X,Y)=>{const f=((u%11)+11)%11;return tn(WD,.62+(f<1?-.3:0)+(hash(floor(u/11),3)-.5)*.26-(v-150)*.03+(v<151.5?.2:0),X,Y)});for(let x=316;x<W;x+=11)if(hash(x,7)>.5)for(let k=0;k<4+hash(x,8)*12;k++)b.dot(x+sin(k*.5),159+k,C(k%3?'#23484a':'#3e6a60'));
  b.rim([1],-1,0,SKY[8],.4);return b}),0,-16);
 // the walkway: near boards with the heroes on it, all other light comes from the moon ahead
 const PY=214,A=sitter(b,'h',116,PY,t,{l:1,dx:1+sin(lp1)*.8,r:.04+.03*sin(lp1)}),B=sitter(b,'n',216,PY,t,{l:-1,dx:-3+sin(lp1+.6)*1.2,r:-.09+.03*sin(lp1+.8)});
 b.spr(S_('tpier',b=>{for(const x of[12,300,474]){b.fill([[x-6,PY-34],[x+6,PY-34],[x+6,H],[x-6,H]],(u,v,X,Y)=>tn(WD,.42-(u-x)*.03+(noise(u*.4,v*.09,x)-.5)*.4,X,Y));b.fill([[x-8,PY-36],[x+8,PY-36],[x+7,PY-31],[x-7,PY-31]],WD[4]);for(let k=0;k<4;k++)b.ln(x-7,PY-22+k*2,x+7,PY-21+k*2,k&1?SAIL[2]:SAIL[3])}
  b.fill([[-4,PY],[W+4,PY],[W+4,PY+7],[-4,PY+7]],(u,v,X,Y)=>{const c=floor((u+(hash(floor(u/29),1)*4))/29),f=(((u)%29)+29)%29;return tn(WD,.66+(hash(c,5)-.5)*.2+(f<1?-.4:0)-(v-PY)*.045+(v<PY+1?.22:0)+(noise(u*.07,v*.9,6)-.5)*.3,X,Y)});
  b.fill([[-4,PY+7],[W+4,PY+7],[W+4,PY+14],[-4,PY+14]],(u,v,X,Y)=>tn(WD,.26+(noise(u*.05,v*.7,7)-.5)*.3+(v<PY+8?-.2:0),X,Y));for(let x=6;x<W;x+=29){b.dot(x,PY+3,WD[0]);b.dot(x+17,PY+3,WD[0]);b.dot(x+17,PY+2,WD[5])}
  for(let x=20;x<W;x+=23)if(hash(x,2)>.45)for(let k=0;k<4+hash(x,3)*10;k++)b.dot(x+sin(k*.6),PY+14+k,C(k%3?'#172f3a':'#3e6a60'));return b}),0,0);
 // legs hang in front of the beam, so draw them again over it, then the bodies
 sitter(b,'h',116,PY+5,t,{});sitter(b,'n',216,PY+5,t,{});const h1=A.top(),h2=B.top();
 grade(b,[2,3,5,12],SKY[1],.2);b.rim([2,3,5,12],0,-1,SKY[8],.75);b.rim([2,3,5],1,0,SKY[8],.35);
 // lamps on the posts
 [[300,PY-52],[474,PY-52],[12,PY-52]].forEach(([x,y],i)=>{const s=sin(lp1*2+i)*1.2;b.ID=0;b.ln(x,PY-34,x,y-9,WD[2]);b.ln(x,y-9,x+s,y-6,WD[3]);b.box(x+s-5,y-6,10,2,WD[4]);b.box(x+s-4,y-4,8,10,GOLD[2]);b.box(x+s-3,y-3,6,8,GOLD[3]);b.box(x+s-1,y-2,3,5,GOLD[4]);b.box(x+s-5,y+6,10,2,WD[3]);lamp(b,x,y,78,C('#ffb860'),.85+.05*sin(lp1*7+i*2))});[[338,114],[402,118],[464,98]].forEach(([x,y])=>lamp(b,x,y,56,C('#ffb860'),.45));
 // the thread between them, resting over the edge
 const c=cord(b,[[h1[0]+3,h1[1]+2],[h1[0]+10,h1[1]+16],[166,PY+30+sin(lp1*2)*1.5],[h2[0]-10,h2[1]+16],[h2[0]-3,h2[1]+2]],1.3,t,{pulse:(t/10*4)%1});lamp(b,166,PY+18,70,THR[2],.6);[.1,.2,.3,.4,.5,.6,.7,.8,.9].forEach((k,i)=>{const q=c.c[round(k*(c.c.length-1))];knot(b,q[0],q[1],2.5,i)});
 // moths and motes
 for(let i=0;i<12;i++){const x=(i<6?300:474)+sin(lp1*(2+i%3)+i*2)*(10+i*2),y=PY-52+cos(lp1*(3+i%2)+i)*(9+i);b.dot(x,y,GOLD[4]);if(sin(lp1*20+i)>0)b.dot(x+1,y,SAIL[4])}
 b.spr(S_('tlogo',b=>{logo(b,240,13,1.08,1,0);return b},W,80),0,0);
 // menu: labels sewn to a strip of cloth
 b.put(g);
 [[300,PY-52],[474,PY-52],[12,PY-52]].forEach(([x,y],i)=>glow(g,x,y,24+sin(lp1*7+i),P.gold[3],.5));glow(g,166,PY+27,26+2*sin(lp1*3),P.red[2],.42);
};
// a wipe of red threads: they shoot across, hide the cut, and are pulled away. k -1..1, 0 = fully covered
const wipe=(g,k,sd=7)=>{const b=memo('wp',()=>new Buf()).clear();b.ID=9;for(let i=0;i<30;i++){const y=i*9,q=hash(i,sd)*.38,u=k<0?ease(seg(k+1,q,q+.62)):1-ease(seg(k,q,q+.62));if(u<=0)continue;const L=round((W+30)*u),x0=k<0?-15:W+15-L;b.px((x,Y)=>{const v=Y-y,p=(x+v*2+i*5)%11;return THR[v===0||v===8?0:p<2?0:v<3?(p<5?3:2):v<6?2:1]},x0,y,x0+L,y+9);const hx=k<0?x0+L:x0;b.ell(hx,y+4.5,5,4.5,THR[3]);b.ell(hx-1,y+3.5,2.5,2,THR[5])}b.put(g)};
// ================= the toolkit other film builders use =================
// ---- moods: numbers for head(). brow + = angry, - = worried; bh = brow height; mouth o open, c smile, w width
const MOODS={calm:{open:.95,mouth:{c:.05}},smile:{open:.86,brow:-.2,bh:.25,mouth:{c:.85},blush:.5},laugh:{open:.1,brow:-.3,bh:.5,mouth:{o:.6,c:1.1,w:11},blush:.7},tender:{open:.76,brow:-.45,bh:.15,mouth:{c:.45},blush:.5},smirk:{open:.78,brow:.25,mouth:{c:.6,w:7}},worried:{open:1.03,brow:-.95,bh:.45,mouth:{c:-.4,w:7.5}},angry:{open:.74,brow:1,bh:-.5,mouth:{c:-.55,w:8}},sad:{open:.58,brow:-1,bh:.2,look:[-.1,.6],mouth:{c:-.65,w:7.5}},shock:{open:1.22,pupil:.62,brow:-.8,bh:1,mouth:{o:.5,w:6}},
 shout:{open:.82,brow:.55,bh:.1,mouth:{o:1,c:-.3,w:10.5}},plead:{open:1.05,brow:-1.1,bh:.5,mouth:{o:.7,c:-.6,w:9.5}},cry:{open:.34,brow:-1.1,bh:.2,tears:1,mouth:{o:.22,c:-.85,w:9}},set:{open:.8,brow:.6,bh:-.2,mouth:{c:-.15,w:7.5}},closed:{open:0,brow:-.2,mouth:{c:0}},tired:{open:.5,brow:-.35,mouth:{c:-.1}}};
const talkK=t=>{const n=floor(t*10);return clamp(.1+.62*hash(n,3)*(hash(floor(n/7),5)>.12?1:.1))};
const blinkK=(t,sd=0)=>{const q=((t+sd*1.3)%3.7+3.7)%3.7;return q<.06?.5:q<.14?0:q<.2?.5:1};
const FACE=(mood,o={})=>{const M=MOODS[mood]||MOODS.calm,t=o.t||0,m={...M.mouth,...(typeof o.mouth==='object'?o.mouth:0)},n={...M,mouth:m};if(o.talk){const k=o.talk===true?talkK(t):o.talk;m.o=max(mood==='shout'?.3:0,k*(mood==='shout'||mood==='plead'?1.2:1));if(k>.35)m.w=(m.w||8.5)*.86}n.open=(o.open===undefined?M.open:o.open)*(o.blink===false||o.open===0?1:blinkK(t,o.seed||0));if(o.gaze)n.look=o.gaze;else if(!n.look)n.look=[0,0];if(o.tears!==undefined)n.tears=o.tears;return n};
// ---- one call for any close-up. angle: front | three | profile | back (or yaw 0..1). s 1.1 = medium close-up, 2.5 = eyes only.
// o: x,y (centre of the face), s, flip, mood, gaze:[x,y] -1..1, talk (true or 0..1), blink:false, tears, wind 0..1.4, wx (-1 blows left), wet 0..1, r tilt, pitch, age, look (wardrobe), light:{side:-1|1,c:'#hex',k,shade:'#hex',a}, red 0..1 (thread glow from below)
function face(b,who,o){const K=KIT(who,o),t=o.t||0,a=o.angle||'three',O={seed:K.who.length,breath:sin(t*2.2+K.who.length),...FACE(o.mood,{seed:K.who.length,...o}),...o,yaw:o.yaw===undefined?({front:0,three:.75}[a]):o.yaw,s:o.s||1.12,redA:o.red||0,redX:66,redY:86,eyeRed:(o.red||0)*.7};const F_=FACE(o.mood,{seed:K.who.length,...o});O.light=o.key;O.open=F_.open;O.mouth=F_.mouth;O.look=F_.look;if(o.brow!==undefined)O.brow=o.brow;O.y+=O.breath*.8;
 if(a==='back'){backBody(b,K,{...O,y:O.y-32*O.s/1.45});backHead(b,K,O)}else if(a==='profile')profile(b,K,O);else if(o.body===false)head(b,K,O);else bust(b,K,O);
 light(b,[1,2,3,4,5],o.light);reid(b,[1,2,3,4,5],o.id===undefined?40:o.id)}
const light=(b,ids,l)=>{if(!l)return;if(l.shade)grade(b,ids,typeof l.shade==='number'?l.shade:C(l.shade),l.a===undefined?.16:l.a);const c=typeof l.c==='number'?l.c:C(l.c||'#a9c0cc'),k=l.k===undefined?.75:l.k;b.rim(ids,l.side||1,0,c,k,l.depth||1);b.rim(ids,0,-1,c,k*.6)};
// ---- side view, facing right
function profile(b,K,o){const t=o.t||0,sk=K.skin,hr=K.hair,w=o.wind||.3,wx=o.wx||-1,S=o.s,sw=(ph,a)=>wx*a*w*(1+.55*sin(t*5+ph)+.25*sin(t*8.3+ph*2)),tr=o.tone||0,M=o.mouth||{},op=M.o||0,cv=M.c||0,kd=K.child,J=K.jaw,py=(o.pitch||0)*4,red=o.redA||0;
 const T=()=>b.push(o.x,o.y,S,(o.r||0)+(o.pitch||0)*.08,o.flip?-1:1),warm=(c,u,v,X,Y)=>{if(!red)return c;const k=floor((1-hypot(u-40,v-88)/95)*4+(by(X,Y)-.5)*.6);return k>0?redl(c,k*.24*red):c};
 T();b.ID=2;const L=(o.long||120),a=sw(0,14),c=sw(1.2,34);
 if(K.style===3)b.fill(sp([[0,-75],[-30,-66],[-48,-42],[-48,-14],[-38,8],[-26,18],[-10,8],[-6,-20]]),(u,v,X,Y)=>tn(hr,.14+noise(u*.3,v*.1,6)*.4+tr,X,Y,.5));else if(K.straight)b.fill(sp([[0,-75],[-30,-66],[-49,-42],[-53,-6],[-52+a*.4,34],[-52+a,34+(L-34)*K.hk*.6],[-50+c,34+(L-30)*K.hk,1],[-34+c,30+(L-36)*K.hk],[-18+c,34+(L-28)*K.hk,1],[-12+a,34+(L-34)*K.hk*.5],[-8,30],[-4,-20]]),(u,v,X,Y)=>{const n=noise((u-a*clamp(v/70))*.34,v*.012,6);return tn(hr,.12+n*.5+tr,X,Y,.5)});
 else{b.fill(sp([[8,-72],[-24,-70],[-46,-50],[-54,-18],[-46,14],[-24,30],[-4,10],[14,-40]]),(u,v,X,Y)=>tn(hr,.08+noise(u*.2,v*.2)*.26,X,Y,.5));curls(b,[[-30,14,110,34,-1.8,6.5,1],[-42,4,130,34,2,7,.9],[-18,20,90,28,2,6,.8],[-46,-12,160,32,-2.4,7,.6]],dkr(hr),S,{t,w,wx,wet:o.wet})}
 b.pop();(K.long?bodyN:bodyH)(b,K,{...o,x:o.x-14*S*(o.flip?-1:1),y:o.y-(kd?11*S:0),s:S*.94});T();
 b.ID=1;b.fill(sp([[-26,16],[-24,54],[-28,72],[8,72],[4,50],[6,34]]),(u,v,X,Y)=>warm(tn(sk,.36+tr-(u+10)*-.004-.3*clamp((60-v)/16),X,Y),u,v,X,Y));
 const jw=op*5,cy=kd?.86:1,Q=[[14,-52],[kd?31:27,-38],[kd?33:30,-22],[27,-11],[29,-6],[34,4],[kd?37:40,kd?9:13],[39,17],[31,20],[33,25],[31.5,28.5-op],[27,30+cv*-1],[31,32+jw],[30.5,36+jw],[27,40+jw],[J?31:28,46+jw],[J?26:23,53+jw],[8,50+jw*.6],[-8,J?40:36],[-15,20],[-17,-4],[-12,-40]].map(([x,y])=>[x,y>0?y*cy+py*.3:y]);
 b.fill(sp(Q),(u,v,X,Y)=>{let q=.72+tr-(28-u)*.0052-v*.0014;q-=.3*clamp((-28-v+(noise(u*.12,1)-.5)*14)/9);q-=.22*bl(u,v,15,-8,12,9)+.2*bl(u,v,29,18,8,5)+.24*bl(u,v,28,39+jw,6,4)+.3*bl(u,v,-4,44,30,14);q+=.12*bl(u,v,12,15,14,10)+.1*bl(u,v,35,6,5,12);if(K.older&&J&&v>22)q-=.1;let z=tn(sk,q,X,Y,.42);if(bl(u,v,12,17,10,7)*(o.blush===undefined?.35:o.blush)>.1+by(X,Y)*.4)z=mix(z,C(K.skin===SKINS[1]||K.skin===SKINS[2]?'#b04a48':'#d8606a'),.28);return warm(z,u,v,X,Y)});
 new Strand([[27,-11],[29,-6],[34,4],[40,13],[38,17.5],[31,20]].map(p=>[p[0],p[1]>0?p[1]*cy:p[1]]),()=>.45).strip(b,-1,1,0,1,sk[1]);new Strand([[31,32+jw],[27,40+jw],[J?31:28,46+jw],[J?26:23,53+jw],[8,50+jw*.6],[-8,J?40:36],[-15,20]].map(p=>[p[0],p[1]*cy]),u=>.4+.7*sin(u*PI)).strip(b,-1,1,0,1,sk[0]);
 b.tube([[31,18*cy],[34,18.6*cy],[36,17*cy]],.9,.5,sk[1],3);if(op>.05)b.fill(sp([[31,28.6-op,1],[20,30],[31,32+jw,1]].map(p=>[p[0],p[1]*cy,p[2]||0])),C('#35122c'));b.tube([[31,30.2*cy-op],[25,(30.4-cv*1)*cy],[20,(31-cv*3)*cy]],.7,.5,K.lip[0],3);b.tube([[30,33*cy+jw],[27,34*cy+jw]],1.2,.8,K.lip[1],2);
 // eye: a wedge that opens forwards
 {const E=clamp(o.open===undefined?1:o.open,0,1.2),h=8*E,ex=25,ey=kd?3:1,lx=(o.look||[0,0])[0],ly=(o.look||[0,0])[1];b.ID=4;if(E>.12){b.fill(sp([[11,ey+2,1],[17,ey-h*.75],[ex,ey-h*.95,1],[ex+1.2,ey],[ex-1,ey+6,1],[17,ey+5]]),(u,v)=>v<ey-h*.55?mix(sk[2],C('#8f93b8'),.6):C('#e3dbe0'));const ix=ex-2+lx*1.2,iy=ey-1.2+ly*2.6;b.fill(sp([[ix-2.8,iy-7*min(1,E)],[ix+2.6,iy-6.6*min(1,E)],[ix+3,iy],[ix+2.2,iy+6.4],[ix-2.4,iy+6.2],[ix-3.4,iy]]),(u,v,X,Y)=>{if(u>ex+1.4||v<ey-h||v>ey+6)return 0;const d=hypot((u-ix-.6)/1.9,(v-iy)/3.2);return d<1?K.fem||1?INK:0:K.iris[v>iy+1.6?2:v<iy-3?0:1]});b.dot(ix-.4,iy-3,WHITE);b.dot(ix-.4,iy-2,WHITE)}
  b.tube([[10,ey+(E>.12?0:3)],[17,ey-h*.8+(E>.12?0:3.4)],[ex+1,ey-h+(E>.12?0:3)]],.7,K.fem?1.7:1.3,INK,4);if(K.fem){b.tube([[ex,ey-h+(E>.12?0:3)],[ex+4.4,ey-h-2.6*E+(E>.12?0:3.6)]],1.2,.3,INK,2);b.tube([[ex-4,ey-h*.95+(E>.12?0:3)],[ex-.5,ey-h-3.6*E+(E>.12?0:4)]],.9,.2,INK,2)}b.tube([[13,ey+5.4],[ex-1,ey+6.4]],.5,.5,sk[1],2);
  const br=o.brow||0,bh=(o.bh||0)*4;new Strand([[6,ey-15-bh+br*-1],[16,ey-19-bh+br],[27,ey-15.5-bh+br*4]],u=>(K.fem||kd?1.6:2.6)*(u<.2?.5+u*2.5:1)).strip(b,-1,1,0,1,K.brow);
  if(o.tears){const k=(t*.6)%1;b.tube([[21,ey+7],[19,lerp(ey+7,34,k*.5)],[17,lerp(ey+7,42,k)]],.7,1.1,TEARC[1],3);b.ell(17,lerp(ey+7,42,k),2,2.8,TEARC[2])}}
 if(K.elder){const l=(p,c=sk[1])=>b.tube(p,.8,.35,c,4);l([[9,4],[2,1]]);l([[9,7],[2,9]]);l([[13,11],[20,13.5],[25,10]]);l([[33,20],[24,26],[20,37]]);l([[2,34],[4,44],[12,50]],sk[2]);if(!K.kerchief)for(const y of[-30,-36])l([[12,y],[20,y-1],[28,y+2]],sk[2]);if(K.glasses){b.ID=5;const p=[];for(let i=0;i<=16;i++)p.push([27+cos(i/16*TAU)*5,9+sin(i/16*TAU)*9]);b.tube(p,1.1,1.1,(u,v)=>GOLD[v<8?4:2],1);b.tube([[22,6],[-8,0]],1,1,GOLD[3],2)}}
 // ear, then the hair that falls in front of it
 b.ID=1;b.fill(sp([[-15,-9],[-9,-13],[-2,-9],[-2,1],[-7,8],[-8,14],[-13,13],[-16,4]]),(u,v,X,Y)=>warm(tn(sk,.62+tr-(u+9)*.012,X,Y),u,v,X,Y));b.curve([[-13,-7],[-8,-10],[-4,-6],[-5,2],[-9,7]],sk[2],5);b.curve([[-15,-9],[-16,4],[-13,13]],sk[1],4);b.ID=2;
 if(K.beard){b.fill(sp([[-10,2,1],[2,20],[18,24],[30,22],[33,28,1],[26,32+jw],[36,44+jw],[30,66],[14,76],[-4,62],[-13,36]]),(u,v,X,Y)=>tn(hr,.5-(28-u)*.006+(noise(u*.3+sin(v*.1)*2,v*.06,4)-.5)*.6,X,Y,.5))}
 if(K.style===3){b.fill(sp([[18,-54,1],[14,-72],[-14,-77],[-42,-62],[-51,-30],[-44,2],[-28,18,1],[-19,4],[-14,-10],[0,-22],[14,-36,1]]),(u,v,X,Y)=>{const A=atan2(v+84,u-2),n=noise(A*17,3,5)*.8+noise(A*40,1,6)*.2;return warm(tn(hr,.16+n*.55+bl(u,v,-10,-54,36,18)*.2+tr,X,Y,.5),u,v,X,Y)});lock(b,[[-15,-12],[-13,6],[-16,22+sin(t*2)*2]],2.6,hr,{s:S})}
 else if(K.straight){const A=sw(.4,9);b.fill(sp([[18,-54,1],[14,-72],[-14,-77],[-42,-62],[-54,-28],[-53,16],[-53+A,30+34*K.hk,1],[-26+A,32+40*K.hk,1],[-18+A*.5,20],[-14,-8],[-4,-26],[10,-38,1]]),(u,v,X,Y)=>{const n=noise((u*.8+v*.25)*.42,v*.035,5);let q=.16+n*.5+bl(u,v,-10,-54,36,18)*.2;const s=-49+(u+16)*(u+16)*.012+n*6;if(v>s-3&&v<s+10)q+=.42*(1-min(1,abs(u+16)/46));return warm(tn(hr,q+tr,X,Y,.5),u,v,X,Y)});
  lock(b,[[14,-60],[6,-34],[-6,-10],[-8+A*.4,lerp(4,36,min(1,K.hk+.3))]],4.4,hr,{s:S,shine:[.12,.3]});lock(b,[[17,-58],[24,-44],[27,-30],[26,-20+sin(t*1.7)]],3,hr,{s:S})}
 else{const c2={t,w,wx,wet:o.wet};b.fill(sp([[20,-46,1],[18,-66],[-8,-74],[-38,-64],[-54,-36],[-52,-2],[-36,14,1],[-22,-6],[-14,-20],[2,-34]]),(u,v,X,Y)=>tn(hr,.1+noise(u*.17,v*.17,6)*.42,X,Y,.5));curls(b,[[-44,-14,170,30,-2.6,7.5,.4],[-42,-36,196,30,2.7,7.5,.3],[-28,-54,226,30,-2.8,8],[-8,-62,256,30,3,8],[8,-60,300,30,-2.9,7.5],[18,-52,338,28,2.6,7]],dkr(hr),S,c2);curls(b,[[-34,-6,120,34,2.4,7,.8],[-38,-26,160,30,-3,7.5],[-26,-42,200,32,2.8,7.5],[-12,-52,236,30,-3.2,8],[4,-56,286,30,3,7.5],[-20,-14,110,30,-2.6,6.5,.7],[-18,-34,150,28,3.2,7]],hr,S,c2);curls(b,[[12,-56,20,34,2.6,7,.4],[0,-52,60,32,-3,6.8,.5],[-10,-40,90,34,2.6,6.5,.6],[16,-58,48,34,2.8,6,.4]],hr,S,c2)}
 b.pop();b.push(o.x-8*S*(o.flip?-1:1),o.y,S,0,o.flip?-1:1);extras(b,K,1,{t,hr,S,a,c});if(K.acc===1){b.ID=5;b.at(-14,-34,1,-.7,1,()=>{b.fill(sp([[-9,-3.4],[9,-3.4],[11,0],[9,3.4],[-9,3.4],[-11,0]]),(u,v,X,Y)=>abs(v)>2.5?GOLD[1]:tn(GOLD,.72-v*.16,X,Y));b.dot(0,0,GOLD[4])})}b.pop()}
// ---- hands. Wrist at 0,0, fingers toward +x, thumb up. pose: open | reach | rest | pinch | fist | grip (closed round a rope or rung, fingers over it)
function hand(b,who,pose,o={}){const K=KIT(who,o),sk=K.skin,s=(o.s||1)*(K.child?.78:1);b.push(o.x,o.y,s,o.r||0,o.flip?-1:1);b.ID=6;if(pose==='fist'||pose==='grip'){fist(b,sk,K.coat,{grip:pose==='grip'});b.pop();return}
 const t=o.t||0,P_={open:[.12,.17,.0],reach:[.03,.09,.1],rest:[.5,.05,.2],pinch:[.75,.03,.9]}[pose]||[.12,.17,0],cu=clamp(P_[0]+(o.curl||0)),f=(u,v)=>(noise(u*.12,v*.12,5)-.5)*.1;
 cyl(b,[[-64,12],[-34,5],[-2,0]],u=>16-u*3.5,sk,{f});const tips=[];
 for(let i=3;i>=0;i--){const c=pose==='pinch'?(i===0?.35:.8+i*.04):clamp(cu*(1+i*.12)+sin(t*2.4+i)*.02),a0=(i-1.4)*P_[1]+c*.25,L=[[23,17,13],[25,19,14],[23,18,13],[18,13,11]][i],p=[[26,-12+i*8.4]];let a=a0;for(let j=0;j<3;j++){const q=p[p.length-1],l=L[j]*(1-c*[.15,.5,.7][j]);p.push([q[0]+cos(a)*l,q[1]+sin(a)*l]);a+=c*1.0}const w0=[5.6,5.9,5.6,4.8][i];cyl(b,[[14,-9+i*7.4],...p],u=>w0*(1-.26*u),sk,{n:5,f,q:-.03*i,side:-1});const e=p[3],g=p[2];b.ell(e[0],e[1],w0*.72,w0*.72,(u,v,X,Y)=>tn(sk,.7-(v-e[1])*.05-i*.03,X,Y));const an=atan2(e[1]-g[1],e[0]-g[0]);if(c<.7){b.ell(e[0]+cos(an)*1.4,e[1]+sin(an)*1.4-w0*.2,w0*.5,w0*.36,sk[2],an);b.ell(e[0]+cos(an)*1.4,e[1]+sin(an)*1.4-w0*.2,w0*.4,w0*.27,sk[5],an)}b.curve([[p[1][0],p[1][1]-w0*.7],[p[1][0]+1.5,p[1][1]]],sk[2],3);b.curve([[p[2][0],p[2][1]-w0*.6],[p[2][0]+1.2,p[2][1]]],sk[2],3);tips[i]=e}
 b.fill(sp([[-10,-12],[8,-17],[26,-18],[34,-10],[34,14],[26,20],[8,18],[-10,12]]),(u,v,X,Y)=>{let q=.66-v*.012-(20-u)*.001+f(u,v);for(let i=0;i<4;i++)q+=.15*bl(u,v,28,-12+i*8.4,7,5)-.12*bl(u,v,16,-8+i*8.4,14,2.4);return tn(sk,q,X,Y,.5)});b.curve([[-10,12],[8,18],[26,20]],sk[0],5);
 const h=pose==='pinch'?[[-4,-8],[14,-19],[34,-16],[tips[0][0]-1,tips[0][1]-3]]:[[-4,-8],[8,-20],[22,-28-P_[1]*20],[36,-30-P_[1]*26+cu*18]];cyl(b,h,u=>7.4-u*2.2,sk,{n:6,f});const e=h[3];b.ell(e[0]+.5,e[1]-1,3,2,sk[2],-.2);b.ell(e[0]+.5,e[1]-1,2.4,1.5,sk[5],-.2);
 const sl=K.coat;b.ID=6;b.fill(sp([[-150,28],[-70,-16],[-40,-20],[-31,-17,1],[-26,3],[-30,23,1],[-44,29],[-140,90]]),cloth(sl,(u,v)=>.66-(v-2)*.011+.2*(noise(u*.07,v*.06,3)-.5)));b.curve([[-70,-16],[-40,-20],[-31,-17],[-26,3],[-30,23],[-44,29]],sl[0]);b.curve([[-42,-19],[-37,3],[-42,28]],sl[0]);b.curve([[-41,-18],[-36,3],[-41,27]],sl[3]);const m=tips.map(p=>b.pt(...p));b.pop();return m}
// thread wound round a wrist: call with the same x,y,s,r,flip as the hand
const bind=(b,o,t=0)=>b.at(o.x,o.y,o.s||1,o.r||0,o.flip?-1:1,()=>{for(let i=0;i<3;i++)cord(b,[[-22+i*6,-14],[-17+i*6,0],[-21+i*6,17]],1.7,t);knot(b,-12,9,5.6,.4);cord(b,[[-10,12],[-2,26],[8,30],[18,24]],1.5,t)});
// tailor's shears, pivot at 0,0, blades toward +x. open 0..1. o.hand: who holds them
const STEEL=R('1a1a36 3c4468 6f7f9f a8bacb e4eeee ffffff');
function shears(b,o={}){const a=(o.open||0)*.42;b.push(o.x,o.y,o.s||1,o.r||0,o.flip?-1:1);const K=o.hand&&KIT(o.hand,o);
 if(K)hand(b,K,'rest',{x:-74,y:4,s:1,curl:.12});b.ID=7;
 for(const d of[1,-1])b.at(0,0,1,a*d,1,()=>{const f=(u,v,X,Y)=>{const e=v*d;return tn(STEEL,(e>2?.3:e>0?.62:.82)-u*.0008+(noise(u*.5,v*.1,d+4)-.5)*.16+(((u-v*2+300)%47)<5?.25:0),X,Y,.5)};
   b.fill([[-8,-6*d],[60,-7*d],[108,-1.2*d],[112,1*d],[60,3*d],[-8,5*d]],STEEL[0]);b.fill([[-7,-5*d],[60,-6*d],[107,-.6*d],[60,2*d],[-7,4*d]],f);b.ln(-6,3.4*d,106,.4*d,STEEL[5]);
   b.tube([[-4,1*d],[-22,7*d],[-38,13*d]],5,5.4,(u,v,X,Y)=>tn(GOLD,.4-v*.02+(noise(u*.2,v*.2)-.5)*.2,X,Y),4);const p=[];for(let i=0;i<=22;i++)p.push([-56+cos(i/22*TAU)*20,18*d+sin(i/22*TAU)*(d>0?12:11)]);b.tube(p,4.6,4.6,GOLD[0],1);b.tube(p,3.4,3.4,(u,v,X,Y)=>tn(GOLD,.55-(v-18*d)*.028-(u+56)*.006,X,Y),1)});
 b.ell(0,0,6,6,GOLD[0]);b.ell(0,0,5,5,GOLD[2]);b.ell(-1,-1,3,3,GOLD[3]);b.ln(-3,2,3,-2,GOLD[0]);
 if(K){const sk=K.skin;b.ID=6;[[-60,30],[-48,32],[-37,28]].forEach(([x,y],i)=>{cyl(b,[[x-3,y-14],[x+3,y-6],[x+1,y+3]],u=>5.4-u*.8,sk,{n:4})});cyl(b,[[-74,-14],[-62,-22],[-50,-20]],u=>6.4-u*1.4,sk,{n:4})}
 b.pop()}
// two hands pulling a knot tight. k 0 loose loop .. 1 tight. w1 left, w2 right
function tying(b,w1,w2,o={}){const k=ease(o.k||0),t=o.t||0,x=o.x,y=o.y,s=o.s||1,d=lerp(34,78,k)*s,j=sin(t*9)*(k>.05&&k<.95?1.4:0),A=[x-d,y+lerp(10,0,k)+j],B=[x+d,y+lerp(4,0,k)-j];
 const r=lerp(30,5,k)*s;cord(b,[[x-d*1.9,y+70*s],[x-d*1.25,y+30*s],A,[x-r*.6,y+2],[x+r,y-r*.8],[x,y-r*1.5],[x-r,y-r*.7],[x+r*.6,y+2],B,[x+d*1.25,y+30*s],[x+d*1.9,y+74*s]],1.9*s,t,{pulse:k>.9?(t*.9)%1:-1});if(k>.55)knot(b,x,y,(3+k*4)*s,.3);
 hand(b,w1,'pinch',{x:A[0]-46*s,y:A[1]+10*s,s:s*.95,r:-.12,t});hand(b,w2,'pinch',{x:B[0]+46*s,y:B[1]+10*s,s:s*.95,r:.12,flip:1,t})}
// ---- camera: layers nearer than depth 1 move more. Vector art inside fn is redrawn at the new size, so pushing in never scales pixels.
// c: {x,y (look offset in px), z zoom 1 = none, shake px, t}
const cam=(b,c,depth,fn)=>{const z=1+((c.z||1)-1)*depth,q=(c.shake||0)*depth,t=c.t||0,x=(c.x||0)*depth+(q?sin(t*47)*q:0),y=(c.y||0)*depth+(q?sin(t*61+1)*q*.8:0);b.push(W/2-x-W/2*z,H/2-y-H/2*z,z);fn(b);b.pop()};
const camAt=(c,depth)=>[round(-(c.x||0)*depth+(c.shake?sin((c.t||0)*47)*c.shake*depth:0)),round(-(c.y||0)*depth+(c.shake?sin((c.t||0)*61+1)*c.shake*.8*depth:0))]; // offset for b.spr layers
// ---- weather and marks
const rain=(b,t,n=90,o={})=>{const c=o.c||[SKY[5],SKY[6],SKY[4]],sl=o.slant===undefined?-.35:o.slant;for(let i=0;i<n;i++){const z=.5+hash(i,3),u=(t*(1.6+z*1.5)+hash(i,1))%1,x=hash(i,2)*(W+160)-80+sl*u*H,y=u*(H+60)-40,l=10+z*16;b.ln(x,y,x+sl*l,y+l,c[i%c.length])}for(let i=0;i<n/5;i++){const u=(t*2.3+hash(i,7))%1;if(u<.3&&o.floor){const x=hash(i+floor(t*2.3+hash(i,7))*9,8)*W,y=o.floor+hash(i,9)*(H-o.floor);b.ln(x-2-u*8,y,x+2+u*8,y,SKY[6])}}};
const motes=(b,t,n,c,o={})=>{for(let i=0;i<n;i++){const u=(t*(o.v||.06)*(1+hash(i,3))+hash(i,1))%1,x=((hash(i,2)*W+sin(t*.7+i*2)*14+(o.wx||0)*u*90)%W+W)%W,y=o.up?H-u*H:u*H;b.dot(x,y,c[i%c.length]);if(i%4===0)b.dot(x+1,y,c[i%c.length])}};
// a town house on stilts; ln = lean toward a vanishing point. Lamps lit by hash
const house=(b,x,y,w,h,ln_,rf,sd,wall)=>{const s=(u,v)=>[x+u+ln_*(-v)*.22,y+v],pi=.72;b.fill([s(0,0),s(w,0),s(w*.95,-h),s(w*.05,-h)],(u,v,X,Y)=>{const V=v-y,f=((V%5)+5)%5,r=floor(V/5),pz=hash(floor((u-x+r*7)/13),r,sd);return tn(wall||WD,.5+(f<1?-.24:0)+(pz-.5)*.2-(u-x)/w*.18+(noise(u*.1,v*.1,sd)-.5)*.2,X,Y)});
 for(const k of[.04,.5,.94]){const q=s(w*k,0),r=s(w*(k*.9+.05),-h);b.tube([q,r],1.3,1.2,WD[1],2)}
 b.fill([s(-7,-h+3),s(w+7,-h+3),s(w*.7,-h-h*pi),s(w*.3,-h-h*pi)],(u,v,X,Y)=>{const V=floor((v-y)/4),c=floor((u+V%2*4)/7),f=(((v-y)%4)+4)%4;return tn(rf,.56-(u-x-w/2)/w*.4+(hash(c,V,sd)-.5)*.24-(f<1?.2:0),X,Y)});b.ln(...s(-7,-h+3),...s(w+7,-h+3),rf[0]);b.ln(...s(-7,-h+2),...s(w+7,-h+2),rf[3]);
 const n=max(1,floor(w/20));for(let i=0;i<n;i++){const q=s(w*(i+.5)/n-5,-h*.72),on=hash(i,sd,9)>.18;b.box(q[0]-2,q[1]-2,14,16,WD[0]);b.box(q[0],q[1],10,12,on?GOLD[3]:SKY[2]);if(on){b.box(q[0],q[1],10,5,GOLD[4]);b.box(q[0],q[1]+9,10,3,GOLD[2])}b.box(q[0]+4.5,q[1],1,12,WD[1]);b.box(q[0],q[1]+5,10,1,WD[1]);b.box(q[0]-3,q[1]+13,16,2,WD[4])}};
const planks=(b,y,h,o={})=>b.fill([[-10,y],[o.x1||W+10,y],[o.x1||W+10,y+h],[-10,y+h]],(u,v,X,Y)=>{const k=(v-y)/h,pw=lerp(o.w0||16,o.w1||60,k),cx=o.cx===undefined?240:o.cx,q=(u-cx)/pw+100,c=floor(q),f=q-c,z=floor((1/(k+.25))*6+hash(c,3)*4),e=((1/(k+.25))*6+hash(c,3)*4)-z;return tn(o.r||WD,.62+(hash(c,z)-.5)*.24-(f<1.2/pw?.4:f<3/pw?-.12:0)-(e<.05?.3:0)+(noise(u*.4-(u-cx)*.3,v*.02+c,6)-.5)*.3-(o.fall||.15)*k,X,Y,.6)});
// ---- transitions, drawn over a finished frame. k 0 closed .. 1 open
const iris=(g,k,x=W/2,y=H/2,c='#05050c')=>{const r=ease(k)*hypot(max(x,W-x),max(y,H-y));g.fillStyle=c;for(let Y=0;Y<H;Y++){const d=r*r-(Y+.5-y)**2,h=d>0?round(sqrt(d)):0;if(!h)g.fillRect(0,Y,W,1);else{g.fillRect(0,Y,max(0,round(x)-h),1);g.fillRect(round(x)+h,Y,W,1)}}};
const ditherOver=(g,src,a)=>{const m=memo('dzc',()=>mk(W,H)),q=ctx(m);q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);q.fillStyle=dither('#ffffff',a);q.fillRect(0,0,W,H);q.globalCompositeOperation='source-in';q.drawImage(src,0,0);g.drawImage(m,0,0)};
const letterbox=(g,k,h=28)=>{const n=round(h*ease(k));if(n){rect(g,0,0,W,n,'#05050c');rect(g,0,H-n,W,n,'#05050c')}};
const subtitle=(g,who,l,y=251)=>{const p=PEOPLE[who==='h'?'rowan':who==='n'?'wren':who],n=p?p.name+'  ':who?who+'  ':'',w=textW(n+l),x=round(240-w/2);if(n)text(g,n,x,y,{c:p?p.c:P.fog[4]});text(g,l,x+(n?textW(n)+1:0),y,{c:P.cream[4]})};
// a remembered place: everything sinks toward violet except the thread, and the picture is a scrap of cloth with a stitched, moving edge
const memoryLook=(g,t,k=1)=>{const q=g.getImageData(0,0,W,H),d=new Uint32Array(q.data.buffer),A=C('#2a1a48'),B=C('#cdb6c8');for(let i=0;i<d.length;i++){const c=d[i],r=c&255,G=c>>8&255,b=c>>16&255,l=(r*.35+G*.5+b*.15)/255;if(r>120&&r>G*1.9&&r>b*1.6)continue;d[i]=mix(c,mix(A,B,l*1.15),.5*k)}g.putImageData(q,0,0);
 const n=8+floor(t*4)%3;for(let x=0;x<W;x+=2){const a=28+round(noise(x*.09,floor(t*4)%3,5)*n*k),z=28+round(noise(x*.09+50,floor(t*4)%3,6)*n*k);rect(g,x,0,2,a,'#05050c');rect(g,x,H-z,2,z,'#05050c');if(x%10<6){rect(g,x,a+3,2,1,P.cream[2]);rect(g,x,H-z-4,2,1,P.cream[2])}if(hash(x,9)>.86){const l=3+hash(x,floor(t*4)%3)*8;rect(g,x,a,1,l,'#05050c');rect(g,x,H-z-l,1,l,'#05050c')}}};
// ---- timeline. film({shots:[[seconds, draw(g,t,D), {in:'cut|wipe|iris|dissolve|fade|flash', d:seconds, x,y (iris centre), bars:28|0, look:'memory'}]], subs:[[from,to,who,'text']], cues:[[time,'sfx'|'music',id,opts]], fade:[in,out]})
// shots draw once per film frame (24 a second); a 60 Hz screen reuses the picture in between
let _fn=0;const film=f=>{const id='film'+_fn++,S0=[];let a=0;for(const s of f.shots){S0.push(a);a+=s[0]}const dur=f.dur||a,mkc=k=>memo(id+k,()=>{const c=mk(W,H);return{c,g:ctx(c),t:-1}}),paint=(q,i,u)=>{const s=f.shots[i],g=q.g;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);s[1](g,u,s[0]);g.globalAlpha=1;g.globalCompositeOperation='source-over';const o=s[2]||{};if(o.vig!==0)g.drawImage(vig(),0,0);if(o.look==='memory')memoryLook(g,u)};
 return{dur,cues:f.cues||[],n:S0.length,prep(i){const q=mkc('p');for(const u of[.02,.6])paint(q,i,f.shots[i][0]*u)},draw(out,t){t=floor(clamp(t,0,dur-.001)*24+1e-4)/24;const Q=mkc('a');if(Q.t!==t){let i=S0.length-1;while(i>0&&t<S0[i])i--;const u=t-S0[i],D=f.shots[i][0],o=f.shots[i][2]||{},nx=(f.shots[i+1]||[])[2]||{},g=Q.g;paint(Q,i,u);
   const d=o.d||{wipe:.26,iris:.5,dissolve:.6,fade:.5,flash:.12}[o.in]||0,nd=(nx.d||{wipe:.24,iris:.45,fade:.4}[nx.in]||0);
   if(o.in==='dissolve'&&u<d&&i){const B=mkc('b');if(B.i!==i){paint(B,i-1,f.shots[i-1][0]-.02);B.i=i}ditherOver(g,B.c,1-u/d)}else if(o.in==='wipe'&&u<d)wipe(g,u/d);else if(o.in==='iris'&&u<d)iris(g,u/d,o.x,o.y);else if(o.in==='fade'&&u<d)rect(g,0,0,W,H,dither('#05050c',1-u/d));else if(o.in==='flash'&&u<d)rect(g,0,0,W,H,dither(P.fog[5],G&&G.opt&&!G.opt.flash?.25:1-u/d));
   if(nx.in==='wipe'&&u>D-nd)wipe(g,-(D-u)/nd);else if(nx.in==='iris'&&u>D-nd)iris(g,(D-u)/nd,nx.ox===undefined?nx.x:nx.ox,nx.oy===undefined?nx.y:nx.oy);else if(nx.in==='fade'&&u>D-nd)rect(g,0,0,W,H,dither('#05050c',1-(D-u)/nd));
   const F_=f.fade||[.6,.4],k=t<F_[0]?1-t/F_[0]:t>dur-F_[1]?(t-dur+F_[1])/F_[1]:0;if(k>0)rect(g,0,0,W,H,dither('#05050c',k));const br=typeof o.bars==='function'?o.bars(u):o.bars===undefined?28:o.bars;if(br&&o.look!=='memory'){rect(g,0,0,W,br,'#05050c');rect(g,0,H-br,W,br,'#05050c')}
   for(const[s,e,w,l]of f.subs||[])if(t>=s&&t<e)subtitle(g,w,l);Q.t=t}out.drawImage(Q.c,0,0)}}};
// ---- ready-made places. set(b,name,{x,y offset}) ; add your own with CINE.SETS.name=b=>{...} drawn once into a 560x320 buffer
const SETS={seabed:b=>{const q=bokehBuf({h:168,mx:392,my:86,mr:34,s:6,ship:[150,146,1.05,.12,-1]});b.spr(q,0,0)},ribs:b=>b.spr(bokehBuf({h:160,s:9,ribs:[[330,196,70,-1],[392,214,104,-1],[470,240,150,-1],[210,196,70,1],[160,214,100,1]]}),0,0),
 pier:b=>{sky(b,206,{mx:120,my:70,mr:26,stars:120});moon(b,120,70,26);ground(b,196,{mx:120,seed:15,pool:.54});b.at(420,182,.34,-.1,1,()=>ship(b,{seed:4,wound:0}));for(let i=0;i<5;i++)house(b,250+i*62,196-i%2*12,48,34+i%3*10,.1,[TEAL,PLUM,NAVY][i%3],i+3);haze(b,SKY[3],.3);planks(b,204,116,{cx:300,x1:570})}};
const set=(b,name,o={})=>b.spr(S_('set_'+name,q=>{SETS[name](q);return q},560,320),round((o.x===undefined?-40:o.x)),round(o.y===undefined?-20:o.y));
const B=()=>F.clear(); // the shared, cleared picture buffer
return{B,Buf,Strand,sp,lp,C,R,mix,tn,by,bl,KIT,PEOPLE,MOODS,FACE,POSES,SETS,get HC(){return KIT('rowan')},get NC(){return KIT('wren')},
 face,head,bust,profile,backHead,backBody,light,grade,reid,actor,runner,hand,bind,shears,tying,fist,cyl,lock,curls,band,tail,cloth,
 cam,camAt,film,wipe,iris,ditherOver,letterbox,subtitle,memoryLook,vig,on2,pop,key,pow3,talk,talkK,blinkK,
 set,still:S_,sky,moon,ground,ship,ribs,drift,mist,kelp,haze,house,planks,bokeh,fray,undo,streaks,rain,motes,breath,drip,lamp,tone,cord,knot,pn,logo,title,swg,
 INK,WHITE,THR,SKY,FOG,SAND,WD,BONE,DRK,SAIL,RUST,TEAL,GOLD,PLUM,NAVY,MOSS,CREAM,STEEL,TEARC}})();
