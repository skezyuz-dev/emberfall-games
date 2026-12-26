'use strict';
/* Nine Knots score. Everything is in scale degrees, so any song can move key.
 Durations: w h q e s, t = eighth triplet, T = quarter triplet, dot = x1.5; a duration sticks until the next one. _ rest, ~ tie, | bar line.
 Tracks: lead ctr hay noh... = melody in scale degrees (8 = octave, 0 = the 7th below); bass* = chord tones 1 3 5 7 8 and a (step into the next root);
 arp* = nth chord tone from the root up; comp* / pad* = x plays the whole chord. dr = drums, one character per step, any number of steps in a bar.
 c = chords, one per bar (a,b splits a bar; a*2,b weights it): degree + quality, no quality = the chord the mode gives. An array holds one version per boss level 0..3.
 tr: name:[instrument, volume, {o octave, p pan, l note length, lv lowest boss level, near:1 only when the heroes are close, r reverb, fx}]. d = parts every section gets unless it says 0. */
const SONGS=(()=>{
const TC='1 5/7 6 4 1/3 4 1/5*3,5 1',TC6='1 5/7 6 4 1/3 4 1/5*5,5 1';
// Rowan's tune climbs by a wider leap each time; Wren's moves while his rests and rests while his moves, and she lands the note he leaves open
const H=['1q. 5e 5h','5e 4 3 2 2h','1q. 6e 6h','6e 5 4 3 1h','3q. 8e 8h','8e 7 6 5 6h','5q. 4e 3q 2','1w'],N=['_h 10e 9 8 7','7h 7e 8 9q','10h 10e 9 8 9','8h 8e 7 6q','5h 10e 9 8 10','11h 11e 10 9 8','9h 8q 7','8w'];
const j=(a,...x)=>a.concat(x).join('|'),Hall=j(H),Nall=j(N),Hopen=j(H.slice(0,7),'_w'),R4='_w|_w|_w|_w';
const H6='1q. 5|5e 4 3 2q.|1q. 6|6e 5 4 1q.|3q. 8|8e 7 6 6q.|5q 4e 3q 2e|_h.',N6='_q. 10e 9 8|7q. 7e 8 9|10q. 10e 9 8|8q. 8e 7 6|5q. 10e 9 10|11q. 11e 10 8|9q. 8q 7e|8h.';
const H3='1q 5h|5e 4 2h|1q 6h|6e 5 1h|3q 8h|8e 7 6h|5q 3 2|_h.',N3='_q 10e 9 8 7|7q. 8e 9q|_q 10e 9 8q|8q. 7e 6q|_q 10e 9 8q|11q 10 8|9q 8 7|8h.',C3='1 5/7 6 4 1/3 4 1/5*2,5 1';
return{
title:{bpm:84,m:4,key:62,mode:'ion',kit:'brush',drv:0.56,rev:.35,tr:{hay:['pno',0.728,{p:-.15}],noh:['bow',0.656,{p:.2}],arp:['pno',0.163,{p:.1}],pad:['choir',0.065,{fx:'aah',r:.6}],bass:['cello',0.272,{o:1}],low:['cello',0.218,{o:-1,p:-.3}]},
 d:{arp:'1e 3 4 5 6 5 4 3',pad:'xw',bass:'1w'},s:{I:{c:'1a9 5/7 6m7 4M7',pad:0},A:{c:TC,hay:Hopen},B:{c:TC,noh:Nall,low:'5w|4|3|1|3|6|5w|3w',bass:'1h. 5q',dr:'b:x.o.x.o. k:x.......'},
 C:{c:'4 5 6m7 4s2',hay:'8q. 10e 10h|9e 8 7 5 5h|8q. 5e 5h|4w'}},f:'I A B C'},

seabed:{bpm:100,m:5,key:64,mode:'dor',kit:'sand',drv:0.55,rev:.45,tr:{lead:['oca',0.3,{p:.1}],arp:['ks',0.212,{p:-.25}],bass:['sub',0.21],pad:['bow',0.047,{r:.6}],hay:['pwm',0.596,{o:-1,p:-.2}],noh:['oca',0.309,{near:1,p:.25}]},
 d:{arp:'1e 3 4 5 4 3 1 3 4 3',bass:'1h. 5h',dr:'k:x.....x... t:...o....x. b:o.o.oo.o.o'},s:{A:{c:'1 1 4 4 1 7 4 1',lead:'5h. 4q 3|2q 3 1h.|4h. 5q 6|4w _q|8h. 7q 5|7q 6 4h.|6q 5 4 3 4|1w _q'},
 B:{c:'3 7 4 1 3 7 5 1',pad:'xw ~q',lead:'7q. 5e 7q 8 7|9h. 7q 4|8q. 6e 8q 9 8|5w _q|7q. 5e 7q 8 10|11h. 9q 7|9q 7 5h.|8w _q'},
 C:{c:'1 7 4 4',pad:'xw ~q',hay:'1q. 5e 5h.|4e 3 2q 2h.|4q. 8e 8h.|8e 7 6 5 6h.',noh:'_h. 8q 7|7h. 9q 7|8h. 8q 6|4h. 6q 4',dr:'k:x.........'}},f:'A B C'},

saltwick:{bpm:162,m:3,key:67,mode:'ion',kit:'folk',drv:1.19,rev:.2,tr:{lead:['acc',0.502,{o:-1,p:.1}],ctr:['clar',0.116,{o:-1,p:-.3}],bass:['upr',0.672],comp:['pizz',0.264,{p:-.2}],hay:['ks',0.915,{o:-1,p:-.2}],noh:['clar',0.272,{o:-1,near:1,p:.25}],pad:['acc',0.052,{o:-1}]},
 d:{bass:'1q. 5',comp:'_e x x _ x x',dr:'k:x..... c:...x.. b:o.oo.o'},s:{A:{c:'1 1 4 1 6 4 5 5',lead:'5q 3e 5q 8e|7e 6 5 3q 2e|4q 6e 8q 6e|5q. 3|6q 8e 10q 8e|8e 9 8 6q 4e|5e 6 7 9 8 7|9q. 5'},
 A1:{as:'A',c:'1 1 4 1 6 4 5 1',ctr:'3q. 5|5h.|6h.|3h.|8h.|6h.|7h.|3h.',lead:'5q 3e 5q 8e|7e 6 5 3q 2e|4q 6e 8q 6e|5q. 3|6q 8e 10q 8e|8e 9 8 6q 4e|5e 6 7 9 8 7|8h.'},
 B:{c:'b7M 4 1 1 b7M 4 5 5',lead:'11q 9e b7q 9e|11q 8e 6q 8e|10q 9e 8q 5e|7e 8 9 8q.|11q 9e b7q 9e|13q 11e 8q 11e|12q 9e 7q 9e|12e 11 9 7 6 5',dr:'k:x..x.. c:...x.. b:oooooo'},
 C:{c:TC6,hay:H6,noh:N6,pad:'xh.',dr:'k:x.....',comp:0,bass:'1h.'}},f:'A A1 B C A A1'},

attic:{bpm:74,m:3,key:65,mode:'ion',kit:'brush',rev:.4,tr:{lead:['mbox',0.567,{o:-1,p:.1}],comp:['pno',0.118,{p:-.1}],bass:['upr',0.719],pad:['cello',0.036,{r:.6}],hay:['cello',0.521,{o:-1,p:-.2}],noh:['mbox',0.516,{o:-1,near:1,p:.2}]},
 d:{bass:'1h.',comp:'_q x x',pad:'xh.'},s:{A:{c:'1M7 6m7 4M7 5s4 1M7/3 4M7 2m7 57',lead:'3h 5q|8h 6q|6q 5 4|5h.|3h 5q|10h 8q|9q 8 6|7h 5q'},B:{c:'4M7 5/4 3m7 6m7 2m7 5 1 1',lead:'8q 6 8|9h 7q|7q 5 7|8h 6q|6q 4 6|7q. 8e 9q|8h.|_h.'},C:{c:C3,hay:H3,noh:N3}},f:'A B C'},

wrecksinger:{bpm:168,m:4,key:62,mode:'aeo',kit:'war',drv:0.67,rev:.22,boss:1,up:2,cr:1,fill:'T:........x.x.xxxx',tr:{lead:['siren',0.287,{fx:'aah',r:.4}],dbl:['p25',0.157,{p:.2,lv:1}],ctr:['pwm',0.229,{p:-.3,lv:2}],arp:['p25',0.092,{p:.3,lv:1}],bass:['fmb',0.235],pad:['choir',0.089,{fx:'aah'}],riff:['cello',0.222,{p:-.2}]},
 d:{bass:['1e 1s 1 1e 1s 1 1e 1 5 8',null,'1e 1s 1 8e 1s 1 1e 8s 8 5e 8s 8'],arp:'1s 2 3 4 3 2 3 4 5 4 3 4 3 2 3 2',pad:'xw',dr:['k:x..xx..xx..xx.x. T:x..x..x...x..x.. s:....x.......x...',null,'k:x.xxx.xxx.xxx.xx T:x..x..x.x..x..xx s:....X..o....X.oo h:x.x.x.x.x.x.x.x.']},
 s:{D:{c:'1 1 6 5M',riff:'1e 5 8 5 3 5 8 5|1e 5 8 5 3 5 8 5|3e 6 8 6 3 6 8 6|2e 5 #7 5 2 5 #7 9',pad:0},A:{c:'1 1 6 7 1 1 6 5M',lead:'5q 5e 5 8q. 7e|5q 4e 3 1h|6q 6e 6 10q. 8e|7q 9e 8 7h|5q 5e 5 8q. 7e|8e 9 10 12 10h|10q 8e 6 8q 10|9q. 8e #7h',dbl:'5q 5e 5 8q. 7e|5q 4e 3 1h|6q 6e 6 10q. 8e|7q 9e 8 7h|5q 5e 5 8q. 7e|8e 9 10 12 10h|10q 8e 6 8q 10|9q. 8e #7h'},
 B:{c:'4 1 7 3 4 1 5M 5M',lead:'11h 10q 8|10q. 9e 8h|9q. 7e 9q 11|10w|11h 13q 11|12q. 10e 8h|9q 9e 9 #7q 9|12h. _q',ctr:'6h 6q 4|5w|4h 7|5w|8h 8|5h 5|#7w|9h. _q',riff:'4e 6 8 6 4 6 8 6|3e 5 8 5 3 5 8 5|2e 4 7 4 2 4 7 4|3e 5 7 5 3 5 7 5|4e 6 8 6 4 6 8 6|3e 5 8 5 3 5 8 5|2e 5 #7 5 2 5 #7 5|2e 5 #7 5 9 #7 5 2'},
 C:{c:'6 7 1 1 6 7 5M 5M',lead:'8h. 10q|9h 7|8w|5h. _q|8h. 10q|11h 9|12w|12h #7',bass:['1h 1q. 5e',null,'1e 1s 1 8e 1s 1 1e 8s 8 5e 8s 8'],dr:['k:x.......x....... T:x..o..x.....x...',null,'k:x...x...x...x... T:x..x..x.x..x..x. s:....X.......X...']}},f:'D A B A C B'},

orchard:{bpm:138,m:3.5,key:60,mode:'lyd',kit:'wood',drv:0.93,rev:.35,tr:{lead:['flu',0.328,{p:.1}],arp:['wood',0.165,{p:-.25}],arp2:['ks',0.185,{p:.35,o:1}],bass:['tri',0.226],pad:['choir',0.087,{fx:'aah'}],ctr:['cello',0.215,{o:-1,p:-.1}]},
 d:{arp:'1e 3 2 4 3 2 3',bass:'1q 5 1q.',dr:'k:x...x.. r:..x..x. b:ooooooo'},s:{A:{c:'1 2/1 1 2/1 6 2 1 1',lead:'5q 8 7q.|6q 9 8q.|5q 8 10q.|9q 11 9q.|10q 8 6q.|9q 6 4q.|5q 3 5q.|_q 5e 6 7q.'},A2:{as:'A',arp2:'3e 4 5 3 4 5 4',ctr:'3h ~q.|4h ~q.|3h ~q.|6h ~q.|8h ~q.|6h ~q.|3h ~q.|5h ~q.'},
 B:{c:'3 6 2 5 3 6 2 5',pad:'xh ~q.',lead:'12q 10 7q.|10q 8 6q.|11q 9 6q.|9q. 7q 5|12q 10 7q.|13q 12 10q.|11q 9 11q.|12h ~q.',ctr:'5h ~q.|3h ~q.|4h ~q.|2h ~q.|5h ~q.|8h ~q.|6h ~q.|7h ~q.',dr:'k:x..xx.. r:..x..x. b:ooooooo s:....x..'},
 C:{c:'6 3 2 2 6 3 2 5',arp:0,arp2:'1e 2 3 4 3 2 3',pad:'xh ~q.',dr:'k:x...... b:o.o.o.o',lead:'8h ~q.|7h ~q.|6q 9 11q.|9h ~q.|8h ~q.|7q 10 12q.|11q 9 6q.|7q. 8e 9q.'}},f:'A B A2 C B'},

mothmother:{bpm:204,m:3,key:54,mode:'aeo',kit:'waltz',drv:1.48,rev:.28,boss:1,up:1,cr:1,fill:'s:..xxxx',tr:{lead:['bow',0.727,{p:.1}],ctr:['flu',0.132,{o:1,p:-.25,lv:2}],arp:['bow',0.186,{l:.6,p:-.35,o:1,lv:1}],comp:['org',0.098,{p:-.15,l:.5}],bass:['cello',0.357],pad:['choir',0.087,{fx:'aah',lv:2}]},
 d:{bass:['1q _h',null,'1q 5 8'],comp:'_q x x',arp:'1s 2 3 4 3 2 1 2 3 4 3 2',pad:'xh.',dr:['k:x..... s:..o.o.',null,'k:x..x.. s:..x.x. h:xxxxxx',"k:x..x.x s:..xoxo h:xxxxxx"]},
 s:{A:{c:'1 1 6 6 4 4 5M 5M 1 1 6 6 4 5M 1 1',lead:'5q 8 10|9e 8 #7q 8|6q 8 10|9e 8 7 8 6q|8q 11 13|12e 11 10 11 8q|9q 12 #14|12h.|15q 12 10|9e 8 #7 8 5q|13q 10 8|9e 8 7 6 8q|11q 10 8|9q #7 5|8h.|5e 6 #7 8 9 10'},
 B:{c:'3 3 7 7 1 1 5M 5M 3 3 7 7 6 6 5M 5M',lead:'10h 12q|14h 12q|11h 9q|7h.|8h 10q|12h 10q|9h.|9q. 8e #7q|10h 12q|14h 15q|16h 14q|11h.|13h 10q|8q 10 13|12h.|~h.',ctr:'5h.|7h 5q|4h.|4h.|3h.|5h.|5h.|#7h.|7h.|7h 10q|9h.|7h.|6h.|6h 8q|9h.|#7h.',bass:'1h 5q'},
 C:{c:'1 b2M 1 b2M 1 b2M 5M 5M',lead:'8e 10 12 10 8 5|b9 11 13 11 b9 6|8 10 12 10 8 5|b9 11 13 11 b9 6|8 10 12 15 12 10|b9 11 13 b16 13 11|#7 9 12 #14 12 9|12h.',ctr:'8h.|6|8|6|10|11|9|#7'},
 C2:{as:'C',lead:'15e 12 10 12 15 12|b16 13 11 13 b16 13|15 12 10 12 15 12|b16 13 11 13 b16 13|17 15 12 15 12 10|18 b16 13 11 13 b16|#14 12 9 12 #14 9|12h.'}},f:'A B C C2 A'},

theatre:{bpm:126,m:4,key:58,mode:'ion',kit:'swing',sw:.63,drv:1.15,rev:.18,tr:{lead:['clar',0.284,{p:.15}],comp:['pno',0.131,{p:-.2,l:.35}],bass:['pno',0.371,{l:.6}],ctr:['brs',0.32,{o:-1,p:-.3}]},
 d:{bass:'1q _ 5 _',comp:'_q x _ x',dr:'k:x...x... h:x.xxx.xx s:..x...x.'},s:{A:{c:'1 6m7 2m7 57 1 17/3 4,4m 1,57',lead:'3e 4 #4 5q 8e 5q|3e 4 #4 5q 8e 6q|9e 8 6 4q. 6q|5e 6 7 9q. _q|3e 4 #4 5q 8e 5q|8e 9 10 b7q. 8q|6q 8 b6 8|5e 3 1q _ 5'},
 A2:{as:'A',ctr:'_h 5e 5 _q|_h 3e 3 _q|_h 4e 4 _q|_h 2q 4|_h 5e 5 _q|_h 3e 3 _q|_w|5q 5 5 _'},B:{c:'37 37 67 67 27 27 57 57',bass:'1q 3 5 3',lead:'7q. 7e 7q #5|7e 9 10 9 7h|6q. 6e 6q 5|6e 10 12 10 6h|#4q. #4e #4q 6|9e 8 6 #4 6h|5q 5e 6 7q 9|11q _ 9e 7 5q',ctr:'#5w|7w|5w|#8w|6w|8w|7w|4h _'},
 C:{c:'1 b3d7 2m7 57 1 b3d7 2m7 57,1',lead:'10q 10e 8 10h|b10q b10e 8 b10h|9q 9e 8 9q 6|7q 9 5h|10q 10e 12 10h|b10q 8 b10h|9e 8 6 4 6q 8|7q. 9e 8h',ctr:'_e 5 3 5 _h|_e b5 b3 b5 _h|_e 6 4 6 _h|_e 4 2 4 _h|_e 5 3 5 _h|_e b5 b3 b5 _h|_e 6 4 6 _h|_w'}},f:'A A2 B A C'},

understudy:{bpm:152,m:4,key:60,mode:'aeo',kit:'cabaret',drv:1.16,rev:.2,boss:1,up:3,cr:1,fill:'s:........x.xxxxxx',tr:{lead:['cemb',0.919,{p:.12}],ctr:['brs',0.303,{o:-1,p:-.2}],arp:['cemb',0.19,{p:-.35,lv:1}],bass:['upr',0.677],comp:['acc',0.152,{o:-1,l:.4,p:-.1}],stab:['brs',0.376,{lv:2,p:.3}]},
 d:{bass:['1q. 5e 8q 5',null,'1e 1 5 8 5 1 8 5'],comp:'_q. xe _q x',arp:'1s 3 2 4 3 5 4 3 1 3 2 4 3 5 4 3',dr:['k:x.....x.x..... r:..x..x....x.x.x. s:........x...x...',null,'k:x...x...x...x... r:..x..x....x.x.x. s:....X..o....X..o h:x.x.x.x.x.x.x.x.']},
 s:{A:{c:'1 5M 1 1 4 1 5M 1',lead:'8e 8 #7 8 5q. 5e|5e 6 5 4 2h|8e 8 #7 8 10q. 8e|9e 8 #7 8 5h|11e 11 10 11 8q. 6e|10e 10 9 10 5h|9e 9 8 9 #7q 5|8q _e 5 8q _',stab:'_w|_h 9e 9 _q|_w|_h 8e 8 _q|_w|_h 8e 8 _q|_h 9e 9 9q|8q _ 8 _'},A2:{as:'A',ctr:'3q. 5e 3h|2q. 5e #7h|3q. 5e 8h|5h 3|6q. 8e 6h|5q. 3e 5h|5q. 4e 2h|3q _e 3 1q _'},
 B:{c:'4 4 1 1 2d 5M 1 17',ctr:'11h. 10e 11|13q. 11e 8h|10h. 9e 10|12q. 10e 8h|9q 11 13 12|11q 9 #7 5|8h. 5q|8e 5 7 8 #10h',lead:'4e 6 8 6 4 6 8 6|4e 6 8 6 4 6 8 6|3e 5 8 5 3 5 8 5|3e 5 8 5 3 5 8 5|2e 4 6 4 2 4 6 4|2e 5 #7 5 2 5 #7 5|1e 3 5 3 1 3 5 3|#3e 5 7 5 #3 5 7 8'},
 C:{c:'1 5/7 6 4 1/3 4 5M 1',lead:j(H.slice(0,6),'5q. 4e 2q #0','1q _ 1 _'),ctr:j(N.slice(0,6),'9h 9q #7','8q _ 8 _'),comp:'xe _ _ x _ x _ _'}},f:'A A2 B C B'},

dyeworks:{bpm:108,m:4,key:55,mode:'dor',kit:'funk',drv:1.01,rev:.16,tr:{lead:['sqr',0.464,{p:.12}],bass:['fmb',0.227],comp:['gtrc',0.26,{l:.3,p:-.3}],arp:['wood',0.172,{o:1,p:.35}],pad:['org',0.035]},
 d:{bass:'1e. 1s _e 8s 7 _e 5s 7 1q',comp:'_e xs _ _e x _ xs _ _e x',dr:'k:x..x..x...x..x.. s:....X..o.o..X..o h:x.xxx.xxx.xxx.xx m:......x.......x.'},
 s:{A:{c:'1 1 4 4 1 1 3 4',lead:'_e 5s 7 8e 7s 5 ~e 4 5q|_e 5s 7 8e 10 9 8 7 5|_e 4s 6 8e 6s 4 ~e 3 4q|_e 8s 9 10e 9 8 6 4q|_e 5s 7 8e 7s 5 ~e 4 5q|_e 8s 9 10e 12 10 9 8 7|10q. 9e 7q 5|6q. 5e 4h'},A2:{as:'A',arp:'_e 3s 4 _e 5s 4 _e 3s 4 _e 5'},
 B:{c:'b6M 7 1 1 b6M 7 4 5m7',pad:'xw',lead:'8h. 10q|9h 11q 9|10h. 8q|5h _|8h. 10q|11h 9q 11|13w|12h _',bass:'1e 1 8 1 1 8 5 8'},
 C:{c:'1 1 1 1 4 4 3 7',arp:'1s 2 3 _ 1 2 3 _ 1 2 3 4 3 2 1 _',comp:0,lead:'_w|_h 8e 7 5 4|5h _|_h 8e 10 9 8|6h _|_h 8e 9 8 6|7q 5 3 5|4h 2q 7',dr:'k:x...x...x...x... m:..x..x..x.x..x.. c:............x...'}},f:'A B A2 C'},

dyerking:{bpm:138,m:4,key:52,mode:'phd',kit:'indust',drv:0.96,rev:.14,boss:1,up:1,cr:1,fill:'T:......xxxxxx',tr:{lead:['gtr',0.233,{o:0,fx:'dist',p:.1}],ctr:['brs',0.298,{p:-.25,lv:1}],bass:['acid',0.402],comp:['gtr',0.052,{o:-1,fx:'dist',l:.7,p:-.3}],arp:['sqr',0.105,{o:1,lv:2,p:.35}]},
 d:{bass:['1q 1t 1 1 1q 1t 1 1',null,'1t 1 1 8 1 1 1 1 1 8 5 1'],comp:'xq _ x xt x x',arp:'1t 2 3 4 3 2 1 2 3 4 3 2',dr:['k:x..xxx...xxx s:...x.....x.. m:..x.....x...',null,'k:x.xxxxx.xxxx s:...X.o...X.o h:xxxxxxxxxxxx m:..x.....x...']},
 s:{D:{c:'1 1 1 2',ctr:0},A:{c:'1 1 2 1 1 1 2 7m',lead:'8q 8t 9 8 10q 9|8h 5|9q 9t 11 9 13q 11|10q 9 8h|8q 8t 9 8 10q 12|12q 13t 12 10 10h|11q 9t 11 13 11q 9|9q 7 9t 8 7 4q',ctr:'1h 3|5w|4h 6|5h 3|1h 3|5w|6h 4|4h 2'},
 B:{c:'4m 1 2 1 4m 4m 7m 2',lead:'11h. 13q|12q 10 8h|9t 11 13 11 9 6 9h|10w|11h. 13q|15h 13q 11|16h 14q 11|13h 11t 9 6 ~q',ctr:'8h. 6q|5w|6h 4|5w|8h. 6q|8h 6|9h 7|9h 6'},
 C:{c:'1 2 1 2 4m 4m 2 2',lead:'8h 9q 8|9h. _q|8h 10q 9|11h. _q|13h 12q 11|15h 13q 11|16w|~h _',bass:['1h. 1q',null,'1t 1 1 8 1 1 1 1 1 8 5 1'],comp:'xh. xq',dr:['k:x.........xx s:......X..... m:...x.....x..',null,'k:x.xxxxx.xxxx s:...X.....X.. h:xxxxxxxxxxxx']}},f:'D A B A C B'},

argument:{bpm:96,m:4,key:59,mode:'aeo',kit:'heart',drv:0.44,rev:.25,tr:{hay:['cemb',0.97,{p:-.45,r:.25}],noh:['bow',0.737,{p:.45}],riff:['cello',0.224,{o:-1,l:.7}],bass:['sub',0.233],pad:['choir',0.089,{fx:'aah'}]},
 d:{bass:'1h 1',dr:'k:x..x....x..x.... t:............o.o.'},s:{A:{c:'1 1 6 6 4 4 5M 5M',riff:'8s 8 10 8 8 8 9 8 8 8 10 8 8 8 9 8|8s 8 10 8 8 8 9 8 8 8 10 8 8 8 9 8|8s 8 10 8 8 8 9 8 8 8 10 8 8 8 9 8|8s 8 10 8 8 8 9 8 8 8 10 8 8 8 9 8|8s 8 11 8 8 8 10 8 8 8 11 8 8 8 10 8|8s 8 11 8 8 8 10 8 8 8 11 8 8 8 10 8|9s 9 12 9 9 9 11 9 9 9 12 9 9 9 11 9|9s 9 12 9 9 9 11 9 9 9 12 9 #7 #7 9 #7',
  hay:'1q. 5e 5q _|_w|1q. 6e 6q _|_w|4q. 8e 8q _|_w|5e 4 2 #0 2h|_w',noh:'_w|_q 10e 9 8 7 5q|_w|_q 10e 9 8 6 3q|_w|_q 13e 12 11 10 8q|_h. 12e 11|9e 8 #7 9 5h'},
 B:{c:'1 7 6 5M',pad:'xw',bass:'1e 1 1 1 1 1 1 1',hay:'8e 8 8 7 8q 5|7e 7 7 5 7q 4|6e 6 6 5 6q 8|5h #7',noh:'_e 10q 10 9 8e|_e 9q 9 8 7e|_e 10q 10 12 10e|9h 12',dr:'k:x...x...x...x... s:....x..x....x.xx T:x.......x..x....'},B2:{as:'B',hay:'8e 8 10 8 8q 5|7e 7 9 7 7q 9|8e 8 10 8 6q 8|9h #7',noh:'_e 12q 12 10 12e|_e 11q 11 9 11e|_e 13q 12 10 13e|12h 9'},
 C:{c:'6 3 7 1 6 3 4 5s4',pad:'xw',bass:'1w',dr:'k:x..x............',noh:'10h. 8q|7w|9h. 7q|8w|_w|_w|_w|_w',hay:'_w|_q 5 3 5|_w|_q 5 4 3|6h 8|7h 5|6h 4|5w'}},f:'A B B2 C'},

saltwick_falls:{bpm:78,m:3,key:67,mode:'aeo',kit:'heart',drv:0.62,rev:.5,tr:{lead:['pno',0.742,{o:-1}],ctr:['acc',0.116,{o:-1,p:.35,r:.8}],arp:['pno',0.155,{o:-1,p:-.15}],bass:['cello',0.341],pad:['bow',0.049,{r:.6}],hay:['mbox',0.488,{p:-.1}]},
 d:{arp:'1e 2 3 4 3 2',bass:'1h.',pad:'xh.'},s:{A:{c:'1 1 4 1 6 4 5M 5M',pad:0,lead:'5q. 3e 5q|8q. 7e 5q|6q. 4e 6q|5h.|6q. 8e 10q|8q. 6e 4q|5q #7 9|9h.'},
 B:{c:'6 7 1 1 6 4 5s4 5M',lead:'10h 8q|9h 7q|8h 5q|5h _q|6q 8 10|11h 8q|9h.|#7h.',ctr:'6h.|7h.|8q 7 5|3h.|6h.|8h.|8h.|#7h.',dr:'k:x..o..'},C:{c:'1 5/7 6 4 4 4 1 1',arp:0,hay:'1q 5h|5e 4 2h|1q 6h|6e 5 _h|_h.|_h.|_h.|_h.',lead:'_h.|_h.|_h.|_h.|_h.|4h.|1h.|_h.',dr:'k:x..o..'}},f:'A B C'},

quilt:{bpm:116,m:4,key:56,mode:'ion',kit:'snow',drv:1.37,rev:.3,tr:{lead:['fid',0.6,{p:.12}],comp:['pizz',0.359,{p:-.25}],bass:['upr',0.635],ctr:['flu',0.149,{p:-.3}],hay:['ks',0.868,{p:-.15,o:1}],noh:['fid',0.595,{near:1,p:.2,o:0}],pad:['bow',0.074]},
 d:{bass:'1q 5 1 5',comp:'_e x _ x _ x _ x',dr:'k:x...x... c:..x...x. b:x.oox.oo'},s:{A:{c:'1 4 1 5 1 4 5 1',lead:'8e 8s 9 10e 8 12q 10|11e 11s 10 9e 11 8q 6|8e 8s 9 10e 8 12q 15|14e 12 9 11 12h|8e 8s 9 10e 8 12q 10|13e 13s 12 11e 13 8q 11|12e 11 9 7 9q 5|8h _q 5e 7'},A2:{as:'A',ctr:'10w|8|10|9|10|8|7h 9|10w'},
 B:{c:'6 3 4 1 6 3 2 5',lead:'10q. 8e 6q 8|7q. 8e 10h|11q. 10e 8q 6|5h. _q|13q. 12e 10q 8|12q. 10e 7h|9e 11 13 11 9q 6|7q 9 12h',pad:'xw'},C:{c:TC,hay:Hopen,noh:Nall,pad:'xw',comp:0,bass:'1h 5',dr:'b:x.o.x.o.'}},f:'A B A2 C'},

hollis:{bpm:186,m:5,key:53,mode:'aeo',kit:'big',drv:1.11,rev:.2,boss:1,up:2,cr:1,fill:'T:......xxxx',tr:{lead:['brs',0.699,{p:.1}],ctr:['acc',0.216,{p:-.25,lv:1}],bass:['pbs',0.232],comp:['acc',0.147,{l:.4,p:-.2}],hay:['brs',0.716,{p:-.1}],noh:['fid',0.591,{o:0,p:.25,lv:1}],arp:['p25',0.087,{p:.35,lv:2,o:1}],pad:['choir',0.09,{fx:'aah'}]},
 d:{bass:['1q. 1 1q 5',null,'1e 1 8 1 1 8 1 8 5 8'],comp:'_e x x _ x x _ x _ x',arp:'1e 2 3 4 3 2 3 2 4 3',dr:['k:x..x..x... s:......x.x. T:x..x......',null,'k:x.xx.xx.x. s:...X....X. h:xxxxxxxxxx T:x..x......']},
 s:{D:{c:'1 1 6 5M',arp:0},A:{c:'1 1 7 1 1 1 6 5M',lead:'5q. 5 8q 7|5q. 1 3h|4q. 4 9q 7|8q. 7 5h|5q. 5 8q 10|12q. 10 8h|10q. 8 6q 8|9q. #7 5h',ctr:'3h. 5h|3h. 1h|2h. 4h|5h. 3h|3h. 5h|8h. 5h|6h. 3h|#7h. 9h'},
 B:{c:'4 4 1 1 7 7 5M 5M',lead:'11q. 10 8q 6|8q. 11 13h|12q. 10 8q 10|12w _q|11q. 9 7q 9|11q. 14 11h|12q. 11 9q #7|12h. _h',ctr:'8h. 4h|6h. 8h|8h. 5h|10w _q|7h. 4h|9h. 9h|9h. 5h|9h. _h'},
 C:{key:56,mode:'ion',c:'1 5/7 6 4 1/3 4 5s4 5',pad:'xw ~q',comp:0,arp:0,bass:['1h. 5h',null,'1q. 1 1q 5'],dr:['k:x.....x...',null,'k:x..x..x... s:......X...'],hay:'1q. 5e 5h.|5e 4 3 2 2h.|1q. 6e 6h.|6e 5 4 3 1h.|3q. 8e 8h.|8e 7 6 5 6h.|5q. 4e 3q 2h|2w _q',noh:'_h. 10q 8|7h. 7q 9|10w 8q|8w 6q|5h. 8q 10|11h. 10q 8|9h. 8h|7w _q'}},f:'D A B C A'},

longseabed:{bpm:88,m:4,key:61,mode:'aeo',kit:'elec',drv:0.45,rev:.45,tr:{lead:['pwm',0.515,{p:.1}],arp:['p25',0.103,{p:-.3,l:.8}],bass:['sub',0.225],pad:['choir',0.065,{fx:'aah',r:.6}],hay:['pwm',0.618,{p:-.2}],noh:['bow',0.676,{p:.2}],hay2:['pwm',0.363,{p:-.25,near:1}],noh2:['bow',0.423,{p:.25,near:1}]},
 d:{arp:'1s 3 5 3 4 3 5 3 1 3 5 3 4 3 6 3',pad:'xw',bass:'1q. 1e 1h',dr:'k:x.....x.x....... c:............o...'},s:{A:{c:'1 6 3 7 1 6 4 5',lead:'5h. 3q|3h 1|5h. 7q|4q. 3e 2h|5h. 3q|8h 7q 6|6q. 5e 4h|5w'},B:{c:TC,hay:j(H.slice(0,4),R4),noh:j([R4],N.slice(4).join('|')),noh2:j(N.slice(0,4),R4),hay2:j([R4],H.slice(4,7).join('|'),'_w')},
 C:{c:'6 7 1 1/7 6 7 5s4 5M',lead:'10q 9 8 6|9h 7|8q 7 8 10|12w|13q 12 10 8|11h 9q 11|12w|12h #7',dr:'k:x...x...x...x... c:....x.......x... h:..x...x...x...x.'}},f:'A B C'},

loom:{bpm:140,m:5.5,key:57,mode:'aeo',kit:'loom',drv:0.97,rev:.3,tr:{lead:['org',0.303,{p:.1}],arp:['p25',0.114,{p:-.3,l:.7}],arp2:['wood',0.211,{p:.35}],bass:['pbs',0.199],voc:['choir',0.45,{fx:'aah',r:.6}],pad:['choir',0.089,{fx:'aah'}]},
 d:{arp:'1e 3 4 3 5 4 3 4 2 3 2',arp2:'_q. 5e 4 3 _q. 4e 3',bass:'1q. 1 5 1q',dr:'m:x..o..x..o. r:.oo.oo.oox. k:x..x..x..x.'},s:{A:{c:'1 1 6 6 4 4 5M 5M',lead:'8q. 7 5 3q|3q. 1 3 5q|6q. 8 10 8q|10q. 8 6 3q|11q. 10 8 6q|8q. 6 4 6q|#7q. 9 12 11q|9q. 11 #7 5q'},
 B:{c:'3 7 6 5M 3 7 4 5M',pad:'xw ~q.',lead:'12h. 10q. 12q|11h. 9q. 7q|10h. 8q. 6q|9h. #7q. 5q|12h. 10q. 14q|16h. 14q. 11q|13h. 11q. 8q|12h. #7q. 9q',dr:'m:x..o..x..o. s:...x.....x. k:x.xx..x.xx. h:xxxxxxxxxxx'},
 C:{c:'1 b2M 1 b2M 6 7 1 5M',arp:'1e 2 3 1 2 3 1 2 3 1 2',voc:'8h. ~h _e|b9h. ~h _e|10h. ~h _e|11h. ~h _e|13h. ~h _e|14h. ~h _e|15h. ~h _e|12h. ~h _e'}},f:'A B C'},

tenthnight:{bpm:160,m:4,key:58,mode:'aeo',kit:'storm',drv:0.88,rev:.24,boss:1,up:1,cr:1,fill:'T:........xxxxxxxx',tr:{lead:['saw',0.703,{p:.1}],ctr:['brs',0.299,{p:-.2}],voc:['choir',0.27,{fx:'aah',r:.5}],arp:['pwm',0.147,{p:-.35,l:.7,lv:1}],bass:['acid',0.403],pad:['choir',0.089,{fx:'aah'}],hay:['pwm',0.566,{p:-.2}],noh:['bow',0.691,{p:.2}],riff:['cello',0.229,{p:-.15,l:.7}]},
 d:{bass:['1e 1 1 1 1 1 8 7',null,'1s 1 1e 8s 1 1e 1s 1 1e 8s 5 8e'],pad:'xw',arp:'1s 2 3 4 5 4 3 2 1 2 3 4 5 4 3 2',dr:['k:x..x..x.x..x..x. s:....x.......x... T:x.......x..x....','k:x..x..x.x..x..x. s:....x..o....x..o h:x.x.x.x.x.x.x.x. T:x.......x..x....','k:x.x.x.x.x.x.x.x. s:....X..o.o..X.oo h:xxxxxxxxxxxxxxxx','k:xxx.xxx.xxx.xxx. s:....X..o.o..X.oo h:xxxxxxxxxxxxxxxx T:x..x..x.x..x..xx']},
 s:{I:{c:'1 1 6 5M',dr:'T:x..x..x.x..x..x. k:x.......x.......',riff:'1e 1 8 1 1 7 1 5|1e 1 8 1 1 7 1 5|1e 1 8 1 1 6 1 3|2e 2 5 2 2 #7 2 5',voc:'8w|10w|8w|#7w'},
 A:{c:'1 1 6 7 1 1 6 5M',lead:'8q. 8e 10q 8|8e 7 5 3 5h|13q. 12e 10q 8|11q. 9e 7h|8q. 8e 10q 12|15q 12 10h|13e 12 10 8 10q 13|12q. 9e #7h',ctr:'3h 5|3w|6h 8|7h 4|3h 5|8h 5|6h 8|9h 5'},
 B:{c:'4 1 4 1 b2M b2M 5M 5M',lead:'11q 11e 10 11q 13|12h 8|11q 11e 10 11q 15|12w|b9q. 11e 13q 11|13h b9|9q. #7e 5q 9|12w',voc:'8w|10|8|10|11|b9|9|#7',riff:'4e 6 8 6 4 6 8 6|3e 5 8 5 3 5 8 5|4e 6 8 6 4 6 8 6|3e 5 8 5 3 5 8 5|b2e 4 6 4 b2 4 6 4|b2e 4 6 4 b2 4 6 4|2e 5 #7 5 2 5 #7 5|2e 5 #7 5 9 #7 5 2'},
 D:{c:'6 7 1 1 6 7 3 5M',lead:'10T 8 6 8 10 13|11T 9 7 9 11 14|15h. 12q|10h. _q|10T 8 6 8 10 13|11T 9 7 9 11 14|17h 14q 12|#14h 12',ctr:'6w|7|8|5|6|9|7|5'},
 E:{key:61,mode:'ion',c:TC,hay:Hopen,voc:'10w|9|8|8|10|11|8h. 7q|8w'},F:{key:61,mode:'ion',c:TC,noh:j(N.slice(0,7),'10w'),riff:'1e 3 5 3 1 3 5 3|2e 5 7 5 2 5 7 5|3e 6 8 6 3 6 8 6|4e 6 8 6 4 6 8 6|3e 5 8 5 3 5 8 5|4e 6 8 6 4 6 8 6|5e 8 10 8 5 8 9 7|5e 8 10 8 5 8 10 8'},
 K:{c:TC,hay:Hopen,noh:Nall}},f:['I A B A B','A D B D','E F A D','K F E D']},

ending_letgo:{bpm:66,m:3,key:63,mode:'ion',kit:'brush',rev:.5,tr:{lead:['pno',0.845],arp:['pno',0.173,{o:-1,p:-.1}],noh:['cello',0.555,{p:.15,o:-1}],bass:['cello',0.399],pad:['bow',0.047,{r:.7}]},d:{arp:'1e 3 4 5 4 3',bass:'1h.'},
 s:{A:{c:'1 5/7 6m7 3 4 1/3 2m7 5s4*2,5',bass:0,lead:'5h 3q|4q 2h|3q. 2e 1q|0h.|1q 4 6|5h 3q|4q 3 2|1h 0q'},B:{c:C3,pad:'xh.',noh:N3},C:{c:'4 5/4 3m7 6 4m 4m 1 1',pad:'xh.',lead:'8q 6 8|9h 7q|5h 7q|8h 6q|8h b6q|4h.|5h.|_h.'}},f:'A B C'},

ending_holdon:{bpm:76,m:4,key:66,mode:'aeo',kit:'elec',drv:0.54,rev:.5,tr:{lead:['ep',0.576,{o:-1,p:.1}],hay:['ep',0.522,{o:-1,p:-.2}],noh:['oca',0.293,{o:-1,p:.2}],bass:['sub',0.182],pad:['org',0.025,{r:.6}],comp:['ep',0.099,{p:-.2}]},
 d:{pad:'xw',bass:'1h. 5q'},s:{A:{c:'6 7 1 1 6 7 3 3',comp:'_q x _ x',dr:'k:x.......x...o... c:........x.......',lead:'10h 8q 10|9h. 7q|8h 5|5w|10h 8q 10|11h. 9q|10w|7h _'},B:{c:TC,hay:Hall,noh:Nall,dr:'k:x.......',comp:'_h x'},C:{c:'6 7 1 1',bass:'1w',lead:'10h. 8q|9w|8w|_w'}},f:'A B C'},

ending_tenth:{bpm:104,m:4,key:62,mode:'ion',kit:'grand',drv:0.9,rev:.35,cr:1,tr:{hay:['pno',0.705,{p:-.2}],noh:['bow',0.643,{p:.2}],hay2:['brs',0.423,{p:-.15}],noh2:['oca',0.192,{p:.3}],arp:['ks',0.199,{p:.15}],bass:['pbs',0.193],pad:['choir',0.07,{fx:'aah',r:.5}],ctr:['cello',0.215,{o:-1,p:-.1}]},
 d:{arp:'1e 3 4 5 6 5 4 3',pad:'xw',bass:'1h 5'},s:{A:{c:TC,hay:Hopen,pad:0,cr:0},B:{c:TC,noh:Nall,cr:0,dr:'k:x...x... b:x.o.x.o.'},C:{key:64,c:TC,hay:Hall,noh:Nall,hay2:Hall,noh2:Nall,ctr:'3w|2|3|6|5|4|5|5',bass:'1q. 1e 5q 8',arp:'1s 2 3 4 5 4 3 2 1 2 3 4 5 4 3 2',dr:'k:x.....x.x....... s:....x.......x..o h:x.x.x.x.x.x.x.x.'},
 D:{key:64,c:'4 5 1 1',hay:'8q. 13e 13h|12e 11 9 7 9h|8w|_w',noh:'6h 11|9h 7|10w|_w'}},f:'A B C D'},

credits:{bpm:144,m:4,key:60,mode:'ion',kit:'chip',drv:1.04,rev:.18,cr:1,fill:'s:........x.x.xxxx',tr:{lead:['p25',0.357,{p:.1}],ctr:['sqr',0.195,{p:-.3}],arp:['p25',0.112,{p:.35,l:.6}],bass:['tri',0.224],comp:['ks',0.184,{p:-.2}],hay:['p25',0.381,{p:-.15}],noh:['pwm',0.532,{p:.2}],pad:['bow',0.072]},
 d:{bass:'1e 8 1 8 1 8 5 8',comp:'xq. xe _q x',arp:'1s 2 3 4 1 2 3 4 1 2 3 4 1 2 3 4',dr:'k:x...x...x...x... s:....x.......x... h:..x...x...x...x.'},
 s:{A:{c:'1 5 6 4 1 5 4 5',lead:'5e 8 _ 8 9 10q 9e|7q. 5e 7q 9|8e 8 _ 10 9 8q 6e|6q. 5e 4q 6|5e 8 _ 8 9 10q 12e|11e 9 _ 7 9q 12|13q. 12e 11q 8|9q 7 5h'},A2:{as:'A',ctr:'3h 5|2h 5|3h 6|4h 6|5h 3|4h 2|6h 4|2h 2'},B:{c:'4 1 5 6 4 1 5 1',lead:'8q 6e 8 11q 8|10q. 9e 8h|9q 7e 9 12q 9|10h. _q|13q 11e 13 11q 8|12q. 10e 8h|9q 8e 7 9q 11|8h. _q',ctr:'4h 6|5w|7h 5|8w|6h 8|5w|7h 7|3w'},
 C:{c:TC,hay:Hopen,noh:Nall},D:{c:'b6M b7M 1 1 b6M b7M 5s4 5',arp:0,pad:'xw',bass:'1q. 1e 1h',dr:'k:x.........x..... s:........x.......',lead:'8q. b10e 8h|9q. 11e 9h|10q. 12e 10h|8h. _q|8q. b10e b13h|11q. 9e 11h|12w|12h 11q 9'}},f:'A A2 B C D A2'},

battle1:{bpm:164,m:4,key:57,mode:'aeo',kit:'rock',drv:1.05,rev:.14,cr:1,fill:'s:........xx.xx.xx',tr:{lead:['p25',0.359,{p:.1}],ctr:['saw',0.365,{p:-.3}],arp:['tri',0.106,{p:.3,l:.7,o:1}],bass:['pbs',0.232],comp:['gtr',0.065,{o:-1,fx:'dist',l:.5,p:-.25}]},
 d:{bass:'1e 1 8 1 1 8 1 a',comp:'xq. xe _ x _q',dr:'k:x..x..x.x..x.... s:....X.......X..o h:x.x.x.x.x.x.x.x.'},
 s:{A:{c:'1 1 6 7 1 1 6 7',lead:'8e 8 10 8 7 8q 5e|_e 5 7 8 10q 9e 8|10e 10 8 10 13 10q 8e|9e 9 7 9 11q. _e|8e 8 10 8 7 8q 12e|_e 12 10 8 10q 9e 8|13e 12 10 8 10q 6|11e 9 7 9 11q 14'},A2:{as:'A',ctr:'3h 5|3w|6h 8|7h 4|3h 5|5w|6h 3|4h 2'},
 B:{c:'4 1 5 1 4 1 6 5M',arp:'1s 2 3 4 3 2 1 2 3 4 3 2 1 2 3 4',lead:'11q. 10e 8q 6|8q. 7e 5h|7q. 9e 12q 9|10h. _q|11q. 10e 8q 11|12q. 10e 8h|13q 12e 10 8q 6|#7h 9q 12'},
 C:{c:'6 7 1 3 6 7 5M 5M',arp:'5s 4 3 2 5 4 3 2 5 4 3 2 5 4 3 2',lead:'8h 10|9h 11|12w|10h. 7q|13h 10|11h 14|12w|_w',dr:'k:x...x...x...x... s:............X... T:..x..x..x..x..x.'}},f:'A B A2 C B'},

battle2:{bpm:188,m:4,key:52,mode:'aeo',kit:'break',drv:1.16,rev:.18,cr:1,fill:'s:x..x..x.x.x.xxxx',tr:{lead:['saw',0.743,{p:.08}],riff:['sqr',0.191,{o:0,p:-.15}],ctr:['bow',0.32,{p:-.3}],arp:['ks',0.171,{p:.35,o:1}],bass:['acid',0.432],pad:['org',0.035]},
 d:{bass:'1q. 1 8q',dr:'k:x.x.......xx.... s:....X..o.o..X..o h:x.xxx.x.x.x.x.xx',arp:'1e 3 5 2 4 3 5 4'},s:{A:{c:'1 3 4M 6 1 3 4M 5',pad:'xw',lead:'5h. 3q|7h 5|#6h. 8q|10h 8q 6|12h. 10q|14h 12|#13h. 11q|9h 12'},A2:{as:'A',ctr:'8h 10|10w|8h #6|8w|8h 10|7w|8w|7w'},
 B:{c:'1 1 b2M b2M 1 1 4 5M',arp:0,bass:'1e 1 _ 1 1 _ 8 5',riff:'8s 8 _e 8s 8 10e 9 8 7 8|5e 7 8 _ _h|b9s b9 _e b9s b9 11e 13 11 b9 6|b9e 11 13 _ _h|8s 8 _e 8s 8 10e 9 8 7 8|5e 7 8 10 12h|11e 10 8 6 8q 11|12e 9 #7 9 12h'},
 C:{c:'6 7 1 1 6 7 1 5M',pad:'xw',lead:'10q. 8e 13q 12|11q. 9e 14q 11|12w|10q 9 8 7|10q. 8e 13q 12|11q. 9e 14h|15w|12h #14'}},f:'A B A2 B C'},

memory:{bpm:92,m:3,key:57,mode:'ion',kit:'brush',rev:.6,tr:{lead:['pno',0.686,{p:.05}],arp:['ks',0.216,{p:-.25}],bass:['sub',0.193],pad:['choir',0.051,{fx:'aah',r:.8}],hay:['flu',0.308,{p:-.2}],noh:['fid',0.568,{p:.2}]},
 d:{arp:'1e 2 3 4 3 2',bass:'1h.',pad:'xh.'},s:{A:{c:'1 3m7 4M7 4m 1 3m7 4 5',lead:'5q 3e 5q.|7q 5e 7q.|6e 7 8 6q.|b6q. 4|5q 3e 5 8 9|10q 9e 7q.|8e 6 4 8q.|9q 8e 7q.'},
 B:{c:'6 3 4 1/3 2m7 5 1 1',lead:'8q. 10q 9e|7q. 5|6q 8e 11q 8e|10q. 8|9q 8e 6q 4e|7q 9e 5q.|8h.|_h.'},Am:{c:'1 3 4 4 1 3 4 5',lead:'5q 3e 5q.|7q 5e 7q.|6e 7 8 6q.|6q. 4|5q 3e 5 8 9|10q 9e 7q.|8e 6 4 8q.|9q 8e 7q.'},
 C:{c:TC6,hay:H6,noh:0},D:{c:TC6,noh:N6,hay:0},T:{c:'4 5 1 1',lead:'6q 8e 11q.|9q 7e 5q.|8h.|_h.'}},f:'A B C T',
 // one setting per memory, newest first: key shift, tempo, lead sound, form, mode
 vary:[{},{key:54,bpm:84,lead:'cello',vol:0.475,f:'Am B D T',mode:'aeo'},{key:60,bpm:112,lead:'mbox',vol:0.428,f:'A C B T',dr:'b:o.oo.o'},{key:58,bpm:112,lead:'clar',vol:0.249,f:'A B D T',dr:'k:x..... h:..x..x'},{key:52,bpm:80,lead:'bow',vol:0.655,f:'Am D B T',mode:'aeo'},{key:63,bpm:100,lead:'ep',vol:0.411,f:'A D B T'},{key:55,bpm:108,lead:'fid',vol:0.541,f:'B A C T',dr:'c:...o.. b:o.oo.o'},{key:59,bpm:88,lead:'oca',vol:0.306,f:'Am C D T',mode:'dor'},{key:61,bpm:96,lead:'pwm',vol:0.526,f:'Am B C T',mode:'aeo'},{key:64,bpm:104,lead:'ks',vol:0.881,f:'C A D T',dr:'k:x..... b:o.oo.o'}]},

shop:{bpm:122,m:4,key:61,mode:'ion',kit:'bossa',drv:0.62,rev:.18,tr:{lead:['ep',0.503,{p:.1,o:-1}],comp:['ks',0.17,{p:-.3,l:.6}],bass:['upr',0.606],ctr:['flu',0.163,{p:.3,o:-1}]},d:{bass:'1q. 5e 5q. 1e',comp:'xe _ x _ _ x _ x',dr:'r:x..x..x...x..x.. k:x..xx..xx..xx..x b:oooooooooooooooo'},
 s:{A:{c:'1M7 1M7 2m7 57 1M7 67 2m7 57',lead:'5q. 3e 3q 5|7q. 5e 3h|4q. 6e 8q 6|7q. 4e 2h|3q. 5e 7q 9|#8q. 10e 6h|6q. 4e 8q 6|5h _e 7 5 4'},A2:{as:'A',ctr:'7w|5|6|4|7|5|8|7'},B:{c:'4M7 4m6 3m7 67 2m7 57 1M7 1M7',lead:'10q. 8e 6q 8|b6q. 8e 9h|7q. 9e 7q 5|6q. #8e 10h|9q. 8e 6q 4|7q. 6e 4q 2|3w|_w',ctr:'_w|_w|_w|_w|_w|_w|_e 5 7 9q 7e 5q|3w'},
 C:{c:'2m7 57 3m7 67 2m7 57',lead:'_e 6 8 9q 8e 6q|_e 5 7 9q 7e 4q|_e 5 7 9q 7e 5q|_e 6 #8 10q #8e 6q|_e 4 6 8q 9e 11q|9q. 7e 5h'}},f:'A B C A2'},

campfire:{bpm:72,m:4,key:64,mode:'ion',kit:'brush',rev:.3,tr:{lead:['ks',1.044,{p:.1}],arp:['ks',0.323,{o:-1,p:-.15}],bass:['upr',0.739],hay:['oca',0.322,{o:-1,p:-.2}],noh:['flu',0.324,{o:-1,near:1,p:.2}],pad:['cello',0.052]},d:{arp:'1e 3 5 4 3 5 4 3',bass:'1h 5'},
 s:{A:{c:'1a9 4M7 1/3 5s4,5 6m7 4 1/5 5',lead:'_q 5e 6 8q 5|6h. 5e 3|_q 5e 6 8q 10|9h 7|_q 10e 9 8q 6|6h. 8e 6|5q. 3e 1h|2h _'},B:{c:TC,hay:Hopen,noh:Nall,pad:'xw'}},f:'A B'},

gameover:{bpm:62,m:4,key:63,mode:'aeo',kit:'heart',drv:0.56,rev:.6,tr:{lead:['pno',0.821,{o:-1}],pad:['choir',0.058,{fx:'aah',r:.7}],bass:['cello',0.326],arp:['mbox',0.117,{r:.6}]},d:{pad:'xw',bass:'1w'},
 s:{A:{c:'1 6 3 7 4 1 6 5s4',dr:'k:x.o.............',lead:'5h 3|3h. 1q|5h 7|4h. 2q|6h 4|5h 3q 1|3h 1|2w'},B:{c:'6 7 1M 1M',arp:'1q 2 3 2',lead:'8h 10|9h 11|#10w|~w'}},f:'A B'}
}})();

