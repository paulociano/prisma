// Integration fixture: position IRIS, but exercise real route conditions and input.
// Rescue fixtures call the real restore() with its normal defense checks.
export async function exerciseRouteObjective(page,wait,move,mode){
 if(mode==='flight'){
  const winds=await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').stage.winds);
  for(const [i,wind] of winds.entries()){
   await move((wind.from+wind.to)/2,Math.max(110,(wind.minY??0)-30));
   await page.keyboard.down('Space');
   try{await wait(i=>{const s=window.game.scene.getScene('Part2Pilot');return (s.routePractice[i]??0)>=(s.routeRule.seconds??1);},i);}
   finally{await page.keyboard.up('Space');}
   if(i<winds.length-1&&await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').routeFinished))throw Error('Flight completed without every current');
  }
 }else if(mode==='swim'){
  const waters=await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').waterZones.map(w=>w.spec));
  for(const [i,water] of waters.entries()){
   await move(water.from+170,510);
   await page.keyboard.down('ArrowRight');
   try{await wait(i=>{const s=window.game.scene.getScene('Part2Pilot');return (s.routePractice[i]??0)>=(s.routeRule.seconds??1);},i);}
   finally{await page.keyboard.up('ArrowRight');}
   if(i<waters.length-1&&await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').routeFinished))throw Error('Swim completed without every current');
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
    await page.keyboard.press(action==='shot'?'c':'x');
   }else await page.evaluate(({x,y,action})=>window.game.scene.getScene('Part2Pilot').activateNearby(x,y,5,action),{...a.relay,action});
  }
 }
 try{await wait(i=>window.game.scene.getScene('Part2Pilot').lit.length===i+1,i);}
 catch(error){const state=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),p=s.player;return {world:s.worldId,stage:s.stage.id,action:s.routeRule?.actions?.[s.lit.length],holdTime:s.holdTime,wind:p.wind,x:p.hit.x,y:p.hit.y,velocity:{x:p.body.velocity.x,y:p.body.velocity.y},onGround:p.onGround,lit:s.lit};});throw new Error('Relay '+a.relay.id+' failed: '+JSON.stringify(state),{cause:error});}
}
