import fs from 'node:fs';
import assert from 'node:assert/strict';
const manifest=JSON.parse(fs.readFileSync('public/assets/manifest.json','utf8'));
const entries=new Map(manifest.sprites.map(s=>[s.key,s]));
const images=['bg_far','bg_mid','bg_near','ground','map','boss_arena'];
const atlases={tiles:12,props:9,guardian:8,boss_idle:4,boss_attack:6,boss_end:4,boss_projectiles:6,enemy:6,enemy_alt:6};
const errors=[];
function verify(key,count){
 const s=entries.get(key);
 if(!s){errors.push(key+': missing manifest entry');return;}
 if(!fs.existsSync('public/assets/'+s.file))errors.push(key+': missing generated image');
 if(count!==undefined){
  if(s.type!=='atlas'||s.frames!==count||!s.json||!fs.existsSync('public/assets/'+s.json)){errors.push(key+': expected '+count+' atlas frames');return;}
  const atlas=JSON.parse(fs.readFileSync('public/assets/'+s.json,'utf8'));
  for(let i=0;i<count;i++)if(!Object.hasOwn(atlas.frames,String(i)))errors.push(key+': missing frame '+i);
 }
}
for(let world=8;world<=14;world++){
 for(const name of images)verify('w'+world+'_'+name);
 for(const [name,count] of Object.entries(atlases))verify('w'+world+'_'+name,count);
 verify('part2_insignia_'+world);
 for(const kind of ['outro','reward','transition'])verify('cs_w'+world+'_'+kind);
}
assert.deepEqual(errors,[],'Chapter II generated asset errors');
console.log('Chapter II: 133 processed assets verified in the generated manifest.');
