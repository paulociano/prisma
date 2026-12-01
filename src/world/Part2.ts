import {EXPLORATION_BRANCHES} from '../levels/part2Exploration';
// Chapter II progress is separate from the original 28-stage save.
export const PART2_KEY='prisma-part2-v1';
export const REGIONS=[
 {id:8,name:'Geleiras de Opala',insignia:'Transformação',color:0x9ed9ed,theme:'Aceitar a mudança'},
 {id:9,name:'Forjas de Âmbar',insignia:'Equilíbrio',color:0xe5a454,theme:'Força sem exaustão'},
 {id:10,name:'Bosque de Ametista',insignia:'Autenticidade',color:0xb68ce0,theme:'Liberdade de ser visto'},
 {id:11,name:'Arquipélago de Jade',insignia:'Liberdade',color:0x71cba5,theme:'Seguir em frente'},
 {id:12,name:'Labirinto de Mercúrio',insignia:'Singularidade',color:0xbecddd,theme:'Existir sem comparação'},
 {id:13,name:'Deserto de Obsidiana',insignia:'Coragem',color:0x9f8ab8,theme:'Enfrentar o desconhecido'},
 {id:14,name:'Nexus Prismático',insignia:'Harmonia',color:0xe0b7f4,theme:'Coexistência sem uniformidade'},
] as const;
export interface Part2Progress { pilotCleared:boolean; completedWorlds:number[]; opalPreviewCleared:number[]; amberPreviewCleared:number[]; grovePreviewCleared:number[]; jadePreviewCleared:number[]; mercuryPreviewCleared:number[]; explorationFragments:string[]; opalShards?:string[]; obsidianCleared?:number[]; nexusCleared?:number[] }
export function normalizePart2(raw:unknown):Part2Progress {
 const value=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw as Record<string,unknown>:{};
 const ids=Array.isArray(value.completedWorlds)?value.completedWorlds:[];
 // Accept only a contiguous sequence of actual world completions.
 const completedWorlds:number[]=[];
 for(const r of REGIONS){if(!ids.includes(r.id))break;completedWorlds.push(r.id);}
 const stages=Array.isArray(value.opalPreviewCleared)?value.opalPreviewCleared:[];
 const opalPreviewCleared:number[]=[];
 for(let n=1;n<=4;n++){if(!stages.includes(n))break;opalPreviewCleared.push(n);}
 const amber=Array.isArray(value.amberPreviewCleared)?value.amberPreviewCleared:[];
 const amberPreviewCleared:number[]=[];
 if(completedWorlds.includes(8))for(let n=1;n<=4;n++){if(!amber.includes(n))break;amberPreviewCleared.push(n);}
 const grove=Array.isArray(value.grovePreviewCleared)?value.grovePreviewCleared:[];
 const grovePreviewCleared:number[]=[];
 if(completedWorlds.includes(9))for(let n=1;n<=4;n++){if(!grove.includes(n))break;grovePreviewCleared.push(n);}
 const jade=Array.isArray(value.jadePreviewCleared)?value.jadePreviewCleared:[];
 const jadePreviewCleared:number[]=[];
 if(completedWorlds.includes(10))for(let n=1;n<=4;n++){if(!jade.includes(n))break;jadePreviewCleared.push(n);}
 const mercury=Array.isArray(value.mercuryPreviewCleared)?value.mercuryPreviewCleared:[];
 const mercuryPreviewCleared:number[]=[];
 if(completedWorlds.includes(11))for(let n=1;n<=4;n++){if(!mercury.includes(n))break;mercuryPreviewCleared.push(n);}
 const ordered=(raw:unknown,unlocked:boolean)=>{const a:number[]=[];if(unlocked&&Array.isArray(raw))for(let n=1;n<=4;n++){if(!raw.includes(n))break;a.push(n);}return a;};
 const obsidianCleared=ordered(value.obsidianCleared,completedWorlds.includes(12));
 const nexusCleared=ordered(value.nexusCleared,completedWorlds.includes(13));
 const rawFragments=Array.isArray(value.explorationFragments)?value.explorationFragments:[];
 const cleared=[opalPreviewCleared,amberPreviewCleared,grovePreviewCleared,jadePreviewCleared];
 const explorationFragments=EXPLORATION_BRANCHES.filter(b=>rawFragments.includes(b.id)&&cleared[b.world-8].includes(b.stage)).map(b=>b.id);
 return {pilotCleared:value.pilotCleared===true,completedWorlds,opalPreviewCleared,amberPreviewCleared,grovePreviewCleared,jadePreviewCleared,mercuryPreviewCleared,obsidianCleared,nexusCleared,explorationFragments,opalShards:[...new Set((Array.isArray(value.opalShards)?value.opalShards:[]).filter((id):id is string=>typeof id==='string'&&/^(?:opal|w(?:9|1[0-4]))-[1-3]-shard-[1-3]$/.test(id)))]};
}
export function part2Unlocked(save:{finished:boolean}):boolean{return save.finished===true;}
export function loadPart2():Part2Progress{
 try{return normalizePart2(JSON.parse(localStorage.getItem(PART2_KEY)??'null'));}
 catch{return normalizePart2(null);}
}
export function writePart2(progress:Part2Progress):boolean{
 try{localStorage.setItem(PART2_KEY,JSON.stringify(normalizePart2(progress)));return true;}
 catch{return false;}
}
export function clearPart2():boolean{
 try{localStorage.removeItem(PART2_KEY);return true;}catch{return false;}
}
export function finishPilot(progress:Part2Progress):Part2Progress{return {...normalizePart2(progress),pilotCleared:true};}
export function hasInsignia(progress:Part2Progress,world:number):boolean{return normalizePart2(progress).completedWorlds.includes(world);}
export function grantWorldInsignia(progress:Part2Progress,world:number):Part2Progress{
 const p=normalizePart2(progress);
 if(world===8+p.completedWorlds.length&&world<=14)p.completedWorlds.push(world);
 return p;
}

