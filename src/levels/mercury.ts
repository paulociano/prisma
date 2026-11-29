// Deterministic World 12 level and reflection contracts, independent of Phaser.
import type {Surface,Shuttle,AmberFoe} from './amber';
export type MirrorPlatform={x:number;y:number;width:number;period:number;offset:number};
export type MercuryStage={id:1|2|3|4;name:string;brief:string;width:number;slabs:Surface[];mirrors:MirrorPlatform[];shuttles:Shuttle[];foes:AmberFoe[];checkpoint:number;exit:number;boss?:boolean};
const floor=(x:number,w:number):Surface=>({x,y:640,w,h:80});
const ledge=(x:number,y:number,w:number):Surface=>({x,y,w,h:24});
const ground=(x:number,range=60):AmberFoe=>({x,y:640,air:false,range});
const air=(x:number,y:number,range=45):AmberFoe=>({x,y,air:true,range});
export const MERCURY_STAGES:MercuryStage[]=[
 {id:1,name:'Galerias do Reflexo',brief:'Observe a superfície dos espelhos: os caminhos verdadeiros permanecem sólidos.',width:3584,
 slabs:[floor(0,840),floor(1020,820),floor(2030,1554),ledge(520,470,180),ledge(1270,460,190),ledge(2480,475,180)],
 mirrors:[{x:860,y:500,width:140,period:5,offset:0},{x:1860,y:500,width:145,period:5.4,offset:1.5}],shuttles:[],
 foes:[ground(640),air(1300,425),ground(1590),air(2450,435),ground(3050)],checkpoint:1700,exit:3380},
 {id:2,name:'Pontes da Comparação',brief:'Escolha as pontes estáveis e observe os movimentos das plataformas.',width:3904,
 slabs:[floor(0,800),floor(1170,800),floor(2340,780),floor(3390,514),ledge(560,470,160),ledge(1440,455,175),ledge(2620,465,185)],
 mirrors:[{x:2030,y:410,width:125,period:5.2,offset:.6}],shuttles:[{fromX:855,toX:1115,y:510,width:150,period:5},{fromX:2025,toX:2285,y:500,width:150,period:5.6},{fromX:3170,toX:3340,y:510,width:140,period:4.8}],
 foes:[ground(620),air(1020,415),ground(1550),air(2150,430),ground(2770),air(3250,430)],checkpoint:1820,exit:3720},
 {id:3,name:'Câmara dos Ecos',brief:'Mude de ritmo para escapar dos ecos que repetem seus movimentos.',width:4352,
 slabs:[floor(0,760),floor(950,760),floor(1900,800),floor(2900,680),floor(3760,592),ledge(520,460,180),ledge(1370,470,180),ledge(2420,450,175),ledge(3250,460,180)],
 mirrors:[{x:790,y:505,width:130,period:5,offset:1},{x:1740,y:495,width:140,period:5.2,offset:2},{x:2730,y:495,width:140,period:4.8,offset:0}],shuttles:[],
 foes:[ground(580),air(1160,425),ground(1450),air(2150,415),ground(2480),air(3090,435),ground(3380),air(3990,425)],checkpoint:2110,exit:4160},
 {id:4,name:'Santuário da Singularidade',brief:'Não dispare contra o escudo refletor. Aguarde a exposição do núcleo.',width:1280,
 slabs:[floor(0,1280),ledge(245,475,160),ledge(550,405,155),ledge(850,475,165)],mirrors:[],shuttles:[],foes:[],checkpoint:150,exit:1180,boss:true}
];
export const mercuryStage=(id:number)=>MERCURY_STAGES.find(s=>s.id===id);
export type MirrorPhase='solid'|'warning'|'echo';
export function mirrorPhase(p:MirrorPlatform,time:number):MirrorPhase{
 const t=((time+p.offset)%p.period+p.period)%p.period/p.period;
 return t<.54?'solid':t<.76?'warning':'echo';
}
export type SovereignPhase='guard'|'warning'|'reflect'|'recovery'|'exposed'|'restored';
export type SovereignState={hp:number;phase:SovereignPhase;remaining:number;cycle:number};
export type StrikeResult='blocked'|'reflected'|'restorative';
const duration={guard:1.25,warning:.9,reflect:1.1,recovery:.65,exposed:2.4};
const next={guard:'warning',warning:'reflect',reflect:'recovery',recovery:'exposed',exposed:'guard'} as const;
export function newSovereign():SovereignState{return {hp:8,phase:'guard',remaining:duration.guard,cycle:0};}
export function advanceSovereign(s:SovereignState,dt:number):SovereignState{
 if(s.phase==='restored'||!Number.isFinite(dt)||dt<=0)return s;
 let phase:Exclude<SovereignPhase,'restored'>=s.phase,remaining=s.remaining,t=Math.min(dt,60),cycle=s.cycle;
 while(t>=remaining){t-=remaining;phase=next[phase];remaining=duration[phase];if(phase==='guard')cycle++;}
 return {...s,phase,remaining:remaining-t,cycle};
}
export function sovereignStrike(s:SovereignState,kind:'staff'|'shot'|'pound'|'stomp'):StrikeResult{
 if(s.phase==='exposed')return 'restorative';
 return s.phase==='reflect'&&kind==='shot'?'reflected':'blocked';
}
export function hitSovereign(s:SovereignState,kind:'staff'|'shot'|'pound'|'stomp'):SovereignState{
 if(sovereignStrike(s,kind)!=='restorative')return s;
 return s.hp<=1?{...s,hp:0,phase:'restored',remaining:0}:{...s,hp:s.hp-1,phase:'guard',remaining:duration.guard,cycle:s.cycle+1};
}
