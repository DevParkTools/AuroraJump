'use strict';
let AC=null,master=null,musicG=null,windG=null,noiseBuf=null,nextNote=0,step=0,mute=false;
function initAudio(){
 if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 try{AC=new C()}catch(e){return}
 master=AC.createGain();master.gain.value=opt.sound?.9:0;
 const comp=AC.createDynamicsCompressor();master.connect(comp);comp.connect(AC.destination);
 musicG=AC.createGain();musicG.gain.value=.5;musicG.connect(master);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
 const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;
 const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=600;f.Q.value=.6;
 windG=AC.createGain();windG.gain.value=0;src.connect(f);f.connect(windG);windG.connect(master);src.start();
 nextNote=AC.currentTime+.1;
}
function tone(freq,at,dur,type,vol,dest,to){
 if(!AC||mute)return;
 const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;
 o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+dur+.05);
}
function noise(dur,vol,f0,f1,at){
 if(!AC||mute)return;
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+(at||0);
 s.buffer=noiseBuf;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+dur);
}
const sfx={
 go(){tone(220,0,.3,'triangle',.25,null,440)},
 jump(q){noise(.7,.45,300,5000);tone(180,0,.5,'sawtooth',.12,null,720);if(q>=3){tone(880,.02,.5,'sine',.25);tone(1320,.1,.5,'sine',.2);tone(1760,.18,.7,'sine',.18)}},
 ring(n){tone(660*Math.pow(1.122,n),0,.35,'triangle',.28);tone(1320*Math.pow(1.122,n),.06,.3,'sine',.18)},
 fever(){for(let i=0;i<8;i++)tone(523*Math.pow(2,[0,4,7,11,12,16,19,24][i]/12),i*.055,.35,'square',.07)},
 boom(){noise(1.1,.6,2400,60);tone(110,0,.6,'sine',.6,null,35)},
 fire(){noise(.6,.22,6000,300);tone(rnd(900,1500),0,.35,'sine',.08,null,300)},
 land(q){noise(.5,.55,1800,120);tone(90,0,.4,'sine',.55,null,40);const n=[523,659,784,1047];for(let i=0;i<=q;i++)tone(n[i%4],.1+i*.09,.5,'triangle',.2)},
 crash(){noise(.8,.7,1200,80);tone(300,0,.5,'sawtooth',.2,null,60)}
};
const CH=[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]];
const hz=m=>440*Math.pow(2,(m-69)/12);
function music(){
 if(!AC||AC.state!=='running')return;
 const sp=STAGES[cur].tempo;
 if(nextNote<AC.currentTime)nextNote=AC.currentTime+.05;
 while(nextNote<AC.currentTime+.15){
  const at=nextNote-AC.currentTime,c=CH[(step>>4)%4],fv=G.fever>0,key=STAGES[cur].key;
  if(opt.sound&&!mute){
   if(step%16===0){for(let i=0;i<3;i++)tone(hz(c[i]+key),at,sp*15,'sine',.09,musicG);tone(hz(c[0]-24+key),at,sp*14,'triangle',.22,musicG)}
   if(step%2===0||fv)tone(hz(c[(step*3)%4]+12+key),at,sp*1.6,'triangle',fv?.11:.055,musicG);
   if(fv&&step%4===0)tone(130,at,.18,'sine',.5,musicG,45);
  }
  step++;nextNote+=sp;
 }
}
