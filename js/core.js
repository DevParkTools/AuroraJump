'use strict';
const MP={on:false,hold:false,match:null};
const $=id=>document.getElementById(id);
function fail(m){const e=$('err');e.textContent=m;e.classList.remove('hide')}
if(!window.THREE)fail('three.module.min.js를 불러오지 못했어요. 웹 서버(GitHub Pages 등)에서 열어 주세요.');
THREE.ColorManagement.enabled=false;

const stage=$('stage'),canvas=$('gl');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){fail('이 기기에서는 WebGL을 사용할 수 없어요.');throw e}
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const damp=(k,dt)=>1-Math.exp(-k*dt);

const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const opt=Object.assign({sound:true,bloom:true,shake:true,flash:true,vib:true,ghost:true},store.get('aj_opt',{}));
let slot=0,save=null;

const STAGES=[
{n:'중국집 뒷산',i:'🥟',L:240,D:110,g:1,wind:1,snow:.5,hi:0x3f9fd8,lo:0xffd9a8,a:0xfff4e0,b:0xffb060,tint:0xffffff,ridge:0x7fa6c8,tree:0x2f7a4a,set:'',mix:'ring,ring,crystal,ring,star',key:0,tempo:.19},
{n:'민트초코 숲',i:'🌲',L:230,D:105,g:1,wind:1.1,snow:.4,hi:0x2fb5a0,lo:0xd6f7dc,a:0xf4fff4,b:0x8a5a3a,tint:0xc8ffe6,ridge:0x5fae9a,tree:0x5a3a26,set:'fire',mix:'ring,crystal,crystal,star,ring',key:2,tempo:.185},
{n:'벚꽃 도시락 언덕',i:'🌸',L:250,D:112,g:1,wind:1.2,snow:.6,hi:0xe88ab4,lo:0xffe3d2,a:0xfff0f4,b:0xff8ab0,tint:0xffe6ee,ridge:0xd79ab8,tree:0xe06a98,set:'lantern',mix:'ring,balloon,crystal,ring,balloon',key:4,tempo:.2},
{n:'살얼음 냉면 계곡',i:'🧊',L:255,D:125,g:1,wind:1.2,snow:.7,hi:0x3a86d0,lo:0xcdf0ff,a:0xffffff,b:0x9fe0ff,tint:0xd4f0ff,ridge:0x6aa8d8,tree:0x3a7aa0,set:'crystal',mix:'crystal,crystal,gold,crystal,ring',key:5,tempo:.19},
{n:'밀가루 눈보라',i:'🌪️',L:220,D:100,g:1,wind:2.1,snow:2,hi:0xa89a84,lo:0xf0e4cc,a:0xfffaf0,b:0xd8c090,tint:0xfff4e0,ridge:0xb8a88c,tree:0x8a7a58,set:'',mix:'updraft,ring,crystal,updraft,star',key:-3,tempo:.17},
{n:'새벽 한 시 야식',i:'🌠',L:265,D:118,g:1,wind:1.3,snow:.4,hi:0x141a44,lo:0x4a3a78,a:0x6a5aa8,b:0xffd060,tint:0xc8c4ff,ridge:0x4a448c,tree:0x2c2c68,set:'meteor',mix:'star,ring,gold,star,crystal',key:7,tempo:.18},
{n:'홍등 먹자골목',i:'🏮',L:245,D:115,g:1,wind:1.4,snow:.5,hi:0x5a1c34,lo:0xe0683c,a:0xffa060,b:0xffd070,tint:0xffd8b8,ridge:0x9a3a44,tree:0x6a2430,set:'lantern',mix:'balloon,balloon,ring,gold,crystal',key:-5,tempo:.2},
{n:'해물찜 바다',i:'🐋',L:270,D:130,g:.92,wind:1.2,snow:.4,hi:0x1a6a9a,lo:0x8fe0d8,a:0xe0fff8,b:0xffc080,tint:0xd0f8ff,ridge:0x3a8aa8,tree:0x1f6a6a,set:'whale',mix:'ring,star,moon,ring,crystal',key:3,tempo:.21},
{n:'단무지 달밤',i:'🌙',L:290,D:150,g:.78,wind:1.1,snow:.3,hi:0x2a2f5c,lo:0xa88a5c,a:0xd8c070,b:0xffe040,tint:0xfff0c0,ridge:0x7a7060,tree:0x4c4c58,set:'moon',mix:'moon,crystal,gold,ring,moon',key:-2,tempo:.22},
{n:'비둘기 협곡',i:'🕊️',L:250,D:135,g:1,wind:1.6,snow:.5,hi:0x7088a8,lo:0xf4c8a0,a:0xffeedd,b:0xff9a6a,tint:0xffeadc,ridge:0xa89098,tree:0x6a6a78,set:'fire',mix:'bird,ring,crystal,bird,gold',key:1,tempo:.175},
{n:'황금 볶음밥 산',i:'👑',L:280,D:128,g:.95,wind:1.5,snow:.5,hi:0xd88a28,lo:0xffe9a0,a:0xfff6d0,b:0xffb020,tint:0xffeaa8,ridge:0xd09a40,tree:0x6a9a3a,set:'crystal',mix:'gold,gold,bird,gold,updraft',key:5,tempo:.18},
{n:'용이 시킨 곱빼기',i:'🐉',L:300,D:145,g:.9,wind:1.8,snow:.8,hi:0x7a1c1c,lo:0xf0a050,a:0xffc070,b:0xffe080,tint:0xffe0c0,ridge:0xa04a3a,tree:0x7a2a24,set:'serpent',mix:'ring,gold,bird,moon,star,updraft,balloon,crystal',key:0,tempo:.165}];
const goalDist=i=>Math.round(STAGES[i].L*(.5+i*.012)/5)*5;
const goalItem=i=>3+Math.floor(i/3);
const goalTrick=i=>1+Math.floor(i/5);
const CUPS=[{n:'곱빼기 컵',i:'🥉',st:[0,1,2,3],base:3600,need:3,prize:150},{n:'단골 컵',i:'🥈',st:[4,5,6,7],base:4400,need:12,prize:300},{n:'배달왕 컵',i:'🥇',st:[8,9,10,11],base:5300,need:22,prize:600}];
const RIVALS=['치킨집 김군','피자집 이양','족발집 최씨'];
const MODS=[{n:'강풍의 날',i:'🌬️',wind:1.8},{n:'달 중력',i:'🌙',g:.75},{n:'팁 폭탄',i:'🪙',mix:'gold,gold,crystal,gold'},{n:'묘기 배달',i:'🌀',trick:3},{n:'쿠폰 잔치',i:'🎈',mix:'balloon,balloon,updraft,star'},{n:'비둘기 주의',i:'🐦',mix:'bird,gold,bird,gold'}];
const COL=(n,c,a,price)=>({n,c,a,price});
const SUITS=[COL('중국집 빨강',0xe0281c,0xffd83a,0),COL('하늘',0x35c8ff,0xffe66d,60),COL('보라',0xb06bff,0x7dff9a,90),COL('귤',0xffc23d,0xff6bd5,120),COL('민트',0x2fe0a8,0xffffff,150),COL('딸기우유',0xff9ec4,0xffffff,180),COL('심해',0x2a50c8,0x40ffe0,210),COL('용암',0xff5a2a,0xffd040,240),COL('설원',0xe8f4ff,0x60b0ff,280),COL('밤하늘',0x26204e,0xff60e0,320),COL('라임',0xb8f040,0x406aff,360),COL('장미',0xc8285a,0xffc0d0,400),COL('청록',0x0fa0a0,0xffa060,450),COL('라벤더',0xc8b0ff,0xfff090,500),COL('흑요석',0x181828,0x40ffa0,600),COL('황금왕',0xffd040,0xffffff,900)];
const TRAILS=[['청록',[.1,.55,.7],0],['노을',[.9,.35,.15],80],['숲',[.1,.8,.3],100],['자수정',[.6,.2,.9],140],['벚꽃',[.9,.35,.6],180],['금가루',[.95,.7,.1],240],['얼음',[.6,.75,1],280],['혜성',[1,.2,.2],340],['무지개',null,500],['백야',[1,1,1],650]];
const SKIS=[['기본',0x1b2a55,0],['산호',0xff6a5a,70],['라임',0x9ae040,100],['코발트',0x2a5aff,140],['은빛',0xc8d8f0,200],['자홍',0xd030a0,260],['금빛',0xe0b030,400],['백설',0xffffff,520]];
const HATS=[['짬뽕','🍜',0],['짜장면','🍝',160],['탕수육','🍖',160],['물냉면','🧊',200],['볶음밥','🍳',260],['군만두','🥟',120],['해물찜','🦐',300],['황금 곱빼기','👑',350]];
const PETS=[['없음','➖',0],['별점 요정','⭐',250],['삐약 손님','🐤',300],['해물 고래','🐳',450],['불맛','🔥',350],['떡방아 토끼','🌕',500]];
const TRICKS=[['스핀','🌀',0],['백플립','🔄',0],['롤','🎢',80],['더블 스핀','💫',200],['별 포즈','🌟',280],['코르크','🌪️',420]];
const UPS=[['jump','도약력','🚀'],['glide','활공','🪽'],['magnet','자석','🧲'],['stable','수평 감각','🧘'],['fever','불맛 시간','🔥']];
const COSKIND=[['suit','👕 옷',SUITS],['trail','🌈 잔상',TRAILS],['ski','🎿 스키',SKIS],['hat','🍜 메뉴',HATS],['pet','🐾 친구',PETS],['trick','🌀 묘기',TRICKS]];
const nameOf=(k,v)=>k==='suit'?v.n:v[0];
const priceOf=(k,v)=>k==='suit'?v.price:k==='trail'||k==='ski'?v[2]:v[2];
const STATS=[['jumps','배달','🛵',[1,10,30,80,200]],['dist','누적 거리','📏',[500,3000,10000,30000,80000]],['perfect','국물 완벽 보존','🎯',[1,5,20,50,120]],['items','아이템 획득','🧺',[10,50,200,600,1500]],['tricks','묘기 성공','🌀',[1,15,60,200,500]],['fevers','오로라 피버','🔥',[1,10,30,90,200]],['earned','모은 보석','💎',[50,300,1000,3000,8000]],['stars','모은 별','⭐',[3,9,18,27,36]]];
function blankSave(){return{box:0,xp:0,streak:0,meter:0,opened:0,grade:{},mis:{day:'',p:[0,0,0],done:[0,0,0],all:0},att:{day:'',n:0},best:0,jumps:0,coins:0,stars:{},sbest:{},own:{},eq:{suit:0,trail:0,ski:0,hat:0,pet:0},up:{},st:{},ach:{},cups:{},day:''}}
function loadSave(d){const b=blankSave();if(!d)return b;const o=Object.assign(b,d);o.mis=Object.assign(blankSave().mis,d.mis||{});o.att=Object.assign(blankSave().att,d.att||{});o.grade=d.grade||{};o.eq=Object.assign(blankSave().eq,d.eq||{});if(d.suit!==undefined&&!d.eq){o.eq.suit=d.suit;o.own['suit'+d.suit]=1}delete o.suit;return o}
const owns=(k,i)=>(k==='trick'?i<2:i===0)||!!save.own[k+i];
const starCount=()=>{let n=0;for(const k in save.stars)for(const b of save.stars[k])n+=b?1:0;return n};
const opened=i=>i===0||(save.stars[i-1]||[]).some(Boolean);
const lvl=k=>save.up[k]|0;
let cur=0,mode='stage',cup=null,mod=null;
const MISSIONS=[['jumps','🛵','배달',3],['perfect','🎯','국물 완벽 보존',2],['items','🧺','아이템 획득',25],['tricks','🌀','묘기 성공',5],['fevers','🔥','불맛 발동',2],['dist','📏','누적 거리(m)',900],['land','🛬','착지 성공',4],['combo','⛓️','아이템 콤보',8]];
const GRADES=['D','C','B','A','S'],GCOL=['#ff7b8f','#c8d4ff','#7dffc0','#8fd8ff','#ffe66d'];
const RARE=[['일반','#c8d4ff'],['희귀','#5cf5d0'],['영웅','#d07bff'],['전설','#ffd040']];
const ATT=[30,40,50,70,90,110,250];
const level=xp=>{let l=1,need=60;while(xp>=need){xp-=need;l++;need=40+l*20}return{l,x:xp,need}};
const query=new URLSearchParams(location.search);
let duel=null;{const a=parseInt(query.get('s'),10),d=parseFloat(query.get('d'));if(a>=0&&a<12&&d>0&&d<2000)duel={s:a,d}}
let L=240,D=110;const LIP=3;
function hy(x){
 if(x<-40)return 16.8+.7*(-40-x);
 if(x<=0)return -.14*x+.007*x*x;
 if(x<L)return -LIP-D/2*(1-Math.cos(Math.PI*x/L));
 return -LIP-D;
}
function slopeAng(x){
 if(x<=0)return Math.atan(x<-40?-.7:-.14+.014*x);
 if(x<L)return Math.atan(-D*Math.PI/(2*L)*Math.sin(Math.PI*x/L));
 return 0;
}
