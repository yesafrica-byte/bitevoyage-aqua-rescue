/* AQUA RESCUE 4.5 – Match & Cascade. Layered on the unchanged V4.4 physics.
   Tile colour recovery never moves blocks, creates solids or erases grains. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./sand-engine-v44.js'));
 else root.AquaPhysics=factory(root.AquaPhysics);
})(globalThis,function(B){
 'use strict';
 const {C,R}=B,COUNT=C*R,WINDOW=75,MAX_CHAIN=9,cache=new WeakMap();
 const int=(x,lo,hi,fallback=lo)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi?x:fallback;
 const norm=s=>s.mode==='zen'?1:({easy:1,normal:2,hard:3}[s.diff]||1);
 const neighbours=k=>[k%C>0?k-1:-1,k%C<C-1?k+1:-1,k>=C?k-C:-1,k<COUNT-C?k+C:-1].filter(i=>i>=0);
 function state(s){
   if(!s.puzzle||s.puzzle.revision!==1)s.puzzle={revision:1,chain:0,peak:0,last:-WINDOW-1,recolors:0,lastRefresh:-WINDOW-1};
   return s.puzzle;
 }
 function sanitize(s){
   const p=s.puzzle||{};
   s.puzzle={revision:1,chain:int(p.chain,0,MAX_CHAIN),peak:int(p.peak,0,MAX_CHAIN),last:int(p.last,-WINDOW-1,s.tick,-WINDOW-1),
   recolors:int(p.recolors,0,Number.MAX_SAFE_INTEGER),lastRefresh:int(p.lastRefresh,-WINDOW-1,s.tick,-WINDOW-1)};
   const q=s.puzzle;if(s.tick-q.last>=WINDOW||q.last<0)q.chain=0;q.peak=Math.max(q.peak,q.chain);
 }
 function analysis(s){
   const normal=norm(s),sig=normal+'|'+s.tiles.join(''),prior=cache.get(s);
   if(prior?.sig===sig)return prior.value;
   const groups=[],seen=new Set(),occupied=[];
   for(let k=0;k<COUNT;k++)if(s.tiles[k]){
      occupied.push(k);if(!seen.has(k)){let g=B.group(s,k);g.forEach(i=>seen.add(i));groups.push(g)}
   }
   let need=normal,components=[];
   // Only lower the requirement if the occupied geometry itself cannot form a
   // normal group, NOT merely because the colours currently do not match.
   if(!groups.some(g=>g.length>=normal)&&occupied.length){
      const visit=new Set();let max=0;
      for(const k of occupied)if(!visit.has(k)){
         const q=[k];visit.add(k);
         for(let i=0;i<q.length;i++)for(const j of neighbours(q[i]))if(s.tiles[j]&&!visit.has(j)){visit.add(j);q.push(j)}
         components.push(q);max=Math.max(max,q.length);
      }
      need=Math.min(normal,max);
   }
   const value={normal,need,emergency:need<normal,groups,legal:groups.filter(g=>g.length>=need),occupied,components};
   cache.set(s,{sig,value});return value;
 }
 function ensure(s){
   const a=analysis(s),p=state(s);
   if(!a.occupied.length||a.legal.length)return false;
   // Guaranteed recovery. Shuffle only colours of occupied cells with a
   // separate deterministic stream (never advance the sand engine's RNG).
   const colours=a.occupied.map(k=>s.tiles[k]);
   let x=(s.seed^Math.imul(s.wave+1,0x9e3779b1)^Math.imul(p.recolors+1,0x85ebca6b)^s.tick)>>>0||1;
   const rand=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296};
   for(let i=colours.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[colours[i],colours[j]]=[colours[j],colours[i]]}
   a.occupied.forEach((k,i)=>{s.tiles[k]=colours[i]});
   if(!analysis(s).legal.length){
     // Even if no colour occurs often enough, seed one connected group.
     // Select a viable right/bottom component for useful drainage.
     const rank=k=>k%C*2+Math.floor(k/C)+((k%C===6||k%C===7)?4:0);
     const pick=a.components.filter(g=>g.length>=a.need).sort((g,h)=>Math.max(...h.map(rank))-Math.max(...g.map(rank)))[0];
     if(!pick)throw Error('recoverable match component missing');
     const allowed=new Set(pick),q=[pick.slice().sort((j,k)=>rank(k)-rank(j))[0]],seen=new Set(q);
     for(let i=0;i<q.length&&q.length<a.need;i++)for(const j of neighbours(q[i]))if(allowed.has(j)&&!seen.has(j)){seen.add(j);q.push(j);if(q.length===a.need)break;}
     const col=s.tiles[q[0]];q.forEach(k=>{s.tiles[k]=col});
   }
   if(!analysis(s).legal.length)throw Error('no legal match after recovery');
   p.recolors++;p.lastRefresh=s.tick;return true;
 }
 function expire(s){const p=state(s);if(p.chain&&s.tick-p.last>=WINDOW)p.chain=0;}
 function make(...args){let s=B.make(...args);state(s);ensure(s);return s;}
 function restore(o){let s=B.restore(o);if(!s)return null;sanitize(s);if(s.status==='ready'||s.status==='playing')ensure(s);return s;}
 function serialize(s){const o=B.serialize(s);o.puzzle={...state(s)};return o;}
 function start(s){B.start(s);if(s.status==='playing')ensure(s);return s;}
 function step(s,n=1){
   for(let i=0;i<n&&s.status==='playing';i++){
      const wave=s.wave;B.step(s,1);expire(s);
      if(s.status==='playing'&&s.wave!==wave)ensure(s);
   }
 }
 function multiplier(chain){return 1+Math.max(0,Math.min(MAX_CHAIN,chain)-1)*.25;}
 function use(s,k,tool=''){
   if(s.status!=='playing'||!Number.isInteger(k)||k<0||k>=COUNT)return {ok:false,why:'tile'};
   if(tool&&tool!=='blast'&&tool!=='drill')return {ok:false,why:'tool'};
   const a=analysis(s),g=B.group(s,k);
   if(!tool&&g.length&&g.length<a.need)return {ok:false,why:'match',need:a.need,group:g};
   const before=s.score,r=B.use(s,k,tool);if(!r.ok)return r;
   const p=state(s);expire(s);let reward='',bonus=0;
   // Single blocks, emergency moves and tools are useful but cannot farm streaks.
   if(!tool&&!a.emergency&&r.removed.length>=2){
     const previous=p.chain;
     p.chain=Math.min(MAX_CHAIN,p.chain+1);p.last=s.tick;p.peak=Math.max(p.peak,p.chain);
     bonus=Math.round((s.score-before)*(multiplier(p.chain)-1));s.score+=bonus;
     const milestone=({3:['drill',3,'굴착'],5:['blast',3,'폭탄'],7:['valve',2,'밸브']})[p.chain];
     if(p.chain>previous&&milestone&&s.tools[milestone[0]]<milestone[1]){s.tools[milestone[0]]++;reward=milestone[2];}
   }
   let refreshed=ensure(s);
   return {...r,bonus,reward,refreshed,chain:p.chain,emergency:analysis(s).emergency};
 }
 function hint(s){
   const a=analysis(s);if(!a.legal.length)return -1;
   const k=B.hint(s);if(k>=0&&B.group(s,k).length>=a.need)return k;
   // Prefer reachable legal matches near the original drain hint.
   const distance=i=>k<0?0:Math.abs(i%C-k%C)+Math.abs(Math.floor(i/C)-Math.floor(k/C));
   let best=-1,score=-Infinity;
   for(const g of a.legal)for(const i of g){const v=g.length*1.5-distance(i)*3+(i%C>=5?3:0)+Math.floor(i/C)*.25;if(v>score){best=i;score=v;}}
   return best;
 }
 function puzzleInfo(s){
   const a=analysis(s),p=state(s),chain=p.chain&&s.tick-p.last<WINDOW?p.chain:0;
   return {required:a.normal,minimum:a.need,emergency:a.emergency,groups:a.legal.length,occupied:a.occupied.length,chain,
   peakChain:p.peak,multiplier:multiplier(chain),time:chain?Math.max(0,WINDOW-(s.tick-p.last))/WINDOW:0,recolors:p.recolors,refreshedAt:p.lastRefresh};
 }
 return {...B,make,restore,serialize,start,step,use,hint,puzzleInfo,ensurePlayable:ensure,CHAIN_WINDOW:WINDOW};
});
