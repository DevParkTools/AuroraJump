'use strict';
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x0d1b40,50,300);
const camera=new THREE.PerspectiveCamera(60,1,.3,3000);
scene.add(new THREE.HemisphereLight(0xaad4ff,0x223060,2.4));
const sun=new THREE.DirectionalLight(0x9fffe0,1.6);sun.position.set(-3,6,5);scene.add(sun);

const sunDir=new THREE.Vector3(.55,.3,-1).normalize(),shadeDir=new THREE.Vector3(.5,.62,-.75).normalize();
const clouds=GX.clouds({renderer,sun:sunDir,cover:.53,scale:1.15});
const shadow=GX.shadows({renderer,scene,dir:shadeDir,sizes:[15,75],depth:420,strength:.62});
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{gxCl:clouds.tex,sd:{value:sunDir},t:{value:0},fv:{value:0},hi:{value:new THREE.Color()},lo:{value:new THREE.Color()},ca:{value:new THREE.Color()},cb:{value:new THREE.Color()}},
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`precision highp float;uniform float t,fv;uniform vec3 hi,lo,ca,cb;varying vec3 d;
uniform vec3 sd;${GX.CLOUD}${GX.SCATTER}
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 v=normalize(d);float y=v.y;float a=atan(v.x,-v.z);
vec3 col=mix(lo*.84,hi*.9,smoothstep(-.02,.42,y));
col=gxScatter(col,v,sd,lo,cb,.75);float sun=distance(v,sd);
col+=cb*.5*smoothstep(.13,.115,sun);
vec2 cl=gxCloud(v);col=mix(col,mix(mix(ca,hi,.5)*.72,ca,smoothstep(.1,.85,cl.x))+cb*.25*cl.x*pow(max(dot(v,sd),0.),6.),cl.y*.88);
float ray=step(.5,fract(atan(v.y-.12,v.x)*2.55+t*.12));
col=mix(col,mix(vec3(1.,.36,.1),vec3(1.,.75,.2),ray),fv*.72*smoothstep(-.05,.1,y));
vec2 sp=vec2(a*130.,y*130.);vec2 id=floor(sp);float r=h(id);
if(r>.965&&y>-.02&&hi.b<.35&&hi.r<.25){float tw=.6+.4*sin(t*3.+r*90.);col+=vec3(1.,.95,.7)*smoothstep(.34,0.,length(fract(sp)-.5))*tw*(r-.965)*30.;}
gl_FragColor=vec4(col,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,48,24),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);

function ridge(z,amp,base,color,seed){
 const n=400,w=5000,pos=[],col=[],c=new THREE.Color(color),top=new THREE.Color(0xffffff);
 const h=i=>base+amp*(.55+.28*Math.sin(i*.31+seed)+.2*Math.sin(i*.77+seed*3)+.12*Math.sin(i*1.9+seed*7));
 for(let i=0;i<n;i++){
  const x0=-w/2+w*i/n,x1=-w/2+w*(i+1)/n,a=h(i),b=h(i+1);
  pos.push(x0,-200,z,x1,-200,z,x1,b,z,x0,-200,z,x1,b,z,x0,a,z);
  for(const t of [0,0,1,0,1,1]){const q=t?top:c;col.push(q.r,q.g,q.b)}
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));
 m.frustumCulled=false;m.renderOrder=-9+seed;scene.add(m);return m;
}
const ridgeFar=ridge(-520,62,-78,0x777777,1),ridgeNear=ridge(-380,48,-92,0x4c4c4c,2);

const HM=256,heightMap=new Float32Array(HM*HM);
const rockTex=(()=>{
 const grid=p=>{const g=new Float32Array(p*p);for(let i=0;i<p*p;i++)g[i]=Math.random();return(x,y)=>{const fx=x*p/HM,fy=y*p/HM,ix=fx|0,iy=fy|0;let u=fx-ix,w=fy-iy;u=u*u*(3-2*u);w=w*w*(3-2*w);const a=g[iy%p*p+ix%p],b=g[iy%p*p+(ix+1)%p],c=g[(iy+1)%p*p+ix%p],d=g[(iy+1)%p*p+(ix+1)%p];return(a+(b-a)*u)*(1-w)+(c+(d-c)*u)*w}};
 const o=[4,8,16,32,64].map(grid),data=new Uint8Array(HM*HM*4);
 for(let y=0;y<HM;y++)for(let x=0;x<HM;x++){
  const a=o[0](x,y),b=o[1](x,y),c=o[2](x,y),d=o[3](x,y),e=o[4](x,y),i=y*HM+x;
  heightMap[i]=(1-Math.abs(a*2-1))*.55+(1-Math.abs(b*2-1))*.3*a+c*.12+d*.05;
  data[i*4]=(b*.25+c*.3+d*.25+e*.2)*255;data[i*4+1]=(1-Math.abs(c*2-1))*(.6+d*.4)*255;data[i*4+2]=e*255;data[i*4+3]=255;
 }
 const t=new THREE.DataTexture(data,HM,HM);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
})();
function heightAt(x,z){
 const u=x*.62,v=z*.62,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy,m=HM-1,a=heightMap[(iy&m)*HM+(ix&m)],b=heightMap[(iy&m)*HM+(ix+1&m)],c=heightMap[(iy+1&m)*HM+(ix&m)],d=heightMap[(iy+1&m)*HM+(ix+1&m)];
 return(a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy;
}
const SIDE=[[-240,10],[-150,-6],[-90,-7],[-30,-1.2],[-12,.1],[-7.6,.7],[-7,0],[7,0],[7.6,.7],[12,.1],[30,-2],[70,-9]];
function sideY(z){let i=0;while(i<SIDE.length-2&&z>SIDE[i+1][0])i++;const a=SIDE[i],b=SIDE[i+1];return a[1]+(b[1]-a[1])*clamp((z-a[0])/(b[0]-a[0]),0,1)}
function gy(x,z){const d=z<0?clamp((-z-13)/95,0,1):clamp((z-20)/140,0,.25);return hy(x===0?.001:x)+sideY(z)+(d?(heightAt(x,z)-.22)*(3+46*d)*Math.min(1,d*9):0)}
const snowMat=new THREE.ShaderMaterial({uniforms:{...shadow.uniforms,rk:{value:rockTex},rc:{value:new THREE.Color()},sc:{value:new THREE.Color()},sd:{value:sunDir},ld:{value:shadeDir},t:{value:0},fv:{value:0},cam:{value:new THREE.Vector3()},tint:{value:new THREE.Color(1,1,1)},fog:{value:new THREE.Color()}},
vertexShader:'attribute vec3 color;varying vec3 c,w,nn;void main(){c=color;nn=normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:`precision highp float;uniform float t,fv;uniform vec3 cam,tint,fog,rc,sc,sd,ld;uniform sampler2D rk;varying vec3 c,w,nn;${GX.SHADOW}
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec3 dv=w-cam;float dist=length(dv);vec3 col=c*tint;vec3 n=normalize(nn);float tr=step(abs(w.z),7.);
vec3 bw=pow(abs(n),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 tx=texture2D(rk,w.zy*.045).rgb*bw.x+texture2D(rk,w.xz*.045).rgb*bw.y+texture2D(rk,w.xy*.045).rgb*bw.z;
float lt=max(dot(n,ld),0.),sh=gxShadow(w);
float st=(1.-smoothstep(.62,.8,n.y+(tx.x-.5)*.5))*(1.-tr)*smoothstep(-9.,-16.,w.z);
vec3 rock=mix(rc*.42,rc*.95,tx.g)*(.5+.75*tx.x);
col*=mix(.93+.14*tx.x,1.,tr);col=mix(col,rock*.55,st);
col*=mix(vec3(.56,.62,.78),vec3(1.2,1.16,1.1),mix(.55,lt*sh*1.45,.85));
float band=.5+.5*sin(w.x*.045+w.z*.08+t*.6);
col*=1.5+.05*band;col+=vec3(.16,.07,0.)*fv;
col*=1.-.09*step(.5,fract(w.x*.125))*step(abs(w.z),7.);
vec2 g=floor(w.xz*5.);float r=h(mod(g,289.));
col+=vec3(.7,.95,1.)*step(.988,r)*pow(.5+.5*sin(t*4.+r*200.+w.x),6.)*smoothstep(60.,8.,dist);
vec3 fg=fog+sc*.3*pow(max(dot(dv/dist,sd),0.),8.);col=mix(col,fg,(1.-exp(-pow(dist*.0062,1.6)))*.96);
gl_FragColor=vec4(col,1.);}`});
const ZS=[-240,-212,-186,-163,-143,-126,-111,-98,-87,-77,-68,-60,-53,-46,-40,-34,-29,-24,-20,-16,-13,-10,-7.6,-7,7,7.6,10,13,18,25,34,48,70];
function terrain(x0,x1,step){
 const nz=ZS.length,nx=Math.ceil((x1-x0)/step)+1,pos=new Float32Array(nx*nz*3),nor=new Float32Array(nx*nz*3),col=[],idx=[];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const z=ZS[j],track=Math.abs(z)<=7,s=1-.22*clamp((Math.abs(z)-30)/80,0,1);
  col.push((track?.5:.46)*s,(track?.5:.48)*s,(track?.52:.52)*s);
 }
 for(let i=0;i<nx-1;i++)for(let j=0;j<nz-1;j++){
  const a=i*nz+j,b=a+nz;
  idx.push(a,a+1,b,b,a+1,b+1);
 }
 const g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(pos,3),na=new THREE.BufferAttribute(nor,3);
 g.setAttribute('position',pa);g.setAttribute('normal',na);
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setIndex(idx);
 const m=new THREE.Mesh(g,snowMat);m.frustumCulled=false;scene.add(m);
 return()=>{
  let k=0;
  for(let i=0;i<nx;i++){
   const x=Math.min(x1,x0+i*step);
   for(let j=0;j<nz;j++){
    const z=ZS[j],e=Math.abs(z)<9?.2:1.5,dx=(gy(x+e,z)-gy(x-e,z))/(2*e),dz=Math.abs(z)<=7?0:(gy(x,z+e)-gy(x,z-e))/(2*e),l=1/Math.sqrt(dx*dx+dz*dz+1);
    pos[k]=x;nor[k++]=-dx*l;pos[k]=gy(x,z);nor[k++]=l;pos[k]=z;nor[k++]=-dz*l;
   }
  }
  pa.needsUpdate=na.needsUpdate=true;
 };
}
const inrunT=terrain(-110,0,2),hillT=terrain(0,900,4);
