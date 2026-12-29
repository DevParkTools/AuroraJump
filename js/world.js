'use strict';
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x0d1b40,50,300);
const camera=new THREE.PerspectiveCamera(60,1,.3,3000);
scene.add(new THREE.HemisphereLight(0xaad4ff,0x223060,2.4));
const sun=new THREE.DirectionalLight(0x9fffe0,1.6);sun.position.set(-3,6,5);scene.add(sun);

const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},fv:{value:0},hi:{value:new THREE.Color()},lo:{value:new THREE.Color()},ca:{value:new THREE.Color()},cb:{value:new THREE.Color()}},
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`precision highp float;uniform float t,fv;uniform vec3 hi,lo,ca,cb;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(d);float y=v.y;float a=atan(v.x,-v.z);
vec3 col=mix(lo*.84,hi*.9,smoothstep(-.02,.42,y));
float sun=distance(v,normalize(vec3(.55,.3,-1.)));
col+=cb*(.22*exp(-sun*4.5)+.5*smoothstep(.13,.115,sun));
for(int k=0;k<3;k++){float fk=float(k);
vec2 p=vec2(a*(3.2+fk*1.6)+fk*7.+t*(.02+fk*.012),y*(13.-fk*2.)+fk*3.);
float c=n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+9.)*.15;
float m=smoothstep(.52,.6,c)*smoothstep(.0,.07,y)*smoothstep(.75,.3,y);
float sh=smoothstep(.52,.78,c);
col=mix(col,mix(ca,mix(ca,lo,.45),sh*.6)*.88,m*(.8-fk*.2));}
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

const snowMat=new THREE.ShaderMaterial({uniforms:{t:{value:0},fv:{value:0},cam:{value:new THREE.Vector3()},tint:{value:new THREE.Color(1,1,1)},fog:{value:new THREE.Color()}},
vertexShader:'attribute vec3 color;varying vec3 c,w;void main(){c=color;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:`precision highp float;uniform float t,fv;uniform vec3 cam,tint,fog;varying vec3 c,w;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){float dist=length(w-cam);vec3 col=c*tint;
float band=.5+.5*sin(w.x*.045+w.z*.08+t*.6);
col*=1.5+.05*band;col+=vec3(.16,.07,0.)*fv;
col*=1.-.09*step(.5,fract(w.x*.125))*step(abs(w.z),7.);
vec2 g=floor(w.xz*5.);float r=h(mod(g,289.));
col+=vec3(.7,.95,1.)*step(.988,r)*pow(.5+.5*sin(t*4.+r*200.+w.x),6.)*smoothstep(60.,8.,dist);
col=mix(col,fog,smoothstep(45.,290.,dist));
gl_FragColor=vec4(col,1.);}`});
function terrain(x0,x1,step,off){
 const zs=[-240,-90,-30,-12,-7.6,-7,7,7.6,12,30,70],ys=[-16,-7,-1.2,.1,.7,0,0,.7,.1,-2,-9];
 const nx=Math.ceil((x1-x0)/step)+1,pos=new Float32Array(nx*zs.length*3),col=[],idx=[];
 for(let i=0;i<nx;i++)for(let j=0;j<zs.length;j++){
  const z=zs[j],track=Math.abs(z)<=7,s=Math.abs(z)>40?.6:1;
  col.push((track?.5:.44)*s,(track?.5:.46)*s,(track?.52:.5)*s);
 }
 for(let i=0;i<nx-1;i++)for(let j=0;j<zs.length-1;j++){
  const a=i*zs.length+j,b=a+zs.length;
  idx.push(a,a+1,b,b,a+1,b+1);
 }
 const g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(pos,3);
 g.setAttribute('position',pa);
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setIndex(idx);
 const m=new THREE.Mesh(g,snowMat);m.frustumCulled=false;scene.add(m);
 return()=>{
  let k=0;
  for(let i=0;i<nx;i++){
   const x=Math.min(x1,x0+i*step),y=hy(x===0&&off?.001:x);
   for(let j=0;j<zs.length;j++){
    const z=zs[j],bump=Math.abs(z)>11?Math.sin(x*.11+z*.3)*Math.sin(x*.047-z*.13)*1.6:0;
    pos[k++]=x;pos[k++]=y+ys[j]+bump;pos[k++]=z;
   }
  }
  pa.needsUpdate=true;
 };
}
const inrunT=terrain(-110,0,2,false),hillT=terrain(0,900,4,true);
