// Integration fixture: position IRIS, but exercise real route conditions and input.
// Rescue fixtures call the real restore() with its normal defense checks.
export async function exerciseRouteObjective(page,wait,move,mode){
 if(mode==='flight'){
  const launches=await page.evaluate(()=>{
   const s=window.game.scene.getScene('Part2Pilot'),obstacles=[...s.stage.slabs,...(s.branch?.slabs??[])];
   return s.stage.winds.map((w,index)=>{
    const y=Math.max(60,(w.minY??0)+16),bottom=w.maxY??720,margin=100,candidates=[];
    for(let x=w.from+margin;x<=w.to-margin;x+=40){
     const nearby=obstacles.filter(b=>x+margin>b.x&&x-margin<b.x+b.w&&b.y+b.h>y-46);
     if(nearby.some(b=>b.y<y+46))continue;
     candidates.push({index,x,y,clearance:Math.min(bottom-y,...nearby.map(b=>b.y-y-46))});
    }
    candidates.sort((a,b)=>b.clearance-a.clearance||Math.abs(a.x-(w.from+w.to)/2)-Math.abs(b.x-(w.from+w.to)/2));
    if(!candidates.length||candidates[0].clearance<180)throw Error('No safe airborne fixture for current '+index);
    return candidates[0];
   });
  });
  for(const launch of launches){
   const i=launch.index;
   // Practice is cumulative across legitimate attempts. A landing or fall is not
   // a failed route; do not demand a single uninterrupted 0.8-second glide.
   await accumulatePractice(page,wait,move,i,launch.x,launch.y,'Space','jumpHeld',2.5,'Flight');
   await assertCurrentProgress(page,'Flight',i);
  }
 }else if(mode==='swim'){
  const waters=await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').waterZones.map(w=>w.spec));
  for(const [i,water] of waters.entries()){
   await accumulatePractice(page,wait,move,i,(water.from+water.to)/2,510,'ArrowRight','right',2.5,'Swim');
   await assertCurrentProgress(page,'Swim',i);
  }
 }else if(mode==='rescue'){
  const count=await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').rescueTargets.length);
  if(count!==3)throw Error('Expected three designated rescue targets');
  for(let i=0;i<count;i++){
   await wait(i=>{const s=window.game.scene.getScene('Part2Pilot'),f=s.rescueTargets[i];return s.worldId!==9||((s.t+f.x*.001)%4)/4>=.69;},i);
   await page.evaluate(i=>{const s=window.game.scene.getScene('Part2Pilot'),f=s.rescueTargets[i];s.restore(f,s.worldId===10&&f.air?'shot':'pound');},i);
   await wait(i=>window.game.scene.getScene('Part2Pilot').rescueTargets[i].restored,i);
  }
 }
}
export async function activateRouteRelay(page,wait,move,a,i,mode,keyboard=false){
 await move(a.relay.x,a.relay.y+16);
 if(mode==='mechanism'){
  const action=await page.evaluate(i=>window.game.scene.getScene('Part2Pilot').routeRule.actions[i],i);
  if(action!=='hold'){
   if(keyboard){
    await move(a.relay.x-55,a.relay.y+16);
    await page.evaluate(()=>{window.game.scene.getScene('Part2Pilot').player.facing=1;});
    const key=action==='shot'?'c':'x';
    await wait(action=>{const s=window.game.scene.getScene('Part2Pilot');return action==='shot'?s.player.shotCd<=0&&!s.controls.prevShoot:s.player.attackCd<=0&&!s.controls.prevAttack;},action);
    await page.keyboard.down(key);
    try{await wait(action=>{const c=window.game.scene.getScene('Part2Pilot').controls;return action==='shot'?c.prevShoot:c.prevAttack;},action);}
    finally{await page.keyboard.up(key);}
    await wait(action=>{const c=window.game.scene.getScene('Part2Pilot').controls;return action==='shot'?!c.prevShoot:!c.prevAttack;},action);
   }else await page.evaluate(({x,y,action})=>window.game.scene.getScene('Part2Pilot').activateNearby(x,y,5,action),{...a.relay,action});
  }
 }
 try{await wait(i=>window.game.scene.getScene('Part2Pilot').lit.length===i+1,i);}
 catch(error){const state=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),p=s.player;return {world:s.worldId,stage:s.stage.id,action:s.routeRule?.actions?.[s.lit.length],holdTime:s.holdTime,wind:p.wind,x:p.hit.x,y:p.hit.y,velocity:{x:p.body.velocity.x,y:p.body.velocity.y},onGround:p.onGround,lit:s.lit};});throw new Error('Relay '+a.relay.id+' failed: '+JSON.stringify(state),{cause:error});}
}

// A held input can legitimately traverse multiple currents in one attempt.
 // Assert the actual per-zone quotas, not the order of fixture visits.
async function assertCurrentProgress(page,label,index){
 const state=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {progress:Array.from({length:s.practiceCount},(_,i)=>s.routePractice[i]??0),goal:s.routeRule.seconds??1,finished:s.routeFinished};});
 console.log('[practice quotas]',JSON.stringify({label,index,...state}));
 if(!(state.progress[index]>=state.goal))throw Error(label+' current '+index+' incomplete: '+JSON.stringify(state));
 if(state.finished&&(!state.progress.length||state.progress.some(v=>!(v>=state.goal))))throw Error(label+' completed without every current: '+JSON.stringify(state));
}

async function practiceSnapshot(page){
 return page.evaluate(()=>{const s=window.game?.scene.getScene('Part2Pilot'),p=s?.player;if(!p)return {scene:false};return {world:s.worldId,stage:s.stage.id,practice:s.routePractice,time:s.routeTime,count:s.practiceCount,x:p.hit.x,y:p.hit.y,feet:p.body.bottom,ground:p.onGround,gliding:p.gliding,water:p.inWater,jumpHeld:s.controls.jumpHeld,right:s.controls.right,wind:p.wind,velocity:{x:p.body.velocity.x,y:p.body.velocity.y},simulationTime:s.t};}).catch(error=>({error:String(error)}));
}

// Position fixtures only: progress must come from the actual simulation and held
// controls. Bound attempts and require positive progress, not a blind timeout retry.
async function accumulatePractice(page,wait,move,index,x,y,key,control,windowSeconds,label){
 const read=()=>page.evaluate(index=>{const s=window.game.scene.getScene('Part2Pilot');return {value:s.routePractice[index]??0,goal:s.routeRule.seconds??1,t:s.t};},index);
 for(let attempt=1;attempt<=4;attempt++){
  const before=await read();if(before.value>=before.goal)return;
  await page.keyboard.down(key);
  try{
   await wait(control=>window.game.scene.getScene('Part2Pilot').controls[control],control);
   await move(x,y);
   const start=(await read()).t;
   await wait(({index,start,windowSeconds})=>{const s=window.game.scene.getScene('Part2Pilot');return (s.routePractice[index]??0)>=(s.routeRule.seconds??1)||s.t>=start+windowSeconds;},{index,start,windowSeconds});
  }finally{await page.keyboard.up(key);}
  await wait(control=>!window.game.scene.getScene('Part2Pilot').controls[control],control);
  const after=await read();
  console.log('[practice]',JSON.stringify({label,index,attempt,before:before.value,after:after.value,goal:after.goal,x,y}));
  if(after.value>=after.goal)return;
  if(after.value<=before.value)throw Error(label+' current '+index+' made no progress: '+JSON.stringify(await practiceSnapshot(page)));
 }
 throw Error(label+' current '+index+' still incomplete after four attempts: '+JSON.stringify(await practiceSnapshot(page)));
}
