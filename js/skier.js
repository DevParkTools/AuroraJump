'use strict';
const suitMat=lam(SUITS[0].c,0x33101c);
const accMat=bas(SUITS[0].a);
const skinMat=lam(0xffd9c2,0x332018);
const darkMat=lam(0x2c3c78,0x0a1030);
const faceMat=bas(0xffffff),hatMat=lam(0xffffff,0x443c30);
const skier=new THREE.Group(),skiG=new THREE.Group(),body=new THREE.Group(),torso=new THREE.Group();
function mesh(geo,mat,x,y,z,p){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m}
const skiBase=lam(0x1b2a55,0x0a1030);
const skis=[-1,1].map(s=>{
 const g=new THREE.Group();g.position.z=s*.28;skiG.add(g);
 mesh(G3('ski'),skiBase,0,0,0,g);mesh(G3('skiAcc'),accMat,0,0,0,g);
 return g;
});
const legs=[-1,1].map(s=>{const m=mesh(G3('leg'),darkMat,0,.48,s*.2,body);mesh(G3('boot',1),faceMat,0,0,0,m);return m});
torso.position.set(-.02,.78,0);body.add(torso);
mesh(G3('torso'),suitMat,0,0,0,torso);mesh(G3('torsoAcc'),accMat,0,0,0,torso);
mesh(G3('head'),skinMat,0,0,0,torso);mesh(G3('face'),faceMat,0,0,0,torso);
mesh(G3('helmet'),suitMat,0,0,0,torso);mesh(G3('goggles',1),accMat,0,0,0,torso);
const antenna=mesh(G3('antenna',1),accMat,0,0,0,torso);
const arms=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(0,.68,s*.33);torso.add(g);mesh(G3('arm'),suitMat,0,0,0,g);mesh(G3('glove',1),accMat,0,0,0,g);return g});
const rig=new THREE.Group(),inner=new THREE.Group();
rig.position.y=.8;inner.position.y=-.8;inner.add(skiG,body);rig.add(inner);skier.add(rig);scene.add(skier);
const hats=[0,1,2,3,4,5,6,7].map(()=>{const g=new THREE.Group();g.position.set(.02,1.34,0);torso.add(g);return g});
DISH.forEach((g,i)=>{const m=mesh(g,faceMat,-.02,.3,0,hats[i]);m.scale.setScalar(1.7)});
mesh(BOX,faceMat,-.46,.42,0,torso);
antenna.visible=false;
const pets=[0,1,2,3,4,5].map(()=>{const g=new THREE.Group();scene.add(g);g.visible=false;return g});
{
 const pm=bas(0xffffff);
 ['Star','Bird','Whale','Fire','Rabbit'].forEach((n,i)=>mesh(G3('pet'+n,1),pm,0,0,0,pets[i+1]));
 mesh(new THREE.SphereGeometry(.62,16,12),glowMat(0x3a2c08),0,0,0,pets[1]);mesh(new THREE.SphereGeometry(.5,16,12),glowMat(0x401c04),0,0,0,pets[4]);
}

const SC=12,scarf=instanced(new THREE.BoxGeometry(.3,.13,.07),new THREE.MeshBasicMaterial({color:SUITS[0].a}),SC);
const sx=new Float32Array(SC),sy=new Float32Array(SC);

const guide=mesh(new THREE.BoxGeometry(5.6,.07,.07),glowMat(0x58ffb0),0,0,0,scene);
const lipRing=mesh(new THREE.TorusGeometry(2.4,.09,8,48),glowMat(0xffe16a),0,1.5,0,scene);
lipRing.rotation.y=Math.PI/2;
const lipBar=mesh(new THREE.BoxGeometry(.5,.14,14.4),glowMat(0xffe16a),-.3,.12,0,scene);

const wingG=new THREE.BufferGeometry();
wingG.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.4,1.8,1.9,-1.5,.5,1.2,0,0,0,-1.5,.5,1.2,-2.4,-.1,1.7,0,0,0,-2.4,-.1,1.7,-1.6,-.5,.7],3));
const wingMat=glowMat(0x58f0ff);wingMat.side=THREE.DoubleSide;wingMat.opacity=.28;
const wings=[-1,1].map(s=>{const w=mesh(wingG,wingMat,-.05,.5,s*.2,torso);w.scale.z=s;return w});

function ghostGeo(){
 const out=[];
 [['ski',0,0,-.28],['ski',0,0,.28],['torso',-.02,.78,0],['helmet',-.02,.78,0],['head',-.02,.78,0],['leg',0,.48,-.2],['leg',0,.48,.2]].forEach(([k,x,y,z])=>{const n=G3(k).toNonIndexed();n.translate(x,y,z);const a=n.attributes.position.array;for(let j=0;j<a.length;j++)out.push(a[j]);n.dispose()});
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(out,3));return r;
}
const GN=10,ghosts=instanced(ghostGeo(),glowMat(0xffffff),GN);
const gx=new Float32Array(GN),gyy=new Float32Array(GN),ga=new Float32Array(GN),gl=new Float32Array(GN);let gi=0,gtimer=0;
for(let i=0;i<GN;i++)put(ghosts,i,0,0,0,0,0,0,0);

function makeTrail(n,w){
 const pos=new Float32Array(n*6),col=new Float32Array(n*6),idx=[];
 for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
 const g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(pos,3),ca=new THREE.BufferAttribute(col,3);
 pa.setUsage(THREE.DynamicDrawUsage);ca.setUsage(THREE.DynamicDrawUsage);
 g.setAttribute('position',pa);g.setAttribute('color',ca);g.setIndex(idx);
 const m=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 const t=new THREE.Mesh(g,m);t.frustumCulled=false;scene.add(t);
 return{n,w,pos,col,pa,ca,
 reset(x,y,z){for(let i=0;i<n;i++){const o=i*6;pos[o]=pos[o+3]=x;pos[o+1]=pos[o+4]=y;pos[o+2]=pos[o+5]=z}col.fill(0);pa.needsUpdate=ca.needsUpdate=true},
 push(x,y,z,r,gg,b){
  pos.copyWithin(6,0,(n-1)*6);col.copyWithin(6,0,(n-1)*6);
  pos[0]=x;pos[1]=y+this.w;pos[2]=z;pos[3]=x;pos[4]=y-this.w;pos[5]=z;
  col[0]=col[3]=r;col[1]=col[4]=gg;col[2]=col[5]=b;
  for(let i=6;i<n*6;i++)col[i]*=.955;
  pa.needsUpdate=ca.needsUpdate=true;
 }};
}
const trails=[makeTrail(56,.1),makeTrail(56,.1)];
