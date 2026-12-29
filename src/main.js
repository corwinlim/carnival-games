import Phaser from 'phaser';
import './styles.css';

const saveKey = 'moonlight-carnival-v1';
const state = JSON.parse(localStorage.getItem(saveKey) || '{"tokens":5,"highScore":0,"pet":"CAT"}');
const ui = { tokens: document.querySelector('#tokens'), score: document.querySelector('#score'), round: document.querySelector('#round') };
ui.tokens.textContent = state.tokens;
const subtitle=document.querySelector('.subtitle'); if(subtitle) subtitle.textContent='Explore the corrupted midway. Master every carnival challenge.';
document.querySelectorAll('.asset-grid small').forEach(el=>{if(el.textContent.trim()==='Coming next')el.textContent='Playable stall'});
const save = () => localStorage.setItem(saveKey, JSON.stringify(state));
const relayPublicKey='gr_pub_RNH1VDzQdC0cKBYH8reLANW2';
let relayRoom=null;
async function connectMultiplayer(){
  const button=document.querySelector('#multiplayer'); const status=document.querySelector('#relay-status');
  if(button)button.disabled=true; if(status)status.textContent='Connecting to carnival room…';
  try{
    if(!window.GameRelay){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://gamerelay.io/sdk/v0/gamerelay.js';script.onload=resolve;script.onerror=reject;document.head.appendChild(script);});}
    const relay=await window.GameRelay.connect({publicKey:relayPublicKey});
    relayRoom=(await relay.joinInvite().catch(()=>null))||await relay.quickMatch({maxPlayers:6});
    history.replaceState(null,'',relayRoom.inviteUrl());
    if(status)status.textContent=`ROOM ${relayRoom.code} · Share this page to invite players`;
    if(button){button.textContent='ROOM READY · COPY LINK';button.disabled=false;button.onclick=async()=>{await navigator.clipboard?.writeText(location.href);if(status)status.textContent='INVITE LINK COPIED';};}
    relayRoom.on('closed',()=>{if(status)status.textContent='ROOM CLOSED · RELOAD TO RECONNECT';});
  }catch(error){if(status)status.textContent=`MULTIPLAYER UNAVAILABLE · ${error.message||'TRY AGAIN'}`;if(button){button.disabled=false;button.textContent='PLAY WITH FRIENDS';}}
}
const multiplayerButton=document.createElement('button'); multiplayerButton.id='multiplayer'; multiplayerButton.textContent='PLAY WITH FRIENDS'; multiplayerButton.onclick=connectMultiplayer;
const relayStatus=document.createElement('div'); relayStatus.id='relay-status'; relayStatus.className='relay-status'; relayStatus.textContent='Single-player ready';
const asidePanel=document.querySelector('aside'); if(asidePanel){asidePanel.append(multiplayerButton,relayStatus);}
function stallBackdrop(scene, key, title, tip){
  const bg=scene.add.image(400,300,key).setDisplaySize(800,600).setAlpha(.92).setDepth(10);
  scene.add.text(28,108,title,{fontFamily:'Arial Black',fontSize:16,color:'#ffd166',backgroundColor:'#171021',padding:{x:10,y:6}}).setDepth(12);
  const side=document.querySelector('aside');
  if(side&&scene.scene.key==='Hoops'){
    const label=side.querySelector('.eyebrow'); const heading=side.querySelector('h2'); const copy=side.querySelector('p:not(.eyebrow)'); const hint=side.querySelector('.hint');
    if(label) label.textContent='HOOPS & SHOTS'; if(heading) heading.textContent='Shoot the hoops.';
    if(copy) copy.textContent='Drag from the launch pad toward a hoop. Land three shots to win a token.';
    if(hint) hint.textContent='TIP · Drag toward a hoop and release. Bank shots count!';
    if(!side.querySelector('#balls')){const row=document.createElement('div');row.className='stat';row.innerHTML='<span>BALLS</span><b id="balls">3</b>';const target=side.querySelector('.hint');if(target) side.insertBefore(row,target);}
  } else { const hint=document.querySelector('.hint'); if(hint) hint.textContent=`TIP · ${tip}`; }
  return bg;
}

class WorldScene extends Phaser.Scene {
  constructor(){ super('World'); }
  preload(){ this.load.image('map', '/assets/carnival-map.jpeg'); this.load.image('hero_cat','/assets/player-cat.jpeg'); this.load.image('hero_dog','/assets/player-dog.jpeg'); [['hoops','basketball-stall'],['threepoint','three-point-stall'],['bowling','bowling-stall'],['clown','clown-stall'],['duck','duck-stall'],['darts','darts-stall'],['cans','cans-stall'],['milk','milk-stall'],['pinball','pinball-stall']].forEach(([key,file])=>this.load.image(`bg_${key}`,`/assets/${file}.jpeg`)); }
  create(){
    this.add.image(400,300,'map').setDisplaySize(800,600).setAlpha(.82);
    this.add.rectangle(400,300,800,600,0x0d1220,.22);
    this.add.text(28,28,'THE CORRUPTED MIDWAY',{fontFamily:'Arial Black',fontSize:20,color:'#ffd166'});
    this.add.text(28,56,'WASD / ARROWS · Q SWITCH HERO · E PLAY STALL',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'});
    this.stalls=[
      ['COSMIC BOWLING',180,260,'Bowling'],['CLOWN KNOCKDOWN',135,350,'Clown'],
      ['RING TOSS',300,210,'RingToss'],['HOOPS & SHOTS',430,260,'Hoops'],['DUCK FISHING',530,360,'Duck'],['DARTS & BALLOONS',650,360,'Darts'],['CANS KNOCKDOWN',250,470,'TargetGame'],['MILK BOTTLE SMASH',430,500,'TargetGame'],['TABLETOP PINBALL',650,475,'TargetGame'],['3-POINT SHOOTOUT',700,240,'TargetGame']
    ].map(([name,x,y,scene])=>({name,x,y,scene,marker:this.add.circle(x,y,12,0xffd166).setStrokeStyle(3,0xfff3c4)}));
    this.stalls.forEach(s=>this.add.text(s.x,s.y-25,s.name,{fontFamily:'Arial Black',fontSize:10,color:'#fff4e6',backgroundColor:'#211631',padding:{x:5,y:3}}).setOrigin(.5));
    this.player=this.add.container(400,430); this.shadow=this.add.ellipse(0,31,38,12,0x090711,.6); this.avatar=this.add.image(0,-8,'hero_cat').setCrop(20,150,250,650).setDisplaySize(48,82); this.player.add([this.shadow,this.avatar]);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,Q,E'); this.prompt=this.add.text(400,560,'Explore the midway',{fontFamily:'Arial Black',fontSize:16,color:'#ffd166',backgroundColor:'#171021',padding:{x:12,y:8}}).setOrigin(.5);
  }
  update(){
    const k=this.keys, dx=(k.D.isDown||k.RIGHT.isDown?1:0)-(k.A.isDown||k.LEFT.isDown?1:0), dy=(k.S.isDown||k.DOWN.isDown?1:0)-(k.W.isDown||k.UP.isDown?1:0);
    if(dx||dy){this.player.x=Phaser.Math.Clamp(this.player.x+dx*3,70,730);this.player.y=Phaser.Math.Clamp(this.player.y+dy*3,130,530);}
    if(Phaser.Input.Keyboard.JustDown(k.Q)){state.pet=state.pet==='CAT'?'DOG':'CAT';save();this.avatar.setTexture(state.pet==='DOG'?'hero_dog':'hero_cat');}
    const near=this.stalls.find(s=>Phaser.Math.Distance.Between(this.player.x,this.player.y,s.x,s.y)<58);this.prompt.setText(near?`E · PLAY ${near.name}`:'Explore the midway');
    if(near&&Phaser.Input.Keyboard.JustDown(k.E))this.scene.start(near.scene,{title:near.name,role:state.pet.toLowerCase()});
  }
}

class RingToss extends Phaser.Scene {
  constructor(){super('RingToss');}
  create(){this.cameras.main.setBackgroundColor('#17132b');this.score=0;this.shots=3;this.drag=null;this.add.rectangle(400,300,800,600,0x17132b);this.add.text(400,42,'LUNAR RING TOSS',{fontFamily:'Arial Black',fontSize:22,color:'#ffd166'}).setOrigin(.5);this.add.text(400,75,'ESC RETURN TO MAP · DRAG TO AIM',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.bottles=[{x:265,y:275,c:0xff6685},{x:400,y:230,c:0x65d6ff},{x:535,y:275,c:0xc49bff}].map(b=>{const g=this.add.graphics();g.fillStyle(b.c,1).fillRoundedRect(b.x-23,b.y-62,46,70,12).fillCircle(b.x,b.y-70,15);return{...b,g,hit:false}});this.add.circle(400,470,28,0xffd166).setStrokeStyle(4,0xfff3c4);this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));this.input.on('pointerdown',p=>{if(Phaser.Math.Distance.Between(p.x,p.y,400,470)<50&&this.shots)this.drag={x:p.x,y:p.y}});this.input.on('pointerup',p=>{if(!this.drag)return;const dx=p.x-400,dy=p.y-470;this.drag=null;if(dy>-15)return;this.shots--;ui.round.textContent=`${4-this.shots} / 3`;const ring=this.add.ellipse(400,470,44,18,0xffd166).setStrokeStyle(5,0xfff6c9);this.tweens.add({targets:ring,x:Phaser.Math.Clamp(400+dx*1.1,220,580),y:Phaser.Math.Clamp(470+dy*.62,170,430),duration:650,onComplete:()=>{const b=this.bottles.find(b=>!b.hit&&Phaser.Math.Distance.Between(ring.x,ring.y,b.x,b.y-40)<52);if(b){b.hit=true;this.score+=100;ui.score.textContent=this.score;}ring.destroy();if(!this.shots)this.finish();}});});}
  finish(){if(this.score>=200){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score);save();this.time.delayedCall(700,()=>this.scene.start('World'));}
}

class Bowling extends Phaser.Scene {
  constructor(){super('Bowling');}
  create(){this.add.rectangle(400,300,800,600,0x100d24);this.add.text(400,42,'COSMIC BOWLING',{fontFamily:'Arial Black',fontSize:24,color:'#d98cff'}).setOrigin(.5);this.add.text(400,75,'CLICK / TAP TO ROLL · ESC RETURN',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.add.rectangle(400,340,330,470,0x25204c).setStrokeStyle(4,0x8f54d6);this.rolls=3;this.score=0;this.ball=this.add.circle(400,520,24,0x65d6ff).setStrokeStyle(4,0xe8edff);this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));this.input.on('pointerdown',p=>{if(!this.rolls)return;this.rolls--;const lane=Phaser.Math.Clamp((p.x-400)*.5,-110,110);this.tweens.add({targets:this.ball,x:400+lane,y:160,duration:650,onComplete:()=>{if(Math.abs(lane)<105)this.score+=Math.random()>.25?300:900;this.time.delayedCall(500,()=>{if(this.rolls)this.ball.setPosition(400,520);else{if(this.score>=600){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score);save();this.scene.start('World')}})}})})}
}

