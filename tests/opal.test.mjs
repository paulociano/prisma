import test from 'node:test';
import assert from 'node:assert/strict';
import {OPAL_LEGACY_STAGES as OPAL_STAGES,newCrown,advanceCrown,hitCrown,opalHazardPhase,opalPortalDestination,opalCheckpoint,crownPattern,crownTargets,crownDangerAt,caveSlabs,caveRelays,caveAt,caveHatch,cavePortalDestination,relayAvailable,opalSegmentBlocked,surfaceCheckpointAt} from '../.debug/opal.mjs';
test('four authored previews with safe checkpoints and exits',()=>{
 assert.deepEqual(OPAL_STAGES.map(s=>s.id),[1,2,3,4]);
 for(const s of OPAL_STAGES){
  const floor=(x,y=640)=>s.slabs.some(b=>b.y===y&&x>=b.x+20&&x<=b.x+b.w-20);
  assert.ok(floor(150));assert.ok(floor(s.checkpoint));assert.ok(floor(s.exit));
  assert.ok(s.slabs.every(b=>b.x>=0&&b.x+b.w<=s.width&&b.w>0&&b.h>0));
  for(const f of s.foes)if(!f.air){assert.ok(floor(f.x-f.range,f.y));assert.ok(floor(f.x+f.range,f.y));}
 }
 assert.ok(OPAL_STAGES[1].slabs.some(b=>b.breakable));assert.ok(OPAL_STAGES[2].winds.length);
 assert.equal(OPAL_STAGES[3].boss,true);
});
test('Crown takes damage only in exposed windows and restores on sixth hit',()=>{
 let s=newCrown();assert.equal(hitCrown(s),s);
 for(let i=0;i<6;i++){
  s=advanceCrown(s,2);assert.equal(s.phase,'strike');assert.equal(hitCrown(s),s);
  s=advanceCrown(s,1);assert.equal(s.phase,'exposed');
  s=hitCrown(s);assert.equal(s.hp,5-i);
 }
 assert.equal(s.phase,'restored');assert.equal(advanceCrown(s,100),s);
});

test('expanded Opala sectors have safe anchors, unique crystals, and reversible unlocked portals',()=>{
 for(const s of OPAL_STAGES.filter(s=>!s.boss)){
  assert.ok(s.width>=6500);assert.ok(s.foes.length>=9);assert.equal(s.sectors.length,3);assert.equal(s.checkpoints.length,3);
  const floor=x=>s.slabs.some(b=>b.y===640&&x>=b.x+20&&x<=b.x+b.w-20);
  assert.ok(s.checkpoints.every(floor));
  assert.equal(new Set(s.relays.map(r=>r.id)).size,s.relays.length);
  for(const p of s.portals){assert.ok(floor(p.a)&&floor(p.b));assert.ok(s.relays.some(r=>r.id===p.relay));assert.equal(opalPortalDestination(p,p.a,[]),undefined);assert.equal(opalPortalDestination(p,p.a,[p.relay]),p.b);assert.equal(opalPortalDestination(p,p.b,[p.relay]),p.a);}
  for(const h of s.hazards){assert.ok(s.slabs.some(b=>b.y===(h.y??640)&&h.x>=b.x+20&&h.x<=b.x+b.w-20));assert.equal(opalHazardPhase(h,-h.offset),'quiet');assert.equal(opalHazardPhase(h,h.period*.7-h.offset),'warning');assert.equal(opalHazardPhase(h,h.period*.9-h.offset),'active');}
  assert.equal(opalCheckpoint(s.checkpoints,s.checkpoints[1],150,false),150);assert.equal(opalCheckpoint(s.checkpoints,s.checkpoints[1],150,true),s.checkpoints[1]);assert.equal(opalCheckpoint(s.checkpoints,s.checkpoints[0],s.checkpoints[1],true),s.checkpoints[1]);
 }
});

test('Crown uses three readable distinct attack patterns',()=>{
 assert.deepEqual([0,1,2,3].map(crownPattern),['pillar','groundWave','twinPillars','pillar']);
 assert.deepEqual(crownTargets(2,400),[400,700]);assert.deepEqual(crownTargets(2,1100),[1100,800]);
 assert.equal(crownDangerAt(1,400,100,640,594),true);assert.equal(crownDangerAt(1,400,100,530,484),false);
 assert.equal(crownDangerAt(2,400,700,640,594),true);assert.equal(crownDangerAt(2,400,560,640,594),false);
});

