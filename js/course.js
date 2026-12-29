'use strict';
const vc=m=>{m.vertexColors=true;return m};
const lam=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0,vertexColors:true});
const bas=c=>new THREE.MeshBasicMaterial({color:c,fog:false,vertexColors:true});
const glowMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
function instanced(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;scene.add(m);return m}
const dum=new THREE.Object3D(),tmpC=new THREE.Color();
function put(m,i,x,y,z,sx,sy,sz,c,rz){dum.position.set(x,y,z);dum.scale.set(sx,sy,sz);dum.rotation.set(0,0,rz||0);dum.updateMatrix();m.setMatrixAt(i,dum.matrix);if(c!==undefined)m.setColorAt(i,tmpC.set(c))}

const treeMat=lam(0x14405a);
const pine=instanced(G3('pine'),treeMat,520);
const snowCap=instanced(G3('pineSnow'),lam(0xcfe4ff,0x16223c),520);
const trees=[];for(let i=0;i<520;i++)trees.push([rnd(-90,680),-rnd(13,75),rnd(.8,2.2)]);
const post=instanced(G3('post'),vc(glowMat(0xffffff)),400);
const HN=22,houses=instanced(G3('house'),lam(0xffffff,0x181430),HN),houseW=new THREE.InstancedMesh(G3('houseWin'),bas(0xffffff),HN);
houseW.instanceMatrix=houses.instanceMatrix;houseW.frustumCulled=false;scene.add(houseW);
const peakG=new THREE.Group();scene.add(peakG);
const peakLo={value:new THREE.Color()},peakM=bas(0xffffff);peakM.onBeforeCompile=s=>{s.uniforms.lo=peakLo;s.vertexShader='varying float pY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npY=position.y;');s.fragmentShader='varying float pY;uniform vec3 lo;\n'+s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=mix(lo*.84,mix(gl_FragColor.rgb,lo*.84,.25),smoothstep(.12,.62,pY));')};
const peaks=[G3('peakA'),G3('peakB')].map(g=>{const m=new THREE.InstancedMesh(g,peakM,12);m.frustumCulled=false;peakG.add(m);return m});
for(let i=0;i<24;i++){const m=peaks[i%2],x=-1000+i*86+(i*47%31),h=62+(i*53%70);put(m,i>>1,x,-92,-430-(i*29%40),h*(.95+(i%3)*.18),h,h*.5)}
const mark=instanced(new THREE.BoxGeometry(.35,.08,14),glowMat(0xffffff),18);
const beam=instanced(new THREE.CylinderGeometry(.16,.55,40,8,1,true),glowMat(0xffffff),12);
const lamp=instanced(G3('lamp'),vc(glowMat(0xffffff)),160);
const strut=instanced(G3('strut'),lam(0x5a7cc8,0x101c44),16);
function placeCourse(){
 inrunT();hillT();
 trees.forEach(([x,z,k],i)=>{const y=gy(x,z);put(pine,i,x,y+1.2*k,z,k,k,k);put(snowCap,i,x,y+1.2*k,z,k,k,k)});
 for(let i=0;i<200;i++){
  const x=-64+i*2.6,c=i%2?0xe8301c:0xffc020;
  put(post,i*2,x,hy(x)+1,-7.6,1,1,1,c);put(post,i*2+1,x,hy(x)+1,7.6,1,.35,1,c);
 }
 for(let i=0;i<HN;i++){const x=L*.8+i*(L*.2+240)/HN+(i*13%7),z=-(17+i*11%19),y=gy(x,z),k=.9+(i%3)*.18;put(houses,i,x,y-.1,z,k,k,k);for(let j=0;j<520;j++){const t=trees[j];if(Math.abs(t[0]-x)<4.5&&Math.abs(t[1]-z)<5){put(pine,j,0,-999,0,0,0,0);put(snowCap,j,0,-999,0,0,0,0)}}}
 const gd=goalDist(cur);
 for(let i=0;i<18;i++){const x=i<17?20*(i+1):gd;put(mark,i,x,hy(x)+(i<17?.08:.14),0,i<17?1:3,1,1,i===17?0xff5070:x%100===0?0xffd24a:0x1f7f9c,slopeAng(x))}
 for(let i=0;i<12;i++){const x=20+i*40,c=i%2?0x3a1006:0x3a2806;put(beam,i,x,hy(x)+19,-19,1,1,1,c,(i%2?.12:-.12))}
 for(let i=0;i<160;i++){const x=rnd(L*.75,L+260),z=-rnd(12,90);put(lamp,i,x,gy(x,z)+rnd(.4,1.6),z,1,1,1,i%3?0xffb15c:0x8fe9ff)}
 for(let i=0;i<16;i++){const x=-100+Math.floor(i/2)*12,h=12;put(strut,i,x,hy(x)-h/2-.3,i%2?-6:6,1,h,1)}
 for(const m of [houses,pine,snowCap,post,mark,beam,lamp,strut]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}

const whale=new THREE.Group();scene.add(whale);
const whaleTail=new THREE.Group();
{
 const wm=bas(0x9fb4d8);
 whale.add(new THREE.Mesh(G3('whale',1),wm));
 whaleTail.position.x=-13;whale.add(whaleTail);whaleTail.add(new THREE.Mesh(G3('whaleTail',1),wm));
 whale.scale.setScalar(1.5);
}
const moon=new THREE.Group();scene.add(moon);
moon.add(new THREE.Mesh(G3('moonBody'),bas(0xffe038)));
moon.add(new THREE.Mesh(new THREE.SphereGeometry(34,32,20),glowMat(0x1c2a5a)));
const FN=70,floaters=instanced(new THREE.OctahedronGeometry(1),glowMat(0xffffff),FN);
const fl=[];for(let i=0;i<FN;i++)fl.push([rnd(-20,420),rnd(0,46),-rnd(22,110),rnd(.7,2.6),rnd(0,6.3)]);
for(let i=0;i<FN;i++)put(floaters,i,0,0,0,0,0,0,0xffffff);
const DN=46,serpent=instanced(G3('dragonSeg',1),bas(0xffffff),DN),dhead=new THREE.Mesh(G3('dragonHead',1),bas(0xffffff));
scene.add(dhead);dhead.visible=false;
for(let i=0;i<DN;i++)put(serpent,i,0,0,0,0,0,0,0xffffff);
let setKind='';
function setStage(i){
 cur=i;const t=STAGES[i];L=t.L;D=t.D;setKind=t.set;
 const u=skyMat.uniforms;u.hi.value.set(t.hi);u.lo.value.set(t.lo);u.ca.value.set(t.a);u.cb.value.set(t.b);
 scene.fog.color.set(t.lo);snowMat.uniforms.fog.value.set(t.lo);snowMat.uniforms.tint.value.set(t.tint);snowMat.uniforms.rc.value.set(t.ridge);snowMat.uniforms.sc.value.set(t.b);post3.sunColor.set(t.b);clouds.uniforms.cov.value=t.snow>1?.62:t.set==='moon'||t.set==='meteor'?.46:.53;
 ridgeFar.material.color.set(t.ridge);ridgeNear.material.color.set(t.ridge);treeMat.color.set(t.tree).multiplyScalar(2.2);peakLo.value.set(t.lo);peakM.color.set(t.ridge).multiplyScalar(1.5);
 whale.visible=t.set==='whale';moon.visible=t.set==='moon';serpent.visible=dhead.visible=t.set==='serpent';
 floaters.visible=t.set==='lantern'||t.set==='crystal'||t.set==='fire';
 placeCourse();
}
function updSet(dt){
 const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,T=G.time;
 if(whale.visible){whale.position.set(cx+95-((T*9)%240),cy+14+Math.sin(T*.6)*4,cz-190);whale.rotation.set(0,Math.PI,Math.sin(T*.6)*.08);whaleTail.rotation.z=Math.sin(T*2.2)*.3}
 if(moon.visible)moon.position.set(cx+70,cy+38,cz-330);
 if(floaters.visible){
  const kind=setKind;
  for(let i=0;i<FN;i++){
   const f=fl[i];let y=f[1],s=f[3],c=0xffa040,x=f[0],sy=1.3;
   if(kind==='lantern'){y=(f[1]+T*2.2)%48}
   else if(kind==='crystal'){c=i%2?0x60e8ff:0xc090ff;y=f[1]*.3+Math.sin(T+f[4])*1.5;sy=3}
   else{c=i%3?0x80ffb0:0xff80e0;x+=Math.sin(T*.8+f[4])*6;y=f[1]*.5+Math.sin(T*1.3+f[4])*3;s*=.35;sy=1}
   put(floaters,i,x,hy(x)+y+3,f[2],s,s*sy,s,c,Math.sin(T+f[4])*.15);
  }
  floaters.instanceMatrix.needsUpdate=floaters.instanceColor.needsUpdate=true;
 }
 if(serpent.visible){
  const m=serpent.instanceMatrix.array;
  for(let i=0;i<DN;i++){
   const p=T*.55-i*.085,k=(1-i/DN)*4.2+1;
   put(serpent,i,cx+40+Math.sin(p)*100,cy+22+Math.sin(p*2.3)*11,cz-190+Math.cos(p)*45,i?k:0,k,k,undefined,Math.atan2(25.3*Math.cos(p*2.3),100*Math.cos(p)));
   tmpC.set(i%3?0xffd070:0xffb040);serpent.setColorAt(i,tmpC);if(!i){dhead.position.set(cx+40+Math.sin(p)*100,cy+22+Math.sin(p*2.3)*11,cz-190+Math.cos(p)*45);dhead.scale.setScalar(k*1.05);dhead.rotation.set(0,Math.cos(p)<0?Math.PI:0,Math.atan2(25.3*Math.cos(p*2.3),Math.abs(100*Math.cos(p))));dhead.material.color.copy(tmpC)}
  }
  serpent.instanceMatrix.needsUpdate=serpent.instanceColor.needsUpdate=true;
 }
}
