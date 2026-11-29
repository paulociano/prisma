import test from 'node:test';
import assert from 'node:assert/strict';
import {MERCURY_STAGES,mirrorPhase,newSovereign,advanceSovereign,sovereignStrike,hitSovereign} from '../.debug/mercury.mjs';
test('Mercury layouts contain four stages and safe floor anchors',()=>{
 assert.deepEqual(MERCURY_STAGES.map(s=>s.id),[1,2,3,4]);
 for(const s of MERCURY_STAGES){
  const floor=x=>s.slabs.some(b=>b.y===640&&x>=b.x+20&&x<=b.x+b.w-20);
  assert.ok([150,s.checkpoint,s.exit].every(floor),s.name);
  for(const f of s.foes)if(!f.air)assert.ok(floor(f.x-f.range)&&floor(f.x+f.range),s.name);
  for(const b of s.slabs)assert.ok(b.x>=0&&b.x+b.w<=s.width);
  for(const m of s.mirrors)assert.ok(m.x>=0&&m.x+m.width<=s.width&&m.period>0);
 }
});
test('Mirror platforms warn before entering echo state',()=>{
 const p={x:100,y:500,width:120,period:5,offset:0};
 assert.equal(mirrorPhase(p,0),'solid');assert.equal(mirrorPhase(p,3),'warning');assert.equal(mirrorPhase(p,4),'echo');assert.equal(mirrorPhase(p,5),'solid');
});
test('Sovereign reflects shots only during reflection and takes one restorative hit per opening',()=>{
 let s=newSovereign();
 for(let i=0;i<8;i++){
  assert.equal(sovereignStrike(s,'shot'),'blocked');
  s=advanceSovereign(s,1.26);assert.equal(s.phase,'warning');
  s=advanceSovereign(s,.9);assert.equal(s.phase,'reflect');
  assert.equal(sovereignStrike(s,'shot'),'reflected');assert.equal(sovereignStrike(s,'staff'),'blocked');assert.equal(hitSovereign(s,'shot'),s);
  s=advanceSovereign(s,1.1);assert.equal(s.phase,'recovery');
  s=advanceSovereign(s,.65);assert.equal(s.phase,'exposed');
  s=hitSovereign(s,'staff');assert.equal(s.hp,7-i);assert.equal(hitSovereign(s,'staff'),s);
 }
 assert.equal(s.phase,'restored');assert.equal(advanceSovereign(s,50),s);
});
