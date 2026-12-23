(function(root,factory){const e=factory();if(typeof module==='object'&&module.exports)module.exports=e;else root.AquaEngine=e})(globalThis,function(){
'use strict';
const W=8,H=9,N=W*H,MODES={rescue:'구조 미션',crystal:'크리스탈',blast:'연쇄 폭발',endless:'무한 도전',zen:'힐링'},DIFF={easy:'초보',normal:'중수',hard:'고수'},COLORS=['아쿠아','루비','앰버','자수정','에메랄드','사파이어'];
const SPECIAL={rocket:'레이저',bomb:'폭탄',prism:'프리즘',vortex:'소용돌이'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),index=(x,y)=>y*W+x;
function hash(s){let h=2166136261;for(let c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0||1}
function random(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function ri(s,n){return Math.floor(random(s)*n)}
function adj(i){let x=i%W,y=i/W|0,a=[];if(x)a.push(i-1);if(x<W-1)a.push(i+1);if(y)a.push(i-W);if(y<H-1)a.push(i+W);return a}
const gem=c=>({kind:'gem',c}), special=(kind,c)=>({kind,c}),isSpecial=t=>t&&Object.hasOwn(SPECIAL,t.kind),isGem=t=>t?.kind==='gem', obstacle=t=>t&&(t.kind==='stone'||t.kind==='seal');
function cluster(s,i){if(!isGem(s.board[i]))return [];let c=s.board[i].c,seen=new Set([i]),q=[i];for(let n=0;n<q.length;n++)for(let j of adj(q[n]))if(!seen.has(j)&&isGem(s.board[j])&&s.board[j].c===c){seen.add(j);q.push(j)}return q}
function choices(s){let seen=new Set,a=[];for(let i=0;i<N;i++){if(isSpecial(s.board[i]))a.push({i,n:8});else if(isGem(s.board[i])&&!seen.has(i)){let g=cluster(s,i);g.forEach(j=>seen.add(j));if(g.length>=2)a.push({i,n:g.length})}}return a.sort((a,b)=>b.n-a.n)}
function ensure(s){if(choices(s).length)return false;let ids=s.board.flatMap((t,i)=>isGem(t)?[i]:[]);for(let i of ids){let j=adj(i).find(j=>isGem(s.board[j]));if(j!==undefined){s.board[j].c=s.board[i].c;return true}}if(ids.length){s.board[ids[0]]=special('bomb',s.board[ids[0]].c);return true}let i=s.board.findIndex(obstacle);if(i>=0){let j=adj(i)[0];s.board[j]=special('bomb',0);return true}return false}
function refill(s){let falls=[];for(let x=0;x<W;x++){let dest=H-1;for(let y=H-1;y>=-1;y--){if(y===-1||obstacle(s.board[index(x,y)])){while(dest>y){let t=gem(ri(s,s.colors));s.board[index(x,dest)]=t;falls.push({i:index(x,dest),distance:dest-y});dest--}dest=y-1;continue}let i=index(x,y),t=s.board[i];if(t){let j=index(x,dest);s.board[j]=t;if(j!==i){s.board[i]=null;falls.push({i:j,distance:dest-y})}dest--}}}return falls}
function newGame(mode='rescue',difficulty='easy',stage=1,seed=Date.now(),daily=''){
if(!Object.hasOwn(MODES,mode)||!Object.hasOwn(DIFF,difficulty))throw Error('invalid mode');
stage=clamp(Math.floor(stage)||1,1,999999);let d=['easy','normal','hard'].indexOf(difficulty),tier=Math.min(8,Math.floor((stage-1)/4)),colors=4+(d>=1?1:0)+(d===2?1:0);
let s={schema:1,mode,difficulty,stage,daily,seed:hash(seed),rng:hash(seed),colors,board:[],moves:mode==='zen'?null:Math.max(19,36-d*5-Math.min(5,tier)),maxMoves:0,score:0,removed:0,combo:0,maxCombo:0,cleared:0,gates:0,stones:0,blasts:0,turn:0,tools:{hammer:1,shuffle:1,storm:0},shield:mode!=='zen'&&d===0?1:0,charge:0,status:'playing',objective:{},awarded:false};
s.maxMoves=s.moves;for(let i=0;i<N;i++){let neighbours=[i%W?i-1:-1,i>=W?i-W:-1].filter(j=>j>=0);let pick=neighbours.length&&random(s)<.32? s.board[neighbours[ri(s,neighbours.length)]].c:ri(s,colors);s.board.push(gem(pick))}
let gateN=mode==='rescue'?Math.min(4,2+Math.floor(tier/3)):mode==='endless'?2:mode==='zen'?2:0;
let gatePos=[index(1,3),index(6,5),index(3,7),index(5,2)]; if(gateN&&stage%2===0)gatePos=gatePos.map(i=>index(W-1-i%W,i/W|0));
for(let j=0;j<gateN;j++)s.board[gatePos[j]]={kind:'seal',hp:1+(d>=1?1:0)+(d===2&&tier>=3?1:0),gate:j};
let rockN=mode==='crystal'?5+tier:mode==='blast'?2+tier:mode==='zen'?3:4+tier;
let bag=Array.from({length:N},(_,i)=>i).filter(i=>i>=W*2&&i<W*8&&isGem(s.board[i]));
for(let n=0;n<rockN&&bag.length;n++){let i=bag.splice(ri(s,bag.length),1)[0];s.board[i]={kind:'stone',hp:1+(d===2?1:0)+(d===2&&tier>=4&&n%3===0?1:0)}}
s.objective={gates:gateN,stones:mode==='crystal'?rockN:0,removed:mode==='rescue'?18+tier*3:mode==='crystal'?40+tier*5:mode==='blast'?45+tier*4:mode==='endless'?35+tier*4:55+tier*2,blasts:mode==='blast'?3+Math.floor(tier/3):0};
if(mode==='blast'){s.board[0]=special('rocket',0);s.board[W-1]=special('bomb',1)}
ensure(s);return s}
function goals(s){return [{id:'gates',name:'수문 해제',val:s.gates,max:s.objective.gates},{id:'stones',name:'암석 제거',val:s.stones,max:s.objective.stones},{id:'removed',name:'크리스탈',val:s.removed,max:s.objective.removed},{id:'blasts',name:'특수 발동',val:s.blasts,max:s.objective.blasts}].filter(g=>g.max>0)}
function stars(s){return s.status!=='won'?0:s.moves===null?3:s.moves>=Math.ceil(s.maxMoves*.35)?3:s.moves>=Math.ceil(s.maxMoves*.15)?2:1}
function area(s,i,t){let x=i%W,y=i/W|0,a=[];for(let j=0;j<N;j++){let dx=Math.abs(j%W-x),dy=Math.abs((j/W|0)-y);if(t.kind==='rocket'?(dx===0||dy===0):t.kind==='bomb'?(dx<=1&&dy<=1):t.kind==='prism'?(s.board[j]?.c===t.c):t.kind==='vortex'?(dx+dy<=3):false)a.push(j)}return a}
function move(s,i,tool=''){
if(s.status!=='playing'||!Number.isInteger(i)||i<0||i>=N)return {ok:false,why:'no'};
let t=s.board[i],g=isGem(t)?cluster(s,i):[],hit=new Set,hard=new Set,activated=new Set,created=null,removed=[],opened=[],broken=[],combo=0;
if(tool==='storm'){if(s.tools.storm<=0)return {ok:false,why:'tool'};s.tools.storm--;for(let j=0;j<N;j++)if(Math.abs(j%W-i%W)+Math.abs((j/W|0)-(i/W|0))<=2)hit.add(j)}
else if(tool==='hammer'){if(s.tools.hammer<=0)return {ok:false,why:'tool'};s.tools.hammer--;hit.add(i)}
else if(isSpecial(t))hit.add(i);
else if(g.length>=2){g.forEach(j=>hit.add(j));let kind=g.length>=12?'vortex':g.length>=9?'prism':g.length>=7?'bomb':g.length>=5?'rocket':null;if(kind)created=special(kind,t.c)}
else return {ok:false,why:obstacle(t)?'obstacle':'single'};
let queue=[...hit];for(let k=0;k<queue.length;k++){let j=queue[k],a=s.board[j];if(isSpecial(a)&&!activated.has(j)){activated.add(j);for(let v of area(s,j,a))if(!hit.has(v)){hit.add(v);queue.push(v)}}}
for(let j of hit){if(obstacle(s.board[j]))hard.add(j);else for(let v of adj(j))if(obstacle(s.board[v]))hard.add(v)}
for(let j of hit){let a=s.board[j];if(!a||obstacle(a))continue;removed.push({i:j,c:a.c,kind:a.kind});s.board[j]=null;s.removed++;combo++}
for(let j of hard){let a=s.board[j];if(!obstacle(a))continue;a.hp--;if(a.hp===0){if(a.kind==='seal'){s.gates++;opened.push(a.gate)}else{s.stones++;broken.push(j)}s.board[j]=null;combo++}}
if(created)s.board[i]=created;
s.turn++;s.blasts+=activated.size;s.combo=combo;s.maxCombo=Math.max(combo,s.maxCombo);s.score+=combo*12+combo*combo*2+activated.size*100+opened.length*350+broken.length*60;s.charge+=combo+activated.size*3;while(s.charge>=45){s.charge-=45;s.tools.hammer=Math.min(5,s.tools.hammer+1);s.tools.storm=Math.min(3,s.tools.storm+1);if(s.turn%2===0)s.tools.shuffle=Math.min(5,s.tools.shuffle+1)}
if(s.moves!==null&&!tool)s.moves--;let falls=refill(s),shuffled=ensure(s);
let shielded=false;if(goals(s).every(g=>g.val>=g.max))s.status='won';else if(s.moves!==null&&s.moves<=0){if(s.shield>0){s.shield--;s.moves=3;shielded=true}else s.status='lost'}
return {ok:true,shielded,removed,opened,broken,falls,shuffled,created:created?.kind||'',activated:activated.size,combo}}
function shuffle(s){if(s.status!=='playing'||(s.tools.shuffle<=0&&s.mode!=='zen'))return false;if(s.mode!=='zen')s.tools.shuffle--;let ids=s.board.flatMap((t,i)=>isGem(t)?[i]:[]);let colors=ids.map(i=>s.board[i].c);for(let i=colors.length-1;i>0;i--){let j=ri(s,i+1);[colors[i],colors[j]]=[colors[j],colors[i]]}ids.forEach((i,n)=>s.board[i].c=colors[n]);ensure(s);return true}
function dateKey(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function valid(s){return !!(s&&s.schema===1&&Object.hasOwn(MODES,s.mode)&&Object.hasOwn(DIFF,s.difficulty)&&Number.isSafeInteger(s.stage)&&s.stage>0&&s.stage<=999999&&Array.isArray(s.board)&&s.board.length===N&&Number.isInteger(s.colors)&&s.colors>=4&&s.colors<=6&&s.board.every(t=>t&&(obstacle(t)?Number.isInteger(t.hp)&&t.hp>=1&&t.hp<=3&&(t.kind!=='seal'||Number.isInteger(t.gate)&&t.gate>=0&&t.gate<4):(isGem(t)||isSpecial(t))&&Number.isInteger(t.c)&&t.c>=0&&t.c<s.colors))&&['playing','won','lost'].includes(s.status)&&Number.isInteger(s.rng)&&[s.score,s.removed,s.combo,s.maxCombo,s.gates,s.stones,s.blasts,s.turn,s.charge].every(v=>Number.isSafeInteger(v)&&v>=0)&&((s.moves===null&&s.mode==='zen')||(Number.isInteger(s.moves)&&s.moves>=0&&Number.isInteger(s.maxMoves)&&s.maxMoves>=s.moves))&&s.objective&&['gates','stones','removed','blasts'].every(k=>Number.isInteger(s.objective[k])&&s.objective[k]>=0)&&s.tools&&['hammer','shuffle','storm'].every(k=>Number.isInteger(s.tools[k])&&s.tools[k]>=0&&s.tools[k]<=5)&&Number.isInteger(s.shield)&&s.shield>=0&&s.shield<=1)}
return {W,H,N,MODES,DIFF,COLORS,SPECIAL,newGame,cluster,choices,move,shuffle,stars,goals,valid,dateKey,adj,isSpecial,obstacle,hash};
});
