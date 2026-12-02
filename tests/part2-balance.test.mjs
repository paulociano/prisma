import test from 'node:test';
import assert from 'node:assert/strict';
import {routeBalance,canWarn,RECOVERY_GRACE,checkpointHealth,nearestObjective,objectiveDirection,exposedCore} from '../.debug/part2Balance.mjs';
test('early routes have fewer attacks, slower projectiles and full warning time',()=>{
 const a=routeBalance(1),b=routeBalance(2),c=routeBalance(3);
 assert.ok(a.maxThreats<b.maxThreats);assert.ok(a.speedFactor<b.speedFactor&&b.speedFactor<c.speedFactor);
 assert.equal(canWarn(.64,0,a),false);assert.equal(canWarn(.7,1,a),false);assert.equal(canWarn(.7,0,a),true);
 assert.equal(canWarn(.7,2,c),false);
 assert.equal(checkpointHealth(2,4,a),3);assert.equal(checkpointHealth(4,4,c),4);
});
test('guidance chooses nearby mandatory goals and distinguishes exposed cores',()=>{
 assert.deepEqual(nearestObjective(250,[{x:100,kind:'creature'},{x:300,kind:'crystal'}]),{x:300,kind:'crystal'});
 assert.equal(nearestObjective(0,[]),undefined);
 assert.equal(objectiveDirection(250,100),'←');assert.equal(objectiveDirection(250,500),'→');assert.equal(objectiveDirection(250,300),'↑');
 assert.equal(exposedCore('open'),true);assert.equal(exposedCore('exposed'),true);assert.equal(exposedCore('warning'),false);
});

test('flight and swim have one ranged threat slot and a readable warning without changing recovery HP',()=>{
 for(const stage of [1,2,3]){
  const base=routeBalance(stage);
  for(const mode of ['flight','swim']){
   const b=routeBalance(stage,mode);
   assert.equal(b.maxThreats,1);assert.ok(b.speedFactor<=base.speedFactor&&b.speedFactor<=.86);
   assert.ok(b.warningMin>=.7&&b.warningMin>=base.warningMin);
   assert.equal(b.healCheckpoint,base.healCheckpoint);
   assert.equal(canWarn(b.warningMin,0,b),true);
   assert.equal(canWarn(b.warningMin,1,b),false);
   assert.equal(canWarn(b.warningMin-.01,0,b),false);
  }
  for(const mode of ['free','mechanism','rescue'])assert.deepEqual(routeBalance(stage,mode),base);
 }
});
test('checkpoint grace suppresses new ranged warnings, then restores the regular budget',()=>{
 const b=routeBalance(3,'flight');
 assert.equal(RECOVERY_GRACE,.8);
 for(const grace of [RECOVERY_GRACE,.01])assert.equal(canWarn(2,0,b,grace),false);
 assert.equal(canWarn(2,0,b,0),true);
 assert.equal(canWarn(2,1,b,0),false);
});
