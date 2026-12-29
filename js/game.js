'use strict';
const G={state:'idle',auto:false,reel:false,reelPhase:0,x:-62,y:0,vx:0,vy:0,ang:0,w:0,t:0,st:0,q:0,jumped:false,gauge:0,fever:0,gust:0,seed:1,rings:0,sync:0,air:0,target:0,dist:0,score:0,land:0,score2:0,squash:0,squashV:0,fw:0,slow:0,slowT:0,hit:0,shake:0,flash:0,punch:0,chain:0,maxChain:0,passed:0,hop:0,done:false,paused:false,near:false,time:0,trick:-1,tt:0,tn:0,tpts:0,tlist:0,gems:0,got:0,moonT:0,fevers:0,hits:0};
const inp={key:0,joy:0,mouse:0,mouseT:0};
const keys={up:false,down:false};
const GRAV=14,QUAL=['지각 출발','정시 출발','총알 배달','로켓 배달!'],BOOST=[3.5,6,7.6,9.2];

function pop(txt,color){
 const p=$('pop');p.textContent=txt;p.style.color=color;p.classList.remove('on');void p.offsetWidth;p.classList.add('on');
}
function vib(v){if(opt.vib&&navigator.vibrate&&!G.auto&&!mute){try{navigator.vibrate(v)}catch(e){}}}
function shake(v){if(opt.shake)G.shake=Math.max(G.shake,v)}
function flash(v){if(opt.flash)G.flash=Math.max(G.flash,v)}
function squash(v){G.squashV+=v}

function applySuit(){
 const s=SUITS[save.eq.suit]||SUITS[0];
 skiBase.color.set((SKIS[save.eq.ski]||SKIS[0])[1]);skiBase.emissive.set(skiBase.color).multiplyScalar(.3);
 hats.forEach((h,i)=>h.visible=i===save.eq.hat);pets.forEach((h,i)=>h.visible=i>0&&i===save.eq.pet);
 suitMat.color.set(s.c);suitMat.emissive.set(s.c).multiplyScalar(.22);accMat.color.set(s.a);scarf.material.color.set(s.a);
}

