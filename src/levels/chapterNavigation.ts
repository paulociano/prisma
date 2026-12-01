// One navigation model for the two chapters. Keep original save and Chapter II progress independent.
import {REGIONS,hasInsignia,opalPreviewUnlocked,amberPreviewUnlocked,grovePreviewUnlocked,jadePreviewUnlocked,mercuryPreviewUnlocked,obsidianUnlocked,nexusUnlocked,type Part2Progress} from '../world/Part2';
import {OPAL_STAGES} from './opal';
import {AMBER_STAGES} from './amber';
import {GROVE_STAGES} from './grove';
import {JADE_STAGES} from './jade';
import {MERCURY_STAGES} from './mercury';
import {OBSIDIAN_STAGES,NEXUS_STAGES} from './finalWorlds';
import {WORLDS} from './worlds';
export type Chapter=1|2;
export type ChapterStage={index:number;id:string;world:number;stage:number;name:string;boss:boolean};
const packs=[OPAL_STAGES,AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES,OBSIDIAN_STAGES,NEXUS_STAGES];
const rules=[opalPreviewUnlocked,amberPreviewUnlocked,grovePreviewUnlocked,jadePreviewUnlocked,mercuryPreviewUnlocked,obsidianUnlocked,nexusUnlocked];
// The Part II overview follows the seven-region map composition; can be calibrated to the approved art.
export const PART2_WORLDS=REGIONS.map((r,i)=>({...r,map:{...WORLDS[i].map}}));
export const PART2_LEVELS:ChapterStage[]=REGIONS.flatMap(r=>Array.from({length:4},(_,i)=>({index:(r.id-1)*4+i,id:r.id+'-'+(i+1),world:r.id,stage:i+1,name:packs[r.id-8]?.[i]?.name??(i===3?'Santuário':'Fase '+(i+1)),boss:i===3})));
export function part2StageOpen(p:Part2Progress,world:number,stage:number):boolean{
 return rules[world-8]?.(p,stage)??false;
}
export function part2StageDone(p:Part2Progress,world:number,stage:number):boolean{
 return [p.opalPreviewCleared,p.amberPreviewCleared,p.grovePreviewCleared,p.jadePreviewCleared,p.mercuryPreviewCleared,p.obsidianCleared,p.nexusCleared][world-8]?.includes(stage)??false;
}
export function part2WorldDone(p:Part2Progress,world:number):boolean{return hasInsignia(p,world);}