test('mandatory underground loops have real surface openings and ordered crystal chains',()=>{
 for(const s of OPAL_STAGES.filter(s=>!s.boss)){
  assert.equal(s.caves.length,2);assert.ok(s.depth>1400);
  for(const c of s.caves){
   const floor=s.slabs.filter(b=>b.y===640);
   assert.ok(!floor.some(b=>c.shaft>=b.x&&c.shaft<=b.x+b.w),c.id+' opening');
   assert.ok(floor.some(b=>c.surface>b.x+20&&c.surface<b.x+b.w-20),c.id+' return');
   assert.ok(caveAt(s.caves,c.shaft,1000));assert.equal(caveAt(s.caves,c.shaft,594),undefined);
   const [lower,upper]=caveRelays(c);
   assert.equal(relayAvailable(lower,[]),false);
   assert.equal(relayAvailable(lower,[c.entryRelay]),true);
   assert.equal(relayAvailable(upper,[c.entryRelay]),false);
   assert.equal(relayAvailable(upper,[c.lowerRelay]),true);
   assert.deepEqual(cavePortalDestination(c,c.returnX,1320,[]),{x:c.surface,y:594});
   assert.deepEqual(cavePortalDestination(c,c.returnX,1320,[c.entryRelay]),{x:c.surface,y:594});
   assert.deepEqual(cavePortalDestination(c,c.surface,640,[c.entryRelay]),{x:c.returnX,y:1274});
   assert.equal(cavePortalDestination(c,c.surface,640,[]),undefined);
   const hatch=caveHatch(c,s.slabs);assert.ok(hatch.x<c.shaft&&hatch.x+hatch.w>c.shaft&&hatch.w>=100&&hatch.w<=300);
   assert.deepEqual(cavePortalDestination(c,c.returnX,1320,[c.upperRelay]),{x:c.surface,y:594});
   assert.deepEqual(cavePortalDestination(c,c.surface,640,[c.upperRelay]),{x:c.returnX,y:1274});
   assert.ok(caveSlabs(c).every(b=>b.x>=c.left&&b.x+b.w<=c.right));
  }
  assert.equal(s.relays.find(r=>r.id===s.caves[1].entryRelay).requires,s.caves[0].upperRelay);
 }
});

test('main route switchbacks alternate direction with physically supported enemies and gated exits',()=>{
 for(const stage of OPAL_STAGES.filter(s=>!s.boss)){
  const r=stage.switchback;assert.ok(r.rows.length>=3);assert.ok(r.depth>1500);
  assert.ok(r.rows.reduce((sum,row)=>sum+Math.abs(row.endX-row.entryX),0)>=r.offset*1.75);
  assert.ok(r.ascent.length>=5);
  assert.equal(r.ascent.at(-1).y,640);
  assert.ok(!r.slabs.some(s=>s.y===640&&s.x<=r.right+64&&s.x+s.w>=r.offset-64),'no full-width ceiling over ascent');
  for(let i=1;i<r.ascent.length;i++){assert.ok(Math.abs(r.ascent[i].y-r.ascent[i-1].y)<=160);assert.ok(Math.abs(r.ascent[i].x-r.ascent[i-1].x)<=200);}
  assert.ok(r.rows.every(row=>r.slabs.filter(s=>s.y===row.floor&&s.h===80&&s.x<r.right).length>=3));
  assert.ok(r.rows.every(row=>r.slabs.filter(s=>s.y===row.floor+116&&s.h===32).length===2));
  if(stage.id>1)assert.ok(r.shuttles.length>=r.rows.length);
  for(let i=0;i<r.rows.length;i++){
   const row=r.rows[i];assert.equal(row.direction,i%2===0?1:-1);
   const a=r.relays.find(s=>s.id===row.relayIds[0]),b=r.relays.find(s=>s.id===row.relayIds[1]);
   assert.equal(b.requires,a.id);assert.ok((a.x-b.x)*row.direction>500);
   for(const crystal of [a,b])assert.ok(!r.slabs.some(s=>crystal.x>=s.x&&crystal.x<=s.x+s.w&&crystal.y>=s.y&&crystal.y<=s.y+s.h),'crystal outside collision');
   if(i)assert.equal(a.requires,r.rows[i-1].relayIds[1]);
   assert.ok(stage.slabs.some(s=>s.y===row.floor&&row.checkpoint.x>s.x+20&&row.checkpoint.x<s.x+s.w-20));
   assert.ok(row.foes.every(f=>stage.foes.includes(f)));
   if(i<r.rows.length-1)assert.ok(!r.slabs.some(s=>s.y===row.floor&&s.x<row.gate.x+row.gate.w&&s.x+s.w>row.gate.x));
  }
 }
});

test('the sanctuary uses two ordered seals on supported platforms',()=>{const boss=OPAL_STAGES[3];assert.equal(boss.relays.length,2);assert.equal(boss.relays[1].requires,boss.relays[0].id);for(const r of boss.relays)assert.ok(boss.slabs.some(s=>r.x>s.x+20&&r.x<s.x+s.w-20&&s.y-r.y===62));});

test('projectiles and attacks cannot cross solid cavern walls or floors',()=>{
 const wall={x:100,y:100,w:64,h:220};
 assert.equal(opalSegmentBlocked(50,170,200,170,wall),true);
 assert.equal(opalSegmentBlocked(200,170,50,170,wall),true);
 assert.equal(opalSegmentBlocked(50,99,200,99,wall),false);
 assert.equal(opalSegmentBlocked(50,100,200,100,wall),false);
 assert.equal(opalSegmentBlocked(120,50,120,350,wall),true);
 assert.equal(opalSegmentBlocked(120,50,120,90,wall),false);
 assert.equal(opalSegmentBlocked(120,150,130,160,wall),true);
});
test('surface checkpoints only activate at the surface, not vertically aligned caves',()=>{
 assert.equal(surfaceCheckpointAt([200,400],400,640,true),400);
 assert.equal(surfaceCheckpointAt([200,400],400,1320,true),undefined);
 assert.equal(surfaceCheckpointAt([200,400],400,640,false),undefined);
 assert.equal(surfaceCheckpointAt([200,400],310,640,true),undefined);
});
