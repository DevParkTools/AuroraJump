'use strict';
function versusStage(){MP.at=0;play('vs',MP.route[MP.n%MP.route.length]);G.seed=MP.match.seed%100+MP.n*7;}
function versusLand(){MP.sum+=G.score;MP.banked=true;MP.next=.7;}
function versusStep(dt){
 if(G.state==='ready'){launch();return}
 if(MP.kick&&G.state==='flight'&&G.air>.5&&!G.near){MP.kick--;G.w+=MP.kick%2?3.4:-3.4;pop('🐦 비둘기 급습!','#ff8a7a');shake(.6);noise(.3,.35,2000,200)}
 if(MP.next>0){MP.next-=dt;if(MP.next<=0){MP.n++;MP.banked=false;versusStage();launch()}}
}
const versus=DPMulti.setup({
 game:'AuroraJump',title:'배달 대결',desc:'75초 동안 같은 배달지를 돌며 별점 합계를 겨룹니다. 6,000점마다 상대에게 비둘기를 보냅니다.',
 rule:'score',time:75,aiScore:[5000,11000,21000],aiStep:10,attackEvery:6000,attackText:'상대가 비둘기를 보냈습니다',
 theme:{accent:'#ffcf2e',accentInk:'#3a120c',bg:'#fff3d9',ink:'#3a120c',line:'#7c120b'},
 onPrepare(m){
  initAudio();versusOn(m);slot=0;save=blankSave();queue=[];chestNow=null;
  MP.sum=0;MP.n=0;MP.next=0;MP.kick=0;MP.banked=false;MP.route=[];
  for(let i=0;i<6;i++)MP.route.push(Math.floor(m.rand()*STAGES.length));
  wipe();versusStage();
 },
 onStart(){MP.hold=false},
 getScore:()=>MP.sum+(MP.banked?0:G.score),
 onAttack(n){MP.kick=Math.min(3,MP.kick+n)},
 onEnd(r,m){aiTune.end(r,m);MP.hold=true;releaseAll()},
 onExit(){versusOff();toTitle()}
});
$('bVersus').onclick=()=>versus.open();
