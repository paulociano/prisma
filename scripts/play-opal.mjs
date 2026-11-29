// Browser smoke using the production bundle. Test save and isolated route fixtures
// do NOT claim a full human traversal or a real complete combat run.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright-core';
const out='.debug/opal-play';
fs.mkdirSync(out,{recursive:true});
const report={scenario:'Opala production browser smoke, isolated save, real navigation and input, explicit mechanism fixtures',steps:[],errors:[]};
const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const server=await preview({preview:{port:5203,strictPort:true},logLevel:'error'});
let browser;
try{
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 page.on('pageerror',e=>report.errors.push(String(e)));
 await page.addInitScript(()=>{
  localStorage.setItem('prisma-save-v1',JSON.stringify({finished:true,level:27}));
  localStorage.setItem('prisma-part2-v1',JSON.stringify({opalPreviewCleared:[1,2,3]}));
 });
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:60000});
 const mark=(step,data={})=>{report.steps.push({step,...data});save();};
 const state=()=>page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),p=s.player;return {stage:s.stage.id,x:p.hit.x,y:p.hit.y,feet:p.body.bottom,ground:p.onGround,hp:p.hp,zoom:s.cameras.main.zoom,gates:s.galleryGates.length,foes:s.foes.length,relays:s.relays.length,depth:s.stage.depth??720};});
 const ground=()=>wait(()=>{const s=window.game.scene.getScene('Part2Pilot'),p=s.player;return p&&!p.frozen&&p.onGround&&Math.abs(p.body.velocity.y)<5;});
 const groundAt=y=>wait(y=>{const p=window.game.scene.getScene('Part2Pilot').player;return p.onGround&&Math.abs(p.body.bottom-y)<8&&Math.abs(p.body.velocity.y)<5;},y);
 const active=id=>wait(id=>{const g=window.game,s=g.scene.getScene('Part2Pilot');return g.scene.isActive('Part2Pilot')&&g.scene.isActive('Hud')&&s.stage?.id===id&&!!s.player?.body;},id);
 await page.goto('http://localhost:5203/?debug');
 await wait(()=>window.game?.scene.isActive('Title'));
 await page.waitForTimeout(600);
 await page.keyboard.press('Enter');
 await wait(()=>{const hasText=o=>o.text?.includes('PRISMA II')||o.list?.some(hasText);return window.game.scene.getScene('Title').children.list.some(hasText);});
 mark('chapter selector displayed');
 await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 await wait(()=>window.game.scene.isActive('Map')&&window.game.scene.getScene('Map').chapter===2);
 await page.keyboard.press('Enter');
 await wait(()=>window.game.scene.isActive('WorldMap')&&window.game.scene.getScene('WorldMap').world===8);
 const points=await page.evaluate(()=>window.game.scene.getScene('WorldMap').pts.map(p=>[Math.round(p.x),Math.round(p.y)]));
 assert.deepEqual(points,[[215,521],[468,281],[723,461],[1063,236]]);
 await page.screenshot({path:out+'/map.png'});mark('real title to chapter II to regional map',{points});
 for(let i=0;i<3;i++)await page.keyboard.press('ArrowLeft');
 await page.keyboard.press('Enter');await active(1);await ground();
 const initial=await state();assert.equal(initial.gates,3);assert.ok(initial.foes>=35);mark('8-1 spawn',initial);
 await page.keyboard.down('ArrowRight');
 try{await wait(x=>window.game.scene.getScene('Part2Pilot').player.hit.x>=x,initial.x+90);}finally{await page.keyboard.up('ArrowRight');}
 await ground();const walked=await state();assert.ok(walked.x>initial.x+80);
 await page.keyboard.down('Space');try{await wait(y=>window.game.scene.getScene('Part2Pilot').player.hit.y<y,walked.y-90);}finally{await page.keyboard.up('Space');}
 await ground();mark('real walk and jump',await state());
 await page.screenshot({path:out+'/8-1-start.png'});
 // The previous fixture released jump early and was exposed to combat.
 // Place on the actual pit floor; isolate combat, not the physics or the input.
 const ledge=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),b=s.stage.slabs.find(q=>q.h===24&&q.y===575&&q.x>700&&q.x<900);if(!b)throw Error('missing authored ledge');const x=b.x+b.w/2,f=s.stage.slabs.find(q=>q.h===32&&x>q.x&&x<q.x+q.w&&q.y>b.y);if(!f)throw Error('missing pit floor');s.player.respawn(x,f.y-46);s.player.invuln=30;return {x,y:b.y,floor:f.y};});
 await groundAt(ledge.floor);mark('ledge fixture start',await state());
 await page.keyboard.down('Space');
 try{
  await wait(y=>window.game.scene.getScene('Part2Pilot').player.body.bottom<y-4,ledge.y);
  await wait(()=>window.game.scene.getScene('Part2Pilot').player.body.velocity.y>=0);
 }finally{await page.keyboard.up('Space');}
 await groundAt(ledge.y);mark('one-way landing',await state());
 await page.keyboard.down('ArrowDown');try{await page.keyboard.press('Space',{delay:120});await wait(y=>window.game.scene.getScene('Part2Pilot').player.body.bottom>y+35,ledge.y);}finally{await page.keyboard.up('ArrowDown');}
 await groundAt(ledge.floor);mark('one-way drop-through',await state());
 // Verify real scene gate update with synthetic prerequisite states, not fake player kills.
 const gate=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),g=s.galleryGates[0];s.lit=[...g.row.relayIds];return {open:g.open,relayIds:g.row.relayIds};});
 assert.equal(gate.open,false);await page.waitForTimeout(150);
 assert.equal(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').galleryGates[0].open),false);
 await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),g=s.galleryGates[0];for(const f of s.foes)if(g.row.foes.some(q=>q.x===f.x&&q.y===f.y))f.restored=true;});
 await wait(()=>window.game.scene.getScene('Part2Pilot').galleryGates[0].open);
 mark('gate fixture: crystals alone insufficient, restored creatures unlock');
 const travel=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),link=s.galleryShortcuts[0].spec;s.player.respawn(link.a.x,link.a.y-46);s.player.invuln=30;return link;});
 await groundAt(travel.a.y);await page.keyboard.press('ArrowDown',{delay:100});await groundAt(travel.b.y);assert.ok(Math.abs((await state()).x-travel.b.x)<45);mark('gallery portal forward',await state());
 await page.waitForTimeout(1500);await page.keyboard.press('ArrowDown',{delay:100});await groundAt(travel.a.y);assert.ok(Math.abs((await state()).x-travel.a.x)<45);mark('gallery portal backward',await state());
 // Test actual portal input from a controlled starting position on the lower cave floor.
 const destination=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot'),c=s.stage.caves[0];s.lit=[...s.lit,c.entryRelay,c.lowerRelay,c.upperRelay];s.player.respawn(c.returnX,1274);return c.surface;});
 await ground();await page.screenshot({path:out+'/8-1-cave.png'});await page.keyboard.press('ArrowDown',{delay:120});
 await wait(x=>Math.abs(window.game.scene.getScene('Part2Pilot').player.hit.x-x)<70,destination);
 mark('portal fixture: real down input returns to surface',await state());
 for(const id of [2,3,4]){
  await page.evaluate(id=>{const g=window.game;g.scene.stop('Part2Pilot');g.scene.stop('Hud');g.scene.start('Part2Pilot',{world:8,stage:id});},id);
  await active(id);
  if(id===4){
   for(let n=0;n<12&&await page.evaluate(()=>window.game.scene.isActive('Dialogue'));n++){await page.keyboard.press('Enter');await page.waitForTimeout(200);}
   await wait(()=>!window.game.scene.isActive('Dialogue'));
   const locked=await page.evaluate(()=>{const s=window.game.scene.getScene('Part2Pilot');return {hp:s.crown.hp,remaining:s.crown.remaining,relays:s.relays.length,lit:s.lit.length};});
   assert.equal(locked.hp,6);assert.equal(locked.relays,2);assert.equal(locked.lit,0);
   await page.waitForTimeout(250);
   assert.equal(await page.evaluate(()=>window.game.scene.getScene('Part2Pilot').crown.remaining),locked.remaining);
   mark('8-4 seal prerequisite',locked);
  }else{await ground();const st=await state();assert.equal(st.gates,5);assert.ok(st.foes>=50);mark('8-'+id+' spawn',st);}
  await page.screenshot({path:out+'/8-'+id+'.png'});
 }
 assert.deepEqual(report.errors,[]);report.passed=true;save();
}catch(e){report.passed=false;report.failure=String(e);console.error(JSON.stringify(report,null,2));save();try{const pages=browser?.contexts()[0]?.pages();if(pages?.length)await pages[0].screenshot({path:out+'/failure.png'});}catch{}throw e;}
finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
