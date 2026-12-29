'use strict';
const dayKey=()=>{const d=new Date();return ''+(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate())};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
let tab=0,page=0;
function paginate(){
 const hub=$('hub'),box=$('hubBox'),cs=getComputedStyle(hub),max=hub.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),units=[];
 if(box.offsetHeight<=max){page=0;return}
 for(const c of [...box.children].slice(2)){if(c.classList.contains('grid'))for(const t of c.children)units.push([t,c]);else units.push([c,null]);c.remove()}
 const body=el('div','box'),nav=el('div','row pager'),num=el('span'),prev=el('button','chip','◀'),next=el('button','chip','▶');
 body.style.margin='0';body.style.maxWidth='none';nav.append(prev,num,next);box.append(body,nav);num.textContent='0 / 0';
 const draw=list=>{body.textContent='';let g=null,src=null;for(const [n,from] of list){if(!from){body.appendChild(n);src=null;continue}if(src!==from){g=el('div','grid');body.appendChild(g);src=from}g.appendChild(n)}};
 const pages=[];let list=[];
 for(const u of units){
  list.push(u);draw(list);
  if(box.offsetHeight>max&&list.length>1){
   list.pop();const carry=list.length>1&&list[list.length-1][0].classList.contains('sec')?[list.pop()]:[];
   pages.push(list);list=[...carry,u];
  }
 }
 pages.push(list);page=Math.min(page,pages.length-1);draw(pages[page]);
 num.textContent=(page+1)+' / '+pages.length;
 const go=d=>{initAudio();page=(page+d+pages.length)%pages.length;openHub()};
 prev.onclick=()=>go(-1);next.onclick=()=>go(1);
}
function fitBox(screenEl){
 const box=screenEl.querySelector(':scope>.box');if(!box||!screenEl.clientHeight)return;
 const cs=getComputedStyle(screenEl),h=screenEl.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),k=Math.min(1,h/box.offsetHeight);
 box.style.transform=k<1?'scale('+k+')':'';
}
const boxFit=new ResizeObserver(list=>{for(const e of list){const t=e.target;fitBox(t.classList.contains('screen')?t:t.parentElement)}});
for(const sc of document.querySelectorAll('.screen')){boxFit.observe(sc);const b=sc.querySelector(':scope>.box');if(b)boxFit.observe(b)}
let pageT=0;
addEventListener('resize',()=>{clearTimeout(pageT);pageT=setTimeout(()=>{if(screen==='hub'&&!$('hub').classList.contains('hide'))openHub()},200)});
function tile(icon,title,sub,cls,fn){
 const b=el('button','tile '+(cls||''));b.append(el('i','',icon),el('span','',title),el('small','',sub));
 b.onclick=()=>{initAudio();fn()};return b;
}
function lineItem(icon,title,sub,ratio){
 const d=el('div','line'),mid=el('div');mid.append(el('b','',title),el('div','',sub));
 if(ratio!==undefined){const m=el('div','meter'),u=el('u');u.style.width=clamp(ratio,0,1)*100+'%';m.appendChild(u);mid.appendChild(m)}
 d.append(el('i','',icon),mid);return d;
}
function play(m,i){mode=m;mod=null;if(m!=='cup')cup=null;screen='game';G.auto=false;show('game');setStage(i);applyQuality();resetRun();hint()}
function playDay(){const k=+dayKey();play('day',k%12);mod=MODS[k%MODS.length];setStage(cur);resetRun()}
function startCup(i){cup={id:i,round:0,me:0,rv:[0,0,0]};play('cup',CUPS[i].st[0])}
function nextRun(){
 if(screen!=='game'||chestNow)return;
 wipe();if(mode==='cup'&&cup){if(cup.round<3){cup.round++;play('cup',CUPS[cup.id].st[cup.round])}else openHub()}
 else if(mode==='stage'&&cur<11)play('stage',cur+1);
}
function openHub(){
 if(screen!=='hub'){wipe();tab=tab||0}
 screen='hub';mode='stage';mod=null;cup=null;G.auto=true;$('edge').classList.remove('on');attendance();
 const box=$('hubBox');box.textContent='';
 const head=el('div','head'),home=el('button','ib','🏠');home.setAttribute('aria-label','처음으로');home.onclick=toTitle;
 const gear=el('button','ib','⚙️');gear.setAttribute('aria-label','설정');gear.onclick=openSettings;
 head.append(home,el('div','','Lv.'+level(save.xp).l+'　⭐ '+starCount()+'/36　💎 '+save.coins),gear);box.appendChild(head);
 const tabs=el('div','tabs');
 [['🛵','배달지'],['🏆','컵'],['📅','오늘'],['🎯','미션'],['🛍️','상점'],['⬆️','강화'],['🎖️','업적']].forEach(([ic,n],i)=>{const b=el('button',tab===i?'on':'',ic);b.appendChild(el('small','',n));b.onclick=()=>{tab=i;page=0;openHub()};tabs.appendChild(b)});
 box.appendChild(tabs);
 const grid=()=>{const g=el('div','grid');box.appendChild(g);return g};
 if(tab===0){
  const g=grid();
  STAGES.forEach((t,i)=>{const o=opened(i),s=save.stars[i]||[0,0,0];g.appendChild(tile(o?t.i:'🔒',(i+1)+'. '+t.n,o?s.map(v=>v?'★':'☆').join('')+(save.grade[i]!==undefined?' ['+GRADES[save.grade[i]]+']':'')+' · '+(save.sbest[i]||0).toFixed(0)+'/'+goalDist(i)+'m':'앞 코스에서 별 1개',o?'':'lock',()=>{if(o)play('stage',i)}))});
 }else if(tab===1){
  const g=grid();
  CUPS.forEach((c,i)=>{const o=starCount()>=c.need,best=save.cups[i];g.appendChild(tile(o?c.i:'🔒',c.n,o?(best?'최고 '+best+'위':'4연속 배달')+' · 상금 '+c.prize+'💎':'⭐ '+c.need+'개 필요',o?'':'lock',()=>{if(o)startCup(i)}))});
 }else if(tab===2){
  const k=+dayKey(),m=MODS[k%MODS.length],g=grid();
  g.appendChild(tile(m.i,m.n,STAGES[k%12].n+(save.day===dayKey()?' · 보상 완료':' · 보상 120💎'),'',playDay));
  g.appendChild(tile('🤖','자동 구경','배달지 12곳 순환','',startDemo));
 }else if(tab===3){
  const ms=todayMissions();
  box.appendChild(el('div','sec','🎯 오늘의 미션 (개당 40💎 · 올클리어 상자)'));
  ms.forEach(([k,ic,n,need],i)=>box.appendChild(lineItem(save.mis.done[i]?'✅':ic,n,Math.min(save.mis.p[i],need)+' / '+need,save.mis.p[i]/need)));
  box.appendChild(el('div','sec','📅 출석 '+save.att.n+'일'));
  const g=grid();ATT.forEach((c,i)=>{const done=save.att.n&&i<=(save.att.n-1)%7;g.appendChild(tile(done?'✅':i===6?'🎁':'💎',(i+1)+'일',c+'💎',done?'on':'',()=>{}))});
  box.appendChild(el('div','sec','🎁 다음 상자까지'));box.appendChild(lineItem('🎁','배달하면 차고 완벽 보존은 2칸',save.meter+' / '+chestNeed(),save.meter/chestNeed()));
 }else if(tab===4){
  let have=0,all=0;for(const [key,,list] of COSKIND)list.forEach((v,i)=>{all++;if(owns(key,i))have++});
  box.appendChild(lineItem('📚','도감 '+Math.round(have/all*100)+'%',have+' / '+all+' 수집',have/all));
  for(const [key,title,list] of COSKIND){
   box.appendChild(el('div','sec',title));const g=grid();
   list.forEach((v,i)=>{
    const has=owns(key,i),on=key!=='trick'&&save.eq[key]===i,price=priceOf(key,v);
    const icon=key==='suit'?'👕':key==='trail'?'〰️':key==='ski'?'🎿':v[1];
    const b=tile(icon,nameOf(key,v),has?(on?'착용 중':key==='trick'?'보유':'착용'):'💎 '+price,on?'on':has?'':save.coins>=price?'':'lock',()=>{
     if(!owns(key,i)){if(save.coins<price)return;save.coins-=price;save.own[key+i]=1;sfx.fever()}
     if(key!=='trick')save.eq[key]=i;
     applySuit();persist();openHub();
    });
    const col=key==='suit'?v.c:key==='ski'?v[1]:null;
    if(col!==null)b.firstChild.style.cssText='width:34px;height:34px;border-radius:50%;font-size:0;background:#'+col.toString(16).padStart(6,'0');
    if(key==='trail')b.firstChild.style.cssText='width:44px;height:10px;margin:12px 0;border-radius:5px;font-size:0;background:'+(v[1]?'rgb('+v[1].map(c=>c*255|0)+')':'linear-gradient(90deg,#f66,#fd6,#6f9,#69f,#c6f)');
    g.appendChild(b);
   });
  }
 }else if(tab===5){
  const g=grid();
  for(const [k,n,ic] of UPS){const l=lvl(k),price=60+l*90;g.appendChild(tile(ic,n,'●'.repeat(l)+'○'.repeat(5-l)+(l<5?' · 💎'+price:' · 최대'),l<5&&save.coins<price?'lock':'',()=>{if(l>=5||save.coins<price)return;save.coins-=price;save.up[k]=l+1;sfx.fever();persist();openHub()}))}
 }else{
  for(const [k,n,ic,tiers] of STATS){const v=statVal(k);let t=tiers.findIndex((x,i)=>!save.ach[k+i]);const done=t<0;if(done)t=4;box.appendChild(lineItem(ic,n+' '+(done?5:t)+'/5단계',done?'모두 달성':Math.floor(v)+' / '+tiers[t]+' · 보상 '+20*(t+1)+'💎',v/tiers[t]))}
 }
 show('hub');paginate();
 if(master)musicG.gain.value=.5;
}
const challengeUrl=()=>location.origin+location.pathname+'?s='+cur+'&d='+G.dist.toFixed(1);
async function copyLink(){
 const u=challengeUrl(),b=$('bLink');
 try{await navigator.clipboard.writeText(u);b.textContent='✅ 복사됨'}catch(e){window.prompt('링크를 복사하세요',u)}
 setTimeout(()=>{b.textContent='⚔️ 도전 링크'},1500);
}
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
async function share(){
 if(!cardUrl)return;
 try{
  if(cardBlob&&navigator.canShare){
   const file=new File([cardBlob],'aurora-jump.png',{type:'image/png'});
   if(navigator.canShare({files:[file]})){await navigator.share({files:[file],text:'국물 사수 배달점프 🍜 '+G.dist.toFixed(1)+'m 배달 기록! '+challengeUrl()});return}
  }
 }catch(e){if(e&&e.name==='AbortError')return}
 download(cardUrl,'aurora-jump.png');
}
