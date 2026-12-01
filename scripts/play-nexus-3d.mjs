// Focused renderer integration fixture. Not a proof of campaign traversal or combat balance.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright-core';
const out='.debug/nexus-3d-play';fs.mkdirSync(out,{recursive:true});
const report={scenario:'production bundle, seeded save, real navigation, 3D render, fallback and teardown',steps:[],errors:[]};
const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const mark=(step,data={})=>{report.steps.push({step,...data});save();console.log('[nexus-3d]',step,JSON.stringify(data));};
const server=await preview({preview:{port:5206,strictPort:true},logLevel:'error'});
let browser,page;
try{
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 page=await browser.newPage({viewport:{width:1280,height:720}});
 let rejectRuntime;
 const runtimeFailure=new Promise((_,reject)=>{rejectRuntime=reject;});runtimeFailure.catch(()=>{});
 page.on('pageerror',e=>{report.errors.push(e.stack??String(e));rejectRuntime(e);});
 report.warnings=[];
 page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')report.warnings.push(m.text());});
 await page.addInitScript(()=>{
  localStorage.setItem('prisma-save-v1',JSON.stringify({finished:true,level:27}));
  const full=[1,2,3,4];
  localStorage.setItem('prisma-part2-v1',JSON.stringify({completedWorlds:[8,9,10,11,12,13],opalPreviewCleared:full,amberPreviewCleared:full,grovePreviewCleared:full,jadePreviewCleared:full,mercuryPreviewCleared:full,obsidianCleared:full,nexusCleared:[1,2,3]}));
  localStorage.setItem('prisma-settings-v1',JSON.stringify({quality:'high'}));
 });
 const wait=(fn,arg)=>Promise.race([page.waitForFunction(fn,arg,{timeout:60000}),runtimeFailure]);
 const snapshot=()=>page.evaluate(()=>{
  const g=window.game;if(!g)return {game:false};
  const map=g.scene.getScene('Map'),world=g.scene.getScene('WorldMap'),pilot=g.scene.getScene('Part2Pilot');
  return {active:g.scene.getScenes(true).map(s=>s.sys.settings.key),chapter:map.chapter,cursor:map.cursor,
   worldMap:world.world,stage:pilot.stage?.id,world:pilot.worldId,phase:pilot.bossState?.phase,model:!!pilot.nexus3D,
   save:JSON.parse(localStorage.getItem('prisma-part2-v1')??'{}')};
 });
 const clickGame=async(x,y)=>{const b=await page.locator('#game canvas').boundingBox();assert.ok(b,'Phaser canvas missing');await page.mouse.click(b.x+x*b.width/1280,b.y+y*b.height/720);};
 await page.goto('http://localhost:5206/?debug&nexus3d=1');
 await wait(()=>window.game?.scene.isActive('Title'));await page.waitForTimeout(600);
 await page.keyboard.press('Enter');
 await wait(()=>{const hasText=o=>o.text?.includes('PRISMA II')||o.list?.some(hasText);return window.game.scene.getScene('Title').children.list.some(hasText);});
 // Select the visible chapter button directly rather than depending on two rapid key events.
 await wait(()=>!window.game.scene.getScene('Title').cameras.main.fadeEffect.isRunning);
 mark('chapter menu ready',await snapshot());
 // Pointer focus and keyboard selection must share one visible focus owner.
 const canvas=await page.locator('#game canvas').boundingBox();assert.ok(canvas);
 await page.mouse.move(canvas.x+490*canvas.width/1280,canvas.y+500*canvas.height/720);
 await wait(()=>window.game.scene.getScene('Title').children.list.some(o=>o.y===500&&o.getData?.('menuFocused')===true));
 const focusState=await page.evaluate(()=>window.game.scene.getScene('Title').children.list.filter(o=>o.getData?.('menuFocused')===true).map(o=>o.y));
 assert.deepEqual(focusState,[500]);mark('shared visible menu focus',{focusState});
 await clickGame(490,500);
 await wait(()=>window.game.scene.isActive('Map')&&window.game.scene.getScene('Map').chapter===2);
 const map=await snapshot();mark('chapter II overview',map);
 assert.equal(map.cursor,55,'seeded save should unlock and focus 14-4');
 await wait(()=>!window.game.scene.getScene('Map').cameras.main.fadeEffect.isRunning);
 await clickGame(1030,628);await wait(()=>window.game.scene.isActive('WorldMap')&&window.game.scene.getScene('WorldMap').world===14);
 mark('Nexus world map',await snapshot());
 await wait(()=>!window.game.scene.getScene('WorldMap').cameras.main.fadeEffect.isRunning);
 await page.keyboard.press('Enter');
 await wait(()=>{const g=window.game,s=g.scene.getScene('Part2Pilot');return g.scene.isActive('Part2Pilot')&&s.worldId===14&&s.stage?.id===4&&s.nexusImage?.visible;});
 const state=await page.evaluate(()=>{
  const s=window.game.scene.getScene('Part2Pilot'),t=s.nexusTexture,p=t.getContext().getImageData(0,0,t.width,t.height).data;
  let opaque=0;for(let i=3;i<p.length;i+=4)if(p[i]>20)opaque++;
  return {fragments:s.nexus3D.fragments.length,opaque,officialVisible:s.crownArt.visible,hp:s.bossState.hp};
 });
 assert.equal(state.fragments,7);assert.ok(state.opaque>1000);assert.equal(state.officialVisible,false);assert.equal(state.hp,10);mark('visible 3D texture and unchanged boss HP',state);
 for(let i=0;i<50&&await page.evaluate(()=>window.game.scene.isActive('Dialogue'));i++){await page.keyboard.press('Enter');await page.waitForTimeout(120);}
 await wait(()=>!window.game.scene.isActive('Dialogue'));
 await page.evaluate(()=>{window.game.scene.getScene('Part2Pilot').player.invuln=120;});
 await wait(()=>window.game.scene.getScene('Part2Pilot').bossState.phase==='warning');
 await page.screenshot({path:out+'/warning.png'});
 await wait(()=>window.game.scene.getScene('Part2Pilot').bossState.phase==='exposed');
 await page.screenshot({path:out+'/exposed.png'});
 // Diagnostic browser intervals under software rendering, not a device benchmark.
 const sampleFrames=()=>page.evaluate(()=>new Promise(resolve=>{
  const intervals=[];let last=performance.now();const tick=t=>{intervals.push(t-last);last=t;if(intervals.length<60)requestAnimationFrame(tick);else{intervals.sort((a,b)=>a-b);resolve({median:intervals[30],p95:intervals[56]});}};requestAnimationFrame(tick);
 }));
 const frame=await sampleFrames();mark('diagnostic frame intervals ms',frame);
 await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');s.nexus3D.renderer.forceContextLoss();});
 await wait(()=>{const s=window.game.scene.getScene('Part2Pilot');return !s.nexus3D&&s.crownArt.visible;});
 assert.equal(await page.evaluate(()=>window.game.textures.exists('prisma-nexus-3d-runtime')),false);
 await page.screenshot({path:out+'/fallback.png'});mark('context loss restores official sprite');
 const fallbackFrame=await sampleFrames();mark('sprite fallback frame intervals ms',fallbackFrame);
 report.comparison={three:frame,sprite:fallbackFrame,environment:'software rendering; diagnostic only'};
 await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').leave());
 await wait(()=>window.game.scene.isActive('WorldMap'));
 assert.equal(await page.evaluate(()=>window.game.textures.exists('prisma-nexus-3d-runtime')),false);
 // Reproduce two advances on the last line before Phaser processes scene.stop.
 // Also reopen the same scene to verify shutdown cleanup and callback consumption.
 for(let round=1;round<=2;round++){
  await page.evaluate(()=>{
   const map=window.game.scene.getScene('WorldMap');
   map.scene.launch('Dialogue',{lines:[{who:'iris2',mood:'happy',text:'Luz.'}],onDone:()=>map.data.set('dialogueRegressionDone',(map.data.get('dialogueRegressionDone')??0)+1)});
  });
  await wait(()=>{const g=window.game,d=g.scene.getScene('Dialogue');return g.scene.isActive('Dialogue')&&d.bodyText?.text==='Luz.';});
  await page.evaluate(()=>{
   const d=window.game.scene.getScene('Dialogue');
   d.advance();d.advance();d.advance();
  });
  await wait(()=>!window.game.scene.isActive('Dialogue'));
  assert.equal(await page.evaluate(()=>window.game.scene.getScene('WorldMap').data.get('dialogueRegressionDone')),round,'dialogue completion must fire exactly once per launch');
 }
 mark('dialogue duplicate advance and relaunch safe',{rounds:2,callbacks:2});
 assert.deepEqual(report.errors,[]);report.passed=true;save();
}catch(error){report.passed=false;report.failure=String(error);if(page){report.snapshot=await page.evaluate(()=>{const g=window.game;if(!g)return {game:false};const m=g.scene.getScene('Map'),s=g.scene.getScene('Part2Pilot');return {active:g.scene.getScenes(true).map(x=>x.sys.settings.key),chapter:m.chapter,cursor:m.cursor,world:s.worldId,stage:s.stage?.id,phase:s.bossState?.phase,model:!!s.nexus3D,save:localStorage.getItem('prisma-part2-v1')};}).catch(e=>({error:String(e)}));console.error('[nexus-3d] failure',JSON.stringify({snapshot:report.snapshot,errors:report.errors,warnings:report.warnings}));await page.screenshot({path:out+'/failure.png'}).catch(()=>{});}save();throw error;}
finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
