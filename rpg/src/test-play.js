// Run with node src/test-play.js after node build.js. Isolated Chrome profile.
// Accelerate the clock, walk using key events, recognise a closed timing ring by its pixels.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
async function chrome(run,url=require('url').pathToFileURL(path.resolve(__dirname,'../emberfall-8bit.html')).href){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ember-play-'));
  const ch=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','about:blank'],{stdio:'ignore'});
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  try{
    const portfile=path.join(dir,'DevToolsActivePort');
    let port;for(let i=0;i<120&&!port;i++)try{port=parseInt(fs.readFileSync(portfile,"utf8"));}catch(e){await sleep(100);} // Chrome may still be writing it
    const t=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page');
    const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
    let id=0;const w={},errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){w[m.id](m);delete w[m.id];}else if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
    const cmd=(method,params={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method,params}));});
    const ev=async expression=>{const r=(await cmd('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value;};
    const size=(width,height)=>cmd('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await cmd('Page.enable');await cmd('Runtime.enable');await size(1366,768);await cmd('Emulation.setFocusEmulationEnabled',{enabled:true});
    const open=async(u=url)=>{await cmd('Page.navigate',{url:u});await sleep(480);};
    await run({ev,cmd,open,size,sleep,errs});
    if(errs.length)throw Error(errs[0]);
  }finally{ch.kill();}
}
module.exports=chrome;
function clock(){
  let seed=Number(location.search.slice(1))||3;
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  let frame,now=0,serial=0;const queue=new Map();
  window.requestAnimationFrame=f=>{frame=f;};
  window.setTimeout=(f,ms=0,...args)=>{queue.set(++serial,{at:now+ms,f:()=>f(...args)});return serial;};
  window.clearTimeout=n=>queue.delete(n);
  let bright=0;
  const rect=CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){
    if(w===2&&h===2&&this.canvas.id==='cv'&&this.fillStyle==='#fff0c9')bright++;
    return rect.apply(this,arguments);
  };
  window.tick=(ms=40)=>{
    bright=0;now+=ms;
    for(const [id,t] of queue)if(now>=t.at&&queue.delete(id))t.f();
    frame(now);return bright;
  };
}
function player(){
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  const tap=(c='KeyE')=>{key(c,true);key(c,false);};
  const walk=(x,y,t)=>{const c=Math.abs(x)>Math.abs(y)?x>0?'ArrowRight':'ArrowLeft':y>0?'ArrowDown':'ArrowUp';key(c,true);tick(t);key(c,false);};
  const log=[];let fight=0,lost=0,reach=0,mode='',night=0,last='',route=[],previous='',stuck=0;
  const bag=(s)=>{
    tap('KeyI');
    const use=id=>all('.list button').find(b=>b.children[1].textContent===STORY.items[id].name)?.click();
    for(const id of ['sword_iron','coat_mail','coat_dawn','sword_ember'])if(s.items[id]&&(STORY.items[id].atk>STORY.items[s.weapon].atk||STORY.items[id].def>STORY.items[s.armor].def))use(id);
    if(s.hp<s.maxHp*.8)for(const id of ['salve','greatsalve','stew'])if(s.items[id]&&s.hp<s.maxHp*.8)use(id);
    if(s.mp<12&&s.items.tonic)use('tonic');
    all('.tabs button')[3].click();
    for(const i of [1,1,5,5,2,3,4])if(all('.list button')[i]?.textContent.includes('+'))all('.list button')[i].click();
    tap('Escape');
  };
  const routePlan=('hearthgarden $salve village $tonic $salve rowan_house $salve @rowan village whisperwood $seed_emberroot $moonberry $greatsalve $tonic deepgrove $tonic $greatsalve !boss_grove whisperwood village smithy @bram village marsh $bellclapper $ironore $greatsalve $tonic sunken_shrine $page $greatsalve !boss_tide marsh village pass $greatsalve mine1 $tonic mine2 $locket $greatsalve deep_forge $tonic !boss_deep mine2 mine1 pass village !long_night pass lamphouse !dream !dream_end pass village rowan_house @rowan village pass frostpeak $coat_dawn $greatsalve citadel_hall $tonic $sword_ember $greatsalve throne $greatsalve !boss_king').split(' ');
  const avoid=new Set();
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  function pathTo(m,s,goal){
    const h=GAME.hero,sx=Math.floor(h.x/16),sy=Math.floor((h.y-3)/16),on=o=>(!o.if||s.flags[o.if])&&(!o.unless||!s.flags[o.unless]);
    const block=new Set(avoid),put=(x,y)=>block.add(y*100+x);
    for(const p of m.props.filter(on)){
      const d=ARTW.PROPS[p.id];if(d?.solid)for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++)put(p.x+x,p.y+y);
    }
    for(const c of [...m.chests,...m.npcs.filter(on)])put(c.x,c.y);
    const target=goal[0]==='@'?m.npcs.find(n=>n.id===goal.slice(1)):goal[0]==='$'?m.chests.find(c=>c.item===goal.slice(1)):null;
    const trig=m.triggers.find(t=>t.key===goal.slice(1));
    const warp=m.warps.filter(w=>w.to===goal);
    for(const w of m.warps)if(!warp.includes(w))put(w.x,w.y);
    const q=[[sx,sy,[]]],seen=new Set([sy*100+sx]);
    for(const [x,y,p] of q){
      if(target&&Math.abs(x-target.x)+Math.abs(y-target.y)===1)return p.concat([{face:target}]);
      if(trig&&x>=trig.x&&y>=trig.y&&x<trig.x+trig.w&&y<trig.y+trig.h||warp.some(w=>x===w.x&&y===w.y))return p;
      for(const [dx,dy]of dirs){
        const a=x+dx,b=y+dy,k=b*100+a,t=m.tiles[b]?.[a];
        if(!t||seen.has(k)||!warp.some(w=>w.x===a&&w.y===b)&&(block.has(k)||ARTW.TILE_SOLID.has(t)))continue;
        seen.add(k);q.push([a,b,p.concat([{x:a*16+8,y:b*16+12}])]);
      }
    }
    throw Error('No route '+s.map+' at '+[sx,sy]+' to '+goal);
  }

  function play(){
    const s=GAME.S,h=GAME.hero,m=GAME.mode,over=$('#over');
    if(!over.hidden){
      const title=over.querySelector('h1').textContent;
      if(['DAWN','HEARTH AND HOME','THE LONG VIGIL'].includes(title)){
        over.querySelector('button').click();$('#titleBtns button').click();tick();
        if(!GAME.S?.flags.hollow_down||GAME.S.quests.main!==9||GAME.S.map!=='hollow')throw Error('Continue lost the ending choice');
        return {title,fight,lost,steps:s.steps,gone:s.flags.tobin_gone,reach,night,continued:GAME.S.map};
      }
      if(title==='YOU FELL'&&++lost>25)throw Error('Too many defeats');
      log.push(title);over.querySelector('button').click();tick();return;
    }
    if(m==='title'){$('#titleBtns button').click();tick();return;}
    if(mode!==m){
      if(m==='battle')log.push('Fight '+ ++fight+' '+s.map+' Lv '+s.lvl+' '+s.weapon+' HP '+s.hp+'/'+s.maxHp+' '+JSON.stringify(s.up));
      if(m==='reach')log.push('Reach '+ ++reach);
      if(m==='world'){route=[];if(!s.vigil)bag(s);}
      if(mode==='keep')key('KeyE',false);
      mode=m;
    }
    if(m==='script'&&!$('#dlg').hidden){
      if($('#picks button')){$('#picks button').click();}
      else{if($('#more').hidden)tap();const line=$('#txt').textContent;if(/Posy and Arlo|crown comes off/.test(line))log.push(line);tap();}
    }else if(m==='menu'&&!$('#menu').hidden){
      if(s.gold<240&&s.items.moonberry){all('.tabs button')[1].click();all('.list button').find(b=>b.textContent.startsWith('Moonberry x'))?.click();all('.tabs button')[0].click();}
      if(!s.items.sword_iron&&s.gold>=240)all('.list button')[0].click();
      tap('Escape');
    }else if(m==='battle'){
      const b=all('.bt-b:not(.off)'),find=n=>b.find(v=>v.querySelector('span')?.textContent===n);
      if(b.length){
        let a;
        if(find('Guard')||find('Hold')){
          a=b.find(v=>v.classList.contains('hint')&&(!$('.bt-msg').textContent.includes('Tobin')));
          if(!a&&s.skills.includes('rootmend')&&s.mp>=STORY.skills.rootmend.mp&&s.hp<s.maxHp*.53&&!s.flags.tobin_gone)a=find('Skill');
          if(!a&&s.hp<s.maxHp*.44&&(s.items.greatsalve||s.items.salve||s.items.stew))a=find('Item');
          if(!a&&s.skills.includes('forgeblow')&&['throne','hollow'].includes(s.map)&&s.mp>=STORY.skills.forgeblow.mp)a=find('Skill');
          if(!a&&s.skills.includes('forgeblow')&&['throne','hollow'].includes(s.map)&&s.mp<9&&s.items.tonic)a=find('Item');
        }
        (a||(s.mp<9&&s.hp>=s.maxHp*.44&&find('Lamp Tonic'))||find('Great Salve')||find("Odette's Stew")||find('Salve')||(s.hp<s.maxHp*.53&&!s.flags.tobin_gone&&find('Rootmend'))||find('Forgeblow')||b[0]).click();
      }else if($('.bt-t.on:not(.off)')||$('.bt-next.go'))tap();
      else if($('.bt-t:not(.off)'))$('.bt-t:not(.off)').click();
      if(tick()>=49&&GAME.mode==='battle'&&!$('.bt-b,.bt-t'))tap();return;
    }else if(m==='keep'){if(!$('#goal').offsetHeight){for(let i=0;i<6;i++)tick();if(!$('#goal').offsetHeight)throw Error('Missing lamp prompt');}key('KeyE',true);}
    else if(m==='reach'){
      const [x,y]=[[12,16],[10,13],[12,11]][reach-1],dx=x*16+8-h.x,dy=y*16+13-h.y;
      if(reach===2&&Math.abs(dx)>2)walk(dx,0,50);
      else if(reach===3&&Math.abs(dy)>2)walk(0,dy,50);
      else walk(dx,dy,50);return;
    }else if(m==='world'){
      if(s.vigil&&s.vigil.night!==night){night=s.vigil.night;routePlan.splice(0,routePlan.length,'!vigil_edge');log.push('Night '+night);}
      if(s.map==='hollow'&&night>0){night=-night;routePlan.splice(0,routePlan.length,'$greatsalve','$stew','!boss_hollow','@aldric');}
      const goal=routePlan[0];
      if(!goal)throw Error('Out of route at '+s.map);
      if(goal===s.map||goal==='!long_night'&&s.flags.long_night_done||goal==='!dream'&&s.map==='dream'||goal==='!dream_end'&&s.flags.dream_done||goal==='!boss_hollow'&&s.flags.hollow_down||goal.startsWith('!boss_')&&s.flags['spark_'+goal.slice(6)]){
        routePlan.shift();route=[];last='';return;
      }
      if(s.map==='dream'&&$('#goal').textContent.includes('Lamphouse')&&last==='!dream_end'&&route.length>2){for(let i=0;i<6;i++)tick();if($('#goal').textContent.includes('Lamphouse'))throw Error('Wrong goal');}
      if(h.act){tick();return;}
      if(goal!==last){avoid.clear();log.push(s.map+' -> '+goal+' Lv '+s.lvl+' '+s.gold+'g');last=goal;}
      if(!route.length)route=pathTo(MAPS[s.map],s,goal);
      const p=route[0];
      if(!p){tick();return;}
      if(p.face){
        walk(p.face.x*16+8-h.x,p.face.y*16+12-h.y,8);tap();routePlan.shift();route=[];last='';return;
      }
      const dx=p.x-h.x,dy=p.y-h.y,d=Math.max(Math.abs(dx),Math.abs(dy));
      if(d<.6){route.shift();return;}
      const pos=[h.x,h.y].join();
      if(pos===previous){if(++stuck>9){avoid.add(Math.floor(p.y/16)*100+Math.floor(p.x/16));route=[];stuck=0;return;}}else stuck=0;
      previous=pos;
      key('ShiftLeft',true);walk(dx,dy,Math.min(50,d/.118));key('ShiftLeft',false);return;
    }
    tick(50);
  }
  $('#titleBtns button').click();
  window.chunk=()=>{
    for(let i=0;i<600;i++){const done=play();if(done)return {done,log};}
    return {log:log.splice(0),state:[mode,GAME.S.map,routePlan[0],GAME.hero.x,GAME.hero.y,$('#battleUI').innerText.slice(0,65)]};
  };
}
if(require.main===module)chrome(async({cmd,ev,open,errs})=>{
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:'('+clock+')()'});
  await open();await ev('('+player+')()');
  for(let i=0;i<200;i++){
    const {log,state,done}=await ev('chunk()').catch(async e=>{console.error(await ev("[GAME.mode,GAME.S?.map,GAME.S?.quests,document.body.innerText.slice(-400)]"));throw e;});
    if(log.length)console.log(log.join('\n'));
    if(errs.length)throw Error(errs[0]);
    if(done){console.log(done);if(!done.gone||done.reach!==3||Math.abs(done.night)!==10957)throw Error('Incomplete');return;}
    if(i%12===0)console.log(state);
  }
  throw Error('Timeout');
}).catch(e=>{console.error(e);process.exitCode=1;});
