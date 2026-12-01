import test from 'node:test';import assert from 'node:assert/strict';
import {dangerStrands,effectBudget} from '../.debug/boss-effects.mjs';
test('energy stays inside exact logical danger envelope for every world and quality',()=>{
 for(let world=8;world<=14;world++)for(const quality of ['low','medium','high'])for(const z of [{x:640,y:605,w:1280,h:70},{x:925,y:465,w:150,h:350}]){
  const a=dangerStrands(z,1,world,quality,false),b=dangerStrands(z,1.1,world,quality,false);
  assert.equal(a.length,effectBudget(quality,false));assert.notDeepEqual(a,b);
  for(const strand of a)for(const p of strand.points){assert.ok(p.x>=z.x-z.w/2&&p.x<=z.x+z.w/2);assert.ok(p.y>=z.y-z.h/2&&p.y<=z.y+z.h/2);}
  assert.deepEqual(dangerStrands(z,1,world,quality,true),[]);
 }
 assert.deepEqual(dangerStrands({x:0,y:0,w:0,h:3},0,14,'high',false),[]);
});