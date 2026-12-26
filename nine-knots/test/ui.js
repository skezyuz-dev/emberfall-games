// logic behind the menus: save text, wardrobe unlocks, charms, key swaps
const assert=require('assert'),E=require('./env')(['src/ui.js'],'UI,CHARS,KEYS,BTN,NAMES,MENU');const{G,MENU,AREAS,UI,CHARS,KEYS,step,openArea}=E;
CHARS.opts={hair:Array(6),hairC:Array(8),skin:Array(8),coat:Array(4),coatC:Array(8),scarfC:Array(8),acc:Array(6)};CHARS.warm=()=>0;
AREAS.a={w:480,h:270,paint(){}};G.mode='play';G.players=2;G.test=1;openArea('a');
// save text: whole round trip, damage is refused, odd fields are dropped
Object.assign(G.save,{ch:4,knots:6,coins:12,names:{rowan:'Ash',wren:'N'},inv:{cork:1}});G.save.look.rowan={hair:3};G.save.flags.x=1;
const t=UI.pack(G.save),v=UI.unpack('  '+t.slice(0,40)+'\n'+t.slice(40));assert.equal(v.ch,4);assert.equal(v.names.rowan,'Ash');assert.deepEqual(v.look.rowan,{hair:3});assert.equal(v.flags.x,1);
assert.equal(UI.unpack(t.slice(0,-9)),null);assert.equal(UI.unpack(t.replace('.','.A')),null);assert.equal(UI.unpack('hello'),null);
const bad=UI.unpack(UI.pack({...G.save,evil:1,ch:'x',look:{rowan:{hair:99,zap:1}},charms:{rowan:['cork','nope'],wren:5}}));assert.equal(bad.evil,undefined);assert.equal(bad.ch,1);assert.deepEqual(bad.look.rowan,{});assert.deepEqual(bad.charms,{rowan:['cork'],wren:[]});
// unlocks: by item or by flag
assert(UI.free('hair',5)&&!UI.free('coatC',2));G.save.inv.cloth_plum=1;assert(UI.free('coatC',2)&&UI.free('scarfC',2));G.save.flags.pattern_vest=1;assert(UI.free('coat',3));
// charms
G.save.charms={rowan:['cork','thimble'],wren:['beeswax']};openArea('a');const[a,b]=G.heroes;assert.equal(a.max,125);assert.equal(a.hp,125);step();a.hp-=40;step();assert(Math.abs(a.hp-95)<1,'thimble gives a quarter back '+a.hp);b.hp-=40;step();assert(Math.abs(b.hp-60)<1);assert(Math.abs(G.reach-1.16)<1e-9);
G.save.charms={rowan:['warm'],wren:[]};openArea('a');G.heroes[0].hp=G.heroes[1].hp=50;for(let i=0;i<130;i++)step();assert(G.heroes[1].hp>=53,'mends when close');
// remapping swaps, through the real menu
MENU.open('keys');const press=(...k)=>{for(const q of k){UI.press(q);step()}};press('down','down','down','down','ok',{code:'Space'});assert.equal(KEYS[0].strike,'Space');assert.equal(KEYS[0].dodge,'KeyJ');
press('right','right','ok',{btn:0});assert.deepEqual(E.BTN.strike,[0]);assert(E.BTN.dodge.length);press('back');assert.equal(G.mode,'play');
// a paused game does not let scripts move on
let done=0;E.run(async S=>{await S.wait(.1);done=1});MENU.open('pause');for(let i=0;i<60;i++)step();setTimeout(()=>{assert.equal(done,0);press('back');for(let i=0;i<20;i++)step();setTimeout(()=>{assert.equal(done,1);console.log('ui ok')},5)},5);
