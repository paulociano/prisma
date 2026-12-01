import test from 'node:test';
import assert from 'node:assert/strict';
import {OPAL_JOURNEY_STAGES,nextAct,activateJourney,journeyComplete,opalRestoredBridges,opalShardAnchors,restoredSector,opalRouteLook,routePlan,routeReady,relayWindFactor,advanceRoutePractice,routePracticeTime,routePracticePercent} from '../.debug/opalJourney.mjs';
import {OPAL_STAGES} from '../.debug/opal.mjs';
test('active Opala routes have three sequential discoveries and no old gallery grind',()=>{
 assert.deepEqual(OPAL_STAGES.map(s=>s.id),[1,2,3,4]);
 for(const s of OPAL_JOURNEY_STAGES){
  assert.equal(s.journey.length,3);assert.equal(s.switchback,undefined);assert.ok(s.foes.length<=12);
  let lit=[];const acts=s.journey;
  assert.deepEqual(activateJourney(acts,lit,acts[2].relay.id),[]);
  for(const [i,a] of acts.entries()){
   assert.equal(nextAct(acts,lit),a);
   assert.ok(a.relay.x>a.start&&a.relay.x<a.end);
   assert.ok(a.checkpoint.x>=a.start&&a.checkpoint.x<a.end);
   assert.equal(a.relay.requires,i?acts[i-1].relay.id:undefined);
   if(i<2){assert.equal(a.end,acts[i+1].start);assert.ok(a.gate);}
   assert.equal(journeyComplete(acts,lit),false);
   lit=activateJourney(acts,lit,a.relay.id);
   assert.equal(lit.length,i+1);
  }
  assert.equal(journeyComplete(acts,lit),true);
  assert.equal(nextAct(acts,lit),undefined);
 }
});

test('restoration changes physical bridges and environmental hazards in their own sectors',()=>{
 for(const s of OPAL_JOURNEY_STAGES){
  const acts=s.journey;
  assert.equal(restoredSector(acts,[],acts[0].start+50),false);
  assert.equal(restoredSector(acts,[acts[0].relay.id],acts[0].start+50),true);
  assert.equal(restoredSector(acts,[acts[0].relay.id],acts[1].start+50),false);
  for(const b of opalRestoredBridges(s.id)){
   assert.ok(acts.some(a=>a.relay.id===b.requires));
   assert.ok(b.w>0&&b.x>=0&&b.x+b.w<=s.width);
   assert.ok(s.slabs.some(f=>f.x+f.w===b.x&&f.y===b.y));
   assert.ok(s.slabs.some(f=>f.x===b.x+b.w&&Math.abs(f.y-b.y)<=140));
  }
 }
});

test('each Opala act has one unique optional crystal on a permanent shelf with clear space',()=>{
 const ids=new Set();
 for(const s of OPAL_JOURNEY_STAGES){
  const anchors=opalShardAnchors(s.id);
  assert.equal(anchors.length,3);
  for(const [i,a] of anchors.entries()){
   assert.ok(!ids.has(a.id));ids.add(a.id);
   const act=s.journey[i];
   assert.ok(a.x>act.start+85&&a.x<act.end-85);
   assert.ok(s.slabs.some(q=>!q.breakable&&q.h===24&&a.x>q.x+20&&a.x<q.x+q.w-20&&q.y-a.y===58));
   assert.ok(!s.slabs.some(q=>a.x>q.x-18&&a.x<q.x+q.w+18&&a.y>q.y-24&&a.y<q.y+q.h+24));
   assert.ok(Math.hypot(a.x-act.relay.x,a.y-act.relay.y)>100);
  }
 }
 assert.equal(ids.size,9);
});

test('Opala openings and environmental compositions are distinct, with a descent and a suspended crossing',()=>{
 const [trail,cave,bridge]=OPAL_JOURNEY_STAGES;
 assert.equal(new Set(OPAL_JOURNEY_STAGES.map(s=>JSON.stringify(s.slabs.filter(q=>q.x<800)))).size,3);
 assert.ok(cave.slabs.some(s=>s.x===520&&s.y===700));
 assert.ok(bridge.slabs.some(s=>s.x===575&&s.h===24));
 assert.equal(trail.winds.length,0);assert.ok(bridge.winds.length>0);
 assert.equal(new Set([1,2,3].map(s=>JSON.stringify(opalRouteLook(s)))).size,3);
 assert.equal(opalRouteLook(4),undefined);
});

test('each world has three genuinely different completion modes; no universal three-crystal gate',()=>{
 for(let w=8;w<=14;w++){
  const plans=[1,2,3].map(n=>routePlan(w,n));
  assert.equal(new Set(plans.map(p=>p.mode)).size,3);
  assert.equal(routePlan(w,4),undefined);
  for(const p of plans){
   assert.equal(routeReady(p,0,3,0,0),p.mode==='free');
   assert.equal(routeReady(p,3,3,0,0),p.mode==='free'||p.mode==='mechanism');
   if(p.mode==='rescue')assert.ok(routeReady(p,0,3,3,0));
   if(p.mode==='flight'||p.mode==='swim')assert.ok(routeReady(p,0,3,0,p.seconds));
   if(p.mode==='mechanism')assert.equal(p.actions.length,3);
  }
 }
});

test('hold relays shelter IRIS from wind without disabling traversal or later actions',()=>{
 const acts=OPAL_JOURNEY_STAGES[0].journey,plan=routePlan(14,1),r=acts[0].relay;
 assert.equal(relayWindFactor(plan,acts,[],r.x,r.y+16),0);
 assert.equal(relayWindFactor(plan,acts,[],r.x+82,r.y),0);
 assert.equal(relayWindFactor(plan,acts,[],r.x+140,r.y),.5);
 assert.equal(relayWindFactor(plan,acts,[],r.x+200,r.y),1);
 assert.equal(relayWindFactor(plan,acts,[r.id],r.x,r.y),1);
 assert.equal(relayWindFactor(routePlan(14,3),acts,[],r.x,r.y),1);
 assert.equal(relayWindFactor(undefined,acts,[],r.x,r.y),1);
});

test('flight and swim require every current; repeating one current cannot open the portal',()=>{
 for(const [w,s,count] of [[8,3,3],[11,2,2],[14,3,3]]){
  const plan=routePlan(w,s),seconds=plan.seconds;let progress=[];
  progress=advanceRoutePractice(progress,count,0,seconds,10);
  assert.equal(progress[0],seconds);assert.equal(routePracticeTime(progress,count),0);
  assert.equal(routeReady(plan,0,3,0,routePracticeTime(progress,count)),false);
  assert.equal(routePracticePercent(progress,count,seconds),Math.floor(100/count));
  for(let i=1;i<count;i++)progress=advanceRoutePractice(progress,count,i,seconds,seconds);
  assert.equal(routePracticePercent(progress,count,seconds),100);
  assert.ok(routeReady(plan,0,3,0,routePracticeTime(progress,count)));
 }
});
