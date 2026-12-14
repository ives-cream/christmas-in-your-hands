const TAU=Math.PI*2;
export const circleProfiles={
  easy:{minRadius:.010,minPoints:6,minDuration:160,minAngle:Math.PI*.72,maxError:.32,consistency:.76,pointStep:.0006,gap:500},
  balanced:{minRadius:.018,minPoints:7,minDuration:240,minAngle:Math.PI*1.15,maxError:.26,consistency:.80,pointStep:.001,gap:450},
  precise:{minRadius:.045,minPoints:10,minDuration:550,minAngle:TAU*.85,maxError:.20,consistency:.83,pointStep:.003,gap:350}
};
export class ActiveCircleHand{
  constructor(){this.reset()}
  reset(){this.id=null;this.lastMoved=0;this.previous=new Map()}
  update(hands,now){const eligible=hands.filter(h=>!h.pinch&&!h.fist&&!h.victory),pointing=eligible.filter(h=>h.pointing);const candidates=(pointing.length?pointing:eligible).map(h=>{const old=this.previous.get(h.id);return {hand:h,movement:old?Math.hypot(h.index.x-old.x,h.index.y-old.y):0}});
    for(const h of hands)this.previous.set(h.id,{...h.index});for(const id of this.previous.keys())if(!hands.some(h=>h.id===id))this.previous.delete(id);
    if(!candidates.length){this.id=null;return null}candidates.sort((a,b)=>b.movement-a.movement);let chosen=candidates.find(c=>c.hand.id===this.id)||candidates[0];if(chosen.movement>.0012)this.lastMoved=now;
    if(candidates[0].hand.id!==chosen.hand.id&&candidates[0].movement>.0035&&chosen.movement<.0012&&now-this.lastMoved>200)chosen=candidates[0];
    if(this.id!==chosen.hand.id)this.lastMoved=now;this.id=chosen.hand.id;return chosen.hand
  }
}
export class CircleGesture{
  constructor({sensitivity='easy'}={}){this.configure(sensitivity)}
  configure(value){this.sensitivity=circleProfiles[value]?value:'easy';this.profile=circleProfiles[this.sensitivity];this.reset()}
  reset(){this.points=[];this.lock=null;this.last=null;this.progress=0}
  push(point,now){if(!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;const cfg=this.profile;
    if(this.last&&(now-this.last.t>cfg.gap||Math.hypot(point.x-this.last.x,point.y-this.last.y)>.45))this.reset();
    const previous=this.last;this.last={...point,t:now};
    if(this.lock&&previous){const dx=point.x-this.lock.x,dy=point.y-this.lock.y,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),old=Math.atan2(previous.y-this.lock.y,previous.x-this.lock.x),delta=Math.atan2(Math.sin(a-old),Math.cos(a-old));if(Math.abs(r-this.lock.r)<this.lock.r*.45&&Math.abs(delta)<1.3&&now-previous.t>0){const velocity=delta/((now-previous.t)/1000);if(Math.abs(velocity)>.1)return {delta,velocity:Math.max(-7,Math.min(7,velocity)),direction:Math.sign(delta),progress:1,center:{x:this.lock.x,y:this.lock.y},radius:this.lock.r}}this.lock=null;this.points=[]}
    if(previous&&Math.hypot(point.x-previous.x,point.y-previous.y)<cfg.pointStep)return null;
    this.points.push({...point,t:now});this.points=this.points.filter(p=>now-p.t<2200).slice(-60);const pts=this.points;
    if(pts.length<cfg.minPoints||now-pts[0].t<cfg.minDuration){this.progress=0;return null}
    const n=pts.length,mx=pts.reduce((a,p)=>a+p.x,0)/n,my=pts.reduce((a,p)=>a+p.y,0)/n;
    const scale=Math.max(...pts.map(p=>Math.abs(p.x-mx)),...pts.map(p=>Math.abs(p.y-my)));
    if(scale<cfg.minRadius*.6){this.progress=0;return null}let xx=0,xy=0,yy=0,xz=0,yz=0;
    for(const p of pts){const x=(p.x-mx)/scale,y=(p.y-my)/scale,z=x*x+y*y;xx+=x*x;xy+=x*y;yy+=y*y;xz+=x*z;yz+=y*z}
    const det=xx*yy-xy*xy;if(det<1e-6){this.progress=0;return null}const cx=mx+scale*(xz*yy-yz*xy)/(2*det),cy=my+scale*(yz*xx-xz*xy)/(2*det),rs=pts.map(p=>Math.hypot(p.x-cx,p.y-cy)),radius=rs.reduce((a,r)=>a+r,0)/n;
    if(radius<cfg.minRadius||radius>.5){this.progress=0;return null}const error=Math.sqrt(rs.reduce((a,r)=>a+(r-radius)**2,0)/n)/radius;
    if(error>cfg.maxError){this.progress=0;return null}
    let angle=0,total=0;for(let i=1;i<n;i++){const a=pts[i-1],b=pts[i],ax=a.x-cx,ay=a.y-cy,bx=b.x-cx,by=b.y-cy,d=Math.atan2(ax*by-ay*bx,ax*bx+ay*by);if(Math.abs(d)>1.4){this.progress=0;return null}angle+=d;total+=Math.abs(d)}
    if(!total||Math.abs(angle)/total<cfg.consistency){this.progress=0;return null}this.progress=Math.min(1,Math.abs(angle)/cfg.minAngle);
    if(Math.abs(angle)<cfg.minAngle)return null;
    this.lock={x:cx,y:cy,r:radius};this.points=[];
    return {delta:angle,velocity:Math.max(-7,Math.min(7,angle/((now-pts[0].t)/1000))),direction:Math.sign(angle),progress:1,center:{x:cx,y:cy},radius}
  }
}
export class OpenHandsBurst{
  constructor(){this.reset()}
  reset(){this.nearAt=0;this.armedAt=0;this.lastSeen=0;this.coolUntil=0}
  update(hands,now){if(now<this.coolUntil)return false;if(hands.length!==2||!hands.every(h=>h.open&&!h.pinch)){if(now-this.lastSeen>450){this.nearAt=0;this.armedAt=0}return false}this.lastSeen=now;const d=Math.hypot(hands[0].x-hands[1].x,hands[0].y-hands[1].y);if(d<.19){this.nearAt||=now;this.armedAt=now}else this.nearAt=0;
    if(this.armedAt&&now-this.armedAt>1800)this.armedAt=0;
    if(this.armedAt&&d>.32){this.coolUntil=now+1200;this.armedAt=0;this.nearAt=0;return true}return false
  }
}
export function coastSpin(velocity,dt){return velocity*Math.exp(-3*Math.max(0,dt))}

