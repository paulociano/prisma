// Presentation-only animation. Gameplay state and hitboxes stay in Phaser Arcade.
export type BossPose={x:number;y:number;scaleX:number;scaleY:number;angle:number};
export type BossFrame={sheet:'boss_idle'|'boss_attack';index:number};
export const neutralBossPose=():BossPose=>({x:0,y:0,scaleX:1,scaleY:1,angle:0});
const active=(phase:string)=>['strike','venting','pulse','wave','reflect'].includes(phase);
const exposed=(phase:string)=>phase==='exposed'||phase==='open';
export function bossFrame(phase:string,age:number,time:number,reduced:boolean):BossFrame{
 const t=Math.max(0,age);
 if(phase==='warning')return {sheet:'boss_attack',index:reduced?1:Math.min(1,Math.floor(t*7))};
 if(active(phase))return {sheet:'boss_attack',index:reduced?3:2+Math.min(1,Math.floor(t*12))};
 if(phase==='recovery')return {sheet:'boss_attack',index:reduced?4:3+Math.min(1,Math.floor(t*7))};
 if(exposed(phase))return {sheet:'boss_attack',index:reduced?5:4+Math.floor(t*3)%2};
 return {sheet:'boss_idle',index:reduced?0:Math.floor(Math.max(0,time)*5)%4};
}
export function bossPose(world:number,phase:string,age:number,time:number,reduced:boolean):BossPose{
 if(reduced||phase==='restored')return neutralBossPose();
 const floating=world===14||world===8||world===12,swim=world===11;
 const t=Math.max(0,age),wave=Math.sin(time*(swim?3.1:2.3));
 const charge=phase==='warning'?Math.min(1,t/.45):0;
 const impact=active(phase)?Math.exp(-t*5):0;
 const open=exposed(phase)?Math.min(1,t/.25):0;
 return {x:wave*(floating?6:swim?4:1)-impact*7,y:wave*(floating?7:swim?3:1)-charge*5+impact*3,
 scaleX:1+.018*wave+.045*charge+.035*impact-.025*open,scaleY:1-.016*wave-.045*charge-.025*impact+.025*open,
 angle:wave*(floating?2.4:swim?1.6:.8)-charge*1.5+impact*2};
}
export function easeBossPose(from:BossPose,to:BossPose,dt:number):BossPose{
 const k=1-Math.exp(-Math.max(0,Math.min(.1,dt))*14);
 return {x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k,scaleX:from.scaleX+(to.scaleX-from.scaleX)*k,scaleY:from.scaleY+(to.scaleY-from.scaleY)*k,angle:from.angle+(to.angle-from.angle)*k};
}
// Perspective-projected energy motes; not a replacement for the approved boss art.
export type OrbitMote={x:number;y:number;depth:number;radius:number};
export function bossOrbit(time:number,phase:string,count:number):OrbitMote[]{
 const out:OrbitMote[]=[];const radius=phase==='warning'?118:exposed(phase)?150:135;
 for(let i=0;i<count;i++){
  const a=time*.76+i*Math.PI*2/count, z=Math.sin(a)*.72, perspective=1/(1-z*.28);
  out.push({x:Math.cos(a)*radius*perspective,y:(Math.sin(a)*42+Math.sin(a*2)*9)*perspective,depth:z,radius:3.5*perspective});
 }
 return out.sort((a,b)=>a.depth-b.depth);
}
