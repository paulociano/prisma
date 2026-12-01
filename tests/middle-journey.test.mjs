import test from 'node:test';
import assert from 'node:assert/strict';
import {withMiddleJourney} from '../.debug/middleJourney.mjs';
import {AMBER_STAGES} from '../.debug/amber.mjs';
import {GROVE_STAGES} from '../.debug/grove.mjs';
import {JADE_STAGES} from '../.debug/jade.mjs';
import {MERCURY_STAGES} from '../.debug/mercury.mjs';
import {middleShardAnchors} from '../.debug/part2Collectibles.mjs';
import {hasFooting} from '../.debug/part2Geometry.mjs';
import {activateJourney,journeyComplete,nextAct} from '../.debug/opalJourney.mjs';
test('all twelve intermediate routes have sequential supported objectives and preserve biome contracts',()=>{
 for(const [i,pack] of [AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES].entries()){
  for(const raw of pack){
   const base={...raw,winds:[]},s=withMiddleJourney(i+9,base);
   if(raw.boss){assert.equal(s,base);continue;}
   assert.notEqual(s.slabs,base.slabs);assert.equal(s.foes,base.foes);
   assert.ok(s.slabs.filter(b=>b.h>=80&&b.y!==640).length>=2);
   for(const a of middleShardAnchors(i+9,raw.id))assert.ok(hasFooting(s.slabs,{x:a.x,y:a.y+58,halfWidth:18,height:52}));
   assert.equal(s.journey.length,3);assert.equal(s.relays.length,3);
   let lit=[];
   assert.deepEqual(activateJourney(s.journey,lit,s.relays[2].id),[]);
   for(const a of s.journey){
    assert.equal(nextAct(s.journey,lit),a);
    assert.ok(a.relay.x>a.start&&a.relay.x<a.end);
    assert.ok(hasFooting(s.slabs,{...a.checkpoint,halfWidth:24,height:96}));
    assert.ok(hasFooting(s.slabs,{x:a.relay.x,y:a.relay.y+62,halfWidth:24,height:60}));
    lit=activateJourney(s.journey,lit,a.relay.id);
   }
   assert.equal(journeyComplete(s.journey,lit),true);
  }
 }
});

test('intermediate routes have twelve distinct terrace profiles and elevated mechanism objectives',()=>{
 const profiles=new Set();
 for(const [i,pack] of [AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES].entries())for(const raw of pack.slice(0,3)){
  const s=withMiddleJourney(i+9,{...raw,winds:[]});
  profiles.add(JSON.stringify(s.slabs.filter(b=>b.h>=80&&b.y!==640).map(b=>[b.x,b.y,b.w])));
  if((i===0&&raw.id===1)||(i===3&&raw.id===2))assert.ok(s.journey.every(a=>a.relay.y<500));
 }
 assert.equal(profiles.size,12);
});
