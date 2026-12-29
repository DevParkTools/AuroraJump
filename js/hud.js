'use strict';
let hudState='';
function hud(){
 $('best').textContent=G.auto?'🤖 자동 플레이':'🏆 '+(save.sbest[cur]||0).toFixed(1)+'m · 🎯 '+goalDist(cur)+'m';
 $('bAuto').style.background=G.auto?'#e8301c':'';
}
function hint(){
 const h=$('hint');
 let t=null;
 if(!G.auto&&G.state==='ready')t=touchMode?['① 🚀 출발','② 끝에서 🚀 점프','③ 🕹️ 선에 맞추기']:['① Space·클릭 출발','② 끝에서 Space·클릭','③ ↑↓·마우스로 선 맞추기'];
 else if(!G.auto&&G.state==='flight'&&save.jumps<3)t=touchMode?['🕹️ 스키를 초록 선에!','🚀 공중에서 누르면 묘기']:['↑↓ 스키를 초록 선에!','Space 묘기'];
 h.textContent='';
 if(t)for(const s of t){const e=document.createElement('span');e.textContent=s;h.appendChild(e)}
}
const elDist=$('dnum'),elNeedle=$('needle'),elZone=$('zone'),elFill=$('ffill'),elGauge=$('gauge'),elIcon=$('gicon');
let lastDist=-1,lastIcon='',lastZ=-1,lastW=-1,lastN=-1,lastF=-1,lastShow=null;
function updHud(){
 const d=Math.round(G.dist*10);
 if(d!==lastDist){lastDist=d;elDist.textContent=(d/10).toFixed(1)}
 let icon='',n=50,z=50,zw=16,show=true;
 if(G.state==='ready'||G.state==='inrun'){
  icon='🚀';z=83;zw=14;
  const e=G.state==='inrun'?G.x/G.vx:-1.2;
  n=clamp(83+e*75,0,100);
 }else if(G.state==='flight'){
  icon=G.near?'🛬':'🦅';
  z=clamp(50+G.target*55,8,92);n=clamp(50+G.ang*55,0,100);zw=G.near?22:18;
 }else show=false;
 if(show!==lastShow){lastShow=show;elGauge.style.visibility=show?'':'hidden'}
 if(icon!==lastIcon){lastIcon=icon;elIcon.textContent=icon}
 const zl=Math.round(z-zw/2),nl=Math.round(n*2)/2,fl=Math.round(clamp(G.gauge,0,1)*100);
 if(zl!==lastZ||zw!==lastW){lastZ=zl;lastW=zw;elZone.style.left=zl+'%';elZone.style.width=zw+'%'}
 if(nl!==lastN){lastN=nl;elNeedle.style.left=nl+'%'}
 if(fl!==lastF){lastF=fl;elFill.style.transform='scaleX('+fl/100+')'}
}
