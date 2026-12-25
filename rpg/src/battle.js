const BATTLE=(()=>{
  const W=480,H=270,PLUM='#2a1a2e',HONEY='#f2b544',CREAM='#fff0c9',RUST='#c8553d',EMBER='#ff8a3d',MOSS='#8fbf5a',TEAL='#5cc7bd',PINK='#e0609a';
  const FIRE=[CREAM,HONEY,EMBER,RUST],LEAF=['#d8e88a',MOSS,'#4f7f3f'],TIDE=['#e2fff6','#9fe8dc',TEAL,'#2f7f8f'],GLOOM=['#ffd0e0',PINK,'#8a3f7a'],STEEL=[CREAM,'#ffe39a',HONEY],DUST=['#d9b98a','#a8806a'];
  const OPEN=380,GOOD=110,LATE=70,HANG=260,SLACK=120; // timing (ms): ring lead, early and late tolerance, how close to landing a held swing hangs, grace for the press that chose the command
  const TIMED=1.5,BLOCK=.4,HEAVY=.75,SHOVE=[.4,.7],GROW=[1,1.15,1.3,1.45,1.6],LEAD={slow:900,late:230,tick:570,rise:520}; // a timed strike, a timed block, a timed but unguarded block of a surge; ring lead by look
  const SPOTS=[[[146,192]],[[114,193],[172,183]],[[90,193],[136,180],[182,193]]];
  const HOME=[[352,192],[387,183]],BACK=[424,170],COOP_HP=1.6,HAY_HP=1.15,AI_HP=1.35,AI_TIMING=.6;
  // Relative to a single keeper. Two human turns, plus Tobin's independent aid before the throne.
  const duoScale=(id,hay)=>({thornmother:1.75,drownedbell:1.86,cinderwyrm:1.62,stagmaw:1.64,king:2.34,hollow:2.72}[id]||COOP_HP*(hay?HAY_HP:1));
  const SILENCE=25000,GRACE=400; // ms: a silent hero guards; longest hold for a partner's timing press
  let B=null,early=[],ui=null,calm=false;

  /* ---------- helpers ---------- */
  const R=Math.random,rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,p)=>a+(b-a)*p;
  const out=p=>1-(1-p)*(1-p),inn=p=>p*p,TAU=Math.PI*2;
  const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
  const box=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const need=l=>Math.round(20*Math.pow(l,1.5));
  const gear=k=>B.S[k]+[B.S.weapon,B.S.armor].reduce((n,id)=>n+((STORY.items[id]||{})[k]||0),0);
  const alive=()=>B.foes.filter(f=>f.hp>0);
  const sfx=n=>AUDIO.sfx(n);
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};

  /* ---------- pixel text: each glyph is five octal rows of three pixels ---------- */
  const GL={0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717',A:'75755',B:'65656',C:'74447',D:'65556',E:'74647',F:'74644',G:'74557',H:'55755',I:'72227',J:'11157',K:'55655',L:'44447',M:'57755',N:'65555',O:'75557',P:'75744',Q:'75571',R:'75655',S:'74717',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247','!':'22202',':':'02020','+':'02720','-':'00700'};
  function text(c,s,x,y,k,col){
    x=Math.round(x-(s.length*4-1)*k/2);y=Math.round(y);
    for(const top of [0,1])for(let i=0;i<s.length;i++){
      const g=GL[s[i]];if(!g)continue;
      for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(+g[r]&4>>b){
        const px=x+(i*4+b)*k,py=y+r*k;
        if(top)box(c,px,py,k,k,r<2&&k>1?CREAM:col);else box(c,px-1,py-1,k+2,k+2,PLUM);
      }
    }
  }

  /* ---------- pixel shapes and particles ---------- */
  function arc(c,cx,cy,rx,ry,a0,a1,s,col){
    const st=1.2/Math.max(rx,ry,1);c.fillStyle=col;
    for(let a=a0;a<a1;a+=st)c.fillRect(Math.round(cx+Math.cos(a)*rx-s/2),Math.round(cy+Math.sin(a)*ry-s/2),s,s);
  }
  function crescent(c,cx,cy,r,a0,a1,p,cols,fat){
    const head=out(clamp(p*2.2,0,1)),tail=inn(clamp(p*1.6-.6,0,1));
    for(let u=tail;u<head;u+=1/(r*2)){
      const a=mix(a0,a1,u),w=fat*Math.sin(Math.PI*clamp((u-tail)/(head-tail+.01),0,1));
      for(let k=0;k<w;k+=1.5)box(c,cx+Math.cos(a)*(r-k),cy+Math.sin(a)*(r-k)*.85,2,2,cols[Math.min(cols.length-1,k/fat*cols.length|0)]);
    }
  }
  function burst(x,y,n,cols,o={}){
    const sp=o.sp||90,g=o.g===undefined?160:o.g;
    for(let i=0;i<n&&B.parts.length<420;i++){
      const a=R()*TAU,v=rnd(.25,1)*sp;
      B.parts.push({x:x+rnd(-1,1)*(o.w||2),y:y+rnd(-1,1)*(o.h||2),vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g,life:rnd(.5,1)*(o.life||600),age:0,c:cols[R()*cols.length|0],s:R()<.35?2:1});
    }
  }
  // motes drawn inward to a point, for charging
  function gather(x,y,cols){
    const a=R()*TAU,d=rnd(26,44);
    B.parts.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.4,vy:-Math.sin(a)*d*2.4,g:0,life:400,age:0,c:cols[R()*cols.length|0],s:R()<.4?2:1});
  }
  const fx=(ms,draw,under)=>B.fx.push({ms,age:0,draw,under});
  const num=(x,y,s,col,k=2)=>B.nums.push({x:clamp(x,16,W-16),y,s:String(s),col,k,z:0,vz:k>1?-120:-46,g:k>1?420:60,vx:k>1?rnd(-10,10):0,age:0});
  const shake=n=>{if(!calm)B.shake=Math.max(B.shake,n);};
  const flash=(a,col=CREAM)=>{if(!calm&&!document.body?.classList?.contains('noflash')){B.flash=a;B.flashCol=col;}};
  const ring=(x,y,cols,r=40,ms=420)=>fx(ms,(c,p)=>cols.forEach((k,i)=>{const q=out(p)*r-i*3;if(q>1&&p<.9)arc(c,x,y,q,q*.4,0,TAU,p<.5?2:1,k);}),true);

  /* ---------- sequencing: generators stepped by update(dt). yield 0 = next frame, yield n = wait n ms ---------- */
  function*tween(ms,f){for(let e=0;e<ms;e+=B.dt){f(e/ms);yield 0;}f(1);}
  // a guest cuts a pause short once the host has moved on, which keeps the two sides together
  function*pause(ms){B.ok=false;for(let e=0;e<ms&&!B.ok&&!(B.guest&&B.inbox.length);e+=B.dt)yield 0;}
  /* Runs `step` up to the contact moment. Returns, for each hero in `who`, whether that player pressed OK as it landed.
     w is a length in ms or a swing {ms,hold,look,fake}: `hold` hangs that long just before landing, `look` changes the ring, `fake` never lands.
     The first press decides: one that comes too soon, or that falls for a feint, wastes the block. */
  function*blow(w,x,y,step,...who){
    const{ms,hold=0,look='',fake=false}=w.ms?w:{ms:w},slack=B.con?0:SLACK,end=ms+hold,id=fake?-1:B.beat*10+B.con++,mine=who.includes(B.me);
    const t=B.tm={id,left:end,see:ms,age:0,slack,x,y,look,fake,mine,hung:false,sent:false,res:mine&&B.flinch?'early':''};
    if(mine&&!fake)B.flinch=false;
    for(let e=0,n=0;e<end+(fake?-40:LATE);e+=B.dt){
      let u=e<ms-HANG?e:Math.max(ms-HANG,e-hold);if(look==='sway'&&u===ms-HANG)u-=130*Math.sin((e-u)/hold*Math.PI); // out again before it comes in
      t.left=end-e;t.age=e;t.see=ms-u;t.hung=hold>0&&e>=ms-HANG&&e<ms-HANG+hold;
      if(look==='tick'&&n!==(n=Math.ceil(t.see/190))&&n&&n<4)sfx('step');
      if(look==='flit'){t.x=x+Math.sin(e/110)*20;t.y=y+Math.cos(e/83)*13;}
      step(Math.min(1,u/ms),t.hung);yield 0;
    }
    const res=t.res;B.tm=null;
    if(fake){if(mine)burst(x,y,14,[PINK,'#7a6480'],{sp:70,life:260});return[];}
    if(B.guest){ // the host decides; show the contact now and let its numbers follow
      if(mine){if(!t.sent)send({t:'tm',c:id,g:false});burst(x,y,8,[CREAM,HONEY],{sp:70,life:300});}
      return who.map(()=>false);
    }
    if(who.some(theirs))for(let e=0;e<GRACE&&B.party&&!B.tms.has(id);e+=B.dt)yield 0;
    return who.map(h=>h===B.me?res==='good':B.ai?R()<AI_TIMING:B.tms.get(id)===true);
  }
  const rest=a=>{a.anim='idle';a.p=0;a.dur=0;};
  const pose=(a,anim,ms)=>{a.anim=anim;a.p=0;a.dur=ms;};
  function*settled(){while(B.foes.some(f=>f.hp<=0&&f.die<1))yield 0;}

  /* ---------- co-op link ----------
     Both sides run the same animation code. The host (and solo play) decides everything; the guest replays the host's events.
     host -> guest: hi {s,z} | ev {k,q,s,...} | rdy {r} | ping {k}      guest -> host: cmd {r,act,skill,item,target} | tm {c,g} | pong {k}
     Every message carries b, the battle id. s is a snapshot of all HP, MP and mirrors, which the guest always adopts.
     An event kind with an entry in PLAY starts a beat; hit, hurt and mend are outcomes inside one. */
  const theirs=h=>!!B.party&&!B.guest&&h!==B.me;
  const standing=()=>B.heroes.filter(h=>h.hp>0);
  const you=(h,mine,other)=>h===B.me?'You '+mine:h.name+' '+other;
  const blank=s=>{if(B.S.vigil&&STORY.forgotten)for(const w of STORY.forgotten(B.S))s=s.split(w).join('____');return s;}; // words Aldric has lost
  const left=()=>B.S.vigil?.left||[];
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
  const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
  const AIMED=/^(embercut|forgeblow)$/,CALM=/^(heal|guard|surge)$/,NUMS=['maxHp','maxMp','atk','def','lvl','xp','gold'],BIG=1e7;
  const helps=(t,h)=>!!(t.heal&&h.hp<h.maxHp||t.mp&&h.hp>0&&h.mp<h.maxMp);
  function send(m){if(B.party)try{B.party.send({...m,b:B.bid});}catch{}} // a closed link must not stop the fight; the engine calls leave()
  const snap=()=>({h:B.all.map(h=>[h.hp,h.mp,h.mirror]),f:B.foes.map(f=>f.hp)});
  const sheet=()=>({...Object.fromEntries(NUMS.map(k=>[k,B.S[k]])),items:{...B.S.items}});
  const emit=e=>{if(B.party&&!B.guest)send({...e,t:'ev',q:B.beat,s:snap()});};
  function adopt(m){
    if(m.z){NUMS.forEach(k=>{B.S[k]=m.z[k];});B.S.items={...m.z.items};}
    m.s.h.forEach((v,i)=>{const h=B.all[i];[h.hp,h.mp,h.mirror]=v;});m.s.f.forEach((v,i)=>{B.foes[i].hp=v;});
  }
  // Host and solo: play a beat after announcing it. When it needs the partner's press, start one round trip late so the press is here in time.
  // a move's rank comes from S.up (see upgrade() in engine.js): each one adds a fifth
  const power=e=>1+.2*(B.vigil?0:B.S.up?.[e.k==='attack'||e.k==='twin'?'strike':e.k==='skill'?e.id:'']|0);
  function*beat(e){
    B.beat++;B.con=0;B.pow=power(e);B.tms.clear();emit(e);
    const kind=e.k==='foe'&&(B.foes[e.f].moves[e.m]||STRIKE).kind;
    if(B.party&&(e.k==='twin'||e.h===1&&(e.k==='attack'||e.k==='skill'&&AIMED.test(e.id))||kind&&e.at===1&&(e.r||!CALM.test(kind))))yield B.rtt;
    return yield*PLAY[e.k](e);
  }
  // An outcome inside a beat. The guest gets null if the host has already moved on to something else.
  function*settle(k,decide){
    if(!B.guest){const e={k,...decide()};emit(e);return e;}
    while(!B.inbox.length)yield 0;
    if(B.inbox[0].k!==k)return null;
    const e=B.inbox.shift();adopt(e);return e;
  }
  function*replay(){ // the guest's whole fight
    for(;;){
      while(!B.inbox.length)yield 0;
      const e=B.inbox.shift();adopt(e);
      if(own(PLAY,e.k)){B.beat=e.q;B.con=0;B.pow=power(e);const r=yield*PLAY[e.k](e);if(r)return r;}
    }
  }

  const known=m=>own(STORY.memories||{},m.id);
  // Everything below treats the other side as untrusted: wrong types, ids and ranges are dropped.
  const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),list=(a,max,ok)=>Array.isArray(a)&&a.length<=max&&a.every(ok);
  const okS=s=>isObj(s)&&list(s.h,2,v=>list(v,3,n=>int(n,0,BIG))&&v.length===3)&&s.h.length===B.all.length&&list(s.f,3,n=>int(n,0,BIG))&&s.f.length===B.foes.length;
  const okZ=z=>isObj(z)&&NUMS.every(k=>int(z[k],0,BIG))&&z.lvl>0&&z.maxHp>0&&isObj(z.items)&&Object.keys(z.items).every(id=>own(STORY.items,id)&&int(z.items[id],0,BIG));
  const okF=m=>int(m.f,0,B.foes.length-1),okH=m=>int(m.h,0,1),bool=v=>typeof v==='boolean';
  const OK={
    round:m=>int(m.r,1,BIG)&&int(m.u,0,9),
    burn:m=>!!B.vigil&&known(m)&&bool(m.up),kneel:()=>!!B.vigil,rise:m=>!!B.vigil&&int(m.h,0,1),morning:()=>!!B.vigil,answer:m=>okF(m)&&known(m),idle:okF,
    attack:m=>okH(m)&&okF(m),twin:okF,guard:okH,phase:okF,lose:()=>true,bye:()=>true,
    skill:m=>okH(m)&&own(SKILL,m.id)&&(!AIMED.test(m.id)||okF(m)),
    item:m=>okH(m)&&own(STORY.items,m.id)&&int(m.at,0,1)&&int(m.n,0,BIG),
    flee:m=>okH(m)&&bool(m.ok),
    foe:m=>okF(m)&&int(m.m,-1,B.foes[m.f].moves.length-1)&&bool(m.r)&&int(m.v,0,11)&&int(m.at,0,1),
    win:m=>int(m.xp,0,BIG)&&int(m.gold,0,BIG)&&list(m.drops,40,d=>list(d,2,()=>true)&&own(STORY.items,d[0])&&int(d[1],1,99))&&list(m.segs,99,g=>list(g,4,v=>int(v,0,BIG))&&g[2]>0&&g[3]>0)&&m.segs.length>0&&okZ(m.z),
    hit:m=>okF(m)&&int(m.n,0,BIG)&&bool(m.c)&&bool(m.g),
    hurt:m=>okF(m)&&okH(m)&&int(m.n,0,BIG)&&bool(m.c)&&bool(m.g)&&int(m.rf,0,BIG),
    mend:m=>list(m.l,3,v=>list(v,4,n=>int(n,0,BIG))&&v.length===4&&v[1]<(v[0]?B.foes:B.all).length)
  };
  function okCmd(m){ // the partner's command, rebuilt from checked fields only
    const S=B.S,h=B.all[1],target=m.target,foe=int(target,0,B.foes.length-1)&&B.foes[target].hp>0;
    if(!B.asking||B.cmds[1]||m.r!==B.round||h.hp<=0)return null;
    if(m.act==='guard')return{act:'guard'};
    if(m.act==='attack')return foe?{act:'attack',target}:null;
    if(B.vigil)return null; // Rowan only strikes and holds
    if(m.act==='flee')return B.boss?null:{act:'flee'};
    if(m.act==='skill')return own(SKILL,m.skill)&&S.skills.includes(m.skill)&&h.mp>=STORY.skills[m.skill].mp&&(foe||!AIMED.test(m.skill))?{act:'skill',skill:m.skill,target}:null;
    if(m.act==='item')return own(STORY.items,m.item)&&own(S.items,m.item)&&S.items[m.item]>0&&int(target,0,1)&&helps(STORY.items[m.item],B.all[target])?{act:'item',item:m.item,target}:null;
    return null;
  }
  function net(m){
    if(!isObj(m)||!int(m.b,1,1e9))return;
    if(B&&B.party&&!B.guest){
      if(m.b!==B.bid)return;
      if(m.t==='pong'){if(m.k===B.pinged&&!B.ponged){B.ponged=true;B.rtt=Math.round(mix(B.rtt,clamp(B.time-m.k,0,600),.5));}}
      else if(m.t==='tm'){if(int(m.c,B.beat*10,B.beat*10+9)&&bool(m.g)&&!B.tms.has(m.c))B.tms.set(m.c,m.g);}
      else if(m.t==='cmd'){const c=okCmd(m);if(c)B.cmds[1]=c;}
      return;
    }
    if(B&&B.guest&&(m.b===B.bid||m.t==='hi'&&!B.over&&!B.live)){ // a newer hi replaces a leftover one that was waiting before start()
      if(m.t==='hi'){if(!B.live&&okS(m.s)&&okZ(m.z)){B.bid=m.b;B.inbox=[];adopt(m);}return;}
      B.live=true;
      if(m.t==='ping'){if(int(m.k,0,1e12))send({t:'pong',k:m.k});}
      else if(m.t==='rdy'){if(int(m.r,1,BIG))B.ready=m.r;}
      else if(m.t==='ev'&&own(OK,m.k)&&int(m.q,0,BIG)&&okS(m.s)&&OK[m.k](m)&&B.inbox.length<500)B.inbox.push(m);
      return;
    }
    // ahead of our start(): keep the newest battle's messages
    if(m.t==='hi')early=[m];else if(early.length&&m.b===early[0].b&&m.t!=='ping'&&early.length<500)early.push(m);
  }
  function leave(){
    early=[];if(!B||!B.party)return;
    if(B.guest){if(B.busy)B.quit=true;else close();return;}
    const[me,h]=B.all;B.party=null;h.gone=true;B.heroes=[me];burst(h.x,h.y-20,36,TIDE,{sp:50,up:40,g:-30,life:1100});
    if(B.over)return;
    for(const f of B.foes){if(B.vigil)continue;
      const scale=duoScale(f.id,B.hay)/(B.hay?HAY_HP:1);
      f.maxHp=Math.round(f.maxHp/scale);f.hp=Math.min(f.maxHp,Math.ceil(f.hp/scale));}
    if(me.hp<=0)lift(me);
    if(B.menu)closeMenu();
    say(h.name+' has gone. You fight on.');sfx('miss');
  }
  const lift=h=>{h.hp=Math.ceil(h.maxHp*.25);rest(h);};

  /* ---------- damage: `settle` decides, the rest shows ---------- */
  const roll=(atk,mult,def)=>{const crit=R()<.1;return{crit,n:Math.max(1,atk*mult-def)*rnd(.85,1.15)*(crit?1.6:1)};};
  const whole=n=>Math.max(1,Math.round(n));
  function wound(f,n,crit,cols,big){
    f.flash=130;f.kx=-(big?14:8);pose(f,'hurt',320);
    burst(f.x,f.y-f.h*.55,big?46:crit?34:20,cols,{sp:big?170:120,up:30});
    num(f.x,f.y-f.h-2,n,crit?EMBER:HONEY,crit||big?3:2);if(crit)num(f.x,f.y-f.h-22,'CRIT!',EMBER,1);
    B.stop=big?170:crit?140:85;shake(big?8:crit?5:3);if(big||crit)flash(.55);sfx(crit?'crit':'hit');
    if(f.hp<=0){f.charge=null;f.guard=false;if(!alive().length)finale(f);}
  }
  // the last blow of a fight: a burning still, then slow motion
  function finale(f){
    if(B.ended)return;B.ended=true;B.stop=260;B.slow=900;B.flash=0;if(!calm)B.still={ms:210,f};
    shake(9);sfx('crit');burst(f.x,f.y-f.h/2,70,FIRE,{sp:230,up:40,life:1300});
    fx(620,(c,p)=>{for(let i=0;i<18;i++){const a=i*TAU/18+.13,r=out(p)*190+hash(i,2)*30;for(let k=0;k<26*(1-p);k+=2)box(c,f.x+Math.cos(a)*(r+k),f.y-f.h/2+Math.sin(a)*(r+k)*.8,2,2,FIRE[i%4]);}});
  }
  const floor=f=>B.gone&&!B.lit&&f.id==='hollow'?1:0; // see lantern()
  function*strike(f,mult,good,cols,big,mul=1){
    const e=yield*settle('hit',()=>{
      if(B.vigil)return{f:f.i,n:0,c:false,g:good};
      const r=roll(gear('atk'),mult,f.def),n=whole(r.n*(good?TIMED:f.guard?.5:1)*mul*B.pow); // only a timed blow gets through a raised guard
      f.hp=Math.max(floor(f),f.hp-n);return{f:f.i,n,c:r.crit,g:good};
    });
    if(!e)return false;
    if(B.vigil){ // it cannot be hurt, only pushed back, which weakens its next blow
      f.push=Math.min(f.push,e.g?SHOVE[0]:SHOVE[1]);f.kx=e.g?-30:-14;pose(f,'hurt',320);burst(f.x+f.w/3,f.y-f.h/2,e.g?26:12,cols,{sp:90});
      num(f.x,f.y-f.h-10,e.g?'FAR BACK!':'BACK!',e.g?TEAL:HONEY,1);B.stop=e.g?110:60;shake(e.g?3:1);sfx('hit');return false;
    }
    const stung=f.guard&&!e.g;if(e.g)num(f.x,f.y-f.h-14,f.guard?'CRACKED!':'TIMED!',TEAL,1);
    if(f.guard)ring(f.x,f.y-f.h/2,[CREAM,'#b9a7d6'],26);if(e.g)f.guard=false;
    if(e.g&&!calm)B.punch={x:f.x,y:f.y-f.h/2,t:B.time};
    if(B.pow>1.3)burst(f.x,f.y-f.h/2,30,cols,{sp:150,up:60,life:700});
    wound(f,e.n,e.c,cols,big);return stung&&f.hp>0;
  }
  // `share` is this contact's part of a move whose swings are split
  function*smite(f,h,mult,good,cols,big,share=1){
    const e=yield*settle('hurt',()=>{
      if(h.ward>0)return{h:h.i,f:f.i,n:0,c:false,g:good,rf:0};
      const r=roll(f.atk,mult,gear('def'));let n=r.n*f.push*share*(h.guard?.5:1)*(good?big&&!h.guard?HEAVY:BLOCK:1),rf=0;
      if(h.mirror>0){h.mirror--;n*=.5;rf=whole(n);f.hp=Math.max(floor(f),f.hp-rf);}
      n=whole(n);h.hp=Math.max(0,h.hp-n);return{h:h.i,f:f.i,n,c:r.crit,g:good,rf};
    });
    if(!e)return 0;
    if(h.ward>0){h.ward--;num(h.x,h.y-52,'WARM',HONEY,1);ring(h.x,h.y-18,[CREAM,HONEY,EMBER],30);burst(h.x,h.y-20,16,STEEL,{sp:60,g:-20});sfx('guard');B.stop=60;return 0;}
    h.kx=h.guard?4:10;if(!h.guard)pose(h,'hurt',340);
    burst(h.x-4,h.y-20,big?40:18,cols,{sp:big?160:110,up:30});
    num(h.x,h.y-46,e.n,e.c?EMBER:'#ff9c8a',big||e.c?3:2);if(e.g){num(h.x,h.y-60,'BLOCKED!',TEAL,1);if(h===B.me)f.known=true;}
    B.stop=big?160:80;shake(big?(h.guard?5:9):e.c?6:3);flash(big?.5:.18,big?CREAM:RUST);sfx(h.guard?'guard':'hurt');
    if(h.guard)ring(h.x,h.y-18,[CREAM,HONEY],24);
    if(e.rf){
      sfx('mirror');const sx=h.x-20,sy=h.y-22;burst(sx,sy,22,TIDE,{sp:110});
      fx(240,(c,p)=>{for(let i=0;i<14;i++){const q=clamp(p*1.4-i*.03,0,1);box(c,mix(sx,f.x,q),mix(sy,f.y-f.h/2,q)+Math.sin(q*9+i)*3,3,2,TIDE[i%4]);}});
      wound(f,e.rf,false,TIDE);
    }
    if(h.hp<=0&&B.coop){sfx('lose');num(h.x,h.y-58,'DOWN!',PINK,1);}
    return e.n;
  }
  // `gives` lists [who, hp, mp]; amounts are capped at what is missing
  function*mend(gives,small){
    const e=yield*settle('mend',()=>({l:gives.map(([a,hp,mp])=>{
      hp=hp?Math.min(a.maxHp-a.hp,whole(hp*B.pow)):0;a.hp+=hp;mp=mp&&a.hp>0?Math.min(a.maxMp-a.mp,mp):0;if(mp)a.mp+=mp;return[a.moves?1:0,a.i,hp,mp];})}));
    for(const[foe,i,hp,mp]of e?e.l:[]){
      const a=(foe?B.foes:B.all)[i];
      if(hp){num(a.x,a.y-a.h-6,'+'+hp,MOSS);sfx('heal');}
      if(mp){if(small)num(a.x,a.y-46,'+'+mp+' MP',TEAL,1);else{num(a.x+20,a.y-40,'+'+mp,TEAL);sfx('heal');}}
    }
  }

  function*barbs(f,h){
    if(!TRICK[f.book]?.barbed)return;
    say(f.name+' snaps shut on '+(h===B.me?'you!':h.name+'!'),'Time the blow when it is guarding.');pose(f,'attack',300);yield 160;swipe(h,STEEL);yield*smite(f,h,.6,false,STEEL);yield 160;
  }

  /* ---------- hero actions ---------- */
  function*home(...hs){
    const from=hs.map(h=>h.x);hs.forEach(h=>{rest(h);h.flip=h.ghost=false;});B.dim=0;
    yield*tween(230,p=>hs.forEach((h,i)=>{h.x=mix(from[i],h.bx,out(p));h.y=h.by-Math.sin(p*Math.PI)*12;}));
    hs.forEach(h=>burst(h.bx,h.by,5,DUST,{sp:30,life:300}));
  }
  function dash(h,f,p,cols){ // p 0..1: crouch back, streak in, wind up; contact is p=1
    const tx=f.x+f.w/2+16;h.anim='attack';
    if(p<.22){h.x=h.bx+out(p/.22)*7;h.p=p*.6;}
    else if(p<.6){
      const q=inn((p-.22)/.38);h.x=mix(h.bx+7,tx,q);h.y=mix(h.by,f.y,q);h.p=.15;h.ghost=true;
      if(cols)burst(h.x+6,h.y-12,2,cols,{sp:26,h:12,g:-30,life:420});else if(R()<.4)burst(h.x+8,h.y,1,DUST,{sp:20,life:260});
    }else{h.x=tx;h.y=f.y;h.p=mix(.15,.55,inn((p-.6)/.4));h.ghost=false;}
  }
  const follow=(...hs)=>tween(170,p=>hs.forEach(h=>{h.p=mix(.55,1,p);}));
  const cross=(f,a,b)=>{fx(420,(c,q)=>crescent(c,f.x+6,f.y-f.h*.45,f.w*.75,-2.5,1.6,q,a,10));fx(520,(c,q)=>{if(q>.2)crescent(c,f.x-4,f.y-f.h*.5,f.w*.7,2.6,-1.5,(q-.2)/.8,b,9);});};
  const pillar=f=>fx(620,(c,q)=>{
    for(let k=0;k<3;k++)for(let i=-5;i<=5;i++){
      const l=(1-Math.abs(i)/7)*f.h*1.25*Math.sin(Math.min(1,q*1.5)*Math.PI*.75+.2)*(.7+.3*hash(i,B.time>>5))*(1-k*.25);
      if(l>0)box(c,f.x+i*(3-k*.6)-1,f.y-l,4-k,l,FIRE[3-k]);
    }
  });
  // Read the rank once. An effect can outlive its beat, even on a guest catching up.
  function flourish(id,a){
    const r=Math.round((B.pow-1)*5);if(!r)return;
    const x=a.x,y=a.y,h=a.h;
    const petal=(c,x,y,col)=>{
      box(c,x-1,y-4,3,9,col);box(c,x-4,y-1,9,3,col);box(c,x-1,y-1,3,3,HONEY);
    };
    fx(id==='rootmend'?1050:660,(c,q)=>{
      const u=out(Math.min(1,q*1.6)),pulse=Math.sin(q*Math.PI),turn=calm?0:q*3;
      c.save();c.globalAlpha=Math.min(1,(1-q)*4);
      if(id==='strike'){
        // Backcut, three parallel blades, then a six-pointed star.
        const n=[0,1,3,6][r],radius=h*.48+9;
        for(let i=0;i<n;i++){
          const w=r===3?i*TAU/6:2.2;
          crescent(c,x+(r===2?(i-1)*12:0),y-h*.47,radius,w-.7,w+1.6,clamp(q*1.35-i*.06,0,1),i%2?STEEL:TIDE,6);
        }
      }else if(id==='twin'){
        // Paired wings, a double helix, then a sunburst of alternating colours.
        for(const sign of [-1,1])for(let j=0;j<24;j++){
          const v=j/24,w=v*TAU+turn;
          const dx=r===1?u*(20+j):r===2?Math.sin(w)*32:(28+v*28)*Math.cos(j%6*1.047+turn);
          const dy=r===1?-j+9*Math.sin(v*9):r===2?32-v*72:(28+v*28)*Math.sin(j%6*1.047+turn)*sign;
          box(c,x+sign*dx,y-h*.5+dy,4,3,(sign<0?TIDE:FIRE)[j%3]);
        }
      }else if(id==='embercut'){
        // Twin jets, a wheel of fire, then a pair of broad flame wings.
        for(const sign of [-1,1])for(let j=0;j<32;j++){
          const v=j/32,w=v*3.14+turn;
          const dx=r===1?26+Math.sin(v*8+turn)*4:r===2?Math.cos(w)*40:15+v*42;
          const dy=r===1?-v*64*u:r===2?-h*.5+sign*Math.sin(w)*40:-16-u*(v*v*55+14*Math.sin(v*13));
          box(c,x+sign*dx,y+dy,4,5+(j%5),FIRE[j%3]);
        }
      }else if(id==='forgeblow'){
        // Hot iron spikes, falling anvils, then an erupting ridge.
        for(const sign of [-1,1])for(let j=0;j<r+1;j++){
          const dx=x+sign*(22+j*14),l=r===2?12:Math.round((r===3?54-j*10:21-j*7)*pulse);
          const dy=y-(r===2?80*(1-u):0);
          if(r===2){box(c,dx-7,dy-14,14,5,HONEY);box(c,dx-3,dy-9,6,6,RUST);box(c,dx-6,dy-3,12,3,EMBER);}
          else for(let k=0;k<l;k+=2)box(c,dx+sign*k*.25,dy-k,Math.ceil(10*(1-k/l)),2,k>l*.7?CREAM:j%2?RUST:EMBER);
        }
      }else if(id==='rootmend'){
        // A flower overhead, an arch of blooms, then a wreath with falling petals.
        const n=[0,1,5,10][r];
        for(let i=0;i<n;i++){
          const w=r===1?-1.57:r===2?i*.66-2.9:i*TAU/n;
          petal(c,x+Math.cos(w)*21*u,y-22+Math.sin(w)*22*u,i%2?'#ff9f9e':'#fff4ba');
          if(r===3)box(c,x-16+i*3,y-52+((q+i*.29)%1)*50,2,3,i%2?MOSS:'#ffcfda');
        }
      }else if(id==='tidemirror'){
        // Diamond pane, overlapping ripples, then a faceted ice shield.
        for(let j=0;j<r;j++){
          const dx=x-18-6*j;
          if(r===2)arc(c,dx,y-22,8*u,25*u,0,TAU,2,TIDE[j]);
          else for(let i=-24;i<=24;i++){
            const w=(r===1?1-Math.abs(i)/24:Math.min(1,(24-Math.abs(i))/8))*u*9;
            for(const sign of [-1,1])box(c,dx+sign*w,y-22+i,2,2,TIDE[j]);
          }
        }
      }
      c.restore();
    });
  }
  const SKILL={
    *embercut(h,f){ // fire trail, crossed burning cuts, flame pillar
      let cut=false;B.dim=.35;sfx('fire');h.anim='cast';
      yield*tween(360,p=>{h.p=p;gather(h.x-12,h.y-24,FIRE);});
      const[good]=yield*blow(480,f.x,f.y-f.h/2,p=>{dash(h,f,p,FIRE);if(p>.86&&!cut){cut=true;cross(f,FIRE,FIRE);}},h);
      flourish('embercut',f);const stung=yield*strike(f,1.9,good,FIRE);sfx('fire');pillar(f);
      yield*follow(h);if(stung)yield*barbs(f,h);burst(f.x,f.y-10,18,FIRE,{sp:40,up:50,g:-40,w:12,life:900});yield 200;yield*home(h);
    },
    *rootmend(h){ // roots braid up around the heroes and flower
      const hs=standing();h.anim='cast';sfx('root');
      const roots=(a,odd)=>(c,q)=>{
        for(let i=odd;i<7;i+=2){
          const l=(q<.75?out(q/.75):1-(q-.75)*4)*(26+hash(i,3)*16);
          for(let k=0;k<l;k++){
            const x=a.x-21+i*7+Math.sin(k*.16+i*1.7)*4,y=a.y+4-k;
            box(c,x,y,k<l*.5?3:2,1,k%5?'#6b4a34':'#94694a');if(k%8===5)box(c,x+(k%16>8?-4:2),y-1,4,2,LEAF[(k+i)%3]);
          }
          if(l>20)box(c,a.x-22+i*7+Math.sin(l*.16+i*1.7)*4,a.y+2-l,4,4,i%3?HONEY:'#f7a8b8');
        }
      };
      hs.forEach(a=>{fx(1250,roots(a,0),true);fx(1250,roots(a,1));});
      yield*tween(700,p=>{h.p=p;hs.forEach(a=>burst(a.x+Math.sin(p*18)*20,a.y-p*40,1,LEAF,{sp:12,g:-30,life:700}));});
      hs.forEach(a=>flourish('rootmend',a));hs.forEach(a=>ring(a.x,a.y,LEAF,46,600));yield*mend(hs.map(a=>[a,a.maxHp*.35,0]));flash(.25,'#d8e88a');
      hs.forEach(a=>burst(a.x,a.y-20,26,LEAF,{sp:60,g:-20,life:900}));yield*pause(550);rest(h);
    },
    *forgeblow(h,f){ // a molten hammer is hauled up, then falls
      const top=f.y-f.h-20,st={y:top,g:0};let on=true;B.dim=.6;sfx('surge');h.anim='cast';
      fx(5000,c=>{
        const x=f.x,y=st.y,g=st.g,w=44*g,hh=22*g;if(!on||g<.05)return;
        box(c,x-3,y-hh-20*g,6,24*g,PLUM);box(c,x-2,y-hh-19*g,4,22*g,'#8a5a3c');
        box(c,x-w/2-1,y-hh-1,w+2,hh+2,PLUM);box(c,x-w/2,y-hh,w,hh,RUST);box(c,x-w/2,y-hh,w,hh*.3,'#7a4256');
        box(c,x-w/2+2,y-hh*.55,w-4,hh*.45,EMBER);box(c,x-w/2+4,y-hh*.28,w-8,hh*.28,HONEY);
        for(let i=0;i<5;i++)box(c,x-w/2+4+hash(i,B.time/90|0)*(w-8),y-hh*hash(i,7),2,2,CREAM);
      });
      yield*tween(950,p=>{h.p=p;st.g=out(p);st.y=top-out(p)*8+Math.sin(p*30)*p;gather(f.x,st.y-11,FIRE);if(p>.5)shake(1);});
      const[good]=yield*blow(460,f.x,f.y-f.h/2,p=>{h.anim='attack';h.p=p*.55;st.y=p<.6?top-8-out(p/.6)*14:mix(top-22,f.y-f.h*.35,inn((p-.6)/.4));},h);
      flourish('forgeblow',f);yield*strike(f,3,good,FIRE,true);sfx('fire');ring(f.x,f.y,[CREAM,HONEY,EMBER],110,520);
      fx(1000,(c,q)=>{
        for(let i=0;i<8;i++){let x=f.x,y=f.y;const a=i*.8+.2;
          for(let k=0;k<12*Math.min(1,q*4);k++){x+=Math.cos(a)*4+hash(k,i)*2-1;y+=Math.sin(a)*1.5;box(c,x,y,3,1,q<.4?HONEY:q<.75?EMBER:RUST);}}
      },true);
      yield*follow(h);on=false;burst(f.x,f.y-14,40,FIRE,{sp:120,up:60,w:18,life:1000});yield*pause(420);yield*home(h);
    },
    *tidemirror(h){ // water climbs into a standing mirror before each hero
      const hs=standing();h.anim='cast';sfx('mirror');
      hs.forEach(a=>fx(760,(c,q)=>{
        for(let i=0;i<26;i++){const u=i/26,l=clamp(out(q)*1.5-u*.5,0,1),w=u*TAU+q*5;box(c,a.x-20+Math.cos(w)*mix(34,9,l),mix(a.y+3,a.y-22+Math.sin(w)*22,l),2,l<.5?1:3,TIDE[i%4]);}
      }));
      yield*tween(720,p=>{h.p=p;hs.forEach(a=>{if(R()<.5)burst(a.x-20,a.y,1,TIDE,{sp:40,up:50,w:14,life:500});});});
      hs.forEach(a=>{flourish('tidemirror',a);a.mirror=1+Math.round(B.pow*5-4);ring(a.x-20,a.y,TIDE,44,520);burst(a.x-20,a.y-22,24,TIDE,{sp:80});num(a.x,a.y-46,'MIRROR',TEAL,1);});flash(.25,'#9fe8dc');
      yield*pause(420);rest(h);
    }
  };

  /* ---------- foe turns ---------- */
  const STRIKE={name:'Strike',mult:1,kind:'hit'};
  // half-health phases: looks and move habits change, numbers do not
  const PHASE={
    thornmother:{tint:'128,34,66',a:.3,cols:LEAF,line:'Every thorn in the clearing turns to face you.',air:()=>mote(rnd(0,W+60),-4,-46,rnd(26,50),['#f7a8b8','#d8e88a',PINK],3600)},
    cinderwyrm:{tint:'214,78,30',a:.24,cols:FIRE,line:'The walls begin to glow. So does the floor.',air:()=>{mote(rnd(0,W),H-40,rnd(-10,10),rnd(-80,-40),FIRE,2600);mote(rnd(0,W),H-40,rnd(-6,6),rnd(-60,-30),FIRE,2600);}},
    drownedbell:{tint:'24,96,118',a:.34,cols:TIDE,line:'The water rises to listen.',air:()=>{for(let i=0;i<3;i++)mote(rnd(0,W+40),-4,-40,rnd(260,340),TIDE,700);}},
    king:{tint:'96,88,104',a:.38,cols:['#fff6e6','#cfc3cc','#8d7f92'],line:'His crown splits, and ash comes down like snow.',air:()=>mote(rnd(0,W+30),-4,-14,rnd(22,40),['#e8dfe0','#b9adb8','#8d7f92'],5200)},
    stagmaw:{tint:'72,30,14',a:.34,cols:['#ffd9a0',EMBER,RUST],line:'Its jaw opens a second time, further back.',air:()=>mote(rnd(0,W+60),-4,-60,rnd(30,64),[RUST,EMBER,'#8a3f2a'],3400)},
    hollow:{tint:'16,6,24',a:.56,cols:GLOOM,line:'One by one, the lights forget how to shine.',air:f=>{const a=R()*TAU;mote(f.x+Math.cos(a)*190,f.y-40+Math.sin(a)*110,-Math.cos(a)*120,-Math.sin(a)*70,GLOOM,1500);}}
  };
  const mote=(x,y,vx,vy,cols,life)=>{if(B.parts.length<420)B.parts.push({x,y,vx,vy,g:0,life,age:0,c:cols[R()*cols.length|0],s:R()<.4?2:1});};
  function choose(f){
    const hurt=alive().some(a=>a.hp<a.maxHp*.75),late=f.phase===2;
    let ms=f.moves.filter(m=>!(m.kind==='heal'&&!hurt)&&!(m.kind===f.last&&CALM.test(m.kind)));
    if(late&&!f.opened&&f.last!=='surge'){f.opened=true;const s=f.moves.find(m=>m.kind==='surge');if(s)return s;}
    if(late){const fresh=ms.filter(m=>m.kind!==f.last);if(fresh.length)ms=fresh;}
    if(!ms.length)return STRIKE;
    let r=R()*ms.reduce((n,m)=>n+m.weight,0);
    return ms.find(m=>(r-=m.weight)<0)||ms[0];
  }
  function*foeTurn(f,at){
    const live=standing(),any=()=>at??live[R()*live.length|0].i,m=f.charge;
    if(f.still>0)return yield*beat({k:'idle',f:f.i});
    if(m)return yield*beat({k:'foe',f:f.i,m:f.moves.indexOf(m),r:true,v:R()*12|0,at:live.some(h=>h.i===f.aim)?f.aim:any()});
    const next=choose(f);f.last=next.kind;
    yield*beat({k:'foe',f:f.i,m:f.moves.indexOf(next),r:false,v:R()*12|0,at:any()});
  }
  /* What a foe does with its swings. Each kind lists variants (the host picks one), each variant lists swings: ms or {ms,hold,look,fake}.
     A move keeps its full strength however many swings carry it. `late` replaces entries after a boss's half-health phase.
     hold: hangs before it lands. fake: a broken ring, let it pass. tick: the ring drops in jumps. rise: the ring opens outward.
     fog: the ring fades before contact. slow: a long, slow ring. late: it shows only at the last moment. */
  const held=(ms,hold,look)=>({ms,hold,look}),as=(look,ms)=>({ms,look}),FEINT={ms:560,fake:true};
  const PLAIN={hit:[[620]],drain:[[620]],fire:[[820]],multi:[[620,330,330]],surge:[[760]]};
  const TRICK={
    slime:{tell:'It hangs at the top of its hop. Wait for the drop.',hit:[[held(620,380)]]},
    wolf:{tell:'Each bite comes quicker than the last.',hit:[[500]],multi:[[580,390,250]]},
    sporecap:{tell:'Spores swallow the ring. Keep the beat in your head.',hit:[[as('fog',700)]],drain:[[as('fog',700)]]},
    thornling:{tell:'Quick, quick, and then a slow one.',multi:[[560,270,680]]},
    bat:{tell:'A broken ring is a feint. Let it pass.',hit:[[FEINT,540],[620]],drain:[[FEINT,580]]},
    golem:{tell:'Slower than you think. Then slower than that.',hit:[[as('slow',1300)]]},
    emberling:{tell:'Two sparks circle it, so two will fly.',fire:[[820,360]]},
    wisp:{tell:'It goes dark, and is only bright again as it strikes.',hit:[[as('late',900)]],drain:[[as('late',900)]]},
    crab:{tell:'Leave its shut shell alone, or time your blow.',barbed:true},
    frostling:{tell:'The ring drops in jumps: three ticks, then the blow.',hit:[[as('tick',780)]],multi:[[as('tick',780),330,330]]},
    guard:{tell:'Count the stamps. One stamp, one feint.',stamp:true,hit:[[620],[FEINT,560],[FEINT,FEINT,540]]},
    wraith:{tell:'Its ring opens outward. Meet it at the edge.',hit:[[as('rise',720)]],drain:[[as('rise',720)]]},
    thornmother:{tell:'She leans back and hangs there. Wait for the swing.',hit:[[held(640,420)],[640]],multi:[[620,360,360]],drain:[[700]],surge:[[held(760,300)]],
      late:{tell:'Now she feints. Let a broken ring pass.',hit:[[FEINT,held(560,420)],[620,300]],multi:[[600,300,640,300,300]],surge:[[held(760,620)]]}},
    cinderwyrm:{tell:'It holds its breath before the fire.',hit:[[620],[held(640,300)]],fire:[[held(860,480)]],multi:[[600,430,280]],
      late:{tell:'Its claws come in pairs, and the second is quicker.',hit:[[620,270],[FEINT,540,270]],fire:[[820,360,560],[held(820,480),360]],multi:[[560,420,320,FEINT,320]],surge:[[held(760,420)]]}},
    drownedbell:{tell:'Count the tolls: three, and then it lands.',hit:[[as('tick',780)]],multi:[[as('tick',780),560,560]],drain:[[as('rise',760)]],
      late:{tell:'Some swings of the bell are silent. Let those pass.',hit:[[as('tick',780),300],[FEINT,as('tick',780)]],multi:[[560,560,FEINT,560,300]],drain:[[FEINT,as('rise',700)]],surge:[[held(760,560,'tick')]]}},
    king:{tell:'He taught his captain how to feint.',hit:[[FEINT,560],[held(620,380)],[620]],fire:[[as('fog',860)]],multi:[[600,330,held(480,420)]],
      late:{tell:'He strikes again before the first blow has settled.',hit:[[FEINT,540,280],[held(620,420),280],[560,FEINT,500]],fire:[[as('fog',820),as('fog',420)]],multi:[[560,280,280,held(480,460),270]],surge:[[FEINT,held(720,300)]]}},
    hollow:{tell:'It has eaten every trick you ever learned.',hit:[[as('late',900)],[as('rise',700)],[FEINT,540]],drain:[[as('rise',720)],[as('fog',700)]],multi:[[600,360,360],[600,270,660]],surge:[[held(760,360)]],
      late:{tell:'It does not remember which trick was whose.',hit:[[FEINT,as('late',760),300],[held(620,420),as('rise',520)],[as('tick',780),290]],drain:[[FEINT,as('rise',660)],[as('fog',680),FEINT,as('late',700)]],multi:[[560,420,310,250],[600,290,FEINT,540,290]],surge:[[FEINT,held(720,440)]]}}
  };
  Object.assign(TRICK,{
    scarecrow:{tell:'It sways in the wind: in, out, and then in.',hit:[[held(660,460,'sway')]]},
    glassback:{tell:'It shows you two rings. Trust the bright one.',hit:[[as('glass',760)]],multi:[[as('glass',700),360,360]]},
    moth:{tell:'The ring flits about with it. Watch its size, not its place.',hit:[[as('flit',820)]],drain:[[as('flit',820)]],multi:[[as('flit',760),380,300]]},
    stagmaw:{tell:'It paws the ground, draws back, and only then comes.',hit:[[held(660,480,'sway')],[640]],multi:[[600,300,held(520,380)]],drain:[[as('slow',1100)]],fire:[[held(820,420)]],surge:[[held(760,440)]],
      late:{tell:'Now it runs past you first. Let it go by.',hit:[[FEINT,held(620,420,'sway')],[600,FEINT,520]],multi:[[560,300,FEINT,520,300]],drain:[[FEINT,as('slow',1100)]],surge:[[FEINT,held(720,460)]]}},
    night0:{tell:'It is too shy to come straight in. Wait for it.',hit:[[held(700,520)]]},
    night1:{tell:'It wants to be sure of you. It reaches three times.',hit:[[held(700,420)],[640]],multi:[[620,420,420]]},
    night2:{tell:'It has learned to pretend. A broken ring is only a thought.',hit:[[FEINT,560],[held(640,380)]],multi:[[600,300,560]]},
    night3:{tell:'It opens its arms. Meet the ring at the edge.',hit:[[as('rise',700)],[FEINT,held(560,380)]],multi:[[600,360,280,280]],surge:[[held(760,380)]]},
    night4:{tell:'You have forgotten which way it comes.',hit:[[as('late',860)],[FEINT,as('rise',620)],[620,280]],multi:[[560,300,FEINT,540,280]],surge:[[held(760,560)]]}
  });
  // the Hollow while it is still small: used until, and wherever, STORY.foes.small_hollow says nothing else
  const DARK={name:'The dark',atk:32,def:0,spd:1,xp:0,gold:0,drop:[],intro:'It comes up to the edge of the light, and stops, and looks at you.',moves:[
    {name:'Lean',kind:'hit',mult:1,weight:3,text:'It leans in, to be near the light.'},{name:'Reach',kind:'multi',mult:.5,weight:2,text:'It reaches for you, with all the hands it has.'},
    {name:'Wonder',kind:'hit',mult:1.15,weight:2,text:'It wonders what you are made of.'},{name:'Longing',kind:'surge',mult:2,weight:2,text:'It holds very still. It wants so much to come in.'},{name:'Hunger',kind:'multi',mult:.6,weight:2,text:'It is trying to be gentle. It does not know how.'}]};
  const plans=(id,kind,late)=>{const k=TRICK[id]||{};return late&&k.late?.[kind]||k[kind]||PLAIN[kind]||PLAIN.hit;};
  // one swing of a melee move: in from wherever the foe stands, or a hop in place when it is already there
  function*lunge(f,h,s,cols,trail){
    const x0=f.x,y0=f.y,tx=h.x-f.w/2-14,near=Math.abs(tx-x0)<30,reach=s.fake?.62:1,dark=s.look==='late';
    const[g]=yield*blow(s,h.x,h.y-20,(p,hung)=>{
      const q=clamp((p-.35)/.65,0,1)*reach;f.anim='attack';f.p=p*.55*reach;f.fade=dark&&p<.78?.13:1;
      if(near)f.x=tx-Math.sin(p*Math.PI)*16;else{f.x=p<.35?x0-out(p/.35)*9:mix(x0-9,tx,inn(q));f.y=mix(y0,h.y,q)-Math.sin(q*Math.PI)*12;}
      if(hung)f.kx=Math.sin(B.time/16)*2;
      if(s.look==='fog'&&p>.35)burst(h.x+rnd(-26,20),h.y-rnd(4,40),2,['#b9a98f','#8d9a70','#d9cfa8'],{sp:14,g:-6,life:520});
      if((trail||dark)&&q)burst(f.x,f.y-f.h/2,2,cols,{sp:26,h:f.h/3,g:-20});
    },h);
    f.fade=1;return g;
  }
  // one thrown flame; the others still to come circle the thrower
  function*spit(f,h,s,left){
    let q=0,bx=0,by=0,fly=true;sfx('fire');const sx=f.x+f.w*.4,sy=f.y-f.h*.6,wind=typeof s==='number'&&s<500?.1:.35;
    fx(6000,c=>{if(!fly)return;
      for(let i=1;i<left;i++){const a=B.time/140+i*2.6;box(c,f.x+Math.cos(a)*f.w*.7,sy+Math.sin(a)*9,5,5,EMBER);box(c,f.x+Math.cos(a)*f.w*.7+1,sy+Math.sin(a)*9+1,3,3,HONEY);}
      if(!q)return;const k=(B.time>>6)%2;box(c,bx-6,by-4,12,8,RUST);box(c,bx-4-k,by-5,8+k,10,EMBER);box(c,bx-3,by-3,6+k,6,HONEY);box(c,bx-1,by-2,4,3,CREAM);});
    const[g]=yield*blow(s,h.x,h.y-20,(p,hung)=>{
      f.anim='attack';f.p=Math.min(1,p*1.5);if(s.look==='fog'&&p>.3)burst(h.x+rnd(-26,20),h.y-rnd(4,40),2,['#b9adb8','#8d7f92','#e8dfe0'],{sp:14,g:-6,life:520});
      if(p<wind||hung)gather(q?bx:sx,q?by:sy,FIRE);if(p<wind)return;
      q=(p-wind)/(1-wind);bx=mix(sx,h.x-4,q);by=mix(sy,h.y-20,q)-Math.sin(q*Math.PI)*22;burst(bx,by,2,FIRE,{sp:24,g:-30,life:380});
    },h);
    fly=false;rest(f);return g;
  }
  function*retreat(f){
    const x=f.x,y=f.y,a=f.anim==='attack';B.aim=null;
    yield*tween(280,p=>{f.x=mix(x,f.bx,out(p));f.y=mix(y,f.by,out(p));if(a&&f.hp>0)f.p=mix(.55,1,p);});if(a)rest(f);
    yield*settled();
  }
  const swipe=(h,cols,n=0)=>fx(280,(c,q)=>{for(let i=-1;i<2;i++)crescent(c,h.x-2+i*5,h.y-20,17,n%2?2.4:-2.2,n%2?-1.2:1.4,q,cols,4);});

  const GIVEN={still:'% stops to listen, and loses its turn.',heal:'You feel almost like yourself again.',ward:'The next five blows cannot touch you.',burst:'% flinches from the light.',blaze:'% does not know what to do with that.'};
  // holds a line on screen long enough to read; a press can only shorten the end of it
  function*read(s,each){const ms=1500+s.length*48;B.ok=false;for(let t=0;t<ms&&!(B.ok&&t>ms*.6);t+=B.dt){if(t<ms*.6)B.ok=false;each();yield 0;}}
  function*up(h){yield*mend([[h,Math.ceil(h.maxHp/2)-h.hp,0]]);rest(h);h.fall=0;B.dim=0;sfx('spark');ring(h.x,h.y,FIRE,50,600);burst(h.x,h.y-10,36,FIRE,{sp:60,up:60,g:-20,life:1100});yield*pause(700);}
  // light alone cannot finish it: the last blow is the player's
  function*scorch(f,part){const e=yield*settle('hit',()=>{const n=Math.min(f.hp-1,Math.round(f.maxHp*part));f.hp-=n;return{f:f.i,n,c:false,g:false};});if(e&&e.n&&f.hp>0)wound(f,e.n,false,FIRE,true);}

  /* ---------- beats: each plays the same on both sides ---------- */
  const PLAY={
    *round(e){
      B.all.forEach(h=>{h.guard=false;});if(!B.guest)return;
      if(B.vigil)B.vigil.until=e.u;
      B.round=e.r;let sent=false;const me=B.me;
      for(let t=0;!B.inbox.length;t+=B.dt){
        if(!sent&&!B.menu&&me.hp>0)command(c=>{sent=true;send({t:'cmd',r:B.round,...c});});
        status(t,sent,B.ready===B.round);yield 0;
      }
      if(B.menu)closeMenu();say('');
    },
    *attack(e){
      const h=B.all[e.h],f=B.foes[e.f];let cut=false;say(B.vigil?you(h,'push','pushes')+' it back from the light.':you(h,'dart','darts')+' in at '+f.name+'!');
      const[good]=yield*blow(520,f.x,f.y-f.h/2,p=>{
        dash(h,f,p);
        if(p>.88&&!cut){cut=true;sfx('open');fx(300,(c,q)=>crescent(c,f.x+8,f.y-f.h*.45,f.w*.62,-2.3,1.9,q,h.sea?TIDE:STEEL,7));}
      },h);
      flourish('strike',f);const stung=yield*strike(f,1,good,STEEL);yield*follow(h);if(stung)yield*barbs(f,h);yield*home(h);
    },
    *aid(e){ // co-op: Tobin belongs to neither player and picks his own moments
      const h=B.hay,f=B.foes[e.f];let cut=false;say(h.name+' goes in low at '+f.name+'!');
      yield*tween(480,p=>{dash(h,f,p);if(p>.88&&!cut){cut=true;sfx('open');fx(300,(c,q)=>crescent(c,f.x+8,f.y-f.h*.45,f.w*.62,-2.3,1.9,q,STEEL,7));}});
      yield*strike(f,.6,true,STEEL);yield*follow(h);yield*home(h);
    },
    *twin(e){ // two lanterns become one flame: one hero streaks in, the other vaults over, and the cuts cross
      const f=B.foes[e.f],[a,b]=B.all,mx=a.bx-24,my=a.by-40;let cut=false;
      say('Twin Flame!',B.ai?b.name+' goes high. Press E as the ring closes!':'Both of you: press E as the ring closes!');B.dim=.55;sfx('spark');a.anim=b.anim='cast';
      fx(560,(c,q)=>{for(let i=0;i<40;i++){const w=i*.32+q*9,r=(1-q)*26*(.4+i/60);box(c,mx+Math.cos(w)*r,my+Math.sin(w)*r*.8,2,2,(i%2?FIRE:TIDE)[i%4]);}});
      yield*tween(460,p=>{a.p=b.p=p;gather(mx,my,FIRE);gather(mx,my,TIDE);});flash(.3,HONEY);ring(mx,a.by,[CREAM,HONEY,TEAL],60);sfx('fire');
      const g=yield*blow(640,f.x,f.y-f.h/2,p=>{
        dash(a,f,p,FIRE);const q=inn(clamp((p-.22)/.5,0,1));b.anim='attack';b.p=p<.72?.15:mix(.15,.55,(p-.72)/.28);
        b.x=mix(b.bx,f.x-f.w/2-14,q);b.y=mix(b.by,f.y,q)-Math.sin(q*Math.PI)*58;b.flip=q>.55;b.ghost=q>0&&q<1;if(b.ghost)burst(b.x,b.y-14,2,TIDE,{sp:26,h:10,g:-20,life:460});
        if(p>.86&&!cut){cut=true;cross(f,FIRE,TIDE);}
      },a,b);
      flourish('twin',f);yield*strike(f,1,g[0],FIRE,false,1.25);yield 110;
      if(f.hp>0)yield*strike(f,1,g[1],TIDE,true,1.25);
      sfx('fire');pillar(f);fx(700,(c,q)=>{for(let i=0;i<34;i++){const u=i/34,l=clamp(q*2-u*.6,0,1)*(1-q);if(l>0)for(const s of[0,Math.PI])box(c,f.x+Math.cos(u*13+q*8+s)*f.w*.55,f.y-u*f.h*1.5,3,3,(s?TIDE:FIRE)[i%4]);}});
      ring(f.x,f.y,[CREAM,HONEY,TEAL],100,560);yield*follow(a,b);yield 200;yield*home(a,b);
    },
    *skill(e){const h=B.all[e.h];say(STORY.skills[e.id].name+'!');yield*SKILL[e.id](h,B.foes[e.f]);},
    *guard(e){
      const h=B.all[e.h];h.guard=true;say(h===B.me?'You raise your guard and steady your breath.':h.name+' raises a guard.');sfx('guard');
      ring(h.x,h.y,[CREAM,HONEY],28);burst(h.x-10,h.y-20,12,STEEL,{sp:50,g:0});yield*mend([[h,0,2]],true);yield*pause(420);
    },
    *item(e){
      const h=B.all[e.h],a=B.all[e.at],it=STORY.items[e.id],down=a.hp<=0,S=B.S;
      if(B.guest){if(e.n)S.items[e.id]=e.n;else delete S.items[e.id];}
      say(you(h,'use ','uses ')+it.name+(a===h?'.':a===B.me?' on you.':' on '+a.name+'.'));h.anim='item';sfx('open');yield*tween(380,p=>{h.p=p*.6;});
      if(a!==h){fx(320,(c,q)=>{for(let i=0;i<5;i++){const u=clamp(q*1.3-i*.06,0,1);box(c,mix(h.x,a.x,u),mix(h.y-30,a.y-20,u)-Math.sin(u*Math.PI)*22,3-i*.4,3-i*.4,LEAF[i%3]);}});yield 260;}
      if(it.heal&&a.hp<a.maxHp)ring(a.x,a.y,LEAF,down?60:34,down?700:420);
      yield*mend([[a,it.heal,it.mp]]);
      if(down&&a.hp>0){rest(a);sfx('spark');num(a.x,a.y-60,'UP AGAIN!',TEAL,1);burst(a.x,a.y-10,40,FIRE,{sp:60,up:70,g:-20,life:1100});}
      burst(a.x,a.y-22,24,it.heal?LEAF:TIDE,{sp:46,g:-30,life:800});yield*tween(420,p=>{h.p=.6+p*.4;});rest(h);
    },
    *flee(e){
      const h=B.all[e.h],hs=e.ok?[...B.heroes]:[h];if(e.ok)B.over='flee';
      say(h===B.me?'You turn and run...':h.name+' turns to run...');sfx('step');hs.forEach(a=>{a.flip=a.ghost=true;});
      yield*tween(e.ok?520:300,p=>hs.forEach(a=>{a.x=a.bx+p*(e.ok?100:26);a.y=a.by-Math.abs(Math.sin(p*16))*4;if(R()<.6)burst(a.x-6,a.y,1,DUST,{sp:26,life:320});}));
      hs.forEach(a=>{a.ghost=false;});sfx('miss');
      if(e.ok){say('You got away safely!');yield*pause(350);return'flee';}
      h.flip=false;say('They cut you off!');num(h.x-8,h.y-46,'BLOCKED',RUST,1);yield*home(h);yield*pause(300);
    },
    *phase(e){
      const f=B.foes[e.f],m=PHASE[f.id]||{tint:'150,40,90',a:.25,cols:GLOOM,line:f.name+' is not finished.',air:()=>{}};
      f.phase=2;track();f.known=false;B.dim=.4;say(m.line);sfx('surge');
      yield*tween(720,p=>{f.kx=Math.sin(p*60)*3*p;f.flash=(p*14|0)%3?0:40;gather(f.x,f.y-f.h/2,m.cols);if(p>.4)shake(2);});
      B.mood={...m,f,on:0};B.dim=0;f.flash=160;B.stop=160;flash(.6,m.cols[0]);shake(8);sfx('roar');burst(f.x,f.y-f.h/2,70,m.cols,{sp:190,life:1200});
      ring(f.x,f.y,m.cols,150,800);yield 180;ring(f.x,f.y,m.cols,110,700);yield*pause(850);
    },
    *foe(e){
      const f=B.foes[e.f],h=B.all[e.at],m=f.moves[e.m]||STRIKE,note=h!==B.me?'At '+h.name+'!':'';f.guard=B.flinch=false;
      const late=f.phase===2,all=plans(f.book,m.kind,late),plan=all[e.v%all.length],hits=plan.filter(s=>!s.fake).length,trick=TRICK[f.book]||{},hint=f.known||!own(late&&trick.late||trick,m.kind)&&!trick.barbed?'':late&&trick.late?trick.late.tell:trick.tell||'';
      if(e.r){
        f.charge=null;say(B.vigil?'It cannot help itself.':f.name+' unleashes '+m.name+'!',note||(h.guard?'':'Brace!'));sfx(B.vigil?'surge':'roar');B.dim=.45;B.aim={h,cols:GLOOM};
        for(const s of plan){const g=yield*lunge(f,h,s,GLOOM,true);if(s.fake)continue;swipe(h,GLOOM);yield*smite(f,h,m.mult,g,GLOOM,true,1/hits);sfx('surge');ring(h.x,h.y,GLOOM,90,520);}
        yield 200;B.dim=0;yield*retreat(f);return;
      }
      const line=m.text||f.name+' uses '+m.name+'!';say(line);
      if(m.kind==='surge'){f.charge=m;f.aim=h.i;sfx('surge');ring(f.x,f.y,GLOOM,50,600);shake(2);say(line,(B.vigil?'It is gathering itself':f.name+' is charging a surge')+(note?' at '+h.name+'!':'. Guard before it strikes!'));yield*pause(1300);return;}
      if(m.kind==='guard'){f.guard=true;sfx('guard');ring(f.x,f.y,[CREAM,'#b9a7d6'],40);num(f.x,f.y-f.h-4,'GUARD','#b9a7d6',1);if(trick.barbed)say(line,hint);yield*pause(trick.barbed?900:650);return;}
      if(m.kind==='heal'){
        const a=alive().sort((p,q)=>p.hp/p.maxHp-q.hp/q.maxHp)[0]||f;pose(f,'attack',500);yield 260;
        ring(a.x,a.y,LEAF,40);burst(a.x,a.y-a.h/2,22,LEAF,{sp:40,g:-40,w:a.w/3,life:800});yield*mend([[a,f.atk*(m.mult||1.5),0]]);yield*pause(650);return;
      }
      if(note||hint)say(line,note||hint);
      const drain=m.kind==='drain',cols=drain?GLOOM:m.kind==='fire'?FIRE:[CREAM,'#ffb0a0',RUST],cue={multi:'X'+hits+'!',fire:'FIRE!',drain:'DRAIN!'}[m.kind];
      B.aim={h,cols};if(cue)num(f.x,f.y-f.h-12,cue,cols[1],1);
      if(trick.stamp)for(const s of plan)if(s.fake){sfx('step');shake(2);burst(f.x+12,f.y,10,DUST,{sp:50,life:360});yield*tween(230,p=>{f.y=f.by-Math.sin(p*Math.PI)*7;});}
      // the swings share the move's strength; a multi's mult is per hit of three, whatever the number of swings
      const share=(m.kind==='multi'?3:1)/hits;
      for(let i=0,k=0;i<plan.length&&h.hp>0&&f.hp>0&&!h.gone;i++){
        const s=plan[i],g=yield*(m.kind==='fire'&&!s.fake?spit(f,h,s,hits-k):lunge(f,h,s,cols,drain));if(s.fake)continue;
        if(m.kind!=='fire')swipe(h,cols,k);k++;const d=yield*smite(f,h,m.mult,g,cols,false,share);
        if(drain&&f.hp>0){
          fx(520,(c,q)=>{for(let k=0;k<12;k++){const u=clamp(q*1.5-k*.04,0,1);if(u<1)box(c,mix(h.x,f.x,u),mix(h.y-20,f.y-f.h/2,u)+Math.sin(u*8+k)*9,2,2,GLOOM[k%3]);}});
          yield 300;if(f.hp<f.maxHp)yield*mend([[f,d/2,0]]);
        }
        yield 90;
      }
      yield*retreat(f);
    },
    *lose(){
      const hs=B.heroes;B.over='lose';hs.forEach(h=>{h.guard=false;h.mirror=0;});AUDIO.music(null);sfx('lose');put(ui.help,'');B.dim=.7;
      say(hs.length>1?'Both lanterns gutter out...':'Your lantern gutters out...');
      yield*tween(900,p=>hs.forEach(h=>{h.anim='down';h.dur=0;h.p=p;if(R()<.3)burst(h.x,h.y-8,1,FIRE,{sp:16,g:-26,life:1100});}));
      yield*pause(1100);return'lose';
    },
    *win(g){
      if(B.guest)adopt(g);
      const hs=B.heroes,me=B.me;B.over='win';hs.forEach(h=>{rest(h);h.guard=false;h.mirror=0;h.anim='win';});AUDIO.music(null);sfx('win');say('');put(ui.help,'The dusk eases, a little.');
      yield*tween(500,p=>hs.forEach(h=>{h.p=p;if(R()<.5)burst(h.x+rnd(-20,20),h.y-44,1,h.sea?TIDE:FIRE,{sp:40,g:70,life:900});}));
      const p=el(ui.res,'div','bt-p bt-res');el(p,'div','bt-title','Victory');
      const row=el(p,'div','bt-row'),lv=el(row,'span');el(row,'span','bt-r','+'+g.xp+' XP');
      const bar=el(el(p,'div','bt-bar xp'),'i'),loot=el(p,'div','bt-loot');
      const got=(id,s)=>{const l=el(loot,'span','bt-l');icon(l,id);el(l,'span','',s);};
      got('coin','+'+g.gold);for(const[id,n]of g.drops)got(id,STORY.items[id].name+(n>1?' x'+n:''));
      const up=el(p,'div','bt-up'),next=el(p,'div','bt-next'),fill=q=>{bar.style.width=(clamp(q,0,1)*100).toFixed(1)+'%';};
      const bye=()=>B.guest&&B.inbox.some(e=>e.k==='bye');B.ok=false;
      for(let i=0;i<g.segs.length;i++){
        const[a,b,n,l]=g.segs[i],k=i+1;put(lv,'Level '+l);
        for(let e=0;e<620&&!B.ok&&!bye();e+=B.dt){fill(mix(a,b,out(e/620))/n);yield 0;}
        fill(b/n);if(k===g.segs.length)break;
        sfx('level');flash(.5,HONEY);shake(2);
        for(const h of hs){ring(h.x,h.y,[CREAM,HONEY,EMBER],60,600);burst(h.x,h.y-20,40,STEEL,{sp:110,up:50,life:900});}num(me.x,me.y-56,'LEVEL UP!',HONEY,1);
        put(up,'Level '+(l+1)+'!  HP +'+k*10+'  MP +'+k*4+'  Attack +'+k*2+'  Defence +'+k);if(!B.ok)yield 380;
      }
      put(next,'Press E');next.className='bt-next go';B.ok=false;
      // with a partner the panel closes by itself in the end, so nobody is left waiting
      for(let t=0;!B.ok&&!bye()&&!(B.party&&t>9000);t+=B.dt){if(R()<.06)burst(rnd(me.x-30,me.x+30),me.y-50,1,FIRE,{sp:16,g:30,life:1200});yield 0;}
      sfx('sel');return'win';
    },
    *bye(){},
    *idle(e){const f=B.foes[e.f];f.still--;f.charge=null;say(B.vigil?'It is still listening.':f.name+' has stopped to listen.');for(let i=0;i<3;i++){burst(f.x+rnd(-20,20),f.y-f.h,2,STEEL,{sp:14,g:-30,life:900});yield 260;}yield*pause(500);},
    // One memory goes. Quiet first, then the line, long enough to read, then what it was worth.
    *burn(e){
      const h=B.all[0],m=STORY.memories[e.id],f=B.foes[0],V=B.vigil,at=left().indexOf(e.id);
      AUDIO.music(null);put(ui.help,'');B.aim=null;B.dim=.82;sfx('spark');say(m.name);if(!e.up)h.anim='cast';
      yield*tween(1000,p=>{if(!e.up)h.p=p;if(R()<.5)burst(h.x-6,h.y-26,1,FIRE,{sp:10,g:-46,life:1500});});
      sfx('fire');say(m.line);yield*read(m.line,()=>{if(R()<.35)burst(h.x+rnd(-8,4),h.y-rnd(14,34),1,FIRE,{sp:8,g:-40,life:1900});});
      if(at>=0)left().splice(at,1);say('');yield 500;B.dim=0;AUDIO.music(track());
      if(e.up){yield*up(h);return;}
      flash(.8,CREAM);shake(4);ring(h.x,h.y,FIRE,220,900);burst(h.x,h.y-20,70,FIRE,{sp:200,g:-10,life:1300});f.push=SHOVE[0];f.kx=-40;
      if(m.kind==='still'){f.still=2;f.charge=null;sfx('mirror');say('It has stopped. It is listening for the rest.');}
      else if(m.kind==='heal'){say('For a moment you are not hungry, or tired, or cold.');yield*mend(standing().map(a=>[a,a.maxHp,0]));}
      else if(m.kind==='ward'){standing().forEach(a=>{a.ward=5;});sfx('guard');say('You are too warm for it to touch, for five blows at least.');}
      else if(m.kind==='burst'){V.until=Math.max(0,V.until-2);sfx('win');say('Somewhere above you, the night gets shorter.');}
      else{V.until=0;sfx('roar');say('The whole of the dark goes back, all at once, and stays there.');}
      yield*pause(2000);rest(h);
    },
    *kneel(){const h=B.all[0];B.aim=null;h.guard=false;sfx('lose');B.dim=.6;say(h===B.me?'Your knees go. The lamp is still lit.':h.name+' is on one knee, looking for something to burn.');yield*tween(900,()=>{if(R()<.3)burst(h.x-10,h.y-12,1,FIRE,{sp:12,g:-30,life:1100});});},
    *rise(e){
      const h=B.all[e.h];B.aim=null;
      if(h.i){say(you(h,'get','gets')+' up again.','That is how you are remembered.'.replace('you are',h===B.me?'you are':'he is'));yield 500;}
      else{sfx('lose');B.dim=.7;say('');yield 1200;B.vigil.blank=true;say('There is nothing left to burn.','You get up anyway.');yield*pause(2200);B.dim=0;}
      yield*up(h);
    },
    *morning(){
      const f=B.foes[0],x=f.x;B.over='win';B.aim=null;B.heroes.forEach(h=>{h.guard=false;h.ward=0;});say('It goes back down. Slowly, as if it minds.');sfx('step');
      yield*tween(1900,p=>{f.x=x-p*90;f.fade=1-p;B.dim=0;if(R()<.4)burst(rnd(W*.5,W),rnd(20,120),1,STEEL,{sp:8,g:-6,life:1600});});
      f.fade=0;yield*pause(700);return'win';
    },
    *answer(e){ // Aldric, behind you, giving back what he kept
      const f=B.foes[e.f],m=STORY.memories[e.id],hs=standing(),line=m.answer||m.line;let on=true;put(ui.help,'');B.dim=.55;sfx('spark');
      fx(20000,c=>{if(!on)return;halo(c,W+8,120,120,.09);},true); // lamplight from the right
      yield 350;say(line,GIVEN[m.kind].replace('%',f.name));yield*read(line,()=>{if(R()<.5)mote(W+4,rnd(90,150),rnd(-90,-40),rnd(-12,4),STEEL,2400);});
      on=false;B.dim=0;flash(.5,HONEY);
      if(m.kind==='still'){f.still=1;f.charge=null;sfx('mirror');ring(f.x,f.y,STEEL,70,600);}
      else if(m.kind==='heal')yield*mend(hs.map(a=>[a,a.maxHp*.5,Math.round(a.maxMp*.25)]));
      else if(m.kind==='ward'){hs.forEach(a=>{a.ward=5;ring(a.x,a.y,STEEL,40,500);});sfx('guard');}
      else yield*scorch(f,m.kind==='burst'?.1:.15);
      yield*pause(700);
    },
    *lantern(e){ // the one time he answers. His place in the line is empty; the light in it is not.
      const f=B.foes[e.f],a=B.all[0],down=a.hp<=0,[bx,by]=B.all[1]?BACK:HOME[1],[call,line]=STORY.lantern||["'Go on, then,' says somebody just behind you. 'On three.'","'Three,' says Tobin, who never once in his life counted to it."];
      const b=B.ghost={i:1,name:'Tobin',art:'',light:true,bx,by,x:bx,y:by,anim:'idle',p:0,kx:0,trail:[],fall:0,mirror:0,ward:0,hp:1};
      AUDIO.music(null);put(ui.help,'');B.aim=null;B.dim=.85;say('');b.hide=true;yield 1300;
      let on=true;fx(30000,c=>{if(on&&b.hide){const k=2+(B.time>>7)%2;box(c,bx-k,by-20-k,k*2,k*2,HONEY);box(c,bx-1,by-21,2,2,CREAM);}});sfx('spark');yield 900;
      say(call);yield*read(call,()=>{if(R()<.3)burst(bx,by-20,1,STEEL,{sp:8,g:-24,life:1400});});
      on=b.hide=false;ring(bx,by,FIRE,40,700);yield*mend([[a,Math.max(0,Math.ceil(a.maxHp*.5)-a.hp),0]]);if(down)rest(a);
      say('Twin Flame!',line);yield*read(line,()=>{});AUDIO.music(track());sfx('fire');B.dim=.55;let cut=false;
      yield*tween(700,p=>{
        dash(a,f,p,FIRE);const q=inn(clamp((p-.22)/.5,0,1));b.anim='attack';b.p=p<.72?.15:mix(.15,.55,(p-.72)/.28);b.x=mix(bx,f.x-f.w/2-14,q);b.y=mix(by,f.y,q)-Math.sin(q*Math.PI)*58;b.flip=q>.55;
        burst(b.x,b.y-14,2,STEEL,{sp:26,h:10,g:-20,life:700});if(p>.86&&!cut){cut=true;cross(f,FIRE,STEEL);}
      });
      yield*strike(f,1.5,true,FIRE,false,1.25);yield 110;if(f.hp>0)yield*strike(f,1.5,true,STEEL,true,1.25);
      sfx('fire');pillar(f);ring(f.x,f.y,[CREAM,HONEY,EMBER],100,560);yield*follow(a,b);yield 300;B.ghost=null;burst(b.x,b.y-18,60,STEEL,{sp:40,g:-46,life:2200});yield*home(a);
      say('');yield 900;yield*settled();
    }
  };

  /* ---------- the fight ---------- */
  function*fight(){
    sfx(B.vigil?'step':B.boss?'roar':'surge');yield 180;
    yield*tween(780,p=>{B.iris=inn(p)*300;const q=out(p);[...B.heroes,...B.hay?[B.hay]:[]].forEach(h=>{h.x=mix(h.bx+70,h.bx,q);});B.foes.forEach((f,i)=>{f.x=mix(f.bx-90-i*20,f.bx,q);});});
    B.iris=null;const f0=B.foes[0];say(f0.intro);
    if(B.vigil)sfx('step');else if(B.boss){shake(4);ring(f0.x,f0.y,GLOOM,80,700);sfx('roar');}
    yield*pause(B.boss?2200:1300);
    if(B.guest)return yield*exit(yield*replay());
    let r;while(!(r=yield*round()));
    if(r==='win'&&!B.vigil){yield*beat({k:'win',...reward()});emit({k:'bye'});}
    else if(r==='lose')yield*beat({k:'lose'});
    return yield*exit(r);
  }
  function*exit(r){ui.res.replaceChildren();yield*tween(B.guest?420:620,p=>{B.iris=mix(300,-8,p);});yield 60;return r;}
  function*round(){
    B.round++;B.cmds=[null,null];B.asking=true;yield*beat({k:'round',r:B.round,u:B.vigil?Math.max(0,B.vigil.until):0});if(B.ai)B.plan=friend();
    for(let t=0;;t+=B.dt){
      const wait=standing().filter(h=>!B.cmds[h.i]&&!(B.ai&&h.i));
      if(B.party&&t>=SILENCE)wait.splice(0).forEach(h=>{B.cmds[h.i]={act:'guard'};});
      if(!wait.length)break;
      if(!B.menu&&wait.includes(B.me))command(c=>{B.cmds[0]=c;send({t:'rdy',r:B.round});});
      if(B.party)status(t,B.cmds[0],B.cmds[1]);
      yield 0;
    }
    B.asking=false;if(B.menu)closeMenu();if(B.party)say('');
    if(B.ai)B.cmds[1]=B.plan||{act:'attack',target:B.cmds[0]?.target??alive().sort((p,q)=>p.hp-q.hp)[0].i};
    const[a,b]=B.cmds,hs=standing();
    if(!B.vigil&&hs.length>1&&a.act==='attack'&&b.act==='attack'&&a.target===b.target)yield*beat({k:'twin',f:a.target});
    else for(const h of hs){
      if(h.gone||h.hp<=0||!alive().length)continue;
      if(yield*act(h,B.cmds[h.i]))return'flee';
      yield*settled();
    }
    yield*settled();if(B.hay&&alive().length&&B.round%2===0){yield*beat({k:'aid',f:alive().sort((p,q)=>p.hp-q.hp)[0].i});yield*settled();}
    if(!alive().length)return'win';if(B.vigil)return yield*hold();
    if(!standing().length&&!(yield*lantern(true)))return'lose';
    yield*phases();yield*answers();yield*lantern();if(!alive().length)return'win';yield 160;
    for(const f of alive().sort((p,q)=>q.spd-p.spd)){
      yield*foeTurn(f);
      if(!standing().length&&!(yield*lantern(true)))return'lose';
      yield 140;
    }
    if(!alive().length)return'win';
    yield*phases();yield*answers();yield*lantern();
    if(!alive().length)return'win';
  }
  // The Vigil's half of a round: the dark comes once for each keeper, and nobody ever loses.
  function*hold(){
    const V=B.vigil,f=B.foes[0];
    if(V.until>0){
      for(const h of standing()){
        const waiting=f.charge;yield 160;yield*foeTurn(f,h.i);
        for(const a of B.heroes)if(a.hp<=0)yield*stand(a);
        if(f.charge&&!waiting)break; // it has only just begun to gather itself
      }
      V.until--;
    }
    f.push=1;if(V.until>0)return;
    yield*beat({k:'morning'});return'win';
  }
  // Aldric pays for getting up with a memory of the player's choice; Rowan, as he remembers him, just gets up.
  function*stand(h){
    if(h.i||!left().length)return yield*beat({k:'rise',h:h.i});
    yield*beat({k:'kneel'});let id='';
    while(!id){if(!B.menu)recall(null,c=>{id=c.id;});yield 0;}
    say('');yield*beat({k:'burn',id,up:true});
  }
  // The last fight: what Aldric kept answers at fixed points of the Hollow's health, once each.
  const ANSWER_AT=[.85,.7,.55,.4,.25];
  function*answers(){
    const f=alive().find(a=>a.id==='hollow'),ids=Object.keys(STORY.memories||{});if(!f)return;
    const id=ids.find((k,i)=>B.S.flags?.['kept_'+k]&&!B.answered[k]&&f.hp<=f.maxHp*ANSWER_AT[i]);
    if(id){B.answered[id]=true;yield*beat({k:'answer',f:f.i,id});}
  }
  // Tobin's lantern, once: when the player falls, or is close to it, or to strike the last blow together: until it has answered, the Hollow keeps 1 HP.
  function*lantern(fallen){
    const f=alive().find(a=>a.id==='hollow'),me=B.all[0];
    if(!f||!B.gone||B.lit||!(fallen||me.hp<me.maxHp*.3||f.hp<=1))return false;
    B.lit=true;yield*beat({k:'lantern',f:f.i});return true;
  }
  function*phases(){for(const f of alive())if(f.boss&&f.phase===1&&f.hp<=f.maxHp/2)yield*beat({k:'phase',f:f.i});}
  // Tobin decides first, so the menu can promise Twin Flame: null means he will join whatever the player attacks.
  function friend(){
    const h=B.all[1],items=B.S.items;if(h.hp<=0)return null;
    if(B.foes.some(f=>f.charge&&f.aim===1))return{act:'guard'};
    const low=B.all.filter(a=>a.hp<a.maxHp*.3).sort((a,b)=>a.hp-b.hp)[0];
    if(low&&items.salve>0&&B.round>=B.salved+3){B.salved=B.round;return{act:'item',item:'salve',target:low.i};}
    return null;
  }
  // The board can change between choosing and acting: a fallen target is swapped, a used-up item becomes Guard.
  function*act(h,c){
    const S=B.S,f=B.foes[c.target]&&B.foes[c.target].hp>0?c.target:alive()[0].i;
    if(c.act==='attack')return yield*beat({k:'attack',h:h.i,f});
    if(c.act==='burn')return yield*beat({k:'burn',id:c.id,up:false});
    if(c.act==='skill'){h.mp-=STORY.skills[c.skill].mp;return yield*beat({k:'skill',h:h.i,id:c.skill,f});}
    if(c.act==='flee'){const ok=R()<.6+.2*B.tries++;if(ok)B.heroes.forEach(a=>{if(a.hp<=0)lift(a);});return yield*beat({k:'flee',h:h.i,ok});}
    if(c.act==='item'&&S.items[c.item]>0){
      const n=--S.items[c.item],a=B.all[c.target];if(!n)delete S.items[c.item];
      return yield*beat({k:'item',h:h.i,id:c.item,at:a&&!a.gone?a.i:h.i,n});
    }
    return yield*beat({k:'guard',h:h.i});
  }
  function reward(){ // applied to S at once; the panel only replays it
    const S=B.S,g={xp:0,gold:0,drops:[],segs:[]},got={};B.heroes.forEach(h=>{if(h.hp<=0)lift(h);});
    for(const f of B.foes){g.xp+=f.xp;g.gold+=f.gold;for(const[id,ch]of f.drop||[])if(R()<ch)got[id]=(got[id]||0)+1;}
    S.gold+=g.gold;for(const id in got){S.items[id]=(S.items[id]||0)+got[id];g.drops.push([id,got[id]]);}
    let from=S.xp;S.xp+=g.xp;
    for(let n;S.xp>=(n=need(S.lvl));from=0){g.segs.push([from,n,n,S.lvl]);S.xp-=n;S.lvl++;S.maxHp+=10;S.maxMp+=4;S.atk+=2;S.def+=1;B.heroes.forEach(h=>{h.hp+=10;h.mp+=4;});}
    g.segs.push([from,S.xp,need(S.lvl),S.lvl]);return{...g,z:sheet()};
  }

  /* ---------- commands and DOM ---------- */
  // n(v): css length of v game pixels
  const n=v=>`calc(var(--u)*${v})`,LINE=`text-shadow:${n(1)} ${n(1)} ${PLUM},${n(-1)} ${n(1)} ${PLUM},${n(1)} ${n(-1)} ${PLUM},${n(-1)} ${n(-1)} ${PLUM}`;
  const CSS=`
.bt{position:absolute;inset:0;overflow:hidden;pointer-events:auto;user-select:none;-webkit-user-select:none;font-size:${n(10)};line-height:1;text-align:left;color:#fbeecb;transition:opacity .25s}
.bt.hid{opacity:0;pointer-events:none}
.bt *{box-sizing:border-box}
.bt-p{background:#33203a;box-shadow:0 ${n(-1)} #d9973f,0 ${n(1)} #a9662f,${n(1)} 0 #d9973f,${n(-1)} 0 #d9973f,0 ${n(2)} ${PLUM},0 ${n(-2)} ${PLUM},${n(2)} 0 ${PLUM},${n(-2)} 0 ${PLUM}}
.bt-msg{position:absolute;left:50%;top:${n(6)};transform:translateX(-50%);width:max-content;max-width:${n(340)};padding:${n(2)} ${n(8)};text-align:center}
.bt-warn{color:#ffb35c}
.bt-cmd{position:absolute;left:${n(5)};bottom:${n(5)};width:${n(250)};height:${n(45)};padding:${n(2)}}
.bt-cmd.idle{height:${n(14)}}
.bt-help{display:flex;justify-content:space-between;height:${n(10)};padding:0 ${n(3)};font-size:${n(9)};line-height:${n(9)};color:#e2c79a;white-space:nowrap}
.bt-help span{overflow:hidden;text-overflow:ellipsis}
.bt-opts{display:grid;gap:${n(1)};height:${n(31)};overflow-y:auto;align-content:start;scrollbar-width:thin;scrollbar-color:#d9973f ${PLUM}}
.bt button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer}
.bt .bt-b{display:flex;align-items:center;gap:${n(2)};height:${n(15)};padding:0 ${n(3)} 0 ${n(1)};background:#452c4c;overflow:hidden;white-space:nowrap}
.bt .main .bt-b{flex-direction:column;justify-content:center;gap:0;height:${n(31)};padding:0}
/* six entries, and the memories, in slightly smaller type */
.bt .six .bt-b,.bt .mem .bt-b{font-size:${n(9)}}
.bt .mem .bt-b{padding:0 ${n(4)}}
.bt .bt-b.on{background:${HONEY};color:${PLUM};box-shadow:inset 0 ${n(-1)} #c8803a,inset 0 ${n(1)} #ffe39a}
.bt .bt-b.off{opacity:.45;cursor:default}
.bt .bt-b.hint:not(.on){box-shadow:inset 0 0 0 ${n(1)} ${EMBER};animation:bt-pulse .7s steps(2) infinite}
.bt-n{margin-left:auto;font-variant-numeric:tabular-nums}
.bt .bt-back{color:${HONEY};text-decoration:underline;margin-left:${n(6)}}
.bt canvas{width:${n(16)};height:${n(16)};image-rendering:pixelated;flex:none}
.bt-stat{position:absolute;right:${n(5)};bottom:${n(5)};width:${n(116)};height:${n(45)};padding:${n(4)} ${n(5)};display:flex;flex-direction:column;justify-content:space-between}
.bt-row{display:flex;justify-content:space-between;gap:${n(4)};white-space:nowrap}
.bt-state{color:#8fe0d4}
.bt-g{display:grid;grid-template-columns:${n(13)} 1fr ${n(38)};align-items:center;font-size:${n(9)};font-variant-numeric:tabular-nums}
.bt-g b{color:${HONEY};font-weight:400}.bt-g span{text-align:right}
.bt-bar{height:${n(5)};background:#1f1224;box-shadow:0 0 0 ${n(1)} #1f1224}
.bt-bar i{display:block;height:100%;width:0;background:linear-gradient(#ffb58a 25%,#d8583f 25%)}
.bt-bar.mp i{background:linear-gradient(#b8f0e4 25%,#3fa39c 25%)}
.bt-bar.xp i{background:linear-gradient(${CREAM} 25%,${HONEY} 25%)}
.bt-stat.low .hp i{animation:bt-pulse .5s steps(2) infinite}
.bt .bt-t{position:absolute;display:flex;justify-content:center;line-height:1;white-space:nowrap;color:transparent}
.bt .bt-t.on{color:#ffe39a;z-index:2;${LINE}}
.bt-res{position:absolute;left:${n(34)};top:${n(34)};width:${n(200)};padding:${n(7)} ${n(10)};animation:bt-in .3s steps(6)}
.bt-title{font-size:${n(18)};color:${HONEY};margin-bottom:${n(3)}}
.bt-r{color:#ffe39a}
.bt-res .bt-bar{margin:${n(3)} ${n(1)} ${n(5)}}
.bt-loot{display:flex;flex-wrap:wrap;gap:${n(2)} ${n(8)}}
.bt-l{display:flex;align-items:center;gap:${n(2)}}
.bt-up{color:#ffb35c;font-size:${n(9)};margin-top:${n(4)}}
.bt-next{min-height:${n(9)};text-align:right;color:#e2c79a}
.bt-next.go{animation:bt-pulse 1s steps(2) infinite}
@keyframes bt-pulse{50%{filter:brightness(1.6)}}
@keyframes bt-in{from{transform:translateY(${n(12)});opacity:0}}
@media (prefers-reduced-motion:reduce){.bt *{animation:none!important}}`;
  // All text goes through textContent, so nothing is ever parsed as HTML.
  function el(p,tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;p.appendChild(e);return e;}
  const SIGN={
    guard:['.########.','#hhhhhhhh#','#hrrrrrrh#','#hrrccrrh#','#hrccccrh#','#hrrccrrh#','.#hrrrrh#.','..#hrrh#..','...#hh#...','....##....'],
    lamp:['...####...','...#..#...','..######..','..#hhhh#..','..#hcch#..','..#hcch#..','..#hhhh#..','..######..','.########.'],
    flee:['....##....','....#h#...','.####hh#..','.#hhhhhh#.','.#hhhhhhh#','.#hhhhhc#.','.####hc#..','....#c#...','....##....']};
  function icon(p,id){
    const c=canvas(16,16),g=c.getContext('2d');p.appendChild(c);
    if(SIGN[id])SIGN[id].forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')box(g,x+3,y+3,1,1,{'#':PLUM,h:HONEY,r:RUST,c:CREAM}[k]);}));
    else ARTC.icon(g,id,0,0);
  }
  const put=(e,s)=>{if(e.textContent!==s)e.textContent=s;};
  function say(s,warn=''){put(ui.txt,s=blank(s));put(ui.warn,warn=blank(warn));ui.msg.style.display=s||warn?'':'none';}
  function build(){
    const root=document.getElementById('battleUI');
    if(!document.getElementById('bt-css')){const s=document.createElement('style');s.id='bt-css';s.textContent=CSS;document.head.appendChild(s);}
    root.replaceChildren();root.style.display='block';
    const r=el(root,'div','bt hid');ui={root,r};
    // keep focus on the page so Enter is not also a native button click; a press anywhere is OK for timing
    r.onmousedown=e=>{e.preventDefault();if(B&&B.tm)press();};
    r.onclick=()=>{if(B&&!B.menu)B.ok=true;};
    ui.msg=el(r,'div','bt-p bt-msg');ui.msg.setAttribute('aria-live','polite');ui.txt=el(ui.msg,'div');ui.warn=el(ui.msg,'div','bt-warn');
    ui.aim=el(r,'div');
    const c=ui.cmd=el(r,'div'),top=el(c,'div','bt-help');ui.help=el(top,'span');
    ui.back=el(top,'button','bt-back','Back');ui.back.tabIndex=-1;ui.back.onclick=e=>{e.stopPropagation();key('back');};ui.opts=el(c,'div','bt-opts');
    ui.stat=el(r,'div','bt-p bt-stat');const row=el(ui.stat,'div','bt-row');ui.lv=el(row,'span');ui.state=el(row,'span','bt-state');
    const gauge=(name,k)=>{const q=el(ui.stat,'div','bt-g'),b=el(q,'b','',name);const i=el(el(q,'div','bt-bar '+k),'i');return[i,el(q,'span'),b,q];};
    ui.hp=gauge('HP','hp');ui.mp=gauge('MP','mp');if(B.vigil)ui.mp[3].style.display='none';ui.res=el(r,'div');say('');closeMenu();
  }
  function hud(){
    const S=B.S,me=B.me,near=(a,b)=>Math.abs(b-a)<.5?b:mix(a,b,.16);B.sh=near(B.sh,me.hp);B.sm=near(B.sm,me.mp);
    const mate=B.heroes.find(h=>h!==me),mood=me.ward?'Warm x'+me.ward:me.mirror?'Mirror x'+me.mirror:me.guard?'Guarding':'';
    put(ui.lv,B.vigil?blank(me.name):(mate||B.missed?'':me.name+'  ')+'Lv '+S.lvl);put(ui.state,mate?mood||(mate.hp>0?blank(mate.name)+' '+mate.hp+'/'+S.maxHp:blank(mate.name)+' down'):mood||(B.missed?'Tobin --':''));
    [[ui.hp,B.sh,S.maxHp],[ui.mp,B.sm,S.maxMp]].forEach(([g,v,max])=>{put(g[1],Math.round(v)+'/'+max);g[0].style.width=clamp(v/(max||1)*100,0,100).toFixed(1)+'%';});
    if(B.vigil&&B.vigil.blank){put(ui.hp[2],'');put(ui.hp[1],'');}
    ui.stat.className='bt-p bt-stat'+(me.hp<S.maxHp*.3?' low':'');
    ui.r.className='bt'+(B.iris===null?'':' hid');
  }
  function closeMenu(){B.menu=null;ui.cmd.className='bt-p bt-cmd idle';ui.opts.replaceChildren();ui.aim.replaceChildren();ui.back.style.display='none';put(ui.help,'Press E once, as the ring closes. Too early is a miss.');}
  function open(m){
    closeMenu();B.menu=m;m.i=m.i||0;ui.cmd.className='bt-p bt-cmd'+(m.opts[0].at?' idle':'');ui.back.style.display=m.back?'':'none';
    ui.opts.className='bt-opts'+(m.main?' main':'')+(m.mem?' mem':'')+(m.cols>5?' six':'');ui.opts.style.gridTemplateColumns=`repeat(${m.cols},1fr)`;
    m.els=m.opts.map((o,i)=>{
      const f=o.at,b=el(f?ui.aim:ui.opts,'button');b.tabIndex=-1;
      if(f){b.textContent=o.label;Object.assign(b.style,{left:n(f.bx-f.w/2),top:n(f.by-f.h-20),width:n(f.w),height:n(f.h+26)});}
      else{if(o.icon)icon(b,o.icon);el(b,'span','',o.label);if(o.n)el(b,'span','bt-n',o.n);}
      b.onmousemove=e=>{if((e.movementX||e.movementY)&&B&&B.menu===m&&m.i!==i){m.i=i;mark();}};
      b.onclick=e=>{e.stopPropagation();if(B&&B.menu===m){m.i=i;mark();key('ok');}};
      return b;
    });
    mark();
  }
  function mark(){
    const m=B.menu,cur=m.opts[m.i];
    m.els.forEach((b,i)=>{const o=m.opts[i];b.className=(o.at?'bt-t':'bt-b')+(i===m.i?' on':'')+(o.off?' off':'')+(o.hint?' hint':'');});
    put(ui.help,cur.help);if(!cur.at)m.els[m.i].scrollIntoView({block:'nearest'});
  }
  function press(){
    const t=B.tm;if(!t.mine||t.res||t.age<t.slack)return;const good=!t.fake&&t.left<=GOOD;t.res=good?'good':'early';
    if(t.fake)B.flinch=true;else if(B.guest){t.sent=true;send({t:'tm',c:t.id,g:good});}
    if(good){sfx('coin');burst(t.x,t.y,14,[CREAM,TEAL],{sp:80,g:0,life:300});}
    else{sfx('miss');num(t.x,t.y-34,t.fake?'FEINT!':'EARLY','#b9a7d6',1);}
  }
  function key(k){
    if(!B)return;const m=B.menu;
    if(!m){if(k==='ok'){if(B.tm)press();else B.ok=true;}return;}
    if(k==='back'){if(m.back){sfx('sel');m.back();}return;}
    if(k==='ok'){const o=m.opts[m.i];if(o.off)sfx('miss');else{sfx('sel');o.go();}return;}
    const len=m.opts.length,d={left:-1,right:1,up:-m.cols,down:m.cols}[k];if(!d)return;
    const i=Math.abs(d)===1?(m.i+d+len)%len:m.i+d;if(i<0||i>=len||i===m.i)return;
    m.i=i;sfx('sel');mark();
  }
  // Opens the command menu; done() gets {act,skill?,item?,target?} with target an index into the foes, or the heroes for an item.
  function command(done){
    const S=B.S,me=B.me,go=c=>{closeMenu();say('');done(c);};
    const aim=(back,c)=>{
      const a=alive().sort((p,q)=>p.x-q.x);if(a.length===1)return go({...c,target:a[0].i});
      open({cols:1,back,i:a.length-1,opts:a.map(f=>({at:f,label:f.name,help:'Choose a target.',go:()=>go({...c,target:f.i})}))});
    };
    const give=(back,id)=>{
      const hs=B.heroes,t=STORY.items[id],c={act:'item',item:id};if(hs.length===1)return go({...c,target:me.i});
      const i=hs.findIndex(h=>h.hp<=0);
      open({cols:1,back,i:i<0?me.i:i,opts:hs.map(h=>({at:h,label:h===me?'You':h.name,off:!helps(t,h),help:'Who is it for?',go:()=>go({...c,target:h.i})}))});
    };
    const surge=B.foes.some(f=>f.charge),skills=S.skills.filter(id=>own(SKILL,id));
    const usable=Object.keys(S.items).filter(id=>{const t=STORY.items[id];return S.items[id]>0&&t&&(t.heal||t.mp);});
    const skill=()=>open({cols:2,back:main,opts:skills.map(id=>{
      const s=STORY.skills[id],c={act:'skill',skill:id};return{icon:id,label:s.name,n:s.mp+' MP',off:me.mp<s.mp,help:'Rank '+(1+(S.up?.[id]|0))+'  '+(id==='tidemirror'?'Reflect half of the next '+(2+(S.up?.[id]|0))+' hits.':id==='rootmend'?'Heal '+(35+7*(S.up?.[id]|0))+'% for everyone standing.':s.desc),go:()=>AIMED.test(id)?aim(skill,c):go(c)};})});
    const item=()=>open({cols:2,back:main,opts:usable.map(id=>{
      const t=STORY.items[id];return{icon:id,label:t.name,n:'x'+S.items[id],off:!B.heroes.some(h=>helps(t,h)),help:t.desc,go:()=>give(item,id)};})});
    const mate=B.ai&&B.all[1].hp>0?B.all[1].name:'',busy=B.plan;
    const main=()=>{
      if(B.vigil){
        const opts=[{label:'Strike',icon:'lamp',help:'Push it back, and its next blow is weaker. Time it.',go:()=>go({act:'attack',target:0})},
          {label:'Hold',icon:'guard',hint:surge,help:surge?'It is coming in. Hold now!':'Hold the lamp up, and halve what comes.',go:()=>go({act:'guard'})}];
        if(!me.i)opts.push({label:'Remember',icon:'embercut',off:!left().length,help:left().length?'Burn a memory. It is very strong. You do not get it back.':'',go:()=>recall(main,go)});
        return open({main:true,cols:opts.length,i:B.cursor,opts:opts.map((o,i)=>({...o,go:()=>{B.cursor=i;o.go();}}))});
      }
      const opts=[
        mate&&!busy?{label:'Twin Flame',icon:'embercut',help:mate+' will join you. Time it for extra damage.',go:()=>aim(main,{act:'attack'})}
        :{label:'Attack',icon:S.weapon,help:mate?mate+(busy.act==='guard'?' is bracing for the surge.':' is busy with the salve.'):B.heroes.length>1&&B.party?'Both attack one target for a Twin Flame.':'A quick cut. Time it for extra damage.',go:()=>aim(main,{act:'attack'})},
        {label:'Skill',icon:'embercut',off:!skills.length,help:'Spend MP on a lantern art.',go:skill},
        {label:'Guard',icon:'guard',hint:surge,help:surge?'A surge is coming. Guard now!':'Halve damage this round and recover 2 MP.',go:()=>go({act:'guard'})},
        {label:'Item',icon:'salve',off:!usable.length,help:usable.length?'Use something from your bag.':'Nothing useful in your bag.',go:item},
        {label:'Flee',icon:'flee',off:B.boss,help:B.boss?'There is no running from this.':'Try to slip away.',go:()=>go({act:'flee'})}];
      if(B.missed)opts.unshift({label:'Twin Flame',icon:'embercut',off:true,help:'It takes two.'});
      open({main:true,cols:opts.length,i:B.cursor,opts:opts.map((o,i)=>({...o,go:()=>{B.cursor=i;o.go();}}))});
    };
    say(...danger());main();
  }
  // Aldric's five memories. A burned one keeps its place in the list, empty.
  function recall(back,done){
    const all=Object.entries(STORY.memories||{}),has=id=>left().includes(id);if(!back)say('You need something to stand up with.','Choose what to burn.');
    open({cols:3,mem:true,back,i:Math.max(0,all.findIndex(([id])=>has(id))),opts:all.map(([id,m])=>has(id)?{label:m.name,help:back?'Burn this, and it is gone for good.':'Burn this to stand up again.',go:()=>{closeMenu();done({act:'burn',id});}}:{label:'',off:true,help:''})});
  }
  const danger=()=>{const f=alive().find(a=>a.charge);return f?[(B.vigil?'It is about to come in':f.name+' is about to surge')+(B.heroes.length>1?f.aim===B.me.i?' at you!':' at '+B.all[f.aim].name+'!':'!'),'Guard to halve the blow.']:['',''];};
  // the co-op banner while commands are being chosen; t is ms since the round opened
  function status(t,chosen,mate){
    const left=Math.ceil((SILENCE-t)/1000),tick=left<=10?'Guarding in '+Math.max(0,left):'';
    const mateName=B.all.find(h=>h!==B.me).name;
    if(B.me.hp<=0)return say('You are down. '+(B.vigil?'You will be up again.':'An item can bring you back.'),'Waiting for '+mateName+'... '+tick);
    if(chosen)return say('Waiting for '+mateName+'...',tick);
    const[a,b]=danger();say(a,[b,mate&&mateName+' is ready.',tick].filter(Boolean).join('  '));
  }

  /* ---------- simulation and drawing ---------- */
  function sim(dt){
    const s=dt/1000;
    for(const p of B.parts){p.age+=dt;p.vy+=p.g*s;p.x+=p.vx*s;p.y+=p.vy*s;}
    for(const e of B.fx)e.age+=dt;
    for(const q of B.nums){q.age+=dt;q.x+=q.vx*s;q.vz+=q.g*s;q.z+=q.vz*s;if(q.k>1&&q.z>0){q.z=0;q.vz*=-.45;}}
    B.parts=B.parts.filter(p=>p.age<p.life);B.fx=B.fx.filter(e=>e.age<e.ms);B.nums=B.nums.filter(q=>q.age<950);
    B.flash=Math.max(0,B.flash-s*3.2);B.dimv+=(B.dim-B.dimv)*Math.min(1,s*7);
    for(const a of[...B.all,...B.foes]){a.kx*=Math.pow(.004,s);if(a.dur){a.p+=dt/a.dur;if(a.p>=1)rest(a);}}
    for(const f of B.foes){
      f.flash=Math.max(0,f.flash-dt);f.shown+=(f.hp-f.shown)*Math.min(1,s*5);
      if(f.hp<=0&&f.die<1){f.die=Math.min(1,f.die+dt/(f.boss?1500:750));if(R()<.7)burst(f.x,f.y-f.h*f.die,f.boss?4:2,FIRE,{sp:18,up:16,g:-34,w:f.w/2.4,life:900});}
      if(f.charge){if(R()<.5)gather(f.x,f.y-f.h/2,GLOOM);if(R()<.5)burst(f.x,f.y,1,GLOOM,{sp:6,up:60,g:-30,w:f.w/2,life:650});}
    }
    for(const h of B.heroes){h.trail.unshift([h.x,h.y]);h.trail.length=Math.min(h.trail.length,9);h.fall=(B.coop||B.vigil||B.missed)&&h.hp<=0?Math.min(1,h.fall+dt/800):0;}
    if(B.mood){B.mood.on=Math.min(1,B.mood.on+s*1.5);if(B.mood.f.hp<=0)B.mood=null;else if(R()<.6)B.mood.air(B.mood.f);}
  }
  function step(dt){
    const b=B;B.time+=dt;B.shake=B.shake<.4?0:B.shake*Math.pow(.02,dt/1000);
    if(B.party&&!B.guest&&B.time-B.pinged>=2000){B.pinged=Math.round(B.time);B.ponged=false;send({t:'ping',k:B.pinged});if(B!==b)return;}
    if(B.still&&(B.still.ms-=dt)<=0)B.still=null;
    if(B.stop>0){B.stop-=dt;return;}
    if(B.slow>0){B.slow-=dt;dt*=.4;}
    B.dt=dt;sim(dt);
    if((B.wait-=dt)<=0){
      b.busy=true;const r=b.run.next();b.busy=false;
      if(b.quit)return close();
      if(r.done)return finish(r.value);
      b.wait=r.value;
    }
    hud();
  }
  function update(dt){
    if(!B)return;const b=B,lag=B.guest?B.inbox.filter(e=>own(PLAY,e.k)).length:0;
    for(let i=0;i<(lag>1?Math.min(lag,6):1)&&B===b;i++)step(Math.min(dt,50)); // a guest that fell behind plays faster until it catches up
  }
  function close(){ui.root.replaceChildren();ui.root.style.display='none';B=ui=null;}
  function finish(r){const cb=B.onEnd;close();cb(r);}

  function glow(c,f,cols,k){ // light licking up around a foe
    const x=Math.round(f.x+f.kx),y=Math.round(f.y);
    for(let i=0;i<9;i++){const l=8+hash(i,B.time>>6)*f.h*k;c.globalAlpha=.42;box(c,x-f.w/2+i*f.w/8,y-l-hash(i,B.time>>7)*8,2,l,cols[i%cols.length]);}c.globalAlpha=1;
  }
  function drawFoe(c,f,t){
    if(f.die>=1)return;
    const x=Math.round(f.x+f.kx),y=Math.round(f.y);
    if(f.charge){
      const k=(B.time/90|0)%4;arc(c,x,y,f.w*.6+k,f.w*.2+k/2,0,TAU,2,GLOOM[1]);arc(c,x,y,f.w*.42+k,f.w*.14+k/2,0,TAU,1,GLOOM[0]);
      glow(c,f,[EMBER,PINK],.8);
      const h=B.all[f.aim];if(h&&!h.gone)for(let i=0;i<14;i++){const u=(i+(B.time/160)%1)/14;box(c,mix(f.x+f.w*.6,h.x-16,u),mix(f.y,h.y,u)+2,5,2,i%2?PINK:GLOOM[2]);} // who it is aimed at
    }else if(f.phase===2&&!f.die&&B.mood){arc(c,x,y,f.w*.56,f.w*.17,0,TAU,1,B.mood.cols[1]);glow(c,f,B.mood.cols,.5);}
    if(!f.die){
      c.globalAlpha=f.fade;ARTC.foe(c,f.id,x,y,t+f.seed,{anim:f.anim,p:f.p,flash:f.flash>0||!!B.still,size:B.vigil?B.vigil.size:0});c.globalAlpha=1;
      if(f.guard)arc(c,x,y-f.h/2,f.w*.62,f.h*.6,-1.2,1.2,2,(B.time>>7)%2?'#b9a7d6':CREAM);return;
    }
    if(B.still)ARTC.foe(c,f.id,x,y,t,{anim:'hurt',p:.2,flash:true});else ARTC.foe(c,f.id,x,y,t,{anim:'die',p:f.die});
  }
  function halo(c,x,y,size,a){ // soft lamplight in three breathing steps
    c.globalAlpha=a;for(let i=0;i<3;i++){const r=size*(1-i*.27)+Math.sin(B.time/260+i)*2;for(let q=-r;q<=r;q+=2){const w=Math.sqrt(Math.max(0,r*r-q*q));box(c,x-w,y+q,w*2,2,i?CREAM:HONEY);}}c.globalAlpha=1;
  }
  function drawHero(c,h,t){
    if(h.hide)return;
    if(h.light)halo(c,h.x,h.y-20,27,.12);
    const one=(x,y)=>{
      const o={anim:h.fall?'down':h.anim==='idle'&&h.guard?'guard':h.anim,p:h.fall||h.p,weapon:B.S.weapon};if(h.art)o.variant=h.art;if(B.still)o.flash=true;x=Math.round(x);y=Math.round(y);
      if(h.flip){c.save();c.translate(x,0);c.scale(-1,1);ARTC.hero(c,0,y,t,o);c.restore();}else ARTC.hero(c,x,y,t,o);
    };
    if(B.coop&&h===B.me&&!h.fall)arc(c,h.x,h.y,17+(B.time/300|0)%2,5,0,TAU,1,HONEY);
    if(h.ghost)for(const[i,al]of[[8,.15],[5,.25],[2,.4]])if(h.trail[i]){c.globalAlpha=al;one(...h.trail[i]);}
    c.globalAlpha=h.light?.55:1;one(h.x+h.kx,h.y);c.globalAlpha=1;
    if(h.ward&&!h.fall)for(let i=0;i<h.ward;i++){const a=B.time/420+i*TAU/3;box(c,h.x+Math.cos(a)*19-2,h.y-18+Math.sin(a)*8-2,4,4,HONEY);box(c,h.x+Math.cos(a)*19-1,h.y-18+Math.sin(a)*8-1,2,2,CREAM);}
    if(!h.mirror||h.fall)return;
    const x=h.x-22,y=h.y-22+Math.sin(B.time/300)*1.5,k=B.time/260;
    for(let i=-20;i<=20;i+=2){const w=8*Math.sqrt(1-i*i/441);box(c,x-w,y+i,w*2,2,'rgba(92,199,189,'+(.26+.12*Math.sin(i*.5+k)).toFixed(2)+')');}
    arc(c,x,y,9,22,0,TAU,2,TEAL);arc(c,x,y,8,21,k%TAU,k%TAU+1.4,2,TIDE[0]);for(let i=0;i<h.mirror;i++)box(c,x-4+i*6,y+26,3,3,TIDE[0]);
  }
  // the held frame of a finishing blow: hot sky, dark rays, white figures
  function drawStill(c,f){
    box(c,-10,-10,W+20,H+20,RUST);const y=f.y-f.h/2;
    for(let i=0;i<16;i++){const a=i*TAU/16+.1;for(let r=30;r<420;r+=5){const s=2+r*.035*(1+hash(i,3));box(c,f.x+Math.cos(a)*r-s/2,y+Math.sin(a)*r-s/2,s,s,i%2?EMBER:PLUM);}}
  }
  // The timing ring closes onto the inner circle at contact. A feint's ring is broken; a hanging swing's stands still and thick.
  function drawRing(c,k){
    const lead=LEAD[k.look]||OPEN,see=Math.max(0,k.look==='tick'?Math.ceil(k.see/190)*190:k.see);
    if(k.see>lead&&!k.res||k.look==='fog'&&k.see<190&&!k.res)return;
    const z=Math.min(1,see/lead),up=k.look==='rise',goal=up?44:10,r=10+34*(up?1-z:z),col=k.res==='good'?TEAL:k.res?'#7a6480':k.fake?PINK:k.left<=GOOD?CREAM:HONEY;
    arc(c,k.x,k.y,goal+1,goal+1,0,TAU,1,PLUM);arc(c,k.x,k.y,goal,goal,0,TAU,1,k.res?col:CREAM);if(k.res)return;
    if(k.fake){const a=B.time/300;for(let i=0;i<4;i++){arc(c,k.x,k.y,r+1,r+1,a+i*TAU/4,a+i*TAU/4+.8,3,PLUM);arc(c,k.x,k.y,r,r,a+i*TAU/4,a+i*TAU/4+.8,2,col);}return;}
    if(k.look==='glass'&&k.see>150){const d=10+34*Math.max(0,k.see-170)/lead;arc(c,k.x+3,k.y-2,d,d,0,TAU,1,'#9fe8dc');} // a reflection that lands too soon
    const w=k.hung?4:2;arc(c,k.x,k.y,r+1,r+1,0,TAU,w,PLUM);arc(c,k.x,k.y,r,r,0,TAU,w,col);
  }
  function drawIris(c){
    const r=B.iris,m=B.time>>6,cover=(x,y,w)=>{if(w<=0)return;if(B.snap)c.drawImage(B.snap,x,y,w,2,x,y,w,2);else box(c,x,y,w,2,PLUM);};
    if(B.snap)box(B.snap.getContext('2d'),0,0,W,H,'rgba(42,26,46,.05)');
    for(let y=0;y<H;y+=2){
      const d=y-H/2,s=r>0&&r*r>d*d?Math.sqrt(r*r-d*d):0,l=Math.round(W/2-s+hash(y,m)*9),q=Math.round(W/2+s-hash(y,m+9)*9);
      if(l>=q){cover(0,y,W);continue;}
      cover(0,y,l);cover(q,y,W-q);
      FIRE.forEach((f,i)=>{box(c,l-i*2-2,y,2,2,f);box(c,q+i*2,y,2,2,f);});
      if(hash(y,m+3)<.12){box(c,l-6-hash(y,m+4)*14,y,2,2,HONEY);box(c,q+6+hash(y,m+5)*14,y,2,2,EMBER);}
    }
  }
  function draw(ctx,t){
    if(!B)return;
    if(!B.seen){B.seen=true;B.snap=canvas(W,H);const g=B.snap.getContext('2d');box(g,0,0,W,H,PLUM);g.drawImage(ctx.canvas,0,0,W,H);} // the map's last frame burns away
    if(B.iris===null)B.snap=null;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ARTW.backdrop(ctx,B.biome,W,H,t);
    if(B.shake){ctx.translate(Math.round(rnd(-1,1)*B.shake),Math.round(rnd(-1,1)*B.shake*.7));ARTW.backdrop(ctx,B.biome,W,H,t);} // the unshifted copy fills the edges
    if(B.punch){const k=1-(B.time-B.punch.t)/260,{x,y}=B.punch;if(k<=0)B.punch=null;else{const z=1+.09*k*k;ctx.translate(x,y);ctx.scale(z,z);ctx.translate(-x,-y);ARTW.backdrop(ctx,B.biome,W,H,t);}} // the camera leans in on a timed blow
    if(B.dimv>.02)box(ctx,-10,-10,W+20,H+20,'rgba(42,26,46,'+B.dimv.toFixed(2)+')');
    if(B.mood)box(ctx,-10,-10,W+20,H+20,'rgba('+B.mood.tint+','+(B.mood.a*B.mood.on).toFixed(3)+')');
    if(B.still)drawStill(ctx,B.still.f);
    for(const e of B.fx)if(e.under)e.draw(ctx,e.age/e.ms);
    if(B.aim){const{h,cols}=B.aim,k=(B.time/80|0)%3;arc(ctx,h.x,h.y,20-k,7-k/2,0,TAU,2,cols[1]);for(const d of[-1,1])box(ctx,h.x+d*(24-k)-2,h.y-1,4,3,cols[0]);} // a foe is coming for this hero
    for(const a of[...B.heroes,...B.foes,...B.hay?[B.hay]:[],...B.ghost?[B.ghost]:[]].sort((a,b)=>a.y-b.y))if(a.moves)drawFoe(ctx,a,t);else drawHero(ctx,a,t);
    for(const e of B.fx)if(!e.under)e.draw(ctx,e.age/e.ms);
    for(const p of B.parts)if(p.age/p.life<.75||(p.age>>5)%2)box(ctx,p.x,p.y,p.s,p.s,p.c);
    const m=B.menu,aim=m&&m.opts[m.i].at;
    if(B.missed&&B.iris===null&&!B.over){const[x,y]=HOME[1];box(ctx,x-15,y+4,30,6,PLUM);box(ctx,x-14,y+5,28,2,'#5a3a52');box(ctx,x-14,y+8,28,1,'#3d2a44');} // his bars, empty, where he stood
    if(B.vigil&&B.iris===null&&!B.over)text(ctx,'UNTIL MORNING: '+Math.max(0,B.vigil.until),W/2,40,1,HONEY);
    for(const f of B.foes)if(!f.die&&B.iris===null&&!B.vigil){
      const w=f.boss?84:34,x=f.x-w/2,y=f.y+5,now=Math.ceil(w*f.hp/f.maxHp);
      box(ctx,x-1,y-1,w+2,5,PLUM);box(ctx,x,y,w,3,'#5a3a52');box(ctx,x,y,w*f.shown/f.maxHp,3,CREAM);const hot=f.phase===2&&B.mood?B.mood.cols:[0,EMBER,RUST];box(ctx,x,y,now,3,hot[2]);box(ctx,x,y,now,1,hot[1]);if(f.boss&&f.phase===1)box(ctx,f.x,y-1,1,5,CREAM);
      if(f!==aim&&f.charge&&(B.time>>8)%2)text(ctx,'!',f.x,f.y-f.h-14,3,PINK);
    }
    if((B.coop&&!B.vigil||B.vigil&&B.coop&&!B.vigil.blank)&&B.iris===null&&!B.over)for(const h of B.heroes){ // small HP and MP bars, so each player can read the other
      const x=h.bx-14,y=h.by+5;box(ctx,x-1,y-1,30,6,PLUM);box(ctx,x,y,28*clamp(h.hp/h.maxHp,0,1),2,'#e8704f');box(ctx,x,y+3,28*clamp(h.mp/(h.maxMp||1),0,1),1,TEAL);
      if(m&&h===B.me&&!aim)text(ctx,'YOU',h.x,h.y-50,1,HONEY);
    }
    if(aim){const a=aim.by-aim.h-9+Math.round(Math.sin(B.time/130)*2);for(let i=0;i<5;i++)box(ctx,aim.bx-5+i,a+i-1,11-i*2,3,PLUM);for(let i=0;i<4;i++)box(ctx,aim.bx-4+i,a+i,9-i*2,1,i?HONEY:CREAM);}
    const k=B.tm;
    if(k&&k.mine)drawRing(ctx,k);
    if(B.flash>.02){ctx.globalAlpha=B.flash;box(ctx,-10,-10,W+20,H+20,B.flashCol);ctx.globalAlpha=1;}
    for(const q of B.nums)if(q.age<780||(q.age>>5)%2)text(ctx,q.s,q.x,q.y+q.z,q.k,q.col);
    ctx.restore();
    if(B.slow>0&&!B.still){const b=Math.round(16*Math.min(1,B.slow/200));box(ctx,0,0,W,b,PLUM);box(ctx,0,H-b,W,b,PLUM);}
    if(B.iris!==null)drawIris(ctx);
  }

  // The boss's own theme, else the Vigil's, else the Long Night's (same test as night() in engine.js), else the general ones; a theme that is missing falls back.
  const track=()=>{
    const has=n=>AUDIO.tracks?.includes(n),boss=B.foes.find(f=>has('boss_'+f.id)),F=B.S.flags||{};
    AUDIO.intensity?.(+!!(boss&&boss.phase===2));
    if(boss)return'boss_'+boss.id;
    if(B.vigil)return has('vigil_fight')?'vigil_fight':'citadel';
    if(B.S.map==='village'&&F.seen_long_night&&!F.long_night_done&&has('longnight'))return'longnight';
    return B.boss?'boss':'battle';
  };
  function start(o){
    if(B&&B.guest){ // the next fight can begin while a slow guest still watches the last one: finish that first
      const e=B.inbox.find(m=>m.k==='win'||m.k==='lose'||m.k==='flee'&&m.ok);if(e)adopt(e);
      if(e||B.over)finish(B.over||e.k);
    }
    calm=matchMedia('(prefers-reduced-motion: reduce)').matches||!!document.body?.classList?.contains('noshake');
    // role 'ai' is Tobin fighting on his own in solo: two heroes, no link
    const S=o.S,ai=o.party?.role==='ai',party=!ai&&o.party||null,two=ai||!!party,guest=!!party&&party.role==='guest',ids=o.foes.slice(0,3),dark=ids[0]==='small_hollow';
    const night=S.vigil?.night||1,size=[40,1200,5000,10957].filter(n=>night>=n).length;
    const foes=ids.map((id,i)=>{
      const d=dark?{...DARK,...STORY.foes[id],hp:1}:STORY.foes[id],[x,y]=SPOTS[ids.length-1][i],twin=ids.filter(q=>q===id).length>1?' '+'ABC'[ids.slice(0,i).filter(q=>q===id).length]:'',hp=Math.round(d.hp*(dark?1:ai?AI_HP:party?duoScale(id,party.hay):1));
      return{...d,i,id,name:d.name+twin,book:dark?'night'+size:id,atk:d.atk*(dark?GROW[size]:1)*({easy:.6,hard:1.25}[S.diff]||1),moves:dark&&d.moves===DARK.moves?d.moves.slice(0,size+1):d.moves,hp,maxHp:hp,shown:hp,x:x-200,y,bx:x,by:y,w:dark?[24,30,44,58,72][size]:d.boss?76:36,h:dark?[18,26,44,64,82][size]:d.boss?84:38,
        anim:'idle',p:0,dur:0,kx:0,flash:0,die:0,guard:false,charge:null,aim:0,last:'',phase:1,opened:false,known:false,fade:1,push:1,still:0,seed:i*430};
    });
    if(two){if(!int(S.hp2,1,BIG))S.hp2=S.hp2===0?Math.ceil(S.maxHp*.25):S.maxHp;if(!int(S.mp2,0,BIG))S.mp2=S.maxMp;}
    // the first hero is the player, the second Tobin or a friend with a hero of their own; in the Vigil they are Aldric and Rowan
    const cast=S.vigil?[['Aldric','aldric'],['Rowan','young_rowan']]:[[S.name1||'Traveller','partner'],party?[S.name2||'Your friend','guest']:['Tobin','']],gone=!S.vigil&&!!S.flags?.tobin_gone;
    // hp and mp live in S itself: hp, mp for the first hero, hp2, mp2 for the second
    const all=HOME.slice(0,two?2:1).map(([bx,by],i)=>({i,name:cast[i][0],art:cast[i][1],sea:!i&&!S.vigil,light:false,bx,by,x:bx+70,y:by,w:30,h:38,anim:'idle',p:0,dur:0,kx:0,ghost:false,flip:false,guard:false,mirror:0,ward:0,fall:0,gone:false,trail:[],
      get hp(){return S[i?'hp2':'hp'];},set hp(v){S[i?'hp2':'hp']=v;},get mp(){return S[i?'mp2':'mp'];},set mp(v){S[i?'mp2':'mp']=v;},get maxHp(){return S.maxHp;},get maxMp(){return S.maxMp;}}));
    const me=all[guest?1:0],missed=gone&&!two; // missed: Tobin's place in the line is empty
    B={S,biome:o.biome,boss:!!o.boss||dark||foes.some(f=>f.boss),onEnd:o.onEnd,foes,all,heroes:all,me,
      party,guest,ai,missed,gone,hay:party?.hay?{i:2,name:'Tobin',art:'',bx:BACK[0],by:BACK[1],x:BACK[0]+70,y:BACK[1],anim:'idle',p:0,kx:0,trail:[],fall:0,mirror:0,ward:0,hp:1}:null,coop:two,vigil:dark?{size,until:[4,5,5,6,6][size],blank:false}:null,answered:{},lit:false,ghost:null,plan:null,salved:-9,
      bid:guest?0:1+Math.floor(R()*999999999),beat:0,con:0,round:0,cmds:[null,null],asking:false,ready:0,tms:new Map(),inbox:[],live:false,rtt:160,pinged:0,ponged:true,over:'',busy:false,quit:false,pow:1,punch:null,
      parts:[],fx:[],nums:[],shake:0,stop:0,slow:0,still:null,ended:false,mood:null,aim:null,flash:0,flashCol:CREAM,dim:0,dimv:0,iris:-8,snap:null,seen:false,time:0,dt:16,wait:0,menu:null,tm:null,flinch:false,ok:false,
      cursor:missed?1:0,tries:0,sh:me.hp,sm:me.mp,run:fight()};
    build();AUDIO.music(track());
    const waiting=early;early=[];
    if(guest)waiting.forEach(net);else send({t:'hi',s:snap(),z:sheet()});
  }
  // for simulations: the multipliers, and plans(foe id, move kind, after half health) with the swings of each variant
  const rules={hpWithTobin:AI_HP,hpCoop:COOP_HP,tobinTiming:AI_TIMING,shove:SHOVE,nightAtk:GROW,nightRounds:[4,5,5,6,6],answerAt:ANSWER_AT,timed:TIMED,block:BLOCK,heavy:HEAVY,early:GOOD,late:LATE,barbed:id=>!!TRICK[id]?.barbed,plans};
  return{start,key,update,draw,net,leave,rules,ai:true,get active(){return!!B;}};
})();
