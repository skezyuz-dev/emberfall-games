// Plays the built file from a new game, and from the king through the Vigil to an ending. Exit code 1 if it cannot be finished.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const file=path.resolve(process.argv[2]),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ember-')),PORT=9556;
const ch=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+dir,'--no-first-run','--mute-audio','about:blank'],{stdio:'ignore'});
const zz=ms=>new Promise(r=>setTimeout(r,ms));
async function page(){
  const t=await(await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`,{method:'PUT'})).json(),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const w={},errs=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)w[m.id](m);else if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
  const cmd=(method,params={})=>new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method,params}));});
  const ev=async x=>{const r=(await cmd('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value;};
  await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await cmd('Emulation.setFocusEmulationEnabled',{enabled:true});
  await cmd('Page.navigate',{url:'file:///'+file.replace(/\\/g,'/')});await zz(1500);
  await ev(fs.readFileSync(path.join(__dirname,'../boot-helpers.js'),'utf8'));
  return{ev,cmd,errs,shot:async n=>fs.writeFileSync(path.join(__dirname,n+'.png'),Buffer.from((await cmd('Page.captureScreenshot',{format:'png'})).result.data,'base64'))};
}
(async()=>{
  let ok=false;try{
    await zz(1500);const A=await page();
    console.log('new game:',await A.ev('begin()'));
    for(const id of await A.ev('Object.keys(MAPS)')){await A.ev("GAME.travel('"+id+"',...(()=>{const w=Object.values(MAPS).flatMap(m=>m.warps).find(w=>w.to==='"+id+"');return w?[w.tx,w.ty]:[MAPS['"+id+"'].start?.x||3,MAPS['"+id+"'].start?.y||10]})(),'down')");await zz(420);}
    console.log('all maps opened, errors:',A.errs.length);
    await A.ev(`(async()=>{const S=GAME.S;await go(()=>GAME.mode==='world',15000);Object.assign(S.flags,{met_rowan:true,spark_grove:true,spark_deep:true,spark_tide:true,mine_open:true,bridge_fixed:true,long_night_done:true,seen_long_night:true,dream_done:true,told_rowan:true,gate_open:true,seen_enter_frost:true,seen_enter_citadel:true});S.quests.main=7;Object.assign(S,{atk:400,maxHp:900,hp:900,def:30});await hit('boss_king');})()`);
    const alone=`(()=>{if(GAME.S&&GAME.S.atk<200)GAME.S.atk=400;return 1})()`;
    console.log('king beaten, false ending:',await A.ev("go(()=>GAME.mode==='menu'&&/THE END/.test(document.querySelector('#over').innerText),240000)"));
    await A.shot('false-ending');await A.ev('tap()');await zz(900);await A.shot('dark-title');await A.ev('tap()');await zz(1500);
    for(let i=0;i<6;i++){await A.ev(alone);const r=await A.ev("(async()=>{if(!GAME.S.vigil)return'done';await go(()=>GAME.mode==='world',90000);if(!GAME.S.vigil)return'done';GAME.S.atk=400;const n=GAME.S.vigil.night;await hit('vigil_edge');await go(()=>!GAME.S.vigil||GAME.S.vigil.night!==n,120000);return n})()");if(r==='done')break;console.log('night',r,'held');}
    await A.ev("go(()=>GAME.mode==='world'&&!GAME.S.vigil,120000)");console.log('back in the present:',await A.ev('GAME.S.map'));
    await A.ev("(async()=>{Object.assign(GAME.S,{atk:400,maxHp:900,hp:900,def:30});await hit('boss_hollow');})()");
    const e=await A.ev("(async()=>{await go(()=>GAME.mode==='menu'||GAME.mode==='title',240000);return document.querySelector('#over').innerText.split('\\n')[0]})()");console.log('ending:',e);await A.shot('ending');
    console.log('errors:',JSON.stringify(A.errs));ok=/DAWN|HEARTH|VIGIL/.test(e)&&!A.errs.length;
  }catch(e){console.log('FAILED',e.message);}finally{ch.kill();console.log(ok?'PLAYABLE':'NOT PLAYABLE');process.exit(ok?0:1);}
})();
