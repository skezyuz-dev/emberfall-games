// Combat. Rules run on the host only; everything seen goes through emit, so a guest replays it.
/* HOW TO MAKE A FOE
 FOES.crab={name:'Button Crab',hp:40,r:9,hgt:26 (height, for pips and wraps),draw(g,e,x,y),  shadow is drawn for you (shadow:false to opt out)
   touch:8 contact damage (0 none), touching:e=>bool only then, heavy:1 (harder to push, short stagger) or 2 (never), fly:1 (thread passes under), col:'wood' yarn colour when undone
   (wood teal cream blue plum gold steel), coins:3, wake:150 px before it notices you, guard:(e,hit)=>true blocks the hit, die(e), hurt(e,n,hit), bind(e)
   brain:{gap:[.8,1.5] rest between attacks, idle(e,dt) movement while not attacking, attacks:[{id,w:weight,cd:seconds,range:[min,max],ph:0|1 only in that half,when:e=>bool,*run(e){...}}]}}
 An attack is a generator. yield 0.4 waits, yield handle waits for that telegraph, yield dt=>bool runs every step until true. Stagger or binding cancels it (not for bosses).
   *run(e){const t=COMBAT.near(e);yield COMBAT.tele({k:'line',x:e.x,y:e.y,a:COMBAT.aim(e,t),len:110,w:18,t:.7,dmg:12,by:e.id});yield COMBAT.dash(e,a,300,.35)}
 HELPERS (all on COMBAT)
  tele({k:'circle'|'line'|'cone'|'ring',x,y,t>=.5,dmg,by:e.id,fx:'slam',cb(hitHeroes)}) circle r | line a,len,w | cone a,r,sp(half angle) | ring r0 (safe inside),r. Returns {done,cancel()}. Circles are squashed by .6 like the floor.
  shoot({k:'needle'|'button'|'thread'|'card'|'feather',x,y,vx,vy,r,dmg,life,home}) heroes can cut shots with a strike. hazard({x,y,r,life,dmg,col}) damaging puddle.
  chase(e,h,speed,dt), circle(e,h,dist,speed,dt), dash(e,angle,speed,seconds,dmg), near(e), aim(e,h), inRange(e,d)
  hit(e,n,{dx,dy,kb,stag,kind}) hurt a foe; strikeHero(h,n,dx,dy) hurt a hero (a dodge through it counts as perfect); stagger(e,s)
  waves(S,[[{k,x,y},..],..],{box,music}) and boss(S,{k,x,y,box,music,sub}) : await inside a script, like S.fight. boss() plays the name card; put no id on the trigger that starts a boss, set the flag after the win.
 tick(e,dt) runs every step, even while staggered, bound or dying. part:1 = a limb of a boss (no pips, heroes prefer it). prop:1 with dead:1 = scenery drawn and stepped but never hit.
 A FOE WITH boss:1 (sub:'line under the name', half(e) optional generator at half health, dying(e,dt)) gets the big bar, music {tempo:1.12,layer:2} at half health, and a long death.
 FX ids: dust slash spark mend wrap splinters slam undone snap perfect puff arrive super finish. New ones: COMBAT.FX.id={d:seconds,lit:1,draw(g,s,x,y,o,seed)}. COMBAT.art has sculpt, paint, sway, cres, burst, dust, glint.
 G.meter 0..100 is the taut meter: at 100 both hold thread and strike for the duo stitch. */
const COMBAT=(()=>{
/* ---------- drawing tools, from the approved fight draft ---------- */
const memo=(k,f)=>_m['cb_'+k]||(_m['cb_'+k]=f());
const bit={},rgb=h=>bit[h]||(bit[h]=hex(h));
// paint(w,h,f): per-pixel sprite, f(x,y)->'#hex'|0
const paint=(w,h,f)=>{const c=mk(w,h),g=ctx(c),im=g.createImageData(w,h),d=im.data;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const k=f(x,y);if(k){const q=rgb(k);d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}}g.putImageData(im,0,0);return c};
const pick=(r,v)=>r[clamp(floor(v),0,r.length-1)];
// sculpt: solid-looking sprites. Each part = {m:mask(g), r:ramp, b:bevel px, f:(x,y,v)=>tone offset, c:(x,y)=>ramp, l:tone lift}; light comes from the upper left.
const sculpt=(w,h,parts,out=P.ink)=>{const buf=Array(w*h).fill(0);
 for(const p of parts){const q=ctx(layer(w,h,p.m)).getImageData(0,0,w,h).data,B=p.b||6,D=new Float32Array(w*h),at=(x,y)=>x<0||y<0||x>=w||y>=h?0:D[y*w+x];
  for(let i=0;i<w*h;i++)D[i]=q[i*4+3]>0?99:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(at(x,y))D[y*w+x]=min(at(x,y),at(x-1,y)+1,at(x,y-1)+1,at(x-1,y-1)+1.4,at(x+1,y-1)+1.4);
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--)if(at(x,y))D[y*w+x]=min(at(x,y),at(x+1,y)+1,at(x,y+1)+1,at(x+1,y+1)+1.4,at(x-1,y+1)+1.4);
  const hh=(x,y)=>{const k=1-min(at(x,y)/B,1);return B*sqrt(1-k*k)};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(at(x,y)){const nx=(hh(x-1,y)-hh(x+1,y))/2,ny=(hh(x,y-1)-hh(x,y+1))/2,n=hypot(nx,ny,1),L=(-nx*.52-ny*.62+.62)/n,r=p.c?p.c(x,y):p.r,e=at(x,y)<=1&&L<.35;
   buf[y*w+x]=e?r[0]:pick(r,(clamp(L,0,1)*.86+.1+(p.l||0)+(p.f?p.f(x,y,L):0))*r.length+(bay(x,y)-.5)*.55)}}
 return layer(w,h,g=>g.drawImage(paint(w,h,(x,y)=>buf[y*w+x]),0,0),out)};
// swayed blit: rows shift by whole pixels, so cloth moves without rotating a sprite
const sway=(g,c,x,y,f,s=2)=>{x=round(x);y=round(y);for(let j=0;j<c.height;j+=s)g.drawImage(c,0,j,c.width,min(s,c.height-j),x+round(f(j/c.height)),y+j,c.width,min(s,c.height-j))};
// effects: every one is a pure function of the time since it started
const burst=(g,s,n,seed,x,y,o)=>{const D=o.d||.7;if(s<0||s>D*1.4)return;for(let i=0;i<n;i++){const l=D*(.5+hash(i,1,seed)*.9),u=s/l;if(u>=1)continue;const a=(o.a??-PI/2)+(hash(i,2,seed)-.5)*(o.sp??TAU),v=(o.v||90)*(.35+hash(i,3,seed)*.9),X=x+cos(a)*v*s*(1-u*.35),Y=y+sin(a)*v*s*(1-u*.35)+(o.g??160)*s*s,c=pick(o.c,(1-u)*o.c.length);
  if(o.f)o.f(g,X,Y,u,i,a);else if(o.len){const k=o.len*(1-u);line(g,X,Y,X-cos(a)*k,Y-(sin(a)*v+(o.g??160)*2*s)/v*k,c,i%4?1:2)}else rect(g,X,Y,u<.5&&i%3===0?2:1,u<.5&&i%3===0?2:1,c)}};
