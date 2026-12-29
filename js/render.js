'use strict';
const qcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qscene=new THREE.Scene();
const qgeo=new THREE.BufferGeometry();
qgeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
qgeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
const quad=new THREE.Mesh(qgeo);quad.frustumCulled=false;qscene.add(quad);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'precision highp float;varying vec2 v;'+f,depthTest:false,depthWrite:false});
const brightM=sm({s:{value:null},px:{value:new THREE.Vector2()}},'uniform sampler2D s;uniform vec2 px;void main(){vec3 c=(texture2D(s,v+px).rgb+texture2D(s,v-px).rgb+texture2D(s,v+vec2(px.x,-px.y)).rgb+texture2D(s,v+vec2(-px.x,px.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.72,1.2,l),1.);}');
const blurM=sm({s:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,v).rgb*.227;c+=(texture2D(s,v+d*1.385).rgb+texture2D(s,v-d*1.385).rgb)*.316;c+=(texture2D(s,v+d*3.23).rgb+texture2D(s,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
const finM=sm({s:{value:null},a:{value:null},b:{value:null},k:{value:1},fl:{value:0},fv:{value:0}},'uniform sampler2D s,a,b;uniform float k,fl,fv;void main(){vec2 q=v-.5;vec2 o=q*(.004*fv+fl*.006);vec3 c=vec3(texture2D(s,v+o).r,texture2D(s,v).g,texture2D(s,v-o).b);c+=(texture2D(a,v).rgb*.2+texture2D(b,v).rgb*.22)*k;c*=1.-dot(q,q)*.55;c=mix(c,vec3(.92,.98,1.),fl*.75);gl_FragColor=vec4(c,1.);}');
const rtOpt={type:THREE.HalfFloatType,depthBuffer:false};
const main=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4});
const r1=new THREE.WebGLRenderTarget(2,2,rtOpt),r2=new THREE.WebGLRenderTarget(2,2,rtOpt),r3=new THREE.WebGLRenderTarget(2,2,rtOpt),r4=new THREE.WebGLRenderTarget(2,2,rtOpt);
function pass(mat,target){quad.material=mat;renderer.setRenderTarget(target);renderer.render(qscene,qcam)}
function blur(src,tmp){
 blurM.uniforms.s.value=src.texture;blurM.uniforms.d.value.set(1/src.width,0);pass(blurM,tmp);
 blurM.uniforms.s.value=tmp.texture;blurM.uniforms.d.value.set(0,1/src.height);pass(blurM,src);
}
function render(){
 renderer.setRenderTarget(main);renderer.render(scene,camera);
 if(opt.bloom){
  brightM.uniforms.s.value=main.texture;brightM.uniforms.px.value.set(1/main.width,1/main.height);pass(brightM,r1);
  blur(r1,r2);
  if(quality<3){brightM.uniforms.s.value=r1.texture;brightM.uniforms.px.value.set(1/r1.width,1/r1.height);pass(brightM,r3);blur(r3,r4);blur(r3,r4)}
 }
 finM.uniforms.s.value=main.texture;finM.uniforms.a.value=r1.texture;finM.uniforms.b.value=r3.texture;
 finM.uniforms.k.value=opt.bloom?1:0;finM.uniforms.fl.value=G.flash;finM.uniforms.fv.value=skyMat.uniforms.fv.value;
 pass(finM,null);
}

let quality=0,clean=false,capMode=0,shooting=false,fixed=null;
function fitStage(){
 const W=window.innerWidth,H=window.innerHeight;
 let w=W,h=H,target=0;
 if(shooting)target=1;else if(capMode===1)target=1;else if(capMode===2||G.reel)target=9/16;
 if(target){if(W/H>target){h=H;w=Math.round(H*target)}else{w=W;h=Math.round(W/target)}}
 stage.style.width=w+'px';stage.style.height=h+'px';
 stage.style.left=Math.round((W-w)/2)+'px';stage.style.top=Math.round((H-h)/2)+'px';
 fixed=target?(target===1?[1080,1080]:[1080,1920]):null;
 let bw,bh;
 if(fixed){bw=fixed[0];bh=fixed[1]}
 else{const r=Math.min(window.devicePixelRatio||1,[2,1.5,1.25,1][quality]);bw=Math.round(w*r);bh=Math.round(h*r);const m=3840/Math.max(bw,bh);if(m<1){bw=Math.round(bw*m);bh=Math.round(bh*m)}}
 bw=Math.max(2,bw);bh=Math.max(2,bh);
 renderer.setPixelRatio(1);renderer.setSize(bw,bh,false);
 const samples=quality===0?4:quality===1?2:0;
 if(main.samples!==samples){main.samples=samples;main.dispose()}
 main.setSize(bw,bh);
 r1.setSize(Math.max(1,bw>>2),Math.max(1,bh>>2));r2.setSize(r1.width,r1.height);
 r3.setSize(Math.max(1,bw>>3),Math.max(1,bh>>3));r4.setSize(r3.width,r3.height);
 asp=bw/bh;camera.aspect=asp;camera.updateProjectionMatrix();
}
function applyQuality(){
 snow.count=Math.min(SN,Math.round([550,430,300,200][quality]*STAGES[cur].snow));
 pmax=[PN,1100,750,450][quality];if(pi>=pmax)pi=0;
 fitStage();
}
let fAcc=0,fN=0,fWarm=3;
function autoQuality(rdt){
 if(fixed||G.paused||document.hidden)return;
 if(fWarm>0){fWarm-=rdt;return}
 fAcc+=rdt;fN++;
 if(fAcc>=2){if(fAcc/fN>.0195&&quality<3){quality++;applyQuality();fWarm=1}fAcc=0;fN=0}
}
