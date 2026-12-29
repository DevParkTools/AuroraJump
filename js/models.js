'use strict';
const GC={},LD=new THREE.Vector3(-.4,.7,.6).normalize();
function G3(k,lit){
 const id=k+(lit||'');if(GC[id])return GC[id];
 const [nv,ni,sc,b64]=MD[k],raw=atob(b64),u=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
 const p=new Int16Array(u.buffer,0,nv*3),n=new Int8Array(u.buffer,nv*6,nv*3),c=u.subarray(nv*9,nv*12),idx=new Uint16Array(u.buffer,nv*12,ni);
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3);
 for(let i=0;i<nv;i++){
  const o=i*3,nx=n[o]/127,ny=n[o+1]/127,nz=n[o+2]/127,f=lit?.62+.55*Math.max(0,nx*LD.x+ny*LD.y+nz*LD.z):1;
  for(let j=0;j<3;j++){P[o+j]=p[o+j]*sc;const v=c[o+j]/255;C[o+j]=(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*f}
  N[o]=nx;N[o+1]=ny;N[o+2]=nz;
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
 g.setIndex(new THREE.BufferAttribute(idx.slice(),1));
 return GC[id]=g;
}
const ctmp=new THREE.Object3D(),ccol=new THREE.Color();
const clin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
function cook(parts,lit,raw){
 const P=[],N=[],C=[];
 for(const [geo,color,pos,rot,scl] of parts){
  const g=geo.index?geo.toNonIndexed():geo.clone();
  ctmp.position.set(...(pos||[0,0,0]));ctmp.rotation.set(...(rot||[0,0,0]));
  if(typeof scl==='number')ctmp.scale.setScalar(scl);else ctmp.scale.set(...(scl||[1,1,1]));
  ctmp.updateMatrix();g.applyMatrix4(ctmp.matrix);
  const p=g.attributes.position.array,n=g.attributes.normal.array;ccol.set(color);
  const r=raw?ccol.r:clin(ccol.r),gg=raw?ccol.g:clin(ccol.g),b=raw?ccol.b:clin(ccol.b);
  for(let i=0;i<p.length;i+=3){
   const f=lit?.62+.5*Math.max(0,n[i]*-.4+n[i+1]*.7+n[i+2]*.6):1;
   P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(r*f,gg*f,b*f);
  }
 }
 const o=new THREE.BufferGeometry();
 o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 return o;
}
const cBox=(x,y,z)=>new THREE.BoxGeometry(x,y,z),cBall=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b),cCyl=(a,b,h,n=20,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),cRing=(r,t,n=28,arc=6.2832)=>new THREE.TorusGeometry(r,t,8,n,arc);
const bowl=(rim,soup,tops)=>cook([[cCyl(.46,.24,.3,22),0xfaf4e8],[cRing(.45,.045),rim,[0,.15,0],[1.5708,0,0]],[cCyl(.25,.25,.06,18),rim,[0,-.17,0]],[cCyl(.42,.42,.02,22),soup,[0,.13,0]],...tops],1);
const noodles=c=>[0,1,2,3,4].map(i=>[cRing(.13+i*.045,.028,18),c,[Math.sin(i*2.4)*.07,.16+i*.012,Math.cos(i*2.4)*.07],[1.5708+Math.sin(i)*.25,Math.cos(i*2)*.2,0]]);
const sticksTop=[[cCyl(.018,.018,.95,6),0xb5512e,[.1,.36,.1],[.5,0,.95]],[cCyl(.018,.018,.95,6),0xb5512e,[.05,.38,.18],[.42,0,.95]]];
const DISH=[
bowl(0xd8281e,0xe03a14,[...noodles(0xffe08a),[cBall(.1),0x22202a,[.2,.17,-.14],[0,0,.4],[1,.5,.7]],[cBall(.1),0x22202a,[-.2,.17,.1],[0,1,.3],[1,.5,.7]],[cRing(.1,.045,12,4.2),0xff8a5a,[-.08,.22,-.2],[1.2,0,0]],[cBox(.16,.03,.05),0x4faa3a,[.16,.2,.16],[0,.7,0]],...sticksTop]),
bowl(0x2a2a2a,0x2a1410,[...noodles(0x5a2c1c),[cBox(.3,.03,.03),0x7ad04a,[0,.24,0],[0,.4,0]],[cBox(.26,.03,.03),0x7ad04a,[.03,.25,.05],[0,1.1,0]],[cBall(.07),0xffd23a,[-.16,.22,.1]],...sticksTop]),
bowl(0x2f6ab0,0xe8902a,[0,1,2,3,4,5,6].map(i=>[cBall(.11,8,6),i%2?0xd8862a:0xe8a03c,[Math.sin(i*.9)*.23*(i?1:0),.2+(i?0:.1),Math.cos(i*.9)*.23*(i?1:0)],[i,i*2,0],[1.2,.8,.8]])),
bowl(0x8fc8e8,0xcfeeff,[...noodles(0x8a6a5a),[cBox(.14,.14,.14),0xe8fbff,[.2,.2,.12],[.4,.5,.2]],[cBox(.12,.12,.12),0xe8fbff,[-.18,.2,-.16],[.2,1,.4]],[cBall(.1),0xfff8e8,[-.02,.27,.02],[0,0,0],[1,.7,1]],[cBall(.055),0xffb020,[-.02,.33,.02]]]),
bowl(0xd8281e,0xf0c050,[[cBall(.36,16,10),0xf4c860,[0,.12,0],[0,0,0],[1,.7,1]],[cBall(.2,14,8),0xffffff,[0,.36,0],[0,0,0],[1,.25,1]],[cBall(.09),0xffa818,[0,.42,0]],[cBox(.06,.06,.06),0x5ab040,[.24,.28,.1]],[cBox(.06,.06,.06),0xf07030,[-.2,.3,.14]]]),
bowl(0xc89a4a,0xf0e0c0,[0,1,2,3,4].map(i=>[cBall(.16,10,8),i%2?0xe8b468:0xf4d090,[Math.sin(i*1.26)*.2,.2,Math.cos(i*1.26)*.2],[0,i*1.26,0],[1.1,.6,.6]])),
bowl(0xd8281e,0xc8301a,[0,1,2,3,4,5].map(i=>[cRing(.12,.05,12,4.4),i%2?0xff7a4a:0xffb090,[Math.sin(i*1.05)*.2,.22,Math.cos(i*1.05)*.2],[i,i*1.05,0]])),
bowl(0xffc820,0xe03a14,[...noodles(0xffe08a),...noodles(0xffd24a).map(p=>[p[0],p[1],[p[2][0],p[2][1]+.09,p[2][2]],p[3]]),[cCyl(.2,.16,.14,5,true),0xffd020,[0,.38,0]],...sticksTop])];
GC.ring1=cook([[cRing(1.35,.22,30),0xf6c878],[cRing(1.35,.13,30),0xffe9b8,[0,0,.16]],[cRing(1.05,.1,26),0xfff4dc,[.1,.02,0]]],1);
GC.gold1=cook([[cRing(1.15,.3,30),0xffc820],[cRing(1.15,.12,30),0xfff0a0,[0,0,.26]],[cBox(.5,.16,.3),0xd8281e,[0,1.15,0]]],1);
GC.crystal1=cook([[new THREE.ConeGeometry(.42,1.9,14),0xe8261c,[0,-.4,0],[Math.PI,0,.18]],[cBall(.42,14,10),0xe8261c,[-.17,.55,0],[0,0,0],[1,.6,1]],[cCyl(.05,.09,.55,8),0x3f9a34,[-.3,1.02,0],[0,0,.35]],[cCyl(.32,.2,.14,8),0x3f9a34,[-.2,.76,0]]],1);
GC.moon1=cook([[cCyl(1.25,1.25,.34,28,false).translate(0,0,0),0xffe020,[0,0,0],[1.5708,0,0],[1,1,.62]],[cCyl(1.02,1.02,.38,28),0xfff07a,[0,0,0],[1.5708,0,0],[1,1,.6]]],1);
GC.bird1=cook([[cBall(.62,14,10),0x8a90a4,[0,0,0],[0,0,.25],[1.35,.85,.8]],[cBall(.36,12,10),0x5f7a86,[.72,.42,0]],[cCyl(.36,.42,.2,14),0x4a9a7a,[.62,.24,0],[0,0,-.6]],[new THREE.ConeGeometry(.12,.34,8),0xf0b040,[1.12,.4,0],[0,0,-1.57]],[cBall(.12,8,8),0xffffff,[.86,.52,.24]],[cBall(.12,8,8),0xffffff,[.86,.52,-.24]],[cBall(.06,8,8),0xd82020,[.95,.53,.27]],[cBall(.06,8,8),0xd82020,[.95,.53,-.27]],[cRing(.2,.03,12,4),0xffe08a,[1.24,.2,0]]],1);
const BOX=cook([[cBox(.46,.72,.74),0xd4dae0],[cBox(.5,.07,.78),0xa8b0b8,[0,.34,0]],[cBox(.5,.07,.78),0xa8b0b8,[0,-.34,0]],[cBox(.03,.34,.5),0xd8281e,[-.24,0,0]],[cBox(.035,.08,.34),0xffe040,[-.245,.05,0]],[cBox(.035,.08,.26),0xffe040,[-.245,-.07,0]],[cRing(.2,.035,14,3.1416),0x6a727a,[0,.37,0],[0,1.5708,0]]],1);
