// node src/test-balance.js [trials] [boss] [HP scale] [co-op HP scale]
const read=f=>require('fs').readFileSync(require('path').join(__dirname,f),'utf8');
const STORY=new Function(read('story.js')+'\n'+read('side.js')+';return STORY')();
let seed=7;
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const {K,rate}=require('./sim')(STORY,rnd,read);
K.stagmaw=K.cinderwyrm;
const N=Number(process.argv[2]||200);
for(const [id,k]of Object.entries(K)){
  if(process.argv[3]&&process.argv[3]!=='all'&&id!==process.argv[3])continue;
  const f=STORY.foes[id],hp=f.hp;
  for(const pair of [false,true]){
    seed=pair?131:237;
    f.hp=Math.round(hp*Number(process.argv[pair?5:4]||1));
    const result=['average','skilled'].map(who=>Math.round(100*rate([id],k,who,N,{pair}).win));
    console.log(id,pair?'pair':'solo',f.hp,...result);
  }
  f.hp=hp;
}
