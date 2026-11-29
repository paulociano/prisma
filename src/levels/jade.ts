// Jade Archipelago: deterministic aquatic layout and boss contracts.
import type {Surface,Shuttle,AmberFoe} from './amber';
export type Tide={base:number;amplitude:number;period:number;offset:number};
export type WaterZone={from:number;to:number;tide:Tide;current:number};
export type JadeStage={id:1|2|3|4;name:string;brief:string;width:number;slabs:Surface[];waters:WaterZone[];rafts:Shuttle[];foes:AmberFoe[];checkpoint:number;exit:number;boss?:boolean};
const floor=(x:number,w:number):Surface=>({x,y:640,w,h:80});
const ledge=(x:number,y:number,w:number):Surface=>({x,y,w,h:24});
const ground=(x:number,range=60):AmberFoe=>({x,y:640,air:false,range});
const air=(x:number,y:number,range=45):AmberFoe=>({x,y,air:true,range});
const water=(from:number,to:number,base:number,amplitude:number,current=0,period=8,offset=0):WaterZone=>({from,to,tide:{base,amplitude,period,offset},current});
export const JADE_STAGES:JadeStage[]=[
 {id:1,name:'Costa das Marés',brief:'Observe a maré e utilize as plataformas flutuantes.',width:3584,
 slabs:[floor(0,800),floor(1050,790),floor(2150,1434),ledge(530,470,175),ledge(1440,450,185),ledge(2460,480,180)],
 waters:[water(800,1050,525,55),water(1840,2150,500,65,35,9,2)],
 rafts:[{fromX:855,toX:995,y:490,width:120,period:5},{fromX:1890,toX:2100,y:480,width:130,period:5.5}],
 foes:[ground(620),air(1200,435),ground(1590),air(2450,445),ground(2980)],checkpoint:1720,exit:3380},
 {id:2,name:'Jardins Submersos',brief:'Nade entre os jardins e encontre as saídas acima da água.',width:3904,
 slabs:[floor(0,3904),ledge(540,465,200),ledge(1170,350,180),ledge(1900,465,175),ledge(2620,355,180),ledge(3290,455,190)],
 waters:[water(520,1730,340,25,45),water(2140,3080,320,30,-50)],rafts:[],
 foes:[ground(350),air(900,515),air(1450,490),ground(1960),air(2480,520),air(2910,440),ground(3510)],checkpoint:1900,exit:3710},
 {id:3,name:'Travessia das Correntes',brief:'Use as correntes, as ilhas e as plataformas para atravessar o arquipélago.',width:4352,
 slabs:[floor(0,720),floor(1080,620),floor(2060,710),floor(3110,550),floor(3970,382),ledge(650,450,145),ledge(1480,455,180),ledge(2490,450,175),ledge(3370,450,170)],
 waters:[water(720,1080,470,45,130),water(1700,2060,455,45,-120,8,2),water(2770,3110,470,50,150),water(3660,3970,480,45,-100,9,1)],
 rafts:[{fromX:1770,toX:1990,y:425,width:135,period:5.2},{fromX:3730,toX:3900,y:450,width:125,period:5}],
 foes:[ground(550),air(920,530),ground(1350),air(1880,540),ground(2500),air(2930,525),ground(3400),air(3800,530)],checkpoint:2300,exit:4180},
 {id:4,name:'Santuário das Águas Livres',brief:'Evite as ondas anunciadas e alcance o núcleo quando os anéis se abrirem.',width:1280,
 slabs:[floor(0,1280),ledge(245,460,160),ledge(550,395,155),ledge(850,460,165)],
 waters:[],rafts:[],foes:[],checkpoint:150,exit:1180,boss:true}
];
export const jadeStage=(id:number)=>JADE_STAGES.find(s=>s.id===id);
export function tideY(tide:Tide,time:number):number{return tide.base+tide.amplitude*Math.sin(2*Math.PI*(time+tide.offset)/tide.period);}
export function currentAt(waters:WaterZone[],x:number,y:number,time:number):number{
 return waters.reduce((sum,w)=>sum+(x>=w.from&&x<w.to&&y>=tideY(w.tide,time)?w.current:0),0);
}
export type LeviathanPhase='bound'|'warning'|'wave'|'exposed'|'restored';
export type LeviathanState={hp:number;phase:LeviathanPhase;remaining:number;cycle:number;direction:1|-1};
export function newLeviathan():LeviathanState{return {hp:8,phase:'bound',remaining:1.4,cycle:0,direction:1};}
export function advanceLeviathan(s:LeviathanState,dt:number):LeviathanState{
 if(s.phase==='restored'||!Number.isFinite(dt)||dt<=0)return s;
 let next=s,t=Math.min(dt,60);
 while(t>=next.remaining){
  t-=next.remaining;
  if(next.phase==='bound')next={...next,phase:'warning',remaining:1};
  else if(next.phase==='warning')next={...next,phase:'wave',remaining:.8};
  else if(next.phase==='wave')next={...next,phase:'exposed',remaining:2.4};
  else next={...next,phase:'bound',remaining:1.4,cycle:next.cycle+1,direction:next.direction===1?-1:1};
 }
 return {...next,remaining:next.remaining-t};
}
export function hitLeviathan(s:LeviathanState):LeviathanState{
 if(s.phase!=='exposed')return s;
 return s.hp<=1?{...s,hp:0,phase:'restored',remaining:0}:{...s,hp:s.hp-1,phase:'bound',remaining:1.4,cycle:s.cycle+1,direction:s.direction===1?-1:1};
}