// Relative finger orientation follows a wrist turn immediately, without a circle fit.
export class FingerDial {
  constructor({sensitivity='easy'}={}){this.configure(sensitivity)}
  configure(value){this.sensitivity=circleProfiles[value]?value:'easy';this.threshold={easy:.035,balanced:.06,precise:.10}[this.sensitivity];this.gain={easy:5,balanced:4,precise:3}[this.sensitivity];this.reset()}
  reset(){this.id=null;this.anchor=null;this.last=null;this.at=0;this.anchorAt=0}
  update(hand,now){
    if(!hand?.pointing||hand.pinch||hand.fist||hand.victory||!Number.isFinite(hand.dialAngle)){this.reset();return null}
    const angle=hand.dialAngle,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
    if(this.id!==hand.id||this.anchor===null||now-this.at>350||now<=this.at||Math.abs(wrap(angle-this.last))>.65){this.id=hand.id;this.anchor=this.last=angle;this.at=this.anchorAt=now;return null}
    this.last=angle;this.at=now;const turn=wrap(angle-this.anchor);
    if(Math.abs(turn)<this.threshold)return null;
    const delta=turn*this.gain,seconds=Math.max(.05,(now-this.anchorAt)/1000);this.anchor=angle;this.anchorAt=now;
    return {delta,velocity:Math.max(-7,Math.min(7,delta/seconds)),direction:Math.sign(delta),progress:1,source:'dial'}
  }
}
