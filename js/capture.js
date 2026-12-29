'use strict';
const frame=()=>new Promise(r=>requestAnimationFrame(r));
let shots=[];
async function makeShots(){
 if(shooting)return;
 shooting=true;mute=true;
 const btn=$('bShot');btn.textContent='⏳';
 await frame();
 const q=quality;quality=0;applyQuality();
 const oldSave=save,oldSlot=slot,oldCur=cur;save=blankSave();dress();slot=0;mode='stage';mod=null;cup=null;
 shots=[];G.auto=true;
 const step1=()=>{sim(1/60);updCamera(1/60);updWorld(1/60)};
 const until=c=>{for(let i=0;i<1400&&!c();i++)step1()};
 const snap=v=>{
  view=v;snapCamera();sky.position.copy(camera.position);updWorld(1/60);G.flash=0;render();
  shots.push(canvas.toDataURL('image/png'));view=null;snapCamera();
 };
 const go=(st,cond,v)=>{dress();setStage(st);applyQuality();resetRun();launch();until(cond);snap(v)};
 go(0,()=>G.x>-14,[6,1.8,6.5,0,1]);
 go(3,()=>G.state==='flight'&&G.air>1.1,[-7,1.4,9,3,.8]);
 go(7,()=>G.fever>0&&G.fever<3.6,[5,0,13,-1,2]);
 go(8,()=>G.trick>=0&&G.tt>.2&&G.air>1.5,[4,.6,8,0,1]);
 go(11,()=>G.air>3,[-9,6,15,5,0]);
 go(6,()=>G.air>2.2,[-10,3,9,6,0]);
 go(10,()=>G.state==='slide'&&G.st>.32,[9,5,13,-1,1.5]);
 go(2,()=>G.state==='slide'&&G.st>1.5,[5,1.2,8,0,1.5]);
 save=oldSave;slot=oldSlot;setStage(oldCur);quality=q;shooting=false;mute=false;
 applyQuality();btn.textContent='🖼️';
 const gal=$('gal');gal.textContent='';
 shots.forEach((u,i)=>{const im=document.createElement('img');im.src=u;im.alt='장면 '+(i+1);im.onclick=()=>download(u,'delivery_'+(i+1)+'.png');gal.appendChild(im)});
 attract();screen='gallery';show('gallery');
}
async function saveAll(){for(let i=0;i<shots.length;i++){download(shots[i],'delivery_'+(i+1)+'.png');await new Promise(r=>setTimeout(r,350))}}
