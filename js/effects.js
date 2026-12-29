'use strict';
const PN=1400,parts=instanced(new THREE.OctahedronGeometry(1),glowMat(0xffffff),PN);
const pp=new Float32Array(PN*3),pv=new Float32Array(PN*3),pc=new Float32Array(PN*3),pl=new Float32Array(PN),pm=new Float32Array(PN),ps=new Float32Array(PN),pg=new Float32Array(PN);
let pi=0,pmax=PN;
for(let i=0;i<PN;i++)put(parts,i,0,0,0,0,0,0,0xffffff);
function spawn(x,y,z,vx,vy,vz,life,size,color,grav){
 const i=pi;pi=(pi+1)%pmax;
 pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz;
 tmpC.set(color);pc[i*3]=tmpC.r;pc[i*3+1]=tmpC.g;pc[i*3+2]=tmpC.b;
 pl[i]=pm[i]=life;ps[i]=size;pg[i]=grav;
}
const PAL=[0xff5a1e,0xffc028,0xe8281c,0xffe66d,0xff8a3a,0xfff4dc];
function burst(x,y,z,n,sp,color,size,grav,life){
 for(let i=0;i<n;i++){
  const u=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u),s=sp*rnd(.45,1);
  spawn(x,y,z,r*Math.cos(a)*s,u*s,r*Math.sin(a)*s,life*rnd(.6,1.2),size*rnd(.6,1.3),color<0?PAL[(Math.random()*PAL.length)|0]:color,grav);
 }
}
function updParts(dt){
 const m=parts.instanceMatrix.array,c=parts.instanceColor.array,drag=Math.exp(-1.4*dt);
 for(let i=0;i<PN;i++){
  const o=i*16,k=i*3;
  if(pl[i]<=0){m[o]=m[o+5]=m[o+10]=0;continue}
  pl[i]-=dt;
  pv[k]*=drag;pv[k+1]=pv[k+1]*drag-pg[i]*dt;pv[k+2]*=drag;
  pp[k]+=pv[k]*dt;pp[k+1]+=pv[k+1]*dt;pp[k+2]+=pv[k+2]*dt;
  const f=Math.max(0,pl[i]/pm[i]),s=ps[i]*f;
  m[o]=m[o+5]=m[o+10]=s;m[o+12]=pp[k];m[o+13]=pp[k+1];m[o+14]=pp[k+2];
  c[k]=pc[k]*f*1.5;c[k+1]=pc[k+1]*f*1.5;c[k+2]=pc[k+2]*f*1.5;
 }
 parts.instanceMatrix.needsUpdate=parts.instanceColor.needsUpdate=true;
}

const SN=1100,snow=instanced(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.75,depthWrite:false,fog:false}),SN);
const sp3=new Float32Array(SN*4);
for(let i=0;i<SN;i++){sp3[i*4]=rnd(-30,30);sp3[i*4+1]=rnd(-18,22);sp3[i*4+2]=rnd(-26,8);sp3[i*4+3]=rnd(.018,.065);put(snow,i,0,0,0,1,1,1)}
function wrap(v,a,b){const w=b-a;return ((v-a)%w+w)%w+a}
let camDX=0,camDY=0,camDZ=0;
function updSnow(dt){
 const m=snow.instanceMatrix.array,cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
 const wind=-5-G.gust*5,st=1+Math.min(5,Math.hypot(camDX,camDY)/Math.max(dt,.001)*.1);
 for(let i=0;i<snow.count;i++){
  const k=i*4,o=i*16;
  sp3[k]=wrap(sp3[k]+wind*dt-camDX,-30,30);
  sp3[k+1]=wrap(sp3[k+1]-(2.2+sp3[k+3]*30)*dt-camDY,-18,22);
  sp3[k+2]=wrap(sp3[k+2]-camDZ,-26,8);
  const s=sp3[k+3],near=sp3[k+2]>-4?.5:1;
  m[o]=s*st*near;m[o+5]=m[o+10]=s*near;
  m[o+12]=cx+sp3[k];m[o+13]=cy+sp3[k+1];m[o+14]=cz+sp3[k+2];
 }
 snow.instanceMatrix.needsUpdate=true;
}

const MN=7,meteors=instanced(new THREE.PlaneGeometry(1,1),glowMat(0xffffff),MN);
const mx=new Float32Array(MN),my=new Float32Array(MN),ml=new Float32Array(MN);let mtimer=0;
for(let i=0;i<MN;i++)put(meteors,i,0,0,0,0,0,0,0xcfefff);
function updMeteors(dt){
 mtimer-=dt;
 if(mtimer<=0){mtimer=G.fever>0||setKind==='meteor'?.18:rnd(.7,1.8);for(let i=0;i<MN;i++)if(ml[i]<=0){ml[i]=1;mx[i]=rnd(-90,170);my[i]=rnd(8,85);break}}
 for(let i=0;i<MN;i++){
  if(ml[i]<=0){put(meteors,i,0,0,0,0,0,0);continue}
  ml[i]-=dt*1.1;mx[i]-=130*dt;my[i]-=52*dt;
  const f=Math.sin(Math.max(0,ml[i])*Math.PI);
  put(meteors,i,camera.position.x+mx[i],camera.position.y+my[i],camera.position.z-300,34*f,.8*f,1,undefined,.38);
 }
 meteors.instanceMatrix.needsUpdate=true;
}

