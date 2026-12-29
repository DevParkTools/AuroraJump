'use strict';
let last=performance.now();
function loop(now){
 requestAnimationFrame(loop);
 const raw=(now-last)/1000;last=now;
 const rdt=clamp(raw,0,.05);
 if(shooting)return;
 autoQuality(raw);
 music();
 if(countT<1){countT=Math.min(1,countT+rdt*1.3);const e=1-(1-countT)**3;$('count').textContent='📏 '+(countD*e).toFixed(1)+'m　🏅 '+Math.round(countS*e).toLocaleString('ko-KR')}
 if(camxT>0){camxT-=rdt;if(camxT<=0)$('camx').classList.remove('show')}
 if(!G.paused&&!MP.hold&&screen!=='hub'){
  let dt=rdt;
  if(G.hit>0){G.hit-=rdt;dt*=.05}
  else if(G.slowT>0){G.slowT-=rdt;dt*=.35}
  else if(G.state==='inrun'&&!G.jumped&&G.x>-9)dt*=.6;
  sim(dt);updCamera(Math.max(dt,rdt*.35));updWorld(dt);
 }
 if(windG)windG.gain.value=G.paused?0:CTRL.sfx*clamp((G.state==='flight'?G.vx/90:G.state==='inrun'?G.vx/130:.03),0,.4)*(screen==='game'?1:.2);
 updHud();render();
}
window.__aj={G,opt,inp,tapReward,get queue(){return queue},get chest(){return chestNow},play,setStage,openHub,startCup,playDay,get save(){return save},get cur(){return cur},goalDist,get screen(){return screen},get quality(){return quality},get shots(){return shots},camera,skier};
setStage(7);GFX.bind(l=>{quality=l;applyQuality()});toTitle();
requestAnimationFrame(loop);
