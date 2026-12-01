# PRISMA — backlog mestre de produção
Baseline: aa4c2a4 (01/12/2026). Plano de otimização aprovado na conversa: 56 fases existentes, 14 mundos, 14 chefões. Não aumentar quantidade de fases ou renumerar etapas. Preservar artes aprovadas, saves, identidade de Íris, restauração não letal e acessibilidade.
Estados: Pendente | Implementado — validação pendente | Em validação | Homologado. Cada entrega registra commit, arquivos, testes, evidências visuais, performance e pendências. CI verde não é playtest. Não marcar etapa inteira concluída por um subitem.

## Escopo e gates
| Etapa | Prioridade | Escopo / entregáveis | Gate |
|---|---|---|---|
| 19 | P0 | Corrigir 14-1, smoke II, transições, saves, assets e publicação | CI e publicação verificável, fluxos I/II |
| 20 | P1 | 14 mapas calibrados; marcadores, token, estados, restauração, resoluções | Capturas e navegação em 14 mapas |
| 21 | P0 | 42 rotas autorais, topologias distintas, checkpoints, portais, exploração, integração visual | Travessia integral por controles normais |
| 22 | P1 | 14 arenas, telegraphs, projéteis, padrões, piloto 3D Three.js Dissonância e fallback; expansão após aprovação | 14 encontros validados; piloto 3D visual/performance aprovado |
| 23 | P1 | Game feel, corrida, salto, dash, planar, nado, impacto, ensino e domínio | Percursos demonstráveis por habilidade |
| 24 | P1 | Design system, título, HUD, pausa, resultados, diálogos, foco, remapeamento e acessibilidade | Fluxo completo teclado/gamepad/toque; opções persistentes |
| 25 | P1 | Curva dos 14 mundos, IA, densidade, recuperação, economia, chefões | Ajustes por evidência de playtest |
| 26 | P0 | Frame time, memória, carregamento, cache, qualidade, versão, release, rollback | Baseline reproduzível; 60 FPS desktop e 30 FPS baixo como metas, hardware definido |
| 27 | P2 | Profundidade, luz, câmera, VFX, música adaptativa, cutscenes e restauração | Coesão audiovisual observada em gameplay |
| 28 | P2 | Campanha integral, playtests externos, dispositivos, regressões e demonstração | 56/56 fases, 14/14 chefões, zero bloqueadores conhecidos |

Trilha visual: manter os gates V0–V13 de ROADMAP e 01–11 de ORGANIC-WORLD-ENGINE. Pilotos Vale 1-1 e Dissonância 14-4; expandir só após evidência. Three.js é camada de apresentação, não autoridade de física ou progresso.

