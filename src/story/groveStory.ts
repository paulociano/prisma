import type {Line} from '../scenes/DialogueScene';
import type {Slide} from '../scenes/CutsceneScene';
export const GROVE_BEFORE:Line[]=[
 {who:'lumen',mood:'worried',text:'Aprendi a esconder minha luz. Parecia mais seguro quando ninguém conseguia me ver de verdade.'},
 {who:'iris2',mood:'determined',text:'Você não precisa diminuir seu brilho para merecer um lugar neste mundo.'},
 {who:'spark',mood:'talking',text:'Vamos acender os cristais! Talvez a flor só precise descobrir que não está sozinha.'}
];
export const GROVE_AFTER:Line[]=[
 {who:'lumen',mood:'grateful',text:'Passei tanto tempo tentando desaparecer que quase esqueci minhas próprias cores.'},
 {who:'iris2',mood:'happy',text:'Elas sempre estiveram aí. Agora podem florescer.'}
];
export const GROVE_FINALE:Slide[]=[
 {tex:'cs_w10_outro',fit:'contain',text:'A Flor do Silêncio abriu suas pétalas. O bosque descobriu que cada luz podia brilhar sem apagar nenhuma outra.'},
 {tex:'cs_w10_reward',fit:'contain',text:'Lúmen entregou a Íris a Memória da Autenticidade. Florescer é ter liberdade para ser quem somos.'},
 {tex:'cs_w10_transition',fit:'contain',text:'Além das últimas árvores de Ametista, o mar de Jade convidava Íris a seguir em frente, mesmo quando as águas mudassem.'}
];
