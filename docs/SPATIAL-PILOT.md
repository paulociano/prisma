# PRISMA Spatial — piloto experimental
Branch isolada. Não altera a campanha ou seus saves. Three.js r180, simulação fixa 120 Hz, duas rotas experimentais de Opala, 3 câmeras, pulo duplo, dash, restauração sequencial, fragmentos, inimigos, checkpoint em memória e portal. O primeiro protótipo usa colisão simples em plataformas retangulares; ainda não é a conversão de 8-1 inteira. Não há save persistente, chefão, gamepad ou mobile homologados.
 
## Executar
npm ci
npm run assets
npm run dev
Abrir http://localhost:5173/spatial.html (ou ?debug para diagnóstico). V troca perspectiva, Q/E giram, WASD/setas movem, espaço pula, Shift dash, X bastão, C disparo, F interação, R checkpoint. Clique no cenário para capturar mouse em 1ª/3ª pessoa, Esc libera. 
Testes: node --test tests/spatial.test.mjs; npm run build. Build inclui spatial.html. Sem merge/deploy em main.

## Contrato de assets
Salvar PNGs em public/spatial/ na branch experimental. Não sobrescrever originais.
- iris_idle.png 1024x1024, grid 4x4. iris_run.png, iris_jump.png, iris_attack.png, iris_dash.png 1536x1024, grid 6x4. Células 256x256, linhas frente/direita/costas/esquerda, frames cronológicos, pés na base constante, alpha real, nenhuma legenda. Identidade de iris_part2_ref_sheet, alliance_staff_ref e sheets originais.
- fps_staff.png 1536x512, 4x1 (384x512): repouso, antecipação, golpe, recuperação; mãos/bastão do ponto de vista de Íris; alpha, ancoragem inferior direita. 
- opal_props.png 1536x1024, 3x2 (512x512): pinheiro gelado, conjunto de cristais, rocha congelada, flores, coluna de gelo, arbusto; alpha, contato inferior.
- snow_top.png e ice_wall.png 1024x1024 cada: texturas seamless opacas, vista ortográfica perpendicular à superfície, sem iluminação direcional, sem perspectiva. Texturas e props baseados em w8.
Fallback usa atlas processados e geometria. Os nove assets são opcionais para rodar, necessários para comparar arte final. Sem novos meshes externos.
 
## Gates
Testar sequência dos cristais, ponte física, pulo, dash, derrota/queda, portal 1->2, final, controles e câmera, comparar FPS e transparência. Testes de lógica usam fixtures, não equivalem a travessia humana. Playtest e QA visual pendentes até execução.

## Verificação adicionada
npm run test:spatial: 4 contratos e 2 percursos contínuos por input simulado. npm run test:spatial-play após build: Chromium, captura das 3 câmeras, input real e fixture de transição. npm run check:spatial-assets: dimensões e alpha por célula; ausentes são pendências, não erro. Execução local de browser e build ainda não comprovada.

## 03/12 — ingestão dos 9 PNGs
Originais mantidos em public/spatial. CI do upload 224056ee: cinco arquivos aprovados; quatro divergências de largura (idle, staff, snow, ice). Novo prepare:spatial gera public/spatial-ready a cada dev/build/check, sem editar os originais. Sheets redimensionadas por célula com registro inferior e alpha validado na origem e na saída; texturas opacas redimensionadas. Rejeita aspecto divergente >15%, células vazias e ausência de alpha. Smoke exige que todos os PNGs realmente sejam carregados no renderer. Resultado da nova execução ainda pendente; inspeção de identidade e animação é manual.

## 03/12 — aprovação da integração e pacote de teste
Quality 47143266318 (4e36f260): 9/9 assets aprovados e efetivamente carregados, seis testes espaciais, build e smoke Chromium com três câmeras e zero pageerrors. Validate Organic Terrain 47143266428: success. Nova Action Spatial preview package gera uma distribuição local reduzida, com HTML, JS compilado, assets de Opala, script Windows e instruções; executa o smoke contra o próprio pacote antes de disponibilizar o ZIP. Não publica em Pages, não mescla main. Revisão humana das capturas e sensação de jogo permanecem pendentes.

## 03/12 — pass de ambiente orgânico
Package 47148457148, Quality 47148476369 e Organic 47148476303 aprovados no commit 2ea2e39. ZIP: artifact 15747322905. Novo pass gera taludes glaciais triangulados e texturizados com topo coincidente com colisão retangular (sem mudança de layout/estado), montanhas irregulares distantes, fundo de vale abaixo da recuperação, céu em gradiente sem fog, iluminação ajustada e marcadores de objetivos. Câmera mantém orientação horizontal ao alternar, animação de golpe/dash usa progresso da ação e salto usa velocidade vertical. Testes geométricos e estatísticas de render adicionados. Não houve inspeção visual direta dos ZIPs nesta sessão; novo build e smoke pendentes.