## Status inicial e evidência
- 19/21/26: [Quality aa4c2a4](https://github.com/paulociano/prisma/actions/runs/46671903639) aprovado; [Pages](https://github.com/paulociano/prisma/actions/runs/46671903807) e [Organic](https://github.com/paulociano/prisma/actions/runs/46671903793) em andamento na consulta. A correção aacc7b9 para 14-1 não é homologada até o smoke.
- 20/24: HUD, foco e redução de movimento nos mapas implementados parcialmente (aa4c2a4); faltam capturas e dispositivos.
- 22/27: BossMotion inicial (e64051b); testes aprovados em aa4c2a4, mas não prova qualidade visual.
- 23/25/28: pendentes de refinamento e playtest.

## Diário de implementação
### Entrega: motion, telegraph e resposta de Íris (22/23/27)
Estado: implementado — validação pendente. Branch improve/premium-experience. Arquivos: BossEffects.ts, Part2PilotScene.ts, tests/boss-effects.test.mjs, CI.
- Geometria visual de perigo recortada ao alcance existente, limites laterais e altura legíveis; movimento por fase e material regional. Sem alterar hitboxes ou tempos de ataque.
- Ondas de energia com camadas e movimento, redução de flashes/movimento e limite de custo por qualidade.
- Dash, salto duplo, wall jump, aterrissagem, golpe e planar ganham resposta visual localizada; física intacta.
- Teste determinístico de envelope, limites e opções. Gate: novo CI, capturas nas 7 arenas II e playtest humano. Não é renderização Three.js nem arte 3D aprovada.

### Entrega: piloto 3D da Dissonância (22/26/27)
Estado: implementado — validação pendente; experimento opt-in `?nexus3d=1` na fase 14-4 (qualidade média/alta). Three.js 0.180.0 fixado em package e lock, sem dependências de CDN em runtime. Núcleo e sete fragmentos 3D com materiais, luz e órbitas independentes, estados de preparo/ataque/exposição, sete cores liberadas no final. Render em canvas transparente de 256/384 px, copiado para textura Phaser a até 30 Hz durante combate; física e saves continuam no Phaser. Carregamento lazy, fallback oficial por padrão e em falha, descarte na saída. Testes de pose e paleta no CI. Protótipo procedural não substitui concept aprovado; faltam captura, teste WebGL real, comparação visual e benchmark antes de habilitar por padrão ou expandir. Dependência fixada a partir de metadados públicos do lock; npm ci confirma integridade.

### Entrega: topologias finais e direção de câmera II (21/23/27)
Estado: implementado — validação pendente. Seis perfis autorais para rotas 13-1 a 14-3 (dunas, cânion, pontes, pórticos, jardins e céu), com terraplenos separados, caminhos inferiores e passagens elevadas, mantendo a entrada, saída, checkpoints, IDs dos cristais/relays e objetivos. Teste de seis assinaturas distintas, âncoras e dimensões. Aplicado CameraDirector existente às rotas II: antecipação horizontal, acompanhamento vertical, zoom fixo, reset no checkpoint e modo acessível; arenas mantêm câmera estática. Não prova que as seis rotas já têm o ritmo desejado nem que as 42 rotas foram homologadas. Gate: geometria, smoke, travessia real e capturas comparativas. Arquivos: finalWorlds.ts, final-worlds.test.mjs, Part2PilotScene.ts.

### Entrega: gate de runtime do piloto 3D (22/26/28)
Estado: implementado — execução CI pendente. Smoke focal no bundle de produção, navegação real com save de fixture até 14-4, verificação de sete partes, pixels não transparentes, HP intacto, capturas de aviso e exposição, intervalos de frames diagnósticos (SwiftShader, não hardware-alvo), perda de contexto e retorno ao sprite, remoção da textura e saída ao mapa. Relatório e screenshots como artefato do Quality. Gate exige render efetivo; não aceita fallback como sucesso do teste 3D. Não equivale a playtest completo nem aprovação da arte. Arquivos: scripts/play-nexus-3d.mjs, package.json, quality.yml.

### Validação e correção do smoke 3D (19/22/26/28)
- Main aa4c2a4: [Pages aprovado](https://github.com/paulociano/prisma/actions/runs/46671903807), incluindo smoke integrado das 28 fases II; [Organic aprovado](https://github.com/paulociano/prisma/actions/runs/46671903793). O bloqueio anterior de 14-1 não reproduziu nesse smoke. Não equivale a travessia manual.
- PR #46, 2eab8bf: [Organic aprovado](https://github.com/paulociano/prisma/actions/runs/46674778938). [Quality falhou](https://github.com/paulociano/prisma/actions/runs/46674778909), após npm ci, testes de topologia, motion, pose 3D, TypeScript, auditoria geométrica, assets e build bem-sucedidos. O timeout ocorreu na espera da abertura do mapa II com cursor 55 (linha 28 de play-nexus-3d.mjs), antes da arena 14-4, sem demonstrar falha do renderer. Causa específica ainda não confirmada.
- Correção de fixture: aguardar fade, selecionar pelo botão visível e cartão 14-4, separar asserção de foco da entrada, registrar snapshots de navegação e console, abortar imediatamente por erro runtime, proteger Íris durante o teste isolado do renderer. Mantidos os checks de pixels/HP/fases/fallback/teardown. Nova execução pendente. Não expandir 3D nem fazer merge até o gate passar.

### Gate aprovado e integração (19/21/22/26/28)
PR #46, HEAD 859264b: [Quality aprovado](https://github.com/paulociano/prisma/actions/runs/46679661977) e [Organic aprovado](https://github.com/paulociano/prisma/actions/runs/46679662566). Smoke real da Dissonância: sete fragmentos, 21.990 pixels com alpha > 20, HP 10 preservado, contexto perdido com fallback e teardown aprovados. Mediana 83,3 ms e p95 150 ms em software (SwiftShader); não é FPS de hardware real, e não cumpre a meta de desempenho se reproduzido no dispositivo-alvo. Merge confirmado em 4e067981; deploy e validação da main novos ainda em execução. Manter protótipo opt-in, sem expandir chefões 3D antes de evidência visual e perfil do alvo.

### Entrega: consistência UI, foco e acessibilidade (20/24/27/26)
Estado: implementado — validação pendente. Botões compartilhados: contorno de foco visível inclusive no fallback sem atlas, foco pointer/teclado/gamepad unificado, feedback reduzido sem escala em reduceMotion, texto maior ajustado ao espaço. Título reduz partículas/motion conforme preferências; diálogo respeita reduceMotion, aumenta área em texto grande, evita rebuild de texto a cada frame, limita avanço ao botão A e remove listener no shutdown. Mapas mostram estado também por texto, movimento do token respeita preferência e fonte da fase é recalculada. Smoke de Nexus acrescenta verificação do foco e comparação de frame intervals 3D versus sprite no mesmo cenário (software; sem alegação de melhoria). Gate: CI, capturas, navegação com teclado/toque/gamepad físico e revisão visual. Arquivos: gfx/ui.ts, TitleScene.ts, DialogueScene.ts, MapScene.ts, WorldMapScene.ts, play-nexus-3d.mjs. Não fecha etapas 20/24 inteiras.

### Entrega: orçamento de renderização 3D (22/26/27)
Estado: implementado — validação pendente. Baseline do gate anterior: 83,3 ms mediana, 150 ms p95 em software. Hipótese de custo dominante: render separado e cópia de textura para Phaser. Limitar frequência da camada 3D por relógio real e média do tempo de render/upload (até 30/24 Hz, adaptação entre 33–100 ms), preservar atualização imediata em mudança de fase, aplicar também na restauração, desligar preservação desnecessária do drawing buffer e antialias na qualidade média. Simulação, relógio de ataque, hitboxes e sprite fallback intactos. Teste puro de orçamento e smoke WebGL com pixels, contexto perdido e comparação 3D/sprite. Ajuste adicional da fixture de foco para coordenadas reais do canvas; foco inicial não depende de status RUNNING durante create. Não afirmar ganho antes da comparação no CI e medição em hardware. Arquivos: BossEffects.ts, Nexus3D.js, Part2PilotScene.ts, boss-effects.test.mjs, gfx/ui.ts, play-nexus-3d.mjs.

### Gate aprovado e integração PR #47 (20/22/24/26/27)
[Quality](https://github.com/paulociano/prisma/actions/runs/46686457520) e [Organic](https://github.com/paulociano/prisma/actions/runs/46686458952) aprovados no HEAD c86486b; [deploy #46](https://github.com/paulociano/prisma/actions/runs/46685897169) concluído. Smoke confirma foco exclusivo, 7 fragmentos, 21.990 pixels, HP 10, fallback. Intervalos em SwiftShader: 3D mediana 50,1 ms / p95 100,1 ms, sprite 50 / 83,3 ms; rodada anterior 83,3 / 150 ms. Melhora observada no CI, sem atribuição causal definitiva nem benchmark de GPU-alvo. Merge #47: 9063725; publicação pendente. Piloto ainda opt-in.

### Entrega: rotas intermediárias, topologia e objetivos (21/23/25)
Estado: implementado — validação CI pendente. 12 rotas de Âmbar, Bosque, Jade e Mercúrio receberam 25 intervalos de terreno autorais (terraços elevados, depressões, forjas, raízes, mergulho e reflexos), mantendo as lacunas originais, trajetórias móveis, marés, inimigos, portais e IDs dos cristais. 9-1 e 12-2 passam a exigir objetivos em patamares elevados, não apenas seguir o chão; novos apoios e instruções. Pré-checagem independente dos dados verificou cada patrulha, checkpoint, relay e os 36 cristais; testes de integração geométrica e assinaturas no CI. Não prova travessia real nem equilíbrio de dificuldade. Gate: Quality, Organic, smoke 28 fases e travessia manual; revisar ritmo e capturas antes de homologar. Arquivos: middleJourney.ts, middle-journey.test.mjs. Sem adicionar fases ou etapas ao plano.

### Entrega: domínio de voo e nado por corrente (21/23/25/28)
Estado: implementado — validação pendente. Em 8-3, 11-2 e 14-3 o objetivo precisa ser exercitado em todas as correntes autorais (0,8 s por zona de voo, 1,2 s por zona aquática). Tempo limitado por zona, condição de planar/nadar e mover, HUD com zonas dominadas e progresso total; uma única região não pode completar a meta. Checkpoint conserva progresso da tentativa como antes, reiniciar fase limpa. Teste de regra impede farm em uma zona e smoke usa inputs por zona, com posicionamento de fixture. Quality em PR passa a exigir smoke integrado das 28 fases II antes do merge (também permanece no deploy). Não equivale a travessia integral por controles normais. Arquivos: opalJourney.ts, Part2PilotScene.ts, testes e quality.yml. Gate: Quality, Organic, 28 fases e playtest manual.