const puff=(r,R)=>memo('pf'+r+R[1],()=>sculpt(r*2+6,r*2+4,[{m:g=>{disc(g,r+3,r+3,r*.8,r*.75,'#fff');disc(g,r*.6+2,r*1.25+2,r*.55,r*.5,'#fff');disc(g,r*1.5+3,r*1.2+2,r*.6,r*.55,'#fff')},r:R,b:r}],null));
const DUST=['#4a3850','#6b4f5c','#937064','#bd9a7c','#e0c49c'],MIST=['#2f2c55','#47437a','#6d68a0','#9d9cc4','#cfd2e4'];
const dust=(g,s,n,seed,x,y,w,R=DUST)=>{if(s<0||s>1)return;for(let i=0;i<n;i++){const l=.45+hash(i,5,seed)*.5,u=s/l;if(u>=1)continue;const d=(i+hash(i,8,seed))/n*2-1,r=round((2+hash(i,6,seed)**2*9)*(1-u*.8));if(r<1)continue;const c=puff(r,R);put(g,c,x+d*w*(1+u*.5)-r-3,y+(hash(i,9,seed)-.5)*9-u*(4+hash(i,7,seed)*16)-r-2,{a:u>.6?.6:1})}};
const cres=(g,x,y,r,a0,a1,w,cs,sy=1)=>{cs.forEach((c,j)=>{const k=1-j/cs.length,o=[],n=[];for(let i=0;i<=22;i++){const u=i/22,a=lerp(a0,a1,u),th=w*k*sin(PI*u**1.6);o.push([x+cos(a)*r,y+sin(a)*r*sy]);n.unshift([x+cos(a)*(r-th),y+sin(a)*(r-th)*sy])}poly(g,o.concat(n),c)})};
const glint=(g,x,y,r,c=P.cream[4])=>{r=round(r);if(r<1)return;rect(g,x-r,y,r*2+1,1,c);rect(g,x,y-r,1,r*2+1,c);if(r>3)rect(g,x-1,y-1,3,3,c)};
const moth=(g,x,y,f,c='#f4eefc')=>{const w=[3,2,1,2][f&3];x=round(x);y=round(y);rect(g,x,y,1,3,'#8f86b0');rect(g,x-w,y-(f&1),w,2,c);rect(g,x+1,y-(f&1),w,2,'#cfc4e8');if(w>1){px(g,x-w+1,y+2-(f&1),'#cfc4e8');px(g,x+w-1,y+2-(f&1),'#a99fd0')}};
const stars=(g,x,y,t)=>{for(let i=0;i<4;i++){const a=t*5+i*TAU/4,X=x+cos(a)*13,Y=y+sin(a)*4;rect(g,X-1,Y,3,1,P.gold[4]);rect(g,X,Y-1,1,3,P.gold[4])}};
// coming undone: loops of yarn spring out of a foe and drift up
const undone=(g,s,x,y,R,seed)=>{if(s<0||s>1.3)return;for(let i=0;i<13;i++){const u=s/(.7+hash(i,1,seed)*.6);if(u>=1)continue;const a=hash(i,2,seed)*TAU,r=6+u*(18+hash(i,3,seed)*26),n=round(26*(1-u));for(let j=0;j<n;j++){const q=j*.42+a+s*4;rect(g,x+cos(a)*r+cos(q)*(2+j*.17),y-8+sin(a)*r*.55-u*u*30+sin(q)*(2+j*.12),1,1,pick(R,2+(sin(q)+1)*1.9))}}for(let i=0;i<7;i++){const u=s/1.3;moth(g,x+(hash(i,4,seed)-.5)*36+sin(s*6+i)*5,y-10-u*(40+hash(i,5,seed)*50),floor(s*12+i))}};
const YARN={wood:['#2a1727','#4a2a38','#74453f','#a06a4a','#cb9a62','#ecc98c'],teal:P.teal,cream:['#4a3a55','#75607a','#a58b8c','#d2b6a0','#f0dcbc','#fff8e2'],blue:['#171c3f','#27356a','#3d5891','#6086b0','#97b9cb','#d8ebe4'],plum:P.plum,gold:P.gold,steel:['#1f1d38','#3b4062','#626f92','#93a7bd','#c9dbe0','#f7fbf4']};
const SQ=.6,host=()=>G.net!=='guest',C={now:0,last:0,fx:[],num:[],tl:[],shot:[],haz:[],drop:[],swing:[],run:new Map,id:1,quiet:9,card:null,sup:null,path:null,lag:1,tokens:2,aiDmg:.7};
G.meter=0;
const clock=()=>host()?C.now:G.t,F=e=>FOES[e.k]||{},H_=()=>G.heroes,up=h=>h.st!=='down',other=h=>G.heroes[1-h.i],byId=id=>G.ents.find(e=>e.id===id),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),rnd=(a,b)=>lerp(a,b,G.rand()),uid=()=>'c'+C.id++;
const meter=n=>{const m=clamp((G.meter||0)+n,0,100);if(m===100&&G.meter<100)sfx('full');if(m!==G.meter)emit('meter',m)};
/* ---------- floor shapes: one polygon is both the picture and the hit test ---------- */
const shape=(q,k=1)=>{const el=(r,n=30)=>Array.from({length:n+1},(_,i)=>[q.x+cos(i/n*TAU)*r,q.y+sin(i/n*TAU)*r*SQ]);
 if(q.k==='circle')return el(q.r*k);if(q.k==='ring')return[...el(q.r),...el(lerp(q.r,q.r0,k))];
 if(q.k==='cone'){const o=[[q.x,q.y]];for(let i=0;i<=14;i++){const a=q.a-q.sp+i/14*q.sp*2;o.push([q.x+cos(a)*q.r*k,q.y+sin(a)*q.r*k*SQ])}return o}
 const c=cos(q.a),s=sin(q.a),w=q.w/2,l=q.len*k;return[[q.x-s*w,q.y+c*w],[q.x+c*l-s*w,q.y+s*l+c*w],[q.x+c*l+s*w,q.y+s*l-c*w],[q.x+s*w,q.y-c*w]]};
