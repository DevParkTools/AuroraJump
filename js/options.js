'use strict';
const saveOpt=()=>store.set('aj_opt',opt);
CTRL.wrap('tone',4);CTRL.wrap('noise',1);CTRL.music('music');
CTRL.seedAudio(false,false);
CTRL.ping=()=>{initAudio();tone(880,0,.2,'triangle',.25)};
CTRL.attach('joy','jump');
DPSettings.setup({
theme:{bg:'#fff3d9',text:'#3a120c',accent:'#d3271b',accentText:'#ffffff',line:'#3a120c',off:'#cbb79a'},
onOpen(){G.paused=true;releaseAll()},
onClose(){G.paused=false},
rows:[
...CTRL.sound(()=>opt.sound,v=>{opt.sound=v;saveOpt();initAudio();if(master)master.gain.value=v?.9:0}),
optFlag('screen','화면 흔들림',opt,'shake',()=>{G.shake=0;saveOpt()}),
optFlag('screen','번쩍임',opt,'flash',()=>{G.flash=0;saveOpt()}),
optFlag('screen','빛 번짐',opt,'bloom',saveOpt),
optFlag('screen','특수 효과',GX,'on',GX.save,'그림자, 구름, 속도감 효과입니다. 화면이 끊기면 꺼 주세요'),
...CTRL.rows({}),
optFlag('control','진동',opt,'vib',saveOpt),
{tab:'control',type:'note',label:'조작 방법',hint:'점프 버튼으로 출발하고, 점프대 끝에서 다시 누릅니다. 공중에서 누르면 묘기입니다. 조이스틱을 위아래로 움직여 스키를 초록 선에 맞춥니다. PC는 Space와 ↑↓입니다.'},
optFlag('game','내 고스트',opt,'ghost',saveOpt,'내 최고 기록이 옆에서 같이 뜁니다'),
optGo('다시 뛰기','다시',retry,()=>screen==='game'&&!G.reel),
optGo('가게로 돌아가기','나가기',()=>{if(slot)openHub();else toTitle()},()=>screen==='game')
]
});
