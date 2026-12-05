// Browser integration smoke for all 28 stages using production bundle.
 // Position fixtures and direct boss hit calls intentionally do NOT prove manual traversal or combat difficulty.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright-core';
import {exerciseRouteObjective,activateRouteRelay} from './route-objective-fixtures.mjs';
import {openChapterII,sceneReady,menuSnapshot} from './browser-menu-fixtures.mjs';
const out='.debug/part2-play';fs.mkdirSync(out,{recursive:true});
const report={scope:'28 stages, actual runtime progression with controlled positioning and boss-hit fixtures',steps:[],errors:[]};
const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const mark=(step,data={})=>{report.steps.push({step,...data});console.log('[part2-play]',step,JSON.stringify(data));save();};
const server=await preview({preview:{port:5204,strictPort:true},logLevel:'error'});
let browser,page;
try{
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 page=await browser.newPage({viewport:{width:1280,height:720}});
 let abortRuntime;
 const runtimeFailure=new Promise((_,reject)=>{abortRuntime=reject;});
 runtimeFailure.catch(()=>{});
 page.on('pageerror',e=>{report.errors.push(e.stack??String(e));abortRuntime(e);});
 await page.addInitScript(()=>{localStorage.setItem('prisma-save-v1',JSON.stringify({finished:true,level:27}));localStorage.removeItem('prisma-part2-v1');});
 const wait=(fn,arg)=>Promise.race([page.waitForFunction(fn,arg,{timeout:90000}),runtimeFailure]);
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('prisma-part2-v1')??'{}'));
 const live=(w,n)=>{mark('enter '+w+'-'+n);return wait(([w,n])=>{const g=window.game,s=g.scene.getScene('Part2Pilot');return g.scene.isActive('Part2Pilot')&&g.scene.isActive('Hud')&&s.worldId===w&&s.stage?.id===n&&!!s.player?.body;},[w,n]);};
 const continueResult=async()=>{await wait(()=>{const g=window.game,h=g.scene.getScene('Hud');return g.scene.isActive('Hud')&&h.resultReady===true;});await page.keyboard.press('Enter');};
 const move=async(x,y)=>page.evaluate(({x,y})=>{const s=window.game.scene.getScene('Part2Pilot');s.player.respawn(x,y);s.player.invuln=120;},{x,y});
 const dialogue=async()=>{for(let i=0;i<40&&await page.evaluate(()=>window.game.scene.isActive('Dialogue'));i++){await page.keyboard.press('Enter');await page.waitForTimeout(120);}await wait(()=>!window.game.scene.isActive('Dialogue'));};
 const clearedKeys=['opalPreviewCleared','amberPreviewCleared','grovePreviewCleared','jadePreviewCleared','mercuryPreviewCleared','obsidianCleared','nexusCleared'];
 await page.goto('http://localhost:5204/?debug');
 // The Spatial shortcut must actually open the independent player from a fresh title.
 const launch=await browser.newPage({viewport:{width:1280,height:720}});try{
  launch.on('pageerror',e=>report.errors.push(e.stack??String(e)));
  await launch.goto('http://localhost:5204/?debug');
  await launch.waitForFunction(()=>{const g=window.game,s=g?.scene.getScene('Title');return !!s&&g.scene.isActive('Title')&&!s.cameras.main.fadeEffect.isRunning&&s.children.list.some(o=>o.list?.[1]?.text==='PRISMA II · Spatial 3D');},null,{timeout:90000});
  const button=await launch.evaluate(()=>{const s=window.game.scene.getScene('Title'),o=s.children.list.find(o=>o.list?.[1]?.text==='PRISMA II · Spatial 3D');return {x:o.x,y:o.y};});
  const box=await launch.locator('#game canvas').boundingBox();assert.ok(box);
  await Promise.all([launch.waitForURL('**/spatial.html',{timeout:90000}),launch.mouse.click(box.x+button.x*box.width/1280,box.y+button.y*box.height/720)]);
  await launch.locator('canvas.world').waitFor({state:'visible',timeout:90000});
  assert.equal(await launch.locator('#error').isVisible(),false);
  mark('independent Spatial shortcut opened from fresh title',{url:launch.url()});
 }finally{await launch.close();}
 await openChapterII(page,wait,mark,'pointer');
 for(let w=8;w<=14;w++){
  await wait(w=>{const g=window.game,m=g.scene.getScene('Map');return g.scene.isActive('Map')&&m.chapter===2&&m.cursor===(w-1)*4;},w);
  await sceneReady(wait,'Map');
  await page.keyboard.press('Enter');
  await wait(w=>window.game.scene.isActive('WorldMap')&&window.game.scene.getScene('WorldMap').world===w,w);
  await sceneReady(wait,'WorldMap');
  mark('regional map '+w,await menuSnapshot(page));
  await page.screenshot({path:out+'/map-'+w+'.png'});
  if(w===8){
   const clickNode=async(index)=>{
    const point=await page.evaluate(i=>{const s=window.game.scene.getScene('WorldMap'),p=s.pts[i];return {x:p.x,y:p.y,width:s.scale.gameSize.width,height:s.scale.gameSize.height};},index);
    const box=await page.locator('#game canvas').boundingBox();assert.ok(box,'map canvas missing');
    await page.mouse.click(box.x+point.x*box.width/point.width,box.y+point.y*box.height/point.height);
   };
   // Fresh Chapter II: locked node cannot change cursor or start a stage.
   await page.keyboard.press('ArrowRight');await clickNode(1);await page.waitForTimeout(350);
   assert.equal(await page.evaluate(()=>{const g=window.game,s=g.scene.getScene('WorldMap');return g.scene.isActive('WorldMap')&&s.cursor===0&&!s.leaving;}),true,'locked node must not navigate');
   await page.keyboard.press('Escape');await sceneReady(wait,'Map');
   assert.equal(await page.evaluate(()=>window.game.scene.getScene('Map').cursor),28,'back preserves stage focus');
   await page.keyboard.press('Enter');await sceneReady(wait,'WorldMap');
   // Selected marker is hidden behind the focus token; its stable target still works.
   await clickNode(0);
   mark('map interaction regression',{locked:true,backFocus:28,selectedPointer:true});
  }else await page.keyboard.press('Enter');
  for(let n=1;n<=3;n++){
   await live(w,n);
   await wait(()=>window.game.scene.getScene('Part2Pilot').player.onGround);
   const route=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {acts:s.stage.journey,exit:s.stage.exit,coins:s.status.coinTotal,shards:s.status.shardTotal,gates:s.journeyGates.length,mode:s.routeRule.mode};});
   assert.equal(route.acts.length,3);assert.equal(route.gates,route.mode==='mechanism'?2:0);assert.equal(route.shards,3);assert.ok(route.coins>0);
   if(route.mode!=='free'){await move(route.exit,594);await page.waitForTimeout(180);
   assert.equal(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').complete),false,'premature exit');}
   await move(route.acts[2].relay.x,route.acts[2].relay.y+16);await page.waitForTimeout(180);
   assert.equal(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').lit.length),0,'future relay bypass');
   const pickups=await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').opalPickups.filter(p=>!p.collected).map(({x,y,id,kind})=>({x,y,id,kind})));
   const coin=pickups.find(p=>p.kind==='coin');assert.ok(coin);await move(coin.x,coin.y);
   await wait(()=>window.game.scene.getScene('Part2Pilot').status.coins>0);
   for(const [i,a] of route.acts.entries()){
    await move(a.checkpoint.x,a.checkpoint.y-46);
    await wait(()=>window.game.scene.getScene('Part2Pilot').player.onGround);
    await activateRouteRelay(page,wait,move,a,i,route.mode);
    if(i<2&&route.mode==='mechanism')await wait(i=>window.game.scene.getScene('Part2Pilot').journeyGates[i].open,i);
   }
   for(const p of pickups.filter(p=>p.kind==='shard')){
    await move(p.x,p.y);
    await wait(id=>JSON.parse(localStorage.getItem('prisma-part2-v1')??'{}').opalShards?.includes(id),p.id);
   }
   mark('practice '+w+'-'+n,{mode:route.mode});
   await exerciseRouteObjective(page,wait,move,route.mode);
   assert.ok(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').routeFinished),'route objective satisfied');
   const recovery=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');s.recoverCheckpoint();return {grace:s.recoveryGrace,shots:s.enemyShots.length,warnings:s.foes.filter(f=>f.warning||f.aim).length,lit:s.lit.length,practice:[...s.routePractice]};});
   assert.equal(recovery.grace,.8,'checkpoint recovery grace');assert.equal(recovery.shots,0);assert.equal(recovery.warnings,0);assert.equal(recovery.lit,3);
   assert.ok(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').routeFinished),'checkpoint lost objective progress');
   mark('checkpoint threat reset '+w+'-'+n,recovery);
   assert.equal(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').lit.length),3,'checkpoint lost restored relays');
   await move(route.exit,594);await wait(()=>window.game.scene.getScene('Part2Pilot').complete);
   assert.ok((await read())[clearedKeys[w-8]].includes(n));
   mark('route '+w+'-'+n,{coins:route.coins,shards:route.shards,mode:route.mode});
   await page.screenshot({path:out+'/'+w+'-'+n+'.png'});
   await continueResult();
  }
  await live(w,4);await dialogue();
  await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');s.player.invuln=120;});
  const hp=await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').bossState.hp);
  for(let i=0;i<hp;i++){
   // Restore sanctuary relays using the actual activation function when required.
   await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');for(const r of s.relays)s.activateNearby(r.spec.x,r.spec.y,5);});
   await wait(()=>['exposed','open'].includes(window.game.scene.getScene('Part2Pilot').bossState.phase));
   const h=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');s.hitBoss('staff');return s.bossState.hp;});
   assert.equal(h,hp-i-1);
   mark('boss hit '+w+'-4',{hp:h});
  }
  await wait(()=>window.game.scene.isActive('Dialogue')||window.game.scene.getScene('Part2Pilot').complete);
  await dialogue();await wait(()=>window.game.scene.getScene('Part2Pilot').complete);
  const p=await read();assert.ok(p.completedWorlds.includes(w));assert.ok(p[clearedKeys[w-8]].includes(4));
  mark('boss '+w+'-4',{memory:p.completedWorlds.length});
  await page.screenshot({path:out+'/'+w+'-4.png'});
  await continueResult();
  await wait(()=>window.game.scene.isActive('Cutscene'));
  const slides=await page.evaluate(()=>window.game.scene.getScene('Cutscene').slides.map(s=>s.tex));
  assert.deepEqual(slides,['cs_w'+w+'_outro','cs_w'+w+'_reward','cs_w'+w+'_transition']);
  mark('cutscene '+w,{slides});
  await page.keyboard.press('Escape');await wait(()=>window.game.scene.isActive('Map'));
 }
 const final=await read();assert.deepEqual(final.completedWorlds,[8,9,10,11,12,13,14]);assert.equal(final.opalShards.length,63);assert.deepEqual(report.errors,[]);
 report.passed=true;report.final=final;save();
}catch(e){report.passed=false;report.failure=String(e);if(page){report.snapshot=await page.evaluate(()=>{const g=window.game;if(!g)return {game:false};const s=g.scene.getScene('Part2Pilot'),h=g.scene.getScene('Hud');return {active:g.scene.getScenes(true).map(x=>x.sys.settings.key),world:s?.worldId,stage:s?.stage?.id,complete:s?.complete,saved:s?.saved,talking:s?.talking,finishing:s?.finishing,lit:s?.lit,boss:s?.bossState,practice:s?.routePractice,hudReady:h?.resultReady,hudShown:h?.resultShown,save:localStorage.getItem('prisma-part2-v1')};}).catch(e=>({error:String(e)}));console.error('[part2-play] failure',JSON.stringify(report.snapshot),report.errors);await page.screenshot({path:out+'/failure.png'}).catch(()=>{});}save();throw e;}
finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
