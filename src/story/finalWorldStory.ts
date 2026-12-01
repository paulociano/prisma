import type {Line} from '../scenes/DialogueScene';
import type {Slide} from '../scenes/CutsceneScene';
export const OBSIDIAN_BEFORE:Line[]=[
 {who:'obsidian',mood:'worried',text:'O Devorador do Eclipse se esconde na sombra. O desconhecido assusta, mas não precisamos enfrentá-lo a sós.'},
 {who:'iris2',mood:'determined',text:'Posso sentir medo e ainda assim dar o próximo passo.'}
];
export const OBSIDIAN_AFTER:Line[]=[
 {who:'obsidian',mood:'grateful',text:'O Devorador encontrou paz. A coragem não apaga a sombra: ensina a caminhar através dela.'},
 {who:'iris2',mood:'happy',text:'E quando o caminho é incerto, podemos seguir juntos.'}
];
export const NEXUS_BEFORE:Line[]=[
 {who:'harmony',mood:'worried',text:'A Dissonância tenta reduzir todas as cores a uma só. Mas uma aliança não exige que ninguém deixe de ser quem é.'},
 {who:'iris2',mood:'determined',text:'Vamos devolver ao espectro a liberdade de ser diferente.'}
];
export const NEXUS_AFTER:Line[]=[
 {who:'harmony',mood:'grateful',text:'As sete cores encontraram seu lugar, sem que nenhuma precisasse desaparecer.'},
 {who:'iris2',mood:'happy',text:'A harmonia nasce quando cada pessoa pode existir por inteiro.'},
 {who:'spark',mood:'happy',text:'Sete memórias, infinitas maneiras de brilhar!'}
];
export const OBSIDIAN_FINALE:Slide[]=[
 {tex:'cs_w13_outro',fit:'contain',text:'O Devorador do Eclipse repousou em paz. A sombra deixou de ser uma prisão.'},
 {tex:'cs_w13_reward',fit:'contain',text:'O guardião entregou a Memória da Coragem: continuar mesmo quando não conhecemos o futuro.'},
 {tex:'cs_w13_transition',fit:'contain',text:'As trilhas de obsidiana conduziram Íris ao Nexus Prismático.'}
];
export const NEXUS_FINALE:Slide[]=[
 {tex:'cs_w14_outro',fit:'contain',text:'A Dissonância encontrou uma nova forma de existir. Cada cor voltou a ter sua própria voz.'},
 {tex:'cs_w14_reward',fit:'contain',text:'Harmonia entregou a última Memória do Espectro. Coexistir não é ser igual.'},
 {tex:'cs_w14_transition',fit:'contain',text:'As sete memórias reuniram os guardiões. Além do espectro, havia espaço para todos. PRISMA II — Beyond the Spectrum.'}
];
