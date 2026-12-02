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
  const focusAt=y=>wait(y=>{const g=window.game,s=g.scene.getScene('Title');return g.scene.isActive('Title')&&s.children.list.filter(o=>o.getData?.('menuFocused')===true).length===1&&s.children.list.some(o=>o.y===y&&o.getData?.('menuFocused')===true);},y);
  await focusAt(420);
  await page.keyboard.press('Enter');
  await wait(()=>{const g=window.game,s=g.scene.getScene('Title');return g.scene.isActive('Title')&&s.children.list.some(o=>o.list?.some(c=>c.text?.includes('PRISMA II')));});
  await sceneReady(wait,'Title');
  await focusAt(420);
  const focus=await page.evaluate(()=>{const s=window.game.scene.getScene('Title');const b=s.children.list.find(o=>o.getData?.('menuFocused')===true);return {type:b?.list?.[2]?.type,visible:b?.list?.[2]?.visible,text:b?.list?.[2]?.text};});
  if(focus.type!=='Text'||!focus.visible||focus.text!=='›')throw Error('Invalid non-rectangular menu focus '+JSON.stringify(focus));
  mark('chapter selector ready',await menuSnapshot(page));
  if(method==='pointer'){
   const b=await page.locator('#game canvas').boundingBox();if(!b)throw Error('Canvas unavailable');
   const x=b.x+490*b.width/1280,y=b.y+500*b.height/720;
   await page.mouse.move(x,y);await focusAt(500);await page.mouse.click(x,y);
  }else{
   await page.keyboard.press('ArrowDown');await focusAt(500);
   mark('keyboard selected chapter II',await menuSnapshot(page));
   await page.keyboard.press('Enter');
  }
  await wait(()=>{const g=window.game;return g.scene.isActive('Map')&&g.scene.getScene('Map').chapter===2;});
  await sceneReady(wait,'Map');
  mark('chapter II map ready',await menuSnapshot(page));
 }catch(error){throw new Error('Chapter II navigation failed: '+JSON.stringify(await menuSnapshot(page)),{cause:error});}
}
