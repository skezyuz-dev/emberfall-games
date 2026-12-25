# EMBERFALL - shared contract (read fully, follow EXACTLY; ids are case-sensitive)
Single-file browser game. Each module is a plain ES2020 script (no import/export, no libs, no network, no image files), concatenated in one <script>.
Each file is one IIFE that defines exactly ONE global with `const NAME=(()=>{ ... })();`. No other globals. Must pass `node --check`. No DOM access at load time (only inside functions), so files can be tested in node.
Load order: art-world.js(ARTW) art-chars.js(ARTC) audio.js(AUDIO) story.js(STORY) maps.js(MAPS) battle.js(BATTLE) engine.js(main).
Write ONLY your own file(s) in this src/ folder.

## Creative direction
A cozy, lush, top-down pixel-art farm-life RPG in a valley stuck in endless autumn dusk. Rich 16x16 tiles, big leafy trees, warm lamplight, chunky readable characters, lots of small animation.
ORIGINAL work: do not copy sprites, characters, names, music, maps, UI or the specific look of Stardew Valley or any other game. Own identity: "hearthlight" palette - honey gold, rust, plum shadow, moss, teal water, cream; dark outlines are deep plum #2a1a2e, never pure black. Light comes from upper left. Shadows shift to plum, highlights to honey.
Canvas is 384x216 game pixels, tile = 16px, integer-scaled. Never anti-aliased: use fillRect / pixel maps on integer coords, cache to offscreen canvases (document.createElement('canvas')) for speed. t is always milliseconds.

## World story spine
You are the new Lampkeeper of Hollowmere. The Ashen King took the sun's last ember and dusk never lifts. Elder Rowan sends you to win three Sparks from old shrines: Grove (boss thornmother), Deep (boss cinderwyrm), Tide (boss drownedbell). The three open the citadel. Twist: the king is Aldric, the last Lampkeeper and Rowan's lost brother; he took the ember to starve the Hollow, a cold thing under the citadel that eats light. Beat him, the Hollow wakes, final fight, then a choice of ending: 'dawn' (return ember to the sky, Aldric fades), 'vigil' (you stay as keeper below), 'hearth' (true ending: needs item locket + flag q_pages_done; Aldric goes home).
Flags (S.flags.X=true): intro_done, met_rowan, spark_grove, spark_deep, spark_tide, mine_open, bridge_fixed, gate_open, king_down, hollow_down, cat_found, q_cat_done, q_ore_done, q_stew_done, q_bell_done, q_pages_done
Gating: woods exit needs met_rowan. Marsh bridge needs bridge_fixed (Bram repairs it after spark_grove). Mine door needs mine_open (Odette/Bram hand over mine_key after spark_grove). Citadel needs gate_open (Rowan, after all 3 sparks).

## Game state S (created by engine)
{hp,maxHp,mp,maxMp,atk,def,lvl,xp,gold,items:{id:count},flags:{},quests:{id:stage|'done'},weapon:'sword_rust',armor:'coat_wool',skills:['embercut'],day:1,time:minutes 0-1439,map,x,y,plots:{},chests:{},dead:{},steps}
Start: hp/maxHp 60, mp/maxMp 20, atk 8, def 2, lvl 1, gold 60, items salve 3, seed_emberroot 5.
Skills: embercut(4mp, 1.9x fire hit), rootmend(6mp, heal 35%; from spark_grove), forgeblow(9mp, 3x hit, slow windup; spark_deep), tidemirror(5mp, reflect half + halve next 2 hits; spark_tide). The STORY script grants these.

## Ids
ACTORS: hero rowan wren mara bram odette fenn ilse pip aldric soot(cat)
 rowan: elder, white beard, blue-grey robe. wren: teen girl, plum hair, forager. mara: shopkeeper, round glasses, green apron. bram: huge smith, red beard. odette: innkeeper, dark skin, headscarf, warm. fenn: lanky fisher, wide hat, marsh. ilse: chapel archivist, silver braid, cream robe. pip: small boy, oversized scarf. aldric: gaunt older man, lampkeeper's coat. hero: rust-orange coat, cream scarf, brown hair, small lantern at the belt.
FOES: slime wolf sporecap thornling bat golem emberling wisp crab frostling guard wraith | bosses: thornmother cinderwyrm drownedbell king hollow
ITEMS: salve greatsalve tonic stew emberroot gourd moonberry seed_emberroot seed_gourd seed_moonberry ironore mine_key locket page bellclapper sword_rust sword_iron sword_ember coat_wool coat_mail coat_dawn spark_grove spark_deep spark_tide
CROPS: emberroot(2 days) gourd(3) moonberry(3); draw stages 0(seed) 1 2 3(ripe)
BIOMES (battle backdrops & music): garden village woods marsh cave snow citadel hollow
MUSIC: title village woods marsh cave snow citadel battle boss ending indoor boss_thornmother boss_cinderwyrm boss_drownedbell boss_stagmaw boss_king boss_hollow vigil vigil_fight longnight tobin_theme tobin_gone
SFX: sel talk open step hit crit hurt heal fire root mirror guard miss coin plant water harvest door level win lose quest spark roar surge

