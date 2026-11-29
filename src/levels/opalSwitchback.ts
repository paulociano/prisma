// Physically connected switchback galleries. All coordinates are actual gameplay coordinates.
import type {Slab,OpalFoe,OpalRelay,OpalHazard,Wind} from './opal';
import type {Shuttle} from './amber';
import {restorationQuota} from './part2Geometry';
export const OPAL_SURFACE_OFFSETS=[0,3264,3456,3648] as const;
export const opalSurfaceOffset=(stage:number)=>OPAL_SURFACE_OFFSETS[stage]??0;
export type GalleryGate={id:string;relay:string;x:number;y:number;w:number;h:number;row:number};
export type GalleryCheckpoint={id:string;x:number;y:number;row:number};
export type GalleryRow={id:number;name:string;floor:number;direction:1|-1;entryX:number;endX:number;relayIds:string[];foes:OpalFoe[];gate:GalleryGate;checkpoint:GalleryCheckpoint};
export type Switchback={offset:number;right:number;depth:number;rows:GalleryRow[];slabs:Slab[];relays:OpalRelay[];foes:OpalFoe[];hazards:OpalHazard[];winds:Wind[];shuttles:Shuttle[];checkpoints:GalleryCheckpoint[];ascent:{x:number;y:number}[]};
const names=[
 ['Terraços da alvorada','Passagem dos espelhos de gelo','Galeria do degelo'],
 ['Varandas cristalinas','Túnel das raízes','Câmara das carapaças','Corredor dos cristais','Catedral invertida'],
 ['Crista da aurora','Ponte suspensa','Garganta dos ventos','Galeria da tempestade','Abismo dos ecos']
];
const slab=(x:number,y:number,w:number,h=24,ice=false,breakable=false):Slab=>({x,y,w,h,ice,breakable});
export function buildSwitchback(stage:number):Switchback{
 const offset=opalSurfaceOffset(stage),right=offset-640,rows:GalleryRow[]=[],slabs:Slab[]=[],relays:OpalRelay[]=[],foes:OpalFoe[]=[],hazards:OpalHazard[]=[],winds:Wind[]=[],shuttles:Shuttle[]=[],checkpoints:GalleryCheckpoint[]=[],ascent:{x:number;y:number}[]=[];
 const levels=stage===1?3:5,step=420,bottom=640+(levels-1)*step,drop=240,wall=64;
 let previous:string|undefined;
 for(let i=0;i<levels;i++){
  const y=640+i*step,dir:1|-1=i%2===0?1:-1,last=i===levels-1;
  const left=dir===1?0:drop,end=dir===1&&!last?right-drop:right;
  // Split the main floor into real elevation changes, not merely decoration.
  const pits=[{from:i%2===0?710:765,to:i%2===0?865:900},{from:1580,to:1760}];
  let cursor=left;
  for(const [j,pit] of pits.entries()){
   slabs.push(slab(cursor,y,pit.from-cursor,80,i%2===0));
   slabs.push(slab(pit.from-22,y+116,pit.to-pit.from+44,32,true));
   if(stage>1&&(i+j)%2===1)shuttles.push({fromX:pit.from+38,toX:pit.to-38,y:y-65,width:90,period:4.2+j*.7});
   else slabs.push(slab(pit.from+24,y-65,pit.to-pit.from-48,24,true));
   cursor=pit.to;
  }
  slabs.push(slab(cursor,y,end-cursor,80,i%2===0));
  // Staggered physical blocks require different jumps; use safe flat landing zones.
  const positions=[520+(i%2)*70,1110+(stage-1)*70,1810+(i%2)*60];
  for(let k=0;k<positions.length;k++){
   const x=positions[k],h=80+((k+i+stage)%3)*28;
   slabs.push(slab(x,y-h,155+(k%2)*35,h,(i+k)%2===0));
   slabs.push(slab(x+225,y-180,145,24,true,(stage===2&&k===1)));
  }
  // Stepping ledges on the side of each drop give a physical climb back.
  if(!last){const x=dir===1?right-104:18;slabs.push(slab(x,y+142,86),slab(dir===1?right-214:130,y+280,84));}
  const prefix='opal-'+stage+'-switch-'+i;
  const ids=[prefix+'-key',prefix+'-seal'];
  // First key is beyond halfway, second is behind it: actual compulsory backtracking.
  const crystal=(k:number)=>({x:positions[k]+77,y:y-(80+((k+i+stage)%3)*28)-62});
  const key=crystal(dir===1?2:0),seal=crystal(dir===1?0:2);
  relays.push({id:ids[0],...key,requires:previous},{id:ids[1],...seal,requires:ids[0]});
  previous=ids[1];
  const rowFoes:OpalFoe[]=[
   {x:360,y,air:false,range:48},{x:970,y,air:false,range:45},
   {x:stage===3?1520:1500,y,air:false,range:stage===3?22:45},{x:right-325,y,air:false,range:45},
   {x:800,y:y-95,air:true,range:42},{x:1700,y:y-150,air:true,range:45}
  ];
  if(stage>=2)rowFoes.push({x:right-440,y:y-245,air:true,range:35});
  foes.push(...rowFoes);
  const gate:GalleryGate=last?{id:prefix,relay:ids[1],x:right,y:y-220,w:wall,h:220,row:i}:{id:prefix,relay:ids[1],x:dir===1?right-drop:0,y,w:drop,h:24,row:i};
  const cp={id:prefix,x:dir===1?150:right-130,y,row:i};
  checkpoints.push(cp);
  rows.push({id:i,name:names[stage-1][i],floor:y,direction:dir,entryX:cp.x,endX:last?right+100:dir===1?right-100:100,relayIds:ids,foes:rowFoes,gate,checkpoint:cp});
  hazards.push({x:1040,y,width:72,period:5.4-i*.1,offset:i*.9});
  if(stage>=2)hazards.push({x:right-430,y,width:74,period:4.9,offset:1+i});
  if(stage===3)winds.push({from:920,to:right-220,force:dir===1?-110:110,minY:y-300,maxY:y});
 }
 // A full-height divider prevents bypassing the galleries. Its final 220px open
 // only when the last gallery is cleared. The separate shaft reconnects to the
 // original surface using alternating, closely spaced climbing platforms.
 slabs.push(slab(right,0,wall,bottom-220),slab(right,bottom,offset-right,80,true),slab(offset-64,640,64,bottom-640+80));
 const shaftLeft=right+wall,shaftRight=offset-64;
 for(let y=bottom-140,i=0;y>=640;y-=140,i++){
  const x=i%2===0?shaftLeft+62:shaftRight-250;
  slabs.push(slab(x,y,210,24,i%3===0));
  ascent.push({x:x+105,y});
 }
 // The final narrow step is flush with the original surface. Leave its left
 // side clear: a full-width ceiling here would prevent the ascent.
 checkpoints.push({id:'opal-'+stage+'-surface-return',x:offset+150,y:640,row:levels});
 return {offset,right,depth:bottom+320,rows,slabs,relays,foes,hazards,winds,shuttles,checkpoints,ascent};
}
export function galleryGateOpen(row:GalleryRow,lit:readonly string[],restored:number):boolean{return row.relayIds.every(id=>lit.includes(id))&&restored>=restorationQuota(row.foes.length);}
export function galleryAt(route:Switchback,x:number,y:number):GalleryRow|undefined{
 if(x<0||x>=route.right)return undefined;
 return route.rows.filter(r=>y>=r.floor-390&&y<r.floor+140).sort((a,b)=>Math.abs(a.floor-46-y)-Math.abs(b.floor-46-y))[0];
}

export type GalleryLink={row:number;a:{x:number;y:number};b:{x:number;y:number}};
/** Optional bidirectional shortcuts only after a gallery's actual gate opens. */
export function galleryLinks(route:Switchback):GalleryLink[]{
 return route.rows.map((row,i)=>{
  const next=route.checkpoints[i+1],last=i===route.rows.length-1;
  return {row:i,a:{x:last?route.right-140:row.direction===1?route.right-280:300,y:row.floor},b:{x:next.x+(last?85:row.direction===1?-75:75),y:next.y}};
 });
}
export function galleryLinkDestination(link:GalleryLink,x:number,feet:number,open:boolean):{x:number;y:number}|undefined{
 if(!open)return undefined;
 for(const [a,b] of [[link.a,link.b],[link.b,link.a]])if(Math.abs(x-a.x)<42&&Math.abs(feet-a.y)<24)return {x:b.x,y:b.y-46};
 return undefined;
}
