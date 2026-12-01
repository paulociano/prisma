// Ordered objectives for existing intermediate regions; keep their original terrain and biome simulations.
import type {OpalStage} from './opal';
import type {OpalAct} from './opalJourney';
type Seed=[start:number,checkpoint:number,relayX:number,relayY:number,name:string,hint:string];
const plans:Record<number,readonly (readonly Seed[])[]>={
 9:[
 [[0,150,760,578,'Primeira forja','Aguarde o resfriamento das brasas e ilumine a primeira passagem.'],[990,1120,1810,578,'Terraço térmico','Observe os avisos das erupções antes de avançar.'],[2070,2180,3180,578,'Arco de âmbar','Restaure a última luz e siga ao portal.']],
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
 [[0,150,720,578,'Primeira ponte','Aguarde a plataforma móvel.'],[1170,1280,1870,578,'Pontes da comparação','Observe os espelhos antes de saltar.'],[2340,2450,3500,578,'Travessia singular','Complete as últimas conexões.']],
 [[0,150,1580,578,'Primeiros ecos','Mude o ritmo para confundir os reflexos.'],[1900,2010,2590,578,'Câmara dos ecos','Cruze as plataformas durante sua fase sólida.'],[2900,3010,4050,578,'Saída dos espelhos','Restaure a última passagem rumo ao santuário.']]
 ]
};
export function withMiddleJourney(world:number,stage:OpalStage):OpalStage{
 if(stage.boss)return stage;
 const seeds=plans[world]?.[stage.id-1];if(!seeds)return stage;
 const depth=stage.depth??1300;
 const journey:OpalAct[]=seeds.map(([start,checkpoint,x,y,name,hint],i)=>{
  const end=seeds[i+1]?.[0]??stage.width,id='w'+world+'-'+stage.id+'-act-'+i;
  return {name,hint,start,end,floor:640,checkpoint:{x:checkpoint,y:640},relay:{id,x,y,requires:i?'w'+world+'-'+stage.id+'-act-'+(i-1):undefined},gate:i<seeds.length-1?{x:end-22,y:0,w:44,h:depth}:undefined};
 });
 return {...stage,depth,brief:journey[0].hint,journey,relays:journey.map(a=>a.relay),checkpoints:[]};
}
