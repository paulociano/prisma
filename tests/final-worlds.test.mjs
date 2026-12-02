import test from 'node:test';
import assert from 'node:assert/strict';
import {OBSIDIAN_STAGES,NEXUS_STAGES,finalShardAnchors,finalRestoredBridges,finalRouteProfile,newFinalBoss,advanceFinalBoss,hitFinalBoss,finalDanger} from '../.debug/finalWorlds.mjs';
import {normalizePart2,finalStageUnlocked,finishFinalStage,finishFinalWorld,recordOpalShard} from '../.debug/part2.mjs';
import {part2StageOpen,part2StageDone} from '../.debug/chapterNavigation.mjs';
import {nextAct,activateJourney,journeyComplete} from '../.debug/opalJourney.mjs';
import {hasFooting} from '../.debug/part2Geometry.mjs';
test('six final routes have ordered relays, permanent footing, three optional crystals and restored bridges',()=>{
 const ids=new Set();
 for(const [world,pack] of [[13,OBSIDIAN_STAGES],[14,NEXUS_STAGES]]){
  assert.deepEqual(pack.map(s=>s.id),[1,2,3,4]);
  assert.equal(pack[3].boss,true);
  for(const s of pack.slice(0,3)){
   assert.equal(s.journey.length,3);let lit=[];
   assert.deepEqual(activateJourney(s.journey,lit,s.journey[2].relay.id),[]);
   for(const a of s.journey){
    assert.equal(nextAct(s.journey,lit),a);
    assert.ok(hasFooting(s.slabs,{...a.checkpoint,halfWidth:24,height:96}));
    assert.ok(hasFooting(s.slabs,{x:a.relay.x,y:a.relay.y+62,halfWidth:24,height:60}));
    lit=activateJourney(s.journey,lit,a.relay.id);
   }
   assert.ok(journeyComplete(s.journey,lit));
   const anchors=finalShardAnchors(world,s.id);
   assert.equal(anchors.length,3);
   for(const a of anchors){assert.ok(!ids.has(a.id));ids.add(a.id);assert.ok(hasFooting(s.slabs,{x:a.x,y:a.y+58,halfWidth:18,height:52}));}
   assert.equal(finalRestoredBridges(world,s.id).length,3);
  }
 }
 assert.equal(ids.size,18);
});
test('final bosses telegraph attacks and only accept hits during exposed phase',()=>{
 for(const world of [13,14]){
  let s=newFinalBoss(world),hp=s.hp;
  assert.equal(hp,world===13?8:10);
  assert.equal(hitFinalBoss(s),s);
  while(hp>0){
   s=advanceFinalBoss(s,s.remaining+.01);assert.equal(s.phase,'warning');
   assert.ok(finalDanger(s,640).length>=1);
   assert.equal(hitFinalBoss(s),s);
   s=advanceFinalBoss(s,s.remaining+.01);assert.equal(s.phase,'strike');assert.equal(hitFinalBoss(s),s);
   s=advanceFinalBoss(s,s.remaining+.01);assert.equal(s.phase,'exposed');
   s=hitFinalBoss(s);assert.equal(s.hp,--hp);
  }
  assert.equal(s.phase,'restored');assert.equal(advanceFinalBoss(s,10),s);
 }
 assert.equal(finalDanger(newFinalBoss(13),400).length,1);
 assert.equal(finalDanger(newFinalBoss(14),400).length,2);
});
test('Obsidiana and Nexus unlock strictly after previous worlds and award exactly seven memories',()=>{
 let p=normalizePart2({completedWorlds:[8,9,10,11]});
 assert.equal(finalStageUnlocked(p,13,1),false);
 p=normalizePart2({completedWorlds:[8,9,10,11,12]});
 assert.ok(part2StageOpen(p,13,1));assert.equal(part2StageOpen(p,14,1),false);
 for(const w of [13,14]){
  assert.deepEqual(finishFinalStage(p,w,3),p);
  for(let i=1;i<=3;i++){assert.ok(part2StageOpen(p,w,i));p=finishFinalStage(p,w,i);assert.ok(part2StageDone(p,w,i));}
  assert.deepEqual(finishFinalWorld(p,w,false,true),p);
  assert.deepEqual(finishFinalWorld(p,w,true,false),p);
  assert.deepEqual(finishFinalStage(p,w,4),p);
  p=finishFinalWorld(p,w,true,true);assert.ok(part2StageDone(p,w,4));assert.ok(p.completedWorlds.includes(w));
  assert.deepEqual(finishFinalWorld(p,w,true,true),p);
 }
 assert.deepEqual(p.completedWorlds,[8,9,10,11,12,13,14]);
 const shard=recordOpalShard(p,'w14-3-shard-2');assert.ok(shard.opalShards.includes('w14-3-shard-2'));
 assert.deepEqual(recordOpalShard(shard,'w14-3-shard-2'),shard);
});

test('the final worlds have six authored traversal profiles, not one scaled platform layout',()=>{
 const profiles=new Set(),signatures=new Set();
 for(const [w,pack] of [[13,OBSIDIAN_STAGES],[14,NEXUS_STAGES]])for(const s of pack.slice(0,3)){
  profiles.add(finalRouteProfile(w,s.id));const span=s.width/3;
  const first=s.slabs.filter(b=>b.x<span);
  signatures.add(JSON.stringify(first.map(b=>[Math.round(b.x/span*100),Math.round(b.w/span*100),b.y,b.h])));
  for(const a of s.journey){assert.ok(hasFooting(s.slabs,{...a.checkpoint,halfWidth:24,height:96}));assert.ok(hasFooting(s.slabs,{x:a.relay.x,y:a.relay.y+62,halfWidth:24,height:60}));}
  for(const b of s.slabs)assert.ok(b.x>=0&&b.x+b.w<=s.width&&b.w>0);
 }
 assert.equal(profiles.size,6);assert.equal(signatures.size,6);
 assert.ok(OBSIDIAN_STAGES[1].slabs.some(s=>s.y>900),'canyon has a deep lower route');
 assert.ok(NEXUS_STAGES[2].slabs.some(s=>s.y===255),'sky has an elevated route');
});

test('final routes have distinct patrol rhythms and safe checkpoint approaches',()=>{
 const signatures=new Set();
 for(const [world,pack] of [[13,OBSIDIAN_STAGES],[14,NEXUS_STAGES]])for(const stage of pack.slice(0,3)){
  assert.equal(stage.foes.length,9);
  const rhythm=[];
  for(const act of stage.journey){
   const foes=stage.foes.filter(f=>f.x>=act.start&&f.x<act.end);
   assert.equal(foes.length,3);assert.equal(foes.filter(f=>f.air).length,1);
   const ground=foes.filter(f=>!f.air);
   for(const f of ground){
    assert.ok(hasFooting(stage.slabs,{x:f.x,y:f.y,halfWidth:f.range+20,height:60}),world+'-'+stage.id+' patrol '+f.x);
    // At least 100px between a checkpoint and the nearest ground patrol's contact envelope.
    if(Math.abs(f.y-act.checkpoint.y)<100)assert.ok(Math.abs(f.x-act.checkpoint.x)-f.range-49>=100,world+'-'+stage.id+' checkpoint safety');
   }
   rhythm.push(ground.map(f=>[f.x-act.start,f.range]));
  }
  assert.equal(new Set(rhythm.map(r=>JSON.stringify(r))).size,3);
  signatures.add(JSON.stringify(rhythm));
 }
 assert.equal(signatures.size,6);
});
