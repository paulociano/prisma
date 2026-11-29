import sharp from 'sharp';
const file='assets/raw/w8/world_map.png';
const meta=await sharp(file).metadata();
const jpg=await sharp(file).resize({width:512}).flatten({background:'#111111'}).jpeg({quality:72}).toBuffer();
console.log('OPAL_MAP_SIZE='+meta.width+'x'+meta.height);
const b64=jpg.toString('base64');for(let i=0;i<b64.length;i+=2000)console.log('OPAL_MAP_PREVIEW_'+String(i/2000).padStart(3,'0')+'='+b64.slice(i,i+2000));
