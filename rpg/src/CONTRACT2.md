# EMBERFALL - contract part 2 (adds to CONTRACT.md; where they differ, this file wins)
Goal: a first playthrough of about 90 minutes, a bigger and truly emotional story, and online co-op for two players.
Everything stays original: own names, characters, text, art, maps, music. Do not imitate any existing game, film or book.

## New story chapters (story.js owns the text, maps.js the places)
1. MEMORY LAMPS: six cold lamps left by Aldric around the valley. Lighting one plays a short memory of Aldric and Rowan as children and young keepers, in order of discovery whatever the order visited (memory n = count of lit lamps). Together they tell a complete small story of its own.
   Sign keys mem_lamp_1..6 (a 'brazier' prop with lit:false on the sign tile): 1 whisperwood, 2 marsh, 3 pass, 4 mine2, 5 frostpeak, 6 citadel_library. Flags mem_1..mem_6. Each gives a small reward.
2. THE LONG NIGHT: after BOTH spark_deep and spark_tide, entering the village fires trigger 'long_night' (large rectangle over the village square, also reachable from every village entrance). The lamps die, the Hollow's wraiths come; three short battles in one script with villagers acting between them, a real loss that matters to the village, and a quiet aftermath. Sets flag long_night_done. Rowan opens the citadel (gate_open) only after long_night_done.
3. THE LAMPHOUSE: map 'lamphouse' (indoor; Aldric and Rowan's childhood home), entered from pass, warp need long_night_done, deny key lamphouse_locked. Sign keys lamphouse_table, lamphouse_height (height marks on a door frame), lamphouse_bed. Trigger 'dream' in front of the hearth warps to map 'dream'.
4. THE DREAM: map 'dream' (outdoor, biome village, music ending): Hollowmere thirty years ago, golden and whole, small. Npcs young_rowan, young_aldric, pip is absent. The player witnesses the night Aldric left. Trigger 'dream_end' at the far end returns to lamphouse and sets dream_done. gate_open needs dream_done too, so the order is: two bosses -> long night -> lamphouse -> dream -> Rowan -> citadel.
New actors: partner young_rowan young_aldric. New flags: mem_1..6 long_night_done dream_done.

## Co-op model (host authoritative)
One shared S lives on the host: flags, quests, gold, items, level, gear and skills are shared by both players. The guest holds a read-only mirror of S.
S.coop = true while a partner is connected. Extra fields: S.hp2, S.mp2 (partner's current HP/MP; same maxHp/maxMp/atk/def/gear as the host).
Story: scripts may add short extra lines when S.coop is true, who:'partner' (second Lampkeeper, teal coat; warm, a bit dry). The game must read naturally with and without them. The heroes are 'you' and 'your partner'; never assume gender.
Epilogues acknowledge the partner when S.coop.

### BATTLE additions
start({foes,biome,S,boss,onEnd,party}) party is undefined in solo, else {role:'host'|'guest', send(msg)}. msg is a small plain JSON object; the engine delivers it to the other side's BATTLE.net(msg). Order is reliable.
Host controls hero 1 (S.hp/S.mp), guest controls hero 2 (S.hp2/S.mp2). Both heroes are drawn on the right (hero 2 slightly behind, variant 'partner'), each side sees its own hero highlighted and its own command menu.
Host resolves everything (targets, damage, crits, foe choices, rewards) and sends events; both sides animate the same events. The guest sends only its command {act,skill,item,target} and its timing-press results; the host validates all of it (known ids, enough mp, item owned, target alive) and ignores anything malformed.
Each round both choose at the same time (show 'waiting for partner'); after 25 s of silence the host makes the silent hero Guard. If both Attack the same target the pair does TWIN FLAME: a joint animated strike for 1.25x each. Items may target either hero. Embercut etc. as before; rootmend heals both; tidemirror covers both.
A hero at 0 HP is down until revived by an item on them or the end of a won battle (back at 25% HP); lose only when both are down. In co-op foes have 1.6x HP and pick targets between living heroes.
Only the host mutates S. leave(): called when the partner disconnects mid-battle: hero 2 goes away, the battle continues solo on the host. On the guest leave() just closes the battle without calling onEnd.
onEnd fires exactly once on each side. Solo play must behave exactly as it does now.

### ARTC additions
actor ids partner, young_rowan, young_aldric. ARTC.hero opt.variant 'partner' for the second hero. portrait for all three.
 partner: teal coat, honey scarf, dark curly hair, small lantern; clearly different silhouette from hero. young_rowan: about 20, blue-grey vest, short brown beard starting. young_aldric: about 24, lampkeeper's coat too big for him, bright eyes; visibly the same man as aldric.
