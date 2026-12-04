// World 9 route contracts and thermal hazards.
export const AMBER_STAGES=[
 {world:9,name:'9-S1 · Galerias de Âmbar',spawn:[0,0,9],platforms:[[0,6,16,12,0],[0,-6,8,12,0],[0,-17,18,10,0],[-11,-17,4,8,0]],bridges:[],crystals:[[0,0,3],[-5,0,-16],[5,0,-19]],shards:[[6,0,7],[-11,0,-17],[5,0,-15]],optional:{platforms:[3],shard:1,name:'Oficina lateral'},foes:[[5,0,3],[-3,0,-16]],exit:[0,0,-20],vents:[{x:0,y:0,z:-3,r:1.65,period:3.6,phase:0},{x:0,y:0,z:-9,r:1.65,period:3.6,phase:1.8}]},
 {world:9,name:'9-S2 · Chaminés do Equilíbrio',spawn:[0,0,6],platforms:[[0,4,12,12,0],[0,-7,10,8,4],[9,-9,8,8,4.8],[9,-18,10,10,5.6]],bridges:[],crystals:[[0,0,2],[0,4,-7],[9,5.6,-18]],shards:[[-4,0,5],[3,4,-7],[11,5.6,-17]],foes:[[3,0,1],[10,4.8,-10]],exit:[9,5.6,-20],vents:[{x:8,y:4.8,z:-9,r:1.25,period:3.8,phase:0}],lifts:[{x:0,z:-.5,y:0,r:2.1,ceiling:5.6}]},
 {world:9,boss:true,bossKind:'amber',name:'9-S3 · Coração da Fornalha',spawn:[0,0,8],platforms:[[0,-2,22,24,0]],bridges:[],crystals:[[-7,0,3],[7,0,3],[0,0,-10]],shards:[],foes:[],exit:[0,0,-12]}
];
export function ventPhase(v,time){const t=((time+v.phase)%v.period+v.period)%v.period;return t<v.period*.48?'rest':t<v.period*.68?'warning':'active';}
export function liftAt(level,pos){return level.lifts?.find(v=>Math.hypot(pos[0]-v.x,pos[2]-v.z)<=v.r&&pos[1]>=v.y-.2&&pos[1]<v.ceiling)||null;}
export function tickHeat(s,level){for(const v of level.vents||[]){if(ventPhase(v,s.time)!=='active'||s.invuln>0||s.dash>0)continue;if(Math.hypot(s.pos[0]-v.x,s.pos[2]-v.z)<=v.r&&s.pos[1]>=v.y-.2&&s.pos[1]<v.y+1.05){s.hp--;s.invuln=1.05;s.message='Calor intenso: aguarde a ventilação ou salte.';}}}
export const worldOf=l=>l.world||8;
export const bossName=l=>l.bossKind==='nexus'?'A Dissonância':l.bossKind==='obsidian'?'Devorador do Eclipse':l.bossKind==='mercury'?'Soberano dos Reflexos':l.bossKind==='jade'?'Leviatã das Correntes':l.bossKind==='grove'?'Flor do Silêncio':l.bossKind==='amber'?'Coração da Fornalha':'Coroa da Geada';
export const musicKey=(l,complete=false)=>complete&&l.boss?'music_victory_part2':(l.boss?'music_boss_w':'music_w')+worldOf(l);
