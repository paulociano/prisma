import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORATION_BRANCHES,explorationBranch} from '../.debug/part2Exploration.mjs';
import {OPAL_STAGES} from '../.debug/opal.mjs';
import {AMBER_STAGES} from '../.debug/amber.mjs';
import {GROVE_STAGES} from '../.debug/grove.mjs';
import {JADE_STAGES} from '../.debug/jade.mjs';
import {normalizePart2,recordExplorationFragment,finishOpalPreview} from '../.debug/part2.mjs';
test('each of the twelve exploration stages has an optional branch without intersecting existing terrain',()=>{
 const worlds=[OPAL_STAGES,AMBER_STAGES,GROVE_STAGES,JADE_STAGES];
 assert.equal(EXPLORATION_BRANCHES.length,12);
 assert.equal(new Set(EXPLORATION_BRANCHES.map(b=>b.id)).size,12);
 const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 for(const b of EXPLORATION_BRANCHES){
  const stage=worlds[b.world-8][b.stage-1];
  assert.ok(!stage.boss);
  assert.equal(explorationBranch(b.world,4),undefined);
  for(const s of b.slabs){
   assert.ok(s.x>=0&&s.x+s.w<=stage.width&&s.y>=120&&s.y<640,b.id);
   assert.ok(stage.slabs.every(t=>!overlap(s,t)),b.id);
  }
  assert.ok(Math.abs(b.slabs[0].x-b.slabs[1].x)<=220,b.id);
  assert.ok(Math.abs(b.slabs[0].y-b.slabs[1].y)<=150,b.id);
  assert.ok(b.y>=100&&b.x>=0&&b.x<=stage.width,b.id);
 }
});
test('optional fragments require a completed route and never grant world completion',()=>{
 let p=normalizePart2(null);
 assert.deepEqual(recordExplorationFragment(p,'8-1'),p);
 p=finishOpalPreview(p,1);
 p=recordExplorationFragment(p,'8-1');
 assert.deepEqual(p.explorationFragments,['8-1']);
 assert.deepEqual(recordExplorationFragment(p,'8-1'),p);
 assert.deepEqual(recordExplorationFragment(p,'8-4'),p);
 assert.deepEqual(recordExplorationFragment(p,'11-3'),p);
 assert.deepEqual(p.completedWorlds,[]);
});