## Tile codes (* = solid)
'.' grass  ',' tall grass  '*' flower grass  ':' dirt path  'p' cobblestone  'o' farm soil plot  's' sand  'w' water*  'd' wooden dock/bridge  'm' marsh mud  'n' snow  'i' ice  'c' cave floor  'X' cave wall*  'K' outdoor cliff*  'l' lava*  'f' wood floor  'W' interior wall*  'b' stone brick floor  'B' stone brick wall*  'r' red carpet  'a' ash ground  'S' stone stairs  ' ' void*

## Props: id: footprint WxH tiles (solid unless marked ~)
Placed with (x,y)=top-left tile of the FOOTPRINT; art may extend above/sideways beyond it.
oak 1x1, maple 1x1, pine 1x1, birch 1x1, deadtree 1x1, snowpine 1x1, giantoak 3x2, bush 1x1, stump 1x1, log 2x1, rock 1x1, boulder 2x1, mushroom~ 1x1, fern~ 1x1, reeds~ 1x1, lamp 1x1, fence_h 1x1, fence_v 1x1, well 2x2, cottage 5x3, house 5x3, shop 6x3, inn 7x3, smithy 6x3, chapel 5x3, mine_mouth 3x2, citadel_gate 5x3, shrine 3x2, stall 3x1, cart 2x1, hay 1x1, scarecrow 1x1, barrel 1x1, crate 1x1, pot 1x1, signpost 1x1, campfire 1x1, boat 2x1, anvil 1x1, forge 2x1, table 2x1, chair~ 1x1, bed 1x2, bookshelf 2x1, fireplace 2x1, counter 1x1, rug~ 3x2, plant 1x1, stove 1x1, shelf 2x1, banner~ 1x1, throne 1x1, pillar 1x1, brazier 1x1, crystal 1x1, stalagmite 1x1, minecart 1x1, statue 1x1, window~ 1x1, candle 1x1
Buildings/mine_mouth/citadel_gate: the door is on the BOTTOM footprint row at column floor(w/2). A warp on that tile overrides its solidity.

## MODULE APIs
### ARTW (art-world.js)
 init()  build caches
 TILE_SOLID: Set of solid codes; PROPS: {id:{w,h,solid}} exactly per table
 tile(ctx,code,px,py,tx,ty,t,get)  draw 16x16 at px,py. get(tx,ty)->code (may be ' ' outside). Use tx,ty hash for variation and get() for soft edges (grass overhanging path/water/sand/soil, water shore + foam, cliff/wall faces vs tops: a wall tile with non-wall below shows its front face). Water, lava, tall grass animate.
 plot(ctx,px,py,state)   state {tilled,watered} over an 'o' tile
 prop(ctx,id,px,py,t,opt)  px,py = pixel of the BOTTOM-LEFT corner of the footprint; opt.lit for shrine/lamp/brazier/campfire (default true except shrine). Trees sway gently, fires flicker, chimney smoke.
 chest(ctx,px,py,open)  px,py = tile top-left
 crop(ctx,id,stage,px,py,t)  px,py = tile top-left
 backdrop(ctx,biome,w,h,t)  full animated battle backdrop with parallax layers; clear ground band in the lower 40%
 title(ctx,w,h,t)  gorgeous animated title scene (valley at dusk, lit cottage, drifting embers), no text
### ARTC (art-chars.js)
 init()
 actor(ctx,id,dir,phase,px,py,opt)  px,py = feet centre. dir down/up/left/right. phase: 0 idle, or increasing float while walking (use a real 4-frame cycle with arm swing and bob). opt.act: 'swing' (hero sword, opt.p 0..1), 'use', 'hurt'. ~16x24 sprite. Idle blink/breathe via opt.t.
 foe(ctx,id,px,py,t,opt)  feet centre. Fully animated idle; normal foes ~32-40px, bosses ~64-88px. opt.anim 'idle'|'attack'|'hurt'|'die', opt.p 0..1, opt.flash (white), opt.small:true => overworld version about 16-20px (bosses about 40px).
 hero(ctx,px,py,t,opt)  large battle hero seen from the side facing LEFT, ~36-44px tall, opt.anim 'idle'|'attack'|'cast'|'guard'|'hurt'|'item'|'win'|'down', opt.p 0..1, opt.weapon id
 portrait(ctx,id,px,py,mood)  48x48 bust, every ACTOR plus king, hollow. mood: 'neutral'|'happy'|'sad'|'angry'|'surprised'
 icon(ctx,itemId,px,py)  16x16 for every ITEM + skill ids + 'coin'
