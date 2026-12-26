// Staged talk inside play. S.say and S.choose look after themselves: portraits slide in, the camera frames the speakers, bars close in during scripts.
//   S.say(who,text,{mood,to})  to: who listens (shown on the other side); moods as in CINE.MOODS
//   await S.emote(who,kind)    '!' '?' '...' 'sweat' 'anger' 'note' 'laugh' 'sad' 'idea'   a small sign above the sprite
//   await S.gesture(who,kind)  'nod' 'shake' 'jump' 'flinch' 'tremble' 'look' (glances both ways)
const PLAY=(()=>{'use strict';
const PW=132,PH=138,PY=74,BW=376,BX=(W-BW)/2,HERO={rowan:1,wren:1},has=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
const people=()=>typeof CINE==='undefined'?{}:CINE.PEOPLE,ID=w=>w&&typeof w==='object'?w.id||w.npc||w.who||w.name||'?':String(w);
const BIG={tailor:1,fisher:1,mothkeeper:1,stagehand:1,dyer:1,farmer:1,twins:1,weaver:1,granny:1,captain:1,kid:1,seller:1};
const art=w=>{const id=ID(w);return w&&typeof w==='object'&&w.look&&has(people(),w.body)?'face':has(people(),id)?'face':BIG[id]?'big':null};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),name=w=>w===null||w===undefined?'':w.name||(has(people(),ID(w))?people()[ID(w)].name:cap(ID(w))),tint=w=>has(people(),ID(w))?people()[ID(w)].c:P.gold[3];

/* ---------- who stands on which side ---------- */
const side=[null,null];let gone=9,lastT=0,seen=null,on=-1,bars=0,box=0;
let said=0;const seat=w=>{const id=ID(w),at=side.findIndex(q=>q&&q.id===id&&!q.out);if(at>=0)return at;
 const other=side[1]&&!side[1].out&&!HERO[side[1].id],i=id==='rowan'?0:id==='wren'?(other?0:1):other?0:1;side[i]={id,w,u:0,t0:G.t,mood:'calm',key:''};return i};
const track=()=>{const dt=clamp(G.t-lastT,0,.1);lastT=G.t;const d=G.dlg;box=d?min(1,box+dt*7):max(0,box-dt*9);bars=clamp(bars+(G.busy>0&&!G.lock&&G.mode==='play'||d?dt:-dt)*4,0,1);
 if(d){gone=0;if(d!==seen){seen=d;on=-1;said++;if(art(d.w)){if(d.to&&art(d.to))side[seat(d.to)].at=said;on=seat(d.w);side[on].mood=d.mood||'calm';side[on].w=d.w;side[on].at=said}
  // somebody else's picture leaves once the two have talked past it for two lines
  for(const q of side)if(q&&!HERO[q.id]&&said-(q.at||0)>1)q.bye=1}}else{gone+=dt;if(gone>.4)on=-1}
 for(let i=0;i<2;i++){const q=side[i];if(!q)continue;q.out=gone>.4||!!q.bye;q.u=clamp(q.u+(q.out?-dt*5:dt*4),0,1);if(q.out&&!q.u)side[i]=null}};

/* ---------- a portrait: painted small, twelve pictures a second for the speaker, six for the listener ---------- */
const bufs=[null,null];
const inside=(i,x,y)=>{const a=i?26-y*.19:0,b=i?PW:PW-26+y*.19;return x>=a&&x<b};
const back=(i,rim)=>memo('pl_bk'+i+rim,()=>{const b=new CINE.Buf(PW,PH),R=CINE.R('0d0f28 151a3c 1f2852 2c3868 3d4c7c'),c=CINE.C(rim);b.px((x,y)=>{const q=CINE.tn(R,.18+y/PH*.42+(noise(x*.03+i*9,y*.05,6)-.5)*.5,x,y,.7);return CINE.mix(q,c,.1)});return b});
const paint=(i,q,act,d)=>{const n=floor(G.t*(act?12:6)),key=[q.id,n,act,q.mood].join();if(q.key===key&&bufs[i])return bufs[i];q.key=key;const c=bufs[i]||(bufs[i]=mk(PW,PH)),t=n/(act?12:6),rim=G.A&&G.A.rim||'#8fa8cc',w=q.w,o=w&&typeof w==='object'?w:{};
 const talking=act&&d&&d.t*42<d.text.length,sp=i?-1:1,b=c.b||(c.b=new CINE.Buf(PW,PH));b.clear();b.spr(back(i,rim),0,0);for(let k=0;k<9;k++){const u=(t*.07+hash(k,i))%1;b.dot(hash(k,3)*PW,PH-u*PH,CINE.C(k%3?'#5a6ba0':rim))}
 if(art(w)==='face')CINE.face(b,o.look?o.body:q.id,{x:i?72:60,y:q.id==='kid'||o.age==='child'?70:62,s:.92,t,yaw:.7,flip:i,mood:q.mood,age:o.age,talk:talking,gaze:act?[.75,0]:[.85,.05],wind:G.A&&G.A.indoor?.08:.3,wx:i?1:-1,look:o.look,light:{side:sp,c:rim,k:.75,shade:'#1a2048',a:.1}});
 const g=ctx(c);b.put(g);if(art(w)==='big')CHARS.big(g,q.id,i?70:62,PH+4,{t,mood:q.mood,flip:!!i,talk:talking,rim:{c:rim,dir:-sp}});
 const im=g.getImageData(0,0,PW,PH),D=im.data;for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const j=(y*PW+x)*4;if(!inside(i,x,y)){D[j+3]=0;continue}const e=[1,2,3].find(k=>!inside(i,x+(i?-k:k),y)||y<k),L=e===1?[11,14,34]:e===2?(act?[246,241,230]:[122,134,168]):e===3?[11,14,34]:null;if(L){D[j]=L[0];D[j+1]=L[1];D[j+2]=L[2]}else if(!act){D[j]*=.5;D[j+1]*=.54;D[j+2]*=.68}}g.putImageData(im,0,0);return c};