const inside=(pts,x,y)=>{let r=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const tele=o=>{const q={a:0,r:30,r0:0,w:20,len:100,sp:.5,dmg:10,...o,t:max(.5,o.t||.8),id:uid(),at:C.now,done:false};q.cancel=()=>{if(!q.done){q.done=true;emit('teleEnd',q.id,0)}};
 const{cb,cancel,...plain}=q;emit('tele',plain);C.live.push(q);return q};C.live=[];
const fire=q=>{q.done=true;emit('teleEnd',q.id,1);const P_=shape(q),got=[];for(const h of H_())if(up(h)&&h.z<22&&q.dmg&&(inside(P_,h.x,h.y)||h.st==='dodge'&&h.d0&&inside(P_,...h.d0))){const c=q.k==='line'?[cos(q.a),sin(q.a)]:[h.x-q.x,h.y-q.y];if(strikeHero(h,q.dmg,c[0],c[1]))got.push(h)}
 if(q.fx!==0){const m=q.k==='line'?[q.x+cos(q.a)*q.len/2,q.y+sin(q.a)*q.len/2]:q.k==='cone'?[q.x+cos(q.a)*q.r*.6,q.y+sin(q.a)*q.r*.6*SQ]:[q.x,q.y];fx(q.fx||'slam',m[0],m[1],{r:q.k==='line'?q.len/2:q.k==='cone'?q.r*.5:q.r,line:q.k==='line'?q.a:null})}if(q.cb)q.cb(got)};
/* ---------- hurting ---------- */
const strikeHero=(h,n,dx=0,dy=0)=>{if(h.st==='dodge'){if(!h.pf){h.pf=1;G.slow=.4;meter(14);emit('num',h.x,h.y-40,'Perfect!','good');fx('perfect',h.x,h.y);sfx('perfect')}return false}return hurtHero(h,n,dx,dy)};
const stagger=(e,s)=>{if(e.dead)return;const v=F(e).heavy||0;if(v>1||e.inv>0)return;s*=v?.4:1;e.stag=max(e.stag||0,s);cancel(e)};
const cancel=e=>{C.run.delete(e.id);if(!F(e).boss)for(const q of C.live)if(q.by===e.id)q.cancel()};
const hit=(e,n,o={})=>{const K=F(e);if(e.dead||e.dying)return 0;const dx=o.dx||0,dy=o.dy||0,d=hypot(dx,dy)||1;
 if(e.inv>0||K.guard&&!(e.bound>0)&&!(e.stag>0)&&K.guard(e,o)){fx('spark',e.x-dx/d*e.r,e.y-14,{n:5});sfx('clank');if(o.kind==='strike'&&K.nag&&!(C.nagT>C.now)){C.nagT=C.now+9;emit('num',e.x,e.y,K.nag,'teach')}return 0}
 const tk=K.take?K.take(e,o):1;n=round(n*(e.bound>0?1.5:1)*tk);if(n<1)n=1;e.hp-=n;if(!K.boss)e.flash=.1;else if(C.now-(e.fl||-9)>.6){e.flash=.07;e.fl=C.now} // a big body must not strobe
 e.hurtT=.3;const big=n>=30;emit('num',e.x+(G.rand()-.5)*22,e.y-(K.boss?48:(K.hgt||26)+4)-G.rand()*8,n,big?'big':tk<.5?'weak':'hit');fx('splinters',e.x,e.y-(K.hgt||26)*.45,{a:atan2(dy,dx),n:big?16:7,c:K.col||'cream'});sfx('hit',{big});G.stop=max(G.stop,big?6:3);shake(big?5:1.5);
 const hv=K.heavy||0;if(hv<2){const kb=(o.kb===undefined?110:o.kb)*(hv?.35:1);e.kx=dx/d*kb;e.ky=dy/d*kb;if(o.stag)stagger(e,o.stag)}
 if(K.hurt)K.hurt(e,n,o);if(e.hp<=0){e.hp=0;kill(e)}return n};
const kill=e=>{const K=F(e);if(e.dead||e.dying)return;C.run.delete(e.id);for(const q of C.live)if(q.by===e.id)q.cancel();
 if(K.boss){e.dying=.001;e.bound=e.stag=0;G.slow=.9;for(const q of C.live)q.cancel();for(const s of C.shot)s.end=1;emit('clear');for(const f of foes())if(f!==e){f.dead=1;undo(f)}sfx('bossdown');return}
 e.dead=1;undo(e);if(K.die)K.die(e)};
const undo=e=>{const K=F(e);fx('undone',e.x,e.y,{c:K.col||'cream',big:K.boss||0});sfx('undone');const n=K.coins===undefined?2:K.coins;for(let i=0;i<n;i++){const a=G.rand()*TAU,v=rnd(20,60);emit('drop',uid(),round(e.x),round(e.y),round(cos(a)*v),round(sin(a)*v*SQ))}};
/* ---------- foe stepping ---------- */
const near=e=>{let b=null,m=1e9;for(const h of H_())if(up(h)){const d=dist(e,h);if(d<m){m=d;b=h}}return b},aim=(e,h)=>h?atan2(h.y-e.y,h.x-e.x):e.flip?0:PI,inRange=(e,d)=>{const h=near(e);return!!h&&dist(e,h)<d};
const look=(e,dx)=>{if(abs(dx)>1)e.flip=dx>0}; // art faces left
const go=(e,dx,dy,v,dt)=>{const d=hypot(dx,dy)||1;look(e,dx);e.walk=(e.walk||0)+v*dt/20;return move(e,dx/d*v*dt,dy/d*v*dt)};
const chase=(e,h,v,dt)=>h&&dist(e,h)>e.r+10?go(e,h.x-e.x,h.y-e.y,v,dt):0;
const circle=(e,h,R,v,dt)=>{if(!h)return;const d=dist(e,h)||1,s=e.id%2?1:-1,x=(h.x-e.x)/d,y=(h.y-e.y)/d,k=clamp((d-R)/30,-1,1);if(go(e,x*k-y*s*.7,y*k+x*s*.7,v,dt))e.id&&(e.side=1);look(e,h.x-e.x)};
const dash=(e,a,v,s,dmg=0)=>{let n=0;const got=new Set;return dt=>{n+=dt;look(e,cos(a));e.lunge=1;const w=move(e,cos(a)*v*dt,sin(a)*v*dt);if(floor(n*20)!==floor((n-dt)*20))fx('puff',e.x-cos(a)*8,e.y);if(dmg)for(const h of H_())if(!got.has(h)&&h.z<18&&dist(e,h)<e.r+h.r+3){got.add(h);strikeHero(h,dmg,cos(a),sin(a))}if(n>=s||w){e.lunge=0;return true}return false}};
const brain=(e,K,dt)=>{const B=K.brain||{},t=near(e);let R=C.run.get(e.id);
 if(R){const w=R.w;if(typeof w==='number'){R.w=w-dt;if(R.w>0)return}else if(typeof w==='function'){if(!w(dt))return}else if(w&&!w.done)return;const n=R.g.next();if(n.done){C.run.delete(e.id);e.gap=rnd(...(B.gap||[.8,1.5]));e.atk=null}else R.w=n.value;return}
 e.gap=(e.gap===undefined?rnd(.5,1.2):e.gap)-dt;if(!t)return;const d=dist(e,t);
 if(e.gap<=0&&(K.boss||[...C.run.keys()].filter(i=>i!==e.id&&!(F(byId(i)||{}).boss)).length<C.tokens)){const L=B.attacks.filter(a=>(!a.range||d>=a.range[0]&&d<=a.range[1])&&(a.ph===undefined||a.ph===(e.ph||0))&&!((e.cds||{})[a.id]>e.t)&&(!a.when||a.when(e))&&(a.id!==e.prev||B.attacks.length<2));
  if(L.length){let s=G.rand()*L.reduce((n,a)=>n+(a.w||1),0),a=L[0];for(const q of L){s-=q.w||1;if(s<=0){a=q;break}}e.prev=e.atk=a.id;(e.cds=e.cds||{})[a.id]=e.t+(a.cd||0);C.run.set(e.id,{g:a.run(e),w:0});return}}
 if(B.idle)B.idle(e,dt);else circle(e,t,46+e.id%3*14,34,dt)};
setFoeStep((e,dt)=>{if(!host())return;const K=F(e);e.t+=dt;if(K.tick)K.tick(e,dt);if(e.gone)return;for(const k of['flash','hurtT','tripT','inv'])if(e[k]>0)e[k]-=dt;
 if(e.dead){if(K.prop){if(K.step)K.step(e,dt);return}e.deadT=(e.deadT||0)+dt;if(e.deadT>.12)e.gone=1;return}
 if(e.dying){e.dying+=dt;if(K.dying)K.dying(e,dt);if(floor(e.dying*7)!==floor((e.dying-dt)*7)){const x=e.x+rnd(-34,34),y=e.y-rnd(4,K.hgt||40);fx('splinters',x,y,{a:-PI/2,n:12,c:K.col||'cream'});fx('puff',x,y);shake(3);sfx('crack')}if(e.dying>2.6){e.dying=0;e.dead=1;undo(e);emit('bossEnd',e.id);shake(8);if(K.die)K.die(e)}return}
 if(e.vz||e.z>0){e.z+=(e.vz||0)*dt;e.vz=(e.vz||0)-600*dt;if(e.z<=0){e.z=0;e.vz=0;fx('dust',e.x,e.y)}}
 if(abs(e.kx||0)+abs(e.ky||0)>6){move(e,e.kx*dt,e.ky*dt);e.kx*=.88;e.ky*=.88}else e.kx=e.ky=0;
 if(G.busy)return;
 if(K.boss&&!e.ph&&e.hp<=e.max/2){e.ph=1;cancel(e);for(const q of C.live)q.cancel();e.inv=K.half?99:1;e.bound=e.stag=0;emit('half',e.id);music(null,{tempo:1.12,layer:2});shake(6);if(K.half){C.run.set(e.id,{g:function*(){yield*K.half(e);e.inv=0}(),w:0})}}
 if(e.bound>0&&e.inv>0)e.bound=0;if(e.bound>0){if(!e.wasB){e.wasB=1;cancel(e);e.lunge=0;fx('wrap',e.x,e.y,{r:e.r});meter(12)}e.bound-=dt;if(e.bound<=0){e.wasB=0;e.bound=0;fx('snap',e.x,e.y-12);sfx('snap')}return}
 if(e.stag>0){e.stag-=dt;e.lunge=0;return}
 if(!e.awake){if(K.boss||G.lock||e.hp<e.max||inRange(e,K.wake||150)){e.awake=1;if(!K.boss)emit('num',e.x,e.y-(K.hgt||26)-8,'!','good')}else{if(K.sleep)K.sleep(e,dt);return}}
 if(K.brain||C.run.has(e.id))brain(e,K,dt);else if(K.step)K.step(e,dt);
 const td=K.touch===undefined?8:K.touch;if(td&&(!K.touching||K.touching(e))&&e.z<16)for(const h of H_())if(up(h)&&h.z<16&&h.inv<=0&&dist(e,h)<e.r+h.r-3)strikeHero(h,td,h.x-e.x,h.y-e.y)});
/* ---------- hero strikes, sling, thread, spark, super ---------- */
// per hero: three hits of {r reach, a half angle or w width of a thrust, d damage, kb, stag, t0..t1 live window}
const SPEC=[[{r:33,a:1.2,d:8,kb:70,t0:.04,t1:.13},{r:33,a:1.2,d:8,kb:70,t0:.04,t1:.13},{r:40,a:.7,d:19,kb:210,stag:.55,t0:.1,t1:.2}],[{r:50,w:10,d:10,kb:80,t0:.05,t1:.14},{r:50,w:10,d:10,kb:80,t0:.05,t1:.14},{r:45,a:2,d:15,kb:180,stag:.45,t0:.08,t1:.22}]];
const way=h=>{const l=hypot(h.ax||0,h.ay||0);return l>.1?[h.ax/l,h.ay/l]:h.dir==='side'?[h.flip?-1:1,0]:[0,h.dir==='up'?-1:1]};
const reaches=(h,q,x,y,r)=>{const[ax,ay]=way(h),dx=x-h.x,dy=y-h.y,d=hypot(dx,dy);if(d<r+7)return true;if(q.w){const u=dx*ax+dy*ay;return u>-4&&u<q.r+r&&abs(dx*ay-dy*ax)<q.w+r}return d<q.r+r&&abs(atan2(sin(atan2(dy,dx)-atan2(ay,ax)),cos(atan2(dy,dx)-atan2(ay,ax))))<q.a+r/max(d,1)*.5};
const isAI=h=>G.net==='off'&&G.players===1&&h.i!==G.lead;
const strikes=dt=>{for(const s of C.swing){const h=s.h,q=SPEC[h.i][s.n];s.t+=dt;if(h.st!=='strike'||s.t>q.t1){s.end=1;continue}if(s.t<q.t0)continue;
  for(const e of foes()){if(s.got.has(e.id)||e.dying||e.z>40||!reaches(h,q,e.x,e.y,e.r))continue;s.got.add(e.id);(e.by=e.by||{})[h.i]=C.now;const[ax,ay]=way(h),duo=e.bound>0&&!(C.now<e.finT)&&C.now-(e.by[1-h.i]??-9)<.38;
   if(duo){e.by={};e.finT=C.now+1.6;fx('finish',e.x,e.y-(F(e).hgt||26)*.5);sfx('finish');G.slow=.25;meter(22);hit(e,F(e).boss||F(e).part?40:48,{dx:ax,dy:ay,kb:260,stag:1,kind:'finish'})}
   else{const lit=h.lit>0;if(lit){h.lit=0;fx('spark',e.x,e.y-14,{n:14})}hit(e,q.d*(isAI(h)?C.aiDmg:1)+(lit?12:0),{dx:ax,dy:ay,kb:q.kb,stag:q.stag,kind:'strike',by:h.i});meter(1.5)}}
  for(const b of C.shot)if(!b.end&&reaches(h,q,b.x,b.y,b.r+3)){b.end=1;emit('shotEnd',b.id,1);fx('spark',b.x,b.y-b.z,{n:6});sfx('clank');meter(3)}}
 C.swing=C.swing.filter(s=>!s.end)};
const slings=()=>{for(const h of H_())if(h.st==='sling')for(const e of foes())if(!(h.slung=h.slung||[]).includes(e.id)&&hypot(e.x-h.x,e.y-h.y)<e.r+16){h.slung.push(e.id);hit(e,24,{dx:h.vx,dy:h.vy,kb:230,stag:1,kind:'sling'});meter(9)}};
const sweep=dt=>{const R=G.thread,N=R&&R.path,Q=C.path;C.path=N&&N.map(p=>({...p}));if(N&&R.taut&&G.save.verbs.trip&&Q&&Q.length===N.length)for(const e of foes()){const K=F(e);if(e.tripT>0||e.bound>0||e.z>10||K.fly||e.dying||K.part||e.px===undefined)continue;
  for(let i=0;i<N.length-1;i++){const a=N[i],b=N[i+1],L=hypot(b.x-a.x,b.y-a.y)||1,u=((e.x-a.x)*(b.x-a.x)+(e.y-a.y)*(b.y-a.y))/L/L;if(u<.06||u>.94)continue;const s=cross(b.x-a.x,b.y-a.y,e.x-a.x,e.y-a.y)/L,q=Q[i],w=Q[i+1],l=hypot(w.x-q.x,w.y-q.y)||1,o=cross(w.x-q.x,w.y-q.y,e.px-q.x,e.py-q.y)/l,v=abs(s-o)/dt;
   if(v>58&&(s*o<0||abs(s)<e.r*.6)){e.tripT=.7;const nx=-(b.y-a.y)/L,ny=(b.x-a.x)/L,d=o>s?-1:1;if((K.heavy||0)<2){e.vz=130;e.z=max(e.z,.1)}hit(e,min(24,6+v/16),{dx:nx*d,dy:ny*d,kb:120,stag:1.15,kind:'trip'});fx('spark',e.x,e.y-6,{n:9,red:1});sfx('trip');meter(8);break}}}
 for(const e of foes()){e.px=e.x;e.py=e.y}};
const along=(N,s)=>{for(let i=0;i<N.length-1;i++){const l=hypot(N[i+1].x-N[i].x,N[i+1].y-N[i].y);if(s<=l)return[lerp(N[i].x,N[i+1].x,s/(l||1)),lerp(N[i].y,N[i+1].y,s/(l||1))];s-=l}return null};
const sparks=dt=>{for(const h of H_()){h.lit=max(0,(h.lit||0)-dt);h.spCd=max(0,(h.spCd||0)-dt);if(h.st==='brace'&&h.pad&&h.pad.hit.act&&G.save.verbs.spark&&!h.spCd&&!G.busy){h.spCd=1.1;C.sp={i:h.i,s:0,got:[]};sfx('spark')}}
 const q=C.sp;if(q&&G.thread.path.length){const N=q.i?[...G.thread.path].reverse():G.thread.path;q.s+=430*dt;const p=along(N,q.s);if(!p){const o=H_()[1-q.i];o.lit=2.2;fx('spark',o.x,o.y-14,{n:12});C.sp=null;return}fx('ember',p[0],p[1]-13);for(const e of foes())if(!q.got.includes(e.id)&&hypot(e.x-p[0],e.y-p[1])<e.r+13){q.got.push(e.id);hit(e,e.bound>0?30:16,{dx:e.x-p[0],dy:e.y-p[1],kb:90,stag:.5,kind:'spark'});meter(6)}}};
const supers=dt=>{const[a,b]=H_();if(!C.sup){if(G.meter>=100&&a&&b&&a.st==='brace'&&b.st==='brace'&&!G.busy){for(const h of[a,b])if(h.pad&&h.pad.hit.strike)h.supT=C.now;const t=h=>C.now-(h.supT??-9)<.45;if(t(a)&&(t(b)||isAI(b))||t(b)&&isAI(a)){C.sup={t:0,n:0,x:(a.x+b.x)/2,y:(a.y+b.y)/2};a.supT=b.supT=-9;emit('meter',0);fx('super',C.sup.x,C.sup.y);sfx('super');G.slow=.3}}return}
 const q=C.sup;q.t+=dt;for(const h of[a,b])h.inv=max(h.inv,.2);if(q.t>.25+q.n*.085&&q.n<9){q.n++;const L=foes().filter(e=>!e.dying&&hypot(e.x-q.x,e.y-q.y)<230);if(L.length){const e=L[q.n%L.length];hit(e,14,{dx:G.rand()-.5,dy:G.rand()-.5,kb:30,stag:1.2,kind:'super'});fx('stitch',e.x,e.y-(F(e).hgt||26)*.5,{a:rnd(0,PI)})}}if(q.t>1.15){shake(7);C.sup=null}};
/* ---------- shots, puddles, buttons ---------- */
const shoot=o=>{const s={k:'needle',r:4,dmg:8,life:3,z:12,home:0,...o,id:uid()};emit('shot',s);return s},hazard=o=>emit('haz',{r:26,life:5,dmg:6,col:'teal',...o,id:uid()});
const fly=(dt,rule)=>{for(const s of C.shot){if(s.end)continue;s.t+=dt;if(s.home){const h=near(s);if(h){const a=atan2(s.vy,s.vx),d=atan2(sin(aim(s,h)-a),cos(aim(s,h)-a)),n=a+clamp(d,-s.home*dt,s.home*dt),v=hypot(s.vx,s.vy);s.vx=cos(n)*v;s.vy=sin(n)*v}}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>s.life||rule&&solidAt(s.x,s.y,1)){s.end=1;if(rule)emit('shotEnd',s.id,0);continue}
   if(rule)for(const h of H_())if(up(h)&&abs(h.z)<20&&hypot(h.x-s.x,h.y-s.y)<s.r+h.r&&h.inv<=0||h.st==='dodge'&&!h.pf&&hypot(h.x-s.x,h.y-s.y)<s.r+h.r+2){if(strikeHero(h,s.dmg,s.vx,s.vy)){s.end=1;emit('shotEnd',s.id,1);break}}}
  C.shot=C.shot.filter(s=>!s.end);for(const p of C.haz){p.t+=dt;if(rule&&p.t>.5&&p.t<p.life)for(const h of H_())if(up(h)&&!h.z&&h.st!=='dodge'&&h.inv<=0&&hypot(h.x-p.x,(h.y-p.y)/SQ)<p.r)hurtHero(h,p.dmg,h.x-p.x,h.y-p.y)}C.haz=C.haz.filter(p=>p.t<p.life);
  for(const d of C.drop){d.t+=dt;if(d.t<.45){d.x+=d.vx*dt*2;d.y+=d.vy*dt*2}else if(d.t>.6){const h=near(d);if(h){const l=dist(d,h),v=l<70||d.t>5?230:0;if(v){d.x+=(h.x-d.x)/(l||1)*v*dt;d.y+=(h.y-d.y)/(l||1)*v*dt}if(l<10){d.end=1;if(rule){G.save.coins++;sfx('coin')}}}}}C.drop=C.drop.filter(d=>!d.end)};