class Clown extends Phaser.Scene {
  constructor(){super('Clown');}
  create(){this.add.rectangle(400,300,800,600,0x1a1025);this.add.text(400,42,'KNOCK DOWN THE CLOWNS',{fontFamily:'Arial Black',fontSize:23,color:'#ff9fb2'}).setOrigin(.5);this.add.text(400,75,'CLICK A CLOWN · 3 THROWS · ESC RETURN',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.throws=3;this.score=0;this.hud=this.add.text(400,500,'THROWS 3 · SCORE 0',{fontFamily:'Arial Black',fontSize:18,color:'#ffd166'}).setOrigin(.5);for(let r=0;r<3;r++)for(let c=0;c<3-r;c++){const x=400+(c-(2-r)/2)*90,y=250+r*75,t=this.add.circle(x,y,30,[0xff6685,0xffd166,0x9f8cff][(r+c)%3]).setInteractive({useHandCursor:true});this.add.circle(x-10,y-6,4,0x20152b);this.add.circle(x+10,y-6,4,0x20152b);t.on('pointerdown',()=>{if(!t.visible||!this.throws)return;this.throws--;this.score+=100;t.setVisible(false);this.hud.setText(`THROWS ${this.throws} · SCORE ${this.score}`);if(!this.throws)this.finish()})}this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));}
  finish(){if(this.score>=200){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score);save();this.time.delayedCall(700,()=>this.scene.start('World'));}
}

