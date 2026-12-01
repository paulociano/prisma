// Authored, readable progression. Exploration is optional; the route has one next objective.
import type {OpalStage,OpalRelay,Slab,OpalFoe,Wind,OpalHazard} from './opal';
import type {Shuttle} from './amber';
export type OpalAct={name:string;hint:string;start:number;end:number;floor:number;checkpoint:{x:number;y:number};relay:OpalRelay;gate?:{x:number;y:number;w:number;h:number}};
const land=(x:number,y:number,w:number,ice=false):Slab=>({x,y,w,h:128,ice});
const shelf=(x:number,y:number,w:number,ice=false,breakable=false):Slab=>({x,y,w,h:24,ice,breakable});
const foe=(x:number,y:number,range=45):OpalFoe=>({x,y,range,air:false});
const fly=(x:number,y:number,range=35):OpalFoe=>({x,y,range,air:true});
type ActSeed={name:string;hint:string;start:number;end:number;floor:number;checkpoint:{x:number;y:number};crystal:{x:number;y:number}};
function route(id:1|2|3,name:string,width:number,slabs:Slab[],foes:OpalFoe[],seeds:ActSeed[],checkpoint:number,exit:number,winds:Wind[]=[],shuttles:Shuttle[]=[],hazards:OpalHazard[]=[]):OpalStage{
 const depth=1560;
 const acts:OpalAct[]=seeds.map((a,i)=>({...a,relay:{id:'opal-'+id+'-act-'+i,...a.crystal,requires:i?'opal-'+id+'-act-'+(i-1):undefined},gate:i<seeds.length-1?{x:a.end-22,y:0,w:44,h:depth}:undefined}));
 return {id,name,brief:acts[0].hint,width,depth,slabs,foes,winds,shuttles,hazards,checkpoint,exit,checkpoints:[],relays:acts.map(a=>a.relay),journey:acts};
}
export const OPAL_JOURNEY_STAGES:OpalStage[]=[
 route(1,'Trilhas da Geada',5440,[
  land(0,640,650),land(760,590,550,true),land(1310,640,670),shelf(930,450,190,true),shelf(1510,480,210),
  land(1980,640,340),land(2320,760,350,true),land(2670,880,490,true),land(3160,760,360),shelf(2460,625,185,true),shelf(2850,710,160,true),shelf(3030,795,120),shelf(3200,595,190),
  land(3520,760,400),land(3920,640,500,true),land(4560,540,360,true),land(4920,640,520),shelf(4120,475,190),shelf(4660,395,180,true)
 ],[foe(390,640),foe(1090,590),fly(1650,390),foe(2480,760),foe(2920,880),fly(3290,510),foe(3750,760),foe(4310,640),fly(4800,310),foe(5210,640)],[
  {name:'Alvorada',hint:'Siga a trilha e aproxime-se do cristal da primeira passagem.',start:0,end:1980,floor:640,checkpoint:{x:150,y:640},crystal:{x:1615,y:418}},
  {name:'Vale do degelo',hint:'Desça ao vale, encontre a luz entre os gelos e suba pelo outro lado.',start:1980,end:3520,floor:760,checkpoint:{x:2110,y:640},crystal:{x:2930,y:648}},
  {name:'Mirante da transformação',hint:'Cruze o último desnível, ilumine o mirante e siga ao portal.',start:3520,end:5440,floor:640,checkpoint:{x:3690,y:760},crystal:{x:4750,y:333}}
 ],5100,5290,[],[],[{x:2790,y:880,width:70,period:5.5,offset:1}]),
 route(2,'Grutas de Opala',6040,[
  land(0,640,520),land(520,700,180,true),land(700,760,340),land(1040,900,430,true),land(1470,1040,590,true),shelf(825,615,155),shelf(1160,750,170,true),shelf(1680,875,200,true),
  land(2060,1040,600),land(2660,940,340,true),land(3000,820,350),land(3350,940,420,true),shelf(2380,865,190),shelf(2780,775,150,true),shelf(3470,775,180,true),
  land(3770,940,450),land(4220,800,350,true),land(4570,680,330,true),land(4900,550,470),land(5370,640,670),shelf(3990,785,170),shelf(4340,710,150),shelf(4630,520,180),shelf(5100,390,190,true)
 ],[foe(410,640),foe(865,760),foe(1320,900),fly(1810,800),foe(2300,1040),fly(2880,705),foe(3160,820),foe(3650,940),foe(4090,940),foe(4400,800),fly(4770,455),foe(5620,640)],[
  {name:'Entrada das grutas',hint:'Desça pelos terraços. A luz da galeria está nas profundezas.',start:0,end:2060,floor:1040,checkpoint:{x:150,y:640},crystal:{x:1780,y:813}},
  {name:'Câmara das raízes',hint:'Alterne entre a galeria baixa e os patamares altos; restaure o coração da gruta.',start:2060,end:3770,floor:940,checkpoint:{x:2180,y:1040},crystal:{x:3560,y:713}},
  {name:'Catedral de opala',hint:'Escale a saída natural da caverna e ilumine a última câmara.',start:3770,end:6040,floor:640,checkpoint:{x:3880,y:940},crystal:{x:5195,y:328}}
 ],5530,5880,[],[],[{x:2540,y:1040,width:80,period:5.2,offset:2},{x:4020,y:940,width:72,period:5.8,offset:0}]),
 route(3,'Ponte das Rajadas',6520,[
  land(0,640,480),shelf(575,565,120,true),land(800,570,440,true),land(1390,460,410,true),land(1800,580,300),land(2100,640,220),shelf(890,410,170),shelf(1500,300,180,true),
  land(2320,640,410),land(2910,570,340,true),land(3460,470,410,true),land(3870,590,370),shelf(2440,480,150),shelf(3570,305,180,true),
  land(4240,590,400),land(4810,480,350,true),land(5360,570,380,true),land(5740,640,780),shelf(4940,315,170,true),shelf(5960,460,220)
 ],[foe(380,640),foe(1090,570),fly(1610,235),foe(1950,580),foe(2510,640),fly(3110,435),foe(3660,470),foe(4050,590),foe(4450,590),fly(5100,235),foe(5560,570),foe(6310,640)],[
  {name:'Crista da aurora',hint:'Combine salto duplo e planar. A primeira luz está no alto da crista.',start:0,end:2320,floor:640,checkpoint:{x:150,y:640},crystal:{x:1590,y:238}},
  {name:'Travessia suspensa',hint:'Observe a direção do vento e use as plataformas móveis para atravessar.',start:2320,end:4240,floor:590,checkpoint:{x:2410,y:640},crystal:{x:3660,y:243}},
  {name:'Caminho do santuário',hint:'Atravesse a última corrente de vento, restaure a luz e alcance o santuário.',start:4240,end:6520,floor:640,checkpoint:{x:4350,y:590},crystal:{x:6070,y:398}}
 ],6200,6350,[{from:480,to:1800,force:100,maxY:720},{from:2730,to:3870,force:-115,maxY:720},{from:4640,to:5740,force:95,maxY:720}],[
 {fromX:2750,toX:2900,y:555,width:130,period:4.8},{fromX:3260,toX:3460,y:465,width:140,period:5.2},{fromX:4640,toX:4810,y:490,width:135,period:4.7},{fromX:5160,toX:5360,y:510,width:135,period:5.1}
 ])
];
export function nextAct(acts:readonly OpalAct[],lit:readonly string[]):OpalAct|undefined{return acts.find(a=>!lit.includes(a.relay.id));}
export function activateJourney(acts:readonly OpalAct[],lit:readonly string[],id:string):string[]{
 return nextAct(acts,lit)?.relay.id===id?[...lit,id]:[...lit];
}
export function journeyComplete(acts:readonly OpalAct[],lit:readonly string[]):boolean{return acts.length>0&&!nextAct(acts,lit);}

