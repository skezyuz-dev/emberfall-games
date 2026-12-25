// EMBERFALL side module: the ten places off the main road, the people in them, and Tobin walking beside you.
// Loaded right after story.js; it extends STORY in place. Plain data + pure functions of S, like story.js.
/* FLAGS THE ENDINGS CAN USE (all set here, all optional; a missing flag means it never happened)
   Who can come with a lamp in the last act
     side_tamsin_comes  Nell (npc id tamsin), with the cart, cider and fifty-three coats
     side_oswin_comes   Oswin, with a boat, and sixty-one people who kept a lamp up for him
     side_della_comes   Della, floury and furious, with a lantern off every sail
     side_quill_comes   Quill, who has not been out of doors for thirty years
   Quests finished: q_orchard_done q_ferry_done q_mill_done q_stars_done q_friend_done
   Their own brave acts, once the player has heard of them: nell_act oswin_act della_act quill_act
   The bench (q_friend, High Meadow, sign high_meadow_view). It faces the lake and the lamps: AWAY from the sunrise.
     bench_built   built with Tobin              bench_alone   finished by the player after he died
     bench_promise 'I will be there' for the first morning, or bench_tease 'Not if you do the toast'
     bench_afraid  asked if he was frightened, or bench_quiet  sat and said nothing
     bench_list    the paper under it has been read. Last line: 'If I am late, start without me. It goes cold.'
   What he leaves about the place
     hy_rung  Nell's ladder, a rung tied on with his bootlace (she calls him Ladder)
     hy_vinegar he drank the whole mug of vinegar so that Nell would not feel a fool
     hy_gerald the scarecrow at the last milestone, which he named Gerald     coat_left  Gerald still has the yellow coat
     hy_stone eleven skips off the pier; stone_lie = you said twelve      button_won Oswin paid up: his fourteen was really nine
     hy_hand  a white handprint on Della's millstone (she calls him Noon)     mill_stopped she has stopped the mill for him, until sunrise
     hy_toast his constellation, The Toast, on Master Ambry's cords (Quill gave it 2, then 10)
     hy_face  he pulled a face at the slow glass     glass_goodbye  the glass has given it back
     hy_weed  his own label in the king's garden, 'TOBIN. (Weed.)'
     glass_cross / glass_thanks  what you said when he knocked you clear in the Glass Cave
     hy_corner his seeds by the crooked sign in the garden have come up, in the shape of an N (or a Z)     hy_notch his height on Nell's oldest tree
     hy_tune   he hummed along with the singing stones; tune_back = after he died, they hummed it back     kept_stone the good flat stone, not thrown yet
   STORY.ending is wrapped at the bottom of this file: who comes, and the bench, go in after 'They put him in the high meadow'.
   Other: stagmaw_down post_found post_delivered linnet_letters (Linnet is alive and has a small loud daughter)
     miners_met names_back (you wrote the lost names back on the king's labels) apple_aldric / apple_rowan (who got the second apple) */