class Duck extends Phaser.Scene {
  constructor(){super('Duck');}
  create(){this.add.rectangle(400,300,800,600,0x102b3b);this.add.text(400,42,'DUCK FISHING',{fontFamily:'Arial Black',fontSize:24,color:'#ffd166'}).setOrigin(.5);this.add.text(400,75,'CLICK DUCKS · 5 HOOKS · ESC RETURN',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.add.ellipse(400,330,560,300,0x176d78).setStrokeStyle(8,0x9b6d4b);this.hooks=5;this.score=0;this.hud=this.add.text(400,525,'HOOKS 5 · SCORE 0',{fontFamily:'Arial Black',fontSize:18,color:'#ffd166'}).setOrigin(.5);for(let i=0;i<9;i++){const a=i/9*Math.PI*2,d=this.add.container(400+Math.cos(a)*220,330+Math.sin(a)*105);const duck=this.add.circle(0,0,20,i%3===0?0xffd166:0xffe9a8).setInteractive({useHandCursor:true});this.add.circle(-7,-4,3,0x241630);this.add.circle(7,-4,3,0x241630);this.add.triangle(23,2,23,-4,34,0,0xff9f45);duck.on('pointerdown',()=>{if(!duck.visible||!this.hooks)return;this.hooks--;this.score+=i%3===0?200:100;duck.setVisible(false);this.hud.setText(`HOOKS ${this.hooks} · SCORE ${this.score}`);if(!this.hooks)this.finish()});}this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));}
  finish(){if(this.score>=400){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score);save();this.time.delayedCall(700,()=>this.scene.start('World'));}
}

