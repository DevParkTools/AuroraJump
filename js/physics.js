'use strict';
function control(){
 if(G.auto)return clamp((G.target-G.ang)*7-G.w*1.6-G.gust*.18-.04,-1,1);
 if(inp.key)return inp.key;
 if(inp.joy)return inp.joy;
 return inp.mouseT>0?inp.mouse:0;
}
function sim(dt){
 G.time+=dt;
 if(inp.mouseT>0)inp.mouseT-=dt;
 if(G.state==='ready'){
  G.y=hy(G.x);
  if(G.auto&&!G.reel){G.st+=dt;if(G.st>.5)launch()}
 }else if(G.state==='inrun'){
  G.st+=dt;G.vx=Math.min(33,G.vx+9.5*dt);
  G.x+=G.vx*Math.cos(slopeAng(G.x))*dt;G.y=hy(Math.min(0,G.x));G.ang=slopeAng(Math.min(0,G.x));
  const err=G.x/G.vx;
  if(G.auto&&!G.jumped&&err>-.025){G.jumped=true;G.q=3;takeoff()}
  if(Math.random()<dt*40)spawn(G.x-1,G.y+.1,rnd(-.4,.4),rnd(-4,1),rnd(1,4),rnd(-1.5,1.5),.5,.12,0xbfe8ff,8);
  if(G.state==='inrun'){
   const hot=!G.jumped&&err>-.32;
   $('jump').classList.toggle('hot',hot);
   if(G.x>=0){if(!G.jumped)G.q=0;takeoff();$('jump').classList.remove('hot')}
  }
 }else if(G.state==='flight'){
  G.air+=dt;
  if(G.trick>=0){
   G.tt+=dt;const e=Math.min(1,G.tt/DUR),a=e*e*(3-2*e)*Math.PI*2,k=G.trick;
   rig.rotation.set(k===2?a:k===5?a:0,k===0?a:k===3?a*2:k===5?a:0,k===1?a:k===4?Math.sin(a)*.5:0);
   if(e>=1)endTrick();
  }else if(G.auto&&G.air>.6&&G.y-hy(G.x)>16&&G.air%1.5<dt*1.5)doTrick();
  if(G.moonT>0)G.moonT-=dt;
  if(G.x>L+60)G.vy-=GRAV*.5*dt;
  if(!G.auto&&Math.abs(G.ang-G.target)>.32&&Math.random()<dt*70)spawn(G.x-.3,G.y+3,rnd(-.4,.4),G.vx*.5+rnd(-3,0),rnd(1,5),rnd(-2,2),.8,.2,Math.random()<.7?0xff4a14:0xffd070,14);
  const path=Math.atan2(G.vy,G.vx),alt=G.y-hy(G.x),land=slopeAng(G.x);
  const k=clamp((16-alt)/10,0,1)*(G.air>1.2?1:0);
  G.near=k>.5;
  G.target=lerp(clamp(path+.42,-.7,.45),land,k);
  G.gust=(Math.sin(G.time*1.7+G.seed)*.65+Math.sin(G.time*3.9+G.seed*2)*.35)*(mod&&mod.wind||STAGES[cur].wind)*(1-lvl('stable')*.12);
  const u=control();
  G.w+=(u*9+G.gust*1.5+.35+(!G.auto&&save.jumps<3?(G.target-G.ang)*3.2:0))*dt;G.w*=Math.exp(-3.5*dt);G.ang=clamp(G.ang+G.w*dt,-1.5,1.3);
  const err=Math.abs(G.ang-G.target),q=clamp(1-(err-.08)/.5,0,1),fv=G.fever>0;
  const gv=GRAV*gmul()*(G.moonT>0?.55:1);
  G.vy+=(-gv+gv*(.6+lvl('glide')*.012)*q+(fv?gv*.13:0))*dt;
  G.vx=Math.max(14,G.vx-(.3+Math.min(err,1.4)*2.4-(fv?1.2:0))*dt);
  G.x+=G.vx*dt;G.y+=G.vy*dt;
  if(q>.75){G.sync+=dt;if(!fv)G.gauge+=dt*.34}
  if(fv){
   G.fever-=dt;G.gauge=Math.max(0,G.fever/(4.2+lvl('fever')*.5));
   G.fw-=dt;if(G.fw<=0){G.fw=.45;firework(G.x+rnd(4,26),G.y+rnd(-2,10),rnd(-22,-9))}
  if(G.fever<=0)relay();
  }else if(G.gauge>=1)startFever();
  for(let i=0;i<RN;i++){
   const r=rings[i];if(!r.on)continue;
   const k=r.kind;
   if(k==='ring'||k==='gold')r.m.rotation.x+=dt*1.6;else if(k==='bird'){r.m.position.y=r.y+Math.sin(G.time*5+i)*.4;r.shapes.bird.rotation.x=Math.sin(G.time*14+i)*.7}else r.m.rotation.y+=dt*2;
   const reach=3.2+lvl('magnet')*.55;
   if(G.x>=r.x){r.on=false;r.m.visible=false;if(Math.abs(G.y+.8-r.y)<(k==='bird'?2:reach))collect(r);else if(k!=='bird'){G.chain=0;updCombo()}}
  }
  if(G.near&&alt<3.5&&!G.slowDone&&G.air>2){G.slowT=.3;G.slowDone=true}
  if(G.air>.15&&G.y<=hy(G.x)&&G.x>0){G.slowDone=false;touchdown()}
  G.dist=Math.max(0,G.x);
  recT-=dt;if(recT<=0&&recN<RECN){recT+=1/15;rec[recN*3]=G.x;rec[recN*3+1]=G.y;rec[recN*3+2]=G.ang;recN++}
  if(!G.auto){
   const mine=save.sbest[cur]||0,foe=mode==='duel'&&duel?duel.d:0;
   if(!(G.passed&1)&&mine>20&&G.x>mine){G.passed|=1;pop('🚩 내 기록 돌파!','#7dffc0');sfx.fever();pillar(mine,0x3fe8a0,-6);burst(G.x,G.y+1,0,90,18,-1,.26,3,1.2);flash(.3)}
   if(!(G.passed&2)&&foe&&G.x>foe){G.passed|=2;pop('⚔️ 친구 추월!','#ff8aa0');sfx.fever();pillar(foe,0xff4060,6);burst(G.x,G.y+1,0,90,18,-1,.26,3,1.2);flash(.3)}
  }
  if(Math.random()<dt*(fv?90:25))spawn(G.x-1.2,G.y+rnd(0,.5),rnd(-.6,.6),rnd(0,8),rnd(-1,2),rnd(-2,2),.9,fv?.24:.12,fv?PAL[(Math.random()*5)|0]:0x8fe0ff,1);
 }else if(G.state==='slide'){
  G.st+=dt;G.vx=Math.max(0,G.vx-G.vx*1.1*dt-2*dt);
  if(G.land>=2){const e=clamp((G.st-.35)/.8,0,1);G.hop=Math.sin(e*Math.PI)*1.5;rig.rotation.y=G.land===3?e*e*(3-2*e)*Math.PI*2:0}G.x+=G.vx*dt;G.y=hy(G.x);G.ang=slopeAng(G.x);
  if(G.vx>3){for(let i=0;i<2;i++)spawn(G.x-1,G.y+.2,rnd(-.6,.6),G.vx*.35+rnd(-3,3),rnd(2,7),rnd(-6,6),.7,.2,0xd8efff,14)}
  G.fw-=dt;if(G.fw<=0&&G.st<2.2&&G.land>1){G.fw=.22;firework(G.x+rnd(2,18),G.y+rnd(5,13),rnd(-18,-6))}
  if(!G.done&&G.st>1.25){G.done=true;finish()}
 }else if(G.state==='crash'){
  G.st+=dt;G.vx*=Math.exp(-2.2*dt);G.x+=G.vx*dt;G.y=hy(G.x)+Math.abs(Math.sin(G.st*9))*Math.max(0,1.2-G.st);
  G.w*=Math.exp(-2.4*dt);G.ang+=G.w*dt;
  if(!G.done&&G.st>.55){G.done=true;finish()}
 }
 if(MP.on)versusStep(dt);
 if(G.reel)reelTick(dt);
 else if(G.auto&&G.done&&G.st>2.6&&!shooting){if(screen==='game'&&!slot)demoNext();resetRun()}
 pose(dt);updShow(dt);updPhantom();updParts(dt);updWaves(dt);
 $('edge').classList.toggle('on',G.fever>0&&opt.flash&&!clean&&!shooting&&screen==='game');
}
function pose(dt){
 G.squashV+=(-G.squash*220-G.squashV*14)*dt;G.squash+=G.squashV*dt;
 const sq=clamp(G.squash,-.45,.55);
 let lean=0,crouch=0,arm=0,vee=0;
 if(G.state==='ready'){crouch=.35;lean=-.3;arm=.3}
 else if(G.state==='inrun'){crouch=G.jumped?.05:.55;lean=G.jumped?-.5:-.8;arm=-1.1}
 else if(G.state==='flight'){lean=-.92;arm=-.35;vee=.2}
 else if(G.state==='slide'){crouch=.3;lean=-.2;arm=G.st>.4?2.6:1.4}
 else{lean=-1.4;arm=2}
 const k=damp(12,dt);
 torso.rotation.z=lerp(torso.rotation.z,lean,k);
 torso.position.y=lerp(torso.position.y,.78-crouch*.4,k);
 for(let i=0;i<2;i++){
  const s=i?1:-1;
  legs[i].scale.y=(torso.position.y)/.78;legs[i].position.y=torso.position.y*.62;
  arms[i].rotation.z=lerp(arms[i].rotation.z,arm,k);
  arms[i].rotation.x=-s*(G.state==='slide'&&G.land===3?1:.25);
  skis[i].rotation.y=lerp(skis[i].rotation.y,-s*vee,k);
 }
 body.scale.set(1-sq*.5,1+sq,1-sq*.5);
 skier.position.set(G.x,G.y+(G.state==='slide'?G.hop:0),0);
 if(G.state==='crash'){rig.rotation.x=G.st<1?G.st*11:rig.rotation.x}
 skier.rotation.z=G.ang;
 body.rotation.z=G.state==='flight'?-G.ang*.35-.12:0;
 for(let i=0;i<2;i++){const w=wings[i];w.visible=G.fever>0;w.rotation.x=(i?1:-1)*Math.sin(G.time*13)*.35}
 const ca=Math.cos(G.ang),sa=Math.sin(G.ang);
 const nx=G.x-.25*ca-(1.55-crouch*.5)*sa,ny=G.y-.25*sa+(1.55-crouch*.5)*ca;
 let px=nx,py=ny;const spd=Math.min(1,G.vx/20);
 for(let i=0;i<SC;i++){
  const tx=px-.27,ty=py-(1-spd)*.18+Math.sin(G.time*18-i*.8)*.045*spd;
  sx[i]=lerp(sx[i],tx,damp(32,dt));sy[i]=lerp(sy[i],ty,damp(32,dt));
  let dx=sx[i]-px,dy=sy[i]-py;const d=Math.hypot(dx,dy)||1;
  if(d>.29){sx[i]=px+dx/d*.29;sy[i]=py+dy/d*.29;dx=sx[i]-px;dy=sy[i]-py}
  put(scarf,i,sx[i],sy[i],0,1,1-i*.04,1,undefined,Math.atan2(dy,dx));
  px=sx[i];py=sy[i];
 }
 scarf.instanceMatrix.needsUpdate=true;
 const pet=pets[save.eq.pet];
 if(save.eq.pet){const k=damp(7,dt);pet.position.x+=(G.x-2.6-pet.position.x)*(Math.abs(pet.position.x-G.x)>12?1:k);pet.position.y+=(G.y+2.3+Math.sin(G.time*4)*.3-pet.position.y)*(Math.abs(pet.position.y-G.y)>12?1:k);pet.position.z=.9;pet.rotation.y=Math.sin(G.time*3)*.4}
 const moving=G.state==='flight'||G.state==='inrun'||G.state==='slide';
 const tc=TRAILS[save.eq.trail][1];
 let r=tc?tc[0]:.5+.5*Math.cos(G.time*4),g=tc?tc[1]:.5+.5*Math.cos(G.time*4+2.1),b=tc?tc[2]:.5+.5*Math.cos(G.time*4+4.2);
 if(G.fever>0){const h=G.time*3;r=.6+.6*Math.cos(h);g=.6+.6*Math.cos(h+2.1);b=.6+.6*Math.cos(h+4.2)}
 else if(!moving){r=g=b=0}
 for(let i=0;i<2;i++){
  const z=i?.6:-.6,zz=G.state==='flight'?z:z*.46;
  trails[i].w=G.fever>0?.28:.09;
  trails[i].push(G.x-1.2*ca,G.y-1.2*sa+.05,zz,r,g,b);
 }
 gtimer-=dt;
 if(gtimer<=0&&moving&&(G.fever>0||(G.state==='flight'&&G.q===3&&G.air<1.2)||G.trick>=0)){
  gtimer=.07;gx[gi]=G.x;gyy[gi]=G.y;ga[gi]=G.ang;gl[gi]=1;gi=(gi+1)%GN;
 }
 for(let i=0;i<GN;i++){
  if(gl[i]<=0){put(ghosts,i,0,0,0,0,0,0,0);continue}
  gl[i]-=dt*2.4;const f=Math.max(0,gl[i])*.34;
  tmpC.setHSL((G.time*.4+i/GN)%1,.9,.6).multiplyScalar(f);
  put(ghosts,i,gx[i],gyy[i],0,1,1,1,undefined,ga[i]);ghosts.setColorAt(i,tmpC);
 }
 ghosts.instanceMatrix.needsUpdate=ghosts.instanceColor.needsUpdate=true;
 guide.visible=G.state==='flight'&&!clean&&!shooting;
 if(guide.visible){
  guide.position.set(G.x+.25*Math.cos(G.target),G.y-.45+.25*Math.sin(G.target),0);guide.rotation.z=G.target;
  guide.material.color.set(Math.abs(G.ang-G.target)<.2?0x58ffb0:G.near?0xff6b7f:0xffc04a);
 }
 const cue=G.state==='inrun'&&!G.jumped||G.state==='ready';
 lipBar.visible=cue;lipRing.visible=G.state==='inrun'&&!G.jumped&&!shooting;
 if(lipRing.visible){const e=clamp(-G.x/G.vx,0,1.4);lipRing.scale.setScalar(.55+e*1.7);lipRing.material.color.set(e<.16?0x7dffb0:0xffe16a)}
}
