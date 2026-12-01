import {OPAL_STAGES,cavePortalDestination} from './opal';
import {galleryLinks,galleryLinkDestination} from './opalSwitchback';
import {AMBER_STAGES} from './amber';
import {GROVE_STAGES} from './grove';
import {JADE_STAGES} from './jade';
import {MERCURY_STAGES} from './mercury';
import {hasFooting,overlaps,safeAnchor} from './part2Geometry';
import {OBSIDIAN_STAGES,NEXUS_STAGES} from './finalWorlds';
import {withMiddleJourney} from './middleJourney';
const packs=[OPAL_STAGES,AMBER_STAGES.map(s=>withMiddleJourney(9,{...s,winds:[]})),GROVE_STAGES.map(s=>withMiddleJourney(10,{...s,winds:[]})),JADE_STAGES.map(s=>withMiddleJourney(11,{...s,winds:[]})),MERCURY_STAGES.map(s=>withMiddleJourney(12,{...s,winds:[]})),OBSIDIAN_STAGES,NEXUS_STAGES];
export function auditPart2(){
 return packs.flatMap((pack,w)=>pack.map(stage=>{
  const issues:string[]=[];const slabs=stage.slabs;
  for(const [name,x] of [['spawn',150],['checkpoint',stage.checkpoint],['exit',stage.exit]] as const){
   if(!safeAnchor(slabs,x,640))issues.push(name+': no safe support or headroom');
  }
  for(const f of stage.foes){
   if(f.air){if(slabs.some(b=>overlaps(b,{x:f.x-24,y:f.y-24,w:48,h:48})))issues.push('air creature intersects terrain '+f.x+','+f.y);}
   else if(!hasFooting(slabs,{x:f.x,y:f.y,halfWidth:f.range+20,height:60}))issues.push('ground patrol intersects terrain or lacks full support '+f.x+','+f.y);
  }
  const relays='relays' in stage?stage.relays??[]:[];
  for(const r of relays)if(slabs.some(b=>overlaps(b,{x:r.x-12,y:r.y-12,w:24,h:24})))issues.push('relay intersects terrain '+r.id);
  if('journey' in stage&&stage.journey){for(const act of stage.journey){if(!hasFooting(slabs,{...act.checkpoint,halfWidth:24,height:96}))issues.push('journey checkpoint lacks support '+act.name);if(!hasFooting(slabs,{x:act.relay.x,y:act.relay.y+62,halfWidth:24,height:60}))issues.push('journey crystal lacks support '+act.name);}}
  if('switchback' in stage&&stage.switchback){
   for(const link of galleryLinks(stage.switchback)){
    for(const end of [link.a,link.b])if(!hasFooting(slabs,{...end,halfWidth:24,height:96}))issues.push('gallery portal lacks support '+end.x+','+end.y);
    if(galleryLinkDestination(link,link.a.x,link.a.y,false)!==undefined||galleryLinkDestination(link,link.a.x,link.a.y,true)?.x!==link.b.x||galleryLinkDestination(link,link.b.x,link.b.y,true)?.x!==link.a.x)issues.push('gallery link is not gated/reversible '+link.row);
   }
   for(const c of stage.caves??[]){
    for(const end of [{x:c.surface,y:640},{x:c.returnX,y:1320},{x:c.checkpointX,y:1320}])if(!hasFooting(slabs,{...end,halfWidth:24,height:96}))issues.push('cave anchor lacks support '+end.x+','+end.y);
    if(!cavePortalDestination(c,c.returnX,1320,[]))issues.push('cave emergency exit missing '+c.id);
   }
  }
  for(const s of slabs)if(s.x<0||s.x+s.w>stage.width||s.w<=0||s.h<=0)issues.push('invalid terrain dimensions '+s.x+','+s.y);
  return {world:w+8,stage:stage.id,slabs:slabs.length,foes:stage.foes.length,issues};
 }));
}