/* ---------- score to events. Pure, so tests can check the harmony without sound ---------- */
const SCORE=(()=>{const DUR={w:4,h:2,q:1,e:.5,s:.25,t:1/3,T:2/3},MODE={ion:[0,2,4,5,7,9,11],dor:[0,2,3,5,7,9,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],aeo:[0,2,3,5,7,8,10],phd:[0,1,4,5,7,8,10]},mod=(a,n)=>((a%n)+n)%n;
const QUAL={M:[0,4,7],m:[0,3,7],7:[0,4,7,10],M7:[0,4,7,11],m7:[0,3,7,10],s4:[0,5,7],s2:[0,2,7],d:[0,3,6],d7:[0,3,6,9],6:[0,4,7,9],m6:[0,3,7,9],a9:[0,4,7,14]};
const semi=(sc,s)=>{const[,a,d]=/^([b#]?)(-?\d+)$/.exec(s),i=+d-1;return sc[mod(i,7)]+12*Math.floor(i/7)+(a==='#'?1:a==='b'?-1:0)};
const chord=(sc,s)=>{const m=/^([b#]?\d)(\w*)(?:\/(\d))?$/.exec(s);if(!m)throw Error('chord '+s);const r=semi(sc,m[1]),d=+m[1].slice(-1);if(m[2]&&!QUAL[m[2]])throw Error('quality '+s);return{r,n:m[2]?QUAL[m[2]]:[0,semi(sc,''+(d+2))-r,semi(sc,''+(d+4))-r],b:m[3]?semi(sc,m[3]):r}};
const notes=(str,m,at)=>{let d=1,last=null;return str.split('|').map((bar,i)=>{let b=0;const out=[];for(const k of bar.trim().split(/\s+/)){const q=/^(~|_|x|a|[b#]?-?\d+)([whqestT]?)(\.?)$/.exec(k);if(!q)throw Error(at+' bad note '+k);if(q[2])d=DUR[q[2]]*(q[3]?1.5:1);if(q[1]==='~')last.d+=d;else if(q[1]!=='_')out.push(last={b,d,x:q[1]});b+=d}if(Math.abs(b-m)>.001)throw Error(`${at} bar ${i+1} has ${b} beats, not ${m}: ${bar}`);return out})};
const near=(pc,lo)=>lo+mod(pc-lo,12);
function section(so,name){const raw=so.s[name];if(!raw)throw Error('no section '+name);const se={...so.d,...(raw.as?so.s[raw.as]:0),...raw},sc=MODE[se.mode||so.mode],key=se.key||so.key,m=so.m;
 const cs=se.c.split(' ').map(t=>{const p=t.split(',').map(x=>x.split('*')),tot=p.reduce((a,x)=>a+(+x[1]||1),0);let b=0;return p.map(x=>{const c={...chord(sc,x[0]),at:b};b+=(+x[1]||1)/tot*m;c.end=b;return c})}),n=cs.length,bars=cs.map(c=>({c,ev:[]}));
 for(const t of Object.keys(so.tr).concat('dr')){if(!se[t])continue;const alts=Array.isArray(se[t])?se[t]:[se[t]],D=so.tr[t],o=D&&D[2]||{};alts.forEach((str,L)=>{if(!str)return;let hi=L+1;while(hi<alts.length&&!alts[hi])hi++;const lo=Math.max(L,o.lv||0);hi=hi>=alts.length?9:hi-1;const at=name+'.'+t;
  if(t==='dr'){for(const part of str.split(' ')){const[v,p]=part.split(':'),pb=p.split('|');for(let i=0;i<n;i++)[...pb[i%pb.length]].forEach((ch,k,a)=>{if(ch!=='.')bars[i].ev.push({t,k:v,b:k/a.length*m,d:.2,v:ch==='X'?1:ch==='x'?.78:.4,lo,hi})})}return}
  const kind=/^bass/.test(t)?'b':/^arp/.test(t)?'a':/^(comp|pad)/.test(t)?'c':'m',pat=notes(str,m,at);if(kind==='m'&&pat.length!==n)throw Error(`${at} has ${pat.length} bars, chords have ${n}`);
  for(let i=0;i<n;i++)for(const q of pat[i%pat.length]){let ns,d=q.d;const c=cs[i].find(c=>q.b<c.end-.001),base=key%12;
   if(kind==='m')ns=[key+semi(sc,q.x)];
   else if(kind==='c'){ns=c.n.map(k=>near(base+c.r+k,o.lo||53)).sort((a,b)=>a-b);if(cs[i].length>1&&d>1.5){for(const z of cs[i])if(z.end>q.b&&z!==c)bars[i].ev.push({t,b:z.at,d:Math.min(z.end,q.b+d)-z.at,n:z.n.map(k=>near(base+z.r+k,o.lo||53)),v:.7,lo,hi});d=Math.min(d,c.end-q.b)}}
   else if(kind==='a'){const r=near(base+c.r,o.lo||50),k=+q.x-1;ns=[r+c.n[k%c.n.length]+12*Math.floor(k/c.n.length)]}
   else{const r=near(base+c.b,31),pick=(a,z,f)=>{const k=c.n.find(k=>k%12>=a&&k%12<=z);return r+mod((k===undefined?f:k)+c.r-c.b,12)};if(q.x==='1')ns=[r];else if(q.x==='8')ns=[r+12];else if(q.x==='a'){const T=near(base+cs[(i+1)%n][0].b,31);ns=[T-(sc.includes(mod(T-2-key,12))?2:1)]}else ns=[q.x==='3'?pick(3,4,4):q.x==='5'?pick(6,8,7):pick(9,11,10)]}
   if(o.o)ns=ns.map(x=>x+12*o.o);if(cs[i].length>1&&kind==='b')d=Math.min(d,c.end-q.b);const on=Math.abs(q.b-Math.round(q.b))<.01;bars[i].ev.push({t,q,b:q.b,d,n:ns,v:q.b<.01?1:on?.9:.8,lo,hi})}
  });}
 // ties are only complete once the whole line has been read
 for(const b of bars)for(const e of b.ev)if(e.q){if(!/^(comp|pad|bass)/.test(e.t))e.d=e.q.d;delete e.q}
 if(so.fill)for(const part of so.fill.split(' ')){const[v,p]=part.split(':');if(se.dr)[...p].forEach((ch,k,a)=>{if(ch!=='.')bars[n-1].ev.push({t:'dr',k:v,b:k/a.length*m,d:.2,v:.7,lo:0,hi:9})})}
 if(so.cr&&se.cr!==0)bars[0].ev.push({t:'dr',k:'y',b:0,d:.2,v:.7,lo:0,hi:9});bars[0].first=name;return bars}
const cache={};
// score(id,n) = {song,m,bpm,forms:[[bar...]]}; n picks which memory
return(id,n=0)=>{const ck=id+(id==='memory'?n:'');if(cache[ck])return cache[ck];let so=SONGS[id];if(!so)return null;if(so.vary){const v=so.vary[n]||{};so={...so,...v,tr:{...so.tr,lead:[v.lead||so.tr.lead[0],v.vol||so.tr.lead[1],so.tr.lead[2]]},d:{...so.d,...(v.dr?{dr:v.dr}:0)}}}
 const S={},f=[].concat(so.f).map(f=>f.split(' ').flatMap(k=>S[k]||(S[k]=section(so,k))));return cache[ck]={id,so,m:so.m,bpm:so.bpm,forms:f}}})();
