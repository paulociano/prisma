import test from 'node:test';
import assert from 'node:assert/strict';
import {middleShardAnchors,stageShardCount} from '../.debug/part2Collectibles.mjs';
import {AMBER_STAGES} from '../.debug/amber.mjs';
import {GROVE_STAGES} from '../.debug/grove.mjs';
import {JADE_STAGES} from '../.debug/jade.mjs';
import {MERCURY_STAGES} from '../.debug/mercury.mjs';
import {hasFooting} from '../.debug/part2Geometry.mjs';
import {normalizePart2,recordOpalShard} from '../.debug/part2.mjs';
test('36 intermediate-world crystals have fixed safe anchors and distinct IDs',()=>{
 let p=normalizePart2(null);const ids=new Set();
 for(const [i,pack] of [AMBER_STAGES,GROVE_STAGES,JADE_STAGES,MERCURY_STAGES].entries()){
  const w=i+9;
  for(const s of pack){
   const anchors=middleShardAnchors(w,s.id);
   assert.equal(anchors.length,s.boss?0:3);
   for(const a of anchors){assert.ok(!ids.has(a.id));ids.add(a.id);assert.ok(hasFooting(s.slabs,{x:a.x,y:a.y+58,halfWidth:18,height:52}));p=recordOpalShard(p,a.id);}
   assert.equal(stageShardCount(p.opalShards,w,s.id),anchors.length);
  }
 }
 assert.equal(ids.size,36);assert.equal(p.opalShards.length,36);
});
