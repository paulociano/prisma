// Authored objectives and terrain profiles for the intermediate regions. Preserve biome simulation and progression IDs.
import type {OpalStage,Slab} from './opal';
import type {OpalAct} from './opalJourney';
type Seed=[start:number,checkpoint:number,relayX:number,relayY:number,name:string,hint:string];
const plans:Record<number,readonly (readonly Seed[])[]>={
 9:[
 [[0,150,760,578,'Primeira forja','Aguarde o resfriamento, suba à varanda e permaneça junto à luz.'],[990,1120,1810,578,'Terraço térmico','Suba à passarela intermediária e golpeie a luz com o bastão.'],[2070,2180,3180,578,'Arco de âmbar','Restaure a luz na varanda elevada e desça até o portal.']],
 [[0,150,720,578,'Engrenagens iniciais','Use a plataforma móvel para cruzar a forja.'],[1180,1280,1840,578,'Forja suspensa','Observe o movimento das passarelas e o vapor.'],[2350,2450,3500,578,'Passagem dos artífices','Cruze as últimas engrenagens até a saída.']],
 [[0,150,1510,578,'Câmara das brasas','Alterne movimento e descanso nas zonas de vapor.'],[1800,1900,2460,578,'Caldeira interior','Espere a erupção terminar antes de ativar a luz.'],[2800,2900,4020,578,'Coração da forja','Complete a restauração e avance ao santuário.']]
 ],
 10:[
 [[0,150,700,578,'Trilha luminosa','Observe a mudança de brilho das plataformas.'],[960,1060,1710,578,'Bosque dos ecos','Use as luzes para encontrar a passagem segura.'],[1990,2100,3180,578,'Jardim dos vagalumes','Ilumine a última clareira.']],
 [[0,150,720,578,'Primeiras raízes','Aguarde a raiz móvel se aproximar.'],[1180,1290,1870,578,'Raízes vivas','Atravesse a copa e restaure a passagem.'],[2310,2420,3500,578,'Copa do despertar','Siga a trilha luminosa até o portal.']],
 [[0,150,590,403,'Primeira luz','Aproxime-se do cristal na plataforma elevada.'],[940,1040,1430,408,'Coração da clareira','Ilumine o segundo cristal com o bastão.'],[1910,2020,3330,403,'Clareira das sete luzes','Atravesse as plataformas luminosas até o último cristal.']]
 ],
 11:[
 [[0,150,720,578,'Costa das marés','Observe as mudanças de maré antes da primeira travessia.'],[1050,1160,1750,578,'Jardim das pérolas','Nade e use as plataformas flutuantes.'],[2150,2260,3180,578,'Praia livre','Ilumine a última passagem da costa.']],
 [[0,150,1530,578,'Jardim submerso','Mergulhe para encontrar a luz sob a água.'],[1730,1840,2850,578,'Câmara das conchas','Nade contra a corrente e restaure o cristal profundo.'],[3080,3180,3500,578,'Saída à superfície','Alcance a última luz fora da água.']],
 [[0,150,1540,578,'Corrente inicial','Use a corrente a seu favor na travessia.'],[2060,2160,2620,578,'Arco das correntes','Encontre a luz entre as ilhas.'],[3110,3210,4050,578,'Santuário das marés','Atravesse a última corrente até a saída.']]
 ],
 12:[
 [[0,150,760,578,'Galeria verdadeira','Observe quais espelhos permanecem sólidos.'],[1020,1130,1760,578,'Reflexos distintos','Atravesse o espelho quando estiver sólido.'],[2030,2140,3180,578,'Galeria da singularidade','Ative a última luz e siga ao portal.']],
 [[0,150,720,578,'Primeira ponte','Cruze a plataforma móvel e dispare contra a luz na varanda.'],[1170,1280,1870,578,'Pontes da comparação','Observe os espelhos e permaneça junto à luz elevada.'],[2340,2450,3500,578,'Travessia singular','Alcance a última varanda e golpeie o cristal com o bastão.']],
 [[0,150,1580,578,'Primeiros ecos','Mude o ritmo para confundir os reflexos.'],[1900,2010,2590,578,'Câmara dos ecos','Cruze as plataformas durante sua fase sólida.'],[2900,3010,4050,578,'Saída dos espelhos','Restaure a última passagem rumo ao santuário.']]
 ]
};

// Floor edits are authored intervals in gameplay pixels, not scaled copies. Each interval
// lies inside an existing floor; keep all arrival, patrol, collectible and exit anchors.
type Terrace=readonly [from:number,to:number,top:number];
const TERRACES:Record<number,readonly (readonly Terrace[])[]> = {"9":[[[295,405,550],[2800,2980,760]],[[280,440,780],[2560,2660,540]],[[1050,1200,760],[2960,3040,550]]],"10":[[[300,440,760],[2710,2870,540]],[[280,460,570],[2460,2590,760]],[[400,470,550],[2180,2270,760]]],"11":[[[260,430,560],[2750,2880,760]],[[680,1040,810],[2370,2580,790]],[[270,420,550],[1170,1260,750]]],"12":[[[290,460,740],[2700,2850,540]],[[300,460,760],[2930,3040,750]],[[300,440,550],[2290,2360,750],[3100,3240,750]]]};
const SHELVES:Record<number,Record<number,readonly (readonly [number,number,number])[]>> = {"9":{"1":[[1550,500,180]]},"12":{"2":[[3450,475,160]]}};
const RELAYS:Record<number,Record<number,readonly (readonly [number,number])[]>> = {"9":{"1":[[700,428],[1640,438],[2470,423]]},"12":{"2":[[690,408],[1580,393],[3530,413]]}};
export function middleTerrain(world:number,stage:OpalStage):Slab[]{
 const cuts=TERRACES[world]?.[stage.id-1];if(!cuts||stage.boss)return stage.slabs;
 let out=[...stage.slabs];
 for(const [from,to,top] of cuts){
  const at=out.findIndex(s=>s.y===640&&s.h>=80&&from>s.x&&to<s.x+s.w);
  if(at<0)throw Error('Invalid authored terrace '+world+'-'+stage.id+' '+from);
  const floor=out[at],end=floor.x+floor.w;
  out.splice(at,1,{...floor,w:from-floor.x},{...floor,x:from,y:top,w:to-from,h:top<640?floor.h+640-top:floor.h},{...floor,x:to,w:end-to});
 }
 for(const [x,y,w] of SHELVES[world]?.[stage.id]??[])out.push({x,y,w,h:24});
 return out;
}

export function withMiddleJourney(world:number,stage:OpalStage):OpalStage{
 if(stage.boss)return stage;
 const seeds=plans[world]?.[stage.id-1];if(!seeds)return stage;
 const depth=stage.depth??1300;
 const journey:OpalAct[]=seeds.map(([start,checkpoint,x,y,name,hint],i)=>{
  const end=seeds[i+1]?.[0]??stage.width,id='w'+world+'-'+stage.id+'-act-'+i;
  const [rx,ry]=RELAYS[world]?.[stage.id]?.[i]??[x,y];
  return {name,hint,start,end,floor:640,checkpoint:{x:checkpoint,y:640},relay:{id,x:rx,y:ry,requires:i?'w'+world+'-'+stage.id+'-act-'+(i-1):undefined},gate:i<seeds.length-1?{x:end-22,y:0,w:44,h:depth}:undefined};
 });
 return {...stage,slabs:middleTerrain(world,stage),depth,brief:journey[0].hint,journey,relays:journey.map(a=>a.relay),checkpoints:[]};
}
