'use strict';
const shotImg=new Image();let cardBlob=null,cardUrl='';
function makeCard(){
 const c=document.createElement('canvas');c.width=c.height=1080;
 const g=c.getContext('2d');
 const save2=G.flash;G.flash=0;render();G.flash=save2;
 const s=Math.min(canvas.width,canvas.height);
 g.drawImage(canvas,(canvas.width-s)/2,(canvas.height-s)/2,s,s,0,0,1080,1080);
 const gr=g.createLinearGradient(0,0,0,1080);
 gr.addColorStop(0,'rgba(150,20,10,.92)');gr.addColorStop(.36,'rgba(150,20,10,.05)');gr.addColorStop(.66,'rgba(150,20,10,.05)');gr.addColorStop(1,'rgba(150,20,10,.96)');
 g.fillStyle=gr;g.fillRect(0,0,1080,1080);
 const F='Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
 g.textAlign='center';g.fillStyle='#ffe08a';g.font='800 46px '+F;g.fillText('국물 사수 배달점프 · '+STAGES[cur].n,540,86);
 g.shadowColor='#5a0a04';g.shadowBlur=34;g.fillStyle='#fff';g.font='900 190px '+F;g.fillText(G.dist.toFixed(1)+'m',540,292);
 g.shadowBlur=0;g.font='900 76px '+F;g.fillStyle='#ffe66d';g.fillText(G.score.toLocaleString('ko-KR')+'점',540,880);
 g.fillStyle='#fff';g.font='700 44px '+F;g.fillText('⭐'.repeat(G.land)||'💥',540,950);
 g.fillText(['전액 환불','국물 30%','국물 80%','국물 100%'][G.land]+' 배달 완료',540,1030);
 cardUrl=c.toDataURL('image/png');$('card').src=cardUrl;cardBlob=null;
 c.toBlob(b=>{cardBlob=b},'image/png');
}
function persist(){if(slot)store.set('aj_slot'+slot,save)}
let fresh=[],goalRes=[],gain=0,rank=null;
const goalText=i=>['📏 '+goalDist(i)+'m 착지 성공','🧺 아이템 '+goalItem(i)+'개','🎯 좋은 착지 + 묘기 '+goalTrick(i)+'번'];
function statVal(k){return k==='stars'?starCount():k==='jumps'?save.jumps:save.st[k]||0}
function checkAch(){
 for(const [k,n,ic,tiers] of STATS)tiers.forEach((v,i)=>{
  if(!save.ach[k+i]&&statVal(k)>=v){save.ach[k+i]=1;const prize=20*(i+1);save.coins+=prize;fresh.push('🎖️ '+n+' '+(i+1)+'단계 +'+prize+'💎')}
 });
}
let grade=0,xpGain=0,lvUp=0,queue=[],countT=1,countD=0,countS=0;
function todayMissions(){
 const k=+dayKey();if(save.mis.day!==dayKey())save.mis={day:dayKey(),p:[0,0,0],done:[0,0,0],all:0};
 return[0,3,5].map(o=>MISSIONS[(k+o)%8]);
}
function openChest(){
 const first=save.opened===0,roll=Math.random();
 let rar=roll<.05?3:roll<.2?2:roll<.5?1:0;if(first)rar=Math.max(rar,2);
 const lo=[1,120,260,420][rar],hi=[119,259,419,9999][rar],pool=[];
 for(const [key,,list] of COSKIND)list.forEach((v,i)=>{const pr=priceOf(key,v);if(!owns(key,i)&&pr>=lo&&pr<=hi)pool.push([key,i,v])});
 save.opened++;
 if(pool.length&&(first||Math.random()<.65)){
  const [key,i,v]=pool[(Math.random()*pool.length)|0];save.own[key+i]=1;if(key!=='trick')save.eq[key]=i;
  return{title:'✨ '+RARE[rar][0]+' 획득!',icon:key==='suit'?'👕':key==='trail'?'🌈':key==='ski'?'🎿':v[1],name:nameOf(key,v)+(key==='trick'?' 묘기':' · 바로 착용'),color:RARE[rar][1],box:'🎁'};
 }
 const c=[20,40,90,200][rar];save.coins+=c;
 return{title:'✨ '+RARE[rar][0]+' 보석!',icon:'💎',name:'+'+c,color:RARE[rar][1],box:'🎁'};
}
let chestNow=null,chestOpen=false;
function showReward(){
 if(chestNow||!queue.length)return;
 chestNow=queue.shift();chestOpen=false;
 const e=$('chest');e.classList.remove('open','hide');e.style.color='#8fd8ff';
 $('ctitle').textContent=chestNow.head;$('cicon').textContent=chestNow.box;$('cname').textContent='';$('bChest').textContent='👆 열기';
}
function tapReward(){
 if(!chestNow)return;
 if(!chestOpen){
  chestOpen=true;const w=chestNow.give();persist();
  const e=$('chest');e.classList.add('open');e.style.color=w.color;
  $('ctitle').textContent=w.title;$('cicon').textContent=w.icon;$('cname').textContent=w.name;$('bChest').textContent='좋아!';
  sfx.fever();sfx.boom();confetti();vib([30,30,30,30,80]);applySuit();
 }else{chestNow=null;$('chest').classList.add('hide');if(queue.length)showReward();else if(screen==='hub')openHub()}
}
const chestNeed=()=>save.opened===0?1:save.opened===1?2:4;
const chestItem=()=>({head:'🎁 보물상자 도착!',box:'🎁',give:()=>{save.box=Math.max(0,save.box-1);return openChest()}});
function addChest(){save.box++;queue.push(chestItem())}
function attendance(){
 if(!slot||!save.jumps||save.att.day===dayKey())return;
 save.att.day=dayKey();save.att.n++;const n=save.att.n,c=ATT[(n-1)%7];save.coins+=c;persist();
 setTimeout(showReward,400);
 queue.push({head:'📅 출석 '+n+'일째',box:'🎀',give:()=>({title:'출석 보상',icon:'💎',name:'+'+c,color:'#5cf5d0'})});
}
function settle(){
 fresh=[];goalRes=[];rank=null;
 const okk=G.land>0,gd=goalDist(cur),before=level(save.xp).l;
 grade=!okk?0:G.land===3&&G.dist>=gd*1.8&&G.tn>=1?4:G.land>=2&&G.dist>=gd*1.4?3:G.dist>=gd?2:1;
 if(mode==='stage'&&grade>(save.grade[cur]??-1))save.grade[cur]=grade;
 save.streak=okk?save.streak+1:0;
 if(okk&&G.dist>(save.sbest[cur]||0)&&recN>2&&slot)store.set('aj_g'+slot+'_'+cur,Array.from(rec.subarray(0,recN*3),v=>Math.round(v*100)/100));
 const ok=G.land>0,st=save.st;
 gain=Math.round((G.gems+Math.floor(G.dist/20)+(G.land===3?5:0)+grade*3+G.maxChain)*streakMul());
 st.dist=(st.dist||0)+Math.round(G.dist);st.perfect=(st.perfect||0)+(G.land===3?1:0);st.items=(st.items||0)+G.got;st.tricks=(st.tricks||0)+G.tn;st.fevers=(st.fevers||0)+G.fevers;
 if(mode==='stage'){
  const old=save.stars[cur]||[0,0,0];
  const now=[ok&&G.dist>=goalDist(cur),ok&&G.got>=goalItem(cur),G.land>=2&&G.tn>=goalTrick(cur)];
  goalRes=now;
  save.stars[cur]=old.map((v,i)=>{if(!v&&now[i])gain+=25;return v||now[i]?1:0});
 }
 G.newStage=ok&&G.dist>(save.sbest[cur]||0);if(ok&&G.dist>(save.sbest[cur]||0))save.sbest[cur]=Math.round(G.dist*10)/10;
 if(mode==='day'){const d=dayKey();if(save.day!==d&&ok){save.day=d;gain+=120;fresh.push('📅 오늘의 보상 +120💎')}}
 if(mode==='cup'&&cup){
  cup.me+=G.score;cup.rv=cup.rv.map((v,i)=>v+Math.round(CUPS[cup.id].base*(1.12-i*.14)*rnd(.86,1.14)));
  rank=[{n:'나',s:cup.me,me:true},...cup.rv.map((v,i)=>({n:RIVALS[i],s:v}))].sort((a,b)=>b.s-a.s);
  if(cup.round===3){const p=rank.findIndex(v=>v.me)+1,best=save.cups[cup.id];
   if(!best||p<best)save.cups[cup.id]=p;
   if(p<=3){const prize=Math.round(CUPS[cup.id].prize/p);gain+=prize;fresh.push(['🥇','🥈','🥉'][p-1]+' '+CUPS[cup.id].n+' '+p+'위 +'+prize+'💎')}
  }
 }
 const ms=todayMissions(),inc={jumps:1,perfect:G.land===3?1:0,items:G.got,tricks:G.tn,fevers:G.fevers,dist:Math.round(G.dist),land:ok?1:0,combo:G.maxChain};
 ms.forEach(([k,ic,n,need],i)=>{
  if(save.mis.done[i])return;
  save.mis.p[i]=k==='combo'?Math.max(save.mis.p[i],inc[k]):save.mis.p[i]+inc[k];
  if(save.mis.p[i]>=need){save.mis.done[i]=1;gain+=40;save.meter++;fresh.push('🎯 미션 완료: '+n+' +40💎')}
 });
 if(!save.mis.all&&save.mis.done.every(Boolean)){save.mis.all=1;gain+=60;addChest();fresh.push('🏅 오늘 미션 올클리어 +60💎')}
 save.coins+=gain;st.earned=(st.earned||0)+gain;
 xpGain=10+Math.round(G.score/90)+grade*5;save.xp+=xpGain;
 const after=level(save.xp).l;lvUp=after>before?after:0;
 if(lvUp){const c=15*lvUp;save.coins+=c;fresh.unshift('⬆️ 레벨 '+lvUp+' 달성! +'+c+'💎')}
 save.meter+=okk?(G.land===3?2:1):1;
 if(save.meter>=chestNeed()){save.meter=0;addChest()}
 checkAch();persist();
}
function finish(){
 if(MP.on){versusLand();return}
 if(shooting||G.reel||G.auto)return;
 makeCard();
 const g$=$('grade');g$.textContent=GRADES[grade];g$.style.color=GCOL[grade];g$.style.animation='none';void g$.offsetWidth;g$.style.animation='';
 countT=0;countD=G.dist;countS=G.score;
 const lv=level(save.xp),xb=$('xp');xb.textContent='Lv.'+lv.l+' · +'+xpGain+' XP · 🎁 '+save.meter+'/'+chestNeed();const mt=el('div','meter'),u=el('u');u.style.width=lv.x/lv.need*100+'%';mt.appendChild(u);xb.appendChild(mt);
 if(grade>=3||lvUp||G.newStage)confetti();if(grade>=3)sfx.fever();
 $('stars').textContent=G.land?'⭐'.repeat(G.land)+'☆'.repeat(3-G.land):'💥';
 const box=$('goals');box.textContent='';
 const line=t=>{const d=document.createElement('div');d.textContent=t;box.appendChild(d)};
 if(mode==='stage')goalText(cur).forEach((t,i)=>line((goalRes[i]?'✅ ':(save.stars[cur]||[])[i]?'⭐ ':'⬜ ')+t));
 if(rank)rank.forEach((v,i)=>line((i+1)+'위 '+(v.me?'👉 ':'')+v.n+' '+v.s.toLocaleString('ko-KR')));
 line('💎 +'+gain+' (보유 '+save.coins+') · 🌀 '+G.tn+' · 🧺 '+G.got);
 fresh.slice(0,5).forEach(line);
 if(mode==='duel'&&duel)line(G.land>0&&G.dist>duel.d?'⚔️ 승리! 친구보다 '+(G.dist-duel.d).toFixed(1)+'m 더':'⚔️ 친구 기록까지 '+Math.max(0,duel.d-G.dist).toFixed(1)+'m');
 else if(mode==='stage'&&G.land>0&&!G.newStage&&save.sbest[cur]>G.dist)line('🔜 내 기록까지 '+(save.sbest[cur]-G.dist).toFixed(1)+'m');
 if(mode==='stage'){const nx=STAGES.findIndex((x,i)=>!opened(i));if(nx>0)line('🔒 다음 배달지: '+STAGES[nx].n)}
 $('tag').textContent=(G.newBest?'🎉 신기록! ':'')+['국물 없음, 전액 환불','면만 무사 도착','국물 80% 보존','국물 100% 보존'][G.land];
 const next=$('bNext');
 let label='';
 if(mode==='stage'&&cur<11&&opened(cur+1))label='▶ 다음';
 if(mode==='cup'&&cup&&cup.round<3)label='▶ '+(cup.round+2)+'라운드';
 next.textContent=label;next.classList.toggle('hide',!label);
 $('bRetry').classList.toggle('hide',mode==='cup');
 wipe();$('result').classList.remove('hide');$('result').scrollTop=0;
 setTimeout(()=>{if(screen==='game'&&G.done)showReward()},1100);
}
