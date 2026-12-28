import Phaser from 'phaser';
import './styles.css';

const saveKey = 'moonlight-carnival-v1';
const state = JSON.parse(localStorage.getItem(saveKey) || '{"tokens":5,"highScore":0,"pet":"CAT"}');
const ui = { tokens: document.querySelector('#tokens'), score: document.querySelector('#score'), round: document.querySelector('#round') };
ui.tokens.textContent = state.tokens;

class WorldScene extends Phaser.Scene {
  constructor(){ super('World'); }
  preload(){ this.load.image('map','/assets/carnival-map.jpeg'); }
  create(){
    this.cameras.main.setBackgroundColor('#0d1220');
    this.add.image(400,300,'map').setDisplaySize(800,600).setAlpha(.82);
    this.add.rectangle(400,300,800,600,0x0d1220,.22);
    this.add.text(28,28,'THE CORRUPTED MIDWAY',{fontFamily:'Arial Black',fontSize:20,color:'#ffd166'});
    this.add.text(28,56,'WASD / ARROWS · Q SWITCH HERO · E PLAY STALL',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'});
    this.stalls=[{name:'COSMIC BOWLING',x:180,y:260},{name:'CLOWN KNOCKDOWN',x:135,y:350},{name:'HOOPS & SHOTS',x:430,y:260},{name:'DUCK FISHING',x:530,y:360},{name:'TABLETOP PINBALL',x:650,y:475}];
    this.stalls.forEach(s=>{s.marker=this.add.circle(s.x,s.y,12,0xffd166).setStrokeStyle(3,0xfff3c4);s.label=this.add.text(s.x,s.y-25,s.name,{fontFamily:'Arial Black',fontSize:10,color:'#fff4e6',backgroundColor:'#211631',padding:{x:5,y:3}}).setOrigin(.5);});
    this.player=this.add.container(400,430); this.shadow=this.add.ellipse(0,19,38,12,0x090711,.6); this.body=this.add.ellipse(0,0,28,38,state.pet==='DOG'?0xa9663e:0x706f9b); this.head=this.add.circle(0,-25,18,state.pet==='DOG'?0xd18a51:0xa8a7d0); this.eyeL=this.add.circle(-7,-27,3,0xffd166); this.eyeR=this.add.circle(7,-27,3,0xffd166); this.player.add([this.shadow,this.body,this.head,this.eyeL,this.eyeR]);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,Q,E'); this.prompt=this.add.text(400,560,'',{fontFamily:'Arial Black',fontSize:16,color:'#ffd166',backgroundColor:'#171021',padding:{x:12,y:8}}).setOrigin(.5);
  }
  update(){ const k=this.keys, dx=(k.D.isDown||k.RIGHT.isDown?1:0)-(k.A.isDown||k.LEFT.isDown?1:0), dy=(k.S.isDown||k.DOWN.isDown?1:0)-(k.W.isDown||k.UP.isDown?1:0); if(dx||dy){this.player.x=Phaser.Math.Clamp(this.player.x+dx*3,70,730);this.player.y=Phaser.Math.Clamp(this.player.y+dy*3,130,530);this.player.y+=Math.sin(this.time.now*.012)*.25;} if(Phaser.Input.Keyboard.JustDown(k.Q)){state.pet=state.pet==='CAT'?'DOG':'CAT';localStorage.setItem(saveKey,JSON.stringify(state));this.body.fillColor=state.pet==='DOG'?0xa9663e:0x706f9b;this.head.fillColor=state.pet==='DOG'?0xd18a51:0xa8a7d0;} const near=this.stalls.find(s=>Phaser.Math.Distance.Between(this.player.x,this.player.y,s.x,s.y)<58); this.prompt.setText(near?`E · PLAY ${near.name}`:'Explore the midway'); if(near&&Phaser.Input.Keyboard.JustDown(k.E)){this.scene.start('RingToss');} }
}

class RingToss extends Phaser.Scene {
  constructor(){super('RingToss');}
  create(){this.cameras.main.setBackgroundColor('#17132b');this.score=0;this.shots=3;this.drag=null;this.add.rectangle(400,300,800,600,0x17132b);for(let i=0;i<34;i++)this.add.circle(Phaser.Math.Between(20,780),Phaser.Math.Between(18,290),Phaser.Math.Between(1,2),0xffd6a5,.8);this.add.ellipse(400,470,680,130,0x241b42).setStrokeStyle(3,0x5b3e72);this.add.text(400,42,'LUNAR RING TOSS',{fontFamily:'Arial Black',fontSize:22,color:'#ffd166'}).setOrigin(.5);this.add.text(400,75,'WASD map · E enter · ESC return',{fontFamily:'Arial',fontSize:12,color:'#f6d9ff'}).setOrigin(.5);this.bottles=[{x:265,y:275,c:0xff6685},{x:400,y:230,c:0x65d6ff},{x:535,y:275,c:0xc49bff}].map(b=>{const g=this.add.graphics();g.fillStyle(b.c,1).fillRoundedRect(b.x-23,b.y-62,46,70,12).fillCircle(b.x,b.y-70,15);g.lineStyle(3,0xffffff,.45).strokeRoundedRect(b.x-23,b.y-62,46,70,12);return{...b,g,hit:false};});this.add.circle(400,470,28,0xffd166).setStrokeStyle(4,0xfff3c4);this.add.text(400,520,'DRAG TO AIM',{fontFamily:'Arial',fontSize:14,color:'#f6d9ff'}).setOrigin(.5);this.input.keyboard.on('keydown-ESC',()=>this.scene.start('World'));this.input.on('pointerdown',p=>{if(Phaser.Math.Distance.Between(p.x,p.y,400,470)<50&&this.shots>0)this.drag={x:p.x,y:p.y};});this.input.on('pointermove',p=>{if(!this.drag)return;this.aim?.destroy();this.aim=this.add.line(0,0,400,470,p.x,p.y,0xffd166,.7).setLineWidth(4);});this.input.on('pointerup',p=>{if(!this.drag)return;const dx=p.x-400,dy=p.y-470;this.drag=null;this.aim?.destroy();if(dy>-15)return;this.shots--;ui.round.textContent=`${4-this.shots} / 3`;this.throwRing(dx,dy);});}
  throwRing(dx,dy){const power=Phaser.Math.Clamp(Math.hypot(dx,dy),80,360),tx=400+dx*1.1,ty=470+dy*.62,ring=this.add.ellipse(400,470,44,18,0xffd166).setStrokeStyle(5,0xfff6c9);this.tweens.add({targets:ring,x:Phaser.Math.Clamp(tx,220,580),y:Phaser.Math.Clamp(ty,170,430),scale:1.25,duration:Phaser.Math.Clamp(420+power,500,800),ease:'Cubic.easeOut',onComplete:()=>{const b=this.bottles.find(b=>!b.hit&&Phaser.Math.Distance.Between(ring.x,ring.y,b.x,b.y-40)<52);if(b){b.hit=true;this.score+=100;ui.score.textContent=this.score;this.add.text(b.x,b.y-120,'NICE!',{fontFamily:'Arial Black',fontSize:20,color:'#ffd166'}).setOrigin(.5);}ring.destroy();if(this.shots===0)this.finish();}});}
  finish(){if(this.score>=200){state.tokens++;ui.tokens.textContent=state.tokens;}state.highScore=Math.max(state.highScore,this.score);localStorage.setItem(saveKey,JSON.stringify(state));this.time.delayedCall(900,()=>this.scene.start('World'));}
}

new Phaser.Game({type:Phaser.AUTO,width:800,height:600,parent:'game',backgroundColor:'#17132b',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[WorldScene,RingToss]});
document.querySelector('#reset').onclick=()=>location.reload();
