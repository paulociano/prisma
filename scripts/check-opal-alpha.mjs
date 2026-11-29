// Inspect actual source and delivered alpha, not filenames or assumed RGBA.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root='public/assets',raw='assets/raw';
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const entries=new Map(manifest.sprites.map(e=>[e.key,e]));
const sources=[['w8/bg_mid.png','w8_bg_mid'],['w8/bg_near.png','w8_bg_near'],['w8/tiles_kit.png','w8_tiles'],['w8/props.png','w8_props'],['w8/guardian_ref.png','w8_guardian'],['w8/enemy.png','w8_enemy'],['w8/enemy_alt.png','w8_enemy_alt'],['w8/boss_idle.png','w8_boss_idle'],['w8/boss_attack.png','w8_boss_attack'],['w8/boss_end.png','w8_boss_end'],['w8/boss_projectiles.png','w8_boss_projectiles'],['w8/insignia.png','part2_insignia_8'],['comum/level_objects.png','level_objects'],['comum/secret_portals.png','secret_portals']];
for(const name of ['idle','run','jump','attack','hurt_win','doublejump','dash','glide','wall','swim','shoot','pound'])sources.push(['personagens/figurinos/part2/iris_'+name+'.png','part2_iris_'+(name==='pound'?'pound_air':name)]);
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
 if(!fs.existsSync(path.join(raw,source))||!entry){console.warn('ALPHA REVIEW '+key+': missing source or processed asset');continue;}
 const src=await alpha(path.join(raw,source)),out=await alpha(path.join(root,entry.file));
 const frames=[];
 if(entry.json){const atlas=JSON.parse(fs.readFileSync(path.join(root,entry.json),'utf8'));for(const [id,v] of Object.entries(atlas.frames)){const f=v.frame;frames.push({id,...await alpha(path.join(root,entry.file),{left:f.x,top:f.y,width:f.w,height:f.h})});}}
 const flagged=!src.hasAlpha||src.clear<.005||!out.hasAlpha||out.clear<.005||frames.some(f=>f.clear===0||f.opaque+f.partial===0);
 report.push({key,source:src,processed:out,frames,flagged});
 console.log('ALPHA '+(flagged?'REVIEW':'OK')+' '+key+' sourceClear='+(src.clear*100).toFixed(2)+'% outputClear='+(out.clear*100).toFixed(2)+'% frames='+frames.map(f=>f.id+':'+(f.clear*100).toFixed(1)+'%').join(','));
}
fs.mkdirSync('.debug',{recursive:true});fs.writeFileSync('.debug/opal-alpha-report.json',JSON.stringify(report,null,2));
console.log('Opala alpha audit: '+report.filter(r=>r.flagged).length+' asset(s) need review; no destructive background removal.');
