// HELP: what to do now and where it is. Nothing is on the screen until somebody asks (Esc, Hint; or H) or the pair has been stuck for a while.
// Loaded before the chapters, which fill HELP[area] (src/help_*.js).
// HELP.area_id=[entry,...]   the first entry that is not done (and whose when() is true) is the one shown
//  {goal:'Short order, starts with a verb',            up to about 34 letters
//   done:'flag'|()=>bool, when:()=>bool,
//   at:[x,y]|[[x,y,0],[x,y,1]]|()=>same|null,          where to go; a third number says which hero it is for
//   steps:[['Do this',()=>bool],...],                  a list that ticks itself off as you do it. It comes with the first tip; teach:1 shows it at once when Settings says Always
//   tips:['nudge','clearer','the whole answer'],       one more each time H is pressed or time passes
//   pic:'throw'|'loop',                               a small moving picture of the move, until it has been done a few times
//   boss:1}                                            shown during fights too (other fights use FIGHT below)
// In goal, steps and tips: {strike} {thread} {act} {dodge} {move} {swap} become the real keys or buttons of whoever plays, {A} and {B} the two names.
const HELP={};
const GUIDE=(()=>{'use strict';
const PADW=[0,0];if(typeof addEventListener==='function')addEventListener('keydown',e=>{const k=e.code;if(KEYS[1]&&Object.values(KEYS[1]).includes(k))PADW[1]=0;if(Object.values(KEYS[0]).includes(k))PADW[0]=0});
const pads=()=>typeof navigator!=='undefined'&&navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
// which hands hold a controller just now: the same seating as readInput
let helpWas=0;const watch=()=>{const gp=pads();let h=0;for(let i=0;i<2;i++){const c=G.players===2?(gp.length>1?gp[i]:i===1?gp[0]:null):i===0?gp[0]:null;if(!c)PADW[i]=0;else{if(c.buttons.some(b=>b.pressed)||hypot(c.axes[0]||0,c.axes[1]||0)>.4)PADW[i]=1;if(c.buttons[10]&&c.buttons[10].pressed||c.buttons[11]&&c.buttons[11].pressed)h=1}}if(h&&!helpWas)ask();helpWas=h};
const BN=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3'],SHORT={Space:'Space',Enter:'Enter',Escape:'Esc'};
const keyLab=(i,a)=>{if(PADW[i])return a==='move'?'Stick':BN[(BTN[a]||[])[0]]||'-';const K=KEYS[i],n=c=>typeof UI!=='undefined'?UI.keyName(c):String(c||'-').replace(/^Key|^Arrow/,'');if(a==='move')return K.up==='KeyW'&&K.left==='KeyA'?'WASD':/^Arrow/.test(K.up)?'Arrows':[K.up,K.left,K.down,K.right].map(n).join('');return n(K[a])};
const seats=()=>G.players===2&&G.net==='off'?[0,1]:[0];
// a line about one of the two shows that one's key only
const about=(s,i)=>s.includes(i?'{B}':'{A}')||s.split(/[^\p{L}\p{N}'.-]+/u).some(w=>w.replace(/[.]$/,'')===NAMED(i));
const words=(s,q=seats().filter((i,_,L)=>L.length<2||about(String(s),i)))=>String(s).replace(/\{(\w+)\}/g,(m,a)=>a==='A'?NAMED(0):a==='B'?NAMED(1):a==='swap'?'['+keyLab(0,'swap')+']':/^(strike|thread|act|dodge|move)$/.test(a)?(q.length?q:seats()).map((i,n)=>n?'(['+keyLab(i,a)+'] for '+NAMED(i)+')':'['+keyLab(i,a)+']').join(' '):m);
const FIGHT={goal:'Win the fight',at:null,tips:['{strike} strikes. {dodge} dodges: you cannot be hurt while you roll.','Stand far apart so the thread is tight. Whatever runs into it falls over, and then it is easy to hit.','Partner down? Stand right beside them for a moment. Too hard? Settings has "Gentler fights".']};
const ok=d=>d===undefined?false:typeof d==='string'?!!G.save.flags[d]:!!d(),val=v=>typeof v==='function'?v():v;
const find=()=>{const L=HELP[G.area]||[],f=e=>!ok(e.done)&&(!e.when||e.when());if(G.lock&&foes().length)return L.find(e=>e.boss&&f(e))||FIGHT;return L.find(e=>!e.boss&&f(e))||null};
let told=0,cur=null,area=null,at0=0,quiet=0,lvl=0,last=0,open=0,ping=-9,right=false,under=0;
// seconds without getting anywhere before help comes by itself: 1 when stuck, 2 sooner, 3 always on screen, 0 only when asked. Fights and new moves wait half as long
const SHOW=22,WAIT=e=>(G.opt.hints===2?[40,80,130]:G.opt.hints===3?[35,75,120]:[90,150,210]).map(n=>n*(e===FIGHT||e.boss||e.pic?.5:1));
let till=0,shown=0,mark='';const always=()=>G.opt.hints===3,seen=()=>always()||G.t<till,show=()=>{open=1;ping=G.t;shown=quiet;till=G.t+SHOW};
// anything that counts as getting on: a step done, a foe hurt
const progress=e=>{let m='';try{m=(e.steps||[]).filter(s=>s[1]&&s[1]()).length+':'+(G.lock?ceil(foes().reduce((a,f)=>a+min(f.hp,5000),0)/60):0)}catch(x){}if(m!==mark){mark=m;quiet=min(quiet,shown)}};
const now=()=>{let e=null;try{e=G.A&&G.heroes.length>1?find():null}catch(x){if(!GUIDE.err)GUIDE.err=String(x&&x.stack||x)}if(G.area!==area){area=G.area;at0=G.t}if(e!==cur){cur=e;quiet=lvl=shown=till=0;open=1;ping=G.t}return e};
// again: from the menu it always shows, H also puts it away
const ask=again=>{if(G.mode!=='play'||G.busy&&!G.lock||G.film)return;const e=now();if(!e)return;const n=(e.tips||[]).length;if(!open||!seen()&&lvl&&!again){show();lvl=max(1,lvl)}else if(lvl<n){lvl++;show()}else if(again||!seen())show();else{open=0;till=0}ping=G.t;sfx('move')};
if(typeof addEventListener==='function')addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat&&!KEYS.some(k=>Object.values(k).includes('KeyH')))ask()});
const marks=e=>{const a=val(e.at);return!a?[]:typeof a[0]==='number'?[a]:a.filter(Boolean)};
const wrap=(s,w)=>{const o=[];let l='';for(const q of s.split(' ')){if(l&&textW(l+' '+q)>w){o.push(l);l=q}else l=l?l+' '+q:q}if(l)o.push(l);return o};
const HC=['#5fd0c0','#f0b84a'];
const pin=(g,x,y,c)=>{const b=round(abs(sin(G.t*4))*4);poly(g,[[x-6,y-10-b],[x+6,y-10-b],[x,y-2-b]],P.ink);poly(g,[[x-4,y-9-b],[x+4,y-9-b],[x,y-4-b]],c);rect(g,x-1,y-15-b,3,5,P.ink);rect(g,x,y-15-b,1,5,c)};
// an arrow at the edge of the picture towards something out of sight, a bobbing pin over it once it is in sight
const point=(g,m,cx,cy)=>{const x=m[0]-cx,y=m[1]-cy,c=m[2]===undefined?P.cream[4]:HC[m[2]];if(x>10&&x<W-10&&y>16&&y<H-6){const h=G.heroes[m[2]===undefined?G.lead:m[2]];if(h&&hypot(h.x-m[0],h.y-m[1])<16)return;pin(g,round(x),round(y)-22,c);return}
 const a=atan2(y-H/2,x-W/2),k=min((W/2-14)/abs(cos(a)||1e-6),(H/2-34)/abs(sin(a)||1e-6)),X=W/2+cos(a)*k,Y=H/2+sin(a)*k,p=2*sin(G.t*5),q=(r,b)=>[X+cos(a+b)*r+cos(a)*p,Y+sin(a+b)*r+sin(a)*p];poly(g,[q(11,0),q(9,2.4),q(9,-2.4)],P.ink);poly(g,[q(8,0),q(6,2.4),q(6,-2.4)],c)};
const tick=(g,x,y,on)=>{rect(g,x,y,8,8,P.ink);rect(g,x+1,y+1,6,6,on?P.teal[2]:'#1d1a34');if(on){line(g,x+2,y+4,x+3,y+5,P.cream[4]);line(g,x+3,y+5,x+6,y+2,P.cream[4])}};
const draw=(g,cx,cy)=>{const dt=clamp(G.t-last,0,.1);last=G.t;const e=now();if(!e||G.dlg||G.film||G.mode!=='play')return;quiet+=dt;progress(e);const tips=(e.tips||[]).map(t=>words(t)),W_=WAIT(e);
 if(!told&&(G.net==='guest'||!G.save.flags.t_hint)&&G.t-at0>9&&!G.lock&&!seen()){told=G.t;G.save.flags.t_hint=1}if(told&&G.t-told<7){const s='Stuck? Press ['+keyLab(0,'menu')+'], then Hint',w=textW(s)+14;rect(g,7,8,w,16,'#0c0a1a');rect(g,7,8,2,16,P.red[3]);text(g,s,15,12,{c:P.cream[4]})}
 if(G.opt.hints&&(lvl<tips.length?quiet>W_[min(lvl,2)]:!seen()&&quiet-shown>W_[0])){if(lvl<tips.length)lvl++;show();sfx('pop')}
 if(!seen())return;
 if(e!==FIGHT||quiet>1)for(const m of marks(e))point(g,m,cx,cy);
 if(e.card||typeof UI!=='undefined'&&UI.place&&G.t-at0<6)return;
 const st=(e.steps||[]).length&&(e.teach&&always()||lvl>0)&&open?e.steps:[],T=open?tips.slice(max(0,lvl-1),lvl):[],w=214,L=[];
 for(const l of wrap(words(val(e.goal)),w-14))L.push([l,P.gold[5]||P.cream[4],0]);for(const[s,f]of st){let on=0;try{on=f&&f()?1:0}catch(x){}wrap(words(val(s)),w-28).forEach((l,i)=>L.push([l,on?P.teal[5]:P.cream[4],i?2:1,on]))}for(const t of T)wrap(t,w-10).forEach(l=>L.push([l,P.cream[3],0]));
 const more=lvl<tips.length||!open,W1=max(textW('H  help')+8,...L.map(([l,,k])=>textW(l)+(k?14:0)))+16,h=L.length*11+(more?18:8),u=clamp((G.t-ping)/.25),y=G.t-GUIDE.low[0]<.1?GUIDE.low[1]:G.A.mem?24:right?28:8,PK=e.pic&&open?picSize(val(e.pic)):[0,0];
 // it steps to the other side when somebody walks behind it, and goes faint when both sides are taken
 const bw=max(W1,PK[0]),hid=r=>{const X=r?W-7-bw:7;return G.heroes.some(q=>q.x-cx>X-6&&q.x-cx<X+bw+6&&q.y-cy>y&&q.y-cy-40<y+h+PK[1])};under=hid(right)?under+dt:0;if(under>.3&&!hid(!right)){right=!right;under=0}
 const s=round((1-ease(u))*16),x=right?W-7-bw+s:7-s,o0=g.globalAlpha;if(under>.3)g.globalAlpha=o0*.7;

 const o=g.globalAlpha;g.globalAlpha=o*.8;rect(g,x,y,W1,h,'#0c0a1a');g.globalAlpha=o;rect(g,x,y,2,h,G.t-ping<1.2&&floor(G.t*8)%2?P.red[5]:P.red[3]);
 L.forEach(([l,c,k,on],i)=>{const Y=y+5+i*11;if(k===1)tick(g,x+7,Y-1,on);text(g,l,x+7+(k?13:0),Y,{c})});if(e.pic&&open)pic(g,val(e.pic),x,y+h+4);if(more)text(g,(PADW[0]?'L3':'H')+(lvl||!open?'  more help':'  help'),x+7,y+h-11,{c:P.fog[3],ol:null});g.globalAlpha=o0};
/* ---------- moving pictures of the two moves nobody guesses. They stop once the move has been done a few times ---------- */
let threw=0,looped=0;MOD.event.push((k,a)=>{if(k==='sling')threw++;else if(k==='wrap'&&a[1])looped++});
const man=(g,i,x,y,o)=>{disc(g,x,y,7,2,dither(P.ink,.6));CHARS.hero(g,NAMES[i],x,y-(o.z||0),{dir:'side',look:G.save.look[NAMES[i]],bare:1,...o})};
const frame=(g,x,y,w,h)=>{const o=g.globalAlpha;g.globalAlpha=o*.88;rect(g,x,y,w,h,'#0c0a1a');g.globalAlpha=o;rect(g,x,y,w,1,P.gold[2]);rect(g,x,y+h-1,w,1,P.gold[2])};
// one holds, aims and strikes; the other flies. The key for each moment lights up as it is needed
const throwPic=(g,x,y)=>{const w=176,h=74,t=G.t%4,i=G.lead,n=t<1.1?0:t<2?1:2,u=clamp((t-2.2)/.9),X=x+60,Y=y+44;frame(g,x,y,w,h);rect(g,x+4,Y+1,72,3,'#4a4878');rect(g,x+120,Y+1,52,3,'#4a4878');
 const bx=lerp(x+20,x+146,u),bz=sin(u*PI)*30;thread(g,X-6,Y-13,bx+6,Y-13-bz,G.t,u?2:4);man(g,i,X,Y,{pose:'pull',t:G.t});man(g,1-i,bx,Y,{pose:u&&u<1?'reach':'idle',t:G.t,z:bz});if(n>=1&&!u)for(let k=0;k<3;k++){const q=X+18+k*8+(G.t*16%8);poly(g,[[q,Y-22],[q+5,Y-18],[q,Y-14]],P.gold[4])}
 [['thread','hold'],['move','aim'],['strike','throw']].forEach(([a,s],k)=>{const kx=x+8+k*58,on=k===0||k<=n&&(k<2||t<3.2),l=a==='move'?'>':keyLab(i,a),cw=max(11,textW(l)+6);rect(g,kx-1,y+h-19,cw+2,13,P.ink);rect(g,kx,y+h-18,cw,11,on?P.gold[4]:P.fog[1]);text(g,l,kx+round((cw-textW(l))/2),y+h-16,{c:P.ink,ol:null});text(g,s,kx+cw+4,y+h-16,{c:on?P.cream[4]:P.fog[2],ol:null})})};
// one stands still, the other walks all the way round the post
const loopPic=(g,x,y)=>{const w=132,h=70,t=G.t%5,a=clamp(t/4)*TAU*1.12+.05,n={x:x+74,y:y+34},A={x:x+22,y:y+36},B={x:n.x+cos(a)*36,y:n.y+sin(a)*17},r={post:{r:4},side:1,turn:a,born:-9};frame(g,x,y,w,h);
 const f=[[A.y,()=>man(g,0,A.x,A.y+13,{pose:'idle',t:G.t})],[n.y,()=>KIT.at(g,KIT.mooring(),n.x,n.y+12)],[B.y,()=>man(g,1,B.x,B.y+13,{pose:t<4?'walk':'idle',t:G.t,flip:sin(a)>0})]].sort((p,q)=>p[0]-q[0]);for(const q of f)q[1]();
 const e=coilEnds(r,n,A,B);thread(g,A.x+6,A.y,e[0].x,e[0].y,G.t,2);thread(g,e[1].x,e[1].y,B.x,B.y,G.t,1);coil(g,e[2],0,0);text(g,'Walk all the way round',x+w/2,y+h-11,{al:.5,c:P.cream[4],ol:null})};
const picSize=k=>k==='throw'&&threw<3?[176,78]:k==='loop'&&looped<5?[132,74]:[0,0],pic=(g,k,x,y)=>{if(k==='throw'&&threw<3)throwPic(g,x,y);else if(k==='loop'&&looped<5)loopPic(g,x,y)};
MOD.under.push((g,cx,cy)=>{if(G.save.verbs.bind)for(const f of foes())if(abs(f.wind||0)>.9&&!(f.bound>0))ring(g,f.x-cx,f.y-cy,(f.r||8)+12,f.wind/(TAU*.93))});
MOD.hud.push(draw);MOD.top.push(watch);
MOD.event.push(k=>{if(k==='area')cur=undefined});
// how far round something the pair has gone: a red band on the ground that closes into a ring
const ring=(g,x,y,r,k,a0=-PI/2)=>{const n=round(r*6);for(let i=0;i<n;i++){const u=i/n,a=a0+u*TAU,X=x+cos(a)*r,Y=y+sin(a)*r*.5,on=u<abs(k);if(on){rect(g,X-1,Y,3,3,P.red[1]);rect(g,X-1,Y,2,2,(i+floor(G.t*24))%22<4?P.red[5]:P.red[3])}else if(i%8<3)px(g,X,Y,P.fog[2])}};
return{now,ask,seen,words,ring,keyLab,marks,FIGHT,low:[-9,8],err:null,get lvl(){return lvl}}})();
