import test from 'node:test';
import assert from 'node:assert/strict';
import {JADE_STAGES,tideY,currentAt,newLeviathan,advanceLeviathan,hitLeviathan} from '../.debug/jade.mjs';
test('Jade has four valid route layouts and grounded checkpoints',()=>{
 assert.deepEqual(JADE_STAGES.map(s=>s.id),[1,2,3,4]);
 for(const s of JADE_STAGES){
  const floor=x=>s.slabs.some(b=>b.y===640&&x>=b.x+20&&x<=b.x+b.w-20);
  assert.ok([150,s.checkpoint,s.exit].every(floor),s.name);
  assert.ok(s.slabs.every(b=>b.x>=0&&b.x+b.w<=s.width));
  for(const f of s.foes)if(!f.air)assert.ok(floor(f.x-f.range)&&floor(f.x+f.range),s.name);
  for(const w of s.waters)assert.ok(w.from>=0&&w.to<=s.width&&w.to>w.from&&w.tide.period>0);
 }
});
test('tides and currents are periodic and affect only submerged positions',()=>{
 const tide={base:400,amplitude:50,period:8,offset:0};
 assert.equal(tideY(tide,0),400);assert.equal(tideY(tide,2),450);assert.equal(tideY(tide,6),350);
 const w=[{from:100,to:200,tide,current:90}];
 assert.equal(currentAt(w,150,500,0),90);assert.equal(currentAt(w,150,350,0),0);assert.equal(currentAt(w,90,500,0),0);
});
test('Leviathan telegraphs waves, exposes the core, alternates direction and restores in eight hits',()=>{
 let s=newLeviathan();
 for(let i=0;i<8;i++){
  assert.equal(hitLeviathan(s),s);s=advanceLeviathan(s,1.41);assert.equal(s.phase,'warning');
  s=advanceLeviathan(s,1);assert.equal(s.phase,'wave');assert.equal(hitLeviathan(s),s);
  s=advanceLeviathan(s,.8);assert.equal(s.phase,'exposed');const dir=s.direction;s=hitLeviathan(s);
  assert.equal(s.hp,7-i);if(s.hp)assert.equal(s.direction,-dir);
 }
 assert.equal(s.phase,'restored');assert.equal(advanceLeviathan(s,100),s);
});
