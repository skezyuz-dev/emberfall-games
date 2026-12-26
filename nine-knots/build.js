// node build.js --upto N out.html : a preview that ends after chapter N
// node build.js [--strict] : joins everything into nine-knots.html (one file, no internet needed except online play)
// A file that does not parse is left out with a warning, so one half-written chapter never blocks the others; --strict fails instead (use for release).
const fs=require('fs'),strict=process.argv.includes('--strict');
const up=process.argv.indexOf('--upto'),N=up<0?99:+process.argv[up+1],out=up<0?process.env.HTML||'nine-knots.html':process.argv[up+2],late=f=>{const m=/(?:ch|films)(\d)/.exec(f);return m&&+m[1]>N};
const bad=[],list=fs.readFileSync('src/ORDER.txt','utf8').split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&s[0]!=='#'&&!late(s)).filter(f=>{
 if(!fs.existsSync(f)){if(strict)bad.push(f+': missing');return false}
 try{new Function(fs.readFileSync(f,'utf8'));return true}catch(e){bad.push(f+': '+e.message);return false}});if(up>=0)list.splice(list.indexOf('src/boot.js'),0,'src/preview_end.js');
// two chapters setting the same story flag: the second one's scene would never play
const own={};for(const f of list){const c=(/src\/(ch\d)/.exec(f)||[])[1];if(c)for(const m of fs.readFileSync(f,'utf8').matchAll(/\b(?:once|flag)\('(\w+)'/g))if((own[m[1]]=own[m[1]]||c)!==c)bad.push(`flag ${m[1]} is set by ${own[m[1]]} and ${c}`)}
if(bad.length)console.error((strict?'BUILD FAILED':'WARNING, LEFT OUT')+'\n '+bad.join('\n '));
if(bad.length&&strict)process.exit(1);
// story text is written with working names; the players' own go in when it is shown (named() in lib.js)
const names=(f,s)=>/src\/(ch|films|side|boss|orchard|help_)/.test(f)?s.replace(/Rowan/g,'\uE001').replace(/Wren/g,'\uE002').replace(/ROWAN/g,'\uE003').replace(/WREN/g,'\uE004'):s;
const js=list.map(f=>`// ===== ${f}\n`+names(f,fs.readFileSync(f,'utf8')).replace(/<\/script/gi,'<\\/script')).join('\n');
try{new Function(js)}catch(e){console.error('BUILD FAILED, two files clash:',e.message);process.exit(1)}
fs.writeFileSync(out,fs.readFileSync('src/shell.html','utf8').replace('/*GAME*/',()=>js));console.log('built',list.length,'files',Math.round(js.length/1024)+'KB');
