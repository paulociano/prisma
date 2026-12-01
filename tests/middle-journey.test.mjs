import test from 'node:test';
import assert from 'node:assert/strict';
import {withMiddleJourney} from '../.debug/middleJourney.mjs';
import {AMBER_STAGES} from '../.debug/amber.mjs';
import {GROVE_STAGES} from '../.debug/grove.mjs';
import {JADE_STAGES} from '../.debug/jade.mjs';
import {MERCURY_STAGES} from '../.debug/mercury.mjs';
import {hasFooting} from '../.debug/part2Geometry.mjs';
import {activateJourney,journeyComplete,nextAct} from '../.debug/opalJourney.mjs';
test('all twelve intermediate routes have sequential, reachable objectives and preserve biome geometry',()=>{
 for(const [i,pack] of [AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES].entries()){
  for(const raw of pack){
   const base={...raw,winds:[]},s=withMiddleJourney(i+9,base);
   if(raw.boss){assert.equal(s,base);continue;}
   assert.equal(s.slabs,base.slabs);assert.equal(s.foes,base.foes);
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