const waves=[0,1,2,3,4].map(()=>{const m=mesh(new THREE.RingGeometry(.86,1,64),glowMat(0x8fffe6),0,0,0,scene);m.material.side=THREE.DoubleSide;m.visible=false;return{m,t:1,size:10,d:0}});
let wi=0;
function wave(x,y,color,size,flat,delay){
 const w=waves[wi];wi=(wi+1)%waves.length;
 w.m.position.set(x,y,0);
 if(flat)w.m.rotation.set(-Math.PI/2,0,slopeAng(x),'ZXY');else w.m.rotation.set(0,-.5,0,'ZXY');
 w.m.material.color.set(color);w.t=0;w.size=size;w.d=delay||0;w.m.visible=false;
}
function updWaves(dt){
 for(const w of waves){
  if(w.t>=1)continue;
  if(w.d>0){w.d-=dt;continue}
  w.t+=dt*1.5;w.m.visible=w.t<1;
  const e=1-(1-Math.min(1,w.t))**3;w.m.scale.setScalar(.2+e*w.size);w.m.material.opacity=1-w.t;
 }
}

const RN=18,ITEM={ring:0x58f0ff,gold:0xffd040,crystal:0xc080ff,star:0xfff27a,balloon:0xff6a9a,updraft:0x7affc0,moon:0xbcd0ff,bird:0xc8ccd8},KINDS=Object.keys(ITEM);
const imat={};for(const k of KINDS)imat[k]=bas(k==='updraft'||k==='star'||k==='balloon'?ITEM[k]:0xffffff);
const rings=[];
for(let i=0;i<RN;i++){
 const m=new THREE.Group(),shapes={};scene.add(m);m.visible=false;
 for(const k of KINDS){const o=mesh(G3(k,1),imat[k],0,0,0,m);o.visible=false;shapes[k]=o}
 shapes.ring.rotation.y=shapes.gold.rotation.y=shapes.moon.rotation.y=Math.PI/2-.55;
 mesh(G3('birdWing',1),bas(0x9aa2b8),0,0,0,shapes.bird);
 rings.push({m,shapes,x:0,y:0,on:false,kind:'ring'});
}

