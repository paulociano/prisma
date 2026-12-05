import {worldArtEntries} from '../src/spatial/opal-art.js';
// Preserve authored PNGs. Normalize only generated runtime copies.
import fs from 'node:fs/promises';
import sharp from 'sharp';
import assert from 'node:assert/strict';
export const contracts={iris_idle:[1024,1024,4,4],iris_run:[1536,1024,6,4],iris_jump:[1536,1024,6,4],iris_attack:[1536,1024,6,4],iris_dash:[1536,1024,6,4],fps_staff:[1536,512,4,1],opal_props:[1536,1024,3,2],snow_top:[1024,1024],ice_wall:[1024,1024],sparkle_hover:[1024,1024,4,4]};
const worldEntries=worldArtEntries();for(const {key,spec} of worldEntries)contracts[key]=spec;
const src='public/spatial',out='public/spatial-ready';
const exists=async p=>{try{await fs.access(p);return true;}catch{return false;}};
async function alphaCheck(path,cols,rows){
 const m=await sharp(path).metadata();assert.ok(m.hasAlpha,'source alpha channel required');
 const {data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const x0=Math.round(x*info.width/cols),x1=Math.round((x+1)*info.width/cols),y0=Math.round(y*info.height/rows),y1=Math.round((y+1)*info.height/rows);let clear=0,opaque=0;
  for(let iy=y0;iy<y1;iy++)for(let ix=x0;ix<x1;ix++){const a=data[(iy*info.width+ix)*info.channels+info.channels-1];if(a<5)clear++;if(a>220)opaque++;}
  const area=(x1-x0)*(y1-y0);assert.ok(clear>area*.08&&opaque>area*.015,'invalid alpha/content cell '+x+','+y);
 }
}
await fs.mkdir(out,{recursive:true});const report=[];let errors=0;
for(const [name,[w,h,cols,rows]] of Object.entries(contracts)){
 const entry=worldEntries.find(e=>e.key===name),source=entry?src+'/worlds/w'+entry.world+'/'+entry.name+'.png':src+'/'+name+'.png',target=out+'/'+name+'.png';await fs.rm(target,{force:true});
 if(!await exists(source)){if(entry){errors++;console.error('FAIL missing world asset',name);}report.push({name,status:entry?'failed':'pending'});console.log('PENDING',name);continue;}
 try{
  const m=await sharp(source).metadata();assert.equal(m.format,'png');
  assert.ok(entry?.name==='bg_far'||Math.abs((m.width/m.height)/(w/h)-1)<=.15,'aspect ratio differs by more than 15%; manual review required');
  if(cols)await alphaCheck(source,cols,rows);
  else if(m.hasAlpha){const a=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=a.info.channels-1;i<a.data.length;i+=a.info.channels)assert.equal(a.data[i],255,'texture must be opaque');}
  if(m.width===w&&m.height===h)await fs.copyFile(source,target);
  else if(cols){
   const layers=[],cw=w/cols,ch=h/rows;
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const left=Math.round(x*m.width/cols),top=Math.round(y*m.height/rows),right=Math.round((x+1)*m.width/cols),bottom=Math.round((y+1)*m.height/rows);
    const input=await sharp(source).extract({left,top,width:right-left,height:bottom-top}).resize(cw,ch,{fit:'contain',position:name==='sparkle_hover'?'centre':'south',background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();
    layers.push({input,left:x*cw,top:y*ch});
   }
   await sharp({create:{width:w,height:h,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(layers).png().toFile(target);
  }else await sharp(source).resize(w,h,{fit:'fill'}).removeAlpha().png().toFile(target);
  const final=await sharp(target).metadata();assert.equal(final.width,w);assert.equal(final.height,h);if(cols)await alphaCheck(target,cols,rows);
  const status=m.width===w&&m.height===h?'exact':'normalized';report.push({name,status,source:[m.width,m.height],output:[w,h]});console.log('PASS',name,status,m.width+'x'+m.height+' -> '+w+'x'+h);
 }catch(e){await fs.rm(target,{force:true});errors++;report.push({name,status:'failed',error:e.message});console.error('FAIL',name,e.message);}
}
await fs.mkdir('.debug',{recursive:true});await fs.writeFile('.debug/spatial-assets.json',JSON.stringify(report,null,2));console.log(report.filter(a=>a.status==='exact'||a.status==='normalized').length+'/'+Object.keys(contracts).length+' accepted; visual review still required');if(errors)process.exitCode=1;
