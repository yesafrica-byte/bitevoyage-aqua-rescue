(function(root,factory){let a=factory();if(typeof module==='object'&&module.exports)module.exports=a;else root.AquaArt=a})(globalThis,function(){
'use strict';
const G=10,W=720,H=940;
const colors=[null,['#b9fff5','#26c9bb','#087785'],['#ffcad4','#ec5f88','#992c54'],['#fff0ad','#e9af43','#a46624'],['#efdaff','#a58bf2','#5441a0'],['#d8ffc9','#63d295','#267e58'],['#c5e8ff','#5bb5ed','#2b5f99'],['#e3eaf4','#9da9bc','#52667d']];
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function poly(c,pts,fill){c.beginPath();for(let i=0;i<pts.length;i++){let p=pts[i];if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath();c.fillStyle=fill;c.fill()}
function text(c,s,x,y,size,color,align='left'){c.font='bold '+size+'px system-ui, sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
// Eight deterministic, shaded gravel sprites; rasterized once, reused per frame.
const stones=[];
function makeLayer(c,w,h){
 try {
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
 if(typeof document!=='undefined'){let a=document.createElement('canvas');a.width=w;a.height=h;if(a.getContext)return a}
 return new c.canvas.constructor(w,h)
 }catch(e){return null}
}
function stone(c,k,x,y){
 let palette=[['#dbe4e8','#899ca9','#3e5262'],['#bfcbd4','#74899a','#314351'],['#e3e8e8','#9ba8b1','#536373'],['#c1d3df','#8096ac','#354b60'],['#bec8c8','#768887','#3c5256'],['#cdd6e4','#8b9ab1','#3d4c66'],['#e4dccb','#a39b88','#595960'],['#c6d1db','#8093a1','#415765']][k];
 c.save();c.translate(x,y);c.rotate((k-3.5)*.22);
 c.fillStyle='#00000055';c.beginPath();c.ellipse(.4,1,4.95,4.6,0,0,Math.PI*2);c.fill();
 let g=c.createRadialGradient(-1.9,-2.9,.3,0,0,5.6);g.addColorStop(0,palette[0]);g.addColorStop(.47,palette[1]);g.addColorStop(1,palette[2]);
 let a=4.75,b=4.25+(k%3)*.18;
 c.beginPath();c.moveTo(-a*.82,-b*.42);c.quadraticCurveTo(-a*.55,-b*.99,-a*.03,-b);c.quadraticCurveTo(a*.68,-b*.99,a*.95,-b*.31);
 c.quadraticCurveTo(a*1.07,b*.28,a*.54,b*.82);c.quadraticCurveTo(-a*.12,b*1.08,-a*.73,b*.64);c.quadraticCurveTo(-a*1.05,b*.1,-a*.82,-b*.42);c.closePath();c.fillStyle=g;c.fill();
 c.strokeStyle='#26374366';c.lineWidth=.48;c.stroke();
 c.beginPath();c.moveTo(-2.8,-1.8);c.quadraticCurveTo(-1.6,-3.55,1.15,-3.2);c.strokeStyle='#faffff60';c.lineWidth=.7;c.stroke();c.restore()
}
function marble(c,x,y){let k=((Math.imul(x+13,73856093)^Math.imul(y+17,19349663))>>>5)%8;if(!stones[k]){let a=makeLayer(c,30,30);if(a){let z=a.getContext('2d');z.scale(3,3);stone(z,k,5,5);stones[k]=a}}
 if(stones[k])c.drawImage(stones[k],x*G,y*G,10,10);else stone(c,k,x*G+5,y*G+5)}
function diver(c,x,y,t,status){
c.save();c.translate(x,y);c.rotate(status==='won'?-0.19:Math.sin(t*.9)*.10);
let body=c.createLinearGradient(-35,-10,30,60);body.addColorStop(0,'#ffdf87');body.addColorStop(.55,'#e7a744');body.addColorStop(1,'#985222');
c.lineWidth=14;c.strokeStyle=body;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-13,50);c.lineTo(-29,77+Math.sin(t*4)*11);c.lineTo(-45,85);c.moveTo(14,50);c.lineTo(30,77-Math.sin(t*4)*11);c.lineTo(46,83);c.stroke();let fin=c.createLinearGradient(0,74,0,91);fin.addColorStop(0,'#8297ac');fin.addColorStop(.48,'#344b63');fin.addColorStop(1,'#172e42');c.strokeStyle=fin;c.lineWidth=12;c.beginPath();c.moveTo(-40,85);c.lineTo(-55,85);c.moveTo(42,83);c.lineTo(57,83);c.stroke();
rr(c,-38,-5,23,58,10);let tank=c.createLinearGradient(-38,0,-15,0);tank.addColorStop(0,'#3b6377');tank.addColorStop(.4,'#b4d6da');tank.addColorStop(1,'#37566b');c.fillStyle=tank;c.fill();c.strokeStyle='#c8e7e9';c.lineWidth=2;c.stroke();
rr(c,-26,-3,52,61,17);c.fillStyle=body;c.fill();c.strokeStyle='#ffdf96';c.lineWidth=2;c.stroke();
c.strokeStyle=body;c.lineWidth=13;c.beginPath();c.moveTo(-23,10);c.lineTo(-40,22+Math.sin(t*4)*12);c.lineTo(-48,8);c.moveTo(24,12);c.lineTo(43,8-Math.sin(t*4)*12);c.lineTo(49,-7);c.stroke();
c.strokeStyle='#fff8c75e';c.lineWidth=2;c.beginPath();c.moveTo(-18,4);c.quadraticCurveTo(-21,25,-14,31);c.stroke();c.fillStyle='#435c66';rr(c,-19,33,38,12,4);c.fill();c.fillStyle='#9ff6e3';rr(c,-8,34,15,7,2);c.fill();
let helm=c.createLinearGradient(-29,-55,29,10);helm.addColorStop(0,'#f5e4b8');helm.addColorStop(.56,'#b7b99b');helm.addColorStop(1,'#627d8b');c.fillStyle=helm;c.beginPath();c.arc(0,-25,30,0,Math.PI*2);c.fill();c.lineWidth=2;c.strokeStyle='#e4f3e7';c.stroke();
let glass=c.createLinearGradient(-21,-47,19,-4);glass.addColorStop(0,'#c7ffef');glass.addColorStop(.43,'#71cde0');glass.addColorStop(1,'#144b70');c.fillStyle=glass;rr(c,-23,-47,46,41,18);c.fill();c.strokeStyle='#284d63';c.lineWidth=3;c.stroke();
let skin=c.createRadialGradient(-4,-30,1,0,-24,16);skin.addColorStop(0,'#fff4d9');skin.addColorStop(.7,'#f6d6b6');skin.addColorStop(1,'#bf927c');c.fillStyle=skin;c.beginPath();c.ellipse(0,-24,13,15,0,0,Math.PI*2);c.fill();c.fillStyle='#345b68';for(let x of [-5,5]){c.beginPath();c.arc(x,-26,2,0,Math.PI*2);c.fill()}c.strokeStyle='#4e6871';c.lineWidth=2;c.beginPath();if(status==='danger')c.arc(0,-17,4,Math.PI,Math.PI*2);else c.arc(0,-21,4,0,Math.PI);c.stroke();c.strokeStyle='#ffffff9c';c.lineWidth=3;c.beginPath();c.arc(-2,-27,20,3.6,4.8);c.stroke();
c.restore()}
function gemCore(c,x,y,v,highlight){let cl=colors[v]||colors[1],w=80,h=80;rr(c,x+1,y+2,78,77,11);c.fillStyle='#071a2b';c.fill();rr(c,x+3,y+3,74,71,10);let g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,cl[0]);g.addColorStop(.43,cl[1]);g.addColorStop(1,cl[2]);c.fillStyle=g;c.fill();c.strokeStyle=cl[0];c.lineWidth=1.4;c.stroke();poly(c,[[x+14,y+5],[x+64,y+5],[x+75,y+15],[x+41,y+29],[x+5,y+15]],'#ffffff48');c.strokeStyle='#ffffff9c';c.lineWidth=2;c.beginPath();c.moveTo(x+11,y+21);c.quadraticCurveTo(x+10,y+9,x+23,y+9);c.lineTo(x+62,y+9);c.stroke();poly(c,[[x+6,y+64],[x+41,y+55],[x+74,y+64],[x+64,y+74],[x+14,y+74]],'#00172b32');c.fillStyle='#fffbd2cb';let cx=x+40,cy=y+40;c.save();c.shadowColor='#071c3c88';c.shadowBlur=4;c.shadowOffsetY=3;
if(v===1)poly(c,[[cx,cy-14],[cx+14,cy],[cx,cy+14],[cx-14,cy]],'#eafff3b8');
else if(v===2){c.beginPath();c.arc(cx,cy,13,0,Math.PI*2);c.fill()}
else if(v===3)poly(c,[[cx,cy-17],[cx+5,cy-5],[cx+17,cy],[cx+5,cy+5],[cx,cy+17],[cx-5,cy+5],[cx-17,cy],[cx-5,cy-5]],'#fff9c8d8');
else if(v===4){poly(c,Array.from({length:6},(_,i)=>[cx+14*Math.cos(i*Math.PI/3),cy+14*Math.sin(i*Math.PI/3)]),'#fff1ffc9')}
else if(v===5){rr(c,cx-13,cy-13,26,26,3);c.fill()}
else if(v===6)poly(c,[[cx,cy-14],[cx+14,cy+13],[cx-14,cy+13]],'#f2ffffc9');
else {rr(c,cx-16,cy-7,32,25,4);c.fill();c.strokeStyle='#f8ffff';c.lineWidth=5;c.beginPath();c.arc(cx,cy-7,10,Math.PI,0);c.stroke()}
c.restore();if(highlight){c.strokeStyle='#fbffac';c.lineWidth=5;rr(c,x+4,y+4,72,72,10);c.stroke()}}
const gems=new Map();
function gem(c,x,y,v,highlight){let key=v+(highlight?10:0),img=gems.get(key);
 if(!img){let a=makeLayer(c,160,160);if(a){let z=a.getContext('2d');z.scale(2,2);gemCore(z,0,0,v,highlight);gems.set(key,a);img=a}}
 if(img)c.drawImage(img,x,y,80,80);else gemCore(c,x,y,v,highlight)}
function paint(c,s,E,{hint=[],fx=[],time=s.tick/30,quality=true}={}){
c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0);
let bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#254e60');bg.addColorStop(.45,'#112b3e');bg.addColorStop(1,'#071722');c.fillStyle=bg;c.fillRect(0,0,W,H);
for(let i=0;i<5;i++)poly(c,[[i*160-55,0],[i*160-28,0],[i*160+100,420],[i*160+40,420]],'#a8f1ed10');
let x0=40,top=60,end=E.BY*G,wallX=s.wall*G,roomW=wallX-x0,band=E.pressureBand(s),danger=band==='critical'||band==='danger',accent=band==='critical'?'#ff8175':band==='danger'?'#ffb375':band==='warning'?'#f5d981':'#9cf4e1';
let steel=c.createLinearGradient(0,0,40,0);steel.addColorStop(0,'#122b35');steel.addColorStop(.18,'#687c7e');steel.addColorStop(.35,'#d5c3a0');steel.addColorStop(.5,'#957f61');steel.addColorStop(.72,'#415b62');steel.addColorStop(1,'#142d38');
c.fillStyle=steel;c.fillRect(0,0,40,H);c.save();c.translate(720,0);c.scale(-1,1);c.fillRect(0,0,40,H);c.restore();
c.fillStyle='#d6bf91';c.fillRect(36,0,2,H);c.fillRect(682,0,2,H);for(let x of [19,701])for(let y=20;y<H;y+=90){c.fillStyle='#0f2c3d';c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();c.strokeStyle='#a9c6cf';c.lineWidth=1.7;c.stroke();c.fillStyle='#688e9c';c.fillRect(x-4,y-1,8,2)}
let fixed=E.fixedFor(s);for(let y=0;y<E.H;y++)for(let x=4;x<68;x++)if(fixed[y*E.W+x]){let metal=c.createLinearGradient(0,y*G,0,y*G+G);metal.addColorStop(0,'#e0cba3');metal.addColorStop(.28,'#9f8058');metal.addColorStop(1,'#3b4244');c.fillStyle=metal;c.fillRect(x*G,y*G,G,G)}
// Beveled upper baffles follow actual solid cells, retaining the collision geometry.
for(let y=1;y<E.BY-1;y++)for(let x=4;x<67;x++)if(fixed[y*E.W+x]){
 for(let dy of [-1,0,1])if(fixed[(y+dy)*E.W+x+1]){
 c.strokeStyle='#d7c096';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x*G+4,y*G+3);c.lineTo((x+1)*G+5,(y+dy)*G+3);c.stroke();break
 }}
// Sealed acrylic tank. Water is a visual volume, never a cellular particle.
c.save();rr(c,x0+2,top+2,roomW-4,end-top-4,9);c.clip();
let glass=c.createLinearGradient(x0,top,wallX,end);glass.addColorStop(0,'#426d82');glass.addColorStop(.24,'#174158');glass.addColorStop(.75,'#0d2c42');glass.addColorStop(1,'#071f32');c.fillStyle=glass;c.fillRect(x0,top,roomW,end-top);
let surface=end-Math.min((end-top)*.94,(end-top)*.64*(26/E.chamberWidth(s)));
let water=c.createLinearGradient(0,surface,0,end);water.addColorStop(0,'#89e9ebef');water.addColorStop(.10,'#27afc7');water.addColorStop(.42,'#10648c');water.addColorStop(1,'#072e57');c.beginPath();c.moveTo(x0,end);c.lineTo(x0,surface);for(let xx=x0;xx<=wallX;xx+=4)c.lineTo(xx,surface+Math.sin(xx*.045+time*2)*2);c.lineTo(wallX,end);c.closePath();c.fillStyle=water;c.fill();
c.strokeStyle='#d0ffff';c.lineWidth=3;c.beginPath();for(let xx=x0;xx<=wallX;xx+=4){let yy=surface+Math.sin(xx*.045+time*2)*2;if(xx===x0)c.moveTo(xx,yy);else c.lineTo(xx,yy)}c.stroke();
if(quality){c.save();c.beginPath();c.rect(x0,surface+4,roomW,end-surface-4);c.clip();for(let i=0;i<4;i++){let xx=x0+roomW*(i+.5)/4+Math.sin(time*.6+i)*8;poly(c,[[xx-8,surface],[xx+5,surface],[xx+roomW*.24,end],[xx+roomW*.11,end]],'#b8ffff0e')}c.restore()}
for(let i=0;i<(quality?11:4);i++){let bx=x0+5+(i*71%Math.max(8,roomW-10)),by=end-((time*19+i*37)%(end-surface));c.strokeStyle='#cfffff70';c.lineWidth=1.4;c.beginPath();c.arc(bx,by,2+i%4,0,Math.PI*2);c.stroke()}
if(s.diver){c.save();c.translate(s.diver.x*G,s.diver.y*G);c.scale(Math.min(.92,(roomW-10)/130),.92);diver(c,0,0,time*(danger?1.7:1),danger&&s.status==='playing'?'danger':s.status);c.restore()}
poly(c,[[x0,top],[x0+15,top],[wallX-40,end],[wallX-55,end]],'#c9ffff19');
c.restore();c.strokeStyle=accent;c.lineWidth=3;rr(c,x0+1,top+1,roomW-2,end-top-2,9);c.stroke();c.strokeStyle='#d4fffc70';c.lineWidth=1;c.strokeRect(x0+7,top+7,roomW-14,end-top-14);
// Frame, spring rail and sealed base visually distinct from removable crystals.
for(let yy of [top-9,end-7]){let metal=c.createLinearGradient(0,yy,0,yy+10);metal.addColorStop(0,'#e7d5ad');metal.addColorStop(.23,'#bf9b64');metal.addColorStop(.6,'#716048');metal.addColorStop(1,'#283c45');c.fillStyle=metal;c.fillRect(x0,yy,roomW+30,9)}
c.fillStyle='#102939';c.fillRect(x0,end-5,roomW,5);c.fillStyle='#b3e7e0';c.fillRect(x0,end-5,roomW,1.5);c.strokeStyle='#688da0';c.lineWidth=2;c.beginPath();c.moveTo(x0,top-15);c.lineTo(330,top-15);c.stroke();for(let i=50;i<330;i+=20){c.fillStyle='#82a8ad';c.fillRect(i,top-20,1,5)}
// True grains and supported contact markers: no fabricated pressure visuals.
let a=s.cells,solid=E.buildSolid(s),face=s.wall+3;
for(let y=0;y<E.H;y++)for(let x=4;x<68;x++)if(a[y*E.W+x]===E.SAND){if(quality)marble(c,x,y);else{c.fillStyle=['#aab8c5','#7c90a3','#bec9d0'][(x+y*3)%3];c.beginPath();c.arc(x*G+5,y*G+5,4.6,0,Math.PI*2);c.fill()}if(s.packed&&x===face&&y>=E.WALL_TOP&&y<E.WALL_BOTTOM&&(solid[(y+1)*E.W+x]||a[(y+1)*E.W+x])){c.strokeStyle='#ffe196';c.lineWidth=1.5;c.beginPath();c.arc(x*G+5,y*G+5,4.6,0,Math.PI*2);c.stroke()}}
let pg=c.createLinearGradient(wallX,0,wallX+30,0);pg.addColorStop(0,'#f2ddb2');pg.addColorStop(.15,'#a88658');pg.addColorStop(.45,danger?'#a45233':'#524c46');pg.addColorStop(.76,'#8c7250');pg.addColorStop(1,'#e1c9a0');c.fillStyle=pg;c.fillRect(wallX,top,30,end-top);
for(let y=top+4;y<end-16;y+=27){poly(c,[[wallX+4,y],[wallX+24,y+9],[wallX+24,y+15],[wallX+4,y+6]],danger?'#ffd18a':'#c7ac7d')}
c.fillStyle=accent;c.fillRect(wallX,top,3,end-top);
for(let y=E.WALL_TOP;y<E.WALL_BOTTOM;y++)if(s.packed&&a[y*E.W+face]===E.SAND&&(solid[(y+1)*E.W+face]||a[(y+1)*E.W+face]===E.SAND)){c.fillStyle='#ffdc80';c.fillRect(wallX+27,y*10,3,10)}
let label=s.status==='won'?'RESCUED':s.status==='lost'?'CRUSHED':s.packed?(danger?'CRUSH LOAD':s.congested?'DRAIN OVERLOAD':'LOWER CHAMBER FULL'):s.lowerOutlet?(s.wall<E.WALL_MAX?'DRAINING / RETURN':'DRAIN OPEN'):s.lowerFree?'SPACE AVAILABLE':band==='safe'?'SEALED / SAFE':'CLEARANCE / HOLD';
rr(c,45,8,283,29,7);c.fillStyle='#061d2de6';c.fill();text(c,label,186,23,16,accent,'center');
if(s.crushTicks>0&&s.mode!=='zen'){rr(c,350,60,315,32,8);c.fillStyle='#592f35e8';c.fill();text(c,'CRUSH  '+Math.max(0,((60-s.crushTicks)/30)).toFixed(1)+'s',507,76,17,'#ffd0b0','center')}
let cx=E.sourceCenter(s)*G,hopper=c.createLinearGradient(cx-60,0,cx+60,32);hopper.addColorStop(0,'#d8c19a');hopper.addColorStop(.48,'#7b6e56');hopper.addColorStop(1,'#d1c7aa');c.beginPath();c.moveTo(cx-66,0);c.lineTo(cx+66,0);c.quadraticCurveTo(cx+57,21,cx+44,33);c.lineTo(cx-44,33);c.quadraticCurveTo(cx-57,21,cx-66,0);c.closePath();c.fillStyle=hopper;c.fill();c.strokeStyle='#eedbb4';c.lineWidth=2;c.stroke();
c.fillStyle='#091e2b';c.fillRect(cx-45,28,90,6);text(c,s.tick<s.valveUntil?'VALVE CLOSED':s.sourceBlocked>30?'INLET BLOCKED':s.status==='won'?'RESCUED':s.status==='lost'?'STOPPED':'SAND ×'+E.rate(s),cx,13,14,'#e8f7ec','center');
// Each crystal is a precise 7x7-cell obstruction, not merely decoration.
for(let k=0;k<E.C*E.R;k++){let x=(E.BX+k%E.C*E.T)*G,y=(E.BY+(k/E.C|0)*E.T)*G;if(s.tiles[k]){c.save();c.translate(x,y);c.scale(.875,.875);gem(c,0,0,s.tiles[k],hint.includes(k));c.restore()}else if(s.warning.includes(k)){let gate=s.gates.includes(k),sealed=gate&&s.nextWave-s.tick<=30;c.strokeStyle=gate?'#ffad69':'#ffdc84b0';c.lineWidth=gate?4:2;c.setLineDash([7,5]);rr(c,x+4,y+4,62,62,8);c.stroke();c.setLineDash([]);if(gate){if(sealed){c.fillStyle='#ff986b';c.fillRect(x+3,y+3,64,6);c.fillRect(x+3,y+3,5,64);c.fillRect(x+62,y+3,5,64)}text(c,sealed?'CLOSING':'CLOSE',x+35,y+35,12,'#ffe2af','center')}else text(c,'+',x+35,y+35,24,'#ffdc847a','center')}}
for(let [side,pos] of [[0,[120,180]],[1,[430,190]]]){let [x,w]=pos,live=s.tick-s.drainPulse[side]<20;rr(c,x+2,918,w-4,19,6);c.fillStyle=live?'#238d82':'#103b49';c.fill();c.strokeStyle=live?'#afffdb':'#81ddce';c.lineWidth=2;c.stroke();text(c,live?'▼ FLOWING':'▼ SAND DRAIN',x+w/2,927,12,'#c2fff2','center')}
for(let p of fx){c.globalAlpha=Math.max(0,p.life*2);c.fillStyle=p.color;c.fillRect(p.x,p.y,p.r,p.r)}c.globalAlpha=1;c.restore()
}
return{paint,W,H,colors}
});
