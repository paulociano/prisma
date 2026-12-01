import test from 'node:test';
import assert from 'node:assert/strict';
import {bossFrame,bossPose,easeBossPose,neutralBossPose,bossOrbit} from '../.debug/boss-motion.mjs';
test('boss presentation follows authoritative phase and uses valid atlas frames',()=>{
 for(const phase of ['guard','bound','sealed','charging','warning','strike','venting','pulse','wave','reflect','recovery','open','exposed']){
  for(const reduced of [true,false])for(const t of [0,.1,.5,3.4]){
   const f=bossFrame(phase,t,t,reduced);
   assert.ok(f.index>=0&&f.index<(f.sheet==='boss_idle'?4:6));
   if(phase==='warning')assert.ok(f.index<=1&&f.sheet==='boss_attack');
   if(phase==='exposed'||phase==='open')assert.ok(f.index>=4);
  }
 }
});
test('continuous pose stays close to the authoritative hitbox; reduced motion is neutral',()=>{
 for(let w=8;w<=14;w++)for(const phase of ['guard','warning','strike','exposed','restored']){
  for(const t of [0,.05,.2,1,5]){
   const p=bossPose(w,phase,t,t,false);
   assert.ok(Math.abs(p.x)<=15&&Math.abs(p.y)<=13&&Math.abs(p.angle)<=5);
   assert.ok(p.scaleX>.9&&p.scaleX<1.1&&p.scaleY>.9&&p.scaleY<1.1);
   assert.deepEqual(bossPose(w,phase,t,t,true),neutralBossPose());
  }
 }
 const a=neutralBossPose(),b=bossPose(14,'warning',.5,1,false);
 const p=easeBossPose(a,b,.016);assert.notDeepEqual(p,a);assert.notDeepEqual(p,b);
 assert.deepEqual(easeBossPose(a,b,0),a);
});
test('Nexus energy has bounded, depth-sorted perspective and no gameplay mutation',()=>{
 const a=bossOrbit(0,'guard',7),b=bossOrbit(.1,'guard',7);
 assert.equal(a.length,7);assert.notDeepEqual(a,b);
 for(let i=0;i<a.length;i++){assert.ok(Number.isFinite(a[i].x)&&Number.isFinite(a[i].y)&&a[i].radius>0);if(i)assert.ok(a[i-1].depth<=a[i].depth);}
 assert.equal(bossOrbit(1,'exposed',4).length,4);
});
