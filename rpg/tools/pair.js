// Opens the built file twice from disk in one hidden Chrome and connects the two through the real online service.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const file=path.resolve(process.argv[2]),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ember-')),PORT=9555;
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
  try{
    await zz(1500);const A=await page(),B=await page(),btn=t=>`[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('${t}')).click()`;
    const over="document.querySelector('#over').innerText";
    await A.ev(btn('Play together'));await zz(200);await A.ev(btn('Host a game'));await zz(300);let code='';
    for(let i=0;i<60&&!code;i++){await zz(300);const t=await A.ev(over);if(/Send this code/.test(t))code=t.split('\n')[0].trim();}
    console.log('room code:',code.length?'got one':'NONE');await A.shot('room');
    await A.ev(btn('Copy'));await zz(300);console.log('copy button:',await A.ev("document.querySelector('#over .big button').textContent"));
    await B.cmd('Page.navigate',{url:'about:blank'});await B.cmd('Page.navigate',{url:'file:///'+file.replace(/\\/g,'/')+'#join='+code});await zz(1800);await B.ev(fs.readFileSync(path.join(__dirname,'../boot-helpers.js'),'utf8'));
    console.log('invite link fills the code:',await B.ev("document.querySelector('#over input:not(.name)')?.value")===code,'address cleaned:',await B.ev('location.hash')==='');await B.shot('join');
    await B.ev("document.querySelector('#over input.name').value='Sam';document.querySelector('#over button').click()");
    let m='';for(let i=0;i<60;i++){await zz(300);m=await B.ev('GAME.mode');if(m==='script'||m==='world')break;}
    await zz(1200);await A.shot('intro-host');await B.shot('intro-friend');console.log('friend joined:',m,'| intro on both:',await A.ev('GAME.mode'),await B.ev('GAME.mode'));
    let k=0;while(k++<250){await A.ev('tap()');await zz(110);if(await A.ev("GAME.mode==='world'")&&await B.ev("GAME.mode==='world'"))break;}
    await A.ev("GAME.S.flags.met_rowan=true");console.log('friend hero:',await B.ev("document.querySelector('#lvT').textContent"),'| host sees:',await A.ev("document.querySelector('#mateN').textContent"));console.log('after intro:',await A.ev('GAME.mode'),await B.ev('GAME.mode'),await A.ev('GAME.S.map'),await B.ev('GAME.S.map'));
    await A.ev("GAME.travel('village',20,20,'right')");await zz(2500);await A.shot('host');await B.shot('friend');
    console.log('same map:',await A.ev('GAME.S.map'),await B.ev('GAME.S.map'));
    for(const foe of['wolf','thornmother']){
      await A.ev("Object.assign(GAME.S,{atk:260,maxHp:500,hp:500,hp2:500,def:20})");await A.ev("GAME.run([{battle:'"+foe+"',win:[{give:'salve'}]}])");await zz(5200);if(foe==='wolf'){await A.shot('trio-host');await B.shot('trio-friend');}const modes=[await A.ev('GAME.mode'),await B.ev('GAME.mode')];
      let n=0;while(n++<220){await A.ev('tap()');await B.ev('tap()');await zz(90);if(await A.ev("GAME.mode==='world'")&&await B.ev("GAME.mode==='world'"))break;}
      await zz(700);const st="JSON.stringify([GAME.mode,GAME.S.map,GAME.S.lvl,GAME.S.xp,GAME.S.gold,GAME.S.items.salve])";let a,b,w=0;do{await zz(300);a=await A.ev(st);b=await B.ev(st);}while(a!==b&&++w<20);console.log('  settled after',w*300,'ms');console.log('co-op fight',foe,modes.join('/'),a===b?'same result on both':'DIFFERENT',a,b);
      if(foe==='wolf'){await A.shot('fight-after');}
    }
    await A.ev("GAME.travel('hearthgarden',25,7,'right')");await zz(2500);await B.ev("NET.send({t:'catch',id:'minnow'})");await zz(3000);console.log('friend catches a fish:',await A.ev('GAME.S.items.minnow'),await B.ev('GAME.S.items.minnow'));
    await A.cmd('Page.bringToFront');await zz(400);for(const type of['rawKeyDown','keyUp'])await A.cmd('Input.dispatchKeyEvent',{type,code:'KeyF',key:'f',windowsVirtualKeyCode:70});await zz(1200);await A.shot('full');console.log('full screen:',await A.ev('!!document.fullscreenElement'));
    console.log('errors:',JSON.stringify([A.errs,B.errs]));
  }catch(e){console.log('FAILED',e.message);}finally{ch.kill();}
})();
