import {newCrown,tickCrown,hitCrown} from './boss.js';
// PRISMA Spatial: deterministic simulation, no rendering or DOM.
export const STEP=1/120;
export const STAGES=[
 {name:'8-S1 · Trilhas da Geada',spawn:[0,0,6],platforms:[[-1,5,12,16,0],[3,-13,12,12,.8],[-2,-26,14,10,1.6]],bridges:[[0,-4,4,6,.2],[1,-20,4,4,1]],crystals:[[0,0,0],[6,.8,-14],[-4,1.6,-27]],shards:[[-4,0,5],[0,.8,-11],[3,1.6,-26]],foes:[[3,0,1],[1,.8,-15]],exit:[-2,1.6,-29]},
 {name:'8-S2 · Mirante de Opala',spawn:[0,0,5],platforms:[[0,5,12,14,0],[-10,-7,11,10,.6],[1,-17,12,12,1.4]],bridges:[[-5,-2,5,4,.2],[-5,-13,5,5,.8]],crystals:[[-3,0,2],[-12,.6,-8],[2,1.4,-19]],shards:[[4,0,5],[-8,.6,-6],[4,1.4,-16]],foes:[[2,0,0],[-10,.6,-9]],exit:[1,1.4,-21]},
 {name:'8-S3 · Santuário da Coroa da Geada',boss:true,spawn:[0,0,8],platforms:[[0,-2,22,24,0]],bridges:[],crystals:[[-7,0,3],[7,0,3],[0,0,-10]],shards:[],foes:[],exit:[0,0,-12]}
];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export function createState(stage=0){const level=STAGES[stage];return {stage,pos:[...level.spawn],checkpoint:[...level.spawn],vel:[0,0,0],grounded:true,jumps:0,dash:0,cooldown:0,attack:0,hp:3,invuln:0,lit:0,shards:[],rescued:[],time:0,deaths:0,complete:false,facing:[0,-1],boss:level.boss?newCrown():null,message:level.boss?'Acenda os cristais do santuário.':'Encontre o primeiro cristal.'};}
export function surfaces(s){let l=STAGES[s.stage];return [...l.platforms,...l.bridges.slice(0,Math.min(s.lit,2))];}
export function contains(p,x,z,r=0){return Math.abs(x-p[0])<=p[2]/2+r&&Math.abs(z-p[1])<=p[3]/2+r;}
export function respawn(s){if(s.boss){s.boss=newCrown();s.lit=0;s.checkpoint=[...STAGES[s.stage].spawn];s.complete=false;}s.pos=[...s.checkpoint];s.vel=[0,0,0];s.grounded=true;s.hp=3;s.invuln=1;s.jumps=0;s.dash=0;s.cooldown=0;s.attack=0;s.deaths++;s.message='Checkpoint recuperado.';}
export function foePosition(s,i){let p=STAGES[s.stage].foes[i];return [p[0]+Math.sin(s.time*1.4+i)*.9,p[1],p[2]];}
export function interact(s,kind='staff',aim=s.facing){
 if(s.complete)return false;const l=STAGES[s.stage],r=kind==='shot'?7:kind==='staff'?2.25:1.7;
 const hit=p=>{const dx=p[0]-s.pos[0],dz=p[2]-s.pos[2],d=Math.hypot(dx,dz);if(dist(p,s.pos)>r||Math.abs(p[1]-s.pos[1])>1.6)return false;return kind==='interact'||d<.9||(dx*aim[0]+dz*aim[1])/Math.max(.001,d)>(kind==='shot'?.87:.15);};
 if(s.lit<l.crystals.length&&hit(l.crystals[s.lit])){const p=l.crystals[s.lit];s.lit++;if(!s.boss)s.checkpoint=[...p];s.message=s.boss?(s.lit===3?'A Coroa despertou!':'Cristal do santuário restaurado.'):(s.lit===3?'Portal liberado!':'Cristal restaurado. Ponte liberada!');return true;}
 for(let i=0;i<l.foes.length;i++)if(!s.rescued.includes(i)&&hit(foePosition(s,i))){s.rescued.push(i);s.message='Criatura restaurada!';return true;}
 if(s.boss)return hitCrown(s,kind,aim);
 return false;
}
export function step(s,dt,input={}){
 if(s.complete)return;const l=STAGES[s.stage];s.time+=dt;s.cooldown=Math.max(0,s.cooldown-dt);s.attack=Math.max(0,s.attack-dt);s.invuln=Math.max(0,s.invuln-dt);
 let x=input.x||0,z=input.z||0,n=Math.hypot(x,z);if(n>1){x/=n;z/=n;}if(n>.05)s.facing=[x/Math.max(1e-6,Math.hypot(x,z)),z/Math.max(1e-6,Math.hypot(x,z))];
 if(input.jump&&(s.grounded||s.jumps<2)){s.vel[1]=6.8;s.grounded=false;s.jumps++;}
 if(input.dash&&s.cooldown===0){s.dash=.19;s.cooldown=.65;}
 if(input.staff||input.shot){const aim=input.aim||s.facing,n=Math.hypot(...aim);if(n>.01)s.facing=[aim[0]/n,aim[1]/n];s.attack=.28;s.attackKind=input.shot?'shot':'staff';interact(s,s.attackKind,s.facing);}
 if(input.interact)interact(s,'interact');
 const speed=s.dash>0?13:4.8;s.dash=Math.max(0,s.dash-dt);s.vel[0]=(s.dash>0?s.facing[0]:x)*speed;s.vel[2]=(s.dash>0?s.facing[1]:z)*speed;
 const boxes=surfaces(s),oldY=s.pos[1];
 // Elevated sides stop ground-level movement; top surfaces support landing.
 for(const axis of [0,2]){const next=[...s.pos];next[axis]+=s.vel[axis]*dt;const blocked=boxes.some(b=>contains(b,next[0],next[2],.18)&&!contains(b,s.pos[0],s.pos[2],.18)&&b[4]>oldY+.24&&b[4]-.8<oldY+1.15);if(!blocked)s.pos[axis]=next[axis];}
 s.vel[1]-=18*dt;let newY=oldY+s.vel[1]*dt;s.grounded=false;
 if(s.vel[1]<=0){const land=boxes.filter(b=>contains(b,s.pos[0],s.pos[2],.12)&&oldY>=b[4]-.05&&newY<=b[4]).sort((a,b)=>b[4]-a[4])[0];if(land){newY=land[4];s.vel[1]=0;s.grounded=true;s.jumps=0;}}
 s.pos[1]=newY;
 for(let i=0;i<l.shards.length;i++)if(!s.shards.includes(i)&&dist(s.pos,l.shards[i])<.75){s.shards.push(i);s.message='Fragmento coletado!';}
 for(let i=0;i<l.foes.length;i++)if(!s.rescued.includes(i)&&s.invuln===0&&dist(s.pos,foePosition(s,i))<.85){s.hp--;s.invuln=1;s.message='Cuidado com a criatura desbotada.';}
 tickCrown(s,dt);
 if(s.pos[1]<-7||s.hp<=0){respawn(s);return;}
 if(s.lit===3&&(!s.boss||s.boss.restored)&&dist(s.pos,l.exit)<1.35){s.complete=true;s.message='Percurso concluído!';}
}
export function advance(s){return s.complete&&s.stage+1<STAGES.length?createState(s.stage+1):null;}
