// Readability and difficulty progression for regular Chapter II routes.
export type RouteBalance={maxThreats:number;speedFactor:number;warningMin:number;healCheckpoint:number};
export type RouteMode='free'|'mechanism'|'rescue'|'flight'|'swim';
export const RECOVERY_GRACE=.8;
export function routeBalance(stage:number,mode?:RouteMode):RouteBalance{
 const base:RouteBalance=stage===1?{maxThreats:1,speedFactor:.82,warningMin:.65,healCheckpoint:1}:
 stage===2?{maxThreats:2,speedFactor:.94,warningMin:.6,healCheckpoint:1}:
 {maxThreats:2,speedFactor:1,warningMin:.55,healCheckpoint:1};
 // Traversal is the challenge here: preserve currents, hazards and enemy
 // defenses, but avoid simultaneous ranged attacks during committed motion.
 if(mode==='flight'||mode==='swim')return {...base,maxThreats:1,speedFactor:Math.min(base.speedFactor,.86),warningMin:Math.max(base.warningMin,.7)};
 return base;
}
export function canWarn(remaining:number,threats:number,balance:RouteBalance,graceRemaining=0):boolean{
 return graceRemaining<=0&&remaining>=balance.warningMin&&threats<balance.maxThreats;
}
export function checkpointHealth(hp:number,maxHp:number,balance:RouteBalance):number{
 return Math.min(maxHp,Math.max(0,hp)+balance.healCheckpoint);
}
export type Objective={x:number;kind:'creature'|'crystal'|'exit'};
/** Choose the nearest mandatory objective, not an optional collectible. */
export function nearestObjective(x:number,objectives:readonly Objective[]):Objective|undefined{
 let best:Objective|undefined;
 for(const o of objectives)if(!best||Math.abs(o.x-x)<Math.abs(best.x-x))best=o;
 return best;
}
export function objectiveDirection(x:number,target:number):'←'|'→'|'↑'{
 return Math.abs(x-target)<65?'↑':target<x?'←':'→';
}
export function exposedCore(phase:string):boolean{return phase==='exposed'||phase==='open';}
