// Spatial companion: presentation-only, camera-relative placement, no collision or gameplay authority.
export const MODES=['third','first'];
export const validMode=m=>MODES.includes(m);
export const nextMode=m=>m==='third'?'first':'third';
export function cameraBasis(yaw){return {f:[-Math.sin(yaw),-Math.cos(yaw)],r:[Math.cos(yaw),-Math.sin(yaw)]};}
export function directionRow(facing,{f,r}){const a=facing[0]*f[0]+facing[1]*f[1],b=facing[0]*r[0]+facing[1]*r[1];return Math.abs(a)>Math.abs(b)?(a>0?2:0):(b>0?1:3);}
export function companionTarget(pos,basis,mode,time,reduced=false){
 const {f,r}=basis;const forward=mode==='first'?2.45:.75,right=mode==='first'?1.02:1.05,bob=reduced?0:Math.sin(time*3.2)*.10;
 return [pos[0]+f[0]*forward+r[0]*right,pos[1]+(mode==='first'?1.22:1.72)+bob,pos[2]+f[1]*forward+r[1]*right];
}
export function followCompanion(previous,target,dt,snap=false){
 if(!previous||snap||Math.hypot(...target.map((x,i)=>x-previous[i]))>3.8)return [...target];
 const k=1-Math.exp(-Math.max(0,dt)*8);return previous.map((x,i)=>x+(target[i]-x)*k);
}
export function sparkRow(pos,goal,basis){const dx=goal?goal[0]-pos[0]:0,dz=goal?goal[2]-pos[2]:0;return Math.hypot(dx,dz)<.25?0:directionRow([dx,dz],basis);}
