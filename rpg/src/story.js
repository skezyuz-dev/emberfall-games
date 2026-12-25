// EMBERFALL story module: items, foes, quests, shops and every line of dialogue. Plain data + pure functions of S.
const STORY=(()=>{
const mk=who=>(say,mood)=>mood?{who,mood,say}:{who,say};
const n=mk(null),R=mk('rowan'),W=mk('wren'),M=mk('mara'),B=mk('bram'),O=mk('odette'),F=mk('fenn'),I=mk('ilse'),
      P=mk('pip'),A=mk('aldric'),C=mk('soot'),K=mk('king'),H=mk('hollow'),X=mk('partner'),YR=mk('young_rowan'),YA=mk('young_aldric');
const give=(item,n=1)=>({give:item,n}), take=(item,n=1)=>({take:item,n}), flag=f=>({flag:f}), quest=(q,stage)=>({quest:q,stage}), sfx=s=>({sfx:s});
// ask('question',['label',...steps],...)
const ask=(q,...opts)=>({q,choice:opts.map(([t,...go])=>({t,go}))});
const has=(S,id)=>(S.items&&S.items[id])||0;
const pick=(arr,S)=>arr[(S.day||0)%arr.length];
/* TOBIN, for anyone who writes a line about him.
   He goes first, before he has looked. He says that he is fine. He holds your sleeve in the dark "so that you're not scared". He is a terrible cook, and
   really does love Rowan's tea. He ends every story "and they all lived happily ever after". The lantern you share is Gladys, "because she's always glad
   to see us"; the second one, from Rowan's hook, is Also Gladys, and she is his. After a win he holds up his hand for you to hit, and you both miss.
   You are each drawing half of the map: yours has a scale, his has a duck. On his, a spot in the high meadow is marked FRONT ROW, for the first sunrise.
   His joke is "What did the lamp say to the dark?" and he will not tell you the end. He put seeds in by the garden fence, "could be anything": sunflowers.
   Whoever is awake for the first sunrise has to wake the other one. After the quarrel at the Lamphouse he promises to look first. He does.
   In the village he washes up at the inn (he is not allowed to cook). You see to everybody's lamps. Wren calls him Trouble. Mara sells him jars that he
   has already broken. Bram and he both name things. Fenn fishes him out. Ilse finds jam in the books. Pip wants the end of the joke.
   Posy and Arlo are two people that he loves, at home. The story never says who they are to him. */
const here=S=>!S.flags.tobin_gone&&!S.vigil;
const hy=(S,...steps)=>here(S)?steps:[];
const co=(S,...steps)=>S.coop?steps:[]; // Rowan in the Vigil
const lit=S=>[1,2,3,4,5,6].filter(i=>S.flags['mem_'+i]).length;

/* ------------------------------------------------ data ------------------------------------------------ */
const items={
  salve:{name:'Salve',desc:'Beeswax, mint and optimism. Restores 40 HP.',type:'use',price:20,heal:40},
  greatsalve:{name:'Great Salve',desc:'The good jar, from the high shelf. Restores 120 HP.',type:'use',price:70,heal:120},
  tonic:{name:'Lamp Tonic',desc:'Tastes the way a struck match smells. Restores 25 MP.',type:'use',price:35,mp:25},
  stew:{name:"Odette's Stew",desc:'Gourd, thyme and being told to sit down. Restores 80 HP and 15 MP.',type:'use',price:60,heal:80,mp:15},
  emberroot:{name:'Emberroot',desc:'A warm, sweet root that grows happily without a sun.',type:'crop',price:44},
  gourd:{name:'Dusk Gourd',desc:'Heavy, striped and smug. Odette is always short of these.',type:'crop',price:96},
  moonberry:{name:'Moonberry',desc:'Pale berries that glow faintly when nobody is looking.',type:'crop',price:130},
  seed_emberroot:{name:'Emberroot Seed',desc:'Ripe in 2 watered days. Hard to discourage.',type:'seed',price:12},
  seed_gourd:{name:'Gourd Seed',desc:'Ripe in 3 watered days. Needs patience and room.',type:'seed',price:26},
  seed_moonberry:{name:'Moonberry Seed',desc:'Ripe in 3 watered days. Sells very well.',type:'seed',price:36},
  ironore:{name:'Iron Ore',desc:'Good red-streaked ore. Bram would call it handsome.',type:'mat',price:24},
  mine_key:{name:'Mine Key',desc:'Left behind the bar in payment of a very large tab.',type:'key',price:0},
  letter_home:{name:'Unfinished Letter',desc:"'Dear Posy and Arlo.' Eleven pages. It stops in the middle of a line.",type:'key',price:0},
  locket:{name:'Tarnished Locket',desc:"Two boys, one lamp between them. Engraved: 'Leave a lamp on.'",type:'key',price:0},
  page:{name:'Cut Page',desc:'A journal page, cut out neatly. In the margin, a tiny drawn lamp.',type:'key',price:0},
  bellclapper:{name:'Bell Clapper',desc:'The tongue of a big bell. It hums if you hold it near water.',type:'key',price:0},
  sword_rust:{name:'Rusty Sword',desc:'Came with the house, holding a window open. +2 attack.',type:'weapon',price:10,atk:2},
  sword_iron:{name:'Iron Sword',desc:"Bram's work: plain, honest and very well balanced. +6 attack.",type:'weapon',price:240,atk:6},
  sword_ember:{name:'Ember Sword',desc:"A keeper's blade. The edge glows like a banked fire. +12 attack.",type:'weapon',price:600,atk:12},
  coat_wool:{name:'Wool Coat',desc:'Rust orange, twice mended, one good pocket. +1 defence.',type:'armor',price:16,def:1},
  coat_mail:{name:'Mailed Coat',desc:'Fine rings sewn inside the lining. It jingles a bit. +4 defence.',type:'armor',price:180,def:4},
  coat_dawn:{name:'Dawn Coat',desc:'The lining is a colour nobody in the valley can name. +8 defence.',type:'armor',price:500,def:8},
  spark_grove:{name:'Grove Spark',desc:'Green-gold. It smells of rain on leaves.',type:'key',price:0},
  spark_deep:{name:'Deep Spark',desc:'Red-gold. It ticks like cooling iron.',type:'key',price:0},
  spark_tide:{name:'Tide Spark',desc:'Blue-gold. It rises and falls, very slightly.',type:'key',price:0},
};

const mv=(name,mult,kind,weight,text)=>({name,mult,kind,weight,text});
const foe=(name,hp,atk,def,spd,xp,gold,drop,intro,moves,boss)=>({name,hp,atk,def,spd,xp,gold,drop,intro,moves,...(boss?{boss:true}:{})});
const foes={
  slime:foe('Dew Slime',20,13,1,3,11,5,[['salve',.15],['seed_emberroot',.2]],'A dew slime wobbles into the road. It seems pleased about it.',[
    mv('Flop',1,'hit',4,'The slime flops onto you with real commitment.'),
    mv('Wobble',1,'guard',1,'The slime wobbles and firms up.')]),
  wolf:foe('Dusk Wolf',40,24,2,9,22,8,[['salve',.2]],'Two eyes in the ferns. Then the rest of the wolf.',[
    mv('Bite',1,'hit',4,'The wolf snaps at your sleeve.'),
    mv('Worry',.65,'multi',2,'The wolf bites and shakes, bites and shakes.')]),
  sporecap:foe('Sporecap',32,18,2,2,17,7,[['salve',.2],['seed_gourd',.15]],'A mushroom stands up and brushes itself off.',[
    mv('Headbutt',1,'hit',3,'The sporecap lowers its cap and charges.'),
    mv('Spore Sip',.8,'drain',2,'Spores settle on you, and you feel oddly sipped at.'),
    mv('Regrow',.8,'heal',1,'The sporecap knits itself back together.')]),
  thornling:foe('Thornling',34,20,3,5,19,8,[['seed_emberroot',.25],['seed_gourd',.15]],'A knot of briar unfolds small, angry arms.',[
    mv('Prickle',1,'hit',4,'The thornling jabs with every elbow it has.'),
    mv('Briar Flick',.6,'multi',2,'Thorns rattle through the air.')]),
  bat:foe('Cinder Bat',52,38,4,11,32,12,[['ironore',.2],['salve',.2]],'Something flutters down that is mostly teeth and soot.',[
    mv('Swoop',1,'hit',4,'The bat swoops low.'),
    mv('Nip',.85,'drain',2,'The bat latches on for a quick drink.')]),
  golem:foe('Ore Golem',95,44,10,2,60,24,[['ironore',.7]],'What you took for the wall turns round.',[
    mv('Knuckle',1,'hit',3,'The golem swings a fist like an anvil.'),
    mv('Set Stone',1,'guard',1,'The golem folds its arms and becomes a wall again.'),
    mv('Landslide',1.9,'surge',1,'The golem leans back. A great deal of rock leans with it.')]),
  emberling:foe('Emberling',64,38,5,8,44,16,[['tonic',.15],['ironore',.2]],'A lump of forge-fire hops out, looking for something to burn.',[
    mv('Spit',1,'fire',4,'The emberling spits a coal.'),
    mv('Flare',1.25,'fire',2,'The emberling flares white.')]),
  wisp:foe('Marsh Wisp',56,42,4,10,48,15,[['tonic',.2]],'A pale light bobs over the water. It is not friendly after all.',[
    mv('Cold Glow',1,'hit',3,'The wisp passes straight through you. It is freezing.'),
    mv('Lure',.85,'drain',2,'The wisp drinks a little of your lamplight.')]),
  crab:foe('Bog Crab',64,36,9,4,50,16,[['salve',.25],['greatsalve',.06]],'A mossy stone raises two claws, politely, like a boxer.',[
    mv('Pinch',1,'hit',4,'The crab pinches and does not apologise.'),
    mv('Shell Up',1,'guard',1,'The crab tucks everything important away.'),
    mv('Double Pinch',.75,'multi',2,'Left claw, right claw.')]),
  frostling:foe('Frostling',90,52,9,8,55,24,[['greatsalve',.1],['tonic',.15]],'The drift giggles. A frostling climbs out of it.',[
    mv('Icicle',1,'hit',4,'The frostling throws an icicle, underarm.'),
    mv('Flurry',.7,'multi',2,'A flurry of small, sharp snow.'),
    mv('Whiteout',1.8,'surge',1,'The frostling breathes in, and in, and in.')]),
  guard:foe('Ashen Guard',120,58,14,5,75,34,[['greatsalve',.12],['ironore',.2]],'An empty suit of armour turns round to face you.',[
    mv('Halberd',1,'hit',4,'The guard brings the halberd round.'),
    mv('Hold the Line',1,'guard',1,'The guard plants its feet.'),
    mv('Sentence',1.8,'surge',1,'The guard raises its halberd, very slowly, all the way up.')]),
  wraith:foe('Snuffed Wraith',105,60,9,10,70,32,[['tonic',.25],['greatsalve',.08]],'A candle goes out. The dark where it was takes a step.',[
    mv('Chill Hand',1,'hit',3,'A cold hand goes through your coat.'),
    mv('Snuff',.95,'drain',2,'The wraith pinches at your flame.')]),
  thornmother:foe('Thornmother',345,40,5,5,190,60,[['greatsalve',1]],'Roses open all along her arms, one by one, like eyes.',[
    mv('Bramble Lash',1.1,'hit',4,'A bramble as thick as a rope whips across the clearing.'),
    mv('Thorn Rain',.7,'multi',2,'Thorns patter down like hard rain.'),
    mv('Sap Drink',.95,'drain',2,'Roots take hold of your boots and drink.'),
    mv('Old Roots',1.1,'heal',1,'The clearing leans in, and her wounds close over.'),
    mv('Overbloom',2.1,'surge',2,'Every bud on her swells at once, and holds.')],true),
  cinderwyrm:foe('Cinderwyrm',807,54,9,7,230,130,[['tonic',1],['ironore',1]],'The furnace takes a breath. It has teeth.',[
    mv('Slag Claw',1.05,'hit',4,'A claw, still glowing, rakes the forge floor.'),
    mv('Bellows',1.15,'fire',3,'Fire rolls out of it in a long sigh.'),
    mv('Coil',.75,'multi',2,'Loop after loop of hot iron closes round you.'),
    mv('Bank the Coals',1,'guard',1,'The wyrm curls up tight. Its scales go dark and hard.'),
    mv('White Heat',2.05,'surge',2,'The wyrm draws in its breath. The coals go from red to white.')],true),
  drownedbell:foe('Drowned Bell',488,51,10,4,230,130,[['greatsalve',1],['tonic',1]],'It tolls without a tongue. You feel it in your teeth.',[
    mv('Toll',1.1,'hit',4,'A note with no sound in it knocks you back a step.'),
    mv('Undertow',1,'drain',3,'The water drags at you, and the bell stands taller.'),
    mv('Peal',.75,'multi',2,'Peal upon peal, all of them silent.'),
    mv('Still Water',1.1,'heal',1,'The water goes smooth. So do the cracks in the bell.'),
    mv('Flood Hour',2.05,'surge',2,'All the water in the room slides back towards the bell.')],true),
  small_hollow:foe('The Small Dark',999,43,0,5,0,0,[],'It leans on the edge of the lamplight, to see whether that is allowed.',[
    mv('Lean',1,'hit',4,'It leans on you. It is not trying to hurt.'),
    mv('Small Hands',.6,'multi',2,'Small cold hands feel along the edge of your coat.'),
    mv('Breathe In',1.9,'surge',2,'It goes very still, and begins to breathe in.')]),
  king:foe('The Ashen King',1300,79,14,8,660,300,[['greatsalve',1]],'He stands up slowly, like a man leaving a warm bed.',[
    mv('Cinder Stroke',1.05,'hit',4,'The king strikes, exact and unhurried.'),
    mv('Ash Fall',1.1,'fire',3,'Hot ash comes down like snow.'),
    mv('Thirty Winters',.75,'multi',2,'Blow after blow, one for each bad year.'),
    mv('Draw the Curtain',1,'guard',1,'He pulls the dark around him like a coat.'),
    mv('Last Ember',2,'surge',2,'He opens his hand. The ember in it begins to brighten.')],true),
  hollow:foe('The Hollow',2100,75,14,6,900,0,[],'It has no edges. It is only where the light stops.',[
    mv('Cold Reach',1.05,'hit',4,'The dark leans on you with its whole weight.'),
    mv('Eat Light',.95,'drain',3,'Your lamp gutters. The Hollow swells.'),
    mv('Many Hands',.75,'multi',2,'Small cold hands, too many to count.'),
    mv('Where Warm Went',1.95,'surge',2,'The dark goes very still. It is breathing in.')],true),
};

const skills={
  embercut:{name:'Embercut',desc:'A burning stroke. Strong fire hit.',mp:4},
  rootmend:{name:'Rootmend',desc:'Green light climbs your boots. Heals 35% of your HP.',mp:6},
  forgeblow:{name:'Forgeblow',desc:'Slow to swing, dreadful to meet. A huge hit.',mp:9},
  tidemirror:{name:'Tidemirror',desc:'Halves the next 2 hits and throws half of them back.',mp:5},
};

const quests={
  main:{name:'The Last Ember',main:true,stages:[
    'Call on Elder Rowan. His house is in the village, east of your garden.',
    'Win the Grove Spark. Go south from the village into Whisperwood, then west to the deep grove.',
    'Show Bram the Grove Spark. His smithy is in the south-east of the village.',
    'Win two more Sparks: one in the drowned shrine, north through the marsh to the east; one in the forge below the mine, up the north pass.',
    'You carry all three Sparks. Take them home to Elder Rowan in the village.',
    'Go to the Lamphouse, up the north pass. Rowan has taken the lock off. Sit down by the hearth.',
    'Go back to Elder Rowan in the village, and tell him what the Lamphouse showed you.',
    'The citadel gate is open. Go north through the pass, up Frostpeak, and through the citadel to the throne room.',
    'The thing that Aldric was holding back is awake. Go to the end of the dark, and face it.',
    'The Hollow is quiet. Speak with Aldric, below the citadel, and decide what becomes of the ember.']},
  lamps:{name:'Six Cold Lamps',stages:[1,2,3,4,5].map(k=>k+' of 6 lit. The others stand in Whisperwood, the marsh, the north pass, the lower mine, Frostpeak and the citadel library.')},
  cat:{name:'Soot, At Large',stages:[
    "Wren's cat Soot has gone off into Whisperwood. Look for two green eyes and a bad attitude.",
    'You found Soot. Tell Wren, in the village.']},
  ore:{name:'Something Honest',stages:['Bring Bram 3 iron ore from the mine. Ore golems carry the best of it.']},
  stew:{name:'Two Gourds Short',stages:['Bring Odette 2 dusk gourds for the pot. Mara sells the seed.']},
  bell:{name:'The Tongue of the Bell',stages:['Find the lost bell clapper somewhere in the marsh and bring it to Fenn.']},
  pages:{name:'Cut Out Neatly',stages:["Find the 3 pages cut from the last keeper's journal: an old oak, a drowned shrine, a locked library."]},
};

const LETTER=[
  "'KEEPER WANTED. Small valley, long evening. House included. The roof is sound. The stove is temperamental but means well.'",
  "'Duties: one lamp, lit nightly. It is always nightly. Wrap up warm. The previous keeper is not available for reference.'",
  "'Come soon if you can. Come anyway if you can't.'"];

const shops={
  mara:['salve','greatsalve','tonic','seed_emberroot','seed_gourd','seed_moonberry'],
  bram:['sword_iron','coat_mail'],
  odette:['stew','salve','tonic'],
};

/* ------------------------------------------------ helpers ------------------------------------------------ */
// 0 newcomer, 1 met Rowan, 2 grove won, 3 after the Long Night, 4 king down, 5 Hollow down
const state=S=>{const f=S.flags;return f.hollow_down?5:f.king_down?4:f.long_night_done?3:f.spark_grove?2:f.met_rowan?1:0;};
const sparks=S=>S.flags.spark_grove&&S.flags.spark_deep&&S.flags.spark_tide;
const reminder=(S,q,...steps)=>S.quests[q]!==undefined&&!S.flags['q_'+q+'_done']?steps:[];
// Coordinates belong to MAPS: use the map's scripted landing spot, else that of any warp leading there.
const arrive=(map,x,y)=>{
  if(typeof MAPS!=='undefined'){
    if(MAPS[map]&&MAPS[map].start)return{warp:map,...MAPS[map].start};
    for(const id in MAPS)for(const w of MAPS[id].warps||[])if(w.to===map)return{warp:map,x:w.tx,y:w.ty,dir:w.dir};
  }
  return{warp:map,x,y,dir:'up'};
};
const menu=(id,label)=>ask(label,['Let me see',{shop:id}],['Not today']);

/* ------------------------------------------------ idle lines: [state][variant][steps] ------------------------------------------------ */
const L={
rowan:[
  [[R('Come in, come in. Mind the third floorboard. It is older than I am and complains more.')]],
  [[R('The Grove lies south, through Whisperwood. If the path seems to be following you, let it. It gets lonely.')],
   [R('I was going to ask if you slept well. Then I remembered nobody has known when to sleep for thirty years.')],
   [R('They call me Elder. I am fifty. The beard went white in one winter, and after that nobody liked to say anything.')],
   [R('You are looking at the portrait. Everyone does. That is me on the left, with the ears.'),R('The other half has been turned to the wall. Damp. More tea?','sad')]],
  [[R('One Spark home. I had forgotten what it was like to have good news and nobody to argue with about it.','happy')],
   [R('Bram for the bridge, Odette for the kettle, Mara for the bill. That is the entire government of Hollowmere.')],
   [R("The last thing I said to somebody was 'then go'. Two words. I have had thirty years to think of better ones.",'sad')],
   [R('I leave a cup of tea on his stone, of an evening. Once, years ago, somebody drank it. I expect it was a goat.','sad')],
   [R('There used to be a keeper who hummed on the stairs. Tobin hums on the stairs. It is quite all right. I only noticed.','sad')]],
  [[R('I said his name aloud, in the street, with my hat on. Thirty years I thought the roof would come in. It was only a name.','sad')],
   [R('I threw something down the mine once, the winter I was angriest. A locket. One does not get to be angry and tidy.'),R('If it ever turns up in the lower workings, I should like to be sorry to it in person.','sad')],
   [R('Odette asked me what he was like. I said, tall. Thirty years to prepare, and I said tall.','sad')]],
  [[R('He is alive. I keep putting out two cups and then looking at them.','sad'),R('Finish it, Keeper. Whatever it is he sat on all this time. Then tell him the kettle is on.')],
   [R('I called him a coward for running off. Thirty years. He was one hill away, holding a door shut.','sad')]],
  [[R('The floor has stopped being cold. I did not know it was cold until it stopped.'),R('Whatever you decide about the ember, decide it kindly. That is all the wisdom I have left. Tea?','happy')]],
],
wren:[
  [[W("You're the new keeper? Cool. Cool cool cool. The last one vanished, so, you know. No pressure."),W("Rowan's in the house with all the books. He'll offer you tea. It's a trap. It's really bad tea.")]],
  [[W("Whisperwood rules: don't eat the blue ones, don't trust the paths, don't pet the wolves. I've broken two of those.")],
   [W("I'm fifteen and I've never seen a morning. Odette says you don't miss much. She cried when she said it, though.",'sad')],
   [W("There's a light on the ridge some nights. Someone walking with a lamp, all covered up, like they're scared of it."),W('I waved once. They stopped for ages. Then they waved back. Weird, right?','surprised')],
   [W("Trouble came round to help me look for my cat. He looked in a BUCKET. He said, 'You never know.'",'happy'),X("You DON'T.")]],
  [[W('The woods sound different. Like somebody finally put down a heavy bag.','happy')],
   [W("You smell of roses and mud. That's not an insult. That's basically my whole personality.",'happy')],
   [W("When the sun's back I'm walking until I run out of road. Then I'm coming home to complain about it.")],
   [W("Trouble bet me a biscuit he could carry four lamps at once. I've got a biscuit.",'happy'),X("I had them. I had them, and then I didn't.")]],
  [[W('I count everybody now. When the lamps get lit. Eleven, twelve, Soot. Nobody asked me to. I just do it.')],
   [W("Those armour guys had their BACKS to us. Like, on purpose. Who sent them? Who's got empty armour and is NICE?",'surprised')],
   [W("I packed you a bag for the mountain. It's mostly bread. If you see the ridge person up there, wave, okay?")]],
  [[W('The ridge person was the KING? I waved at the king? And he waved back?','surprised'),W("...He looked so lonely, though. I'm not making that up. Go and help him.",'sad')],
   [W("The birds have gone quiet. They're not scared. It's more like they're listening.")]],
  [[W("Everything's gone sort of... held breath. Is this it? Is this what before-a-morning feels like?",'surprised')]],
],
mara:[
  [[M("Welcome to Mara's. Prices are marked, credit is not offered, and I say that to everyone and then offer credit."),M("You'll want Elder Rowan first. Big house, small windows, sentimental door-knocker.")]],
  [[M("I keep a ledger of who owes me what. I've never collected. I just like to know I could.",'happy')],
   [M("Water your seeds, sleep, repeat. That's farming. It's also most of a life, if you squint.")],
   [M('Funny standing order. Every month: lamp black and curtain cloth, left at the pass. Paid in old coin, always exact.'),M("Who buys that many curtains in a valley with no sun? I don't ask. The coins are sooty but they're good.")],
   [M("Your friend has bought three jars this week. He broke them first and bought them after. It's a system. I respect it.",'happy')]],
  [[M("A Spark! In my shop! Please don't hold it near the lamp oil. Or the ledger. Or me.",'surprised')],
   [M("Trade's up. People are buying things for 'later'. I'd nearly taken 'later' off the shelves.",'happy')],
   [M("The curtain order came again. There was a note this time: 'Thank you for never asking.' Now I want to ask.",'surprised')],
   [M("Thirty-one lamps you've trimmed for people since you came. Nobody asked you to. I've written it down. I don't know under what.",'happy')]],
  [[M("No ledger. People come in, take a loaf, look at me, and I say 'that's fine'. It's horribly peaceful.",'happy')],
   [M("Odette bought lamp oil today. Paid for it, too. She's never had to before, and neither of us could think why.",'sad')],
   [M("No curtain order this month. First time in all these years. I've gone and worried about it, like a fool.",'sad')],
   [M("Tobin came in with an order. I'm not to tell you what it is. He's paid for it. In MONEY. I had to sit down.",'surprised'),X("It's a surprise! Don't look at me. I've got a face that tells people things.")]],
  [[M("The curtains man was the KING? I've been overcharging the Ashen King for thread?",'surprised'),M("...No. I've been undercharging him. I knew there was somebody sad on the end of that order.",'sad')],
   [M("I found his first note from years back. 'Heavy as you have, please. It must not see out.' It. Not I. It.",'surprised')]],
  [[M("I've opened a fresh ledger. Page one, your name, 'owed'. I left the amount blank. It wouldn't fit.",'happy')]],
],
bram:[
  [[B("Oh. Hullo. Sorry. Loud in here. You're the keeper? You're to see Rowan first, I think. Sorry.")]],
  [[B("This hammer's called Patience. That one's Other Patience. I'm not good at names.")],
   [B("Would've come to the woods with you. Only there's bats. I know. Look at the size of me. I know.",'sad')],
   [B('Da built the citadel gate, long before the king. Odd job. He put the bolts on the outside.'),B('You bolt a door on the outside to keep something in. I asked him once. He went and had a lie down.')],
   [B("Tobin asked what my hammers were called. Nobody's ever asked. He said Other Patience was the best name he'd ever heard.",'happy')]],
  [[B('Bridge is holding? Good. I lie awake thinking about bridges.','happy')],
   [B("Mine goes down three levels. Bottom one's an old forge. It was lit when they left. It's still lit. Don't like that.")],
   [B("I made Pip a tin sun once. He asked why it had points. I said I couldn't remember if it did.",'sad')],
   [B("Tobin's lamp and my hammer have the same name, near enough. Also and Other. We had a long talk about it. Best talk I've had in years.",'happy')]],
  [S=>S.flags.night_chapel?[B("Hands are coming along. I can hold a cup. I held a cup for an hour yesterday, just because I could.",'happy')]:[B("Slept against the inn door again. By accident. It's a good door. We've been through a lot.",'happy')],
   [B('I hung the tin sun over the well. So there was something up there. Pip says the points are wrong. He likes them, though.')],
   [B('Been thinking about those bolts again. If you get that gate open... look behind you, as well as in front.')],
   [B("He wants a post for that sign in your garden. Says it's crooked. I said, I like it crooked. He said, me too, but {me} is TIDY.",'happy')]],
  [[B("So he wasn't keeping us out. He was keeping it in. With his back against the door. All that time.",'sad'),B("Wish he'd asked. I'm good at leaning on doors.",'sad')],
   [B("Anvil went cold this morning. Mid-strike. Whatever's down there, it's having a stretch.")]],
  [[B("Fire's burning straight up again. Never noticed it leaned till now. It always leaned at the mountain.",'happy')]],
],
odette:[
  [[O("Look at you, you're all elbows. Sit. No, see Rowan first, and THEN sit. I'll keep something warm.",'happy')]],
  [[O('Seven rooms and not one guest since the dusk came down. I change the sheets on Fridays. Somebody has to be ready.')],
   [O("Not that table, dumpling. The corner one's taken."),n('There is a clean cup on it, turned upside down, and a chair pulled out just so.'),O('He will be along. Try the one by the fire.','sad')],
   [O("Eat before you're hungry, sleep before you're tired, cry before you're sad. My mother's rules. She was exhausting.",'happy')],
   [O("He washes up as if the plates had been rude to him. But he sings. I've not had singing in that kitchen since I don't know when.",'happy')]],
  [[O('You came back! With twigs in your hair! Both of those are worth soup.','happy')],
   [O("The old keeper had supper here every night. Same corner. He'd hum, and pay in promises. Kept every one but the last.",'sad')],
   [O("If the deep places get you down, remember: somewhere above you a person is annoyed that you've missed lunch.")],
   [O("I let him stir. Only stir. I turned my back to get the salt, and he'd put a FIG in it.",'surprised'),X("It wanted a fig."),O("It did, too. Don't tell him.",'happy')]],
  [S=>S.flags.pip_keeps?[O("That child comes in every evening and lays the corner table. I asked him who it's for. He said, 'It's all right, I've got it.'",'happy')]:[O("I've laid the corner table again. I turned round and there it was, done. My hands must have had a word with each other.")],
   [O("Up the mountain, is it? Then you eat now, and you eat again, and you don't argue. Some things I do still know.",'happy')],
   [O("People keep patting my arm. I've had more arm-patting this week than in my whole life. I feel like a horse.")]],
  [S=>S.flags.told_odette?[O("So he's alive, my Aldric. They've all come in to tell me. They look at me as if I'd won something.",'surprised'),O("I'd like to have won something. You bring him in, dumpling, and I'll see if I know him by his appetite.",'sad')]
     :[O("They say the man with the cup is alive. Everyone stopped talking when I came in. So I made soup at them.",'sad')],
   [O("I found a note in my own writing, in the flour. 'He likes the crusty end.' Well. I've put the crusty end by.",'sad')]],
  [[O("The kettle's stopped rattling. Go on, dumpling. Finish it, and bring home whoever can still walk.",'happy')]],
],
fenn:[
  [[F("Keeper, eh. Village is that way. Rowan's in it. Slow boat's still a boat.")]],
  [[F("Bridge is out. Been out eleven years. I'm not stuck this side. I'm just thorough.")]],
  [[F("Every cloud's got a fish in it. That's what my gran said. She wasn't well.")],
   [F("Fish have been swimming away from the mountain my whole life. All of 'em. Even the stupid ones.")],
   [F("Shrine's north, past the reeds. Used to be dry land. Used to be a street. I had a door on that street.",'sad')],
   [F("Pulled your Tobin out again. Third time. He was saying 'I'm fine'. He was saying it from underneath.",'happy')]],
  [[F("Went and looked at the old street. Water's gone clear. Kept my door shut, it has. Good door.",'happy')],
   [F("You'll go up, then. Never trust a dry fisherman or a quiet hill, I say. Started saying it just now.")],
   [F("Cold came across the water that night like a hand across a table. Fish all lay down flat. I'd never seen them do it.",'sad')]],
  [[F('Fish have stopped. Not left. Stopped. All pointing up at that mountain like nails at a magnet.','surprised')],
   [F("So the king was somebody's brother. They mostly are, when you get up close.",'sad')]],
  [[F('Fish are going every which way. Bumping into each other. Loveliest thing I ever saw.','happy')]],
],
ilse:[
  [[I('The new keeper! Marvellous. Footnote: I mean that sincerely. My face does this on its own.'),I('See Elder Rowan first. I am the archive. I keep.')]],
  [[I("Hollowmere: from 'mere', a lake, and 'hollow', a hollow. There is no lake. I have been bothered by this for decades.")],
   [I('Rowan thanked me for writing to you. I never wrote to you. I assumed that HE had. Footnote: how odd.','surprised')],
   [I('The old almanacs say dusk used to last an hour. Then an hour and a quarter. It was growing long before any king.','surprised')]],
  [[I('A Spark, first hand! Forgive me, I am going to describe it to you while you are holding it.','happy')],
   [I('The three shrines were lit by the last keeper, the week he vanished. Lit, or hidden there. The verb is ambiguous.')],
   [I('I have ninety-one accounts of the king taking the ember. In not one of them does he laugh. Villains usually laugh.')],
   [I('There is jam in the parish register. In 1604. I have asked Tobin about it, and he said that it was there when he got there.','angry'),X("It was a different jam.")]],
  [[I('There is a library in the citadel. I have wanted to see it all my life. Footnote: bring me anything. A bookmark.','happy')],
   [I("The citadel is older than the king. The oldest plans do not call it a fortress. They call it 'the lid'.",'surprised')],
   S=>S.flags.night_chapel?[I('I read a page of the register aloud every evening now. People have started coming in to listen. They bring biscuits.','happy')]:[I('I have four hundred names back, in pencil. Everyone remembers a grandmother. Footnote: often it is the same grandmother.','happy')]],
  [[I("I shall have to rewrite the whole history. Page one: 'We were wrong about him.' It is a good first line.",'sad')],
   [I('He cut up his own journal so that nobody would follow him down. Footnote: idiot. Footnote to that: dear idiot.','sad')]],
  [[I('I have left the last page blank. I am told that you are holding the pen. Do take your time.','happy')]],
],
pip:[
  [[P("ARE YOU THE LAMP PERSON? I'm Pip! This is my scarf! It was my dad's and it goes round FOUR times!",'happy')]],
  [[P("I drew the sun! Everyone says it's round but nobody's SURE, so I did a square one, just in case.",'happy')],
   [P("I'm seven and three quarters. I've been alive two thousand evenings.")],
   [P("There's a cold under my bed. It's not a monster. Monsters want to eat you. It just wants the blanket.",'sad')]],
  [[P('Did you fight the tree lady? Did you WIN? Did you say sorry after? Bram says you should always say sorry after.','surprised')],
   [P('I gave the cold under my bed my second best blanket. It was gone in the morning! Well, the evening. The next one.','surprised')],
   [P("I'm guarding the well. From what? From EVERYTHING. It's going really good.",'happy')],
   [P("Tobin says I can hold Also Gladys when I'm eight. That's in THREE MONTHS. I'm practising with a turnip.",'happy')]],
  [S=>S.flags.pip_keeps?[P("I do Odette's corner table now. Cup upside down, chair out THIS much. I'm the one who knows. It's a very important job.")]:[P("I told Odette it was my fault. She said, 'Was it? Then you owe me the washing up.' So I did the washing up. All of it.",'happy')],
   [P("When you go up the mountain, can you ask the king if he's finished with the sun? You have to ask NICELY.")],
   [P("I hummed to the cold last night and it hummed BACK. It only knows one song. It's a lamp song.",'surprised')]],
  [[P("The cold isn't under my bed any more. It went home. It sounded upset.",'sad'),P("Don't be too mean to it, okay? I don't think anybody ever told it the rules.",'sad')],
   [P("Is the king really somebody's BROTHER? Did he have to share a room?",'surprised')]],
  [[P("Shh! Listen! The ground's asleep!",'happy')]],
],
};

/* ------------------------------------------------ conversations ------------------------------------------------ */
const idle=(id,S)=>{const v=pick(L[id][state(S)],S);return typeof v==='function'?v(S):v;};
const T={
rowan(S){
  const f=S.flags,st=state(S);
  if(!f.met_rowan)return[
    R('Boots on the step, lamp at the belt. You will be the new Lampkeeper. You are shorter than I pictured.'),
    X("There's two of us. We're very tall if you add us up. I'm Tobin. This is {me}. We're very good.",'happy'),R('Are you?','surprised'),X("We're very KEEN.",'happy'),
    R('A letter brought you? Then Ilse sent it. She does things, and tells me afterwards. Sit. The tea is old, but so am I.'),
    X('This is the best tea I have ever had in my LIFE.','surprised'),n('He means it. That is the terrible thing about Tobin and food. Rowan looks at him as if somebody had lit a stove.'),
    R("'Temperamental'? That stove? It has never given anybody a day's trouble in its life. I cannot think who she means.",'surprised'),
    R('Thirty years ago the Ashen King climbed Frostpeak and took the last ember out of the sun. It has been this time of evening ever since.'),
    ask('The old man waits, politely, for the usual question.',
      ['Can it be undone?',R("I have told people 'yes' for thirty years. You are the first I have said it to who owned a sword.",'happy')],
      ['Did nobody stop him?',R('One man went up there, that same night. A good coat, and no lamp. He did not come back. We do not talk about it.','sad'),R('...I do not talk about it. Everyone else is very kind.','sad')],
      ['Is there supper with this job?',R('Ha! There is Odette. She is better than supper. She is supper with opinions.','happy')]),
    R('Three old shrines still hold a Spark each. Grove, Deep and Tide. Together they will open his gate.'),
    R('Nothing else has. Bram once tried asking it very politely for an hour.'),
    R('Begin with the Grove. South into Whisperwood, then west, as far as the trees allow. Then a little further.'),
    R('The letter was for one keeper, I think. Well. There are two hooks by my door. There always were. That one has had nobody to carry it.','sad'),
    n("It is a second lantern, older than yours, and very clean. He puts it into Tobin's hands."),
    X("{me}! I've got a name. This one's Gladys, and this one's ALSO Gladys.",'happy'),R('...I see. Welcome to Hollowmere, both of you.','happy'),
    give('salve',2),sfx('coin'),
    R('And {me}? Leave a lamp on when you go out. It is only a habit we have here. Someone might be late home.'),
    flag('met_rowan'),quest('main',1)];
  if(sparks(S)&&f.long_night_done&&f.dream_done&&!f.gate_open)return[
    R('You have soot on your knees. You have been sitting by our hearth.','surprised'),
    n('He has put his good coat on. He has got as far as the door in it, by the look of the mat, several times.'),
    ask('What did it show you, Keeper?',
      ['The king is your brother.',
        n('Rowan does not say anything for so long that the kettle boils, and stops, and begins to cool.'),
        R('I think I knew it. I think I have been very busy, for thirty years, not knowing it.','sad'),
        R('He told me about the cold thing. At that table. I laughed. He laughed too, so that I would not feel bad about it.','sad'),flag('told_rowan')],
      ['He went back and left you his lamp.',
        R('He forgot it. I found it on the sill. I remember thinking, serves him right, let him bark his shins.','sad'),
        n('You tell him: the gate, the dark road, the lamp in his hand. How he looked at the mountain, and then at the window. How he went back.'),
        R('...He could not have seen a step in front of him.','sad'),
        R('And in the morning there was no morning, and there was a king. Oh. Oh, Al. I have been cursing you by name at dinner.','sad'),flag('told_rowan')],
      ['You should go and see it yourself.',
        R('Yes. I should. ...Is it very bad?','sad'),n("'It's your kitchen,' you tell him. He nods, as if that were the answer he had been afraid of."),
        R('Then when you meet the king, ask him why. I have built a whole life round not knowing, and I should like to stop.','sad')]),
    ...hy(S,X("We'll be careful with him. Whoever he turns out to be."),R('Two of you. Good. It is the going alone that does it.','sad'),R('Tobin. Look after {me}.'),X("It's mostly the other way round.",'happy')),
    R('He gave me his coat once, in the snow. I was seven. He said that he was too hot. I believed him for years.','sad'),
    R('That one you have on, I made. The winter after he went. There had only ever been the one between us. I thought, if there had been two...','sad'),
    R('Well. Sparks on the table, please. No, not on the letters. There.'),
    sfx('spark'),n('Green, red and blue. They roll together like marbles, and every lamp in the house stands up straighter.'),
    R('I only ever knew one person who could make lamps do that. He did it by walking in.','sad'),
    R('Hold them up to the mountain. Go on. The window will do.'),
    sfx('roar'),{shake:600},n('Far up on Frostpeak, something very heavy lets go of something else.'),
    flag('gate_open'),quest('main',7),
    give('greatsalve',2),R('The good jars. North, through the pass, and up. And come back, please, both of you. I am out of practice at waiting. No. That is a lie.','sad')];
  if(st===4&&!f.grief_rowan)return[flag('grief_rowan'),
    R('There you are. I have the good cups out. I did three.','happy'),
    n('He is looking past you, at the door. He goes on looking at it.'),
    R('Is Tobin seeing to the boots?'),
    ask('You have your mouth open. Nothing is coming out of it.',
      ['He pushed me out of the way',R('Yes.','sad'),n('It takes him a moment.'),R('Yes. He would have.','sad')],
      ['You shake your head',n('He waits for you. He has had a good deal of practice. And then you see him know.')]),
    R('Oh, my dear. Oh, my dears.','sad'),
    n('He does not put the third cup back. He fills it. He puts it down in the place where Tobin always sat, with the handle round to the left.'),
    R('He liked my tea. I know what my tea is like. I have always known. He LIKED it.','sad'),
    n('Neither of you drinks anything. You both sit there and keep it company until it is cold.'),
    R('I shall not tell you that it gets better. People told me that. What it does is, it gets so that you can carry it.','sad'),
    n('It is a long time before you remember that there is something else that you have to tell him.')];
  if(st===4&&!f.rowan_alive)return f.told_rowan?[
    R('You have ash on you. You have... that is his way of buttoning a coat. He has done up your top button.','surprised'),
    ask('He is holding the teapot in both hands.',
      ['He is alive.',n('The teapot goes down on the table with great care, as if it were the only thing in the room that could break.'),
        R('Is he. ...Is he. Well. I had better wash a cup.','sad'),n('He washes it four times.')],
      ['He drank the tea that you left him.',R('On the stone? That was... I blamed a GOAT.','surprised'),R('It was dreadful tea. I have kept it dreadful. I thought that if I improved, he would not know the place.','sad')]),
    R('The lamp he left. Tell him it is on. It has been on every night. I never told anybody who it was for.','sad'),
    flag('rowan_alive')]:[
    R('There is something else. You have ash on you. Is it done, then? Is he dead?','surprised'),
    ask('He is holding the teapot in both hands.',
      ["He's alive. It's Aldric.",
        n('The teapot goes down on the table with great care, as if it were the only thing in the room that could break.'),
        R('...My brother is dead. I have a stone with nothing under it that says so.','sad'),
        R("He told me about a cold thing under the mountain that ate light. I said he was tired. I said 'then go'.",'sad'),
        R('And he took the ember so it would starve. And let us hate him, so that nobody would follow. Oh, you stupid, stupid boy.','sad'),
        R('Tell him the lamp is on. It has been on every night. I never told anyone who it was for.','sad'),
        flag('told_rowan'),flag('rowan_alive')],
      ["It isn't finished yet.",R('I see. You have a face like a door with somebody behind it. When you are ready, Keeper.'),
        R('I am a patient man. I have had very little choice.','sad')])];
  if(has(S,'locket')&&!f.rowan_locket&&!f.king_down)return[
    n('Rowan sees the chain hanging from your pocket. He stops halfway through a word.'),
    R('Where did you... No. I know where. I am the one who threw it there.','surprised'),
    n('Two boys, squinting. The small one has the ears. The big one holds up a lamp, and its painted flame leans a little to the left.'),
    ask('He does not reach for it.',
      ['Who is the big one?',R('My brother. He kept the lamps before you. He drew the flame leaning. He said it looked friendlier.','sad'),
        R(f.long_night_done?'I can say it now, you know. Aldric. It gets no lighter, but one gets a better grip.':'He had a name, yes. I find I still cannot... Another day. You are very kind to wait.','sad')],
      ['Do you want it back?',R('Yes. Very much. Which is how I know that I should not have it.','sad')]),
    R('Keep it by you, Keeper. If there is anything of him left up on that mountain, it ought to have something to recognise.','sad'),
    flag('rowan_locket')];
  if(lit(S)>=3&&!f.rowan_lamps&&!f.king_down)return[
    R('Fenn tells me there are lights in the wild places. Old braziers, burning. I said, there are no braziers there. I would have known.'),
    n('You tell him about the two boys. The window that will not shut. The spoon.'),
    R('Nobody knows about the spoon.','surprised'),
    n("So you sing him the end of the lamp song, just as the light gave it to you. 'I'll leave a ham, you come to me.'"),
    R('Lamp.','sad'),n('He says it instantly, crossly, and in the voice of a much smaller person. Then he puts his hand over his mouth.'),
    R('He put them in all the places I was ever frightened of. And I never went to look. I was too busy being right.','sad'),
    ...hy(S,X("I've got something in my eye. It's the tea. It's in the air.")),
    R('Light the rest of them, Keeper. If you would. Somebody should see where he was going with it.','sad'),flag('rowan_lamps')];
  const body=[...idle('rowan',S)];
  if(f.long_night_done&&!f.dream_done)body.push(R('The Lamphouse is up the north pass. The door is open. I have asked my feet to take me there, and they have both declined.','sad'));
  if(f.king_down){
    if(!has(S,'locket'))body.push(R('If you go through the mine again, there is a locket on the second level. My doing. He should have it.'));
    body.push(ask("An old keepers' stair runs from the cellar to the roots of the mountain.",['Take me down to the Hollow',R('Mind the steps. He always took them two at a time.','sad'),arrive('hollow',10,12)],['Not yet']));
  }
  return body;
},
wren(S){
  const f=S.flags;
  if(f.cat_found&&!f.q_cat_done)return[
    W("SOOT! He walked in, sat on my foot and screamed at me for ten minutes! That's how he says hello!",'happy'),
    C('Mrrp.','happy'),
    W("You found him in the deep bit, didn't you? He goes and sits there and stares at the mountain. For hours. Like he's on duty."),
    W("He just turned up one night when I was little, all covered in ash. I always figured he used to be somebody else's cat.",'sad'),
    W('Anyway! Here. Moonberry seeds, and my emergency money. This was an emergency.','happy'),
    {gold:60},give('seed_moonberry',3),sfx('quest'),flag('q_cat_done'),quest('cat','done')];
  if(state(S)===3&&!f.wren_go&&!f.wren_stay)return[
    W("Can I tell you something and you don't say anything nice? On the night, I counted. I got to Pip, and he wasn't there.",'sad'),
    W("And I didn't go. I just stood there with a number in my head. Odette went. Odette's got a bad HIP.",'sad'),
    W("I've had a bag packed since I was eleven. I'm going to see everything. Only now I think, what if I'm just someone who leaves?",'sad'),
    ask('She has her thumbs hooked in the straps of the bag. It looks heavy, and very well packed.',
      ['Go. See all of it. Then come home.',flag('wren_go'),W("'Then come home.' ...People always leave off that bit. Nobody ever said that bit to me.",'surprised'),W("Okay. First morning, then. I'm going to send you SO many complaints.",'happy')],
      ['Stay a while. Somebody has to count.',flag('wren_stay'),W("I do count, though. I noticed first. I noticed before anyone.",'surprised'),W("Okay. The road's not going anywhere. That's sort of the whole thing about roads.",'happy')]),
    ...hy(S,X("Mine moved before I'd asked them to. That's not better. It's just different legs.",'sad'),W("...Actually, yeah. That helps, Trouble.",'happy'))];
  const body=[...idle('wren',S)];
  if(f.met_rowan&&!f.q_cat_done){
    if(S.quests.cat===undefined)body.push(
      W("Hey, um. If you're going in the woods. My cat's in there. Soot. Black, rude, green eyes, thinks he's a landlord.",'sad'),
      ask('She is trying hard to look as if it does not matter.',
        ["I'll find him",quest('cat',0),W("Okay. Good. Great. Don't chase him, he'll only win. Just sit down and be boring at him.",'happy')],
        ['Cats come home by themselves',W("Yeah. That's what they say about people, too.",'sad')]));
    else body.push(W('Any sign of Soot? Try somewhere quiet, off the path. He likes to have a view.','sad'));
  }
  return body;
},
mara(S){
  const f=S.flags,sale=menu('mara',state(S)>=3?'For you, nearly at cost.':'What will it be?');
  if(state(S)===3&&!f.after_mara)return[
    M("I'm selling from memory today. You'll recall I burned the ledger.",'happy'),
    M("I'll tell you a secret about that book. There was nothing owing in it. I'd paid them all off myself, years ago, and written them back in.",'sad'),
    M("People like to owe a little. It means that somebody is expecting them back."),
    M("Odette's page was the longest. Thirty years of oil for one lamp. I put it down every month as 'spoiled'. I never asked.",'sad'),
    M("I wish I'd asked. I'd be able to tell her, now. ...Here. This fell off a shelf. Don't argue, it fell.",'sad'),
    give('greatsalve'),flag('after_mara'),sale];
  return[...idle('mara',S),sale];
},
bram(S){
  const f=S.flags,body=[];
  if(f.spark_grove&&!f.bridge_fixed){
    body.push(
      B("You got it. The Grove one. Can I hold it? No. Sorry. I'd drop it.",'surprised'),
      B("Eleven years I've meant to mend that marsh bridge. Didn't seem much use. Nobody was going anywhere."),
      B("Now somebody is. Hang on. Won't be long."),
      {fade:'out'},sfx('guard'),{wait:500},sfx('guard'),{wait:500},sfx('guard'),{wait:700},{fade:'in'},
      B("Done. Eleven years, and it took an hour. Please don't tell Mara.",'sad'),flag('bridge_fixed'));
    if(!f.mine_open)body.push(
      B("And here. Mine key. Odette's had it behind the bar. She'd have brought it herself, only something's rising."),
      give('mine_key'),flag('mine_open'),sfx('quest'));
    body.push(B("Sell a moonberry if you need the gold for iron. Or ask me about ore next time. Put the sword on in your satchel, mind."),
      B("Marsh is east. Mine's up the north pass. Whichever's first, I'll worry about the other one."),
      ...hy(S,X("Marsh or mine. I vote for whichever one's got a roof."),B("They've both got a sort of roof. One of them's water. Sorry.")),
      ...(sparks(S)?[]:[quest('main',3)]));
  }else if(f.spark_grove&&!f.q_ore_done&&S.quests.ore!==undefined&&has(S,'ironore')>=3){
    body.push(
      B("That's ore. That's GOOD ore. Look at the red in it. Sorry. I get like this.",'happy'),
      take('ironore',3),{fade:'out'},sfx('guard'),{wait:500},sfx('fire'),{wait:700},{fade:'in'},
      B("There. Not fancy. It won't sing or glow or anything. It'll just be there when you need it."),
      B("That's all I ever wanted to make, really. Things that are there when you need them.",'happy'),
      give('sword_iron'),sfx('quest'),flag('q_ore_done'),quest('ore','done'));
  }else if(state(S)===3&&!f.after_bram){
    body.push(...(f.night_chapel?[
      n('Both of his hands are wrapped to the wrist. The hammer called Patience is lying on the anvil, with a cloth over it.'),
      B("They'll come back, Ilse says. Most of the fingers. I held the door on my own, and that cold goes in and stays in.",'sad'),
      B("You went to the chapel. That was right. I'm not just saying it. I've had all night to think about whether I was just saying it.")]:[
      B("My shoulder's got a door printed on it. Yours too, I expect. Nine people behind us, and not a scratch on them.",'happy'),
      B("I was terrified. I just noticed that it didn't make any difference to the door."),
      B("I didn't say sorry once, the whole night. Did you see? ...Sorry. Oh.",'surprised')]),
      B("I took that suit of armour apart, the one that got left. No bones. But there's curtain cloth sewn inside, where the edges would rub."),
      B("There's nobody in it to rub. Somebody padded it anyway. Who tucks in a suit of armour?",'sad'),give('ironore',2),flag('after_bram'));
  }else{
    body.push(...idle('bram',S));
    if(f.spark_grove&&!f.q_ore_done&&S.quests.ore===undefined)body.push(
      B("That sword of yours. It was propping a window open, wasn't it? I can tell. Sorry."),
      ask('He rubs the back of his neck.',
        ['Could you make a better one?',quest('ore',0),B("Three lumps of iron ore from the mine. No charge. I sleep better if you've got a proper edge on you.",'happy')],
        ['I like this one',B("That's fair. It's got character. So has the window. Offer stands.")]));
    body.push(...reminder(S,'ore',B("Three iron ore and I'll make you something honest. You've got "+has(S,'ironore')+'. No rush. Bit of rush.')));
  }
  return[...body,menu('bram','He gestures at the rack, apologetically.')];
},
odette(S){
  const f=S.flags,body=[];
  if(f.spark_grove&&!f.mine_open){
    body.push(
      O('There you are. Before you sit: this has hung behind my bar since the miners left. It was that or pay their tab.'),
      give('mine_key'),flag('mine_open'),sfx('quest'),
      O("Mine's up the north pass. The marsh is east, if Bram ever mends the bridge. Go and look at him hopefully. It works.",'happy'));
  }else if(f.met_rowan&&!f.met_odette&&state(S)<3){
    body.push(
      O("So you're the keeper! All elbows. I'm Odette, this is the inn, and that's soup. That's everything you need to know.",'happy'),
      n('She is standing on a chair, filling the lamp in the corner window. She does not spill, and she does not look. She has done this a great many times.'),
      O("This one doesn't go out. It's silly, it's only a lamp. But it never has, so it would be a pity to start."),
      ask('Under the window is a small table, with one clean cup on it, upside down.',
        ['Who is it for?',O("The last keeper. That was his table. He went out one night, and he said, 'Back by supper.'"),O("He never broke a promise to me in his life, that one. He's just late.",'sad')],
        ["It's a good lamp.",O("It is, isn't it? Somebody told me 'back by supper', a while ago. I thought, well, he'll want to be able to see the door.",'sad')]),
      O("Thirty years, it'll be. Now, get that down you, before I start on about your collar.",'happy'),
      ...hy(S,X("I cook, too. I could do Thursdays.",'happy'),n('Odette looks at you, over his head. You shake yours.'),O("You can do the washing up, dumpling. And you can have the crusty end.",'happy')),{heal:true},flag('met_odette'));
  }else if(state(S)===2&&!f.supper&&!f.spark_deep!==!f.spark_tide){
    body.push(
      n('It is supper time at the inn, and somehow everybody is here. Bram has to sit on the end of the bench, or the other end goes up.'),
      n("Pip is asleep with his face in a bread roll. There is a fish on the doorstep, which is Fenn's idea of attending."),
      M("Two coins says he wakes up if I touch his butter."),P("I'm AWAKE.",'angry'),
      I('I am told that people used to say grace for the sunset. Footnote: I think that they had simply noticed it.'),
      n('Elder Rowan comes in with his hat on, to borrow some salt. He looks at the lamp in the corner window until the salt is wrapped. Then he goes.'),
      O("Thirty years, that man's been running out of salt.",'sad'),
      ask('She puts a bowl in front of you without asking.',
        ['Tell them about the shrine',n('You tell it badly, and out of order. They are delighted. You have to do all of the voices twice.'),W("That did NOT happen. Do the bit with the teeth again.",'happy')],
        ['Just listen',n('Nobody is saying anything that matters. You had forgotten that it was a sound you could miss.')]),
      ...hy(S,n("Tobin tells Pip the one about the drains. 'And they all lived happily ever after,' he says. He ends all of them like that. Even the drains."),
        X("I live here now, by the way. If anybody asks.",'happy')),
      O("Look at them all. I used to think that I was keeping that lamp for one person.",'happy'),
      n('She trims the wick. The flame dips, and all the shadows in that loud little room lean over together, and come back.'),
      give('stew'),{heal:true},flag('supper'));
  }else if(!f.q_stew_done&&S.quests.stew!==undefined&&has(S,'gourd')>=2){
    body.push(
      O('Oh, now THOSE are gourds. Look at the shoulders on them.','happy'),take('gourd',2),
      {fade:'out'},sfx('fire'),{wait:800},{fade:'in'},
      f.long_night_done?O("I've a card for this, in my own writing. 'Two bowls. He'll say one and a half.' Who will? It made me laugh, and I don't know why.",'sad')
        :O('Same stew as thirty years ago. Same pot. The old keeper used to have two bowls and claim it was one and a half.'),
      O("Take three. One for now, one for later, and one for when you've given up. That last one matters most."),
      give('stew',3),sfx('quest'),flag('q_stew_done'),quest('stew','done'));
  }else if(state(S)===3&&!f.after_odette){
    body.push(
      O("Dumpling! In you come. Sit, sit. Not that table, the corner one's taken.",'happy'),n('She stops, with the cloth in her hand.'),
      O("There. I've done it again. My mouth knows something, and it won't tell the rest of me.",'sad'),
      ...(f.told_odette?[O("Aldric. I've written it on my hand, look. It comes off in the washing up, so I write it on again.",'sad')]:[
        O("Nobody will talk about it. They all go so gentle. It's like being ill.",'sad'),
        ask('The cup is still there, upside down.',
          ['Aldric. You were waiting for him.',flag('told_odette'),O("Aldric. ...Give me your pencil. No, on my hand. I look at my hands all day.",'sad')],
          ['It will keep.',O("That's what I thought. Whatever it was, I seem to have been good at keeping it.")])]),
      O("I'm not unhappy, you know. I want you to hear that from me and not from Mara."),
      O("That boy had an egg this morning. I watched him eat it. And I thought: well, whatever it was I paid, that was cheap.",'happy'),
      give('stew'),flag('after_odette'));
  }else{
    body.push(...idle('odette',S));
    if(f.met_rowan&&!f.q_stew_done&&S.quests.stew===undefined)body.push(
      O("You've a garden, haven't you? I'm two gourds short of a proper stew, and I have been for some time."),
      ask('The pot on the stove looks hopeful.',
        ["I'll grow you some",quest('stew',0),O("There's a love. Mara has the seed. Water them, sleep, and talk to them if you're lonely. I do.",'happy')],
        ["I'm not much of a gardener",O('Nobody is, dumpling. The plants do it. You just stand about with a can.','happy')]));
    body.push(...reminder(S,'stew',O("Two dusk gourds for my pot, when they're ripe. No hurry. Stew's the one thing that likes waiting.")));
  }
  return[...body,menu('odette','Something for the road?')];
},
fenn(S){
  const f=S.flags,st=state(S);
  if(has(S,'bellclapper')&&!f.q_bell_done)return[
    F("That's...",'surprised'),n('He takes it in both hands, as you would a bird.'),
    ...(S.quests.bell===undefined?[F('I was the bell-ringer here. Folk said it was loud, so I took this out of it. Just for a week. That was the week the water came.','sad')]:[]),
    F("Heavier than I remember. Or I'm lighter.",'sad'),
    f.spark_tide?F("Old bell's at rest now. So I'll hang this on the jetty, in a new one. Small one. Loud one.",'happy')
      :F("I'll cast a new bell for the jetty. A small one. A loud one. And the old one can stop trying, poor thing.",'happy'),
    F("And I'll ring it every night, and folk can complain. I'd love it if they'd complain.",'happy'),
    take('bellclapper'),F("Here. Been saving this for a boat. Turns out I don't want to go anywhere."),
    {gold:150},give('greatsalve',2),sfx('quest'),flag('q_bell_done'),quest('bell','done')];
  if(st===3&&!f.after_fenn)return f.q_bell_done?[
    F("They heard it.",'surprised'),F("I saw the cold coming over the water, and I rang, and every door in that village had a hand on its bolt before the lamps went."),
    F("All this time I've been the man who took the tongue out. Now I'm the man who rang it. Same man. It's a funny thing, that.",'happy'),
    F("Somebody shouted at me to pack it in. Mid-bell. I cried like a baby.",'happy'),give('greatsalve'),flag('after_fenn')]:[
    F("I saw it. Coming over the water, plain as plain. And I'd nothing to ring.",'sad'),F("So I shouted. I've not much of a voice. It's mostly for fish.",'sad'),
    F("Second time, Keeper. Second time I've stood out here and watched it go by me. I want that clapper back.",'angry'),flag('after_fenn')];
  const body=st===2&&f.spark_tide?[F("Bell's quiet. Proper quiet, not the other sort. I slept right through. Dreamed about toast.",'happy')]:[...idle('fenn',S)];
  if(f.spark_grove&&!f.q_bell_done){
    if(S.quests.bell===undefined)body.push(
      F('Had a bell, this place. I rang it. Folk said it was too loud, so I took the tongue out of it. One week, I said.'),
      F("That was the week the water came up. Nobody heard the warning. There wasn't one to hear.",'sad'),
      ask('He watches his float, which is not moving.',
        ['What happened to them?',quest('bell',0),F('All got out. Every one. Moved off inland and never blamed me, which is worse.'),F("Clapper's out here somewhere in the mud. If you find it, I'd like to put one thing back.",'sad')],
        ["I'll keep an eye out for it",quest('bell',0),F("That's all fishing is, keeping an eye out. You'll do well.",'happy')]));
    else body.push(F("Clapper's about so long, looks like a sad iron pear. It'll be somewhere in the marsh. Everything ends up here."));
  }
  return body;
},
ilse(S){
  const f=S.flags,k=has(S,'page');
  if(k>=3&&!f.q_pages_done)return[
    I('Three. You have all three. Give me a moment. I have been cross at that gap for thirty years and now I shall miss it.','surprised'),
    take('page',3),n('She lays the pages in the cut journal. They fit so well that the book seems to breathe out.'),
    I("Page one. 'It is not a beast. It is only a place that warm has never been. It eats light as a cold hand closes on a cup.'"),
    I("Page two. 'Light that is taken, it burns through in an hour. But tonight I forgot my lamp down there. By morning it was still lit.'",'surprised'),
    I("'It had not eaten it. It had curled up round it. I think that light which is GIVEN does not run out.'",'surprised'),
    I("Page three. 'One man's lamp lasts it one night. It would want a whole village. I would have to ask. I have never been good at asking.'",'sad'),
    I("'The ember holds on to whoever holds it. I have lost my mother's song. If I lose R.'s face, I will not be able to let go.'",'sad'),
    I('...And a little lamp, with the flame leaning left. Footnote: he needed only to knock on a door. Any door.','sad'),
    ask('She closes the journal and keeps her hand on it.',
      ['Would you have given a lamp?',I('I would have given him every lamp in the building, and then complained about the reading light.','happy')],
      ['We can still do it',I('Yes. I rather think we can. I shall go door to door. I shall be unbearable about it.','happy')]),
    {gold:120},give('tonic',2),sfx('quest'),flag('q_pages_done'),quest('pages','done'),
    I('If you meet whoever wrote this, tell him the village has been asked, and the village said yes. And that he owes me a book.','happy')];
  if(state(S)===3&&!f.after_ilse)return[
    ...(f.night_chapel?[
      I('You stood in my doorway and let me read. Eleven hundred names, in the dark, aloud. I had only ever dusted them.','sad'),
      I('One hears it, aloud. How many of them are the same name, handed down like a good coat.')]:[
      I('Two hundred years of births and weddings, and the register is as white as a plate. They drank it.','sad'),
      I('Do not look like that. There were people behind the other door. One can write a book again. Footnote: I did cry. Footnote: a lot.','sad'),
      I('I am going house to house with a pencil. People know such a great deal. Nobody ever asks them.','happy')]),
    I('And I have begun another book, a thin one, for Odette. Everything that anyone remembers about him.'),
    I('Mara gave me a joke. Fenn gave me a boot size. Rowan gave me one line, and then he had to go and look at a wall.','sad'),
    ask('She turns the thin book round, and offers you the pencil.',
      lit(S)?['Write what the cold lamps showed',n(lit(S)>=3?'You write down the ham. It takes a whole page to do it justice.':'You write: he got up nine times in one night, to check the dark for somebody.'),I('Oh. Oh, that is going in ink.','sad')]
        :['Write: his flames all lean left',I('You noticed that? I have been noticing it for thirty years, all by myself.','surprised')],
      ['Leave it to those who knew him',I('A proper answer. I shall leave you a blank page, however. Footnote: you may know him yet.')]),
    flag('after_ilse')];
  const body=[...idle('ilse',S)];
  if(f.met_rowan&&!f.q_pages_done){
    if(S.quests.pages===undefined)body.push(
      I("I wonder if I might bother you with a crime. Somebody cut three pages from the last keeper's journal."),
      I("Very neatly. They left a note that says 'Sorry', and a tiny drawing of a lamp. Who apologises to a BOOK?"),
      ask('She has clearly been waiting years for someone to ask.',
        ["I'll look for them",quest('pages',0),I("Oh, splendid. He liked hollow trees, wet ruins and other people's libraries. Footnote: a trying man.",'happy')],
        ['Maybe later',I('Of course. It has been thirty years. I shall simply continue to be haunted.')]));
    else body.push(I([
      'No pages yet? Think like a sentimental man with a pen-knife. An old oak. A shrine under water. A library with a king in it.',
      'One page! It says... no. I will not read it out of order. I have principles. Two to go. Please hurry, my principles are weak.',
      'Two pages! I have not slept. One to go. If it is in the citadel library, that is where I would have hidden it myself.'][k],k?'happy':undefined));
  }
  return body;
},
pip(S){
  const f=S.flags;
  if(state(S)===3&&!f.pip_told&&!f.pip_keeps)return[
    n('Pip is sitting with his back against the well. He is not guarding it. He is just sitting there.'),
    P("She came out because of me. I said I'd guard the well, and I did, and she had to come out.",'sad'),
    P("And now she doesn't know who the cup's for. And I DO know. She told me loads of times. That's not fair.",'sad'),
    ...hy(S,n('Tobin sits down next to him, and for once he does not say anything. After a bit, Pip leans.')),
    ask('He winds the end of the scarf round his fist, and unwinds it.',
      ['Tell her. She would want to know.',flag('pip_told'),P("What if she's cross?",'sad'),P("...What if she ISN'T cross? That's worse. Okay. Okay. I'm going to go and do it now, before I'm eight.",'sad')],
      ['Then you can keep it safe for her.',flag('pip_keeps'),P("Like... I could do the table. I know where the cup goes. I know how much out the chair is. It's THIS much.",'surprised'),P("I could do it every night till she remembers. I could do it even if she doesn't.")])];
  const body=[...idle('pip',S)];
  if(f.spark_grove&&!f.pip_asked&&!f.hollow_down)body.push(
    ...hy(S,X("What did the lamp say to the dark?",'happy'),P('WHAT?','happy'),X("Tell you when the sun's up."),P("That's not FAIR. He doesn't know, does he? He hasn't GOT one.",'angry')),
    P("When you get the sun back, will you watch the first one with me? You have to promise. Grown-ups say 'we'll see'."),flag('pip_asked'),
    ask('Four loops of scarf, and one very serious face.',
      ['I promise',flag('promised_pip'),P("YES! I'm going to tell EVERYONE! I'm going to tell the WELL!",'happy')],
      ["I can't promise that",P("Oh. ...That's okay. You said it straight. Nobody says it straight.",'sad'),P("I'll save you a place on the wall anyway. Just in case.")]));
  else if(f.promised_pip&&state(S)===4)body.push(P("You still promised, right? About the first morning? I'm only checking. I check every day.",'sad'));
  return body;
},
aldric(S){
  const f=S.flags;
  if(f.hollow_down)return finale(S);
  if(f.vigil_done&&!f.seen_present)return present(S); // the scene was cut short, for example by closing the page
  if(!f.king_down)return[A('...You should not be down here yet. Shade your lamp, and go home.')];
  const body=pick([
    [A('It is there, at the end of the dark. Listen. It has stopped pretending to be the wind.'),A('I would come with you, but I have been holding this door for thirty years, and my knees have resigned.','sad')],
    [A('Hit it hard, but do not hate it. I tried hating it for a decade. It only made the evenings longer.','sad')],
    [A('Watch for when it goes still. Guard yourself then. It breathes in before it does something dreadful. So did my brother.')]],S);
  return[...body,
    ...(f.told_rowan?[A('There were two lights that I could see from the ridge. One was hers. I never knew whose the other one was. ...Every night?','sad')]:[]),
    ...(!has(S,'locket')||!f.q_pages_done?[A('If you have left anything undone up there, do it first. I left things. I do not recommend it.')]:[]),
    ask('The cold presses in. His lamp makes a very small room.',
      ["I'm ready",A('Then walk straight at it. Light does its best work when it is walking towards something.')],
      ['Take me back up first',A("There is a keepers' stair. It comes out by the village. Rowan will show you the way down again, if you ask him."),arrive('village',10,10)])];
},
young_rowan(S){
  if(!S.flags.met_young_rowan)return[
    YR("Hello! You're not from here. That's a keeper's coat. ...That's my brother's coat. That's my button. I sewed that on. Look how badly.",'surprised'),
    YR("Sorry. It's been a long day. Al's got it into his head that there's something wrong with the evenings."),
    ask('He is twenty, and has just begun a beard. He keeps checking that it is still there.',
      ['What if he is right?',YR("He usually is, that's the annoying part. But he's not slept in three nights. He needs a pie, and somebody to be sensible at him.",'happy')],
      ['Listen to him tonight. Properly.',YR("I will. I mean to. Tomorrow, when he's slept. There's no rush, is there? He's always here.",'happy')]),
    n('He says it so easily. The sun is on his face, and he has not noticed it.'),
    YR("Have some tea before you go! I made it myself!",'happy'),flag('met_young_rowan')];
  return pick([[YR("Al never says anything about my tea. He just drinks it, very steadily, like someone crossing a river.",'happy')],[YR("If you see him, tell him supper's at seven. He'll be late. I'll leave the lamp on.",'happy')]],S);
},
young_aldric(S){
  if(!S.flags.met_young_aldric)return[
    YA("Oh. That's my coat.",'surprised'),n('He looks down at the one he is wearing, and back at yours. Same pocket. Same bad button.'),
    YA("No, don't explain. I've had stranger days than this. I've had stranger TUESDAYS.",'happy'),
    YA("You'd be the next one, then. You're shorter than I pictured.",'happy'),
    ...hy(S,YA("And there's two of you. Good. I never thought of that. Why did I never think of that?",'surprised')),
    n('He has bright eyes and a dreadful cold, and he is counting something under his breath. You realise that it is the light.'),
    YA("I told Odette I'd be back by supper. I always am. She does a thing with crusts.",'happy'),
    YA("An hour and fifty-one minutes, last night. It was an hour and forty in spring. Everybody says, what lovely long evenings.",'sad'),flag('met_young_aldric')];
  return pick([[YA("I'm going to tell him tonight. Properly, this time. I've written it on my cuff so that I can't make it into a joke.",'sad')],[YA("Look at that. Quarter to seven, and you can see every leaf. You'd think people would stop and stare.",'happy')]],S);
},
soot(S){
  const f=S.flags;
  if(!f.cat_found)return trigger('cat',S);
  return pick([
    [C('Mrrp.'),n('Soot sits on your foot. This is, you understand, an honour.')],
    [n(f.hollow_down?'Soot is asleep, properly asleep, with his back to the mountain. You have never seen him do that.':'Soot is staring at the mountain again. He looks like someone waiting for a door to open.')],
    [C('Mew.','angry'),n('He has noticed that you are not carrying any fish.')]],S);
},
};

/* ------------------------------------------------ signs ------------------------------------------------ */
const G={
home_mail:S=>[
  [n('The letter that brought you here, gone soft at the folds. Tobin has read it so often that his thumbprint is on it, in jam.'),
   ...LETTER.map(l=>n(l)),n('It is not signed. There is only a tiny drawn lamp, its flame leaning left.')],
  [n("The letter that brought you here. 'The stove is temperamental but means well.' It is signed with a tiny drawn lamp, its flame leaning left.")],
  [n("From Mara: 'Dear Keeper, you owe me nothing. Kindly keep it that way, or don't. Regards, M.' She has enclosed a biscuit."),n('The biscuit is excellent.')],
  [n('No stamp. No name. The paper smells of ash.'),n("'It heard three lights in one pocket. That was my doing, not yours. I sent all the armour that I had. I hope it was enough.'"),n("'Shade your lamp on the stairs. I am sorry about the stove.' A tiny drawn lamp, its flame leaning left.")],
  [n("From Rowan, in a hand that shakes: 'If you see him before I do, say that I was wrong. It is only three words. I have been practising.'")],
  [n("A drawing from Pip. It is a square sun. Underneath he has written: 'OR ROUND. I DONT MIND.'")]][S.flags.king_down&&!S.flags.told_rowan&&!S.flags.hollow_down?1:state(S)],
garden_help:S=>[
  n("A slate in tidy handwriting. 'HOW TO GARDEN WITHOUT A SUN.'"),
  n("'One: break the soil. Two: put a seed in it. Three: water it. Four: go to bed. Do three and four again until there is dinner.'"),
  n("'Emberroot takes 2 days. Gourds and moonberries take 3. Sell what you can bear to part with at Mara's.'"),
  state(S)>=4?n('You know this handwriting now. You have known it since the letter.'):n("'Do not be discouraged. Things want to grow. I have found this to be the case even here.'")],
village_board:S=>[
  [n("HOLLOWMERE NOTICES. 'Welcome, new keeper! Bake sale cancelled. We ate it.'"),n("'Elder Rowan is at home. Elder Rowan is always at home.'")],
  [n("'MISSING: one cat. Black. Do not approach. He will approach you.' 'FOUND: a different cat.' 'UPDATE: it was a fern.'"),n("'Whoever keeps leaving wood on my step: thank you. - Everyone, apparently.'")],
  [n("'The marsh bridge is on the list! - Bram.' Below, in other hands: 'It has been on the list since the list.'"),n("'The Keepers have a SPARK. Pip will tell you.' 'WASHING UP ROTA: Tobin. Tobin. Tobin. Tobin (his own fault).'")],
  [n("'EVERYONE ACCOUNTED FOR. I counted twice. - Wren.'"),n("'If Odette asks: his name is Aldric, and yes, he was nice. - Everybody.'"),n("'Collection for the Keeper: 3 scarves, 1 pie, 11 opinions.'")],
  [n("'If the ground hums, hum back. - Pip.' Somebody has added: 'I tried it. It does help.'"),n("'Tonight's meeting: what to do if there is a tomorrow.'")],
  [n("The board has been wiped clean. One notice, in large letters: 'STAY UP LATE.'")]][state(S)],
woods_warn:S=>state(S)>=2?[n("'WHISPERWOOD.' Somebody has crossed out 'BEWARE' and written 'be nice'.")]
  :[n("'WHISPERWOOD. Beware of slimes, wolves, brambles and mushrooms that stand up.'"),n("'If lost, stay calm. If found, also stay calm.'")],
woods_locked:S=>[n('The path south slides off into the trees. It would be polite, and possibly wise, to see Elder Rowan first.'),n('His house is here in the village.')],
marsh_locked:S=>[n("The marsh bridge is mostly gaps. 'BACK SOON - BRAM', says a very old sign."),
  S.flags.spark_grove?n('Bram might take a hint, now that you have a Spark to show him. Try the smithy.')
    :n('Nothing to be done about it for now. The Grove comes first, south through Whisperwood.')],
marsh_warn:S=>S.flags.spark_tide?[n("'DANGER: DEEP WATER.' It is only up to your knees now. A small fish regards you.")]
  :[n("'DANGER: DEEP WATER. If you hear the bell, go home. If you do NOT hear the bell, but feel it, go home faster.'")],
mine_locked:S=>S.flags.spark_grove?[n("The mine door is locked. Scratched beside the keyhole: 'ASK AT THE INN. BRING A FULL PURSE.'"),n('Odette or Bram will know about the key.')]
  :[n('The mine door is locked, and faintly warm. Nobody in the village would hand you a key until you had proved yourself in the Grove.')],
pass_sign:S=>[n("'NORTH: FROSTPEAK. WEATHER: YES.'"),...(state(S)>=3?[n("'LAMPHOUSE.' That arm of the sign was nailed over with a board. Somebody has just pulled out the nails.")]:[]),n(state(S)>=3?"Under it, in fresh chalk and a tidy hand: 'Mind the ice, Keeper.'":'The mine is close by. Beyond it the road climbs into snow. Nobody has cleared it in thirty years. Except that somebody has.')],
citadel_locked:S=>[n('The gate has no handle, no keyhole and no bell. There are three round hollows in it, each the size of a Spark.'),
  n(S.flags.dream_done?'The Sparks tug in your pocket. Elder Rowan, in the village, will know what to do with them.':sparks(S)?'The Sparks tug in your pocket. But something is unfinished, down in the valley. Go home first.':'It wants three Sparks: Grove, Deep and Tide.')],
citadel_plaque:S=>[n("'NO LIGHTS BEYOND THIS POINT. This is not a threat.'"),n("Smaller, scratched underneath: 'Please.'")],
hall_plaque:S=>[n("'STANDING ORDERS. Walk softly. Shade all lamps. Keep the curtains drawn. Face the INNER door.'"),n('You look again at the empty armour along the walls. None of it was ever facing the way you came in.')],
lib_book1:S=>[n("'A Survey of Dusk.' A record of how long each evening lasted, kept for two hundred years."),n("An hour. Then two. The last keeper adds: 'It is not the night coming sooner. It is something down there taking its share.'"),
  n("'If it is not stopped it will take the sun itself. Unless somebody were to hide the sun first.'")],
lib_book2:S=>[n("The king's household accounts. 'Candles: none. Curtains: all of them. Visitors: none, thank goodness. Visitors: none.'"),n("'Two lights from the ridge tonight. The inn, corner window. One other, cannot think whose. Did not go down. Did not go down.'"),n("The last entry is new. 'One light.'")],
lib_book3:S=>[n("A sheaf of letters, all started, all crossed out. 'Dear Sir or Madam.' 'Dear Whoever.' 'Dear Keeper.'"),n("'House included. The roof is sound. The stove is temperamental but means well...'"),
  n(state(S)>=4?'He must have written it eleven times. He was so afraid that nobody would come.':'You have read that sentence before. You have it at home, gone soft at the folds.')],
shrine_grove:S=>S.flags.spark_grove?[n('The shrine is empty, and new shoots are coming up all round it. One of them has a rosebud.')]
  :[n("'GROVE. What is planted is a promise.' Under the moss, somebody has carved a tiny lamp.")],
shrine_deep:S=>S.flags.spark_deep?[n('The stone is cooling. For the first time in years, it is only a stone.')]
  :[n("'DEEP. What is buried is not lost.' Under the soot, somebody has carved a tiny lamp.")],
shrine_tide:S=>S.flags.spark_tide?[n('Clear water, and the shrine reflected in it. Both of them look rested.')]
  :[n("'TIDE. What goes out comes home.' Under the weed, somebody has carved a tiny lamp.")],
grave:S=>state(S)>=4?[n('KEEPER. BROTHER. HE LEFT A LAMP ON.'),n('There is nothing under this stone. You find that you are smiling at it.')]
  :[n("The name has been rubbed away, by weather, or by a thumb. 'KEEPER. BROTHER. HE LEFT A LAMP ON.'"),n('There are fresh flowers. There is also, for some reason, a cup of very bad tea.')],
oak_note:S=>[n("Carved inside the oak, at the height of a small boy: 'FORT. R + A. No Grown-Ups. No Dark Allowed.'"),n('Next to it, a lamp. Its flame leans a little to the left.')],
lamphouse_locked:S=>[n('A small stone house, set back from the road. The door is locked, and the lock has been oiled. Nobody has used it. Somebody has just looked after it.'),n('Over the lintel is a carved lamp, its flame leaning left.')],
lamphouse_table:S=>[n("A table laid for two. A list is pinned to it, in two different hands. 'A: LAMPS. R: LOG BOOK. A: SUPPER. R: TEA.'"),
  n("Next to TEA, the first hand has added a very small, very careful: 'thank you'."),n('One of the chairs has been mended four times. The other is pushed back, as if somebody had just stood up.')],
lamphouse_height:S=>[n("Notches up the door frame, in two columns. 'A, 10. R, 6.' 'A, 13. R, 9.' 'R, 16. CHEATING. (SHOES.)'"),
  n("Beside them is a third column, with only one mark in it. It is much newer, and it smells of ash. 'Next one. About here?'"),
  n('It is a good three inches over your head.'),
  ...(S.flags.marked_door?[n('Your own mark is there underneath it. You check. You have not grown.')]:[ask('There is a pencil stub on the ledge.',
    ['Make your own mark',flag('marked_door'),n("You stand up very straight, and you do not cheat. 'Actual height,' you write beside it."),...hy(S,X("Now me. No, hold it LEVEL. You're squashing my hair."),n('Two new marks, very close together. It looks less like a record, now, and more like a crowd.'))],
    ['Leave it as it is',n('It is their door. You put the pencil back where he left it.')])])],
lamphouse_bed:S=>[n('Two small beds, much too short for anyone now. The window between them does not shut. You try it. It has never shut.'),
  n('The draught comes in from the right. Any flame that you stood on that sill would lean over to the left.'),
  n('Above it there are four screw holes, in a square, where a lamp bracket used to be.')],
...Object.fromEntries([1,2,3,4,5,6].map(i=>['mem_lamp_'+i,S=>memLamp(i,S)])),
...Object.fromEntries(['vigil_lamp','vigil_table','vigil_bed','vigil_shelf'].map(k=>[k,S=>[n(VSIGN[k](S)[Math.max(0,NIGHTS.indexOf(S.vigil?S.vigil.night:1))])]])),
bed:S=>[n('Your bed. The quilt has been patched by somebody who was thinking about something else.')],
};

/* ------------------------------------------------ memory lamps ------------------------------------------------ */
const PLACES=[
  'A cold iron brazier, half swallowed by ferns. A tiny lamp is scratched on the rim, its flame leaning left.',
  'A cold brazier, up to its ankles in the reeds. Someone has wedged it level with a flat stone. A tiny lamp is scratched on the rim.',
  'A cold brazier stands by the road, out of the wind, just where a tired person would stop. A tiny lamp is scratched on the rim.',
  'A cold brazier, at exactly the turn of the tunnel where your nerve was going to go. A tiny lamp is scratched on the rim.',
  'A cold brazier. The snow has been dug away from it, over and over, by somebody with a shovel and no company.',
  'A cold brazier among the shelves. The wick has never been lit. The floor in front of it is worn pale by somebody pacing.'];
const GIFTS=[give('salve',2),give('tonic'),{gold:60},give('greatsalve'),give('tonic',2),give('greatsalve',2)];
// Told in order of discovery, so memory k plays at the k-th lamp lit, wherever it stands.
const MEMORIES=[
  [n('Two small beds, and a window that will not shut. A boy of six is awake, and is being very brave about it, out loud.'),
   n("'There's nothing in the dark,' says his big brother. 'I've checked. It's only the room with its eyes shut.' 'Check again.'"),
   n('He gets up and checks. He gets up eight more times. The ninth time, he stands a lamp on the sill. The draught pushes its flame over to the left.'),
   n("'If you wake up and it's lit, I'm here. That's the rule.' 'What if it goes out?' 'Then I've gone for more oil. Go to sleep, Ro.'")],
  [n('The woods, at dusk. The small one is eight, and has run away from home over a quarrel about a spoon. He has brought the spoon.'),
   n('He is extremely lost. He has decided to sit down and be lost properly.'),
   n('Then, a long way off, a light goes up in a tree. Then another, nearer. Every lamp in the house, and several that belong to the neighbours.'),
   n("'New rule,' says his brother, at the end of them. 'Whoever's home first leaves a lamp on for the other one. No matter who started it.'"),
   n("'YOU started it.' 'No matter who,' says his brother, 'started it.' He picks him up. He does not mention the spoon.")],
  [n('The house is very quiet. There is a third cup on the shelf, which nobody uses, and nobody moves.'),
   n('It is nine days since they buried her. In nine days the small one has not said one word.'),
   n("The big one lights the lamps, because somebody has to. He sings her song. 'Wick and oil and window sill, home's the light upon the hill...'"),
   n("'Go as far as far can be. I'll leave a HAM, you come to me.' Silence. He sings it again, perfectly serious. A ham."),
   n("'It's LAMP,' says a small, furious voice. 'It was never HAM. Why would it be HAM?'"),
   n("'Is it?' says his brother, and turns away, and trims a wick for rather a long time. 'I always get that wrong. You'd better keep telling me.'")],
  [n("One keeper's coat, and it is miles too big. 'You'll grow into it,' says the small one, who is sixteen, and taller, if you count the hair."),
   n('It has one good pocket. By the end of the week there are in it: some string, a candle stub, a spare button, and two apples.'),
   n('They share the round. One goes up the valley, lighting. One comes down it, snuffing. They meet in the middle and swap an apple.'),
   n("One evening the older one is late. He is standing in the road, looking at the sky. 'It was longer tonight,' he says. 'The dusk.'"),
   n("'You write everything down,' says his brother, fondly. 'It'll be in the book tomorrow. Eat your apple.'")],
  [n('Midsummer. He comes in at the kitchen door with frost in his eyebrows. His lamp holds oil for six hours. He has been gone for one. It is dry.'),
   n("'There's something under the mountain, Ro.' And his brother looks at him, for a long, kind, worried moment."),
   n('He watches it happen. The kindness goes up between them like a wall, one careful brick at a time.'),
   n("So he laughs. 'Joking,' he says. 'I fell in the stream.' 'You IDIOT,' says his brother, so glad, and puts a blanket round him, and makes tea."),
   n('It is the worst tea in the world. He drinks all of it. It is three weeks before he tries to say it again.')],
  [n('No kitchen, this time. A cold hall. A man with a ring of bent iron on his head is talking to a lamp.'),
   n("'It takes whatever I carry,' he tells it. 'It had our street on Tuesday. So I'm not going to carry the good ones. I'll leave them about the place.'"),
   n("'In the spots where Ro used to get scared. He'll come up after me, once he's finished being angry. He'll want a light.'"),
   n('He waits. You can tell how long by the candle ends. They go from a few, to a heap, to a drift against the wall.'),
   n("'Well,' he says at last, quite kindly. 'Whoever you are, then. If you're not him. You came all that way in the dark.'"),
   n("'Tell him that it was left on.'")]];
function memLamp(i,S){
  if(S.flags['mem_'+i])return[n('The lamp is burning, steady and small. Its flame leans to the left. You find you have been standing here for some time.')];
  const k=lit(S);
  return[n(PLACES[i-1]),
    ask(k?'You know what this is, now.':'It looks as if it has been waiting for something.',
      ['Light it',sfx('fire'),
        n(k?'You tip your lantern to it. It catches at once. The dark moves back a step, and there is a kitchen in it, or a wood, or a year.':'You tip your lantern to it. It catches at once, like somebody sitting up. And for a moment you are not where you were.'),
        ...MEMORIES[k],flag('mem_'+i),GIFTS[k],quest('lamps',k<5?k:'done'),
        ...(k===0?[n("There is something tucked under the bowl. It is wrapped in a page from a log book, and marked: 'In case you're hungry, or hurt. A.'")]:[]),
        ...(k===0?hy(S,X("Did you... was there a window? Good. I thought it was just me.")):k===2?hy(S,X("A ham."),X("Give me a minute.",'sad')):k===4?hy(S,X("If I ever say 'joking' like that, don't believe me.",'sad')):[]),
        ...(k===5?[n('All six are lit. You have the whole of it now: one small boy, one big one, and a rule.'),...hy(S,X("We're telling him. Whatever else happens up there, we are telling him it was left on."))]:[])],
      ['Leave it for now'])];
}

/* ------------------------------------------------ the end of the king's fight ------------------------------------------------ */
// Shot by shot. The king lies at (12,8) until the flag king_down; the player stands at about (12,16), and is thrown to (12,21).
const go=(who,x,y,ms,o)=>({move:{who,x,y,ms,...o}});
const tobinDies=S=>[
  {bars:true,beat:'crown'},{cam:{x:12,y:9}},{shake:500},
  n('The crown comes off, and rolls, and lies down. It is only a lamp bracket.'),
  n('The ash slides off his shoulders. Underneath there is a long coat with one good pocket. It fits him now. It took a while.'),
  {cam:null},go('friend',12,14,700,{dir:'down'}),
  X("Did we... {me}. {me}! We DID it! That's it! That's the whole KING!",'happy'),
  go('friend',11,14,220),go('friend',13,14,320),go('friend',12,14,220,{dir:'down'}),
  n('He does a sort of dance. It is mostly elbows. His scarf comes undone, and he gets one foot caught in it.'),
  X("Right. Breakfast. I've had it planned since the bridge. LOOK.",'happy'),
  n('He goes through his pockets. A flat stone. A better one. Some string. And then, wrapped up in a sock: two eggs.'),
  X("Odette gave me them. I've carried them up an entire MOUNTAIN. First sunrise. Fried. With the crispy bits.",'happy'),
  n('Not one crack. You cannot think how. You can very nearly smell the butter.'),
  ask('He puts them back, as carefully as anything. Then he holds up his hand, for you to hit.',
    ['Hit it'],["I've had your eggs",X("You've had them ONCE.",'angry')]),
  sfx('parry'),{burst:{x:12,y:14,c:'#ffd35a',n:14}},
  n('And you hit it. You actually hit it. It makes a noise like a plank. You both stand there, and look at your hands.'),
  X("We GOT it! Did you HEAR that? Do it again!",'happy'),
  {cam:{x:12,y:9}},
  A('Please. Both of you. Get off the middle of the floor.','surprised'),
  {cam:null},
  X("It's all right! We've finished! We're not going to hit you any more. Do you want an egg?",'happy'),
  {cam:{x:12,y:9}},
  A('It was leaning on me. And I have just lain down.','sad'),
  {music:'none'},{wait:1500},
  {cam:{x:10,y:7}},{wait:400},sfx('snuff'),{gloom:.25,ms:500},{burst:{x:10,y:6,c:'#8a8590',n:8}},{wait:900},
  n('One of the braziers by the throne goes out.'),
  {cam:{x:14,y:7}},{wait:350},sfx('snuff'),{gloom:.38,ms:400},{burst:{x:14,y:6,c:'#8a8590',n:8}},{wait:700},
  {cam:{x:9,y:13}},sfx('snuff'),{gloom:.5,ms:300},{wait:450},{cam:{x:15,y:13}},sfx('snuff'),{gloom:.62,ms:300},{wait:700},
  n('They are going out in order. They are coming down the hall, towards you.'),
  {cam:null},go('friend',12,15,350,{dir:'up'}),
  X("...{me}. Hold my sleeve.",'surprised'),
  {cam:{x:12,y:11},beat:'split'},sfx('crack'),{shake:500},{burst:{x:12,y:11,c:'#5a5560',n:18}},{wait:800},sfx('crack'),{shake:900},{burst:{x:12,y:12,c:'#2a2630',n:26}},{wait:300},
  n('The middle of the floor lifts, like a lid.'),
  sfx('roar'),{shake:1400},{gloom:.72,ms:700,beat:'rise'},{wait:900},
  n('Everything that he has been holding down for thirty years comes up from under it, all at once, and makes no sound at all.'),
  {cam:null},
  n('It does not hate you. It has seen a light. Three Sparks and a lantern, and you are the one who is carrying them.'),
  n('You ought to move. You tell your legs. Nothing happens.'),
  sfx('heart'),{wait:600},sfx('heart'),{wait:500},
  n('Tobin looks. He promised you that he would, and he does. He looks at it. Then he looks at you.'),
  {wait:700},
  go('friend',12,16,140,{dir:'down'}),X("{me}, MOVE!",'angry'),
  {flash:'#ffe5b2',beat:'impact'},{...go('hero',12,21,420,{dir:'up',slide:true}),go:true},{shake:1000},{wait:240},
  sfx('surge'),{flash:'#000000'},{gloom:.94,ms:120},{burst:{x:12,y:16,c:'#ffb454',n:30}},go('friend',13,11,520,{dir:'down',slide:true}),
  {pose:'fallen',who:'friend',beat:'fall'},{pose:'kneel',who:'hero'},{lamp:.6,ms:300},{wait:500},sfx('crack'),{shake:600},{wait:2200},
  {gloom:.8,ms:1600},{wait:1400},
  n('It has gone past. It has gone back down, with its mouth full. Bits of the floor go after it. You can hear them, for a long time, not landing.'),
  n('Something hit you in the side, hard, with both hands. It was Tobin.'),
  {drain:15000},
  {cam:{x:13,y:12}},{wait:900},
  X("I'm FINE!",'hurt'),
  n('He is right over by the throne, on his side. His scarf has come all the way off. He sounds just the same as he always does.'),
  {cam:null},{pose:null,who:'hero'},{bars:false},sfx('crack'),{shake:400},
  {reach:{x:12,y:16,slow:.2,text:'Walk north to Tobin.'}},
  X("I LOOKED! Did you see me? I looked FIRST! I want it written down!",'hurt'),
  {shake:500},sfx('crack'),{burst:{x:12,y:14,c:'#5a5560',n:16}},{lamp:.45,ms:1200},
  {reach:{x:10,y:13,slow:.14,text:'Go left around the hole, then up.'}},
  X("No rush. Take your time. Mind the edge.",'hurt'),{wait:800},sfx('heart'),{wait:900},{lamp:.32,ms:1200},
  X("...{me}? Could you rush a bit?",'hurt'),
  {reach:{x:12,y:11,slow:.1,text:'Go up, then right to Tobin.'}},
  {bars:true},{cam:{x:13,y:11}},go('hero',12,11,350,{dir:'right'}),{pose:'hold',who:'hero'},{wait:1000},
  {music:'tobin_gone'},
  n('You get his head on to your knees. He is as cold as a doorstep. You wrap the scarf round him. You wrap it round again.'),
  X('There you are.','happy'),
  ask('He has soot on the end of his nose. He is trying to see it.',
    ['You said you would look first',X("I DID look. It was coming right at you. What was I meant to do, look SLOWER?",'hurt')],
    ["Don't talk",X("You've been telling me that since we were six. It's never worked yet.",'happy')],
    ["I've got you",X("I know. I can tell that it's you. You've got really bony knees.",'happy')]),
  n('His hand is going through his pocket. He cannot make it do what he wants.'),
  X("Are the eggs all right?",'hurt'),
  n('You look. They are both all right. You show him. You hold one up to what is left of the light, and there is not a mark on it.'),
  X("HA,",'happy'),n('says Tobin, very quietly.'),
  sfx('heart'),{wait:1300},
  n('He feels about for the end of your sleeve, and gets hold of it.'),
  X("It's so that YOU'RE not scared.",'happy'),
  {wait:1100},{lamp:.24,ms:900},
  X("...I am, though. I'm a bit scared, {me}. I thought that I'd be better at it.",'cry'),
  ask('He is looking at you, and not at anything else.',
    ['So am I',X("Oh, good. No. Not good. You know what I mean.",'cry')],
    ["It's only the dark",X("I know. It's only where they keep the furniture.",'cry')],
    ["I'm right here",X("You are, aren't you? You always are. It's a good thing about you.",'cry')]),
  sfx('heart'),{wait:1700},
  X("The seeds want water on Thursday. I told them that it'd be Thursday.",'hurt'),
  X("And you've got to wake me up for it. The sun. You promised. You've got to properly shake me.",'hurt'),
  ask('It is hard to hear him, now. You have to put your head right down.',
    ['I promise',n('You say it at once. He nods, as if that were one thing off the list.')],
    ['Wake up now, then',X("It's not even morning,",'happy'),n('he says.')],
    ['Tobin, please',X("I know. I know. I'm trying.",'cry')]),
  sfx('heart'),{wait:2300},
  X('Tell Posy and Arlo I love them.','cry'),
  {wait:2600},sfx('heart'),{wait:1500},
  n('Also Gladys is on her side, next to his hand. There is only a blue bead of flame left. He is looking at it.'),
  {keep:{text:'Hold E to keep his lantern lit.',ms:9000}},
  sfx('snuff'),{wait:6000},
  ask('',['Stand up']),
  {pose:null,who:'hero'},{wait:2400},{gloom:1,ms:1600},{wait:2200},
  flag('tobin_gone'),flag('king_down'),{cam:null},{bars:false},{music:'village'},quest('main',8),
  n('And so the Ashen King was beaten, and the light came home to Hollowmere, and they all lived happily ever after!'),
  {vigil:'start'}];

/* ------------------------------------------------ the Vigil: thirty years as Aldric ------------------------------------------------ */
// The five good things he carries. line is spoken when one is burned; answer is what he shouts if he still has it in the last fight.
const memories={
  song:{name:'The lamp song',kind:'still',line:'There was a wrong word in it, on purpose, and somebody small who always put me right.',answer:"'I'll leave a HAM!' Aldric bellows, out of the dark behind you. The Hollow stops. It has to think about that."},
  bowls:{name:'Two bowls',kind:'heal',line:"She laughed every single time, and I can't think what it was that I said.",answer:"'Back by supper!' shouts Aldric. 'All of us! I PROMISED somebody!'"},
  snow:{name:'The day it snowed',kind:'ward',line:'I said that I was too hot, so that he would take the coat.',answer:"A coat comes down round your shoulders, still warm. 'Take it,' says Aldric. 'I'm too hot.'"},
  window:{name:'The lamp on the sill',kind:'burst',line:"If it's lit, I'm here: that was the rule, and I am not there.",answer:"Aldric stands his lamp on the ground behind you. 'If it's lit,' he says, 'I'm here.'"},
  name:{name:'My name',kind:'blaze',line:'It was two notes, high and then low, called up the stairs when supper was ready.',answer:"'ALDRIC!' he roars. 'That's MINE! You never had that one! ALDRIC!'"}};
const IDS=Object.keys(memories),NIGHTS=[1,40,1200,5000,10957];
// Works both during the Vigil and afterwards.
const kept=(S,id)=>S.vigil?S.vigil.left.includes(id):!!S.flags['kept_'+id];
const lost=S=>IDS.filter(id=>!kept(S,id));
// The engine blanks these as plain substrings, so no short forms ('Al', 'Ro') here or in the Vigil's text.
const WORDS={song:['song','HAM'],bowls:['Odette','supper'],snow:['snowed','snow'],window:['window'],name:['Aldric']};
const forgotten=S=>S.vigil?[...lost(S).flatMap(id=>WORDS[id]),...(S.flags.vigil_alone?['Rowan','brother']:[])]:[];
const ME=night=>mk(night>=5000?'aldric':'young_aldric');
// He says the same list every night. The gaps do the rest.
const list=V=>[V('The list, then. My name is Aldric. My brother is Rowan, and he has the ears.'),
  V("There's the window that does not shut. There's Odette, and two bowls, and saying that it was one and a half."),
  V("There's the day it snowed, and being too hot. And in the song, it is not HAM.")];
const fingers=S=>{const k=lost(S).length;return k===0?n('Five things. One for every finger. You shut your hand on them, and it stays warm for nearly a minute.')
  :k===5?n('You hold up your hand, to count them on. There is nothing to count. You look at your fingers for a while. They are perfectly good fingers.')
  :n('You count them off on your fingers. You get to the end, and there '+(k===1?'is one finger':'are '+k+' fingers')+' left over. You count again.');};
const wake=(S,night)=>{const V=ME(night);return{
1:[n('It is very dark, and very quiet, and you are twenty-four years old.'),
  n('There is gold light between the fingers of your left hand. You took the sun out of the sky about an hour ago. You feel a bit sick about it.'),
  V("Right. Right, then. It starves, and I go home. A week, I should think. Ten days.",'happy'),
  V("I did say that I'd be back by supper.",'sad'),
  S.coop?n('Somebody is sitting on the end of the bedroll, swinging his feet. He is not there, of course. You have made him up, for the company.')
    :n('You did not bring a hat, or a chair, or anybody. You asked him. He said, "What?"'),
  ...co(S,YR('You forgot a hat.'),V("You're not real, Rowan. I made you up."),YR('I know. You still forgot a hat.','happy')),
  V('What have I got, then. Let me see. My name is Aldric. My brother is Rowan, and he has the ears.'),
  V("I've got the window that does not shut. I've got Odette, and two bowls, and saying that it was one and a half.",'happy'),
  V("I've got the day it snowed, and I gave him my coat, and said I was too hot. And I've got the song. It is not HAM.",'happy'),
  V('Well, that is plenty. People have gone up mountains with a good deal less.','happy')],
40:[n('It has not starved.'),
  n('You understand it a bit better now. It is not wicked. It only leans. And if you ever stop leaning back, it will be in the valley before breakfast.'),
  ...list(V),fingers(S),
  n('You climbed as far as the ridge today. There are two lights, down there. You did not go down. Wherever you go, it comes along behind.'),
  ...(S.coop?[YR('You could write to me.'),V("And you'd come."),YR("Of course I'd come."),V("Yes. That's why I'm not going to.",'sad')]
    :[n('You have written to him four times. If he had a letter, he would come. You have been using them to light the lamp.')])],
1200:[n('You have found some armour, upstairs. You have brought it down, and stood it round the walls, for the company.'),
  n('It rattled. So you have been buying curtain cloth, and sewing it inside. You leave the money under a stone at the pass. It is always exact.'),
  n('You wear the lamp bracket on your head these days. There is a hole in your pocket, and you did not want to lose it. You bent it into a ring.'),
  n("A boy with a goat saw you on the ridge in it. He ran all the way home. He was shouting something. It sounded like 'king'."),
  V('KING! In this coat!','happy'),n('You laugh until you notice that it is only you.'),
  ...co(S,YR("It's a bit much, Your Majesty."),V("Don't. ...No, do. Do it again.",'happy')),
  V('My name is Aldric. My brother is Rowan, and he has the ears.'),fingers(S)],
5000:[n('It is some time before you get up. You lie there, listening for somebody to tell you that it is your turn to do the lamps.'),
  n('They have put up a stone for you, by the village wall. You went down once, in the dark, to see. A quarter of an hour. You read it with your fingers.'),
  n('Somebody had left a cup of tea on it. It was stone cold. It was the worst tea in the world.'),
  n('You drank all of it.'),
  ...co(S,YR("You've got old, Aldric."),V("You haven't.",'sad')),
  n('The list is cut into the wall now. Paper does not keep. You run your thumb along it.'),
  ...list(V),lost(S).length?n('Some of it you have to take on trust. It is your own writing. You do not think that you would lie to you.'):fingers(S)],
10957:[n('Thirty years. You did the sum on the wall. Then you did the other sum: how many more of them you have got in you. It is not quite one year.'),
  V('Somebody else, then. Somebody will have to come. And they will have to be able to get past me.','sad'),
  V('If they can not get past me, they are only its supper. I will not send it any more of those.','sad'),
  ...list(V),fingers(S),
  ...co(S,YR('You ought to tell me. The real one.'),V("He'd come."),YR("I'd come tonight. I'd come in my slippers."),V('There is only the one coat, Rowan.','sad'))]}[night];};
// what the Hollow says about a memory that it has eaten
const ATE={song:'i have a tune now. it goes round and round.',bowls:'i have a lady now. she is laughing. what is funny.',snow:'i have some cold now that is not cold. it is white. it is good.',
  window:'i have a little light now. it leans.',name:'i have a word now. it is somebody. is it you.'};
const GONE={song:'You start to hum, to cheer yourself up. You get three notes in, and there is a stair missing.',
  bowls:'You are hungry. Being hungry used to make you think of somebody. Now it is only being hungry.',
  snow:'You pull your coat round you. It is just a coat.',
  window:'The lamp flame leans to the left. You turn the lamp round, and it still leans. It annoys you. You could not say why.',
  name:"You write it up in the log book. 'Held,' you write. And then, 'by'. And then you put the pencil down."};
const TIP=n('You have a staff, and your two feet. And if it comes to it, you have those five good things. They burn very bright. They only burn once.');
function vigilEdge(S){
  const night=S.vigil.night,V=ME(night),had=[...S.vigil.left],eaten=lost(S);
  const say=eaten.length?H(ATE[eaten[(NIGHTS.indexOf(night)+1)%eaten.length]]):null;
  const before={
  1:[n('Out past the lamplight, something shuffles. It is about the size of a cat. It has two eyes, and has clearly never needed them before.'),
    H('warm?'),V('No! Shoo! ...Sorry. No.','surprised'),TIP],
  40:[H('you again.'),V('Me again.'),...(say?[say,V('That was mine.','sad'),H('yes. thank you.')]:[H('what are those in your hand. one of them smells of soup.'),V('Hands off.'),H('what is hands.')])],
  1200:[H('you are late. i waited.'),V('I was busy being a king.'),H('what is king.'),V("It's somebody who sits all by himself in the dark, and everybody's cross with him."),
    H('am i king.','surprised'),V("...No. You're company.",'sad'),...(say?[say]:[H('you never give me the good ones.'),V('No.')])],
  5000:[H('i know what it is called. the soup thing. you lost it the first night. do you want it back.'),V('Is it a good word?'),H('it is my favourite.'),V('Then you hang on to it.','happy'),
    n('It fills the whole of the dark, now. It is being as gentle as it can. That does not help.')],
  10957:[H('i am sorry. i am so hungry.','sad'),n('It leans. You have never felt it lean like this. You say the list, fast, out loud, the way you would grab for a rail.'),
    V('My name is Aldric. My brother is Rowan. My brother is...','surprised'),
    n('You can see the chair. You can see the tea. You can see a hand, putting down a cup. You look up, to see who it is.'),
    ...(S.coop?[YR("Aldric? You've gone a funny colour."),n('He is standing next to you, where he has stood every night for thirty years. He is just about to say something about hats.'),
      YR("Aldric. What's my name?",'sad'),V('It is...','sad')]:[]),
    {shake:700},sfx('surge'),{wait:700},flag('vigil_alone'),
    ...(S.coop?[n('There is nobody standing next to you. You wonder why you had left room.')]:[n('There is a chair. There is some tea.')]),
    V('There was something about him. Something... stuck out. I had it this morning. I had it THIS MORNING.','sad'),
    n('The dark is still coming. You get your staff up. You have forgotten what it is that you are cross about.')]}[night];
  // win is read when the fight ends, so it can see what was burned: do not copy or serialise this step.
  return[...before,{battle:'small_hollow',get win(){
    const gone=had.filter(id=>!kept(S,id)),next=NIGHTS[NIGHTS.indexOf(night)+1];
    return[...(gone.length?[n('Morning. Where it was, there is a clean square, as there is on a wall when a picture has been taken down.'),...gone.slice(0,2).map(id=>n(GONE[id]))]:[n('Morning. There is no way to tell, down here. You decide that it is morning, quite firmly, and it is.')]),
      ...after(S,night,V),...(next?[{night:next},...wake(S,next)]:[])];
  }}];
}
const after=(S,night,V)=>({
1:[V('There. That is one.','happy'),
  n("You sit down to an apple and the log book. And you can not think of the word for the thing that you eat soup with."),
  n('About so long. Round at the end. Somebody ran away from home with one, once, and you carried him back, and did not mention it.'),
  V("It's only a little word. I shan't miss it.",'sad')],
40:[H('goodnight.'),n('It says it from a long way down. You have said it back before you have thought.')],
1200:[n('You are so tired that you leave your lamp behind, out at the edge. In the morning it is still lit. The thing is curled up all round it, asleep.'),
  V('...Huh.','surprised'),n('You mean to think about that. You write it down, so that you will.')],
5000:[n('You try to open your left hand, to see if the sun is still in there. It does not open. It has not opened for a while.'),V("It's all right. I wasn't using it.",'sad')],
10957:writeLetter(S,V)})[night];
function writeLetter(S,V){return[
  n('You sit down at the table. You have one sheet of paper, an inch of pencil, and whatever words are left.'),
  V("'Dear...' Dear who? 'To whoever is nearest.' There. Now just say what it is."),
  ask("'Keeper wanted,' you write. 'Small valley, long...'",
    ["'...night.'",n("It is quite true. Nobody would ever come. You cross it out, and put 'evening'.")],
    ["'...evening.'",n('It sounds rather nice, put like that. You feel like a man selling a horse.')]),
  n("'House included. The roof is sound.' You do remember a roof."),
  n('And there was something else about that house. In the kitchen. Something that got cross, and steamed, and was only ever trying to look after you.'),
  ask('What was it?',
    ['Somebody.',n('You can very nearly... There was a cup, put down. There was a hand on it. You wait for a long time. No. It must have been the stove.')],
    ['The stove.',n('That must be it. You do not know anybody. You are so nearly sure that it was the stove.')]),
  n("'The stove is temperamental,' you write. And then, because it seems very important to be fair: 'but means well.'"),
  n(kept(S,'bowls')?"'Go to the inn,' you write. 'Say that it was one and a half.' You cross it out, hard. That one is yours.":"You write, 'Meals'. There was something about meals. You look at it until it stops being a word, and rub it out."),
  n(kept(S,'snow')?"'Wrap up warm.' You will not be there to be too hot. Somebody else will have to say it.":"'Wrap up warm,' you write. You have no idea why. Your hand did it."),
  n("'The previous keeper is not available for reference.' That makes you laugh. It is a rusty sort of noise. 'what is that,' says the dark."),
  ask('Now ask them.',
    ['Quietly',n("'Come soon if you can.' It looks so small. You asked somebody like that once, and he said, 'What?' You lean on the pencil.")],
    ['Loudly',n("'COME,' you write, and the pencil breaks. You sharpen it on the wall, and do it again, politely. But you lean on it.")]),
  n(kept(S,'name')?"You sign it 'Aldric'. Then you think of who might read it, and come running, in his slippers. You tear the strip off."
    :'There is a thing that goes at the bottom. You know that there is. Everybody has one. You hold the pencil over the place for a while.'),
  n(kept(S,'window')?'You draw a lamp instead. You make the flame lean to the left, for the draught. It looks friendlier.':'You draw a lamp instead. The flame comes out leaning to the left. You draw it again, and it does it again. You let it.'),
  n('Then you read it through.'),...LETTER.map(l=>n(l)),
  V('I would come. If I got that. I think that I would come.','sad'),
  n('You turn round to show it to somebody. You do not know why you did that.'),
  n('You put it in with the curtain money. Whoever she is, she will send it on. She never asks.'),
  n('Then you go and sit in the chair at the top of the stairs, on the lid of it all, and you wait for somebody to come and beat you.'),
  n('It takes eleven months. You put up a sign, about lamps. And then one evening there is a light on the stairs.'),
  n('There are two of them. You only sent for one. You had not dared to think of two.'),
  n('They look so tired. One of them has your coat on. The other is in front, holding his lamp out behind him, so that it falls on the stairs for both.'),
  n('You do not think that he knows that he is doing it.'),
  {wait:900},{vigil:'end'},...present(S)];}
const vigil=S=>wake(S,S.vigil.night);
const goal=S=>S.vigil?{1:'Look round the cavern. Then go to the edge of the dark, past the lamp, and hold it back until morning.',40:'Go to the edge of the dark, and hold it back until morning.',
  1200:'Go to the edge of the dark, and hold it back until morning. Then do it again.',5000:'The edge of the dark. Hold it.',10957:'One more night, at the edge of the dark. Then find the words to ask for help.'}[S.vigil.night]
  :S.map==='dream'?'Follow the road north past the two brothers. Find the way out at the top of the village.':quests.main.stages[S.quests.main]||'';
// one line for each night, in the order of NIGHTS
const VSIGN={
vigil_lamp:S=>['It holds six hours of oil. You have brought enough to last for a week, if you are careful. You are not worried.',
  'The flame leans to the left. There is no draught down here. You think that it does it out of habit.',
  'You keep it shaded now. The thing in the dark likes light. It is like sharing a room with a dog and a pie.',
  'You talk to it, some evenings. You leave gaps for it to answer. It is better company than the armour. It moves.',
  kept(S,'window')?"If it's lit, I'm here. That was the rule. In thirty years it has not once been out.":'You keep it lit. There was a rule about it. You have forgotten the rule, and you have kept it.'],
vigil_table:S=>["The log book. 'Night 1. Cold. Quiet. Note: next time bring a hat, a chair, and some dinner.'",
  "'Night 39. Held. Night 40. Held.' You have begun to fill it in beforehand, so as to give yourself something to live up to.",
  "The log book is full. You have started on the wall. 'Held. Held. Held. Held. Thursday? Held.'",
  "You cut three pages out of the log book, about the lamp, and hid them, in case anyone should follow. You wrote 'sorry' in it. To the book.",
  'One sheet of paper, and a pencil an inch long. You have been saving them. You think that this may be what you were saving them for.'],
vigil_bed:S=>['Your bedroll. You put it down on the left-hand side without thinking, and left room for somebody else.',
  'You still leave room. It is like not treading on the third stair.',
  'You sleep in the chair, mostly. If you lie down you dream that you are at home, and then you have to wake up.',
  'There is a black kitten on it. It walked in on Tuesday, sat on your foot, and screamed at you for ten minutes. It has the other half now.',
  'There is a dent in it where the cat was. You sent him down the hill, to a little girl who waved at you. It was too cold for him here. He was FURIOUS.'],
vigil_shelf:S=>['Out of your pocket: some string, a candle stub, a spare button, and two apples. One of them is yours.',
  'You ate your apple on the second night. The other one has gone soft. It is not yours to eat.',
  'The other apple was mostly a smell, by the end. You have planted the pips in a tin cup. No sun, no rain. You do not know what you were thinking of.',
  'There is a tree in the cup. It is as tall as your thumb, and quite white. It has never seen the sun. It is doing its best.',
  'The little white tree has two apples on it, the size of buttons. You have not told anybody. You are absurdly proud.']};

// Back in the present. Written to be read straight after the Vigil, or from Aldric if that was interrupted.
const both=(S,id,yes,no)=>kept(S,id)?yes:no;
function present(S){const k=5-lost(S).length;return[
  flag('seen_present'),{gloom:.35,ms:200},
  n('There is a man kneeling on the floor in front of you. It takes you a moment to remember which of you is which.'),
  n('It takes you one more moment to remember the rest of it.'),
  {wait:1100},
  n('Tobin is lying by the lamp, where the light is best. Somebody has done up his scarf. Somebody has put a long coat over him, right up to the chin.'),
  A(kept(S,'snow')?'I was too hot.':'I do not know why I did that. It seemed to be what came next.','sad'),
  n('Aldric is in his shirt. He is blue with cold. '+(kept(S,'snow')?'He looks at you as if he would like you to believe him.':'He has not noticed.')),
  ask('He does not get up. He looks as if he would like to be told off.',
    ['You put us in that hall',A('Yes. I wanted somebody to come so much that I did not think about what I was asking for. You may hit me again, if it helps.','sad')],
    ['He pushed me',A('I saw. I saw him look, and I saw him go.','sad')],
    ['Say nothing',n('He nods, as though you had said it.')]),
  A('I did that to somebody, once. I went first. I was rather proud of it.','sad'),
  A('And in thirty years I never thought what it is like to be the one who is left standing there. I thought of him being cross. I never thought of this.','sad'),
  A('You ought to have been asked. Somebody ought to have asked you. We never do ask, people like him and me. It is very rude of us.','sad'),
  n('It does not make it any better. You find that you are holding the end of his sleeve, all the same.'),
  ...both(S,'song',[n('Aldric is humming, with the wrong word in it. At the end of the line he stops, and waits. You know what for. You know EXACTLY what for.')],
    [n('Aldric is humming. It is three notes, and then the same three notes, like a man patting his pockets for his keys.')]),
  both(S,'bowls',A("I told somebody that I'd be back by supper. I have kept that one very carefully. I am so late.",'sad'),
    A('I keep thinking that I must be late for something. I hope that they started without me.','sad')),
  both(S,'window',A("I have left a light next to him. If it's lit, somebody's here. That is a very old rule.",'sad'),
    A('There was a light that I used to look for, down in the valley. I never missed a night. I never knew what I was looking for.','sad')),
  both(S,'name',A("I'm Aldric. I said it every night, you know. I had to hold on to that one with my teeth. What was his?",'sad'),
    A('They call me King, up here. I do not think that it is that. What was his?','sad')),
  ask('You are going to have to say it out loud.',["Tobin",n(kept(S,'name')?"'Tobin,' says Aldric, very carefully, like a man who is being handed something hot."
    :"'Tobin,' says Aldric. And while you are about it, you tell him his own. He tries it on. It is a bit big for him.")]),
  k===5?A('I had five good things, and I have still got them. I would give all five for him. It does not work like that. I did ask.','sad')
    :k===0?A("I'm afraid that I don't know who I was. But I think that I would have liked him.",'sad')
    :n("He looks at his hand. He has got "+['','one good thing','two good things','three good things','four good things'][k]+" left. He looks at Tobin. 'I would swap,' he says. 'I did ask.'"),
  n('The sock is there, with the two eggs in it. And there is a letter sticking out of his pocket. It is eleven pages long.'),
  n("'Dear Posy and Arlo,' it begins. It has got the drains in it, and the duck, and the colour of the sun. The last page stops half way along a line."),
  n("'Tomorrow we are going up to see the king, and I will tell you what he is'"),
  give('letter_home'),{wait:900},
  ...(lit(S)===6?[A('Somebody lit all of my lamps. I felt them go on, one after another, the whole way up the hill. That was the two of you.','sad')]:[]),
  {shake:600},sfx('roar'),n('A long way down in the dark, something turns over.'),
  A('It is coming back. It has had one light, and now it knows what they taste like. It is very sorry, I expect. It will not stop.','surprised'),
  n('Also Gladys is cold. You pick her up anyway. You hang her on your belt, next to the other one.'),
  A('Two feet. Lamp up. You have seen how it is done. '+(k?'I shall be right behind you, and I have still got '+(k===1?'one good thing':'a few good things')+' to throw.':'I have nothing left to throw. But I shall be right behind you.')),
  n('It is waiting, at the end of the dark. Aldric can show you the way back up first, if there is anyone that you have to tell.')];}

/* ------------------------------------------------ telling them ------------------------------------------------ */
// Only if the player goes back up. One scene each, the first time that they meet after his death.
const GRIEF={
odette:S=>[
  O("There you are, dumpling. And where's my washer-up? I've put him the crusty end by.",'happy'),
  n('You tell her. It turns out to be only a few words long.'),
  O('Oh, no. Oh, no, no. Come here.','sad'),n('She smells of soup. She holds on for a long time, and she does not say one single thing about your collar.'),
  O('He had two eggs off me. He asked me ever so seriously. He wanted to know which hen.','sad'),
  O("I know what you do with a cup, love. I don't know why I know. You put it upside down, so that the dust won't get in it.",'sad'),
  O("And you pull the chair out. Not a lot. THIS much. And you don't let anybody tell you that it's silly.",'sad'),
  n('She shows you how much. She gets it right first time.')],
pip:S=>[
  P("Is Tobin coming? He owes me the end of the joke.",'happy'),
  n('You sit down on the wall next to him. You say it straight. He likes it straight.'),
  P('But he said he was fine.','sad'),P('He ALWAYS said he was fine.','angry'),
  ask('Pip has got the turnip that he practises with. He is holding it in both hands.',
    ['He was scared. He told me so.',P("Was he? ...Like me at the well?",'surprised'),P("And he did it anyway, though. And I did it anyway. Okay. ...Okay.",'sad')],
    ['I know. I miss him.',P('Me too.','sad'),n('He leans. After a while he gets hold of the end of your sleeve. He does not say why.')]),
  P("I'm going to think of the end. Of the joke. SOMEBODY'S got to.",'sad')],
wren:S=>[
  W("I counted the lamps going up the mountain. There were two. And then I counted them again.",'sad'),
  n('She has got her thumbs in the straps of her bag. She is looking at the ground very hard.'),
  W("He was going to teach me the thing with four lamps. He couldn't even DO the thing with four lamps.",'sad'),
  W("I'm still going to do thirteen. When I count. I'm going to get to thirteen, and I'm going to say 'Tobin'. I'm not skipping it. I'm NOT.",'angry')],
bram:S=>[
  B("I heard. Sorry. ...It isn't big enough, is it? I've gone and used it all up on small things.",'sad'),
  B("He wanted a post. For that sign in your garden, so it would stand up straight. I've done it. It's a good post. I couldn't put it up.",'sad'),
  ask('It is leaning in the corner. It is a very good post.',
    ['Leave the sign crooked',flag('sign_crooked'),B("Yeah. Yeah, that's what I thought.",'sad')],['Put it up, for him',B("I'll do it tonight. I'll do it so it's nearly straight. He'd want to be able to tell.",'sad')]),
  n('He has chalked some names on the shelf, over the hammers. PATIENCE. OTHER PATIENCE. ALSO GLADYS.')],
mara:S=>[
  M("Sit down. You're not to buy anything. Sit.",'sad'),
  M("I've got an order here of his. It's paid for. 'Two rounds of sandwiches, the good cheese, first sunrise.' He couldn't tell me what day that was.",'sad'),
  M("He said you'd said that he wasn't to make them himself.",'sad'),
  n('Her chin goes. She looks at the ceiling until it stops.'),
  M("It'll be ready. I don't care what day it is. It'll be READY.",'angry')],
fenn:S=>[
  F("Saw one lamp come down. Knew, then.",'sad'),
  F("I pulled that lad out of the water four times. Never once cross about it. Always came up with something. A boot. A frog.",'happy'),
  F("I wasn't there for this one.",'sad'),
  F("I'd like to make a noise for him, if you'll have it. Not a warning. Just so that folk stop what they're doing for a minute, and look up.",'sad')],
ilse:S=>[
  I('I have to put him in the register. I have been holding the pen since the lamps went out. One is supposed to put an occupation.','sad'),
  ask('She has got as far as TOBIN. The ink is a bit blotted.',
    ['Lampkeeper',I('Lampkeeper. Yes. Footnote: one of two.','sad')],
    ['Cook',flag('tobin_cook'),I('...I shall put it. I shall put it in INK. Footnote: he wished.','happy')],
    ['My friend',I('Yes. I think that is the better occupation.','sad')]),
  I('There is jam on the facing page. I found it this morning. I had been going to be so angry.','sad')]};

/* ------------------------------------------------ triggers ------------------------------------------------ */
const once=(key,...steps)=>S=>S.flags['seen_'+key]?null:[flag('seen_'+key),...steps];
// First meeting plays the long scene; after a defeat only the short one.
const bossFight=(S,id,long,short,win)=>[...(S.flags['seen_'+id]?short:[...long,flag('seen_'+id)]),sfx('roar'),{battle:id,win}];
const sparkWin=(S,el,skill,gold)=>{
  const f={...S.flags,['spark_'+el]:true},all=f.spark_grove&&f.spark_deep&&f.spark_tide;
  return[sfx('spark'),give('spark_'+el),flag('spark_'+el),{skill},{gold},{heal:true},
    n('You learned '+skills[skill].name+'! '+skills[skill].desc),quest('main',all?4:f.bridge_fixed?3:2),
    ...(!all&&el!=='grove'?[n('It must be nearly supper time. Somebody at the inn will have kept you a bowl.')]:[]),
    ...(all?[n('Three Sparks. They lean towards one another in your pocket, like people round a stove. You ought to take them home to Rowan.'),n('It is only the wind that is colder. It is probably only the wind.')]:[])];
};
const TR={
boss_grove:S=>S.flags.spark_grove?null:bossFight(S,'thornmother',[
  n('The clearing is full of seedlings, hundreds of them, each in its own small ring of light.'),
  n('What you took for the hedge lifts its head.'),
  n("'Wipe your feet,' says the Thornmother. 'There are children sleeping.'"),
  ...hy(S,n('Tobin wipes his feet. He looks at them, and wipes them again.')),
  n("'You smell of lamp oil. So did he, the last one. He put the little light in my lap and said: keep it from anyone weaker than you.'"),
  ask('Something gold-green flickers under her ribs.',
    ['Who gave it to you?',n("'A man in a long coat, with a lamp he was ashamed of. He said please. Nobody says please to a hedge.'")],
    ["I don't want to hurt you",n("'No. That is a good start. But I promised him, and I am made almost entirely of promises.'")],
    ['The valley needs that Spark',n("'So do they,' she says, and looks at the seedlings. 'Everyone always needs it, child. Show me that you can carry it.'")])],
  [n("'Back again,' says the Thornmother. 'Good. So are the weeds, every year, and I respect them for it.'")],
  [n('The roses close, one by one. She sits down among the seedlings, and none of them is crushed.'),
   n("'There,' she says. 'That is what strong enough feels like. I had begun to worry that he made it up.'"),
   ask('She holds out the Spark in a cage of thorns, and opens it.',
     ["I'll look after your seedlings",n("'Water,' she says, already drowsy. 'And talk to them. Nothing clever. They only like the sound.'")],
     ['Rest now',n("'Oh,' she says, very surprised. 'Is that allowed?' And then, a while later, 'Oh.'")]),
   ...sparkWin(S,'grove','rootmend',60),
   ...hy(S,X("I'm going to wipe my feet everywhere, from now on. For ever."),n('He holds up his hand, for you to hit. You both miss.')),
   n('Where she sat there is only an old rose bush, in need of a prune. Every seedling is leaning towards you.')]),
boss_deep:S=>S.flags.spark_deep?null:bossFight(S,'cinderwyrm',[
  n('The old forge is lit. Rows of pegs, rows of tin mugs, and a list of names chalked on the wall.'),
  n('Coiled round the furnace is a thing of slag and scale. It speaks like a chimney clearing its throat.'),
  n("'SHIFT IS LATE,' it says. 'SHIFT IS THIRTY YEARS LATE. I KEPT IT WARM.'"),
  ask('It is looking past you, at the stairs, for the others.',
    ["They aren't coming back",n("'NO,' it says, after a time. 'I CAN COUNT. I ONLY HOPED THAT I COULD NOT.'")],
    ['You did a good job',n("The whole long body ripples, rivet by rivet. 'IT WAS A VERY COLD THIRTY YEARS,' it says. 'UNDER THE FLOOR IT IS COLDER.'")]),
  ...hy(S,X("That's the saddest thing I've ever heard. And I think it's going to set me on fire.",'sad')),
  n("'THE LAMP MAN GAVE ME THE SPARK. HE SAID, SOMETHING BELOW IS HUNGRY, DO NOT LET IT SMELL THIS. HE SAID, TEST THE NEXT ONE.'"),
  n("'SO,' says the Cinderwyrm, unwinding. 'CLOCK IN.'")],
  [n("'YOU ARE LATE FOR YOUR SHIFT,' says the Cinderwyrm, with what might be affection. 'CLOCK IN.'")],
  [n('It folds up slowly, coil on coil, ticking as it cools.'),
   n("'GOOD WORK,' it says. 'I WAS TOLD TO SAY THAT TO PEOPLE. NOBODY CAME FOR SO LONG THAT I KEPT IT.'"),
   n('It breathes the Spark into your hands, as gently as a smith passing over a hot cup.'),
   ...sparkWin(S,'deep','forgeblow',130),
   ...hy(S,X('Nobody ever told it that it could stop. All that time. Somebody should have come down.','sad'),n('He holds up his hand, a bit quietly. You miss.')),
   n('You take the chalk and add a last name to the list of the shift: CINDERWYRM. Beside it, you write: FINISHED.')]),
boss_tide:S=>S.flags.spark_tide?null:bossFight(S,'drownedbell',[
  n('The shrine is a chapel up to its windows in water. Above the altar hangs an enormous green bell.'),
  n('It swings. There is no sound at all. Every candle in the room goes out.'),
  has(S,'bellclapper')?n('In your pack, the iron clapper hums. The bell turns towards it like a face that has heard its own name.')
    :n('There is nothing inside it to ring. Somebody took its tongue. It has been trying to shout a warning ever since.'),
  n("Words come up through the water, one bubble at a time. 'WAKE. UP. THE WATER. WAKE. UP.'"),
  ask('It is still trying to save a street that emptied long ago.',
    ['They all got out. Every one.',n("The bell stops at the very top of its swing. '...ALL?' And then, because it has forgotten how to stop: 'WAKE. UP.'")],
    ["I'm awake. I hear you.",n("'HEAR,' says the water, and shivers all over. 'HE HEARD. LAMP MAN. GAVE ME LIGHT. SAID, RING FOR THE STRONG ONE.'")]),
  ...hy(S,X("Somebody ought to say it back. WE'RE AWAKE! THANK YOU! WE'RE UP!",'happy')),
  n('The Spark burns blue in the dark of the bell. The bell begins to swing for you.')],
  [n("'WAKE. UP,' says the water, almost hopefully. The Drowned Bell begins to swing.")],
  [n('The bell cracks from lip to crown. And through the crack, at last, one clear note gets out.'),
   n('It goes across the marsh. It goes over the roofs. Far off, one after another, people come to their doors.'),
   n("'OH,' says the water, very quietly. 'THERE. THAT WAS IT.' And it begins to go down."),
   ...sparkWin(S,'tide','tidemirror',130),
   ...hy(S,X("I can still hear it. It's not even sad. It just sounds like someone finally getting to the end of a sentence."),n("He holds up his hand. You miss, and get him on the ear. 'We'll get it,' says Tobin. 'We've got AGES.'")),
   n('The Spark rises and falls in your hand like something sleeping.')]),
long_night:S=>longNight(S),
dream:S=>S.flags.dream_done||!S.flags.long_night_done?null:[
  n('The hearth is cold and swept. There are two shallow dents in the boards in front of it, side by side, where two people sat for years.'),
  ...hy(S,n('Tobin has not said anything since the village. Neither have you. He has dropped his lamp twice. He says that he is fine.'),
    X("Go on, then. Say it."),
    ask('His hands are still blue.',
      ['You ran straight at it.',X("It was going for PIP.",'angry')],
      ['You could have died.',X("Well, I DIDN'T.",'angry')],
      ["I'm not angry.",X("You're doing the quiet voice.",'angry')]),
    X("Somebody had to go! What do you want me to do, take NOTES?",'angry'),
    n("'Nobody asked you to,' you say. 'You only do it so that people will look at you.'"),
    n('It is not even true. You watch it go in.'),
    X('Right.','sad')),
  ask('There is nowhere to sit but next to each other.',['Sit down by the hearth',
    n('You sit in the bigger dent. You put your lamp down where the fire would be, so as to have something to look at.'),
    ...hy(S,n('Tobin takes the smaller one. He looks at the wall. You look at the other wall.')),
    n('The window rattles. The flame leans over to the left. You do not remember closing your eyes.'),
    {fade:'out'},{wait:900},arrive('dream',6,12),{fade:'in'},
    n('Light.'),n('Not lamplight. The other sort. It is on the roofs and the washing and the backs of your hands, and it does not cost anybody anything.'),
    n('It is Hollowmere, all of it, thirty years ago. A woman is grumbling that the sun is in her eyes. Nobody tells her how lucky she is.'),
    ...hy(S,X("Is that what it... it's on EVERYTHING.",'surprised'),X("I've got to get this down for Posy and Arlo. I've got to get the COLOUR right. What do you call that? Is that a yellow?",'happy'),X("Don't wake me up. I'll be cross.",'sad'))],
   ['Not yet'])],
dream_end:S=>S.flags.dream_done?null:[
  n('The door of the Lamphouse is standing open. You know that table. There is somebody in both of the chairs.'),
  YA("I've been under the mountain, Ro. There's something down there that eats light. It's had a bit more of every evening since before Gran.",'sad'),
  YR("Al. You've been up for three nights.",'sad'),
  YA("It'll have the sun next. But if I took the last ember out first, and hid it, and sat on the lid until the thing starved...",'sad'),
  YR("You're going to hide the SUN. Where? In your good pocket?",'happy'),
  n('And he laughs. He has such a nice laugh. After a moment, so that he will not be laughing on his own, his brother laughs too.'),
  YA("It'd fit, that's the stupid thing.",'happy'),YA('Come with me.','sad'),
  n('He says it very quietly. He says it to the table. It does not sound like a question, and nobody notices that it was one.'),
  YR('What?'),YA("Nothing. It's good tea.",'happy'),
  YR("You always do this. You worry at a thing until everybody's frightened. If you're so sure, then go.",'angry'),
  n('It is only two words. You can see that he would like them back at once, and that he is twenty, and will not say so.'),
  n('So Aldric puts on the coat that is too big for him. He takes the lamp down from the window, bracket and all, because the screw always sticks.'),
  n('He gets as far as the gate. He looks at the mountain, which is very dark. He looks at the lamp. He looks back at the window.'),
  n('Then he goes back, and stands it on the sill, lit, where it belongs. And he sets off without one.'),
  n("He passes the inn. A girl is laughing at something in there, with a pan in her hand. 'Back by supper!' he calls. She waves the pan at him."),
  n('Then, on the road, he sees you.'),
  YA("It's you. My coat. ...Don't tell me how it goes. No. Tell me one thing. Only one.",'sad'),
  ask('He has the empty lamp bracket in his hand still. He does not seem to know that he is holding it.',
    ['He leaves the lamp on. Every night.',flag('dream_lamp'),YA("Does he?",'surprised'),YA("Oh, well then. That's all right, then. I'll be able to see it from up there.",'happy')],
    ['It works. It costs you everything.',flag('dream_truth'),YA("Right. ...Everything's a bit vague. No, no, don't be specific.",'sad'),YA("But it works. You're sure it works? Good. Then somebody comes after me. You can't cost everything if somebody comes after.",'happy')],
    ['Go back in. Ask him again, louder.',flag('dream_stay'),YA("I can't. If I ask him properly he'll come. And there's only the one coat.",'sad'),YA("...I should have liked to, though. Thank you. I'd forgotten I was allowed to want that.",'sad')]),
  n("He goes up the road, humming. 'Go as far as far can be. I'll leave a HAM, you come to me.' He stops there, and waits, with his head on one side."),
  n('It is wrong on purpose. You can tell that someone always puts him right. Nobody does. After a while he walks on.'),
  n('Behind you there is a light in the window. Ahead of you, the sun goes halfway down, and stops.'),
  {fade:'out'},{wait:1200},arrive('lamphouse',6,8),{fade:'in'},
  n('You are sitting in front of the hearth. It is lit. You did not light it.'),
  n('Up on the wall, above the window, there are four small holes where a bracket used to be. An iron one. You could bend it round into a ring.'),
  ...hy(S,n('Tobin is sitting next to you with his eyes wide open.'),
    X("Don't you ever say 'then go' to me. Say anything else. Call me a turnip.",'sad'),
    ask('He means it.',
      ['Turnip.',X("Thank you.",'happy'),n("'It was not true,' you say. 'What I said.' 'It was a BIT true,' says Tobin.")],
      ["I'm sorry. It wasn't true.",X("It was a BIT true.",'sad')]),
    X("I don't do it to be looked at, though. I see it coming, and I'm just sort of there. My legs do it. I'm always as surprised as you are.",'sad'),
    n("'Then look first,' you tell him. 'That's all. Before you go running in front of something. Look at it first. Promise me.'"),
    X("I'll look first. I promise. ...I might still go, mind.",'happy'),n('He holds out his hand, and does not spit in it. That is how you know.'),
    X("I don't want to fight him, {me}. I know we've got to. I just wanted to have said it to somebody.",'sad')),
  flag('dream_done'),quest('main',6)],
boss_king:S=>S.flags.king_down?null:bossFight(S,'king',[
  n('Every window is curtained. The only light here is the one that you brought. His crown is a ring of bent iron, with four screw holes in it.'),
  K('You kept your lamp lit on the stairs. I put up a sign.'),
  ...hy(S,K('Two of you. I only sent for... There are two of you.','surprised'),X("We come as a set.",'happy'),K('Yes. So did we.','sad')),
  ask('You had something ready to say to the Ashen King. This is not quite him.',
    ['Aldric.',n('He goes quite still.'),K('Not yet. Please. I cannot hold that and the door, both at once. Win first, and then say it again.','sad')],
    ['I have seen your kitchen.',K('Then you know that there are two chairs. ...No. Do not tell me about the other one. Not until you have won.','sad')],
    ['Give back the sun.',K('No.'),K('I have practised a longer answer. But that is what it comes to.','sad')]),
  K(S.flags.dream_lamp?'I dreamed about you. The last night that I slept at home. You had my coat on. You said that there was a lamp. I have looked for it every night.'
    :S.flags.dream_truth?"I dreamed about you. The last night that I slept at home. You had my coat on. You said, 'It works.' I have lived on that for thirty years."
    :S.flags.dream_stay?"I dreamed about you. The last night that I slept at home. You had my coat on. You told me to ask him again. I have been asking ever since. To a wall."
    :'I dreamed about you. The last night that I slept at home. You had my coat on.','sad'),
  K('Three Sparks, under one roof. Have you any idea how LOUD that is, to a thing that listens for light?','angry'),
  K('I would give you the ember, Keeper. I would give it to you now. Look.'),
  n('He holds out his fist. There is gold between the fingers. He is trying to open it. You can see him trying. It has been shut for thirty years.'),
  K('It holds on to whoever holds it. So you will have to take it from me. And if you cannot, you are only one more meal for the thing downstairs.','sad'),
  K('It is not a throne, this. It is a paperweight. Lamp up. Get past me.','angry'),
  ...hy(S,X("I'm looking first. See? This is me, looking. ...He's ENORMOUS. All right. Come on.",'happy'))],
  [K("You came back. Good. I was afraid of that. I was more afraid that you wouldn't.",'sad'),K('Lamp up, Keeper.')],
  tobinDies(S)),
vigil_edge:S=>S.vigil?vigilEdge(S):null,
boss_hollow:S=>S.flags.hollow_down||!S.flags.king_down?null:bossFight(S,'hollow',[
  n('There is no floor here, only a place where the dark is thick enough to stand on. You go first. There is nobody else to do it.'),
  H('warm?'),
  n('It is a small voice, and it comes from everywhere. You have been saying goodnight to it for thirty years.'),
  H('oh. it is you. you had his hands on, before. you hit me with a stick.','surprised'),
  H(lost(S).length?ATE[lost(S)[0]]:'he never would give me the good ones. i asked and asked. have you got any.'),
  ask('It is so much bigger than you had remembered. Your lamp has never looked so small.',
    ['You took Tobin',H('which one is tobin. was it the one that hums.','surprised'),n('You find that you cannot answer that.')],
    ['What do you want?',H('it was warm. up there. every day, a little bit. and then it was not. where did warm go.','sad')],
    ["You can't have any more",H('but i am cold.','sad'),H('but i am COLD.','angry')]),
  n('You get your lamp up. Your hand is shaking. You reach out sideways, without looking, for the end of a sleeve.'),
  {wait:1300},
  n('And there is a light on the stairs.'),
  W("I counted the lamps going up this mountain. And I counted them again. So I got my bag.",'angry'),
  n('She has come down thirty flights in the dark on her own. She did not stand there with a number in her head. There is another light behind her.'),
  B("I'm good at leaning on doors. If it wants to come up these stairs then it'll have to come through me. Sorry. NOT sorry.",'angry'),
  M("Every drop of oil in the shop! Don't you DARE owe me for it!",'angry'),
  O("I don't know who I'm carrying this lamp for. But I know how to carry it.",'sad'),
  F("Walked uphill. First time in eleven years. Brought the lad's boot back.",'sad'),
  I('I am going to read them out. All of them. It cannot have them if somebody is saying them. I shall start with Tobin.','angry'),
  n('There is a very small light, right at the back. It is a turnip, with a candle in it.'),
  P("I'm not here. I'm guarding the STAIRS. Rowan got as far as the top step. He says his feet won't, so he's holding the door.",'surprised'),
  n('They put their lamps down behind you, all along the edge. Nobody tells you to be brave. Wren stands on your left, where he used to stand.'),
  {heal:true},
  A('It does not know how to stop, Keeper. Nobody ever showed it. Hold on to your light!','surprised')],
  [H('you came back. nobody comes back.','surprised'),n('The lamps are all still there behind you. Nobody has gone home.'),H('give me the warm.','angry')],
  [flag('hollow_down'),quest('main',9),{heal:true},{shake:700},{wait:600},
   n('The dark lets go, all at once, like a held breath. What is left is about the size of a cat.'),
   H('that hurt. ...is it finished?','sad'),
   n('It is shivering. It creeps to the edge of the lamplight and stops there, as if somebody had drawn a line.'),
   O("Well, look at you. There's nothing OF you.",'surprised'),
   H('i am sorry about your lady. i did not know that it was a person. i thought it was only light.','sad'),
   H('and i am sorry about the one who got in front. i did not want him. i wanted the lamp. he was just there.','sad'),
   ask('It is waiting. It is about as high as your knee.',
     ["It isn't all right",H('no.','sad'),n('It does not go away. It seems to think that this is what you do. You sit with it.')],
     ["He'd have given you a blanket",H('is that a good thing.','surprised'),n('You tell it that it is. You have to stop in the middle.')],
     ['Say nothing',n('You cannot do it. Not today. You put your lamp down where it can reach the light, and you go and stand somewhere else for a bit.')]),
   n('Bram has gone up already. He has Tobin with him. He is carrying him as you would a child that has fallen asleep, and he is so careful of the stairs.'),
   ...finale(S)]),
cat:S=>S.flags.cat_found?null:[
  n('Two green eyes regard you from the undergrowth. They are not impressed.'),C('Mrow.','angry'),
  ask('It is a black cat. It has the look of a landlord.',
    ['Sit down and be boring',n('You sit. You look at nothing. Eventually a warm weight settles against your leg, purely by coincidence.'),C('Prrp.','happy')],
    ['Offer a crumb of bread',n('He sniffs it, pats it into the mud, and rubs his face on your hand. You feel that you have passed something.'),C('Prrp.','happy')],
    ['Pick him up',n('You are now holding a great many claws. He allows it for exactly four seconds.'),C('MROW.','surprised')]),
  n('He turns once to look at the mountain, a long look. Then he trots off down the path to the village, tail up.'),
  sfx('quest'),flag('cat_found'),quest('cat',1)],
enter_woods:once('enter_woods',n('The trees here have been turning red for thirty years, and have never quite finished.'),n('Far off to the west something large sighs, and all the leaves lean that way to listen.'),
  n('Tobin gets the map out. You are drawing half each. Yours has a scale. His has a duck.'),X("This bit's called Rude Wood. That's Where We Had The Sandwich. It's a WORKING map. Come on, I'll go first.",'happy')),
enter_marsh:once('enter_marsh',n('The boards creak, but they hold. Bram has signed one of the planks, very small, and then tried to sand it off.'),
  n("Tobin goes first, to test them. 'It's FINE!' he calls, and puts one leg through, up to the knee."),
  n('He sits down on the bank to write that in his letter to Posy and Arlo. It is on its fourth page. It has only got as far as the drains.'),n('Under the green water you can make out rooftops. A street, with all of its doors shut.')),
enter_mine:once('enter_mine',n('Warm air comes up out of the dark, like breath from a sleeping animal.'),n("Someone has painted on the wall: 'LAST ONE OUT, LEAVE A LAMP ON.' The lamp is still lit."),
  X("I'm not scared. I'm just going to hold your sleeve. So that YOU'RE not."),n('He has done that since you were six. You have never told him that it works.')),
enter_frost:once('enter_frost',n('The snow is grey. You rub it between your fingers. It is mostly ash.'),n('A narrow path has been swept clear all the way up. There are many footprints. They are all from the same boots.'),
  n('Tobin unfolds his half of the map, and squints back down at the valley, and marks a spot in the high meadow. He writes: FRONT ROW.'),
  X("That's where we're sitting. For the sunrise. That's you, that's me, that's the sandwiches.",'happy'),
  n("You tell him that he is not allowed to make the sandwiches. 'Harsh,' says Tobin. And then, after a bit, 'Fair.'"),
  n('He goes on ahead, humming the one that Posy and Arlo like. It has not really got an end. He just goes round again.')),
enter_citadel:once('enter_citadel',n('It is cold in here, and very tidy. Heavy curtains hang over every window. You know that cloth. Mara sells it.'),n('Your lamp flame leans over sideways. It is pointing down.'),
  X("I used to think the dark was just where they kept the rest of the furniture. ...I'm fine. Can I have your sleeve?")),
};
// Three fights in one script. night_1 and night_2 let a beaten player pick up where they fell.
function longNight(S){
  const f=S.flags;
  if(f.long_night_done||!sparks(S))return null;
  const third=[
    n('For a moment there is nothing but breathing. Then, on the north road: boots. A great many of them, in step.'),
    n('Suits of empty armour come down out of the dark, two by two. Somebody screams. You get your sword up.'),
    n('They walk past you. They walk past everybody. They stop round the square in a ring, shoulder to shoulder, and they face OUT.'),
    B("They've got their backs to us.",'surprised'),B("You don't turn your back on somebody you've come to hurt."),
    P("I'm still guarding it!",'surprised'),
    n('A very small voice, from the wrong side of the ring. He is at the well. Of course he is. He said that he would guard it.'),
    P("I'm still... it's really cold, though...",'sad'),
    n('The dark round the well leans in, to look at him.'),
    ...hy(S,n('Tobin is there already. He did not stop to look. He never does. He is standing in front of Pip, with a lamp the size of an egg.'),
      X("Oi. OI! Not him! Look at ME!",'angry'),n('It does. You see the colour go out of Tobin from the feet up, like a stocking being pulled down.')),
    n('And the inn door opens.'),
    n('Odette comes down the steps in her apron, carrying the lamp from the corner window. It is the only one in the village still alight.'),
    n('It is not very bright. It is just that in thirty years nobody has ever once let it go out.'),
    O("Over here, you great cold lumps! Leave them be, they're all elbows. THIS one's got thirty years in it!",'angry'),
    n('Every shadow in the square turns round.'),
    ask('She does not look at you. She looks at Pip.',
      ['Odette, put it down!',O("And then what, dumpling? ...Go on. Get the boy.",'happy')],
      ['Run for Pip',O("That's it. That's right. Don't look round.",'happy')]),
    n('You run. You have Pip under one arm, and Tobin by the collar, when the light behind you goes out. It makes a very small noise, like blowing on soup.'),
    n('One of the armoured suits has fallen in front of her. The dark climbs inside it. It stands up again, and it is facing in.'),
    {battle:'guard',win:[
      flag('long_night_done'),{heal:true},{wait:500},
      n('And then it is only evening. Brown, ordinary, thirty-year-old evening. You have never been so pleased to see it.'),
      n('One by one the lamps come back. The armour turns, in step, and marches away up the north road.'),
      n("The last one stops. It picks up Pip's mitten, puts it on the wall where he will find it, and hurries to catch up."),
      W("Twelve. Thirteen, that's Trouble. Fourteen, that's you. That's EVERYBODY. I'm going to count again.",'sad'),
      ...hy(S,n('Tobin is sitting with his back against the well, very white, with both hands pushed up under his arms.'),X("I'm fine.")),
      n('Odette is sitting on the inn steps, with the dead lamp in her lap. She is turning it round and round, looking for something.'),
      O("I'm perfectly all right. Somebody find that child a biscuit.",'happy'),
      O("Only I can't think why I was carrying this."),
      n('Behind her, through the door, you can see the corner table. One clean cup, upside down. One chair, pulled out just so.'),
      O("Who's that laid for? Is somebody coming?",'happy'),
      n('Nobody answers. Mara opens her mouth, and shuts it, and looks at her shoes.'),
      R('Aldric.','sad'),
      n('You have never heard Elder Rowan say it. From the faces round the square, neither has anybody else, for a very long time.'),
      R('His name is Aldric. He was the keeper. He hummed on the stairs. He would eat two bowls, and tell you it was one and a half.','sad'),
      R('You put that lamp in the window the night he went. I said it was foolish. You waited for him, Odette. You did it a great deal better than I did.','sad'),
      n('She thinks about it. She is trying so hard to be polite.'),
      O("That's a lovely name. ...Was he nice?"),
      ask('She is asking you.',
        ['He kept every promise but one.',flag('told_odette'),O("Did he. Well, then. I expect I had my reasons.",'sad'),O("Leave the cup where it is, somebody, would you? I don't like to think of him coming in and it's not there.",'sad')],
        ['You need not remember tonight.',O("No. ...It's a funny thing. I'm not sad. I feel that I ought to be, and somebody's put it up on a high shelf.",'sad')]),
      ...hy(S,n('Tobin takes the dead lamp out of her hands, very gently, and starts to clean the glass. It does not need it. He keeps dropping the cloth.')),
      ...(f.q_bell_done?[n('Out on the marsh the small loud bell is still going. Nobody has told Fenn that he can stop. Nobody wants to.')]:[]),
      n('Later, when the others have gone in, Rowan is still standing in the road.'),
      R('There were two of us who knew what he looked like when he laughed. Now there is one. And I have not been taking proper care of it.','sad'),
      R('There is a house, up the pass. Ours. I locked it the morning after, and I have not been able to walk by it since. It is the only road north.','sad'),
      R('I have taken the lock off. Go and sit by the hearth. He used to say that house remembered things better than we did.'),
      R('I would come with you. I shall say that I would, and we shall both be very polite about it.','sad'),
      quest('main',5)]}];
  const inn=[flag('night_inn'),
    n('You put your shoulder next to his. The wood is so cold that it burns. On the other side, somebody is telling a baby that it is only the wind.'),
    B("Oh, good. Oh, that's better. It's much better with two. Push.",'happy'),
    ...hy(S,X('Three! Shove UP, the pair of you!')),
    n('Across the square, in the chapel, a light goes out. You hear Ilse stop in the middle of a word.'),
    {battle:'wraith',win:[flag('night_2'),B("It's stopped. Has it stopped? Can I stop? ...I might just stay here a bit.",'sad'),...third]}],
  chapel=[flag('night_chapel'),
    n('She has the register open on her knees, in the pitch dark, and she is reading from memory. Every name in the valley, for two hundred years.'),
    I('Do not let me stop. If somebody is saying them, it cannot have them. Ansa Reed. Ansa Reed the younger. Tobias Reed...','surprised'),
    ...hy(S,X('Give me a page. I can read upside down.')),
    n('You stand in the doorway with your lamp up. Across the square you can hear Bram, holding the inn on his own. He has stopped shouting.'),
    {battle:'wraith',win:[flag('night_2'),I('...Pip. Seven and three quarters. There. That is all of us. That is everyone there has ever been.','sad'),...third]}];
  const second=[
    n('Behind you, something flares. Mara is on the shop step with a bucket, feeding her ledger into it, page by page.'),
    M("Thirty years of what everybody owes me! It burns BEAUTIFULLY! Get your lamp over here!",'happy'),{heal:true},
    B("They're at the inn! There's nine people in there! I'm on the door, I'm leaning on it, I can't... it's so COLD...",'surprised'),
    I("The chapel! They are in the register! They are drinking the NAMES!",'surprised'),
    ...(f.night_inn?inn:f.night_chapel?chapel:[
      n('Two doors. The inn is nearer. The chapel is darker. There is no time to do both.'),
      ask('Which one?',['Hold the inn door with Bram',...inn],['Stand in the chapel with Ilse',...chapel])])];
  if(f.night_2)return[n('The square is just as you left it. The dark has been waiting for you, and so have they.'),...third];
  if(f.night_1)return[n('The lamps are still out. In the square, somebody is holding a bucket of fire, and shouting your name.'),...second];
  return[...(f.seen_long_night?[n('The lamps are still out. Something is still coming up out of the well, hand over hand.')]:[
    n('You notice it on the edge of the village. Every lamp in Hollowmere is burning a little blue.'),
    n('The Sparks knock together in your pocket. All of the flames are leaning the same way. They are leaning towards you.'),
    f.q_bell_done?n('Out on the marsh, a small loud bell begins to ring. It does not stop. All round the square, bolts go home.')
      :n('Out on the marsh somebody is shouting. It is too far off to make out the words. There is nothing out there to ring.'),
    P("{me}? Why's my breath gone smoky?",'surprised'),
    ...hy(S,X("We did this. Didn't we? Three of them, in one bag.",'sad'),X("Hold my sleeve.")),
    sfx('surge'),{fade:'out'},flag('seen_long_night'),{wait:900},{fade:'in'},
    n('Then the lamps go out. Not one by one. All together, like a book being shut.'),
    n('It has been evening here for thirty years. But in all that time, it has never once been dark.'),
    W("Nobody move. Everybody say your name. ...Pip? Where's PIP?",'surprised')]),
    n('Something comes up out of the well, hand over hand. Your lantern is the only light in the square, and it has seen it.'),
    {battle:'wraith',win:[flag('night_1'),...second]}];
}
function trigger(key,S){return TR[key]?TR[key](S):null;}

/* ------------------------------------------------ endings ------------------------------------------------ */
// The ending choice. Offered after the Hollow falls, and again by Aldric if the player asks for time.
function finale(S){
  const f=S.flags,locket=has(S,'locket'),end=id=>[quest('main','done'),{ending:id}];
  const opts=[
    ['Return the ember to the sky',
      A("Yes. That is what it is for. ...You should know that it is most of what is holding me up. No, don't make that face.",'sad'),
      A('I have had thirty years of evening, Keeper. I would like very much to see one morning.','happy'),...end('dawn')],
    ['Stay below and keep the lamp',
      A('You? No. There has been quite enough of that. ...Keeper. It is a very long night.','surprised'),
      n('You sit down in the dark and set your lamp between you and the small cold thing. It stops shivering.'),
      A('Oh. You are better at this than I was.','sad'),...end('vigil')]];
  const hearth=locket&&f.q_pages_done;
  if(hearth)opts.push(['Ask the village for help',
      n('You put the locket in his hand, and tell him about the pages, and Ilse, and the doors she has knocked on.'),
      A('They would do that? All of them? You just... ask?','surprised'),n("'We've been standing here for an HOUR,' says Mara, from the stairs."),
      n('Aldric looks at the two boys and the lamp. Slowly, a finger at a time, his hand lets go of the ember.'),
      A('That is Rowan. He is my brother, and he makes terrible tea, and I want to go home.','sad'),...end('hearth')]);
  opts.push(['Not yet. I need some time.',A('Take it. The small one and I will keep each other company. Speak to me when you know.'),
    ask('An old stair climbs away into the dark.',['Go up to the village',arrive('village',10,10)],['Stay here a while'])]);
  return[
    n('Aldric holds out his fist. It has begun to loosen. Between the fingers is the ember: no bigger than a chestnut, and bright as a holiday.'),
    ...(hearth?[]:[A(!locket&&!f.q_pages_done?'There is a whole village on my stairs. I had an idea once that needed one. But I cut it out of my book, and I have lost the face to let go for.'
      :!locket?'The village would lend its lamps? Then it could be done, if I could let go. But the ember has my hand, and I have lost the face I would let go for.'
      :'I know his face again. If only we could keep this small one warm. I wrote down how, once. Three pages. I cut them out, like a fool.','sad')]),
    A('It is yours to decide. That is what a keeper is, in the end. The one who is there.'),
    ask('What becomes of the last ember?',...opts)];
}

const WAKE=n("'Tobin,' you say. 'Wake up. It's morning.'");
// He asked for one thing to be said. The player finishes his letter in every ending.
const finishLetter=()=>[
  n('Then there is his letter. It has been on the table all week. You sharpen a pencil. You sharpen it again.'),
  ask("'...and I will tell you what he is', it says, and stops. What do you put?",
    ['What happened',n('You put it down straight, all of it, in order. It is the hardest thing that you have ever written. You do not say that he was fine.')],
    ['What he was like',n('You put in the fig, and the bucket, and the hammers, and the duck. By the fourth page you are laughing. It gets the paper wet.')]),
  n("The last page has only one line on it. You write that very carefully, because it is his. 'Tobin said: Tell Posy and Arlo I love them.'")];
// the morning that he had planned
const breakfast=S=>[
  n('They put him in the high meadow, at the place that he marked on his half of the map. FRONT ROW. He was right. It is the best view in the valley.'),
  n('Mara brings the sandwiches. Two rounds, the good cheese, ordered in advance and paid for. You sit down on the grass, and eat yours next to his.'),
  n('And you make a fire, and you fry two eggs. You burn them. They are mostly crispy bits. You eat every scrap. They are the best eggs in the world.')];
const seeds=[
  n('By midsummer his seeds are up over the top of the fence. There are nineteen of them. Nobody in Hollowmere has ever seen a sunflower.'),
  n("You find the packet under his bed. He had scratched the label off himself. On the back he had written: SURPRISE. DON'T TELL {me}.")];
const E={
dawn(S){const f=S.flags;return[
  n('You put your hand round his, and it opens, and the ember goes up. Through the stone, through the snow, through thirty years of evening.'),
  A('Look at that. It remembers the way.','happy'),
  n('You climb with him as far as the ridge. He weighs less at every step. By the top there is hardly anything to him but the shirt.'),
  ...both(S,'song',[n("He hums as he goes. 'I'll leave a ham,' he sings, 'you come to me.' And he stops, and waits, with one eyebrow up."),
      n("'Lamp,' you tell him. He laughs so much that he has to hang on to you, and there is hardly anything there to hang on.")],
    [n("He hums as he goes, the same three notes. So you sing him the rest of it. And when you come to the last line, you sing 'ham'."),
      n("He stops dead. 'HAM?' he says. And he laughs so much that he has to hang on to you, and there is hardly anything there to hang on.")]),
  both(S,'bowls',A("Tell her that I was on my way, would you? She'll say 'hm'. Then just stand about in the kitchen for a bit. She likes that.",'sad'),
    n("There is a smell of soup, very faint, from down the valley. 'I should like to sit down,' he says, 'somewhere near that.'")),
  both(S,'snow',n("You offer him your coat. 'No, no,' he says. 'I'm too hot.' It is snowing on him. You both know exactly how this one goes."),
    n("'I had a coat,' he says. You tell him who has it now. 'Oh, good,' he says. 'He looked cold.'")),
  ...both(S,'window',[A("Is it lit? The one on the sill? ...Then he's home. That's all right, then. That is all that I wanted to know.",'happy')],
    [n("'There are two lights, down there,' he says. 'Who is the little one for?' You tell him. He does not say anything for quite a long way.")]),
  n('A line of gold lies down along the edge of the world. It does not hurry. It has been away for a long time.'),
  A('I had forgotten that there was pink in it.','happy'),
  both(S,'name',A("It's Aldric, by the way. I don't know that we were ever properly introduced.",'happy'),
    n("'Goodbye, Aldric,' you say. He looks round, politely, to see who you mean. 'He sounds nice,' he says.")),
  ...(lost(S).length===0?[A("Here. You had better have these. There are five. They're quite light, if you carry them all at once. Mind the ham.",'happy')]
    :lost(S).length===5?[A("I've had a lovely morning. I've only got the one. But it's a good one to have.",'happy')]:[]),
  n('When you turn to him there is nobody there. There are his footprints, coming up. They stop next to yours.'),
  n('So there is only you. And you did promise. You feel very silly. You say it out loud.'),
  WAKE,{wait:1800},
  n('He never did wake up the first time that you called him. The sun goes on coming up. It is very round. It gets in your eyes.'),
  R("I put the lamp out this morning. First time in thirty years. It was day, you see. He could see where he was going.",'sad'),
  f.told_rowan?R('He knew that it was on. You told him. I can live on that, Keeper. I have lived on a great deal less.','sad')
    :R('It was Aldric, up there. You need not say it. I knew the coat. Leave it with Tobin. It was always for whichever of us was cold.','sad'),
  O(f.told_odette?"Aldric. I've stopped washing it off. I still can't find his face. But I pushed his chair in myself, and I said goodnight to it.":"I pushed the corner chair in this morning. I don't know whose it was. I said thank you to it. That seemed right.",'sad'),
  P(f.promised_pip?"You PROMISED and you CAME! It IS round! It's round and it's TOO BRIGHT and I love it!":"It's ROUND! Everybody come out! It's round and you can't even look at it!",'happy'),
  ...(f.pip_keeps?[n("He still turns the corner cup upside down, every night. 'Just in case,' he says. Nobody has ever told him to stop.")]:[]),
  W("Twelve. ...Tobin. Fourteen, that's you. I'm not crying, it's just extremely bright.",'sad'),
  B(f.night_chapel?"I picked up Patience today. Eight fingers. It turns out that eight is plenty.":"Took the inn door off its hinges, to let the light in. I'll put it back. I just wanted it to have a rest.",'happy'),
  I("I have written the last line of the history, and then crossed it out. It said 'the end'. Footnote: it is a quarter past six in the morning.",'happy'),
  ...breakfast(S),
  n(f.q_bell_done?'Fenn rings the small loud bell, once. All down the valley people stop what they are doing, and look up. It is a very nice day.':'Fenn has rowed in, in a clean shirt. He has brought a boot with him. He puts it down very neatly on the grass.'),
  n("Everybody tells one. Pip does the one about the drains. 'And they all lived happily ever after,' says Pip. He thinks about it. 'Mostly,' he says."),
  ...finishLetter(),
  n('You take it yourself. It is eleven days on the road. You have his stones in your pocket, the flat one and the better one. You rattle.'),
  n("You say it at the door, before you have even put your bag down. What is said back to you is nobody else's business."),
  ...seeds,
  ...(f.marked_door?[n("There is a mark on the Lamphouse door, next to yours, that says 'NOT squashing my hair'. Nobody has ever rubbed it out.")]:[]),
  f.wren_go?W("I'm off, then. I've got bread. I'm going to do ALL of it. ...I'm coming BACK, stop looking at me like that. Leave a lamp on.",'sad')
    :W("I can do four lamps at once now. I've been practising. I drop them all at the end. I'm leaving that bit in.",'happy'),
  n('Pip turns eight in the autumn. He takes Also Gladys down the valley of an evening, in both hands. You take the other one up. You meet in the middle.'),
  n('There are evenings again now, one a day, of the proper length. The small cold thing takes its hour, and no more.'),
  n("And one night, as you watch it come up over the meadow, you get the end of his joke. It just arrives. 'What did the lamp say to the dark?'"),
  n("'Your turn.'"),
  n('It is not very good. He would have been furious that he had not thought of it. You laugh until you have to sit down in the road.'),
  n('Then you go home, and you leave a light in the window. Somebody might be late.'),
  n('EMBERFALL. The Dawn Ending.')];},
vigil(S){const f=S.flags,found=lit(S)===6;return[
  n('It takes both of your hands to open his. Then you have the ember. You cup it so that some of the light falls down, and some of it falls up.'),
  n('On top of the mountain there is a sunrise: a thin one, a winter one, six honest hours of day. You cannot see it from here. But you did promise.'),
  WAKE,{wait:1800},
  H('who is that for.'),
  n('You tell it. It takes a while. It wants to know what sandwiches are.'),
  H('was he the one that hums.'),
  n('And it hums a bit of it. It is the one that Posy and Arlo like, the one that does not end. It has got it very nearly right.'),
  n('You had meant to do this on your own. You had got as far as sitting down. Then there are boots on the stairs, and it is Wren, and she has a list.'),
  W("It's a ROTA. Nobody's doing this by themselves EVER again. Bram's Mondays. You're Tuesdays, and you get Wednesday to Sunday OFF.",'angry'),
  n('So you sit in the dark one night a week. And the other six you walk up into the light, and it gets in your eyes, and you grumble about it.'),
  n('Aldric walked home. At the door he did not know the man who opened it.'),
  R("I said, 'I'm Rowan. I live here. So do you.' He said I had a kind face. I tell him again every morning. I don't mind.",'sad'),
  ...(has(S,'locket')?[R('I leave the locket open by his plate. Yesterday he looked at it, and then at me, and he laughed at my ears.','happy')]:[]),
  ...both(S,'song',[n("But that first night, over the lamps, it was Aldric who sang. 'I'll leave a HAM,' he sang. And he waited, with one eyebrow up."),
    n("'It's LAMP,' said the old man in the slippers. He could hardly get it out. And Aldric turned, and looked at him properly.")],
   [n("And every night, when he lights the lamps, Rowan sings. 'I'll leave a ham, you come to me.' Then he stops, and he waits."),
    found?n("Last Friday, from the other chair, very cross: 'It's LAMP.' Rowan went and trimmed a wick for rather a long time.")
      :R("He hasn't put me right yet. I can wait. I have had a good deal of practice.",'sad')]),
  ...both(S,'bowls',[n("He went straight to the inn, and stood there on the mat. 'I said that I'd be back by supper,' he said. 'I'm so sorry. What day is it?'"),
    n("Odette did not know him from a fence post. She put down two bowls. 'One and a half,' he said. She laughed until she had to sit down.")],
   [n('He went straight to the corner table. He did not know why. Odette put down two bowls, and she did not know why either.'),
    n("'One and a half,' said Aldric. Both of them laughed until they had to sit down. Neither could have told you what was funny.")]),
  both(S,'snow',n("The first time that it snowed, he put his coat on Rowan. 'I'm too hot,' he said. Rowan has known about that for years. He kept it on."),
    R('The first time that it snowed, he went out without a coat. I gave him mine. I said that I was too hot. He believed me.','sad')),
  both(S,'window',n("Last thing at night, he checks the lamp on the sill himself. 'If it's lit, they're here,' he says. He means whoever is down the stairs."),
    n('Some nights he wakes, and cannot think where he is. So Rowan gets up, and checks the dark for him. So far his record is nine times.')),
  both(S,'name',n("He signs things. The bread. The window. The underneath of the cat. 'ALDRIC,' it says, all over the house, as if he had just learned how."),
    n("Pip has made him a label. 'ALDRIC,' it says. He wears it on his good pocket. He reads it now and then, upside down, and looks pleased.")),
  ...(lost(S).length===0?[n("He told Pip all five of the good ones. 'You give them away,' he said to you, 'and you have STILL GOT THEM. Why did nobody say?'")]
    :lost(S).length===5?[n('He has some new ones now. A duck. A bad pie. Something that Rowan said. He has got them written on his cuff. He is up to eleven.')]:[]),
  ...breakfast(S),
  I(f.q_pages_done?"'Light which is given does not run out.' I have read that sentence to the whole chapel. Footnote: Fenn asked for it twice.":'I am sending the small one a book a week. Footnote: it may chew the corners, but only of the poetry.','happy'),
  B(f.night_chapel?"I've made you a stove for down there. Nine fingers' work. It's called Also Patience. I thought that he'd like it.":"I've made you a door. For down there. It opens from both sides.",'happy'),
  P(f.promised_pip?"I watched the first one FOR you. I drew ALL of it. And I saved you a place on the wall, and I saved Tobin one, and nobody's allowed in it.":"It's round. I thought you should know. I saved you a place on the wall. I saved Tobin one too.",'sad'),
  ...finishLetter(),
  n(f.wren_go?'Wren takes it. It is on her way to everywhere. She practises it out loud as far as the end of the pass.':"Wren takes it. She has never been further than the pass. 'Somebody has to say it,' she says. 'Out loud. You can't just POST that.'"),
  W("I said it at the door, before I'd even put my bag down. Exactly how he said it. ...I'll tell you the rest when you've had some tea.",'sad'),
  ...seeds,
  n(f.q_bell_done?"On still nights you can hear Fenn's bell, very faint, from the bottom of the stairs. The Hollow hums along.":'Fenn does Thursdays. He does not say anything at all, all night. The Hollow thinks that he is wonderful.'),
  n("'what did the lamp say to the dark,' it asks you, one Tuesday. Pip has been telling it things."),
  n("You have been thinking about that for a good while. 'Budge up,' you say."),
  n('There is a very long silence. And then, extremely carefully, the whole of the dark budges up.'),
  n('So you sit there, next to it. You have hung the two lamps side by side. The flames lean over to the left, a bit. They look friendlier.'),
  n('EMBERFALL. The Vigil Ending.')];},
hearth(S){const f=S.flags,gone=lost(S).length;return[
  n('Wren runs up for the rest of them. They come down the stairs in the dark, the whole valley, with every lamp that they own.'),
  M("Nine lanterns, two dozen candles, and a night-light shaped like a duck. I haven't written any of it down.",'happy'),
  B('I brought the forge. Some of it. It was heavy.','happy'),n('Everyone waits for him to say sorry. He does not. He looks as surprised as anyone.'),
  n('One by one they set the lamps down round the small cold thing, and step back. No one tells it to take them. Everyone says: here.'),
  H('for me?','surprised'),
  P("You can have my FIRST best blanket too. You have to give it back when it's washing day.",'happy'),
  n('That leaves Also Gladys. Nobody asks you. Nobody even looks at you. You stand there and hold her for a good long while.'),
  n('Then you light her, from the other one, and you put her down with the rest.'),
  H('this one hums.','surprised'),
  n('Nobody else can hear it.'),
  n('The Hollow curls itself round the lights, and does not eat a single one. It has stopped shivering.'),
  ...(gone?[H('these are his. i was keeping them nice. can he have them back.','sad'),
    n(gone===5?'It takes five trips. It puts them down on the stone in front of Aldric, one after another. By the third, he has had to sit down.'
      :gone===1?'It puts something small and bright down on the stone in front of Aldric, like a cat with a mouse, and backs away.'
      :'It puts them down in a row on the stone in front of Aldric, like a cat with mice, and backs away.'),
    ...(kept(S,'name')?[]:[H('al-dric. that one is his as well. it was the loudest.')])]
    :[n('Aldric sits down, and puts down all five of his good things, one after another. He had not noticed until now that they were heavy.')]),
  H('and spoon. he said to hang on to it. but he looks as if he needs it.'),A('SPOON!','surprised'),
  n('Aldric lets the ember go. It goes up like a lark. And he is still there afterwards, looking at his empty hand, astonished.'),
  n('On the top step an old man is holding a door open, in the snow, in his slippers.'),
  R('I had a speech. I have worked on it for thirty years.','sad'),A('Is it long?'),R('It is three words. I was wrong.','sad'),
  n('He seems to have more. It will not come. So he does the only thing that he can think of, and sings, badly, into the wind.'),
  R("'Go as far as far can be. I'll leave a... I'll leave a HAM, you come to...'",'sad'),
  ...both(S,'song',[A('LAMP!','happy'),n('He is in before the end of the line. He has been carrying that for thirty years, so as to have it ready.')],
    [A('Lamp.','surprised'),A("It's LAMP, Ro. It was never... it's lamp. It's always been...",'sad'),
      n('You burned that one yourself, with his hands, in the dark. And here it is. It is hardly even singed.')]),
  ...both(S,'snow',[n("Then he sees the slippers, and he looks round for his coat, and remembers who has got it. 'I was too hot,' he says."),R("You are a LIAR. You were ALWAYS a liar.",'sad')],
    [n("Aldric is in his shirt. The old man takes off his own coat, and puts it round him. 'I'm too hot,' he says. 'Are you?' says Aldric. 'That's lucky.'")]),
  n('You are glad. You really are. You look at the two of them, and you go and stand a little way off, by yourself, at the edge of the snow.'),
  n('And behind you, without any fuss, the sun comes up.'),
  P(f.promised_pip?"It's ROUND! You promised and you're HERE and it's ROUND!":"It's ROUND! I KNEW it might be round!",'happy'),
  WAKE,{wait:1800},
  n('You had meant to say it quietly. But everyone has stopped talking, so they all hear.'),
  n('Nobody says anything clever. After a bit, somebody small gets hold of the end of your sleeve.'),
  P("It's so that YOU'RE not.",'sad'),
  n('Odette is waiting at the inn door with her arms folded. She looks Aldric up and down.'),
  O(f.told_odette?"You'll be Aldric. It's on my hand. I don't know you from a fence post. I'm told that I'm furious with you.":"I don't know you. But I've a table that does. It's been very rude to other people on your account.",'sad'),
  A("That sounds right. ...You were on the ridge, every night. I mean, I was. You were the window.",'sad'),
  O("Was I. Well, somebody said 'back by supper', and I've no idea who. But you're late for it. Sit.",'sad'),
  A('One and a half, please, Odette.','happy'),n('And she laughs. It comes from somewhere a long way down, and it surprises her very much. She pulls out the other chair.'),
  n(kept(S,'bowls')?'He had that one with him the whole time. He looks at the soup as though somebody might take it away.':'He says that he does not know what made him say it. Then he does. You can see it arrive.'),
  ...(f.supper?[n('Rowan puts his head round the door. He says that he has run out of salt. Nobody laughs. Then everybody does.')]:[]),
  R('I have been reading this letter of yours. What do you mean, TEMPERAMENTAL?','angry'),A("'But means well,' Ro. I put 'means well'.",'happy'),
  both(S,'window',A('I could see the lamp from the ridge. I never missed a night. Is the window still stuck?','sad'),n("He stops to look at the flame on the sill, leaning over. 'Somebody ought to see to that window,' says Aldric. 'No,' says Rowan.")),
  both(S,'name',n('He goes all round the inn, telling people his name, and shaking hands. It is a long time since there was anyone to tell it to.'),
    n("Odette writes his name on his hand for him, just in case, in the good ink. 'It worked for me,' she says.")),
  n('And the next table along has a cup on it, upside down. The chair is pulled out, just so. Nobody will say who did it. It was everybody.'),
  I(f.tobin_cook?"In the register it says: TOBIN. LAMPKEEPER. COOK. Odette came in to look at that. She read it twice, and she let it stand.":"In the register, under TOBIN, I left a line for the occupation. People keep coming in and adding to it. I may need a second volume.",'sad'),
  ...(f.pip_keeps?[P("I kept yours all right for you. Cup and everything. You can have it back now. I've got Tobin's to do.",'sad')]:[]),
  f.wren_go?W("I got as far as the end of the pass. Then I thought, I want to see what they're having for breakfast. I'm going TOMORROW.",'happy')
    :W("Twelve. Tobin. You. Him. And the cold one, that's sixteen. I'm counting the cold one. It's small, but it's here.",'happy'),
  ...(f.q_cat_done?[W("Soot took one look at Aldric and SCREAMED for ten minutes. So that's whose cat he is. We're sharing. I get weekends.",'happy')]:[]),
  ...breakfast(S),
  n('The whole valley comes, and everybody brings a chair. Then Pip gets up on a box. There is a joke that wants finishing, and it will be done PROPERLY.'),
  P("What did the lamp say to the dark? ...BOO!",'happy'),F("'Evening.'",'happy'),B("'Sorry.'",'happy'),M("'That'll be two coins.'",'happy'),
  I("'Footnote: see overleaf.'",'happy'),A("'I'll leave a ham.'",'happy'),H("it said, here.",'happy'),
  n('Nobody can agree which one is best. They are still arguing about it when it gets dark. He would have been unbearable about it for WEEKS.'),
  ...finishLetter(),
  n('It does not stay the last page. Everybody wants to put something in. By the time that it goes off on the cart it is forty pages long, with footnotes.'),
  n('You go with it. It is eleven days on the road. You say those words at the door, before you have even put your bag down, and just as he said them.'),
  n("What is said back to you is nobody else's business. But you come home with two new stones in your pocket, and they go up to the high meadow."),
  ...seeds,
  ...(f.sign_crooked?[n('Nobody has ever straightened the sign.')]:[]),
  n('Each house gives one lamp, one night a week. Every Friday the small cold thing brings Also Gladys back to you. It has polished her.'),
  ...(f.marked_door?[n("There are more marks on the Lamphouse door now. Yours. Pip's. One six inches off the floor, marked 'COLD'. And his: 'NOT squashing my hair'.")]:[]),
  n('Most evenings two grey-haired men sit on your step, quarrelling about tea, and telling you that you do the lamps wrong.'),
  n('It is quite loud, your house. It is never quite as loud as it was. You leave a light in the window. It is a habit that you have here.'),
  n('EMBERFALL. The Hearth Ending.')];},
};

const intro=S=>[
  n('Thirty years ago, in the valley of Hollowmere, the sun went halfway down and stopped.'),
  n("Nobody there has seen a morning since. They have learned to live by lamplight, and they do not say 'tomorrow' any more."),
  n('You had never heard of the place. You were sitting on your own front step, a long way off, when Tobin came round the corner, running.'),
  X("{me}! {me}! It's a job! It's a job and it comes with a HOUSE. Read it. No, I'll read it. No, you read it, I've got a stitch.",'happy'),
  n("'KEEPER WANTED,' it says. 'Small valley, long evening. House included.' And on the envelope: 'To whoever is nearest.'"),
  X("I was nearest. You were second nearest. That's practically our names.",'happy'),
  ask('He is hopping from one foot to the other. You have known him since you were both six.',
    ["What's wrong with it?",X("Nothing! There's a king, and it's always dark, and the last one never came back. But the ROOF is sound.",'happy')],
    ["I'll get my coat",X("I've GOT your coat. I've packed your bag. I packed it really badly. We can argue about it on the way.",'happy')],
    ['Why us?',X("Because everyone else is going to say that somebody ought to. ...And I'd be no good at it on my own."),n('He says the last bit to his shoes.')]),
  n('It is eleven days on the road. You have one lantern between you. He names it on the second night.'),
  X("Gladys. Because she's always GLAD to see us. ...Glad. Gladys. I'm wasted on you.",'happy'),
  n('He picks things up as he goes. A flat stone, to show Posy. A better one, to show Arlo. By the ninth day he rattles.'),
  n('He does the cooking, too. You would rather not go into that.'),
  {fade:'out'},{wait:700},{fade:'in'},
  n('So here you are: one cottage, two beds, one small lantern, and a rusty sword that was propping up the window.'),
  n("Tobin goes in first. He always goes in first. There is a crash. 'I'm FINE!' he says."),
  X("There's the stove! The letter said it was temperamental. ...Oh. It just lit. I feel a bit let down."),
  n('He takes the bed by the window, where the draught is. He says that he likes a draught.'),
  X("What did the lamp say to the dark?",'happy'),
  ask('He has his joke face on.',
    ['What?',X("Not telling. It's too good. I'm saving it for when the sun comes up. First one in thirty years! You've got to have something ready.",'happy')],
    ["You haven't got an ending",X("I've got MOST of an ending. I'll have it by the time the sun comes up. First one in thirty years. You've got to have something ready.",'surprised')]),
  X("And whoever's awake has to wake the other one up for it. That's going to be you. You'll have to properly shake me. Promise.",'happy'),
  ask('He has never once woken up the first time that you called him.',
    ['I promise',n('You shake on it. He spits in his hand first. You wish that he had not.')],
    ["I'll use a bucket",X("THAT'S the spirit. Shake on it.",'happy'),n('You shake on it. He spits in his hand first. You wish that he had not.')]),
  n('And then he is outside, on his knees by the fence, with a packet that has lost its label, poking seeds into the ground with his thumb.'),
  X("Could be anything! Could be turnips! I'm making it a SIGN!",'happy'),
  n('Elder Rowan is expecting you in the village, just east of the garden. The mailbox still holds your letter.'),
  flag('intro_done'),quest('main',0)];

const bossTrigger={thornmother:'boss_grove',cinderwyrm:'boss_deep',drownedbell:'boss_tide',king:'boss_king',hollow:'boss_hollow'};
return{
  items,foes,skills,quests,shops,intro,trigger,memories,
  // what his lantern says, once, in the last fight
  lantern:['Also Gladys flares up on your belt, all by herself.', 'You put up your hand. For the second time in your life, you do not miss.'],
  vigil,forgotten,goal,
  // Bosses stand on the map as npcs, so talking to one starts its scene.
  talk:(id,S)=>GRIEF[id]&&S.flags.tobin_gone&&!S.vigil&&!S.flags['grief_'+id]?[flag('grief_'+id),...GRIEF[id](S)]:T[id]?T[id](S):trigger(bossTrigger[id],S)||[n('Nothing answers.')],
  sign:(key,S)=>G[key]?G[key](S):[n('The writing has worn away.')],
  ending:(id,S)=>E[id](S),
};
})();
