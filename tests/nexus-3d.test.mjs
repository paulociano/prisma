import test from 'node:test';import assert from 'node:assert/strict';import {nexusPose} from '../src/world/Nexus3D.js';
test('Nexus has exactly seven articulated elements, bounded transforms and phase-dependent radius',()=>{
 const guard=nexusPose('guard',0,0),warn=nexusPose('warning',1,0),open=nexusPose('exposed',1,0);
 assert.equal(guard.fragments.length,7);assert.ok(warn.fragments[0].x<guard.fragments[0].x);assert.ok(open.fragments[0].x>guard.fragments[0].x);
 for(const phase of ['guard','warning','strike','exposed','restored'])for(let i=0;i<20;i++){
  const p=nexusPose(phase,i*.1,i*.3);
  for(const fragment of p.fragments){assert.ok(Object.values(fragment).every(Number.isFinite));assert.ok(Math.abs(fragment.x)<2&&Math.abs(fragment.y)<2&&Math.abs(fragment.z)<1);}
 }
 assert.deepEqual(nexusPose('guard',0,0,true),nexusPose('guard',0,50,true));
});
test('combat palette is monochromatic and restoration releases exactly seven hues',()=>{
 assert.equal(new Set(nexusPose('guard',0,0).fragments.map(f=>f.color)).size,1);
 assert.equal(new Set(nexusPose('restored',1,0,false,1).fragments.map(f=>f.color)).size,7);
});