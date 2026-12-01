// Pure presentation geometry; no damage, physics or phase transitions here.
export type DangerBounds={x:number;y:number;w:number;h:number};
export type EnergyStrand={points:{x:number;y:number}[];alpha:number};
export type FxQuality='low'|'medium'|'high';
export const effectBudget=(quality:FxQuality,reduced:boolean)=>reduced?0:quality==='high'?5:quality==='medium'?3:1;
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function dangerStrands(z:DangerBounds,time:number,world:number,quality:FxQuality,reduced:boolean):EnergyStrand[]{
 if(z.w<=0||z.h<=0||![z.x,z.y,z.w,z.h,time].every(Number.isFinite))return [];
 const n=effectBudget(quality,reduced),out:EnergyStrand[]=[];
 const horizontal=z.h<=100||z.w>z.h*2;
 const samples=quality==='high'?20:quality==='medium'?14:8;
 for(let i=0;i<n;i++){
  const points=[];const phase=time*(world===9?7:world===11?4:5)+i*1.37;
  for(let j=0;j<=samples;j++){
   const u=j/samples,wave=Math.sin(u*7.5+phase)*.19+Math.sin(u*13-phase*.7)*.08;
   const across=clamp((i+1)/(n+1)+wave*Math.sin(Math.PI*u),.05,.95);
   points.push(horizontal?{x:z.x-z.w/2+u*z.w,y:z.y-z.h/2+across*z.h}:{x:z.x-z.w/2+across*z.w,y:z.y+z.h/2-u*z.h});
  }
  out.push({points,alpha:.5+.35*(i+1)/n});
 }
 return out;
}

// Presentation-only CPU/upload budget. No effect on the Phaser simulation clock.
export function nexusRenderInterval(quality:FxQuality,renderCostMs:number):number{
 const base=quality==='high'?1000/30:1000/24;
 const cost=Number.isFinite(renderCostMs)?Math.max(0,renderCostMs):0;
 return Math.min(100,Math.max(base,cost*2.5));
}
