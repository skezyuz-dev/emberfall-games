// UI: title, saves, pause menu, wardrobe, bag, charms, map, memories, shop, settings and the small moments (found item, place card, saved mark, knot undone).
// For other files:
//   await UI.shop(['cloth_plum',{id:'cork',cost:12},...],{who:'tailor',name:'...',line:'...'})   prices from ITEMS[id].cost, money is G.save.coins (buttons)
//   UI.name('rowan') the name the players chose | UI.charm('rowan','guard') sum of that charm value over what the hero wears, 0 if none
//   ITEMS.id={name,desc,cost,kind:'charm'|'cloth'|'pattern'|'trinket'|'key'|'food',icon(g,x,y) 16x16}. S.give(id) shows the found card and unlocks wardrobe cloth by itself.
//   FILMS.id.title is the name shown under Memories (hidden:1 keeps a film out of the list).
/* ---------- items this file owns. fx values are read below and may be read by combat through UI.charm ---------- */
Object.assign(ITEMS,{
 cork:{kind:'charm',name:'Cork Button',desc:'It floats, and so do you. 25 more health.',cost:30,fx:{hp:25}},
 laces:{kind:'charm',name:'Spare Laces',desc:'Never caught untied. You can dodge again twice as soon.',cost:35,fx:{dodge:.5}},
 warm:{kind:'charm',charm:1,name:'Warm Button',desc:'Never cools down. Stand close together and you both slowly mend.',cost:9,fx:{mend:3}},
 whistle:{kind:'charm',name:'Tin Whistle',desc:'You wake a fallen partner in half the time.',cost:25,fx:{wake:1}},
 thimble:{kind:'charm',name:'Dented Thimble',desc:'It took the hit for somebody once. A quarter less damage.',cost:45,fx:{guard:.25}},
 beeswax:{kind:'charm',name:'Lump of Beeswax',desc:'Rub it along the thread. It reaches a sixth further.',cost:40,fx:{reach:.16}},
 soles:{kind:'charm',name:'Felt Soles',desc:'Quick and quiet. You move a little faster.',cost:35,fx:{speed:.14}},
 bobbin:{kind:'charm',name:'Lucky Bobbin',desc:'It winds itself. The cord between you fills half again as fast.',cost:45,fx:{meter:.5}},
 cloth_plum:{kind:'cloth',i:2,name:'Plum Cloth',desc:'Enough for a coat and a scarf.',cost:15},cloth_navy:{kind:'cloth',i:4,name:'Navy Cloth',desc:'Sail lining, never used.',cost:15},
 cloth_moss:{kind:'cloth',i:5,name:'Moss Cloth',desc:'Smells of rain.',cost:15},cloth_charcoal:{kind:'cloth',i:7,name:'Charcoal Cloth',desc:'Stage black, a bit faded.',cost:20},
 pattern_poncho:{kind:'pattern',name:'Poncho Pattern',desc:'One hole, no sleeves. Hard to get wrong.',cost:25},pattern_vest:{kind:'pattern',name:'Patched Vest Pattern',desc:'Made of whatever was left.',cost:25},
 trinket_goggles:{kind:'trinket',name:'Goggles',desc:'For wind, dye and showing off.',cost:20},trinket_feather:{kind:'trinket',name:'Gull Feather',desc:'There have been no gulls for a while.',cost:15},
 trinket_pin:{kind:'trinket',name:'Button Pin',desc:'Two holes, one good pin.',cost:10},trinket_flower:{kind:'trinket',name:'Paper Flower',desc:'Folded from a page of sums.',cost:15}});
const UI=(()=>{'use strict';
const cloth={2:'cloth_plum',4:'cloth_navy',5:'cloth_moss',7:'cloth_charcoal'},LOCK={coat:{2:'pattern_poncho',3:'pattern_vest'},coatC:cloth,scarfC:cloth,acc:{2:'trinket_goggles',3:'trinket_feather',4:'trinket_pin',5:'trinket_flower'}};
const has=id=>!!(G.save.inv[id]||G.save.flags[id]),free=(k,i)=>!(LOCK[k]&&LOCK[k][i])||has(LOCK[k][i]);
const name=w=>(G.save.names||{})[w]||(w==='rowan'?'Rowan':'Wren'),worn=w=>(G.save.charms||{})[w]||[];
// a meal (src/side.js) works like a charm that both wear until the next rest
const extra=k=>typeof SIDE==='undefined'?0:SIDE.meal(k),slotsN=()=>G.save.flags.third_charm?3:2;
const charm=(w,k)=>extra(k)+worn(w).reduce((s,id)=>s+(ITEMS[id]&&ITEMS[id].fx&&ITEMS[id].fx[k]||0),0);
NAMED=i=>name(NAMES[i]);
// films and portraits read their name tags from CINE.PEOPLE
if(typeof CINE!=='undefined'&&CINE.PEOPLE)for(const w of NAMES)Object.defineProperty(CINE.PEOPLE[w],'name',{get:()=>name(w)});
const label=id=>ITEMS[id]&&ITEMS[id].name||String(id).replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
const CHN=['','Low Water','Moth Orchard','The Theatre','The Dye Works','Saltwick Again','Quilt Fields','The Long Seabed','The Loom','High Water'];
const PREV=[()=>'',()=>`Two people woke on the floor of a missing sea, tied wrist to wrist by a red thread with nine knots. Neither knew the other's face.`,
 ()=>`Saltwick took you in. The Wreck-Singer fell quiet, a knot came undone, and a memory came out of it: ${name('rowan')}, holding the shears to the thread.`,
 ()=>`The Mother of Moths was eating other people's memories to keep the last of her children's. She sleeps now. The second knot held a birthday, and an empty chair.`,
 ()=>`The Understudy knew your lines before you said them. You have stood in that theatre before, the two of you, laughing. Nobody can say when.`,
 ()=>`You fell out in the Dye Works, and found each other again on the bridge. The shears were never meant the way it looked. You turned for home.`,
 ()=>`Half of Saltwick is gone, and Granny Teasel with it. Every knot undone lets the Fray further in. You agreed to stop.`,
 ()=>`It undid itself, because you were happy. Only one place could tell you why, and it lies at the far end of the seabed.`,
 ()=>`Eight wrecks, eight nights. Each time one of you was lost, the other paid. You tied the thread yourselves.`,
 ()=>`The Weaver only ever gave what was asked. The storm is over. There is one knot left.`];
const time=s=>{s=floor(s/60);return s<60?s+' min':floor(s/60)+' h '+s%60+' min'},WORDS=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'],knotsLeft=n=>WORDS[n]+(n===1?' knot':' knots');

/* ---------- drawing kit ---------- */
const X=(g,s,x,y,o)=>CHARS.text(g,s,x,y,o),GO=P.gold,CRM=P.cream;
const wrap=(s,w)=>{const o=[];let l='';for(const q of s.split(' ')){if(l&&textW(l+' '+q)>w){o.push(l);l=q}else l=l?l+' '+q:q}if(l)o.push(l);return o};
const para=(g,s,x,y,w,o={})=>{const L=wrap(s,w);L.forEach((l,i)=>X(g,l,x,y+i*(o.lh||12),o));return L.length};
// dark sailcloth with a sewn edge, like the title menu
const shade=(g,a)=>{const o=g.globalAlpha;g.globalAlpha=o*a;rect(g,0,0,W,H,P.ink);g.globalAlpha=o};
const cloth_=(w,h)=>memo('ui_c'+w+','+h,()=>layer(w+4,h+4,g=>{const N=['#0b0e22','#10142d','#161c3c'];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=min(x,w-1-x,y,h-1-y),q=x+3+hash(floor(x/9),floor(y/9),w)*2;if(e<1&&hash(x>>2,y>>2,3)<.35)continue;let i=noise(x*.03,y*.04,w)>.56?1:0;if(i&&(x+y)%2)i=0;if((x+y*2)%7===0&&hash(x,y)<.3)i++;px(g,x+2,y+2,N[i])}
  for(let x=7;x<w-8;x+=7){rect(g,x+2,6,4,1,GO[3]);rect(g,x+2,h-3,4,1,GO[2])}for(let y=8;y<h-9;y+=7){rect(g,6,y+2,1,4,GO[3]);rect(g,w-3,y+2,1,4,GO[2])}},P.ink));
const panel=(g,x,y,w,h,title)=>{put(g,cloth_(w,h),x-2,y-2);if(title){const tw=textW(title);rect(g,x+w/2-tw/2-6,y+1,tw+12,7,'#0b0e22');X(g,title,x+w/2,y+1,{al:.5,c:GO[4]})}};
const bead=(g,x,y)=>put(g,memo('ui_k',()=>layer(11,11,g=>{disc(g,5,5,4,4,P.red[2]);disc(g,4,4,2,2,P.red[3]);line(g,2,6,7,3,GO[3]);line(g,3,7,8,4,P.red[1]);px(g,3,2,P.red[5])},P.ink)),x-5,y-5);
const bar=(g,x,y,w,h)=>put(g,memo('ui_b'+w+','+h,()=>layer(w,h,g=>{rect(g,0,0,w,h,P.rust[1]);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i+j)%2&&noise(i*.06,j*.3,2)>.42)px(g,i,j,P.rust[2]);rect(g,0,0,w,1,P.rust[0]);rect(g,0,h-1,w,1,P.rust[0]);for(let i=3;i<w-4;i+=6){rect(g,i,2,3,1,GO[3]);rect(g,i,h-3,3,1,GO[2])}})),x,y);
const arrow=(g,x,y,d,on)=>{for(let a=0;a<4;a++)rect(g,x+a*d,y-3+a,1,7-a*2,on?GO[4]:P.fog[1])};
const zone=(x,y,w,h,f)=>hot.push([x,y,w,h,f]);
const hints=(g,L,x,y)=>{for(const[k,s]of L)x=CHARS.key(g,k,s,x,y)};
const knots=(g,n,x,y,gap=9)=>{for(let i=0;i<8;i++)rect(g,x+i*gap,y,gap,1,P.red[2]);for(let i=0;i<9;i++)if(i<n){disc(g,x+i*gap,y,3,3,P.ink);disc(g,x+i*gap,y,2,2,P.red[2]);px(g,x+i*gap-1,y-1,P.red[4])}else rect(g,x+i*gap,y,1,1,P.cream[1])};
// 16x16 pictures
const pic=(rows,pal)=>(g,x,y)=>put(g,memo('ui_i'+rows.join(''),()=>fromRows(rows,pal,P.ink)),x+floor((14-rows[0].length)/2),y+floor((14-rows.length)/2));
const ICON={
 cork:pic(['..cddb..','.cddddb.','cd.dd.ba','cddddbba','cddddbba','cb.db.ba','.bbbbaa.','..aaaa..'],{a:P.wood[2],b:P.wood[4],c:P.wood[6],d:P.wood[5]}),
 laces:pic(['a......b','ba....ba','.ba..ba.','..baba..','.ccaacc.','c..cc..c','c.c..c.c','.c....c.','a......a'],{a:CRM[4],b:CRM[2],c:CRM[3]}),
 warm:pic(['..dddd..','.dcccca.','dcbccbca','dccccccb','dccccccb','dcbccbca','.acccca.','..aabb..'],{a:P.gold[1],b:P.wood[1],c:P.rust[3],d:P.gold[4]}),
 whistle:pic(['......cc.','bbbbbbdc.','cddddddc.','cd..dda..','caaddda..','.caaaa...','..aaa....'],{a:P.stone[2],b:P.stone[5],c:P.stone[4],d:P.stone[3]}),
 thimble:pic(['..ccc..','.cbdba.','.cdbda.','.cbdba.','cdbdbda','cccbbaa'],{a:P.stone[1],b:P.stone[3],c:P.stone[5],d:P.stone[4]}),
 beeswax:pic(['.dddddd.','dcbccbca','dccbcbca','dbcccbca','dcbcccba','.aaaaaa.'],{a:P.gold[1],b:P.gold[2],c:P.gold[3],d:P.gold[5]}),
 soles:pic(['.ccb....','cccbb...','cccbb.cb','.ccb..cc','..cb.ccb','.ccb.ccb','.cbb..cb','..b..ccb','......b.'],{b:P.teal[2],c:P.teal[4]}),
 bobbin:pic(['ddddddd','.a...a.','.cbcbc.','.bcbcb.','.cbcbc.','.bcbcb.','.a...a.','eeeeeee'],{a:P.wood[3],b:P.plum[3],c:P.plum[5],d:P.wood[6],e:P.wood[4]}),
 pattern:pic(['ccccccc..','cbcccbca.','cbbbbbca.','cbcccbca.','cbcccbca.','cbcccbca.','cbbbbbca.','cccccccaa'],{a:CRM[1],b:P.night[4],c:CRM[4]}),
 trinket:pic(['..cc..','.cddb.','cddddb','bdddda','.bdda.','..aa..'],{a:P.gold[1],b:P.gold[2],c:P.gold[5],d:P.gold[3]}),
 food:pic(['.cc..cc.','c.cccc.c','dddddddd','addddddb','.adddda.','..aaaa..'],{a:P.wood[2],b:P.wood[3],c:CRM[3],d:P.wood[5]}),
 key:pic(['..ccc...','.c...b..','.c...b..','..cbb...','...b....','...bb...','...b....','...bb...'],{b:P.gold[2],c:P.gold[4]}),
 patch:pic(['c.c.c.c.c','.bbbbbbb.','cbabababc','.babbbab.','cbbbabbbc','.babbbab.','cbabababc','.bbbbbbb.','c.c.c.c.c'],{a:P.teal[4],b:P.teal[2],c:CRM[4]}),
 letter:pic(['cccccccccc','cbccccccbc','ccbccccbcc','cccbccbccc','ccccbbcccc','cccccccccc','aaaaaaaaaa'],{a:CRM[1],b:P.night[4],c:CRM[4]}),
 strand:pic(['..cccc..','.cbbbbc.','cb.cc.bc','cbcaacbc','cbcaacbc','cb.cc.ba','.cbbbba.','..cccaaa'],{a:P.plum[2],b:P.plum[3],c:P.plum[5]}),
 gloves:pic(['.b.b.....','cbcbc.b.b','cbcbcbcbc','ccccbbcbc','ccccbcccc','.cccacccc','.aaa.cccc','.ddd.aaa.','.....ddd.'],{a:P.gold[1],b:P.gold[4],c:P.gold[3],d:CRM[4]}),
 lunch:pic(['....cc....','..ccddcc..','ccddddddcc','bbbbbbbbbb','eeeeeeeeee','cddddddddc','.aaaaaaaa.','..ffff....','.fgfgff...'],{a:P.wood[3],b:P.gold[4],c:P.wood[5],d:CRM[4],e:P.gold[3],f:P.teal[2],g:P.teal[4]}),
 coatnine:pic(['...cddc...','..cbddbc..','.ccbbbbcc.','ccabddbacc','ccabbbbacc','cc.bddb.cc','dd.bbbb.dd','...bddb...','..cbbbbc..','..cbaabc..','..aa..aa..'],{a:P.plum[1],b:P.plum[3],c:P.plum[4],d:P.gold[4]}),
 thing:pic(['..b..b..','...bb...','.cbbbbc.','cccbbcca','cdccccca','cccdccaa','cccccaaa','.aaaaaa.'],{a:P.wood[2],b:P.gold[3],c:P.wood[4],d:P.wood[5]}),
 coin:pic(['.ccc.','cdbdb','cbdba','cdbda','.aaa.'],{a:P.gold[1],b:P.wood[2],c:P.gold[5],d:P.gold[3]})};
