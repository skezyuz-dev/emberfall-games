// boot: fit the canvas to the window; ?area=id&at=spawn&ch=n jumps straight in for testing
{const c=document.getElementById('c'),fit=()=>{const s=Math.min(innerWidth/W,innerHeight/H),k=s>=2?floor(s*devicePixelRatio)/devicePixelRatio:s;c.style.width=W*k+'px';c.style.height=H*k+'px'};addEventListener('resize',fit);fit();
const q=new URLSearchParams(location.hash.slice(1));if(q.get('area')){G.test=1;G.mode='play';if(q.get('p2'))G.players=2;(q.get('flags')||'').split(',').filter(Boolean).forEach(f=>G.save.flags[f]=1);openArea(q.get('area'),q.get('at')||'start')}else if(!MENU.items&&Object.keys(AREAS).length&&typeof UI==='undefined')newGame();
window.GAME={G,AREAS,FOES,FILMS,PAD,BOT,S,step,draw,openArea,spawnFoe,newGame,loadGame,foes,run};start(c)}
