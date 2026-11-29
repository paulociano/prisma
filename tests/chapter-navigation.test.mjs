import test from 'node:test';
import assert from 'node:assert/strict';
import {PART2_WORLDS,PART2_LEVELS,part2StageOpen,part2StageDone,part2WorldDone} from '../.debug/chapterNavigation.mjs';
import {normalizePart2,finishOpalPreview,finishOpalWorld} from '../.debug/part2.mjs';
test('shared navigation has seven Chapter II regions and four unique stages per region',()=>{
 assert.deepEqual(PART2_WORLDS.map(w=>w.id),[8,9,10,11,12,13,14]);
 assert.equal(PART2_LEVELS.length,28);
 assert.deepEqual(PART2_LEVELS.map(l=>l.index),Array.from({length:28},(_,i)=>28+i));
 for(const w of PART2_WORLDS){
  const stages=PART2_LEVELS.filter(l=>l.world===w.id);
  assert.deepEqual(stages.map(l=>l.stage),[1,2,3,4]);
  assert.deepEqual(stages.map(l=>l.boss),[false,false,false,true]);
 }
});
test('shared map follows the independent Chapter II progression',()=>{
 let p=normalizePart2(null);
 assert.equal(part2StageOpen(p,8,1),true);
 assert.equal(part2StageOpen(p,8,2),false);
 assert.equal(part2StageOpen(p,9,1),false);
 p=finishOpalPreview(p,1);
 assert.equal(part2StageDone(p,8,1),true);
 assert.equal(part2StageOpen(p,8,2),true);
 p=finishOpalPreview(finishOpalPreview(p,2),3);
 p=finishOpalWorld(p,true,true);
 assert.equal(part2WorldDone(p,8),true);
 assert.equal(part2StageOpen(p,9,1),true);
 assert.equal(part2StageOpen(p,9,2),false);
 assert.equal(part2StageOpen(p,12,1),false);
 assert.equal(part2StageOpen(p,14,4),false);
});