## 03/12 — arena espacial da Coroa da Geada
Quality 47158306467, Organic 47158306518 e package 47158288125 aprovados no commit 9c1f72c. Terceiro percurso: arena procedural, três relays, Coroa com arte original (idle/attack/end), três ataques (geada marcada, onda radial e orbes), vulnerabilidade, restauração por bastão ou disparo, cooldown, vida, invulnerabilidade, reinício e portal condicionado. Niva e narrativa da campanha preservadas; piloto não concede insígnia nem escreve saves. Arena 3D própria, sem usar a imagem 2D como piso. Novos testes de contrato e smoke com fixtures; build e avaliação visual pendentes.

Balanceamento: máximo de dois acertos por abertura; após a segunda restauração parcial, a Coroa passa imediatamente ao próximo ataque. A vitória exige ao menos três aberturas, portanto geada, onda e rajada. Teste puro cobre as três etapas e conclusão; smoke usa fixture para o golpe final. A revisão de sensações e dificuldade continua humana.

## 03/12 — experiência 0.4
Quality 47164045569, Organic 47164045417 e package 47164033543 aprovados no commit d696ccd. ZIP 15754054252. Polimento: áudio original por eventos de estado, trilha de exploração/chefão/vitória, volume separado e limite de seis efeitos; minimapa e bússola de objetivo; pausa com congelamento da simulação, FOV e sensibilidade ajustáveis, opção de reduzir pulsos/feedback de dano, configurações em storage isolado. Laboratório permite reiniciar cada percurso, exportar estatísticas por câmera ativa e zerar métricas. Métricas de sessão mista não provam preferência nem FPS no dispositivo do jogador. Sem novos assets nem merge. QA auditivo/visual humano e nova CI pendentes.

## 03/12 — direção 0.5: terceira pessoa principal
Versão 0.4 aprovada nas três Actions (f6e93bf). Isométrica removida do piloto (não da campanha original). Terceira pessoa padrão, primeira opcional, V alterna, mira acompanha yaw em ambas. Terceira pessoa sobre o ombro com amortecimento e raycast; opção de reduzir movimento elimina amortecimento. Sparkle é companheiro visual em coordenadas do mundo com seguimento suave, oscilação e orientação para o objetivo; em primeira pessoa fica adiante/lateral, sem bloquear o centro. Novo asset opcional public/spatial/sparkle_hover.png: 1024x1024, 4 colunas de hover, 4 linhas frente/direita/costas/esquerda, células 256x256, alpha real, centro constante, sem halo/bloom/fog/sombra. Referências canônicas assets/raw/00_estilo/spark_ref_sheet.png e assets/raw/personagens/spark_anim.png. Mantém atlas original como fallback explicitamente indicado até upload; pipeline e pacote incluem novo PNG automaticamente quando presente. Sem alteração da campanha. Testes do novo modo e posicionamento adicionados; QA visual e asset direcional pendentes.

## 03/12 — 0.6: exploração em terceira pessoa e disparo espacial
Upload d2773fd: Quality 47188090927 e Spatial preview package 47188073407 aprovados, 22/22 testes e 10/10 assets; Sparkle direcional confirmado em ambos os modos. Organic Terrain 47188091094 apresentou falha de caminhada do Vale original, reexecução solicitada. Novo pass adiciona Refúgio dos Cristais (ramal lateral e retorno, nível 0) e Varanda Glacial (ramal elevado, nível 1), com fragmentos opcionais, marcadores, minimapa e geometria/colisão derivadas das mesmas plataformas. Disparo C agora via projétil de velocidade e alcance limitados, colisão por segmento contra superfícies e alvos, ordem do cristal, vulnerabilidade do chefão no impacto, intervalo entre disparos, limpeza em checkpoint e conclusão, mira projetada no impacto previsto e efeitos procedurais. Mantém F e X, percurso principal e campanha original. QA de lógica e novo smoke; build/visual pendentes.

## 03/12 — 0.7: habilidades espaciais
0.6 aprovada: Quality 47198294390, Organic 47198294362 e package 47198284053 (60a93da); ZIP 15771436433. Novo estado fixo de habilidades: Z (segurar na descida) plana com combustível limitado, recarrega no chão; B no ar causa impacto radial apenas na aterrissagem, respeita ordem de cristais e vulnerabilidade do chefão; G ativa defesa temporária no chão que intercepta um orbe, sem proteger da geada no piso ou onda. Cooldowns e recuperação, HUD, áudio e formas procedurais. Ilha do Vento opcional no percurso 2, acessível com salto duplo/planagem, fragmento extra e retorno. Arte usa poses multidirecionais de salto existentes como aproximação, sem nova arte de bastão dedicada; acabamento visual e teste humano pendentes. Campanha original preservada.

