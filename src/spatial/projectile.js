import {surfaceSegment} from './footprint.js';
// A real flight segment resolves the nearest solid or magical target. No DOM/render authority.
export const SHOT={speed:14,range:9,radius:.13,cooldown:.45,max:5};
export const shotOrigin=s=>[s.pos[0],s.pos[1]+1,s.pos[2]];
export function shotDirection(aim){const n=Math.hypot(...aim);return n>.001?aim.map(v=>v/n):[0,0,-1];}
export function segmentSphere(a,b,c,r){const d=b.map((v,i)=>v-a[i]),m=a.map((v,i)=>v-c[i]),aa=d.reduce((n,x,i)=>n+x*x,0),bb=m.reduce((n,x,i)=>n+x*d[i],0),cc=m.reduce((n,x)=>n+x*x,0)-r*r;if(cc<=0)return 0;if(aa<1e-10)return null;const disc=bb*bb-aa*cc;if(disc<0)return null;const t=(-bb-Math.sqrt(disc))/aa;return t>=0&&t<=1?t:null;}
export function segmentBox(a,b,p,r=0){return surfaceSegment(a,b,p,r);}
export function firstImpact(a,b,boxes,targets){let best=null;const consider=(t,kind,index)=>{if(t!==null&&(!best||t<best.t-1e-7))best={t,kind,index,pos:a.map((v,i)=>v+(b[i]-v)*t)};};boxes.forEach((p,i)=>consider(segmentBox(a,b,p,SHOT.radius),'terrain',i));targets.forEach(t=>consider(segmentSphere(a,b,t.pos,t.radius+SHOT.radius),t.kind,t.index));return best;}
export function spawnShot(s,aim){if(s.shotCooldown>0||s.shots.length>=SHOT.max)return false;const dir=shotDirection(aim);s.shots.push({pos:shotOrigin(s),dir,remaining:SHOT.range});s.shotCooldown=SHOT.cooldown;return true;}
export function advanceShots(s,dt,boxes,targets,onHit){const survivors=[];for(const q of s.shots){const travel=Math.min(q.remaining,SHOT.speed*dt),end=q.pos.map((v,i)=>v+q.dir[i]*travel),hit=firstImpact(q.pos,end,boxes,targets());if(hit){const restored=onHit(hit);s.impact={pos:hit.pos,kind:restored?'restore':hit.kind,ttl:.22};continue;}q.pos=end;q.remaining-=travel;if(q.remaining>1e-5)survivors.push(q);}s.shots=survivors;}
