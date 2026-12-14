import {CircleGesture,OpenHandsBurst,ActiveCircleHand,FingerDial} from './motion-engine.mjs?v=1.2.0';
import {interaction} from './interaction.mjs?v=1.2.0';
import {HandTracker,coverPoint} from './gestures.mjs?v=1.2.0';
const $=s=>document.querySelector(s),colors=['#f2d29c','#a8dcd3','#d2b8ed','#f0adb5'];
export function createMotion({canvas:stage,onSpin,onBurst,onSay,onChime,isBlocked}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sensitivity='easy';try{sensitivity=localStorage.getItem('christmas-circle-sensitivity')||'easy'}catch{}
  const circle=new CircleGesture({sensitivity}),mouseCircle=new CircleGesture({sensitivity}),dial=new FingerDial({sensitivity}),burst=new OpenHandsBurst(),tracker=new HandTracker(),handSelector=new ActiveCircleHand();
  const canvas=$('#motion-effects'),ctx=canvas.getContext('2d'),trails=new Map(),sparks=[],rings=[];
  let enabled=true,drawing=false,primary=null,statusUntil=0,lastSpinTone=0,cameraActive=false,lastHandAt=0,hoverAt=0,primaryMovedAt=0;
  function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);circle.reset();dial.reset();mouseCircle.reset()}resize();window.addEventListener('resize',resize);
  function trail(id,p,now){if(!enabled)return;const points=trails.get(id)||[];const last=points.at(-1);if(!last||Math.hypot(p.x-last.x,p.y-last.y)>2)points.push({...p,t:now});trails.set(id,points.slice(-48))}
  function status(text,progress=0){if($('#circle-feedback').textContent!==text)$('#circle-feedback').textContent=text;$('#circle-progress').style.width=Math.round(progress*100)+'%'}
  function rotate(event,now){onSpin(event);if(event.source==='dial'){status('手腕輕轉，星光跟著轉。',1);statusUntil=now+900;return}status(event.direction>0?'順時針魔法 · 跟著你的手轉':'逆時針魔法 · 換個方向也可以',1);statusUntil=now+2200;if(now-lastSpinTone>1300){onChime(event.direction>0?740:622,.55);onSay(event.direction>0?'順時針畫圈，聖誕樹跟著你轉。':'逆時針畫圈，讓星光換個方向旅行。',true);lastSpinTone=now}}
  function sparkleBurst(p={x:innerWidth*.53,y:innerHeight*.35},now=performance.now()){
    if(isBlocked())return;onBurst();rings.push({x:p.x,y:p.y,age:0});if(!reduced)for(let i=0;i<90;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*220;sparks.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-50,age:0,max:.7+Math.random()*1.2,color:colors[i%4]})}if(sparks.length>240)sparks.splice(0,sparks.length-240);status('接住一點星光，再把驚喜打開。',1);statusUntil=now+2400;onSay('雙手打開，送你一場小小的聖誕煙火。',true);onChime(1046,1.2)
  }
  $('#circle-sensitivity').value=circle.sensitivity;
  $('#circle-sensitivity').onchange=()=>{const value=$('#circle-sensitivity').value;circle.configure(value);mouseCircle.configure(value);dial.configure(value);try{localStorage.setItem('christmas-circle-sensitivity',circle.sensitivity)}catch{}onSay('旋轉靈敏度已調整，食指豎起，輕轉手腕試試。',true)};
  $('#advanced-spread').checked=interaction.advancedSpread;$('#advanced-spread').onchange=()=>{interaction.advancedSpread=$('#advanced-spread').checked;try{localStorage.setItem('christmas-advanced-spread',String(interaction.advancedSpread))}catch{}onSay(interaction.advancedSpread?'已開啟進階雙手星河手勢。':'已改回輕鬆操作，另一隻手入鏡不會把樹散開。',true)};
  $('#spin-clockwise').onclick=()=>{circle.reset();rotate({delta:Math.PI*2,velocity:3,direction:1},performance.now())};
  $('#spin-counter').onclick=()=>{circle.reset();rotate({delta:-Math.PI*2,velocity:-3,direction:-1},performance.now())};
  $('#motion-fireworks').onclick=()=>sparkleBurst();
  $('#trail-toggle').onclick=()=>{enabled=!enabled;$('#trail-toggle').setAttribute('aria-pressed',enabled);$('#trail-toggle').textContent=enabled?'指尖星光：開':'指尖星光：關';if(!enabled)trails.clear();onSay(enabled?'指尖星光已開啟，慢慢寫出你的聖誕魔法。':'已關閉星光軌跡，畫圈與煙火仍可使用。',true)};
  function normalized(p){const side=Math.min(innerWidth,innerHeight);return {x:p.x/side,y:p.y/side}}
  function down(e){if(!e.shiftKey||e.button!==0||isBlocked())return;drawing=true;mouseCircle.reset();stage.setPointerCapture(e.pointerId);status('按住 Shift，輕輕繞個小圈就可以。');e.preventDefault()}
  function move(e){if(isBlocked())return;const now=performance.now(),p={x:e.clientX,y:e.clientY};hoverAt=now;if(!cameraActive)trail(100,p,now);if(!drawing)return;const result=mouseCircle.push(normalized(p),now);if(result)rotate(result,now);else status('正在讀取你的圓圈……',mouseCircle.progress)}
  function up(){drawing=false;mouseCircle.reset()}
  stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  return {
    onMode(state){cameraActive=state==='active';document.body.classList.toggle('camera-on',cameraActive);if(state!=='active'){circle.reset();dial.reset();burst.reset();tracker.reset();handSelector.reset();primary=null;trails.clear();status('食指豎起，手腕輕轉，聖誕樹就會跟著轉。')}},
    onHands(raw,now){if(isBlocked()){circle.reset();dial.reset();burst.reset();return}const hands=tracker.update(raw,now);if(!hands.length){if(now-lastHandAt>circle.profile.gap){circle.reset();dial.reset();primary=null}burst.update([],now);return}lastHandAt=now;const video=$('#video');
      for(const h of hands){const p=coverPoint(h.index,video.videoWidth||640,video.videoHeight||480,innerWidth,innerHeight);trail(h.id,p,now)}
      if(burst.update(hands,now)){const p={x:(hands[0].x+hands[1].x)/2,y:(hands[0].y+hands[1].y)/2};sparkleBurst(coverPoint(p,video.videoWidth||640,video.videoHeight||480,innerWidth,innerHeight),now)}
      const h=handSelector.update(hands,now);if(!h){circle.reset();dial.reset();primary=null;return}
      if(primary!==h.id){circle.reset();dial.reset();primary=h.id}const wristEvent=dial.update(h,now);if(h.pointing){circle.reset();if(wristEvent)rotate(wristEvent,now);else if(now>statusUntil)status('食指豎起，手腕輕轉就能帶動樹。');return}const p=coverPoint(h.index,video.videoWidth||640,video.videoHeight||480,innerWidth,innerHeight),event=circle.push(normalized(p),now);
      if(event)rotate(event,now);else if(now>statusUntil)status(circle.progress>.12?'感應到了，再輕輕繞一下。':'手指小幅繞動，順逆方向都可以。',circle.progress)
    },
    update(now,dt){ctx.clearRect(0,0,innerWidth,innerHeight);if(isBlocked()){trails.clear();sparks.length=0;rings.length=0;circle.reset();dial.reset();burst.reset();return}for(const [id,points]of trails){const live=points.filter(p=>now-p.t<(reduced?220:850));if(!live.length){trails.delete(id);continue}trails.set(id,live);const color=colors[id%4];ctx.strokeStyle=color;ctx.lineCap='round';for(let i=1;i<live.length;i++){const a=live[i-1],b=live[i];ctx.globalAlpha=Math.max(0,1-(now-b.t)/850)*.7;ctx.lineWidth=1+i/live.length*1.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}const last=live.at(-1);ctx.globalAlpha=Math.max(0,1-(now-last.t)/400);ctx.fillStyle=color;ctx.shadowBlur=reduced?0:13;ctx.shadowColor=color;ctx.font='20px serif';ctx.textAlign='center';ctx.fillText('✦',last.x,last.y+6);ctx.shadowBlur=0}
      ctx.globalAlpha=1;for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.age+=dt;if(p.age>p.max){sparks.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=75*dt;ctx.globalAlpha=(1-p.age/p.max)*.85;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,1.5,0,7);ctx.fill()}for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.age+=dt;if(r.age>1.3){rings.splice(i,1);continue}ctx.globalAlpha=(1-r.age/1.3)*.6;ctx.strokeStyle='#efd6a0';ctx.lineWidth=1;ctx.beginPath();ctx.arc(r.x,r.y,reduced?45:20+r.age*160,0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1;
      if(now>statusUntil&&now-lastHandAt>400&&cameraActive)status('食指豎起，輕轉手腕就好。');
    },
    pause(){circle.reset();dial.reset();mouseCircle.reset();burst.reset();trails.clear();handSelector.reset();drawing=false;primary=null},
    dispose(){window.removeEventListener('resize',resize);stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerup',up);stage.removeEventListener('pointercancel',up)}
  }
}
