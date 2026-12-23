(function(root,factory){const e=factory();if(typeof module==='object'&&module.exports)module.exports=e;else root.AquaPhysics=e})(globalThis,function(){
'use strict';
const W=72,H=94,N=W*H,T=8,C=8,R=5,BX=4,BY=48,EMPTY=0,SAND=1,WATER=2,LAVA=3,ROCK=4;
const MODES={rescue:'압력 구조',flood:'급류 탈출',sand:'모래 폭풍',endless:'무한 구조',zen:'힐링'},DIFF={easy:'초보',normal:'중수',hard:'고수'};
const index=(x,y)=>y*W+x,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x){let h=2166136261;for(let c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0||1}
function rand(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function rect(a,x,y,w,h,v){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)a[index(i,j)]=v}
function walls(variant=0){let a=new Uint8Array(N);rect(a,0,0,4,H,1);rect(a,68,0,4,H,1);rect(a,4,92,64,2,1);rect(a,12,92,16,2,0);rect(a,44,92,16,2,0);
// Free-standing bulkhead. Its open upper lip allows piled sediment to spill toward the pod.
// The pressure piston is added separately to the fixed frame.
// short inclined hopper guide, original asymmetric geometry
for(let x=44;x<=49;x++)rect(a,x,8+(x-44),1,2,1);
for(let x=62;x<=66;x++)rect(a,x,14-(x-62),1,2,1);
if(variant===1){for(let x=34;x<45;x++)rect(a,x,32+Math.floor((x-34)/2),1,2,1)}if(variant===2){for(let x=56;x<68;x++)rect(a,x,30-Math.floor((x-56)/2),1,2,1)}
return a}
const WALL_MAX=30,WALL_MIN=13,WALL_TOP=6,WALL_BOTTOM=48;
const FIXED_SET=[walls(0),walls(1),walls(2)];
const PISTON_SET=FIXED_SET.map(base=>Array.from({length:WALL_MAX-WALL_MIN+1},(_,i)=>{let a=new Uint8Array(base);rect(a,WALL_MIN+i,WALL_TOP,3,WALL_BOTTOM-WALL_TOP,1);return a}));
const fixedFor=s=>PISTON_SET[(s.stage-1)%3][s.wall-WALL_MIN];
const FIXED=PISTON_SET[0][WALL_MAX-WALL_MIN];
const difficulty=s=>['easy','normal','hard'].indexOf(s.diff);
function pressureLimit(s){let d=difficulty(s),tier=Math.min(5,Math.floor((s.stage-1)/3));return [930,1120,1310][d]-tier*35+(s.mode==='sand'?240:0)}
function pressureBand(s){return s.wall<=15||s.pressure>=.87?'critical':s.pressure>=.58?'danger':s.pressure>=.28?'warning':'safe'}
function chamberWidth(s){return s.wall-4}

function blockAt(x,y){if(x<BX||x>=BX+C*T||y<BY||y>=BY+R*T)return -1;return ((y-BY)/T|0)*C+((x-BX)/T|0)}
function gridSolid(s,x,y){if(x<0||x>=W||y<0||y>=H)return true;let p=index(x,y);if(fixedFor(s)[p])return true;let a=blockAt(x,y);return a>=0&&s.tiles[a]>0}
function buildSolid(s){const a=new Uint8Array(fixedFor(s));for(let k=0;k<s.tiles.length;k++)if(s.tiles[k]>0)rect(a,BX+k%C*T,BY+(k/C|0)*T,T,T,1);return a}
function freshDiver(){return {x:16.3,y:30,vx:0,vy:0,escaped:false}}
function make(mode='rescue',diff='easy',stage=1,seed=Date.now(),daily=''){
if(!Object.hasOwn(MODES,mode)||!Object.hasOwn(DIFF,diff))throw Error('invalid mode');
stage=clamp(Math.floor(stage)||1,1,999999);let d=['easy','normal','hard'].indexOf(diff),tier=Math.min(5,Math.floor((stage-1)/3)),rng=hash(seed);let s={schema:3,wall:WALL_MAX,pressure:0,load:0,crushTicks:0,valveUntil:0,lossReason:"",mode,diff,stage,seed:rng,rng,daily,tiles:Array(40).fill(0),cells:new Uint8Array(N),tick:0,status:'ready',oxygen:100,health:100,energy:mode==='zen'?null:22-d*3-Math.min(3,tier),tools:{blast:1,pump:1,air:mode==='zen'?0:1},score:0,cleared:0,combo:0,maxCombo:0,sandInput:0,waterInput:0,drainedSand:0,drainedWater:0,removedSand:0,removedWater:0,initialWater:0,waterSupply:mode==='flood'?420+d*100+tier*45:mode==='endless'?180+d*45:0,sourceLimit:mode==='sand'?1800+d*220+tier*130:1200+d*200+tier*100,sourceRate:mode==='sand'?4+d:2+d+(tier>=3?1:0),waterTarget:0,sandTarget:0,settled:0,stagnant:0,awarded:false,elapsed:0,diver:freshDiver(),noFlow:0,sourceBlocked:0,drainPulse:[-1000,-1000]};
const nColors=4+(d>0?1:0)+(d===2?1:0);
for(let k=0;k<40;k++){let same=k>=C&&rand(s)<.28?s.tiles[k-C]:k%C&&rand(s)<.34?s.tiles[k-1]:1+Math.floor(rand(s)*nColors);s.tiles[k]=same}
// Designed connected veins: two disjoint upper-to-drain routes with changes in direction.
// Intermediate colors vary by row groups, not just one click to open the whole board.
let left=stage%2?1:2,right=stage%2?6:5;
for(let r=0;r<5;r++){let l=clamp(left+(r===2?(stage%3===0?-1:1):0),1,2),q=clamp(right+(r===2?(stage%3===0?1:-1):0),5,6),a=r<2?1:r<4?2:3,b=r<2?3:r<4?4:1;s.tiles[r*C+l]=a;s.tiles[r*C+q]=b;if(r===2){s.tiles[r*C+left]=a;s.tiles[r*C+right]=b}if(r===3){s.tiles[r*C+left]=a;s.tiles[r*C+right]=b}}
// Reinforced crystal cells are removable with the blast or a two-energy single tap just like isolated gems.
if(d===2||tier>=2){let k=(stage*7)%40;if(k%C===0||k%C===3||k%C===4||k%C===7)s.tiles[k]=7}
let depth=mode==='flood'?20:24;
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
function aid(s,tool){if(s.status!=='playing'||!s.tools[tool])return false;if(tool==='air'){s.tools.air--;s.oxygen=Math.min(100,s.oxygen+40);return true}if(tool==='pump'){s.tools.pump--;s.valveUntil=s.tick+120;for(let y=0;y<48;y++)for(let x=4;x<s.wall;x++){let k=index(x,y);if(s.cells[k]===WATER&&(x+y)%3===0){s.cells[k]=0;s.removedWater++;s.drainedWater++}if(s.cells[k]===SAND&&(x+y)%3===0){s.cells[k]=0;s.removedSand++}}return true}return false}
// Continue the source until the drainage goal is achieved, not an arbitrary elapsed
// supply quota. Bound live grains for mobile CPU and preserve conservation.
const MAX_LIVE_SAND=2600;
function supplyNeeded(s){return s.drainedSand<s.sandTarget}
function inject(s,solid){
let before=s.sandInput;
for(let j=0;j<s.sourceRate&&s.tick>=s.valveUntil&&supplyNeeded(s)&&s.sandInput-s.drainedSand-s.removedSand<MAX_LIVE_SAND;j++){let start=Math.floor(rand(s)*30);for(let q=0;q<30;q++){let z=(start+q)%30,x=44+z%10,y=3+Math.floor(z/10),p=index(x,y);if(!solid[p]&&!s.cells[p]){s.cells[p]=SAND;s.sandInput++;break}}}
s.sourceBlocked=s.tick>=s.valveUntil&&supplyNeeded(s)&&s.sandInput===before?(s.sourceBlocked||0)+1:0;
if(s.waterInput<s.waterSupply)for(let j=0;j<2&&s.waterInput<s.waterSupply;j++){let x=5+Math.floor(rand(s)*Math.max(1,s.wall-6)),y=8+Math.floor(rand(s)*4),p=index(x,y);if(!solid[p]&&!s.cells[p]){s.cells[p]=WATER;s.waterInput++}}
}
function simulate(s,solid){
const a=s.cells,visited=new Uint8Array(N),dir=s.tick%2?1:-1;
for(let y=H-1;y>=0;y--){for(let i=0;i<W;i++){let x=dir===1?i:W-1-i,p=index(x,y),v=a[p];if(!v||visited[p]||solid[p])continue;
if(y===H-1){a[p]=0;s.drainPulse[x<36?0:1]=s.tick;if(v===SAND){s.drainedSand++;s.score++}else if(v===WATER)s.drainedWater++;continue}
let dx=rand(s)<.5?-1:1;
function go(xx,yy,swap=false){if(xx<0||xx>=W||yy>=H)return false;let q=index(xx,yy);if(solid[q])return false;if(a[q]===0||(swap&&a[q]===WATER&&!visited[q])){let other=a[q];a[q]=v;a[p]=other;visited[q]=1;visited[p]=1;return true}return false}
if(v===SAND){if(go(x,y+1,true))continue;if(go(x+dx,y+1,true))continue;go(x-dx,y+1,true)}
else if(v===WATER){if(go(x,y+1))continue;if(go(x+dx,y+1))continue;if(go(x-dx,y+1))continue;if(rand(s)<.88){if(!go(x+dx,y))go(x-dx,y)}}
}}
}
// Use resting sediment load rather than elapsed time. A falling stream is not
// equivalent to a packed reservoir. Lower jammed passages carry less load.
function restingLoad(s,solid){let total=0,a=s.cells;for(let y=12;y<H-1;y++)for(let x=4;x<68;x++){if(y<WALL_BOTTOM&&x<s.wall+3)continue;let p=index(x,y);if(a[p]!==SAND)continue;let q=p+W,blocked=k=>solid[k]||a[k]===SAND;if(blocked(q)&&blocked(q-1)&&blocked(q+1))total+=y<48?1:.42;else if(blocked(q))total+=y<48?.32:.10}return Math.round(total)}
// One-cell piston movement is a transaction. Displace grains/liquid into
// vacant cells on the compressed side; never delete matter or place it in solids.
// Water can overflow through the open upper spillway if the tank is full.
function moveWall(s,next){if(next<WALL_MIN||next>WALL_MAX||Math.abs(next-s.wall)!==1)return false;
let old=s.wall,left=next<old,col=left?next:next+2,newFixed=PISTON_SET[(s.stage-1)%3][next-WALL_MIN],a=s.cells.slice(),lo=left?4:next+3,hi=left?next-1:67;
for(let y=WALL_BOTTOM-1;y>=WALL_TOP;y--){let p=index(col,y),v=a[p];if(!v)continue;let dst=-1;
for(let dy=0;dy<48&&dst<0;dy++){for(let yy of dy===0?[y]:[y-dy,y+dy]){if(yy<0||yy>=48)continue;for(let x=left?hi:lo;left?x>=lo:x<=hi;left?x--:x++){let q=index(x,yy);if(!newFixed[q]&&!a[q]){dst=q;break}}if(dst>=0)break}}
if(dst<0&&v===WATER&&left){for(let yy=WALL_TOP-1;yy>=0&&dst<0;yy--)for(let x=next+3;x<68;x++){let q=index(x,yy);if(!newFixed[q]&&!a[q]){dst=q;break}}}
if(dst<0)return false;a[p]=0;a[dst]=v}
s.cells=a;s.wall=next;return true
}
function updatePressure(s,solid){s.load=restingLoad(s,solid);let limit=pressureLimit(s),target=clamp((s.load-90)/(limit-90),0,1);
let delta=target-s.pressure;s.pressure=clamp(s.pressure+clamp(delta*.065,-.018,.012),0,1);
let desired=Math.round(WALL_MAX-(WALL_MAX-WALL_MIN)*s.pressure);
// Hysteresis in motion and one physical cell per 3 ticks.
if(s.tick%3===0&&desired!==s.wall)moveWall(s,s.wall+Math.sign(desired-s.wall));
if(s.wall<=15&&s.pressure>=.87)s.crushTicks++;else s.crushTicks=Math.max(0,s.crushTicks-2);
}
// A diver swims inside the left chamber. The moving helmet, not a fixed rectangle,
// determines oxygen and burial exposure. The diver is smaller than the tank walls.
function head(s,x=s.diver.x,y=s.diver.y){let hw=0,hs=0,total=0;for(let j=Math.round(y-5);j<=Math.round(y);j++)for(let i=Math.round(x-4);i<=Math.round(x+4);i++){if(j<0||j>=H||i<4||i>=s.wall)continue;let v=s.cells[index(i,j)];hw+=v===WATER;hs+=v===SAND;total++}return {headWater:hw,headSand:hs,wet:hw/(total||1),buried:hs/(total||1)}}
function exposure(s){let water=0,sand=0,total=0;for(let y=6;y<48;y++)for(let x=4;x<s.wall;x++){let v=s.cells[index(x,y)];water+=v===WATER;sand+=v===SAND;total++}return {water,sand,waterRatio:water/total,...head(s)}}
function dischargeGoals(s){return s.drainedWater>=s.waterTarget&&s.drainedSand>=s.sandTarget}
function goals(s){return dischargeGoals(s)&&s.pressure<=.22&&s.wall>=27}
function swim(s){let d=s.diver,t=s.tick/30,exit=goals(s),mid=(4+s.wall)/2,half=Math.max(0,(s.wall-4-12)/2),lo=mid-half,hi=mid+half;
let tx=mid+Math.sin(t*.62)*half*.82,ty=30+2.6*Math.sin(t*.91+1);
if(exit){tx=mid;ty=12.5}
else{let e=head(s),p=s.pressure;if(p>.5){ty=25+2*Math.sin(t*1.5);tx=lo+.45*(hi-lo)}
if(e.buried>.08||e.wet>.17){let best=Infinity,preferred=null;for(let x of [lo,mid,hi])for(let y of [22,27,32]){let h=head(s,x,y),cost=h.buried*9+h.wet*.50+Math.abs(x-d.x)*.015+Math.abs(y-d.y)*.024+Math.abs(x-tx)*.042+Math.abs(y-ty)*.035;if(cost<best){best=cost;preferred={x,y,h}}}
if(preferred&&(preferred.h.buried+0.05<e.buried||preferred.h.wet+.20<e.wet)){tx=preferred.x;ty=preferred.y}}}
let speed=exit?.50:.24;d.vx=d.vx*.82+clamp((tx-d.x)*.13,-speed,speed)*.18;d.vy=d.vy*.82+clamp((ty-d.y)*.13,-speed,speed)*.18;
d.x=clamp(d.x+d.vx,lo,hi);d.y=clamp(d.y+d.vy,exit?12:18,36);
d.escaped=exit&&Math.abs(d.x-mid)<1.4&&d.y<14&&head(s).wet<.08&&head(s).buried<.04;
}
function step(s,steps=1){if(s.status!=='playing')return;for(let n=0;n<steps&&s.status==='playing';n++){let solid=buildSolid(s);s.tick++;s.elapsed=s.tick/30;let oldFlow=s.drainedWater+s.drainedSand;inject(s,solid);simulate(s,solid);updatePressure(s,solid);swim(s);let e=exposure(s);
s.noFlow=oldFlow===s.drainedWater+s.drainedSand?(s.noFlow||0)+1:0;
if(s.energy!==null&&s.energy<=1&&(s.energy===0||!s.tiles.some((v,k)=>v&&neighbours(k).some(j=>s.tiles[j]===v)))&&!s.tools.blast&&!s.tools.pump&&s.noFlow>0)s.stagnant++;else s.stagnant=0;
if(s.mode!=='zen'){if(e.wet>.17)s.oxygen=Math.max(0,s.oxygen-(s.diff==='hard'?.072:s.diff==='normal'?.052:.036)*(0.4+e.wet));else s.oxygen=Math.min(100,s.oxygen+.09);if(e.buried>.07)s.health=Math.max(0,s.health-(.10+e.buried*.24));
if(chamberWidth(s)<15)s.health=Math.max(0,s.health-(15-chamberWidth(s))*.045);
if(s.crushTicks>=60){s.health=0;s.lossReason='crush';s.status='lost';break}
if(s.oxygen<=0||s.health<=0){s.lossReason=s.oxygen<=0?'oxygen':chamberWidth(s)<15?'crush':'burial';s.status='lost';break}}
let target=goals(s)&&dEscaped(s);
s.settled=target?s.settled+1:0;if(s.stagnant>=240&&!goals(s)&&s.mode!=='zen'){s.lossReason='blocked';s.status='lost';break}if(s.settled>=30){s.status='won';s.score+=Math.round(s.oxygen*10+s.health*5+(s.energy??0)*25);break}
}}
function dEscaped(s){return s.diver.escaped}
function start(s){if(s.status==='ready')s.status='playing';return s}
function serialize(s){return {...s,diver:{...s.diver},drainPulse:s.drainPulse.slice(),cells:Array.from(s.cells)}}
function valid(o){if(!o||o.schema!==3||!Number.isInteger(o.wall)||o.wall<WALL_MIN||o.wall>WALL_MAX||!Number.isFinite(o.pressure)||o.pressure<0||o.pressure>1||!Object.hasOwn(MODES,o.mode)||!Object.hasOwn(DIFF,o.diff)||!['ready','playing','won','lost'].includes(o.status)||!Number.isInteger(o.stage)||o.stage<1||o.stage>999999||!Array.isArray(o.tiles)||o.tiles.length!==40||!o.tiles.every(v=>Number.isInteger(v)&&v>=0&&v<=7)||!Array.isArray(o.cells)||o.cells.length!==N||!o.cells.every(v=>v===0||v===1||v===2)||!Number.isFinite(o.oxygen)||o.oxygen<0||o.oxygen>100||!Number.isFinite(o.health)||o.health<0||o.health>100||!(o.energy===null&&o.mode==='zen'||Number.isInteger(o.energy)&&o.energy>=0)||!o.tools||!['blast','pump','air'].every(k=>Number.isInteger(o.tools[k])&&o.tools[k]>=0&&o.tools[k]<=5))return false;
return ['tick','score','cleared','combo','maxCombo','sandInput','waterInput','drainedSand','drainedWater','removedSand','removedWater','initialWater','waterSupply','sourceLimit','sourceRate','waterTarget','sandTarget','settled','stagnant','rng','load','crushTicks','valveUntil'].every(k=>Number.isSafeInteger(o[k])&&o[k]>=0)}
function restore(o){if(!valid(o))return null;let d=o.diver,good=d&&['x','y','vx','vy'].every(k=>Number.isFinite(d[k]))&&d.x>=4&&d.x<=o.wall&&d.y>=12&&d.y<=36&&Math.abs(d.vx)<=1&&Math.abs(d.vy)<=1;let s={...o,tiles:o.tiles.slice(),tools:{...o.tools},cells:new Uint8Array(o.cells),diver:good?{...d,escaped:!!d.escaped}:freshDiver(),noFlow:Number.isSafeInteger(o.noFlow)&&o.noFlow>=0?o.noFlow:0,sourceBlocked:Number.isSafeInteger(o.sourceBlocked)&&o.sourceBlocked>=0?o.sourceBlocked:0,drainPulse:Array.isArray(o.drainPulse)&&o.drainPulse.length===2&&o.drainPulse.every(v=>Number.isSafeInteger(v)&&v<=o.tick)?o.drainPulse.slice():[-1000,-1000]};let a=buildSolid(s);for(let i=0;i<N;i++)if(a[i]&&s.cells[i])return null;return s}
function dateKey(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
// Minimum-cost path from the liquid intake or sediment chamber to a real drain.
// Empty tiles cost nothing; adjacent same-color crystals are cheaper than singles.
function route(s,water){let src=water?[0,1,2]:[4,5,6,7],dest=water?[33,34,37,38]:[37,38,33,34],d=Array(40).fill(Infinity),prev=Array(40).fill(-1),done=new Set(),cost=k=>!s.tiles[k]?0.02:group(s,k).length>=2?1:2;
for(let k of src)d[k]=cost(k);
while(done.size<40){let k=-1;for(let i=0;i<40;i++)if(!done.has(i)&&(k<0||d[i]<d[k]))k=i;if(k<0)break;done.add(k);for(let j of neighbours(k)){let v=d[k]+cost(j)+(j<k-C+1?.16:0);if(v<d[j]){d[j]=v;prev[j]=k}}}
let end=dest.reduce((a,b)=>d[a]<=d[b]?a:b),path=[];for(let k=end;k>=0;k=prev[k])path.unshift(k);return path}
function hint(s){let water=s.drainedWater<s.waterTarget,sand=s.drainedSand<s.sandTarget||s.pressure>.22||s.wall<27;
let a=water?[route(s,true)]:[],b=sand?[route(s,false)]:[],paths=s.pressure>.3?[...b,...a]:[...a,...b];
for(let p of paths){let k=p.find(k=>s.tiles[k]&&(s.energy===null||s.energy>=(group(s,k).length>=2?1:2)||s.tools.blast));if(k!==undefined)return k}
// A narrow open passage may still be unable to carry enough sediment.
if(water||sand){let best=-1,score=-Infinity;for(let k=0;k<40;k++){if(!s.tiles[k])continue;let g=group(s,k),c=k%C,r=k/C|0;if(s.energy!==null&&s.energy<(g.length>=2?1:2)&&!s.tools.blast)continue;let v=g.length*3+(water&&c<3||sand&&c>=4?10:0)+(r===0?4:0)+neighbours(k).filter(j=>!s.tiles[j]).length*2;if(v>score){score=v;best=k}}return best}
return -1}
function flowState(s){return goals(s)?'rescuing':s.sourceBlocked>30?'blocked':s.noFlow>90?'stalled':!supplyNeeded(s)?'supplied':'flowing'}
return {W,H,N,T,C,R,BX,BY,SAND,WATER,WALL_MAX,WALL_MIN,WALL_TOP,WALL_BOTTOM,pressureBand,chamberWidth,dischargeGoals,restingLoad,FIXED,fixedFor,MODES,DIFF,make,start,step,use,aid,group,blockAt,gridSolid,buildSolid,exposure,serialize,restore,valid,dateKey,hint,flowState,goals,head,supplyNeeded}
});