/** Preview progress never counts as a world restored or a collectible awarded. */
export function opalPreviewUnlocked(p:Part2Progress,stage:number):boolean{
 return Number.isInteger(stage)&&stage>=1&&stage<=4&&(stage===1||normalizePart2(p).opalPreviewCleared.includes(stage-1));
}
export function finishOpalPreview(p:Part2Progress,stage:number):Part2Progress{
 const next=normalizePart2(p);
 if(opalPreviewUnlocked(next,stage)&&!next.opalPreviewCleared.includes(stage))next.opalPreviewCleared.push(stage);
 if(stage===1&&next.opalPreviewCleared.includes(1))next.pilotCleared=true;
 return next;
}

/** Only the actual restored boss, after the three routes and with the authored finale, earns Opala. */
export function finishOpalWorld(progress:Part2Progress,restored:boolean,finaleReady:boolean):Part2Progress{
 const p=normalizePart2(progress);
 if(!restored||!finaleReady||![1,2,3].every(n=>p.opalPreviewCleared.includes(n)))return p;
 return grantWorldInsignia(finishOpalPreview(p,4),8);
}

/** Opala must be restored before the Amber routes become available. */
export function amberPreviewUnlocked(p:Part2Progress,stage:number):boolean{
 const next=normalizePart2(p);
 return next.completedWorlds.includes(8)&&Number.isInteger(stage)&&stage>=1&&stage<=4&&(stage===1||next.amberPreviewCleared.includes(stage-1));
}
export function finishAmberPreview(p:Part2Progress,stage:number):Part2Progress{
 const next=normalizePart2(p);
 if(amberPreviewUnlocked(next,stage)&&!next.amberPreviewCleared.includes(stage))next.amberPreviewCleared.push(stage);
 return next;
}
export function finishAmberWorld(p:Part2Progress,restored:boolean,finaleReady:boolean):Part2Progress{
 const next=normalizePart2(p);
 if(!restored||!finaleReady||!next.completedWorlds.includes(8)||![1,2,3].every(n=>next.amberPreviewCleared.includes(n)))return next;
 return grantWorldInsignia(finishAmberPreview(next,4),9);
}

/** Ametista follows restoration of Amber; preview completion never grants a collectible. */
export function grovePreviewUnlocked(p:Part2Progress,stage:number):boolean{
 const next=normalizePart2(p);
 return next.completedWorlds.includes(9)&&Number.isInteger(stage)&&stage>=1&&stage<=4&&(stage===1||next.grovePreviewCleared.includes(stage-1));
}
export function finishGrovePreview(p:Part2Progress,stage:number):Part2Progress{
 const next=normalizePart2(p);
 if(grovePreviewUnlocked(next,stage)&&!next.grovePreviewCleared.includes(stage))next.grovePreviewCleared.push(stage);
 return next;
}
export function finishGroveWorld(p:Part2Progress,restored:boolean,finaleReady:boolean):Part2Progress{
 const next=normalizePart2(p);
 if(!restored||!finaleReady||!next.completedWorlds.includes(9)||![1,2,3].every(n=>next.grovePreviewCleared.includes(n)))return next;
 return grantWorldInsignia(finishGrovePreview(next,4),10);
}

