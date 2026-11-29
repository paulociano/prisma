// Authored Opala expedition: multi-sector routes, interactive relays and paired portals.
import type {Shuttle} from './amber';
import {buildSwitchback,type Switchback} from './opalSwitchback';
import {OPAL_JOURNEY_STAGES,type OpalAct} from './opalJourney';
export type OpalStageId=1|2|3|4;
export type Slab={x:number;y:number;w:number;h:number;ice?:boolean;breakable?:boolean};
export type OpalFoe={x:number;y:number;air:boolean;range:number};
export type Wind={from:number;to:number;force:number;minY?:number;maxY?:number};
export type OpalRelay={id:string;x:number;y:number;requires?:string};
export type OpalCave={id:string;name:string;left:number;right:number;shaft:number;surface:number;entryRelay:string;lowerRelay:string;upperRelay:string;returnX:number;checkpointX:number};
export type OpalPortal={a:number;b:number;relay:string};
export type OpalSector={x:number;name:string;hint:string};
export type OpalHazard={x:number;y?:number;width:number;period:number;offset:number};
export interface OpalStage {
 id:OpalStageId;name:string;brief:string;width:number;slabs:Slab[];
 foes:OpalFoe[];winds:Wind[];checkpoint:number;exit:number;boss?:boolean;
 depth?:number;journey?:OpalAct[];switchback?:Switchback;caves?:OpalCave[];checkpoints?:number[];relays?:OpalRelay[];portals?:OpalPortal[];sectors?:OpalSector[];shuttles?:Shuttle[];hazards?:OpalHazard[];
}
const floor=(x:number,w:number,ice=true):Slab=>({x,y:640,w,h:80,ice});
const ledge=(x:number,y:number,w:number,ice=false,breakable=false):Slab=>({x,y,w,h:24,ice,breakable});
const ground=(x:number,range=60):OpalFoe=>({x,y:640,air:false,range});
const air=(x:number,y:number,range=45):OpalFoe=>({x,y,air:true,range});
export const OPAL_LEGACY_STAGES:OpalStage[]=[
 {id:1,name:'Trilhas da Geada',brief:'Domine a inércia do gelo. Mergulhe sobre a carapaça para romper a defesa.',width:6528,
  slabs:[floor(0,780,false),floor(910,870),floor(1920,1536),ledge(520,492,180,true),ledge(1120,495,190),ledge(1460,407,180),ledge(2260,480,180,true),ledge(3030,460,190),floor(3650,850),floor(4720,850,false),floor(5790,738),ledge(3460,510,130),ledge(4010,455,185,true),ledge(4520,475,140),ledge(4960,470,190,true),ledge(5340,355,150),ledge(5590,480,165),ledge(6010,470,190)],
  foes:[ground(620),air(1250,470),ground(2450),air(2830,475),ground(4020),air(4320,410),ground(5100),air(5410,310),ground(6080)],winds:[],checkpoint:1670,checkpoints:[1670,4200,6000],exit:6320,
  relays:[{id:'opal-1-a',x:1550,y:345},{id:'opal-1-b',x:5430,y:293}],portals:[{a:300,b:5870,relay:'opal-1-b'}],
  sectors:[{x:250,name:'Trilha da alvorada',hint:'Use o mergulho estelar contra as carapaças.'},{x:2450,name:'Terraços de opala',hint:'Ative cristais com o bastão ou com disparos.'},{x:4750,name:'Vale da transformação',hint:'Restaure as criaturas e abra o portal final.'}],
  shuttles:[{fromX:4490,toX:4720,y:505,width:128,period:5.8}],hazards:[{x:3910,width:85,period:5,offset:0},{x:5160,width:90,period:5.6,offset:2}]},
 {id:2,name:'Grutas de Opala',brief:'Suba pelas paredes e rompa o gelo frágil com o mergulho estelar.',width:7104,
  slabs:[floor(0,970),floor(1110,1060,false),floor(2330,1382),ledge(430,480,180),ledge(710,335,140),{x:1540,y:370,w:64,h:270,ice:false},{x:1800,y:325,w:64,h:315,ice:false},ledge(1604,470,196,true,true),ledge(2050,500,170),ledge(2480,455,180,true,true),ledge(2780,415,170),ledge(3290,455,180),floor(3930,850,false),floor(4980,860),floor(6060,1044,false),ledge(3740,485,150,true,true),ledge(4140,460,160,true),ledge(4430,335,170),{x:4680,y:420,w:64,h:220},ledge(4810,460,150,true,true),ledge(5230,490,180),ledge(5550,365,175,true,true),ledge(5855,455,160),ledge(6370,455,180),ledge(6690,330,150)],
  foes:[air(735,290),ground(1270),air(1710,400,50),ground(2550),air(3010,460),ground(4260),air(4500,280),ground(5350),air(5630,315),ground(6550),air(6740,280)],winds:[],checkpoint:2070,checkpoints:[2070,4350,6450],exit:6900,
  relays:[{id:'opal-2-a',x:795,y:273},{id:'opal-2-b',x:4510,y:273},{id:'opal-2-c',x:6770,y:268}],portals:[{a:350,b:6190,relay:'opal-2-c'}],
  sectors:[{x:250,name:'Entrada das grutas',hint:'Explore as saliências e o salto de parede.'},{x:2490,name:'Galerias de cristal',hint:'O mergulho quebra plataformas rachadas.'},{x:5000,name:'Catedral subterrânea',hint:'Acenda os cristais nas rotas elevadas.'}],
  shuttles:[{fromX:5820,toX:6100,y:520,width:140,period:5.4}],hazards:[{x:4050,width:80,period:4.8,offset:1},{x:5450,width:90,period:5.4,offset:2},{x:6500,width:80,period:5,offset:3}]},
 {id:3,name:'Ponte das Rajadas',brief:'Observe o vento, combine o dash com o planar e procure pontos de apoio.',width:7680,
  slabs:[floor(0,650),floor(820,560),floor(1540,610,false),floor(2330,700),floor(3210,886,false),ledge(670,470,130),ledge(1410,410,110),ledge(2175,465,130,true),ledge(3060,420,120,true),ledge(3740,460,160),floor(4370,720),floor(5370,780,false),floor(6450,1230),ledge(4130,485,140),ledge(4650,430,170,true),ledge(5120,480,140),ledge(5580,450,180),ledge(5890,320,150,true),ledge(6190,470,140),ledge(6760,435,180),ledge(7160,360,155)],
  foes:[ground(520),air(1030,410),ground(1840),air(2490,400),ground(2840),air(3550,455),ground(4700),air(4920,400),ground(5650),air(5960,270),ground(6790),air(7230,310)],winds:[{from:650,to:1380,force:-145},{from:1550,to:2330,force:120},{from:2400,to:3210,force:-165},{from:4100,to:5100,force:135},{from:5100,to:6450,force:-140}],checkpoint:2000,checkpoints:[2000,4800,6800],exit:7480,
  relays:[{id:'opal-3-a',x:1470,y:348},{id:'opal-3-b',x:5970,y:258},{id:'opal-3-c',x:7240,y:298}],portals:[{a:300,b:6570,relay:'opal-3-c'}],
  sectors:[{x:250,name:'Ponte da aurora',hint:'Use o dash e plane contra o vento.'},{x:2350,name:'Desfiladeiro das rajadas',hint:'Aproveite os apoios antes de atravessar.'},{x:5400,name:'Caminho do santuário',hint:'Observe o vento e acenda os últimos cristais.'}],
  shuttles:[{fromX:5070,toX:5380,y:520,width:145,period:5.8},{fromX:6130,toX:6480,y:520,width:145,period:6.2}],hazards:[{x:4600,width:90,period:5,offset:0},{x:5740,width:95,period:4.7,offset:1},{x:7000,width:100,period:5.2,offset:2}]},
 {id:4,name:'Santuário Congelado',brief:'A Coroa da Geada protege seu núcleo. Esquive dos avisos e ataque apenas quando a luz se abrir.',width:1280,
  slabs:[floor(0,1280),ledge(250,465,155),ledge(525,400,150),ledge(860,465,155)],foes:[],winds:[],checkpoint:150,exit:1180,boss:true,
  relays:[{id:'opal-sanctuary-west',x:325,y:403},{id:'opal-sanctuary-east',x:935,y:403,requires:'opal-sanctuary-west'}]}
];
// Every cavern connects a real opening in the surface to a lower gallery and
// an upper return gallery. The exit crystal requires the lower crystal.
export const OPAL_CAVE_FLOOR=1320;
const cave=(stage:number,index:number,name:string,left:number,right:number,shaft:number,surface:number,entryRelay:string):OpalCave=>{
 const id='opal-'+stage+'-cave-'+index;
 return {id,name,left,right,shaft,surface,entryRelay,lowerRelay:id+'-depth',upperRelay:id+'-return',returnX:right-105,checkpointX:shaft+70};
};
const cavePlan:Record<number,OpalCave[]> = {
 1:[cave(1,1,'Galeria das raízes congeladas',200,1770,845,1080,'opal-1-a'),cave(1,2,'Lago de cristal adormecido',3680,5530,4610,4860,'opal-1-b')],
 2:[cave(2,1,'Labirinto dos cristais ocos',150,1460,1040,1220,'opal-2-a'),cave(2,2,'Catedral das profundezas',3970,5810,4880,5120,'opal-2-b')],
 3:[cave(3,1,'Gruta sob a ponte',850,2120,1460,1690,'opal-3-a'),cave(3,2,'Abismo da aurora',4400,6120,5230,5510,'opal-3-b')]
};
export function caveSlabs(c:OpalCave):Slab[]{
 const l=c.left,r=c.right,s=c.shaft;
 return [
  {x:l,y:OPAL_CAVE_FLOOR,w:r-l,h:80,ice:true},
  {x:l,y:720,w:48,h:600},{x:r-48,y:720,w:48,h:600},
  ledge(s-55,865,110),ledge(s-205,1080,145,true),
  ledge(l+135,1155,175,true),ledge(l+345,1010,165),ledge(l+565,915,150,true),
  ledge(r-460,1140,170,true,true),ledge(r-240,1000,150),ledge(r-430,810,155,true)
 ];
}
/** The frozen hatch closes the actual surface gap until its entry relay is restored. */
export function caveHatch(c:OpalCave,slabs:readonly Slab[]):Slab{
 const floors=slabs.filter(b=>b.y===640&&b.h===80);
 const left=Math.max(...floors.filter(b=>b.x+b.w<c.shaft).map(b=>b.x+b.w));
 const right=Math.min(...floors.filter(b=>b.x>c.shaft).map(b=>b.x));
 return {x:left,y:640,w:right-left,h:24,ice:true};
}
export function caveRelays(c:OpalCave):OpalRelay[]{
 return [{id:c.lowerRelay,x:c.left+135,y:1258,requires:c.entryRelay},
 {id:c.upperRelay,x:c.right-165,y:938,requires:c.lowerRelay}];
}
export function caveFoes(c:OpalCave):OpalFoe[]{
 return [{x:c.left+285,y:1320,air:false,range:65},{x:c.right-310,y:1320,air:false,range:70},
 {x:c.left+430,y:960,air:true,range:45},{x:c.right-390,y:1065,air:true,range:55}];
}
export function relayAvailable(relay:OpalRelay,lit:readonly string[]):boolean{return !relay.requires||lit.includes(relay.requires);}
export function caveAt(caves:readonly OpalCave[],x:number,y:number):OpalCave|undefined{
 return y>745?caves.find(c=>x>c.left&&x<c.right):undefined;
}
export function cavePortalDestination(c:OpalCave,x:number,feet:number,lit:readonly string[]):{x:number;y:number}|undefined{
 const completed=lit.includes(c.entryRelay)||lit.includes(c.upperRelay);
 // Emergency one-way exit if a player enters a locked cave through another gap.
 if(Math.abs(x-c.returnX)<48&&Math.abs(feet-1320)<32)return {x:c.surface,y:594};
 if(!completed)return undefined;
 if(Math.abs(x-c.surface)<48&&Math.abs(feet-640)<32)return {x:c.returnX,y:1274};
 return undefined;
}
for(const stage of OPAL_LEGACY_STAGES){
 const caves=cavePlan[stage.id];if(!caves)continue;
 stage.depth=1640;stage.caves=caves;
 for(const c of caves){stage.slabs.push(...caveSlabs(c));stage.foes.push(...caveFoes(c));stage.relays!.push(...caveRelays(c));}
 // A second cave is unlocked only after the first cave's return crystal.
 const second=stage.relays!.find(r=>r.id===caves[1].entryRelay)!;
 second.requires=caves[0].upperRelay;
 const route=buildSwitchback(stage.id),dx=route.offset;
 stage.switchback=route;stage.width+=dx;stage.depth=Math.max(stage.depth!,route.depth);
 stage.slabs=[...route.slabs,...stage.slabs.map(b=>({...b,x:b.x+dx}))];
 stage.foes=[...route.foes,...stage.foes.map(f=>({...f,x:f.x+dx}))];
 stage.relays=[...route.relays,...stage.relays!.map(r=>({...r,x:r.x+dx,requires:r.requires??route.rows[route.rows.length-1].gate.relay}))];
 stage.caves=caves.map(c=>({...c,left:c.left+dx,right:c.right+dx,shaft:c.shaft+dx,surface:c.surface+dx,returnX:c.returnX+dx,checkpointX:c.checkpointX+dx}));
 stage.checkpoint+=dx;stage.exit+=dx;stage.checkpoints=stage.checkpoints!.map(x=>x+dx);
 stage.portals=stage.portals!.map(p=>({...p,a:p.a+dx,b:p.b+dx}));stage.sectors=stage.sectors!.map(s=>({...s,x:s.x+dx}));
 stage.shuttles=[...route.shuttles,...stage.shuttles!.map(s=>({...s,fromX:s.fromX+dx,toX:s.toX+dx}))];
 stage.hazards=[...route.hazards,...stage.hazards!.map(h=>({...h,x:h.x+dx}))];
 stage.winds=[...route.winds,...stage.winds.map(w=>({...w,from:w.from+dx,to:w.to+dx,maxY:720}))];
 stage.brief='Atravesse as galerias em zigue-zague, restaure as criaturas e encontre a passagem para a superfície.';
}
export const OPAL_STAGES:OpalStage[]=[...OPAL_JOURNEY_STAGES,OPAL_LEGACY_STAGES[3]];
export const opalStage=(id:number)=>OPAL_STAGES.find(s=>s.id===id);
export type CrownPhase='warning'|'strike'|'exposed'|'restored';
export type CrownState={hp:number;phase:CrownPhase;remaining:number;cycle:number};
export function newCrown():CrownState{return {hp:6,phase:'warning',remaining:1.1,cycle:0};}
export function advanceCrown(s:CrownState,dt:number):CrownState{
 if(s.phase==='restored')return s;
 const remaining=s.remaining-Math.max(0,dt);
 if(remaining>0)return {...s,remaining};
 if(s.phase==='warning')return {...s,phase:'strike',remaining:.42};
 if(s.phase==='strike')return {...s,phase:'exposed',remaining:1.65};
 return {...s,phase:'warning',remaining:Math.max(.65,1.1-s.cycle*.06),cycle:s.cycle+1};
}
export function hitCrown(s:CrownState):CrownState{
 if(s.phase!=='exposed')return s;
 return s.hp<=1?{...s,hp:0,phase:'restored',remaining:0}:{...s,hp:s.hp-1,phase:'warning',remaining:.9,cycle:s.cycle+1};
}