export type RestoredBridge={requires:string;x:number;y:number;w:number};
export function opalRestoredBridges(stage:number):RestoredBridge[]{
 if(stage===1)return [{requires:'opal-1-act-1',x:4420,y:640,w:140}];
 if(stage===3)return [{requires:'opal-3-act-0',x:2730,y:640,w:180},{requires:'opal-3-act-1',x:4640,y:590,w:170}];
 return [];
}
export function restoredSector(acts:readonly OpalAct[],lit:readonly string[],x:number):boolean{
 const a=acts.find(a=>x>=a.start&&x<a.end);return !!a&&lit.includes(a.relay.id);
}

/** Authored optional crystal anchors: one permanent shelf per act. */
export function opalShardAnchors(stage:number):{id:string;x:number;y:number}[]{
 const points=stage===1?[[1030,392],[2550,567],[4210,417]]:
 stage===2?[[900,557],[2470,807],[4075,727]]:
 stage===3?[[970,352],[2515,422],[5025,257]]:[];
 return points.map(([x,y],i)=>({id:'opal-'+stage+'-shard-'+(i+1),x,y}));
}

// Distinct compositions with approved Opala layers.
export const OPAL_ROUTE_LOOK={
 1:{far:[255,249,238],mid:[248,251,255],near:0xe8f3ff,ground:0xf0fbff,farRate:.16,midRate:.32,nearRate:.60,nearY:160,propOffset:0},
 2:{far:[169,186,225],mid:[155,181,228],near:0x9ab6e5,ground:0xaec9e8,farRate:.08,midRate:.20,nearRate:.44,nearY:55,propOffset:3},
 3:{far:[221,231,255],mid:[210,231,255],near:0xcbdcf8,ground:0xe0e8ff,farRate:.24,midRate:.46,nearRate:.76,nearY:215,propOffset:6},
} as const;
export function opalRouteLook(stage:number){return stage===1||stage===2||stage===3?OPAL_ROUTE_LOOK[stage]:undefined;}

