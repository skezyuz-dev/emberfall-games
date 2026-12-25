// Chrome layout and canvas regression checks on the built game.
const chrome=require('./test-play');
const assert=require('assert');
const sizes=[[1366,768],[1920,1080],[2560,1440],[3440,1440]];
chrome(async({cmd,ev,open,size,sleep})=>{
  const inspect=async name=>{
    const rows=[];
    for(const [w,h]of sizes){
      await size(w,h);await sleep(120);
      const r=await ev(`(()=>{
        const box=document.querySelector('#game').getBoundingClientRect(),cv=document.querySelector('#cv');
        const trouble=[];
        for(const e of document.querySelectorAll('#titleBtns,.tabs,.info,#over,.list,#goal,#dlg,#txt,.bt-cmd,.bt-stat,.bt-b,.bt-help span,#vit,#clock,#menu,.tabs button,#titleBtns button,#picks button')){
          const b=e.getBoundingClientRect();if(!b.width||getComputedStyle(e).visibility==='hidden')continue;
          if(e.scrollWidth>e.clientWidth+2||b.left<box.left-1||b.right>box.right+1||b.bottom>box.bottom+1||b.top<box.top-1)trouble.push([e.className||e.id||e.textContent.slice(0,16),e.scrollWidth-e.clientWidth]);
        }
        return [cv.width,cv.height,Math.round(parseFloat(getComputedStyle(document.querySelector('#txt')).fontSize)),trouble];
      })()`);
      rows.push([w,...r]);
    }
    console.log(name,JSON.stringify(rows));if(rows.some(r=>r[4].length))process.exitCode=1;
  };
  await open();await ev('document.fonts.ready.then(()=>1)');await inspect('title');
  await ev(`window.tapKey=code=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))};
    window.clickLabel=t=>[...document.querySelectorAll('button')].find(b=>b.offsetHeight&&b.textContent.startsWith(t)).click();
    clickLabel('Options')`);
  for(const t of ['Game','Sound','Controls']){await ev("clickLabel('"+t+"')");await inspect(t);}
  await ev("tapKey('Escape');clickLabel('New game')");
  for(let i=0;i<200;i++){
    if(await ev("GAME.mode==='world'"))break;
    await ev("tapKey('KeyE')");await sleep(25);
  }
  assert.strictEqual(await ev('GAME.mode'),'world');
  await ev("GAME.travel('village',20,20,'right')");await sleep(700);
  await inspect('world');
  await ev("tapKey('KeyI');clickLabel('Options');clickLabel('Settings')");
  for(const view of ['Far','Close','Normal']){
    await ev("clickLabel('Camera');tapKey('Escape')");
    await inspect(view);
    await ev("tapKey('KeyI');clickLabel('Options');clickLabel('Settings')");
  }
  for(const layout of ['Large','Small','Normal']){
    await ev("clickLabel('Panel size')");
    await inspect(layout);
  }
  await ev("clickLabel('Easy-to-read font')");await inspect('plain');
  await ev("clickLabel('Easy-to-read font');tapKey('Escape')");
  await ev("GAME.S.skills=Object.keys(STORY.skills);tapKey('KeyI')");
  for(const t of ['Satchel','Journal','Book','Keeper','Options']){await ev("clickLabel('"+t+"')");await inspect(t);}
  await ev("tapKey('Escape');GAME.run([{who:'partner',say:'A long line of dialogue. '.repeat(6)}]);tapKey('KeyE')");
  await inspect('dialogue');
  await ev("tapKey('KeyE');GAME.fight(['king'],true,()=>{})");await sleep(3650);
  await inspect('battle');await ev("clickLabel('Skill')");await inspect('skills');
}).catch(e=>{console.error(e);process.exitCode=1;});
