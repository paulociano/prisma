import type {Line} from '../scenes/DialogueScene';
import type {Slide} from '../scenes/CutsceneScene';
export const MERCURY_BEFORE:Line[]=[
 {who:'argent',mood:'worried',text:'Procurei meu valor em tantos reflexos que já não sei qual deles realmente me pertence.'},
 {who:'iris2',mood:'determined',text:'Você não precisa ser o reflexo de ninguém para ter beleza.'},
 {who:'spark',mood:'talking',text:'Até um cristal imperfeito pode revelar cores que nenhum outro consegue!'}
];
export const MERCURY_AFTER:Line[]=[
 {who:'argent',mood:'grateful',text:'Não preciso encontrar uma imagem perfeita de mim.'},
 {who:'iris2',mood:'happy',text:'Precisamos apenas de liberdade para sermos quem somos.'}
];
export const MERCURY_FINALE:Slide[]=[
 {tex:'cs_w12_outro',fit:'contain',text:'O Soberano dos Reflexos encontrou sua própria forma. O labirinto tornou-se um lugar onde nenhuma imagem precisava repetir a outra.'},
 {tex:'cs_w12_reward',fit:'contain',text:'Argent entregou a Íris a Memória da Singularidade. Nosso valor não depende de sermos iguais a ninguém.'},
 {tex:'cs_w12_transition',fit:'contain',text:'Além das torres de Mercúrio, o Deserto de Obsidiana guardava caminhos sob a sombra de um eclipse. Era hora de enfrentar o desconhecido.'}
];
