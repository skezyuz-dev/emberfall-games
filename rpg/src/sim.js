module.exports=function(STORY,rnd,read){
// skilled times 85% and guards every surge; average times 60% and guards half; the masher presses keys at random.

class El{constructor(){this.kids=[];this.style={};this.className='';this.text='';}appendChild(c){this.kids.push(c);return c;}replaceChildren(){this.kids=[];}setAttribute(){}scrollIntoView(){}getContext(){return ink2;}get textContent(){return this.text;}set textContent(v){this.kids=[];this.text=String(v);}}
const ink2=new Proxy({},{get:()=>()=>({data:[]}),set:()=>true}),stage=new El(),fakeMath=Object.create(Math,Object.getOwnPropertyDescriptors(Math));fakeMath.random=()=>rnd();
const env={document:{head:new El(),createElement:()=>new El(),getElementById:()=>stage},STORY,AUDIO:{sfx(){},music(){}},ARTC:{icon(){},hero(){},foe(){}},ARTW:{backdrop(){}},Math:fakeMath,matchMedia:()=>({matches:false})};
const REAL=new Function(...Object.keys(env),read('battle.js').replace('get active','get B(){return B;},get active')+';return BATTLE')(...Object.values(env));
const PLAYERS={skilled:{time:.85,guard:1,see:1},average:{time:.6,guard:.5,see:.8},masher:{mash:true}};
function duel(ids,S,who,o={}){
  const p=PLAYERS[who],B=()=>REAL.B;let end=null,ms=0,gap=0,seen=null,press=false,rounds=0;
  REAL.start({foes:ids,biome:'cave',S,boss:!!STORY.foes[ids[0]].boss,party:o.pair?{role:'host',hay:!o.alone,send(){}}:o.alone?undefined:{role:'ai'},onEnd:x=>{end=x;}});
  const ok=()=>REAL.key('ok'),label=l=>{const i=B().menu.opts.findIndex(q=>q.label===l&&!q.off);if(i<0)return false;B().menu.i=i;ok();return true;};
  const act=()=>{
    const b=B(),m=b.menu,first=m.opts[0];
    if(p.mash){if(m.opts.every(q=>q.off))return REAL.key('back');m.i=rnd()*m.opts.length|0;return ok();}
    if(!m.main){if(m.opts[m.i].off)m.i=m.opts.findIndex(q=>!q.off);ok();return;}
    rounds++;const hp=S.hp/S.maxHp,charged=b.foes.some(f=>f.hp>0&&f.charge&&f.aim===0),can=(s,keep)=>S.skills.includes(s)&&S.mp>=STORY.skills[s].mp+keep;
    const sub=(menu,name)=>{label(menu);if(B().menu&&label(name)){if(B()&&B().menu&&!B().menu.main){const m=B().menu;if(m.opts[m.i].off)m.i=m.opts.findIndex(q=>!q.off);ok();}return true;}return false;};
    if(charged&&rnd()<p.guard)return label('Guard')||label('Hold');
    if(b.vigil)return label('Strike');
    if(hp<.45&&rnd()<p.see){for(const it of['greatsalve','stew','salve'])if(S.items[it])return sub('Item',STORY.items[it].name);if(can('rootmend',0))return sub('Skill',STORY.skills.rootmend.name);}
    if(S.mp<9&&S.items.tonic&&S.skills.length>1&&rnd()<p.see)return sub('Item',STORY.items.tonic.name);
    if(can('forgeblow',6)&&rnd()<p.see)return sub('Skill',STORY.skills.forgeblow.name);
    if(o.alone&&can('embercut',6))return sub('Skill',STORY.skills.embercut.name);
    label('Twin Flame')||label('Attack');
  };
  for(;!end&&ms<2e6;ms+=20){
    REAL.update(20);const b=B();if(!b||end)break;
    if(o.pair&&b.asking&&!b.cmds[1]&&S.hp2>0){
      const ally=b.foes.some(f=>f.charge&&f.aim===1);
      const target=S.hp<=0?0:1,heal=['greatsalve','salve'].find(k=>S.items[k]>0);
      let cmd={act:'attack',target:0};
      if(ally&&rnd()<p.guard)cmd={act:'guard'};
      else if((!S.hp||S.hp2<S.maxHp*.45)&&heal&&rnd()<p.see)cmd={act:'item',item:heal,target};
      else if(S.skills.includes('forgeblow')&&S.mp2>=STORY.skills.forgeblow.mp+6&&rnd()<p.see)cmd={act:'skill',skill:'forgeblow',target:0};
      REAL.net({b:b.bid,t:'cmd',r:b.round,...cmd});
    }
    if(b.menu){act();continue;}
    if(b.over){ok();continue;}
    if(p.mash){if((gap-=20)<=0){gap=90+rnd()*160;ok();}continue;}
    const t=b.tm;if(t&&t!==seen){seen=t;if(o.pair&&!t.fake)REAL.net({b:b.bid,t:'tm',c:t.id,g:rnd()<p.time});press=t.fake?rnd()<(1-p.time)*.5:rnd()<p.time;}
    if(t&&press&&!t.res&&t.left<(t.fake?120:50)){ok();press=false;}
  }
  REAL.update(20);return{win:end==='win',ms,rounds,left:S.hp/S.maxHp,end};
}
const hero=k=>{const n=k.lvl-1;return{up:{...k.up},hp:60+10*n,maxHp:60+10*n,mp:20+4*n,maxMp:20+4*n,hp2:60+10*n,mp2:20+4*n,atk:8+2*n,def:2+n,lvl:k.lvl,xp:0,gold:0,items:{...k.items},flags:{...k.flags},weapon:k.weapon,armor:k.armor,skills:[...k.skills],who:'player1',quests:{}};};
const KEPT={skilled:5,average:3,masher:0};
function rate(ids,k,who,N,o={}){let w=0,ms=0,left=0,used=0,rounds=0;const all=n=>Object.values(n).reduce((a,b)=>a+b,0);
  for(let i=0;i<N;i++){const S=hero(k);if(k.gone){S.flags.tobin_gone=S.flags.king_down=true;Object.keys(STORY.memories).slice(0,o.kept??KEPT[who]).forEach(m=>S.flags['kept_'+m]=true);}
    const r=duel(ids,S,who,{alone:!!k.gone,pair:o.pair});w+=r.win;ms+=r.ms;rounds+=r.rounds;if(r.win)left+=(r.left+(k.gone?r.left:S.hp2/S.maxHp))/2;used+=all(k.items)-all(S.items);}
  return{win:w/N,sec:ms/N/1000,rounds:rounds/N,left:w?left/w:0,used:used/N};}
const SK=['embercut','rootmend','tidemirror','forgeblow'],KIT=(lvl,weapon,armor,skills,salve,greatsalve,tonic)=>({lvl,weapon,armor,skills:SK.slice(0,skills),items:{salve,greatsalve,tonic}});
const K={ // what a player who does not grind has on reaching each boss
  thornmother:KIT(4,'sword_rust','coat_wool',1,6,1,1),drownedbell:KIT(6,'sword_iron','coat_wool',2,5,3,1),cinderwyrm:KIT(7,'sword_iron','coat_wool',2,5,3,2),
  king:KIT(10,'sword_ember','coat_mail',4,4,5,3),hollow:{...KIT(11,'sword_ember','coat_mail',4,3,4,3),gone:true}};
// Spend only points available at the listed level, including both damage and utility moves.
K.thornmother.up={strike:1,embercut:1};
K.drownedbell.up={strike:2,embercut:1,rootmend:1};
K.cinderwyrm.up={...K.drownedbell.up};
K.king.up={...K.cinderwyrm.up,forgeblow:2,tidemirror:1};
K.hollow.up={...K.king.up};

return {K,KIT,SK,rate,duel,hero};
};