export function opalHazardPhase(h:OpalHazard,time:number):'quiet'|'warning'|'active'{
 const t=((time+h.offset)%h.period+h.period)%h.period/h.period;
 return t<.60?'quiet':t<.82?'warning':'active';
}
export function opalPortalDestination(portal:OpalPortal,x:number,lit:readonly string[],radius=35):number|undefined{
 if(!lit.includes(portal.relay))return undefined;
 if(Math.abs(x-portal.a)<radius)return portal.b;
 if(Math.abs(x-portal.b)<radius)return portal.a;
 return undefined;
}
export function opalCheckpoint(checkpoints:readonly number[],x:number,previous:number,grounded:boolean):number{
 if(!grounded)return previous;
 return Math.max(previous,...checkpoints.filter(c=>Math.abs(x-c)<55));
}

export type CrownPattern='pillar'|'groundWave'|'twinPillars';
export function crownPattern(cycle:number):CrownPattern{
 return (['pillar','groundWave','twinPillars'] as const)[Math.max(0,Math.floor(cycle))%3];
}
export function crownTargets(cycle:number,target:number):number[]{
 const x=Math.max(100,Math.min(1180,target)),pattern=crownPattern(cycle);
 if(pattern==='groundWave')return [640];
 if(pattern==='twinPillars'){
  const other=x<640?Math.min(1180,x+300):Math.max(100,x-300);
  return [x,other];
 }
 return [x];
}
export function crownDangerAt(cycle:number,target:number,px:number,feet:number,centerY:number):boolean{
 if(crownPattern(cycle)==='groundWave')return feet>570&&centerY<650;
 return centerY>310&&crownTargets(cycle,target).some(x=>Math.abs(x-px)<94);
}

// Segment against the interior of a solid collider. Touching the surface is allowed.
// Use a small inset so attacks skimming a ledge are not falsely blocked.
export type OpalRect={x:number;y:number;w:number;h:number};
export function opalSegmentBlocked(ax:number,ay:number,bx:number,by:number,rect:OpalRect):boolean{
 const minX=rect.x+1,maxX=rect.x+rect.w-1,minY=rect.y+1,maxY=rect.y+rect.h-1;
 if(maxX<=minX||maxY<=minY)return false;
 let lo=0,hi=1;
 for(const [a,d,min,max] of [[ax,bx-ax,minX,maxX],[ay,by-ay,minY,maxY]]){
  if(Math.abs(d)<1e-9){if(a<=min||a>=max)return false;continue;}
  const t1=(min-a)/d,t2=(max-a)/d;
  lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
  if(lo>hi)return false;
 }
 return hi>0&&lo<1&&hi>=lo;
}
export function surfaceCheckpointAt(checkpoints:readonly number[],x:number,feet:number,grounded:boolean):number|undefined{
 if(!grounded||Math.abs(feet-640)>20)return undefined;
 return checkpoints.find(c=>Math.abs(x-c)<55);
}