class Hoops extends Phaser.Scene {
  constructor(){super('Hoops');}
  init(data){this.role=data?.role||state.pet.toLowerCase();}
  create(){
    this.add.text(400,75,'DRAG BACK · RELEASE TO SHOOT · ESC RETURN',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);
    this.shots=3; this.score=0; this.combo=0; this.flight=false; this.aiming=false;
    this.hud=this.add.text(400,545,'BALLS 3 · SCORE 0 · COMBO 0',{fontFamily:'Arial Black',fontSize:16,color:'#ffd166'}).setOrigin(.5).setDepth(20);
    this.trajectory=this.add.graphics().setDepth(19);
    this.ball=this.add.circle(400,500,19,0xd56d36).setStrokeStyle(3,0xffd596).setDepth(20);
    this.physics.add.existing(this.ball); this.ball.body.setCircle(19); this.ball.body.setBounce(.65); this.ball.body.setCollideWorldBounds(true); this.ball.body.onWorldBounds=true; this.ball.body.setAllowGravity(false);
    this.home={x:400,y:500};
    this.ballStack=[0,1,2].map(i=>this.add.circle(365+i*35,470,13,0xd56d36).setStrokeStyle(2,0xffd596).setDepth(18));
    this.hoops=[{x:220,y:300,value:3},{x:340,y:300,value:2},{x:460,y:300,value:2},{x:580,y:300,value:3}];
    this.rims=this.hoops.map(h=>{const rim=this.add.rectangle(h.x,h.y,62,10,0xff9b45,.01);this.physics.add.existing(rim,true);return rim;});
    this.backboards=this.hoops.map(h=>{const board=this.add.rectangle(h.x,h.y-42,80,70,0xffffff,.01);this.physics.add.existing(board,true);return board;});
    this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));
    this.input.on('pointerdown',p=>{if(this.flight||!this.shots||Phaser.Math.Distance.Between(p.x,p.y,this.ball.x,this.ball.y)>35)return;this.aiming=true;this.trajectory.clear();});
    this.input.on('pointermove',p=>{if(!this.aiming)return;this.drawAim(p);});
    this.input.on('pointerup',p=>{if(!this.aiming)return;this.aiming=false;this.trajectory.clear();this.shoot(p);});
    this.physics.add.collider(this.ball,this.rims,this.rimBounce,null,this); this.physics.add.collider(this.ball,this.backboards,null,null,this);
  }
  drawAim(p){const dx=this.home.x-p.x,dy=this.home.y-p.y, power=Phaser.Math.Clamp(Math.hypot(dx,dy),20,180), scale=power/Math.max(1,Math.hypot(dx,dy)), vx=dx*scale*4,vy=dy*scale*4;this.trajectory.clear();this.trajectory.lineStyle(2,0xffd166,.7);for(let t=0;t<1.2;t+=.12){const x=this.home.x+vx*t,y=this.home.y+vy*t+450*t*t/2;this.trajectory.strokeCircle(x,y,3);}}
  shoot(p){const dx=this.home.x-p.x,dy=this.home.y-p.y,dist=Phaser.Math.Clamp(Math.hypot(dx,dy),25,180),power=dist*4;this.shots--;this.ballStack[this.shots]?.setVisible(false);const balls=document.querySelector('#balls');if(balls)balls.textContent=String(this.shots);this.flight=true;this.ball.body.setAllowGravity(true);this.ball.body.setVelocity(dx/dist*power,dy/dist*power);this.hud.setText(`BALLS ${this.shots} · SCORE ${this.score} · COMBO ${this.combo}`);}
  rimBounce(ball,rim){if(ball.body.velocity.y<0)return;ball.body.velocity.y*=-.65;ball.body.velocity.x*=.8;}
  update(){if(!this.flight)return;this.ball.rotation+=this.ball.body.velocity.x*.003;for(const hoop of this.hoops){const crossed=this.ball.y>=hoop.y-4&&this.ball.y<=hoop.y+22&&this.ball.body.velocity.y>0&&Math.abs(this.ball.x-hoop.x)<28;if(crossed&&!this.ball.scoredThisFlight){this.ball.scoredThisFlight=true;this.score+=hoop.value;this.combo++;const score=document.querySelector('#score');if(score)score.textContent=String(this.score);this.ball.setScale(1.18);this.hud.setText(`BALLS ${this.shots} · SCORE ${this.score} · COMBO ${this.combo}`);this.tweens.add({targets:this.ball,scale:1,duration:180});}}if(this.ball.y>590||this.ball.x<0||this.ball.x>800){this.resetBall();}}
  resetBall(){this.flight=false;this.ball.scoredThisFlight=false;this.ball.body.setAllowGravity(false);this.ball.body.setVelocity(0,0);this.ball.setPosition(this.home.x,this.home.y);if(!this.shots)this.finish();}
  finish(){if(this.score>=6){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score*100);save();this.time.delayedCall(700,()=>this.scene.start('World'));}
}