/* ---------- events in: this is all a guest needs ---------- */
const clear=()=>{C.tl=[];C.shot=[];C.haz=[]};
MOD.event.push((k,a)=>{const t=clock();
 if(k==='fx'){if(FX[a[0]])C.fx.push({k:a[0],t,x:a[1],y:a[2],o:a[3]||{},s:C.id++});if(C.fx.length>160)C.fx.splice(0,40)}
 else if(k==='num'){C.num.push({t,x:a[0],y:a[1],n:a[2],k:a[3]});if(C.num.length>40)C.num.shift()}
 else if(k==='tele')C.tl.push({...a[0],at:t});else if(k==='teleEnd')C.tl=C.tl.filter(q=>q.id!==a[0]);
 else if(k==='shot')C.shot.push({...a[0],t:0});else if(k==='shotEnd')C.shot.forEach(s=>{if(s.id===a[0])s.end=1});else if(k==='haz')C.haz.push({...a[0],t:0});
 else if(k==='drop')C.drop.push({id:a[0],x:a[1],y:a[2],vx:a[3],vy:a[4],t:0});else if(k==='meter')G.meter=a[0];else if(k==='clear')clear();else if(k==='card')C.card={name:a[0],sub:a[1],t:G.t};
 else if(k==='strike'&&G.heroes.length){const h=byId(a[0]);if(!h)return;const[ax,ay]=way(h);C.fx.push({k:'slash',t,x:h.x,y:h.y,o:{a:atan2(ay,ax),i:h.i,n:a[1],id:h.id},s:C.id++});if(host())C.swing.push({h,n:a[1],t:0,got:new Set})}
 else if(k==='area'){clear();C.fx=[];C.num=[];C.drop=[];C.live=[];C.swing=[];C.run.clear();C.sup=C.sp=C.path=null;C.card=null}});
