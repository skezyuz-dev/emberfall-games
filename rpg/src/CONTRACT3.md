# EMBERFALL - contract part 3 (wins over parts 1 and 2 where they differ)
The user's direction: challenging, unique, very emotional, with a very hard switch-up. All writing, art and maps stay original.

## A. THE SWITCH: chapter "The Vigil"
The player beats the king. Before he explains anything, the game appears to END: a card says THE END. Back at the title screen the sky has gone dark and the only button is "Continue - Night 1, Aldric". The player is now ALDRIC, thirty years ago, alone below the citadel, holding the dark back by hand. Same controls, colder game. The player has just beaten this man; now they live how he became the king. It ends with him writing the letter that began the player's own game, then cuts back to the present, to the man on the floor.

### Script steps (engine.js, mine)
{vigil:'start'} saves, plays the false ending and the changed title, stashes the player's own stats, items and gold in S.stash, gives Aldric his own (hp 90, mp 0, no items, no gold, skills []), sets S.vigil={night:1,left:[ids of STORY.memories]} and S.flags.vigil_on, loads map 'vigil' at MAPS.vigil.start, then runs STORY.vigil(S). The steps after it in the same script are dropped.
{night:n} black card "Night n" (or "Night 10,957"), sets S.vigil.night, heals, saves, puts Aldric back at MAPS.vigil.start. The steps after it still run.
{forget:id} that memory leaves S.vigil.left, with a sound and a dimming of the screen.
{vigil:'end'} restores S.stash, sets flags vigil_done and kept_<id> for every id still in left, deletes S.vigil and S.stash, moves to map 'hollow' at (16,27). The steps after it still run.
Loading a save made in the Vigil shows the dark title and calls STORY.vigil(S) again, so STORY.vigil must give the right opening for whatever S.vigil.night is.
While S.vigil exists the hero is drawn as actor 'young_aldric' (from night 5000 on: 'aldric'), HUD gold, clock and journal are hidden, and every word that STORY.forgotten(S) returns (array of strings) is shown as a blank "____" in dialogue, goal and name plates. So when his name goes, the name plate goes blank.

### STORY additions
STORY.memories = {id:{name,line,kind}} exactly five ids: song, bowls, snow, window, name. kind (battle effect): song 'still', bowls 'heal', snow 'ward', window 'burst', name 'blaze'. line is spoken when it is burned: one sentence, devastating and small. Rowan's face is a sixth memory that is never usable: the story takes it by script on the last night, whatever the player does.
STORY.vigil(S), STORY.forgotten(S), and STORY.goal(S) aware of S.vigil.
Five nights: 1, 40, 1200, 5000, 10957. Each: a short waking scene, a little walking (sign keys vigil_lamp, vigil_table, vigil_bed, vigil_shelf give changing lines per night), then trigger 'vigil_edge' starts the hold: {battle:'small_hollow',win:[...]}. What is left in S.vigil.left must change lines from night to night. About 8 to 10 minutes in all.
Back in the present, the scene with Aldric, the final fight and all three endings must notice each kept_ and each lost memory. Losing none and losing all must both feel written for.
In co-op the second player is Rowan as Aldric remembers him (actor 'young_rowan'), walking beside him. When Rowan's face is forgotten the second player's character is gone for the rest of the chapter: use flag vigil_alone; the engine hides them and their controls until {vigil:'end'}. Write for that moment.

### BATTLE in the Vigil (S.vigil exists)
Foe 'small_hollow' cannot be killed. The aim is to last: a counter "Until morning: N" (rounds: 4,5,5,6,6 by night). Reaching it gives onEnd('win'). Menu: Strike (pushes it back: weakens its next attack), Hold (guard), Remember (lists S.vigil.left by STORY.memories name; burning one is permanent, very strong, and speaks its line). No Item, no Flee.
At 0 HP Aldric does not lose: he must burn one memory of the player's choice to stand up at half HP; with none left he simply stands up, and the HP bar label goes blank. So 'lose' never happens here: skill decides how much of him survives. A good player can keep all five; an average one keeps two or three.
In co-op hero 2 is variant 'young_rowan' and has only Strike and Hold.
Hero 1 variant is 'aldric'. small_hollow is small and almost shy on night 1, and larger every night.
### Final fight with 'hollow'
At fixed HP points, each kept_ memory answers once: a short line and its effect, given back by Aldric. The fight is tuned so that it is hard without them.

## B. CHALLENGE
Fights must be challenging and fair: learnable patterns, no grinding, no unavoidable one-hit deaths.
battle.js: more demanding timing and patterns. Bosses get feints, delayed swings and combos that change at half HP; common foes each get one distinct trick to learn. Blocking on time matters. Mashing E must fail: an early press misses its window.
story.js owns the numbers. Targets for a first attempt at the expected level and gear, in simulation: skilled player (85% timing, guards every surge) wins bosses 85 to 95%; average (60%, guards half) 40 to 60%; masher (random) under 5%. Common fights: average wins 90%+, but loses real HP.
A lost fight offers "Try again" (engine, mine): the fight restarts with HP, MP and items as they were before it.

## C. ARTC
hero variants 'aldric' (young Aldric in the too-big coat, lantern staff as the weapon) and 'young_rowan'. Foe 'small_hollow' (all foe anims; opt.size 0..4 for the five nights: from a cat-sized huddle with two eyes to nearly the real Hollow). King Aldric's connection should be readable: same coat lapels, same lantern.
ARTW.title(ctx,W,H,t,{dark:true}): the title scene with the sun gone, the windows dark, and one small light.

## D. MAPS
'vigil': indoor-dark small cavern room at the edge of a great dark, thirty years ago: bedroll, table, one lamp, a shelf, a view into black, the stair up blocked. start {x,y,dir}. Keys as above. music 'citadel'.
