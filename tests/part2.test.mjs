import test from 'node:test';
import assert from 'node:assert/strict';
import {completePart2Stage,part2CompletionRecorded,recordOpalShard,normalizePart2,finishPilot,grantWorldInsignia,hasInsignia,part2Unlocked,REGIONS,loadPart2,writePart2,PART2_KEY,opalPreviewUnlocked,finishOpalPreview,finishOpalWorld,amberPreviewUnlocked,finishAmberPreview,finishAmberWorld,grovePreviewUnlocked,finishGrovePreview,finishGroveWorld,jadePreviewUnlocked,finishJadePreview,finishJadeWorld,mercuryPreviewUnlocked,finishMercuryPreview,finishMercuryWorld} from '../.debug/part2.mjs';
test('Chapter II requires the original ending and retains all seven world identities',()=>{
 assert.equal(part2Unlocked({finished:false}),false);assert.equal(part2Unlocked({finished:true}),true);
 assert.deepEqual(REGIONS.map(r=>r.id),[8,9,10,11,12,13,14]);
});
test('pilot completion does not grant a world insignia',()=>{
 const p=finishPilot(normalizePart2(null));assert.equal(p.pilotCleared,true);assert.deepEqual(p.completedWorlds,[]);assert.equal(hasInsignia(p,8),false);
});
test('insignias are ordered, idempotent and separate from wardrobe',()=>{
 let p=normalizePart2({completedWorlds:[9,8,8,14,'10']});
 assert.deepEqual(p.completedWorlds,[8,9]);
 assert.deepEqual(grantWorldInsignia(p,12),p);
 p=grantWorldInsignia(p,10);assert.equal(hasInsignia(p,10),true);assert.deepEqual(grantWorldInsignia(p,10),p);
});
test('Chapter II writes leave the original save unchanged',()=>{
 const data=new Map([['prisma-save-v1','original']]);
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.equal(writePart2(finishPilot(loadPart2())),true);
 assert.equal(data.get('prisma-save-v1'),'original');assert.ok(data.has(PART2_KEY));assert.equal(loadPart2().pilotCleared,true);
});

test('Opala previews unlock in order, preserve legacy pilot and do not award an insignia',()=>{
 let p=normalizePart2({pilotCleared:true});assert.equal(p.pilotCleared,true);
 assert.equal(opalPreviewUnlocked(p,1),true);assert.equal(opalPreviewUnlocked(p,4),false);
 assert.deepEqual(finishOpalPreview(p,3),p);
 for(let i=1;i<=4;i++){assert.equal(opalPreviewUnlocked(p,i),true);p=finishOpalPreview(p,i);}
 assert.deepEqual(p.opalPreviewCleared,[1,2,3,4]);assert.deepEqual(p.completedWorlds,[]);assert.equal(hasInsignia(p,8),false);
 assert.deepEqual(finishOpalPreview(p,4),p);
});

test('Opala award requires restored boss, completed routes and authored finale',()=>{
 let p=normalizePart2({opalPreviewCleared:[1,2,3]});
 assert.deepEqual(finishOpalWorld(p,false,true),p);
 assert.deepEqual(finishOpalWorld(p,true,false),p);
 assert.deepEqual(finishOpalWorld(normalizePart2(null),true,true).completedWorlds,[]);
 p=finishOpalWorld(p,true,true);assert.deepEqual(p.completedWorlds,[8]);assert.deepEqual(p.opalPreviewCleared,[1,2,3,4]);
 assert.deepEqual(finishOpalWorld(p,true,true),p);
});

test('Amber unlocks only after Opala, and earns an independent collectible after its authored finale',()=>{
 const locked=normalizePart2({amberPreviewCleared:[1,2,3,4]});
 assert.deepEqual(locked.amberPreviewCleared,[]);
 assert.equal(amberPreviewUnlocked(locked,1),false);
 assert.deepEqual(finishAmberPreview(locked,1),locked);
 let p=normalizePart2({completedWorlds:[8],opalPreviewCleared:[1,2,3,4]});
 assert.equal(amberPreviewUnlocked(p,1),true);assert.equal(amberPreviewUnlocked(p,2),false);
 assert.deepEqual(finishAmberPreview(p,2),p);
 for(let i=1;i<=3;i++)p=finishAmberPreview(p,i);
 assert.deepEqual(finishAmberWorld(p,false,true),p);
 assert.deepEqual(finishAmberWorld(p,true,false),p);
 assert.equal(hasInsignia(finishAmberPreview(p,4),9),false);
 p=finishAmberWorld(p,true,true);
 assert.deepEqual(p.completedWorlds,[8,9]);assert.deepEqual(p.amberPreviewCleared,[1,2,3,4]);
 assert.deepEqual(p.opalPreviewCleared,[1,2,3,4]);
 assert.deepEqual(finishAmberWorld(p,true,true),p);
});

