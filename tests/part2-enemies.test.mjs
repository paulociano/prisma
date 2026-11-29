import test from 'node:test';
import assert from 'node:assert/strict';
import {enemyProfile,enemyCycle,canRestoreEnemy,inRange} from '../.debug/part2Enemies.mjs';
test('four distinct attacks, other creatures do not spawn projectiles',()=>{
 assert.deepEqual([enemyProfile(8,true).attack,enemyProfile(9,true).attack,enemyProfile(10,false).attack,enemyProfile(11,true).attack],['gust','ember','root','current']);
 assert.equal(enemyProfile(8,false).attack,'none');
 for(const [w,air] of [[8,true],[9,true],[10,false],[11,true]]){
  const p=enemyProfile(w,air),start=p.period-p.warning-p.active-p.recovery;
  assert.equal(enemyCycle(p,start/2,0).phase,'patrol');
  assert.equal(enemyCycle(p,start+p.warning/2,0).phase,'warning');
  assert.equal(enemyCycle(p,start+p.warning+p.active/2,0).phase,'active');
  assert.equal(enemyCycle(p,p.period-p.recovery/2,0).phase,'recovery');
  assert.equal(enemyCycle(p,p.period+.01,0).cycle,1);
 }
});
test('restoration respects each defensive pattern',()=>{
 assert.equal(canRestoreEnemy(8,false,'shot','patrol',.9,0,20,1),false);
 assert.equal(canRestoreEnemy(8,false,'pound','patrol',0,0,20,1),true);
 assert.equal(canRestoreEnemy(9,true,'staff','warning',.9,0,20,1),false);
 assert.equal(canRestoreEnemy(9,true,'shot','recovery',0,0,20,1),true);
 assert.equal(canRestoreEnemy(9,false,'staff','patrol',.2,0,20,1),false);
 assert.equal(canRestoreEnemy(10,false,'staff','recovery',0,0,20,1),true);
 assert.equal(canRestoreEnemy(10,true,'shot','patrol',0,0,20,1),true);
 assert.equal(canRestoreEnemy(11,false,'shot','patrol',0,40,20,1),false);
 assert.equal(canRestoreEnemy(11,false,'shot','patrol',0,0,20,1),true);
 assert.equal(inRange(0,0,200,50,250),true);assert.equal(inRange(0,0,200,200,250),false);
});
