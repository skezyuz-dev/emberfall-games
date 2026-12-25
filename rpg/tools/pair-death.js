// Opens the built file twice from disk in one hidden Chrome and connects the two through the real online service.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const file=path.resolve(process.argv[2]),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ember-')),PORT=9558;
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
    await B.ev("localStorage.setItem('emberfall_lamp_options',JSON.stringify({text:3}))"); // instant text, as the host here skips faster than anyone reads
    await B.cmd('Page.navigate',{url:'about:blank'});await B.cmd('Page.navigate',{url:'file:///'+file.replace(/\\/g,'/')+'#join='+code});await zz(1800);await B.ev(fs.readFileSync(path.join(__dirname,'../boot-helpers.js'),'utf8'));
    console.log('invite link fills the code:',await B.ev("document.querySelector('#over input:not(.name)')?.value")===code,'address cleaned:',await B.ev('location.hash')==='');await B.shot('join');
    await B.ev("document.querySelector('#over input.name').value='Sam';document.querySelector('#over button').click()");
    let m='';for(let i=0;i<60;i++){await zz(300);m=await B.ev('GAME.mode');if(m==='script'||m==='world')break;}
    await zz(1200);await A.shot('intro-host');await B.shot('intro-friend');console.log('friend joined:',m,'| intro on both:',await A.ev('GAME.mode'),await B.ev('GAME.mode'));
    let k=0;while(k++<250){await A.ev('tap()');await zz(110);if(await A.ev("GAME.mode==='world'")&&await B.ev("GAME.mode==='world'"))break;}
    await A.ev("GAME.S.flags.met_rowan=true");console.log('friend hero:',await B.ev("document.querySelector('#lvT').textContent"),'| host sees:',await A.ev("document.querySelector('#mateN').textContent"));console.log('after intro:',await A.ev('GAME.mode'),await B.ev('GAME.mode'),await A.ev('GAME.S.map'),await B.ev('GAME.S.map'));
    await A.ev("GAME.travel('village',20,20,'right')");await zz(2500);await A.shot('host');await B.shot('friend');
    console.log('same map:',await A.ev('GAME.S.map'),await B.ev('GAME.S.map'));
    await A.ev("Object.assign(GAME.S,{atk:900,maxHp:900,hp:900,hp2:900,def:60});Object.assign(GAME.S.flags,{met_rowan:true,spark_grove:true,spark_deep:true,spark_tide:true,long_night_done:true,seen_long_night:true,dream_done:true,told_rowan:true,gate_open:true});GAME.S.quests.main=7;hit('boss_king');1");
    await zz(2500);const st="JSON.stringify([GAME.mode,GAME.S.map,document.querySelector('#txt').textContent,!!GAME.S.vigil,!!GAME.S.flags.tobin_gone])",seenB=new Set();let t0=Date.now(),bad=0,modes=new Set(),keyed='';
    const key=(P,type,code)=>P.ev("document.body.dispatchEvent(new KeyboardEvent('"+type+"',{code:'"+code+"',key:'"+code+"',bubbles:true,cancelable:true}))");
    await B.ev("window.heard='';new MutationObserver(()=>{heard+=' '+document.querySelector('#txt').textContent}).observe(document.querySelector('#txt'),{childList:true,characterData:true,subtree:true});1");
    while(Date.now()-t0<170000){
      const a=JSON.parse(await A.ev(st)),b=JSON.parse(await B.ev(st));modes.add(a[0]+'/'+b[0]);
      if(b[2])seenB.add(b[2]);if(a[3]){console.log('vigil begins on',a[1],b[1]);break;}
      if(a[0]==='reach'||a[0]==='keep'){if(keyed!==a[0]){keyed=a[0];await A.shot('co-'+a[0]+'-host');await B.shot('co-'+a[0]+'-friend');}
        if(a[0]==='reach'){await key(A,'keydown','KeyW');await zz(350);await key(A,'keyup','KeyW');}await zz(500);continue;}
      await A.ev('tap()');if(a[0]==='battle')await B.ev('tap()');await zz(a[0]==='battle'?90:260);
    }
    const all=await B.ev("heard");console.log('modes:',[...modes].join(', '));console.log('friend saw his last words:',/Tell Posy and Arlo I love them\./.test(all),'| lines on the friend screen:',seenB.size);
    await zz(1500);await A.shot('co-after-host');await B.shot('co-after-friend');console.log(await A.ev(st),await B.ev(st));
    console.log('errors:',JSON.stringify([A.errs,B.errs]));
  }catch(e){console.log('FAILED',e.message);}finally{ch.kill();}
})();
