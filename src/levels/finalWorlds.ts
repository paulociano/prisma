// Final Chapter II routes. Reuse the ordered act contract, not the Opala layout.
import type {OpalStage,Slab,OpalFoe,Wind,OpalHazard} from './opal';
import type {OpalAct,RestoredBridge} from './opalJourney';
export type FinalWorld=13|14;
type Sector=[name:string,hint:string,middle:number,high:number];
type Seed={name:string;sectors:[Sector,Sector,Sector];width:number};
const obsidian:Seed[]=[
 {name:'Portas do Eclipse',width:4800,sectors:[['Limiar da sombra','Siga os rastros de luz pelas dunas.',700,460],['Dunas partidas','Alterne entre o vale e as saliências de obsidiana.',790,510],['Arco do eclipse','Ilumine o arco e avance para o portal.',560,410]]},
 {name:'Abismos do Desconhecido',width:5400,sectors:[['Descida do cânion','Desça e procure a luz nos terraços.',820,540],['Câmara da incerteza','Atravesse a câmara e alcance o cristal elevado.',880,560],['Escada de âmbar','Suba pelos patamares até a saída.',540,370]]},
 {name:'Trilha da Coragem',width:5700,sectors:[['Terras da penumbra','Espere o perigo passar e siga pelas pedras.',730,440],['Ponte da penumbra','Use o salto duplo e o impulso prismático.',520,325],['Luz além da sombra','Restaure a última passagem antes do santuário.',690,435]]}
];
const nexus:Seed[]=[
 {name:'Portal da Convergência',width:5100,sectors:[['Limiar prismático','Reúna as luzes distintas para abrir cada passagem.',570,395],['Pórticos da aliança','Suba pelos arcos e ilumine a conexão.',500,315],['Portal dos espectros','Siga a luz até a saída.',680,430]]},
 {name:'Jardins da Ressonância',width:5400,sectors:[['Jardim das raízes','Explore os terraços inferiores e superiores.',760,480],['Jardim suspenso','Use as correntes prismáticas e as plataformas.',510,325],['Jardim das sete cores','Alcance a última luz sem perder sua própria cor.',620,405]]},
 {name:'Pontes do Espectro',width:6000,sectors:[['Arcos suspensos','Restaure as pontes, uma conexão de cada vez.',530,340],['Confluência','Atravesse a corrente e ilumine o cristal.',700,460],['Coração do Nexus','Suba até a última luz e siga ao santuário.',490,305]]}
];
const floor=(x:number,y:number,w:number):Slab=>({x,y,w,h:128});
const ledge=(x:number,y:number,w:number):Slab=>({x,y,w,h:24});

// The routes share only safe arrival/exit and collectible/relay contracts.
// Each authored traversal profile defines a different spatial topology.
type TraversalProfile='dunes'|'canyon'|'bridges'|'pylons'|'gardens'|'sky';
const PROFILE:Record<FinalWorld,readonly TraversalProfile[]>={13:['dunes','canyon','bridges'],14:['pylons','gardens','sky']};
export const finalRouteProfile=(world:FinalWorld,id:number)=>PROFILE[world][id-1];

// Authored patrol rhythms per traversal profile: entry, middle and elevated
// encounter. Ground patrol ranges include the entire movement envelope.
type PatrolRhythm=readonly [entryOffset:number,entryRange:number,middleOffset:number,middleRange:number];
const PATROL_RHYTHMS:Record<TraversalProfile,readonly PatrolRhythm[]>={
 dunes:[[300,38,705,30],[355,42,735,30],[325,32,720,40]],
 canyon:[[365,32,735,30],[310,38,705,30],[345,40,720,35]],
 bridges:[[335,30,720,35],[375,28,735,30],[305,38,705,30]],
 pylons:[[320,32,735,30],[365,35,720,40],[340,38,705,30]],
 gardens:[[350,38,705,30],[305,30,720,35],[375,30,735,30]],
 sky:[[375,28,720,40],[340,35,705,30],[315,32,735,30]],
};

function traversal(profile:TraversalProfile,x:number,span:number,middle:number,high:number):Slab[]{
 const f=(dx:number,y:number,w:number)=>floor(x+dx,y,w),l=(dx:number,y:number,w:number)=>ledge(x+dx,y,w);
 const approach=Math.min(600,middle-100),upper=Math.min(610,high+125),exit=Math.min(520,high+130);
 switch(profile){
  case 'dunes':return [f(600,middle,span-1120),l(480,approach,175),l(span-800,upper,195),l(span-240,exit,180),...(middle>=790?[l(span-660,Math.min(755,middle-115),160)]:[])];
  case 'canyon':return [f(600,middle,240),f(span-760,middle,240),l(480,approach,145),l(845,middle+155,Math.max(95,span-1620)),l(span-800,upper,170),l(span-240,exit,180)];
  case 'bridges':return [f(600,middle,245),f(span-760,middle,240),l(475,Math.min(605,middle-75),140),l(860,Math.min(620,middle+55),120),l(span-800,upper,160),l(span-260,exit,200)];
  case 'pylons':return [f(600,middle,span-1120),l(480,approach,175),l(span-800,upper,195),l(span-240,exit,180),l(50,355,125)];
  case 'gardens':return [f(600,middle,245),f(span-760,middle,240),l(475,approach,150),l(860,middle+145,140),l(span-800,upper,175),l(span-250,exit,190),l(50,355,125)];
  case 'sky':return [f(600,middle,240),f(span-760,middle,240),l(475,approach,150),l(875,Math.min(600,middle+90),130),l(span-820,upper,150),l(span-260,exit,170),l(50,355,125),l(440,255,135)];
 }
}

