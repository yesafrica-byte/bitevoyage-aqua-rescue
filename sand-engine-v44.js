(function(root,factory){const e=factory();if(typeof module==='object'&&module.exports)module.exports=e;else root.AquaPhysics=e})(globalThis,function(){
'use strict';
const W=72,H=94,N=W*H,T=7,C=9,R=7,BX=4,BY=42,SAND=1,WATER=2;
const WALL_MIN=13,WALL_MAX=30,WALL_TOP=6,WALL_BOTTOM=BY,MAX_SAND=N;
const MODES={rescue:'생존 구조',flood:'협곡 탈출',sand:'모래 폭풍',endless:'무한 구조',zen:'힐링'},DIFF={easy:'초보',normal:'중수',hard:'고수'};
const index=(x,y)=>y*W+x,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x){let h=2166136261;for(let c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0||1}
function rand(s){let x=s.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0||1;return s.rng/4294967296}
function rect(a,x,y,w,h,v){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<W&&j<H)a[index(i,j)]=v}
function diff(s){return ['easy','normal','hard'].indexOf(s.diff)}
function timed(s){return s.mode!=='endless'&&s.mode!=='zen'}
function duration(s){return [900,1800,2700][diff(s)]}
function waveInterval(s){let d=diff(s),base=[210,180,165][d],rise=Math.min(45,Math.floor(s.tick/(30*(d===0?10:15)))*10),stage=Math.min(20,Math.floor((s.stage-1)/3)*4);return Math.max(120,base-rise-stage-(s.mode==='sand'?15:0)+(s.mode==='zen'?30:0))}
const DRAIN_COLS=[1,2,3,6,7,8],GATE_WARN=60,GATE_SEAL=30;
function walls(variant=0){let a=new Uint8Array(N);rect(a,0,0,4,H,1);rect(a,68,0,4,H,1);rect(a,4,92,64,2,1);rect(a,12,92,18,2,0);rect(a,43,92,19,2,0);
// A sloped chute keeps the sand visually connected to the receiving basin.
for(let x=56;x<=63;x++)rect(a,x,12+Math.floor((63-x)*.65),1,1,1);
if(variant===1)for(let x=47;x<=54;x++)rect(a,x,21+Math.floor((x-47)*.5),1,1,1);
if(variant===2)for(let x=58;x<=66;x++)rect(a,x,27-Math.floor((x-58)*.5),1,1,1);
return a}
const FIXED_SET=[walls(0),walls(1),walls(2)];
function variant(s){return s.mode==='flood'?1+(s.stage%2):(s.stage-1)%3}
function fixedFor(s){return FIXED_SET[variant(s)]}
function blockAt(x,y){if(x<BX||x>=BX+C*T||y<BY||y>=BY+R*T)return -1;return ((y-BY)/T|0)*C+((x-BX)/T|0)}
function buildSolid(s){const a=new Uint8Array(fixedFor(s)); // sealed tank interior + piston; grains cannot enter the tank
rect(a,4,WALL_TOP,s.wall-4+3,WALL_BOTTOM-WALL_TOP,1);
// upper lid and tank bottom are part of the sealed volume, not removable blocks.
for(let k=0;k<s.tiles.length;k++)if(s.tiles[k])rect(a,BX+k%C*T,BY+(k/C|0)*T,T,T,1);
return a}
function gridSolid(s,x,y){if(x<0||x>=W||y<0||y>=H)return true;return !!buildSolid(s)[index(x,y)]}
function make(mode='rescue',difficulty='easy',stage=1,seed=Date.now(),daily=''){
if(!Object.hasOwn(MODES,mode)||!Object.hasOwn(DIFF,difficulty))throw Error('bad mode/difficulty');
stage=clamp(Math.floor(stage)||1,1,999999);let rng=hash(seed),s={schema:4,model:44,lowerFree:0,lowerOccupied:0,lowerFill:0,lowerOutlet:false,packed:false,congested:false,inputAvg:0,flowAvg:0,jamTicks:0,mode,diff:difficulty,stage,seed:rng,rng,daily,wall:WALL_MAX,pressure:0,contact:0,contactWeight:0,quiet:0,crushTicks:0,lastMove:0,lastContactTick:-1000,lossReason:'',tiles:Array(C*R).fill(0),cells:new Uint8Array(N),tick:0,status:'ready',health:100,score:0,cleared:0,combo:0,maxCombo:0,tools:{blast:1,valve:1,drill:1},valveUntil:0,sandInput:0,drainedSand:0,drainPulse:[-1000,-1000],sourceBlocked:0,noFlow:0,wave:1,nextWave:0,warning:[],gates:[],gateAdded:0,waveGateAdded:0,waveAdded:0,refills:0,awarded:false,diver:{x:17,y:25,vx:0,vy:0,escaped:false},wallEvent:null};
let n=4+diff(s);
for(let k=0;k<s.tiles.length;k++){let v=k>=C&&rand(s)<.27?s.tiles[k-C]:k%C&&rand(s)<.34?s.tiles[k-1]:1+Math.floor(rand(s)*n);s.tiles[k]=v}
// Two breakable veins, so a novice can open routes without random dead ends.
for(let r=0;r<R;r++){let l=2,q=stage%2?6:7;s.tiles[r*C+l]=r<3?1:r<5?2:4;s.tiles[r*C+q]=r<2?3:r<5?4:1;if(r===2||r===5)s.tiles[r*C+q-1]=s.tiles[r*C+q]}
s.nextWave=waveInterval(s);return s}
function neighbours(k){let out=[];if(k%C)out.push(k-1);if(k%C<C-1)out.push(k+1);if(k>=C)out.push(k-C);if(k<C*(R-1))out.push(k+C);return out}
function group(s,k){if(!Number.isInteger(k)||k<0||k>=C*R||!s.tiles[k])return [];let v=s.tiles[k],seen=new Set([k]),q=[k];for(let i=0;i<q.length;i++)for(let n of neighbours(q[i]))if(!seen.has(n)&&s.tiles[n]===v){seen.add(n);q.push(n)}return q}
function use(s,k,tool=''){if(s.status!=='playing'||!Number.isInteger(k)||k<0||k>=C*R)return {ok:false,why:'tile'};
let g=group(s,k),col=k%C,row=k/C|0;
if(tool==='blast'||tool==='drill'){if(!s.tools[tool])return {ok:false,why:'tool'};g=[];for(let j=0;j<C*R;j++){if(!s.tiles[j])continue;if(tool==='drill'?j%C===col:Math.abs(j%C-col)<=1&&Math.abs((j/C|0)-row)<=1)g.push(j)}}
if(!g.length)return {ok:false,why:'tile'};if(tool)s.tools[tool]--;
for(let j of g)s.tiles[j]=0;s.cleared+=g.length;s.combo=g.length;s.maxCombo=Math.max(s.maxCombo,g.length);s.score+=g.length*25+g.length*g.length*7;
if(!tool&&g.length>=6)s.tools.blast=Math.min(3,s.tools.blast+1);if(!tool&&g.length>=10)s.tools.valve=Math.min(2,s.tools.valve+1);return {ok:true,removed:g}}
function aid(s,tool){if(tool!=='valve'||s.status!=='playing'||!s.tools.valve||s.tick<s.valveUntil)return false;s.tools.valve--;s.valveUntil=s.tick+120;return true}
function rate(s){let d=diff(s),tier=Math.min(2,Math.floor((s.stage-1)/5)),b=[2,3,4][d],ramp=Math.min([3,4,5][d],Math.floor(s.tick/(30*[9,12,12][d])));if(s.mode==='zen')ramp=Math.min(2,ramp);return b+ramp+(s.mode==='sand'?2:0)+tier}
function supplyNeeded(s){return s.status==='playing'}
function sourceCenter(s){return [49,42,57,46,61,40,54,45][Math.floor(s.tick/150)%8]}
function inject(s,solid){if(s.tick<s.valveUntil){s.sourceBlocked=0;return}let before=s.sandInput;
for(let j=0;j<rate(s)&&s.sandInput-s.drainedSand<MAX_SAND;j++){let cx=sourceCenter(s),start=Math.floor(rand(s)*27);for(let q=0;q<27;q++){let z=(start+q)%27,x=cx-4+z%9,y=3+Math.floor(z/9),p=index(x,y);if(!solid[p]&&!s.cells[p]){s.cells[p]=SAND;s.sandInput++;break}}}
s.sourceBlocked=s.sandInput===before?s.sourceBlocked+1:0}
function simulate(s,solid){let a=s.cells,dir=s.tick%2?1:-1;
// The outlined shutter is one-way during closure: existing grains may exit but
// no new grains enter the reserved tile. Unlike a solid, it never deletes or moves grains by fiat.
let sealing=s.nextWave-s.tick<=GATE_SEAL&&s.gates.length>0,gate=sealing?new Set(s.gates):null;
const enter=(p,q)=>!solid[q]&&!a[q]&&(!gate||!gate.has(blockAt(q%W,q/W|0))||blockAt(p%W,p/W|0)===blockAt(q%W,q/W|0));
for(let y=H-1;y>=0;y--)for(let i=0;i<W;i++){let x=dir===1?i:W-1-i,p=index(x,y);if(a[p]!==SAND||solid[p])continue;
if(y===H-1){a[p]=0;s.drainedSand++;s.score++;s.drainPulse[x<36?0:1]=s.tick;continue}
let dx=rand(s)<.5?-1:1,q;
if(enter(p,q=p+W)){a[q]=SAND;a[p]=0;continue}
if(x+dx>=4&&x+dx<68&&enter(p,q=p+W+dx)){a[q]=SAND;a[p]=0;continue}
if(x-dx>=4&&x-dx<68&&enter(p,q=p+W-dx)){a[q]=SAND;a[p]=0;continue}
// At closed lip, a grain in a reserved drain tile can settle one cell sideways toward
// its real drain opening; it must travel through free neighbouring cells.
if(gate&&y>=BY+(R-1)*T&&y<BY+R*T&&gate.has(blockAt(x,y))){let target=x<36?clamp(x,12,29):clamp(x,43,61),sx=Math.sign(target-x);if(sx&&enter(p,q=p+sx)){a[q]=SAND;a[p]=0}}

}
// Allow small local sideways rearrangement only into the actual gap alongside the
// piston: sand can settle against its newly exposed face, but cannot leap a gap.
let face=s.wall+3;for(let y=WALL_BOTTOM-1;y>=WALL_TOP;y--){let p=index(face+1,y),q=p-1;if(a[p]===SAND&&!a[q]&&!solid[q]&&rand(s)<.35){a[q]=SAND;a[p]=0}}
}
// A load must touch the piston and have blocked or saturated lower capacity.
const visit=new Uint8Array(N),queue=new Int32Array(N),JAM_DELAY=12;
function contactMeasure(s,solid=buildSolid(s)){
 let x=s.wall+3,rows=0,weight=0,a=s.cells,head=0,tail=0,free=0,occupied=0,outlet=false;
 visit.fill(0);
 const gate=s.nextWave-s.tick<=GATE_SEAL&&s.gates?.length?new Set(s.gates):null;
 function push(q,p){if(q<0||q>=N||visit[q]||solid[q])return;
 if(gate&&p>=0&&gate.has(blockAt(q%W,q/W|0))&&blockAt(p%W,p/W|0)!==blockAt(q%W,q/W|0))return;
 visit[q]=1;queue[tail++]=q;}
 for(let y=WALL_TOP;y<WALL_BOTTOM;y++){let p=index(x,y);if(a[p]!==SAND||!(solid[p+W]||a[p+W]===SAND))continue;
 rows++;let dense=0;for(let k=1;k<=5;k++)if(a[p+k]===SAND)dense++;weight+=1+dense*.16;push(p,-1)}
 // Follow down and diagonal cells (the same directions as the actual gravity engine).
 // Lateral transmission is permitted only through contiguous, supported gravel.
 while(head<tail){let p=queue[head++],xx=p%W,y=p/W|0;
 if(y>=BY){if(a[p])occupied++;else free++}if(y===H-1){outlet=true;continue}
 push(p+W,p);if(xx>4)push(p+W-1,p);if(xx<67)push(p+W+1,p);
 if(a[p]===SAND&&(solid[p+W]||a[p+W]===SAND)){
 for(let d of [-1,1]){let q=p+d;if(xx+d>=4&&xx+d<68&&a[q]===SAND&&(solid[q+W]||a[q+W]===SAND))push(q,p)}
 }}
 // A geometrically open drain is not necessarily a free-flowing drain.
 // Moving air pockets in a dense pile are not usable bulk storage.
 const fill=occupied+free?occupied/(occupied+free):0;
 const fastRelief=(s.flowAvg||0)>Math.max(4,(s.inputAvg||0)+2.5,(s.tick<s.valveUntil?0:rate(s))+2.5);
 const congested=rows>=8&&occupied>=160&&fill>=.88&&!fastRelief;
 const packed=rows>=2&&((free===0&&!outlet&&(!fastRelief||rows>=8))||congested);
 return {rows,weight,free,occupied,fill,outlet,packed,congested,fastRelief,pressure:packed?clamp(weight/18,0,1):0}
}
function setContact(s,m){s.contact=m.rows;s.contactWeight=m.weight;s.lowerFree=m.free;s.lowerOccupied=m.occupied;s.lowerFill=m.fill;s.lowerOutlet=m.outlet;s.packed=m.packed;s.congested=m.congested;s.pressure=m.pressure}
// A LEFT step is permitted only on the same tick as measured direct contact.
// A RIGHT step may displace face grains exactly one cell into genuinely free space.
function returnClear(s,solid){if(s.wall>=WALL_MAX)return false;let x=s.wall+3;for(let y=WALL_TOP;y<WALL_BOTTOM;y++){let p=index(x,y);if(s.cells[p]&&(s.cells[p+1]||solid[p+1]))return false}return true}
function updateWall(s,solid){let before=contactMeasure(s,solid);setContact(s,before);s.jamTicks=before.packed?s.jamTicks+1:0;
if(before.rows>0)s.lastContactTick=s.tick;if(before.packed)s.quiet=0;else s.quiet++;
let period=Math.round([18,17,15][diff(s)]-(before.pressure*6));let delta=0;
if(before.packed&&s.jamTicks>=JAM_DELAY&&before.pressure>=.12&&s.wall>WALL_MIN&&s.tick-s.lastMove>=period)delta=-1;
else if(!before.packed&&s.quiet>=20&&returnClear(s,solid)&&s.tick-s.lastMove>=7)delta=1;
if(delta){let old=s.wall;if(delta>0){let x=old+3;for(let y=WALL_TOP;y<WALL_BOTTOM;y++){let p=index(x,y);if(s.cells[p]===SAND){s.cells[p]=0;s.cells[p+1]=SAND}}}s.wall+=delta;s.lastMove=s.tick;s.wallEvent={tick:s.tick,from:old,to:s.wall,rows:before.rows,p:before.pressure,packed:before.packed,congested:before.congested,free:before.free,occupied:before.occupied,fill:before.fill,outlet:before.outlet,fastRelief:before.fastRelief,jamTicks:s.jamTicks};let shiftedSolid=buildSolid(s);
// When a contacting grain pushes the piston one cell, settle it against the
// newly exposed face immediately if supported there. This conserves every grain
// and avoids displaying a visible empty gap at the instant of compression.
if(delta<0){let x=old+3;for(let y=WALL_BOTTOM-1;y>=WALL_TOP;y--){let p=index(x,y),q=p-1;if(s.cells[p]===SAND&&!s.cells[q]&&!shiftedSolid[q]&&(shiftedSolid[q+W]||s.cells[q+W]===SAND)){s.cells[q]=SAND;s.cells[p]=0}}}
let after=contactMeasure(s,shiftedSolid);setContact(s,after);if(!after.packed)s.jamTicks=0}
if(s.wall<=15&&s.packed&&s.jamTicks>=JAM_DELAY)s.crushTicks++;else s.crushTicks=Math.max(0,s.crushTicks-2);
}
function chamberWidth(s){return s.wall-4}
function pressureBand(s){return s.wall<=15&&s.packed?'critical':s.packed&&s.pressure>=.58?'danger':s.packed?'warning':s.wall<30?'hold':'safe'}
function cellEmpty(s,k){if(s.tiles[k])return false;let bx=BX+k%C*T,by=BY+(k/C|0)*T;for(let y=by;y<by+T;y++)for(let x=bx;x<bx+T;x++)if(s.cells[index(x,y)])return false;return true}
// Find open connected passages, then reserve their bottom exit tiles. Prioritise
// actual through-routes, flowing outlets and full-width drains. A two-second warning
// precedes safe closure; accumulated sand is never overwritten.
function chooseGates(s){
 let seen=new Set(),queue=[];for(let c=0;c<C;c++)if(!s.tiles[c]){seen.add(c);queue.push(c)}
 for(let i=0;i<queue.length;i++)for(let n of neighbours(queue[i]))if(!s.tiles[n]&&!seen.has(n)){seen.add(n);queue.push(n)}
 let live=DRAIN_COLS.map(c=>(R-1)*C+c).filter(k=>!s.tiles[k]&&seen.has(k));
 const weight=k=>{let c=k%C,bx=BX+c*T,by=BY+(R-1)*T,n=0;for(let y=by;y<by+T;y++)for(let x=bx;x<bx+T;x++)n+=s.cells[index(x,y)];return (c===2||c===6||c===7?4:0)+n*.25-Math.abs(bx+3-sourceCenter(s))*.12};
 return live.sort((a,b)=>weight(b)-weight(a)).slice(0,[2,2,3][diff(s)]);
}
function chooseRefill(s){let opts=[];for(let k=0;k<C*R;k++)if(cellEmpty(s,k)&&!s.gates.includes(k)){let c=k%C,r=k/C|0,score=(c>=5?3:0)+(r===R-1?2:0)+(c===6||c===7?2:0)+rand(s)*5;opts.push([k,score])}opts.sort((a,b)=>b[1]-a[1]);return opts.slice(0,12+diff(s)*3).map(x=>x[0])}
function waveStep(s){
 if(s.tick===s.nextWave-GATE_WARN){s.gates=chooseGates(s);s.warning=[...s.gates,...chooseRefill(s)]}
 if(s.tick>=s.nextWave){
 let n=0,g=0;
 for(let k of [...new Set(s.warning)]){if(n>=7+diff(s)*2)break;if(cellEmpty(s,k)){
 let adjacent=neighbours(k).filter(j=>s.tiles[j]);s.tiles[k]=adjacent.length&&rand(s)<.65?s.tiles[adjacent[Math.floor(rand(s)*adjacent.length)]]:1+Math.floor(rand(s)*(4+diff(s)));
 n++;if(s.gates.includes(k))g++;
 }}
 s.wave++;s.waveAdded=n;s.waveGateAdded=g;s.gateAdded+=g;s.refills+=n;s.warning=[];s.gates=[];
 s.nextWave=s.tick+(n===0&&s.tiles.some(v=>!v)?90:waveInterval(s));
 }
}
function swim(s){let d=s.diver,t=s.tick/30,mid=(4+s.wall)/2,half=Math.max(0,(chamberWidth(s)-11)/2);let tx=mid+Math.sin(t*.9)*half*.66,ty=24+2.5*Math.sin(t*1.1);if(s.wall<=18){tx=mid;ty=22+1.3*Math.sin(t*2.1)}if(s.status==='won'){d.escaped=true;ty=16;tx=mid}
d.vx=d.vx*.78+clamp((tx-d.x)*.14,-.25,.25)*.22;d.vy=d.vy*.78+clamp((ty-d.y)*.14,-.22,.22)*.22;d.x=clamp(d.x+d.vx,mid-half,mid+half);d.y=clamp(d.y+d.vy,16,30)}
function goals(s){return s.status==='won'}
function exposure(s){return {wet:1,buried:0,waterRatio:1}}
function step(s,steps=1){if(s.status!=='playing')return;for(let n=0;n<steps&&s.status==='playing';n++){s.tick++;let prev=s.drainedSand,input=s.sandInput,solid=buildSolid(s);inject(s,solid);simulate(s,solid);s.inputAvg+=(s.sandInput-input-s.inputAvg)/20;s.flowAvg+=(s.drainedSand-prev-s.flowAvg)/20;updateWall(s,solid);swim(s);s.noFlow=prev===s.drainedSand?s.noFlow+1:0;
if(s.mode!=='zen'){s.health=Math.max(0,100-Math.round(s.crushTicks/60*100));if(s.crushTicks>=60){s.status='lost';s.lossReason='crush';s.health=0;break}}
if(timed(s)&&s.tick>=duration(s)){s.status='won';s.score+=1500+Math.round(chamberWidth(s)*30);s.diver.escaped=true;break}
waveStep(s);if(s.tick%30===0)s.score+=5;
}}
function start(s){if(s.status==='ready')s.status='playing';return s}
function serialize(s){return {...s,tiles:s.tiles.slice(),cells:Array.from(s.cells),tools:{...s.tools},diver:{...s.diver},warning:s.warning.slice(),gates:s.gates.slice(),drainPulse:s.drainPulse.slice(),wallEvent:s.wallEvent?{...s.wallEvent}:null}}
function valid(o){return !!o&&o.schema===4&&Object.hasOwn(MODES,o.mode)&&Object.hasOwn(DIFF,o.diff)&&['ready','playing','won','lost'].includes(o.status)&&Number.isInteger(o.stage)&&o.stage>=1&&o.stage<=999999&&Number.isInteger(o.wall)&&o.wall>=WALL_MIN&&o.wall<=WALL_MAX&&Number.isFinite(o.pressure)&&o.pressure>=0&&o.pressure<=1&&Number.isFinite(o.contactWeight)&&o.contactWeight>=0&&Number.isFinite(o.health)&&o.health>=0&&o.health<=100&&Array.isArray(o.tiles)&&o.tiles.length===C*R&&o.tiles.every(v=>Number.isInteger(v)&&v>=0&&v<=6)&&Array.isArray(o.cells)&&o.cells.length===N&&o.cells.every(v=>v===0||v===SAND)&&o.tools&&['blast','valve','drill'].every(k=>Number.isInteger(o.tools[k])&&o.tools[k]>=0&&o.tools[k]<=3)&&['tick','sandInput','drainedSand','score','cleared','combo','maxCombo','wave','nextWave','refills','waveAdded','contact','quiet','lastMove','crushTicks','valveUntil','sourceBlocked','noFlow','rng'].every(k=>Number.isSafeInteger(o[k])&&o[k]>=0)&&o.wave>=1&&Array.isArray(o.warning)&&o.warning.every(k=>Number.isInteger(k)&&k>=0&&k<C*R)&&(!('gates' in o)||Array.isArray(o.gates)&&o.gates.every(k=>Number.isInteger(k)&&k>=0&&k<C*R))&&['gateAdded','waveGateAdded'].every(k=>!(k in o)||Number.isSafeInteger(o[k])&&o[k]>=0)&&Array.isArray(o.drainPulse)&&o.drainPulse.length===2&&o.drainPulse.every(Number.isSafeInteger)&&o.diver&&['x','y','vx','vy'].every(k=>Number.isFinite(o.diver[k]))&&o.diver.x>=4&&o.diver.x<=o.wall&&o.diver.y>=16&&o.diver.y<=30}
function restore(o){if(!valid(o))return null;let migrated=!('gates' in o);let s={...serialize({...o,gates:o.gates||[],gateAdded:o.gateAdded||0,waveGateAdded:o.waveGateAdded||0,cells:new Uint8Array(o.cells)}),cells:new Uint8Array(o.cells)},solid=buildSolid(s),n=0;for(let i=0;i<N;i++){if(solid[i]&&s.cells[i])return null;n+=s.cells[i]}if(n+s.drainedSand!==s.sandInput)return null;if(o.model!==44){s.model=44;s.jamTicks=0;s.inputAvg=0;s.flowAvg=0;if(s.status==='playing'||s.status==='ready'){s.crushTicks=0;s.health=100;}setContact(s,contactMeasure(s,solid));s.wallEvent=null}
else if(!Number.isSafeInteger(s.jamTicks)||s.jamTicks<0||!Number.isSafeInteger(s.lowerFree)||s.lowerFree<0||typeof s.lowerOutlet!=='boolean'||typeof s.packed!=='boolean'||typeof s.congested!=='boolean'||!Number.isSafeInteger(s.lowerOccupied)||s.lowerOccupied<0||!Number.isFinite(s.lowerFill)||s.lowerFill<0||s.lowerFill>1||!Number.isFinite(s.inputAvg)||!Number.isFinite(s.flowAvg)||s.inputAvg<0||s.flowAvg<0)return null;
if(migrated){s.warning=[];s.gates=[];s.nextWave=Math.max(s.tick+GATE_WARN+1,Math.min(s.nextWave,s.tick+waveInterval(s)))}return s}
function dateKey(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function route(s){let d=Array(C*R).fill(Infinity),prev=Array(C*R).fill(-1),done=new Set(),cost=k=>s.tiles[k]?1/Math.min(7,group(s,k).length):.015;
let src=[];for(let c=0;c<C;c++){let x=BX+c*T+3;if(x<s.wall+3)continue;let load=0;for(let y=BY-8;y<BY;y++)for(let xx=BX+c*T;xx<BX+(c+1)*T;xx++)if(s.cells[index(xx,y)]===SAND)load++;src.push(c);d[c]=cost(c)+(56-load)*.012+Math.abs(x-sourceCenter(s))*.006}
while(done.size<C*R){let k=-1;for(let i=0;i<C*R;i++)if(!done.has(i)&&(k<0||d[i]<d[k]))k=i;if(k<0)break;done.add(k);for(let j of neighbours(k)){let v=d[k]+cost(j)+(j<k-C+1?.18:0);if(v<d[j]){d[j]=v;prev[j]=k}}}
let drainCols=[1,2,3,6,7,8],dest=drainCols.map(c=>(R-1)*C+c),end=dest.reduce((a,b)=>d[a]<=d[b]?a:b),path=[];for(let k=end;k>=0;k=prev[k])path.unshift(k);return path}
function hint(s){let p=route(s),k=p.find(k=>s.tiles[k]);if(k!==undefined)return k;let best=-1,b=-Infinity;for(let i=0;i<C*R;i++){if(!s.tiles[i])continue;let c=i%C,r=i/C|0,v=group(s,i).length*3+(c>=5?5:0)+(r===0?4:0)+neighbours(i).filter(j=>!s.tiles[j]).length*2;if(v>b){b=v;best=i}}return best}
function flowState(s){return s.status==='won'?'rescued':s.sourceBlocked>30?'blocked':s.noFlow>90?'stalled':'flowing'}
return {W,H,N,T,C,R,BX,BY,SAND,WATER,WALL_MIN,WALL_MAX,WALL_TOP,WALL_BOTTOM,MODES,DIFF,fixedFor,buildSolid,gridSolid,blockAt,make,start,step,use,aid,group,serialize,restore,valid,dateKey,hint,flowState,sourceCenter,supplyNeeded,contactMeasure,pressureBand,chamberWidth,timed,duration,goals,exposure,rate,waveInterval,chooseGates}
});
