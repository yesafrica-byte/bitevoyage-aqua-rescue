(function(root,factory){let a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.AquaArt=a})(globalThis,function(){
'use strict';
const G=10,W=720,H=940;
const colors=[null,['#b9fff5','#26c9bb','#087785'],['#ffcad4','#ec5f88','#992c54'],['#fff0ad','#e9af43','#a46624'],['#efdaff','#a58bf2','#5441a0'],['#d8ffc9','#63d295','#267e58'],['#c5e8ff','#5bb5ed','#2b5f99'],['#e3eaf4','#9da9bc','#52667d']];
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function poly(c,pts,fill){c.beginPath();for(let i=0;i<pts.length;i++){let p=pts[i];if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath();c.fillStyle=fill;c.fill()}
function text(c,s,x,y,size,color,align='left'){c.font='bold '+size+'px system-ui, sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function marble(c,x,y,v){let k=(x*73+y*41)%7;c.fillStyle=['#a9bbc2','#c0c9c6','#8e9b9e','#b2b0a3','#c8bd9d','#899ba5','#a6afb3'][k];c.beginPath();c.ellipse(x*G+5,y*G+5,4.8,4.4,(x+y)*.17,0,Math.PI*2);c.fill();c.fillStyle='#eef4df55';c.beginPath();c.ellipse(x*G+3.5,y*G+3.3,2,1.1,-.3,0,Math.PI*2);c.fill()}
function diver(c,x,y,t,status){
c.save();c.translate(x,y);c.rotate(status==='won'?-0.19:Math.sin(t*.9)*.10);
let body=c.createLinearGradient(-35,-10,30,60);body.addColorStop(0,'#ffdf87');body.addColorStop(.55,'#e7a744');body.addColorStop(1,'#985222');
c.lineWidth=13;c.strokeStyle='#d8a64f';c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-13,50);c.lineTo(-29,77+Math.sin(t*4)*11);c.lineTo(-45,85);c.moveTo(14,50);c.lineTo(30,77-Math.sin(t*4)*11);c.lineTo(46,83);c.stroke();c.strokeStyle='#45596c';c.lineWidth=11;c.beginPath();c.moveTo(-40,85);c.lineTo(-55,85);c.moveTo(42,83);c.lineTo(57,83);c.stroke();
rr(c,-38,-5,23,58,10);c.fillStyle='#7c9da9';c.fill();c.strokeStyle='#c8e7e9';c.lineWidth=2;c.stroke();
rr(c,-26,-3,52,61,17);c.fillStyle=body;c.fill();c.strokeStyle='#ffdf96';c.lineWidth=2;c.stroke();
c.strokeStyle='#efa94d';c.lineWidth=12;c.beginPath();c.moveTo(-23,10);c.lineTo(-40,22+Math.sin(t*4)*12);c.lineTo(-48,8);c.moveTo(24,12);c.lineTo(43,8-Math.sin(t*4)*12);c.lineTo(49,-7);c.stroke();
c.fillStyle='#435c66';rr(c,-19,33,38,12,4);c.fill();c.fillStyle='#9ff6e3';rr(c,-8,34,15,7,2);c.fill();
let helm=c.createLinearGradient(-29,-55,29,10);helm.addColorStop(0,'#f5e4b8');helm.addColorStop(.56,'#b7b99b');helm.addColorStop(1,'#627d8b');c.fillStyle=helm;c.beginPath();c.arc(0,-25,30,0,Math.PI*2);c.fill();c.lineWidth=2;c.strokeStyle='#e4f3e7';c.stroke();
let glass=c.createLinearGradient(-21,-47,19,-4);glass.addColorStop(0,'#c7ffef');glass.addColorStop(.43,'#71cde0');glass.addColorStop(1,'#144b70');c.fillStyle=glass;rr(c,-23,-47,46,41,18);c.fill();c.strokeStyle='#284d63';c.lineWidth=3;c.stroke();
c.fillStyle='#feead4';c.beginPath();c.ellipse(0,-24,13,15,0,0,Math.PI*2);c.fill();c.fillStyle='#345b68';for(let x of [-5,5]){c.beginPath();c.arc(x,-26,2,0,Math.PI*2);c.fill()}c.strokeStyle='#4e6871';c.lineWidth=2;c.beginPath();c.arc(0,-21,4,0,Math.PI);c.stroke();c.strokeStyle='#ffffff9c';c.lineWidth=3;c.beginPath();c.arc(-2,-27,20,3.6,4.8);c.stroke();
c.restore()}
function gem(c,x,y,v,highlight){let cl=colors[v]||colors[1],w=80,h=80;rr(c,x+2,y+2,w-4,h-4,11);let g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,cl[0]);g.addColorStop(.43,cl[1]);g.addColorStop(1,cl[2]);c.fillStyle=g;c.fill();c.strokeStyle=cl[0];c.lineWidth=1.4;c.stroke();poly(c,[[x+14,y+5],[x+64,y+5],[x+75,y+15],[x+41,y+29],[x+5,y+15]],'#ffffff48');poly(c,[[x+6,y+64],[x+41,y+55],[x+74,y+64],[x+64,y+74],[x+14,y+74]],'#00172b32');c.fillStyle='#fffbd2cb';let cx=x+40,cy=y+40;
if(v===1)poly(c,[[cx,cy-14],[cx+14,cy],[cx,cy+14],[cx-14,cy]],'#eafff3b8');
else if(v===2){c.beginPath();c.arc(cx,cy,13,0,Math.PI*2);c.fill()}
else if(v===3)poly(c,[[cx,cy-17],[cx+5,cy-5],[cx+17,cy],[cx+5,cy+5],[cx,cy+17],[cx-5,cy+5],[cx-17,cy],[cx-5,cy-5]],'#fff9c8d8');
else if(v===4){poly(c,Array.from({length:6},(_,i)=>[cx+14*Math.cos(i*Math.PI/3),cy+14*Math.sin(i*Math.PI/3)]),'#fff1ffc9')}
else if(v===5){rr(c,cx-13,cy-13,26,26,3);c.fill()}
else if(v===6)poly(c,[[cx,cy-14],[cx+14,cy+13],[cx-14,cy+13]],'#f2ffffc9');
else {rr(c,cx-16,cy-7,32,25,4);c.fill();c.strokeStyle='#f8ffff';c.lineWidth=5;c.beginPath();c.arc(cx,cy-7,10,Math.PI,0);c.stroke()}
if(highlight){c.strokeStyle='#fbffac';c.lineWidth=5;rr(c,x+4,y+4,72,72,10);c.stroke()}}
function paint(c,s,E,{hint=[],fx=[],time=s.tick/30,quality=true}={}){
c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);let bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#183e50');bg.addColorStop(.48,'#0b2c41');bg.addColorStop(1,'#071a2b');c.fillStyle=bg;c.fillRect(0,0,W,H);
c.save();c.globalAlpha=.14;c.fillStyle='#a6e9df';for(let i=0;i<7;i++)poly(c,[[i*110-80,0],[i*110-55,0],[i*110+80,480],[i*110+20,480]],'#ace5eb');c.restore();
c.strokeStyle='#5a94a1';c.lineWidth=3;rr(c,45,59,255,420,18);c.stroke();c.fillStyle='#061b2d52';rr(c,45,59,255,420,18);c.fill();
// actual fluid cells and surface edges. No decorative substitute for the simulation.
let a=s.cells;
for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++){let p=y*E.W+x;if(a[p]===E.WATER){c.fillStyle=y<30?'#36bbded0':'#198ebcce';c.fillRect(x*G,y*G,G+.25,G+.25);if(y===0||a[p-E.W]!==E.WATER){c.fillStyle='#94edfa';c.fillRect(x*G,y*G,G,1.5)}}}
let ex=E.exposure(s);
// Real swimmer position is updated by the physics engine.
if(s.diver){c.save();c.translate(s.diver.x*G,s.diver.y*G);c.rotate(Math.max(-.18,Math.min(.18,s.diver.vx*.7)));diver(c,0,0,time,s.status);c.restore()}
if(E.goals(s)){c.strokeStyle='#a9ffdd';c.lineWidth=4;rr(c,76,91,184,79,10);c.stroke();text(c,'↑',255,113,23,'#b9ffe1','center')}
for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++)if(a[y*E.W+x]===E.SAND){if(quality)marble(c,x,y);else{c.fillStyle=['#a5b8ba','#bdc2b9','#929fa0'][(x+y*3)%3];c.beginPath();c.arc(x*G+5,y*G+5,4.7,0,Math.PI*2);c.fill()}}
for(let i=0;i<(quality?12:5);i++){let x=85+(i*61%175),y=459-((time*23+i*41)%345);if(a[Math.floor(y/G)*E.W+Math.floor(x/G)]===E.WATER){c.strokeStyle='#b7f9f7a8';c.lineWidth=1.2;c.beginPath();c.arc(x,y,2+i%4,0,Math.PI*2);c.stroke()}}
// Titanium frame and baffles.
let fixed=E.fixedFor(s);for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++)if(fixed[y*E.W+x]){c.fillStyle=(x+y)%4===0?'#567382':'#3c596b';c.fillRect(x*G,y*G,G,G);if(y===0||!fixed[(y-1)*E.W+x]){c.fillStyle='#94aeb7';c.fillRect(x*G,y*G,G,2)}}
c.strokeStyle='#85c0c8';c.lineWidth=2;c.strokeRect(41,198,259,279);
c.fillStyle='#091d2dbd';rr(c,55,E.goals(s)?25:69,220,36,8);c.fill();text(c,s.diver?.escaped?'RESCUED':E.goals(s)?'SWIM TO EXIT':ex.buried>.08?'BURIAL RISK':ex.wet>.17?'SUBMERGED':'AIR AVAILABLE',165,E.goals(s)?43:87,18,ex.wet>.17?'#ffd191':'#a2f3cf','center');
// Conveyor header and glowing source outlet.
let hopper=c.createLinearGradient(430,0,570,70);hopper.addColorStop(0,'#92acb5');hopper.addColorStop(1,'#385566');poly(c,[[420,0],[560,0],[550,28],[536,34],[444,34],[429,25]],hopper);let blocked=E.flowState(s)==='blocked';text(c,blocked?'JAMMED':!E.supplyNeeded(s)?'COMPLETE':'SEDIMENT',490,14,16,blocked?'#ffd19c':'#eef7ec','center');
if(s.status==='playing'&&E.supplyNeeded(s)){c.fillStyle=blocked?'#ffb97a':'#a9ffe4';c.beginPath();c.arc(550,15,4+(blocked?1.5*Math.sin(time*6):0),0,Math.PI*2);c.fill()}

// tile surfaces contain the real per-cell collision footprint.
for(let k=0;k<40;k++)if(s.tiles[k])gem(c,(E.BX+k%E.C*E.T)*G,(E.BY+(k/E.C|0)*E.T)*G,s.tiles[k],hint.includes(k));
for(let [side,i] of [120,440].entries()){let live=s.tick-(s.drainPulse?.[side]??-1000)<20;rr(c,i+3,912,154,25,8);c.fillStyle=live?'#237b73':'#0d3543';c.fill();c.strokeStyle=live?'#c4ffbd':'#7cebd2';c.lineWidth=live?4:3;c.stroke();text(c,live?'▼ FLOWING':'▼ DRAIN',i+80,925,15,live?'#e4ffdf':'#a5f5e0','center')}
for(let p of fx){c.globalAlpha=Math.max(0,p.life*2);c.fillStyle=p.color;c.fillRect(p.x,p.y,p.r,p.r)}c.globalAlpha=1;
c.restore();
}
return{paint,W,H,colors}
});
