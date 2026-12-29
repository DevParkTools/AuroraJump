'use strict';
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3(),wantPos=new THREE.Vector3(),wantLook=new THREE.Vector3();
let asp=1,view=null,baseFov=60;
function wantCamera(){
 const t=clamp((asp-.5)/1.2,0,1);
 let ox=lerp(-12.5,-7,t),oy=lerp(5.2,2.8,t),oz=lerp(11.5,12.5,t),lx=lerp(4.6,5,t),ly=lerp(.2,.8,t);
 baseFov=lerp(68,54,t);
 if(G.state==='ready'){ox*=.75;oz*=.8;oy=lerp(4.5,3,t)}
 else if(G.state==='inrun'){const c=clamp((G.x+20)/20,0,1);ox=lerp(ox,ox*.7,c);oz=lerp(oz,oz*1.05,c)}
 else if(G.state==='flight'){const far=clamp(G.air/2,0,1);ox*=1+far*.08;oz*=1+far*.12;if(G.near){oz*=.9;oy*=1.15}}
 else if(G.state==='slide'&&G.land===3&&G.st<2.4&&!G.reel){const a=-.7+G.st*.95,d=lerp(12,15,1-t);ox=Math.sin(a)*d;oz=Math.cos(a)*d;oy=3.6;lx=0;ly=1.6}
 else if(G.state==='slide'){const c=clamp(G.st/1.6,0,1);ox=lerp(ox,6,c);oz=lerp(oz,lerp(15,13,t),c);oy=lerp(oy,4,c);lx=lerp(lx,0,c);ly=lerp(ly,1.6,c)}
 if(screen==='title'){ox=7;oy=1.5;oz=asp<.8?10:8;lx=asp<.8?.9:-1;ly=asp<.8?.6:1.4;baseFov=50}
 if(view){ox=view[0];oy=view[1];oz=view[2];lx=view[3];ly=view[4];if(asp<.8){ox*=1.15;oz*=1.15}}
 wantPos.set(G.x+ox,G.y+oy,oz);wantLook.set(G.x+lx,G.y+ly,0);
 wantPos.y=Math.max(wantPos.y,hy(wantPos.x)+1.6);
}
function snapCamera(){wantCamera();camPos.copy(wantPos);camLook.copy(wantLook);applyCamera(0)}
function applyCamera(dt){
 camera.position.copy(camPos);
 if(G.shake>0){const s=G.shake*G.shake*.6;camera.position.x+=rnd(-s,s);camera.position.y+=rnd(-s,s);G.shake=Math.max(0,G.shake-dt*2.2)}
 camera.lookAt(camLook);
 const fov=baseFov-G.punch*9+(G.fever>0?5:0);
 if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}
}
function updCamera(dt){
 wantCamera();
 const ox=camera.position.x,oy=camera.position.y,oz=camera.position.z;
 const k=damp(G.state==='slide'||G.state==='ready'?4:9,dt);
 camPos.x=lerp(camPos.x,wantPos.x,damp(16,dt));camPos.y=lerp(camPos.y,wantPos.y,k);camPos.z=lerp(camPos.z,wantPos.z,k);
 camLook.x=lerp(camLook.x,wantLook.x,damp(16,dt));camLook.y=lerp(camLook.y,wantLook.y,damp(10,dt));camLook.z=0;
 G.punch=Math.max(0,G.punch-dt*1.8);
 applyCamera(dt);
 camDX=camera.position.x-ox;camDY=camera.position.y-oy;camDZ=camera.position.z-oz;
}
function updWorld(dt){
 updSnow(dt);updMeteors(dt);updSet(dt);
 sky.position.copy(camera.position);
 ridgeFar.position.set(camera.position.x*.96,camera.position.y,camera.position.z);
 ridgeNear.position.set(camera.position.x*.9,camera.position.y,camera.position.z);peakG.position.set(camera.position.x*.93,camera.position.y,camera.position.z);ridgeNear.visible=ridgeFar.visible=false;
 skyMat.uniforms.t.value=snowMat.uniforms.t.value=G.time;
 const f=G.fever>0?1:0;
 skyMat.uniforms.fv.value=lerp(skyMat.uniforms.fv.value,f,damp(5,dt));
 snowMat.uniforms.fv.value=skyMat.uniforms.fv.value;
 snowMat.uniforms.cam.value.copy(camera.position);
 G.flash=Math.max(0,G.flash-dt*2.6);
}
