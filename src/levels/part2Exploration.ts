// Optional exploration branches: never required for the exit or a world insignia.
import type {Slab} from './opal';
import {opalSurfaceOffset} from './opalSwitchback';
export type ExplorationWorld=8|9|10|11;
export type ExplorationBranch={id:string;world:ExplorationWorld;stage:1|2|3;name:string;hint:string;slabs:Slab[];x:number;y:number};
function branch(world:ExplorationWorld,stage:1|2|3,name:string,hint:string,a:[number,number],b:[number,number],ice=false):ExplorationBranch{
 const dx=world===8?opalSurfaceOffset(stage):0;
 const slab=([x,y]:[number,number]):Slab=>({x:x+dx,y,w:120,h:24,ice});
 return {id:world+'-'+stage,world,stage,name,hint,slabs:[slab(a),slab(b)],x:b[0]+60+dx,y:b[1]-62};
}
export const EXPLORATION_BRANCHES:ExplorationBranch[]=[
 branch(8,1,'Mirante da Geada','Suba pelas saliências de gelo acima da primeira travessia.',[740,360],[910,270],true),
 branch(8,2,'Nicho de Opala','Explore acima das primeiras plataformas da gruta.',[250,350],[90,220],true),
 branch(8,3,'Olho do Vento','Use o salto duplo e plane acima da ponte.',[1550,285],[1730,205],true),
 branch(9,1,'Varanda das Brasas','Procure uma passagem elevada acima da primeira forja.',[740,365],[910,265]),
 branch(9,2,'Passarela dos Artífices','Suba além da plataforma central das engrenagens.',[1660,350],[1840,255]),
 branch(9,3,'Mirante do Vapor','Alcance as saliências superiores antes da última travessia.',[2680,300],[2850,215]),
 branch(10,1,'Copa dos Vagalumes','Siga as plataformas acima da trilha luminosa.',[1410,340],[1590,220]),
 branch(10,2,'Ninho das Raízes','Explore o alto das raízes após a segunda travessia.',[2810,320],[2990,210]),
 branch(10,3,'Jardim das Estrelas','Procure uma clareira elevada além do cristal central.',[2520,340],[2680,225]),
 branch(11,1,'Mirante das Pérolas','Suba acima da segunda ilha antes de cruzar a maré.',[1640,320],[1830,220]),
 branch(11,2,'Gruta das Conchas','Mergulhe no primeiro jardim e siga as saliências submersas.',[800,560],[980,490]),
 branch(11,3,'Arco das Correntes','Explore a passagem superior antes da terceira corrente.',[2670,320],[2850,210])
];
export const explorationBranch=(world:number,stage:number)=>EXPLORATION_BRANCHES.find(b=>b.world===world&&b.stage===stage);