MOD.update.push(dt=>{if(!host())return;C.now+=dt;if(!G.heroes.length)return;for(const h of H_())if(h.st!=='dodge'){h.pf=0;h.d0=[h.x,h.y]}
 for(const q of C.live){if(q.done)continue;const e=q.by&&byId(q.by);if(q.by&&(!e||e.dead||!F(e).boss&&(e.stag>0||e.bound>0))){q.cancel();continue}if(q.follow!==undefined&&C.now-q.at<q.t*.45){const h=H_()[q.follow];if(up(h)){q.x=h.x;q.y=h.y;emit('teleMove',q.id,round(q.x),round(q.y))}}if(C.now-q.at>=q.t&&!G.busy)fire(q)}C.live=C.live.filter(q=>!q.done);
 strikes(dt);slings();sweep(dt);sparks(dt);supers(dt);fly(dt,true);
 if(G.lock){const[x,y,w,h]=G.lock;for(const o of H_())if(!G.busy){o.x=clamp(o.x,x+7,x+w-7);o.y=clamp(o.y,y+7,y+h-5)}
  // a foe that backs out of the fence could never be reached. Bosses and their pieces place themselves
  for(const e of foes())if(!F(e).boss&&!F(e).part&&!F(e).prop){const r=min(12,e.r);e.x=clamp(e.x,x+r,x+w-r);e.y=clamp(e.y,y+r,y+h-r*.6)}}
 // nobody stands inside something heavy; the camera keeps a tall boss and both heroes in view
 for(const e of foes()){const K=F(e);if(K.heavy>1&&!K.part&&K.solid!==false)for(const h of H_())if(h.st!=='sling'&&up(h)){const dx=h.x-e.x,dy=(h.y-e.y)/SQ,d=hypot(dx,dy),R=e.r+7;if(d<R){const k=(R-d)/(d||1);move(h,dx*k,(d?dy:1)*k*SQ)}}}
 const B=G.ents.find(e=>e.foe&&F(e).boss&&!e.dead);if(B&&F(B).cam!==false){const[a,b]=H_(),low=max(a.y,b.y)-90;if(G.camTo!==C.cam)C.base=G.camTo; // a shot the chapter has set opens the fight, and after that is kept as long as both heroes stay above the health bars
  if(!C.base||B.t>3.2)C.cam=G.camTo=C.base?{x:C.base.x,y:max(C.base.y,low)}:{x:(a.x+b.x)*.3+B.x*.4,y:max(B.y-(F(B).hgt||40)-34+H/2,low)}}
 else if(C.cam&&!B){if(G.camTo===C.cam)G.camTo=null;C.cam=C.base=null}
 const calm=!foes().some(e=>e.awake);C.quiet=calm?C.quiet+dt:0;if(C.quiet>2.5)for(const h of H_())if(up(h)&&h.hp<h.max)h.hp=min(h.max,h.hp+12*dt)});
MOD.event.push((k,a)=>{if(k==='teleMove'){const q=C.tl.find(q=>q.id===a[0]);if(q){q.x=a[1];q.y=a[2]}}});
/* ---------- fights in scripts ---------- */
const locked=async(S,o,f)=>{G.lock=o.box||[0,0,G.A.w,G.A.h];emit('lock',G.lock);if(o.music)music(o.music);await f();G.lock=null;emit('lock',null);if(o.music&&G.A.music)music(G.A.music)};
const waves=(S,L,o={})=>locked(S,o,async()=>{for(const w of L){w.forEach(f=>fx('arrive',f.x,f.y));sfx('arrive');await S.free((n=>()=>(n+=STEP)>.55)(0));const es=w.map(f=>spawnFoe(f.k,f.x,f.y,f));await S.free(()=>es.every(e=>e.dead))}});
const boss=(S,o)=>locked(S,o,async()=>{const K=FOES[o.k],{k,x,y,box,music:_,sub,...r}=o,e=spawnFoe(k,x,y,r);e.awake=1;emit('card',K.name,sub||K.sub||'');sfx('card');await S.wait(2.3);await S.free(()=>e.dead);await S.wait(.8);return e});
/* ---------- partner brain for one player ---------- */
const bad=(x,y,pad=5)=>C.live.some(q=>{if(q.done||C.now-q.at<.18||!q.dmg)return false;const s=q.k==='circle'?shape({...q,r:q.r+pad}):q.k==='line'?shape({...q,w:q.w+pad*2}):q.k==='ring'?shape({...q,r0:max(1,q.r0-pad)}):shape({...q,sp:q.sp+.12});return inside(s,x,y)})||C.haz.some(p=>hypot(x-p.x,(y-p.y)/SQ)<p.r+pad);
AI.think=(h,o,p,dt)=>{const L=foes().filter(e=>(e.awake||G.lock)&&!e.dying&&dist(e,h)<330);if(!L.length&&!C.live.length&&!C.haz.length)return false;if(h.st==='down')return true;
 const press=a=>{p[a]=1;p.hit[a]=1},to=(x,y,k=1)=>{const d=hypot(x-h.x,y-h.y);if(d>3){p.x=(x-h.x)/d*k;p.y=(y-h.y)/d*k}return d},lx=G.lock||[0,0,G.A.w,G.A.h];h.aiT=(h.aiT||0)-dt;
 // get out of anything that is about to land
 if(bad(h.x,h.y)){let b=null,m=1e9;for(const R of[26,48,76])for(let i=0;i<12;i++){const x=h.x+cos(i*TAU/12)*R,y=h.y+sin(i*TAU/12)*R;if(solidAt(x,y,7)||x<lx[0]+9||y<lx[1]+9||x>lx[0]+lx[2]-9||y>lx[1]+lx[3]-9||bad(x,y)||hypot(x-o.x,y-o.y)>T.max*.96)continue;const c=R+hypot(x-o.x,y-o.y)*.12+(L.some(e=>hypot(e.x-x,e.y-y)<e.r+16)?30:0);if(c<m){m=c;b=[x,y]}}
  for(const q of C.live)if(q.k==='ring'&&!q.done&&hypot(q.x-h.x,(q.y-h.y)/SQ)>q.r0-8)b=[q.x,q.y];if(b)to(...b);const q=C.live.filter(q=>!q.done&&inside(shape(q),h.x,h.y)).sort((a,b)=>a.at+a.t-b.at-b.t)[0];if(q&&q.at+q.t-C.now<.13&&!h.cd)press('dodge');return true}
 for(const s of C.shot){const d=hypot(s.x-h.x,s.y-h.y),v=hypot(s.vx,s.vy)||1,c=((h.x-s.x)*s.vx+(h.y-s.y)*s.vy)/v;if(c>0&&d<34&&abs((h.x-s.x)*s.vy-(h.y-s.y)*s.vx)/v<s.r+8){p.x=-s.vy/v;p.y=s.vx/v;if(d<26&&!h.cd)press('dodge');return true}}
 if(o.st==='down'){to(o.x+(h.x>o.x?10:-10),o.y);return true}
 if(o.st==='brace'){if(G.meter>=100){p.thread=1;return true}const d=dist(h,o);if(d<80&&L.length){const e=near2(o,L);const a=atan2(o.y-e.y,o.x-e.x);to(o.x+cos(a)*96,o.y+sin(a)*96)}return true} // ready to be slung
 const w=G.save.verbs.bind&&L.find(e=>abs(e.wind||0)>1&&!(e.bound>0)&&dist(e,o)<120);if(w){const s=Math.sign(w.wind)*(h.i?-1:1),a=atan2(h.y-w.y,h.x-w.x)+s*.5;to(w.x+cos(a)*46,w.y+sin(a)*46);return true}
 const e=L.sort((a,b)=>score(a,h,o)-score(b,h,o))[0];if(!e)return false;if(dist(h,o)>T.max*.9&&dist(e,o)>T.max*.85){to(o.x,o.y);return true}
 if(dist(h,o)<16&&h.st==='free'){p.x=h.i?1:-1;p.y=.4;return true}
 const R=(h.i?38:25)+e.r*.6,d=dist(e,h);const waitDuo=e.bound>0&&!(C.now-((e.by||{})[o.i]??-9)<.3)&&e.bound>.5;
 if(d>R)to(e.x,e.y+(h.i?2:-2));else if(h.st==='free'||h.st==='strike'){p.x=(e.x-h.x)/(d||1);p.y=(e.y-h.y)/(d||1);if(h.aiT<=0&&!waitDuo){press('strike');h.aiN=(h.aiN||0)+1;h.aiT=h.aiN%3?.19:rnd(.55,1)}else if(d<R*.7||h.st==='free')p.x*=.12,p.y*=.12}return true};
