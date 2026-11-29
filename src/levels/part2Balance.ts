// Readability and difficulty progression for regular Chapter II routes.
export type RouteBalance={maxThreats:number;speedFactor:number;warningMin:number;healCheckpoint:number};
export function routeBalance(stage:number):RouteBalance{
 if(stage===1)return {maxThreats:1,speedFactor:.82,warningMin:.65,healCheckpoint:1};
 if(stage===2)return {maxThreats:2,speedFactor:.94,warningMin:.6,healCheckpoint:1};
 return {maxThreats:2,speedFactor:1,warningMin:.55,healCheckpoint:1};
}
export function canWarn(remaining:number,threats:number,balance:RouteBalance):boolean{
 return remaining>=balance.warningMin&&threats<balance.maxThreats;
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
