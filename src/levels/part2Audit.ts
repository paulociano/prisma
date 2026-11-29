import {OPAL_STAGES} from './opal';
import {AMBER_STAGES} from './amber';
import {GROVE_STAGES} from './grove';
import {JADE_STAGES} from './jade';
import {MERCURY_STAGES} from './mercury';
import {hasFooting,overlaps,safeAnchor} from './part2Geometry';
const packs=[OPAL_STAGES,AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES];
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
  for(const s of slabs)if(s.x<0||s.x+s.w>stage.width||s.w<=0||s.h<=0)issues.push('invalid terrain dimensions '+s.x+','+s.y);
  return {world:w+8,stage:stage.id,slabs:slabs.length,foes:stage.foes.length,issues};
 }));
}
