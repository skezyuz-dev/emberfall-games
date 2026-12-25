# Emberfall games

Browser games about keeping the last light going. No account, no API key, nothing to install to play.

| Game | Players | Start |
|---|---|---|
| Emberfall, the farming RPG | 1, or 2 online | `node rpg/build.js`, then open `rpg/emberfall-8bit.html` |
| Emberfall: Skyfall | 1, 2 on one PC, or 2 online | open `skyfall/index.html` |
| Emberfall: Don't Drop the Sun | 1 to 4, one screen or online | open `dont-drop-the-sun/index.html` |
| Three early versions | 1 | open a file in `classics/` |

## Names

In the RPG and Skyfall everyone gets a random made-up name. Change it with "Your name" on the RPG title screen, or "Customise" in Skyfall. In Don't Drop the Sun you pick one of four heroes.

## Playing online

One player hosts and sends the six character code to the other, who joins with it. Both need the same version of the game.

The free public PeerJS service introduces the two browsers, which then talk directly, so **the people you play with can see your IP address**. Only share codes with people you trust. If a direct link fails, traffic can pass through PeerJS's relay; Don't Drop the Sun can also fall back to public MQTT relays, encrypted with a key made from the code. Saves stay in your own browser.

## Tests

Node 22 or newer. The browser tests need Chrome (set `CHROME` to its path if it is not in the usual Windows place) and the internet.

    node rpg/src/test-maps.js       also: battle audio net life side story
    node rpg/src/test-rejoin.js     two browsers play the RPG together
    node tests/coop.js skyfall      two browsers play Skyfall together
    node tests/coop.js sun          two browsers play Don't Drop the Sun together

## Licence

MIT, see `LICENSE`. Bundled fonts and libraries are listed in `THIRD_PARTY_NOTICES.md`.