/** Route completion is authored independently from the optional regional relays. */
export type RelayAction='proximity'|'staff'|'shot'|'hold';
export type RoutePlan={mode:'free'|'mechanism'|'rescue'|'flight'|'swim';actions?:readonly RelayAction[];seconds?:number;count?:number};
const free:RoutePlan={mode:'free'};
const rescue:RoutePlan={mode:'rescue',count:3};
const flight:RoutePlan={mode:'flight',seconds:.8};
const swim:RoutePlan={mode:'swim',seconds:1.2};
const mechanisms=(...actions:RelayAction[]):RoutePlan=>({mode:'mechanism',actions});
const ROUTE_PLANS:Record<number,readonly RoutePlan[]>={
 8:[free,mechanisms('shot','staff','hold'),flight],
 9:[mechanisms('hold','staff','hold'),free,rescue],
 10:[rescue,free,mechanisms('staff','shot','hold')],
 11:[free,swim,rescue],
 12:[free,mechanisms('shot','hold','staff'),rescue],
 13:[rescue,mechanisms('staff','shot','hold'),free],
 14:[mechanisms('hold','shot','staff'),rescue,flight],
};
export const routePlan=(world:number,stage:number):RoutePlan|undefined=>ROUTE_PLANS[world]?.[stage-1];
export function routeReady(plan:RoutePlan,lit:number,total:number,rescued:number,time:number):boolean{
 switch(plan.mode){case 'free':return true;case 'mechanism':return lit>=total;case 'rescue':return rescued>=(plan.count??3);case 'flight':case 'swim':return time>=(plan.seconds??1);}
}
export const relayActionLabel=(action:RelayAction)=>action==='shot'?'Dispare (C) no cristal':action==='staff'?'Golpeie (X) o cristal':action==='hold'?'Permaneça junto ao cristal':'Aproxime-se do cristal';

/** A hold relay needs a stable refuge: fade wind back in outside its interaction zone. */
export function relayWindFactor(plan:RoutePlan|undefined,acts:readonly OpalAct[],lit:readonly string[],x:number,y:number):number{
 if(plan?.mode!=='mechanism'||plan.actions?.[lit.length]!=='hold')return 1;
 const act=nextAct(acts,lit);if(!act)return 1;
 const distance=Math.hypot(x-act.relay.x,y-act.relay.y);
 return Math.max(0,Math.min(1,(distance-100)/80));
}

// A traversal skill must be exercised in every authored current, not farmed at one point.
export function advanceRoutePractice(progress:readonly number[],count:number,index:number,seconds:number,dt:number):number[]{
 const next=Array.from({length:count},(_,i)=>Math.min(seconds,Math.max(0,progress[i]??0)));
 if(index>=0&&index<count&&Number.isInteger(index)&&Number.isFinite(dt)&&dt>0)next[index]=Math.min(seconds,next[index]+dt);
 return next;
}
export function routePracticeTime(progress:readonly number[],count:number):number{
 return count>0?Math.min(...Array.from({length:count},(_,i)=>progress[i]??0)):0;
}
export function routePracticePercent(progress:readonly number[],count:number,seconds:number):number{
 return count>0&&seconds>0?Math.min(100,Math.floor(100*Array.from({length:count},(_,i)=>Math.min(seconds,progress[i]??0)).reduce((a,b)=>a+b,0)/(count*seconds))):0;
}