function makeRoute(world:FinalWorld,id:1|2|3,seed:Seed):OpalStage{
 const depth=1560,span=seed.width/3,slabs:Slab[]=[],foes:OpalFoe[]=[],journey:OpalAct[]=[],winds:Wind[]=[],hazards:OpalHazard[]=[];
 for(const [i,[name,hint,middle,high]] of seed.sectors.entries()){
  const x=i*span,end=x+span,relayX=x+span-440;
  // Stable entry, exit, crystal shelf and relay shelf preserve saved IDs and fixture anchors.
  slabs.push(floor(x,640,460),floor(end-380,640,380),ledge(x+260,475,190),ledge(relayX-105,high,210),
    ...traversal(finalRouteProfile(world,id),x,span,middle,high));
  const [entryOffset,entryRange,middleOffset,middleRange]=PATROL_RHYTHMS[finalRouteProfile(world,id)][i];
  // Keep the checkpoint approach clear of contact damage. The middle patrol
  // remains inside its previously audited envelope, and air targets are unchanged.
  foes.push({x:x+entryOffset,y:640,air:false,range:entryRange},{x:x+middleOffset,y:middle,air:false,range:middleRange},{x:relayX+155,y:high-85,air:true,range:28});
  const relay={id:'w'+world+'-'+id+'-act-'+i,x:relayX,y:high-62,requires:i?'w'+world+'-'+id+'-act-'+(i-1):undefined};
  journey.push({name,hint,start:x,end,floor:640,checkpoint:{x:x+110,y:640},relay,gate:i<2?{x:end-22,y:0,w:44,h:depth}:undefined});
  if(world===13)hazards.push({x:x+span-565,y:middle,width:60,period:5.2+i*.35,offset:i*1.4});
  else winds.push({from:x+460,to:x+span-380,force:(i===1?-1:1)*(65+id*20),minY:150,maxY:760});
 }
 return {id,name:seed.name,brief:journey[0].hint,width:seed.width,depth,slabs,foes,journey,relays:journey.map(a=>a.relay),checkpoint:span+110,checkpoints:[],exit:seed.width-145,winds,hazards};
}
function pack(world:FinalWorld,seeds:Seed[]):OpalStage[]{
 return [...seeds.map((s,i)=>makeRoute(world,(i+1) as 1|2|3,s)),{id:4,name:world===13?'Santuário da Coragem':'Coração da Harmonia',brief:world===13?'Desvie da erupção e salte sobre a onda. Restaure o núcleo exposto.':'Observe as zonas de dissonância. Cada ataque deixa uma abertura no núcleo.',width:1280,slabs:[floor(0,640,1280),ledge(240,475,180),ledge(535,405,180),ledge(805,475,180)],foes:[],winds:[],checkpoint:150,exit:1180,boss:true}];
}
export const OBSIDIAN_STAGES=pack(13,obsidian);
export const NEXUS_STAGES=pack(14,nexus);
export const finalStage=(world:FinalWorld,id:number)=>(world===13?OBSIDIAN_STAGES:NEXUS_STAGES).find(s=>s.id===id);
export function finalShardAnchors(world:FinalWorld,stage:number){
 const s=finalStage(world,stage);return (s?.journey??[]).map((a,i)=>({id:'w'+world+'-'+stage+'-shard-'+(i+1),x:a.start+355,y:417}));
}
export function finalRestoredBridges(world:FinalWorld,stage:number):RestoredBridge[]{
 const s=finalStage(world,stage);return (s?.journey??[]).map(a=>({requires:a.relay.id,x:a.start+460,y:640,w:140}));
}
export type FinalBossPhase='guard'|'warning'|'strike'|'exposed'|'restored';
export type FinalBoss={world:FinalWorld;hp:number;phase:FinalBossPhase;remaining:number;cycle:number};
const durations={guard:1.25,warning:1.1,strike:.85,exposed:2.8};
const next={guard:'warning',warning:'strike',strike:'exposed',exposed:'guard'} as const;
export const newFinalBoss=(world:FinalWorld):FinalBoss=>({world,hp:world===13?8:10,phase:'guard',remaining:durations.guard,cycle:0});
export function advanceFinalBoss(s:FinalBoss,dt:number):FinalBoss{
 if(s.phase==='restored'||dt<=0||!Number.isFinite(dt))return s;
 let phase:Exclude<FinalBossPhase,'restored'>=s.phase,remaining=s.remaining,cycle=s.cycle,t=Math.min(dt,30);
 while(t>=remaining){t-=remaining;phase=next[phase];remaining=durations[phase];if(phase==='guard')cycle++;}
 return {...s,phase,remaining:remaining-t,cycle};
}
export function hitFinalBoss(s:FinalBoss):FinalBoss{
 if(s.phase!=='exposed')return s;
 return s.hp===1?{...s,hp:0,phase:'restored',remaining:0}:{...s,hp:s.hp-1,phase:'guard',remaining:durations.guard,cycle:s.cycle+1};
}
export type DangerZone={x:number;y:number;w:number;h:number;frame:number};
export function finalDanger(s:FinalBoss,target:number):DangerZone[]{
 const x=Math.max(100,Math.min(1180,target));
 if(s.world===13)return s.cycle%2===0?[{x,y:465,w:150,h:350,frame:4}]:[{x:640,y:605,w:1280,h:70,frame:3}];
 if(s.cycle%3===0)return [{x,y:465,w:135,h:350,frame:4},{x:x<640?x+360:x-360,y:465,w:135,h:350,frame:4}];
 if(s.cycle%3===1)return [{x:640,y:605,w:1280,h:70,frame:3}];
 return [{x:300,y:480,w:190,h:320,frame:2},{x:980,y:480,w:190,h:320,frame:2}];
}
