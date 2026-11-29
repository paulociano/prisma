// Inspect actual source and delivered alpha, not filenames or assumed RGBA.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root='public/assets',raw='assets/raw';
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const entries=new Map(manifest.sprites.map(e=>[e.key,e]));
const sources=[['w8/bg_mid.png','w8_bg_mid'],['w8/bg_near.png','w8_bg_near'],['w8/tiles_kit.png','w8_tiles'],['w8/props.png','w8_props'],['w8/guardian_ref.png','w8_guardian'],['w8/enemy.png','w8_enemy'],['w8/enemy_alt.png','w8_enemy_alt'],['w8/boss_idle.png','w8_boss_idle'],['w8/boss_attack.png','w8_boss_attack'],['w8/boss_end.png','w8_boss_end'],['w8/boss_projectiles.png','w8_boss_projectiles'],['w8/insignia.png','part2_insignia_8'],['comum/level_objects.png','level_objects'],['comum/secret_portals.png','secret_portals']];
for(const name of ['idle','run','jump','attack','hurt_win','doublejump','dash','glide','wall','swim','shoot','pound'])sources.push(['personagens/figurinos/part2/iris_'+name+'.png','part2_iris_'+(name==='pound'?'pound_air':name)]);
sources.push(['personagens/figurinos/part2/iris_pound.png','part2_iris_pound_land']);
const worldFiles=[['bg_mid','bg_mid'],['bg_near','bg_near'],['tiles_kit','tiles'],['props','props'],['guardian_ref','guardian'],['enemy','enemy'],['enemy_alt','enemy_alt'],['boss_idle','boss_idle'],['boss_attack','boss_attack'],['boss_end','boss_end'],['boss_projectiles','boss_projectiles']];
for(let w=9;w<=14;w++){for(const [src,key] of worldFiles)sources.push(['w'+w+'/'+src+'.png','w'+w+'_'+key]);sources.push(['w'+w+'/insignia.png','part2_insignia_'+w]);}
const report=[];
async function alpha(file,region){
 const meta=await sharp(file).metadata();
 let im=sharp(file);if(region)im=im.extract(region);
 const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let clear=0,partial=0,opaque=0;
 for(let i=3;i<data.length;i+=4){if(data[i]===0)clear++;else if(data[i]===255)opaque++;else partial++;}
 const n=info.width*info.height;
 return {hasAlpha:!!meta.hasAlpha,width:info.width,height:info.height,clear:clear/n,partial:partial/n,opaque:opaque/n};
}
for(const [source,key] of sources){
 const entry=entries.get(key);
 if(!fs.existsSync(path.join(raw,source))||!entry){report.push({key,flagged:true,missing:true});console.warn('ALPHA REVIEW '+key+': missing source or processed asset');continue;}
 const src=await alpha(path.join(raw,source)),out=await alpha(path.join(root,entry.file));
 const frames=[];
 if(entry.json){const atlas=JSON.parse(fs.readFileSync(path.join(root,entry.json),'utf8'));for(const [id,v] of Object.entries(atlas.frames)){const f=v.frame;frames.push({id,...await alpha(path.join(root,entry.file),{left:f.x,top:f.y,width:f.w,height:f.h})});}}
 const expected={tiles:12,props:9,guardian:8,boss_idle:4,boss_attack:6,boss_end:4,boss_projectiles:6,enemy:6,enemy_alt:6,level_objects:8,secret_portals:8}[key.replace(/^w(?:8|9|1[0-4])_/,'')];
 const flagged=(expected!==undefined&&frames.length!==expected)||!src.hasAlpha||src.clear<.005||!out.hasAlpha||out.clear<.005||frames.some(f=>f.clear===0||f.opaque+f.partial===0);
 report.push({key,source:src,processed:out,expectedFrames:expected,frames,flagged});
 console.log('ALPHA '+(flagged?'REVIEW':'OK')+' '+key+' sourceClear='+(src.clear*100).toFixed(2)+'% outputClear='+(out.clear*100).toFixed(2)+'% frames='+frames.map(f=>f.id+':'+(f.clear*100).toFixed(1)+'%').join(','));
}
for(const key of Array.from({length:7},(_,i)=>i+8).flatMap(w=>['w'+w+'_bg_far','w'+w+'_ground','w'+w+'_boss_arena','w'+w+'_map','cs_w'+w+'_outro','cs_w'+w+'_reward','cs_w'+w+'_transition'])){
 const e=entries.get(key);if(!e){report.push({key,missing:true,flagged:true});console.warn('OPAQUE REVIEW '+key+': missing');continue;}const out=await alpha(path.join(root,e.file));const flagged=out.clear+out.partial>.005;report.push({key,expectedOpaque:true,processed:out,flagged});console.log('OPAQUE '+(flagged?'REVIEW':'OK')+' '+key+' opacity='+(out.opaque*100).toFixed(2)+'%');
}
fs.mkdirSync('.debug',{recursive:true});fs.writeFileSync('.debug/opal-alpha-report.json',JSON.stringify(report,null,2));
console.log('Part II alpha audit: '+report.filter(r=>r.flagged&&!r.missing).length+' present asset(s) need review; '+report.filter(r=>r.missing).length+' missing or not processed; no destructive background removal.');
