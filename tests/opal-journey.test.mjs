import test from 'node:test';
import assert from 'node:assert/strict';
import {OPAL_JOURNEY_STAGES,nextAct,activateJourney,journeyComplete} from '../.debug/opalJourney.mjs';
import {OPAL_STAGES} from '../.debug/opal.mjs';
test('active Opala routes have three sequential discoveries and no old gallery grind',()=>{
 assert.deepEqual(OPAL_STAGES.map(s=>s.id),[1,2,3,4]);
 for(const s of OPAL_JOURNEY_STAGES){
  assert.equal(s.journey.length,3);assert.equal(s.switchback,undefined);assert.ok(s.foes.length<=12);
  let lit=[];const acts=s.journey;
  assert.deepEqual(activateJourney(acts,lit,acts[2].relay.id),[]);
  for(const [i,a] of acts.entries()){
   assert.equal(nextAct(acts,lit),a);
   assert.ok(a.relay.x>a.start&&a.relay.x<a.end);
   assert.ok(a.checkpoint.x>=a.start&&a.checkpoint.x<a.end);
   assert.equal(a.relay.requires,i?acts[i-1].relay.id:undefined);
   if(i<2){assert.equal(a.end,acts[i+1].start);assert.ok(a.gate);}
   assert.equal(journeyComplete(acts,lit),false);
   lit=activateJourney(acts,lit,a.relay.id);
   assert.equal(lit.length,i+1);
  }
  assert.equal(journeyComplete(acts,lit),true);
  assert.equal(nextAct(acts,lit),undefined);
 }
});
