(function(root,factory){let a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.AquaArt=a})(globalThis,function(){
'use strict';
const G=10,W=720,H=940;
const colors=[null,['#b9fff5','#26c9bb','#087785'],['#ffcad4','#ec5f88','#992c54'],['#fff0ad','#e9af43','#a46624'],['#efdaff','#a58bf2','#5441a0'],['#d8ffc9','#63d295','#267e58'],['#c5e8ff','#5bb5ed','#2b5f99'],['#e3eaf4','#9da9bc','#52667d']];
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function poly(c,pts,fill){c.beginPath();for(let i=0;i<pts.length;i++){let p=pts[i];if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath();c.fillStyle=fill;c.fill()}
function text(c,s,x,y,size,color,align='left'){c.font='bold '+size+'px system-ui, sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function marble(c,x,y,v){let k=(x*73+y*41)%7;c.fillStyle=['#b9ad8f','#ddd0b4','#9c916f','#c5ad83','#ded0a3','#a69b87','#c4b8a1'][k];c.beginPath();c.ellipse(x*G+5,y*G+5,4.8,4.4,(x+y)*.17,0,Math.PI*2);c.fill();c.fillStyle='#eef4df55';c.beginPath();c.ellipse(x*G+3.5,y*G+3.3,2,1.1,-.3,0,Math.PI*2);c.fill()}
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
c.fillStyle='#feead4';c.beginPath();c.ellipse(0,-24,13,15,0,0,Math.PI*2);c.fill();c.fillStyle='#345b68';for(let x of [-5,5]){c.beginPath();c.arc(x,-26,2,0,Math.PI*2);c.fill()}c.strokeStyle='#4e6871';c.lineWidth=2;c.beginPath();if(status==='danger')c.arc(0,-17,4,Math.PI,Math.PI*2);else c.arc(0,-21,4,0,Math.PI);c.stroke();c.strokeStyle='#ffffff9c';c.lineWidth=3;c.beginPath();c.arc(-2,-27,20,3.6,4.8);c.stroke();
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
c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
let bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#235568');bg.addColorStop(.5,'#103a50');bg.addColorStop(1,'#061e30');c.fillStyle=bg;c.fillRect(0,0,W,H);
for(let i=0;i<5;i++)poly(c,[[i*160-55,0],[i*160-28,0],[i*160+100,420],[i*160+40,420]],'#a8f1ed10');
let x0=40,top=60,end=E.BY*G,wallX=s.wall*G,roomW=wallX-x0,band=E.pressureBand(s),danger=band==='critical'||band==='danger',accent=band==='critical'?'#ff8175':band==='danger'?'#ffb375':band==='warning'?'#f5d981':'#9cf4e1';
let steel=c.createLinearGradient(0,0,40,0);steel.addColorStop(0,'#1d3443');steel.addColorStop(.4,'#849dad');steel.addColorStop(.58,'#365a6a');steel.addColorStop(1,'#172e40');
c.fillStyle=steel;c.fillRect(0,0,40,H);c.save();c.translate(720,0);c.scale(-1,1);c.fillRect(0,0,40,H);c.restore();
for(let x of [19,701])for(let y=20;y<H;y+=90){c.fillStyle='#0f2c3d';c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();c.strokeStyle='#a9c6cf';c.lineWidth=1.7;c.stroke();c.fillStyle='#688e9c';c.fillRect(x-4,y-1,8,2)}
let fixed=E.fixedFor(s);for(let y=0;y<E.H;y++)for(let x=4;x<68;x++)if(fixed[y*E.W+x]){c.fillStyle='#527385';c.fillRect(x*G,y*G,G,G);c.fillStyle='#afd0ce';c.fillRect(x*G,y*G,G,2)}
// Sealed acrylic tank. Water is a visual volume, never a cellular particle.
c.save();rr(c,x0+2,top+2,roomW-4,end-top-4,9);c.clip();
let glass=c.createLinearGradient(x0,top,wallX,end);glass.addColorStop(0,'#365f73');glass.addColorStop(.45,'#123748');glass.addColorStop(1,'#0c2539');c.fillStyle=glass;c.fillRect(x0,top,roomW,end-top);
let surface=end-Math.min((end-top)*.94,(end-top)*.64*(26/E.chamberWidth(s)));
let water=c.createLinearGradient(0,surface,0,end);water.addColorStop(0,'#48cde0b8');water.addColorStop(.32,'#178eb9db');water.addColorStop(1,'#075481');c.beginPath();c.moveTo(x0,end);c.lineTo(x0,surface);for(let xx=x0;xx<=wallX;xx+=4)c.lineTo(xx,surface+Math.sin(xx*.045+time*2)*2);c.lineTo(wallX,end);c.closePath();c.fillStyle=water;c.fill();
c.strokeStyle='#9cebf4';c.lineWidth=2;c.beginPath();for(let xx=x0;xx<=wallX;xx+=4){let yy=surface+Math.sin(xx*.045+time*2)*2;if(xx===x0)c.moveTo(xx,yy);else c.lineTo(xx,yy)}c.stroke();
for(let i=0;i<(quality?11:4);i++){let bx=x0+5+(i*71%Math.max(8,roomW-10)),by=end-((time*19+i*37)%(end-surface));c.strokeStyle='#cfffff70';c.lineWidth=1.4;c.beginPath();c.arc(bx,by,2+i%4,0,Math.PI*2);c.stroke()}
if(s.diver){c.save();c.translate(s.diver.x*G,s.diver.y*G);c.scale(Math.min(.92,(roomW-10)/130),.92);diver(c,0,0,time*(danger?1.7:1),danger&&s.status==='playing'?'danger':s.status);c.restore()}
poly(c,[[x0,top],[x0+15,top],[wallX-40,end],[wallX-55,end]],'#c9ffff19');
c.restore();c.strokeStyle=accent;c.lineWidth=3;rr(c,x0+1,top+1,roomW-2,end-top-2,9);c.stroke();c.strokeStyle='#d4fffc70';c.lineWidth=1;c.strokeRect(x0+7,top+7,roomW-14,end-top-14);
// Frame, spring rail and sealed base visually distinct from removable crystals.
for(let yy of [top-9,end-7]){let metal=c.createLinearGradient(0,yy,0,yy+10);metal.addColorStop(0,'#c6dedf');metal.addColorStop(.45,'#678e9c');metal.addColorStop(1,'#28495b');c.fillStyle=metal;c.fillRect(x0,yy,roomW+30,9)}
c.fillStyle='#102939';c.fillRect(x0,end-5,roomW,5);c.fillStyle='#b3e7e0';c.fillRect(x0,end-5,roomW,1.5);c.strokeStyle='#688da0';c.lineWidth=2;c.beginPath();c.moveTo(x0,top-15);c.lineTo(330,top-15);c.stroke();for(let i=50;i<330;i+=20){c.fillStyle='#82a8ad';c.fillRect(i,top-20,1,5)}
// True grains and supported contact markers: no fabricated pressure visuals.
let a=s.cells,solid=E.buildSolid(s),face=s.wall+3;
for(let y=0;y<E.H;y++)for(let x=4;x<68;x++)if(a[y*E.W+x]===E.SAND){if(quality)marble(c,x,y);else{c.fillStyle=['#d0b98d','#c5b79a','#ab9d80'][(x+y*3)%3];c.beginPath();c.arc(x*G+5,y*G+5,4.6,0,Math.PI*2);c.fill()}if(x===face&&y>=E.WALL_TOP&&y<E.WALL_BOTTOM&&(solid[(y+1)*E.W+x]||a[(y+1)*E.W+x])){c.strokeStyle='#ffe196';c.lineWidth=1.5;c.beginPath();c.arc(x*G+5,y*G+5,4.6,0,Math.PI*2);c.stroke()}}
let pg=c.createLinearGradient(wallX,0,wallX+30,0);pg.addColorStop(0,'#b2c9cf');pg.addColorStop(.18,'#637e8b');pg.addColorStop(.5,danger?'#8c5043':'#37576b');pg.addColorStop(.86,'#426778');pg.addColorStop(1,'#d1e1dc');c.fillStyle=pg;c.fillRect(wallX,top,30,end-top);
for(let y=top+4;y<end-16;y+=27){poly(c,[[wallX+4,y],[wallX+24,y+9],[wallX+24,y+15],[wallX+4,y+6]],danger?'#f8b56b':'#9baeb0')}
c.fillStyle=accent;c.fillRect(wallX,top,3,end-top);
for(let y=E.WALL_TOP;y<E.WALL_BOTTOM;y++)if(a[y*E.W+face]===E.SAND&&(solid[(y+1)*E.W+face]||a[(y+1)*E.W+face]===E.SAND)){c.fillStyle='#ffdc80';c.fillRect(wallX+27,y*10,3,10)}
let label=s.status==='won'?'RESCUED':s.status==='lost'?'CRUSHED':s.contact>0?(danger?'CRITICAL CONTACT':'SAND CONTACT'):band==='safe'?'SEALED / SAFE':'CLEARANCE / HOLD';
rr(c,45,8,283,29,7);c.fillStyle='#061d2de6';c.fill();text(c,label,186,23,16,accent,'center');
if(s.crushTicks>0&&s.mode!=='zen'){rr(c,350,60,315,32,8);c.fillStyle='#592f35e8';c.fill();text(c,'CRUSH  '+Math.max(0,((60-s.crushTicks)/30)).toFixed(1)+'s',507,76,17,'#ffd0b0','center')}
let cx=E.sourceCenter(s)*G,hopper=c.createLinearGradient(cx-60,0,cx+60,32);hopper.addColorStop(0,'#9fbfcb');hopper.addColorStop(.45,'#28495b');hopper.addColorStop(1,'#769ba9');poly(c,[[cx-63,0],[cx+63,0],[cx+45,33],[cx-45,33]],hopper);
c.fillStyle='#091e2b';c.fillRect(cx-45,28,90,6);text(c,s.tick<s.valveUntil?'VALVE CLOSED':s.sourceBlocked>30?'INLET BLOCKED':s.status==='won'?'RESCUED':s.status==='lost'?'STOPPED':'SAND ×'+E.rate(s),cx,13,14,'#e8f7ec','center');
// Each crystal is a precise 7x7-cell obstruction, not merely decoration.
for(let k=0;k<E.C*E.R;k++){let x=(E.BX+k%E.C*E.T)*G,y=(E.BY+(k/E.C|0)*E.T)*G;if(s.tiles[k]){c.save();c.translate(x,y);c.scale(.875,.875);gem(c,0,0,s.tiles[k],hint.includes(k));c.restore()}else if(s.warning.includes(k)){let gate=s.gates.includes(k),sealed=gate&&s.nextWave-s.tick<=30;c.strokeStyle=gate?'#ffad69':'#ffdc84b0';c.lineWidth=gate?4:2;c.setLineDash([7,5]);rr(c,x+4,y+4,62,62,8);c.stroke();c.setLineDash([]);if(gate){if(sealed){c.fillStyle='#ff986b';c.fillRect(x+3,y+3,64,6);c.fillRect(x+3,y+3,5,64);c.fillRect(x+62,y+3,5,64)}text(c,sealed?'CLOSING':'CLOSE',x+35,y+35,12,'#ffe2af','center')}else text(c,'+',x+35,y+35,24,'#ffdc847a','center')}}
for(let [side,pos] of [[0,[120,180]],[1,[430,190]]]){let [x,w]=pos,live=s.tick-s.drainPulse[side]<20;rr(c,x+2,918,w-4,19,6);c.fillStyle=live?'#238d82':'#103b49';c.fill();c.strokeStyle=live?'#afffdb':'#81ddce';c.lineWidth=2;c.stroke();text(c,live?'▼ FLOWING':'▼ SAND DRAIN',x+w/2,927,12,'#c2fff2','center')}
for(let p of fx){c.globalAlpha=Math.max(0,p.life*2);c.fillStyle=p.color;c.fillRect(p.x,p.y,p.r,p.r)}c.globalAlpha=1;c.restore()
}
return{paint,W,H,colors}
});