class Darts extends Phaser.Scene {
  constructor(){super('Darts');}
  create(){this.add.rectangle(400,300,800,600,0x161329);this.add.text(400,42,'DARTS & BALLOONS',{fontFamily:'Arial Black',fontSize:24,color:'#ff9fb2'}).setOrigin(.5);this.add.text(400,75,'CLICK A BALLOON · 3 DARTS · ESC RETURN',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.darts=3;this.score=0;this.hud=this.add.text(400,525,'DARTS 3 · SCORE 0',{fontFamily:'Arial Black',fontSize:18,color:'#ffd166'}).setOrigin(.5);for(let i=0;i<12;i++){const x=205+(i%4)*130,y=190+Math.floor(i/4)*105,b=this.add.circle(x,y,27,[0xff6685,0xffd166,0x65d6ff,0x9f8cff][i%4]).setInteractive({useHandCursor:true});b.on('pointerdown',()=>{if(!b.visible||!this.darts)return;this.darts--;this.score+=i%4===0?200:100;b.setVisible(false);this.hud.setText(`DARTS ${this.darts} · SCORE ${this.score}`);if(!this.darts)this.finish()})}this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));}
  finish(){if(this.score>=300){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score);save();this.time.delayedCall(700,()=>this.scene.start('World'));}
}