const icon=(g,id,x,y)=>{const I=ITEMS[id]||{};rect(g,x-1,y-1,18,18,P.ink);rect(g,x,y,16,16,'#272048');rect(g,x,y,16,1,'#3b3463');if(I.icon)return I.icon(g,x,y);if(I.kind==='cloth')return put(g,memo('ui_cl'+I.i,()=>{const r=CHARS.ramps.CL[I.i].map(c=>'#'+[0,8,16].map(s=>(c>>>s&255).toString(16).padStart(2,'0')).join(''));return layer(16,14,g=>{for(let i=0;i<13;i++)rect(g,1+i,2,1,10,r[i<2?5:i<6?4:i<10?3:2]);for(let j=0;j<10;j+=3)for(let i=(j%2)*2;i<13;i+=4)px(g,1+i,2+j,r[5]);disc(g,7,2,6,2,r[4]);disc(g,7,2,2,1,P.wood[2])},P.ink)}),x,y+1);(ICON[id]||ICON[I.kind]||(/letter|note|page/.test(id)?ICON.letter:/strand|string/.test(id)?ICON.strand:I.use?ICON.food:ICON.thing))(g,x,y)};
const coins=(g,x,y)=>{ICON.coin(g,x-14,y-3);X(g,G.save.coins,x+2,y,{c:GO[4]})};
// a row list. o: {rh, vw: where values start}
const list=(g,s,L,x,y,w,o={})=>{const rh=o.rh||19;L.forEach((it,i)=>{const Y=y+i*rh,on=i===s.sel;if(on)bar(g,x,Y,w,rh-3);const c=it.off?P.fog[1]:on?GO[5]:CRM[3],ty=Y+(rh-11)/2;zone(x,Y,w,rh,(k,mx)=>{if(k==='hover'){if(!it.off&&s.sel!==i){s.sel=i;sfx('move')}}else if(!it.off){if(it.adj)press(mx<x+w-(o.vw||104)/2?'left':'right');else press('ok')}});
  if(it.v){X(g,it.n,x+12,ty,{c});const vx=x+w-(o.vw||104);if(on){arrow(g,vx+2,Y+rh/2-1.5,-1,1);arrow(g,x+w-7,Y+rh/2-1.5,1,1)}const v=it.v();if(typeof v==='number')for(let k=0;k<10;k++)rect(g,vx+12+k*8,Y+4,6,rh-11,k<v?(on?GO[3]:GO[2]):'#241d3c');else X(g,v,vx+((o.vw||104)-4)/2,ty,{al:.5,c})}
  else X(g,it.n,o.left?x+12:x+w/2,ty,{c,al:o.left?0:.5});if(on)bead(g,x+8-(it.v||o.left?6:0),Y+rh/2-1.5)})};

