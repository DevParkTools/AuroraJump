'use strict';
function settingsUI(){
 for(const b of document.querySelectorAll('.opt'))b.lastElementChild.textContent=opt[b.dataset.k]?'켜짐':'꺼짐';
}
function openSettings(){if(MP.on)return;G.paused=true;releaseAll();settingsUI();$('settings').classList.remove('hide')}
function closeSettings(){G.paused=false;$('settings').classList.add('hide')}
for(const b of document.querySelectorAll('.opt'))b.onclick=()=>{
 const k=b.dataset.k;opt[k]=!opt[k];store.set('aj_opt',opt);
 if(k==='sound'&&master)master.gain.value=opt.sound?.9:0;
 if(k==='shake')G.shake=0;if(k==='flash')G.flash=0;
 settingsUI();
};

let touchMode=false;
function setTouch(){if(touchMode)return;touchMode=true;$('touch').classList.remove('hide');hint()}
if(window.matchMedia('(pointer:coarse)').matches)setTouch();

const tap=(id,fn)=>$(id).addEventListener('click',e=>{initAudio();e.currentTarget.blur();fn()});
tap('bStart',openSlots);tap('bDemo',startDemo);tap('bNext',nextRun);tap('bReel',startReel);tap('bShot',makeShots);tap('bSet2',openSettings);
tap('bBack',()=>{screen='title';show('title')});
tap('bSet',openSettings);tap('bClose',closeSettings);tap('bHome',()=>{if(slot&&screen==='game'&&!capMode)openHub();else toTitle()});tap('bAuto',toggleAuto);tap('bCam',cycleCapture);tap('camx',cycleCapture);
tap('bRetry',retry);tap('bMenu',()=>{if(slot)openHub();else toTitle()});tap('bShare',share);tap('bLink',copyLink);tap('bChest',tapReward);$('cicon').addEventListener('click',tapReward);
tap('bFull',()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen().catch(()=>{});else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen().catch(()=>{})});tap('bAll',saveAll);tap('bGclose',()=>{screen='title';show('title')});

$('jump').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();if(!G.auto)press()});
canvas.addEventListener('pointerdown',e=>{
 initAudio();
 if(e.pointerType!=='mouse')setTouch();
 if(clean){revealCam();return}
 if(screen==='game'&&!G.auto&&e.button===0)press();
});
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 if(clean){revealCam();return}
 const r=stage.getBoundingClientRect(),v=clamp((r.top+r.height/2-e.clientY)/(r.height*.22),-1,1);
 inp.mouse=Math.abs(v)<.14?0:v;inp.mouseT=2.5;
});
const joy=$('joy'),knob=$('knob');let joyId=null,joyR=null;
function joyMove(e){
 const rx=joyR.width/2;
 let dx=(e.clientX-joyR.left-rx)/rx,dy=(e.clientY-joyR.top-rx)/rx;
 const d=Math.hypot(dx,dy);if(d>1){dx/=d;dy/=d}
 knob.style.transform='translate('+dx*75+'%,'+dy*75+'%)';
 const v=clamp(-(dy+dx*.8)*1.3,-1,1);
 inp.joy=Math.abs(v)<.12?0:v;
}
function joyEnd(){joyId=null;inp.joy=0;knob.style.transform=''}
joy.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();if(joyId!==null)return;joyId=e.pointerId;joyR=joy.getBoundingClientRect();try{joy.setPointerCapture(e.pointerId)}catch(err){}joyMove(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(ev,e=>{if(e.pointerId===joyId)joyEnd()});

function keyAxis(){inp.key=(keys.up?1:0)-(keys.down?1:0);if(inp.key)inp.mouseT=0}
const UP=['ArrowUp','ArrowLeft','KeyW','KeyA'],DOWN=['ArrowDown','ArrowRight','KeyS','KeyD'];
window.addEventListener('keydown',e=>{
 const settingsOpen=!$('settings').classList.contains('hide');
 if(e.code==='Escape'){e.preventDefault();if(settingsOpen)closeSettings();else if(G.reel)exitReel();else if(capMode){capMode=0;setClean();fitStage()}else if(screen==='game')openSettings();return}
 if(settingsOpen)return;
 if(UP.includes(e.code)){keys.up=true;keyAxis();e.preventDefault()}
 if(DOWN.includes(e.code)){keys.down=true;keyAxis();e.preventDefault()}
 if(e.repeat)return;
 if(e.code==='Space'||e.code==='Enter'){
  if(e.target.tagName==='BUTTON')return;
  if(chestNow){e.preventDefault();tapReward();return}
  e.preventDefault();initAudio();
  if(screen==='title')openSlots();
  else if(screen==='game'&&!G.reel){if(!$('result').classList.contains('hide')){if(mode==='cup')nextRun();else retry()}else if(!G.auto){if(G.done)retry();else press()}}
 }
 if(screen==='game'&&(e.code==='ArrowUp'||e.code==='KeyW')&&!G.auto&&(G.state==='ready'||G.state==='inrun'))press();
 if(screen==='game'&&e.code==='KeyR'&&!G.reel)retry();
 if(e.code==='KeyC'&&screen==='game')cycleCapture();
});
window.addEventListener('keyup',e=>{if(UP.includes(e.code))keys.up=false;if(DOWN.includes(e.code))keys.down=false;keyAxis()});
function releaseAll(){keys.up=keys.down=false;inp.key=0;inp.mouseT=0;joyEnd()}
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{releaseAll();if(AC){if(document.hidden)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}last=performance.now()});
document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='IMG')e.preventDefault()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('화면이 잠시 끊겼어요. 새로고침해 주세요.')});
function onResize(){releaseAll();fitStage();snapCamera()}
window.addEventListener('resize',onResize);
window.addEventListener('orientationchange',()=>setTimeout(onResize,250));