const near2=(o,L)=>L.reduce((m,e)=>dist(e,o)<dist(m,o)?e:m),score=(e,h,o)=>dist(e,h)+dist(e,o)*.5-(e.bound>0?120:0)-(e.stag>0?30:0)-(F(e).part?40:0);
/* ---------- effects ---------- */
const col=o=>YARN[o.c]||YARN.cream,FX={
 dust:{d:.8,draw:(g,s,x,y,o,q)=>dust(g,s,5,q,x,y,9,DUST)},puff:{d:.6,draw:(g,s,x,y,o,q)=>dust(g,s,2,q,x,y,4,DUST)},land:{d:.8,draw:(g,s,x,y,o,q)=>dust(g,s,9,q,x,y,18,DUST)},
 slam:{d:1,draw(g,s,x,y,o,q){const r=o.r||26;if(o.line!==null&&o.line!==undefined){for(let i=-2;i<3;i++)dust(g,s,4,q+i*9,x+cos(o.line)*r*i*.4,y+sin(o.line)*r*i*.4,r*.2)}else dust(g,s,14,q,x,y,min(r,60));burst(g,s,12,q,x,y,{c:DUST.slice(1),v:min(150,60+r),len:4,sp:2.6,d:.55});if(s<.3)for(let i=0;i<9;i++){const a=i/9*TAU+q,l=min(r,40)*(.5+s*2);line(g,x+cos(a)*l*.6,y+sin(a)*l*.36,x+cos(a)*l,y+sin(a)*l*SQ,DUST[4])}}},
 slash:{d:.24,lit:1,draw(g,s,x,y,o){const h=byId(o.id);if(h){x=round(h.x-CX);y=round(h.y-CY)}y-=13;const k=1-ease(s/.24),u=ease(s/.11);
  if(o.i===0){if(o.n<2){const d=o.n?-1:1,a=o.a;cres(g,x,y,31,a-1.5*d,a-1.5*d+3*d*u,11*k+1,[P.teal[3],P.teal[5],'#fffaf0'],.8);if(s>.03)cres(g,x,y,24,a-1.3*d,a-1.3*d+2.7*d*u,6*k+1,[P.gold[3],'#fffaf0'],.8)}
   else{const c=clamp(s/.1);for(const d of[-1,1]){const a=o.a+d*lerp(1.15,.06,ease(c)),X=x+cos(a)*40,Y=y+sin(a)*34;poly(g,[[x+cos(a+1.57)*4,y+sin(a+1.57)*4],[X,Y],[x-cos(a+1.57)*4,y-sin(a+1.57)*4]],d>0?P.fog[4]:P.fog[3]);line(g,x,y,X,Y,'#fffaf0')}if(c>=1)glint(g,x+cos(o.a)*34,y+sin(o.a)*28,9*k+1)}}
  else if(o.n<2){const l=lerp(18,54,u),c=cos(o.a),e=sin(o.a);poly(g,[[x-e*5*k+c*8,y+c*5*k+e*8],[x+c*l,y+e*l],[x+e*5*k+c*8,y-c*5*k+e*8]],P.night[6]);line(g,x+c*8,y+e*8,x+c*l,y+e*l,'#fffaf0',k>.5?2:1);if(s<.12)glint(g,x+c*l,y+e*l,5*k+1);thread(g,x+c*4,y+e*4,x+c*l*.8,y+e*l*.8,G.t,3)}
  else{cres(g,x,y,43,o.a-2.2,o.a-2.2+4.4*u,14*k+1,[P.night[4],P.night[6],'#fffaf0'],.72);for(let i=0;i<9;i++){const a=o.a-2.2+4.4*u*i/9;if(i/9<u)line(g,x+cos(a)*38,y+sin(a)*27,x+cos(a+.09)*46,y+sin(a+.09)*33,P.red[3])}}}},
 spark:{d:.6,lit:1,draw:(g,s,x,y,o,q)=>{burst(g,s,o.n||8,q,x,y,{c:o.red?[P.red[2],P.red[3],P.red[5]]:[P.gold[2],P.gold[4],'#fffaf0'],v:130,len:6,d:.4,g:120});if(s<.09)glint(g,x,y,7)}},
 ember:{d:.22,lit:1,draw:(g,s,x,y)=>{glow(g,x,y,14*(1-s/.22)+3,'#ffd9a0',.6);glint(g,x,y,5*(1-s/.22),P.gold[4])}},
 splinters:{d:.7,lit:1,draw:(g,s,x,y,o,q)=>{burst(g,s,o.n||7,q,x,y,{c:col(o).slice(2),v:140,d:.5,a:o.a,sp:1.7,g:260,len:3});if(s<.07){const r=(o.n||7)*.9+5;for(let i=0;i<8;i++){const a=i/8*TAU+q,l=r*(i%2?1:.55);poly(g,[[x+cos(a)*l,y+sin(a)*l],[x+cos(a+.5)*3,y+sin(a+.5)*3],[x+cos(a-.5)*3,y+sin(a-.5)*3]],'#fffaf0')}}}},
 mend:{d:1.1,lit:1,draw(g,s,x,y){const u=s/1.1;for(let i=0;i<22;i++){const a=i*.6+s*7,r=13*(1-u*.4);const Y=y-i*1.7*min(1,u*2.5);if(i/22<1-max(0,u-.6)*2.5)rect(g,x+cos(a)*r,Y+sin(a)*3,2,1,sin(a)>0?P.teal[5]:P.teal[3])}glow(g,x,y-14,22*(1-u),'#7fe0b8',.4)}},
 wrap:{d:.5,lit:1,draw(g,s,x,y,o){const r=(o.r||9)+22*(1-ease(s/.28));for(let i=0;i<40;i++){const a=i/40*TAU+s*9;px(g,x+cos(a)*r,y-9+sin(a)*r*.45,i%7?P.red[3]:P.red[5])}}},
 snap:{d:.6,lit:1,draw:(g,s,x,y,o,q)=>{for(let i=0;i<7;i++){const a=hash(i,q)*TAU,r=8+s*70;for(let j=0;j<7*(1-s/.6);j++)px(g,x+cos(a)*r+j,y+sin(a)*r*.6+sin(j+i)*2+s*s*60,P.red[3])}}},
 undone:{d:1.4,lit:1,draw:(g,s,x,y,o,q)=>{undone(g,s,x,y,col(o),q);if(o.big){undone(g,s*.8,x-24,y-24,P.gold,q+1);undone(g,s*.8,x+24,y-34,P.plum,q+2);undone(g,s*.7,x,y-64,YARN.cream,q+3);dust(g,s,24,q,x,y,70)}}},
 perfect:{d:.5,lit:1,draw(g,s,x,y){const u=s/.5;for(let i=0;i<16;i++){const a=i/16*TAU,r=10+ease(u)*26;line(g,x+cos(a)*r,y-13+sin(a)*r*.8,x+cos(a)*(r+7*(1-u)),y-13+sin(a)*(r+7*(1-u))*.8,i%2?P.teal[5]:'#fffaf0')}}},
 arrive:{d:.7,draw(g,s,x,y,o,q){const u=s/.6;disc(g,x,y,min(1,u*1.4)*15,min(1,u*1.4)*8,dither(P.fog[1],.7));for(let i=0;i<12;i++){const a=i/12*TAU+s*5,r=15*(1-u*.5);line(g,x+cos(a)*r,y+sin(a)*r*.5,x+cos(a)*r*.7,y+sin(a)*r*.35-u*18,i%2?P.fog[4]:P.fog[3])}dust(g,s-.4,7,q,x,y,12,MIST)}},
 finish:{d:.5,lit:1,draw(g,s,x,y,o,q){const k=1-seg(s,.1,.5);cres(g,x-12,y+14,40,-1.75,.4,13*k,[P.gold[2],P.gold[4],'#fffaf0']);cres(g,x+12,y+14,40,-PI-.4,-1.4,13*k,[P.night[4],P.night[6],'#fffaf0']);if(s<.1)glint(g,x,y,15);burst(g,s,24,q,x,y,{c:[P.red[2],P.red[4],'#fffaf0'],v:190,len:8,d:.4})}},
 stitch:{d:.3,lit:1,draw(g,s,x,y,o){const k=1-s/.3,c=cos(o.a),e=sin(o.a);poly(g,[[x-c*52,y-e*52],[x-e*5*k,y+c*5*k],[x+c*52,y+e*52],[x+e*5*k,y-c*5*k]],P.red[3]);line(g,x-c*46,y-e*46,x+c*46,y+e*46,'#fffaf0')}},
 super:{d:1.5,lit:1,draw(g,s,x,y,o,q){const u=ease(s/.3),f=1-seg(s,1.1,1.5);for(let i=0;i<9;i++){const a=i*TAU/9+q,b=(i+4)*TAU/9+q,r=150*u;if(i/9<s*3&&f>.2)thread(g,x+cos(a)*r,y+sin(a)*r*SQ,x+cos(b)*r,y+sin(b)*r*SQ,G.t,0,{hum:2*f})}if(s<.25)glow(g,x,y,60*u,'#ff8a7a',.4);burst(g,s-1.05,40,q,x,y,{c:[P.red[3],P.gold[4],'#fffaf0'],v:220,len:9,d:.4,g:0})}}};
