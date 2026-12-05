// Real UI navigation with observable focus and transition boundaries.
// Never changes scene, cursor, save or gameplay state directly.
export async function sceneReady(wait,key){
 await wait(key=>{const g=window.game,s=g?.scene.getScene(key);return !!s&&g.scene.isActive(key)&&!s.cameras.main.fadeEffect.isRunning;},key);
}
export async function menuSnapshot(page){
 return page.evaluate(()=>{
  const g=window.game;if(!g)return {game:false};
  const title=g.scene.getScene('Title'),map=g.scene.getScene('Map'),world=g.scene.getScene('WorldMap');
  return {active:g.scene.getScenes(true).map(s=>s.sys.settings.key),titleButtons:title?.children?.list.filter(o=>o.getData?.('menuFocused')!==undefined).map(o=>({y:o.y,focused:o.getData('menuFocused'),label:o.list?.[1]?.text})),entering:title?.data?.get('part2Entering'),transitioning:title?.transitioning,menuTrace:title?.data?.get('menuTrace'),loading:title?.load?.isLoading(),chapter:map?.chapter,cursor:map?.cursor,world:world?.world};
 }).catch(error=>({error:String(error)}));
}
export async function openChapterII(page,wait,mark,method='keyboard'){
 try{
  await page.mouse.move(8,8);
  await sceneReady(wait,'Title');
  const focusAt=(y,label)=>wait(([y,label])=>{const g=window.game,s=g.scene.getScene('Title');return g.scene.isActive('Title')&&!s.transitioning&&s.children.list.filter(o=>o.getData?.('menuFocused')===true).length===1&&s.children.list.some(o=>o.y===y&&o.getData?.('menuFocused')===true&&(!label||o.list?.[1]?.text===label));},[y,label??null]);
  await focusAt(420);
  await page.keyboard.press('Enter');
  // Wait for the actual chapter selector, not the similarly named Spatial shortcut.
  await wait(()=>{const g=window.game,s=g.scene.getScene('Title');return g.scene.isActive('Title')&&!s.transitioning&&s.children.list.some(o=>o.getData?.('menuFocused')!==undefined&&o.list?.[1]?.text==='PRISMA I · Mundos 1–7')&&s.children.list.some(o=>o.getData?.('menuFocused')!==undefined&&o.list?.[1]?.text==='PRISMA II · Mundos 8–14');});
  await sceneReady(wait,'Title');
  await focusAt(420,'PRISMA I · Mundos 1–7');
  mark('chapter selector ready',await menuSnapshot(page));
  if(method==='pointer'){
   const b=await page.locator('#game canvas').boundingBox();if(!b)throw Error('Canvas unavailable');
   const x=b.x+490*b.width/1280,y=b.y+500*b.height/720;
   await page.mouse.move(x,y);await focusAt(500,'PRISMA II · Mundos 8–14');await page.mouse.click(x,y);
  }else{
   await page.keyboard.press('ArrowDown');await focusAt(500,'PRISMA II · Mundos 8–14');
   mark('keyboard selected chapter II',await menuSnapshot(page));
   await page.keyboard.press('Enter');
  }
  await wait(()=>{const g=window.game;return g.scene.isActive('Map')&&g.scene.getScene('Map').chapter===2;});
  await sceneReady(wait,'Map');
  mark('chapter II map ready',await menuSnapshot(page));
 }catch(error){throw new Error('Chapter II navigation failed: '+JSON.stringify(await menuSnapshot(page)),{cause:error});}
}
