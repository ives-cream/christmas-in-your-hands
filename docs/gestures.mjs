export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function handState(l){
  const distance=(a,b)=>Math.hypot(l[a].x-l[b].x,l[a].y-l[b].y);
  const scale=Math.max(.025,distance(0,9));const fingers=[];
  for(const [tip,pip]of[[8,6],[12,10],[16,14],[20,18]])fingers.push(distance(tip,0)>distance(pip,0)*1.16);
  const extended=fingers.filter(Boolean).length,pinch=distance(4,8)/scale<.34&&extended>0;
  const pointing=fingers[0]&&!fingers[1]&&!fingers[2]&&!fingers[3]&&!pinch;
  const dialAngle=Math.atan2(-(l[8].x-l[0].x),-(l[8].y-l[0].y));
  return {pointing,dialAngle,x:1-(l[0].x+l[9].x)/2,y:(l[0].y+l[9].y)/2,pinch,open:extended>=3,fist:extended===0,victory:fingers[0]&&fingers[1]&&!fingers[2]&&!fingers[3]&&!pinch,index:{x:1-l[8].x,y:l[8].y}};
}
export function spreadFromHands(a,b){return clamp((Math.hypot(a.x-b.x,a.y-b.y)-.22)/.44)}
export function insideTarget(p,target,radius){return Math.hypot(p.x-target.x,p.y-target.y)<=radius}
export function safeWish(value){return Array.from(String(value??'').trim()).slice(0,60).join('')}
export function coverPoint(p,vw,vh,width,height){const scale=Math.max(width/vw,height/vh);return {x:p.x*vw*scale-(vw*scale-width)/2,y:p.y*vh*scale-(vh*scale-height)/2}}
export function smileScore(blendshapes){let score=0;for(const face of blendshapes||[]){const cats=face.categories||[];const left=cats.find(c=>c.categoryName==='mouthSmileLeft')?.score||0;const right=cats.find(c=>c.categoryName==='mouthSmileRight')?.score||0;score=Math.max(score,(left+right)/2)}return score}
export class HandTracker{
  constructor(){this.tracks=[];this.next=0}
  update(hands,now){const available=this.tracks.filter(t=>now-t.time<650),pairs=[];for(let i=0;i<hands.length;i++)for(const t of available)pairs.push({i,t,d:Math.hypot(hands[i].x-t.x,hands[i].y-t.y)});pairs.sort((a,b)=>a.d-b.d);const matched=new Map(),used=new Set();for(const p of pairs)if(p.d<.35&&!matched.has(p.i)&&!used.has(p.t.id)){matched.set(p.i,p.t);used.add(p.t.id)}const next=hands.map((h,i)=>{const prior=matched.get(i),id=prior?.id??this.next++;return {...h,id,player:prior?.player??(h.x<.5?0:1),time:now}});this.tracks=[...next,...available.filter(t=>!used.has(t.id)&&!next.some(n=>n.id===t.id))];return next}
  reset(){this.tracks=[]}
}
