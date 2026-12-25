// EMBERFALL audio: original chiptune-style music and SFX, WebAudio only. See CONTRACT.md.
//
// LEITMOTIFS (scale degrees; ' is the octave above, , the octave below)
//  TOBIN   5:2 3 5 6:3 5 | 3 2 1:2 2:2 3:2 ... climbing 3 5 6 to a last note that should be 1'. He hums b7: a step short, every
//           time, so the tune can never end and he goes round again. The band politely changes chord to fit him (I7).
//           In: tobin_theme, title, village. tobin_gone stops before that note. boss_hollow and ending land on 1'.
//  LAMP     3:3 2 5,:4 | 6,:2 7,:2 2:4   home, a light in a window. Opens title and ending; also in village, thornmother (her lullaby),
//           cinderwyrm, drownedbell, longnight (hope, in the relative major), battle, boss_hollow.
//  BROTHERS Aldric and Rowan's lamp song, one note per syllable: "Wick and oil and window sill, / home's the light upon the hill. /
//           Go as far as far can be. / I'll leave a lamp, you come to me." SONG is the lilting original (indoor, vigil, vigil_fight),
//           MARCH the same tune in four, carried like a weight (citadel, boss_king: buried in the inner voice, boss_hollow).
//  HOLLOW   5:3 b6 2:4   a small question that falls a tritone and is not answered. It only comes to rest when something warm is
//           near: vigil_fight and the end of boss_hollow. Also in cave, boss, boss_king, vigil.
const AUDIO = (() => {
  // ---------------------------------------------------------------- score
  // One step = an eighth note; bar = steps per bar; '|' separates bars. A track is a list of sections (form), looping from
  // form[loop]; hot is a second form, with its own bpm, chosen by AUDIO.intensity(1).
  // lead, parts and dr belong to the track; a section may replace them. A section's up transposes all of it by semitones.
  // mel   'e5:3' = note:steps (default 1), '-' = rest, '~e5' slides there from the note before.
  // ch    one chord per bar, 'Am,D' splits the bar evenly, 'D/F#' sets the bass note.
  // parts [voice, volume, lowest midi note, pattern, 'bass'?]; pattern digits index chord tones, several digits sound together,
  //       names (c4:2) are plain notes for a second tune, and the pattern repeats through the section.
  // dr    k kick, s snare, h hat, r shaker, b brush, c wood click, t tom, g big drum, a anvil, u heartbeat, x crash;
  //       characters divide the bar evenly.
  const HAY = { ch: 'F Dm,C Gm F,C F,Bb Dm,F Gm7,C7 F7',
    mel: `c5:2 a4 c5 ~d5:3 c5 | a4 g4 f4:2 g4:2 a4:2 | bb4:2 g4 bb4 c5:3 d5 | c5:2 a4:2 g4:4 |
      c5:2 a4 c5 ~d5:3 e5 | ~f5:2 e5 d5 c5:2 a4:2 | bb4 a4 g4:2 a4 c5 d5:2 | ~eb5:6 -:2` };
  const HAY_RIGHT = { ch: HAY.ch.replace(/F7$/, 'F'), mel: HAY.mel.replace('~eb5', '~f5') };
  const SONG = { ch: 'Dm Bb F Dm Bb F,C F,Gm Am,Dm',
    mel: `a4:2 g4 f4:2 g4 | a4:2 f4 d4:3 | f4:2 g4 a4:2 c5 | d5:2 c5 a4:3 |
      d5:2 e5 f5:2 d5 | c5:2 a4 g4:2 a4 | c5:2 a4 g4:2 f4 | e4:2 c4 d4:3` };
  const MARCH = { ch: SONG.ch,
    mel: `a4:3 g4 f4:3 g4 | a4:3 f4 d4:4 | f4:3 g4 a4:3 c5 | d5:3 c5 a4:4 |
      d5:3 e5 f5:3 d5 | c5:3 a4 g4:3 a4 | c5:3 a4 g4:3 f4 | e4:3 c4 d4:4` };
  const SCORE = {};

  { // valley at dusk: warm, wistful
    const parts = [['pluck', .065, 57, '0 1 2 3 2 1 2 1'], ['pad', .035, 52, '012:8'], ['bass', .13, 36, '0:4 2:3 0', 'bass']];
    const A = { ch: 'Dadd9 A/C# Bm7 Gmaj7 D F#m Em7 A',
      mel: `f#5:3 e5 a4:4 | b4:2 c#5:2 e5:4 | d5:3 c#5 b4:2 f#4:2 | a4:2 b4:6 |
        a4:2 d5:2 f#5:3 g5 | a5:4 f#5:2 c#5:2 | e5:3 f#5 g5:2 e5:2 | c#5:2 b4:2 a4:4` };
    const B = { ch: 'Bm7 F#m G D Em7 Gm D/A,A D',
      mel: `b4 c#5 d5:2 f#5:4 | e5:2 c#5:2 a4:4 | b4 d5 g5:2 f#5:2 d5:2 | e5:2 f#5:2 a4:4 |
        g5:3 f#5 e5:2 b4:2 | bb4:3 d5 g5:4 | f#5:2 d5:2 e5:3 c#5 | d5:6 -:2` };
    SCORE.title = { bpm: 84, bar: 8, lead: ['flute', .19], parts, dr: '....h.......h.h.', loop: 1, echo: .26, form: [
      { ch: 'Dadd9 Gmaj7', dr: '.', parts: parts.slice(0, 2) },
      { ...A, dr: '........h.......' }, B,
      { ...HAY, up: -3, lead: ['hum', .162], dr: 'k.......c.....r.', parts: [['box', .05, 64, '- 1 - 2 - 1 - 2'], ['pad', .03, 50, '012:8'], ['bass', .12, 36, '0:6 2:2', 'bass']] },
      { ...A, dr: 'k...r.r.b...r.r.', parts: [...parts, ['strings', .022, 0, 'f#4:4 d4:4 | e4:8 | d4:4 f#4:4 | d4:8 | f#4:4 a4:4 | a4:4 c#5:4 | b4:4 g4:4 | a4:4 g4:4']] },
      { ...B, dr: 'k...r.r.b...r.r.', parts: [...parts, ['strings', .022, 0, 'd4:4 f#4:4 | a4:4 e4:4 | g4:4 b4:4 | f#4:8 | g4:4 e4:4 | d4:4 bb4:4 | a4:4 g4:4 | f#4:6 -:2']] }] };
  }
  { // cozy, bouncing village
    const parts = [['pluck', .05, 55, '- 012 - 012 - 012 - 12'], ['bass', .15, 36, '0:2 2:2 3:2 2:2', 'bass']];
    SCORE.village = { bpm: 104, bar: 8, swing: .14, lead: ['reed', .181], parts, dr: 'k...h...c...h...|k...h...c...h.h.', form: [
      { ch: 'F Dm7 Bb C F Am Bb,C F',
        mel: `c5 f5:2 g5 a5:2 f5:2 | d5:3 f5 a4:4 | bb4 d5:2 f5 g5:2 f5:2 | e5:2 c5:2 g4:3 - |
          a4 c5:2 f5 e5:2 f5:2 | g5:3 e5 c5:4 | d5:2 f5:2 e5 d5 c5:2 | f5:5 -:3` },
      { ch: 'Dm Am Bb F Gm7 C7 F/A C', dr: 'k.r.h.r.c.r.h.r.', parts: [...parts, ['pad', .03, 52, '012:8']],
        mel: `a5:3 g5 f5:2 d5:2 | e5:3 c5 a4:4 | bb4:2 c5 d5 f5:2 g5:2 | a5:4 c5:3 - |
          bb5:3 a5 g5:2 d5:2 | e5:2 g5:2 bb5:2 g5:2 | a5:2 f5 g5 f5:2 c5:2 | d5 e5:3 g4:3 -` },
      { ...HAY, lead: ['hum', .152], dr: 'c...r...c...r.c.', parts: [['pluck', .045, 55, '- 02 - 13 - 02 - 1'], ['bass', .13, 36, '0:3 - 2:2 0:2', 'bass']] },
      { ch: 'F Dm7 Bb C Bb Am Gm7,C F', parts: [...parts, ['box', .05, 0, '-:8|-:4 a5 c6 a5:2|-:8|-:4 g5 c6 g5:2|-:8|-:4 e5 a5 c6:2|-:8|-:2 a5 c6 f6:4']],
        mel: `f5 a5:2 g5 f5:2 c5:2 | d5 e5 f5:2 a5:4 | g5:2 f5 d5 bb4:4 | c5 d5 e5:2 g5:3 - |
          f5:3 d5 bb4:2 d5:2 | e5:3 c5 a4:2 c5:2 | bb4:2 d5:2 c5:2 e5:2 | f5:6 -:2` },
      { ch: 'F C/E Dm Bb F/A Gm7 C F', lead: ['flute', .18], dr: 'k...r...b...r.r.', parts: [['pluck', .045, 57, '0 1 2 3 2 1 2 1'], ['pad', .032, 52, '012:8'], ['bass', .14, 36, '0:4 2:4', 'bass']],
        mel: `a5:3 g5 c5:4 | d5:2 e5:2 g5:4 | f5:3 e5 d5:2 a4:2 | bb4:2 d5:2 f5:4 |
          a5:3 g5 c5:2 f5:2 | bb5:2 a5 g5 f5:2 d5:2 | e5 f5 g5:2 c5:3 - | f5:6 -:2` }] };
  }
  { // mysterious woods, dorian light and phrygian shade
    const parts = [['bell', .055, 57, '0 1 2 3 2 1'], ['pad', .035, 50, '02:6'], ['bass', .13, 33, '0:5 -|0:3 2:3', 'bass']];
    const A = { ch: 'Am9 D Am9 Fmaj7 Am D Fmaj7 E',
      mel: `e5:3 d5 c5:2 | f#5:4 a4:2 | c5:2 b4 a4:3 | e4:4 -:2 | a4 c5 e5 a5:3 | f#5:3 e5 d5:2 | c5:3 a4:3 | b4:3 g#4:2 -` };
    SCORE.woods = { bpm: 92, bar: 6, lead: ['flute', .18], parts, dr: 'c...........|......c...c.', loop: 1, echo: .32, form: [
      { ch: 'Am9 D', dr: '.' }, A,
      { ch: 'Dm Am Bbmaj7 Am F G Dm9 E', mel: `f5:3 e5 d5:2 | e5:2 c5 a4:3 | d5:3 a5:3 | g5 e5:5 | f5:2 c5 a4:3 | g5:2 d5 b4:3 | a4 d5 f5 e5:3 | g#4:2 b4:4` },
      { ch: 'F G Em Am F G Cmaj7 E', lead: ['reed', .148], dr: 'k.....r.....|k.....r...r.', parts: [['pluck', .05, 57, '0 2 1 3 1 2'], ['strings', .016, 50, '012:6'], ['bass', .13, 33, '0:4 2:2', 'bass']],
        mel: `a4:2 c5 f5:3 | e5 d5 b4:4 | g4:2 b4 e5:3 | c5:3 -:3 | c5:2 f5 a5:3 | g5 f5 d5:4 | e5:2 b4 g4:3 | b4:2 g#4 e4:3` },
      { ...A, dr: 'k.....c...r.|k.r...c.r.r.', parts: [...parts, ['strings', .02, 0, 'c4:3 e4:3 | d4:6 | e4:3 c4:3 | a3:6 | e4:3 c4:3 | d4:3 f#4:3 | a4:3 f4:3 | e4:6']] }] };
  }
  { // slow, damp, a little crooked
    const parts = [['pluck', .055, 53, '0 - 2 1 - 2 - 1'], ['bass', .15, 34, '0:2 - 0 2:2 -:2|0:2 - 2 3 - 2:2', 'bass']];
    SCORE.marsh = { bpm: 78, bar: 8, lead: ['hollow', .105], parts, dr: '......c.........|....h.....c...c.', echo: .3, form: [
      { ch: 'Gm Eb Cm D Gm F Eb D', mel: `d5:3 bb4 g4:4 | g4 bb4 eb5:2 d5:4 | c5:3 d5 eb5:2 c5:2 | a4:5 -:3 |
        bb4 d5 g5:3 f5 d5:2 | c5:2 a4:2 f5:4 | eb5:2 d5 c5 bb4:4 | a4:2 f#4:4 -:2` },
      { ch: 'Bb F Cm Gm Eb Cm D7 Gm', parts: [...parts, ['pad', .03, 50, '012:8']], mel: `f5:3 d5 bb4:2 d5:2 | c5:4 a4:4 | eb5:3 d5 c5:2 g4:2 | bb4:6 -:2 |
        g5:3 eb5 bb4:4 | c5 eb5 g5:2 eb5:4 | d5:3 c5 a4:2 f#4:2 | g4:6 -:2` },
      { ch: 'Bb F/A Gm D/F# Eb Bb/D Cm D', lead: ['flute', .171], dr: 'k.......r.....r.', parts: [['bell', .05, 58, '- 0 1 2 - 2 1 0'], ['strings', .016, 50, '012:8'], ['bass', .15, 34, '0:6 -:2', 'bass']],
        mel: `-:2 d5 f5 bb5:4 | a5:3 f5 c5:4 | bb4 d5 g5:2 f5 d5 bb4:2 | a4:4 f#4:4 | g4 bb4 eb5:3 d5 bb4:2 | f5:3 d5 bb4:4 | c5 d5 eb5:2 g5:2 eb5:2 | d5:5 -:3` }] };
  }
  { // sparse drips and bells over a deep drone
    const parts = [['pad', .05, 48, '012:8'], ['box', .04, 67, '- - 2 - - 0 - -|- 1 - - - - 2 -'], ['bass', .15, 32, '0:7 -', 'bass']];
    SCORE.cave = { bpm: 70, bar: 8, lead: ['bell', .208], parts, dr: 'k...............|..........c.....|k.......k.......|...c............', echo: .45, form: [
      { ch: 'Cm Cm Ab Ab Fm Cm Db G', mel: `g5:2 eb5:2 -:4 | c5:3 d5 eb5:4 | c5:2 ab4:6 | -:4 eb5:2 c5:2 | f5:3 ab5 c5:4 | eb5:2 g4:6 | f5:2 db5:2 ab4:4 | b4:5 -:3` },
      { ch: 'Cm Eb Ab Fm Db Cm G Cm', mel: `-:2 g4:2 c5:2 eb5:2 | g5:6 bb4:2 | ab5:2 g5:2 eb5:4 | c5:2 f4:4 -:2 | db5:3 f5 ab5:4 | g5:2 eb5:2 c5:4 | d5:4 b4:4 | c5:5 -:3` },
      { ch: 'Cm G/B Gm/Bb F/A Ab Eb/G Fm G', lead: ['hollow', .084], dr: 'k...............|............c...', parts: [['strings', .016, 48, '012:8'], ['box', .04, 67, '-:4 2 - 1 -|-:2 0 -:5'], ['bass', .15, 32, '0:7 -', 'bass']],
        mel: `g5:3 ab5 d5:4 | -:2 d5:2 g5:4 | g5:3 f5 d5:4 | c5:4 a4:4 | c5:3 d5 eb5:4 | bb4:2 g4:6 | ab4:2 c5:2 f5:4 | d5:5 -:3` }] };
  }
  { // lonely snow waltz
    const parts = [['bell', .06, 64, '0:2 1:2 2:2|- 2 1:2 0:2'], ['pad', .03, 52, '012:6'], ['bass', .13, 36, '0:6', 'bass']];
    const A = { ch: 'Em Cmaj7 G D Em Am Cmaj7 B', mel: `b5:4 g5:2 | e5:6 | d5:2 g5:2 a5:2 | f#5:5 - | g5:3 f#5 e5:2 | c5:4 e5:2 | g5:2 e5:2 b4:2 | d#5:5 -` };
    SCORE.snow = { bpm: 72, bar: 6, lead: ['flute', .162], parts, dr: '........r...', echo: .34, form: [ A,
      { ch: 'G D/F# Em C Am Em B Em', mel: `b4:2 d5:2 g5:2 | a5:4 f#5:2 | g5:2 b5:4 | c6:2 b5 g5:3 | a5:3 e5 c5:2 | b4:3 e5:3 | f#5:3 d#5:3 | e5:5 -` },
      { ch: 'Cmaj7 D Bm Em Am D G B', lead: ['hum', .142], dr: 'k.......r...', parts: [['pluck', .045, 57, '0 1 2 3 2 1'], ['strings', .016, 52, '012:6'], ['bass', .13, 36, '0:4 2:2', 'bass']],
        mel: `e5:2 g5:2 b5:2 | a5:3 f#5 d5:2 | d5:2 f#5:2 b5:2 | g5:5 - | c5:2 e5:2 a5:2 | f#5:3 g5 a5:2 | b5:3 d5:3 | d#5:3 f#5:2 -` },
      { ...A, parts: [...parts, ['reed', .035, 0, 'g4:4 b4:2 | g4:6 | b4:4 d5:2 | a4:6 | b4:4 g4:2 | a4:6 | e4:4 g4:2 | f#4:6']] }] };
  }
  { // tense march through the citadel, with the brothers' song in the walls
    const parts = [['pad', .045, 50, '012:8'], ['pluck', .045, 57, '0 2 1 2 0 2 1 2'], ['bass', .15, 33, '0 0:.5 0:.5 3 0 2 0 3 2', 'bass']];
    SCORE.citadel = { bpm: 96, bar: 8, lead: ['hollow', .105], parts, dr: 'k.....k.b.......|k.....k.b...b.bb', loop: 1, form: [
      { ch: 'Dm Dm', parts: parts.slice(2) },
      { ch: 'Dm Dm Eb Dm Bb Gm A A', mel: `d5:3 e5 f5:4 | a5:2 f5:2 d5:4 | eb5:3 g5 bb4:4 | a4:6 -:2 | bb4:2 d5:2 f5:3 e5 | g5:3 f5 d5:4 | e5:4 c#5:4 | a4:3 b4 c#5:4` },
      { ch: 'Dm F Eb Gm Bb Eb A7 Dm', dr: 'k.....k.s.......|k.....k.s...s.ss', mel: `f5:3 e5 d5:2 a5:2 | c6:4 a5:4 | bb5:3 g5 eb5:4 | d5:2 g5:2 bb5:4 | a5 bb5 f5:2 d5:4 | g5:3 f5 eb5:4 | e5:2 c#5:2 a4:2 g5:2 | f5:2 e5:2 d5:4` },
      { ...MARCH, lead: ['reed', .148], dr: 'g...........u...', parts: [['strings', .02, 50, '012:8'], ['bell', .04, 69, '-:2 0 -:3 2 -'], ['bass', .15, 33, '0:7 -', 'bass']] }] };
  }
  { // driving battle
    const parts = [['pluck', .05, 55, '0:.5 1:.5 2:.5 1:.5 3:.5 1:.5 2:.5 1:.5 0:.5 1:.5 2:.5 1:.5 3:.5 2:.5 1:.5 2:.5'], ['bass', .16, 33, '0 0 3 0 0 0 3 2', 'bass']];
    const A = { ch: 'Em Em C D Em G Am B', mel: `e5 g5 b5:2 a5 g5 f#5:2 | g5:3 e5 b4:4 | c5 e5 g5:2 f#5 e5 g5:2 | f#5:3 d5 a4:2 d5:2 |
      e5 g5 b5:2 d6:2 b5:2 | d6:3 b5 g5:4 | c6:2 a5 e5 a5:2 g5 a5 | b5:3 a5 f#5:2 d#5:2` };
    SCORE.battle = { bpm: 152, bar: 8, lead: ['reed', .181], fade: .3, parts, loop: 1, echo: .12, dr: 'k.h.s.h.k.k.s.h.|k.h.s.h.k.k.s.h.|k.h.s.h.k.k.s.h.|k.h.s.h.k.s.s.ss', form: [
      { ch: 'Em B', parts: parts.slice(1), dr: 'x...s...k.k.s...|k.k.s.s.t.t.ssss' }, A,
      { ch: 'C D Em G C D B B7', parts: [...parts, ['strings', .018, 52, '012:8']], mel: `g5:3 e5 c5:2 e5:2 | a5:3 f#5 d5:2 f#5:2 | b5:3 g5 e5:2 g5:2 | d6:2 b5:2 g5:2 d5:2 |
        e5 g5 c6:4 b5:2 | a5:2 f#5:2 a5:2 d6:2 | b5:6 f#5:2 | d#5 f#5 a5:2 b5:4` },
      { ch: 'Am Em Am Em C D Am,B Em', mel: `e5 a5 c6:3 b5 a5:2 | b5:2 g5:2 e5:4 | c6 b5 a5:2 e5:2 c5:2 | b4:2 e5:2 g5:4 |
        g5 e5 g5:2 c6:4 | d6 c6 a5:2 f#5:4 | e5:2 a5:2 f#5:2 d#5:2 | e5:5 b4 d5:2` },
      { ch: 'Am D G Em Am D B B7', lead: ['hollow', .105], dr: 'k.r.r.r.b.r.r.r.|k.r.r.r.b.r.r.r.|k.r.r.r.b.r.r.r.|k.r.r.r.s.s.s.ss', parts: [['arp', .05, 57, '012:2 012:2 012:2 012:2'], ['bass', .15, 33, '0:3 0:3 2:2', 'bass']],
        mel: `a5:3 g5 e5:2 c5:2 | f#5:3 g5 a5:4 | b5:3 a5 g5:2 d5:2 | e5:6 -:2 | c5 e5 a5:2 g5 a5 c6:2 | d6:3 c6 a5:2 f#5:2 | b5:4 f#5:2 d#5:2 | a5:2 f#5:2 b5:4` },
      { ch: 'G D/F# Em C G D/F# B7 Em', lead: ['pwm', .095], parts: [...parts, ['strings', .02, 52, '012:8']],
        mel: `b5:3 a5 d5:4 | e5:2 f#5:2 a5:4 | g5:3 f#5 e5:2 b4:2 | e5:2 g5:2 c6:4 | b5:3 a5 d5:2 g5:2 | a5:2 d6:2 a5:4 | b5 a5 f#5:2 d#5:2 a5:2 | g5:4 e5:4` }] };
  }
  { // any boss without a theme: low gallop, flat-second menace, the Hollow somewhere under it
    const parts = [['pluck', .045, 51, '012 - 012:.5 012:.5 - 012 - 012 -'], ['pad', .035, 48, '02:8'], ['bass', .16, 32, '0 0:.5 0:.5 0 0:.5 0:.5 3 0 2 0', 'bass']];
    const A = { ch: 'Cm Cm Db Cm Ab Fm Db G', mel: `c5:3 g4 eb5:3 d5 | c5:2 g5:4 f5 eb5 | f5:3 db5 ab4:4 | g4 c5 eb5:2 c5:4 |
      ab5:3 g5 eb5:2 c5:2 | f5:3 g5 ab5:4 | ab5:2 f5:2 db5:2 f5:2 | g5:3 f5 d5:2 b4:2` };
    SCORE.boss = { bpm: 132, bar: 8, lead: ['brass', .119], fade: .3, parts, loop: 1, echo: .12, dr: 'k..kk...s..kk...|k..kk...s..kk...|k..kk...s..kk...|k..kk...s.s.ttss', form: [
      { ch: 'Cm Db', dr: 'x...k...g...k...|g...g...g.g.ssss' }, A,
      { ch: 'Cm Bb Ab G Fm Db G G7', mel: `g5:.5 ab5:.5 g5 eb5:2 c5:2 eb5:2 | f5:.5 g5:.5 f5 d5:2 bb4:2 d5:2 | eb5:.5 f5:.5 eb5 c5:2 ab4:2 c5:2 | b4:2 d5:2 g5:4 |
        c6:3 ab5 f5:4 | db6:3 ab5 f5:4 | b5:2 g5:2 d5:2 f5:2 | g5 f5 d5:2 b4:4` },
      { ch: 'Cm Cm/Bb Ab G Cm Cm/Bb Fm G', lead: ['hollow', .105], dr: 'g.......u.......|g.......u...t.t.', parts: [['strings', .02, 48, '012:8'], ['pluck', .04, 60, '- 0 - 2 - 1 - 2'], ['bass', .16, 32, '0:4 0:2 0:2', 'bass']],
        mel: `g5:3 ab5 d5:4 | g5:3 f5 eb5:4 | c5:3 eb5 ab5:4 | b5:3 a5 g5:4 | g5:3 ab5 d5:4 | g5 ab5 bb5:2 c6:4 | ab5:3 g5 f5:2 c5:2 | d5:2 g5:2 b5:4` },
      { ch: 'Fm Cm Db Ab Fm Db G Cm', mel: `ab5:4 c5:2 f5:2 | g5:4 c5:2 eb5:2 | f5:4 ab4:2 db5:2 | eb5:6 c5:2 |
        f5 ab5 c6:2 bb5 ab5 f5:2 | ab5 bb5 db6:2 ab5:4 | g5:2 b5:2 d6:4 | c6:5 -:3` }] };
  }
  { // hopeful ending: the title motif, risen and answered. Tobin's tune, with its last note.
    const parts = [['bell', .065, 59, '0 1 2 3 2 1 2 1'], ['pad', .045, 52, '012:8'], ['bass', .14, 36, '0:3 2 3:2 2:2', 'bass']];
    SCORE.ending = { bpm: 90, bar: 8, lead: ['reed', .165], parts, dr: 'k...h...c...h...|k...h.k.c...h.h.', echo: .26, form: [
      { ch: 'G D/F# Em7 C G Bm C D', mel: `b5:3 a5 d5:4 | e5:2 f#5:2 a5:4 | g5:3 f#5 e5:2 b4:2 | d5:2 e5:6 | d5:2 g5:2 b5:3 c6 | d6:4 b5:2 f#5:2 | e5:2 g5:2 c6:3 b5 | a5:6 -:2` },
      { ch: 'Em Bm C G/B Am7 D G G', mel: `g5 a5 b5:2 e5:4 | f#5 g5 f#5:2 d5:4 | e5:2 g5:2 c6:2 g5:2 | b5:5 a5 g5:2 | c6:3 b5 a5:2 e5:2 | f#5:2 a5:2 d6:4 | b5:3 a5 g5:4 | d5:6 -:2` },
      { ...HAY_RIGHT, up: 2, lead: ['hum', .162], dr: 'k...r.r.b...r.r.', parts: [['pluck', .045, 57, '- 01 - 12 - 01 - 12'], ['strings', .02, 50, '012:8'], ['bass', .14, 36, '0:4 2:2 0:2', 'bass']] },
      { ch: 'C D Bm Em Am7 Cm G/D,D G', parts: [...parts, ['strings', .02, 55, '012:8']], mel: `e5:2 g5:2 e6:3 d6 | d6:2 a5:2 f#5:4 | b5:2 d6:2 f#5:4 | g5:2 b5:2 e5:4 |
        a5:3 b5 c6:2 e6:2 | eb6:3 d6 c6:4 | b5:2 g5:2 a5:3 f#5 | g5:6 -:2` }] };
  }
  { // snug lamplit waltz; the washing-up is done to the brothers' song
    const parts = [['pluck', .05, 55, '-:2 012 - 012 -'], ['pad', .025, 50, '02:6'], ['bass', .14, 34, '0:3 -:3|2:3 -:3', 'bass']];
    const A = { ch: 'Bb Gm7 Eb F Bb Dm Eb F', mel: `d5:2 f5:2 bb5:2 | a5 g5 d5:4 | g5:2 eb5:2 bb4:2 | c5:2 a4:3 - | bb4:2 d5:2 f5:2 | a5:3 g5 f5:2 | g5:2 bb5:2 g5:2 | f5:5 -` };
    SCORE.indoor = { bpm: 96, bar: 6, lead: ['bell', .234], parts, dr: '....r...r...', form: [ A,
      { ch: 'Gm Dm Eb Bb Cm7 F7 Bb Bb', mel: `bb5:3 a5 g5:2 | f5:2 d5:4 | eb5:2 f5 g5:3 | f5:2 d5:3 - | eb5:2 g5:2 bb5:2 | a5:2 f5:2 eb5:2 | d5:3 c5 bb4:2 | bb4:4 -:2` },
      { ...SONG, up: 5, lead: ['hum', .142], dr: 'c.....r.....', parts: [['pluck', .05, 55, '0 1 2 1 2 1'], ['bass', .14, 34, '0:3 2:3', 'bass']] },
      { ...A, parts: [...parts, ['reed', .035, 0, 'f4:2 d5:2 f5:2 | d5:4 bb4:2 | bb4:4 g4:2 | a4:4 f4:2 | f4:4 bb4:2 | f5:4 a4:2 | bb4:4 eb5:2 | c5:4 a4:2']] }] };
  }

  // ---- bosses
  { // Thornmother: a cradle song somebody has to fight. Two voices that keep catching on each other; the middle is for the seedlings.
    const parts = [['pluck', .045, 54, '- - 12 - 12 -'], ['reed', .035, 59, '-:3 2 1 0|-:3 0 1 2'], ['bass', .16, 35, '0:3 2:3', 'bass']];
    const fierce = { lead: ['brass', .119], dr: 'k..kk.s.k.s.|k..kk.s.ksss', parts: [['arp', .05, 54, '012 - 012 012 - 012'], ['strings', .022, 47, '012:6'], ['growl', .11, 35, '0 0 3 0 2 3', 'bass']] };
    const A = { ch: 'Bm F#/A# Bm G Em Bm C F#', mel: `f#5:2 g5 f#5 d5:2 | c#5:3 a#4:3 | b4 c#5 d5:2 f#5:2 | g5:5 - | b5:2 a5 g5 e5:2 | f#5:3 d5:3 | e5 g5 c6:2 b5 g5 | a#5:3 f#5:2 -` };
    const A2 = { ch: 'Bm F#/A# Bm G Em Bm/F# F#7 Bm', mel: `f#5:2 g5 f#5 d5:2 | c#5:3 e5:3 | d5 e5 f#5:2 b5:2 | d6:3 b5:2 - | g5:2 b5 g5 e5:2 | d5:2 f#5:2 b5:2 | a#5 b5 c#6:2 a#5:2 | b5:5 -` };
    const B = { ch: 'D A/C# Bm F#m G D/F# Em A', lead: ['flute', .152], dr: 'r.....r.....', parts: [['box', .05, 62, '0 1 2 3 2 1'], ['pad', .035, 50, '012:6'], ['bass', .12, 35, '0:6', 'bass']],
      mel: `f#5:3 e5 a4:2 | b4:2 c#5:2 e5:2 | d5:3 c#5 b4:2 | a4:5 - | g4:2 b4:2 d5:2 | f#5:3 e5 d5:2 | e5:2 g5:2 b5:2 | a5:3 c#5:2 -` };
    const C = { ch: 'Em F# Bm G Em F# G F#7', dr: 'k...b...b...|k...b...b.bb', mel: `e5:2 g5:2 b5:2 | a#5:2 f#5:2 c#5:2 | d5 f#5 b5 f#5 d5 b4 | g5:4 f#5 g5 | e5 g5 b5 g5 e5 g5 | f#5:2 a#5:2 c#6:2 | d6:2 b5:2 g5:2 | f#5:4 -:2` };
    const F = { ch: 'Bm Bm C Bm Em F# C F#7', mel: `b4 d5 f#5 b5 f#5 d5 | b5:2 a#5 b5 f#5:2 | c6:2 b5 g5 e5:2 | d5 f#5 b5:4 | g5 e5 g5 b5 e6:2 | c#6:2 a#5 c#6 f#5:2 | g5 c6 e6:2 d6 c6 | a#5:2 c#6:2 e6:2` };
    SCORE.boss_thornmother = { bpm: 138, bar: 6, lead: ['reed', .165], fade: .3, parts, loop: 1, echo: .16, dr: 'k...h...h...|k...h...h.h.', form: [
      { ch: 'Bm Bm F# F#', dr: 'g...........', parts: parts.slice(1) }, A, A2, B, C, { ...A, parts: [...parts, ['strings', .02, 50, '012:6']] },
      { ...B, dr: 'k...r...r...', parts: [...B.parts, ['strings', .02, 0, 'd4:6 | e4:6 | f#4:6 | c#4:6 | b3:6 | d4:6 | g4:6 | e4:4 g4:2']] }],
      hot: { bpm: 156, form: [{ ...F, ...fierce, dr: 'x..kk.s.k.s.|k..kk.s.ksss' }, { ...A, ...fierce }, { ...F, ...fierce }, { ...A2, ...fierce },
        { ...B, lead: ['pwm', .09], dr: 'k...s...s...|k...s...s.ss', parts: fierce.parts }, { ...C, ...fierce, dr: 'k.k.s.k.s.k.|k.k.s.k.ssss' }] } };
  }
  { // Cinderwyrm: a foreman's swagger over a furnace that will not go out. Call, answer, anvil. Under it, thirty years of waiting.
    const parts = [['growl', .13, 31, '0:2 0 1 2:2 3 2', 'bass'], ['pluck', .05, 55, '- - 012 - - 012 012 -']];
    const fast = 'k.ahs.akk.ahs.aa';
    const A = { ch: 'Gm Gm Cm Gm Eb D Gm D', mel: `g4:2 bb4 c5 ~d5:3 bb4 | -:2 d5 c5 bb4 g4:3 | c5:2 eb5 f5 ~g5:3 eb5 | d5:2 bb4 c5 g4:4 |
      g5:3 f5 eb5:2 bb4:2 | f#5:3 g5 d5:2 a4:2 | bb4:2 a4 g4 ~d5:2 g4:2 | a4:2 f#4:2 d4:3 -` };
    const B = { ch: 'Eb F Gm Gm Eb F D D7', parts: [...parts, ['organ', .02, 50, '012:3 -:5']], mel: `g5:2 eb5 g5 bb5:3 g5 | a5:2 f5 a5 c6:3 a5 | bb5 a5 g5:2 d5:2 g5:2 | f5 d5 c5:2 d5:4 |
      g5:2 eb5 g5 bb5:3 g5 | c6:2 a5:2 f5:4 | f#5:2 a5:2 ~d6:3 c6 | a5:2 f#5:2 d5:3 -` };
    const X = { ch: 'Gm Gm Ab Gm Cm Cm D D7', parts: [['growl', .13, 31, '0 0 3 0 0 3 0 2', 'bass'], ['arp', .05, 55, '012 - 012 - 012 012 - 012']], mel: `g5 g5 bb5 g5 c6 bb5 g5:2 | f5 g5 bb5:2 g5:4 | ab5:2 c6:2 eb6:2 c6:2 | bb5 a5 g5:2 d5:4 |
      eb5 g5 c6:2 bb5 g5 eb5:2 | c5 eb5 g5:2 c6:4 | a5:2 f#5:2 d5:2 a5:2 | c6:2 a5:2 f#5:4` };
    SCORE.boss_cinderwyrm = { bpm: 104, bar: 8, swing: .22, lead: ['brass', .136], fade: .3, parts, loop: 1, echo: .14, dr: 'k..ah...a..kh.a.|k..ah...a.k.aaka', form: [
      { ch: 'Gm Gm', dr: 'g..a....g..aa...|g..a..a.g.a.a.aa' }, A, B,
      { ch: 'Bb F/A Gm Dm Eb Bb/D Cm D', lead: ['hollow', .105], dr: '....a...........|....a.......r.r.', parts: [['pad', .045, 50, '012:8'], ['pluck', .04, 58, '- 0 - 1 - 2 - 1'], ['bass', .14, 34, '0:6 -:2', 'bass']],
        mel: `d5:3 c5 f4:4 | g4:2 a4:2 c5:4 | bb4:3 a4 g4:2 d5:2 | f5:4 a4:4 | g4:2 bb4:2 eb5:3 f5 | d5:4 bb4:4 | c5:2 eb5:2 g5:4 | f#5:3 a5 d5:4` },
      { ...A, parts: [...parts, ['reed', .045, 0, '-:8 | -:4 bb4 c5 d5:2 | -:8 | -:4 g4 bb4 d5:2 | bb4:3 ab4 g4:4 | a4:3 g4 f#4:4 | -:8 | -:4 c5 a4 f#4:2']] }],
      hot: { bpm: 126, form: [{ ...X, dr: 'x.ahs.akk.ahs.aa|' + fast }, { ...A, dr: fast }, { ...X, dr: fast }, { ...B, dr: fast }] } };
  }
  { // Drowned Bell: WAKE. UP. Two notes, a very long way apart, and all that water in between. In the middle it nearly remembers who for.
    const toll = [['strings', .018, 50, '012:8'], ['bass', .16, 33, '0:7 -', 'bass'], ['box', .03, 74, '-:3 1 -:4|-:5 2 -:2']];
    const rush = [['tub', .1, 38, '0:8|-:8'], ['pluck', .042, 57, '0:.5 1:.5 2:.5 3:.5 4:.5 3:.5 2:.5 1:.5 0:.5 1:.5 2:.5 3:.5 4:.5 3:.5 2:.5 1:.5'], ['bass', .15, 33, '0:3 0 2:2 0:2', 'bass']];
    const T = { ch: 'Dm Dm/C Bb Bb Eb/G Gm A A7', lead: ['tub', .2], dr: 'g...............', parts: toll,
      mel: `a4:4 f5:4 | -:8 | bb4:4 f5:4 | -:4 d5:4 | g4:4 eb5:4 | -:4 d5:2 bb4:2 | a4:4 e5:4 | -:4 c#5:4` };
    const R = { ch: 'Dm C Bb A Dm F Gm A', mel: `d5:2 e5 f5 a5:3 f5 | e5:2 c5 e5 g5:4 | f5:2 d5 f5 bb5:3 a5 | g5:2 e5:2 c#5:4 |
      d5 e5 f5:2 a5:2 d6:2 | c6:3 a5 f5:4 | bb5:3 a5 g5:2 d5:2 | e5:3 g5 a5:3 -` };
    const W = { ch: 'Dm Dm Eb Dm Gm Dm A A7', mel: `d6:2 a5:2 f5:2 a5:2 | d6 c6 a5:2 f5:2 d5:2 | eb6:2 bb5:2 g5:2 bb5:2 | a5:4 d5:4 |
      bb5:2 g5:2 d5:2 g5:2 | a5 g5 f5:2 d5:4 | e5:2 g5:2 a5:2 c#6:2 | e6:2 c#6:2 a5:4` };
    const flood = { lead: ['brass', .119], dr: 'k.k.s.k.k.k.s.k.|k.k.s.k.k.k.s.ss' }, swell = [...rush, ['strings', .022, 50, '012:8']];
    SCORE.boss_drownedbell = { bpm: 76, bar: 8, lead: ['hollow', .105], fade: .3, parts: rush, echo: .4, dr: 'k...r.r.b...r.r.', form: [ T, R,
      { ch: 'F C/E Dm Bb F/A Gm C A', lead: ['bell', .221], dr: 'r...r...r...r...', parts: [['pad', .045, 50, '012:8'], ['pluck', .035, 57, '0 1 2 3 4 3 2 1'], ['bass', .14, 33, '0:6 2:2', 'bass']],
        mel: `a5:3 g5 c5:4 | d5:2 e5:2 g5:4 | f5:3 e5 d5:4 | d5:2 f5:2 bb5:4 | a5:3 g5 f5:2 c5:2 | bb4:2 d5:2 g5:4 | e5:4 g5:4 | e5:3 g5 c#5:4` },
      { ...R, dr: 'k.r.r.k.b.r.r.r.|k.r.r.k.b.r.b.bb', parts: swell }],
      hot: { bpm: 150, form: [{ ...R, ...flood }, { ...W, ...flood }, { ...R, ...flood, parts: swell },
        { ...T, dr: 'g...g...g...g...|g...g...g.g.gggg', parts: [rush[1], rush[2], toll[0]] }, { ...W, ...flood, parts: swell }] } };
  }
  { // The Stagmaw: a hunt, and nobody is sure who is hunting. Hooves, a post horn, and something as big as a coach that is only late.
    const parts = [['pluck', .045, 57, '0 - 12 0 - 12'], ['bass', .15, 33, '0:2 0 2:2 3', 'bass']];
    const A = { ch: 'Am Am G Am F G Am E', mel: `e5:2 a5 a5:2 g5 | e5:2 c5 a4:3 | d5:2 g5 g5:2 f#5 | e5:5 - | c5:2 f5 a5:2 f5 | b4:2 d5 g5:2 d5 | c5 d5 e5 a5:3 | g#5:3 e5:2 -` };
    const B = { ch: 'C G/B Am Em F C/E Dm E', lead: ['brass', .119], parts: [...parts, ['strings', .02, 52, '012:6']], mel: `g5:2 e5 c5:2 e5 | d5:2 g5 b5:3 | c6:2 b5 a5:2 e5 | g5:3 b4:3 | a5:2 f5 c5:2 f5 | e5:2 g5 c6:3 | a5:2 f5 d5:2 f5 | e5:3 b5:2 -` };
    const C = { ch: 'Am Am Bb Bb Am Am E E', lead: ['hollow', .105], dr: 'u...........|u.......c.c.', parts: [['strings', .018, 45, '02:6'], ['bass', .15, 33, '0:5 -', 'bass']],
      mel: `a4:3 -:3 | c5:3 b4 a4:2 | bb4:3 -:3 | d5:3 c5 bb4:2 | a4:2 c5 e5:3 | d5:3 c5:3 | e5:3 b4:3 | g#4:5 -` };
    const D = { ch: 'F G Am Am F G E E7', lead: ['pwm', .095], dr: 'k.c.s.k.c.s.|k.c.s.k.s.ss', mel: `a5 a5 a5 c6:3 | b5 b5 b5 d6:3 | c6 b5 a5 e5:3 | a5:5 - | a5:2 f5 c6:3 | b5:2 g5 d6:3 | e6:2 d6 b5:2 g#5 | b5:5 -` };
    const P = { ch: 'C C G G F C/E G C', lead: ['brass', .128], dr: 'k.....k.....|k.....k.c.c.', parts: [['pad', .04, 52, '012:6'], ['bass', .14, 33, '0:3 2:3', 'bass']],
      mel: `g4 g4 g4 c5:3 | e5:2 c5 g4:3 | g4 g4 g4 d5:3 | f5:2 d5 b4:3 | c5 c5 c5 f5:3 | e5:2 g5 c5:3 | d5:2 b4 g4:3 | c5:5 -` };
    const wild = { dr: 'k.c.s.k.c.s.|k.k.s.k.s.ss', lead: ['brass', .119] };
    SCORE.boss_stagmaw = { bpm: 176, bar: 6, lead: ['reed', .181], fade: .3, parts, loop: 1, echo: .16, dr: 'k.c.c.k.c.c.|k.c.c.k.c.cc', form: [
      { ch: 'Am Am E E', parts: parts.slice(1), lead: ['brass', .119], mel: `e4 e4 e4 a4:3 | -:6 | e4 e4 e4 b4:3 | -:6` }, A, B, A, C, D, P, A, D],
      hot: { bpm: 204, form: [{ ...D, dr: 'x.c.s.k.c.s.|k.k.s.k.s.ss' }, { ...A, ...wild }, { ...B, ...wild }, { ...C, dr: 'k.....u.....|k.....u.t.tt' }, { ...D, up: 2 }, { ...A, ...wild, up: 2 }, { ...P, dr: wild.dr }, { ...B, ...wild }] } };
  }
  { // The King: enormous and tired. His melody is a counterpoint; what holds it up, in the tenor where nobody looks, is the brothers' song.
    const buried = [['strings', .05, 0, MARCH.mel], ['organ', .02, 50, '012:8'], ['bass', .16, 33, '0:3 0 2:2 0:2', 'bass']];
    const A = { ch: MARCH.ch, mel: `d5:3 e5 f5:2 a5:2 | f5:3 g5 d5:4 | a5:3 g5 f5:2 c5:2 | a5:3 g5 f5:4 |
      bb5:3 c6 d6:4 | c6:3 a5 g5:3 e5 | f5:3 a5 bb5:3 a5 | e5:3 c5 d5:4` };
    const B = { ch: 'Gm Dm Eb Bb Gm A Dm A', lead: ['hollow', .105], dr: 'g.......u.......', parts: [['strings', .02, 50, '012:8'], ['bell', .045, 0, '-:8|-:8|-:8|-:8|-:8|-:8|a5:3 bb5 e5:4|-:8'], ['bass', .15, 31, '0:7 -', 'bass']],
      mel: `d5:2 bb4:2 g4:4 | a4:3 d5 f5:4 | g5:3 f5 eb5:2 bb4:2 | d5:6 -:2 | bb4 d5 g5:2 bb5:4 | a5:3 g5 e5:2 c#5:2 | f5:3 e5 d5:4 | c#5:4 e5:2 -:2` };
    const K = { ch: 'Dm Eb Dm C Bb Gm Eb A', dr: 'k..kk...s..kk...|k..kk...s.s.ttss', parts: [['arp', .05, 50, '012 - 012 - 012 012 - 012'], ['organ', .022, 50, '012:8'], ['growl', .12, 33, '0 0 3 0 0 0 2 3', 'bass']],
      mel: `d6:3 a5 f5:4 | eb6:3 bb5 g5:4 | d6:3 c6 a5:2 f5:2 | e5:2 g5:2 c6:4 | bb5:3 a5 bb5:2 d6:2 | bb5:2 g5:2 d5:4 | eb5:2 g5:2 bb5:2 eb6:2 | c#6:3 a5 e5:4` };
    const drive = 'k.h.s.h.k.k.s.h.|k.h.s.h.k.s.s.ss';
    SCORE.boss_king = { bpm: 80, bar: 8, lead: ['brass', .136], fade: .3, parts: buried, loop: 1, echo: .24, dr: 'k.....k.s.......|k.....k.s...s.ss', form: [
      { ch: 'Dm Dm', dr: 'g.......g.......|g.......g...g.gg', parts: buried.slice(1) }, A, B,
      { ...A, dr: 'k...h.k.s...h...|k...h.k.s...s.ss', parts: [...buried, ['pluck', .04, 57, '0 1 2 1 3 1 2 1']] },
      { ...MARCH, lead: ['hum', .142], dr: 'u...............', parts: [['box', .05, 62, '- 0 - 2 - 1 - 2'], ['pad', .045, 50, '012:8'], ['bass', .13, 33, '0:7 -', 'bass']] }],
      hot: { bpm: 100, form: [{ ...K, dr: 'x..kk...s..kk...|k..kk...s.s.ttss' }, { ...A, dr: drive }, K,
        { ...MARCH, lead: ['brass', .145], dr: drive, parts: [['strings', .024, 50, '012:8'], ['reed', .045, 62, '- 0 1 2 - 2 1 0'], ['growl', .12, 33, '0 0 3 0 0 0 2 3', 'bass']] }] } };
  }
  { // The Hollow: almost nothing. Then everyone it was told about comes down the stairs, one tune at a time: the lamp, the brothers,
    // and last of all Tobin, who gets to the top of his tune and is, for once, exactly right.
    const E = { ch: 'Am Am F F Am Am Dm E', lead: ['bell', .182], dr: 'u...............|................', parts: [['bass', .13, 33, '0:7 -', 'bass'], ['box', .03, 76, '-:5 0 -:2|-:8']],
      mel: `e5:3 f5 b4:4 | -:8 | c5:3 -:5 | -:8 | e5:3 f5 b4:4 | -:4 e5:4 | f5:3 e5 a4:4 | b4:4 g#4:3 -` };
    const E2 = { ch: 'Am G/B C F Am F Dm E', lead: ['hollow', .105], dr: 'uu......uu......', parts: [['strings', .02, 45, '012:8'], ['pluck', .04, 57, '0 2 1 2 3 2 1 2'], ['bass', .15, 33, '0:3 0:3 2:2', 'bass']],
      mel: `e5:3 f5 b4:4 | d5:3 e5 g4:4 | c5:2 e5:2 g5:4 | a5:3 g5 f5:4 | e5:3 f5 b4:4 | c5:2 f5:2 a5:4 | f5:3 e5 d5:2 a5:2 | g#5:3 b5 e5:4` };
    const full = [['pluck', .042, 55, '0:.5 1:.5 2:.5 1:.5 3:.5 1:.5 2:.5 1:.5 0:.5 1:.5 2:.5 1:.5 3:.5 2:.5 1:.5 2:.5'], ['strings', .024, 50, '012:8'], ['bass', .16, 33, '0 0 3 0 2 0 3 2', 'bass']];
    const L = { ch: 'C G/B Am F C/E F Dm G', mel: `e5:3 d5 g4:4 | a4:2 b4:2 d5:4 | c5:3 b4 a4:2 e5:2 | f5:3 a5 c6:4 | e5:3 d5 g4:2 c5:2 | a5:3 g5 f5:2 c5:2 | f5:2 a5:2 d6:4 | b5:3 a5 g5:4` };
    const M = { ...MARCH, up: 7 }, H = { ...HAY_RIGHT, up: 7, lead: ['pwm', .101] };
    const O = { ch: 'C G/B Am F C/G Am G C', mel: `e5:3 d5 g4:4 | a4:2 b4:2 d5:4 | c5:3 b4 a4:2 e5:2 | f5:3 a5 c6:4 | e6:3 d6 g5:4 | a5:2 b5:2 c6:4 | b5:2 d6:2 g5:4 | c6:7 -` };
    const rest = ['bell', .06, 0, 'g5:3 a5 e5:4|-:8|e5:3 f5 c5:4|-:8|g5:3 a5 e5:4|-:8|-:8|g5:3 f5 c5:4']; // its question, answered at last
    SCORE.boss_hollow = { bpm: 92, bar: 8, lead: ['hollow', .105], fade: .3, parts: full, loop: 1, echo: .32, dr: 'k.h.s.h.k.k.s.h.|k.h.s.h.k.k.s.h.|k.h.s.h.k.k.s.h.|k.h.s.h.k.s.s.ss', form: [ E, E2,
      { ...L, lead: ['flute', .18], dr: 'k...r.r.b...r.r.', parts: [['pluck', .045, 57, '0 1 2 3 2 1 2 1'], ['pad', .04, 50, '012:8'], ['bass', .15, 33, '0:3 0 2:2 0:2', 'bass']] },
      { ...M, lead: ['reed', .165], dr: 'k...h.k.s...h...|k...h.k.s...s.ss', parts: [full[1], ['bell', .05, 64, '- 0 - 2 - 1 - 2'], full[2]] }, H,
      { ...O, lead: ['flute', .171], dr: 'k...r.r.b...r.r.', parts: [full[1], ['pluck', .042, 57, '0 1 2 3 2 1 2 1'], ['bass', .15, 33, '0:4 2:4', 'bass'], rest] }],
      hot: { bpm: 112, form: [
        { ...E2, lead: ['brass', .136], dr: 'x..kk...s..kk...|k..kk...s..kk...|k..kk...s..kk...|k..kk...s.s.ttss', parts: [['arp', .05, 52, '012 - 012 - 012 012 - 012'], ['strings', .022, 45, '012:8'], ['growl', .12, 33, '0 0 3 0 0 0 2 3', 'bass']] },
        { ...L, lead: ['pwm', .101] }, { ...M, lead: ['brass', .136] }, H, { ...O, lead: ['brass', .136], parts: [...full, rest] }] } };
  }

  // ---- the Vigil, the Long Night, Tobin
  { // Aldric's cavern: the brothers' song with pieces missing, and something in the dark that hums back
    const parts = [['pad', .045, 50, '012:6'], ['box', .035, 74, '-:4 1 -|-:6|- 2 -:4|-:6'], ['bass', .14, 33, '0:5 -', 'bass']];
    SCORE.vigil = { bpm: 62, bar: 6, lead: ['hum', .152], parts, dr: 'u...........|............', echo: .5, form: [
      { ch: 'Dm Bbmaj7 Dm Am F Dm Gm Am', mel: `a4:2 g4 f4:2 g4 | a4:2 f4 d4:3 | -:6 | -:6 | f4:2 g4 a4:2 c5 | d5:2 c5 a4:3 | -:6 | -:6` },
      { ch: 'Dm Dm Bb Bb Gm Gm A A', lead: ['bell', .169], mel: `-:6 | a4:3 bb4 e4:2 | -:6 | f4:3 g4 d4:2 | -:6 | d5:3 eb5 a4:2 | -:6 | c#5:5 -` },
      { ch: SONG.ch.replace('Am,Dm', 'A'), dr: '.', mel: SONG.mel.split('|').slice(0, 6).join('|') + '| c5:2 a4 g4:3 | -:6', parts: [['pluck', .045, 57, '0 1 2 1 2 1'], ['strings', .018, 50, '012:6'], ['bass', .13, 33, '0:5 -', 'bass']] },
      { ch: 'Bbmaj7 Am Gm Dm Bbmaj7 F/A Gm A', lead: ['flute', .152], mel: `d5:3 a4:3 | c5:3 e5:3 | d5:2 bb4 g4:3 | a4:5 - | f4:2 a4 d5:3 | c5:3 f4:3 | g4:2 bb4 d5:3 | e5:3 c#5:2 -` }] };
  }
  { // the small Hollow: a lullaby that keeps being interrupted by a fight. It is cold, and it is asking.
    const parts = [['pluck', .045, 55, '0 1 2 1 2 1'], ['pad', .035, 50, '012:6'], ['bass', .15, 35, '0:3 2:3', 'bass']];
    const A = { ch: 'Em C G B Em Am C B', mel: `b5:3 c6 f#5:2 | g5:3 e5:3 | d5:2 b4 d5:3 | d#5:3 f#5:2 - | b5:3 c6 f#5:2 | e5:2 a5 c6:3 | b5:2 g5 e5:3 | f#5:3 b4:2 -` };
    SCORE.vigil_fight = { bpm: 108, bar: 6, lead: ['box', .228], fade: .3, parts, loop: 1, echo: .3, dr: 'k.....b.....|k.....b...b.', form: [
      { ch: 'Em Em', dr: 'u...........', parts: parts.slice(0, 1) }, A,
      { ch: 'G D/F# C G Am Em F B', lead: ['flute', .171], dr: 'k...r.b...r.', mel: `d5:2 b4 g4:3 | a4:2 d5 f#5:3 | e5:2 g5 c5:3 | b4:5 - | c5:2 e5 a5:3 | g5:2 e5 b4:3 | a5:3 f5 c5:2 | d#5:3 b4:2 -` },
      { ch: 'Em Em F F Am Am B B7', lead: ['hollow', .105], dr: 'k.k...s.k...|k.k...s.k.s.', parts: [['strings', .024, 47, '012:6'], ['arp', .04, 59, '012 - 012 012 - 012'], ['bass', .16, 28, '0 0 3 0 2 3', 'bass']],
        mel: `e5:2 g5 b5:3 | a5 g5 f#5 e5:3 | f5:2 a5 c6:3 | a5:2 f5 c5:3 | e5:2 a5 c6:3 | b5 a5 e5 c5:3 | b4:2 d#5 f#5:3 | a5:2 f#5 d#5:3` },
      { ...SONG, up: 2, lead: ['hum', .152], dr: 'u...........', parts: [['box', .05, 64, '- 0 1 - 2 1'], ['pad', .04, 50, '012:6'], ['bass', .13, 35, '0:5 -', 'bass']] },
      { ch: 'Em C G B Em Am C,B Em', parts: [...parts, ['strings', .024, 0, 'g4:6 | e4:6 | g4:6 | f#4:6 | g4:6 | a4:6 | g4:3 f#4:3 | b4:6']],
        mel: `b5:3 c6 f#5:2 | g5:3 e5:3 | d5:2 b4 d5:3 | d#5:3 f#5:2 - | b5:3 c6 f#5:2 | e5:2 a5 c6:3 | b5:2 g5 f#5:3 | b5:3 c6 g5:2` }] };
  }
  { // the Long Night: the village tune with its lamps out. The heart does not speed up; everything round it does.
    const parts = [['strings', .02, 48, '02:8'], ['pluck', .045, 53, '0 - 0 0 - 0 1 0'], ['bass', .15, 29, '0:3 0 0:3 0', 'bass']];
    SCORE.longnight = { bpm: 120, bar: 8, lead: ['hollow', .105], fade: .5, parts, loop: 1, echo: .2, dr: 'uu......uu......', form: [
      { ch: 'Fm Fm', parts: [] },
      { ch: 'Fm Fm Db Db Bbm Fm Gb C', mel: `c5 f5:2 g5 ab5:2 f5:2 | c5:6 -:2 | db5 f5:2 ab5 f5:2 db5:2 | ab4:6 -:2 | bb4 db5:2 f5 db5:2 bb4:2 | c5:3 ab4 f4:4 | db5:3 bb4 gb4:4 | g4:2 c5:2 e5:3 -` },
      { ch: 'Db Ab Bbm Fm Db Ab/C Gb C', lead: ['reed', .165], dr: 'uu..r.r.uu..r.r.', parts: [...parts, ['reed', .03, 60, '-:3 1 -:3 2']],
        mel: `f5:3 eb5 db5:4 | c5:2 eb5:2 ab5:4 | f5:3 db5 bb4:4 | c5:5 -:3 | ab5:3 f5 db5:2 f5:2 | eb5:4 c5:4 | db5:2 bb4:2 gb5:4 | g5:3 e5 c5:4` },
      { ch: 'Fm Fm Gb Gb Fm Fm C C7', dr: 'uu..h.h.uu..h.h.|uu..h.h.uu..s.ss', lead: ['pwm', .09], parts: [['arp', .045, 53, '012 - 012 012 - 012 012 -'], ['bass', .16, 29, '0 0 0 3 0 0 2 3', 'bass']],
        mel: `c6:4 ab5:4 | -:8 | db6:4 bb5:4 | -:8 | c6:2 ab5:2 f5:2 ab5:2 | g5 f5 c5:6 | e5:2 g5:2 c6:4 | bb5:3 g5 e5:4` },
      { ch: 'Ab Eb/G Fm Db Ab/C Bbm C C7', lead: ['flute', .171], dr: 'uu......uu..r.r.', parts: [['pluck', .045, 56, '0 1 2 1 3 1 2 1'], ['pad', .04, 51, '012:8'], ['bass', .15, 31, '0:3 0:3 2:2', 'bass']],
        mel: `c5:3 bb4 eb4:4 | f4:2 g4:2 bb4:4 | ab4:3 g4 f4:2 c5:2 | db5:3 f5 ab5:4 | c5:3 bb4 eb5:4 | f5:3 db5 bb4:4 | c5:2 e5:2 g5:4 | bb5:3 g5 e5:4` }] };
  }
  { // Tobin: hands in pockets, humming, a bit off, completely sure of himself
    const parts = [['pluck', .05, 55, '- 02 - 13 - 02 - 1'], ['bass', .15, 36, '0:2 - 0 2:2 0:2', 'bass']];
    SCORE.tobin_theme = { bpm: 116, bar: 8, swing: .2, lead: ['hum', .171], parts, loop: 1, dr: 'k...r...c...r.c.', form: [
      { ch: 'F C7', dr: 'c...c...c...c.c.' }, HAY,
      { ch: 'Bb C Am Dm Gm C F C7', lead: ['reed', .165], parts: [...parts, ['pad', .03, 52, '012:8']], dr: 'k.r.h.r.c.r.h.r.', mel: `d5:2 f5 d5 bb4:2 d5:2 | e5:2 c5 e5 g5:4 | e5:2 c5 a4 c5:2 e5:2 | f5:3 e5 d5:4 |
        bb4 d5 g5:2 f5 d5 bb4:2 | c5:2 e5:2 g5 e5 c5:2 | f5:2 c5:2 a4 c5 f5:2 | g5:3 e5 c5:4` },
      { ...HAY, dr: 'k.r.h.r.c.r.h.rc', parts: [...parts, ['box', .05, 0, '-:8|-:4 e5 g5 c6:2|-:8|-:4 c5 e5 g5:2|-:8|-:4 a5 c6 f6:2|-:8|-:2 a5 c6 f6:4'], ['strings', .016, 52, '012:8']] },
      { ch: 'Bb F/A Gm F Bb F/A G7 C', lead: ['reed', .165], dr: 'c.....c.k...c...', parts: [['pluck', .05, 55, '- 012 - 012 - 012 - 012'], ['bass', .15, 36, '0 - 2 - 0 - 2 -', 'bass']],
        mel: `f5 - d5 - f5 - d5 - | c5:2 a4 c5 f5:4 | d5 - bb4 - d5 - g5 - | a5:3 f5 c5:4 | f5 - d5 - f5 - bb5 - | a5:2 g5 f5 c5:4 | b4 d5 f5:2 g5:2 f5 d5 | e5:2 g5:2 c5:3 -` }] };
  }
  { // the same tune, slowly. It gets as far as the note before the last one, both times, and then there is only the room.
    const H = { ch: 'F/A Dm7 Gm7 Am7 Bbmaj7 Dm7 Gm7,C7 Csus4', mel: HAY.mel.replace('~eb5:6 -:2', '-:8') };
    const parts = [['pad', .045, 50, '012:8'], ['box', .035, 69, '-:6 2 -|-:8'], ['bass', .12, 36, '0:7 -', 'bass']];
    const room = { ch: 'Csus4 Bbmaj7 Gm7 Csus4', parts: parts.slice(0, 1) };
    SCORE.tobin_gone = { bpm: 63, bar: 8, lead: ['hum', .162], parts, dr: '.', echo: .5, form: [ H, room,
      { ...H, lead: ['bell', .156], parts: [['strings', .02, 48, '012:8'], ['bass', .12, 36, '0:7 -', 'bass']],
        mel: `c5:2 a4 c5 d5:4 | a4 g4 f4:4 -:2 | bb4:2 g4 bb4 c5:4 | c5:2 a4:2 g4:4 | c5:2 a4 c5 d5:4 | f5:2 e5 d5 c5:4 | bb4 a4 g4:2 a4 c5 d5:2 | -:8` }, room] };
  }
  // Loudness of each track and of its hot form, set by measuring rendered audio.
  const LEVEL = {
    title: [.98, 1], village: [.97, 1], woods: [.97, 1], marsh: [.97, 1], cave: [.99, 1], snow: [.92, 1], citadel: [1.06, 1], battle: [.99, 1],
    boss: [1.07, 1], ending: [.97, 1], indoor: [1.12, 1], boss_thornmother: [1.06, 1.22], boss_cinderwyrm: [1.17, 1.23], boss_drownedbell: [.99, .99],
    boss_stagmaw: [1, 1.08], boss_king: [1.04, 1.16], boss_hollow: [1.01, 1.02], vigil: [.91, 1], vigil_fight: [1, 1], longnight: [1.01, 1],
    tobin_theme: [.97, 1], tobin_gone: [1.01, 1] };

  // ---------------------------------------------------------------- compiler
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const pitchClass = s => PC[s[0].toLowerCase()] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const QUALITY = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], add9: [0, 4, 7, 2], m9: [0, 3, 7, 2], sus4: [0, 5, 7] };
  const bars = s => s.split('|').map(b => b.trim().split(/\s+/).map(tok => {
    const [n, len] = tok.split(':');
    return [n, len ? +len : 1];
  }));

  function chordTones(name, lo, bass, shift) {
    const [, root, q, slash] = /^([A-G][#b]?)([^/]*)(?:\/(.+))?$/.exec(name);
    const pcs = QUALITY[q].slice(0, bass ? 3 : 4).map(i => pitchClass(root) + i + shift);
    const up = (pc, from) => from + ((pc - from) % 12 + 12) % 12;
    if (bass) lo = up(pitchClass(slash || root) + shift, lo);
    return pcs.map(pc => up(pc, lo)).sort((a, b) => a - b);
  }

  // voice: [oscillators [waveform, pitch ratio, cents], attack s, sustained?, extra ring s, side]
  // saw + was is a pulse whose width drifts slowly, because the two are a hair out of tune.
  const VOICES = {
    flute: [[['triangle', 1, 0]], .03, 1, 0], hum: [[['hum', 1, 0]], .05, 1, 0], reed: [[['p25', 1, 0]], .015, 1, 0], hollow: [[['p50', 1, 0]], .025, 1, 0],
    brass: [[['p12', 1, -4], ['p25', 1, 4]], .02, 1, 0], pwm: [[['saw', 1, -1.5], ['was', 1, 1.5]], .015, 1, 0],
    pad: [[['triangle', 1, 0]], .12, 1, 0], strings: [[['str', 1, -6], ['str', 1, 6]], .14, 1, 0], organ: [[['organ', 1, 0]], .03, 1, 0],
    bass: [[['bass', 1, 0]], .008, 1, 0], growl: [[['growl', 1, 0]], .006, 1, 0],
    pluck: [[['p25', 1, 0]], .004, 0, .1, 'left'], arp: [[['p25', 1, 0]], .004, 0, .06, 'left'],
    bell: [[['sine', 1, 0]], .004, 0, .9, 'right'], box: [[['sine', 1, 0], ['tine', 4, 0]], .003, 0, .7, 'right'],
    tub: [[['sine', 1, 0], ['tine', .5, 0], ['tine', 2.76, 0]], .004, 0, 1.6],
  };

  // Turns a list of sections into sorted events {s:step, d:steps, f:[Hz], v:volume, w:voice, from:Hz to slide from} or {s, k:drum, v}.
  function compile(tr, form, bpm, loopAt, gain) {
    const events = [], barLens = {}, { bar, swing = 0 } = tr;
    const late = s => { const x = s % 2; return s - x + (x < 1 ? x * (1 + swing) : 1 + swing + (x - 1) * (1 - swing)); }; // offbeats lean back
    let at = 0, melBars = 0, melFits = true, loop = 0;
    const fill = () => { for (const k in barLens) while (barLens[k].length < at) barLens[k].push(bar); }; // a voice that sits out a section
    form.forEach((sec, i) => {
      if (i === loopAt) loop = at * bar;
      const { ch, mel, up = 0, lead = tr.lead, parts = tr.parts, dr = tr.dr } = sec, chords = ch.split(' ').map(c => c.split(','));
      const walk = (label, barList, emit, held) => {
        const lens = barLens[label] = barLens[label] || [];
        fill();
        chords.forEach((c, b) => {
          let pos = 0;
          const half = bar / c.length, cut = ([n, len], p) => held && /^\d/.test(n) && p < half && p + len > half ? [[n, half - p], [n, p + len - half]] : [[n, len]];
          let p = 0;
          for (const [n, len] of barList[b % barList.length].flatMap(t => { p += t[1]; return cut(t, p - t[1]); })) { // a held chord moves with a change in mid-bar
            const s = (at + b) * bar + pos;
            // the first beat speaks a little louder, the offbeats a little softer
            if (n !== '-') emit(n, late(s), late(s + len) - late(s), c[Math.floor(pos / bar * c.length)], gain * (pos === 0 ? 1.08 : pos % 2 ? .88 : 1));
            pos += len;
          }
          lens.push(pos);
        });
      };
      const tune = (w, v, isLead) => {
        let last = 0;
        return (n, s, d, c, acc) => {
          const slide = n[0] === '~', name = slide ? n.slice(1) : n, f = hz(pitchClass(name) + 12 * (+name.slice(-1) + 1) + up);
          events.push({ s, d, f: [f], v: v * acc, w, lead: isLead, from: slide && last });
          last = f;
        };
      };
      const tuneBars = mel ? bars(mel) : chords.map(() => [['-', bar]]);
      melBars += tuneBars.length; melFits = melFits && tuneBars.length === chords.length;
      walk('lead', tuneBars, tune(lead[0], lead[1], true));
      parts.forEach(([w, v, lo, pattern, bass], j) => {
        const plain = tune(w, v, false);
        walk('part' + j, bars(pattern), (n, s, d, c, acc) => {
          if (/\D/.test(n)) return plain(n, s, d, c, acc);
          const tones = chordTones(c, lo, bass, up), f = [...n].map(i => hz(tones[i % tones.length] + 12 * Math.floor(i / tones.length)));
          if (w === 'arp') events.push({ s, d, f, v: v * acc, w });
          else for (const one of f) events.push({ s, d, f: [one], v: v * acc, w });
        }, VOICES[w][2]);
      });
      walk('drums', dr.split('|').map(b => [...b].map(k => [k === '.' ? '-' : k, bar / b.length])), (k, s, d, c, acc) => events.push({ s, k, v: acc }));
      at += chords.length;
    });
    fill();
    events.sort((a, b) => a.s - b.s);
    return { events, barLens, bar, melBars, melFits, steps: at * bar, loop, loopI: Math.max(0, events.findIndex(e => e.s >= loop)), step: 30 / bpm };
  }
  const tracks = {};
  for (const name in SCORE) {
    const t = SCORE[name];
    const [gain, hotGain] = LEVEL[name];
    tracks[name] = { ...compile(t, t.form, t.bpm, t.loop || 0, gain), fade: t.fade || 1.2, echo: t.echo || .2, hot: t.hot && compile(t, t.hot.form, t.hot.bpm, 0, hotGain) };
  }

  // ---------------------------------------------------------------- synth
  const VOL = .8, AHEAD = .3;
  let ctx = null, master, musicBus, sfxBus, echo, noiseBuf, waves, muted = false, level = 0;
  let wanted = null, playing = [];
  const volumes = [1, 1], left = {}; // left: where each track stopped, so that a short interruption does not send it back to the start

  // Partials n = 1.. with amplitude amp(n), turned by turn of a cycle. Band-limited, so high notes stay soft and never alias.
  function wave(N, amp, turn = 0, exact = false) {
    const re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) { re[n] = amp(n) * Math.sin(2 * Math.PI * n * turn); im[n] = amp(n) * Math.cos(2 * Math.PI * n * turn); }
    return ctx.createPeriodicWave(re, im, { disableNormalization: exact });
  }
  const list = (...a) => wave(a.length + 1, n => a[n - 1]);
  function pulse(duty) {
    const N = 20, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) re[n] = Math.sin(n * Math.PI * duty) / n / (1 + (n / 9) ** 2);
    return ctx.createPeriodicWave(re, im);
  }

  const makeGain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };

  // Plays the sources through nodes into the bus and frees everything as soon as they end.
  function launch(bus, srcs, nodes, at, end, vib, out = bus.g) {
    [...nodes, out].reduce((a, b) => { a.connect(b); return b; });
    for (const s of srcs) { s.connect(nodes[0]); if (vib) vib.connect(s.detune); }
    const free = () => {
      srcs[0].onended = null;
      for (const s of srcs) if (vib) vib.disconnect(s.detune);
      for (const n of [...srcs, ...nodes]) n.disconnect();
      bus.live.delete(kill);
    };
    const kill = () => { for (const s of srcs) s.stop(); free(); };
    bus.live.add(kill);
    srcs[0].onended = free;
    for (const s of srcs) { s.start(at); s.stop(end); }
  }

  function envelope(at, dur, vol, atk, sustain) {
    const g = ctx.createGain(), p = g.gain, a = Math.min(atk, dur * .3);
    p.value = 0; // or a source that starts one sample early is heard at full volume, as a click
    p.setValueAtTime(0, at);
    p.linearRampToValueAtTime(vol, at + a);
    if (sustain) {
      p.linearRampToValueAtTime(vol * .7, at + Math.min(a + .12, dur * .6));
      p.linearRampToValueAtTime(vol * .5, at + dur * .92);
      p.linearRampToValueAtTime(0, at + dur + .06);
    } else p.exponentialRampToValueAtTime(.0001, at + dur);
    return g;
  }

  function osc(name, f) {
    const o = ctx.createOscillator();
    if (waves[name]) o.setPeriodicWave(waves[name]); else o.type = name;
    o.frequency.value = f;
    return o;
  }

  function tone(bus, name, f0, f1, at, dur, vol, atk = .005) {
    const o = osc(name, f0);
    o.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    launch(bus, [o], [envelope(at, dur, vol, atk, 0)], at, at + dur + .08);
  }

  // One note of music. Several frequencies are one oscillator running round the chord, the old chip trick.
  function note(inst, e, at, step) {
    const [layers, atk, sustain, ring, side] = VOICES[e.w], d = e.d * step, dur = sustain ? d * .94 : d + ring;
    const srcs = layers.map(([name, ratio, cents]) => {
      const o = osc(name, e.f[0] * ratio), p = o.frequency;
      if (cents) o.detune.value = cents;
      if (e.from) { p.setValueAtTime(e.from * ratio, at); p.exponentialRampToValueAtTime(e.f[0] * ratio, at + Math.min(.08, dur / 2)); }
      if (e.f[1]) for (let i = 0; i * .04 < dur; i++) p.setValueAtTime(e.f[i % e.f.length], at + i * .04);
      return o;
    });
    launch(inst, srcs, [envelope(at, dur, e.v, atk, sustain)], at, at + dur + .08, e.lead && sustain && d > .4 && inst.vib, inst[side]);
  }

  function noise(bus, type, f0, f1, at, dur, vol, atk = .003, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; s.loop = true;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, at + dur);
    launch(bus, [s], [f, envelope(at, dur, vol, atk)], at, at + dur + .02);
  }

  const DRUMS = {
    k: (b, t, v) => tone(b, 'sine', 125, 45, t, .16, .27 * v),
    s: (b, t, v) => { noise(b, 'bandpass', 1900, 1300, t, .12, .13 * v); tone(b, 'triangle', 210, 140, t, .07, .08 * v); },
    h: (b, t, v) => noise(b, 'highpass', 7000, 7000, t, .045, .032 * v),
    r: (b, t, v) => noise(b, 'highpass', 5200, 6400, t, .07, .026 * v, .025),
    b: (b, t, v) => noise(b, 'bandpass', 2600, 1700, t, .17, .07 * v, .02),
    c: (b, t, v) => tone(b, 'triangle', 980, 760, t, .05, .065 * v),
    t: (b, t, v) => tone(b, 'sine', 170, 75, t, .2, .22 * v),
    g: (b, t, v) => { tone(b, 'sine', 98, 48, t, .5, .26 * v); noise(b, 'lowpass', 420, 120, t, .16, .16 * v); },
    a: (b, t, v) => { tone(b, 'p12', 1187, 1180, t, .16, .035 * v); tone(b, 'sine', 1741, 1735, t, .24, .035 * v); },
    u: (b, t, v) => tone(b, 'sine', 70, 42, t, .17, .3 * v),
    x: (b, t, v) => { noise(b, 'highpass', 4200, 5600, t, 1.1, .07 * v); tone(b, 'sine', 110, 40, t, .3, .26 * v); },
  };

  // ---------------------------------------------------------------- music
  const form = name => level && tracks[name].hot || tracks[name];

  function startTrack(name) {
    const lfo = ctx.createOscillator(), vib = ctx.createGain(), now = ctx.currentTime, g = makeGain(0, musicBus);
    lfo.frequency.value = 5.2; vib.gain.value = 7; // cents
    lfo.connect(vib); lfo.start();
    const pan = v => { if (!ctx.createStereoPanner) return g; const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(g); return p; };
    const was = left[name] && now - left[name].at < 20 ? left[name] : { tr: form(name), s: 0 };
    const inst = { name, tr: was.tr, g, left: pan(-.35), right: pan(.35), live: new Set(), lfo, vib, t0: now + .08 - was.s * was.tr.step,
      i: Math.max(0, was.tr.events.findIndex(e => e.s >= was.s)), turn: 0, from: 0, to: 0, fadeAt: now, fadeLen: 1, end: Infinity };
    playing.push(inst);
    return inst;
  }

  function fade(inst, to, secs) {
    const p = inst.g.gain, now = ctx.currentTime;
    // Current level worked out by hand: cancelAndHoldAtTime is missing in Firefox.
    const from = inst.from + (inst.to - inst.from) * Math.min(1, (now - inst.fadeAt) / inst.fadeLen);
    p.cancelScheduledValues(now);
    p.setValueAtTime(from, now);
    p.linearRampToValueAtTime(to, now + secs);
    Object.assign(inst, { from, to, fadeAt: now, fadeLen: secs, end: to ? Infinity : now + secs });
  }

  function applyMusic() {
    const secs = wanted ? tracks[wanted].fade : 1.2;
    for (const p of playing) if (p.name !== wanted && p.end === Infinity) fade(p, 0, secs);
    if (wanted) {
      const old = playing.find(p => p.name === wanted); // still fading out: bring it back
      fade(old || startTrack(wanted), 1, old || secs > .5 ? secs : .05); // a fight comes in on its first beat
      echo.gain.setTargetAtTime(tracks[wanted].echo, ctx.currentTime, .3);
    }
    tick();
  }

  function dispose(inst) {
    const { tr, i } = inst;
    left[inst.name] = { tr, s: Math.floor(tr.events[i].s / tr.bar) * tr.bar, at: ctx.currentTime };
    for (const kill of [...inst.live]) kill();
    inst.lfo.stop();
    for (const n of new Set([inst.lfo, inst.vib, inst.left, inst.right, inst.g])) n.disconnect();
  }

  // Lookahead scheduler. Runs on ctx.currentTime, which freezes while the context is suspended.
  function tick() {
    const now = ctx.currentTime;
    playing = playing.filter(inst => {
      if (now >= inst.end) { dispose(inst); return false; }
      const next = form(inst.name), barSecs = inst.tr.bar * inst.tr.step;
      if (next === inst.tr) inst.turn = 0;
      else if (!inst.turn) inst.turn = inst.t0 + Math.ceil((now + AHEAD - inst.t0) / barSecs + .001) * barSecs; // the first bar line not yet scheduled
      for (;;) {
        const { events, steps, step, loop, loopI } = inst.tr, e = events[inst.i];
        let at = inst.t0 + e.s * step;
        if (inst.turn && at >= inst.turn - .001) { inst.tr = next; inst.t0 = inst.turn; inst.i = inst.turn = 0; continue; }
        if (at < now) { inst.t0 += now + .02 - at; at = now + .02; } // stalled: resume here, no burst
        if (at > now + AHEAD) break;
        if (e.k) DRUMS[e.k](inst, at, e.v); else note(inst, e, at, step);
        if (++inst.i === events.length) { inst.i = loopI; inst.t0 += (steps - loop) * step; }
      }
      return true;
    });
  }

  // ---------------------------------------------------------------- sfx
  // Each gets T(wave,f0,f1,delay,dur,vol,attack) and N(filter,f0,f1,delay,dur,vol,attack,q).
  const run = (T, wave, midis, gap, dur, vol, delay = 0) => midis.forEach((m, i) => T(wave, hz(m), hz(m), delay + i * gap, dur, vol));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const SFX = {
    sel: T => run(T, 'p25', [76, 81], .035, .07, .17),
    talk: T => { const f = rnd(400, 480); T('triangle', f, f * .92, 0, .05, .13); },
    open: T => run(T, 'triangle', [67, 71, 74, 79], .035, .12, .19),
    step: (T, N) => N('lowpass', rnd(420, 620), 200, 0, .06, .5),
    hit: (T, N) => { N('bandpass', 1500, 350, 0, .13, .4); T('p50', 230, 80, 0, .11, .2); },
    crit: (T, N) => { N('bandpass', 2600, 300, 0, .26, .5); T('p50', 460, 60, 0, .24, .24); run(T, 'p25', [88, 95], .05, .22, .08, .04); },
    hurt: (T, N) => { T('p25', 330, 130, 0, .24, .2); T('p25', 311, 120, .03, .24, .12); N('lowpass', 900, 200, 0, .1, .25); },
    heal: T => { run(T, 'sine', [72, 76, 79, 84, 88], .075, .4, .13); T('triangle', 262, 523, 0, .5, .06, .15); },
    fire: (T, N) => { N('bandpass', 350, 2200, 0, .28, .4, .1); N('lowpass', 1800, 200, .2, .42, .4, .02); T('triangle', 150, 50, .18, .35, .25); },
    root: (T, N) => { [98, 123, 147, 185, 220].forEach((f, i) => T('triangle', f, f * 1.3, i * .07, .13, .2)); N('bandpass', 700, 2600, .05, .45, .14, .2, 2); },
    mirror: T => {
      [93, 100, 105].forEach((m, i) => [1, 1.006].forEach(k => T('sine', hz(m) * k, hz(m) * k, i * .06, .7, .065, .05)));
      T('triangle', 440, 1760, 0, .3, .07, .12);
    },
    heart: (T, N) => { [0, .24].forEach((d, i) => { T('sine', 74 - i * 8, 40, d, .2, .5 - i * .12); N('lowpass', 160, 60, d, .1, .3); }); },
    crack: (T, N) => { N('bandpass', 3200, 240, 0, .1, .5); N('lowpass', 900, 70, .06, .9, .6, .02); T('sawtooth', 70, 28, .04, .8, .18, .05); },
    snuff: (T, N) => { N('bandpass', 2600, 500, 0, .5, .12, .02); T('triangle', 420, 140, 0, .35, .08); },
    guard: (T, N) => { T('p12', 620, 590, 0, .2, .12); T('p12', 927, 890, 0, .16, .09); N('highpass', 3500, 3500, 0, .05, .14); },
    miss: (T, N) => N('bandpass', 800, 3200, 0, .18, .5, .06, 2),
    coin: T => { T('p25', 1397, 1397, 0, .06, .15); T('p25', 1865, 1865, .05, .1, .17); T('sine', 2794, 2794, .1, .28, .1); },
    plant: (T, N) => { N('lowpass', 700, 180, 0, .12, .35); T('triangle', 210, 130, .02, .1, .2); T('sine', 523, 659, .14, .1, .1); },
    water: (T, N) => {
      N('bandpass', 1500, 700, 0, .4, .32, .08, 2);
      [0, .07, .13, .21, .28].forEach(d => { const f = rnd(620, 1150); T('sine', f, f * 1.6, d, .06, .13); });
    },
    harvest: (T, N) => { T('triangle', 240, 560, 0, .09, .24); N('bandpass', 2400, 1200, 0, .08, .14); run(T, 'p25', [79, 86], .06, .14, .08, .08); },
    door: (T, N) => { N('bandpass', 420, 760, 0, .2, .2, .06, 6); T('p50', 95, 60, .2, .14, .26); N('lowpass', 500, 150, .2, .1, .3); },
    level: T => { run(T, 'p25', [67, 72, 74, 79, 83], .09, .2, .11); run(T, 'triangle', [72, 79, 84, 88], .01, .9, .1, .47); },
    win: T => {
      [[74, 0], [74, .14], [78, .28], [76, .42], [81, .62], [86, .8]].forEach(([m, d]) => { run(T, 'p25', [m], 0, .22, .11, d); run(T, 'triangle', [m - 12], 0, .22, .12, d); });
      run(T, 'triangle', [74, 78, 81], .01, 1.1, .08, .8);
    },
    lose: T => {
      [69, 67, 64, 60].forEach((m, i) => { T('triangle', hz(m), hz(m - .3), i * .28, .5, .17, .02); T('p50', hz(m - 12), hz(m - 12.3), i * .28, .5, .06, .02); });
      T('triangle', hz(45), hz(44.6), 1.12, 1.2, .2, .04);
    },
    quest: T => { run(T, 'p25', [76, 83, 81, 88], .11, .24, .09); run(T, 'triangle', [64, 71, 69, 76], .11, .3, .11); },
    spark: (T, N) => {
      run(T, 'sine', [69, 74, 76, 81, 83, 86, 88, 93, 98], .07, .7, .06);
      N('highpass', 5000, 9000, .1, .9, .05, .4);
      [62, 69, 74].forEach(m => T('triangle', hz(m), hz(m), .5, 1.3, .06, .3));
    },
    roar: (T, N) => { N('lowpass', 1100, 160, 0, .95, .55, .12, 3); T('sawtooth', 105, 42, 0, .9, .2, .1); T('sawtooth', 111, 45, 0, .9, .16, .1); },
    surge: (T, N) => { T('p25', 90, 720, 0, .85, .13, .6); T('triangle', 135, 1080, 0, .85, .13, .6); N('bandpass', 300, 4000, 0, .9, .22, .7, 2); },
  };
  const lastAt = {};

  // ---------------------------------------------------------------- API
  const settle = p => p.catch(() => {}); // resume/suspend may be refused; the next gesture retries
  const wake = () => { if (ctx.state !== 'running' && !document.hidden) settle(ctx.resume()); };

  function unlock() {
    if (ctx) return wake();
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch { return; } // no audio device: stay silent
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12; limiter.ratio.value = 6;
    limiter.connect(ctx.destination);
    master = makeGain(muted ? 0 : VOL, limiter);
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass'; warm.frequency.value = 6500;
    warm.connect(master);
    musicBus = makeGain(.8 * volumes[0], warm);
    sfxBus = { g: makeGain(.8 * volumes[1], master), live: new Set() };
    // small dark echo shared by music and sfx
    const delay = ctx.createDelay(1), damp = ctx.createBiquadFilter();
    delay.delayTime.value = .27;
    damp.type = 'lowpass'; damp.frequency.value = 1900;
    delay.connect(damp);
    damp.connect(master);
    damp.connect(makeGain(.32, delay)); // feedback
    echo = makeGain(.2, delay); // each track sets how much
    // Always stereo: a filter that switches between one channel and two forgets its state, and clicks.
    for (const n of [musicBus, warm, delay, damp, limiter]) { n.channelCount = 2; n.channelCountMode = 'explicit'; }
    musicBus.connect(echo);
    sfxBus.g.connect(makeGain(.12, delay));
    const saw = n => 1 / n / (1 + (n / 8) ** 2);
    waves = { p12: pulse(.125), p25: pulse(.25), p50: pulse(.5), saw: wave(20, saw), was: wave(20, n => -saw(n), .3), str: wave(16, n => 1 / n / (1 + (n / 4) ** 2)),
      hum: list(1, .2, .06, .02), organ: list(1, .7, .3, .4, 0, .2, 0, .15), bass: list(1, .42, .22, .1, .05), growl: list(1, .7, .55, .35, .28, .18, .12, .08),
      tine: wave(2, () => .28, 0, true) };
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // Suspending freezes currentTime, so music continues on the exact note when the tab returns.
    document.addEventListener('visibilitychange', () => { if (document.hidden) settle(ctx.suspend()); else wake(); });
    setInterval(tick, 50);
    wake();
    applyMusic();
  }

  return {
    unlock,
    music(name) {
      name = name || null;
      if (name === wanted || (name && !Object.hasOwn(tracks, name))) return;
      wanted = name;
      if (ctx) applyMusic();
    },
    // 1 moves a boss theme to its second half at the next bar line, 0 moves it back. Tracks without one ignore it.
    intensity(n) { level = n ? 1 : 0; },
    // Loudness of music and of effects, 0 to 1 each. Anything that is not a number leaves that one alone.
    volume(...v) {
      v.slice(0, 2).forEach((x, i) => { if (Number.isFinite(x)) volumes[i] = Math.min(1, Math.max(0, x)); });
      if (ctx) [musicBus, sfxBus.g].forEach((b, i) => b.gain.setTargetAtTime(.8 * volumes[i], ctx.currentTime, .03));
    },
    sfx(name) {
      if (!ctx || !SFX[name]) return;
      const now = ctx.currentTime;
      if (now - lastAt[name] < .03) return; // no stacking, and no pile-up while suspended
      lastAt[name] = now;
      SFX[name]((w, f0, f1, d, ...r) => tone(sfxBus, w, f0, f1, now + d, ...r), (ty, f0, f1, d, ...r) => noise(sfxBus, ty, f0, f1, now + d, ...r));
    },
    setMute(m) {
      muted = !!m;
      if (ctx) master.gain.setTargetAtTime(muted ? 0 : VOL, ctx.currentTime, .03);
    },
    get muted() { return muted; },
    tracks: Object.keys(tracks),
    _tracks: tracks, // compiled scores, read by test-audio.js
  };
})();
