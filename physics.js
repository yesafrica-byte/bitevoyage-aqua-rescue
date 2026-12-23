(function(root,factory){const e=factory();if(typeof module==='object'&&module.exports)module.exports=e;else root.AquaPhysics=e})(globalThis,function(){
'use strict';
const W=72,H=94,N=W*H,T=8,C=8,R=5,BX=4,BY=48,EMPTY=0,SAND=1,WATER=2,LAVA=3,ROCK=4;
const MODES={rescue:'구조 미션',flood:'급류 탈출',sand:'모래 폭풍',endless:'무한 구조',zen:'힐링'},DIFF={easy:'초보',normal:'중수',hard:'고수'};
const index=(x,y)=>y*W+x,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x){let h=2166136261;for(let c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0||1}
function rand(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function rect(a,x,y,w,h,v){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)a[index(i,j)]=v}
function walls(variant=0){let a=new Uint8Array(N);rect(a,0,0,4,H,1);rect(a,68,0,4,H,1);rect(a,4,92,64,2,1);rect(a,12,92,16,2,0);rect(a,44,92,16,2,0);
// Free-standing bulkhead. Its open upper lip allows piled sediment to spill toward the pod.
let lip=[20,22,18][variant];rect(a,30,lip,3,48-lip,1);
// short inclined hopper guide, original asymmetric geometry
for(let x=44;x<=49;x++)rect(a,x,8+(x-44),1,2,1);
for(let x=62;x<=66;x++)rect(a,x,14-(x-62),1,2,1);
if(variant===1){for(let x=34;x<45;x++)rect(a,x,32+Math.floor((x-34)/2),1,2,1)}if(variant===2){for(let x=56;x<68;x++)rect(a,x,30-Math.floor((x-56)/2),1,2,1)}
return a}
const FIXED_SET=[walls(0),walls(1),walls(2)],FIXED=FIXED_SET[0];
const fixedFor=s=>FIXED_SET[(s.stage-1)%3];
function blockAt(x,y){if(x<BX||x>=BX+C*T||y<BY||y>=BY+R*T)return -1;return ((y-BY)/T|0)*C+((x-BX)/T|0)}
function gridSolid(s,x,y){if(x<0||x>=W||y<0||y>=H)return true;let p=index(x,y);if(fixedFor(s)[p])return true;let a=blockAt(x,y);return a>=0&&s.tiles[a]>0}
function buildSolid(s){const a=new Uint8Array(fixedFor(s));for(let k=0;k<s.tiles.length;k++)if(s.tiles[k]>0)rect(a,BX+k%C*T,BY+(k/C|0)*T,T,T,1);return a}
function make(mode='rescue',diff='easy',stage=1,seed=Date.now(),daily=''){
if(!Object.hasOwn(MODES,mode)||!Object.hasOwn(DIFF,diff))throw Error('invalid mode');
stage=clamp(Math.floor(stage)||1,1,999999);let d=['easy','normal','hard'].indexOf(diff),tier=Math.min(5,Math.floor((stage-1)/3)),rng=hash(seed);let s={schema:2,mode,diff,stage,seed:rng,rng,daily,tiles:Array(40).fill(0),cells:new Uint8Array(N),tick:0,status:'ready',oxygen:100,health:100,energy:mode==='zen'?null:22-d*3-Math.min(3,tier),tools:{blast:1,pump:1,air:mode==='zen'?0:1},score:0,cleared:0,combo:0,maxCombo:0,sandInput:0,waterInput:0,drainedSand:0,drainedWater:0,removedSand:0,removedWater:0,initialWater:0,waterSupply:mode==='flood'?420+d*100+tier*45:mode==='endless'?180+d*45:0,sourceLimit:mode==='sand'?1800+d*220+tier*130:1200+d*200+tier*100,sourceRate:mode==='sand'?4+d:2+d+(tier>=3?1:0),waterTarget:0,sandTarget:0,settled:0,stagnant:0,awarded:false,elapsed:0};
const nColors=4+(d>0?1:0)+(d===2?1:0);
for(let k=0;k<40;k++){let same=k>=C&&rand(s)<.28?s.tiles[k-C]:k%C&&rand(s)<.34?s.tiles[k-1]:1+Math.floor(rand(s)*nColors);s.tiles[k]=same}
// Designed connected veins: two disjoint upper-to-drain routes with changes in direction.
// Intermediate colors vary by row groups, not just one click to open the whole board.
let left=stage%2?1:2,right=stage%2?6:5;
for(let r=0;r<5;r++){let l=clamp(left+(r===2?(stage%3===0?-1:1):0),1,2),q=clamp(right+(r===2?(stage%3===0?1:-1):0),5,6),a=r<2?1:r<4?2:3,b=r<2?3:r<4?4:1;s.tiles[r*C+l]=a;s.tiles[r*C+q]=b;if(r===2){s.tiles[r*C+left]=a;s.tiles[r*C+right]=b}if(r===3){s.tiles[r*C+left]=a;s.tiles[r*C+right]=b}}
// Reinforced crystal cells are removable with the blast or a two-energy single tap just like isolated gems.
if(d===2||tier>=2){let k=(stage*7)%40;if(k%C===0||k%C===3||k%C===4||k%C===7)s.tiles[k]=7}
let depth=mode==='flood'?19:22;
for(let y=depth;y<48;y++)for(let x=4;x<30;x++)if(!fixedFor(s)[index(x,y)]){s.cells[index(x,y)]=WATER;s.initialWater++}
s.sandTarget=Math.floor(s.sourceLimit*(mode==='sand'?.69:.53));s.waterTarget=Math.floor((s.initialWater+s.waterSupply)*.72);return s}
function neighbours(k){let a=[];if(k%C)a.push(k-1);if(k%C<C-1)a.push(k+1);if(k>=C)a.push(k-C);if(k< C*(R-1))a.push(k+C);return a}
function group(s,k){if(!Number.isInteger(k)||k<0||k>=40||!s.tiles[k])return [];let val=s.tiles[k],set=new Set([k]),q=[k];for(let i=0;i<q.length;i++)for(let j of neighbours(q[i]))if(!set.has(j)&&s.tiles[j]===val){set.add(j);q.push(j)}return q}
function use(s,k,tool=''){
if(s.status!=='playing'||!Number.isInteger(k)||k<0||k>=40||(!s.tiles[k]&&tool!=='blast'))return {ok:false,why:'tile'};
let g=group(s,k),cost=g.length>=2?1:2;
if(tool==='blast'){if(!s.tools.blast)return {ok:false,why:'tool'};cost=0;let x=k%C,y=k/C|0;g=[];for(let j=0;j<40;j++)if(s.tiles[j]&&Math.abs(j%C-x)<=1&&Math.abs((j/C|0)-y)<=1)g.push(j)}
if(!g.length)return {ok:false,why:'tile'};if(tool==='blast')s.tools.blast--;
if(s.energy!==null&&s.energy<cost)return {ok:false,why:'energy'};if(s.energy!==null)s.energy-=cost;
for(let j of g)s.tiles[j]=0;s.cleared+=g.length;s.combo=g.length;s.maxCombo=Math.max(s.maxCombo,g.length);s.score+=g.length*28+g.length*g.length*5;if(g.length>=5&&tool!=='blast')s.tools.blast=Math.min(4,s.tools.blast+1);return {ok:true,removed:g,cost}}
function aid(s,tool){if(s.status!=='playing'||!s.tools[tool])return false;if(tool==='air'){s.tools.air--;s.oxygen=Math.min(100,s.oxygen+40);return true}if(tool==='pump'){s.tools.pump--;for(let y=22;y<48;y++)for(let x=4;x<30;x++){let k=index(x,y);if(s.cells[k]===WATER&&(x+y)%3===0){s.cells[k]=0;s.removedWater++;s.drainedWater++}if(s.cells[k]===SAND&&(x+y)%3===0){s.cells[k]=0;s.removedSand++}}return true}return false}
function inject(s,solid){
for(let j=0;j<s.sourceRate&&s.sandInput<s.sourceLimit;j++){let x=44+Math.floor(rand(s)*10),y=3+Math.floor(rand(s)*3),p=index(x,y);if(!solid[p]&&!s.cells[p]){s.cells[p]=SAND;s.sandInput++}}
if(s.waterInput<s.waterSupply)for(let j=0;j<2&&s.waterInput<s.waterSupply;j++){let x=8+Math.floor(rand(s)*17),y=8+Math.floor(rand(s)*4),p=index(x,y);if(!solid[p]&&!s.cells[p]){s.cells[p]=WATER;s.waterInput++}}
}
function simulate(s,solid){
const a=s.cells,visited=new Uint8Array(N),dir=s.tick%2?1:-1;
for(let y=H-1;y>=0;y--){for(let i=0;i<W;i++){let x=dir===1?i:W-1-i,p=index(x,y),v=a[p];if(!v||visited[p]||solid[p])continue;
if(y===H-1){a[p]=0;if(v===SAND){s.drainedSand++;s.score++}else if(v===WATER)s.drainedWater++;continue}
let dx=rand(s)<.5?-1:1;
function go(xx,yy,swap=false){if(xx<0||xx>=W||yy>=H)return false;let q=index(xx,yy);if(solid[q])return false;if(a[q]===0||(swap&&a[q]===WATER&&!visited[q])){let other=a[q];a[q]=v;a[p]=other;visited[q]=1;visited[p]=1;return true}return false}
if(v===SAND){if(go(x,y+1,true))continue;if(go(x+dx,y+1,true))continue;go(x-dx,y+1,true)}
else if(v===WATER){if(go(x,y+1))continue;if(go(x+dx,y+1))continue;if(go(x-dx,y+1))continue;if(rand(s)<.88){if(!go(x+dx,y))go(x-dx,y)}}
}}
}
// Sample the actual grid in/around the diver's chamber. This is the only source of oxygen and burial damage.
function exposure(s){let water=0,sand=0,headWater=0,headSand=0,total=0;for(let y=20;y<48;y++)for(let x=4;x<30;x++){let v=s.cells[index(x,y)];if(v===WATER)water++;if(v===SAND)sand++;total++;if(y>=26&&y<=33&&x>=11&&x<=21){if(v===WATER)headWater++;if(v===SAND)headSand++}}
return {water,sand,headWater,headSand,wet:headWater/88,buried:headSand/88,waterRatio:water/total}}
function step(s,steps=1){if(s.status!=='playing')return;let solid=buildSolid(s);for(let n=0;n<steps&&s.status==='playing';n++){s.tick++;s.elapsed=s.tick/30;let oldFlow=s.drainedWater+s.drainedSand;inject(s,solid);simulate(s,solid);let e=exposure(s);if(s.energy!==null&&s.energy<=1&&(s.energy===0||!s.tiles.some((v,k)=>v&&neighbours(k).some(j=>s.tiles[j]===v)))&&!s.tools.blast&&!s.tools.pump&&oldFlow===s.drainedWater+s.drainedSand)s.stagnant++;else s.stagnant=0;
if(s.mode!=='zen'){if(e.wet>.17)s.oxygen=Math.max(0,s.oxygen-(s.diff==='hard'?.072:s.diff==='normal'?.052:.036)*(0.4+e.wet));else s.oxygen=Math.min(100,s.oxygen+.09);if(e.buried>.07)s.health=Math.max(0,s.health-(.10+e.buried*.24));if(s.oxygen<=0||s.health<=0){s.status='lost';break}}
let target=s.drainedWater>=s.waterTarget&&s.drainedSand>=s.sandTarget&&e.wet<.08&&e.buried<.04;
s.settled=target?s.settled+1:0;if(s.stagnant>=240&&!target){s.status='lost';break}if(s.settled>=30){s.status='won';s.score+=Math.round(s.oxygen*10+s.health*5+(s.energy??0)*25);break}
}}
function start(s){if(s.status==='ready')s.status='playing';return s}
function serialize(s){return {...s,cells:Array.from(s.cells)}}
function valid(o){if(!o||o.schema!==2||!Object.hasOwn(MODES,o.mode)||!Object.hasOwn(DIFF,o.diff)||!['ready','playing','won','lost'].includes(o.status)||!Number.isInteger(o.stage)||o.stage<1||o.stage>999999||!Array.isArray(o.tiles)||o.tiles.length!==40||!o.tiles.every(v=>Number.isInteger(v)&&v>=0&&v<=7)||!Array.isArray(o.cells)||o.cells.length!==N||!o.cells.every(v=>v===0||v===1||v===2)||!Number.isFinite(o.oxygen)||o.oxygen<0||o.oxygen>100||!Number.isFinite(o.health)||o.health<0||o.health>100||!(o.energy===null&&o.mode==='zen'||Number.isInteger(o.energy)&&o.energy>=0)||!o.tools||!['blast','pump','air'].every(k=>Number.isInteger(o.tools[k])&&o.tools[k]>=0&&o.tools[k]<=5))return false;
return ['tick','score','cleared','combo','maxCombo','sandInput','waterInput','drainedSand','drainedWater','removedSand','removedWater','initialWater','waterSupply','sourceLimit','sourceRate','waterTarget','sandTarget','settled','stagnant','rng'].every(k=>Number.isSafeInteger(o[k])&&o[k]>=0)}
function restore(o){if(!valid(o))return null;let s={...o,tiles:o.tiles.slice(),tools:{...o.tools},cells:new Uint8Array(o.cells)};let a=buildSolid(s);for(let i=0;i<N;i++)if(a[i]&&s.cells[i])return null;return s}
function dateKey(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function hint(s){let best=-1,n=-Infinity;for(let k=0;k<40;k++){if(!s.tiles[k])continue;let g=group(s,k),row=k/C|0,col=k%C;if(s.energy!==null&&s.energy<(g.length>=2?1:2)&&!s.tools.blast)continue;let score=g.length*3+(col===1||col===2||col===5||col===6?5:0)+(row===0?3:0);if(score>n){n=score;best=k}}return best}
return {W,H,N,T,C,R,BX,BY,SAND,WATER,FIXED,fixedFor,MODES,DIFF,make,start,step,use,aid,group,blockAt,gridSolid,buildSolid,exposure,serialize,restore,valid,dateKey,hint}
});
