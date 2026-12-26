// loads lib + core (+ extra files) into one scope for logic tests without a browser
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
module.exports=(extra=[],names='')=>{const ls={};const src=['lib.js','src/core.js',...extra].map(f=>fs.readFileSync(path.join(root,f),'utf8').replace(/^'use strict';/,'')).join('\n');
return new Function('localStorage','CHARS',src+`\nreturn {G,AREAS,FOES,FILMS,SCRIPTS,ITEMS,QUESTS,MOD,PAD,BOT,T,S,openArea,step,spawnFoe,newGame,loadGame,saveGame,readSave,run,foes,hurtHero,revive,newSave,emit,AI,STEP,hypot,${names}}`)({getItem:k=>ls[k]??null,setItem:(k,v)=>ls[k]=v},{hero(){},npc(){},big(){}})};