### AUDIO (audio.js) - WebAudio only
 unlock()  on first gesture; music(name|null) crossfades and loops, no-op if already playing; sfx(name); setMute(bool); muted
### STORY (story.js)
 items {id:{name,desc,type:'use'|'seed'|'crop'|'weapon'|'armor'|'key'|'mat',price,heal?,mp?,atk?,def?}}  (sell = floor(price/2); atk/def are bonuses)
 foes {id:{name,hp,atk,def,spd,xp,gold,drop:[[item,chance]],boss?,moves:[{name,mult,kind:'hit'|'fire'|'multi'|'heal'|'guard'|'surge'|'drain',weight,text}],intro}}  surge = telegraphed: one turn of charging, then big hit
 skills {id:{name,desc,mp}}
 quests {id:{name,main?,stages:[text,...]}}   S.quests[id]=stage index or 'done'
 shops {mara:[itemIds], bram:[itemIds], odette:[itemIds]}
 talk(npcId,S)->script ; sign(key,S)->script ; trigger(key,S)->script or null ; intro(S)->script ; ending(id,S)->script (epilogue)
 SCRIPT = array of steps, run in order:
  {who,mood?,say}  (who may be null = narration, max ~150 chars per say)
  {choice:[{t:'label',go:[steps]}]}   (with optional q text)
  {give:item,n?} {take:item,n?} {gold:n} {flag:name} {quest:id,stage:n|'done'} {skill:id} {heal:true} {shop:id} {sfx:name} {shake:ms} {fade:'out'|'in'} {wait:ms} {warp:map,x,y,dir} {battle:foeId,win:[steps]} {ending:id}
 Scripts are plain data: evaluate conditions inside talk()/trigger(), not in steps.
### MAPS (maps.js)
 MAPS[id]={name,biome,music,indoor:bool,dark:0..1,tiles:[strings, equal width],props:[{id,x,y,lit?}],warps:[{x,y,to,tx,ty,dir,need?,deny?}],npcs:[{id,x,y,dir,wander?,if?,unless?}],foes:[{ids:[..1-3 foe ids],x,y}],chests:[{id,x,y,item,n}],signs:[{x,y,key}],triggers:[{x,y,w,h,key}]}
 warps are per tile (list each tile of an edge exit). need=flag, deny=sign key shown if missing. Target tx,ty must be walkable and NOT itself a warp. if/unless = flag that must be set / not set. npcs with a foe id (bosses) are allowed. A sign's tile holds a signpost prop or other object.
### BATTLE (battle.js)
 start({foes:[ids],biome,S,boss,onEnd(result)})  result 'win'|'lose'|'flee'; key(k) k in up,down,left,right,ok,back; update(dt ms); draw(ctx,t); active
 DOM: uses div#battleUI (exists in page, covers the canvas). CSS injected on first start. Size everything with var(--u) = css px per game pixel (font-size:calc(var(--u)*8)). Clickable with mouse too.

## Map list and shared keys
hearthgarden(home farm; cottage->home; E->village) home village(S->whisperwood, E->marsh, N->pass, W->hearthgarden) rowan_house shop inn smithy chapel whisperwood(->deepgrove, secret hollow_oak) hollow_oak deepgrove marsh(->sunken_shrine) sunken_shrine pass(->mine1, ->frostpeak) mine1 mine2 deep_forge frostpeak(->citadel_hall by citadel_gate) citadel_hall citadel_library throne hollow
SIGN KEYS: home_mail garden_help village_board woods_warn woods_locked marsh_locked marsh_warn mine_locked pass_sign citadel_locked citadel_plaque hall_plaque lib_book1 lib_book2 lib_book3 shrine_grove shrine_deep shrine_tide grave oak_note bed
  (signs with key 'bed' sit on the bed in home: engine handles sleeping, STORY need not)
TRIGGER KEYS: boss_grove(deepgrove) boss_tide(sunken_shrine) boss_deep(deep_forge) boss_king(throne) boss_hollow(hollow) cat(whisperwood, npc soot with unless:'cat_found') enter_woods enter_marsh enter_mine enter_frost enter_citadel
 Bosses appear as npcs with unless: spark_grove/spark_deep/spark_tide/king_down/hollow_down. After boss_king win, script warps to map 'hollow'.
NPC homes: rowan rowan_house; mara shop; bram smithy; odette inn; ilse chapel; wren & pip village; fenn marsh. aldric appears in 'hollow' (if king_down).
Items in chests: 3 'page' total (hollow_oak, sunken_shrine, citadel_library); locket in mine2; bellclapper in marsh; sword_ember in citadel_hall; coat_dawn in frostpeak; others salve/tonic/greatsalve/seeds/ironore.
Side quests: cat (wren), ore (bram: 3 ironore -> sword_iron), stew (odette: 2 gourd -> 3 stew), bell (fenn: bellclapper -> gold+greatsalve), pages (ilse: 3 page -> q_pages_done). Main quest id: main.
