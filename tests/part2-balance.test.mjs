import test from 'node:test';
import assert from 'node:assert/strict';
import {routeBalance,canWarn,checkpointHealth,nearestObjective,objectiveDirection,exposedCore} from '../.debug/part2Balance.mjs';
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
