const fs=require('fs');
let js=['art-world','art-chars','audio','story',...(fs.existsSync(__dirname+'/src/side.js')?['side']:[]),'life','maps','battle',...(fs.existsSync(__dirname+'/src/net.js')?['net']:[]),'engine'].map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
js=js.replace('__VER__',()=>require('crypto').createHash('sha1').update(js).digest('hex').slice(0,10)); // co-op needs identical builds
if(/<\/script/i.test(js))throw Error('module contains a closing script tag');
new (require('vm').Script)(js); // throws on a syntax error before anything is written
fs.writeFileSync(__dirname+'/emberfall-8bit.html',fs.readFileSync(__dirname+'/src/shell.html','utf8').replace('/*__GAME__*/',()=>js));
console.log('built');