class TargetGame extends Phaser.Scene {
  constructor(){super('TargetGame');}
  init(data){this.title=data.title||'TABLETOP PINBALL';}
  create(){this.add.rectangle(400,300,800,600,0x181321);this.add.text(400,42,this.title,{fontFamily:'Arial Black',fontSize:23,color:'#ffd166'}).setOrigin(.5);this.add.text(400,75,'CLICK TARGETS · 3 BALLS · ESC RETURN',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.balls=3;this.score=0;this.hud=this.add.text(400,525,'BALLS 3 · SCORE 0',{fontFamily:'Arial Black',fontSize:18,color:'#ffd166'}).setOrigin(.5);for(let i=0;i<9;i++){const x=220+(i%3)*180,y=190+Math.floor(i/3)*100,target=this.add.circle(x,y,34,[0xff6685,0xffd166,0x65d6ff][i%3]).setInteractive({useHandCursor:true});this.add.circle(x-10,y-6,4,0x241630);this.add.circle(x+10,y-6,4,0x241630);target.on('pointerdown',()=>{if(!target.visible||!this.balls)return;this.balls--;this.score+=i%3===0?300:150;target.setVisible(false);this.hud.setText(`BALLS ${this.balls} · SCORE ${this.score}`);if(!this.balls)this.finish()})}this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));}
  finish(){if(this.score>=450){state.tokens++;ui.tokens.textContent=state.tokens}state.highScore=Math.max(state.highScore,this.score);save();this.time.delayedCall(700,()=>this.scene.start('World'));}
}

const game=new Phaser.Game({type:Phaser.AUTO,width:800,height:600,parent:'game',backgroundColor:'#17132b',physics:{default:'arcade',arcade:{gravity:{y:900},debug:false}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[WorldScene,RingToss,Bowling,Clown,Duck,Hoops,Darts,TargetGame]});
const artByScene={RingToss:['bg_hoops','RING TOSS','Drag toward the glowing bottles.'],Bowling:['bg_bowling','COSMIC BOWLING','Click to roll the cosmic ball.'],Clown:['bg_clown','KNOCK DOWN THE CLOWNS','Click the cursed clowns.'],Duck:['bg_duck','DUCK FISHING','Hook golden ducks for bonus points.'],Hoops:['bg_hoops','HOOPS & SHOTS','Sink the shots before the buzzer.'],Darts:['bg_darts','DARTS & BALLOONS','Pop the neon balloons.']};
const dressed=new WeakSet();setInterval(()=>{const scene=game.scene.getScenes(true)[0];if(scene&&!dressed.has(scene)&&scene.add){let art=artByScene[scene.scene.key];if(scene.scene.key==='TargetGame'){const t=scene.title||'';const key=t.includes('CANS')?'bg_cans':t.includes('MILK')?'bg_milk':t.includes('3-POINT')?'bg_threepoint':'bg_pinball';art=[key,t,'Click targets before the challenge runs out.'];}if(art){stallBackdrop(scene,...art);dressed.add(scene);}}},120);
document.querySelector('#reset').onclick=()=>location.reload();