function resetRun(startX){
 G.state='ready';G.trick=-1;G.tt=0;G.tn=0;G.tpts=0;G.tlist=0;G.gems=0;G.got=0;G.moonT=0;G.fevers=0;G.hits=0;rig.rotation.set(0,0,0);G.chain=0;G.maxChain=0;G.passed=0;recN=0;recT=0;play3=slot&&!G.auto?store.get('aj_g'+slot+'_'+cur,null):null;phantom.visible=false;for(const q of pillars){q.t=1;q.m.visible=false}G.x=startX??-62;G.y=hy(G.x);G.vx=0;G.vy=0;G.ang=slopeAng(G.x);G.w=0;G.t=0;G.st=0;G.q=0;G.jumped=false;G.gauge=0;G.fever=0;G.gust=0;G.seed=rnd(0,100);G.rings=0;G.sync=0;G.air=0;G.dist=0;G.score=0;G.land=0;G.squash=0;G.squashV=0;G.slow=0;G.slowT=0;G.hit=0;G.shake=0;G.flash=0;G.punch=0;G.done=false;G.near=false;G.fw=0;
 for(const r of rings){r.on=false;r.m.visible=false}
 for(const w of waves){w.t=1;w.m.visible=false}
 pl.fill(0);gl.fill(0);
 for(let i=0;i<SC;i++){sx[i]=G.x;sy[i]=G.y+1.6}
 trails[0].reset(G.x,G.y,-.28);trails[1].reset(G.x,G.y,.28);
 $('result').classList.add('hide');$('jump').classList.remove('hot');$('pop').classList.remove('on');
 intro();updCombo();applySuit();$('sname').textContent=STAGES[cur].i+' '+(mode==='cup'&&cup?CUPS[cup.id].n+' '+(cup.round+1)+'/4':mode==='day'&&mod?mod.i+' '+mod.n:mode==='duel'&&duel?'⚔️ '+duel.d+'m 도전':(cur+1)+'. '+STAGES[cur].n);hud();snapCamera();
}
function launch(){
 G.state='inrun';G.vx=14;G.st=0;sfx.go();squash(-2);
 hint();
}
function takeoffQuality(err){const a=Math.abs(err);return a<.075?3:a<.16?2:a<.3?1:0}
const DUR=.72;
function doTrick(){
 if(G.trick>=0||G.near||G.air<.35||G.y-hy(G.x)<9)return;
 let k=G.tlist;for(let i=0;i<TRICKS.length;i++){const c=(k+i)%TRICKS.length;if(owns('trick',c)){G.trick=c;G.tlist=c+1;break}}
 G.tt=0;squash(3);noise(.35,.2,800,4000);tone(520,0,.3,'triangle',.18,null,1040);
}
function endTrick(){
 G.tn++;const pts=Math.round((120+G.trick*40)*(1+Math.min(G.tn-1,5)*.25)*(mod&&mod.trick||1));
 G.tpts+=pts;if(G.fever<=0)G.gauge+=.14;
 pop(TRICKS[G.trick][1]+' '+TRICKS[G.trick][0]+' +'+pts,'#9fe8ff');sfx.ring(G.tn%6);
 burst(G.x,G.y+1,0,40,9,-1,.2,2,.8);G.trick=-1;rig.rotation.set(0,0,0);
}
function press(){
 if(G.paused)return;
 if(G.state==='ready'){launch();return}
 if(G.state==='inrun'&&!G.jumped){
  const err=G.x/G.vx;
  if(err>-.65){G.jumped=true;G.q=takeoffQuality(err);squash(-4);if(G.x>=-.05)takeoff()}
 }else if(G.state==='flight'){if(!G.jumped&&G.air<.12){G.jumped=true;G.q=1;G.vy+=BOOST[1]-BOOST[0];pop(QUAL[1],'#8fd8ff');sfx.jump(1)}else doTrick()}
}
function predictRings(){
 let x=G.x,y=G.y,vx=G.vx,vy=G.vy,t=0,n=0;
 const h=1/60,mix=(mod&&mod.mix||STAGES[cur].mix).split(','),g=GRAV*gmul();
 while(n<(G.reel?9:RN)&&t<14){
  vy+=(-g+g*(.64+lvl('glide')*.012))*h;vx-=.4*h;x+=vx*h;y+=vy*h;t+=h;
  if(t>=.75+n*.46){
   if(y-hy(x)<5||x>L+30)break;
   const r=rings[n],k=mix[(n+cur)%mix.length],off=k==='bird'?(n%2?3.4:-3.4):k==='ring'?0:Math.sin(n*2.1+cur)*1.7;
   r.kind=k;r.x=x;r.y=y+.8+off;r.on=true;r.m.visible=true;r.m.position.set(x,r.y,0);r.m.scale.setScalar(1);
   for(const q of KINDS)r.shapes[q].visible=q===k;
   n++;
  }
 }
}
const gmul=()=>STAGES[cur].g*(mod&&mod.g||1);
function updCombo(){
 let t='';
 if(save&&!G.auto&&save.streak>1)t='🔥 '+save.streak+'연속\n💎 x'+streakMul().toFixed(1);
 if(G.chain>1)t+=(t?'\n':'')+'⛓️ '+G.chain+' 콤보';
 $('combo').textContent=t;
}
const streakMul=()=>1+Math.min(Math.max(save.streak-1,0),10)*.1;
function relay(){
 let x=G.x,y=G.y,vx=G.vx,vy=G.vy,t=0;
 const h=1/60,g=GRAV*gmul();
 for(let i=0;i<RN;i++){
  const r=rings[i];if(!r.on||r.x<G.x+7)continue;
  while(x<r.x&&t<14){const gv=g*(t<G.moonT?.55:1);vy+=(-gv+gv*(.64+lvl('glide')*.012+(t<G.fever?.13:0)))*h;vx-=.3*h;x+=vx*h;y+=vy*h;t+=h}
  const off=r.kind==='bird'?(i%2?3.4:-3.4):0;
  r.y=Math.max(hy(r.x)+3,y+.8+off);r.m.position.y=r.y;
 }
}
function collect(r){
 const k=r.kind,c=ITEM[k];
 if(k==='bird'){G.chain=0;updCombo();vib(80);G.hits++;G.vx*=.86;G.w+=Math.random()<.5?4:-4;shake(.8);noise(.4,.4,2000,200);pop('🐦 비둘기가 면 뺏어감!','#ff8a7a');burst(r.x,r.y,0,30,8,0xffffff,.22,8,.8);relay();return}
 G.got++;G.chain++;G.maxChain=Math.max(G.maxChain,G.chain);updCombo();sfx.ring(Math.min(G.chain,12));squash(2.5);vib(15);
 floatText(k==='gold'?'+5💎':k==='crystal'?'+2💎':G.chain>2?'x'+G.chain+'!':'+80','#'+c.toString(16).padStart(6,'0'),r.x,r.y);
 if(G.chain%5===0){pillar(r.x,c,-6);burst(r.x,r.y,0,40,16,-1,.2,4,1.1);G.gauge+=G.fever>0||G.reel?0:.15}
 if(G.fever<=0)G.gauge+=k==='star'?.4:k==='ring'?.22:.1;
 if(k==='ring')G.vx+=1.2;
 else if(k==='gold'){G.gems+=5;pop('💎 +5','#ffd860')}
 else if(k==='crystal')G.gems+=2;
 else if(k==='balloon'){G.vy=Math.max(G.vy,Math.min(1,G.vy+4));sfx.go()}
 else if(k==='updraft'){G.vy=Math.max(G.vy,Math.min(3,G.vy+6));G.vx+=1;noise(.8,.3,300,3000);pop('♨️ 뜨거운 김','#7affc0')}
 else if(k==='moon'){G.moonT=2.4;pop('🌙 단무지 달 중력','#bcd0ff')}
 burst(r.x,r.y,0,20,12,c,.17,2,.7);wave(r.x,r.y,c,3.4,false);relay();
}
function takeoff(){
 G.state='flight';G.air=0;
 const s=slopeAng(0);
 G.vy=G.vx*Math.tan(s)+BOOST[G.q]*(1+lvl('jump')*.05);G.ang=.12;G.w=0;
 predictRings();squash(7);
 if(G.jumped){
  pop(QUAL[G.q],['#c8d4ff','#8fd8ff','#7dffc0','#ffe66d'][G.q]);sfx.jump(G.q);vib(G.q===3?60:25);
   if(G.q===3){pillar(0,0xffe66d,-7);pillar(0,0xffe66d,7)}
  burst(G.x,G.y+.4,0,20+G.q*40,8+G.q*4,G.q===3?0xffe66d:0x8fffe6,.22,4,.8);
  if(G.q===3){G.hit=.09;G.punch=1;flash(.55);shake(.5);G.gauge=.3;wave(G.x+1,G.y+.6,0xffe66d,6,false)}
  else{G.punch=.5;shake(.25)}
 }else{pop('점프대 그냥 지나침','#ff9bb0');noise(.4,.3,400,2000)}
 G.slowT=0;hint();
}
function startFever(){
 G.fever=4.2+lvl('fever')*.5;G.fevers++;relay();vib([30,40,30]);for(let i=0;i<4;i++)pillar(G.x+12+i*9,PAL[i],-14);G.gauge=1;pop('불맛 폭발!','#ffb040');sfx.fever();flash(.45);G.punch=.8;
 wave(G.x,G.y+1,0xd07bff,14,false);wave(G.x,G.y+1,0x5cf5d0,10,false,.15);
 burst(G.x,G.y+1,0,140,16,-1,.28,3,1.3);G.fw=0;
}
function firework(x,y,z){burst(x,y,z,70,13,PAL[(Math.random()*5)|0],.42,5,1.5);sfx.fire()}
function touchdown(){
 const s=slopeAng(G.x),err=Math.abs(G.ang-s);
 let g=err<.2?3:err<.42?2:err<.72?1:0;
 if(G.trick>=0)g=0;
 if(G.auto){g=3;G.ang=s;G.trick=-1}
 G.trick=-1;rig.rotation.set(0,0,0);
 G.land=g;G.y=hy(G.x);G.dist=Math.max(0,G.x);
 for(const r of rings){r.on=false;r.m.visible=false}
 G.st=0;G.fever=0;G.hop=0;vib(g?[40,30,60]:220);
 if(g>=2)for(let i=0;i<(g===3?6:2);i++)pillar(G.x+4+i*7,PAL[i%5],i%2?9:-9);
 if(g===0){
  G.state='crash';G.score=Math.round(G.dist*4+G.got*40+G.tpts*.4);G.vx*=.6;G.w=-9;
  pop('다 쏟았다! 전액 환불','#ff6a4a');sfx.crash();shake(1.2);G.hit=.12;
  burst(G.x,G.y+.6,0,60,13,0xdff2ff,.32,14,1.2);burst(G.x,G.y+2.6,0,150,12,0xff3c10,.34,13,1.5);burst(G.x,G.y+2.6,0,50,10,0xffd878,.3,12,1.5);
 }else{
  G.state='slide';G.ang=s;G.w=0;
  G.score=Math.round(G.dist*10+G.q*150+G.got*80+G.tpts+G.sync*60+[0,100,300,600][g]);
  pop(['','국물 30%, 면만 도착','국물 80%, 별점 4점','국물 100%, 별점 5점!'][g],['','#ffd0a0','#fff0c0','#ffe03a'][g]);
  sfx.land(g);sfx.boom();squash(-8);shake(.5+g*.2);G.hit=.1;G.slowT=g===3?.55:.25;flash(g===3?.38:.18);G.punch=1;
  wave(G.x,G.y+.25,0x7fa8ff,11,true);wave(G.x,G.y+.3,0x5cf5d0,20,true,.1);
  if(g===3){wave(G.x,G.y+.35,0xd07bff,30,true,.22);wave(G.x,G.y+2,0xffe66d,11,false,.05)}
  burst(G.x,G.y+.4,0,30+g*18,11+g*3,0x6f9cff,.15,16,1);
  burst(G.x,G.y+1,0,g*60,22,-1,.24,8,1.4);
 }
 if(!G.auto)save.jumps++;
 G.newBest=!G.auto&&g>0&&G.dist>save.best;
 if(G.newBest)save.best=Math.round(G.dist*10)/10;
 if(slot&&!G.auto)settle();
 $('jump').classList.remove('hot');hud();hint();
}