/* ---------- the cloth box ---------- */
const wrap=(s,w)=>{const o=[];let l='';for(const q of s.split(' ')){if(l&&textW(l+' '+q)>w){o.push(l);l=q}else l=l?l+' '+q:q}if(l)o.push(l);return o};
const cloth=(w,h,k=0)=>memo('pl_c'+[w,h,k],()=>layer(w,h,g=>{const N=[['#0b0e22','#12163a','#1a2048'],['#1c1024','#4a1a30','#64203a']][k];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=min(x,w-1-x,y,h-1-y);if(e<1&&hash(x>>1,y>>1,3)<.4||e<2&&(x<2||x>w-3)&&(y<2||y>h-3))continue;px(g,x,y,e<2?N[0]:(x+y*2)%7===0&&hash(x,y)<.35||noise(x*.03,y*.05,w)>.6&&(x+y)%2?N[2]:N[1])}
 if(h<18)return;const c=k?P.red[4]:P.cream[2];for(let x=6;x<w-8;x+=7){rect(g,x,4,4,1,c);rect(g,x,h-5,4,1,c)}for(let y=7;y<h-8;y+=7){rect(g,4,y,1,4,c);rect(g,w-5,y,1,4,c)}}));
const dlg=g=>{const d=G.dlg,L=wrap(d.text,BW-48),h=26+max(2,L.length)*13,y=H-6-h+round((1-ease(box))*30),nm=name(d.w),r=on===1;g.drawImage(cloth(BW,h),BX,y);
 if(nm){const w=textW(nm)+20,x=r?BX+BW-w-14:BX+14;g.drawImage(cloth(w,17),x,y-12);rect(g,x+8,y+2,w-16,1,tint(d.w));text(g,nm,x+10,y-8,{c:tint(d.w)})}
 let n=floor(d.t*42);const full=n>=d.text.length;L.forEach((l,i)=>{if(n>0)text(g,l.slice(0,n),BX+24,y+(L.length<2?22:16)+i*13,{c:d.mood==='sad'||d.mood==='tired'?P.cream[3]:P.cream[4]});n-=l.length+1});
 if(full&&!d.opts){const x=BX+BW-20,Y=y+h-13+(floor(G.t*3)&1);disc(g,x,Y,4,3,P.ink);disc(g,x,Y,3,2,P.red[3]);px(g,x-1,Y-1,P.red[5]);line(g,x+3,Y+1,x+6,Y+3,P.red[4])}
 if(full&&d.opts){const w=max(...d.opts.map(o=>textW(o)))+34,x=round(W/2-w/2),y0=y-16-d.opts.length*20;d.opts.forEach((o,i)=>{const s=i===d.sel,X=x+(s?4:0),Y=y0+i*20;g.drawImage(cloth(w,18,s?1:0),X,Y);text(g,o,X+20,Y+5,{c:s?P.cream[4]:P.cream[2]});if(s){const q=X-10+round(sin(G.t*5));line(g,q,Y+8,q+15,Y+8,P.cream[4]);rect(g,q+13,Y+8,4,1,P.cream[3]);thread(g,q-26,Y+4,q,Y+8,G.t,4)}})}};
