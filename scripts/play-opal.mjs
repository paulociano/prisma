// Browser smoke using the production bundle. Test save and isolated route fixtures
// do NOT claim a full human traversal or a real complete combat run.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright-core';
import {exerciseRouteObjective,activateRouteRelay} from './route-objective-fixtures.mjs';
import {openChapterII,sceneReady,menuSnapshot} from './browser-menu-fixtures.mjs';
const out='.debug/opal-play';
fs.mkdirSync(out,{recursive:true});
const report={scenario:'Opala authored journey smoke, fresh Part II save, real map selection and proximity/exit fixtures',steps:[],errors:[]};
const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const server=await preview({preview:{port:5203,strictPort:true},logLevel:'error'});
let browser;
try{
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 let abortRuntime;const runtimeFailure=new Promise((_,reject)=>{abortRuntime=reject;});runtimeFailure.catch(()=>{});
 page.on('pageerror',e=>{report.errors.push(e.stack??String(e));abortRuntime(e);});
 await page.addInitScript(()=>{
  localStorage.setItem('prisma-save-v1',JSON.stringify({finished:true,level:27}));
  localStorage.setItem('prisma-part2-v1',JSON.stringify({}));
 });
 const wait=(fn,arg)=>Promise.race([page.waitForFunction(fn,arg,{timeout:60000}),runtimeFailure]);
 const mark=(step,data={})=>{report.steps.push({step,...data});console.log('[opal-play]',step,JSON.stringify(data));save();};
 const state=()=>page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),p=s.player;return {stage:s.stage.id,x:p.hit.x,y:p.hit.y,feet:p.body.bottom,ground:p.onGround,hp:p.hp,zoom:s.cameras.main.zoom,gates:s.journeyGates.length,foes:s.foes.length,relays:s.relays.length,depth:s.stage.depth??720};});
 const ground=()=>wait(()=>{const s=window.game.scene.getScene('Part2Pilot'),p=s.player;return p&&!p.frozen&&p.onGround&&Math.abs(p.body.velocity.y)<5;});
 const groundAt=y=>wait(y=>{const p=window.game.scene.getScene('Part2Pilot').player;return p.onGround&&Math.abs(p.body.bottom-y)<8&&Math.abs(p.body.velocity.y)<5;},y);
 const active=id=>wait(id=>{const g=window.game,s=g.scene.getScene('Part2Pilot');return g.scene.isActive('Part2Pilot')&&g.scene.isActive('Hud')&&s.stage?.id===id&&!!s.player?.body;},id);
 await page.goto('http://localhost:5203/?debug');
 await openChapterII(page,wait,mark,'pointer');
 await page.keyboard.press('Enter');
 await wait(()=>window.game.scene.isActive('WorldMap')&&window.game.scene.getScene('WorldMap').world===8);
 const points=await page.evaluate(()=>window.game.scene.getScene('WorldMap').pts.map(p=>[Math.round(p.x),Math.round(p.y)]));
 assert.deepEqual(points,[[215,521],[468,281],[723,461],[1063,236]]);
 await sceneReady(wait,'WorldMap');
 await page.screenshot({path:out+'/map.png'});mark('real title to chapter II to regional map',{points});
 await page.keyboard.press('Enter');await active(1);await ground();
   // Real jump input, then a controlled checkpoint-position fixture. Inspect the
   // immediate recovery contract before the next physics tick can mask stale state.
   const recoveryStart=await page.evaluate(()=>{const p=window.game.scene.getScene('Part2Pilot').player;return {x:p.hit.x,y:p.hit.y,hp:p.hp,abilities:[p.canDoubleJump,p.canDash,p.canWallJump,p.canGlide,p.canShoot,p.canPound]};});
   await page.keyboard.down('Space');
   try{await wait(()=>{const p=window.game.scene.getScene('Part2Pilot').player;return p.jumping&&!p.onGround&&p.body.velocity.y<0;});
    const reset=await page.evaluate(({x,y})=>{const p=window.game.scene.getScene('Part2Pilot').player;p.respawn(x,y);return {vx:p.body.velocity.x,vy:p.body.velocity.y,gravity:p.body.allowGravity,gdir:p.gdir,jumping:p.jumping,buffer:p.jumpBuffer,coyote:p.coyote,glide:p.gliding,pound:p.pounding,wall:p.wallSlide,dash:p.dashTime,hp:p.hp,abilities:[p.canDoubleJump,p.canDash,p.canWallJump,p.canGlide,p.canShoot,p.canPound]};},recoveryStart);
    assert.deepEqual(reset,{vx:0,vy:0,gravity:true,gdir:1,jumping:false,buffer:0,coyote:0,glide:false,pound:false,wall:false,dash:0,hp:recoveryStart.hp,abilities:recoveryStart.abilities});
    mark('jump checkpoint recovery',reset);
   }finally{await page.keyboard.up('Space');}
   await ground();

 const move=async(x,y)=>page.evaluate(({x,y})=>{const s=window.game.scene.getScene('Part2Pilot');s.player.respawn(x,y);s.player.invuln=120;},{x,y});
 const openings=[];
 for(const id of [1,2,3]){
  const initial=await state();assert.equal(initial.stage,id);assert.equal(initial.gates,id===2?2:0);mark('8-'+id+' initial',initial);
  const route=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {acts:s.stage.journey,exit:s.stage.exit,mode:s.routeRule.mode};});
  assert.equal(route.acts.length,3);
  const opening=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {slabs:s.stage.slabs.filter(q=>q.x<800),tint:s.bg.tintTopLeft};});openings.push(JSON.stringify(opening));
  if(id===1){
   await page.keyboard.down('ArrowRight');try{await wait(x=>window.game.scene.getScene('Part2Pilot').player.hit.x>=x,initial.x+65);}finally{await page.keyboard.up('ArrowRight');}
   mark('real walking',await state());
  }
  await page.screenshot({path:out+'/8-'+id+'-start.png'});
  // Test out-of-order relay rejection using the actual input handler, not by mutating lit.
  await page.evaluate(({x,y})=>{const s=window.game.scene.getScene('Part2Pilot');s.player.respawn(x,y+16);s.player.invuln=30;},route.acts[2].relay);
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').lit.length),0);
  mark('future crystal remains inactive',{stage:id});
  for(const [i,act] of route.acts.entries()){
   // Explicit position fixture at the authored crystal shelf: tests live activation,
   // progression and gate removal, not full manual traversal.
   await activateRouteRelay(page,wait,move,act,i,route.mode,true);
   if(i<2&&route.mode==='mechanism')await wait(i=>window.game.scene.getScene('Part2Pilot').journeyGates[i].open,i);
   mark('crystal and passage '+(i+1),{stage:id,...await state()});
   await page.screenshot({path:out+'/8-'+id+'-act-'+(i+1)+'.png'});
  }
  await exerciseRouteObjective(page,wait,move,route.mode);
  assert.ok(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').routeFinished));
  await page.evaluate(x=>{const s=window.game.scene.getScene('Part2Pilot');s.player.respawn(x,594);s.player.invuln=30;},route.exit);
  await wait(()=>window.game.scene.getScene('Part2Pilot').complete);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('prisma-part2-v1')));
  assert.ok(saved.opalPreviewCleared.includes(id));
  mark('exit portal and saved progression',{stage:id,saved:saved.opalPreviewCleared});
  await page.screenshot({path:out+'/8-'+id+'-complete.png'});
  await wait(()=>window.game.scene.getScene('Hud').resultReady===true);await page.keyboard.press('Enter');
  await active(id+1);
 }
 for(let n=0;n<12&&await page.evaluate(()=>window.game.scene.isActive('Dialogue'));n++){await page.keyboard.press('Enter');await page.waitForTimeout(200);}
 await wait(()=>!window.game.scene.isActive('Dialogue'));
 assert.equal(new Set(openings).size,3,'distinct stage openings');
 const arena=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {floor:s.slabs.filter(q=>q.body.displayHeight>36).every(q=>!q.body.visible&&!q.top.visible),singleImage:s.arenaBackground?.type==='Image'&&!s.bg,centerX:s.arenaBackground?.x,width:s.arenaBackground?.displayWidth,height:s.arenaBackground?.displayHeight,bodyWidth:s.player.body.width,bodyHeight:s.player.body.height,hitboxAlpha:s.crownDanger.alpha};});
 assert.ok(arena.floor,'arena floor must be collision only');assert.equal(arena.singleImage,true);assert.equal(arena.centerX,640);assert.ok(arena.width>=1279&&arena.height>=719);assert.equal(arena.bodyWidth,40);assert.equal(arena.bodyHeight,92);assert.equal(arena.hitboxAlpha,0);
 mark('arena visual contract',arena);
 const locked=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {hp:s.crown.hp,remaining:s.crown.remaining,relays:s.relays.length,lit:s.lit.length};});
 assert.equal(locked.hp,6);assert.equal(locked.relays,2);assert.equal(locked.lit,0);
 mark('8-4 sanctuary loads after real save progression',locked);
 await page.screenshot({path:out+'/8-4.png'});
 assert.deepEqual(report.errors,[]);report.passed=true;save();
}catch(e){report.passed=false;report.failure=String(e);console.error(JSON.stringify(report,null,2));save();try{const pages=browser?.contexts()[0]?.pages();if(pages?.length)await pages[0].screenshot({path:out+'/failure.png'});}catch{}throw e;}
finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
