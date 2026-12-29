'use strict';
function show(name){
 for(const id of ['title','slots','hub','result','gallery'])$(id).classList.toggle('hide',id!==name);
 $('hud').classList.toggle('hide',name!=='game');
}
let screen='title';
function setClean(){
 clean=capMode>0||G.reel;
 stage.classList.toggle('clean',clean);
 stage.classList.toggle('nocap',capMode>0);
 $('camx').classList.toggle('hide',!clean);
}
let camxT=0;
function revealCam(){if(!clean)return;$('camx').classList.add('show');camxT=2}
function cycleCapture(){
 if(G.reel){exitReel();return}
 capMode=(capMode+1)%3;setClean();fitStage();snapCamera();revealCam();
}
function toTitle(){
 screen='title';G.reel=false;capMode=0;cup=null;mod=null;mode='stage';if(!slot||!save)save=blankSave();setClean();
 G.auto=true;show('title');$('edge').classList.remove('on');queue=[];chestNow=null;$('chest').classList.add('hide');if(duel){$('duel').textContent='⚔️ 친구의 '+duel.d+'m 에 도전!';$('duel').classList.remove('hide')}save=blankSave();slot=0;setStage(7);applyQuality();attract();fitStage();snapCamera();
}
function attract(){
 G.auto=true;mute=true;resetRun(-20);launch();
 for(let i=0;i<150;i++)sim(1/60);
 mute=false;G.flash=0;G.shake=0;G.punch=0;snapCamera();
}
function openSlots(){
 const box=$('slotList');box.textContent='';
 for(let i=1;i<=3;i++){
  const d=store.get('aj_slot'+i,null),row=document.createElement('div');row.className='slot';
  const b=document.createElement('button');b.className='pick';
  const num=document.createElement('b');num.textContent=i;
  const info=document.createElement('div');
  const sv=loadSave(d),keepS=save;save=sv;const sc=starCount();save=keepS;
  info.textContent=d?'🏆 '+(+d.best||0).toFixed(1)+'m · ⭐'+sc+' · 💎'+sv.coins:'✨ 새로 시작';
  const sub=document.createElement('small');sub.textContent=d?'배달 '+(d.jumps|0)+'회':'빈 슬롯';
  info.appendChild(sub);b.append(num,info);
  b.onclick=()=>startGame(i);
  row.appendChild(b);
  if(d){
   const x=document.createElement('button');x.className='ib';x.textContent='🗑️';x.setAttribute('aria-label','삭제');
   x.onclick=()=>{if(x.dataset.sure){store.del('aj_slot'+i);openSlots()}else{x.dataset.sure=1;x.textContent='❓'}};
   row.appendChild(x);
  }
  box.appendChild(row);
 }
 screen='slots';show('slots');
}
function startGame(i){
 slot=i;save=loadSave(store.get('aj_slot'+i,null));persist();
 queue=[];chestNow=null;for(let i=0;i<save.box;i++)queue.push(chestItem());if(duel)playDuel();else if(!save.jumps)play('stage',0);else openHub();
}
function retry(){if(MP.on||screen!=='game'||mode==='cup'||chestNow)return;wipe();resetRun();hint()}
function playDuel(){play('duel',duel.s)}
let demoAt=0;
function dress(){save.eq={suit:(Math.random()*16)|0,trail:(Math.random()*10)|0,ski:(Math.random()*8)|0,hat:(Math.random()*8)|0,pet:(Math.random()*6)|0};for(let i=0;i<6;i++)save.own['trick'+i]=1}
function startDemo(){screen='game';slot=0;save=blankSave();dress();mode='stage';mod=null;cup=null;G.auto=true;show('game');setStage(demoAt);applyQuality();resetRun();hint()}
function toggleAuto(){
 if(!G.auto){G.auto=true;resetRun()}
 else if(slot){G.auto=false;resetRun()}
 else{openSlots();return}
 hud();hint();
}
function demoNext(){demoAt=(demoAt+1)%12;setStage(demoAt);applyQuality();if(!slot)dress()}
let reelT=0;
function startReel(){
 screen='game';slot=0;save=blankSave();dress();mode='stage';mod=null;cup=null;reelAt=0;G.reel=true;G.auto=true;show('game');setClean();fitStage();
 coldOpen();revealCam();
}
const REEL=[5,9,1,8];let reelAt=0;
function coldOpen(){
 G.reel=false;mute=true;setStage(REEL[reelAt++%REEL.length]);applyQuality();resetRun(-20);launch();
 for(let i=0;i<900&&!(G.fever>0&&G.fever<3.9);i++)sim(1/60);
 mute=false;G.reel=true;G.reelPhase=1;reelT=1.35;view=[6,.6,9,0,1.1];snapCamera();
 sfx.boom();sfx.fever();flash(.4);
 for(let i=0;i<5;i++)firework(G.x+rnd(-8,8),G.y+rnd(-1,7),rnd(-14,-6));
}
function reelTick(dt){
 if(G.reelPhase===1){
  reelT-=dt;
  if(reelT<=0){view=null;G.reel=false;resetRun(-30);G.reel=true;G.reelPhase=2;flash(.8);launch()}
 }else if(G.done&&G.st>2.6)coldOpen();
}
function exitReel(){view=null;G.reel=false;toTitle()}
