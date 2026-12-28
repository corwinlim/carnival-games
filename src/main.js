import Phaser from 'phaser';
import './styles.css';

const saveKey = 'moonlight-carnival-v1';
const state = JSON.parse(localStorage.getItem(saveKey) || '{"tokens":5,"highScore":0}');
const ui = { tokens: document.querySelector('#tokens'), score: document.querySelector('#score'), round: document.querySelector('#round') };
ui.tokens.textContent = state.tokens;

class Carnival extends Phaser.Scene {
  constructor() { super('Carnival'); }
  create() {
    this.cameras.main.setBackgroundColor('#17132b');
    this.score = 0; this.shots = 3; this.drag = null; this.rings = [];
    this.add.rectangle(400, 300, 800, 600, 0x17132b);
    for (let i = 0; i < 34; i++) this.add.circle(Phaser.Math.Between(20, 780), Phaser.Math.Between(18, 290), Phaser.Math.Between(1, 2), 0xffd6a5, 0.8);
    this.add.ellipse(400, 470, 680, 130, 0x241b42).setStrokeStyle(3, 0x5b3e72);
    this.add.text(400, 42, 'LUNAR RING TOSS', { fontFamily: 'Arial Black', fontSize: 22, color: '#ffd166' }).setOrigin(.5);
    this.bottles = [ {x:265,y:275,c:0xff6685}, {x:400,y:230,c:0x65d6ff}, {x:535,y:275,c:0xc49bff} ].map((b, i) => { const g=this.add.graphics(); g.fillStyle(b.c,1).fillRoundedRect(b.x-23,b.y-62,46,70,12).fillCircle(b.x,b.y-70,15); g.lineStyle(3,0xffffff,.45).strokeRoundedRect(b.x-23,b.y-62,46,70,12); this.add.circle(b.x,b.y-72,5,0xffffff,.7); return { ...b, g, hit:false, i }; });
    this.launch = this.add.circle(400, 470, 28, 0xffd166).setStrokeStyle(4, 0xfff3c4);
    this.add.text(400, 520, 'DRAG TO AIM', { fontFamily: 'Arial', fontSize: 14, color: '#f6d9ff' }).setOrigin(.5);
    this.input.on('pointerdown', p => { if (Phaser.Math.Distance.Between(p.x,p.y,400,470)<50 && this.shots>0) this.drag={x:p.x,y:p.y}; });
    this.input.on('pointermove', p => { if(!this.drag)return; this.aim?.destroy(); this.aim=this.add.line(0,0,400,470,p.x,p.y,0xffd166,.7).setLineWidth(4); });
    this.input.on('pointerup', p => { if(!this.drag)return; const dx=p.x-400, dy=p.y-470; this.drag=null; this.aim?.destroy(); if(dy>-15)return; this.shots--; ui.round.textContent=`${4-this.shots} / 3`; this.throwRing(dx,dy); });
  }
  throwRing(dx,dy) { const power=Phaser.Math.Clamp(Math.hypot(dx,dy),80,360), tx=400+dx*1.1, ty=470+dy*0.62; const ring=this.add.ellipse(400,470,44,18,0xffd166).setStrokeStyle(5,0xfff6c9); this.tweens.add({targets:ring,x:Phaser.Math.Clamp(tx,220,580),y:Phaser.Math.Clamp(ty,170,430),scale:1.25,duration:Phaser.Math.Clamp(420+power,500,800),ease:'Cubic.easeOut',onComplete:()=>{const b=this.bottles.find(b=>!b.hit&&Phaser.Math.Distance.Between(ring.x,ring.y,b.x,b.y-40)<52); if(b){b.hit=true;this.score+=100;ui.score.textContent=this.score;this.add.text(b.x,b.y-120,'NICE!',{fontFamily:'Arial Black',fontSize:20,color:'#ffd166'}).setOrigin(.5);this.tweens.add({targets:b.g,alpha:.35,yoyo:true,repeat:2,duration:120});} ring.destroy(); if(this.shots===0)this.finish();}}); }
  finish(){const won=this.score>=200;if(won){state.tokens++;ui.tokens.textContent=state.tokens;this.add.text(400,120,'★ YOU WIN A TOKEN ★',{fontFamily:'Arial Black',fontSize:24,color:'#ffd166'}).setOrigin(.5);}else this.add.text(400,120,'ONE MORE TRY?',{fontFamily:'Arial Black',fontSize:24,color:'#ff9fb2'}).setOrigin(.5);state.highScore=Math.max(state.highScore,this.score);localStorage.setItem(saveKey,JSON.stringify(state));}
}
new Phaser.Game({ type: Phaser.AUTO, width:800, height:600, parent:'game', backgroundColor:'#17132b', scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}, scene:[Carnival] });
document.querySelector('#reset').onclick=()=>location.reload();