test('Grove requires Amber restoration and grants its memory only after the authored finale',()=>{
 const locked=normalizePart2({completedWorlds:[8],grovePreviewCleared:[1,2,3]});
 assert.deepEqual(locked.grovePreviewCleared,[]);
 assert.equal(grovePreviewUnlocked(locked,1),false);
 let p=normalizePart2({completedWorlds:[8,9],opalPreviewCleared:[1,2,3,4],amberPreviewCleared:[1,2,3,4]});
 assert.equal(grovePreviewUnlocked(p,1),true);
 assert.deepEqual(finishGrovePreview(p,2),p);
 for(let i=1;i<=3;i++)p=finishGrovePreview(p,i);
 assert.deepEqual(finishGroveWorld(p,false,true),p);
 assert.deepEqual(finishGroveWorld(p,true,false),p);
 assert.equal(hasInsignia(finishGrovePreview(p,4),10),false);
 p=finishGroveWorld(p,true,true);
 assert.deepEqual(p.completedWorlds,[8,9,10]);
 assert.deepEqual(p.grovePreviewCleared,[1,2,3,4]);
 assert.deepEqual(p.amberPreviewCleared,[1,2,3,4]);
 assert.deepEqual(p.opalPreviewCleared,[1,2,3,4]);
 assert.deepEqual(finishGroveWorld(p,true,true),p);
});

test('Jade requires Grove restoration and grants its memory only after the authored finale',()=>{
 const locked=normalizePart2({completedWorlds:[8,9],jadePreviewCleared:[1,2,3,4]});
 assert.deepEqual(locked.jadePreviewCleared,[]);
 assert.equal(jadePreviewUnlocked(locked,1),false);
 let p=normalizePart2({completedWorlds:[8,9,10],opalPreviewCleared:[1,2,3,4],amberPreviewCleared:[1,2,3,4],grovePreviewCleared:[1,2,3,4]});
 assert.equal(jadePreviewUnlocked(p,1),true);
 assert.deepEqual(finishJadePreview(p,2),p);
 for(let i=1;i<=3;i++)p=finishJadePreview(p,i);
 assert.deepEqual(finishJadeWorld(p,false,true),p);
 assert.deepEqual(finishJadeWorld(p,true,false),p);
 assert.equal(hasInsignia(finishJadePreview(p,4),11),false);
 p=finishJadeWorld(p,true,true);
 assert.deepEqual(p.completedWorlds,[8,9,10,11]);
 assert.deepEqual(p.jadePreviewCleared,[1,2,3,4]);
 assert.deepEqual(p.grovePreviewCleared,[1,2,3,4]);
 assert.deepEqual(p.amberPreviewCleared,[1,2,3,4]);
 assert.deepEqual(p.opalPreviewCleared,[1,2,3,4]);
 assert.deepEqual(finishJadeWorld(p,true,true),p);
});

test('Mercury is unlocked by Jade and awards its memory only after restoration and finale',()=>{
 let p=normalizePart2({completedWorlds:[8,9,10],mercuryPreviewCleared:[1,2,3]});
 assert.deepEqual(p.mercuryPreviewCleared,[]);assert.equal(mercuryPreviewUnlocked(p,1),false);
 p=normalizePart2({completedWorlds:[8,9,10,11]});
 assert.equal(mercuryPreviewUnlocked(p,1),true);assert.deepEqual(finishMercuryPreview(p,2),p);
 for(let i=1;i<=3;i++)p=finishMercuryPreview(p,i);
 assert.deepEqual(finishMercuryWorld(p,false,true),p);assert.deepEqual(finishMercuryWorld(p,true,false),p);
 p=finishMercuryWorld(p,true,true);assert.deepEqual(p.completedWorlds,[8,9,10,11,12]);assert.deepEqual(p.mercuryPreviewCleared,[1,2,3,4]);
 assert.deepEqual(finishMercuryWorld(p,true,true),p);
});

test('Opala collectible crystals persist independently of stage completion and reject duplicates',()=>{
 const initial=normalizePart2(null);
 const one=recordOpalShard(initial,'opal-1-shard-1');
 assert.deepEqual(one.opalShards,['opal-1-shard-1']);
 assert.deepEqual(recordOpalShard(one,'opal-1-shard-1'),one);
 assert.deepEqual(recordOpalShard(one,'opal-4-shard-1'),one);
 assert.deepEqual(finishOpalPreview(one,1).opalShards,one.opalShards);
 const data=new Map();
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.equal(writePart2(one),true);
 assert.deepEqual(loadPart2().opalShards,one.opalShards);
});

test('actual gameplay completion cannot mark any boss stage without its restored world and finale',()=>{
 let p=normalizePart2(null);
 for(let w=8;w<=14;w++){
  assert.equal(part2CompletionRecorded(p,w,4),false);
  for(let n=1;n<=3;n++){p=completePart2Stage(p,w,n);assert.ok(part2CompletionRecorded(p,w,n));}
  assert.deepEqual(completePart2Stage(p,w,4,true,false),p);
  assert.deepEqual(completePart2Stage(p,w,4,false,true),p);
  assert.equal(part2CompletionRecorded(p,w,4),false);
  p=completePart2Stage(p,w,4,true,true);
  assert.ok(part2CompletionRecorded(p,w,4));
  assert.deepEqual(completePart2Stage(p,w,4,true,true),p);
 }
 assert.deepEqual(p.completedWorlds,[8,9,10,11,12,13,14]);
});