/* ---------- drawing: floor shapes, shots, foes dressed with flash, wraps and pips ---------- */
let CX=0,CY=0;const LITE_=(...a)=>{if(typeof LITE==='function')LITE(...a)};
const hatch=(c,b,w,d=.5)=>i=>memo('h'+c+b+w+d+i,()=>{const t=mk(20,20),q=ctx(t);q.fillStyle=dither(b,d);q.fillRect(0,0,20,20);q.fillStyle=c;for(let y=0;y<20;y++)for(let x=0;x<20;x++)if((x+y+i)%10<w)q.fillRect(x,y,1,1);return q.createPattern(t,'repeat')}),HA=hatch(P.red[2],P.red[1],2),HB=hatch(P.red[2],P.red[1],5),HC=hatch(P.red[2],P.red[1],1,.25);
const drawTele=(g,q,s)=>{const k=clamp(s/q.t),A=shape(q),n=floor(s*16)%10;
 if(q.k==='ring'){const o=(r,c)=>shape({k:'circle',x:q.x,y:q.y,r}).forEach((p,i,L)=>i&&line(g,...L[i-1],...p,c));if(G.lock){g.save();g.beginPath();g.rect(...G.lock);g.clip()}poly(g,A,HC(n));const m=lerp(q.r,q.r0,k);poly(g,shape({...q,r0:m}),HA(n));o(m,P.red[3]);if(G.lock)g.restore();disc(g,q.x,q.y,q.r0,q.r0*SQ,dither('#ffe2ae',.35+.1*sin(s*6)));o(q.r0,P.gold[4]);LITE_(q.x,q.y,q.r0*1.8,'#ffd9a0',.9);return}
 poly(g,A,HA(n));if(k>.03)poly(g,shape(q,k),HB(n));const hot=q.t-s<.14?P.red[5]:P.red[3];A.forEach((p,i)=>{const r=A[(i+1)%A.length];line(g,p[0],p[1],r[0],r[1],hot)});if(q.k==='line')for(const p of A)rect(g,p[0]-2,p[1]-1,4,3,P.red[4])};
const SHOTS={needle(g,x,y,s){const a=atan2(s.vy,s.vx),c=cos(a)*8,e=sin(a)*8;line(g,x-c,y-e+1,x+c,y+e+1,P.ink,2);line(g,x-c,y-e,x+c,y+e,P.fog[4]);px(g,x+c,y+e,'#fffaf0');for(let i=1;i<7;i++)px(g,x-c-cos(a)*i*2,y-e-sin(a)*i*2+sin(i+s.t*20),P.fog[3])},
 button(g,x,y,s){disc(g,x,y,5,5,P.ink);disc(g,x,y,4,4,P.gold[2]);disc(g,x-1,y-1,3,3,P.gold[3]);const f=floor(s.t*14)%2;px(g,x-1,y-f,P.ink);px(g,x+1,y-1+f,P.ink)},
 thread(g,x,y,s){for(let i=0;i<14;i++)rect(g,x+cos(i*.9+s.t*9)*5,y+sin(i*.9+s.t*9)*5,2,2,i%3?P.plum[4]:P.plum[5])},
 card(g,x,y,s){const w=round(abs(cos(s.t*9))*4)+1;rect(g,x-w-1,y-6,w*2+2,12,P.ink);rect(g,x-w,y-5,w*2,10,P.cream[3]);rect(g,x-w,y-5,w*2,2,P.cream[4]);if(w>2)poly(g,[[x,y-3],[x+2,y],[x,y+3],[x-2,y]],P.plum[2])},
 feather(g,x,y,s){const a=atan2(s.vy,s.vx);for(let i=-6;i<7;i++)rect(g,x+cos(a)*i,y+sin(a)*i-(3-abs(i)/2)/2,1,max(1,3-abs(i)/2),i>3?P.fog[5]:P.fog[3])}};
const button=(g,x,y,i)=>{const R=[P.gold,P.teal,P.plum][i%3];disc(g,x,y,4,4,P.ink);disc(g,x,y,3,3,R[2]);disc(g,x-1,y-1,2,2,R[4]);px(g,x-1,y,P.ink);px(g,x+1,y,P.ink)};
const off=()=>memo('off',()=>mk(W,H)),PALE=['#7a4a5c','#c98f8a','#ecd6b8','#fffaf0'];
const loops=(g,x,y,r,h,t,front)=>{const n=max(3,round(h/6));for(let j=0;j<n;j++){const Y=y-4-j*(h-8)/n;for(let a=0;a<PI;a+=.7/r){const A=a+(front?0:PI),X=x+cos(A)*(r+1+j%2),q=Y+sin(A)*r*.32+(a-PI/2)*(j%2?1.5:-1.5);px(g,X,q+1,P.red[1]);px(g,X,q,hash(floor(a*9),j,floor(t*12))>.92?P.red[5]:P.red[3])}}};
const dress=K=>{if(K._dressed||!K.draw)return;K._dressed=1;const raw=K.draw;K.draw=(g,e,x,y)=>{if(e.deadT>0)return;const hgt=K.hgt||26,b=e.bound>0,j=b?round(sin(e.t*46)*1.2):e.stag>0?round(sin(e.t*30)*.8):0;x+=j;
  if(K.shadow!==false)disc(g,x-j,y+round(e.z||0),max(4,e.r+3-(e.z||0)/10),max(2,(e.r+3)*.36),dither(P.ink,.6));if(b)loops(g,x,y,e.r+2,hgt,e.t,0);
  if(e.flash>0&&G.opt.flash){const c=off(),q=ctx(c),B=K.box||[-46,-76,92,92],X=clamp(x+B[0],0,W-1),Y=clamp(y+B[1],0,H-1),w=min(W-X,B[2]),h=min(H-Y,B[3]);q.clearRect(0,0,W,H);raw(q,e,x,y);if(w>0&&h>0){const im=q.getImageData(X,Y,w,h),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=(d[i]*.3+d[i+1]*.55+d[i+2]*.15)/256,p=rgb(PALE[min(3,floor(l*5))]);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2]}q.putImageData(im,X,Y)}g.drawImage(c,0,0)}else raw(g,e,x,y);
  if(b)loops(g,x,y,e.r+2,hgt,e.t,1);if(e.stag>.15&&!b)stars(g,x,y-hgt-5,e.t);
  if(!K.boss&&!K.part&&!e.dead&&e.hp<e.max){const n=clamp(Math.ceil(e.max/12),3,8),f=Math.ceil(e.hp/e.max*n),Y=y-hgt-11;rect(g,x-n*2-1,Y-1,n*4+1,5,P.ink);for(let i=0;i<n;i++)rect(g,x-n*2+i*4,Y,3,3,i<f?P.gold[i<f-1?3:4]:P.plum[1])}}};
MOD.under.push((g,cx,cy)=>{CX=cx;CY=cy;for(const k in FOES)dress(FOES[k]);if(!host()){const n=G.t-C.last;fly(clamp(n,0,.1),false)}C.last=G.t;g.save();g.translate(-cx,-cy);
 for(const p of C.haz){const k=min(1,p.t*3,(p.life-p.t)*2),R=YARN[p.col]||P.teal;disc(g,p.x,p.y,p.r*k+1,(p.r*k+1)*SQ,R[0]);disc(g,p.x,p.y,p.r*k,p.r*k*SQ,R[2]);disc(g,p.x-2,p.y-1,p.r*k*.7,p.r*k*SQ*.7,dither(R[3],.6));for(let i=0;i<6;i++){const u=(p.t*.8+hash(i,3))%1;disc(g,p.x+(hash(i,4)-.5)*p.r*1.3,p.y+(hash(i,5)-.5)*p.r*.7,u*3,u*2,R[4])}for(let i=0;i<18;i++){const a=i/18*TAU;if((i+floor(p.t*8))%3)rect(g,p.x+cos(a)*p.r*k,p.y+sin(a)*p.r*k*SQ,2,1,P.red[3])}}
 for(const q of C.tl)drawTele(g,q,clock()-q.at);
 if(G.lock&&(G.lock[2]<G.A.w||G.lock[3]<G.A.h)){const[x,y,w,h]=G.lock;for(let i=0;i<(w+h)*2;i+=9){const p=i<w?[x+i,y]:i<w+h?[x+w,y+i-w]:i<w*2+h?[x+w*2+h-i,y+h]:[x,y+(w+h)*2-i],v=i<w||i>=w+h&&i<w*2+h;const b=round(sin(G.t*3+i*.3));rect(g,p[0],p[1]+b,v?6:1,v?1:6,P.fog[4]);rect(g,p[0]+1,p[1]+1+b,v?6:1,v?1:6,P.fog[0])}}
 for(const d of C.drop){const z=d.t<.45?sin(d.t/.45*PI)*16:abs(sin(d.t*3))*2;disc(g,d.x,d.y,3,1.5,dither(P.ink,.6));button(g,d.x,d.y-4-z,floor(d.x))}g.restore()});
