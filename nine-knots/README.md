# Nine Knots

![Nine Knots title screen](screenshots/title.png)

A pixel-art story RPG for two people and one red thread. You wake on a beach, tied together at the wrist, and nobody knows who tied the knots. Nine chapters, about two to three hours. Play it alone, side by side, or online.

## Play

Open `nine-knots.html` in Chrome or Edge. There is nothing to install. F11 makes it full screen.

## Screenshots

These are all from the first four chapters.

| ![Saltwick, the town on stilts](screenshots/saltwick.png) | ![Granny Teasel's house](screenshots/granny.png) |
|---|---|
| Saltwick, the town on stilts | Granny Teasel's house |
| ![The Wreck-Singer](screenshots/wreck-singer.png) | ![Supper in the cloud village](screenshots/cloud-village.png) |
| The Wreck-Singer | Supper in the cloud village |
| ![Backstage at the theatre](screenshots/theatre.png) | ![The Understudy](screenshots/understudy.png) |
| Backstage at the theatre | The Understudy |
| ![The Dyer King](screenshots/dyer-king.png) | |
| The Dyer King | |

## Keys

| | Player one | Player two | Controller |
|---|---|---|---|
| Move | W A S D | Arrow keys | Stick |
| Strike | J | , | X or RT |
| Dodge | Space | . | A or B |
| Hold the thread | K | / | RB or LB |
| Talk, use | E | Enter | Y |
| Menu | Esc | Esc | Menu |
| Hint | H | H | Press the stick in |

You can change the keys in Settings. Online, each player uses the player one keys on their own computer.

**The thread.** Stand a few steps apart, hold the thread, push a direction and strike to throw your partner. Walk around a post to loop the thread on it. Pull it tight to trip whatever runs into it.

**Stuck?** Press Esc, then Hint. Ask again for a clearer one. **Too hard?** Turn on Gentler fights in Settings, where you can also turn off flashes and screen shake.

## Saving and online play

The game saves by itself in your browser. "Copy Out as Text" moves a save to another computer. For online play, one person hosts and reads out the code. Both need the same version of the file. See [Playing online](../README.md#playing-online) for what the other player can see.

## Build and test

Run these from this folder. The code contains the whole story, so play first.

    node build.js --strict      puts src/ together into nine-knots.html
    node test/core.js           also: ui combat foes understudy harmony side ch1 to ch9