/* ---------- input. Menus have their own queue, so any key, pad or mouse works whatever the players remapped ---------- */
let hot=[],Q=[],mouse=null,cap=null;const sc=[],top=()=>sc[sc.length-1],press=k=>Q.push(k);
const NAV={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Enter:'ok',NumpadEnter:'ok',Space:'ok',KeyE:'ok',KeyJ:'ok',Escape:'back',Backspace:'back',Tab:'tab',KeyQ:'tab',Delete:'del'};
const nav=c=>{for(const k of KEYS){for(const d of['up','down','left','right'])if(k[d]===c)return d;if(k.act===c||k.strike===c)return'ok'}return NAV[c]};
const inMenu=()=>G.mode==='menu'||G.mode==='title';
if(typeof addEventListener==='function'&&typeof document!=='undefined'&&document.getElementById){
 addEventListener('keydown',e=>{if(!inMenu()||/TEXTAREA|INPUT/.test(e.target.tagName)&&e.code!=='Escape')return;if(cap){if(!e.repeat)press({code:e.code});return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;const s=top();if(s&&DEF[s.id].type&&!/^(Arrow|Enter|Escape|Tab|Numpad)/.test(e.code)){if(e.code==='Backspace')press('del');else if(e.key.length===1)press({ch:e.key});e.preventDefault();return}
  const n=nav(e.code);if(n&&(!e.repeat||/up|down|left|right/.test(n)))press(n)});
 const cv=()=>document.getElementById('c'),at=e=>{const r=cv().getBoundingClientRect();return[(e.clientX-r.x)/r.width*W,(e.clientY-r.y)/r.height*H]},find=m=>[...hot].reverse().find(z=>m[0]>=z[0]&&m[0]<z[0]+z[2]&&m[1]>=z[1]&&m[1]<z[1]+z[3]);
 addEventListener('mousemove',e=>{mouse=at(e);if(inMenu()&&!cap){const z=find(mouse);if(z)z[4]('hover',mouse[0]);cv().style.cursor=z?'pointer':'default'}else cv().style.cursor='none'});
 addEventListener('mousedown',e=>{if(!inMenu()||e.target.tagName==='TEXTAREA')return;if(cap){press({code:'Escape'});return}if(e.button===2){press('back');return}const m=at(e),z=find(m);if(z){z[4]('hover',m[0]);z[4]('click',m[0])}else if(top()&&DEF[top().id].any)press('ok')});
 addEventListener('contextmenu',e=>e.preventDefault())}
const PB=[];const poll=()=>{const gp=typeof navigator!=='undefined'&&navigator.getGamepads?navigator.getGamepads():[];for(let i=0;i<gp.length;i++){const c=gp[i];if(!c)continue;const s=PB[i]||(PB[i]={b:c.buttons.map(()=>true),d:'',r:0}),b=c.buttons.map(q=>q.pressed);
  if(cap){const n=b.findIndex((v,j)=>v&&!s.b[j]);if(n>=0)press({btn:n})}else{[[0,'ok'],[1,'back'],[2,'del'],[3,'tab'],[4,'tab'],[5,'tab'],[9,G.mode==='menu'?'back':'ok']].forEach(([n,k])=>{if(b[n]&&!s.b[n])press(k)});
   const x=c.axes[0]||0,y=c.axes[1]||0,d=b[12]||y<-.55?'up':b[13]||y>.55?'down':b[14]||x<-.55?'left':b[15]||x>.55?'right':'';if(d!==s.d){s.d=d;s.r=.36;if(d)press(d)}else if(d&&(s.r-=STEP)<=0){s.r=.1;press(d)}}s.b=b}};

/* ---------- options, keys: kept apart from the saves ---------- */
const clone=o=>JSON.parse(JSON.stringify(o)),DK=clone(KEYS),DB=clone(BTN),OKEY='nineknots-open:options',ROW=['up','down','left','right','strike','dodge','thread','act','swap','menu'];
const saveOpt=()=>{try{localStorage.setItem(OKEY,JSON.stringify({opt:G.opt,keys:KEYS,btn:BTN}))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem(OKEY));if(o){for(const k in G.opt)if(typeof(o.opt||{})[k]==='number')G.opt[k]=o.opt[k];(o.keys||[]).forEach((q,i)=>{if(KEYS[i])for(const a of ROW)if(typeof q[a]==='string')KEYS[i][a]=q[a]});for(const a in BTN)if(o.btn&&Array.isArray(o.btn[a]))BTN[a]=o.btn[a].filter(Number.isInteger)}}catch(e){}
const KN={Escape:'Esc',Space:'Space',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",Enter:'Enter',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',ControlLeft:'L Ctrl',ControlRight:'R Ctrl',ShiftLeft:'L Shift',ShiftRight:'R Shift',AltLeft:'L Alt',AltRight:'R Alt'};
const keyName=c=>!c?'-':KN[c]||c.replace(/^Key|^Digit|^Arrow/,'').replace('Numpad','Num '),BN=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right','Home'],btnName=a=>a&&a.length?a.map(n=>BN[n]||n).join(' '):'-';
// taking a key that is in use swaps the two, so nobody loses a move
const bind=(i,a,code)=>{for(const k of KEYS)for(const b of ROW)if(k[b]===code&&!(k===KEYS[i]&&b===a)&&!(a==='menu'&&b==='menu'))k[b]=KEYS[i][a];KEYS[i][a]=code;saveOpt()};
const bindBtn=(a,n)=>{const old=BTN[a];for(const b in BTN)if(b!==a&&BTN[b].includes(n)){BTN[b]=BTN[b].filter(v=>v!==n);if(!BTN[b].length)BTN[b]=old.filter(v=>v!==n)}BTN[a]=[n];saveOpt()};

/* ---------- saves as text ---------- */
const sum=s=>{let h=7;for(const c of s)h=Math.imul(h,31)+c.charCodeAt(0)|0;return(h>>>0).toString(36)};
const pack=s=>{const b=btoa(unescape(encodeURIComponent(JSON.stringify(s))));return'NINEKNOTS.'+b+'.'+sum(b)};
// text may come from anywhere: only known fields of the right type get in
const unpack=t=>{try{const m=/^NINEKNOTS\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)$/.exec(String(t).replace(/\s+/g,''));if(!m||sum(m[1])!==m[2])return null;const o=JSON.parse(decodeURIComponent(escape(atob(m[1])))),n=newSave();if(!o||o.v!==1||typeof o.area!=='string')return null;
 const kind=v=>Array.isArray(v)?'a':typeof v,flat=(v,D=2)=>{const r={};for(const k of Object.keys(v))if(k!=='__proto__'){const q=v[k];if(q===null||/number|string|boolean/.test(typeof q))r[k]=q;else if(D&&typeof q==='object')r[k]=Array.isArray(q)?q.filter(z=>z===null||typeof z!=='object'):flat(q,D-1)}return r};
 for(const k in n){if(o[k]===undefined||n[k]!==null&&kind(o[k])!==kind(n[k])||o[k]===null&&n[k]!==null)continue;n[k]=typeof o[k]==='object'&&o[k]&&!Array.isArray(o[k])?flat(o[k]):o[k]}
 for(const w of NAMES){const L=n.look[w]=flat(n.look[w]||{},0);for(const k in L)if(!CHARS.opts[k]||!Number.isInteger(L[k])||L[k]<0||L[k]>=CHARS.opts[k].length)delete L[k];n.charms[w]=(Array.isArray(n.charms[w])?n.charms[w]:[]).filter(id=>ITEMS[id]&&ITEMS[id].kind==='charm').slice(0,3)}
 if(o.side&&typeof o.side==='object'&&!Array.isArray(o.side))n.side=flat(o.side);
 n.films=(Array.isArray(o.films)?o.films:[]).filter(f=>typeof f==='string').slice(0,200);n.players=o.players===2?2:1;n.ch=clamp(floor(n.ch)||1,1,9);if(n.ch>3)Object.assign(n.flags,{t_in3:1,u_in3:1,u_f3:1});n.knots=clamp(floor(n.knots)||0,0,9);n.coins=max(0,floor(n.coins)||0);if(o.names)n.names={rowan:String(o.names.rowan||'').slice(0,10)||'Rowan',wren:String(o.names.wren||'').slice(0,10)||'Wren'};return n}catch(e){return null}};
let box=null;const boxOff=()=>{if(box){box.remove();box=null}},boxOn=(v,ro)=>{boxOff();if(typeof document==='undefined')return;box=document.createElement('textarea');box.value=v;box.readOnly=ro;box.spellcheck=false;box.setAttribute('aria-label',ro?'Save text':'Paste save text here');const r=document.getElementById('c').getBoundingClientRect(),k=r.width/W;
 box.style.cssText=`position:fixed;left:${r.x+70*k}px;top:${r.y+76*k}px;width:${340*k}px;height:${96*k}px;box-sizing:border-box;background:#0b0e22;color:#ecd6b8;border:${k}px solid #b8742f;font:${max(11,6*k)}px monospace;padding:${3*k}px;resize:none;outline:0;word-break:break-all;z-index:9`;document.body.append(box);box.focus();if(ro)box.select()};

/* ---------- moving between screens ---------- */
const go=(id,o={})=>{const s={sel:0,t:0,...o,id};sc.push(s);if(DEF[id].open)DEF[id].open(s);const L=items(s);if(L&&L[s.sel]&&L[s.sel].off)step1(s,L,1);return s};
const items=s=>DEF[s.id].items?DEF[s.id].items(s):null,step1=(s,L,d)=>{for(let i=0;i<L.length;i++){s.sel=(s.sel+d+L.length)%L.length;if(!L[s.sel].off)return}};
const back=()=>{const s=sc.pop();if(s&&DEF[s.id].close)DEF[s.id].close(s);if(!sc.length){if(G.mode==='title')go('title');else G.mode='play'}};
const clearAll=()=>{while(sc.length){const s=sc.pop();if(DEF[s.id].close)DEF[s.id].close(s)}};
// leaving a game half way through a script: drop everything that was waiting
const fresh=()=>{clearAll();waits.length=0;G.busy=G.runs=0;G.dlg=G.film=G.lock=G.camTo=null;G.fade=0;G.stop=G.slow=0;G.err=null;toasts.length=0;place=undo=null;lastPlace=''};
const title=()=>{fresh();G.mode='title';G.A=null;G.ents=[];G.heroes=[];go('title');music('title')};
const ask=(q,yes,o={})=>go('ask',{q,yes,sel:1,...o}),tell=(q,o={})=>go('tell',{q,...o});
const slots=()=>{const L=[1,2,3].map(readSave);for(let n=4;n<10;n++){const s=readSave(n);if(s)L[n-1]=s}return Array.from(L)},latest=()=>{let b=-1,w=-1;slots().forEach((s,i)=>{if(s&&(s.when||0)>w){w=s.when||0;b=i}});return b};
const boot=(slot,mode={})=>{const s=readSave(slot);if(!s)return;if(!AREAS[s.area]){tell('This save is in a place that is not in this version of the game.');return}fresh();if(G.net==='off')G.players=mode.two?2:mode.host?1:s.players===2?2:1;loadGame(slot);seat();G.fade=1;run(S=>S.fade(0,.5));hello()};
const hello=()=>{if(G.players===2&&G.net==='off')toast({k:'note',t:'Player two: '+keyName(KEYS[1].up)+' '+keyName(KEYS[1].left)+' '+keyName(KEYS[1].down)+' '+keyName(KEYS[1].right)+' or a controller'})};
const seat=()=>{G.save.players=G.players};
const begin=(s,mode={})=>{const{slot,look,names}=s;fresh();if(G.net==='off')G.players=mode.two?2:1;newGame(slot);G.save.look=look;G.save.names=names;if(mode.plus)SIDE.carry(mode.plus);seat();autosave();hello()};
// online: NET runs the room, this only shows the code and gets out of the way
const netOn=()=>typeof NET!=='undefined'&&typeof Peer!=='undefined',leave=()=>{if(typeof NET!=='undefined'&&NET.state!=='off')NET.leave()};
const host=next=>{NET.host();go('wait',{next})},join=v=>{if(NET.join(v))go('wait',{});else tell(NET.msg)};
if(typeof NET!=='undefined')NET.watch.push(()=>{const s=top();if(NET.state==='on'&&G.net==='guest'){clearAll();toasts.length=0;lastPlace=''}else if(NET.state==='on'&&s&&s.id==='wait'){const f=s.next;clearAll();if(f)f();else G.mode='play'}});

const who=h=>NAMES[h],fullLook=(l,w)=>({...CHARS.def[w],...l[w]});
const DEF={
 title:{open(s){s.sel=latest()<0?1:0},items:()=>[{n:latest()<0?'Bring In a Save':'Continue',ok:()=>go('slots',{sel:max(0,latest())})},{n:'New Game',ok:()=>{go('slots',{fresh:1,sel:max(0,slots().findIndex(s=>!s))})}},{n:'Play Together',ok:()=>go('together')},...(typeof SIDE!=='undefined'&&SIDE.done()?[{n:'After the End',ok:()=>go('after')}]:[]),{n:'Settings',ok:()=>go('settings')}],
  back(){},draw(g,s,L){backdrop(g,s.t);const u=ease((s.t-.2)/.5),x=round(lerp(W+8,342,u));const y=124-(L.length-4)*14;panel(g,x,y,124,L.length*21+18);list(g,s,L,x+7,y+9,110,{rh:21})}},
 together:{items:()=>[{n:'Same Screen',d:'One keyboard, a keyboard and a controller, or two controllers.',ok:()=>go('slots',{two:1,sel:max(0,latest())})},{n:'Host Online',off:!netOn(),d:'You keep the save. You get a code to read out to the other player.',ok:()=>go('slots',{host:1,sel:max(0,latest())})},{n:'Join With a Code',off:!netOn(),d:'Type the code from the other screen.',ok:()=>go('letters',{q:'The code from the other screen',max:5,val:'',code:1,done:v=>join(v)})},{n:'Back',ok:back}],
  draw(g,s,L){backdrop(g,s.t);panel(g,120,92,240,138,'PLAY TOGETHER');list(g,s,L,132,108,216,{rh:20});const d=L[s.sel].d;if(d)para(g,d,240,198,206,{al:.5,c:P.fog[4]});else if(!netOn())X(g,'Online play is not in this build.',240,204,{al:.5,c:P.fog[2]})}},
 slots:{open(s){s.L=slots()},items:s=>s.L.map((v,i)=>({ok:()=>v?s.fresh?ask('Start over in this slot? The story saved here will be gone.',()=>{back();go('names',{slot:i+1,mode:s,...s.keep})}):go('slot',{i,v,mode:s}):s.fresh||s.two||s.host?go('names',{slot:i+1,mode:s,...s.keep}):go('empty',{i,mode:s})})),
  del(s){if(s.L[s.sel])askDel(s,s.sel)},draw(g,s,L){backdrop(g,s.t,1);panel(g,32,16,416,234,s.fresh?'WHERE SHOULD THIS STORY LIVE?':'SAVED STORIES');const o0=clamp(s.sel-1,0,max(0,s.L.length-3));s.L.slice(o0,o0+3).forEach((v,j)=>{const i=j+o0,y=33+j*64,on=i===s.sel;zone(42,y,396,60,k=>{if(k==='hover')s.sel=i;else press('ok')});card(g,v,42,y,396,on,s.t,i)});hints(g,[['Enter','choose'],...(s.L[s.sel]?[['Del','delete']]:[]),['Esc','back']],150,229)}},
 slot:{under:1,items:s=>[{n:'Play',ok:()=>start_(s.i+1,s.mode)},{n:'Copy Out as Text',ok:()=>go('text',{out:pack(s.v)})},{n:'Replace From Text',ok:()=>go('text',{slot:s.i+1,over:1})},{n:'Delete',ok:()=>askDel(sc[sc.length-2],s.i)},{n:'Back',ok:back}],
  draw(g,s,L){shade(g,.6);panel(g,160,72,160,118,'STORY '+(s.i+1));list(g,s,L,170,86,140)}},
 empty:{under:1,items:s=>[{n:'Start a New Story',ok:()=>{back();go('names',{slot:s.i+1,mode:s.mode})}},{n:'Bring In From Text',ok:()=>go('text',{slot:s.i+1})},{n:'Back',ok:back}],draw(g,s,L){shade(g,.6);panel(g,150,92,180,78,'EMPTY');list(g,s,L,162,106,156)}},
 text:{under:1,open(s){boxOn(s.out||'',!!s.out)},close:boxOff,items:s=>s.out?[{n:'Copy',ok:async()=>{let ok=0;try{await navigator.clipboard.writeText(s.out);ok=1}catch(e){if(box){box.select();ok=document.execCommand('copy')}}s.msg=ok?'Copied. Keep it somewhere safe.':'Select the text and copy it by hand.'}},{n:'Done',ok:back}]
   :[{n:'Paste',ok:async()=>{try{box.value=await navigator.clipboard.readText()}catch(e){s.msg='Click the box and press Ctrl V.'}}},{n:'Use This Save',ok:()=>{const v=unpack(box?box.value:'');if(!v){s.msg='That does not look like a whole save.';sfx('deny');return}const put_=()=>{try{localStorage.setItem(KEY(s.slot),JSON.stringify({...v,when:Date.now()}))}catch(e){tell('This browser would not store the save.');return}while(top()&&top().id!=='slots')back();top().L=slots();toast({k:'note',t:'Story '+s.slot+' is in.'})};if(s.over)ask('Replace the story in this slot? It cannot be brought back.',()=>{put_()});else put_()}},{n:'Back',ok:back}],
  draw(g,s,L){shade(g,.7);panel(g,58,50,364,192,s.out?'SAVE AS TEXT':'SAVE FROM TEXT');X(g,s.msg||(s.out?'This is the whole story so far. Paste it on any other machine.':'Paste the whole text here.'),240,63,{al:.5,c:s.msg?GO[4]:P.fog[4]});list(g,s,L,160,178,160)}},
 ask:{under:1,items:s=>[{n:s.y||'Yes',ok:()=>{back();s.yes()}},{n:'No',ok:back}],close:()=>{if(box)box.style.display=''},open:()=>{if(box)box.style.display='none'},draw(g,s,L){shade(g,.7);panel(g,110,84,260,100);para(g,s.q,240,99,226,{al:.5});list(g,s,L,190,137,100)}},
 tell:{under:1,any:1,items:()=>[{n:'All Right',ok:back}],draw(g,s,L){shade(g,.7);panel(g,110,90,260,86);para(g,s.q,240,105,226,{al:.5});list(g,s,L,190,148,100)}},
 names:{open(s){s.sel=2;s.names=s.names||{rowan:'Rowan',wren:'Wren'};s.look=s.look||{rowan:{},wren:{}}},items:s=>[...NAMES.map((w,i)=>({w,ok:()=>go('letters',{q:i?'And who is tied to the other end?':'Who is on this end of the thread?',val:s.names[w],max:10,done:v=>{s.names[w]=v||(i?'Wren':'Rowan')}})})),{n:'Begin',ok:()=>{const m=s.mode||{},f=()=>begin({slot:s.slot,look:s.look,names:s.names},m);m.host?host(f):f()}},{n:'Wardrobe First',ok:()=>go('wardrobe',{look:s.look,names:s.names,done:()=>items(s)[2].ok()})}],
  draw(g,s,L){backdrop(g,s.t,1);panel(g,70,30,340,206,'TWO PEOPLE, ONE THREAD');const h=[];NAMES.forEach((w,i)=>{const x=i?308:172,on=s.sel===i,l=fullLook(s.look,w);zone(x-56,48,112,142,k=>{if(k==='hover')s.sel=i;else press('ok')});rect(g,x-50,58,100,102,on?GO[3]:P.ink);rect(g,x-49,59,98,100,'#1a2148');rect(g,x-49,120,98,39,'#141833');g.save();g.beginPath();g.rect(x-49,59,98,100);g.clip();CHARS.big(g,w,x,166,{t:s.t+i,look:l,mood:on?'smile':'calm',flip:!!i,rim:{c:'#ffb35c',dir:i?1:-1}});g.restore();
    rect(g,x-50,164,100,17,on?P.rust[1]:'#1d1836');rect(g,x-50,180,100,1,on?GO[3]:P.fog[0]);X(g,s.names[w],x,168,{al:.5,c:on?GO[5]:CRM[3]});X(g,on?'Enter: change name':'',x,185,{al:.5,c:P.fog[3],ol:null})});thread(g,222,112,258,112,s.t,7);
   [2,3].forEach(i=>list(g,{get sel(){return s.sel===i?0:-1},set sel(v){s.sel=i}},[L[i]],i===2?98:246,202,136));X(g,'Clothes can be changed any time from the pause menu.',240,222,{al:.5,c:P.fog[2],ol:null})},nav(s,k){const v=s.sel;if(k==='left'||k==='right')s.sel=v^1;else if(k==='down'||k==='up')s.sel=(v+2)%4;else return 0;sfx('move');return 1}},
 letters:{type(s,c){if(c==='del')s.val=s.val.slice(0,-1);else if(s.val.length<s.max&&/[A-Za-z0-9 '.\-]/.test(c))s.val+=s.code?c.toUpperCase():c;else return sfx('deny');sfx('move')},open(s){s.x=0;s.y=0;s.R=s.code?['ABCDEFGHIJ','KLMNOPQRST','UVWXYZ']:['ABCDEFGHIJ','KLMNOPQRST','UVWXYZ-\'. ','abcdefghij','klmnopqrst','uvwxyz']},
  nav(s,k){const R=s.R,n=R.length,quick=s.keyed;s.keyed=0;if(k==='ok'){if(quick){s.y=n;s.x=5}if(s.y===n){if(s.x>=5){const v=s.val.trim();if(s.code&&!v)return sfx('deny'),1;back();s.done(v)}else DEF.letters.type(s,'del')}else DEF.letters.type(s,R[s.y][s.x]);return 1}if(k==='left'||k==='right'){const d=k==='left'?-1:1;if(s.y===n)s.x=s.x<5?5:0;else s.x=(s.x+d+R[s.y].length)%R[s.y].length;return 1}
   if(k==='up'||k==='down'){s.y=(s.y+(k==='up'?-1:1)+n+1)%(n+1);if(s.y<n)s.x=min(s.x,R[s.y].length-1);return 1}},
  draw(g,s){backdrop(g,s.t,1);panel(g,110,26,260,214,s.code?'JOIN':'A NAME');X(g,s.q,240,42,{al:.5,c:P.fog[4]});rect(g,164,56,152,20,P.ink);rect(g,165,57,150,18,'#1d1836');X(g,s.val+(floor(s.t*2.4)%2?'_':''),240-textW(s.val)/2,62,{c:GO[5]});const n=s.R.length;
   s.R.forEach((r,j)=>[...r].forEach((c,i)=>{const x=132+i*22,y=84+j*20,on=s.x===i&&s.y===j;zone(x,y,20,18,k=>{s.x=i;s.y=j;if(k==='click')press('ok')});rect(g,x,y,20,17,on?GO[3]:'#1a1c3a');rect(g,x+1,y+1,18,15,on?P.rust[2]:'#12152f');X(g,c===' '?'_':c,x+10,y+5,{al:.5,c:on?GO[5]:CRM[3]})}));
   [['Rub out',132,0],['That one',246,5]].forEach(([t,x,i])=>{const y=84+n*20+3,on=s.y===n&&(s.x>=5)===(i===5);zone(x,y,104,17,k=>{s.y=n;s.x=i;if(k==='click')press('ok')});if(on)bar(g,x,y,104,16);X(g,t,x+52,y+4,{al:.5,c:on?GO[5]:CRM[3]})})}},
 wardrobe:{open(s){s.h=s.h||0;s.look=s.look||G.save.look;s.names=s.names||{rowan:name('rowan'),wren:name('wren')};s.ch=-9},
  set(s,i,d,to){const w=who(s.h),[,k]=CHARS.rows[i],n=CHARS.opts[k].length,l=fullLook(s.look,w);let v=to===undefined?l[k]:to;if(to===undefined)do v=(v+d+n)%n;while(!free(k,v));else if(!free(k,v)){sfx('deny');s.tip=ITEMS[LOCK[k][v]].name+': not found yet';s.tipT=s.t;return}s.look[w]={...l,[k]:v};s.ch=s.t;sfx('cloth')},
  nav(s,k){if(k==='up'||k==='down')s.sel=(s.sel+(k==='up'?-1:1)+7)%7;else if(k==='left'||k==='right')DEF.wardrobe.set(s,s.sel,k==='left'?-1:1);else if(k==='tab')s.h=1-s.h;else if(k==='ok'){if(s.done&&!s.h)s.h=1;else if(s.done){s.done();return 1}else back()}else return 0;if(/up|down|tab/.test(k))sfx('move');return 1},
  draw(g,s){CHARS.wardrobe(g,s.t%120,{h:s.h,look:fullLook(s.look,who(s.h)),row:s.sel,since:s.t-s.ch,names:NAMES.map(w=>s.names[w]),free,done:'E',hot:(x,y,w,h,k,i)=>zone(x,y,w,h,e=>{if(k==='row'){if(s.sel!==i)s.sel=i}else if(e!=='click')return;else if(k==='hero')s.h=i;else if(k==='+'||k==='-')DEF.wardrobe.set(s,i,k==='+'?1:-1);else if(k==='done')press('ok');else DEF.wardrobe.set(s,CHARS.rows.findIndex(r=>r[1]===k),0,i)})});
   if(s.tip&&s.t-s.tipT<2)X(g,s.tip,345,194,{al:.5,c:GO[4]});else if(s.done)X(g,s.h?'Then the story starts':'Then '+s.names.wren,345,194,{al:.5,c:P.fog[3]})}},
 prev:{any:1,nav(s,k){if(k==='ok'||k==='back'){sfx('ok');boot(s.slot,s.mode);return 1}},draw(g,s){backdrop(g,s.t,1);shade(g,.75);const v=s.v,k=ease(s.t/.6);G.save=v;const L=wrap(PREV[clamp(v.ch,1,9)](),300);panel(g,70,52,340,166);NAMES.forEach((w,i)=>CHARS.face(g,w,i?376:80,60,{look:v.look[w]}));X(g,'Previously',240,64,{al:.5,c:GO[4]});X(g,'Chapter '+v.ch+': '+CHN[v.ch],240,78,{al:.5,c:P.fog[3]});
   L.forEach((l,i)=>{if(s.t>.35+i*.22)X(g,l,240,102+i*13,{al:.5})});knots(g,v.knots,204,190);thread(g,106,72,106+60*k,72,s.t,2);thread(g,374-60*k,72,374,72,s.t,2);if(s.t>1)X(g,'Press Enter',240,202,{al:.5,c:P.fog[floor(s.t*1.6)%2?3:4]})}},
 pause:{items:()=>[{n:'Resume',ok:back},{n:'Hint',ok:()=>{back();GUIDE.ask(1)}},{n:'Wardrobe',ok:()=>go('wardrobe')},{n:'Bag',ok:()=>go('bag')},{n:'Charms',ok:()=>go('charms')},{n:'Map',ok:()=>go('map')},{n:'Errands',ok:()=>go('quests')},{n:'Memories',ok:()=>go('films')},{n:'Settings',ok:()=>go('settings')},...(netOn()&&G.net==='off'?[{n:NET.state==='waiting'?'Show the Code':'Play Online',ok:()=>host()}]:[]),{n:G.net==='guest'?'Leave':'Save and Quit',ok:quit}],
  draw(g,s,L){shade(g,.66);const u=round(lerp(-20,0,ease(s.t/.2)));panel(g,40+u,40,140,184,'PAUSED');list(g,s,L,50+u,54,120,{rh:L.length>10?15:16});const x=200-u,v=G.save;panel(g,x,40,240,184);X(g,(G.A&&G.A.name)||CHN[v.ch],x+120,54,{al:.5,c:GO[5]});X(g,'Chapter '+v.ch+', '+CHN[v.ch],x+120,67,{al:.5,c:P.fog[3]});
   G.heroes.forEach((h,i)=>{const X0=x+16+i*108,w=NAMES[i];rect(g,X0-1,84,102,62,P.ink);rect(g,X0,85,100,60,'#1a2148');rect(g,X0,124,100,21,'#241f40');CHARS.hero(g,w,X0+22,136,{t:s.t,look:v.look[w],pose:'idle',rim:'#ffb35c'});X(g,name(w),X0+42,90,{c:CRM[4]});const c=h.hp/h.max;rect(g,X0+41,103,54,5,P.ink);rect(g,X0+42,104,52*c,3,'#d0605a');X(g,Math.ceil(h.hp)+'/'+h.max,X0+42,111,{c:P.fog[3],ol:null});for(let j=0;j<slotsN();j++){const id=worn(w)[j];if(id)icon(g,id,X0+42+j*19,125)}});
   knots(g,v.knots,x+22,164);X(g,knotsLeft(v.knots)+' left',x+104,160,{c:CRM[3]});coins(g,x+30,186);X(g,time(v.time),x+104,186,{c:P.fog[3]});if(typeof SIDE!=='undefined'){const m=SIDE.fed();if(m)X(g,'Fed: '+m,x+30,202,{c:P.moss[5]})}X(g,G.net!=='off'?'Online':G.players===2?'Two players':keyName(KEYS[0].swap)+' swaps',x+226,186,{al:1,c:P.fog[2],ol:null})}},
 bag:{grid:1,items:()=>{const L=Object.keys(G.save.inv).filter(id=>G.save.inv[id]>0&&(ITEMS[id]||{}).kind!=='charm');return L.map(id=>({id,ok:()=>{const I=ITEMS[id]||{};if(!I.use||!G.heroes[1])return sfx('deny');go('give',{item:id})}}))},
  nav(s,k,L){const d={left:-1,right:1,up:-6,down:6}[k];if(d&&L.length){const n=s.sel+d;if(n>=0&&n<L.length){s.sel=n;sfx('move')}return 1}if(k==='tab'&&DEF.catch){sfx('ok');go('catch');return 1}return d?1:0},
  draw(g,s,L){dimmed(g);panel(g,60,34,360,196,'THE BAG');coins(g,380,48);for(let i=0;i<max(30,L.length);i++){const x=82+i%6*26,y=62+floor(i/6)*26;if(y>200)break;if(i===s.sel&&L.length)rect(g,x-3,y-3,22,22,GO[3]);rect(g,x-1,y-1,18,18,'#0a0c1c');rect(g,x,y,16,16,'#15172f');if(L[i]){icon(g,L[i].id,x,y);const n=G.save.inv[L[i].id];if(n>1)X(g,n,x+17,y+9,{al:1,c:GO[5]});zone(x-3,y-3,24,24,k=>{s.sel=i})}}
   const it=L[s.sel];if(it){icon(g,it.id,316,66);para(g,label(it.id),324,92,140,{al:.5,c:GO[4]});para(g,(ITEMS[it.id]||{}).desc||'',324,112,140,{al:.5,c:CRM[3]});if((ITEMS[it.id]||{}).use)X(g,'Enter: use it',324,186,{al:.5,c:P.fog[4]})}else para(g,'Nothing in it yet but sand.',324,100,130,{al:.5,c:P.fog[3]});hints(g,[['Q','catches'],['Esc','back']],258,208)}},
 give:{under:1,items:s=>[...G.heroes.map(h=>({n:name(h.who)+'  '+Math.ceil(h.hp)+'/'+h.max,off:h.hp>=h.max,ok:()=>{ITEMS[s.item].use(h);h.uiHp=h.hp;if(!--G.save.inv[s.item])delete G.save.inv[s.item];sfx('heal');back();const b=top();b.sel=clamp(b.sel,0,max(0,items(b).length-1))}})),{n:'Keep it',ok:back}],draw(g,s,L){shade(g,.6);panel(g,140,90,200,84,'WHO NEEDS IT?');list(g,s,L,152,106,176)}},
 quests:{any:1,nav(s,k){if(k==='ok'){back();return 1}},draw(g,s){dimmed(g);const F=G.save.flags,L=Object.values(QUESTS).map(q=>{const d=q.steps.filter(z=>F[z[0]]);return d.length?{q,done:F[q.done],t:d[d.length-1][1]}:0}).filter(Boolean).sort((a,b)=>(a.done?1:0)-(b.done?1:0)).slice(0,6);panel(g,80,24,320,218,'ERRANDS');if(!L.length)X(g,'Nobody has asked you for anything yet.',240,120,{al:.5,c:P.fog[3]});
   L.forEach(({q,done,t},i)=>{const y=44+i*31;if(done)rect(g,98,y+3,6,4,P.teal[3]);else bead(g,101,y+4);X(g,q.name,114,y,{c:done?P.fog[2]:GO[4]});para(g,t,114,y+12,270,{c:done?P.fog[1]:CRM[3],lh:9})})}},
 charms:{open(s){s.h=s.h||0},get ids(){return Object.keys(ITEMS).filter(k=>ITEMS[k].kind==='charm')},items:()=>DEF.charms.ids.map(id=>({id,ok(){}})),
  nav(s,k,L){const id=L[s.sel].id;if(k==='left'||k==='right'||k==='tab'){s.h=1-s.h;sfx('move');return 1}if(k==='ok'){const w=who(s.h),C=G.save.charms,o=who(1-s.h);if(!has(id)){sfx('deny');s.msg='Not found yet.'}else if(worn(w).includes(id)){C[w]=worn(w).filter(q=>q!==id);sfx('back');s.msg=''}else if(worn(w).length>=slotsN()){sfx('deny');s.msg=name(w)+' already wears '+slotsN()+'.'}else{C[o]=worn(o).filter(q=>q!==id);C[w]=[...worn(w),id];sfx('ok');s.msg=''}fit();return 1}return 0},
  draw(g,s,L){dimmed(g);panel(g,48,26,384,214,'CHARMS');NAMES.forEach((w,i)=>{const x=62+i*182,on=i===s.h;zone(x,40,174,34,k=>{if(k==='click')s.h=i});rect(g,x,40,174,34,on?GO[3]:P.ink);rect(g,x+1,41,172,32,on?'#2b2050':'#15172f');CHARS.face(g,w,x+5,45,{look:G.save.look[w]});X(g,name(w),x+36,44,{c:on?GO[5]:P.fog[3]});for(let j=0;j<slotsN();j++){const X0=x+122+(j+2-slotsN())*24;rect(g,X0-1,47,20,20,'#0a0c1c');const id=worn(w)[j];if(id)icon(g,id,X0+1,49)}X(g,worn(w).length+' of '+slotsN(),x+36,57,{c:P.fog[2],ol:null})});
   L.forEach(({id},i)=>{const x=62+i%2*182,y=82+floor(i/2)*(L.length>8?21:25),on=i===s.sel,f=has(id);zone(x,y,174,20,k=>{if(k==='hover')s.sel=i;else press('ok')});if(on)bar(g,x,y,174,21);if(f){icon(g,id,x+16,y+3);X(g,label(id),x+40,y+7,{c:on?GO[5]:CRM[3]});const b=NAMES.findIndex(w=>worn(w).includes(id));if(b>=0)CHARS.face&&(rect(g,x+159,y+7,8,8,P.ink),rect(g,x+160,y+8,6,6,b?P.gold[3]:P.teal[3]))}else{rect(g,x+16,y+3,16,16,'#0d0f22');X(g,'?',x+24,y+7,{al:.5,c:P.fog[1]});X(g,'Not found yet',x+40,y+7,{c:P.fog[1]})}if(on)bead(g,x+7,y+11)});
   const id=L[s.sel].id;para(g,s.msg||(has(id)?ITEMS[id].desc:'Somebody out there has it, or dropped it.'),240,187,350,{al:.5,c:s.msg?GO[4]:CRM[3]});hints(g,[['Enter','wear'],['Q','hero'],['Esc','back']],152,214)},move2:1},
 map:{any:1,nav(s,k){if(k==='ok'){back();return 1}},draw(g,s){if(typeof MAP!=='undefined')MAP.draw(g,s.t,G.save.ch);else dimmed(g);panel(g,12,240,230,24);X(g,(G.A&&G.A.name)||CHN[G.save.ch],24,248,{c:GO[4]});X(g,'Esc',232,248,{al:1,c:P.fog[3]})}},
 films:{items:()=>{const L=(G.save.films||[]).filter(id=>FILMS[id]&&!FILMS[id].hidden).map(id=>({n:FILMS[id].title||label(id),ok:()=>replay(id)}));return L.length?L:[{n:'Nothing remembered yet',ok:back}]},draw(g,s,L){dimmed(g);const n=9,o=clamp(s.sel-4,0,max(0,L.length-n));panel(g,110,24,260,218,'MEMORIES');list(g,{get sel(){return s.sel-o},set sel(v){s.sel=v+o}},L.slice(o,o+n),122,42,236);if(o)arrow(g,364,46,1,1);X(g,L.length>n?(s.sel+1)+' of '+L.length:'Watch it again. Nothing is lost by looking.',240,222,{al:.5,c:P.fog[2],ol:null})}},
 shop:{items:s=>[...s.L.map(q=>({q,off:0,ok:()=>buy(s,q)})),{n:'Leave',ok:back}],close(s){G.mode='play';s.res()},
  draw(g,s,L){dimmed(g);if(s.who)CHARS.big(g,s.who,84,271,{t:s.t,mood:s.t-(s.bt||-9)<1.4?'smile':'calm',talk:s.t<1.6||s.t-(s.bt||-9)<.8,rim:{c:'#ffb35c',dir:1}});const x=s.who?168:100,w=296,n=7,o=clamp(s.sel-3,0,max(0,L.length-n));panel(g,x,20,w,232,s.name||'SHOP');coins(g,x+w-40,34);X(g,s.line||'Have a look. Touching is free.',x+14,36,{c:P.fog[3]});
   L.slice(o,o+n).forEach((it,j)=>{const i=j+o,y=52+j*22,on=i===s.sel;zone(x+10,y,w-20,21,k=>{if(k==='hover')s.sel=i;else press('ok')});if(on)bar(g,x+10,y,w-20,20);if(it.q){const q=it.q,z=gone(q);icon(g,q.id,x+28,y+2);X(g,label(q.id)+(q.n>1?' x'+q.n:''),x+52,y+6,{c:z?P.fog[1]:on?GO[5]:CRM[3]});if(z)X(g,'Yours',x+w-20,y+6,{al:1,c:P.fog[2]});else{X(g,q.cost,x+w-34,y+6,{al:1,c:q.cost>G.save.coins?P.fog[2]:GO[4]});ICON.coin(g,x+w-32,y+3)}}else X(g,it.n,x+52,y+6,{c:on?GO[5]:CRM[3]});if(on)bead(g,x+19,y+9)});
   const q=L[s.sel].q;rect(g,x+12,210,w-24,1,GO[1]);if(s.msg&&s.t-s.mt<1.8)X(g,s.msg,x+14,217,{c:GO[4]});else if(q)para(g,(ITEMS[q.id]||{}).desc||'',x+14,217,w-28,{c:CRM[3]})}},
 settings:{items:()=>{const o=G.opt,vol=k=>({v:()=>round(o[k]*10),adj:d=>{o[k]=clamp(round(o[k]*10+d)/10)}}),pick=(k,V,N)=>({v:()=>N[max(0,V.indexOf(o[k]))],adj:d=>{o[k]=V[(V.indexOf(o[k])+d+V.length)%V.length]}});
   return[{n:'Music',...vol('music')},{n:'Sound',...vol('sfx')},{n:'Words appear',...pick('text',[.6,1,1.8,99],['Slowly','Normal','Quickly','At once']),d:'How fast talking is written out.'},{n:'Screen shake',...pick('shake',[0,.5,1],['Off','Half','Full'])},{n:'Flashes',...pick('flash',[0,1],['Off','On']),d:'Bright bursts in fights and films.'},{n:'Gentler fights',...pick('assist',[0,1],['Off','On']),d:'You take half damage. The story stays the same.'},
   {n:'Goals and hints',...pick('hints',[0,1,2,3],['Only if I ask','When stuck','Sooner','Always']),d:'When help comes by itself. Esc, then Hint, always asks for it.'},{n:'Player two',v:()=>G.net!=='off'?'Online':G.players===2?'Here with me':'The game',adj:()=>{if(G.net==='off'){G.players=3-G.players;if(G.players===1)G.lead=0;if(G.A)seat();hello()}},d:'Who plays the other hero. A friend can join or leave at any time.'},{n:'Full screen',v:()=>typeof document!=='undefined'&&document.fullscreenElement?'On':'Off',adj:full,d:'With a controller only, use the keyboard for this one.'},{n:'Keys and Buttons',ok:()=>go('keys')},{n:'Done',ok:back}]},close:saveOpt,
  draw(g,s,L){if(G.mode==='title')backdrop(g,s.t,1);else dimmed(g);panel(g,90,18,300,234,'SETTINGS');list(g,s,L,102,34,276,{vw:112,left:1});const d=L[s.sel].d;if(d)X(g,d,240,232,{al:.5,c:P.fog[3],ol:null})}},
 keys:{open(s){s.c=0},items:()=>[...ROW.map(a=>({a,ok(){}})),{n:'Back to how they were',ok:()=>{KEYS.forEach((k,i)=>{for(const a in k)delete k[a];Object.assign(k,DK[i])});Object.assign(BTN,clone(DB));saveOpt()}},{n:'Done',ok:back}],
  nav(s,k,L){const a=L[s.sel].a;if((k==='left'||k==='right')&&a){s.c=(s.c+(k==='left'?2:1))%3;sfx('move');return 1}if(k==='ok'&&a){if(s.c===2&&!BTN[a]||s.c===1&&a==='swap'){sfx('deny');return 1}cap={s,a,c:s.c};sfx('ok');return 1}return 0},
  draw(g,s,L){if(G.mode==='title')backdrop(g,s.t,1);else dimmed(g);panel(g,50,10,380,250,'KEYS AND BUTTONS');const T_={up:'Up',down:'Down',left:'Left',right:'Right',strike:'Strike',dodge:'Dodge',thread:'Hold thread',act:'Talk, use',swap:'Swap hero',menu:'Menu'},cx=[194,278,366];['Player one','Player two','Controller'].forEach((n,i)=>X(g,n,cx[i],26,{al:.5,c:P.fog[3]}));
   L.forEach((it,j)=>{const y=39+j*17+(it.a?0:3),on=j===s.sel;if(!it.a){zone(140,y,200,16,k=>{if(k==='hover')s.sel=j;else press('ok')});if(on)bar(g,140,y,200,15);X(g,it.n,240,y+4,{al:.5,c:on?GO[5]:CRM[3]});return}X(g,T_[it.a],64,y+4,{c:on?GO[5]:CRM[3]});
    for(let i=0;i<3;i++){const t=i===2?(BTN[it.a]?btnName(BTN[it.a]):'Stick'):i&&it.a==='swap'?'-':keyName(KEYS[i][it.a]),q=on&&s.c===i,wt=cap&&q;zone(cx[i]-38,y,76,16,k=>{s.sel=j;s.c=i;if(k==='click')press('ok')});rect(g,cx[i]-38,y,76,15,q?GO[3]:P.ink);rect(g,cx[i]-37,y+1,74,13,wt?P.rust[1]:q?P.rust[2]:'#171a36');X(g,wt?(floor(s.t*3)%2?'press one':''):t,cx[i],y+4,{al:.5,c:q?GO[5]:CRM[3]})}})}},
 wait:{under:1,items:s=>[...(NET.code&&NET.state!=='joining'&&NET.state!=='lost'?[{n:s.next?'Start Without Them':'Keep Playing',ok:()=>{const f=s.next;clearAll();if(f)f();else G.mode='play'}}]:[]),{n:'Stop',ok:()=>{leave();back()}}],back(){leave();back()},draw(g,s,L){shade(g,.7);s.sel=min(s.sel,L.length-1);const mine=L.length>1;panel(g,90,58,300,mine?154:112,mine?'READ THIS OUT':'ONE MOMENT');if(mine){rect(g,170,76,140,32,P.ink);X(g,NET.code,240,82,{k:2,al:.5,c:GO[5]});X(g,'The other player picks Play Together, then Join.',240,117,{al:.5,c:P.fog[3]})}
   const y=mine?132:86,m=(1+sin(s.t*1.4))/2;thread(g,150,y,150+m*70,y,s.t,2);thread(g,330,y,330-m*70,y,s.t,2);para(g,NET.msg||'Looking for the other end of the thread',240,y+9,270,{al:.5});list(g,s,L,160,mine?166:126,160)}}
};
const askDel=(s,i)=>ask('Delete story '+(i+1)+'? It cannot be brought back.',()=>{try{localStorage.removeItem(KEY(i+1))}catch(e){}while(top().id!=='slots')back();top().L=slots();sfx('cut')},{y:'Delete'});
const start_=(slot,mode)=>{const v=readSave(slot),f=()=>go('prev',{slot,v,mode});while(top()&&top().id!=='slots')back();mode.host?host(f):f()};
// leaving in the middle of a scene keeps the save from before it
const keep=()=>{if(G.net!=='guest'&&!G.test&&!G.runs&&G.A&&G.mode!=='title')saveGame()},quit=()=>{keep();leave();title()};if(typeof addEventListener==='function')addEventListener('pagehide',keep);
const full=()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch(e){}};
const gone=q=>{const I=ITEMS[q.id]||{};return /charm|cloth|pattern|trinket/.test(I.kind)&&has(q.id)};
const buy=(s,q)=>{const say=(m,k)=>{s.msg=m;s.mt=s.t;sfx(k)};if(gone(q))return say('You have that one.','deny');if(q.cost>G.save.coins)return say('Not enough buttons.','deny');G.save.coins-=q.cost;G.save.inv[q.id]=(G.save.inv[q.id]||0)+(q.n||1);s.bt=s.t;say((ITEMS[q.id]||{}).kind==='charm'?'Yours. Put it on under Charms.':/cloth|pattern|trinket/.test((ITEMS[q.id]||{}).kind)?'Yours. It is in the wardrobe now.':'Yours.','buy')};
const shop=(L,o={})=>new Promise(res=>{G.mode='menu';clearAll();go('shop',{L:L.map(q=>typeof q==='string'?{id:q}:q).map(q=>({n:1,cost:(ITEMS[q.id]||{}).cost||10,...q})),...o,res})});
let again=null;const replay=id=>{again=id;G.film={id,t:0,f:FILMS[id]};G.mode='film';emit('film',id)};
const dimmed=g=>shade(g,.74);
// what is behind the menus before a game starts
const backdrop=(g,t,dim)=>{if(typeof CINE!=='undefined'&&CINE.title)CINE.title(g,t);else{put(g,memo('ui_sky',()=>layer(W,H,g=>{grad(g,0,0,W,H,['#0b0e26','#11163a','#1b2352','#2b3a70','#1b2352']);for(let i=0;i<130;i++)px(g,hash(i,1)*W,hash(i,2)*150,hash(i,3)<.3?CRM[4]:P.night[5]);disc(g,150,96,44,44,CRM[3]);disc(g,147,93,40,40,CRM[4]);for(const[a,b]of[[-12,-12],[8,-12],[-12,9],[8,9]])disc(g,149+a,95+b,5,5,P.night[2]);for(let x=0;x<W;x++){const y=186+noise(x*.02,2)*26;rect(g,x,y,1,H-y,'#171b3e');px(g,x,y,'#3a4a80')}})),0,0);X(g,'NINE KNOTS',240,30,{k:4,al:.5,c:P.red[3]});knots(g,9,120,74,30);CHARS.hero(g,'rowan',130,226,{t,pose:'sit',dir:'up'});CHARS.hero(g,'wren',170,226,{t,pose:'sit',dir:'up'})}if(dim)shade(g,.7)};
// one save on the shelf
const card=(g,v,x,y,w,on,t,i)=>{rect(g,x,y,w,60,on?GO[3]:P.ink);rect(g,x+1,y+1,w-2,58,on?'#2a1f45':'#141731');if(on)for(let k=5;k<w-6;k+=6){rect(g,x+k,y+3,3,1,GO[2]);rect(g,x+k,y+56,3,1,GO[1])}if(!v){X(g,'Story '+(i+1),x+w/2,y+18,{al:.5,c:on?CRM[4]:P.fog[2]});X(g,'Empty',x+w/2,y+32,{al:.5,c:P.fog[1]});return}
 const l=v.look||{};rect(g,x+10,y+8,92,44,P.ink);rect(g,x+11,y+9,90,42,'#1f2a57');rect(g,x+11,y+40,90,11,'#1a1c3a');NAMES.forEach((q,j)=>CHARS.hero(g,q,x+(j?76:36),y+48,{t:on?t+j*.4:0,pose:on?'walk':'idle',dir:on?'side':'down',flip:!!j&&!on,look:l[q],bare:1}));thread(g,x+42,y+36,x+70,y+36,on?t:0,5);
 const N=v.names||{};X(g,(N.rowan||'Rowan')+' and '+(N.wren||'Wren'),x+114,y+9,{c:on?GO[5]:CRM[3]});X(g,'Chapter '+v.ch+': '+CHN[v.ch],x+114,y+23,{c:CRM[3]});const A=AREAS[v.area];X(g,(A&&(A.name||A.place))||'',x+114,y+36,{c:P.fog[3]});X(g,time(v.time||0),x+w-12,y+36,{al:1,c:P.fog[3]});knots(g,v.knots,x+w-86,y+14)};

/* ---------- charms at work (host only: MOD.update does not run for a guest) ---------- */
const fit=()=>{for(const h of G.heroes||[]){const m=100+charm(h.who,'hp');if(h.max!==m){h.hp=max(h.st==='down'?0:1,h.hp+max(0,m-h.max));h.max=m;h.hp=min(h.hp,m)}}G.reach=1+NAMES.reduce((s,w)=>s+charm(w,'reach'),0)-extra('reach')};
let mendT=0,meter=0;
MOD.enter.push(fit);MOD.update.push(dt=>{const[a,b]=G.heroes;if(!a||!b)return;for(const h of[a,b]){const w=h.who,o=h===a?b:a;
  // a hit gives part of itself back; it can still knock you down
  const was=h.uiHp===undefined?h.hp:h.uiHp,cut=charm(w,'guard');if(cut&&h.hp<was&&h.st!=='down')h.hp=min(h.max,h.hp+round((was-h.hp)*cut));h.uiHp=h.hp;
  if(h.st==='dodge'&&!h.uiD){h.uiD=1;h.cd*=1-min(.7,charm(w,'dodge'))}else if(h.st!=='dodge')h.uiD=0;
  const sp=charm(w,'speed');if(sp&&!G.busy&&(h.pose==='walk'||h.pose==='run')&&h.st==='free')move(h,h.vx*dt*sp,h.vy*dt*sp);
  if(charm(w,'wake')&&o.st==='down'&&h.st!=='down'&&hypot(o.x-h.x,o.y-h.y)<24&&!G.busy)o.ko+=dt*charm(w,'wake')}
 const m=charm(a.who,'mend')+charm(b.who,'mend')-extra('mend');if(m&&hypot(a.x-b.x,a.y-b.y)<44&&(mendT+=dt*m)>=1){mendT=0;for(const h of[a,b])if(h.st!=='down'&&h.hp<h.max)h.uiHp=++h.hp}});
MOD.event.push((k,a)=>{if(k==='meter'){const v=a[0],m=NAMES.reduce((s,w)=>s+charm(w,'meter'),0)-extra('meter');if(m&&v>meter&&G.net!=='guest')G.meter=min(100,v+(v-meter)*m);meter=G.meter===undefined?v:G.meter}});

/* ---------- small moments ---------- */
const toasts=[];let got=null,place=null,undo=null,lastPlace='',saved=-9;const toast=o=>{toasts.push(o)};
MOD.event.push((k,a)=>{if(k==='got'){if(a[0]==='coins')got={n:a[1]+(got&&G.t-got.t<1.4?got.n:0),t:G.t};else toast({k:'got',id:a[0],n:a[1]||1})}else if(k==='saved')saved=G.t;else if(k==='knot')undo={n:a[0],t:G.t};
 else if(k==='film'){const F=G.save.films||(G.save.films=[]);if(!again&&!F.includes(a[0]))F.push(a[0])}else if(k==='filmEnd'&&again){again=null;G.film=null;G.mode='menu';if(G.A&&G.A.music)music(G.A.music)}
 else if(k==='area'){const A=AREAS[a[0]],n=A&&(A.name||A.place);if(n&&n!==lastPlace){lastPlace=n;place={n,s:'Chapter '+(A.ch||G.save.ch)+': '+CHN[A.ch||G.save.ch],t:-1}}}});
const overlay=g=>{if(G.mode==='menu')return;const t=G.t;
 if(place&&place.t<0&&G.busy>0&&!G.lock)place.w=t;/* a scene is on: wait until its black bars have opened */
 if(place&&!G.film&&G.fade<.5&&(place.t>=0||t-(place.w??-9)>.35)){if(place.t<0)place.t=t;const s=t-place.t,u=ease(s/.5)*(1-ease((s-3)/.5));if(s>3.5)place=null;else{const w=max(textW(place.n,2),textW(place.s))+44,x=round(lerp(-w-6,10,u));put(g,cloth_(w,38),x-2,8);X(g,place.n,x+22,14,{k:2,c:GO[5]});X(g,place.s,x+22,34,{c:P.fog[4]});bead(g,x+12,22);thread(g,-2,22,x+7,22,t,2)}}
 const s=t-saved;if(s>=0&&s<1.7&&!undo){const x=W-26,y=12,n=floor(s*9);for(let i=0;i<7;i++)if(i<n)rect(g,x-24+i*5,y+(i%2?1:0),3,1,GO[4]);const nx=x-24+min(35,s*45);line(g,nx,y,nx+7,y-3,P.stone[5]);X(g,'Saved',W-8,18,{al:1,c:P.fog[4]})}
 if(got){const z=t-got.t;if(z>1.8)got=null;else{const y=round(26+lerp(-30,0,ease(z/.2)*(1-ease((z-1.5)/.3)))),w=textW('+'+got.n)+30;rect(g,W-w-6,y,w,16,P.ink);ICON.coin(g,W-w-5,y+1);X(g,'+'+got.n,W-12,y+4,{al:1,c:GO[4]})}}
 const q=toasts[0];if(q&&!undo){if(q.t0===undefined)q.t0=t;const s=t-q.t0,D=q.k==='got'?2.8:3.4,u=ease(s/.28)*(1-ease((s-D)/.28));if(s>D+.3)toasts.shift();else if(q.k==='note'){const w=textW(q.t)+34,y=round(lerp(-24,8,u));panel(g,W/2-w/2,y,w,22);X(g,q.t,W/2,y+7,{al:.5})}
  else{const I=ITEMS[q.id]||{},L=wrap(I.desc||'',190),h=30+L.length*12,w=max(textW(label(q.id))+90,min(250,max(0,...L.map(l=>textW(l)))+58)),x=round(W/2-w/2),y=round(lerp(-h-6,30,u));put(g,cloth_(w,h),x-2,y-2);icon(g,q.id,x+14,y+h/2-8+round(sin(t*4)));X(g,label(q.id)+(q.n>1?' x'+q.n:''),x+42,y+9,{c:GO[4]});L.forEach((l,i)=>X(g,l,x+42,y+22+i*12,{c:CRM[3]}));if(s<.9)for(let i=0;i<10;i++){const a=i/10*TAU,r=8+s*34;px(g,x+22+cos(a)*r,y+h/2+sin(a)*r*.8,GO[s<.5?5:3])}}}
 if(undo)knotScene(g,t-undo.t,undo.n)};
// the thread is drawn right across the screen; the newest knot loosens, lets go, and a ripple runs out both ways
const knotScene=(g,s,n)=>{if(s>5){undo=null;return}const a=ease(s/.6)*(1-ease((s-4.3)/.7));shade(g,.8*a);if(a<.5)return;const y=122,x0=88,gap=38,i0=n,u=ease((s-1.1)/1.5),r=s-2.2;
 for(let x=-4;x<W+4;x++){const d=abs(x-(x0+i0*gap)),w=r>0?sin(d*.09-r*12)*7*Math.exp(-abs(d-r*190)*.018)*Math.exp(-r*.7):0,Y=y+sin(x*.03+s)*2+w;rect(g,x,Y,1,3,P.red[1]);rect(g,x,Y,1,2,(x+floor(s*40))%31<4?P.red[5]:P.red[3])}
 for(let i=0;i<9;i++){const x=x0+i*gap,Y=y+sin(x*.03+s)*2;if(i<n){disc(g,x,Y+1,7,6,P.ink);disc(g,x,Y+1,6,5,P.red[2]);disc(g,x-1,Y,4,3,P.red[3]);line(g,x-4,Y+3,x+3,Y-3,P.red[1]);line(g,x-3,Y+4,x+4,Y-2,P.red[4]);px(g,x-3,Y-2,P.red[5])}
  else if(i===n){if(u<1){const m=u*u;for(let k=0;k<3;k++){const R=6+m*(16+k*9),sq=(1-u*.85)*(.75-k*.12);for(let j=0;j<TAU;j+=1/R){if(j/TAU<u*.55)continue;const c=P.red[k===1?4:k?2:3];px(g,x+cos(j+k*2+s)*R,Y-m*10*(k-1)+sin(j+k*2+s)*R*sq,c);if(u<.4)px(g,x+cos(j+k*2+s)*R,Y+1-m*10*(k-1)+sin(j+k*2+s)*R*sq,P.red[1])}}}}
  else rect(g,x-1,Y-1,3,1,P.red[4])}
 if(s>1.4&&s<4.4)for(let i=0;i<26;i++){const z=clamp((s-1.4)/2.8),A=hash(i,1)*TAU,R=ease(z*1.6)*(20+hash(i,2)*70);if(hash(i,3)>z*z)px(g,x0+i0*gap+cos(A)*R,y+sin(A)*R*.7-z*16,i%3?P.red[4]:GO[4])}
 if(s>2.5&&s<4.7)X(g,n?knotsLeft(n)+' left':'The last knot',W/2,166,{k:2,al:.5,c:CRM[4]})};
if(MOD.top)MOD.top.push(overlay);

/* ---------- the menu object core talks to ---------- */
let warmT=0;
const handle=k=>{const s=top();if(!s)return;const D=DEF[s.id];
 if(cap){const c=cap;if(k.code){if(c.c<2){cap=null;if(k.code!=='Escape'||c.a==='menu'){bind(c.c,c.a,k.code);sfx('ok')}else sfx('back')}else if(k.code==='Escape'){cap=null;sfx('back')}}else if(k.btn!==undefined){cap=null;if(c.c===2){bindBtn(c.a,k.btn);sfx('ok')}else sfx('back')}return}
 if(k.code||k.btn!==undefined)return;if(k.ch){if(D.type){D.type(s,k.ch);s.keyed=1}return}if(k==='del'&&D.type){D.type(s,'del');return}
 const L=items(s);if(D.nav&&D.nav(s,k,L))return;if(k==='back'){if(D.back)return D.back(s);sfx('back');back();return}if(k==='del'&&D.del){D.del(s);return}if(!L||!L.length)return;const it=L[s.sel];
 if(D.move2&&(k==='up'||k==='down')){s.sel=(s.sel+(k==='up'?-2:2)+L.length)%L.length;sfx('move');return}
 if(k==='up'||k==='down'){step1(s,L,k==='up'?-1:1);sfx('move')}else if((k==='left'||k==='right')&&it.adj){it.adj(k==='left'?-1:1);sfx('move')}else if(k==='ok'){if(it.off)return sfx('deny');if(it.adj)it.adj(1);if(it.ok){sfx('ok');it.ok()}}};
const M={step(dt){if(!sc.length)go(G.mode==='title'?'title':'pause');poll();const q=Q;Q=[];for(const k of q){if(!inMenu())break;handle(k)}const s=top();if(s)s.t+=dt},
 draw(g){hot=[];const s=top();if(!s)return;if(DEF[s.id].under){let i=sc.length-1;while(i>0&&DEF[sc[i].id].under)i--;const b=sc[i];DEF[b.id].draw(g,b,items(b));hot=[]}DEF[s.id].draw(g,s,items(s));if(G.mode==='title')overlayNotes(g)},
 open(id){if(G.fade>.3)return;clearAll();Q=[];PB.length=0;G.mode='menu';go(id||'pause');sfx('open')}};
const overlayNotes=g=>{const k=place;place=null;overlay(g);place=k};
if(MOD.top)MOD.top.push(()=>{if(G.mode==='play')CHARS.warm(G.save.look,2)}); // bake the walk and fight frames in spare moments
setMenu(M);S.shop=shop;
return{screens:DEF,kit:{X,para,list,panel,hints,shade,backdrop,dimmed,bar,bead,zone,knots,arrow,wrap},go,back,ask,tell,fresh,fit,slots,top,CHN,
 open:M.open,shop,name,charm,toast,title,press,pack,unpack,free,label,icon,panel,screen:()=>top()&&top().id,state:()=>top(),keyName,get place(){return place}}})();
