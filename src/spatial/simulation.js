import {surfaceContains} from './footprint.js';
import {newCrown,tickCrown,hitCrown,restoreCrown,CROWN} from './boss.js';
import {AMBER_STAGES,liftAt,tickHeat,bossName} from './amber.js';
import {GROVE_STAGES,lightState,updateLight,tickShadow} from './grove.js';
import {JADE_STAGES,waterAt,swimStep} from './jade.js';
import {MERCURY_STAGES,mirrorState,rotateMirror,crystalUnlocked} from './mercury.js';
import {OBSIDIAN_STAGES,eclipseState,attuneEclipse,eclipseUnlocked,tickSun} from './obsidian.js';
import {NEXUS_STAGES,nexusLightUnlocked} from './nexus.js';
import {ABILITY,abilityState,resetAbilities,tickAbilities,startGuard,startPound,updateGlide,finishPound} from './abilities.js';
import {SHOT,shotOrigin,shotDirection,firstImpact,spawnShot,advanceShots} from './projectile.js';
// PRISMA Spatial: deterministic simulation, no rendering or DOM.
export const STEP=1/120;
export const STAGES=[
 {name:'8-S1 · Trilhas da Geada',spawn:[0,0,6],platforms:[[-1,5,12,16,0],[3,-13,12,12,.8],[-2,-26,14,10,1.6],[-10,8,6,6,0],[-10,1,6,8,0]],optional:{platforms:[3,4],shard:0,name:'Refúgio dos Cristais'},bridges:[[0,-4,4,6,.2],[1,-20,4,4,1]],crystals:[[0,0,0],[6,.8,-14],[-4,1.6,-27]],shards:[[-11,0,7],[0,.8,-11],[3,1.6,-26]],foes:[[3,0,1],[1,.8,-15]],exit:[-2,1.6,-29]},
 {name:'8-S2 · Mirante de Opala',spawn:[0,0,5],platforms:[[0,5,12,14,0],[-10,-7,11,10,.6],[1,-17,12,12,1.4],[-18,-7,5,8,1.4],[16,5,4,7,0]],flight:{platform:4,shard:3,name:'Ilha do Vento'},optional:{platforms:[3,4],shard:1,name:'Varanda Glacial'},bridges:[[-5,-2,5,4,.2],[-5,-13,5,5,.8]],crystals:[[-3,0,2],[-12,.6,-8],[2,1.4,-19]],shards:[[4,0,5],[-18,1.4,-7],[4,1.4,-16],[16,0,5]],foes:[[2,0,0],[-10,.6,-9]],exit:[1,1.4,-21]},
 {name:'8-S3 · Santuário da Coroa da Geada',boss:true,spawn:[0,0,8],platforms:[[0,-2,22,24,0]],bridges:[],crystals:[[-7,0,3],[7,0,3],[0,0,-10]],shards:[],foes:[],exit:[0,0,-12]},
 ...AMBER_STAGES,...GROVE_STAGES,...JADE_STAGES,...MERCURY_STAGES,...OBSIDIAN_STAGES,...NEXUS_STAGES
].map(l=>l.boss?{...l,platforms:l.platforms.map(p=>[...p,l.world||8])}:l);
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export function createState(stage=0){const level=STAGES[stage];return {...abilityState(),...lightState(),...mirrorState(level),...eclipseState(),stage,pos:[...level.spawn],checkpoint:[...level.spawn],vel:[0,0,0],grounded:true,jumps:0,dash:0,cooldown:0,attack:0,shotCooldown:0,shots:[],impact:null,hp:3,invuln:0,lit:0,shards:[],rescued:[],restoredFoes:{},time:0,deaths:0,complete:false,facing:[0,-1],boss:level.boss?newCrown(level.bossKind):null,thermalLift:false,swimming:false,message:level.boss?'Acenda os cristais do santuário.':'Encontre o primeiro cristal.'};}
export function surfaces(s){let l=STAGES[s.stage];return [...l.platforms,...l.bridges.slice(0,Math.min(s.lit,2)),...(l.lightBridges||[]).filter((_,i)=>s.revealed.includes(i)).map(b=>b.surface),...(l.puzzles||[]).filter((_,i)=>s.solved.includes(i)).map(p=>p.bridge),...(l.eclipseGates||[]).filter((_,i)=>s.attuned.includes(i)).map(g=>g.bridge)];}
export function contains(p,x,z,r=0){return surfaceContains(p,x,z,r);}
export function respawn(s){resetAbilities(s);s.light=0;s.lightCooldown=0;s.thermalLift=false;s.swimming=false;s.shots=[];s.shotCooldown=0;s.impact=null;if(s.boss){s.boss=newCrown(STAGES[s.stage].bossKind);s.revealed=[];s.lit=0;s.checkpoint=[...STAGES[s.stage].spawn];s.complete=false;}s.pos=[...s.checkpoint];s.vel=[0,0,0];s.grounded=true;s.hp=3;s.invuln=1;s.jumps=0;s.dash=0;s.cooldown=0;s.attack=0;s.deaths++;s.message='Checkpoint recuperado.';}
export function foePosition(s,i){if(s.restoredFoes[i])return [...s.restoredFoes[i].pos];let p=STAGES[s.stage].foes[i];return [p[0]+Math.sin(s.time*1.4+i)*.9,p[1],p[2]];}
function restoreCrystal(s,index){const l=STAGES[s.stage];if(index!==s.lit||index>=l.crystals.length){s.message='Restaure os cristais na ordem indicada.';return false;}if(!crystalUnlocked(s,l,index)){s.message='Alinhe primeiro os espelhos.';return false;}if(!eclipseUnlocked(s,l,index)){s.message='Sintonize o monólito durante o eclipse.';return false;}if(!nexusLightUnlocked(s,l,index)){s.message='Revele primeiro o canal de luz com L.';return false;}const p=l.crystals[s.lit];s.lit++;if(!s.boss)s.checkpoint=[...p];s.message=s.boss?(s.lit===3?bossName(l)+' despertou!':'Cristal do santuário restaurado.'):(s.lit===3?'Portal liberado!':l.eclipseGates?'Cristal restaurado. Sintonize o monólito na sombra total.':l.puzzles?'Cristal restaurado. Alinhe os espelhos com F.':l.lightBridges?'Cristal restaurado. Use L perto da lanterna.':l.bridges.length?'Cristal restaurado. Ponte liberada!':'Cristal restaurado.');return true;}
export function foeFrame(s,i){const r=s.restoredFoes[i];return r?s.time-r.at<.18?4:5:Math.floor(s.time*5)%4;}
function restoreFoe(s,i){if(s.rescued.includes(i))return false;s.restoredFoes[i]={pos:foePosition(s,i),at:s.time};s.rescued.push(i);s.message='Criatura restaurada!';return true;}
export function projectileTargets(s){const l=STAGES[s.stage],out=l.crystals.flatMap((p,i)=>i<s.lit?[]:[{kind:'crystal',index:i,pos:[p[0],p[1]+1,p[2]],radius:.62}]);for(let i=0;i<l.foes.length;i++)if(!s.rescued.includes(i)){const p=foePosition(s,i);out.push({kind:'foe',index:i,pos:[p[0],p[1]+.72,p[2]],radius:.58});}if(s.boss&&!s.boss.restored)out.push({kind:'boss',index:0,pos:[CROWN.x,1.3,CROWN.z],radius:1.15});return out;}
export function previewShot(s,aim){const start=shotOrigin(s),dir=shotDirection(aim),end=start.map((v,i)=>v+dir[i]*SHOT.range),hit=firstImpact(start,end,surfaces(s),projectileTargets(s));return hit||{pos:end,kind:'range'};}
function applyProjectile(s,hit){if(hit.kind==='crystal')return restoreCrystal(s,hit.index);if(hit.kind==='foe')return restoreFoe(s,hit.index);if(hit.kind==='boss')return restoreCrown(s);return false;}
export function interact(s,kind='staff',aim=s.facing){
 if(s.complete)return false;const l=STAGES[s.stage],r=kind==='shot'?7:kind==='staff'?2.25:1.7;
 const hit=p=>{const dx=p[0]-s.pos[0],dz=p[2]-s.pos[2],d=Math.hypot(dx,dz);if(dist(p,s.pos)>r||Math.abs(p[1]-s.pos[1])>1.6)return false;return kind==='interact'||d<.9||(dx*aim[0]+dz*aim[1])/Math.max(.001,d)>(kind==='shot'?.87:.15);};
 if(kind==='interact'&&attuneEclipse(s,l))return true;
 if(kind==='interact'&&rotateMirror(s,l))return true;
 if(s.lit<l.crystals.length&&hit(l.crystals[s.lit]))return restoreCrystal(s,s.lit);
 for(let i=0;i<l.foes.length;i++)if(!s.rescued.includes(i)&&hit(foePosition(s,i)))return restoreFoe(s,i);
 if(s.boss)return hitCrown(s,kind,aim);
 return false;
}
function resolvePound(s){const l=STAGES[s.stage],near=p=>Math.hypot(p[0]-s.pos[0],p[2]-s.pos[2])<=ABILITY.poundRadius&&Math.abs(p[1]-s.pos[1])<.65;finishPound(s);let n=0;if(s.lit<l.crystals.length&&near(l.crystals[s.lit]))n+=Number(restoreCrystal(s,s.lit));for(let i=0;i<l.foes.length;i++)if(near(foePosition(s,i)))n+=Number(restoreFoe(s,i));if(s.boss&&near([CROWN.x,0,CROWN.z]))n+=Number(restoreCrown(s));if(!n)s.message='Impacto prismático.';}
export function step(s,dt,input={}){
 if(s.complete)return;const l=STAGES[s.stage];s.time+=dt;updateLight(s,l,dt,input.light);tickAbilities(s,dt);s.shotCooldown=Math.max(0,s.shotCooldown-dt);if(s.impact){s.impact.ttl-=dt;if(s.impact.ttl<=0)s.impact=null;}s.cooldown=Math.max(0,s.cooldown-dt);s.attack=Math.max(0,s.attack-dt);s.invuln=Math.max(0,s.invuln-dt);
 let x=input.x||0,z=input.z||0,n=Math.hypot(x,z);if(n>1){x/=n;z/=n;}if(n>.05)s.facing=[x/Math.max(1e-6,Math.hypot(x,z)),z/Math.max(1e-6,Math.hypot(x,z))];
 const wet=!!waterAt(l,s.pos);s.swimming=wet;if(input.guard&&!wet)startGuard(s);
 if(input.jump&&!wet&&!s.pound&&s.poundCooldown===0&&(s.grounded||s.jumps<2)){s.guard=0;s.vel[1]=6.8;s.grounded=false;s.jumps++;}
 if(input.dash&&!s.pound&&s.poundCooldown===0&&s.cooldown===0){s.guard=0;s.dash=.19;s.cooldown=.65;}
 if(input.pound&&!wet)startPound(s);
 updateGlide(s,dt,input);const lift=input.glide&&!s.pound?liftAt(l,s.pos):null;s.thermalLift=!!lift;if(lift){s.glide=true;s.grounded=false;}
 if((input.staff||input.shot)&&!s.pound&&s.poundCooldown===0&&s.guard<=0){const aim=input.aim||s.facing,n=Math.hypot(...aim);if(n>.01)s.facing=[aim[0]/n,aim[1]/n];if(input.shot){if(spawnShot(s,input.aim3||[s.facing[0],0,s.facing[1]])){s.attack=.28;s.attackKind='shot';}}else if(s.attack<=0){s.attack=.28;s.attackKind='staff';interact(s,'staff',s.facing);}}
 if(input.interact&&!s.pound&&s.poundCooldown===0)interact(s,'interact');
 const speed=s.pound||s.poundCooldown>0?0:s.dash>0?13:s.guard>0?2:s.glide?ABILITY.glideSpeed:4.8;s.dash=Math.max(0,s.dash-dt);s.vel[0]=(s.dash>0?s.facing[0]:x)*speed;s.vel[2]=(s.dash>0?s.facing[1]:z)*speed;
 const boxes=surfaces(s),oldY=s.pos[1];if(!swimStep(s,l,dt,input,x,z,boxes,contains)){
 // Elevated sides stop ground-level movement; top surfaces support landing.
 for(const axis of [0,2]){const next=[...s.pos];next[axis]+=s.vel[axis]*dt;const blocked=boxes.some(b=>contains(b,next[0],next[2],.18)&&!contains(b,s.pos[0],s.pos[2],.18)&&b[4]>oldY+.24&&b[4]-.8<oldY+1.15);if(!blocked)s.pos[axis]=next[axis];}
 if(s.pound)s.vel[1]=-ABILITY.poundSpeed;else{s.vel[1]-=18*dt;if(lift)s.vel[1]=Math.min(6,Math.max(3.5,s.vel[1]+24*dt));else if(s.glide)s.vel[1]=Math.max(s.vel[1],-ABILITY.glideFall);}let newY=oldY+s.vel[1]*dt;s.grounded=false;
 if(s.vel[1]<=0){const land=boxes.filter(b=>contains(b,s.pos[0],s.pos[2],.12)&&oldY>=b[4]-.05&&newY<=b[4]).sort((a,b)=>b[4]-a[4])[0];if(land){newY=land[4];s.vel[1]=0;s.grounded=true;s.jumps=0;}}
 s.pos[1]=newY;if(s.grounded){s.glide=false;s.glideFuel=ABILITY.glideMax;if(s.pound)resolvePound(s);}}else{s.glideFuel=ABILITY.glideMax;}
 for(let i=0;i<l.shards.length;i++)if(!s.shards.includes(i)&&dist(s.pos,l.shards[i])<.75){s.shards.push(i);s.message='Fragmento coletado!';}
 for(let i=0;i<l.foes.length;i++)if(!s.rescued.includes(i)&&s.invuln===0&&dist(s.pos,foePosition(s,i))<.85){s.hp--;s.invuln=1;s.message='Cuidado com a criatura desbotada.';}
 tickHeat(s,l);tickShadow(s,l);tickSun(s,l);tickCrown(s,dt);
 advanceShots(s,dt,surfaces(s),()=>projectileTargets(s),hit=>applyProjectile(s,hit));
 if(s.pos[1]<-7||s.hp<=0){respawn(s);return;}
 if(s.lit===3&&(!s.boss||s.boss.restored)&&dist(s.pos,l.exit)<1.35){s.complete=true;s.shots=[];s.impact=null;s.glide=false;s.guard=0;s.pound=false;s.light=0;s.message=l.boss?(l.world===14?'Memória da Harmonia restaurada! As sete cores encontraram seu lugar.':l.world===13?'Memória da Coragem restaurada!':l.world===12?'Memória da Singularidade restaurada!':l.world===11?'Memória da Liberdade restaurada!':l.world===10?'Memória da Autenticidade restaurada!':l.world===9?'Memória do Equilíbrio restaurada!':'Memória da Transformação restaurada!'):'Percurso concluído!';}
}
export function advance(s){return s.complete&&s.stage+1<STAGES.length?createState(s.stage+1):null;}
