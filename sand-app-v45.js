(()=>{'use strict';
const E=AquaPhysics,A=AquaArt,C=AquaConfig,$=id=>document.getElementById(id),KEY='bv.aqua.sand.v4',embed=new URLSearchParams(location.search).get('embed')==='1',trusted=['https://www.bitevoyage.com','https://bitevoyage.com'];let data={schema:4,mode:'rescue',diff:'easy',activeDaily:'',sound:true,effects:true,saves:{},daily:{},records:{}};let storageOK=true;
try{let o=JSON.parse(localStorage.getItem(KEY)||'null');if(o?.schema===4){for(let k of ['mode','diff','activeDaily','sound','effects'])if(typeof o[k]===typeof data[k])data[k]=o[k];for(let k of ['saves','daily','records'])if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))data[k]=o[k]}}catch{storageOK=false}
if(!Object.hasOwn(E.MODES,data.mode))data.mode='rescue';if(!Object.hasOwn(E.DIFF,data.diff))data.diff='easy';
let s,paused=false,parentOrigin=null,view=null,lastH=0,handshake=false,blast=false,hint=[],hintUntil=0,fx=[],last=0,acc=0,lastUi=0,lastSave=0,focusTile=0,audio=null,toast=0,dialogResume=false,loopFault=false,lastProgress=0,lastAutoHint=-1000,lastBand="safe",invalidUntil=0;
const canvas=$('board'),ctx=canvas.getContext('2d');canvas.tabIndex=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function key(m=s.mode,d=s.diff){return m+'|'+d}
function rec(k=s.daily?'daily|'+s.daily:key()){let r=data.records[k];if(!r||typeof r!=='object')r={};let n=v=>Number.isSafeInteger(v)&&v>=0?v:0;return data.records[k]={best:n(r.best),wins:n(r.wins),played:n(r.played),unlock:Math.max(1,n(r.unlock)),combo:n(r.combo),chain:n(r.chain),survival:n(r.survival)}}
function persist(){if(!s)return;let r=rec();r.best=Math.max(r.best,s.score);r.combo=Math.max(r.combo,s.maxCombo);r.chain=Math.max(r.chain,E.puzzleInfo(s).peakChain);r.survival=Math.max(r.survival,Math.floor(s.tick/30));if((s.status==='won'||s.status==='lost')&&!s.awarded){s.awarded=true;r.played++;if(s.status==='won'){r.wins++;r.unlock=Math.min(999999,Math.max(r.unlock,s.stage+1))}}
let state=E.serialize(s);if(s.daily){data.daily[s.daily]=state;let keys=Object.keys(data.daily).sort();while(keys.length>28)delete data.daily[keys.shift()]}else data.saves[key()]=state;data.mode=s.mode;data.diff=s.diff;data.activeDaily=s.daily||'';try{localStorage.setItem(KEY,JSON.stringify(data))}catch{storageOK=false}}
function post(type,more={}){if(embed&&parentOrigin)parent.postMessage({type:'bv-aqua-'+type,version:1,build:C.version,...more},parentOrigin)}
function scroll(){settle();post('scroll',{reason:'start'});if(!embed)window.scrollTo({top:0,behavior:'auto'})}
function ping(type='tap',n=1){if(!data.sound)return;try{let ac=audio||(audio=new (window.AudioContext||window.webkitAudioContext)());if(ac.state==='suspended')ac.resume().catch(()=>{});let f=type==='win'?[523,659,784,1047]:type==='lose'?[330,180]:type==='bad'?[160]:type==='danger'?[280,195,280]:type==='relief'?[440,620]:type==='blast'?[145,330,640]:type==='water'?[440,660]:[300+Math.min(10,n)*24,400+Math.min(10,n)*26];f.forEach((hz,i)=>{let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.046;o.type=type==='blast'&&i===0?'triangle':'sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.18)})}catch{}}
function say(t,ms=2200){$('message').dataset.alert='false';$('message').textContent=t;toast=performance.now()+ms}
function clearFX(){hint=[];fx=[];blast=false;loopFault=false;lastAutoHint=-1000;lastBand="safe";invalidUntil=0}
function load(m,d,level=1,force=false,daily=''){if(s)persist();let saved=daily?data.daily[daily]:data.saves[key(m,d)],old=!force&&E.restore(saved);s=old&&old.mode===m&&old.diff===d&&old.daily===daily?old:E.make(m,d,level,daily?'AQUA4:'+daily:Date.now()+'|'+Math.random(),daily);paused=s.status==='playing';clearFX();focusTile=0;acc=0;last=0;persist();render();draw();say(old?'저장된 구조판 복원':'연결 블록을 깨서 통로를 만드세요');}
function fmt(n){return Math.floor(n).toLocaleString('ko-KR')}
function meter(id,val,max){$(id).textContent=fmt(Math.min(max,val))+'/'+fmt(max);$(id.replace('Goal','Bar')).style.width=Math.min(100,val/max*100)+'%'}
function updateOverlay(){let show=s.status!=='playing'||paused;$('overlay').hidden=!show;if(!show)return;let title,desc,primary,icon='✦',secondary=false;
if(s.status==='ready'){title='잠수부 구조';desc='같은 색 '+E.puzzleInfo(s).required+'개 이상 연결해 모래 통로를 여세요. 연쇄로 점수와 도구를 얻으세요.';primary='잠수 시작'}
else if(s.status==='won'){title='구조 성공!';desc='제한 시간 생존 성공 · 점수 '+fmt(s.score)+' · 최고 연쇄 '+E.puzzleInfo(s).peakChain;primary=s.daily?'다시 도전':'다음 탐사';icon='★';secondary=true}
else if(s.status==='lost'){title='임무 실패';desc='모래가 격벽을 끝까지 밀었습니다. 점수 '+fmt(s.score)+' · 최고 연쇄 '+E.puzzleInfo(s).peakChain+'. 아래 통로부터 여세요.';primary='다시 도전';icon='◇';secondary=true}
else{title=loopFault?'실행 오류':'일시정지';desc=loopFault?'진행판은 저장되었습니다. 이어서 구조를 누르거나 새로고침하세요.':'모래, 격벽, 생존 시간이 모두 멈췄습니다.';primary='이어서 구조';secondary=true}
$('overlayTitle').textContent=title;$('overlayDesc').textContent=desc;$('primary').textContent=primary;$('overlayIcon').textContent=icon;$('secondary').hidden=!secondary;$('overlayActions').classList.toggle('has-secondary',secondary)}
function fitNumbers(){for(let id of ['score','best','cleared','sandValue','waveValue','timeValue','health']){let el=$(id);if(!el||!el.clientWidth)continue;el.style.fontSize='';if(el.scrollWidth>el.clientWidth){let f=parseFloat(getComputedStyle(el).fontSize);if(Number.isFinite(f))el.style.fontSize=Math.max(9,Math.floor(f*el.clientWidth/el.scrollWidth))+'px'}}}
function renderPuzzle(){let a=E.puzzleInfo(s),m=$('matchBar');$('matchRule').textContent=a.emergency?'구제 · '+a.minimum+'개':'같은 색 '+a.required+'개↑';$('matchCount').textContent=a.occupied?'가능 '+a.groups+'그룹':'새 블록 대기';$('chainLabel').textContent='연쇄 '+a.chain+' · ×'+a.multiplier.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');$('chainMeter').style.width=(a.time*100)+'%';m.dataset.boost=String(a.chain>=3);m.dataset.emergency=String(a.emergency);m.dataset.refresh=String(a.refreshedAt>=0&&s.tick-a.refreshedAt<45);m.dataset.invalid=String(performance.now()<invalidUntil);}
 function render(){renderPuzzle();let r=rec(),band=E.pressureBand(s),remain=Math.max(0,E.duration(s)-s.tick),timed=E.timed(s),sec=Math.ceil((timed?remain:s.tick)/30);$('pressureValue').textContent=Math.round(s.pressure*100)+'%';$('spaceValue').textContent='공간 '+Math.round(E.chamberWidth(s)/(E.WALL_MAX-4)*100)+'%';$('pressureBar').style.width=s.pressure*100+'%';$('pressureRow').dataset.band=band;$('pressureStatus').textContent=s.packed?(band==='critical'?'압착 임박':s.jamTicks<12?'포화 확인 중':s.congested?'배출 부족 · 포화':'하부 포화'):s.lowerOutlet?(s.wall<E.WALL_MAX?'배출 중 · 복귀 대기':'배출 통로 열림'):s.lowerFree?'하부 공간 확보':band==='safe'?'안전':'접촉 해제 · 대기';$('stage').textContent='DIVE '+String(s.stage).padStart(2,'0');$('modeLabel').textContent=E.MODES[s.mode]+' · '+E.DIFF[s.diff];$('dailyFlag').textContent=s.daily?'DAILY':'';
$('timeLabel').textContent=timed?'남은 시간':'생존 시간';$('timeValue').textContent=fmt(sec)+'초';$('timeBar').style.width=(timed?remain/E.duration(s)*100:100)+'%';$('health').textContent=s.mode==='zen'?'∞':Math.ceil(s.health)+'%';$('healthBar').style.width=s.health+'%';$('sandValue').textContent=fmt(s.drainedSand);$('sandBar').style.width=(s.sandInput?s.drainedSand/s.sandInput*100:0)+'%';$('waveValue').textContent='W'+s.wave+' · '+Math.max(0,Math.ceil((s.nextWave-s.tick)/30))+'초';$('waveBar').style.width=Math.min(100,Math.max(0,(1-(s.nextWave-s.tick)/E.waveInterval(s))*100))+'%';$('score').textContent=fmt(s.score);$('best').textContent=fmt(Math.max(s.score,r.best));$('cleared').textContent=fmt(s.cleared);$('combo').textContent='제거 '+s.combo+'개';$('elapsed').textContent=String(Math.floor(s.tick/1800)).padStart(2,'0')+':'+String(Math.floor(s.tick/30)%60).padStart(2,'0');fitNumbers();
let active=s.status==='playing'&&!paused;for(let k of ['blast','valve','drill']){$(k+'N').textContent=s.tools[k];$(k).disabled=!active||!s.tools[k]||(k==='valve'&&s.tick<s.valveUntil)}$('hint').disabled=!active;$('pause').disabled=s.status!=='playing';$('pause').setAttribute('aria-pressed',String(paused));for(let k of ['blast','drill'])$(k).setAttribute('aria-pressed',String(blast===k));$('sound').setAttribute('aria-pressed',String(data.sound));$('sound').textContent=data.sound?'♪':'♩';for(let b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===s.mode));updateOverlay();if(performance.now()>toast){let msg=$('message');msg.dataset.alert=String(band==='danger'||band==='critical'||s.warning.length>0);msg.textContent=s.status==='won'?'생존 성공!':s.status==='lost'?'구조 실패':s.contact&&band==='critical'?'압착 임박! 굴착·폭탄으로 통로를 여세요':s.packed?'모래 포화 · 배출 공간을 더 여세요':s.gates.length?(s.nextWave-s.tick<=30?'통로 재봉쇄 중 · 새 블록 주의':'통로 재봉쇄 예고 · 주황색 위치 확인'):s.warning.length?'새 블록 공급 예고 · 점선 위치 확인':s.tick<s.valveUntil?'모래 공급 일시 정지':E.flowState(s)==='blocked'?'투입구 포화 · 아래 통로 개방':s.packed?'하부 포화 · 격벽 압착 중':s.lowerOutlet?(s.wall<E.WALL_MAX?'배출 중 · 격벽 앞 공간이 비면 복귀':'모래 배출 통로 연결 · 감압'):s.lowerFree?'모래가 내려갈 공간 있음 · 안전':s.contact?'접촉만으로는 압착되지 않습니다':band==='hold'?'접촉 해제 · 복귀 공간 확인 중':E.flowState(s)==='blocked'?'투입구 포화 · 아래 통로 개방':'밀폐 수족관 · 모래만 배출하세요'}}
function draw(){if(!s)return;A.paint(ctx,s,E,{hint,fx,time:s.tick/30,quality:data.effects&&!reduced})}
function advance(t){let dt=last?Math.max(0,Math.min(.12,(t-last)/1000)):0;last=t;if(!s||paused||s.status!=='playing'||document.hidden){acc=0;return}
try{acc+=dt;let n=0,oldWave=s.wave,oldRefresh=E.puzzleInfo(s).recolors;while(acc>=1/30&&n<4&&s.status==='playing'){E.step(s);acc-=1/30;n++}
if(n){let reshuffled=E.puzzleInfo(s).recolors!==oldRefresh;if(reshuffled){hint=[];say('연결 그룹 자동 재배치')}if(s.wave!==oldWave&&!reshuffled){ping('water');say(s.waveGateAdded?'통로 '+s.waveGateAdded+'곳 재봉쇄 · 다시 개방!':s.waveAdded?'웨이브 '+s.wave+' · 새 블록 '+s.waveAdded+'개':'웨이브 '+s.wave+' · 공급 가능한 빈 공간 대기')}lastProgress=t;let band=E.pressureBand(s);if(band!==lastBand){if(band==='danger'||band==='critical')ping('danger');else if(band==='safe'&&lastBand!=='safe'){ping('relief');say('감압 성공 · 격벽이 복귀합니다')}lastBand=band}}
if(hint.length&&t>hintUntil)hint=[];
let flow=E.flowState(s);if((flow==='blocked'||flow==='stalled'||s.pressure>.50)&&s.tick-lastAutoHint>150&&!hint.length&&!blast){let k=E.hint(s);if(k>=0){hint=E.group(s,k);hintUntil=t+2300}lastAutoHint=s.tick}
for(let p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=210*dt;p.life-=dt}fx=fx.filter(p=>p.life>0);if(n||fx.length)draw();if(t-lastUi>100||s.status!=='playing'){render();lastUi=t}if(t-lastSave>2200||s.status!=='playing'){persist();lastSave=t}if(s.status!=='playing'){blast=false;ping(s.status==='won'?'win':'lose');render()}}
catch(err){console.error('AQUA physics',err);paused=true;loopFault=true;try{persist();render()}catch{}}
}
function loop(t){requestAnimationFrame(loop);advance(t)}
// Backup only when visible and requestAnimationFrame has stopped progressing.
// Shared clock/accumulator prevents double advancement when rendering resumes.
setInterval(()=>{if(s&&s.status==='playing'&&!paused&&!document.hidden&&performance.now()-lastProgress>300)advance(performance.now())},100);
function burst(g){if(!data.effects||reduced)return;for(let k of g){let col=k%E.C,row=k/E.C|0,x=(E.BX+col*E.T+4)*10,y=(E.BY+row*E.T+4)*10;for(let i=0;i<8;i++){let a=Math.random()*Math.PI*2,v=60+Math.random()*160;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.3+Math.random()*.35,r:3+Math.random()*5,color:['#b5ffed','#ffe9a1','#d5b7ff'][i%3]})}}fx=fx.slice(-220)}
function tap(k){
 if(s.status!=='playing'||paused||$('modal').open||k<0)return;
 let tool=blast||'',r=E.use(s,k,tool);
 if(!r.ok){
  if(r.why==='match'){invalidUntil=performance.now()+900;let example=E.hint(s);hint=example>=0?E.group(s,example):[];hintUntil=performance.now()+1200;say('같은 색 '+r.need+'개 이상 연결하세요',1100);render();draw();ping('bad');}
  else if(r.why!=='tile'||s.tiles[k]){say('이 칸을 제거할 수 없습니다.');ping('bad')}
  return;
 }
 burst(r.removed);ping(tool?'blast':'tap',r.removed.length);
 let note=(tool==='blast'?'폭탄! ':tool==='drill'?'굴착! ':'')+r.removed.length+'개 제거';
 if(r.bonus)note+=' · 연쇄 +'+fmt(r.bonus);
 if(r.reward)note+=' · '+r.reward+' 획득';
 if(r.refreshed)note+=' · 색 재배치';
 else if(r.emergency)note+=' · 구제 가능';
 blast=false;hint=[];invalidUntil=0;say(note,1750);persist();render();draw();
}
canvas.addEventListener('click',e=>{let r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*E.W),y=Math.floor((e.clientY-r.top)/r.height*E.H);tap(E.blockAt(x,y))});canvas.addEventListener('keydown',e=>{let k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-E.C,ArrowDown:E.C}[e.key];if(k!==undefined){e.preventDefault();focusTile=Math.max(0,Math.min(E.C*E.R-1,focusTile+k));hint=[focusTile];hintUntil=performance.now()+3000;draw()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(focusTile)}});
for(let [m,label] of Object.entries(E.MODES)){let b=document.createElement('button');b.dataset.mode=m;b.textContent=label;b.onclick=()=>select(m);$('modes').append(b)}
function select(m){if(!Object.hasOwn(E.MODES,m))return;if(s.mode===m&&!s.daily){scroll();return}closeModal();load(m,s.diff);scroll()}
function start(){if(s.status==='ready'){E.start(s);paused=false;acc=0;last=0;ping('water');say('연결 블록을 제거하며 모래 통로를 지키세요!');persist();render();draw();scroll()}else if(s.status==='playing'){paused=false;loopFault=false;acc=0;last=0;render();scroll()}else if(s.status==='won'&&!s.daily){let old=s;let oldScore=old.score,stage=Math.min(999999,old.stage+1);load(old.mode,old.diff,stage,true);if(old.mode==='endless'){s.score=oldScore;s.tools.blast=Math.max(1,old.tools.blast);persist();render()}scroll()}else{let old=s;load(old.mode,old.diff,old.stage,true,old.daily);scroll()}}
function pause(){if(s?.status==='playing'){paused=true;acc=0;persist();render();draw()}}
$('primary').onclick=start;$('secondary').onclick=newDialog;$('pause').onclick=()=>{if(paused)start();else pause()};
$('hint').onclick=()=>{let k=E.hint(s);if(k>=0){hint=E.group(s,k);hintUntil=performance.now()+2600;draw();say('빛나는 연결 그룹을 제거하세요.')}};
for(let k of ['blast','drill'])$(k).onclick=()=>{blast=blast===k?false:k;render();say(blast?(k==='blast'?'폭탄 3×3':'굴착 한 열')+' · 블록 칸 선택':'도구 선택 해제')};
$('valve').onclick=()=>{if(!paused&&E.aid(s,'valve')){ping('water');say('4초 모래 공급 정지!');persist();render();draw()}};
$('sound').onclick=()=>{data.sound=!data.sound;persist();render();if(data.sound)ping()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}catch{window.open(C.repo+'aquarium-v45.html','_blank','noopener')}};
function openModal(title,desc,body,actions){if(s.status==='playing'&&!paused)pause();$('modalTitle').textContent=title;$('modalDesc').textContent=desc;$('modalBody').replaceChildren();if(body)$('modalBody').append(body);$('modalActions').replaceChildren();for(let [label,fn,gold] of actions){let b=document.createElement('button');b.textContent=label;if(gold)b.className='gold';b.onclick=fn;$('modalActions').append(b)}if(!$('modal').open)$('modal').showModal()}
function closeModal(){if($('modal').open)$('modal').close()}
$('close').onclick=closeModal;
function field(label,items,value){let row=document.createElement('label');row.className='field';let a=document.createElement('span');a.textContent=label;let sel=document.createElement('select');for(let [v,t] of items){let o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o)}sel.value=value;row.append(a,sel);return [row,sel]}
function newDialog(){let b=document.createElement('div'),[a,m]=field('게임 모드',Object.entries(E.MODES),s.mode),[c,d]=field('난이도',Object.entries(E.DIFF),s.diff),[z,level]=field('시작 단계',[['1','1단계']],String(s.stage));function stages(){let max=rec(key(m.value,d.value)).unlock,from=Math.max(1,max-99);level.replaceChildren();for(let i=from;i<=max;i++){let o=document.createElement('option');o.value=i;o.textContent=i+'단계';level.append(o)}level.value=String(Math.max(from,Math.min(max,s.stage)))}m.onchange=d.onchange=stages;stages();b.append(a,c,z);openModal('새 구조 임무','선택한 모드·난이도의 현재 진행판만 초기화합니다. 전적은 유지됩니다.',b,[['새 게임 시작',()=>{closeModal();load(m.value,d.value,+level.value,true);scroll()},true],['취소',closeModal]])}
$('new').onclick=newDialog;
$('daily').onclick=()=>{let day=E.dateKey();if(s.daily===day){scroll();return}closeModal();load('rescue','normal',1,false,day);scroll()};
$('records').onclick=()=>{let b=document.createElement('div');for(let [k,r] of Object.entries(data.records).sort((a,b)=>b[1].best-a[1].best)){let [m,d]=k.split('|');if(!E.MODES[m]||!E.DIFF[d])continue;let v=rec(k),el=document.createElement('div');el.className='record';let a=document.createElement('span'),bb=document.createElement('b');a.textContent=E.MODES[m]+' · '+E.DIFF[d]+' / '+v.wins+'승 '+v.played+'회 · '+v.survival+'초 · 연쇄 '+v.chain;bb.textContent=fmt(v.best);el.append(a,bb);b.append(el)}let v=rec('daily|'+E.dateKey()),el=document.createElement('div');el.className='record';el.textContent='오늘의 도전 최고 '+fmt(v.best);b.append(el);openModal('구조 기록',storageOK?'이 브라우저에 저장된 V4 모래 압력 구조 기록입니다.':'저장 제한으로 현재 세션 기록만 유지됩니다.',b,[['닫기',closeModal,true]])};
$('settings').onclick=()=>{let b=document.createElement('div');for(let [name,k] of [['효과음','sound'],['고품질 입자 표현','effects']]){let row=document.createElement('label');row.className='field';let a=document.createElement('span');a.textContent=name;let x=document.createElement('input');x.type='checkbox';x.checked=data[k];x.onchange=()=>{data[k]=x.checked;persist();draw();render()};row.append(a,x);b.append(row)}openModal('게임 설정','AQUA RESCUE '+C.version,b,[['난이도·단계 선택',newDialog,true],['닫기',closeModal]])};
$('share').onclick=async()=>{let u=C.blog+C.anchor;try{if(navigator.share)await navigator.share({title:'AQUA RESCUE 물리 퍼즐',url:u});else{await navigator.clipboard.writeText(u);say('링크 복사 완료')}}catch(e){if(e.name!=='AbortError')openModal('공유 링크',u,null,[['닫기',closeModal,true]])}};
$('hub').href=C.blog+'#aqua-hub';$('hub').onclick=e=>{if(embed&&parentOrigin){e.preventDefault();post('hub')}};
// Responsive fit: use the host's visible viewport, not the iframe's own height.
let fitFrame=0,fitSig='',measureKey='',lastPanel=0,settleTimers=[],viewportSeq=-1;
const pxHeight=e=>Math.ceil(e?.getBoundingClientRect?.().height||0);
function visibleHeight(){return Math.round(window.visualViewport?.height||innerHeight||780)}
function fit(){
 let app=$('app'),w=Math.floor(Math.min(document.documentElement.clientWidth||innerWidth,1120)),h=Math.round((embed&&!document.fullscreenElement&&view?.availableHeight)||visibleHeight());
 if(w<120||h<120)return;
 let portrait=(embed&&!document.fullscreenElement&&view?.portrait!==undefined)?view.portrait:w<h*1.08;
 let wide=w>=600&&!portrait&&h>=260;
 app.classList.toggle('wide',wide);
 app.classList.toggle('compact',h<800);
 app.classList.toggle('short',h<560);
 // The HUD and buttons may be wider than the board. Apply independent widths before
 // measurement so long labels cannot make a narrow board even smaller in a feedback loop.
 const root=document.documentElement.style,maxW=Math.max(1,wide?w-300:w-22);
 const hudMin=Math.min(maxW,w>=600?430:Math.max(300,Math.min(372,w-22)));
 const mk=[w,h,wide].join('|');if(!wide&&mk!==measureKey)root.setProperty('--panel',hudMin+'px');measureKey=mk;
 let top=pxHeight(app.querySelector?.('.top')),nav=pxHeight($('modes')),stats=pxHeight(app.querySelector?.('.stats')),tools=pxHeight(app.querySelector?.('.tools')),feedback=pxHeight(app.querySelector?.('.feedback')),actions=pxHeight(app.querySelector?.('.actions'));
 // Essential play area fits first; footer links/help may scroll naturally.
 let chrome=wide?Math.max(86,top+nav+feedback+24):Math.max(190,top+nav+stats+tools+feedback+actions+28);
 let available=Math.floor((h-chrome)*72/94);
 let minW=Math.min(maxW,wide?172:h<470?200:h<580?225:w>=600?295:230);
 let width=Math.max(1,Math.floor(Math.max(minW,Math.min(maxW,available,620))));
 let panel=wide?width:Math.max(width,hudMin);
 const sig=[w,h,wide,width,panel].join('|');
 if(sig!==fitSig){fitSig=sig;root.setProperty('--board',width+'px');root.setProperty('--panel',panel+'px')}
 else if(!wide&&lastPanel!==panel)root.setProperty('--panel',panel+'px');lastPanel=panel;
 // Relative to the actual field, never page/iframe width. Keep actions available even
 // if the user magnifies text: the description scrolls inside the bounded card.
 root.setProperty('--overlay-title',Math.round(Math.max(15,Math.min(21,width*.054)))+'px');
 root.setProperty('--overlay-desc',Math.round(Math.max(11,Math.min(13,width*.035)))+'px');
 root.setProperty('--overlay-icon',Math.round(Math.max(16,Math.min(24,width*.06)))+'px');
 $('boardWrap').classList.toggle('roomy-overlay',width>=275);
 let d=Math.min(devicePixelRatio||1,2),px=Math.max(360,Math.round(width*d));if(canvas.width!==px){canvas.width=px;canvas.height=Math.round(px*94/72);draw()}
 requestAnimationFrame(()=>{fitNumbers();report()});
}
function scheduleFit(){if(fitFrame)return;fitFrame=requestAnimationFrame(()=>{fitFrame=0;fit()})}
function settle(){scheduleFit();for(let t of settleTimers)clearTimeout(t);settleTimers=[70,220,520,1000].map(ms=>setTimeout(scheduleFit,ms))}
function report(){let h=Math.ceil($('app').getBoundingClientRect().height);if(h>0&&Math.abs(h-lastH)>1){lastH=h;post('height',{height:h})}}
if(typeof ResizeObserver==='function'){new ResizeObserver(report).observe($('app'));new ResizeObserver(scheduleFit).observe(document.documentElement)}
window.addEventListener('resize',settle);window.visualViewport?.addEventListener('resize',settle);window.visualViewport?.addEventListener('scroll',scheduleFit);
window.addEventListener('orientationchange',settle);window.screen?.orientation?.addEventListener?.('change',settle);
document.fonts?.ready?.then(settle).catch(()=>{});
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)view=null;else if(embed){post('ready')}settle()});
window.addEventListener('message',e=>{if(e.source!==parent||(!trusted.includes(e.origin)&&e.origin!==location.origin))return;let m=e.data;if(!m||typeof m.type!=='string')return;parentOrigin=e.origin;if(m.type==='bv-aqua-viewport'){if(Number.isFinite(m.availableHeight)&&typeof m.portrait==='boolean'){if(Number.isFinite(m.seq)&&m.seq<viewportSeq)return;viewportSeq=m.seq??viewportSeq;let next={availableHeight:Math.max(220,Math.min(1800,m.availableHeight)),portrait:m.portrait};let changed=!view||view.availableHeight!==next.availableHeight||view.portrait!==next.portrait;view=next;if(changed)settle();else scheduleFit()}if(!handshake){handshake=true;post('ready')}lastH=0;report()}else if(m.type==='bv-aqua-select'){let legacy={crystal:'flood',blast:'sand'};select(legacy[m.mode]||m.mode)}else if(m.type==='bv-aqua-pause')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',()=>{pause();persist()});if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
if(data.activeDaily===E.dateKey()&&E.valid(data.daily[data.activeDaily]))load('rescue','normal',1,false,data.activeDaily);else load(data.mode,data.diff);fit();settle();requestAnimationFrame(loop);if(embed)for(let origin of trusted.concat(location.origin))parent.postMessage({type:'bv-aqua-ready',version:1,build:C.version},origin)
})();