## 03/12 — 0.8: Forjas de Âmbar
0.7 aprovada nas três Actions; pacote 15780474568. Expansão: 3 percursos de Âmbar anexados aos 3 de Opala; Galerias com ventilação cíclica, Oficina lateral, Chaminés com corrente ascendente (Z), plataformas elevadas, Coração da Fornalha com faixas térmicas, fornalhas pulsantes e rajada. Identidade e recompensa do amberStory.ts, sem cutscene/entrega de insígnia persistente; reutiliza atlases de criatura, props, chefão, chão e músicas w9. Geometria industrial procedural e iluminação quente; sem asset autoral adicional nesta rodada, revisão visual pendente. Auri permanece guardião, não chefe. Campanha original intacta.

## 03/12 — 0.9: Bosque de Ametista
0.8 aprovada nas três Actions: pacote 15784348154. 3 novos percursos, pontes físicas reveladas com L após cristal correspondente, luz temporária de Sparkle (5s, recarga 7s), sombra perigosa sem luz, jardins opcionais, Flor do Silêncio com sombra, pétalas e rajada. Reutiliza atlases, textura e música w10. Lúmen permanece guardião; Memória da Autenticidade aparece no fim, entrega narrativa/persistência ainda pendentes. Simulação contínua das duas rotas aprovada; smoke com fixtures da transição e luz real. Sem novos PNGs obrigatórios. Visual noturno aproximado, requer playtest.

### 0.9.1 — correção de sincronização de HUD
Quality 47232309218 e preview 47232303280 falharam na mesma asserção `#lightHud.isVisible()` após entrada em Ametista. 46/46 testes espaciais, assets e build aprovados. A transição `build()` atualizava estado e música imediatamente, mas visibilidade do HUD apenas no próximo frame. Corrigido com sincronização de HUD na entrada, bloqueio de avanço duplicado e espera por estado visível no smoke (mantendo verificação de texto e luz ativa). Smoke registra screenshot/estado em falha. Regressão mínima de estado DOM executada; validação completa depende da nova Action.

## 03/12 — 0.10: Mar de Jade
0.9.1 aprovada nas três Actions; pacote 15791563985. Novos 3 percursos, dois volumes de água limitados, movimento vertical (Espaço/Ctrl), correntes horizontais, retorno à superfície e plataformas submersas. Sem oxigênio por decisão de acessibilidade e exploração. Leviatã com onda transversal, redemoinho que puxa e rajada. Nácar guardião e Memória da Liberdade preservados na narrativa, cutscenes e insígnia persistente pendentes. Original `part2_iris_swim` reutilizado provisoriamente sem direção dedicada. Água procedural sem modelos ou PNG novos, acabamento visual pendente. Cinco testes focados aprovados após correção de transição à margem; navegador/build pendentes.

## 03/12 — 0.11: Labirinto de Mercúrio
0.10 aprovada nas três Actions; pacote 15794760845. 3 percursos: Galeria dos Espelhos, Caminhos da Singularidade e Soberano dos Reflexos. Espelhos diagonais rotativos com F, feixe cardinal calculado por reflexão e receptor, pontes liberadas após alinhamento e cristais bloqueados até solução. Estado resolvido preservado no checkpoint; sem reflexos de cena em tempo real. Soberano: faixas cruzadas, feixe giratório e rajada; Argent guardião e Memória da Singularidade preservados na narrativa. Reutiliza chão, props, inimigos, chefão e música w12; nenhuma arte nova obrigatória. Cinco testes focados e travessias contínuas aprovados, build e revisão humana pendentes.

## 03/12 — 0.12: Deserto de Obsidiana
0.11 aprovada nas três Actions; pacote 15801961127. 3 percursos, eclipse de 12s com aviso, sombra total e retorno; monólitos sintonizados por F durante sombra total após o cristal, pontes estabilizadas permanentemente (não desaparecem sob Íris). Campos solares e refúgios, HUD de fase/tempo; Devorador com círculo e anel seguros e rajada. História de finalWorldStory.ts preservada: Devorador e guardião distintos, Memória da Coragem. Reutiliza w13 chão, props, inimigo, chefão e música; sem novos PNGs obrigatórios. Cinco testes focados e onze regressões aprovados em simulação; browser, build e revisão visual pendentes.

## 04/12 — 0.13: Prismatic Nexus
0.12 aprovada nas três Actions; pacote 15803858821. 21 percursos e sete chefões. Átrio combina corrente ascendente e lanterna; Convergência combina espelhos e eclipse. Dissonância não humanoide com sete janelas individuais de restauração (onda, faixa térmica, sombra, maré, feixe giratório, anel seguro, rajada); sete canais físicos mudam de cor conforme restauração. Reutiliza sprites monocromáticos/restaurados, chão, objetos, música e três imagens finais originais do manifesto. Encerramento com textos de finalWorldStory.ts e reinício explícito. Sem persistência de campanha, sem cutscenes intermediárias e sem conversão 1:1 dos 56 estágios; piloto de 21 percursos. Cinco testes focados e onze regressões passaram; build e smoke completos aguardam CI. Geometria/proporções provisórias, revisão visual e playtest humano pendentes.
