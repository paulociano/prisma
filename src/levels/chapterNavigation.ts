// One navigation model for the two chapters. Keep original save and Chapter II progress independent.
import {REGIONS,hasInsignia,opalPreviewUnlocked,amberPreviewUnlocked,grovePreviewUnlocked,jadePreviewUnlocked,mercuryPreviewUnlocked,obsidianUnlocked,nexusUnlocked,type Part2Progress} from '../world/Part2';
import {OPAL_STAGES} from './opal';
import {AMBER_STAGES} from './amber';
import {GROVE_STAGES} from './grove';
import {JADE_STAGES} from './jade';
import {MERCURY_STAGES} from './mercury';
import {OBSIDIAN_STAGES,NEXUS_STAGES} from './finalWorlds';
export type Chapter=1|2;
export type ChapterStage={index:number;id:string;world:number;stage:number;name:string;boss:boolean};
const packs=[OPAL_STAGES,AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES,OBSIDIAN_STAGES,NEXUS_STAGES];
const rules=[opalPreviewUnlocked,amberPreviewUnlocked,grovePreviewUnlocked,jadePreviewUnlocked,mercuryPreviewUnlocked,obsidianUnlocked,nexusUnlocked];
// Screen-space anchors for the 1280x720 overview (1280x853 art, centered).
// 9–14 calibrated against the supplied gameplay screenshot; 8 is a provisional
// anchor on the visible ice entrance because its landing disc is obscured by UI.
export const PART2_OVERVIEW_PINS:Record<number,{x:number;y:number}>={
 8:{x:170,y:470},9:{x:315,y:352},10:{x:470,y:223},11:{x:631,y:466},
 12:{x:824,y:300},13:{x:947,y:178},14:{x:1115,y:100},
};
export const PART2_WORLDS=REGIONS.map(r=>({...r,map:{...PART2_OVERVIEW_PINS[r.id]}}));
export const PART2_LEVELS:ChapterStage[]=REGIONS.flatMap(r=>Array.from({length:4},(_,i)=>({index:(r.id-1)*4+i,id:r.id+'-'+(i+1),world:r.id,stage:i+1,name:packs[r.id-8]?.[i]?.name??(i===3?'Santuário':'Fase '+(i+1)),boss:i===3})));
export function part2StageOpen(p:Part2Progress,world:number,stage:number):boolean{
 return rules[world-8]?.(p,stage)??false;
}
export function part2StageDone(p:Part2Progress,world:number,stage:number):boolean{
 return [p.opalPreviewCleared,p.amberPreviewCleared,p.grovePreviewCleared,p.jadePreviewCleared,p.mercuryPreviewCleared,p.obsidianCleared,p.nexusCleared][world-8]?.includes(stage)??false;
}
export function part2WorldDone(p:Part2Progress,world:number):boolean{return hasInsignia(p,world);}