const SIDE=(()=>{
const mk=who=>(say,mood)=>mood?{who,mood,say}:{who,say};
const n=mk(null),Y=mk('friend'),N=mk('tamsin'),O=mk('oswin'),D=mk('della'),Q=mk('quill'),F=mk('fenn'),M=mk('mara'),R=mk('rowan'),A=mk('aldric');
const give=(item,k=1)=>({give:item,n:k}),take=(item,k=1)=>({take:item,n:k}),flag=f=>({flag:f}),quest=(q,stage)=>({quest:q,stage}),sfx=s=>({sfx:s});
const ask=(q,...opts)=>({q,choice:opts.map(([t,...go])=>({t,go}))});
const has=(S,id)=>(S.items&&S.items[id])||0,pick=(arr,S)=>arr[(S.day||0)%arr.length];
const here=S=>!S.flags.tobin_gone&&!S.vigil,gone=S=>!!S.flags.tobin_gone;
const hy=(S,...steps)=>here(S)?steps:[],after=(S,...steps)=>gone(S)?steps:[];
const pair=(S,...steps)=>S.coop&&here(S)?steps:[]; // co-op, both alive
const light=(S,...steps)=>S.coop&&gone(S)?steps:[]; // co-op after his death: only the player hears him
const state=S=>{const f=S.flags;return f.hollow_down?5:f.king_down?4:f.long_night_done?3:f.spark_grove?2:f.met_rowan?1:0;};
const lamps=S=>[1,2,3,4,5,6].filter(i=>S.flags['mem_'+i]).length;
const shop=(id,label)=>ask(label,['Let me see',{shop:id}],['Not today']);
const talks={},signs={},triggers={},friendAt={}; // filled in below, wired into STORY at the end

/* ------------------------------------------------ data ------------------------------------------------ */
Object.assign(STORY.items,{
  cider:{name:'Homecoming Cider',desc:'Pressed for somebody. Drunk by whoever is here. Restores 90 HP and 15 MP.',type:'use',price:80,heal:90,mp:15},
  loaf:{name:'Mill Loaf',desc:'Dense. Heroically dense. Restores 70 HP.',type:'use',price:40,heal:70},
  starlight:{name:'Bottled Starlight',desc:'Only lamplight that has been up a mountain. Restores 60 MP.',type:'use',price:90,mp:60},
  white_apple:{name:'White Apple',desc:'It has never seen the sun. Nobody told it. Restores 200 HP and 40 MP.',type:'use',price:0,heal:200,mp:40},
  other_apple:{name:'The Other Apple',desc:"There were two on the tree. This one is labelled 'R'. It is not yours to eat.",type:'key',price:0},
  linnet_letter:{name:'Letter from a Lining',desc:"Four quick stitches had it shut. It begins, 'Mum. I left the coat on purpose.'",type:'key',price:0},
  ticket:{name:'Ticket No. 62',desc:'One crossing of Stillwater. Paid for by a whole street. Never punched.',type:'key',price:0},
  clear_glass:{name:'Clear Glass',desc:'A disc of crystal, as clear as water. It shows what is there now, for a change.',type:'key',price:0},
  postbag:{name:'The Post',desc:'Thirty years of letters, with tooth marks. Mara, at the shop, would know whose they are.',type:'key',price:0},
  bench_plank:{name:'Applewood Plank',desc:'For the back of a bench. It is bent. Tobin says that it has character.',type:'key',price:0},
  bench_bolts:{name:'Four Brass Bolts',desc:'They held up a ferry. They ought to manage a bench.',type:'key',price:0},
  brass_button:{name:'Brass Button',desc:"Off a ferryman's cuff. The stake in a bet. Tobin won it, and nobody told him.",type:'key',price:0},
  coat_oil:{name:'Ferry Oilskin',desc:'Made for bad weather by people who had met some. Pockets full of old tickets. +5 defence.',type:'armor',price:260,def:5},
  sword_bill:{name:'Mill Bill',desc:"Corin's steel for dressing millstones, ground to an edge. +8 attack.",type:'weapon',price:320,atk:8},
  sword_tine:{name:'Tine Blade',desc:'One point of an antler, given and not taken. It hums near a lit lamp. +10 attack.',type:'weapon',price:480,atk:10},
});

const mv=(name,mult,kind,weight,text)=>({name,mult,kind,weight,text});
// Strength is set against a foe of the main story met at the same level, so that these stay fair whenever those are re-tuned.
const foe=(name,near,hp,atk,def,spd,xp,gold,drop,intro,moves,boss)=>({name,hp:Math.round(STORY.foes[near].hp*hp),atk:Math.round(STORY.foes[near].atk*atk),def,spd,xp,gold,drop,intro,moves,...(boss?{boss:true}:{})});
Object.assign(STORY.foes,{
  scarecrow:foe('Scarecrow','thornling',1.05,1,2,6,24,10,[['seed_gourd',.2],['salve',.2]],'A scarecrow turns its head. You had been quite sure that it was only a scarecrow.',[
    mv('Pruning Hook',1,'hit',4,'It swings a hook, stiffly, as if you were a branch.'),
    mv('Shoo',.6,'multi',2,'It flaps both arms at you. It has mistaken you for a crow.'),
    mv('Stand Very Still',1,'guard',1,'It stands very still. It is extremely good at it.')]),
  glassback:foe('Glassback','golem',.85,.95,10,3,56,22,[['ironore',.35],['tonic',.15]],'A piece of the wall opens one eye. It heard you ring.',[
    mv('Shard Tail',1,'hit',4,'A tail full of broken window comes round low.'),
    mv('Glass Over',1,'guard',1,'It tucks in its feet, and there is only a rock there, with you in it.'),
    mv('Late Reflection',1.8,'surge',1,'It has not moved. But in the glass on its back, it already has.')]),
  moth:foe('Lamp Moth','frostling',.9,1.05,7,12,60,24,[['tonic',.2],['starlight',.06]],'Something soft and enormous comes down towards your lamp.',[
    mv('Wing Dust',1,'hit',4,'A wing as wide as a door goes past, and through you.'),
    mv('Sip of Light',.85,'drain',2,'It puts out a long, curled tongue, and drinks from your lantern.'),
    mv('Flutter',.65,'multi',2,'It bats at the light, and you are holding the light.')]),
  stagmaw:foe('Stagmaw','cinderwyrm',.9,1.03,9,8,340,220,[['greatsalve',1],['starlight',1]],'The antlers lift, and all the letters in them rustle.',[
    mv('Tine Sweep',1.05,'hit',4,'The antlers come round like a gate in a gale.'),
    mv('Read Aloud',.75,'multi',3,"Paper everywhere. 'Dear all.' 'Dear Mum.' 'Is anybody there?' Every one of them cuts."),
    mv('Eat the Lamp',.8,'drain',2,'It takes the light off you delicately, as if from a flat hand.'),
    mv('Folded',1,'guard',1,'It folds its legs under it, and lowers its head, and will not be moved.'),
    mv('Last Post',2,'surge',2,'It puts its head down. One hoof scrapes the road. It is listening for a horn.')],true),
});

Object.assign(STORY.quests,{
  q_friend:{name:'Front Row Seats',stages:[
    'Tobin wants a bench for the first sunrise. Find him a view: the High Meadow, east of the north pass. Then south-west, to the cliff.',
    'Get a plank from Nell in Windfall Orchard, west of the garden, and bolts from Oswin on Stillwater Shore, south of the marsh.',
    'You have a plank and four bolts. Go back to the view on the High Meadow, in the south-west corner, and build the bench.']},
  q_orchard:{name:'Fifty-Three Coats',stages:[
    'Look for a scarecrow in a yellow coat, at the last milestone of the Old Post Road. The road leaves Whisperwood to the east.',
    'Take the letter from the coat back to Nell, in Windfall Orchard, west of your garden.',
    "Meet Nell in the Cider Barn, in the north of Windfall Orchard. Open the cask that is marked 'Linnet, year one'."]},
  q_ferry:{name:'Number Sixty-Two',stages:[
    'Find the passenger book on the table in the Beached Ferry, on the east side of Stillwater Shore.',
    'Take ticket number 62 back to Oswin, just north of the ferry on Stillwater Shore.']},
  q_mill:{name:'The Stopped Mill',stages:[
    'Look on the table in the Stopped Mill, on the High Meadow. Corin used to say something in the mornings. Della has lost it.',
    'Read Della what is written on the table. She is there in the Stopped Mill, on the High Meadow.',
    "Start the mill. Work the levers at the gears, on the east side of the mill, in the order of Corin's morning drill."]},
  q_stars:{name:'Nothing, Again',stages:[
    'Fetch a disc of clear glass for Quill, from the heart of the Glass Cave. The way in is through the north of the mine.',
    'Look at the cords that Master Ambry left on the north wall of the Blind Observatory, on Frostpeak.']},
});
Object.assign(STORY.shops,{tamsin:['cider','salve','seed_gourd','seed_moonberry'],della:['loaf','stew'],quill:['starlight','tonic']});

// One plain line for every new sign, trigger and person: what is left to see when nothing more is happening there.
const base={
  orchard_sign:'WINDFALL ORCHARD. Under it, smaller: MIND THE SCARECROWS. Under that, smaller still: THEY MEAN WELL.',
  old_road_sign:'THE OLD POST ROAD. LETTERS, PARCELS, PASSENGERS. NEXT COACH: and then a space, rubbed quite smooth.',
  lakeshore_sign:'STILLWATER SHORE. FERRY. QUEUE ON THE LEFT. Somebody has oiled the hinges.',
  high_meadow_sign:'THE HIGH MEADOW. LOVELY VIEW. A second hand has added: WINDY.',
  glass_cave_sign:'GLASS CAVE. PLEASE DO NOT TAP. IT TAPS BACK.',
  observatory_sign:'THE OBSERVATORY. OPEN ALL NIGHT. Someone has added up what that comes to, and written: SORRY.',
  greenhouse_sign:'THE WINTER GARDEN. STAFF AND BROTHERS ONLY.',
  hearthgarden_tobin:"A crooked sign, by a patch of bare earth. 'TOBIN'S CORNER. DO NOT DIG. SOMETHING IS GOING TO HAPPEN HERE.'",
  orchard_tree:'The oldest tree in the orchard. The bark is worn smooth at the height of a child sitting down.',
  orchard_gate:'A gate, propped open with a brick. The brick has been there for so long that it has a snail.',
  orchard_scarecrow:"A scarecrow in a sea captain's coat. All the buttons have been polished.",
  cider_barn_press:'The press is clean, and oiled, and ready. It smells of thirty autumns, all of them the same one.',
  cider_barn_ledger:'A ledger. Fifty-three names, and a barrel for each, every year. The column that says COLLECTED is empty.',
  cider_barn_cask:"'LINNET, YEAR ONE.' There is no dust on it. There is dust on everything else.",
  old_road_posthouse:'A table, laid for a coachload. The roof fell in a long time ago, and nobody has moved the forks.',
  old_road_coach:'The 9.15. It is not going to be.',
  old_road_mile1:'A milestone. HOLLOWMERE, 1. Somebody has patted it so often that the top is shiny.',
  old_road_mile2:"A milestone. HOLLOWMERE, 2. Scratched underneath, low down: 'are we there yet'.",
  old_road_mile3:'The last milestone. HOLLOWMERE, 3. On the other side, where the next place ought to be, it is blank.',
  lakeshore_deck:'A ferry, on its side, on the sand. A gull has the best cabin.',
  lakeshore_board:'STILLWATER FERRY. DEPARTS: FIRST LIGHT. DELAYED BY: 30 YEARS. WE APOLOGISE.',
  lakeshore_isle:'A stone woman, up to her knees in the lake, with candles round her. She used to be in the market square.',
  lakeshore_pier:'The pier goes out a good way, and then stops, as if it had thought of something.',
  ferry_bunk:'A bunk, made very neatly. The whole cabin is on its side, so it has been made up the wall.',
  ferry_log:"The passenger book. Sixty-two names. A gull has added a comment.",
  ferry_wheel:"The wheel still turns. Somewhere under you a rudder scrapes on dry sand, trying its best.",
  high_meadow_view:'A long way down, the lake, and the lamps. You could look at it for a while.',
  high_meadow_stones:'Tall stones, with holes worn through them. When the wind gets up, they hum.',
  high_meadow_post:'A post, with a bit of red wool caught on it. It points at the wind.',
  high_meadow_tarn:'A small, black, round pool. The sky is in it, the right way up for once.',
  windmill_stone:'The top stone. It weighs as much as a horse, and it used to dance.',
  windmill_gear:'Three iron levers, worn bright by one pair of hands.',
  windmill_table:'A table, covered from edge to edge in small, idle handwriting.',
  glass_cave_heart:'A tall, clear piece of glass, in the shape of nobody in particular.',
  glass_cave_wall:'The glass is slow. It gives you back, but it takes its time over it.',
  glass_cave_camp:"A camp for one, laid out for two. There are two cups.",
  observatory_lens:'A telescope as long as a street. It is pointed at the sky, out of habit.',
  observatory_charts:"Charts of the stars. Each one is dated, and each one is blank, and each one is signed 'Quill'.",
  observatory_wall:'Hundreds of knotted cords, hung up in rows, with a brass tag on each. Knitting, perhaps. It does not seem to be a scarf.',
  greenhouse_tree:'A white apple tree, under glass, in the middle of a mountain, in the snow.',
  greenhouse_beds:'Kitchen beds, all dug and labelled. The king has beautiful handwriting, and is bad at carrots.',
  greenhouse_bench:'A log, for sitting on. It has been worn down at one end only.',
};

/* ------------------------------------------------ Nell, and the coats ------------------------------------------------ */
const plank=S=>S.quests.q_friend===1&&!has(S,'bench_plank')?[
  ...(here(S)?[
    Y("Nell. Have you got a plank? A good one. It's for leaning on.",'happy'),
    S.flags.hy_rung?N("There's the side off the ladder you broke, Ladder. You can have that. You've paid for it in dignity."):N("There's a side off my old ladder. You can have that."),
    n('He holds it up to his eye and looks along it. It curves off gently to one side, like a dog that has heard its name.'),
    Y("It's bent."),N("It's got character."),Y("I'll TAKE it.",'happy')]:[
    N("He asked me for a plank. Weeks back. I said I'd look one out, and I did, and I forgot to say.",'sad'),
    n('She has sanded it. She has sanded it a good deal more than a plank needs.')]),
  give('bench_plank'),...(has(S,'bench_bolts')?[quest('q_friend',2)]:[n('Next: bolts. Oswin, on Stillwater Shore, south of the marsh, has a whole ferry that he is not using.')])]:[];
const nellIdle={
  early:[[N('Row six is late this year. Row six has been late for thirty years. I have given up mentioning it to them.')],
    [N("They never fall, you know. Not one. They got as far as nearly, and the sun stopped, and they've been nearly ever since.",'sad')],
    [N("I don't leave the gate. It isn't a rule. It's only that somebody ought to be in.")]],
  late:[[N("I've sent a jug down to the inn. I've sent one to that Bram. I've sent one to a man I don't even like. It's marvellous.",'happy')],
    [N('The scarecrows have stopped walking off. I took their coats back in, and I told them all why. I felt a fool. They stood up straighter, though.')],
    [N("Vinegar's going well. Eleven barrels. There isn't an onion in this valley that's safe.",'happy')]],
  end:[[N('One came down, this morning. An apple. All by itself. I heard it. I went and stood by it for a bit.','surprised')]]};
talks.tamsin=function(S){
  const f=S.flags,q=S.quests.q_orchard;
  if(!f.met_tamsin)return[
    n('A woman is up a ladder, polishing an apple with her sleeve. She does not pick it. She moves along, and starts on the next one.'),
    N("Mind the scarecrows. They've taken to walking about. I expect it's a phase."),
    ...hy(S,Y("She polishes them ON the TREE. Can I have a go? I'm going to have a go."),
      n('He goes up the other side of the ladder. There is a creak, and a short pause, and then there is a good deal less ladder.'),
      Y("I'm fine!"),N('That was my good ladder.','angry'),Y("I'll mend it. I'm brilliant at mending.",'happy'),
      n('He ties the rung back on with a bootlace. She looks at the knot for some time.'),
      N("Right. You're called Ladder now. You owe me one.",'happy'),flag('hy_rung')),
    N("I'm Nell. Four hundred trees. I press them and barrel them, and then I keep it safe."),
    ask('She says safe as if somebody were coming for it.',
      ['Safe from what?',N("From being drunk, mostly.")],
      ['Could we buy some?',N("It's not for sale. It's for when they come home.")]),
    n('Every scarecrow in the rows is wearing a good coat. No two of them match.'),
    N("When folk gave up on the evening and left, they'd each leave a coat with me. So as to have something to come back for."),
    N("Fifty-three coats. I hadn't the pegs. So I put them up on sticks, and then it was a bit like having people in.",'sad'),
    N('There is one I want back. Yellow, patched elbow. My Linnet\'s. It got down off its pole on Tuesday, and it went after her.','sad'),
    ask('She has gone back to the apple. It is already very clean.',
      ['Where did she go?',N("Out by the Old Post Road, twelve years since. East side of Whisperwood. I'd go myself, only I've the apples to think of.",'sad')],
      ['We will fetch it',N("East side of Whisperwood, the Old Post Road. I'd go myself. Only somebody ought to be in.",'sad')]),
    flag('met_tamsin'),quest('q_orchard',0),...plank(S)];
  if(q===1)return[
    ...(f.coat_left?[
      n('You tell her where it was standing. You tell her that you left it the coat.'),
      N("All the way to the last stone. ...That's further than I ever got.",'surprised'),
      N("No, you did right. I'd only have put it back up on a pole.",'sad')]:[
      n('She holds the coat up by its shoulders. It is a good deal smaller than she has been making it sound.'),
      N("I'd got her taller. You do, don't you. You go on letting the hem down.",'sad')]),
    n('Then you give her what was in the lining.'),
    n("'Mum. I left the coat on purpose. You'll think that I'm cold and that I'm coming back for it, and you'll be cross.'"),
    n("'Cross is easier. I have noticed that about us. I'm not cold. I am all right. I'm only going to see what there is.'"),
    n("'Don't keep the cider for me. It's DRINK, Mum. It's for drinking. All my love, and I took the good scissors. Linnet.'"),
    N("Twelve years I've been brushing round that lining. I felt it crackle. I thought it was only the cold in it.",'surprised'),
    N('...She DID take the good scissors.','sad'),
    ...hy(S,Y("You could open one. Just one. Just to see how it's getting on.")),
    take('linnet_letter'),N("Well. Come into the barn. Bring a mug. I'm not doing it by myself.",'sad'),quest('q_orchard',2),...plank(S)];
  if(q===2)return[N("In the barn. The cask by the wall, 'Linnet, year one'. I'll be along. I'm only washing a mug. I've been washing it for a while.",'sad'),...plank(S)];
  const body=[];
  if(f.post_found&&!f.linnet_letters&&f.q_orchard_done)body.push(
    n('You sort through the post on the way up the lane. Eleven of them are in the same handwriting. They all say NELL, WINDFALL, underlined.'),
    n("'Mum. You've not written, so I expect that you're still cross.' 'Mum, still cross?' 'Mum, it's a girl. She has your chin. She SHOUTS.'"),
    N("I never got one. I never got ONE. I thought that she... eleven years. I thought that she was just done with me.",'sad'),
    n("The last one is four months old. 'She's four. She wants to know if you're real. I said, oh yes. You could hear her from here.'"),
    n('Nell sits down on the bottom rung. She reads it again. Then, all by herself, among four hundred trees, she shouts.'),
    N("I'M REAL!",'happy'),n('A good many birds leave.'),
    flag('linnet_letters'),{gold:150},give('cider',2),sfx('quest'));
  else if(gone(S)&&!f.nell_remembers)body.push(
    n('She is not up the ladder. She is sitting at the foot of it, with a bootlace in her hand.'),
    N(f.hy_rung?"It came undone. I was up there, and I felt it go. I came down and tied it again, just the way he had it. It's a terrible knot.":'He only came up the once, by himself, to ask about a plank. The one in the orange coat. You could hear him laughing from the road.','sad'),
    ...(f.hy_vinegar?[N("He drank that vinegar. The whole mug. So as I'd not feel a fool. I've thought about that mug all week.",'sad')]:[]),
    N("I'll not put his coat on a stick. I want you to know that. I've learned that much.",'sad'),
    n("There is a new barrel by the barn door. On it, in chalk: 'TOBIN. DRINK THIS ONE FIRST.'"),
    ...light(S,Y("She spelled it right and everything.",'happy')),
    give('cider',2),flag('nell_remembers'));
  else if(f.q_orchard_done&&state(S)===3&&!f.nell_act)body.push(...(f.nell_early?[
    N("The night it went dark, I could see it from the gate. All of your lights, going out. And I'd fifty-three good coats, on sticks.",'sad'),
    N("The horse wouldn't go. I don't blame him. So I got between the shafts myself.",'happy'),
    n('It is two miles. It was pitch black, and she had not been out of that gate for twelve years. She does not mention any of that.'),
    N("There was a baby in that inn with nothing on its feet. It's got a sea captain's muffler now. Nobody asked me whose.",'happy'),
    ...hy(S,Y("Nell. You pulled a CART. In the DARK."),N("Well, somebody had to be out, for once. Close your mouth, Ladder.",'happy'))]:[
    N("I've been thinking about that dark. Folk sat there shivering, and me with a barn full of coats. Never again.",'angry'),
    N("The cart's loaded. It stands by the gate. The next time that a light goes out down there, I'm coming. Horse or no horse.",'happy')]),
    give('cider',3),flag('nell_act'));
  else body.push(...pick(nellIdle[state(S)===5?'end':f.q_orchard_done?'late':'early'],S));
  if(q===0)body.push(N("The yellow coat. The last milestone on the Old Post Road, if I know her. She always did go right to the end of a thing.",'sad'));
  return[...body,...plank(S),...(f.q_orchard_done?[shop('tamsin','She waves a hand at the barrels. It is still a new thing, and she enjoys it.')]:[])];
}
const openCask=S=>[
  n("'LINNET, YEAR ONE.' Nell has put on her good shawl. She looks at the cask as you would look at somebody asleep."),
  n('She has brought a mallet, and '+(here(S)?'three mugs.':'two mugs. Then she looks at them, and goes back, and fetches a third one.')),
  sfx('open'),{wait:400},n('She pours one. She drinks it. She drinks all of it, slowly, to the bottom.'),
  N('...That is vinegar.','surprised'),
  n("She opens year two. She opens the captain's, and the twins'. She goes along the whole wall, faster and faster."),
  sfx('open'),{wait:250},sfx('open'),{wait:250},sfx('open'),
  ...hy(S,n('Tobin has been handed a mug of it. She is looking at him. He drinks it, the whole mug, and one of his eyes shuts by itself.'),
    Y("It's... bold.",'surprised'),flag('hy_vinegar')),
  N("Thirty years! I kept it so well that nobody ever GOT any!",'happy'),
  n('She laughs until she has to hold on to the wall. For a while it is not laughing. Then, after a while longer, it is again.'),
  n("There is one cask left, at the back. This autumn's. There is no name on it. She had not made up her mind."),
  N("Well. You're here."),
  sfx('water'),n('You have never sat on a wall that had been in the sun all day. That is what it tastes of.'),
  ...hy(S,Y("Oh, that's not FAIR. That's what it's supposed to... Nell. Nell, that's the best thing I've ever had in my mouth.",'happy'),
    N("Then have another, Ladder, and stop talking.",'happy')),
  ...pair(S,n('You clink mugs. He counts to three, for luck, and goes on two.')),
  N("From now on I press it, and it goes. That week. Whoever's in.",'happy'),
  give('cider',3),{gold:80},sfx('quest'),flag('q_orchard_done'),flag('side_tamsin_comes'),...(S.flags.long_night_done?[]:[flag('nell_early')]),quest('q_orchard','done')];

/* ------------------------------------------------ Oswin, and the sixty-second ticket ------------------------------------------------ */
const bolts=S=>S.quests.q_friend===1&&!has(S,'bench_bolts')?[
  ...(here(S)?[
    Y("Oswin, could we have some bolts? Four. It's for a bench. It's for the sunrise."),
    O('She has four hundred and six, and she is not going anywhere this evening. ...Four hundred and two.','happy'),
    Y("I'll save you a place on it."),O('I should like that. I have been standing up for thirty years.','happy')]:[
    O('He came to me about some bolts. For a bench. I had them ready. I polished them. I do not know why I polished them.','sad')]),
  give('bench_bolts'),...(has(S,'bench_plank')?[quest('q_friend',2)]:[n('Next: a plank. Nell has plenty, in Windfall Orchard, west of your garden.')])]:[];
const osIdle={
  early:[[O('I wind the watch every evening. It is always every evening. It has made me very regular.')],
    [O('Kindly do not lean upon the ferry. She is resting.')],
    [O("There is a fisherman, round by the reeds. I believe that he is angry with me. We wave.",'sad')]],
  late:[[O('Sailings are twice daily. It is a rowing boat. I have put up a rope, so that people can queue.','happy')],
    [O('A woman brought a goose across. It was the same goose, she said. I do not think that it can have been. I gave it half fare.','happy')],
    [O('I sat down today. On the job. Four minutes. Nobody drowned.','surprised')]],
  end:[[O('First light. Next sailing. I have thirty years of apologies to make, and I am going to be on TIME.','happy')]]};
talks.oswin=function(S){
  const f=S.flags,q=S.quests.q_ferry;
  if(!f.met_oswin)return[
    n("A big, tidy man in a ferryman's cap is looking at his watch. Behind him there is a ferry. It is on its side, on a sandbank."),
    O('Good evening. The next sailing is at first light. You are in excellent time.'),
    ...hy(S,Y("When was the last one?"),O('Thirty years ago. We are running a little behind.'),
      Y("I like him. I like him so much.",'happy')),
    ask('He straightens a sign that says QUEUE HERE. There is nobody else on the beach.',
      ['What happened to the ferry?',O('She did eleven crossings in one night, and she was only built for two. She is having a rest.')],
      ['Is this a lake?',O('It came up the night that the evening stuck, and it never sat down again. Nobody has told Ilse. She says that there is no lake.')]),
    O("When the water rose I took the street across. In the dark. I'd sold sixty-two tickets. I punched sixty-one.",'sad'),
    O("So I went back. I looked for whoever it was until the hull went. I called out. I did not know what name to call.",'sad'),
    O('And I have waited here ever since, in case they should turn up. One would not like them to find nobody.','sad'),
    ask('He says it as if it were a perfectly ordinary thing to do with thirty years.',
      ['Is there a list?',O('There is a passenger book, aboard, on my table. I have not been aboard. I have not felt that I ought.','sad')],
      ['Sixty-one is a lot of people',O('Yes. People say that. It is very kind of them. There is a book, aboard, on my table. It would say who. I have not looked.','sad')]),
    flag('met_oswin'),quest('q_ferry',0),...bolts(S)];
  if(q===1)return[
    ask('He sees the ticket in your hand. He takes off his cap.',
      ['Give it to him',n('He reads the number. He turns it over, and reads the back.')],
      ['Ask who was on the last boat',O('Sixty-one. And... well, and myself. One does not count the crew.'),n('He hears himself say it. You give him the ticket.')]),
    n("'Oswin. From all of us. He never has a day off. SOMEBODY MAKE HIM SIT DOWN.' Every letter is in a different hand."),
    O("I looked under all of the benches. I shouted, 'Is anybody there?'",'surprised'),
    O('And there WAS somebody there.','sad'),
    ...hy(S,n('For once Tobin does not say anything. He goes and stands next to him, on the side that the wind is coming from.')),
    n('Oswin gets out his punch. It has rusted. He needs both hands. It makes a very small click.'),{wait:500},
    O('Sixty-two. All across.','sad'),
    O("They will have waited, you know. On the other side. They'd have put a lamp up. I never looked. I was facing the wrong way.",'sad'),
    n("So you hang the ferry's own lamp up on the landing, and light it. You all stand there, feeling foolish."),
    sfx('fire'),{wait:1100},n('And a long way off, across all that black water, somebody lights one back.'),
    {wait:500},n('Then another. Then a whole street of them.'),
    ...hy(S,Y("There's PEOPLE over there! Oswin! They've LEFT IT ON!",'surprised')),
    O('Good heavens. ...I believe that I had better get the small boat out.','happy'),
    take('ticket'),give('coat_oil'),{gold:120},sfx('quest'),flag('q_ferry_done'),flag('side_oswin_comes'),...(f.long_night_done?[]:[flag('oswin_early')]),quest('q_ferry','done'),
    n('The oilskin was the spare. He makes you do up all of the buttons.'),...bolts(S)];
  const body=[];
  if(gone(S)&&!f.oswin_remembers)body.push(
    n('Oswin has taken off his cap. He has not worked out what to do with it.'),
    O('People expect me to say something about crossings. I do not do that sort. I am only boats.','sad'),
    ...(f.oswin_bet?[
      O('I owe him a button. We had a wager. He was to beat my record, before the sun came up. Fourteen skips, I told him.'),
      O('It was nine. I made up the fourteen. He did eleven, off the end of that pier. I was watching. I never said.','sad'),
      O('He went home thinking that he had lost.','sad'),
      give('brass_button'),flag('button_won'),n('He has chalked it on the notice board, in letters a foot high. RECORD: 11. H.'),
      ...light(S,Y("I KNEW it! I knew it wasn't fourteen! Nobody does FOURTEEN!",'happy'))]:[
      O('I have put him down in the book. Number sixty-three. I have not ticked it. It only means that there is a seat.','sad')]),
    give('greatsalve',2),flag('oswin_remembers'));
  else if(f.q_ferry_done&&state(S)===3&&!f.oswin_act)body.push(...(f.oswin_early?[
    O('I was half way over when your lights went out. I had not been on the water for thirty years. My hands were rather bad.','sad'),
    O("It came across the lake behind me, and it was very cold. I'm told one must not look. I looked. Then I rowed.",'sad'),
    O("I sang out, 'One to come!' And sixty-one people stood in the shallows, with lamps, up to their waists, and made a sort of... slipway."),
    n('He takes out his handkerchief, and folds it, and puts it back.'),
    O('It would not come past them. I was in time for supper.','happy')]:[
    O('I have been across. By myself. My hands were rather bad. But one simply sings out, and rows towards the lamps.'),
    O("They were in the shallows, up to their waists. I had said that I'd be along directly. They said, 'You took your time.'",'happy')]),
    ...hy(S,Y("You did it. You sat down in a boat and you DID it.",'happy'),O('I sat down the whole way. It is how rowing works. I had forgotten.','happy')),
    O('They have asked if there is anything they can do for whoever sent the lamp. I said that I would let them know.'),
    give('greatsalve',2),flag('oswin_act'));
  else if(f.hy_stone&&here(S)&&!f.oswin_bet)body.push(
    O('I saw you at the pier. Skimming. Eleven, was it? Hm. My own record is fourteen.'),
    Y("FOURTEEN? No. Show me. No, don't, I'll cry."),
    O("I'll wager you this button that you can't beat it before the sun is up."),
    Y("You're ON. I'm going to practise until my arm comes off.",'happy'),n('Oswin looks out over the water, with great attention, at nothing.'),flag('oswin_bet'));
  else body.push(...pick(osIdle[state(S)===5?'end':f.q_ferry_done?'late':'early'],S));
  if(q===0)body.push(O('The passenger book is on my table, aboard. She is open. Mind the floor. It is mostly wall.'));
  return[...body,...bolts(S)];
}


/* ------------------------------------------------ Della, and the long night of the mill ------------------------------------------------ */
const deIdle={
  early:[[D("Thirty years, and I've not got used to the quiet. You'd think you would. It's not even a quiet. It's just no mill.",'sad')],
    [D("I can hear you perfectly well. I just don't think that it was worth saying.")],
    [D("The sheep up here have all got one side longer than the other. It's the wind. Don't tell them, they're sensitive.")]],
  late:[[D("Can't hear a word you're saying! ISN'T IT LOVELY!",'happy')],
    [D("I started her at noon today. Slept right in. I lay there and thought, well, it's not morning till I say so.",'happy')],
    [D("Bread's better. I say that it's better. It's the same bread, but it's not so quiet when you chew.")]],
  still:[[D("She's stopped, yes. Till morning. It's only manners. You go on. You've things to do.",'sad')]],
  end:[[D("I've oiled everything twice. When it comes up, I want him to be able to hear it from wherever he is. Both of them.",'sad')]]};
talks.della=function(S){
  const f=S.flags,q=S.quests.q_mill;
  if(!f.met_della)return[
    D("If you're selling, I'm deaf. If you're not, I'm Della."),
    ...hy(S,Y("Your mill's stopped."),D("I KNOW it's stopped. I stopped it.",'angry'),Y("There's loads of wind, though."),D('And there was I thinking that my hat was haunted.')),
    ask('Outside, the wind is leaning on the sails. In here, nothing moves at all.',
      ['Is it broken?',D("There's not a thing wrong with it. It's got a brake, and the brake's on.")],
      ['Why did you stop it?',D("Because that's what you do.")]),
    D("When somebody dies, you stop the mill. It's only manners. And you start it up again at the next sunrise. That's the rule."),
    D('My Corin went on a Thursday, about tea time. I put the brake on, and I sat down here to see the night out.','sad'),
    n('You do the sum. You wish that you had not.'),
    ...hy(S,n('Tobin opens his mouth. For the first time since you have known him, nothing comes out of it.')),
    D("It's been a very long night.",'sad'),
    ask('She brushes some flour off the table that has not been there for thirty years.',
      ['What was he like?',D("Idle. Lovely. He never got up before noon in his life.",'happy')],
      ['You could start it anyway',D("I could not. It's not morning. I'd know if it was morning. I'd be the FIRST to know.",'angry')]),
    D("I'd shout up the stairs that it was morning. And he'd shout something back, and I'd throw a loaf at him. Every day.",'happy'),
    D("I can't get it back, what he said. I've had the rest of him by heart, all this time. Just not that.",'sad'),
    D("It'll be on that table somewhere. He wrote on everything. I've not liked to look."),
    ...hy(S,Y("Noon's a perfectly good time to get up, by the way."),D("Oh, there's another one. I'm going to call you Noon.",'happy')),
    flag('met_della'),quest('q_mill',0)];
  if(q===1)return[
    n("You read it to her, off the table, under the ring that his mug left. 'It is morning when I say so.'"),
    D("'It's morning when I...'",'surprised'),
    n('The laugh gets out of her before she can stop it. It is a big, rusty, astonished noise, and it frightens a pigeon.'),
    D("He never SAW a sunrise! Not one! He used to say that he'd heard they were very nice!",'happy'),
    D("And I've sat here for thirty years, waiting for the sun to say it. It was never the sun that said it.",'sad'),
    ...hy(S,Y("So who says it now?"),n('She looks at him for quite a long time.')),
    D("...Right. RIGHT. It's Thursday, and I'm up. It's morning. I say so."),
    D("It takes two. He'd do the levers, and I'd do the shouting. The order's on the table. Do NOT touch the brake first."),
    quest('q_mill',2)];
  if(q===2)return[D("The levers are over there, by the gears. Sacks, damper, brake, or some such. It's on the table! And NOT the brake first!")];
  const body=[];
  if(gone(S)&&!f.della_remembers)body.push(
    n('The mill is standing still.'),
    f.q_mill_done?D("I put the brake on. The minute that I heard. It's only manners.",'sad'):D("I'd have stopped it for him. Only it's stopped. ...He can share Corin's. Corin won't mind. He never minded a thing before noon.",'sad'),
    ...(f.q_mill_done?[D("Now, don't you look like that. I know about mornings now. This is just the one night. That's how long you get.",'sad'),
      D("And I'll start it at the sunrise. And there IS one coming, because somebody has gone to fetch it. Haven't you?")]:[]),
    ...(f.hy_hand?[n("She has nailed four bits of wood round the white hand on the millstone, so that nobody will wipe it off. It looks like a window.")]:[]),
    D("He was a good boy, that Noon. He was always about to be late, and he never was.",'sad'),
    ...light(S,Y("I was late CONSTANTLY.",'happy')),
    give('loaf',3),flag('della_remembers'),flag('mill_stopped'));
  else if(f.q_mill_done&&state(S)===3&&!f.della_act)body.push(...(f.della_early?[
    D("Your lights went out, that night. I could see it from the door. All those cold things, going down on the village like crows."),
    D("And I thought, they like a light, do they? So I tied a lantern on every sail. Out on the arms. With her turning.",'happy'),
    n('She is seventy-one. She says it the way that other people mention hanging out washing.'),
    D("Half of them came up here to see what it was. They went round and round after it, all night, like cats. Daft things."),
    ...hy(S,Y("You were the BAIT?",'surprised'),D("I was the MILLER, Noon. Mind your manners.",'happy'))]:[
    D("I heard what it was like, down there, in the dark. And there was me, sat here with nine lanterns and a windmill."),
    D("They're tied on now. One on every arm. If that lot come back I'll give them something to chase. All night, if need be.",'happy')]),
    give('loaf',4),flag('della_act'));
  else body.push(...pick(deIdle[state(S)===5?'end':f.mill_stopped?'still':f.q_mill_done?'late':'early'],S));
  if(q===0)body.push(D("It'll be on the table somewhere, what he used to say. You look. I'll be over here, not looking."));
  return[...body,...(f.q_mill_done?[shop('della','There is bread. There is always bread, now.')]:[])];
}
const millTurns=(S,loud)=>[
  sfx('open'),{wait:500},...(loud?[n("'IT IS MORNING WHEN I SAY SO!' you shout. There is a silence up there. Then a loaf comes down the stairs.")]:[n('It comes off with a sigh. You had thought that it would be louder.')]),
  sfx('roar'),{shake:900},n('The sails lean. They think about it. And then the whole mill clears its throat, and begins to talk.'),
  n('It comes up through your boots. It is not loud, exactly. It is just that the quiet has been so big.'),
  D('MORNING, CORIN!','happy'),n("She is hanging out of the top window, her hair all white with flour. 'MORNING, YOU IDLE LUMP! IT'S MORNING! I SAID SO!'"),
  ...hy(S,n('Tobin leans on the millstone, to get his breath. When he takes his hand away, there is a white hand on it, all five fingers.'),
    Y("Leave it. It's art.",'happy'),flag('hy_hand')),
  ...after(S,D('AND MORNING TO YOU, NOON! WHEREVER YOU ARE!','happy')),
  n('Down in the valley, people have come out into the street. They are pointing. There is something moving, up on the hill.'),
  give('sword_bill'),give('loaf',3),{gold:90},sfx('quest'),flag('q_mill_done'),flag('side_della_comes'),...(S.flags.long_night_done?[]:[flag('della_early')]),quest('q_mill','done'),
  n("She gives you the steel that Corin dressed the stones with. It takes an edge. 'He never used it,' she says. 'It's good as new.'")];
// Three levers, one right order. A wrong pull ends the script; the levers are still there to try again.
const flour=(S,...lines)=>[sfx('miss'),{shake:400},...lines,...hy(S,Y("I'm fine.")),n("Corin's order is on the table, on the west side of the mill.")];
const levers=S=>[
  n('Three iron levers, worn bright by one pair of hands. SACKS. DAMPER. BRAKE. Somewhere over your head, Della is shouting.'),
  ask('Which one first?',
    ['DAMPER',...flour(S,n('The hoist drops eleven sacks through the space where you were just standing.'))],
    ['SACKS',sfx('step'),n('A chain rattles. The hoist swings clear of the stones.'),
      ask('And then?',
        ['BRAKE',...flour(S,n('The stones shriek at each other. Something goes past your ear that used to be part of a mill.'))],
        ['DAMPER',sfx('guard'),n('The top stone settles down on to its cushion of grain, like somebody getting into a bath.'),
          ask("'WELL?' shouts Della. 'IT'S MORNING!'",
            ['BRAKE, and shout back',...millTurns(S,true)],['BRAKE, quietly',...millTurns(S,false)])])],
    ['BRAKE',...flour(S,n('Everything lets go at once. When the flour has settled, there '+(here(S)?'are two ghosts standing here. One of them is laughing too much to stand.':'is a ghost standing here. It is you.')))])];

/* ------------------------------------------------ Quill, and the sky on strings ------------------------------------------------ */
const quIdle={
  early:[[Q('Night ten thousand, nine hundred and something. Sky: the colour of a dishcloth. Stars: none. Comments: none.')],
    [Q('I do not go out. I do not need to go out. I can be perfectly disappointed from in here.')],
    [Q('People ask if it is lonely. I say, compared with what?','sad')]],
  late:[[Q("New log. Night fourteen, facing DOWN. Stars: thirty-one. One of them has just gone indoors to see to a saucepan.",'happy')],
    [Q('Your blacksmith twinkles. I am nearly sure that it is a coat with rings in it.','happy')],
    [Q('There was one that walked along the ridge, some nights, very faint, as if it were being held inside a coat. I called it The Shy One.')]],
  end:[[Q("I have wiped the lens. I have wiped it eleven times. If there is a night, after this, a real one... I am not nervous. YOU'RE nervous.",'surprised')]]};
const fitLens=S=>[
  n('Quill fits the glass as you would put a baby to bed. Then climbs into the seat, and looks up, and is quiet for a long time.'),
  Q('Nothing. ...But what beautiful, CLEAR nothing.','happy'),
  n((here(S)?'Tobin leans':'You lean')+' on the end of the telescope. It has not been leaned on for thirty years.'),
  sfx('guard'),{shake:300},n("It swings right over, and stops, pointing down the mountain. Quill's eye is still at the other end of it."),
  Q("Oh. Oh! Somebody's left some on the GROUND!",'surprised'),
  n('The inn. The smithy. Nine windows, and the lamp on the well. They really do twinkle. It is only the chimney smoke. You decide not to say so.'),
  n(lamps(S)?'And '+lamps(S)+' more, out in the wild places, that all lean a little to the left.':'And beyond them, a great deal of dark, with room in it.'),
  Q('I was told to look UP. Nobody ever... thirty YEARS...','surprised'),
  ...hy(S,Y("That one's ours. By the garden. I left it on.",'happy')),
  Q('She would have liked that. My old master. Would you... her things are on the north wall. The cords. I have never dared to look at them.','sad'),
  take('clear_glass'),quest('q_stars',1)];
talks.quill=function(S){
  const f=S.flags,q=S.quests.q_stars;
  if(!f.met_quill)return[
    n('Somebody small is sitting at the bottom of an enormous telescope, writing something down. The page says NOTHING. So does the one before it.'),
    Q('Shut the door, please. You are letting the nothing in.'),
    ...hy(S,Y("What are you looking at?"),Q('I am an astronomer. I am looking at what there is.'),Y("And what is there?"),Q('Cloud.')),
    Q("I'm Quill. I came up here to be shown my first star. It was to be on the Friday. The sun stopped on the Thursday.",'sad'),
    ask('There are thirty years of log books along the wall, and every page says NOTHING, in beautiful handwriting.',
      ['Why do you stay?',Q('Somebody has to write down that there was nothing. How else will anyone notice, if there is something?')],
      ['You have never seen one?',Q('I have seen some very good drawings.','sad')]),
    Q("There was Master Ambry, until nine winters ago. She was blind, you know. Every night she would ask, 'What's up there, Quill?'"),
    Q("And I would tell her. ...I couldn't say 'nothing'. Not every NIGHT. So I made them up. Twenty-one years of stars.",'sad'),
    Q('I gave her a goose. It was made of nine stars and it honked at the moon. She loved that goose. I have never told anybody.','sad'),
    ...hy(S,Y("Can I do one? Can I make one up?"),Q('Certainly not. This is a place of science.','angry'),
      Y("It's called The Toast. It's burnt down one side. You find it by the smell."),Q('...Two out of ten.'),Y("TWO?",'surprised'),flag('hy_toast')),
    Q('And now the lens is cracked, so I cannot even see the nothing properly. They say that there is clear glass in the cave behind the mine.'),
    flag('met_quill'),quest('q_stars',0),...(has(S,'clear_glass')?[n('You happen to have some.'),...fitLens(S)]:[])];
  if(q===0&&has(S,'clear_glass'))return fitLens(S);
  if(q===1)return[Q('The cords, on the north wall. She made them after supper. I thought it was knitting. I would rather you looked first.','sad')];
  const body=[];
  if(gone(S)&&!f.quill_remembers)body.push(
    Q('I keep a glass on your cottage. Not to pry. There were always two lights in it, and one of them never stood still.'),
    Q("On the night, I looked, and there was one. So I wrote down 'cloud'.",'sad'),
    n('Quill turns the log round to show you. It says CLOUD. It has been crossed out, and written again, and crossed out.'),
    ...(f.hy_toast?[
      Q('Then I went to the cords, and I tied him in. The Toast. I only told him two so that he would come back and argue.','sad'),
      Q('I have revised the score.'),n("The brass tag says: 'THE TOAST. Burnt down one side. Ten.'"),
      ...light(S,Y("TEN! Did you see that? That's higher than the GOOSE!",'happy'))]:[
      Q('I have tied him in, up on the cords, among the rest. I did not know him well. I have called it The Orange Coat. It is always slightly ahead.','sad')]),
    Q("Master Ambry said that they are all still there, you know. In the day, and in the cloud. You are only standing in the wrong place to see them.",'sad'),
    give('starlight',2),flag('quill_remembers'));
  else if(f.q_stars_done&&state(S)===3&&!f.quill_act)body.push(...(f.quill_early?[
    Q('I saw it. I had it in the glass. The whole village went out, like a hand closing.','sad'),
    Q('And there was armour on the mountain road. Empty. It was going to help, I think, but it could not see. It kept walking off the edge.'),
    Q('So I took the big lamp, and I went up the outside of the dome. In the snow. And I shone it on the road until they were all down.'),
    n('Quill shows you both hands, very quickly, and puts them away again. They are bandaged.'),
    Q('I had not been out of doors for thirty years. It is ENORMOUS. Nobody had mentioned that.','surprised'),
    ...hy(S,Y("Quill. That's a ten. That's ten out of ten."),Q('...It was more of a seven.','happy'))]:[
    Q('I went out of doors. On the roof. I held on to the weathercock, and I shut my eyes, and then I opened one.','surprised'),
    Q('I am going to keep the big lamp up there, pointed down the mountain road. In case anybody should ever need to see their feet.','happy')]),
    give('starlight',2),flag('quill_act'));
  else if(f.q_stars_done&&f.hy_toast&&here(S)&&S.day%2===0)body.push(
    Y("The Ladder. Two stars and a long way down."),Q('Four.'),Y("The Man Who Has Left the Stove On."),Q('Three. You have only pointed at the smithy.'),Y("I'll be BACK, Quill.",'happy'));
  else body.push(...pick(quIdle[state(S)===5?'end':f.q_stars_done?'late':'early'],S));
  if(q===0)body.push(Q('Clear glass. The heart of the Glass Cave, off the north end of the mine. There is no hurry. There has not been any hurry for thirty years.'));
  return[...body,...(f.q_stars_done?[shop('quill','There is a shelf of small bright bottles. Quill has marked them out of ten.')]:[])];
}
const cords=S=>S.quests.q_stars===1?[
  n('Hundreds and hundreds of knotted cords, hung up in rows. You had taken them for a curtain. On each is a small brass tag, in raised letters.'),
  ask('You could not read them by looking. They were not made to be looked at.',['Shut your eyes, and use your fingers',n('It takes a while. Then the dots turn into words.')],['Ask Quill to read them',n("'I can't,' says Quill. 'You do it.' So you shut your eyes, and use your fingers. It takes a while.")]),
  n("'NIGHT 9. Quill is making them up. I can hear that the pen is not moving.'"),
  Q('On the NINTH?','surprised'),
  n("'They are better than the real ones. The real ones never once made me laugh. Tonight there was a goose. I have tied it in.'"),
  n('It is all here. Every star that Quill ever gave her, each one a knot, at the right distance from the next. Twenty-one years. A whole sky.'),
  n("'NIGHT 2,006. Quill has a cold, and forgot that the Plough Horse has four legs. I did not mention it. I have tied in the other one.'"),
  n("The last one is very short. 'NIGHT 7,671. I asked for the goose again. Quill knew just where it was.'"),
  Q("She knew. She knew for... why did she never SAY?",'sad'),
  ask('Quill is holding the goose, all nine knots of it, in both hands.',
    ['You never said, either',Q('...No. No, I suppose that we were both being very kind. All that time.','sad')],
    ['She did not want you to stop',Q('No. No, I would have. I would have been so embarrassed.','sad'),Q('...Oh. THAT is why she never said.','surprised')]),
  ...(S.flags.hy_toast&&here(S)?[n('Then Quill takes a bit of string, and ties four bad knots in it, and hangs it up at the end of the row.'),
    Q('The Toast. For completeness. It is still a two.'),n('Tobin does not make a joke. He looks at it for so long that you have to pull his sleeve.')]:[]),
  give('starlight',3),{gold:110},sfx('quest'),flag('q_stars_done'),flag('side_quill_comes'),...(S.flags.long_night_done?[]:[flag('quill_early')]),quest('q_stars','done')]
  :S.flags.q_stars_done?[n(gone(S)&&S.flags.hy_toast?'The last cord in the row has four bad knots in it. You shut your eyes, and find it with your thumb. It is burnt down one side.'
    :'A sky, on strings. You shut your eyes, and find the goose.')]
  :[n('Hundreds of knotted cords, hung in rows, with a brass tag on each. Knitting, perhaps. It does not seem to be a scarf.')];

/* ------------------------------------------------ places: orchard, barn, post road ------------------------------------------------ */
const once=(S,key,...steps)=>S.flags['seen_'+key]?null:[flag('seen_'+key),...steps];
signs.hearthgarden_tobin=S=>gone(S)?[
  n("'TOBIN'S CORNER. DO NOT DIG. SOMETHING IS GOING TO HAPPEN HERE.'"),
  n('Something has. There are nineteen green shoots, each with its seed still stuck on its head like a hat.'),
  n('He has planted them in the shape of a letter. It is an N. It is also, from this side, a bit of a Z.'),flag('hy_corner'),
  ...light(S,Y("It's an N! You're standing in the wrong place!",'happy'))]:[
  n("'TOBIN'S CORNER. DO NOT DIG. SOMETHING IS GOING TO HAPPEN HERE.'"),
  ask('There is a square of raked earth, and nothing in it. Tobin is standing slightly in front of it.',
    ['What did you plant?',Y("It's a surprise. It could be anything! Could be turnips!",'happy'),n('He looks at the earth.'),Y("It's surprising me as well, to be honest.")],
    ['I did not see anything',Y("There's nothing TO see. Yet. That's what is so good about it.",'happy')])];
triggers.orchard_rows=S=>once(S,'rows',
  n('Rows and rows of scarecrows, in rows and rows of good coats. As you go past, one of them turns its head to see if you are somebody.'),
  n('You are not. It turns back.'),...hy(S,Y("Sorry!"),n('He says it to every single one of them, all the way along.')));
signs.orchard_tree=S=>[
  n('The oldest tree in the orchard. There are notches cut up the trunk, one for every birthday. LINNET, 4. LINNET, 5. They go up to sixteen.'),
  ...(S.flags.hy_notch?gone(S)?[n("There is one above them. 'H. (BOOTS ON.)' You stand against it. You always did say that he was cheating."),
      n('It is exactly one boot taller than you are.'),...light(S,Y('One and a BIT.','happy'))]
      :[n("There is one above them. 'H. (BOOTS ON.)'")]
    :hy(S,Y("Do me! Do me. I'm standing up straight. This is just how I stand."),n("You cut him a notch. He looks at it. He cuts '(BOOTS ON)' next to it himself, for the sake of honesty."),flag('hy_notch')))];
signs.orchard_scarecrow=S=>[n("A scarecrow in a sea captain's coat. The buttons have been polished. In the pocket is a note, in Nell's writing."),
  n("'Fifty-three coats, so that you will not be cold when you come back.' It is the same note in every pocket."),
  ...hy(S,n('Tobin salutes it. After a moment, and very slowly, it salutes back.'),Y('...Did you see that? Tell me that you saw that.','surprised')),
  ...after(S,n('It has taken off its hat. It is holding it in front of it, in both hooks. None of the others have hats on, either.'))];
signs.orchard_gate=S=>S.flags.q_orchard_done?[n("The brick has gone, and the gate is shut. There is a card on it. 'BACK SOON. HELP YOURSELF. N.'"),n('She has underlined SOON. Then, after thinking about it, she has underlined HELP YOURSELF.')]
  :[n('A gate, propped open with a brick. The brick has been there for so long that it has a snail.'),n('The path outside it is worn deep, from people going. On the inside, the grass comes right up to the edge, and stops.')];

triggers.cider_barn_press=S=>S.quests.q_orchard===2?once(S,'barn2',n('Nell is in here already. She is standing in front of the cask by the wall, with a mallet, not hitting anything.'))
  :once(S,'barn',n('It smells of apples, and of being let off school. The barrels go all the way up to the roof.'),...hy(S,Y("You could float a boat in here. You could float a boat, and then DRINK it.",'happy')));
signs.cider_barn_press=S=>[n('The press is clean, and oiled, and ready. The handle has two grips. Only one of them is worn.'),
  ...hy(S,n('Tobin takes hold of the other one, and gives it a turn, to keep it company.')),
  ...after(S,n('Somebody has started to wear the other one. It is only a little bit. You put your hand there.'))];
signs.cider_barn_ledger=S=>[
  n('A ledger. Fifty-three names, and a barrel for each of them, every year for thirty years. There is a column headed COLLECTED.'),
  n(S.flags.q_orchard_done?'It is full of ticks. Some of the ticks are people who only came in to ask the way.':'It is empty. She has ruled the lines for it, every year, all the same.'),
  ...after(S,...(S.flags.hy_vinegar?[n("On the last line, it says: 'TOBIN. One mug, vinegar, drunk in full. PAID.'")]:[n("On the last line, it says: 'TOBIN. No charge.'")]))];
signs.cider_barn_cask=S=>S.quests.q_orchard===2?openCask(S):S.flags.q_orchard_done?[
  n("The cask is empty. Nell has planted a tree in it. The label still says 'LINNET, YEAR ONE', which, now, it is."),
  ...(S.flags.linnet_letters?[n("Next to it there is a very small cask, about the size of a hat. It says: 'SHOUTS.'")]:[])]
  :[n("'LINNET, YEAR ONE.' There is dust on all of the others. There is none on this."),...hy(S,Y("Don't touch that one. I don't know why. Just don't."))];

const gerald=S=>[
  n('One stake. One hop at a time, all this way. The scarecrow in the yellow coat is standing by the last milestone, looking at where the road was.'),
  n('Ten feet further on, the road has fallen into a gorge. It could not go any further. It is leaning as if it would like to.'),
  ...hy(S,Y("Hello. ...I think that he's called Gerald.",'happy'),n('The scarecrow turns its head, as you would if you had been called the wrong name by somebody nice.'),flag('hy_gerald')),
  n('Something crackles in the lining of the coat. There are four quick stitches in it, in a different thread.'),
  sfx('open'),n("It is a letter. The outside of it says 'MUM'. You do not read any more than that."),give('linnet_letter'),
  ask('The scarecrow has let go of the lapels. It is waiting to see what you do.',
    ['Take the coat home too',n('You undo it, one button at a time. Under it, it is just a stick. It stands up a good deal straighter.'),
      ...hy(S,Y("There you go, Gerald. You're off duty."))],
    ['Leave the coat',n('You do up the top button. It is cold out here, for somebody who is only a stick.'),flag('coat_left'),
      ...hy(S,n('Tobin turns up the collar. He steps back and looks, and then goes and turns it down again on one side.'),Y('Distinguished.','happy'))]),
  quest('q_orchard',1),n('Now take the letter to Nell, in Windfall Orchard, west of your garden.')];
signs.old_road_mile1=S=>[n('HOLLOWMERE, 1. The top is shiny, from being patted by everybody who ever got this far and was nearly home.'),
  ...hy(S,n('Tobin pats it.')),...after(S,n('You pat it. Then you do it again, on the left, where he would have.'))];
signs.old_road_mile2=S=>[n("HOLLOWMERE, 2. Low down, somebody small has scratched, 'ARE WE THERE YET'. Higher up, somebody tall has scratched, 'NO'."),
  ...hy(S,...(S.flags.hy_mile?[n("Under the NO, it now says, 'NEARLY'. The spelling is his.")]:[n("Tobin gets out his knife, and thinks, and scratches something of his own under it. 'NEERLY.'"),Y("It's what you SAY. You don't say NO.",'angry'),flag('hy_mile')])),
  ...after(S,...(S.flags.hy_mile?[n("Under the NO, in new, wobbly letters: 'NEERLY.' You read it. You go on walking.")]:[]))];
signs.old_road_mile3=S=>S.quests.q_orchard===0?gerald(S):[
  n('The last milestone. HOLLOWMERE, 3. On the other side, where it ought to say the next place, there is nothing. They never got round to it.'),
  ...(S.quests.q_orchard===undefined?[n('A scarecrow in a yellow coat is standing next to it, looking out over the drop. It does not seem to want to be spoken to yet.')]
    :gone(S)&&S.flags.hy_gerald?[n('Gerald is still here.'+(S.flags.coat_left?' The collar is still down on one side.':'')),n("'Evening, Gerald,' you say. Somebody has to, now.")]
    :[n(S.flags.coat_left?'The scarecrow in the yellow coat has company. A robin has moved into the pocket.':'The scarecrow has gone home. There are single, deep holes in the mud, going back towards the orchard, about a hop apart.')])];
signs.old_road_posthouse=S=>[
  n('A table, laid for twelve. There is no roof. In front of every place is a card that says, in neat capitals, NEARLY THERE.'),
  ...(S.flags.posthouse?[]:[n('The coach was due at 9.15. There is a jar on the side, sealed with wax, marked FOR WHOEVER IS COLDEST.'),give('greatsalve'),flag('posthouse')]),
  ...hy(S,Y("Waiter! ...No? Fair enough. He's been on since before we were born.",'happy')),
  ...after(S,n('You sit down for a minute, at the end. You have put Also Gladys on the place next to you. You did not decide to.'))];
signs.old_road_coach=S=>[
  n('The 9.15. One wheel is under it, in two halves. The harness has been unbuckled, not cut, and hung up tidily on the door.'),
  n("There is a note, tucked in the lamp. 'WHEEL GONE. HAVE WALKED THE PASSENGERS HOME. HAVE TOLD PUNCTUAL TO STAY AND MIND THE POST.'"),
  n("'BACK DIRECTLY.'"),
  ...(S.flags.read_coach?[]:hy(S,Y("Who's Punctual?"),n('You both look at the harness. It is a very big harness. The collar has two holes in it, a yard apart, for something to go through.'),Y('...Oh, no. Oh, they never came BACK for it.','sad'))),
  flag('read_coach')];
triggers.old_road_stagmaw=S=>{
  if(S.flags.stagmaw_down)return null;
  const name=S.flags.read_coach;
  const win=[
    n('It goes down on its knees, a bit at a time, like somebody very old getting into a chair.'),
    n('There were lamps in those antlers, once. Twelve of them, so that people could see it coming. They have all been out for thirty years.'),
    ...hy(S,Y("Hold still. Hold still, you great... there. There we go."),n('Tobin is lighting them. He has to stand on its shoulder to reach. It lets him.')),
    ...after(S,n('You light them. You have to stand on its shoulder to reach. It lets you. You get to the last one, and there is nobody to pass you the match.')),
    sfx('fire'),{wait:500},n('One, and then another, and then all twelve. It looks at its own feet, as if it had not seen them for some time.'),
    ...(name?[n("'The post's here, Punctual,' you tell it. 'It got here. You can go home.'"),n('It thinks about this. Then it lowers its head, right down, and lets go of the bag.')]
      :[n('It lowers its head, right down, and there is a mail bag, hung on the lowest tine, chewed soft along one edge. It lets go of it.')]),
    give('postbag'),flag('post_found'),
    n('One point of the antler comes off in your hand, quite easily, like a tooth that was ready.'),
    give('sword_tine'),{gold:60},flag('stagmaw_down'),sfx('quest'),
    n("Then it gets up, all lit, and goes off down the road at a trot, the way that you go when you are only a little bit late."),
    ...hy(S,Y("Thirty years. It thought that it was being GOOD.",'sad'),n('He watches the lights until they have gone round the bend. Then he goes on watching the bend.')),
    n('The letters are all addressed to Hollowmere. Mara, at the shop, will know whose they are.')];
  return[
    n('Something as big as a coach is standing at the end of the road. Its antlers are full of paper. It turns to look at you, and rustles.'),
    ...hy(S,Y("It's got POST in it."),Y("Not frightened of post. That's on the list. Number four.")),
    ask(name?'The harness on the coach was exactly this big.':'It does not come any closer. It has a mail bag. It does not look as if it means to give it to anybody.',
      ...(name?[["Say its name. 'Punctual?'",n('Both ears come up. For a moment it is only a very tired animal. It lets you get right up to it, and rest.'),{heal:true},
        n('Then you reach out for the bag. That was the one thing that it had been told.'),{battle:'stagmaw',win}]]:[]),
      ['Step up, and ask for the post',{shake:300},{battle:'stagmaw',win}],
      ['Back away, slowly',n('You go backwards for some time. It watches you do it. It has been left by better people than you.')])];
};
talks.stagmaw=S=>triggers.old_road_stagmaw(S);

/* ------------------------------------------------ places: lakeshore, ferry, high meadow ------------------------------------------------ */
triggers.lakeshore_deck=S=>once(S,'deck',n('The deck goes up like a wall. There are sixty-two seats on it, all sideways. Somebody has been round and wiped them.'),
  ...hy(S,Y("I'm going to sit in one."),n('He sits in one, lying on his back in the sand with his feet in the air.'),Y("Lovely view. Lots of up.",'happy')));
signs.lakeshore_deck=S=>[n("A barrel, lashed down with a very good knot. It says: LIFE JACKETS, 62."),
  n(S.flags.q_ferry_done?'You count them. There are sixty-two. He has written his own name in the last one.':'You count them. There are sixty-one gone, and one left. He never put it on.')];
signs.lakeshore_board=S=>S.flags.button_won?[n('STILLWATER FERRY. Under it, in chalk, in letters a foot high: SKIMMING. RECORD: 11. HOLDER: TOBIN.'),n('Someone has gone over the chalk in paint, so that the rain cannot have it.')]
  :S.flags.q_ferry_done?[n('STILLWATER FERRY. DEPARTS: WHENEVER YOU LIKE. The bit that said DELAYED BY has been painted out, very neatly, in two coats.')]
  :[n('STILLWATER FERRY. DEPARTS: FIRST LIGHT. DELAYED BY: 10,957 NIGHTS. WE APOLOGISE FOR ANY INCONVENIENCE.'),...hy(S,Y("He changes the number EVERY DAY. Look, there's a little box of sevens."))];
signs.lakeshore_isle=S=>[
  n('A stone woman, up to her knees in the lake. She used to be in the market square. People touched her hand for luck, and it has been worn quite small.'),
  n('There are sixty-one candles round her feet, and a wet boot print, and some fish scales. The wicks are still warm.'),
  ...hy(S,Y("Who rows out here to light SIXTY-ONE candles?"),n('Round by the reeds, a long way off, somebody in a boat is looking very hard at a fishing rod.')),flag('isle_seen')];
const skim=S=>[
  Y("Right. Watch this. Are you watching? You have to actually watch."),
  n('He picks one out. He puts it back. He picks out another, and breathes on it, and turns side on.'),
  {pose:'hold',who:'friend'},sfx('step'),{pose:null,who:'friend'},
  n('One, two. Three. Four, five, six. It ought to have gone in by now. Seven. Eight, nine. Ten...'),{wait:600},
  sfx('water'),n('...eleven.'),
  Y('ELEVEN! ELEVEN! Did you SEE that? Tell me how many that was! Say it out loud!','happy'),
  ask('He is standing on one leg. He does not seem to have noticed.',
    ['Eleven',Y("ELEVEN!",'happy'),n('He writes it on the back of his hand, so that nobody can say later that it was ten.')],
    ['Twelve, actually',Y("...No. No, it was eleven. I counted. I want it to be the real one.",'surprised'),flag('stone_lie')]),
  ask('He holds one out to you. It is a good flat one. He has given you the good one.',
    ['Throw it',sfx('miss'),n('Plop.'),Y("That's ONE. That still counts. That's a very strong one.",'happy')],
    ['Keep it',n('You put it in your pocket.'),Y("Good. Save it. You throw that one when you've had a really good day."),flag('kept_stone')]),
  flag('hy_stone')];
signs.lakeshore_pier=S=>here(S)?S.flags.hy_stone?[n('The end of the pier. The water has gone flat again, as if nothing had ever happened to it.'),Y("Eleven, though.",'happy')]:skim(S)
  :S.flags.kept_stone?[n("The flat stone is still in your pocket. 'You throw that one when you've had a really good day.'"),n('You turn it over. You put it back.'),...light(S,Y("Quite right. Today was rubbish."))]
  :[n('You find a flat one, and turn side on, the way that he did it.'),sfx('miss'),n('Plop.'),n("'That still counts,' you say, out loud, to the end of the pier."),...light(S,Y("That's a very strong one.",'happy'))];

triggers.ferry_hold=S=>once(S,'hold',n('Inside, everything is on the wrong wall. You are walking on the windows. Under the glass, there is sand, and one surprised crab.'),
  ...hy(S,Y("Mind the ceiling. It's by your feet."),Y("I'm calling the crab Admiral.",'happy')));
signs.ferry_bunk=S=>[n('A bunk, made very neatly, up the wall. There is a pillow. There is no dent in it.'),n('He has not been aboard for thirty years. Somebody had better tell him that it is not haunted. It is only tidy.'),
  ...hy(S,...(S.flags.q_ferry_done?[]:[Y('He sleeps on the BEACH. Standing up. In case.','sad')]))];
signs.ferry_log=S=>S.quests.q_ferry===0?[
  n('The passenger book is on the table, or the table is on the passenger book. It is open at the last night.'),
  n('Sixty-one names, sixty-one little punched holes. You run your finger down to the bottom.'),
  n("'No. 62.' It is not in his writing. It is not in anybody's. Every letter has been done by a different person."),
  sfx('open'),n("'NO. 62: OSWIN.'"),
  ...hy(S,Y("They bought him one."),Y("They bought him a TICKET. He's been looking for himself for thirty YEARS.",'surprised')),
  ...after(S,n('You read it again. The whole street clubbed together to get him across. He went back out into the dark to look for himself.')),
  n('It is still there, tucked in the spine of the book. It has never been punched. There is something on the back.'),
  give('ticket'),quest('q_ferry',1),n('Take it to Oswin. He is just north of the ferry, on the shore.')]
  :S.flags.q_ferry_done?[n("Sixty-two names, sixty-two holes. Under the last one: 'ALL ACROSS.' It has been underlined, with a ruler."),
    ...after(S,n("Then a new line. 'No. 63. TOBIN.' There is no hole. In the margin, it says: 'Seat kept.'"))]
  :[n('The passenger book. Sixty-two names, in beautiful order. You feel that you ought to have been asked, before you read it.')];
signs.ferry_wheel=S=>[n('The wheel still turns. Far down behind you, a rudder scrapes on dry sand, doing its best.'),
  ...hy(S,n('Tobin takes the wheel. He narrows his eyes at a wall.'),Y("Steady as she goes. ...She's going VERY steady.",'happy')),
  ...after(S,n('You turn it a little to the left. That is where the lamps are.'))];

triggers.high_meadow_wind=S=>gone(S)&&S.flags.hy_tune&&!S.flags.tune_back?[flag('tune_back'),
    {music:'none'},n('The wind gets up. The stones begin, one after another, low down.'),{wait:700},
    n('You know this one.'),{wait:900},n('It is his. It is the one that he hummed. They have even got the bit wrong that he always got wrong.'),
    {wait:900},n('It goes all the way round, twice, and then the wind drops, and they stop, in the middle.'),
    ...light(S,Y("It goes UP there. I've been telling them.",'happy'))]
  :once(S,'stones',n('The wind gets up, and the stones start to hum. Each one has a hole worn through it, and each hole has a note.'),
    ...hy(S,n('Tobin listens, with his head on one side. Then he starts to hum along, a bit above them, and a bit off.'),
      Y("That's the one Posy likes. Arlo does the loud bit in the middle."),n('He does the loud bit in the middle. A sheep looks up.'),
      Y("I'm going to tell them that a ROCK knew it.",'happy'),flag('hy_tune')));
signs.high_meadow_stones=S=>[n('There is writing on the tallest one, almost gone. IF YOU HAVE LOST THE TUNE, WAIT. IT GOES ROUND.'),
  ...(S.flags.hy_tune&&gone(S)?[n('You put your ear against the hole. It is only wind. You stay there a bit longer.')]:hy(S,n('Tobin puts his head right through the hole in it. This is a mistake for about four minutes.'),Y("I'm fine.")))];
signs.high_meadow_post=S=>[n('A post, with a bit of wool on it, to show which way the wind is going. It is going away from you. It is always going away from you.'),
  ...hy(S,...(S.flags.hy_sock?[Y("That's still my sock.",'happy')]:[n('Tobin ties his sock on next to it.'),Y("For a second opinion."),flag('hy_sock')])),
  ...after(S,...(S.flags.hy_sock?[n('There is a sock on it as well. It is orange. It is flying straight out, as hard as it can, towards the valley.')]:[]))];
signs.high_meadow_tarn=S=>[n('A small, black, round pool, perfectly still. The sky is in it. It is the first time that you have seen the sky from above.'),
  ...hy(S,...(S.flags.hy_frog?[n('The frog is back. It looks at Tobin with an expression that you have only ever seen on Odette.')]:[n('There is a frog. Tobin crouches down, and has a word with it. The frog leaves.'),Y("He says it's cold, but that you get used to it."),flag('hy_frog')])),
  ...after(S,n('You look in. There is one face in there, looking up. You had got used to its being two.'))];

const rewards=[give('stew',2),give('greatsalve',2),give('tonic',2)];
const paper=[
  n("Under the short leg there is a bit of paper, folded eight times. You take it out. 'THINGS I AM NOT FRIGHTENED OF, by Tobin.'"),
  n("'1. The dark. 2. Bats.' Bats has been crossed out. '3. Wolves (small). 4. Post. 5. Telescopes. 6. The king.' That has a question mark."),
  n("'7. {me} when the bread is burnt.' That has been crossed out twice."),
  n("There is something on the back. 'FIRST MORNING. N. sits. I do toast. Do NOT burn toast.'"),
  n("'If I am late, start without me. It goes cold.'"),{wait:700},
  n('You read it until you know it. Then you fold it up, eight times, and put it back. It is what is holding the bench up.')];
signs.high_meadow_view=S=>{
  const f=S.flags,q=S.quests.q_friend;
  if(f.bench_built||f.bench_alone){
    if(gone(S))return f.bench_list||f.bench_alone?[n('You sit at your end. You have left the other end clear. A bit of wind sits down in it.'),
        ...light(S,Y("Budge up.",'happy'))]
      :[n('The bench is still here. You do not know why it should not be.'),n('You sit down, at your end. It rocks. It never used to rock.'),...paper,flag('bench_list'),
        ...light(S,Y("You weren't supposed to read that until MORNING.",'surprised'),Y('...I still say that it was a small wolf.'))];
    return[n('The best bench in the world. It rocks a bit. It is facing exactly the wrong way, and you can see everything.'),Y("Shove up. ...No, you've got my end. That's MY end.",'happy')];
  }
  if(q===2)return gone(S)?[
    n('One log. One bent plank, sanded. Four brass bolts, polished.'),
    n('He had marked out where it was going to go. There are four little pegs in the grass, and a string, and a bootprint where he stood back to look.'),
    {fade:'out'},{sfx:'hit'},{wait:500},{sfx:'hit'},{wait:700},{sfx:'hit'},{wait:500},{fade:'in'},
    n('It comes out better than he would have done it. It is straight. It does not rock. You look at it, and you hate that.'),
    n('So you take a bit off one leg.'),{sfx:'hit'},{wait:600},
    n("Then it rocks, so it wants something under it. There is a bit of paper tied to one of the pegs, folded small. It is just the right size."),
    n("You unfold it first. 'THINGS I AM NOT FRIGHTENED OF, by Tobin.'"),...paper.slice(1),
    flag('bench_list'),flag('bench_alone'),take('bench_plank'),take('bench_bolts'),...rewards,{heal:true},sfx('quest'),flag('q_friend_done'),quest('q_friend','done'),
    ...light(S,Y('...You put it the right way round. The wrong way round. The right wrong way.','happy'))]
    :[
    {bars:true},n('He has brought a hammer, a saw, a ball of string, and a drawing. The drawing is mostly of the two of you sitting down.'),
    Y("You hold the nails. That's the important job. I'm just the hammer."),
    {fade:'out'},{sfx:'hit'},{wait:400},{sfx:'hit'},{wait:300},{sfx:'hurt'},Y("I'm fine!"),{wait:300},{sfx:'hit'},{wait:500},{fade:'in'},
    n('It is a bench. There is no other word for it, though you do both try to think of one.'),
    n('You sit down. It rocks. He gets up, takes a bit of paper out of his pocket, folds it eight times, and jams it under the short leg.'),
    Y("There. It's load-bearing, that. Don't ever take it out.",'happy'),
    ask('It is facing the lake, and the lamps. The stuck light is there too, low down, where it always is.',
      ['The sun comes up BEHIND us',n('He looks at the sky in front. He looks at the sky behind.'),Y("...If I'm wrong, I'll turn it round in the morning. It's a bench. It's not a church.")],
      ['It is perfect',Y("It IS, isn't it?",'happy'),n('It is facing the wrong way. You will tell him some other time.')]),
    n('The lamps come on in the inn, down there. Somebody goes across the square with a bucket.'),
    Y("So, the first morning. We come up here in the dark. You sit there. I do toast."),
    ask('He has burnt every piece of toast that he has ever made.',
      ['I will be there',Y("I'll save you the good end.",'happy'),flag('bench_promise')],
      ['Not if you do the toast',Y("I'm going to do it PERFECTLY. I'm going to do it so well that you CRY.",'happy'),flag('bench_tease')]),
    ask('He swings his feet for a while. His boots do not quite reach the ground on this side.',
      ['Are you ever frightened?',Y('All the time.'),Y("I'm just nosy as well. And the nosy bit's got longer legs."),n('He says it perfectly cheerfully. He is looking at the lamps.'),flag('bench_afraid')],
      ['Say nothing',n('Neither of you says anything for about as long as it takes to eat an apple.'),Y("...This is the best bit, you know. I'd like it if there was more of this bit."),flag('bench_quiet')]),
    {bars:false},...pair(S,n('You both reach for the lantern at the same time. You both leave it on.')),
    take('bench_plank'),take('bench_bolts'),...rewards,{heal:true},sfx('quest'),flag('q_friend_done'),flag('bench_built'),quest('q_friend','done')];
  if(q===1)return[n(here(S)?'The log is still here. So is the view. Tobin checks that they have not moved.':'The log is still here, and four little pegs in the grass, where he had measured it.'),
    n('Still wanted: '+[!has(S,'bench_plank')&&'a plank (Nell, Windfall Orchard, west of the garden)',!has(S,'bench_bolts')&&'bolts (Oswin, Stillwater Shore)'].filter(Boolean).join(', and ')+'.')];
  if(gone(S)&&q!=='done')return[ // you never got here together
      n('On his half of the map, the one with the duck on it, this spot is marked FRONT ROW. For the sunrise. He was going to build you both a bench.'),
      n('So this is it. The lake, and all the lamps, and a log to put your back against.'),
      n('You can hear exactly what he would have said. It would have been very loud.'),
      n('You could still build it. It wants a plank, from Nell in Windfall Orchard, and some bolts, from Oswin on Stillwater Shore.'),quest('q_friend',1)];
  return[
    n('The hill stops. After that it is all just air, and a long way down there is the whole valley, with its lamps on.'),
    Y("Oh.",'surprised'),{wait:600},Y("Oh, this is it. This is the PLACE. This is where we're going to watch it from."),
    Y("When the sun comes up, everyone will be stood about in the street with their mouths open. And we'll be up HERE. Sitting down."),
    n('There is a log. He sits on it. It rolls over, and puts him gently on the grass.'),
    Y("I'm fine. It only needs a back. And bolts. And not to be a log."),
    Y("Nell's got planks, down in Windfall Orchard, west of ours. And Oswin's got a whole ferry that he isn't using, south of the marsh.",'happy'),
    quest('q_friend',1)];
};

/* ------------------------------------------------ places: mill, glass cave, observatory, winter garden ------------------------------------------------ */
triggers.windmill_gears=S=>S.flags.q_mill_done?null:once(S,'mill',n('It is so quiet in here that you can hear the flour. There is a cup on the side, upside down, and a hat on a nail.'),
  ...hy(S,Y("(Why are we whispering?)"),n('Neither of you had been whispering. Neither of you had said anything.')));
signs.windmill_stone=S=>S.flags.hy_hand?gone(S)?[n('There is a white hand on the millstone, all five fingers, a bit smudged where he was laughing.'),
    n(S.flags.della_remembers?'She has put four bits of wood round it. It looks as if he were waving through a window.':'You hold your own up against it. You do not touch it. It would come off.')]
    :[n('There is a white hand on the millstone.'),Y("Still there! That's going to be there for YEARS, that.",'happy')]
  :[n('The top stone. It weighs as much as a horse, and Della says that it used to dance.')];
signs.windmill_gear=S=>S.quests.q_mill===2?levers(S):S.flags.q_mill_done?[n(S.flags.mill_stopped?'The brake is on. There is a bit of black ribbon round it, and a note: TILL MORNING.':'Everything is going round. It is like standing inside somebody who has had good news.')]
  :[n('SACKS. DAMPER. BRAKE. Three iron levers, worn bright by one pair of hands. The brake is on.'),...hy(S,n('Tobin puts both of his hands behind his back.'),Y("I'm not touching it. I'm just saying that I COULD."))];
signs.windmill_table=S=>[
  n('A table, covered from edge to edge in small, idle handwriting. He seems to have written on it whenever he ought to have been doing something else.'),
  n("'Rain?' 'D. says no.' 'Rain.' 'Do not say so.' 'If found, please return this pencil to C.' 'Bread: a bit loud today.'"),
  n("In the corner, in a box: 'MORNING DRILL. FIRST the sacks. THEN the damper. BRAKE LAST, or we all go out by the window.'"),
  ...(S.quests.q_mill===0?[n('And under the ring from a mug, where you would only see it if you picked the mug up, there is one more.'),
    n("'She shouts up that it's morning. I shout down: IT IS MORNING WHEN I SAY SO. And I'll tell you what, it always is.'"),
    ...hy(S,Y("...He's going to be so annoyed that he's missed this conversation.",'sad')),quest('q_mill',1)]:[])];

const ambush=S=>[
  n('In the middle of the cave there is one tall, clear piece, clearer than water. You are in it. So is the wall behind you.'),
  ...hy(S,n('So is Tobin, a little way off, reading a rock.')),
  {wait:500},n('The glass is slow in here. It shows you what was there a moment ago. It shows you the wall behind you, getting up.'),
  sfx('roar'),{shake:500},
  ...(here(S)?[Y('{me}!','angry'),{flash:'#ffffff'},sfx('hit'),
    n('Something orange hits you from the side. You go one way. The tail comes down where you were standing, and there is a noise like a dropped tray.')]
    :[n('You throw yourself flat. Nobody shouts your name. The tail comes down where you were standing.')]),
  {battle:'glassback',win:[
    n('It settles down, and closes its eye, and is a wall again. It is quite a nice wall.'),
    ...hy(S,n('Tobin is sitting on the floor, looking at his arm as if it had been posted to him. The sleeve is open from the elbow down.'),
      Y("I'm fine. It got the coat. It mostly got the coat."),
      ask('You find that you are shaking. He is trying to do up a cuff that is not there any more.',
        ["You didn't even look!",S.flags.dream_done?Y("I DID! I looked, and then I went. That's what we said."):Y("No. There isn't a looking bit. My feet just go."),Y("Be cross, and hold this. ...Tighter than that."),flag('glass_cross')],
        ['Thank you',Y("Oh. ...That's all right.",'surprised'),n('He goes red. He would much rather have been shouted at.'),flag('glass_thanks')]),
      n('You tie it up with the tail of your shirt. He watches you do the knot, and tells you that it is a terrible knot.'),
      Y("Worse than mine. I'm so proud.",'happy')),
    ...after(S,n('You sit on the floor until your hands stop. Then you tie your own sleeve up, with your teeth. It is a terrible knot.')),
    sfx('open'),n('There is a round piece at the bottom of the glass, about as big as a plate. It comes away as if it had been waiting to be asked.'),
    give('clear_glass'),flag('glass_taken'),{heal:true},
    n(S.quests.q_stars===0?'Take it up to Quill, in the Blind Observatory, on Frostpeak.':'It is clearer than any window. Somebody who looks at things for a living would like that.')]}];
triggers.glass_cave_heart=S=>S.flags.glass_taken?null:ambush(S);
signs.glass_cave_heart=S=>S.flags.glass_taken?[n('You look into the glass. A moment ago, you were walking up to it. You look tired.'),
  ...after(S,n('There is nobody reading a rock. You look for quite a time.'))]:ambush(S);
signs.glass_cave_camp=S=>S.flags.miners_met?[n('Two cups, hung on two nails. On the wall there is one word, scratched by two people: FOUND.')]
  :[n('A camp for one. There are two cups. One of them has been washed every day, and never used.'),
    n("'DAY 3. I can see Hob's lamp through the wall. I wave mine, and he waves back. He is late, as usual.'"),
    n("'DAY 40. I wave. He waves. Why does he not come round? I expect he is wondering the same about me. Stubborn old goat.'"),
    ...hy(S,Y("It's SLOW glass. He's not waving back. He WAVED. Ages ago. They're both just...",'surprised'),Y("...They're both waiting for the other one to move.",'sad')),
    n('The long wall of glass is to the south-east, near the way in.'),flag('camp_read')];
signs.glass_cave_wall=S=>{
  const f=S.flags;
  if(gone(S)&&f.hy_face&&!f.glass_goodbye)return[
    n('A long wall of glass. You wait for yourself to turn up.'),{wait:900},
    n('Somebody else gets there first.'),{wait:600},
    n('He strolls in from the left, with his lantern, looking at everything. He stops. He comes right up close, until his nose goes flat.'),{wait:700},
    n('And he pulls the face.'),{wait:900},
    n('Then he turns round, to see whether you are coming. You must have been. He looks so pleased.'),{wait:900},
    n('He holds the lantern up, so that you can see where to put your feet. And he goes out, on the right, and does not hurry.'),{wait:1400},
    n('After a while it is only you.'),
    ...light(S,Y("I TOLD you it was a good one.")),flag('glass_goodbye'),{heal:true}];
  if(f.camp_read&&!f.miners_met)return[
    n('There is a lamp in the glass, a long way in. It goes up, and down. On the far side there is another, going up, and down.'),
    n('They are both real. They are both weeks old. There is one thick wall between them, and nobody has ever put a light in the middle.'),
    ask('There is a ledge, just wide enough for a lantern.',
      ['Put your lantern on it, and wait',sfx('fire'),{wait:900},n('It takes a while to get through. Then there are boots, coming from both ends, at a run, and two people swearing.'),
        n("'You were LATE!' 'YOU were late! I waved!' 'I waved FIRST!' And then nothing at all, for some time, but coats."),
        ...hy(S,n('Tobin is looking hard at a stalagmite.'),Y("There's dust in here. It's very dusty.",'sad')),
        n('They will not hear of your not taking something. One of them goes back for the second cup.'),
        flag('miners_met'),{gold:140},give('greatsalve',2),sfx('quest')],
      ['Go round and shout',n("You shout. The glass gives it back to you, late, in somebody else's voice. That is not going to help.")])];
  return[n('A long wall of glass. Nobody is in it. Then, about as long after as it takes to butter some bread, you walk in from the left, and stop, and stare.'),
    ...hy(S,...(f.hy_face?[Y("It hasn't given my face back yet."),n('It has not. It must be a very thick bit.')]
      :[n('Tobin is delighted. He goes right up to it, until his nose is flat, and he pulls the worst face that he has.'),
        Y("Come on, come on... nothing. Oh, that's a WASTE. That was one of my best ones."),n('He goes off to look at something else. The glass thinks about it.'),flag('hy_face')]))];
};

triggers.observatory_lens=S=>once(S,'dome',n('A round room, and a telescope as long as a street. The whole roof is open to the sky, and the sky is the colour of a dishcloth.'),
  ...hy(S,Y("Telescopes. Not frightened of telescopes. Number five.")));
signs.observatory_lens=S=>!S.flags.met_quill||S.quests.q_stars===0?[n('You put your eye to it. It is like looking at the inside of a sock.'),...hy(S,Y("My turn. ...Oh, wow. Oh, that's REALLY nothing.",'happy'))]
  :[n('The inn. The smithy. The lamp on the well. '+(lamps(S)?'Out in the wild places, '+lamps(S)+(lamps(S)>1?' more that lean':' more that leans')+' a little to the left.':'Nine windows.')),
    ...(gone(S)?[n('You find your own window without meaning to. There is one light in it. It is very still.')]:hy(S,Y("There's ours. I like that you can see it from here.",'happy')))];
signs.observatory_charts=S=>S.flags.q_stars_done?[n("The new chart is the right way down. It has names on it. THE INN. THE COAT WITH RINGS. THE SHY ONE."),
    ...(gone(S)?[n("At the bottom, by a cottage with a garden: 'THE TWO LAMPS. (Variable.)' The brackets have been done in a different ink.")]:[n("At the bottom, by a cottage with a garden: 'THE TWO LAMPS. One of these never keeps still.'")])]
  :[n("Charts of the stars. Each one is dated, and each one is blank, and each one is signed, 'Quill'."),n('In the corner of one of them, very faint, and rubbed out, there is a goose.')];
signs.observatory_wall=cords;

const LABELS=["'MARA. Red. Leans on the fence.'","'BRAM. Slow, but you can hang a coat on it.'","'ODETTE. Do not turn your back on it.'","'FENN. Will not be told.'"];
signs.greenhouse_beds=S=>S.flags.names_back?[n('Row upon row, and all the labels full again. Your writing is not as nice as his. There is a lot more of it, though.'),
    ...(S.flags.hy_weed?[n(gone(S)?"'TOBIN. (Weed.)' It has come into flower. It is orange. It has got into every other bed.":"'TOBIN. (Weed.)' has come up, in the middle of the leeks."),...hy(S,Y("LOOK at me go!",'happy'))]:[])]
  :[n('Kitchen beds. The king grew his own beans. Each row has a label, in beautiful writing, and none of them says what it is.'),
    n(LABELS.join(' ')),
    n("Further along: 'THE ONE WITH THE BREAD.' 'THE TALL ONE. Kind?' 'SOMEBODY'S BOY.' The writing gets bigger, like someone talking louder."),
    n('And then they are blank. There is row after row of them, stuck in quite straight.'),
    ...hy(S,Y("He named the beans after everybody. So as he'd not forget."),Y("...And then he did.",'sad')),
    ask('There is a pencil, on a string.',
      ['Write the names back in',n('You do the ones that you know. Then you do the ones that you only know to nod to. It takes a good long time. Nobody is blank at the end of it.'),
        ...hy(S,n('Tobin has done one of his own, and stuck it in with the leeks. TOBIN. (Weed.)'),Y("It says it on the packet. 'Comes back every year.'",'happy'),flag('hy_weed')),
        flag('names_back'),sfx('plant'),give('white_apple'),n('Under the last label there is a white apple, wrapped up in a page of beans. It has been kept for somebody.')],
      ['Leave them as they are',n('It was his garden. You put the pencil back on its hook.')])];
signs.greenhouse_tree=S=>S.flags.apples_taken?[n('A white apple tree. There are two pale places on it, where the apples were. There is already a bud.')]
  :[n('It is white all over, like something drawn and not coloured in. It has grown up out of a tin cup, and the cup is still round its ankle.'),
    n("There are two apples on it. Somebody has tied a label to each. One of them says 'MINE'. The other one says 'R.'"),
    ...hy(S,Y("Thirty years, and he's only ever let it have two.")),
    ask('The ladder is still against it. Only the bottom three rungs are worn.',
      ['Take both, and keep the second',sfx('harvest'),give('white_apple'),give('other_apple'),flag('apples_taken'),
        n('One is for the road. The other one is not yours to eat. There is somebody that you ought to give it to.')],
      ['Leave them on the tree',n('They have waited this long. You straighten one of the labels.')])];
signs.greenhouse_bench=S=>[n('A log, for sitting on. It is worn right down at one end. The other end is as good as new.'),
  ...hy(S,n('Tobin goes and sits on the new end. He bounces a bit.'),Y("There. Fairer.")),...after(S,n('You sit on the worn end. You had not known, until now, how you would get to know which one it was.'))];
triggers.greenhouse_heart=S=>once(S,'warm',n('It is warm. You had forgotten that it could just be warm, without anything being on fire.'),
  ...hy(S,n('Tobin has taken off his scarf. He looks smaller without it. He puts it back on.'),Y("He's got BEANS. What does he want with beans? He's a king of the DARK.",'surprised')));

/* ------------------------------------------------ old friends, new lines: a step added in front of what they already say ------------------------------------------------ */
const before=(id,fn)=>{talks[id]=fn;}; // null falls through to what story.js has for them
before('mara',S=>has(S,'postbag')?[
  n('You put the bag on the counter. Mara looks at the tooth marks, and then at you, and then she tips it out.'),
  M("That's my mother's writing. That's... that one's to ME.",'surprised'),
  n("There are two hundred and six. They are from all over. It is the same letter, more or less, in two hundred and six different hands."),
  n("'Are you all right? We have not heard.' 'It is still dark where you are.' 'Are you all right?' 'Write, if you can.' 'We are keeping a room.'"),
  M("They never forgot us. We thought... thirty years, we all thought it was only that nobody had written.",'sad'),
  ...hy(S,n('Tobin has already got a pencil out.'),Y('Right. Who are we doing first?','happy')),
  ...after(S,n('She pushes a pencil across the counter to you. You write the first one. It says that you are all right. You look at that for a while, and post it.')),
  n('By the evening there is a queue out of the door, and the shop has run out of envelopes.'),
  M("Take what you like. Go on. It's a post office now, apparently.",'happy'),
  take('postbag'),flag('post_delivered'),{gold:180},give('greatsalve',2),give('tonic',2),sfx('quest')]:null);
before('aldric',S=>has(S,'other_apple')?[
  n('You hold out the apple. He looks at the label for a long time. It is in his own writing.'),
  A("'R.' ...I knew that it was for somebody. I used to go up that ladder, and look at it, and think, he'll be along.",'sad'),
  ask('He does not take it. He puts his hands behind him, as a boy would.',
    ['Give it to him yourself',A('I think that I will have to. ...Keep it warm for me until then, will you? No. No, give it here. I have carried heavier.','sad'),
      n('He puts it in his one good pocket. You can see the shape of it from the outside. It is just where the other one used to go.'),take('other_apple'),flag('apple_aldric'),give('white_apple')],
    ['I will take it to him',A('Would you? Tell him... no. He will know what it is.','sad')])]:null);
before('rowan',S=>has(S,'other_apple')&&S.flags.rowan_alive?[
  n('You put it on the table, next to the cups. It is as white as paper. It has a label on it, with one letter.'),
  R("We always swapped. Half way round. He went up, and I went down, and I'd say, 'Yours looks better,' and it never did.",'sad'),
  n('He gets out a knife. He cuts it exactly down the middle, and he eats one half, very slowly, pips and all.'),
  R('It is quite the worst apple that I have ever eaten.','happy'),
  n('He wraps up the other half in his handkerchief, and writes a letter on that.'),
  take('other_apple'),flag('apple_rowan'),give('stew',2)]:null);
before('fenn',S=>S.flags.q_ferry_done&&!S.flags.oswin_fenn?[
  F("I saw a lamp go up, on that landing. Then a whole street of 'em. Thought I'd had a bad fish."),
  ...(S.flags.isle_seen?[ask('There is candle wax on his cuff.',
    ['Sixty-one candles?',F("Aye, well. I'm the one who took the tongue out of that bell. Sixty-one folk got their feet wet on account of me. It's only wax.",'sad'),
      F("Never could look that ferryman in the eye. He thinks I'm cross with him. I just wave.",'sad')],
    ['Say nothing about the wax',F("...You've seen it. Go on, then. Don't make a song of it.",'sad')])]:[]),
  n("'He thinks that you are angry with him,' you say. Fenn puts down his rod."),F("With HIM? He got 'em all OUT.",'surprised'),
  n('He looks at the water for a bit. Then he picks up his lunch, looks at how much there is, and breaks it into two.'),
  F("I'm only going to see about a rope.",'happy'),flag('oswin_fenn'),give('salve',3)]:null);

/* ------------------------------------------------ Tobin, when you turn round and talk to him ------------------------------------------------ */
// place lines first, then the chapter's; each list goes round, so that he does not say the same thing twice running
const chat={
  hearthgarden:[[Y("I've been thinking about soup."),n('You wait. That was all of it.')],
    [n('He is looking at the patch of bare earth by his sign, very casually, from about a foot away.'),Y("Nothing. No reason. How long do things usually take?")],
    [Y("Do you ever stand here, and look at the house, with the lamp on, and just go... that's ours?"),n('He does it for a bit. You do it as well.')]],
  home:[[Y("I could cook tonight."),ask('He has already got an apron on.',['No',Y("That's what the kitchen said.")],['...Go on, then',n('It is a sort of pie. It has a sort of a top. You both have bread.'),Y("It's better cold. I expect.")])],
    [n('He has put both of the lanterns on the sill, side by side.'),Y("So they've got company. Gladys gets nervous.")]],
  village:[[Y("I'm not allowed in the kitchen at the inn any more. I'm allowed NEAR it."),Y("They let me wash up. I've got a system. It's mostly dropping.",'happy')],
    [Y("Count the windows. Go on. Every one of them has got somebody in it having their tea. I love that."),n('He really does seem to be counting.')]],
  whisperwood:[[Y("The trees are whispering again."),Y("I whispered back. It's only polite. I think that one of them's called Keith.",'happy')],
    [n('He has hold of your sleeve.'),Y("It's so YOU don't get lost.")]],
  hollow_oak:[[Y("Somebody lives in a TREE. Why don't WE live in a tree?"),Y("We could have a rope. I'd only fall out at first.",'happy')]],
  deepgrove:[[n('He is walking so close behind you that he has trodden on your heel four times.'),Y("Number one on the list. Not frightened of the dark. It's just there's a lot of it all in one PLACE.")]],
  marsh:[[n('One of his boots is making a noise.'),Y("I've got a frog. In my boot. No, leave him, he's settled.",'happy')],
    [Y("What's that smell?"),n('You both look down.'),Y("...I'm going to say, the marsh.")]],
  sunken_shrine:[[Y("Do you think that they had fish in here before it sank? Or did the fish just turn up, and not say anything?")]],
  pass:[[Y("Breathe in. That's MOUNTAIN, that is. You can't get that at home."),n('He breathes in too much of it, and has to sit down.')],
    [Y("I'm going to roll a rock off."),ask('He has found one the size of a bun.',['Do not roll a rock off',Y("...I've put it back. I've said sorry to it.")],['Go on',sfx('step'),n('It goes about a yard.'),Y("DEVASTATING.",'happy')])]],
  mine1:[[Y("Hello!"),n("'Hello,' says the mine. 'Hello. Hello.'"),Y("Isn't it friendly?",'happy')]],
  mine2:[[Y("Bats. I had bats on the list. I've had to cross out bats."),n('He looks up, and lowers his voice.'),Y("They don't even DO anything. They're just all ELBOWS.",'surprised')]],
  deep_forge:[[Y("It's lovely and warm. That's the worst thing about it."),n('He is standing on the side of you that the heat is coming from. He has not mentioned it.')]],
  frostpeak:[[Y("I can't feel my face. How's it doing?"),ask('It is very pink.',['It is still there',Y("Oh, good. I'd miss it.",'happy')],['It has frozen like that',Y("NO. Which one? Which FACE?",'surprised')])],
    [n('He takes his scarf off, and puts it round you, and does not say anything about it. Two minutes later, his teeth start.'),Y("I'm f-f-fine.")]],
  citadel_hall:[[Y("Whoever does the dusting in here must be FURIOUS.")],[n('He keeps looking into the helmets.'),Y("Evening. ...Evening. ...Nobody in. Evening.")]],
  citadel_library:[[Y("Imagine having all these books, and nobody to read you the voices.",'sad')]],
  throne:[[n('He has taken hold of your sleeve. He is not pretending that it is for your sake.'),Y("Together, yeah? I'll look first. I promised. I'll look, and then we'll go.")]],
  shop:[[Y("I've not touched anything."),n('Something at the back falls over.'),Y("That was ALREADY going to do that.",'surprised')]],
  inn:[[Y("One day I'm going to have a chair in here that's just mine. With a dent in it."),n('He tries a few. He is very fair about it.')]],
  smithy:[[Y("Bram let me hold the hammer. Only hold it. He held the other end of it.",'happy')]],
  chapel:[[n('He whispers it.'),Y("I always feel as if I've got muddy boots on in here."),n('He has got muddy boots on.')]],
  rowan_house:[[Y("He made me a cup. It's sort of... brown. I love it. I don't know why anybody ever says anything about it.",'happy')]],
  lamphouse:[[Y("Two chairs. Two hooks. Two of everything. I'd want to live here, if I was two people. ...Well. We are.",'happy')]],
  orchard:[[S=>Y(S.flags.hy_rung?"She calls me Ladder. Nobody's ever called me after something I've BROKEN before. It'd take ages.":"All these coats, and nobody in them. I keep wanting to do up the buttons.")],
    [Y("If I had a tree, I'd name every single apple."),Y("That one's Brian.")]],
  cider_barn:[[n('He is reading out the names on the barrels, quietly, one after another, in case they like it.')]],
  old_road:[[Y("If a coach came NOW, right now, I'd get on. I wouldn't even ask."),n('He thinks about it.'),Y("I'd ask if you could come. Then I'd get on.",'happy')],
    [Y("So there's a duck, and it's walking down a road like this, and it doesn't know that it's a duck..."),n('This goes on for a mile and a half.'),Y("...and they all lived happily ever after. Except for the goose.")]],
  lakeshore:[[S=>Y(S.flags.hy_stone?'Eleven.':"Good stones, these. FLAT stones. There's a pier down in the south-west. I'm only mentioning it.",'happy')],
    [Y("He waits here every night, in case somebody comes. I'd come. I'd come just so as he could say, there you are.",'sad')]],
  ferry:[[n('He is standing on a window, with his head on one side, so as to be the same way up as the furniture.')]],
  high_meadow:[[S=>Y(S.flags.bench_built?"I know where I'm going to be when it comes up. That's a good feeling, that. Knowing where you'll be.":"Look at my map. South-west corner. That's not a duck, that says FRONT ROW. The duck's next to it.",'happy')],
    [n('He lies down in the grass with his arms out.'),Y("If you shut your eyes, it's any time you like.")]],
  windmill:[[S=>Y(S.flags.q_mill_done?"LOVELY AND LOUD, ISN'T IT?":"She sat down to wait for one night to be over.",S.flags.q_mill_done?'happy':'sad')]],
  glass_cave:[[Y("Everything I do in here, I'm going to do AGAIN in a minute. I'd better do it well.",'happy')]],
  observatory:[[S=>Y(S.flags.hy_toast?"Two out of ten. TWO. It's got a burnt side and everything.":"What if there's one up there, and it's been looking down here for thirty years, going, 'Cloud'?",S.flags.hy_toast?'angry':undefined)]],
  greenhouse:[[Y("He came in here and grew leeks. In the middle of being a king. I can't hate somebody who's staked up his BEANS.",'sad')]],
};
const chapter=[
  [[Y("First day! First proper day. I've packed. I've packed string, and a different bit of string.",'happy')],[Y("What did the lamp say to the dark?"),n('You wait.'),Y("I'm not telling you. You have to be ready.",'happy')]],
  [[Y("Lamplighters. Us. I keep saying it. LAMPLIGHTERS. It sounds like somebody who knows what they are doing.",'happy')],
    [Y("I'm keeping a list. 'Things I am not frightened of.' I've got four so far. I had five, but then there was the bat.")],
    [n("He has the map out. Yours has a scale. His has a duck."),Y("It's so that you know where the duck was.")]],
  [[Y("When you lit that lamp, did it feel as if somebody was... pleased? Just for a second? ...Me too.",'surprised')],
    [n('He holds up his hand for you to hit. You both miss. It is what you do now.')],
    [Y("Whoever's awake first when it comes up has to wake the other one. That's the deal. Even if you're dribbling.",'happy')]],
  [[Y("I keep counting people. I know that they're all there. I just go round again.",'sad')],
    [S=>Y(S.flags.dream_done?"I'm looking first. See? That was me, looking. I'm getting really good at it.":"Everybody's all right. I've checked. I'm just going to check.")],
    [n('He is carrying Also Gladys in both hands, like something that might spill.')],
    [Y("After all this I'm going to sleep for a week. You can wake me if there's a sun.",'happy')]],
];
const turn={},cycle=(key,arr)=>arr[turn[key]=((turn[key]??-1)+1)%arr.length];
friendAt.start=S=>{ // the thing he wants to finish: one errand of his own
  const q=S.quests.q_friend,f=S.flags;
  if(q===undefined&&f.met_rowan&&!['throne','hollow','dream','vigil'].includes(S.map))return[
    n('He has been waiting for you to turn round. He has got his half of the map out, the one with the duck on it.'),
    Y("When we get the sun going, everybody's going to be watching. And it'll be PACKED. So I want us to have somewhere to sit."),
    n('In the middle of nothing, up past the north pass, he has written FRONT ROW, and underlined it so hard that it has gone through.'),
    Y("I'm going to build us a bench. I've never built a bench. How hard can a bench be?",'happy'),
    ask('He has already got a pencil behind each ear.',['It has to be a good one',Y("It's going to be the best bench in the WORLD.",'happy')],['Has the bench been told?',Y("It's a surprise. For the bench.",'happy')]),
    quest('q_friend',0),n('The High Meadow is through a gap east of the north pass. The best view will be from the cliff, in its south-west corner.')];
  if(q===1&&S.day%2)return[n('He counts on his fingers.'),Y("Plank. That's Nell, in the orchard. Bolts. That's Oswin, on the shore. Bench. That's us.",'happy')];
  if(q===2)return[Y("We've got a plank. We've got BOLTS. Meadow. South-west corner. Come on, come ON.",'happy')];
  return null;
};
let asked='';
talks.friend=S=>{
  if(gone(S))return S.coop?[cycle('light',[Y("Still here."),Y("Left. No, your other left."),Y("You're doing fine. You've got jam on you, but you're doing fine.",'happy'),Y("I'd carry something, only... you know. No hands.")])]
    :[n('You turn round to tell him something.')];
  const q='q'+S.quests.q_friend+S.map,s=asked!==q&&friendAt.start(S);
  if(s){asked=q;return s;}
  const st=Math.min(3,state(S)),here=chat[S.map]||[],i=turn[S.map]??-1;
  const steps=here.length&&i+1<here.length?cycle(S.map,here):(turn[S.map]=-1,cycle('chapter'+st,chapter[st]));
  return steps.map(x=>typeof x==='function'?x(S):x);
};

/* ------------------------------------------------ Tobin, thinking out loud as he walks (60 characters at most) ------------------------------------------------ */
const barks={
  hearthgarden:['Is it me, or is that turnip looking at us?','I love our gate. It squeaks my name.','Do not look at my corner.','Bags not weeding.'],
  village:['Evening! Evening. Evening!',"I didn't break it. Whatever it is.",'Smell that? Somebody else is cooking. Thank goodness.','Mara waved! ...Oh. She was shooing.'],
  whisperwood:['That tree moved. That tree definitely moved.','Shh. The leaves are gossiping.',"I'm not lost. I'm early."],
  deepgrove:['I can hear my own eyebrows.','Stay close. For your sake.','I do not like how polite it is in here.'],
  marsh:['Squelch.','That was my good boot.','Something just ate a bubble.'],
  sunken_shrine:['Mind the... yes. That puddle. Too late.','Echo! ...It said it back wetter.'],
  pass:['My ears popped! Both of them!','You can see our house! Or a sheep.','Who put a mountain HERE?'],
  mine1:["If I sneeze, it's been lovely knowing you.",'Ooh, shiny. Ooh, shiny. Ooh, sh...','Left a crumb trail. Ate it. Sorry.'],
  mine2:['That is a LOT of elbows up there.','I am humming because I like it. No other reason.'],
  deep_forge:["I've stopped being cold. I'd like to go back.",'My eyebrows feel crispy.'],
  frostpeak:["I c-can't f-feel my jokes.",'I ate some snow. It was all right.','Have we tried asking the mountain nicely?'],
  citadel_hall:['Wipe your feet.','Fourteen suits of armour. Not one sandwich.','I keep saying sorry to the carpets.'],
  citadel_library:['Shh. ...No, I was shushing me.','Some of these books have never been opened.'],
  orchard:['Evening, coat. Evening, coat.','I touched an apple. I put it back. Mentally.','That scarecrow was over THERE.'],
  old_road:['Clip clop. Clip clop. ...I miss a horse.','Nearly there! I have no idea where.','Wheel tracks. Really, really old ones.'],
  lakeshore:['That one is flat! No. That one! No.','There is a duck. Put it on the map.','Sand. In both boots. Already.'],
  high_meadow:['WIND! I LOVE it! WHAT?','That sheep has a longer side.','Front row, this. Best seats in the world.'],
  glass_cave:['I just saw the back of my own head.','Do not run. We would only have to watch it later.'],
  observatory:['Do not lean on anything. That was to me.'],greenhouse:['It is warm! I had forgotten warm!','Hello, beans.'],
};
const barkBy=[
  ["Day one! Is it still day one?","I packed string.","What did the lamp say to the dark? ...No. Later."],
  ['Lamplighters! That is us! That is what we are!','Gladys is doing ever so well.','Have we eaten? I feel we have not eaten.','I could draw that. As a duck.'],
  ['Do you think he knows we are coming?','I am not tired. My legs are.','Hmm hmm hmm, hm HM... how does it go?'],
  ['Everyone was all right. I counted.','Also Gladys says hello.','Still here! Just checking that you were.','When this is over, I am sleeping till lunch.'],
];
const barkAny=['I am fine.','My turn to carry the snacks. ...About the snacks.','Race you! No. Wait. Stitch.','And they all lived happily ever after.','I had a joke about a bucket. It has a hole in it.',"If you're cold, you can have my scarf.",'I am naming that rock Susan.','I have got a stone in my boot. I quite like it.','You walk fast when you are thinking.'];
const barkHurt=['You are limping. I saw that. Sit down a minute?','Salve. Now. I am not asking.','You look awful. In a nice way. Drink something.'];
let last='';
const bark=S=>{
  if(!here(S))return null;
  const st=Math.min(3,state(S));
  const promised=S.flags.dream_done?['I looked first. Did you see me look first?','I looked. I looked TWICE. Then I went.']:[];
  let pool=S.hp<S.maxHp*.35?barkHurt:[...(barks[S.map]||[]),...(barks[S.map]||[]),...barkBy[st],...promised,...barkAny.filter((_,i)=>(i+st)%2)];
  pool=pool.filter(l=>l!==last);
  return last=pool[Math.floor(Math.random()*pool.length)];
};

/* ------------------------------------------------ ordinary things, looked at ------------------------------------------------ */
// L(general, {map: [...]}): each entry is [what you see, what Tobin adds, what is there once he does not]; the last two are optional
const L=(all,per={})=>(S,map,times)=>{
  const arr=per[map]?[...per[map],...all]:all,[see,he,left]=arr[times%arr.length];
  return[n(see),...(he&&here(S)?[Y(he)]:[]),...(left&&gone(S)?[n(left)]:[])];
};
const looks={
  stump:L([['A stump. You count the rings, and get to thirty, and after that they are too thin to count.',"That's when the sun stopped. It was still TRYING, though."],
      ['A stump, just the right height for sitting on.','I bagsied that one. I bagsied it with my mind.','Nobody bagsies it.']],
    {smithy:[['The stump that Bram keeps his second-best hammer on. The hammer has a name. It is on a small brass plate.']],
     high_meadow:[['Someone once started to carve a mushroom out of this. Then they looked at the view.']]}),
  well:L([['You drop a pebble in. You wait. You begin to wonder about it. Plop.',"I dropped a bun down there once. I still think about it.",'You had two pebbles. You put the other one back in your pocket.'],
      ['The rope is worn thin in one place, where a great many hands have all had the same idea.']],
    {village:[['The well, and over it, a sun cut out of tin. When the wind catches it, it nearly shines.','We should give it a polish. So as the real one knows what to aim for.']],
     dream:[['There is no tin sun over the well. They have never needed one.']],cider_barn:[['It is not a well. It is where she washes the mugs. Both of the mugs.']],
     greenhouse:[["A little stone well, with warm water in it. On the bucket it says: 'NOT FOR SOUP. A.'"]]}),
  bookshelf:L([['Somebody has filed these by how sad they are. It gets heavier towards the left.',"Is there one with a duck in?",'You take one off the light end. You put it back.'],
      ["'A Short History of Tuesday.' 'Moss, and How to Bear It.' 'The Sun: A Memoir.'"]],
    {observatory:[["'Nothing, vol. 1.' 'Nothing, vol. 2.' There are thirty of them. 'Nothing, vol. 9' is much thicker than the rest."]],
     citadel_library:[['Every one of these is a book on how to make something stay. Not one of the bookmarks gets as far as the end.']],
     home:[['Two books. One is about lamps. The other one is propping up the shelf.',"I've read the one that's propping up the shelf. It's better than you'd think."]],
     inn:[['The books that people have left behind. In the front of every one Odette has written who to give it back to.']]}),
  stove:L([['The stove is warm, and it smells of whatever happened on it last.',"That wasn't me. That one was honestly not me.",'It smells of nothing burnt at all.']],
    {inn:[["There is a chalk line on the floor, a yard from Odette's stove. It says: TOBIN.","She let me stand ON it once. It was raining.",'Nobody has rubbed it out.']],
     windmill:[['An oven with a loaf in it. It has the look of a loaf that has been told to wait.']]}),
  fireplace:L([['You hold out your hands. For a minute you are not going anywhere.',"I can hear a face in it. SEE a face. You know what I mean.",'You leave room on the other side. It is only habit.'],
      ['The poker has been bent, and bent back again. There will be a story to that.']],
    {rowan_house:[['A small fire, very neatly kept. There are two pairs of slippers in front of it. One of them is new, and thirty years old.']],
     old_road:[['A hearth with no house round it. There is a kettle hung over it, with a bird in it. She looks very settled.']]}),
  barrel:L([['A barrel. You knock on it. It is about half full of something that does not knock back.',"What if it HAD, though?"],
      ['There is a ring on top, where somebody puts a mug, always in the same place.'],
      ['Empty. It has been swept out.','I could fit in that.','He always said that he could fit in one of these. You measure it with your eye. He could not have.']],
    {inn:[['Small beer. A note says: ONE EACH. Below it, in a different hand: OR SO.']],mine1:[['LAMP OIL. NOT FOR FRYING. Somebody must have, or they would not have written it.']],
     smithy:[['The quenching barrel. The water has gone the colour of a thunderstorm.']]}),
  crate:L([['A crate. It says THIS WAY UP. It is the other way up.',"It's happy as it is."],['Straw, and a very neat space in it, in the shape of something that is not there.'],
      ['Turnips. They look as if they know something.']],
    {shop:[["RETURNED. It is a jar, in eleven pieces. The label says: 'Tobin. AGAIN.'","I'm paying it off. I'm up to the lid.","Mara has not thrown it away. She has moved it on to the shelf."]],
     ferry:[['LIFE JACKETS, CHILDREN, 14. All fourteen of them have been used. They have been washed, and folded, and put back.']],
     citadel_hall:[['Bootlaces. Hundreds and hundreds of pairs. An army has to stand up, even if there is nobody in it.']]}),
  cart:L([['A cart, with one wheel that squeaks and one that listens.',"Get in. I'll push. ...All right, you push."],['The brake is a brick on a string. The string is doing most of it.']],
    {orchard:[["Nell's cart. It has not been anywhere for twelve years. The axle has been greased this morning."]],old_road:[['The shafts are propped up, ready. There is moss on the seat, in the shape of nobody.']],
     village:[["There is a goose asleep in the cart. It opens one eye. It has rights.","That's Brenda. We don't talk about it."]]}),
  boat:L([['A boat, upside down, being a roof for some snails.'],['There is a hole in it the size of a boot.',"It's a very specific size, that hole. I'm not saying anything.",'It is the size of his left boot. You never did get to the bottom of that.']],
    {lakeshore:[["Oswin's small boat. The oars have been laid out side by side, like cutlery."]],marsh:[["Fenn's boat. She is called SPARE. There does not seem to be another one."]]}),
  anvil:L([['There is a dip in the top of it, where thirty years of horseshoes have all been hit in the same place.',"DING. ...Sorry. I had to.",'You flick it with your fingernail. Ding.']],
    {mine1:[['Somebody has tried to mend a kettle on this. They have ended up with a very interesting hat.']],citadel_hall:[["Four hundred helmets have been made here. In the dust, there is one drawing of a much smaller one, with 'too big?' next to it."]]}),
  forge:L([['The heat comes off it like somebody shutting a door in your face.',"My eyebrows! ...No, they're there. Are they there?",'It is a very quiet sort of roar.']],
    {smithy:[["Bram's fire. He says good night to it. You have both heard him, and neither of you has ever let on."]]}),
  table:L([['Someone has carved their initials in it. Someone else has carved OI.'],['Crumbs. You can read a whole breakfast in them, if you know the people.',"That bit's jam. That's definitely my jam.",'There is a bit of jam that nobody has wiped off.']],
    {home:[['Two mugs, two spoons, and one plate with a crack in it that you both pretend not to have got.',"I've got the crack. It's my turn.",'Two mugs. You wash up both of them.']],
     rowan_house:[['Three cups, and a pot under a cosy. One of the cups has never been used. It has never been put away, either.']],
     inn:[['The corner table. It is laid for one. You find that you walk round it.']],citadel_hall:[['It is laid for four hundred. There is not one crumb.']],
     dream:[['Everything is laid out for tomorrow. Nobody has thought about it twice.']],observatory:[['Ink, a ruler, and a mug with thirty rings inside it. Quill keeps very exact records of everything but tea.']]}),
  chair:L([['A chair. One leg has been mended, by somebody who loved the chair more than they understood it.'],['It is still warm. You look round. There is only a cat.',"Hello, cat. Is this your chair? He says it's his chair."]],
    {home:[['There are two chairs. One of them has had its back legs worn down, from being tipped.',"It's not worn. It's BROKEN IN.",'You push it in under the table. Then you go and pull it out again.']],
     inn:[['There is a cushion on this one. Everybody walks round it. When you ask them why, they have to think.']],
     windmill:[["Corin's chair. It leans back so far that it is nearly a bed."]],ferry:[['A chair, bolted to the wall, which was the floor.']],
     lamphouse:[['Two dents, in the same long seat. One is a good deal deeper than the other.']]}),
  shelf:L([['Jars. String. A thing for getting the lids off the jars, tied up with the string.',"I'm not touching. I'm touching with my EYES."],['There is a clean, round place in the dust, about the size of a clock.']],
    {shop:[["The high shelf. Everything on it is just out of Tobin's reach. This is not an accident.","I've got a stool on order.",'There is a stool under it, with a ribbon on. It must have come this week.']],
     ferry:[['LOST PROPERTY. One glove, one trumpet, and one set of teeth. Thirty years, and nobody has liked to ask.']],
     lamphouse:[['A tin cup, with dry earth in it. Something has been grown in it, once, and moved on.']]}),
  pot:L([['A pot. You look in. There is another, smaller pot in it, looking up.',"It's had a baby!"],['It has been broken, and mended with something gold. It is prettier along the break.']],
    {home:[['Something of Tobin\'s is soaking in this. It has been soaking for eight days. It has started to win.',"It just needs another day.",'You ought to scrub it. You get as far as the brush.']]}),
  banner:L([['A sun, sewn on by someone who had seen one. They have given it a slight smile.',"Is that what it looks like? Has it got a FACE?"],['The bottom edge has been let down, twice, as if the banner had been growing.']],
    {throne:[['Ash and gold thread. If you stand close to it you can see that the sun has been unpicked, very carefully, and kept.']],citadel_hall:[["It says: 'STAY.' You had thought that it would say something about victory."]],
     lakeshore:[['A ferry flag. It means, I am coming alongside. It has been flying for thirty years.']]}),
  pillar:L([['It goes up a good deal further than it needs to.'],['There are finger marks in the stone, at about your height, where people came round it in the dark.',"Mine fit! Look. ...That's a bit horrible, actually.",'One set is at the height of his. It is only somebody else. It was a long time ago.']],
    {sunken_shrine:[['There are nine different water marks. Someone has written a date next to the first four, and then given up, or got wet.']],
     high_meadow:[['A stone with a hole in it. You can see the village through it, as small as a biscuit.']]}),
  statue:L([['Someone famous. The name has worn off, and he looks the happier for it.',"I'm going to call him Clive.",'You called him Clive, the two of you. He still looks like a Clive.'],
      ['She is holding up a stone lantern. Somebody has put a real candle end in it.'],['There is a bird on its head. The bird is also trying to look important.']],
    {village:[['The First Lamplighter. Nobody knows what she looked like, so they gave her the face of whoever was making the sandwiches.']],throne:[['A stone knight, kneeling. Behind him, where you were not meant to look, he has got his fingers crossed.']],
     hollow:[['It might have been a person. It might have been a lot of people. The cold has had it for too long to say.']]}),
  window:L([['From here you can see eleven other windows. In every one of them, somebody is looking out at the rest.'],['Your own face, with the dusk behind it.',"And mine! Budge up. ...There. Family portrait.",'It is a good big window. There is a lot of it left over.']],
    {home:[['You can see the lamp by the gate from here. That is what the window is for.','I left it on. I always leave it on.','It is on. You left it on. You do it for the pair of you now.']],
     inn:[['There is a clean patch at the height of a woman sitting down, where somebody has been keeping an eye on the road.']],ferry:[['It is under your feet. There is a crab on the other side of it, who has been wondering about you.']],
     throne:[['You can see the whole valley from here. All its little lamps. He would have seen every one of them, every night.']]}),
  scarecrow:L([['It is only a scarecrow. It is only a scarecrow. It is only...',"DID IT BLINK?",'You wait, to see if it will do anything. You would quite like it to.'],['Its hands are gloves, stuffed with straw. Someone has darned the gloves.']],
    {hearthgarden:[['Your scarecrow. Tobin made it. It is looking the wrong way.',"He's not looking the wrong way. He's looking at the crows that are BEHIND us.",'It is wearing one of his shirts. You had forgotten that. You do up the cuff.']],
     greenhouse:[['A scarecrow, indoors, where there has never been one crow. It has a little paper crown on.']],high_meadow:[['It has blown over so many times that somebody has planted it lying down.']]}),
  campfire:L([['Someone has built this properly, and left a bit of dry wood under the stone for the next person.',"I'd have put a sausage under there as well.",'You put a bit more under the stone. You find that you have put enough for two.'],['Ash, and three pips. Somebody sat here and had an apple.']],
    {pass:[['There are names burnt into the log with a hot stick. People going up. You look for the ones that come down again.']],frostpeak:[['The snow has melted in a ring round it, just big enough for two people who like each other.']],
     glass_cave:[['In the glass there is still a little fire going. It went out an hour ago.']]}),
  minecart:L([['It has been stopped with a boot. The boot is still in there.',"Can I ride in it? What if I just SAT in it? What if it just HAPPENED?",'It would have gone very fast. You would have shouted at him all the way down.'],['Somebody has chalked a tally on the side. Under it: AND ONE CAT.']],
    {mine2:[['It is full of glow-moss. Somebody was taking it home. You can see where a small hand has already had some.']],smithy:[["A flower bed, on wheels. Bram says that it is for scrap. It has been watered."]]}),
  giantoak:L([['It would take nine people to put their arms round it. It looks as if, at one time or another, nine people have.',"I'll start. You stand there and be the other eight.",'You put your arms out. You are no good at being the other eight.']],
    {hearthgarden:[['There are two lines of string hanging from it, and no swing.',"I'm GETTING to it.",'There is a plank leaning against the back, sanded, with two holes in it. He was getting to it.']],
     greenhouse:[['An oak, in a mountain. Somebody carried it here in his pocket.']],dream:[['It has leaves of a colour that you do not have a word for. Everyone else is just walking past it.']]}),
  mushroom:L([['A mushroom, with a smaller mushroom under it, out of the rain.',"Do NOT eat that. That was to me."],['It gives off a very small light. It is not much. It is doing it all by itself.','Good for you, mate.','You say it for him. Good for you, mate.']],
    {hollow_oak:[['It has a tiny door in it, painted on. You knock. It is only polite.']],marsh:[['It goes pff. You are going to smell of that until Thursday.']]}),
  hay:L([['Hay. There is a dent in it, about as long as somebody who was only going to shut his eyes for a minute.',"It was a TEST. I was testing it.",'The dent is still there. You leave it alone.'],['Something in there squeaks, and then very clearly decides not to.']]),
  counter:L([['There is a groove worn in it, from thirty years of small change.'],['A bell. RING FOR SERVICE.',"Can I...? I'm going to. I've rung it. I regret it.",'You ring it, once. It goes on for longer than you expected.']],
    {shop:[["CREDIT, a slate. Most of it is Tobin's. It says: 1 jar, 1 jar, 1 jar, 1 window, 1 jar.","The window wasn't me. The window was the JAR.","It has been wiped clean, except for the name."]],inn:[['A jar, for coppers. FOR THE FIRST MORNING, it says. It is nearly full. They have had to change the jar six times.']]}),
  shrine:L([['Someone has left a biscuit. It has been there for a good while. Nothing has dared.',"I didn't. I THOUGHT about it.",'You leave another one next to it.']]),
  deadtree:L([['It has been dead for years, and it is still holding up a nest.'],['Every branch is pointing the same way, at the place where the light used to come from.',"It's like it's asking."]]),
  crystal:L([['There is a very small you in every one of its sides. One of them looks a bit braver than the rest.',"That one's MINE. That one's got my hair.",'You look in all the sides. There are only yous.']]),
  stall:L([['The stall is packed up for the night. It has been the night for thirty years. The ribbons have been changed, though.',"I'd sell toast. TOBIN'S HOT TOAST. There'd be a queue. Going away from it."]]),
  brazier:L([['It has been lit for so long that nobody remembers whose turn it is. Everyone seems to think that it is theirs.']],
    {citadel_hall:[['It is cold ash. It has been raked, though, into very straight lines, by something that had nothing else to do.']]}),
  plant:L([['It is doing its best with a candle.',"Go on, son. You've got this.",'You turn it round, so that the other side gets some.']],
    {greenhouse:[["'DO NOT WATER ON A FRIDAY,' says the label. Then, smaller: 'What is Friday?'"]]}),
};

/* ------------------------------------------------ the endings: who comes to the high meadow, and where you sit ------------------------------------------------ */
// story.js tells the morning itself. These lines go in round the one that begins 'They put him in the high meadow'; without it, nothing is added.
const meadow=S=>{const f=S.flags;return[
  ...(f.side_tamsin_comes?[n('Nell has come, between the shafts of the cart. She has fifty-two coats, for whoever is cold. She has brought one mug more than there are people.')]:[]),
  ...(f.linnet_letters?[n("There is somebody very small standing up on the cart. 'ARE YOU HER?' she shouts. 'I AM!' shouts Nell. You can hear them across the lake.")]:[]),
  ...(f.side_oswin_comes?[n('Oswin has brought sixty-one people over the water, and he sat down the whole way. The seat next to his has a cap on it, so that nobody takes it.')]:[]),
  ...(f.side_quill_comes?[n("Quill has stayed up. 'There was one,' says Quill. 'Just before it got light. A real one. It is not as good as the goose.'"),
    ...(f.hy_toast?[Q('But next to it there were four more, in a sort of square. A bit burnt, down one side. I did not make that up. I want that written down.','surprised')]:[])]:[]),
  ...(f.side_della_comes?[n('And up on the hill, somebody lets off a brake.'),D('MORNING, CORIN! MORNING, NOON! IT IS MORNING! LOOK AT IT!','happy')]:[]),
];};
const bench=S=>{const f=S.flags;return f.bench_built||f.bench_alone?[
  n(f.bench_built?'The bench is there already. He had built it himself, with you to hold the nails. It rocks.':'The bench is there already. You had built it for him, and taken a bit off one leg, so that it would rock.'),
  n('It is facing exactly the wrong way. You sit down on it, at your end, with your back to the sunrise.'),
  n('And so it is not the sun that you see. It is what it does. It comes down the valley one door at a time, and people step out into it, and look up.'),
  n('It is the best seat in the world. He would have said so. He would have said so all day.'),
  ...(f.bench_promise?[n("'I will be there,' you had told him. You are.")]:f.bench_tease?[n('You do the toast. You do it perfectly. You look at it. Then you hold it over the fire until it goes black down one side.')]:[]),
  ...(f.button_won?[n('You put a brass button down on his end. He won it. Somebody ought to have told him.')]:[]),
  ...(f.kept_stone?[n("There is a flat stone in your pocket. 'Throw that one when you've had a really good day.' You turn it over. Not yet. But you can see it from here.")]:[]),
]:[];};
const endingWas=STORY.ending;
STORY.ending=(id,S)=>{
  const s=endingWas(id,S);if(!s)return s;
  const i=s.findIndex(x=>x.say?.startsWith('They put him in the high meadow'));if(i<0)return s;
  const rest=s.slice(i+1),b=bench(S);
  if(b.length&&rest[0]?.say?.startsWith('Mara brings the sandwiches'))rest[0]={...rest[0],say:rest[0].say.replace(' You sit down on the grass, and eat yours next to his.',' You eat yours next to his.')};
  return[...s.slice(0,i+1),...meadow(S),...b,...rest];
};

/* ------------------------------------------------ wiring ------------------------------------------------ */
// What STORY had before still answers first for anything that this module does not know about.
const old={talk:STORY.talk,sign:STORY.sign,trigger:STORY.trigger};
const answer=(table,id,S)=>{const s=table[id]?.(S);return s?.length?s:null;};
STORY.sign=(key,S)=>{
  if(S.vigil)return old.sign(key,S);
  const s=answer(signs,key,S);if(s)return s;
  const o=old.sign(key,S);
  return base[key]&&(!o||!o.length||o[0].say==='The writing has worn away.')?[n(base[key])]:o;
};
STORY.trigger=(key,S)=>(S.vigil?null:answer(triggers,key,S))||old.trigger(key,S);
STORY.talk=(id,S)=>{
  if(S.vigil)return old.talk(id,S);
  const o=talks[id]?null:old.talk(id,S);if(o)return o;
  if(S.flags.tobin_gone&&!S.flags['grief_'+id]){const g=old.talk(id,S);if(g?.[0]?.flag==='grief_'+id)return g;} // they have to be told, before anything else
  return answer(talks,id,S)||old.talk(id,S);
};
if(typeof looks!=='undefined')STORY.looks=looks;
if(typeof bark!=='undefined')STORY.bark=bark;
return{signs,triggers,talks,base,here,gone,state};
})();
if(typeof module!=='undefined')module.exports=SIDE;