const VN=70,speedL=instanced(new THREE.BoxGeometry(1,.03,.03),glowMat(0x9fdcff),VN);
const vl=[];for(let i=0;i<VN;i++)vl.push([rnd(-24,24),rnd(-7,9),rnd(-9,6)]);
const CN=260,crowd=instanced(G3('person'),lam(0xffffff,0x222244),CN),sticks=instanced(G3('stick'),vc(glowMat(0xffffff)),CN),faces=new THREE.InstancedMesh(G3('personFace',1),bas(0xffffff),CN);
faces.instanceMatrix=crowd.instanceMatrix;faces.frustumCulled=false;scene.add(faces);
const crowdP=[];for(let i=0;i<CN;i++){crowdP.push([rnd(.3,1),-rnd(8.6,11.6),rnd(0,6.3)]);put(crowd,i,0,0,0,1,1,1,PAL[i%5]);put(sticks,i,0,0,0,1,1,1,PAL[(i*3)%5])}
const pillars=[0,1,2,3,4,5,6,7].map(()=>{const m=mesh(new THREE.CylinderGeometry(1,1,1,12,1,true),glowMat(0x8fffe6),0,0,0,scene);m.material.side=THREE.DoubleSide;m.visible=false;return{m,t:1}});
let pli=0;
function pillar(x,color,z){const q=pillars[pli];pli=(pli+1)%8;q.t=0;q.m.position.set(x,hy(x)+15,z||0);q.m.material.color.set(color);q.m.visible=true}
function flag(color){const g=new THREE.Group();scene.add(g);mesh(new THREE.CylinderGeometry(.09,.09,7,6),glowMat(0xffffff),0,3.5,0,g);mesh(new THREE.BoxGeometry(2.6,1.4,.08),glowMat(color),1.35,6.2,0,g);g.visible=false;return g}
const myFlag=flag(0x3fe8a0),foeFlag=flag(0xff4060);
const dizzy=instanced(new THREE.OctahedronGeometry(.16),glowMat(0xffe66d),5);
for(let i=0;i<5;i++)put(dizzy,i,0,0,0,0,0,0,0xffffff);
const gmat=glowMat(0x6a9cff);gmat.opacity=.35;
const phantom=new THREE.Mesh(ghostGeo(),gmat);phantom.visible=false;phantom.frustumCulled=false;scene.add(phantom);
const RECN=600,rec=new Float32Array(RECN*3);let recN=0,recT=0,play3=null;
const floats=[];for(let i=0;i<8;i++){const d=el0();floats.push(d)}
function el0(){const d=document.createElement('div');d.className='float';$('floats').appendChild(d);return d}
let fi=0;const proj=new THREE.Vector3();
function floatText(t,color,x,y){
 if(clean||shooting||mute)return;
 proj.set(x,y,0).project(camera);if(proj.z>1)return;
 const d=floats[fi];fi=(fi+1)%8;
 d.textContent=t;d.style.color=color;d.style.left=clamp((proj.x*.5+.5)*stage.clientWidth-30,8,stage.clientWidth-90)+'px';d.style.top=clamp((.5-proj.y*.5)*stage.clientHeight,90,stage.clientHeight-160)+'px';
 d.classList.remove('on');void d.offsetWidth;d.classList.add('on');
}
const bits=[];for(let i=0;i<70;i++){const b=document.createElement('i');b.style.background=['#ff5a1e','#ffc028','#e8281c','#ffe66d','#fff4dc'][i%5];$('confetti').appendChild(b);bits.push(b)}
function confetti(){
 if(!opt.flash)return;
 for(const b of bits){b.classList.remove('on');b.style.left=rnd(0,100)+'%';b.style.setProperty('--d',rnd(1.2,2.6)+'s');b.style.setProperty('--x',rnd(-80,80)+'px');b.style.setProperty('--r',rnd(-900,900)+'deg')}
 void $('confetti').offsetWidth;for(const b of bits)b.classList.add('on');
}
function wipe(){const w=$('wipe');w.classList.remove('on');void w.offsetWidth;w.classList.add('on')}
let lastIntro=-1;
function intro(){
 if(G.reel||shooting||mute||clean||lastIntro===cur)return;lastIntro=cur;
 const e=$('intro');e.textContent=STAGES[cur].i+' '+STAGES[cur].n;const m=document.createElement('small');m.textContent='배달지 '+(cur+1)+' · 🎯 '+goalDist(cur)+'m';e.appendChild(m);
 e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
}
function updShow(dt){
 const T=G.time,cheer=G.state==='slide'&&G.land>0,sk=G.x;
 for(let i=0;i<CN;i++){
  const c=crowdP[i],x=L*c[0]+20,near=Math.abs(x-sk)<70;
  const h=near&&cheer?Math.abs(Math.sin(T*9+c[2]))*1.1:Math.abs(Math.sin(T*2.5+c[2]))*.18;
  const y=hy(x)+.75+h;
  put(crowd,i,x,y,c[1],1,1,1);put(sticks,i,x+.3,y+.9,c[1],1,1,1,undefined,Math.sin(T*(cheer?11:3)+c[2])*.7);
 }
 crowd.instanceMatrix.needsUpdate=sticks.instanceMatrix.needsUpdate=true;
 const fast=G.state==='flight'||G.state==='inrun'?clamp((G.vx-20)/16,0,1)+(G.fever>0?.6:0):0;
 speedL.visible=fast>.05&&opt.flash;
 if(speedL.visible){
  for(let i=0;i<VN;i++){const v=vl[i];v[0]=wrap(v[0]-G.vx*1.8*dt,-24,24);put(speedL,i,G.x+v[0],G.y+v[1],v[2],fast*3.2,fast,fast)}
  speedL.instanceMatrix.needsUpdate=true;
 }
 for(let i=0;i<8;i++){const q=pillars[i];if(q.t>=1)continue;q.t+=dt*.9;const e=Math.min(1,q.t*3),w=(1-q.t)*1.3;q.m.scale.set(w,30*e,w);q.m.material.opacity=(1-q.t)*.3;q.m.visible=q.t<1}
 const dz=G.state==='crash';dizzy.visible=dz;
 if(dz){for(let i=0;i<5;i++){const a=T*6+i*1.256;put(dizzy,i,G.x+Math.cos(a)*1.1,G.y+2.3,Math.sin(a)*1.1,1,1,1)}dizzy.instanceMatrix.needsUpdate=true}
 const lf=save&&!G.auto?save.sbest[cur]||0:0;
 myFlag.visible=lf>20;if(myFlag.visible)myFlag.position.set(lf,hy(lf),-6);
 foeFlag.visible=mode==='duel'&&!!duel;if(foeFlag.visible)foeFlag.position.set(duel.d,hy(duel.d),6);
}
function updPhantom(){
 const n=play3?play3.length/3:0,k=G.air*15,i=k|0;
 phantom.visible=opt.ghost&&!G.auto&&G.state==='flight'&&i<n-1;
 if(!phantom.visible)return;
 const f=k-i,a=i*3,b=a+3;
 phantom.position.set(lerp(play3[a],play3[b],f),lerp(play3[a+1],play3[b+1],f),-1.6);phantom.rotation.z=play3[a+2];
}