const drawFx=(g,cx,cy,lit)=>{const t=clock();for(const f of C.fx){const K=FX[f.k],s=t-f.t;if(s>=0&&s<K.d&&!!K.lit===lit)K.draw(g,s,round(f.x-cx),round(f.y-cy),f.o,f.s)}};
// a number flashes past; words stay long enough to be read, and a lesson ('teach') stands still at the bottom of the picture
const lasts=n=>n.k==='teach'?6.5:typeof n.n==='string'&&n.n.length>10?2.6:typeof n.n==='string'?1.4:.8;
const drawNum=(g,cx,cy)=>{const t=clock();const T=C.num.filter(n=>n.k==='teach').pop();if(T&&t-T.t<6.5&&!G.dlg){const w=textW(T.n)+20,x=round(W/2-w/2),y=198-round((1-ease(clamp((t-T.t)/.25)))*8);rect(g,x-1,y-1,w+2,19,P.ink);rect(g,x,y,w,17,'#1a1430');rect(g,x,y,w,1,P.gold[3]);rect(g,x,y+16,w,1,P.gold[3]);text(g,T.n,W/2,y+5,{al:.5,c:P.gold[5]||P.cream[4]})}
 for(const n of C.num){const s=t-n.t,D=lasts(n);if(s<0||s>D||n.k==='teach')continue;const big=n.k==='big',b=s<.1?1-s/.1:0,Y=n.y-cy-ease(s*2.4)*13+b*5;if(s>D-.12&&G.frame%2)continue;text(g,n.n,n.x-cx,Y,{k:big?2:1,al:.5,c:n.k==='weak'?P.fog[3]:n.k==='hurt'?'#f0a07a':n.k==='good'?P.teal[5]:big?P.gold[4]:P.cream[4]})}};
MOD.over.push((g,cx,cy)=>{const t=clock();C.fx=C.fx.filter(f=>t-f.t<FX[f.k].d);C.num=C.num.filter(n=>t-n.t<lasts(n));for(const s of C.shot){const x=round(s.x-cx),y=round(s.y-cy);disc(g,x,y,4,2,dither(P.ink,.6));(SHOTS[s.k]||SHOTS.needle)(g,x,y-s.z,s)}drawFx(g,cx,cy,false);if(G.busy&&!G.lock){drawFx(g,cx,cy,true);drawNum(g,cx,cy)}});
/* ---------- HUD ---------- */
const HPR=['#5b1230','#96304a','#d0605a','#f0a07a'],TH=['#143a52','#22708a','#48b0b0','#a5ead0'],BOS=[['#4a1f30','#8a4030','#d08a3c','#f9d667'],['#241c50','#4a4498','#8480d8','#d6d4ff']];
const bar=(g,x,y,w,h,v,R,lag=v)=>{rect(g,x-1,y-1,w+2,h+2,P.ink);rect(g,x,y,w,h,'#2a1b38');rect(g,x,y,w*clamp(lag),h,P.cream[3]);const f=round(w*clamp(v));rect(g,x,y,f,h,R[2]);rect(g,x,y,f,1,R[3]);rect(g,x,y+h-1,f,1,R[1])};
MOD.hud.push((g,cx,cy)=>{const t=clock();drawFx(g,cx,cy,true);drawNum(g,cx,cy);
 for(const h of H_())if(h.st==='down'){const x=round(h.x-cx),y=round(h.y-cy)-34;disc(g,x,y,8,8,P.ink);for(let i=0;i<24;i++){const a=-PI/2+i/24*TAU;rect(g,x+cos(a)*6,y+sin(a)*6,2,2,i/24<h.ko/1.1?P.teal[5]:P.plum[2])}glint(g,x,y,2,P.red[4])}
 const B=G.ents.find(e=>e.foe&&F(e).boss&&!e.dead),L=B||G.lock||foes().some(e=>e.awake)||G.heroes.some(h=>h.hp<h.max);if(!L||!G.heroes[1]||G.dlg)return;
 G.heroes.forEach((h,i)=>{const x=i?W-116:8,y=244,sh=h.hurtS=h.st==='hurt'?round(sin(G.t*60)*2):0;rect(g,x-2+sh,y-1,26,26,P.ink);rect(g,x-1+sh,y,24,24,i?P.teal[3]:P.gold[2]);if(CHARS.face)CHARS.face(g,h.who,x-1+sh,y,{look:G.save.look[h.who]});if(h.st==='down')rect(g,x-1,y,24,24,dither(P.ink,.6));
  text(g,typeof UI==='undefined'?(i?'Wren':'Rowan'):UI.name(h.who),x+27,y-1);h.hpS=h.hpS===undefined?h.hp:h.hpS+(h.hp-h.hpS)*.06;bar(g,x+27,y+10,80,5,h.hp/h.max,HPR,h.hpS/h.max);
  // the thread: tension, with one knot for each still tied
  const R=G.thread,K=G.save.knots;bar(g,x+27,y+19,80,2,(R.len||0)/(R.max||T.max),R.taut?[P.red[1],P.red[2],P.red[3],P.red[4]]:TH);for(let j=0;j<K;j++)rect(g,x+30+j*9,y+18,2,4,R.taut?P.red[5]:P.cream[3])});
 // taut meter: a cord between the two portraits that fills with stitches
 const full=G.meter>=100,X=W/2-44,Y=B?236:260,n=22,f=G.meter/100*n;rect(g,X-3,Y-3,94,7,P.ink);for(let i=0;i<n;i++){const on=i<f;if(on)line(g,X+i*4,Y+(i%2?1:-1),X+i*4+3,Y+(i%2?-1:1),full?(floor(G.t*6+i*.5)%4?P.red[3]:P.red[5]):P.red[2]);else px(g,X+i*4+1,Y,P.plum[2])}if(!full)C.fullT=G.t;else if((G.t-(C.fullT||0))%40<6||GUIDE.seen())text(g,'Both hold the thread, then strike',W/2,Y-13,{al:.5,c:P.cream[4]});
 if(B){const K=F(B),v=B.hp/B.max,R=BOS[B.ph?1:0];if(C.bid!==B.id){C.bid=B.id;C.lag=1}C.lag+=(v-C.lag)*.035;text(g,K.name,W/2,243,{al:.5,c:R[3]});bar(g,140,255,200,6,v,R,C.lag);rect(g,240,254,1,8,P.ink);for(const s of[-1,1]){const x=240+s*106;poly(g,[[x-4,258],[x,253],[x+4,258],[x,263]],P.ink);poly(g,[[x-2,258],[x,255],[x+3,258],[x,261]],P.gold[3])}}
 // name card
 if(C.card){const s=G.t-C.card.t,u=ease(s/.35)*(1-ease((s-2)/.35));if(s>2.4)C.card=null;else{const h=round(26*u);rect(g,0,0,W,h,P.ink);rect(g,0,H-h,W,h,P.ink);if(s>.25&&s<2.2){const w=textW(C.card.name,3),k=ease((s-.25)/.5)*(1-ease((s-1.9)/.3)),x=W/2,y=104;rect(g,0,y-9,W,52,dither(P.ink,.62));rect(g,0,y-9,W,1,P.gold[2]);rect(g,0,y+42,W,1,P.gold[2]);text(g,C.card.name,x,y,{k:3,al:.5,c:P.gold[4]});thread(g,x-w/2*k,y+28,x+w/2*k,y+28,G.t,2);if(s>.7)text(g,C.card.sub,x,y+33,{al:.5,c:P.cream[3]})}}}});
return Object.assign(C,{tele,shoot,hazard,hit,strikeHero,stagger,chase,circle,dash,near,aim,inRange,waves,boss,meter,FX,SHOTS,YARN,shape,inside,go,cancel,kill,rnd,art:{paint,pick,sculpt,sway,cres,burst,dust,puff,glint,stars,undone,bar,DUST,MIST,rgb}})})();
