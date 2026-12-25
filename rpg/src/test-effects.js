// Draw all 24 rank / move combinations with Chrome's real canvas. No save data.
const chrome=require('./test-play');
function sample(){
  const sheet=document.createElement('canvas');sheet.width=640;sheet.height=720;
  const g=sheet.getContext('2d'),cv=document.createElement('canvas');cv.width=480;cv.height=270;
  const ctx=cv.getContext('2d'),cost=[],moves=['strike','twin','embercut','rootmend','forgeblow','tidemirror'];
  for(const [row,id]of moves.entries())for(let rank=0;rank<4;rank++){
    const S={lvl:10,hp:80,maxHp:150,mp:60,maxMp:60,hp2:150,mp2:60,atk:25,def:10,items:{},flags:{},weapon:'sword_ember',armor:'coat_mail',skills:Object.keys(STORY.skills),up:{[id==='twin'?'strike':id]:rank}};
    BATTLE.start({foes:['king'],biome:'citadel',boss:true,S,party:id==='twin'?{role:'ai'}:null,onEnd(){}});
    let t=0;
    const frame=()=>{
      const then=performance.now();BATTLE.update(20);BATTLE.draw(ctx,t+=20);cost.push(performance.now()-then);
    };
    for(let i=0;i<240&&!document.querySelector('.bt-b');i++)frame();
    const pick=label=>[...document.querySelectorAll('.bt-b')].find(b=>b.textContent.startsWith(label)).click();
    if(id==='twin')pick('Twin Flame');
    else if(id==='strike')pick('Attack');
    else{pick('Skill');pick(STORY.skills[id].name);}
    const at={strike:820,twin:1430,embercut:1160,rootmend:1120,forgeblow:1760,tidemirror:1020}[id];
    for(let i=0;i<at/20;i++)frame();
    g.drawImage(cv,['tidemirror','rootmend'].includes(id)?260:66,88,160,120,rank*160,row*120,160,120);
  }
  cost.sort((a,b)=>a-b);
  return {frames:cost.length,p95:cost[Math.floor(cost.length*.95)],sheet:sheet.toDataURL()};
}
chrome(async({cmd,open,ev})=>{
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>{};'});
  await open();const r=await ev('('+sample+')()');
  console.log(r.frames,'frames, 95th percentile',r.p95.toFixed(2),'ms');
  if(process.argv.includes('--preview'))console.log(r.sheet);
}).catch(e=>{console.error(e);process.exitCode=1;});