setDlg(dlg);

/* ---------- signs above heads ---------- */
const em=[],MAP={shock:'!',angry:'anger',worried:'sweat',laugh:'laugh',sad:'sad'};
const ART={'!':['.##.','.##.','.##.','.##.','.##.','....','.##.'],'?':['.###..','##.##.','...##.','..##..','..##..','......','..##..'],'...':['.......','.......','.......','##.##.#'],sweat:['...#...','..###..','..###..','.#####.','.#####.','.#####.','..###..'],anger:['.#...#.','##...##','.......','.......','.......','##...##','.#...#.'],note:['...##..','...###.','...#.##','...#...','.###...','####...','.##....'],laugh:['.......','##...##','..#.#..','.......','#######','.#####.','..###..'],sad:['.......','##...##','.......','..###..','.#...#.','#.....#','.......'],idea:['..###..','.#####.','.#####.','.#####.','..###..','.......','..###..']},COL={'!':P.red[3],anger:P.red[3],sweat:P.teal[3],note:P.teal[2],idea:P.gold[2]};
const sign=(g,x,y,k,t)=>{const u=t<.05?.35:t<.1?.7:t<.16?1.15:t>1.35?.5:1,w=round(8*u),h=round(7*u),Y=y-h-3-(k==='note'?round(sin(t*7)):0);disc(g,x,Y,w+1,h+1,P.ink);disc(g,x,Y,w,h,P.cream[4]);if(u>=1){rect(g,x-2,Y+h,5,2,P.ink);rect(g,x-1,Y+h-1,3,2,P.cream[4]);px(g,x,Y+h+2,P.ink)}
 if(u<.9)return;const a=ART[k]||ART['!'],n=k==='...'?1+floor(t*4)%3:9;a.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#'&&(k!=='...'||i<n*3-1))px(g,x-(r.length>>1)+i,Y-(a.length>>1)+j,COL[k]||P.ink)});if(k==='...')for(let i=0;i<3;i++)rect(g,x-4+i*3,Y,2,2,i<n?P.ink:P.cream[3])};
const find=w=>w&&typeof w==='object'&&w.x!==undefined?w:who(w&&typeof w==='object'?w.id:w),put=(w,k)=>{const e=find(w);if(!e)return;const i=em.findIndex(q=>q.e===e);if(i>=0)em.splice(i,1);em.push({e,k,t:G.t})};

/* ---------- gestures move only the drawing, never the body, so nothing can be pushed out of place ---------- */
const ges=[],DUR={nod:.55,shake:.6,jump:.42,flinch:.4,tremble:.9};
const pose=(k,t,e)=>k==='nod'?[0,floor(t/.14)%2?0:2]:k==='shake'?[[0,-1,-1,0,1,1][floor(t/.05)%6],0]:k==='jump'?[0,-round(sin(clamp(t/.4)*PI)*11)]:k==='flinch'?[round(-4*sin(clamp(t/.4)*PI)*(e.flip?-1:1)),0]:[floor(t*20)%2,0];
MOD.under.push(()=>{for(let i=ges.length-1;i>=0;i--){const q=ges[i],t=G.t-q.t;if(t>=DUR[q.k]||t<0){q.e.gx=q.e.gy=0;ges.splice(i,1)}else[q.e.gx,q.e.gy]=pose(q.k,t,q.e)}});
MOD.event.push((k,a)=>{if(k==='emote')put(a[0],a[1]);else if(k==='say'){const o=a[2]||{};if(MAP[o.mood])put(a[0],MAP[o.mood])}else if(k==='gesture'){const e=find(a[0]);if(e&&DUR[a[1]])ges.push({e,k:a[1],t:G.t})}else if(k==='area'){em.length=ges.length=0;side[0]=side[1]=null;seen=null;on=-1}});
Object.assign(S,{emote:(w,k)=>{emit('emote',w,k);sfx('pop');return wait(.7)},
 gesture:async(w,k)=>{if(k==='look'){const e=who(w);if(!e)return;const d=e.dir,f=e.flip;S.face(w,'left');await wait(.28);S.face(w,'right');await wait(.28);e.dir=d;e.flip=f;return}emit('gesture',w,k);await wait(DUR[k]||0)}});

/* ---------- a film's backdrops are painted behind black, one shot a step, so it starts and cuts without a hitch ---------- */
const film0=S.film,ready=f=>f&&f.prep&&!f.ok&&typeof PRESENT==='function';
S.film=async id=>{const f=FILMS[id];if(ready(f)){emit('prep',id);await fadeTo(1,.25);for(let i=0;i<f.n;i++){f.prep(i);await wait(STEP)}f.ok=1}const p=film0(id);if(G.fade)G.fade=0;return p};
MOD.event.push((k,a)=>{const f=k==='prep'&&G.net==='guest'&&FILMS[a[0]];if(!ready(f))return;f.ok=1;let i=0;const go=()=>{if(i<f.n){f.prep(i++);setTimeout(go,20)}};go()});

/* ---------- the camera leans in on whoever is talking, unless the script has placed it ---------- */
let shot=null,idle=0;
MOD.update.push(dt=>{if(G.net==='guest')return;const d=G.dlg;idle=d?0:idle+dt;if(d&&(!G.camTo||G.camTo===shot)){const e=find(d.w),near=G.heroes.reduce((b,h)=>h!==e&&(!b||e&&hypot(h.x-e.x,h.y-e.y)<hypot(b.x-e.x,b.y-e.y))?h:b,null);if(e)shot=G.camTo={x:near?(e.x*3+near.x*2)/5:e.x,y:(near?(e.y+near.y)/2:e.y)+34}}
 else if(shot&&G.camTo===shot&&idle>.4)shot=G.camTo=null});

MOD.top.push(g=>{track();if(G.mode!=='play'&&!G.dlg)return;const cx=round(G.cam.x),cy=round(G.cam.y);
 for(let i=em.length-1;i>=0;i--){const q=em[i],t=G.t-q.t;if(t>1.45||t<0)em.splice(i,1);else sign(g,round(q.e.x-cx)+(q.e.gx||0),round(q.e.y-cy)-(q.e.hgt||38),q.k,t)}
 if(bars>0){const h=round(ease(bars)*14);rect(g,0,0,W,h,'#05050c');rect(g,0,H-h,W,h,'#05050c')}
 if(typeof CINE!=='undefined')for(const i of on===1?[0,1]:[1,0]){const q=side[i];if(!q||!q.u)continue;const u=ease(q.u),a=i===on,x=i?W-round(PW*u)+(a?0:8):round(PW*u)-PW-(a?0:8);g.drawImage(paint(i,q,a,G.dlg),x,PY+(a?0:5))}});
return{side,seat,BIG}})();
