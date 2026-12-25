// Check the live room across two separate profiles. Optional URL for a loopback web build.
const chrome=require('./test-play'),assert=require('assert');
const file=process.argv[2]||require('url').pathToFileURL(require('path').resolve(__dirname,'../emberfall-8bit.html')).href;
const click=t=>"[...document.querySelectorAll('button')].find(b=>b.offsetHeight&&b.textContent.startsWith('"+t+"')).click()";
const until=async(p,x,timeout=30000)=>{
  for(let i=0;i<timeout;i+=200){if(await p.ev(x))return;await p.sleep(200);}
  throw Error(x+' timed out. '+await p.ev('document.body.innerText.slice(-250)'));
};
const tap="for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyE'}))";
chrome(a=>chrome(async b=>{
  await a.open(file);await a.ev(click('Play together'));await a.ev(click('Host a game'));
  await until(a,"document.querySelector('#over').classList.contains('room')");
  const code=await a.ev("document.querySelector('#over h1').textContent");
  const link=file+'#join='+code;
  if(file.startsWith('http')){
    await a.cmd('Browser.grantPermissions',{origin:new URL(file).origin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
    await a.ev(click('Copy invite link'));await a.sleep(250);
    assert.strictEqual(await a.ev("navigator.clipboard.readText()"),link);console.log('Clipboard link OK');
  }
  async function join(){
    await b.open('about:blank');await b.open(link);
    assert.strictEqual(await b.ev("document.querySelector('#over input:not(.name)').value"),code);
    await b.ev("document.querySelector('input.name').value='Juniper';document.querySelector('#over button').click()");
    await until(b,"GAME.net==='guest'&&!!GAME.S");
    assert.strictEqual(await a.ev('GAME.S.name2'),'Juniper');
    await until(a,"!!GAME.mate");
  }
  await join();await a.sleep(800);
  for(let i=0;i<170&&await a.ev("GAME.mode!=='world'");i++){await a.ev(tap);await a.sleep(65);}
  await until(b,"GAME.mode==='world'");
  console.log('Joined after intro');
  await b.ev("window.song='';const music=AUDIO.music;AUDIO.music=s=>{song=s;music(s)};1");
  await a.ev("GAME.S.flags.seen_long_night=true;GAME.travel('village',20,20,'up')");
  await until(b,"GAME.S.map==='village'&&song==='longnight'");
  console.log('Guest requested Long Night');
  await b.ev("for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyI'}))");
  await b.ev(click('Options'));await b.ev(click('Quit to title'));
  await until(a,"!GAME.mate&&GAME.net==='host'");
  await a.ev("GAME.S.flags.long_night_done=true;GAME.give('tonic');GAME.travel('hearthgarden',25,7,'up')");
  await until(a,"GAME.mode==='world'&&GAME.S.map==='hearthgarden'");
  await join();
  const state="JSON.stringify([GAME.S.map,GAME.S.name2,GAME.S.items,GAME.S.flags,GAME.S.quests,GAME.S.up])";
  assert.strictEqual(await a.ev(state),await b.ev(state));console.log('Quit, rejoined the same room, map and progress matched');
  await a.ev("GAME.run([{battle:'slime'}])");await until(b,"GAME.mode==='battle'");
  await b.open('about:blank');await until(a,"!GAME.mate");
  for(let i=0;i<180&&await a.ev("GAME.mode==='battle'");i++){await a.ev(tap);await a.sleep(90);}
  await until(a,"GAME.mode==='world'");await join();
  assert.strictEqual(await a.ev(state),await b.ev(state));console.log('Closed guest during fight, host finished and guest rejoined with rewards');
}),file).catch(e=>{console.error(e);process.exitCode=1;});
