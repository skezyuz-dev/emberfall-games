# Emberfall games and Nine Knots

Browser games to play alone or together. No account, no API key, nothing to install to play.

| | Game | Players |
|---|---|---|
| [<img src="nine-knots/screenshots/title.png" width="300" alt="Nine Knots">](nine-knots/README.md) | **[Nine Knots](nine-knots/README.md)**, a story RPG for two people and one thread. Open `nine-knots/nine-knots.html` | 1, 2 on one PC, or 2 online |
| [<img src="rpg/screenshots/village.png" width="300" alt="Emberfall RPG">](rpg/README.md) | **[Emberfall](rpg/README.md)**, the farming RPG. Run `node rpg/build.js`, then open `rpg/emberfall-8bit.html` | 1, or 2 online |
| [<img src="skyfall/screenshots/title.png" width="300" alt="Skyfall">](skyfall/README.md) | **[Emberfall: Skyfall](skyfall/README.md)**, an action story on a flying ship. Open `skyfall/index.html` | 1, 2 on one PC, or 2 online |
| [<img src="dont-drop-the-sun/screenshots/title.png" width="300" alt="Don't Drop the Sun">](dont-drop-the-sun/README.md) | **[Emberfall: Don't Drop the Sun](dont-drop-the-sun/README.md)**, a co-op arena game. Open `dont-drop-the-sun/index.html` | 1 to 4, one screen or online |
| [<img src="classics/screenshots/16bit-world.png" width="300" alt="Classics">](classics/README.md) | **[Three early versions](classics/README.md)**. Open a file in `classics/` | 1 |

Each game has its own page with more screenshots and the keys.

## Names

In Nine Knots the heroes are Rowan and Wren unless you type other names when you start a new game. In the RPG and Skyfall everyone gets a random made-up name. Change it with "Your name" on the RPG title screen, or "Customise" in Skyfall. In Don't Drop the Sun you pick one of four heroes.

## Playing online

One player hosts and sends the six character code to the other, who joins with it. Both need the same version of the game.

The free public PeerJS service introduces the two browsers, which then talk directly, so **the people you play with can see your IP address**. Only share codes with people you trust. If a direct link fails, traffic can pass through PeerJS's relay; Don't Drop the Sun can also fall back to public MQTT relays, encrypted with a key made from the code. Saves stay in your own browser.

## Tests

Node 22 or newer. The browser tests need Chrome (set `CHROME` to its path if it is not in the usual Windows place) and the internet.

    node rpg/src/test-maps.js       also: battle audio net life side story
    node rpg/src/test-rejoin.js     two browsers play the RPG together
    node tests/coop.js skyfall      two browsers play Skyfall together
    node tests/coop.js sun          two browsers play Don't Drop the Sun together

Nine Knots has its own tests, on its [page](nine-knots/README.md#build-and-test). They need only Node.

## Licence

MIT, see `LICENSE`. Bundled fonts and libraries are listed in `THIRD_PARTY_NOTICES.md`.