/** Jade follows the restoration of Ametista. */
export function jadePreviewUnlocked(p:Part2Progress,stage:number):boolean{
 const next=normalizePart2(p);
 return next.completedWorlds.includes(10)&&Number.isInteger(stage)&&stage>=1&&stage<=4&&(stage===1||next.jadePreviewCleared.includes(stage-1));
}
export function finishJadePreview(p:Part2Progress,stage:number):Part2Progress{
 const next=normalizePart2(p);
 if(jadePreviewUnlocked(next,stage)&&!next.jadePreviewCleared.includes(stage))next.jadePreviewCleared.push(stage);
 return next;
}
export function finishJadeWorld(p:Part2Progress,restored:boolean,finaleReady:boolean):Part2Progress{
 const next=normalizePart2(p);
 if(!restored||!finaleReady||!next.completedWorlds.includes(10)||![1,2,3].every(n=>next.jadePreviewCleared.includes(n)))return next;
 return grantWorldInsignia(finishJadePreview(next,4),11);
}

/** Optional fragments count only when their route has been completed. */
export function recordExplorationFragment(progress:Part2Progress,id:string):Part2Progress{
 const p=normalizePart2(progress);
 return normalizePart2({...p,explorationFragments:[...p.explorationFragments,id]});
}

export function mercuryPreviewUnlocked(p:Part2Progress,stage:number):boolean{
 const next=normalizePart2(p);
 return next.completedWorlds.includes(11)&&Number.isInteger(stage)&&stage>=1&&stage<=4&&(stage===1||next.mercuryPreviewCleared.includes(stage-1));
}
export function finishMercuryPreview(p:Part2Progress,stage:number):Part2Progress{
 const next=normalizePart2(p);
 if(mercuryPreviewUnlocked(next,stage)&&!next.mercuryPreviewCleared.includes(stage))next.mercuryPreviewCleared.push(stage);
 return next;
}
export function finishMercuryWorld(p:Part2Progress,restored:boolean,finaleReady:boolean):Part2Progress{
 const next=normalizePart2(p);
 if(!restored||!finaleReady||!next.completedWorlds.includes(11)||![1,2,3].every(n=>next.mercuryPreviewCleared.includes(n)))return next;
 return grantWorldInsignia(finishMercuryPreview(next,4),12);
}

/** Optional crystals persist immediately, independent of route completion. */
export function recordOpalShard(progress:Part2Progress,id:string):Part2Progress{
 return normalizePart2({...progress,opalShards:[...(progress.opalShards??[]),id]});
}

export function finalStageUnlocked(p:Part2Progress,world:13|14,stage:number):boolean{
 const n=normalizePart2(p),cleared=world===13?n.obsidianCleared:n.nexusCleared;
 return n.completedWorlds.includes(world-1)&&Number.isInteger(stage)&&stage>=1&&stage<=4&&(stage===1||!!cleared?.includes(stage-1));
}
export function finishFinalStage(p:Part2Progress,world:13|14,stage:number):Part2Progress{
 const n=normalizePart2(p);if(stage===4||!finalStageUnlocked(n,world,stage))return n;
 const key=world===13?'obsidianCleared':'nexusCleared';return normalizePart2({...n,[key]:[...(n[key]??[]),stage]});
}
export function finishFinalWorld(p:Part2Progress,world:13|14,restored:boolean,finaleReady:boolean):Part2Progress{
 const n=normalizePart2(p);if(!restored||!finaleReady||!finalStageUnlocked(n,world,4))return n;
 const key=world===13?'obsidianCleared':'nexusCleared';
 return grantWorldInsignia(normalizePart2({...n,[key]:[...(n[key]??[]),4]}),world);
}
export const obsidianUnlocked=(p:Part2Progress,s:number)=>finalStageUnlocked(p,13,s);
export const nexusUnlocked=(p:Part2Progress,s:number)=>finalStageUnlocked(p,14,s);

/** Gameplay completion is transactional: a boss is not a cleared stage without its restored world and finale. */
export function completePart2Stage(p:Part2Progress,world:number,stage:number,restored=false,finaleReady=false):Part2Progress{
 const n=normalizePart2(p);
 if(!Number.isInteger(world)||world<8||world>14||!Number.isInteger(stage)||stage<1||stage>4)return n;
 if(world===13||world===14)return stage===4?finishFinalWorld(n,world,restored,finaleReady):finishFinalStage(n,world,stage);
 const routes=[finishOpalPreview,finishAmberPreview,finishGrovePreview,finishJadePreview,finishMercuryPreview];
 const bosses=[finishOpalWorld,finishAmberWorld,finishGroveWorld,finishJadeWorld,finishMercuryWorld];
 return stage===4?bosses[world-8](n,restored,finaleReady):routes[world-8](n,stage);
}
export function part2CompletionRecorded(p:Part2Progress,world:number,stage:number):boolean{
 const n=normalizePart2(p);
 const stages=[n.opalPreviewCleared,n.amberPreviewCleared,n.grovePreviewCleared,n.jadePreviewCleared,n.mercuryPreviewCleared,n.obsidianCleared,n.nexusCleared][world-8];
 return !!stages?.includes(stage)&&(stage!==4||hasInsignia(n,world));
}
