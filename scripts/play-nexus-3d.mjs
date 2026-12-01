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
 page.on('pageerror',e=>report.errors.push(e.stack??String(e)));
 await page.addInitScript(()=>{
  localStorage.setItem('prisma-save-v1',JSON.stringify({finished:true,level:27}));
  const full=[1,2,3,4];
  localStorage.setItem('prisma-part2-v1',JSON.stringify({completedWorlds:[8,9,10,11,12,13],opalPreviewCleared:full,amberPreviewCleared:full,grovePreviewCleared:full,jadePreviewCleared:full,mercuryPreviewCleared:full,obsidianCleared:full,nexusCleared:[1,2,3]}));
  localStorage.setItem('prisma-settings-v1',JSON.stringify({quality:'high'}));
 });
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:60000});
 await page.goto('http://localhost:5206/?debug&nexus3d=1');
 await wait(()=>window.game?.scene.isActive('Title'));await page.waitForTimeout(600);
 await page.keyboard.press('Enter');
 await wait(()=>{const hasText=o=>o.text?.includes('PRISMA II')||o.list?.some(hasText);return window.game.scene.getScene('Title').children.list.some(hasText);});
 await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 await wait(()=>window.game.scene.isActive('Map')&&window.game.scene.getScene('Map').chapter===2&&window.game.scene.getScene('Map').cursor===55);
 await page.keyboard.press('Enter');await wait(()=>window.game.scene.isActive('WorldMap')&&window.game.scene.getScene('WorldMap').world===14);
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
 await wait(()=>window.game.scene.getScene('Part2Pilot').bossState.phase==='warning');
 await page.screenshot({path:out+'/warning.png'});
 await wait(()=>window.game.scene.getScene('Part2Pilot').bossState.phase==='exposed');
 await page.screenshot({path:out+'/exposed.png'});
 // Diagnostic browser intervals under software rendering, not a device benchmark.
 const frame=await page.evaluate(()=>new Promise(resolve=>{
  const intervals=[];let last=performance.now();const tick=t=>{intervals.push(t-last);last=t;if(intervals.length<60)requestAnimationFrame(tick);else{intervals.sort((a,b)=>a-b);resolve({median:intervals[30],p95:intervals[56]});}};requestAnimationFrame(tick);
 }));
 mark('diagnostic frame intervals ms',frame);
 await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');s.nexus3D.renderer.forceContextLoss();});
 await wait(()=>{const s=window.game.scene.getScene('Part2Pilot');return !s.nexus3D&&s.crownArt.visible;});
 assert.equal(await page.evaluate(()=>window.game.textures.exists('prisma-nexus-3d-runtime')),false);
 await page.screenshot({path:out+'/fallback.png'});mark('context loss restores official sprite');
 await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').leave());
 await wait(()=>window.game.scene.isActive('WorldMap'));
 assert.equal(await page.evaluate(()=>window.game.textures.exists('prisma-nexus-3d-runtime')),false);
 assert.deepEqual(report.errors,[]);report.passed=true;save();
}catch(error){report.passed=false;report.failure=String(error);save();await page?.screenshot({path:out+'/failure.png'}).catch(()=>{});throw error;}
finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
